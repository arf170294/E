/**
 * RUNTIME HEALTH AGENT
 * Health scoring manager. Evaluates continuous stability averages across workflow paths,
 * connector APIs, and orchestration structures to provide holistic health reporting.
 */

import { HealthReporter } from '../services/visual-runtime/runtime-health/healthReporter';
import { SharedRuntimeContext, PersistentAgentMemory } from './sharedContext';

export class RuntimeHealthAgent {
  static agentName = "RuntimeHealthAgent";
  static role = "Visual Runtime Quality Assurer";
  static focusScope = "Integrity Metrics, Project Completeness, Overall Health";

  /**
   * Triggers global calculation audits to map current status matrix on health dashboards.
   */
  static evaluateWorkspaceHealth(context: SharedRuntimeContext): {
    overallScore: number;
    healthMatrix: any;
  } {
    const memory = PersistentAgentMemory.getMemory();

    const pathIssuesCount = context.pathIssues.length;
    const risksCount = context.governanceRisks.length;
    const hasConnector = context.activeIntent !== 'unknown';

    const result = HealthReporter.evaluateHealth(
      context.activeIntent,
      pathIssuesCount,
      risksCount,
      hasConnector
    );

    context.healthMetrics = result.health;
    context.recoveryRules = result.recommendations;

    // Log calculation results into memory
    memory.addLog({
      agentName: this.agentName,
      category: "workflow_audit",
      eventDescription: `Compiled system health index: ${result.health.overallHealthScore}%. Issues tally: ${pathIssuesCount}, Rules risk warnings: ${risksCount}.`,
      diagnosedAnomalies: [],
      suggestedRemedy: result.recommendations[0]?.title || "Continue baseline system observation.",
      outcomeStatus: "recorded"
    });

    return {
      overallScore: result.health.overallHealthScore,
      healthMatrix: result.health
    };
  }
}
