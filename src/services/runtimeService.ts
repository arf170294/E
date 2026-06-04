import { ChatMessage, RuntimeProvider, Model, User } from "../types";
import { identityDisclosureService } from "./identityDisclosureService";
import { experienceBlueprintService } from "./experienceBlueprintService";
import { trustGovernanceEngine } from "../security/trustGovernance";
import { authService } from "./auth/authService";
import { publicBetaUsageGovernor } from "./PublicBetaUsageGovernor";

// --- Standardized Interfaces ---

export interface RuntimeExecutionContext {
  runtime: RuntimeProvider;
  model: Model;
  fallbackRuntime?: RuntimeProvider;
  user?: User;
}

export interface RuntimeStreamHandlers {
  onChunk: (chunk: string) => void;
  onComplete: (fullText: string, metadata: CompletionMetadata) => void;
  onError: (error: any) => void;
}

export interface CompletionMetadata {
  tokensIn: number;
  tokensOut: number;
  modelId: string;
  latency?: number;
}

/**
 * Standard interface for all runtime adapters.
 * Isolates provider-specific logic.
 */
interface IRuntimeAdapter {
  execute(
    messages: ChatMessage[],
    modelId: string,
    handlers: RuntimeStreamHandlers,
    signal?: AbortSignal
  ): Promise<void>;
  checkHealth(): Promise<'Healthy' | 'Degraded' | 'Down'>;
}

// --- Adapters ---

/**
 * Adapter for all OpenAI-compatible endpoints (NVIDIA, Ollama, vLLM, DeepSeek, etc.)
 */
class OpenAICompatibleAdapter implements IRuntimeAdapter {
  constructor(private runtime: RuntimeProvider) {}

