import { ExtensibleAgentRegistry, DynamicAgent } from '../diagnostics/agentRegistry';
import { AgentOrchestrationFallback } from '../runtime/orchestration-fallback/orchestrationFallback';
import { DistributedRuntimeAllocator } from '../../runtime/model-routing/distributedTopology';
import { RuntimeTelemetrySystem } from '../../runtime/telemetry/runtimeTelemetry';
import { OrchestrationTaskQueue } from '../../runtime/orchestration/task-queue-management/taskQueue';
import { trustGovernanceEngine } from '../../security/trustGovernance';

export interface AgentConfigSaveParams {
  name: string;
  role: string;
  status: 'active' | 'inactive' | 'queued' | 'sandboxed' | 'failed';
  executionState: 'autonomous' | 'guided';
  healthScore: number;
  successRate: number;
  memoryUsageMb: number;
  currentTask: string;
  capabilitiesText: string;
  backupAgentId: string;
  fallbackReason: 'offline' | 'latency_spike' | 'error_overflow';
  autoSelectModel: boolean;
  selectedModel: string;
  category: 'open-source' | 'reasoning' | 'coding' | 'local-offline';
  costProfile: 'budget' | 'standard' | 'premium' | 'high-performance';
  latencySeconds: number;
  executionType: 'cloud' | 'local-edge';
  storageNodeId: string;
  gpuExecutionNodeId: string;
}

export class AgentOrchestratorController {
  private static instance: AgentOrchestratorController;

  static getInstance(): AgentOrchestratorController {
    if (!AgentOrchestratorController.instance) {
      AgentOrchestratorController.instance = new AgentOrchestratorController();
    }
    return AgentOrchestratorController.instance;
  }

  public saveAgentConfiguration(agentId: string, params: AgentConfigSaveParams): void {
    const registry = ExtensibleAgentRegistry.getInstance();
    
    // 1. Update Core Capabilities
    const parsedCaps = params.capabilitiesText
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    // 2. Update Model Routing Spec
    registry.updateAgentRouting(agentId, {
      selectedModel: params.selectedModel,
      category: params.category,
      costProfile: params.costProfile,
      latencySeconds: params.latencySeconds,
      executionType: params.executionType,
    });

    // 3. Update General Agent Details
    registry.updateAgentDetails(agentId, {
      name: params.name,
      role: params.role,
      status: params.status,
      executionState: params.executionState,
      healthScore: params.healthScore,
      successRate: params.successRate,
      memoryUsageMb: params.memoryUsageMb,
      currentTask: params.currentTask || undefined,
      capabilities: parsedCaps
    });

    // 4. Update Fallover Backup Contracts
    const fallbackSystem = AgentOrchestrationFallback.getInstance();
    fallbackSystem.registerFallback(
      agentId,
      params.backupAgentId,
      params.fallbackReason
    );

    // 5. Update Distributed Topology Allocation mapping
    const allocator = DistributedRuntimeAllocator.getInstance();
    if (params.autoSelectModel) {
      allocator.disableOverride(agentId);
    } else {
      allocator.overrideLink(
        agentId, 
        params.selectedModel, 
        params.storageNodeId, 
        params.gpuExecutionNodeId
      );
    }

    // 6. Push unified operational logging & telemetry broadcasts
    try {
      RuntimeTelemetrySystem.getInstance().logTrace({
        sourceAgent: 'OrchestratorController',
        targetId: agentId,
        action: 'tuneConfiguration',
        latencyMs: 15,
        status: 'success',
        payloadSummary: `Tuned runtime attributes and model channels for agent [${params.name}].`
      });

      trustGovernanceEngine.auditLedger.record(
        'System Kernel',
        'system_agent',
        `Agent Fine-Tuned: ${params.name}`,
        'orchestration',
        `Reconfigured agent state metadata. AutoModelSelection: ${params.autoSelectModel}, Primary: ${params.selectedModel}, Secondary Failover: ${params.backupAgentId}.`
      );

      // Enqueue verification task to validate configuration settings
      OrchestrationTaskQueue.getInstance().enqueueTask({
        associatedAgentId: agentId,
        title: `Verify topology compatibility for ${params.name}`,
        payload: { agentId, model: params.selectedModel, autoSelect: params.autoSelectModel },
        priority: 'medium',
        dependencies: []
      });
    } catch (e) {
      console.warn('Silent telemetry fallback:', e);
    }
  }
}
