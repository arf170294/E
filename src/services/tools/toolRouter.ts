import { toolRegistry } from "./toolRegistry";
import { ToolCallResponse } from "../../types/tools";

export class ToolRouter {
  /**
   * Simple keyword-based intent routing. 
   * In a more advanced version, this would be handled by a high-speed classifier LLM.
   */
  static routeIntent(prompt: string): string | null {
    const p = prompt.toLowerCase();
    
    if (p.includes('weather') || p.includes('temperature') || p.includes('forecast')) {
      return 'open-weather';
    }
    
    if (p.includes('news') || p.includes('latest headlines') || p.includes('articles')) {
      return 'news-api';
    }
    
    if (p.includes('crypto') || p.includes('bitcoin') || p.includes('ethereum') || p.includes('price of')) {
      return 'coingecko';
    }
    
    if (p.includes('search') || p.includes('external for') || p.includes('tell me about')) {
      return 'tavily-search';
    }

    return null;
  }

  static async executeTool(toolId: string, parameters: Record<string, any>): Promise<ToolCallResponse> {
    const tool = toolRegistry.getTool(toolId);
    if (!tool || !tool.enabled) {
      throw new Error(`Tool ${toolId} is not available or disabled.`);
    }

    const res = await fetch('/api/tools/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ toolId, parameters })
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Execution failed");
    }

    return await res.json();
  }
}
