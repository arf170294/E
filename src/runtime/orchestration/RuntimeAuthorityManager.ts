// EDYA Authority Kernels - Unified Runtime & Orchestration Authority Layer
import { ExtensibleAgentRegistry, DynamicAgent } from '../../agents/diagnostics/agentRegistry';
import { DistributedRuntimeAllocator, RuntimeTopologyManager, GPUExecutionRouter } from '../model-routing/distributedTopology';
import { CanonicalModelRegistry } from '../model-routing/CanonicalModelRegistry';
import { RuntimeHealthValidator, HealthValidationResult } from '../model-routing/RuntimeHealthValidator';
import { AgentCapabilityCompatibilityEngine, CompatibilityReport } from '../model-routing/AgentCapabilityCompatibilityEngine';
import { PermissionGuardMiddleware, UserRole } from '../security/PermissionGuardMiddleware';
import { RuntimeTelemetrySystem } from '../telemetry/runtimeTelemetry';
import { RuntimeOrchestrationGraph } from './task-graph/RuntimeOrchestrationGraph';

export interface RuntimeSavePayload {
  agentId: string;
  modelId: string;
  executionType: 'cloud' | 'local-edge';
  gpuExecutionPoolId: string;
  gpuExecutionNodeId: string;
  allocatedMemoryMb: number;
  routingStrategyClass: 'cloud-first' | 'local-first' | 'hybrid' | 'failover-fallback';
  sandboxIsolationLevel: 'strict' | 'normal' | 'permissive';
  optimizationPriorityClass: 'latency' | 'cost' | 'balanced';
  orchestrationPriorityScore: 'low' | 'medium' | 'high' | 'critical';
  deploymentPermissionsLevel: 'super-admin' | 'standard-sandbox' | 'restricted';
  fallbackAgentId: string;
  fallbackReason: string;
  latencySeconds: number;
  storageNodeId: string;
}

export interface TelemetryDashboardData {
  tokenThroughput: number; // tokens/sec
  queueDepth: number;
  runtimeLoad: number; // percentage
  gpuUtilization: number; // percentage
  memoryUsageMb: number;
  activeInferenceCount: number;
  providerLatencyMs: number;
  orchestrationTracesCount: number;
}

export class RuntimeAuthorityManager {
  private static instance: RuntimeAuthorityManager;

  static getInstance(): RuntimeAuthorityManager {
    if (!RuntimeAuthorityManager.instance) {
      RuntimeAuthorityManager.instance = new RuntimeAuthorityManager();
    }
    return RuntimeAuthorityManager.instance;
  }

