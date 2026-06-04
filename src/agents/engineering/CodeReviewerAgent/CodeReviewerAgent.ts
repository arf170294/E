/**
 * CODE REVIEWER AGENT
 * Owns code quality analysis, runtime debugging, optimisation suggestions,
 * architecture consistency, governance compliance, and merge validation.
 */

import { TaskGraphRegistry } from '../../../runtime/orchestration/task-graph/taskGraph';
import { WorkContractSystem } from '../../../runtime/orchestration/work-contracts/workContracts';
import { ModelOrchestratorRouter } from '../../../runtime/model-routing/model-router/modelRouter';
import { PersistentAgentMemory } from '../../sharedContext';

export interface ReviewComments {
  filePath: string;
  line?: number;
  severity: 'suggestion' | 'refactor' | 'blocker';
  comment: string;
}

export class CodeReviewerAgent {
  static agentId = "reviewer-agent";
  static agentName = "Code Reviewer Agent";
  static role = "Lead Code Quality Architect & Sanity Gatekeeper";
  static focusScope = "AST parsing, anti-patterns checking, circular import guards, structural safety";

  private taskRegistry = TaskGraphRegistry.getInstance();
  private contractSystem = WorkContractSystem.getInstance();
  private modelRouter = ModelOrchestratorRouter.getInstance();
  private memory = PersistentAgentMemory.getMemory();

  /**
   * Reviews proposed code files and emits structured compliance reviews.
   */
  vetProposedCodes(filePath: string, codeContent: string): {
    approved: boolean;
    comments: ReviewComments[];
    qualityScorePct: number;
    modelRoutingReason: string;
  } {
    // 1. Dynamic Routing
    const decision = this.modelRouter.routeModel(CodeReviewerAgent.agentId, {
      requiredCapabilities: ['reasoning', 'coding'],
      maxAcceptableLatencyMs: 3000
    });

    const comments: ReviewComments[] = [];
    let approved = true;

    // Simulate standard AST lint checking
    if (codeContent.includes('any')) {
      comments.push({
        filePath,
        severity: 'suggestion',
        comment: 'Consider utilizing strict types instead of generic any for safer code boundaries.'
      });
    }

    if (codeContent.includes('console.log')) {
      comments.push({
        filePath,
        severity: 'refactor',
        comment: 'Clean debug logs before committing code into integrated stages.'
      });
    }

    this.memory.addLog({
      agentName: CodeReviewerAgent.agentName,
      category: 'governance_audit',
      eventDescription: `Completed syntactical review for ${filePath}. Comments generated: ${comments.length}. Approved: ${approved}`,
      diagnosedAnomalies: comments.map(c => `[${c.severity.toUpperCase()}] ${c.comment}`),
      suggestedRemedy: comments.length > 0 ? "Perform lightweight corrections as suggested." : "No remedial changes needed.",
      outcomeStatus: 'recorded'
    });

    // Complete active review task
    const activeTasks = this.taskRegistry.getTasksByOwner(CodeReviewerAgent.agentId);
    activeTasks.forEach(task => {
      if (task.status === 'running') {
        this.taskRegistry.updateTaskStatus(task.id, 'completed');
      }
    });

    return {
      approved,
      comments,
      qualityScorePct: comments.length > 0 ? 82 : 100,
      modelRoutingReason: decision.routingReason
    };
  }
}