  async execute(messages: ChatMessage[], modelId: string, handlers: RuntimeStreamHandlers, signal?: AbortSignal): Promise<void> {
    try {
      const apiKey = this.getApiKey();
      console.log(`[OpenAIAdapter] Requesting completion from ${this.runtime.endpointUrl} for model ${modelId}`);

      const blueprintText = experienceBlueprintService.getActiveBlueprintText();
      const runtimeBlueprintContext = blueprintText ? `=== INTERFACE MEMORY RUNTIME CONSTRAINTS ===\n${blueprintText}\n==========================================` : "";

      // Temporarily log before NVIDIA dispatch
      const isNvidia = this.runtime.type === 'NVIDIA NIM' || this.runtime.id?.includes('nvidia') || modelId.includes('nvidia');
      if (isNvidia) {
        console.log(
          "Injected Interface Runtime:",
          runtimeBlueprintContext
        );
      }

      // Prepend/Inject blueprint guidelines into messages if active
      let injectedMessages = messages.map(m => ({ ...m }));
      if (blueprintText) {
        // Prepend into system instructions
        const sysMsg = injectedMessages.find(m => m.role === 'sys');
        if (sysMsg) {
          if (!sysMsg.text.includes('=== INTERFACE MEMORY RUNTIME CONSTRAINTS ===')) {
            sysMsg.text = `${runtimeBlueprintContext}\n\n${sysMsg.text}`;
          }
        } else {
          injectedMessages.unshift({
            role: 'sys',
            text: runtimeBlueprintContext
          });
        }

        // Inject into user context before actual user generation prompt
        let userMsg = null;
        for (let i = injectedMessages.length - 1; i >= 0; i--) {
          if (injectedMessages[i].role === 'user') {
            userMsg = injectedMessages[i];
            break;
          }
        }
        if (userMsg) {
          if (!userMsg.text.includes('[INTERFACE MEMORY RUNTIME GOVERNANCE]')) {
            userMsg.text = `[INTERFACE MEMORY RUNTIME GOVERNANCE]\n${blueprintText}\n\n[USER GENERATION PROMPT]\n${userMsg.text}`;
          }
        }
      }
      
      const response = await fetch(`${this.runtime.endpointUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey ? { 'Authorisation': `Bearer ${apiKey}` } : {})
        },
        body: JSON.stringify({
          model: modelId,
          messages: injectedMessages.map(m => ({
            role: m.role === 'assistant' ? 'assistant' : (m.role === 'sys' ? 'system' : 'user'),
            content: m.text
          })),
          stream: true
        }),
        signal
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        console.error(`[OpenAIAdapter] HTTP Error ${response.status}:`, errData);
        throw new Error(`${this.runtime.type} Error: ${response.status} ${errData.error?.message || errData.message || ''}`);
      }

      await this.handleStream(response, modelId, messages, handlers);
    } catch (error: any) {
      const isAbort = error.name === 'AbortError' || error.message?.toLowerCase().includes('aborted');
      if (isAbort) {
        return;
      }
      console.error(`[OpenAIAdapter] Execution exception:`, error);
      let errorMessage = error.message || "Internal Runtime Error";
      
      // Detailed error breakdown for operational visibility
      if (this.runtime.id === 'r-ollama' || this.runtime.endpointUrl.includes('127.0.0.1') || this.runtime.endpointUrl.includes('localhost')) {
        if (error.message.includes('fetch failed') || error.message.includes('ECONNREFUSED')) {
          errorMessage = `Connection Refused to ${this.runtime.name}. Please note: Local runtimes require a secure tunnel (e.g., ngrok) to be accessible from this cloud environment. 127.0.0.1 is not reachable from the operational plane.`;
        }
      } else if (error.message.includes('fetch failed')) {
        errorMessage = `Operational Network Failure: Failed to reach ${this.runtime.name} at ${this.runtime.endpointUrl}. Check connectivity or endpoint status.`;
      }
      
      const enrichedError = new Error(errorMessage);
      throw enrichedError;
    }
  }

  private getApiKey(): string {
    if (this.runtime.apiKey) return this.runtime.apiKey;
    if (this.runtime.credentialId) {
      const resolved = process.env[this.runtime.credentialId.trim().toUpperCase()];
      if (resolved) return resolved;
    }
    // Backward compatibility/automatic fallback checks if credentialId is missing or unconfigured
    const typeUpper = (this.runtime.type || "").toUpperCase();
    if (typeUpper.includes("NVIDIA") && process.env.NVIDIA_API_KEY) return process.env.NVIDIA_API_KEY;
    if (typeUpper.includes("OPENAI") && process.env.OPENAI_API_KEY) return process.env.OPENAI_API_KEY;
    return "";
  }

  private async handleStream(response: Response, modelId: string, originalMessages: ChatMessage[], handlers: RuntimeStreamHandlers) {
    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    let fullText = "";
    let buffer = "";

    if (!reader) throw new Error(`Failed to read stream from ${this.runtime.name}`);

    console.log(`[OpenAIAdapter] Stream active for ${this.runtime.name}`);

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          console.log(`[OpenAIAdapter] Reader done signal received.`);
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (!trimmedLine) continue;
          
          if (!trimmedLine.startsWith('data: ')) {
            console.warn(`[OpenAIAdapter] Non-SSE line received: ${trimmedLine.substring(0, 50)}...`);
            continue;
          }

          const data = trimmedLine.replace(/^data: /, '').trim();
          if (data === '[DONE]') {
            console.log(`[OpenAIAdapter] Received EOT marker.`);
            continue;
          }

          try {
            const parsed = JSON.parse(data);
            const content = 
              parsed.choices?.[0]?.delta?.content || 
              parsed.choices?.[0]?.message?.content ||
              parsed.choices?.[0]?.text ||
              "";

            if (content) {
              fullText += content;
              handlers.onChunk(content);
            }
          } catch (e: any) {
            console.warn(`[OpenAIAdapter] SSE JSON Parse Failure:`, e.message);
          }
        }
      }

      console.log(`[OpenAIAdapter] Stream completed successfully. Bytes processed: ${fullText.length}`);

      handlers.onComplete(fullText, {
        tokensIn: this.estimateTokens(originalMessages.reduce((acc, m) => acc + m.text.length, 0)),
        tokensOut: this.estimateTokens(fullText.length),
        modelId
      });
    } catch (err: any) {
      console.error(`[OpenAIAdapter] Operational stream failure:`, err.message);
      handlers.onError(err);
      throw err; // Ensure the execute promise rejects correctly
    }
  }

  private estimateTokens(charCount: number): number {
    return Math.ceil(charCount / 4);
  }

  async checkHealth(): Promise<'Healthy' | 'Degraded' | 'Down'> {
    if (this.runtime.endpointUrl.includes('localhost') || this.runtime.endpointUrl.includes('127.0.0.1')) {
      return 'Healthy';
    }
    try {
      // Standardize on /models or /health check
      const url = this.runtime.type === 'NVIDIA NIM' || this.runtime.type === 'OpenAI' 
        ? `${this.runtime.endpointUrl}/models` 
        : `${this.runtime.endpointUrl}/health`;
      
      const apiKey = this.getApiKey();
      const response = await fetch(url, {
        headers: apiKey ? { 'Authorisation': `Bearer ${apiKey}` } : {}
      });
      return response.ok ? 'Healthy' : 'Down';
    } catch {
      return 'Down';
    }
  }
}

/**
 * LEGACY INFRASTRUCTURE QUARANTINED: Unsupported legacy systems decommissioned.
 * All restricted model profiles and quarantined engine environments have been fully deprecated.
 */

// --- Main Service ---

export class EDYARuntimeService {
  /**
   * Routes the request to the appropriate adapter based on runtime type.
   */
  public getAdapter(runtime: RuntimeProvider): IRuntimeAdapter {
    switch (runtime.type) {
      case 'LegacyDisabledProvider':
        throw new Error("This provider is blocked by platform policy and is no longer available.");
      case 'NVIDIA NIM':
      case 'Ollama':
      case 'vLLM':
      case 'llama.cpp':
      case 'OpenAI':
      case 'DeepSeek':
      case 'Custom':
        return new OpenAICompatibleAdapter(runtime);
      default:
        // Default to OpenAI-compatible for unknown types if they have an endpoint
        return new OpenAICompatibleAdapter(runtime);
    }
  }

  /**
   * Standardized execution entry point for EDYA Chat.
   */
  async executeConversational(
    messages: ChatMessage[],
    context: RuntimeExecutionContext,
    handlers: RuntimeStreamHandlers,
    signal?: AbortSignal
  ) {
    if (!handlers || typeof handlers.onError !== 'function') {
      console.error("[RuntimeService] Critical Error: Cannot invoke executeConversational with invalid or missing stream handlers.");
      return;
    }

    if (!messages || !Array.isArray(messages)) {
      handlers.onError(new Error("Operational Mismatch: Chat history sequence is invalid or unformatted."));
      return;
    }

    if (!context || !context.runtime || !context.model) {
      handlers.onError(new Error("Operational Mismatch: No active execution runtime or model parameters referenced."));
      return;
    }

    const freezeState = trustGovernanceEngine.emergencyController.getState();
    if (freezeState.isFrozen) {
      handlers.onError(new Error("Operational Blockade: Emergency Global Execution Freeze is currently ACTIVE. Orchestration and model routing requests are suspended."));
      return;
    }

    const { runtime, model, user } = context;

    // Apply Public Beta Usage Governor checks prior to any execution routing or API requests
    const activeUserId = user?.id || (typeof window !== 'undefined' ? authService.getCurrentUser()?.id : undefined) || 'anonymous';
    const activeUserRole = user?.role || (typeof window !== 'undefined' ? authService.getCurrentUser()?.role : undefined) || 'public_user';

    const limitCheck = publicBetaUsageGovernor.evaluateAndCheck(activeUserId, activeUserRole);
    if (!limitCheck.allowed) {
      handlers.onError(new Error(limitCheck.error || "Rate limit reached."));
      return;
    }

    // Record the execution under Governor constraints
    publicBetaUsageGovernor.recordExecution(activeUserId, activeUserRole);

    // CLIENT-SIDE DETOUR: Route through backend API proxy to bypass CORS/keys limitations
    if (typeof window !== 'undefined') {
      console.log(`[RuntimeService] Client-side execution detected. Routing through full-stack API proxy for ${runtime.name}...`);
      try {
        const response = await fetch('/api/conversational', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ messages, context }),
          signal
        });

        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`Failed to execute via proxy: ${response.status} ${errText}`);
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        if (!reader) {
          throw new Error("Proxy response body stream is not readable.");
        }

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine) continue;

            if (trimmedLine.startsWith('data: ')) {
              const dataStr = trimmedLine.substring(6).trim();
              if (dataStr === '[DONE]') continue;

              try {
                const parsed = JSON.parse(dataStr);
                if (parsed.error) {
                  throw new Error(parsed.error);
                }
                if (parsed.chunk) {
                  handlers.onChunk(parsed.chunk);
                }
                if (parsed.fullText) {
                  handlers.onComplete(parsed.fullText, parsed.metadata || {
                    tokensIn: 0,
                    tokensOut: 0,
                    modelId: model.id
                  });
                }
              } catch (parseErr: any) {
                if (parseErr.message && !parseErr.message.includes('JSON')) {
                  throw parseErr;
                }
                console.warn("[RuntimeService] Failed to parse SSE line from proxy:", parseErr.message);
              }
            }
          }
        }

        if (buffer && buffer.startsWith('data: ')) {
          const dataStr = buffer.substring(6).trim();
          if (dataStr !== '[DONE]') {
            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.error) {
                throw new Error(parsed.error);
              }
              if (parsed.chunk) {
                handlers.onChunk(parsed.chunk);
              }
              if (parsed.fullText) {
                handlers.onComplete(parsed.fullText, parsed.metadata || {
                  tokensIn: 0,
                  tokensOut: 0,
                  modelId: model.id
                });
              }
            } catch (_) {}
          }
        }

        return; // Complete proxy execution successfully
      } catch (proxyError: any) {
        if (proxyError.name === 'AbortError' || proxyError.message?.toLowerCase().includes('aborted')) {
          return;
        }
        console.error("[RuntimeService] Proxy stream execution failed:", proxyError);
        handlers.onError(proxyError);
        return;
      }
    }
    
    try {
      const adapter = this.getAdapter(runtime);
      
      // Identity & Disclosure Guardrail Gate
      const lastMessage = messages[messages.length - 1];
      if (lastMessage && lastMessage.role === 'user') {
        const disclosure = identityDisclosureService.checkDisclosure(lastMessage.text);
        if (disclosure.category !== 'none' && disclosure.response) {
          console.warn(`[RuntimeService] Identity Disclosure Attempt Detected: ${disclosure.category}`);
          
          // Flag the attempt if user context is available
          if (user) {
            identityDisclosureService.flagDisclosureAttempt(lastMessage.text, user, disclosure.category);
          }

          // Intercept and return the canned response
          handlers.onComplete(disclosure.response, {
            tokensIn: 0,
            tokensOut: 0,
            modelId: model.id,
            latency: 0
          });
          return;
        }
      }
      
      // Strict health gate: Prevent execution on runtimes known to be Down
      if (runtime.healthStatus === 'Down') {
        throw new Error(`Execution environment ${runtime.name} is currently offline and unreachable.`);
      }

      // Security/Operational Gate: Reject local loopback addresses in cloud environment
      const isCloud = true;
      const isLocalHost = runtime.endpointUrl.includes('localhost') || runtime.endpointUrl.includes('127.0.0.1');
      if (isCloud && isLocalHost) {
        throw new Error(`Operational Constraint: Localised runtime "${runtime.name}" (${runtime.endpointUrl}) is not accessible from the cloud operational plane. Please use a hosted provider or a secure tunnel.`);
      }

      // Prepend/Inject blueprint guidelines into messages inside provider dispatch layer if active
      let injectedMessages = messages.map(m => ({ ...m }));
      const blueprintText = experienceBlueprintService.getActiveBlueprintText();
      if (blueprintText) {
        const runtimeBlueprintContext = `=== INTERFACE MEMORY RUNTIME CONSTRAINTS ===\n${blueprintText}\n==========================================`;
        
        // System instruction update
        const sysMsg = injectedMessages.find(m => m.role === 'sys');
        if (sysMsg) {
          if (!sysMsg.text.includes('=== INTERFACE MEMORY RUNTIME CONSTRAINTS ===')) {
            sysMsg.text = `${runtimeBlueprintContext}\n\n${sysMsg.text}`;
          }
        } else {
          injectedMessages.unshift({
            role: 'sys',
            text: runtimeBlueprintContext
          });
        }

        // Inject into user context before actual user generation prompt
        let userMsg = null;
        for (let i = injectedMessages.length - 1; i >= 0; i--) {
          if (injectedMessages[i].role === 'user') {
            userMsg = injectedMessages[i];
            break;
          }
        }
        if (userMsg) {
          if (!userMsg.text.includes('[INTERFACE MEMORY RUNTIME GOVERNANCE]')) {
            userMsg.text = `[INTERFACE MEMORY RUNTIME GOVERNANCE]\n${blueprintText}\n\n[USER GENERATION PROMPT]\n${userMsg.text}`;
          }
        }
      }

      await adapter.execute(injectedMessages, model.id, handlers, signal);

    } catch (error: any) {
      const isAbort = error.name === 'AbortError' || error.message?.toLowerCase().includes('aborted');
      if (isAbort) {
        return;
      }
      console.error(`[RuntimeService] Execution failure on ${runtime.name}:`, error);
      // No automatic fallback/hopping occurs here to ensure execution transparency
      handlers.onError(error);
    }
  }

  /**
   * Simple non-streaming execution for internal services.
   */
  async simpleExecute(
    messages: ChatMessage[],
    context: RuntimeExecutionContext
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      let fullText = "";
      try {
        this.executeConversational(messages, context, {
          onChunk: (chunk) => { fullText += chunk; },
          onComplete: (done) => { resolve(done); },
          onError: (err) => { reject(err); }
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  /**
   * Orchestrates health checks across providers.
   */
  async checkRuntimeHealth(runtime: RuntimeProvider): Promise<'Healthy' | 'Degraded' | 'Down'> {
    const adapter = this.getAdapter(runtime);
    return adapter.checkHealth();
  }
}

export const runtimeService = new EDYARuntimeService();
