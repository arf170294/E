/**
 * DYNAMIC MODEL ROUTING ENGINE
 * Maps multi-agent processing tasks to ideal models (reasoning, coding, offline, fast-SLA)
 * dynamically based on latency budgets, cost efficiency, complexity levels, and sandbox safety.
 */

import { ModelRoutingConfigRegistry, ModelRankingSpec } from './modelRouting';
import { ExtensibleAgentRegistry } from '../../diagnostics/agentRegistry';

export interface ModelRoutingResult {
  agentId: string;
  assignedModelName: string;
  category: ModelRankingSpec['type'];
  allocatedTokensFactor: number;
  reasoningJustification: string;
  expectedLatencySec: number;
  costProfile: 'budget' | 'standard' | 'premium';
}

export class ModelRoutingEngine {
  private static instance: ModelRoutingEngine;
  private registry = ModelRoutingConfigRegistry.getInstance();
  private agentRegistry = ExtensibleAgentRegistry.getInstance();

  private constructor() {}

  static getInstance(): ModelRoutingEngine {
    if (!ModelRoutingEngine.instance) {
      ModelRoutingEngine.instance = new ModelRoutingEngine();
    }
    return ModelRoutingEngine.instance;
  }

  /**
   * Main router calculating model endpoints for tasks processed by an agent.
   */
  negotiateRoutingForTask(
    agentId: string, 
    taskDescription: string, 
    environmentConstraints: { offlineModeActive?: boolean; latencySlaMs?: number }
  ): ModelRoutingResult {
    const defaultModel = {
      modelName: 'meta/llama-3.1-8b-instruct',
      provider: 'meta',
      type: 'lightweight',
      latencyScore: 'ultra-fast',
      tokenCostPerMillionInput: 0.0,
      isAvailableOffline: true
    } as ModelRankingSpec;

    const task = taskDescription.toLowerCase();
    let preferredType: ModelRankingSpec['type'] = 'lightweight';
    let reasoningJustification = "Standard background diagnostics verification.";

    // Match keywords to find ideal model type
    if (task.includes('compile') || task.includes('jsx') || task.includes('css') || task.includes('styling') || task.includes('react')) {
      preferredType = 'coding';
      reasoningJustification = "Complex code pattern generation requiring fine-tuned syntactic coding weights.";
    } else if (task.includes('milestone') || task.includes('sequence') || task.includes('planning') || task.includes('dependency')) {
      preferredType = 'planning';
      reasoningJustification = "Structured workflow layout compilation requires strategic step calculation.";
    } else if (task.includes('compliance') || task.includes('veto') || task.includes('isolation') || task.includes('audit')) {
      preferredType = 'reasoning';
      reasoningJustification = "Enforces zero-trust rules evaluation require granular reasoning capabilities.";
    } else if (task.includes('bug') || task.includes('exception') || task.includes('failed') || task.includes('healing')) {
      preferredType = 'debugging';
      reasoningJustification = "Analysing runtime application limits under stack trace diagnostics.";
    } else if (task.includes('render') || task.includes('visualize') || task.includes('dashboard')) {
      preferredType = 'ui-rendering';
      reasoningJustification = "Low SLA presentation layer construction needing low visual layout margins.";
    }

    // Resolve the best ranking spec
    const matchedSpec = this.registry.resolveBestModel({
      preferredType,
      offlineRequired: environmentConstraints.offlineModeActive,
      maxBudgetPerMill: 10.0
    });

    const isPremium = matchedSpec.tokenCostPerMillionInput > 1.0;
    const isBudget = matchedSpec.tokenCostPerMillionInput === 0.0;

    let latencySec = 1.0;
    if (matchedSpec.latencyScore === 'ultra-fast') latencySec = 0.4;
    else if (matchedSpec.latencyScore === 'fast') latencySec = 0.9;
    else if (matchedSpec.latencyScore === 'standard') latencySec = 1.4;
    else latencySec = 2.8;

    return {
      agentId,
      assignedModelName: matchedSpec.modelName,
      category: matchedSpec.type,
      allocatedTokensFactor: isPremium ? 4.0 : 1.0,
      reasoningJustification,
      expectedLatencySec: latencySec,
      costProfile: isPremium ? 'premium' : isBudget ? 'budget' : 'standard'
    };
  }

  /**
   * Applies routing overrides to the agent registry.
   */
  synchronizeAgentModelRouting(agentId: string, taskDescription: string, offline: boolean): void {
    const route = this.negotiateRoutingForTask(agentId, taskDescription, { offlineModeActive: offline });
    const agents = this.agentRegistry.getAgents();
    const targeted = agents.find(a => a.id === agentId);
    if (targeted) {
      targeted.modelRouting = {
        selectedModel: route.assignedModelName,
        category: route.category === 'coding' ? 'coding' : route.category === 'reasoning' ? 'reasoning' : route.category === 'lightweight' ? 'local-offline' : 'open-source',
        routingReason: route.reasoningJustification,
        latencySeconds: route.expectedLatencySec,
        costProfile: route.costProfile === 'premium' ? 'premium' : route.costProfile === 'budget' ? 'budget' : 'standard',
        executionType: route.expectedLatencySec < 1.0 ? 'local-edge' : 'cloud',
        capabilityProfile: targeted.capabilities
      };
    }
  }
}
