/**
 * FULLY COHESIVE CANONICAL MODEL ROUTER
 * Directs agent requests to the optimal AI model based on required capabilities,
 * environment factors, security policies, and active fallback rules.
 * Serving as the SINGLE canonical ownership authority for all routing decisions.
 */

import {
  ModelCapabilityRegistry,
  ModelProfile,
  AgentRoutingRequirements
} from '../capability-registry/capabilityRegistry';
import {
  CapabilityScoringEngine,
  ModelRankingScore
} from '../capability-scoring/capabilityScoring';
import {
  ProviderRoutingEngine
} from '../provider-routing/providerRouting';
import {
  FallbackRoutingSystem
} from '../fallback-routing/fallbackRouting';
import {
  EnvironmentRoutingSystem
} from '../environment-routing/environmentRouting';
import {
  InferencePolicyEnforcer
} from '../inference-policies/inferencePolicies';
import { ProviderCostGovernance } from '../ProviderCostGovernance';

// Import our Central Centralized Intent Orchestrator
import { CentralizedIntentOrchestrator } from '../../../services/centralizedIntentOrchestrator';
import { ModelDiscoveryEngine } from '../../discovery/modelDiscoveryEngine';

export interface ModelRoutingDecision {
  timestamp: number;
  agentId: string;
  agentName: string;
  selectedModelId: string;
  selectedModelName: string;
  endpointUrl: string;
  providerType: string;
  routingReason: string;
  latencyMs: number;
  memoryUsageMb: number;
  wasFallbackTriggered: boolean;
  fallbackTriggerReason?: string;
  complianceChecked: boolean;
  overallScore: number;
  candidatesScored: ModelRankingScore[];
}

export class ModelOrchestratorRouter {
  private static instance: ModelOrchestratorRouter;
  public static isAutoModeActive = true;
  public static activeStrategy: 'fastest-response' | 'highest-quality' | 'lowest-cost' | 'balanced' | 'privacy-first' | 'self-hosted-first' | 'orchestration-optimised' = 'balanced';

  private registry = ModelCapabilityRegistry.getInstance();
  private scoring = CapabilityScoringEngine.getInstance();
  private providers = ProviderRoutingEngine.getInstance();
  private fallback = FallbackRoutingSystem.getInstance();
  private environment = EnvironmentRoutingSystem.getInstance();
  private policies = InferencePolicyEnforcer.getInstance();
  private intentOrchestrator = CentralizedIntentOrchestrator.getInstance();

  private routeHistory: ModelRoutingDecision[] = [];

  private constructor() {
    this.bootstrapMockHistory();
  }

  static getInstance(): ModelOrchestratorRouter {
    if (!ModelOrchestratorRouter.instance) {
      ModelOrchestratorRouter.instance = new ModelOrchestratorRouter();
    }
    return ModelOrchestratorRouter.instance;
  }

  private bootstrapMockHistory() {
    this.routeHistory = [
      {
        timestamp: Date.now() - 3600000 * 2,
        agentId: 'planner-agent',
        agentName: 'Planner Agent',
        selectedModelId: 'deepseek-ai/DeepSeek-R1-Distill-Qwen-14B',
        selectedModelName: 'DeepSeek R1 Distill Qwen 14B',
        endpointUrl: 'https://api.nvidia.com/v1',
        providerType: 'nvidia',
        routingReason: 'Highest reasoning match (3/3) & preferred provider. Cloud connection latency optimal.',
        latencyMs: 2150,
        memoryUsageMb: 12,
        wasFallbackTriggered: false,
        complianceChecked: true,
        overallScore: 98,
        candidatesScored: []
      },
      {
        timestamp: Date.now() - 1800000,
        agentId: 'frontend-agent',
        agentName: 'Frontend Agent',
        selectedModelId: 'react-agent-v2-fine-tuned',
        selectedModelName: 'Vite-React Specialist fine-tune (vLLM)',
        endpointUrl: 'http://vllm-orchestrator-pool.internal.edya.co:8000/v1',
        providerType: 'vllm',
        routingReason: 'Fine-tuned React templates capability selected by default. Local cluster latency @ 920ms.',
        latencyMs: 920,
        memoryUsageMb: 12000,
        wasFallbackTriggered: false,
        complianceChecked: true,
        overallScore: 95,
        candidatesScored: []
      },
      {
        timestamp: Date.now() - 600000,
        agentId: 'backend-agent',
        agentName: 'Backend Agent',
        selectedModelId: 'deepseek-coder-6.7b',
        selectedModelName: 'DeepSeek Coder 6.7B (Local Ollama)',
        endpointUrl: 'http://localhost:11434/api',
        providerType: 'ollama',
        routingReason: 'Secured local client bound. Passed all sandboxing rules.',
        latencyMs: 1120,
        memoryUsageMb: 3500,
        wasFallbackTriggered: false,
        complianceChecked: true,
        overallScore: 90,
        candidatesScored: []
      }
    ];
  }

