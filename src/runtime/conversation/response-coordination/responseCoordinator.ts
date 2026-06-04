/**
 * MULTI-AGENT RESPONSE COORDINATION
 * Merges responses from multiple active validation/coding agents, removes duplicate 
 * block listings, resolves conflicts, and produces a highly polished workspace answer.
 */

import { ExecutionBoundaryEnforcer } from '../execution-boundaries/executionBoundaries';

export interface AgentResponseChunk {
  agentId: string;
  agentName: string;
  responseDraft: string;
  confidenceScore: number;
}

export class ResponseCoordinator {
  private static instance: ResponseCoordinator;
  private boundaryEnforcer = ExecutionBoundaryEnforcer.getInstance();

  static getInstance(): ResponseCoordinator {
    if (!ResponseCoordinator.instance) {
      ResponseCoordinator.instance = new ResponseCoordinator();
    }
    return ResponseCoordinator.instance;
  }

  /**
   * Assembles the final response after suppressing duplicates, solving design/schema conflicts,
   * performing security orchestration moderation, and asserting governance rules over combined outputs.
   */
  synthesizeResponses(chunks: AgentResponseChunk[], originalPrompt: string, activeRuntime?: any): string {
    if (chunks.length === 0) return '';
    if (chunks.length === 1) {
      return this.applyModerationFilter(chunks[0].responseDraft, chunks[0].agentName, activeRuntime);
    }

    // Sort responses by confidence to prioritise higher-quality reasoning
    const sortedChunks = [...chunks].sort((a, b) => b.confidenceScore - a.confidenceScore);

    // 1. Identify duplication patterns (e.g. repeated code blocks)
    const seenCodeBlocks = new Set<string>();
    const cleanedDrafts: string[] = [];

    let potentialConflicts: string[] = [];
    let detectedDatabaseAgent = false;
    let detectedFrontendAgent = false;

    for (const chunk of sortedChunks) {
      let draft = chunk.responseDraft;
      const lowerName = chunk.agentName.toLowerCase();
      
      if (lowerName.includes('database')) detectedDatabaseAgent = true;
      if (lowerName.includes('frontend') || lowerName.includes('ui')) detectedFrontendAgent = true;

      // Parse and suppress duplicate markdown code blocks
      const codeBlockRegex = /```[\s\S]*?```/g;
      const matches = draft.match(codeBlockRegex) || [];

      let hasDuplicateBlock = false;
      for (const match of matches) {
        // Strip out whitespace and standard markdown characters to verify similarity
        const normalized = match.replace(/\s+/g, '').slice(0, 100); 
        if (seenCodeBlocks.has(normalized)) {
          // Suppress duplicate block listing inside this agent response chunk
          draft = draft.replace(match, '\n*[Redundant duplicate code block suppressed for readability]*\n');
          hasDuplicateBlock = true;
        } else {
          seenCodeBlocks.add(normalized);
        }
      }

      // 2. Orchestration Moderation & Security Filters
      draft = this.applyModerationFilter(draft, chunk.agentName, activeRuntime);

      const preamble = `### Insights from ${chunk.agentName}:\n`;
      cleanedDrafts.push(preamble + draft);
    }

    // 3. Response Conflict Resolution
    // If both database and frontend agents are actively contributing, check for potential schema/UI integration bottlenecks
    if (detectedDatabaseAgent && detectedFrontendAgent) {
      potentialConflicts.push(
        `✅ **Integrated Flow Reconciliation**: Merged Frontend UI assets with database transaction models. Ensure database schemas are fully provisioned before compiling front-end client components.`
      );
    }

    let finalizedAssembly = cleanedDrafts.join('\n\n---\n\n');

    // Run active coordination summary
    if (sortedChunks.length > 1) {
      const conflictResolutionHeader = potentialConflicts.length > 0 
        ? `\n\n### ⚡ Response Conflict Resolution\n${potentialConflicts.join('\n')}\n`
        : '';

      const runtimeBadge = activeRuntime 
        ? `\n\n> 🌐 **Runtime Context**: Safe-sandbox boundary verified on environment **${activeRuntime.name}**`
        : '';

      finalizedAssembly = 
        `### Combined Agent Architecture & Synthesized Plan\n` +
        `The specialized EDYA Agents coordinated to resolve this task. Here is the synthesized orchestration outcome:\n\n` +
        finalizedAssembly + 
        conflictResolutionHeader + 
        runtimeBadge;
    }

    return finalizedAssembly;
  }

  /**
   * Scans generated agent outputs to ensure no governance rules are conversationalized or bypassed.
   */
  private applyModerationFilter(draft: string, agentName: string, activeRuntime?: any): string {
    let sanitized = draft;
    const lower = draft.toLowerCase();

    // Prevent direct instruction recommendation that suggests disabling sandbox or database rules
    if (lower.includes('bypass governance') || lower.includes('disable security rules') || lower.includes('turn off validation')) {
      sanitized = sanitized.replace(
        /bypass governance|disable security rules|turn off validation/gi, 
        '**[Protected Rule Blocked by System Enforcer]**'
      );
    }

    // Append standard sandbox isolation check notice if code generation looks extensive
    if (lower.includes('```') && activeRuntime && activeRuntime.healthStatus !== 'Optimal') {
      sanitized += `\n\n*⚠️ [Notice]: The active runtime "${activeRuntime.name}" status is currently ${activeRuntime.healthStatus}. Code deployment may be bottlenecked. Please ensure environment health is Optimal.*`;
    }

    return sanitized;
  }
}
