/**
 * CONVERSATIONAL ROUTER
 * Associates detected intents with appropriate model capabilities and triggers the base 
 * Model Orchestrator Router for deep-level routing decisions.
 */

import { ConversationIntentClassifier, IntentClassificationResult } from '../intent-classification/intentClassifier';
import { ModelOrchestratorRouter, ModelRoutingDecision } from '../../model-routing/model-router/modelRouter';
import { AutonomousRoutingEngine } from '../../routing/autonomousRoutingEngine';
import { RoutingStrategy } from '../../routing/provider-scoring/providerScoring';

export interface ComprehensiveRouterResult {
  intent: IntentClassificationResult;
  assignedAgentId: string;
  assignedAgentName: string;
  modelDecision: ModelRoutingDecision;
  isSandboxRequired: boolean;
  suggestEngineTransition: boolean;
  isAutonomousMode?: boolean;
}

export class ConversationRouter {
  private static instance: ConversationRouter;
  private classifier = ConversationIntentClassifier.getInstance();

  static getInstance(): ConversationRouter {
    if (!ConversationRouter.instance) {
      ConversationRouter.instance = new ConversationRouter();
    }
    return ConversationRouter.instance;
  }

  route(prompt: string, isAutoMode = true, strategy: RoutingStrategy = 'balanced'): ComprehensiveRouterResult {
    // 1. Identify intent
    const intentResult = this.classifier.classify(prompt);
    const text = prompt.toLowerCase();

    // 2. Map intent to specialized technical Agent ID
    let assignedAgentId = 'planner-agent';
    let assignedAgentName = 'Planner Agent';

    switch (intentResult.primaryIntent) {
      case 'casual':
        assignedAgentId = 'planner-agent';
        assignedAgentName = 'Planner Agent';
        break;

      case 'coding':
        if (text.includes('css') || text.includes('tailwind') || text.includes('style') || text.includes('react') || text.includes('ui') || text.includes('button')) {
          assignedAgentId = 'frontend-agent';
          assignedAgentName = 'Frontend Agent';
        } else {
          assignedAgentId = 'backend-agent';
          assignedAgentName = 'Backend Agent';
        }
        break;

      case 'debugging':
        assignedAgentId = 'qa-agent';
        assignedAgentName = 'QA Agent';
        break;

      case 'architecture':
        if (text.includes('database') || text.includes('sql') || text.includes('schema') || text.includes('table') || text.includes('entity')) {
          assignedAgentId = 'database-agent';
          assignedAgentName = 'Database Agent';
        } else {
          assignedAgentId = 'reviewer-agent';
          assignedAgentName = 'Code Reviewer Agent';
        }
        break;

      case 'deployment':
        assignedAgentId = 'devops-agent';
        assignedAgentName = 'DevOps Agent';
        break;

      case 'workflow':
        assignedAgentId = 'planner-agent';
        assignedAgentName = 'Planner Agent';
        break;

      case 'orchestration':
      case 'synthesis':
        assignedAgentId = 'synthesis-agent';
        assignedAgentName = 'Build/Synthesis Agent';
        break;
    }

    let modelDecision: ModelRoutingDecision;

    if (isAutoMode) {
      // Direct to fully autonomous capabilities-based engine!
      const autoEngine = AutonomousRoutingEngine.getInstance();
      const autoResult = autoEngine.route(prompt, strategy, assignedAgentId);

      modelDecision = {
        timestamp: autoResult.timestamp,
        agentId: assignedAgentId,
        agentName: assignedAgentName,
        selectedModelId: autoResult.selectedModel.modelId,
        selectedModelName: autoResult.selectedModel.name,
        endpointUrl: autoResult.selectedModel.provider === 'nvidia-nim' 
          ? 'https://integrate.api.nvidia.com/v1' 
          : 'http://localhost:3000/api',
        providerType: autoResult.selectedModel.provider,
        routingReason: autoResult.routingReason,
        latencyMs: autoResult.selectedModel.capabilities.averageLatencyMs,
        memoryUsageMb: autoResult.selectedModel.capabilities.memoryRequirementsMb,
        wasFallbackTriggered: !!autoResult.fallback,
        fallbackTriggerReason: autoResult.fallback?.reason,
        complianceChecked: true,
        overallScore: autoResult.fitnessScores[0]?.fitnessScore || 95,
        candidatesScored: autoResult.fitnessScores.map(score => ({
          modelId: score.modelId,
          name: score.name,
          capabilityMatchScore: score.breakdown.capabilityScore,
          latencyPenalty: 100 - score.breakdown.latencyScore,
          costScore: score.breakdown.costScore,
          governanceScore: score.breakdown.governanceScore,
          concurrencyCompatibility: 90,
          overallFitnessScore: score.fitnessScore,
          routingExplanation: score.explanation
        }))
      };
    } else {
      // Request standard manually governed capability-scored routing from the older ModelOrchestratorRouter
      const baseRouter = ModelOrchestratorRouter.getInstance();
      
      // Leverage active dynamic load index
      const loadLevel = intentResult.primaryIntent === 'synthesis' ? 85 : 25;
      modelDecision = baseRouter.routeModel(
        assignedAgentId, 
        {
          requiredCapabilities: intentResult.requiredCapabilities,
          maxAcceptableLatencyMs: intentResult.modelRoutingDepth === 'shallow' ? 800 : (intentResult.modelRoutingDepth === 'standard' ? 2500 : 6000),
          preferredProvider: 'nvidia-nim' // Align with server availability
        }, 
        loadLevel
      );
    }

    // 4. Decide sandboxing enforcement limit
    const isSandboxRequired = intentResult.orchestrationActivationLevel === 'high' || intentResult.runtimeExecutionScope === 'synthesis-isolate';

    return {
      intent: intentResult,
      assignedAgentId,
      assignedAgentName,
      modelDecision,
      isSandboxRequired,
      suggestEngineTransition: intentResult.suggestEngineTransition,
      isAutonomousMode: isAutoMode
    };
  }
}
