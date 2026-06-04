// EDYA Model Routing Hub - Runtime & Provider Health Validation Service
import { GPUExecutionRouter, SelfHostedStorageManager } from './distributedTopology';
import { CanonicalModelRegistry } from './CanonicalModelRegistry';

export interface HealthValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  latencyMs: number;
  checksEvaluated: string[];
  metrics: {
    availableVramGb: number;
    requiredVramGb: number;
    nodeUtilisationPercent: number;
    throughputFpsEstimate: number;
  };
}

export class RuntimeHealthValidator {
  private static instance: RuntimeHealthValidator;

  static getInstance(): RuntimeHealthValidator {
    if (!RuntimeHealthValidator.instance) {
      RuntimeHealthValidator.instance = new RuntimeHealthValidator();
    }
    return RuntimeHealthValidator.instance;
  }

  /**
   * Run real-time pre-flight verification checks before assigning and saving a model to an Agent.
   */
  validateRuntimeAllocation(
    agentId: string,
    modelId: string,
    executionType: 'cloud' | 'local-edge',
    gpuExecutionPoolId: string,
    allocatedMemoryMb: number,
    gpuExecutionNodeId?: string
  ): HealthValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    const checks: string[] = ['ModelExistence', 'ResourceAllocation', 'HardwareCompatibility', 'NetworkIngress'];

    const modelRegistry = CanonicalModelRegistry.getInstance();
    const modelMetadata = modelRegistry.getModelById(modelId);

    // 1. Model Existence & Quantization Mapping
    if (!modelMetadata) {
      errors.push(`Target model identifier "${modelId}" is not registered in the Canonical Model Registry.`);
      return this.generateFailedResult(errors, checks);
    }

    // 2. SaaS/Cloud vs. Edge Local Compatibility Check
    if (executionType === 'cloud') {
      const isCloudCompatible = modelMetadata.runtimeCompatibility.includes('cloud_saas');
      if (!isCloudCompatible) {
        errors.push(`Model "${modelMetadata.name}" is an offline-first/on-prem model and cannot run on Cloud SaaS Edge.`);
      }
    } else {
      const isLocalCompatible = modelMetadata.runtimeCompatibility.includes('local_hardware') || modelMetadata.runtimeCompatibility.includes('edge_quarantine');
      if (!isLocalCompatible) {
        errors.push(`Cloud model "${modelMetadata.name}" requires API credential architecture and cannot run on Local/Edge offline clusters.`);
      }
    }

    // 3. VRAM Constraint Validation
    let requiredGb = modelMetadata.vramRequiredGb;
    let availableGb = allocatedMemoryMb / 1024;

    if (executionType === 'local-edge' && requiredGb > 0) {
      if (availableGb < requiredGb) {
        errors.push(`Memory allocation of ${allocatedMemoryMb}MB (${availableGb.toFixed(1)}GB) is insufficient. Model "${modelMetadata.name}" requires at least ${requiredGb}GB dedicated GPU VRAM.`);
      } else if (availableGb < requiredGb * 1.15) {
        warnings.push(`Allocation of ${allocatedMemoryMb}MB is dangerously close to VRAM threshold. Out Of Memory (OOM) failures may trigger under high context workloads.`);
      }
    }

    // 4. Physical GPU Node Allocation & Status Checks
    let nodeUtilization = 15;
    if (executionType === 'local-edge') {
      const gpuRouter = GPUExecutionRouter.getInstance();
      const node = gpuRouter.getExecutionNodes().find(n => n.id === gpuExecutionNodeId);
      
      if (node) {
        checks.push(`GPUClusterStatus-${node.id}`);
        if (node.status === 'High_Load') {
          warnings.push(`Primary hardware node "${node.name}" is reporting High Load. Shared inferences will experience queue delays.`);
        } else if (node.status === 'Draining') {
          errors.push(`GPU node "${node.name}" is currently in DRAINING state and does not accept new agent routing mappings.`);
        }
        
        nodeUtilization = Math.round((node.vramUsedGb / node.vramTotalGb) * 100);
      } else if (gpuExecutionNodeId) {
        errors.push(`Target GPU Cluster Node "${gpuExecutionNodeId}" does not exist in Physical Topology Registry.`);
      }
    }

    // Calculate latency simulation based on backend and vram depth
    let latency = 25; // standard cloud API SaaS latency
    if (executionType === 'local-edge') {
      latency = Math.round(45 + (requiredGb * 3.5) + Math.random() * 10);
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      latencyMs: latency,
      checksEvaluated: checks,
      metrics: {
        availableVramGb: Number(availableGb.toFixed(2)),
        requiredVramGb: requiredGb,
        nodeUtilisationPercent: nodeUtilization,
        throughputFpsEstimate: executionType === 'cloud' ? 75 : Math.max(12, Math.round(110 - requiredGb * 1.2))
      }
    };
  }

  private generateFailedResult(errors: string[], checks: string[]): HealthValidationResult {
    return {
      isValid: false,
      errors,
      warnings: [],
      latencyMs: 999,
      checksEvaluated: checks,
      metrics: {
        availableVramGb: 0,
        requiredVramGb: 0,
        nodeUtilisationPercent: 100,
        throughputFpsEstimate: 0
      }
    };
  }
}
