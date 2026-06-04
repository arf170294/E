/**
 * VALIDATION AGENT
 * Continuous pipeline path auditor. Focuses on resolving orphaned nodes,
 * dead-end workflows, broken orchestration chains, and layout state loops.
 */

import { PathValidator } from '../services/visual-runtime/runtime-testing/pathValidator';
import { SharedRuntimeContext, PersistentAgentMemory } from './sharedContext';

export class ValidationAgent {
  static agentName = "ValidationAgent";
  static role = "Pathway Integrity Auditor";
  static focusScope = "Orphan Nodes, Dead Ends, Broken Transitions";

  /**
   * Evaluates pathways inside the shared context.
   */
  static observeAndValidate(context: SharedRuntimeContext): {
    success: boolean;
    issuesFound: number;
    logEntry?: any;
  } {
    const rootNode = context.rootNode;
    const detectedIssues = PathValidator.validatePaths(rootNode);
    context.pathIssues = detectedIssues;

    const memory = PersistentAgentMemory.getMemory();

    if (detectedIssues.length > 0) {
      const log = memory.addLog({
        agentName: this.agentName,
        category: "workflow_audit",
        eventDescription: `Path validation completed. Flagged ${detectedIssues.length} logical pathway deficiencies inside layout mapping.`,
        diagnosedAnomalies: detectedIssues.map(i => `${i.title} (${i.severity.toUpperCase()})`),
        suggestedRemedy: "Delegate corrective modifications to RuntimeOptimisationAgent & UIRegenerationAgent.",
        outcomeStatus: "recorded"
      });

      // Delegate task to RuntimeOptimisationAgent to resolve bindings
      memory.addDelegation({
        sourceAgent: this.agentName,
        targetAgent: "RuntimeOptimisationAgent",
        instructionType: "Optimise Connector Bindings",
        priority: "high",
        payload: { pathIssues: detectedIssues }
      });

      return {
        success: false,
        issuesFound: detectedIssues.length,
        logEntry: log
      };
    }

    const log = memory.addLog({
      agentName: this.agentName,
      category: "workflow_audit",
      eventDescription: "Path validation completed successfully. No detached visual nodes or broken transitions discovered.",
      diagnosedAnomalies: [],
      suggestedRemedy: "Monitor next user layout updates.",
      outcomeStatus: "recorded"
    });

    return {
      success: true,
      issuesFound: 0,
      logEntry: log
    };
  }
}