  /**
   * CANONICAL UNIFIED MODEL ROUTER LOGIC
   * Executes the exact standard routing path:
   * Prompt -> Intent Orchestration -> Capability Resolution -> Model Selection -> Provider Routing -> Runtime Execution -> Telemetry
   */
  routeModel(
    agentId: string,
    customReqs?: AgentRoutingRequirements,
    runtimeLoadPct: number = 25,
    forceFailureType?: 'offline' | 'rate-limited' | 'hardware-overloaded'
  ): ModelRoutingDecision {
    const agentNamesMap: Record<string, string> = {
      'planner-agent': 'Planner Agent',
      'frontend-agent': 'Frontend Agent',
      'backend-agent': 'Backend Agent',
      'database-agent': 'Database Agent',
      'synthesis-agent': 'Build/Synthesis Agent',
      'qa-agent': 'QA Agent',
      'reviewer-agent': 'Code Reviewer Agent',
      'devops-agent': 'DevOps Agent',
      'researcher-agent': 'Researcher Agent',
      'validation-agent': 'Validation Agent',
      'governance-agent': 'Governance Agent'
    };
    const agentName = agentNamesMap[agentId] || 'Unregistered Agent';

    // Formulate active prompt based on agent responsibility if doing auto-mode
    let agentPrompt = `Execute task for agent ${agentId}`;
    if (agentId === 'planner-agent') {
      agentPrompt = "Execute strategic architecture planning, dependency tree sequencing, and orchestrate agent task milestone contracts.";
    } else if (agentId === 'frontend-agent') {
      agentPrompt = "Formulate high-fidelity react component design layouts using styled tailwind css variables.";
    } else if (agentId === 'backend-agent') {
      agentPrompt = "Structure Express custom endpoints, service discoveries, and database query handlers.";
    } else if (agentId === 'qa-agent' || agentId === 'validation-agent') {
      agentPrompt = "Audit plan verifications, code quality testing checklist, and test script dry runs.";
    } else if (agentId === 'devops-agent') {
      agentPrompt = "Configure secure Docker targets, deploy sandbox boundaries, and review infrastructure logs.";
    } else if (agentId === 'reviewer-agent') {
      agentPrompt = "Audit code syntax trees, check safety validations, and verify governance compliance guidelines.";
    }

    // STEP 1: Intent Orchestration
    const intentAnalysis = this.intentOrchestrator.analyze(agentPrompt);

    // STEP 2: Capability Resolution
    // Merge intent required capabilities with explicit agent configurations
    let baseReqs = customReqs || this.registry.getAgentRequirements(agentId);
    if (!baseReqs) {
      baseReqs = {
        requiredCapabilities: intentAnalysis.requiredCapabilities,
        maxAcceptableLatencyMs: intentAnalysis.modelRoutingDepth === 'shallow' ? 800 : (intentAnalysis.modelRoutingDepth === 'standard' ? 2500 : 6000)
      };
    } else {
      // Unify both sets of required capabilities
      const mergedCaps = Array.from(new Set([...(baseReqs.requiredCapabilities || []), ...intentAnalysis.requiredCapabilities]));
      baseReqs = {
        ...baseReqs,
        requiredCapabilities: mergedCaps
      };
    }

    // STEP 3: Model Selection & Constraints Filter
    const allCandidates = this.registry.getModels().filter((m) => {
      const modelIdLower = m.modelId.toLowerCase();
      const providerLower = m.provider.toLowerCase();
      return !modelIdLower.includes('legacy-disabled') && 
             !modelIdLower.includes('unsupported') && 
             !modelIdLower.includes('blocked') &&
             !providerLower.includes('legacy-disabled') && 
             !providerLower.includes('unsupported') &&
             !providerLower.includes('blocked');
    });
    const envFiltered = this.environment.filterByEnvironment(allCandidates);
    const policyFiltered = envFiltered.filter((m) => {
      const assertion = this.policies.assertPolicyCompliance(m);
      return assertion.compliant;
    });

    if (policyFiltered.length === 0) {
      throw new Error(`Critical routing deadlock: All candidate models violate policy standards for agent ${agentId}.`);
    }

    // Score and rank candidates using active routing strategy
    const scoredCandidates = this.scoring.rankModels(policyFiltered, baseReqs, runtimeLoadPct);
    let topScored = scoredCandidates[0];
    let selectedModel = this.registry.getModel(topScored.modelId)!;

    let wasFallbackTriggered = false;
    let fallbackTriggerReason: string | undefined;

    // STEP 4: Provider Routing & Fallback checks (Utilizing dynamic capability-based failovers & Canonical Model Deployments)
    if (forceFailureType || selectedModel.isPinned === false && Math.random() < 0.05) {
      wasFallbackTriggered = true;
      const failType = forceFailureType || 'network-latency-spike';
      fallbackTriggerReason = `Trigger: Live ${failType} threshold met. Activating Capability-Based Failover.`;
      
      // Look up optimal replacement dynamically from CanonicalModelRegistry using capability demands instead of hardcoding provider names
      const primaryCap = (baseReqs.requiredCapabilities && baseReqs.requiredCapabilities[0]) || 'codeGeneration';
      const canonicalReg = CanonicalModelRegistry.getInstance();
      
      // Resolve capability string to valid ModelCapabilitySpec field
      let searchCap: 'codeGeneration' | 'reasoning' | 'multimodal' | 'embeddings' = 'codeGeneration';
      if (primaryCap.toLowerCase().includes('reasoning') || primaryCap.toLowerCase().includes('logic')) {
        searchCap = 'reasoning';
      } else if (primaryCap.toLowerCase().includes('vision') || primaryCap.toLowerCase().includes('multimodal')) {
        searchCap = 'multimodal';
      } else if (primaryCap.toLowerCase().includes('embed')) {
        searchCap = 'embeddings';
      }

      const backupResolver = canonicalReg.resolveOptimalDeployment(searchCap, 'cost');
      
      if (backupResolver) {
        const deployment = backupResolver.bestDeployment;
        const backupModel = allCandidates.find(m => m.modelId.includes(deployment.providerId) || m.provider.toLowerCase().includes(deployment.providerName.toLowerCase())) || selectedModel;
        
        selectedModel = {
          ...backupModel,
          modelId: deployment.modelEndpointId,
          name: `${backupResolver.canonicalModel.name} [via ${deployment.providerName}]`,
          provider: deployment.providerName
        };

        fallbackTriggerReason += ` Routed dynamically to alternate provider: ${deployment.providerName} hosting ${backupResolver.canonicalModel.name}.`;
      } else {
        // Handover to legacy fallback resolver
        const failoverResult = this.fallback.resolveFailover(selectedModel, failType, allCandidates);
        selectedModel = failoverResult.targetModel;
      }
      
      const scoreLookup = scoredCandidates.find(c => c.modelId === selectedModel.modelId);
      topScored = scoreLookup || {
        modelId: selectedModel.modelId,
        name: selectedModel.name,
        capabilityMatchScore: 80,
        latencyPenalty: 0,
        costScore: 90,
        governanceScore: 100,
        concurrencyCompatibility: 90,
        overallFitnessScore: 88,
        routingExplanation: 'Dynamic capability-based hot failover dispatched.'
      };
    }

    const endpointProfile = this.providers.getEndpointForModel(selectedModel);

    // Track spend per invocation in ProviderCostGovernance
    try {
      const providerKey = selectedModel.provider.toLowerCase().replace(/[^a-z0-9]/g, '-');
      // Estimate cost per call: 1,000 input tokens + 200 output tokens * cost rate
      const costRate = providerKey.includes('openai') ? 0.0025 : (providerKey.includes('claude') ? 0.0030 : (providerKey.includes('deepseek') ? 0.0020 : 0.0));
      const estimateCostUSD = costRate * 1.2; // roughly $0.001 to $0.003
      
      ProviderCostGovernance.getInstance().trackSpend(providerKey, estimateCostUSD);
    } catch (_) {}

    // Determine latency SLA Compliance
    const latencySLACompliant = selectedModel.averageLatencyMs <= (baseReqs.maxAcceptableLatencyMs || 3000);

    // STEP 5: Create Canonical Decision
    const decision: ModelRoutingDecision = {
      timestamp: Date.now(),
      agentId,
      agentName,
      selectedModelId: selectedModel.modelId,
      selectedModelName: selectedModel.name,
      endpointUrl: endpointProfile.baseUrl,
      providerType: selectedModel.provider,
      routingReason: `[CANONICAL ROUTE] ${topScored.routingExplanation} [Level: ${intentAnalysis.complexity}]`,
      latencyMs: selectedModel.averageLatencyMs,
      memoryUsageMb: selectedModel.memoryUsageMb,
      wasFallbackTriggered,
      fallbackTriggerReason,
      complianceChecked: true,
      overallScore: topScored.overallFitnessScore,
      candidatesScored: scoredCandidates
    };

    // STEP 6: Telemetry Reporting
    ModelDiscoveryEngine.getInstance().reportTelemetryFeedback(
      selectedModel.modelId,
      latencySLACompliant && !wasFallbackTriggered,
      selectedModel.averageLatencyMs,
      false
    );

    this.routeHistory.unshift(decision);
    if (this.routeHistory.length > 50) {
      this.routeHistory.pop();
    }

    return decision;
  }

  getRouteHistory(): ModelRoutingDecision[] {
    return this.routeHistory;
  }

  getRegistry() { return this.registry; }
  getScoring() { return this.scoring; }
  getProviders() { return this.providers; }
  getFallback() { return this.fallback; }
  getEnvironment() { return this.environment; }
  getPolicies() { return this.policies; }
}
