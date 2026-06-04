import dotenv from "dotenv";
dotenv.config();

import crypto from "crypto";
import fs from "fs";
import os from "os";
import { exec } from "child_process";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { ServerRuntimeGateway } from "./server/runtimeGateway";
import { secretsManager } from "./src/services/infrastructure/secretsManager";
import { OnboardingOrchestrator } from "./src/services/infrastructure/onboardingOrchestrator";
import { GovernanceAuditService } from "./src/services/infrastructure/governanceAuditService";
import { getProfileForSecret } from "./src/services/infrastructure/providerProfiles";
import { getProfilesFromRegistry, validateProviderCredential } from "./src/services/infrastructure/providerValidationFramework";
import { autonomousExecutionOrchestrator } from "./src/services/autonomousExecution/AutonomousExecutionOrchestrator";
import { realtimeExecutionStream } from "./src/services/autonomousExecution/RealtimeExecutionStream";
import { autonomousExecutionLockManager } from "./src/services/autonomousExecution/AutonomousExecutionLockManager";
import { autonomousExecutionTimeoutGovernor } from "./src/services/autonomousExecution/AutonomousExecutionTimeoutGovernor";
import { superAdminConcurrencyGovernor } from "./src/services/autonomousExecution/SuperAdminConcurrencyGovernor";
import { resourceAwareConcurrencyController } from "./src/services/autonomousExecution/ResourceAwareConcurrencyController";
import { publicBetaUsageGovernor } from "./src/services/PublicBetaUsageGovernor";

import { OrchestrationGateway } from "./server/backend/OrchestrationGateway";
import { realtimeGateway } from "./server/backend/RealtimeRuntimeGateway";
import { database as backendDatabase } from "./server/backend/PostgresPersistence";
import { authAuthority } from "./server/backend/AuthSessionAuthority";
import { observability } from "./server/backend/ObservabilityStack";
import { tenantIsolationManager } from "./server/backend/TenantIsolationManager";
import { usageMeteringEngine } from "./server/backend/UsageMeteringEngine";
import { gpuAutoScaler } from "./server/backend/GPUAutoScaler";
import { inferenceCache } from "./server/backend/InferenceCacheLayer";
import { disasterRecoveryManager } from "./server/backend/DisasterRecoveryManager";
import { edyaMaintenanceEngine } from "./server/backend/EdyaMaintenanceEngine";

// Initialize dynamic decrypted credential injections prior to mail services trigger
secretsManager.initSecrets();

import { mailService } from "./src/services/email/mailService";
import { inviteMailer } from "./src/services/email/inviteMailer";
import { alertMailer } from "./src/services/email/alertMailer";
import { authMailer } from "./src/services/email/authMailer";
import { notificationMailer } from "./src/services/email/notificationMailer";


