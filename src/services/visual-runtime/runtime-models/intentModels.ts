/**
 * GOAL-AWARE OPERATIONAL INTENT MODELS
 * Schema mappings representing system purpose, goals, gaps, and recommendations.
 */

export type SystemIntentType =
  | 'crm'
  | 'booking'
  | 'pos'
  | 'analytics'
  | 'logistics'
  | 'support'
  | 'admin'
  | 'workflow_automation'
  | 'unknown';

export interface GoalModel {
  systemGoal: string;
  operationalFlows: string[];
  runtimeCapabilities: string[];
  workflowRequirements: string[];
}

export interface ArchitectureGap {
  id: string;
  systemType: string;
  criticality: 'critical' | 'high' | 'medium' | 'low';
  reason: string;
  suggestedComponentType: string;
}

export interface RuntimeRecommendation {
  id: string;
  category: 'workflow' | 'orchestration' | 'connector' | 'optimisation' | 'governance';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
}
