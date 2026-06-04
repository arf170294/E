/**
 * VISUAL RUNTIME GENERATOR SERVICE
 * Responsible for visual reconstruction orchestration, UI analysis translation,
 * and component tree compilation according to the design.md guidelines.
 */

import { runtimeService } from "../../runtimeService";
import { ChatMessage, RuntimeProvider, Model } from "../../../types";
import { DesignSchema } from "../../../types/design";
import { getRawDesignConfiguration } from "../../../agents/design/config/designMDConfig";
import { experienceBlueprintService } from "../../experienceBlueprintService";

const VISUAL_RUNTIME_INSTRUCTION = `You are the EDYA Visual Runtime Synthesis Engine.
Your responsibility is to generate a highly structured Design JSON representing the UI/UX architecture of a software application.

GUIDELINES:
- Focus on responsive grids, visual hierarchies, routing flows, and design tokens specified by our dynamic configurations.
- Do NOT generate production code files directly inside external paths. Provide clean, well-aligned structured JSON.
- Abide strictly by the interpretation rules, isolation guardrails, and styling guidelines.

OUTPUT FORMAT:
Return a VALID JSON object adhering strictly to the DesignSchema interface:
{
  "project": string,
  "description": string,
  "designTokens": {
    "primaryColor": hex,
    "fontSans": string,
    "radius": string,
    "spacing": string,
    "shadows": string
  },
  "screens": [
    {
      "id": string,
      "name": string,
      "layout": "sidebar-left" | "sidebar-right" | "top-nav" | "minimal" | "grid" | "dashboard",
      "components": [
        { "id": string, "type": string, "title": string, "props": {} }
      ]
    }
  ],
  "navigation": {
    "type": "sidebar" | "navbar",
    "items": [{ "label": string, "path": string, "icon": string }]
  }
}

STRICT JSON ONLY OUTPUT. NO WRAPPER TEXT outside of markdown codeblocks.`;

export async function generateVisualRuntime(
  prompt: string,
  runtime: RuntimeProvider,
  model: Model
): Promise<DesignSchema> {
  const configMD = getRawDesignConfiguration();
  const blueprintText = experienceBlueprintService.getActiveBlueprintText();
  
  const runtimeBlueprintContext = blueprintText ? `=== INTERFACE MEMORY RUNTIME CONSTRAINTS ===\n${blueprintText}\n==========================================` : "";
  
  const systemText = (runtimeBlueprintContext ? `${runtimeBlueprintContext}\n\n` : "") + 
                     `${VISUAL_RUNTIME_INSTRUCTION}\n\n=== VERIFIED DESIGN RULES (design.md) ===\n${configMD}`;

  const messages: ChatMessage[] = [
    { 
      role: 'sys', 
      text: systemText 
    },
    { 
      role: 'user', 
      text: blueprintText
        ? `[INTERFACE MEMORY RUNTIME GOVERNANCE]\n${blueprintText}\n\n[USER GENERATION PROMPT]\nGenerate a comprehensive multi-platform design representing the UI/UX layout. Abide strictly by component interpretation rules and isolation boundaries.\n\nPrompt: ${prompt}`
        : `Generate a comprehensive multi-platform design representing the UI/UX layout. Abide strictly by component interpretation rules and isolation boundaries.\n\nPrompt: ${prompt}`
    }
  ];

  const response = await runtimeService.simpleExecute(messages, {
    runtime,
    model
  });

  try {
    const jsonStr = response.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr) as DesignSchema;
  } catch (error) {
    console.error("[VisualRuntimeGenerator] Transformation failure parsing layout:", error);
    throw new Error("Visual Runtime generator was unable to compile a compliant UI tree structure.");
  }
}
