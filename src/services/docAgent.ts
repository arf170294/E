import { runtimeService } from "./runtimeService";
import { ChatMessage, RuntimeProvider, Model } from "../types";
import { AnyDocSchema } from "../types/documents";

const DOC_SYSTEM_INSTRUCTION = `You are the EDYA Document Intelligence Agent.
Your goal is to transform user prompts into structured JSON schemas for multi-format document generation.

SUPPORTED DOCUMENT TYPES:
1. Spreadsheet: Financial reports, expenses, payroll, inventories.
2. Word Document: Proposals, contracts, letters, meeting notes.
3. Presentation: Pitch decks, business reports, sales strategy.
4. PDF: Invoices, receipts, certifications.

OUTPUT REQUIREMENTS:
- You MUST return a VALID JSON object representing the document schema.
- Do NOT provide any conversational text or markdown wrappers.
- Ensure data is realistic, professional, and logically consistent.
- For spreadsheets, include basic formulas (e.g. SUM) where applicable.
- For presentations, ensure professional slide titles and concise bullet points.
- Use a professional colour palette in the schemas.

SCHEMA FORMATS:
Refer to the provided TypeScript interfaces for SpreadsheetSchema, WordDocSchema, PresentationSchema, and PDFSchema.

STRICT JSON ONLY OUTPUT.`;

export async function generateDocSchema(
  prompt: string,
  runtime: RuntimeProvider,
  model: Model
): Promise<AnyDocSchema> {
  const messages: ChatMessage[] = [
    { role: 'sys', text: DOC_SYSTEM_INSTRUCTION },
    { role: 'user', text: `Generate a document schema for: ${prompt}` }
  ];

  const response = await runtimeService.simpleExecute(messages, {
    runtime,
    model
  });

  try {
    // Clean potential markdown wrappers
    const jsonStr = response.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr) as AnyDocSchema;
  } catch (error) {
    console.error("[DocAgent] Schema parsing failure:", error);
    throw new Error("Failed to generate a valid document schema. The orchestration was unsuccessful.");
  }
}