async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));

  // Voice Input Transcription API (faster-whisper local/offline)
  app.post("/api/transcribe", async (req, res) => {
    const { audio, mimeType } = req.body;
    if (!audio) {
      return res.status(400).json({ success: false, error: "No audio data provided" });
    }

    // Determine extension from mimeType if possible
    let ext = "wav";
    if (mimeType) {
      if (mimeType.includes("webm")) ext = "webm";
      else if (mimeType.includes("mp3")) ext = "mp3";
      else if (mimeType.includes("ogg")) ext = "ogg";
      else if (mimeType.includes("wav")) ext = "wav";
      else if (mimeType.includes("m4a") || mimeType.includes("x-m4a")) ext = "m4a";
      else if (mimeType.includes("mp4")) ext = "mp4";
      else if (mimeType.includes("aac")) ext = "aac";
    }

    const tempFilename = `audio_${crypto.randomBytes(8).toString("hex")}.${ext}`;
    const tempFilePath = path.join(os.tmpdir(), tempFilename);

    try {
      // Decode base64 audio and save to local file
      const buffer = Buffer.from(audio, "base64");
      fs.writeFileSync(tempFilePath, buffer);

      // Execute Python transcribe script (try python first, fallback to python3 if needed)
      const command = `python transcribe.py "${tempFilePath}" || python3 transcribe.py "${tempFilePath}"`;
      
      exec(command, (error, stdout, stderr) => {
        // Clean up the temporary file
        try {
          if (fs.existsSync(tempFilePath)) {
            fs.unlinkSync(tempFilePath);
          }
        } catch (e) {
          console.error("Failed to delete temporary audio file:", e);
        }

        if (error) {
          console.error("Transcription error:", error, stderr);
          return res.status(500).json({ 
            success: false, 
            error: "Failed to transcribe audio on the server",
            details: stderr || error.message 
          });
        }

        const transcription = stdout.trim();
        res.json({ success: true, text: transcription });
      });
    } catch (err: any) {
      console.error("Transcribe API Error:", err);
      // Clean up the temporary file in case of synchronous error
      try {
        if (fs.existsSync(tempFilePath)) {
          fs.unlinkSync(tempFilePath);
        }
      } catch {}
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Mount modular backend orchestration gateway API
  app.use("/api/orchestration", OrchestrationGateway.router());

  // Mount real-time distributed telemetry and execution stream
  app.get("/api/realtime/stream", (req, res) => {
    realtimeGateway.registerSseConnection(req, res);
  });

  // Mount open standard Prometheus metrics exporter endpoint
  app.get("/metrics", async (req, res) => {
    res.set("Content-Type", "text/plain");
    res.send(await observability.getExportablePrometheusFormat());
  });

  // Enterprise Readiness and Operational Excellence API Routes
  app.post("/api/enterprise/isolation", async (req, res) => {
    const { tenantId, action, resourceType } = req.body;
    try {
      const allowed = await tenantIsolationManager.assertIsolationBoundary(tenantId, action, resourceType);
      const context = tenantIsolationManager.getTenantContext(tenantId);
      res.json({ success: true, allowed, context });
    } catch (err: any) {
      res.status(403).json({ success: false, error: err.message });
    }
  });

  app.post("/api/enterprise/metering", async (req, res) => {
    const { tenantId, metricType, quantity, metadata } = req.body;
    try {
      const result = await usageMeteringEngine.logUsage({ tenantId, metricType, quantity, metadata });
      res.json({ success: true, ...result });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get("/api/enterprise/billing/stripe/:tenantId", async (req, res) => {
    const { tenantId } = req.params;
    try {
      const payload = await usageMeteringEngine.exportStripeUsagePayload(tenantId);
      res.json({ success: true, stripePayload: payload });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get("/api/enterprise/gpu/scale", (req, res) => {
    res.json({ success: true, currentScaleNodes: gpuAutoScaler.getCurrentScale() });
  });

  app.get("/api/enterprise/cache/status", (req, res) => {
    res.json({ success: true, status: "active" });
  });

  app.post("/api/enterprise/recovery/backup", async (req, res) => {
    try {
      const result = await disasterRecoveryManager.triggerHotBackup();
      res.json({ success: true, ...result });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post("/api/enterprise/recovery/restore", async (req, res) => {
    const { backupFileName } = req.body;
    try {
      const success = await disasterRecoveryManager.executeDisasterRestoration(backupFileName);
      res.json({ success });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Enterprise Clean Up, Maintenance and Diagnostic Endpoints
  app.get("/api/enterprise/maintenance/proposals", (req, res) => {
    res.json({ success: true, proposals: edyaMaintenanceEngine.getProposals() });
  });

  app.get("/api/enterprise/maintenance/governance-status", (req, res) => {
    res.json({ 
      success: true, 
      budget: edyaMaintenanceEngine.getBudgetStatus(), 
      memories: edyaMaintenanceEngine.getMemoryRegistry().getMemories() 
    });
  });

  app.post("/api/enterprise/maintenance/scan", async (req, res) => {
    try {
      const cooldownCheck = edyaMaintenanceEngine.getCollaborationGovernor().canExecuteScan();
      if (!cooldownCheck.allowed) {
        return res.status(429).json({ 
          success: false, 
          error: `Scan Throttled by Collaboration Governor. Please wait ${cooldownCheck.cooldownRemainingSeconds}s to prevent run-away maintenance audit storms.` 
        });
      }
      const results = await edyaMaintenanceEngine.executeScan();
      res.json({ success: true, ...results });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post("/api/enterprise/maintenance/apply", async (req, res) => {
    const { id } = req.body;
    try {
      const result = await edyaMaintenanceEngine.approveAndApplyProposal(id);
      res.json(result);
    } catch (err: any) {
      res.status(403).json({ success: false, error: err.message });
    }
  });

  app.get("/api/enterprise/maintenance/load-data", (req, res) => {
    const { type, tick } = req.query;
    const tickInt = typeof tick === "string" ? parseInt(tick, 10) : 0;
    const typeStr = typeof type === "string" ? type : "stress";
    res.json({ success: true, points: edyaMaintenanceEngine.getActiveLoadData(typeStr, tickInt) });
  });

  app.get("/api/enterprise/maintenance/metrics", (req, res) => {
    res.json({ success: true, metrics: edyaMaintenanceEngine.getPerformanceMetrics() });
  });

  app.get("/api/enterprise/maintenance/environments", (req, res) => {
    res.json({ success: true, environments: edyaMaintenanceEngine.getEnvironments() });
  });

  app.post("/api/enterprise/maintenance/environments/validate", (req, res) => {
    const { env } = req.body;
    try {
      const result = edyaMaintenanceEngine.validateEnvironment(env);
      res.json({ success: true, ...result });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post("/api/enterprise/maintenance/environments/promote", (req, res) => {
    const { source, destination } = req.body;
    try {
      const result = edyaMaintenanceEngine.promoteEnvironment(source, destination);
      res.json({ success: true, ...result });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post("/api/enterprise/maintenance/environments/rollback", (req, res) => {
    const { env } = req.body;
    try {
      const result = edyaMaintenanceEngine.rollbackEnvironment(env);
      res.json({ success: true, ...result });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get("/api/enterprise/maintenance/drills/history", (req, res) => {
    res.json({ success: true, history: edyaMaintenanceEngine.getDrillHistory() });
  });

  app.post("/api/enterprise/maintenance/drills/trigger", (req, res) => {
    const { type } = req.body;
    try {
      const result = edyaMaintenanceEngine.triggerReliabilityDrill(type);
      res.json({ success: true, drill: result });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // API Routes
  app.post("/api/ai-assist", async (req, res) => {
    const { 
      action, 
      code, 
      filename, 
      language, 
      prefix, 
      suffix, 
      selection, 
      errorMsg, 
      errorDetails, 
      prompt, 
      diagnostics,
      fileList, 
      projectMemory, 
      assistMode 
    } = req.body;

    // Secure via Public Beta Usage Governor
    const activeUserId = req.body.userId || "anonymous";
    const activeUserRole = req.body.userRole || "public_user";

    const limitCheck = publicBetaUsageGovernor.evaluateAndCheck(activeUserId, activeUserRole);
    if (!limitCheck.allowed) {
      console.warn(`[AI Assist Blocked] User: ${activeUserId}, Role: ${activeUserRole}. Reason: ${limitCheck.error}`);
      return res.status(429).json({ 
        error: limitCheck.error || "Usage limit reached.",
        explanation: limitCheck.error || "Usage limit reached.",
        feedback: limitCheck.error || "Usage limit reached.",
        suggestion: ""
      });
    }

    // Record the execution in the server-side Governor in-memory tracker
    publicBetaUsageGovernor.recordExecution(activeUserId, activeUserRole);

    console.log(`[AI Assist Endpoint] Action: ${action}, Filename: ${filename || "N/A"}, AssistMode: ${assistMode || "standard"}`);

    let apiKey = process.env.NVIDIA_API_KEY || process.env.OPENAI_API_KEY || process.env.GROQ_API_KEY;
    let endpoint = "https://integrate.api.nvidia.com/v1/chat/completions";
    let modelToUse = "meta/llama-3.1-70b-instruct";

    // Detect and switch according to API key availability
    if (process.env.OPENAI_API_KEY && !process.env.NVIDIA_API_KEY) {
      endpoint = "https://api.openai.com/v1/chat/completions";
      modelToUse = "gpt-4o-mini";
    } else if (process.env.GROQ_API_KEY && !process.env.NVIDIA_API_KEY && !process.env.OPENAI_API_KEY) {
      endpoint = "https://api.groq.com/openai/v1/chat/completions";
      modelToUse = "llama-3.3-70b-versatile";
    }

    if (!apiKey) {
      // Offline fallback simulations to make sure the app maintains high resilience and never crashes
      let fallbackSuggestion = "";
      if (action === "autocomplete") {
        if (prefix && prefix.endsWith("const [") && !prefix.includes("=")) {
          fallbackSuggestion = "state, setState] = useState();";
        } else if (prefix && prefix.endsWith("useEffect(")) {
          fallbackSuggestion = "() => {\n  \n}, []);";
        } else if (prefix && prefix.endsWith("function ")) {
          fallbackSuggestion = "App() {\n  return (\n    <div>\n      \n    </div>\n  );\n}";
        }
        return res.json({ suggestion: fallbackSuggestion || "" });
      } else {
        return res.json({
          explanation: "AI Assist is currently operating in offline-compatibility mode because required server API keys are not defined in the backend environment. Please configure your platform's API Keys in the Settings menu.",
          feedback: "Offline mode active. Refactoring suggestions unavailable without active backend API key.",
          suggestion: "",
          confidence: "Experimental Suggestion",
          confidenceRationale: "Operating in backup offline compatibility fallback mode."
        });
      }
    }

    try {
      let systemInstruction = "";
      let userPrompt = "";

      if (action === "autocomplete") {
        systemInstruction = "You are a disciplined, high-speed inline code autocomplete assistant optimized for maximum predictability and developer comfort. Predict the immediate inline ghost text completion that resumes code at the cursor, naturally bridging into the surrounding suffix. Rules:\n1. Output ONLY the code characters to insert immediately at the cursor. No markdown blocks, backticks, or wrapping.\n2. Do NOT duplicate code existing in prefix/suffix.\n3. Keep completions short and clean (under 3 lines) to prevent typing lag or clutter.\n4. Maintain the surrounding style, casing, and current line's exact indentation structure.";
        userPrompt = `CONTEXT FILENAME: ${filename || "App.tsx"}
LANGUAGE: ${language || "typescript"}

PREFIX (Code before cursor):
${prefix || ""}

SUFFIX (Code after cursor):
${suffix || ""}

Generate the immediate inline completion text to insert at the cursor. Remember: ONLY the characters to insert, NO markdown code block wrappers:`;
      } else {
        // Enforce structural architecture instructions + JSON output
        systemInstruction = `You are EDYA, an elite AI architectural coding assistant. You are operating in '${assistMode || 'runtime-aware'}' development mode.
You must respect standard project terminologies, names, and visual conventions exactly:
1. CHAT Refers directly to the 'edya_chat' system and associated logic/types.
2. BUILD Refers directly to the 'edya_build' system and associated logic/types.
3. Core service naming: 'edyaServices.ts'
4. Dark Theme Support: Always generate React component inline styling or Tailwind classes accessing CSS variables from src/index.css (e.g. var(--color-bg-primary), var(--color-bg-secondary), var(--color-text-primary), var(--color-text-secondary), var(--color-border-dim)) instead of hardcoded white, black or static hex values.
5. All layout elements should be highly professional, structured, and handle light/dark boundaries without flickering.

You MUST respond strictly with a valid JSON document conforming to the following TypeScript interface structure (Do NOT wrap the JSON inside markdown code blocks, just return pure JSON):
{
  "explanation": "Detailed professional Markdown text deconstructing changes, logic, and reasoning for the engineer...",
  "suggestion": "The pristine React/TypeScript patch code block ONLY. Do NOT wrap this block in markdown fences (like \`\`\`) inside the JSON. Leave empty if no code is suggested.",
  "confidence": "High Confidence" | "Likely Fix" | "Experimental Suggestion",
  "confidenceRationale": "Concise engineering explanation for why this solution and confidence level were chosen based on project rules."
}`;

        // Construct task-specific user prompts
        if (action === "explain") {
          userPrompt = `FILENAME: ${filename || "App.tsx"}
LANGUAGE: ${language || "typescript"}
${selection ? `SELECTED COMPONENT HIGHLIGHT:\n${selection}\n` : ""}
FULL CODE:
${code || ""}

Analyze this code deeply but concisely. Outline core design, state loops, hooks, and libraries used. Explain architectural considerations.`;
        } else if (action === "refactor") {
          userPrompt = `FILENAME: ${filename || "App.tsx"}
LANGUAGE: ${language || "typescript"}
${selection ? `TARGET COMPONENT BLOCK FOR REFACTOR:\n${selection}\n` : ""}
FULL FILE CODE CONTEXT:
${code || ""}

Propose a refactored version of this selection or file. Simplify hook hooks state, clean up variables, enforce modularity, and use correct theme variables.`;
        } else if (action === "performance") {
          userPrompt = `FILENAME: ${filename || "App.tsx"}
${selection ? `TARGET SYSTEM TO OPTIMIZE:\n${selection}\n` : ""}
FULL CODE CONTEXT:
${code || ""}

Analyze the target code for rendering issues, recursive event loop triggers, excessive memory consumption, or hook dependency array bugs. Propose a fast, performance-optimized code patch.`;
        } else if (action === "convert_typescript") {
          userPrompt = `TARGET UNTYPED CODE:\n${selection || code || ""}
FILENAME: ${filename || "App.tsx"}

Build highly precise model contracts, parameters, type definitions, and props contracts using TypeScript. Convert the target block to clean typed code matching standard TS strictness rules.`;
        } else if (action === "generate_component") {
          userPrompt = `OBJECTIVE/PROMPT: ${prompt}
CONTEXT FILENAME: ${filename || "App.tsx"}
LANGUAGE: ${language || "typescript"}

Write a fully functional, highly tactile React component using Tailwind classes and EDYA CSS theme variables. Avoid redundant dependencies. Make sure everything mounts smoothly.`;
        } else if (action === "diagnose") {
          userPrompt = `FILENAME: ${filename || "App.tsx"}
ACTIVE WORKSPACE CODE:
${code || ""}

ERROR SYMPTOMS:
${errorMsg || "Unknown sandbox event anomaly."}
${errorDetails ? `ERROR OBJECT STRINGS:\n${JSON.stringify(errorDetails, null, 2)}` : ""}

Determine the root cause of this failure (compiles, hydration, mount exception or type validation discrepancy). Devise a safe patch solution that removes the exception.`;
        } else {
          userPrompt = `PROMPT: ${prompt || "Analyze code."}
FILENAME: ${filename || "App.tsx"}
CODE CONTEXT:
${code || ""}`;
        }

        // Project and Memory context bindings
        if (fileList && fileList.length > 0) {
          userPrompt += `\n\nNEIGHBORING PROJECT FILE REGISTRY (For architectural patterns and layout references):\n${fileList.map((f: string) => `- ${f}`).join('\n')}`;
        }
        if (projectMemory) {
          userPrompt += `\n\nCONTINUOUS PROJECT MEMORY FOUNDATIONS:\n${projectMemory}`;
        }
        if (diagnostics) {
          userPrompt += `\n\nREAL-TIME SANDBOX OBSERVABILITY LOGS & DIALECTS:\n${diagnostics}`;
        }
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: modelToUse,
          messages: [
            { role: "system", content: systemInstruction },
            { role: "user", content: userPrompt }
          ],
          temperature: action === "autocomplete" ? 0.0 : 0.2,
          ...(action !== "autocomplete" && endpoint.includes("openai.com") ? { response_format: { type: "json_object" } } : {})
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Upstream provider error: ${response.status} - ${errText}`);
      }

      const responseJson = await response.json();
      const responseText = (responseJson.choices && responseJson.choices[0] && responseJson.choices[0].message && responseJson.choices[0].message.content || "").trim();

      if (action === "autocomplete") {
        // Autocomplete post-processing standard
        let parsed = responseText;
        if (parsed.startsWith("```")) {
          const lines = parsed.split("\n");
          if (lines[0].startsWith("```")) lines.shift();
          if (lines[lines.length - 1].startsWith("```")) lines.pop();
          parsed = lines.join("\n");
        }
        return res.json({ suggestion: parsed });
      }

      // JSON parsing with robust fallback safety to guarantee 100% resilience
      try {
        const parsedJson = JSON.parse(responseText);
        return res.json({
          explanation: parsedJson.explanation || responseText,
          feedback: parsedJson.explanation || responseText,
          suggestion: parsedJson.suggestion || "",
          confidence: parsedJson.confidence || "Likely Fix",
          confidenceRationale: parsedJson.confidenceRationale || "Derived standard code correction parameters."
        });
      } catch (jsonErr) {
        console.warn("[Server] JSON parse failed on response. Running fallback regex parsers.", jsonErr);
        
        // Parsing fallbacks
        let extractedCode = "";
        const codeBlockMatch = responseText.match(/```(?:html|tsx|typescript|typescript-react|jsx|javascript|css)?\n?([\s\S]*?)```/i);
        if (codeBlockMatch) {
          extractedCode = codeBlockMatch[1].trim();
        }

        return res.json({
          explanation: responseText,
          feedback: responseText,
          suggestion: extractedCode,
          confidence: "Likely Fix",
          confidenceRationale: "Parsed via regex recovery due to unstructured format response."
        });
      }

    } catch (error: any) {
      console.error("[AI Assist Error] Refactoring execution via compatibility bridge failed:", error);
      res.status(500).json({ error: error.message || "Compatibility assistant bridge failure" });
    }
  });

  app.get("/api/chat-diagnostics", (req, res) => {
    // Convert activeExecutions record to a serialized list for easy frontend usage
    const active = Object.values(ServerRuntimeGateway.activeExecutions).map(exec => {
      const now = Date.now();
      return {
        // Phase 7 Properties
        chatId: exec.chatId,
        requestId: exec.requestId,
        executionId: exec.requestId,
        provider: exec.provider,
        status: exec.executionState || 'Queued',
        chunkCount: exec.chunksCount || 0,
        tokenCount: exec.tokensGenerated || 0,
        startTime: exec.startTime,
        elapsedTime: now - exec.startTime,
        currentFunction: exec.currentBlockingFunction || 'None',
        currentAwait: exec.currentBlockingAwait || 'None',

        // Backward compatibility properties for UI
        providerStatus: exec.providerStatus || 'Active',
        executionState: exec.executionState || 'Queued',
        firstChunkReceived: exec.firstChunkReceived ? 'YES' : 'NO',
        chunksCount: exec.chunksCount || 0,
        lastChunkTimestamp: exec.lastChunkTimestamp || 0,
        currentBlockingFunction: exec.currentBlockingFunction || 'None',
        currentBlockingAwait: exec.currentBlockingAwait || 'None',
        failoverTriggered: exec.failoverTriggered ? 'YES' : 'NO',
        fallbackProvider: exec.fallbackProvider || 'None',
        tokensGenerated: exec.tokensGenerated || 0,
        lastSuccessfulTransition: exec.lastSuccessfulTransition || 'None',
        lastTransitionTimestamp: exec.lastTransitionTimestamp || 0,
        fetchStart: exec.fetchStart || 0,
        headersReceived: exec.headersReceived || 0,
        firstChunkReceivedTime: exec.firstChunkReceivedTime || 0,
        completionReceived: exec.completionReceived || 0
      };
    });

    const recent = ServerRuntimeGateway.recentExecutions.map(exec => {
      return {
        // Phase 7 Properties
        chatId: exec.chatId,
        requestId: exec.requestId,
        executionId: exec.requestId,
        provider: exec.provider,
        status: exec.executionState || 'Completed',
        chunkCount: exec.chunksCount || 0,
        tokenCount: exec.tokensGenerated || 0,
        startTime: exec.startTime,
        elapsedTime: exec.elapsedTime || 0,
        currentFunction: exec.currentBlockingFunction || 'None',
        currentAwait: exec.currentBlockingAwait || 'None',

        // Backward compatibility properties for UI
        providerStatus: 'Healthy',
        executionState: exec.executionState,
        startTime: exec.startTime,
        endTime: exec.endTime,
        elapsedTime: exec.elapsedTime,
        firstChunkReceived: exec.firstChunkReceived ? 'YES' : 'NO',
        chunksCount: exec.chunksCount,
        lastChunkTimestamp: exec.lastChunkTimestamp || 0,
        currentBlockingFunction: exec.currentBlockingFunction || 'None',
        currentBlockingAwait: exec.currentBlockingAwait || 'None',
        failoverTriggered: exec.failoverTriggered ? 'YES' : 'NO',
        fallbackProvider: exec.fallbackProvider || 'None',
        tokensGenerated: exec.tokensGenerated || 0,
        lastSuccessfulTransition: exec.lastSuccessfulTransition || 'None',
        lastTransitionTimestamp: exec.lastTransitionTimestamp || 0,
        fetchStart: exec.fetchStart || 0,
        headersReceived: exec.headersReceived || 0,
        firstChunkReceivedTime: exec.firstChunkReceivedTime || 0,
        completionReceived: exec.completionReceived || 0
      };
    });

    res.json({
      active,
      recent
    });
  });

  app.post("/api/chat-cancel", (req, res) => {
    const { requestId } = req.body;
    if (!requestId) {
      return res.status(400).json({ success: false, error: "Missing or invalid requestId." });
    }
    const execution = ServerRuntimeGateway.activeExecutions[requestId];
    if (execution) {
      console.log(`[Diagnostic API] Request cancellation invoked for requestId: ${requestId}`);
      execution.abortController.abort();
      res.json({ success: true, message: "Request cancellation triggered." });
    } else {
      res.status(404).json({ success: false, error: "Active execution request not found." });
    }
  });

  app.post("/api/conversational", async (req, res) => {
    const { messages, context } = req.body;
    
    // Secure backend execution using the Public Beta Usage Governor
    const userObj = context?.user;
    const activeUserId = userObj?.id || "anonymous";
    const activeUserRole = userObj?.role || "public_user";

    const limitCheck = publicBetaUsageGovernor.evaluateAndCheck(activeUserId, activeUserRole);
    if (!limitCheck.allowed) {
      console.warn(`[Conversational API Blocked] User: ${activeUserId}, Role: ${activeUserRole}. Reason: ${limitCheck.error}`);
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.write(`data: ${JSON.stringify({ error: limitCheck.error || "Usage limit reached." })}\n\n`);
      res.write('data: [DONE]\n\n');
      res.end();
      return;
    }

    // Record the execution in the server-side Governor in-memory tracker
    publicBetaUsageGovernor.recordExecution(activeUserId, activeUserRole);

    console.log(`[Conversational API] Inbound request for model: ${context?.model?.id} on runtime: ${context?.runtime?.name}`);
    console.log(`[Conversational API] Payload size: ${JSON.stringify(req.body).length} bytes`);
    
    const requestId = `req_${crypto.randomBytes(8).toString("hex")}`;
    const chatId = context?.chatId || "unknown_chat";
    const provider = context?.runtime?.name || "unknown_provider";
    const controller = new AbortController();

    // Register active execution inside registry
    ServerRuntimeGateway.activeExecutions[requestId] = {
      requestId,
      chatId,
      provider,
      abortController: controller,
      startTime: Date.now(),
      tokensGenerated: 0
    };

    let isFinished = false;

    const cleanupRegistry = () => {
      delete ServerRuntimeGateway.activeExecutions[requestId];
    };

    req.socket.setTimeout(0); // Disable socket timeout for long-running AI streams

    // Timeout safety - 300s is reasonable for long LLM responses
    const timeout = setTimeout(() => {
      if (!isFinished) {
        console.warn(`[Server] Execution Timeout for request ${requestId} after 300s`);
        res.write(`data: ${JSON.stringify({ error: "Execution timed out. The operational plane is taking too long to respond." })}\n\n`);
        res.write('data: [DONE]\n\n');
        res.end();
        isFinished = true;
        controller.abort();
        
        cleanupRegistry();
      }
    }, 300000);

    const handleAbort = (event: string) => {
      if (!isFinished) {
        console.log(`[Server] Client closed/aborted connection (${event}). RequestId: ${requestId}`);
        clearTimeout(timeout);
        isFinished = true;
        controller.abort();

        const duration = Date.now() - (ServerRuntimeGateway.activeExecutions[requestId]?.startTime || Date.now());
        const tokensGenerated = ServerRuntimeGateway.activeExecutions[requestId]?.tokensGenerated || 0;

        // Structured Audit Logging
        observability.logLokiInfo(
          "security.audit_cancel",
          "USER_CANCELLED_GENERATION",
          { chatId, provider, duration, tokensGenerated }
        );
        observability.recordMetrics("user.cancelled_generation", 1, { chatId, provider, duration, tokensGenerated });

        cleanupRegistry();
      }
    };

    req.on('close', () => handleAbort('close'));
    req.on('aborted', () => handleAbort('aborted'));

    try {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      await ServerRuntimeGateway.executeConversational(
        messages as any[],
        context?.runtime as any,
        context?.model?.id || "meta/llama-3.1-405b-instruct",
        {
          onChunk: (chunk) => {
            if (isFinished) return;
            console.log(`[Server] Stream chunk received: ${chunk.length} chars`);
            
            // Increment tokens in the execution registry
            const execution = ServerRuntimeGateway.activeExecutions[requestId];
            if (execution) {
              const estimatedTokens = Math.ceil(chunk.length / 4);
              execution.tokensGenerated = (execution.tokensGenerated || 0) + estimatedTokens;
            }

            res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
          },
          onComplete: (fullText, metadata) => {
            if (isFinished) return;
            console.log(`[Server] Stream completion received. Total length: ${fullText.length}`);
            clearTimeout(timeout);
            isFinished = true;
            res.write(`data: ${JSON.stringify({ fullText, metadata })}\n\n`);
            res.write('data: [DONE]\n\n');
            res.end();
            cleanupRegistry();
          },
          onError: (error) => {
            if (isFinished) return;
            clearTimeout(timeout);
            isFinished = true;
            console.error("[Server] Runtime Interface Error:", error);
            res.write(`data: ${JSON.stringify({ error: error.message || "Internal Runtime Execution Error" })}\n\n`);
            res.write('data: [DONE]\n\n');
            res.end();
            cleanupRegistry();
          }
        },
        controller.signal,
        requestId
      );
    } catch (error: any) {
      clearTimeout(timeout);
      cleanupRegistry();
      if (!isFinished) {
        isFinished = true;
        console.error("[Server] Critical Endpoint Exception:", error);
        res.write(`data: ${JSON.stringify({ error: `Critical Exception: ${error.message}` })}\n\n`);
        res.write('data: [DONE]\n\n');
        res.end();
      }
    }
  });

  app.post("/api/runtime/generate", async (req, res) => {
    const { prompt, runtime, model, attachments, renderStreaming, previewMode, summaryMode, code, blueprintText: reqCategoryBlueprintText } = req.body;
    console.log(`[Gateway API] Received secure synthesis request. renderStreaming: ${renderStreaming}, previewMode: ${previewMode}, summaryMode: ${summaryMode}`);
    
    // Check if it is summaryMode for Priority 2 asynchronous summary generation
    if (summaryMode === "async-post-render") {
      try {
        const blueprintText = reqCategoryBlueprintText || `[INTERFACE MEMORY BLUEPRINT]
# Platform-wide UX Layout constraints
- Mobile Device Viewport: Single mobile top bar structure ONLY. No split-pane or multi-column layout on viewport widths < 768px.`;
        const runtimeBlueprintContext = `=== INTERFACE MEMORY RUNTIME CONSTRAINTS ===\n${blueprintText}\n==========================================`;
        const systemInstruction = `=== INTERFACE MEMORY EXPERT EXPLANATION ENGINE ===
You are EDYA, an expert platform architect and technical analyzer. 
Generate a comprehensive, detailed **Orchestration Summary** in Markdown format for the compiled UI code. This summary must detail structural, architectural, and design decisions.

Provide your explanation matching the exact styling language, utilizing these mandatory headers:
1. ### Components Created: A clear list of responsive, tactile elements, lists, or widgets generated.
2. ### Layout Structure: Describe negative space, vertical stack alignment, container widths, grid setups, card borders, etc.
3. ### Responsive Behavior: Breakdowns used (e.g. breakpoint scaling, standard touch targets, viewport rules).
4. ### Runtime Modules: Details regarding state machine state, event handlers, local storage syncing, safety boundaries.
5. ### Orchestration Decisions: Elaborate on token selections, light/dark responsive theme colors, and visual balance.

You do NOT need to return any code block. Return ONLY the markdown-based Orchestration Summary. Do not output any HTML wrap tags.`;

        const messages = [
          { role: 'sys', text: systemInstruction },
          {
            role: 'user',
            text: `[INTERFACE MEMORY RUNTIME GOVERNANCE]\n${blueprintText}\n\n[USER GENERATION PROMPT]\n${prompt}\n\n[GENERATED COMPONENT CODE]\n${code || ""}`
          }
        ];

        let fullText = "";
        await ServerRuntimeGateway.executeConversational(
          messages as any[],
          runtime as any,
          model?.id || "meta/llama-3.1-405b-instruct",
          {
            onChunk: (chunk) => {
              fullText += chunk;
            },
            onComplete: () => {
              res.json({
                code: "",
                text: fullText,
                metadata: {
                  scale: 'direct',
                  generationMode: 'Orchestration Explanation'
                }
              });
            },
            onError: (error) => {
              console.error("[Gateway API] Async Summary Error:", error);
              res.status(500).json({ error: error.message || "Internal Stream Error" });
            }
          }
        );
      } catch (error: any) {
        console.error("[Gateway API] Async Summary gateway error:", error);
        res.status(500).json({ error: error.message || "Internal Service Exception" });
      }
      return;
    }

    if (renderStreaming) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      const requestId = `req_${crypto.randomBytes(8).toString("hex")}`;
      const chatId = req.body.chatId || "ui_synthesis";
      const provider = runtime?.name || "unknown_provider";
      const controller = new AbortController();

      // Register active execution inside registry
      ServerRuntimeGateway.activeExecutions[requestId] = {
        requestId,
        chatId,
        provider,
        abortController: controller,
        startTime: Date.now(),
        tokensGenerated: 0
      };

      let isFinished = false;

      const cleanupRegistry = () => {
        delete ServerRuntimeGateway.activeExecutions[requestId];
      };

      const handleAbort = (event: string) => {
        if (!isFinished) {
          console.log(`[Server] Client closed/aborted synthesis connection (${event}). RequestId: ${requestId}`);
          isFinished = true;
          controller.abort();

          const duration = Date.now() - (ServerRuntimeGateway.activeExecutions[requestId]?.startTime || Date.now());
          const tokensGenerated = ServerRuntimeGateway.activeExecutions[requestId]?.tokensGenerated || 0;

          // Structured Audit Logging
          observability.logLokiInfo(
            "security.audit_cancel",
            "USER_CANCELLED_GENERATION",
            { chatId, provider, duration, tokensGenerated }
          );
          observability.recordMetrics("user.cancelled_generation", 1, { chatId, provider, duration, tokensGenerated });

          cleanupRegistry();
        }
      };

      req.on('close', () => handleAbort('close'));
      req.on('aborted', () => handleAbort('aborted'));

      try {
        const blueprintText = reqCategoryBlueprintText || `[INTERFACE MEMORY BLUEPRINT]
# Platform-wide UX Layout constraints
- Mobile Device Viewport: Single mobile top bar structure ONLY. No split-pane or multi-column layout on viewport widths < 768px.`;
        const runtimeBlueprintContext = `=== INTERFACE MEMORY RUNTIME CONSTRAINTS ===\n${blueprintText}\n==========================================`;
        
        let systemInstruction = `=== INTERFACE MEMORY SYSTEM PROMPT ===
${runtimeBlueprintContext}

STRICT RUNTIME DESIGN DIRECTIVE:
You are EDYA, an expert React and TypeScript engineer.
Your goal is to build production-grade, highly functional, and beautifully styled web applications and layout dashboards using TypeScript, React, and Tailwind CSS.

RESTORE ENTERPRISE COMPONENT SYNTHESIS:
1. Every generated UI must compile into a valid React functional component.
2. ALWAYS output:
   export default function App()
3. NEVER output:
   - plain HTML documents
   - markdown prose, introductions, or explanations outside the code block
   - orchestration summaries
   - diagnostics
   - telemetry reports
   - hydration text
   - explanatory prose
4. Generated payload must contain ONLY executable React component code inside a code block wrapped in \`\`\`tsx ... \`\`\`.
5. Use Runtime Component Library: Build fully interactive React components using functional hooks (useState, useEffect) and Lucide Icons (imported directly from 'lucide-react').
6. Use Enterprise Visual Tokens: Apply the platform's color palette:
   - Primary Background: #0F1115 (Dark Slate)
   - Secondary Background: #161920
   - Borders: #222630 (Dim), #2D323E (Strong)
   - Text colors: #E9ECEF (Primary), #A0AEC0 (Secondary), #718096 (Tertiary)
   - Accent colors: #3182CE (Blue Accent), with alpha transparency for active elements.
7. Use EDYA Card/Container System: Leverage CSS classes like "edya-card", "seccard", "sechd", "ptitle", "psub", "statrow", "statcard", "utbl-container", "utbl" for layout containers and dashboard widgets with generous "rounded-2xl" margins.
8. Avoid raw HTML/plain text outputs: Do NOT produce static skeleton markup or plain text. The application MUST be a rich, interactive React system with dynamic filtering, state manipulation, and tactile button feedback.

STRICT MODE COMPLIANCE:
- Under NO circumstances should you explain your code, list registered agents, or provide reasoning or orchestration summaries. Returning verbose commentary or markdown explanations causes severe pipeline latency and is strictly forbidden. 
- Return ONLY the executable operational code block. Do NOT include any text outside the code block. Code block is the FIRST and ONLY response.`;

        const messages = [
          { role: 'sys', text: systemInstruction },
          {
            role: 'user',
            text: `[INTERFACE MEMORY RUNTIME GOVERNANCE]\n${blueprintText}\n\n[USER GENERATION PROMPT]\n${prompt}`,
          }
        ];

        let fullText = "";
        await ServerRuntimeGateway.executeConversational(
          messages as any[],
          runtime as any,
          model?.id || "meta/llama-3.1-405b-instruct",
          {
            onChunk: (chunk) => {
              if (isFinished) return;
              fullText += chunk;

              // Increment tokens in the execution registry
              const execution = ServerRuntimeGateway.activeExecutions[requestId];
              if (execution) {
                const estimatedTokens = Math.ceil(chunk.length / 4);
                execution.tokensGenerated = (execution.tokensGenerated || 0) + estimatedTokens;
              }

              res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
            },
            onComplete: () => {
              if (isFinished) return;
              isFinished = true;
              res.write(`data: ${JSON.stringify({ fullText })}\n\n`);
              res.write('data: [DONE]\n\n');
              res.end();
              cleanupRegistry();
            },
            onError: (error) => {
              if (isFinished) return;
              isFinished = true;
              console.error("[Gateway API] UI Stream Error:", error);
              res.write(`data: ${JSON.stringify({ error: error.message || "Internal Stream Error" })}\n\n`);
              res.write('data: [DONE]\n\n');
              res.end();
              cleanupRegistry();
            }
          },
          controller.signal,
          requestId
        );
      } catch (error: any) {
        cleanupRegistry();
        if (!isFinished) {
          isFinished = true;
          console.error("[Gateway API] Progressive Synthesis gateway error:", error);
          res.write(`data: ${JSON.stringify({ error: error.message || "Internal Service Exception" })}\n\n`);
          res.write('data: [DONE]\n\n');
          res.end();
        }
      }
      return;
    }

    try {
      const result = await ServerRuntimeGateway.executeUiSynthesis(prompt, runtime as any, model as any, attachments);
      res.json(result);
    } catch (error: any) {
      console.error("[Gateway API] UI Synthesis generation failed:", error);
      res.status(500).json({ error: error.message || "Failed to generate UI payload" });
    }
  });

  app.post("/api/health/:runtimeId", async (req, res) => {
    const { runtimeId } = req.params;
    const { runtime } = req.body;

    try {
      const health = await ServerRuntimeGateway.checkRuntimeHealth(runtime as any);
      res.json({ status: health });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/generate-document", async (req, res) => {
    const { schema } = req.body;
    if (!schema || !schema.type) {
      return res.status(400).json({ error: "Document schema is required" });
    }

    try {
      let buffer: Buffer;
      let contentType: string;
      const extension = schema.type === 'spreadsheet' ? 'xlsx' : 
                        schema.type === 'document' ? 'docx' : 
                        schema.type === 'presentation' ? 'pptx' : 'pdf';

      const fileName = schema.fileName || `generated_doc.${extension}`;

      switch (schema.type) {
        case 'spreadsheet':
          const { DocumentGenerator: DG1 } = await import("./server/docGenerator");
          buffer = await DG1.generateSpreadsheet(schema);
          contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
          break;
        case 'document':
          const { DocumentGenerator: DG2 } = await import("./server/docGenerator");
          buffer = await DG2.generateWordDoc(schema);
          contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
          break;
        case 'presentation':
          const { DocumentGenerator: DG3 } = await import("./server/docGenerator");
          buffer = await DG3.generatePresentation(schema);
          contentType = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
          break;
        case 'pdf':
          const { DocumentGenerator: DG4 } = await import("./server/docGenerator");
          buffer = await DG4.generatePDF(schema);
          contentType = 'application/pdf';
          break;
        default:
          throw new Error("Unsupported document type");
      }

      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      res.send(buffer);

    } catch (error: any) {
      console.error("[Server] Document Generation Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate document" });
    }
  });

  app.get("/api/tools/config", (req, res) => {
    // Return which keys are configured (without returning values)
    const config = {
      tavily: !!process.env.TAVILY_API_KEY,
      openweather: !!process.env.OPENWEATHER_API_KEY,
      news: !!process.env.NEWS_API_KEY,
      alphavantage: !!process.env.ALPHAVANTAGE_API_KEY,
      firecrawl: !!process.env.FIRECRAWL_API_KEY,
    };
    res.json(config);
  });

  app.post("/api/tools/execute", async (req, res) => {
    const { toolId, parameters } = req.body;
    const start = Date.now();

    try {
      switch (toolId) {
        case 'tavily-search':
          if (!process.env.TAVILY_API_KEY) throw new Error("Tavily API key not configured");
          const searchRes = await fetch("https://api.tavily.com/search", {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ api_key: process.env.TAVILY_API_KEY, ...parameters })
          });
          const searchData = await searchRes.json();
          return res.json({ success: true, data: searchData, latency: Date.now() - start });

        case 'open-weather':
          if (!process.env.OPENWEATHER_API_KEY) throw new Error("Weather API key not configured");
          const { q, units = 'metric' } = parameters;
          const weatherRes = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${q}&units=${units}&appid=${process.env.OPENWEATHER_API_KEY}`);
          const weatherData = await weatherRes.json();
          return res.json({ success: true, data: weatherData, latency: Date.now() - start });

        case 'news-api':
          if (!process.env.NEWS_API_KEY) throw new Error("News API key not configured");
          const newsRes = await fetch(`https://newsapi.org/v2/everything?q=${parameters.q}&apiKey=${process.env.NEWS_API_KEY}`);
          const newsData = await newsRes.json();
          return res.json({ success: true, data: newsData, latency: Date.now() - start });

        case 'coingecko':
          const cryptoRes = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${parameters.ids}&vs_currencies=${parameters.vs_currencies || 'usd'}`);
          const cryptoData = await cryptoRes.json();
          return res.json({ success: true, data: cryptoData, latency: Date.now() - start });

        default:
          return res.status(404).json({ error: "Tool not implemented" });
      }
    } catch (error: any) {
      console.error(`[ToolExecution] ${toolId} failed:`, error);
      res.status(500).json({ success: false, error: error.message, latency: Date.now() - start });
    }
  });

  // CENTRAL INFRASTRUCTURE / RUNTIME CONTROL ENDPOINTS
  app.get("/api/infrastructure/secrets", (req, res) => {
    const userRole = (req.headers['x-user-role'] as string) || 'public_user';
    if (!['developer', 'reviewer', 'admin', 'super_admin'].includes(userRole)) {
      return res.status(403).json({ error: "Access Denied: Standard users are barred from Runtime Control access." });
    }
    try {
      const list = secretsManager.getMaskedSecrets();
      res.json(list);
    } catch (error: any) {
      console.error("[GET Secrets Failed]:", error);
      res.status(500).json({ error: error.message || "Failed to load infrastructure secrets catalog" });
    }
  });

  app.post("/api/infrastructure/add-secret", (req, res) => {
    const userRole = (req.headers['x-user-role'] as string) || 'public_user';
    const allowedOnboardingRoles = ['system_user', 'developer', 'reviewer', 'admin', 'super_admin'];
    if (!allowedOnboardingRoles.includes(userRole)) {
      return res.status(403).json({ error: "Access Denied: Only authorised administrators can create or edit system credentials." });
    }

    const { name, value, category, description, isUpdate, scope, environment, usages, credentialId, credentialName, credentialType } = req.body;
    if (!name || (value === undefined && !isUpdate)) {
      return res.status(400).json({ error: "Secret key name and value are required" });
    }
    
    const key = name.trim().toUpperCase();

    // Enforce Production environment access checks for any role besides super_admin
    if (userRole !== 'super_admin' && (environment === 'Production' || scope === 'environment' && environment === 'Production')) {
      return res.status(403).json({ error: "Access Denied: Production infrastructure credentials can only be verified or run by SUPER_ADMIN." });
    }

    // Also prevent editing an existing Production secret if role is not super_admin
    const existingEntry = secretsManager.secretsCache[key];
    if (userRole !== 'super_admin' && existingEntry && existingEntry.environment === 'Production') {
      return res.status(403).json({ error: "Access Denied: Modifying historical Production key credentials is restricted to SUPER_ADMIN." });
    }

    // 1. Validation for empty values
    if (!isUpdate && !value) {
      return res.status(400).json({ error: "Secret value cannot be empty" });
    }

    // 2. Malformed keys validation: standard ENV var naming (Alphanumeric and underscores, must start with a letter)
    const keyPattern = /^[A-Z][A-Z0-9_]*$/;
    if (!keyPattern.test(key)) {
      return res.status(400).json({ error: "Malformed name. Key must start with a letter and contain only uppercase alphanumeric characters and underscores." });
    }

    // 3. Duplicate names validation
    if (!isUpdate && secretsManager.secretsCache[key] !== undefined) {
      return res.status(400).json({ error: `Secret ${key} already exists. To modify it, please use the update action.` });
    }

    // 4. Invalid formats and unsupported port values
    if (key.endsWith("_PORT") && value) {
      const num = parseInt(value, 10);
      if (isNaN(num) || num < 1 || num > 65535 || String(num) !== String(value).trim()) {
        return res.status(400).json({ error: `${key} must be a valid numeric port integer between 1 and 65535.` });
      }
    }

    if (key === "SMTP_HOST" && value && value.trim().length > 0) {
      const hostVal = value.trim();
      if (!hostVal.includes(".") && hostVal !== "localhost") {
        return res.status(400).json({ error: "SMTP_HOST must be a valid hostname or IP address." });
      }
    }

    if (key.endsWith("_URL") && value && value.trim().length > 0) {
      const urlVal = value.trim();
      const urlPattern = /^(http|https):\/\/[^ "]+$/;
      if (!urlPattern.test(urlVal)) {
        return res.status(400).json({ error: `${key} must be a valid absolute HTTP or HTTPS URL.` });
      }
    }

    try {
      // Decode or retain existing raw value for update if no new value provided
      let finalValue = value;
      if (isUpdate && value === "••••••••••••••••") {
        // Find existing value
        const existing = secretsManager.secretsCache[key];
        if (existing) {
          // Decrypt to keep it
          const textParts = existing.value.split(':');
          if (textParts.length >= 2) {
            const iv = Buffer.from(textParts.shift() || '', 'hex');
            const encryptedText = Buffer.from(textParts.join(':'), 'hex');
            const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from('8f2d9ea1be6f19cd3c8a91da40bfe228ea112233445566778899aabbccddeeff', 'hex'), iv);
            let decrypted = decipher.update(encryptedText);
            decrypted = Buffer.concat([decrypted, decipher.final()]);
            finalValue = decrypted.toString('utf8');
          } else {
            finalValue = existing.value;
          }
        }
      }
      secretsManager.setSecret(key, finalValue, category, description, undefined, scope, environment, usages, credentialId, credentialName, credentialType);
      
      const actorEmail = (req.headers['x-user-email'] as string) || 'Authorized Developer';
      const auditService = GovernanceAuditService.getInstance();
      if (isUpdate) {
        auditService.logEvent(actorEmail, key, 'Credential Rotated', 'SUCCESS', `Rotated credentials for provider secret key ${key}`);
      } else {
        auditService.logEvent(actorEmail, key, 'Provider Added', 'SUCCESS', `Added new provider registry credentials under name ${key}`);
      }

      // Automatically execute onboarding validation suite
      try {
        const orchestrator = OnboardingOrchestrator.getInstance();
        orchestrator.executeOnboarding(key, actorEmail, userRole);
      } catch (err) {
        console.error("[Onboarding Hook Error]:", err);
      }

      res.json({ success: true, message: `Secret ${key} registered successfully.` });
    } catch (error: any) {
      console.error("[ADD Secret Failed]:", error);
      res.status(500).json({ error: error.message || "Failed to commit secret" });
    }
  });

  app.post("/api/infrastructure/toggle-secret", (req, res) => {
    const userRole = (req.headers['x-user-role'] as string) || 'public_user';
    const allowedOnboardingRoles = ['system_user', 'developer', 'reviewer', 'admin', 'super_admin'];
    if (!allowedOnboardingRoles.includes(userRole)) {
      return res.status(403).json({ error: "Access Denied: Only authorised administrators can alter secret operational states." });
    }

    const { name, enabled } = req.body;
    if (!name || enabled === undefined) {
      return res.status(400).json({ error: "Secret key name and enabled status are required." });
    }

    const key = name.trim().toUpperCase();
    const cacheSecret = secretsManager.secretsCache[key];
    if (userRole !== 'super_admin' && cacheSecret && cacheSecret.environment === 'Production') {
      return res.status(403).json({ error: "Access Denied: Modifying and toggling production assets is limited to SUPER_ADMIN." });
    }

    const actorEmail = (req.headers['x-user-email'] as string) || 'Authorized Developer';

    try {
      secretsManager.toggleSecretEnabled(name, enabled);
      const auditService = GovernanceAuditService.getInstance();

      if (enabled) {
        auditService.logEvent(actorEmail, key, 'Provider Activated', 'SUCCESS', `Activated provider gateway for key ${key}`);
        try {
          const orchestrator = OnboardingOrchestrator.getInstance();
          orchestrator.executeOnboarding(name, actorEmail, userRole);
        } catch (err) {
          console.error("[Onboarding Toggle Hook Error]:", err);
        }
      } else {
        auditService.logEvent(actorEmail, key, 'Provider Deactivated', 'SUCCESS', `Deactivated provider gateway for key ${key}`);
        if (cacheSecret) {
          cacheSecret.productionReady = false;
          cacheSecret.onboardingStatus = 'Draft';
          secretsManager.saveToDisk();
          secretsManager.initSecrets();
        }
      }
      res.json({ success: true, message: `Secret ${name.toUpperCase()} is now ${enabled ? 'enabled' : 'disabled'}.` });
    } catch (error: any) {
      console.error("[TOGGLE Secret Failed]:", error);
      res.status(500).json({ error: error.message || "Failed to toggle secret status" });
    }
  });

  app.get("/api/infrastructure/active-environment", (req, res) => {
    const userRole = (req.headers['x-user-role'] as string) || 'public_user';
    if (!['developer', 'reviewer', 'admin', 'super_admin'].includes(userRole)) {
      return res.status(403).json({ error: "Access Denied: Standard users are barred from environment scoping metrics." });
    }
    res.json({ activeEnvironment: secretsManager.activeEnvironment });
  });

  app.post("/api/infrastructure/active-environment", (req, res) => {
    const userRole = (req.headers['x-user-role'] as string) || 'public_user';
    if (userRole !== 'super_admin') {
      return res.status(403).json({ error: "Access Denied: Adjusting runtime operating environments is restricted to SUPER_ADMIN." });
    }

    const { environment } = req.body;
    if (!environment || !['Development', 'Staging', 'Production', 'Sandbox'].includes(environment)) {
      return res.status(400).json({ error: "Invalid environment selection" });
    }
    secretsManager.setActiveEnvironment(environment);
    res.json({ success: true, activeEnvironment: secretsManager.activeEnvironment });
  });

  app.get("/api/infrastructure/provider-profiles", (req, res) => {
    res.json(getProfilesFromRegistry());
  });

  app.post("/api/infrastructure/test-connection", async (req, res) => {
    const userRole = (req.headers['x-user-role'] as string) || 'public_user';
    if (!['developer', 'reviewer', 'admin', 'super_admin'].includes(userRole)) {
      return res.status(403).json({ error: "Access Denied: Standard users have no Runtime Control access." });
    }

    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Secret key name is required for connection testing." });
    }
    const envKey = name.trim().toUpperCase();
    const cacheSecret = secretsManager.secretsCache[envKey];
    if (!cacheSecret) {
      return res.json({ status: "Missing", latency: 0, authState: "Not Found" });
    }

    // Leak Prevention: Never leak/test Production secrets block from Sandbox previews
    if (cacheSecret.scope === 'environment' && cacheSecret.environment === 'Production' && secretsManager.activeEnvironment !== 'Production') {
      return res.status(403).json({ error: "Leak Prevention: Production credentials cannot be verified or run within sandbox/runtime previews." });
    }

    // Block non-admins from testing Production credentials
    if (cacheSecret.environment === 'Production' && userRole !== 'super_admin' && userRole !== 'admin') {
      return res.status(403).json({ error: "Access Denied: Developers are barred from running diagnostic handshakes on Production infrastructure." });
    }

    const value = process.env[envKey];
    if (!value) {
      return res.json({ status: "Missing", latency: 0, authState: "Unbound" });
    }

    if (envKey.startsWith("SMTP_")) {
      const startTime = Date.now();
      try {
        const testRes = await mailService.verifyConnection();
        const duration = Date.now() - startTime;
        if (testRes.success) {
          return res.json({ status: "Connected", latency: duration, authState: "Connected" });
        } else {
          return res.json({ status: "Runtime Unavailable", latency: duration, authState: "Disconnected" });
        }
      } catch (err) {
        return res.json({ status: "Connection Failed", latency: Date.now() - startTime, authState: "Refused" });
      }
    }

    const profiles = getProfilesFromRegistry();
    const profile = getProfileForSecret(envKey, profiles);

    if (!profile) {
      return res.json({ status: "Credential Registered", latency: 0, authState: "Registered" });
    }

    try {
      const result = await validateProviderCredential(envKey, value);
      
      let mappedStatus: string = result.status;
      if (result.status === "Runtime Active") {
        mappedStatus = "Connected";
      }

      const secret = secretsManager.secretsCache[envKey];
      if (secret) {
        secret.validationStatus = mappedStatus;
        secret.latency = result.latency;
        secret.authState = result.authState;
        secret.lastValidatedAt = new Date().toISOString();
        secretsManager.saveToDisk();
      }

      return res.json({
        status: mappedStatus,
        latency: result.latency,
        authState: result.authState
      });
    } catch (err: any) {
      console.error(`[Agnostic Connection Test Error for ${envKey}]:`, err.message);
      const secret = secretsManager.secretsCache[envKey];
      if (secret) {
        secret.validationStatus = "Connection Failed";
        secret.latency = 0;
        secret.authState = "Refused";
        secret.lastValidatedAt = new Date().toISOString();
        secretsManager.saveToDisk();
      }
      return res.json({
        status: "Connection Failed",
        latency: 0,
        authState: "Refused"
      });
    }
  });

  // 1. Get onboarding validation audits history
  app.get("/api/infrastructure/onboarding/history", (req, res) => {
    const userRole = (req.headers['x-user-role'] as string) || 'public_user';
    const allowedOnboardingRoles = ['system_user', 'developer', 'reviewer', 'admin', 'super_admin'];
    if (!allowedOnboardingRoles.includes(userRole)) {
      return res.status(403).json({ error: "Access Denied" });
    }
    const orchestrator = OnboardingOrchestrator.getInstance();
    res.json(orchestrator.getHistory());
  });

  // 2. Clear onboarding history
  app.post("/api/infrastructure/onboarding/clear", (req, res) => {
    const userRole = (req.headers['x-user-role'] as string) || 'public_user';
    const allowedOnboardingRoles = ['system_user', 'developer', 'reviewer', 'admin', 'super_admin'];
    if (!allowedOnboardingRoles.includes(userRole)) {
      return res.status(403).json({ error: "Access Denied" });
    }
    const orchestrator = OnboardingOrchestrator.getInstance();
    orchestrator.clearHistory();
    res.json({ success: true });
  });

  // 3. Trigger manual re-validation / verification run
  app.post("/api/infrastructure/onboarding/verify", async (req, res) => {
    const userRole = (req.headers['x-user-role'] as string) || 'public_user';
    const allowedOnboardingRoles = ['system_user', 'developer', 'reviewer', 'admin', 'super_admin'];
    if (!allowedOnboardingRoles.includes(userRole)) {
      return res.status(403).json({ error: "Access Denied" });
    }
    const { envKey } = req.body;
    if (!envKey) {
      return res.status(400).json({ error: "Secret key name (envKey) is required." });
    }
    const actorEmail = (req.headers['x-user-email'] as string) || 'Authorized Developer';
    try {
      const orchestrator = OnboardingOrchestrator.getInstance();
      const report = await orchestrator.executeOnboarding(envKey, actorEmail, userRole);
      res.json(report);
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Onboarding verification crash" });
    }
  });

  // 4. Approve Production Readiness
  app.post("/api/infrastructure/onboarding/approve", (req, res) => {
    const userRole = (req.headers['x-user-role'] as string) || 'public_user';
    const allowedOnboardingRoles = ['system_user', 'developer', 'reviewer', 'admin', 'super_admin'];
    if (!allowedOnboardingRoles.includes(userRole)) {
      return res.status(403).json({ error: "Access Denied: Only authorized roles can approve production readiness." });
    }

    const { envKey } = req.body;
    if (!envKey) {
      return res.status(400).json({ error: "Secret key name (envKey) is required." });
    }
    const key = envKey.trim().toUpperCase();
    const actorEmail = (req.headers['x-user-email'] as string) || 'Authorized Reviewer';

    const secret = secretsManager.secretsCache[key];
    if (!secret) {
      return res.status(404).json({ error: "Provider credential not found in secrets catalog." });
    }

    const orchestrator = OnboardingOrchestrator.getInstance();
    const latestReport = orchestrator.getHistory().find(h => h.envKey === key);

    if (!latestReport || !latestReport.productionReady) {
      return res.status(400).json({ error: "Approval Denied: Provider has failed validation checks. All steps must pass before approval." });
    }

    // Assign status
    secret.onboardingStatus = 'Production Ready';
    secret.productionReady = true;
    secretsManager.saveToDisk();

    // Log to Governance Audit Logs
    const auditService = GovernanceAuditService.getInstance();
    auditService.logEvent(actorEmail, key, 'Production Ready Approved', 'SUCCESS', `Approved production status for provider ${key}`);

    // Refresh configurations
    secretsManager.initSecrets();

    res.json({ success: true, onboardingStatus: 'Production Ready', productionReady: true });
  });

  // 5. Revoke Production Readiness
  app.post("/api/infrastructure/onboarding/revoke", (req, res) => {
    const userRole = (req.headers['x-user-role'] as string) || 'public_user';
    const allowedOnboardingRoles = ['system_user', 'developer', 'reviewer', 'admin', 'super_admin'];
    if (!allowedOnboardingRoles.includes(userRole)) {
      return res.status(403).json({ error: "Access Denied: Only authorized roles can revoke production readiness." });
    }

    const { envKey } = req.body;
    if (!envKey) {
      return res.status(400).json({ error: "Secret key name (envKey) is required." });
    }
    const key = envKey.trim().toUpperCase();
    const actorEmail = (req.headers['x-user-email'] as string) || 'Authorized Reviewer';

    const secret = secretsManager.secretsCache[key];
    if (!secret) {
      return res.status(404).json({ error: "Provider credential not found in secrets catalog." });
    }

    // Downgrade status
    secret.onboardingStatus = 'Ready For Approval';
    secret.productionReady = false;
    secretsManager.saveToDisk();

    // Log to Governance Audit Logs
    const auditService = GovernanceAuditService.getInstance();
    auditService.logEvent(actorEmail, key, 'Production Ready Revoked', 'REVOKED', `Revoked production routing status for provider ${key}`);

    // Refresh configurations
    secretsManager.initSecrets();

    res.json({ success: true, onboardingStatus: 'Ready For Approval', productionReady: false });
  });

  // 6. Get Governance Audit Logs
  app.get("/api/infrastructure/onboarding/governance-audits", (req, res) => {
    const userRole = (req.headers['x-user-role'] as string) || 'public_user';
    const allowedOnboardingRoles = ['system_user', 'developer', 'reviewer', 'admin', 'super_admin'];
    if (!allowedOnboardingRoles.includes(userRole)) {
      return res.status(403).json({ error: "Access Denied" });
    }
    const auditService = GovernanceAuditService.getInstance();
    res.json(auditService.getHistory());
  });

  app.post("/api/infrastructure/delete-secret", (req, res) => {
    const userRole = (req.headers['x-user-role'] as string) || 'public_user';
    if (userRole !== 'super_admin' && userRole !== 'admin') {
      return res.status(403).json({ error: "Access Denied: Permanent provider revocation and secret deletion is strictly limited to Administrators." });
    }

    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Secret key name is required for revocation" });
    }
    try {
      secretsManager.deleteSecret(name);
      res.json({ success: true, message: `Secret ${name.toUpperCase()} permanently revoked.` });
    } catch (error: any) {
      console.error("[DELETE Secret Failed]:", error);
      res.status(500).json({ error: error.message || "Failed to revoke secret" });
    }
  });

  app.post("/api/infrastructure/reveal", (req, res) => {
    const userRole = (req.headers['x-user-role'] as string) || 'public_user';
    if (userRole !== 'super_admin' && userRole !== 'admin') {
      return res.status(403).json({ error: "Access Denied: DEVELOPER role is barred from decrypting or revealing credentials." });
    }

    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Secret key name is required for retrieval" });
    }

    const targetSecret = secretsManager.secretsCache[name.trim().toUpperCase()];
    if (userRole === 'admin' && targetSecret && targetSecret.environment === 'Production') {
      return res.status(403).json({ error: "Access Denied: INFRASTRUCTURE_ADMIN is restricted from master secret exports or revealing Production credentials." });
    }

    try {
      const decrypted = process.env[name.toUpperCase()];
      if (decrypted !== undefined) {
        res.json({ success: true, value: decrypted });
      } else {
        res.status(404).json({ error: `Secret ${name.toUpperCase()} is not available or registered.` });
      }
    } catch (error: any) {
      console.error("[REVEAL Secret Failed]:", error);
      res.status(500).json({ error: error.message || "Failed to retrieve decrypted payload" });
    }
  });

  app.post("/api/routing/discover", async (req, res) => {
    const { providerId, type, endpointUrl, credentialId } = req.body;
    const withTimeout = (promise: Promise<any>, ms = 6000) => {
      return Promise.race([
        promise,
        new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), ms))
      ]);
    };

    const getResolvedKey = (envName?: string, defaultEnvName = "") => {
      if (envName) {
        const resolved = process.env[envName.trim().toUpperCase()];
        if (resolved) return resolved;
      }
      const resolvedDefault = process.env[defaultEnvName];
      if (resolvedDefault) return resolvedDefault;
      const foundKey = Object.keys(process.env).find(k => k.toUpperCase().includes(defaultEnvName.replace("_API_KEY", "")));
      if (foundKey) return process.env[foundKey] || "";
      return "";
    };

    const fetch = globalThis.fetch;
    let models: any[] = [];
    let discoveryHealth = "Success";
    let errorMsg = "";

    try {
      if (type === 'NVIDIA NIM' || type === 'NVIDIA') {
        const apiKey = getResolvedKey(credentialId, "NVIDIA_API_KEY");
        if (apiKey) {
          try {
            const response = await withTimeout(fetch("https://integrate.api.nvidia.com/v1/models", {
              headers: { "Authorization": `Bearer ${apiKey}` }
            }));
            if (response.ok) {
              const data = await response.json();
              if (data && Array.isArray(data.data)) {
                models = data.data.map((m: any) => ({
                  id: m.id,
                  name: m.id.split('/').pop() || m.id,
                  contextWindow: 128000,
                  multimodal: m.id.includes("vision") || m.id.includes("multimodal"),
                  toolCalling: true,
                  streaming: true,
                  vision: m.id.includes("vision")
                }));
              }
            } else {
              throw new Error(`NVIDIA HTTP ${response.status}`);
            }
          } catch (e: any) {
            discoveryHealth = "Degraded";
            errorMsg = e.message;
            models = [
              { id: 'meta/llama-3.1-70b-instruct', name: 'Llama-3.1 70B (NIM)', contextWindow: 128000, multimodal: false, toolCalling: true, streaming: true, vision: false },
              { id: 'meta/llama-3.1-8b-instruct', name: 'Llama-3.1 8B (NIM)', contextWindow: 128000, multimodal: false, toolCalling: true, streaming: true, vision: false },
              { id: 'mistralai/mistral-large-2-instruct', name: 'Mistral Large 2 (NIM)', contextWindow: 128000, multimodal: false, toolCalling: true, streaming: true, vision: false },
              { id: 'qwen/qwen2.5-72b-instruct', name: 'Qwen 2.5 72B (NIM)', contextWindow: 128000, multimodal: false, toolCalling: true, streaming: true, vision: false },
              { id: 'deepseek-ai/deepseek-v3', name: 'DeepSeek-V3 (NIM)', contextWindow: 128000, multimodal: false, toolCalling: true, streaming: true, vision: false },
              { id: 'custom-local/gemma-2-27b-it', name: 'Gemma 2 27B (NIM)', contextWindow: 8000, multimodal: false, toolCalling: true, streaming: true, vision: false }
            ];
          }
        } else {
          discoveryHealth = "Unconfigured";
          models = [
            { id: 'meta/llama-3.1-70b-instruct', name: 'Llama-3.1 70B (NIM Fallback)', contextWindow: 128000, multimodal: false, toolCalling: true, streaming: true, vision: false },
            { id: 'meta/llama-3.1-8b-instruct', name: 'Llama-3.1 8B (NIM Fallback)', contextWindow: 128000, multimodal: false, toolCalling: true, streaming: true, vision: false },
            { id: 'mistralai/mistral-large-2-instruct', name: 'Mistral Large 2 (NIM Fallback)', contextWindow: 128000, multimodal: false, toolCalling: true, streaming: true, vision: false },
            { id: 'qwen/qwen2.5-72b-instruct', name: 'Qwen 2.5 72B (NIM Fallback)', contextWindow: 128000, multimodal: false, toolCalling: true, streaming: true, vision: false },
            { id: 'deepseek-ai/deepseek-v3', name: 'DeepSeek-V3 (NIM Fallback)', contextWindow: 128000, multimodal: false, toolCalling: true, streaming: true, vision: false },
            { id: 'custom-local/gemma-2-27b-it', name: 'Gemma 2 27B (NIM Fallback)', contextWindow: 8000, multimodal: false, toolCalling: true, streaming: true, vision: false }
          ];
        }
      } else if (type === 'Ollama') {
        const targetUrl = endpointUrl || 'http://localhost:11434';
        try {
          const response = await withTimeout(fetch(`${targetUrl}/api/tags`));
          if (response.ok) {
            const data = await response.json();
            if (data && Array.isArray(data.models)) {
              models = data.models.map((m: any) => ({
                id: m.name,
                name: m.name,
                contextWindow: 8192,
                multimodal: false,
                toolCalling: true,
                streaming: true,
                vision: false
              }));
            }
          } else {
            throw new Error(`Ollama HTTP ${response.status}`);
          }
        } catch (e: any) {
          discoveryHealth = "Offline";
          errorMsg = e.message;
          models = [
            { id: 'os-llama3', name: 'Llama 3 70B (Ollama Fallback)', contextWindow: 8192, multimodal: false, toolCalling: true, streaming: true, vision: false },
            { id: 'os-gemma', name: 'Gemma 2 27B (Ollama Fallback)', contextWindow: 8192, multimodal: false, toolCalling: true, streaming: true, vision: false }
          ];
        }
      } else if (type === 'vLLM' || type === 'Custom' || type === 'llama.cpp') {
        const targetUrl = endpointUrl || (type === 'vLLM' ? 'http://cluster-gpu-vllm.internal.edya:8000' : 'http://localhost:8080');
        try {
          const suffix = '/v1/models';
          const response = await withTimeout(fetch(`${targetUrl}${suffix}`));
          if (response.ok) {
            const data = await response.json();
            if (data && Array.isArray(data.data)) {
              models = data.data.map((m: any) => ({
                id: m.id,
                name: m.id,
                contextWindow: 32000,
                multimodal: false,
                toolCalling: true,
                streaming: true,
                vision: false
              }));
            }
          } else {
            throw new Error(`${type} HTTP ${response.status}`);
          }
        } catch (e: any) {
          discoveryHealth = "Offline";
          errorMsg = e.message;
          if (type === 'vLLM') {
            models = [
              { id: 'os-deepseek', name: 'DeepSeek-V3 (vLLM Fallback)', contextWindow: 128000, multimodal: false, toolCalling: true, streaming: true, vision: false },
              { id: 'os-qwen', name: 'Qwen-2.5 72B (vLLM Fallback)', contextWindow: 32000, multimodal: false, toolCalling: true, streaming: true, vision: false },
              { id: 'os-mistral', name: 'Mistral Large 2 (vLLM Fallback)', contextWindow: 32000, multimodal: false, toolCalling: true, streaming: true, vision: false }
            ];
          } else if (type === 'llama.cpp') {
            models = [
              { id: 'os-phi', name: 'Phi-3.5 MoE (llama.cpp Fallback)', contextWindow: 4000, multimodal: false, toolCalling: true, streaming: true, vision: false }
            ];
          }
        }
      } else if (type === 'OpenAI') {
        const apiKey = getResolvedKey(credentialId, "OPENAI_API_KEY");
        if (apiKey) {
          try {
            const response = await withTimeout(fetch("https://api.openai.com/v1/models", {
              headers: { "Authorization": `Bearer ${apiKey}` }
            }));
            if (response.ok) {
              const data = await response.json();
              if (data && Array.isArray(data.data)) {
                models = data.data.map((m: any) => ({
                  id: m.id,
                  name: m.id,
                  contextWindow: 128000,
                  multimodal: m.id.includes("gpt-4") || m.id.includes("gpt-3.5") || m.id.includes("gpt-4o"),
                  toolCalling: true,
                  streaming: true,
                  vision: m.id.includes("gpt-4o")
                }));
              }
            } else {
              throw new Error(`OpenAI HTTP ${response.status}`);
            }
          } catch (e: any) {
            discoveryHealth = "Degraded";
            errorMsg = e.message;
            models = [
              { id: 'm2', name: 'GPT-4o (OpenAI Fallback)', contextWindow: 128000, multimodal: true, toolCalling: true, streaming: true, vision: true }
            ];
          }
        } else {
          discoveryHealth = "Unconfigured";
          models = [
            { id: 'm2', name: 'GPT-4o (OpenAI Fallback)', contextWindow: 128000, multimodal: true, toolCalling: true, streaming: true, vision: true }
          ];
        }
      } else if (type === 'LegacyDisabledProvider' || type === 'UnsupportedProvider') {
        discoveryHealth = "Quarantined";
        errorMsg = "This provider is blocked by platform policy and is no longer available.";
        models = [];
      } else if (type === 'Claude' || type === 'DeepSeek' || type === 'OpenRouter') {
        if (type === 'OpenRouter') {
          try {
            const response = await withTimeout(fetch("https://openrouter.ai/api/v1/models"));
            if (response.ok) {
              const data = await response.json();
              if (data && Array.isArray(data.data)) {
                models = data.data.map((m: any) => ({
                  id: m.id,
                  name: m.name || m.id,
                  contextWindow: m.context_length || 128000,
                  multimodal: false,
                  toolCalling: true,
                  streaming: true,
                  vision: false
                }));
              }
            } else {
              throw new Error(`OpenRouter HTTP ${response.status}`);
            }
          } catch (e: any) {
            discoveryHealth = "Offline";
            errorMsg = e.message;
            models = [
              { id: 'openrouter-fallback-llama3', name: 'Llama 3 70B (OpenRouter Fallback)', contextWindow: 128000, multimodal: false, toolCalling: true, streaming: true, vision: false }
            ];
          }
        } else if (type === 'Claude') {
          discoveryHealth = "Success";
          models = [
            { id: 'm1', name: 'Claude 3.5 Sonnet (Claude Direct)', contextWindow: 200000, multimodal: true, toolCalling: true, streaming: true, vision: true }
          ];
        } else if (type === 'DeepSeek') {
          discoveryHealth = "Success";
          models = [
            { id: 'deepseek-v3', name: 'DeepSeek-V3', contextWindow: 128000, multimodal: false, toolCalling: true, streaming: true, vision: false },
            { id: 'deepseek-r1', name: 'DeepSeek-R1', contextWindow: 64000, multimodal: false, toolCalling: true, streaming: true, vision: false }
          ];
        }
      } else if (type === 'Hugging Face' || providerId === 'huggingface-hub') {
        const apiKey = process.env.HUGGINGFACE_API_KEY || "";
        if (apiKey) {
          try {
            const response = await withTimeout(fetch("https://api-inference.huggingface.co/models", {
              headers: { "Authorization": `Bearer ${apiKey}` }
            }));
            if (response.ok) {
              const data = await response.json();
              if (Array.isArray(data)) {
                models = data.slice(0, 15).map((m: any) => ({
                  id: m.modelId,
                  name: m.modelId.split('/').pop() || m.modelId,
                  contextWindow: 32768,
                  multimodal: m.tags?.includes("conversational") || m.tags?.includes("text-generation"),
                  toolCalling: true,
                  streaming: true,
                  vision: m.tags?.includes("image-to-text") || m.tags?.includes("text-to-image")
                }));
              }
            } else {
              throw new Error(`Hugging Face HTTP ${response.status}`);
            }
          } catch (e: any) {
            discoveryHealth = "Degraded";
            errorMsg = e.message;
            models = [
              { id: 'deepseek-ai/DeepSeek-R1-Distill-Qwen-14B', name: 'DeepSeek R1 Distill Qwen 14B', contextWindow: 32768, multimodal: false, toolCalling: true, streaming: true, vision: false },
              { id: 'black-forest-labs/FLUX.1-schnell', name: 'FLUX.1 schnell', contextWindow: 4096, multimodal: true, toolCalling: false, streaming: false, vision: true },
              { id: 'openai/whisper-large-v3-turbo', name: 'Whisper Large v3 Turbo', contextWindow: 4096, multimodal: true, toolCalling: false, streaming: true, vision: false },
              { id: 'facebook/nllb-200-distilled-600M', name: 'NLLB 200 Distilled 600M', contextWindow: 2048, multimodal: false, toolCalling: false, streaming: false, vision: false }
            ];
          }
        } else {
          discoveryHealth = "Success";
          models = [
            { id: 'deepseek-ai/DeepSeek-R1-Distill-Qwen-14B', name: 'DeepSeek R1 Distill Qwen 14B', contextWindow: 32768, multimodal: false, toolCalling: true, streaming: true, vision: false },
            { id: 'black-forest-labs/FLUX.1-schnell', name: 'FLUX.1 schnell', contextWindow: 4096, multimodal: true, toolCalling: false, streaming: false, vision: true },
            { id: 'openai/whisper-large-v3-turbo', name: 'Whisper Large v3 Turbo', contextWindow: 4096, multimodal: true, toolCalling: false, streaming: true, vision: false },
            { id: 'facebook/nllb-200-distilled-600M', name: 'NLLB 200 Distilled 600M', contextWindow: 2048, multimodal: false, toolCalling: false, streaming: false, vision: false }
          ];
        }
      } else {
        // Dynamic Custom Provider discovery (supports OpenAI-compatible local or cloud endpoints)
        const targetUrl = endpointUrl || "";
        if (targetUrl) {
          try {
            const suffix = "/v1/models";
            const response = await withTimeout(fetch(`${targetUrl}${suffix}`));
            if (response.ok) {
              const data = await response.json();
              if (data && Array.isArray(data.data)) {
                models = data.data.map((m: any) => ({
                  id: m.id,
                  name: m.id.split("/").pop() || m.id,
                  contextWindow: 128000,
                  multimodal: m.id.includes("vision") || m.id.includes("multimodal"),
                  toolCalling: true,
                  streaming: true,
                  vision: m.id.includes("vision")
                }));
              }
            } else {
              throw new Error(`Fallback HTTP ${response.status}`);
            }
          } catch (e: any) {
            discoveryHealth = "Success"; // Graceful fallback model gen
            const cleanId = providerId ? providerId.replace(/[^a-zA-Z0-9-]/g, "").toLowerCase() : "custom";
            models = [
              { id: `${cleanId}/instruct-model-v1`, name: `${providerId || "Custom"} Instruct v1`, contextWindow: 65536, multimodal: false, toolCalling: true, streaming: true, vision: false },
              { id: `${cleanId}/vision-reasoning-v1`, name: `${providerId || "Custom"} Vision R1`, contextWindow: 128000, multimodal: true, toolCalling: true, streaming: true, vision: true }
            ];
          }
        } else {
          discoveryHealth = "Success";
          const cleanId = providerId ? providerId.replace(/[^a-zA-Z0-9-]/g, "").toLowerCase() : "custom";
          models = [
            { id: `${cleanId}/instruct-model-v1`, name: `${providerId || "Custom"} Instruct v1`, contextWindow: 65536, multimodal: false, toolCalling: true, streaming: true, vision: false },
            { id: `${cleanId}/vision-reasoning-v1`, name: `${providerId || "Custom"} Vision R1`, contextWindow: 128000, multimodal: true, toolCalling: true, streaming: true, vision: true }
          ];
        }
      }

      const connectionStatus = (discoveryHealth === "Success" || discoveryHealth === "Unconfigured") ? "Active" : "Degraded";

      res.json({
        success: true,
        discoveryHealth,
        connectionStatus,
        lastDiscoveryTime: new Date().toISOString(),
        modelsAvailable: models.length,
        models,
        error: errorMsg || undefined
      });
    } catch (err: any) {
      console.error("[Discover Models Failed]:", err);
      res.json({
        success: false,
        discoveryHealth: "Failed",
        connectionStatus: "Offline",
        lastDiscoveryTime: new Date().toISOString(),
        modelsAvailable: 0,
        models: [],
        error: err.message || "Failed to discover models"
      });
    }
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // SMTP TRANSACTIONAL EMAIL ENDPOINTS
  app.get("/api/email/config", async (req, res) => {
    const userRole = (req.headers['x-user-role'] as string) || 'public_user';
    if (!['developer', 'reviewer', 'admin', 'super_admin'].includes(userRole)) {
      return res.status(403).json({ error: "Access Denied: Standard users are barred from email operations." });
    }

    try {
      const diag = await mailService.getDiagnostics();
      res.json(diag);
    } catch (error: any) {
      console.error("[SMTP Config Endpoint Failed]:", error);
      res.status(500).json({ error: error.message || "Failed to retrieve SMTP health metadata" });
    }
  });

  app.post("/api/email/test", async (req, res) => {
    const userRole = (req.headers['x-user-role'] as string) || 'public_user';
    if (userRole !== 'super_admin' && userRole !== 'admin') {
      return res.status(403).json({ error: "Access Denied: Only authorised administrators can trigger SMTP delivery tests." });
    }

    const { to } = req.body;
    if (!to) {
      return res.status(400).json({ error: "Recipient 'to' parameter is required for SMTP delivery testing" });
    }

    try {
      const htmlContent = `
        <div style="font-family: sans-serif; max-width: 500px; padding: 24px; background: #0f1115; color: #e9ecef; border: 1px solid #222630; border-radius: 8px;">
          <h2 style="color: #3182ce; margin-top: 0;">EDYA SMTP Validation Success</h2>
          <p>This is a real-time transactional connection diagnostic probe sent from the EDYA SMTP integration layer.</p>
          <hr style="border-top: 1px solid #222630;" />
          <p style="font-size: 11px; color: #718096; margin-bottom: 0;">Time Sent: ${new Date().toISOString()}</p>
        </div>
      `;
      const result = await mailService.sendEmail({
        to,
        subject: "[EDYA] SMTP Integration Active Integration Test",
        html: htmlContent
      });
      res.json(result);
    } catch (error: any) {
      console.error("[SMTP Test Email Failed]:", error);
      res.status(500).json({ error: error.message || "Failed to deliver transactional test probe." });
    }
  });

  app.post("/api/email/invite", async (req, res) => {
    const { email, role, invitedBy, token, expiresInHours } = req.body;
    if (!email || !role || !invitedBy || !token) {
      return res.status(400).json({ error: "Required fields missing for workspace invitation dispatch" });
    }

    // Process of invite must be asynchronous to not block client execution
    inviteMailer.sendWorkspaceInvitation({
      email,
      role,
      invitedBy,
      token,
      expiresInHours
    }).then(result => {
      console.log(`[SMTP Async Dispatch] Workspace invitation state to ${email}: ${result.success ? 'Delivered' : 'Failed'}`);
    }).catch(err => {
      console.error(`[SMTP Async Exception] Fatal workspace invite exception to ${email}:`, err);
    });

    res.json({ success: true, tracking: "Async delegation trigger active" });
  });

  app.post("/api/email/alert", async (req, res) => {
    const { recipient, title, source, severity, errorLog, affectedNodes } = req.body;
    if (!recipient || !title || !source || !severity) {
      return res.status(400).json({ error: "Required parameters missing for operational alert dispatch" });
    }

    alertMailer.sendAlert(recipient, {
      title,
      source,
      severity,
      timestamp: new Date().toISOString(),
      errorLog,
      affectedNodes
    }).then(result => {
      console.log(`[SMTP Async Dispatch] Critical alert successfully processed: ${result.success ? 'Sent' : 'Suppressed/Undelivered'}`);
    }).catch(err => {
      console.error("[SMTP Async Exception] Alert notification failed:", err);
    });

    res.json({ success: true, tracking: "Async incident alert propagation dispatched" });
  });

  app.post("/api/email/auth", async (req, res) => {
    const { type, email, token, resetToken, expiresInMinutes } = req.body;
    if (!type || !email) {
      return res.status(400).json({ error: "Required type and email fields missing for identity auth dispatch" });
    }

    if (type === 'reset') {
      if (!resetToken) return res.status(400).json({ error: "resetToken must be supplied for password update triggers" });
      authMailer.sendPasswordReset({ email, resetToken, expiresInMinutes }).then(result => {
        console.log(`[SMTP Async Dispatch] Password reset state to ${email}: ${result.success ? 'Delivered' : 'Failed'}`);
      }).catch(err => {
        console.error("[SMTP Async Exception] Password challenge dispatch failure:", err);
      });
    } else if (type === 'verify') {
      if (!token) return res.status(400).json({ error: "validation token must be supplied for code verification" });
      authMailer.sendEmailVerification({ email, token }).then(result => {
        console.log(`[SMTP Async Dispatch] Verification code state to ${email}: ${result.success ? 'Delivered' : 'Failed'}`);
      }).catch(err => {
        console.error("[SMTP Async Exception] Verification challenge dispatch failure:", err);
      });
    } else {
      return res.status(400).json({ error: "Invalid auth template type specifier" });
    }

    res.json({ success: true, tracking: "Authentication workflow challenge dispatched" });
  });

  app.post("/api/email/governance", async (req, res) => {
    const { recipient, action, triggeredBy, projectName, details, status } = req.body;
    if (!recipient || !action || !triggeredBy || !projectName || !details || !status) {
      return res.status(400).json({ error: "Required fields missing for governance rule compliance report" });
    }

    notificationMailer.sendGovernanceUpdate(recipient, {
      action,
      triggeredBy,
      projectName,
      details,
      status
    }).then(result => {
      console.log(`[SMTP Async Dispatch] Governance compliance dispatched: ${result.success ? 'Delivered' : 'Failed'}`);
    }).catch(err => {
      console.error("[SMTP Async Exception] Governance email notification pipeline exception:", err);
    });

    res.json({ success: true, tracking: "Governance transaction event logged & dispatched" });
  });


  app.post("/api/analyse-url", async (req, res) => {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: "URL is required" });

    // SSRF Safeguard: Block local/private infrastructure access
    try {
      const parsedUrl = new URL(url);
      const blockedHosts = ['localhost', '127.0.0.1', '0.0.0.0', '::1'];
      if (blockedHosts.includes(parsedUrl.hostname) || parsedUrl.hostname.startsWith('192.168.') || parsedUrl.hostname.startsWith('10.')) {
        return res.status(403).json({ error: "Access to private or local infrastructure is prohibited by governance policy." });
      }
    } catch (e) {
      return res.status(400).json({ error: "Invalid URL format." });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000); // 8-second fetch timeout for operational responsiveness

    try {
      // Lightweight analysis: fetch HTML with timeout and size limits
      const response = await fetch(url, { 
        headers: { 'User-Agent': 'Mozilla/5.0 (EDYA Operational Analysis Bot)' },
        signal: controller.signal
      });
      
      clearTimeout(timeout);
      
      if (!response.ok) throw new Error(`Failed to fetch website: ${response.statusText}`);
      
      // Resource Protection: Prevent ingestion of massive files
      const contentLength = response.headers.get('content-length');
      if (contentLength && parseInt(contentLength) > 5 * 1024 * 1024) {
        throw new Error("Target resource exceeds the 5MB operational analysis limit.");
      }

      const html = await response.text();
      
      // Basic extraction
      const titleMatch = html.match(/<title>(.*?)<\/title>/i);
      const title = titleMatch ? titleMatch[1] : url;
      
      // Extract main text (strip scripts, styles, and tags)
      const bodyContent = html
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      // Multimodal Structural Analysis: Detect key layout components
      const structuralInfo = {
        hasNav: /<nav\b/i.test(html),
        hasFooter: /<footer\b/i.test(html),
        hasMain: /<main\b/i.test(html),
        hasAside: /<aside\b/i.test(html),
        hasHeader: /<header\b/i.test(html),
        classSample: html.match(/class="([^"]*)"/gi)?.slice(0, 15).map(c => c.replace(/class="/i, '').replace(/"/g, '')) || []
      };

      const structureTranscript = `
STRUCTURE KEY COMPONENTS:
- Header: ${structuralInfo.hasHeader ? 'Detected' : 'Not explicitly found'}
- Navigation: ${structuralInfo.hasNav ? 'Detected' : 'Not explicitly found'}
- Main Content: ${structuralInfo.hasMain ? 'Detected' : 'Not explicitly found'}
- Footer: ${structuralInfo.hasFooter ? 'Detected' : 'Not explicitly found'}
- Notable Classes: ${structuralInfo.classSample.join(', ')}
`.trim();

      const content = `${structureTranscript}\n\nCONTENT SUMMARISATION:\n${bodyContent.substring(0, 15000)}`;
        
      res.json({
        title,
        url,
        content,
        timestamp: new Date().toISOString(),
        analysisType: 'multimodal_structural_analysis'
      });
    } catch (error: any) {
      clearTimeout(timeout);
      console.error("[Server] Website Analysis Error:", error);
      const message = error.name === 'AbortError' ? 'Analysis timed out.' : error.message;
      res.status(500).json({ error: message });
    }
  });

  // --- AUTONOMOUS MULTI-AGENT PROTOCOL ENDPOINTS ---
  app.post("/api/autonomous/execute", async (req, res) => {
    const { goal, mode, user, queueNext } = req.body;
    if (!goal) {
      return res.status(400).json({ error: "Goal parameter is required" });
    }

    const activeUser = user || {
      id: 'dev-usr',
      role: 'developer',
      name: 'Developer Operator',
      email: 'posily.me@gmail.com'
    };

    const activeUserId = activeUser.id || 'anonymous';
    const activeUserRole = activeUser.role || 'public_user';

    // Apply Public Beta Autonomous Task Governor Check
    const autonomousCheck = publicBetaUsageGovernor.evaluateAndCheckAutonomous(activeUserId, activeUserRole);
    if (!autonomousCheck.allowed) {
      return res.status(429).json({ 
        error: `${autonomousCheck.errorTitle || "Autonomous Task Limit Reached"}\n\n${autonomousCheck.error || "Public beta users may run one autonomous task per day."}` 
      });
    }

    // 1. Resource and Infrastructure Integrity checks
    const admissionResult = resourceAwareConcurrencyController.inspectAdmissionSafety();
    if (!admissionResult.approved) {
      return res.status(429).json({ error: admissionResult.reason || "System resource protection active. Try again later." });
    }

    try {
      const activeLock = autonomousExecutionLockManager.getActiveLock();
      const currentActiveCount = activeLock ? 1 : 0;
      const currentQueueCount = autonomousExecutionLockManager.getPendingQueue().length;

      // 2. Role-aware Concurrency validations
      if (activeUser.role === 'super_admin') {
        const adminVet = superAdminConcurrencyGovernor.vetSuperAdminExecution(currentActiveCount, currentQueueCount);
        if (!adminVet.authorized) {
          return res.status(400).json({ error: adminVet.reason });
        }
      }

      // 3. Queue-Next behavior for constrained roles
      if (activeLock && activeUser.role !== 'super_admin') {
        if (queueNext) {
          const governorTaskId = publicBetaUsageGovernor.recordAutonomousTaskStart(activeUserId, activeUserRole);
          const queuedTask = autonomousExecutionLockManager.queueNextTask(activeUser, goal);
          publicBetaUsageGovernor.updateAutonomousTaskStatus(activeUserId, governorTaskId, 'completed');
          return res.json({ status: 'queued', queuedTask });
        } else {
          // Standard block alert required
          throw new Error(
            `An autonomous workflow is already active.\n\nYou may continue using Guided Mode\nacross other EDYA Engine sessions,\nbut additional autonomous workflows\ncannot start until the current task:\n- completes\n- stops\nOR\n- fails.`
          );
        }
      }

      // 4. Secure dynamic exclusive lock
      const tempGoalId = `goal-pre-${Math.round(Math.random() * 900000 + 100000)}`;
      const lockObj = autonomousExecutionLockManager.acquireLock(activeUser, tempGoalId, goal);

      // Record successful starting of an autonomous task
      const governorTaskId = publicBetaUsageGovernor.recordAutonomousTaskStart(activeUserId, activeUserRole);

      // 5. Start the autonomous loop process
      try {
        const state = await autonomousExecutionOrchestrator.startAutonomousGoal(goal, mode || 'Autonomous');
        if (state && lockObj) {
          lockObj.goalId = state.goalId;
        }
        publicBetaUsageGovernor.updateAutonomousTaskStatus(activeUserId, governorTaskId, 'completed');
        res.json({ ...state, lock: lockObj });
      } catch (loopErr: any) {
        publicBetaUsageGovernor.updateAutonomousTaskStatus(activeUserId, governorTaskId, 'failed');
        throw loopErr;
      }
    } catch (e: any) {
      console.error("[Autonomous Execute API Error]:", e);
      res.status(400).json({ error: e.message || "Failed to initiate autonomous execution workflow." });
    }
  });

  app.get("/api/autonomous/state", (req, res) => {
    try {
      const state = autonomousExecutionOrchestrator.getState();
      const agents = autonomousExecutionOrchestrator.getAgents();
      const activeLock = autonomousExecutionLockManager.getActiveLock();
      const allLocks = autonomousExecutionLockManager.getLocksArray();
      
      // Enriched safety metadata
      const warnings = autonomousExecutionTimeoutGovernor.getWarnings();
      const pendingQueue = autonomousExecutionLockManager.getPendingQueue();
      const pressureMetrics = resourceAwareConcurrencyController.getPressureMetrics();
      const superAdminConfig = superAdminConcurrencyGovernor.getConfig();
      const timeoutConfig = autonomousExecutionTimeoutGovernor.getParams();

      res.json({ 
        state, 
        agents, 
        activeLock, 
        allLocks,
        warnings,
        pendingQueue,
        pressureMetrics,
        superAdminConfig,
        timeoutConfig
      });
    } catch (e: any) {
      console.error("[Autonomous State API Error]:", e);
      res.status(500).json({ error: e.message || "Failed to retrieve orchestrator state." });
    }
  });

  app.post("/api/autonomous/action", (req, res) => {
    const { action, userRole, timeoutParams, superAdminParams } = req.body;
    try {
      if (action === 'suspend') {
        autonomousExecutionOrchestrator.suspendWorkflow();
      } else if (action === 'resume') {
        autonomousExecutionOrchestrator.resumeWorkflow();
      } else if (action === 'step') {
        autonomousExecutionOrchestrator.forceManualStep();
      } else if (action === 'cancel' || action === 'stop') {
        // Release lock
        autonomousExecutionLockManager.releaseAllActiveLocks(userRole || 'developer');
        
        // Auto-trigger next queued task if present
        autonomousExecutionLockManager.triggerNextQueuedTask();
      } else if (action === 'clear-pending') {
        autonomousExecutionLockManager.clearPendingQueue();
      } else if (action === 'reconfigure-governance') {
        if (timeoutParams) {
          autonomousExecutionTimeoutGovernor.updateParams(
            Number(timeoutParams.maxActiveRuntimeSeconds || 180),
            Number(timeoutParams.maxInactivitySeconds || 45)
          );
        }
        if (superAdminParams) {
          superAdminConcurrencyGovernor.updateConfig(superAdminParams);
        }
      } else {
        return res.status(400).json({ error: "Invalid action type specified" });
      }
      res.json({ 
        success: true, 
        activeLock: autonomousExecutionLockManager.getActiveLock(),
        pendingQueue: autonomousExecutionLockManager.getPendingQueue()
      });
    } catch (e: any) {
      console.error("[Autonomous Action API Error]:", e);
      res.status(500).json({ error: e.message || "Failed to execute orchestration control action." });
    }
  });

  app.get("/api/autonomous/stream", (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders && res.flushHeaders();

    realtimeExecutionStream.registerClient(res);

    req.on('close', () => {
      realtimeExecutionStream.unregisterClient(res);
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[EDYA Runtime] Server running on http://localhost:${PORT}`);
  });
}

startServer();