  /**
   * Orchestrates a complete transactional save operation for an agent's runtime attributes.
   * Performs authorization guard checks, verifies model capability, and runs pre-flight health validations.
   */
  async persistRuntimeConfiguration(
    userRole: UserRole,
    payload: RuntimeSavePayload
  ): Promise<{ success: boolean; message: string; healthReport?: HealthValidationResult; compatibility?: CompatibilityReport }> {
    
    // 1. Authorization Guard Gate
    try {
      PermissionGuardMiddleware.getInstance().enforceOperation(userRole, 'save_runtime_configuration');
    } catch (authError: any) {
      return { success: false, message: authError.message || 'Authorisation rejected by RBAC Guard.' };
    }

    const healthValidator = RuntimeHealthValidator.getInstance();
    const compatibilityEngine = AgentCapabilityCompatibilityEngine.getInstance();
    const agentRegistry = ExtensibleAgentRegistry.getInstance();

    const targetAgent = agentRegistry.getAgents().find(a => a.id === payload.agentId);
    if (!targetAgent) {
      return { success: false, message: `Target active Agent "${payload.agentId}" not found in current workspace.` };
    }

    // 2. Pre-Flight Health Vetting
    const healthReport = healthValidator.validateRuntimeAllocation(
      payload.agentId,
      payload.modelId,
      payload.executionType,
      payload.gpuExecutionPoolId,
      payload.allocatedMemoryMb,
      payload.gpuExecutionNodeId
    );

    if (!healthReport.isValid) {
      return {
        success: false,
        message: `Health pre-flight validation failed: ${healthReport.errors.join(' | ')}`,
        healthReport
      };
    }

    // 3. Model Compatibility Vetting
    const compatibility = compatibilityEngine.evaluateCompatibility(targetAgent, payload.modelId);
    if (!compatibility.isCompatible) {
      return {
        success: false,
        message: `Compatibility veto: Selected model lacks capabilities required for Agent's role profile: ${compatibility.reasons.join(' | ')}`,
        compatibility
      };
    }

    // 4. Committing Active Changes to Core Systems
    try {
      // (a) Global Agent Registry mutation
      agentRegistry.updateAgentDetails(payload.agentId, {
        status: targetAgent.status, // Preserve current active state
        modelRouting: {
          ...targetAgent.modelRouting,
          selectedModel: payload.modelId,
          category: payload.modelId.includes('claude') || payload.modelId.includes('gpt') ? 'reasoning' : payload.executionType === 'local-edge' ? 'local-offline' : 'open-source',
          latencySeconds: payload.latencySeconds,
          executionType: payload.executionType,
        },
        sandboxIsolationLevel: payload.sandboxIsolationLevel,
        optimizationPriorityClass: payload.optimizationPriorityClass,
        orchestrationPriorityScore: payload.orchestrationPriorityScore,
        deploymentPermissionsLevel: payload.deploymentPermissionsLevel,
      });

      // (b) Runtime Topology override persistence
      RuntimeTopologyManager.getInstance().overrideLink(
        payload.agentId,
        payload.modelId,
        payload.storageNodeId,
        payload.gpuExecutionNodeId
      );

      // (c) Sync back into Graph engine
      RuntimeOrchestrationGraph.getInstance().persistAgentRuntimeChange(
        payload.agentId,
        payload.modelId,
        payload.executionType,
        payload.gpuExecutionPoolId
      );

      // (d) Rebuild allocator links dynamically
      DistributedRuntimeAllocator.getInstance().rebuildLinks();

      // (e) Log successful telemetry trace
      RuntimeTelemetrySystem.getInstance().logTrace({
        sourceAgent: 'RuntimeAuthorityManager',
        targetId: payload.agentId,
        action: 'RUNTIME_COMMIT_SUCCESS',
        latencyMs: Math.round(healthReport.latencyMs),
        status: 'success',
        payloadSummary: `Model: ${payload.modelId}, Node: ${payload.gpuExecutionNodeId}, VRAM: ${(payload.allocatedMemoryMb / 1024).toFixed(1)}GB`
      });

    } catch (saveError: any) {
      console.error('Core authority persistence chain broken:', saveError);
      return { success: false, message: `System desync event: Mutation committed with partial failures. Error: ${saveError.message}` };
    }

    return {
      success: true,
      message: `Successfully synchronised runtime configuration for agent ${targetAgent.name}.`,
      healthReport,
      compatibility
    };
  }

  /**
   * Evaluates active system stats to compile unified telemetry streams.
   */
  getTelemetryDashboard(): TelemetryDashboardData {
    const router = GPUExecutionRouter.getInstance();
    const nodes = router.getExecutionNodes();
    
    // Aggregate values
    let totalVramUsed = 0;
    let totalVramAvail = 0;
    let activeWorkloads = 0;
    let avgTemperature = 0;

    nodes.forEach(n => {
      totalVramUsed += n.vramUsedGb;
      totalVramAvail += n.vramTotalGb;
      activeWorkloads += n.activeWorkloads;
      avgTemperature += n.temperatureCelsius;
    });

    const activeRegistry = ExtensibleAgentRegistry.getInstance().getAgents();
    const activeTraceCount = RuntimeTelemetrySystem.getInstance().getTraces().length;

    // Build real responsive estimations
    const tokenThroughput = activeWorkloads > 0 ? activeWorkloads * 45 + Math.round(Math.random() * 20) : 0;
    const avgLoadPercent = totalVramAvail > 0 ? Math.round((totalVramUsed / totalVramAvail) * 100) : 0;

    return {
      tokenThroughput,
      queueDepth: Math.max(0, activeWorkloads - 4),
      runtimeLoad: avgLoadPercent,
      gpuUtilization: Math.min(100, avgLoadPercent + Math.round(Math.random() * 10)),
      memoryUsageMb: Math.round(totalVramUsed * 1024),
      activeInferenceCount: activeWorkloads,
      providerLatencyMs: Math.round(45 + (totalVramUsed * 1.5)),
      orchestrationTracesCount: activeTraceCount
    };
  }
}
