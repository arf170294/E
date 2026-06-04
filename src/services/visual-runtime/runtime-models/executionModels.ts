/**
 * RUNTIME EXECUTION & SIMULATION MODELS
 * Typed models representing workflow execution, simulated transactions,
 * path deficits, connector status rules, and risk metrics.
 */

export interface SimulationStepResult {
  stepIndex: number;
  nodeId: string;
  nodeTitle: string;
  actionTaken: string;
  status: 'success' | 'warning' | 'error';
  logs: string[];
  connectorInvolved?: string;
  connectorStatus?: 'alive' | 'timeout' | 'auth_expired' | 'rate_limited';
}

export interface SimulationResult {
  flowName: string;
  success: boolean;
  totalSteps: number;
  steps: SimulationStepResult[];
  overallSummary: string;
}

export interface OperationalPathIssue {
  id: string;
  category: 'orphan_node' | 'dead_end_workflow' | 'broken_connector_binding' | 'invalid_state_transition';
  severity: 'critical' | 'high' | 'medium';
  title: string;
  description: string;
}

export interface OperationalRiskReport {
  id: string;
  riskCategory: 'dangerous_automation' | 'missing_approval' | 'governance_breach' | 'unsafe_finance_action';
  criticality: 'alert' | 'warning' | 'advisory';
  title: string;
  description: string;
  mitigationAction: string;
}

export interface RuntimeHealthMatrix {
  workflowIntegrityScore: number;     // 0 - 100
  connectorStabilityScore: number;    // 0 - 100
  orchestrationReliabilityScore: number; // 0 - 100
  runtimeCompletenessScore: number;   // 0 - 100
  operationalSafetyScore: number;     // 0 - 100
  overallHealthScore: number;         // 0 - 100
}

export interface RecoveryRecommendation {
  id: string;
  title: string;
  triggerCondition: string;
  remedyAction: string;
  effort: 'low' | 'medium';
}
