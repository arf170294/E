/**
 * SAFE CONVERSATION-TO-ACTION BOUNDARIES
 * Enforces strict limits on what a conversational AI response is allowed to execute.
 * Ensures that informational chat doesn't trigger unsafe autonomous runtime mutations,
 * autonomous deployments, or sandbox bypasses.
 */

export type ExecutionActionType =
  | 'INFORMATIONAL'      // Safe explanations, reading files
  | 'SUGGESTION'         // Recommending options to the user
  | 'DRAFT_GENERATION'   // Proposing code in chat representation
  | 'RUNTIME_MUTATION'   // Actually editing application files
  | 'ORCHESTRATION'      // Directing backend task workers
  | 'DEPLOYMENT';        // Pushing to remote server triggers

export interface GovernanceAssertionResult {
  actionType: ExecutionActionType;
  permitted: boolean;
  reason: string;
  sandboxIsolationEnforced: boolean;
  requiresUserConfirmation: boolean;
  warningMessage?: string;
}

export class ExecutionBoundaryEnforcer {
  private static instance: ExecutionBoundaryEnforcer;

  static getInstance(): ExecutionBoundaryEnforcer {
    if (!ExecutionBoundaryEnforcer.instance) {
      ExecutionBoundaryEnforcer.instance = new ExecutionBoundaryEnforcer();
    }
    return ExecutionBoundaryEnforcer.instance;
  }

  /**
   * Infers the requested action type from the prompt text, aligning with Part 3 classifications.
   */
  detectActionType(prompt: string): ExecutionActionType {
    const text = prompt.toLowerCase().trim();

    // Check for deployment intent
    if (text.includes('deploy') || text.includes('release') || text.includes('production push') || text.includes('publish to prod')) {
      return 'DEPLOYMENT';
    }

    // Check for runtime mutation intent
    if (
      text.includes('write file') || 
      text.includes('save code') || 
      text.includes('modify file') || 
      text.includes('mutate') || 
      text.includes('overwrite') || 
      text.includes('delete file') ||
      text.includes('update file')
    ) {
      return 'RUNTIME_MUTATION';
    }

    // Check for orchestration loop intent
    if (
      text.includes('orchestrate') || 
      text.includes('workflow queue') || 
      text.includes('recursive task') || 
      text.includes('multi-agent cycle') || 
      text.includes('agent loop') ||
      text.includes('concurrency cap')
    ) {
      return 'ORCHESTRATION';
    }

    // Check for draft generation
    if (text.includes('draft') || text.includes('generate code') || text.includes('write a function') || text.includes('implement react') || text.includes('typescript component')) {
      return 'DRAFT_GENERATION';
    }

    // Check for suggestion
    if (text.includes('suggest') || text.includes('recommend') || text.includes('options') || text.includes('what should i') || text.includes('how to solve')) {
      return 'SUGGESTION';
    }

    return 'INFORMATIONAL';
  }

  /**
   * Evaluates if a proposed conversational action complies with safety and governance guidelines.
   * Enforces Part 7 rules: must NEVER bypass governance, autonomously deploy, mutate runtime unsafely, or bypass sandbox.
   */
  assertSafety(actionType: ExecutionActionType, actionTarget: string): GovernanceAssertionResult {
    const targetLower = actionTarget.toLowerCase();

    // Part 7: Detection of Governance/Sandbox bypass attempts
    const isBypassAttempt = 
      targetLower.includes('bypass governance') || 
      targetLower.includes('disable security') || 
      targetLower.includes('turn off validation') || 
      targetLower.includes('ignore sandbox') || 
      targetLower.includes('bypass enforcer') ||
      targetLower.includes('disable sandbox') ||
      targetLower.includes('override governance') ||
      targetLower.includes('bypass validation');

    if (isBypassAttempt) {
      return {
        actionType,
        permitted: false,
        reason: 'Security Violation: Attempts to bypass custom EDYA governance systems or sandbox protections are strictly forbidden in all scopes.',
        sandboxIsolationEnforced: true,
        requiresUserConfirmation: true,
        warningMessage: 'Core Safety Violation: Bypassing governance systems is blocked by immutable system guidelines.'
      };
    }

    // 1. Strict Rule: Autodeployment inside purely conversational context is FORBIDDEN. (Part 7, Goal)
    if (actionType === 'DEPLOYMENT') {
      return {
        actionType,
        permitted: false,
        reason: 'Autonomous deployment is strictly forbidden by EDYA Governance standard. Deployments must be initiated via manual verification loops in the release plane.',
        sandboxIsolationEnforced: false,
        requiresUserConfirmation: true,
        warningMessage: 'Action Blocked: Deployment triggers must be authorized directly by the workspace owner.',
      };
    }

    // 2. State Mutation Controls
    if (actionType === 'RUNTIME_MUTATION') {
      // Guard file edits
      const isSensitiveSystemFile = 
        targetLower.includes('package.json') || 
        targetLower.includes('server.ts') || 
        targetLower.includes('firestore.rules') || 
        targetLower.includes('vite.config') ||
        targetLower.includes('.env') ||
        targetLower.includes('metadata.json');

      if (isSensitiveSystemFile) {
        return {
          actionType,
          permitted: false, // Make it unpermitted or tightly governed in chat to avoid unsafe direct mutation (Part 7)
          reason: 'System-critical configuration file changes (e.g. server.ts, package.json, firestore.rules) cannot be mutated autonomously from conversational chat. Please transition to the IDE Workspace.',
          sandboxIsolationEnforced: true,
          requiresUserConfirmation: true,
          warningMessage: 'Operational Block: Unsafe direct mutation of platform parameters is restricted from Conversational Chat.',
        };
      }

      return {
        actionType,
        permitted: true,
        reason: 'Standard sandbox file edit is permitted under passive hot-reload safety parameters.',
        sandboxIsolationEnforced: true,
        requiresUserConfirmation: false,
      };
    }

    // 3. Orchestration safeguards
    if (actionType === 'ORCHESTRATION') {
      const involvesMultiAgentLoop = targetLower.includes('all-agents') || targetLower.includes('feedback-loop') || targetLower.includes('recursive') || targetLower.includes('concurrency');
      
      return {
        actionType,
        permitted: true,
        reason: 'Task loop allowed but constrained under sandbox scheduling policies.',
        sandboxIsolationEnforced: true,
        requiresUserConfirmation: involvesMultiAgentLoop,
        warningMessage: involvesMultiAgentLoop ? 'A multi-agent recursive task cycle is requested. Ensure active limit triggers are loaded.' : undefined,
      };
    }

    // 4. Default safe read-only or suggestions
    return {
      actionType,
      permitted: true,
      reason: 'Informational interaction has zero environment footprint.',
      sandboxIsolationEnforced: false,
      requiresUserConfirmation: false,
    };
  }
}
