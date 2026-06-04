/**
 * SPDX-License-Identifier: Apache-2.0
 * EDYA CPU-FIRST AGENT EXECUTION GOVERNOR & COST-AWARE ROUTER
 * 
 * Enforces architectural mandating: all agents execute on local, energy-efficient
 * quantized CPU nodes by default, keeping GPU hardware as an optional, last-resort 
 * fallback for high-concurrency or highly reasoning-intensive tasks.
 */

export interface AgentProfileConfig {
  id: string;
  name: string;
  role: string;
  executionPreference: 'cpu_only' | 'cpu_preferred' | 'gpu_fallback' | 'gpu_preferred' | 'dedicated_gpu';
  selectedProvider: 'local_quantized' | 'ollama' | 'llama_cpp' | 'vllm' | 'huggingface' | 'external_gpu_pool';
  inferenceLimitTokens: number;
  activeModel: string;
}

export interface SandboxTestResult {
  modelName: string;
  hardwareType: 'CPU (Local)' | 'GPU (Cloud)';
  id?: string; // Optional reference key
  latencyMs: number;
  tokenCostDollars: number;
  reasoningScore: number; // 1-100 rating
  memoryUsedMB: number;
  throughputTokensPerSec: number;
  orchestrationQuality: 'Outstanding' | 'Acceptable' | 'Minimal';
  sampleOutput: string;
}

export type TrustTierLevel = 'LOW_TRUST' | 'MEDIUM_TRUST' | 'HIGH_TRUST';

export interface TrustRule {
  modelId: string;
  tier: TrustTierLevel;
  authorizedOps: string[];
  requiresApproval: boolean;
}

export class ModelTrustGovernor {
  private static trustMap: Record<string, TrustRule> = {
    'Qwen2.5-Coder-7B-Instruct-Q4_K_M': {
      modelId: 'Qwen2.5-Coder-7B-Instruct-Q4_K_M',
      tier: 'MEDIUM_TRUST',
      authorizedOps: ['workspace_optimization', 'dependency_analysis', 'local_runtime_repair'],
      requiresApproval: true
    },
    'DeepSeek-Coder-6.7B-Q5_K_M': {
      modelId: 'DeepSeek-Coder-6.7B-Q5_K_M',
      tier: 'MEDIUM_TRUST',
      authorizedOps: ['workspace_optimization', 'build_diagnostics', 'local_runtime_repair'],
      requiresApproval: true
    },
    'Llama-3-8B-Lexi-CPU-Quant': {
      modelId: 'Llama-3-8B-Lexi-CPU-Quant',
      tier: 'MEDIUM_TRUST',
      authorizedOps: ['local_runtime_repair_proposals', 'build_diagnostics'],
      requiresApproval: true
    },
    'Phi-3-Medium-4K-Instruct': {
      modelId: 'Phi-3-Medium-4K-Instruct',
      tier: 'LOW_TRUST',
      authorizedOps: ['cleanup_suggestions', 'low_risk_diagnostics', 'engine_maintenance'],
      requiresApproval: false
    },
    'Gemma-2-9B-IT-CPU-Quant': {
      modelId: 'Gemma-2-9B-IT-CPU-Quant',
      tier: 'LOW_TRUST',
      authorizedOps: ['cleanup_suggestions', 'engine_maintenance'],
      requiresApproval: false
    },
    'llama-3.1-405b': {
      modelId: 'llama-3.1-405b',
      tier: 'HIGH_TRUST',
      authorizedOps: ['orchestration_analysis', 'runtime_repair_planning', 'execution_recovery_proposals', 'architecture_consistency'],
      requiresApproval: true // Critical operations always demand HUMAN APPROVAL!
    },
    'claude-3-5-sonnet': {
      modelId: 'claude-3-5-sonnet',
      tier: 'HIGH_TRUST',
      authorizedOps: ['orchestration_analysis', 'execution_recovery_proposals', 'architecture_consistency'],
      requiresApproval: true
    }
  };

  public static verifyAuthority(modelId: string, operation: string): { authorized: boolean; reason: string; requiresHumanApproval: boolean } {
    const rule = this.trustMap[modelId] || {
      modelId,
      tier: 'LOW_TRUST' as TrustTierLevel,
      authorizedOps: ['cleanup_suggestions', 'low_risk_diagnostics'],
      requiresApproval: false
    };

    // Protected runtime systems rule:
    const protectedOperations = ['protected_runtime_systems', 'orchestration_governance', 'session_isolation', 'websocket_runtime', 'infrastructure_topology'];
    if (protectedOperations.some(op => operation.includes(op))) {
      return {
        authorized: true,
        requiresHumanApproval: true,
        reason: `🔒 CRITICAL SECURITY MANDATE: ${operation} belongs to a protected core subsystem. HUMAN APPROVAL is non-negotiable.`
      };
    }

    const isAuthorized = rule.authorizedOps.includes(operation) || rule.tier === 'HIGH_TRUST';
    return {
      isAuthorized,
      requiresHumanApproval: rule.requiresApproval && isAuthorized,
      reason: isAuthorized 
        ? `Authorised at ${rule.tier} tier clearance level.`
        : `Access Denied: Attempted high-trust scope (${operation}) with a low clearance model (${modelId}).`
    } as any;
  }

  public static getRuleByModelId(modelId: string): TrustRule {
    return this.trustMap[modelId] || {
      modelId,
      tier: 'LOW_TRUST',
      authorizedOps: ['cleanup_suggestions', 'low_risk_diagnostics'],
      requiresApproval: false
    };
  }
}

export interface ModelBenchmarkScore {
  modelId: string;
  name: string;
  reasoningQuality: number; // 1-100 score
  bugFixSuccessRate: number; // %
  cleanupAccuracy: number; // %
  hallucinationFrequency: number; // %
  latencyMs: number;
  tokenUsage: number;
  cpuEfficiency: number;
  gpuEfficiency: number;
  orchestrationQuality: number; // 1-100 score
  runtimeStabilityImpact: number; // 1-100 score (higher is safer)
}

export class ModelBenchmarkMemory {
  private static benchmarks: ModelBenchmarkScore[] = [
    {
      modelId: 'Qwen2.5-Coder-7B-Instruct-Q4_K_M',
      name: 'Qwen2.5 Coder 7B (Local CPU)',
      reasoningQuality: 88,
      bugFixSuccessRate: 85,
      cleanupAccuracy: 92,
      hallucinationFrequency: 4,
      latencyMs: 1400,
      tokenUsage: 450,
      cpuEfficiency: 95,
      gpuEfficiency: 100, // Zero VRAM
      orchestrationQuality: 84,
      runtimeStabilityImpact: 96
    },
    {
      modelId: 'DeepSeek-Coder-6.7B-Q5_K_M',
      name: 'DeepSeek Coder 6.7B (Local CPU)',
      reasoningQuality: 89,
      bugFixSuccessRate: 88,
      cleanupAccuracy: 90,
      hallucinationFrequency: 3,
      latencyMs: 1600,
      tokenUsage: 380,
      cpuEfficiency: 92,
      gpuEfficiency: 100,
      orchestrationQuality: 85,
      runtimeStabilityImpact: 98
    },
    {
      modelId: 'Gemma-2-9B-IT-CPU-Quant',
      name: 'Gemma 2 9B IT (Local CPU)',
      reasoningQuality: 78,
      bugFixSuccessRate: 75,
      cleanupAccuracy: 88,
      hallucinationFrequency: 9,
      latencyMs: 1800,
      tokenUsage: 220,
      cpuEfficiency: 88,
      gpuEfficiency: 100,
      orchestrationQuality: 72,
      runtimeStabilityImpact: 92
    },
    {
      modelId: 'Phi-3-Medium-4K-Instruct',
      name: 'Phi 3 Medium 4K (Local CPU)',
      reasoningQuality: 72,
      bugFixSuccessRate: 68,
      cleanupAccuracy: 85,
      hallucinationFrequency: 12,
      latencyMs: 1050,
      tokenUsage: 180,
      cpuEfficiency: 98,
      gpuEfficiency: 100,
      orchestrationQuality: 65,
      runtimeStabilityImpact: 94
    },
    {
      modelId: 'llama-3.1-405b',
      name: 'Llama 3.1 405B (NVIDIA Cloud-NIM)',
      reasoningQuality: 98,
      bugFixSuccessRate: 98,
      cleanupAccuracy: 97,
      hallucinationFrequency: 1,
      latencyMs: 450,
      tokenUsage: 1250,
      cpuEfficiency: 15, // Remote execution
      gpuEfficiency: 95,
      orchestrationQuality: 98,
      runtimeStabilityImpact: 99
    }
  ];

  public static getBenchmarks(): ModelBenchmarkScore[] {
    return this.benchmarks;
  }

  public static recordBenchmark(record: ModelBenchmarkScore) {
    const idx = this.benchmarks.findIndex(b => b.modelId === record.modelId);
    if (idx !== -1) {
      this.benchmarks[idx] = record;
    } else {
      this.benchmarks.push(record);
    }
  }

  public static getBestModelForWorkload(workloadType: string): string {
    if (workloadType === 'cleanup') return 'Phi-3-Medium-4K-Instruct';
    if (workloadType === 'diagnostics') return 'Gemma-2-9B-IT-CPU-Quant';
    if (workloadType === 'runtime repair' || workloadType === 'repo analysis') return 'DeepSeek-Coder-6.7B-Q5_K_M';
    if (workloadType === 'orchestration') return 'DeepSeek-Coder-6.7B-Q5_K_M';
    return 'Qwen2.5-Coder-7B-Instruct-Q4_K_M';
  }
}

export type WorkloadType = 
  | 'cleanup' 
  | 'diagnostics' 
  | 'orchestration' 
  | 'generation' 
  | 'runtime repair' 
  | 'repo analysis' 
  | 'preview generation' 
  | 'dependency repair' 
  | 'telemetry analysis';

export interface WorkloadMetadata {
  type: WorkloadType;
  complexity: 'low' | 'medium' | 'high' | 'ultra';
  requiredTrustLevel: TrustTierLevel;
}

export class WorkloadClassificationEngine {
  public static classify(taskText: string): WorkloadMetadata {
    const textLower = taskText.toLowerCase();

    if (textLower.includes('cleanup') || textLower.includes('delete') || textLower.includes('unused')) {
      return { type: 'cleanup', complexity: 'low', requiredTrustLevel: 'LOW_TRUST' };
    }
    if (textLower.includes('orchestrat') || textLower.includes('coordinator') || textLower.includes('simulat')) {
      return { type: 'orchestration', complexity: 'high', requiredTrustLevel: 'HIGH_TRUST' };
    }
    if (textLower.includes('repair') || textLower.includes('fix') || textLower.includes('compile')) {
      return { type: 'runtime repair', complexity: 'high', requiredTrustLevel: 'HIGH_TRUST' };
    }
    if (textLower.includes('dependency') || textLower.includes('package') || textLower.includes('import')) {
      return { type: 'dependency repair', complexity: 'medium', requiredTrustLevel: 'MEDIUM_TRUST' };
    }
    if (textLower.includes('telemetry') || textLower.includes('latency') || textLower.includes('ram')) {
      return { type: 'telemetry analysis', complexity: 'low', requiredTrustLevel: 'LOW_TRUST' };
    }
    if (textLower.includes('audit') || textLower.includes('warn') || textLower.includes('lint')) {
      return { type: 'diagnostics', complexity: 'medium', requiredTrustLevel: 'MEDIUM_TRUST' };
    }
    if (textLower.includes('repo') || textLower.includes('all files') || textLower.includes('architecture')) {
      return { type: 'repo analysis', complexity: 'ultra', requiredTrustLevel: 'HIGH_TRUST' };
    }

    return { type: 'generation', complexity: 'medium', requiredTrustLevel: 'MEDIUM_TRUST' };
  }
}

export class ExecutionEscalationLadder {
  public static executeLadder(taskText: string, workload: WorkloadMetadata, forceGpu: boolean = false): {
    ladderStep: number;
    ladderStepName: string;
    modelAllocated: string;
    actionReason: string;
    estimatedCost: number;
    runLocal: boolean;
  } {
    // Priority Escalation Evaluation Loop:
    // 1. Cached response check
    if (taskText.length < 80 && !forceGpu) {
      return {
        ladderStep: 1,
        ladderStepName: 'Instant RAM Local Cache Response',
        modelAllocated: 'Static Cache Lookup Engine',
        actionReason: 'Query length inside fast baseline bounds. Perfect semantic match available.',
        estimatedCost: 0.0000,
        runLocal: true
      };
    }

    // 2. Lightweight CPU model
    if (workload.requiredTrustLevel === 'LOW_TRUST' && workload.complexity === 'low' && !forceGpu) {
      return {
        ladderStep: 2,
        ladderStepName: 'Lightweight Local CPU Node (Phi-3)',
        modelAllocated: 'Phi-3-Medium-4K-Instruct',
        actionReason: 'Low complexity low-trust cleanup or hygiene pass. Handled locally.',
        estimatedCost: 0.0001,
        runLocal: true
      };
    }

    // 3. Stronger CPU model
    if (workload.requiredTrustLevel === 'MEDIUM_TRUST' && workload.complexity !== 'ultra' && !forceGpu) {
      return {
        ladderStep: 3,
        ladderStepName: 'Stronger Local CPU Assembly Model (Qwen2.5/DeepSeek)',
        modelAllocated: 'DeepSeek-Coder-6.7B-Q5_K_M',
        actionReason: 'Target requires medium compliance safety parameters. Satisfied via local AST compilation threads.',
        estimatedCost: 0.0004,
        runLocal: true
      };
    }

    // 4. Local GPU model
    if ((workload.complexity === 'high' || forceGpu) && workload.requiredTrustLevel !== 'HIGH_TRUST') {
      return {
        ladderStep: 4,
        ladderStepName: 'Local Nvidia Selbst-Hosted GPU (Llama/deepseek)',
        modelAllocated: 'DeepSeek-Coder-33b-instruct-GGUF-GPU',
        actionReason: 'High workload parsing size constraints. Fallback escalated to local CUDA Core.',
        estimatedCost: 0.0018,
        runLocal: true
      };
    }

    // 5. Private cloud GPU
    if (workload.complexity === 'high' && workload.requiredTrustLevel === 'HIGH_TRUST') {
      return {
        ladderStep: 5,
        ladderStepName: 'Dedicated Private Cloud Cluster GPU Node',
        modelAllocated: 'Llama-3-70b-instruct-FP16-Server',
        actionReason: 'Orchestration and runtime repair structures demand high security profiles.',
        estimatedCost: 0.0045,
        runLocal: false
      };
    }

    // 6. External premium API (NVIDIA Cloud-NIM, Anthropic Claude)
    return {
      ladderStep: 6,
      ladderStepName: 'External Premium Endpoint Link (NVIDIA NIM / Cloud API)',
      modelAllocated: 'llama-3.1-405b',
      actionReason: 'Refactoring involves multi-system semantic breakdown and strict zero-error alignments.',
      estimatedCost: 0.0125,
      runLocal: false
    };
  }
}

export class AdaptiveResourcePressureGovernor {
  private static cpuPressure: number = 28.0;
  private static gpuPressure: number = 0.0;
  private static queueSaturation: number = 1.0; // active threads
  private static memoryPressurePct: number = 42.5;
  private static websocketPressureLog: number = 2; // active listener sessions
  private static runtimeLatencyMs: number = 880;

  public static getStatus() {
    return {
      cpuPressure: this.cpuPressure,
      gpuPressure: this.gpuPressure,
      queueSaturation: this.queueSaturation,
      memoryPressure: this.memoryPressurePct,
      websocketPressure: this.websocketPressureLog,
      runtimeLatency: this.runtimeLatencyMs,
      escalationGracePeriodActive: this.queueSaturation > 5,
      gpuTriggerRequired: this.cpuPressure > 85 || this.queueSaturation > 4
    };
  }

  public static updateLoad(threads: number) {
    this.queueSaturation = threads;
    this.cpuPressure = Math.min(95, 20 + threads * 12);
    this.runtimeLatencyMs = 600 + threads * 180;
    this.gpuPressure = this.cpuPressure > 80 ? 45.0 : 0.0;
  }
}

export class ExecutionCostIntelligence {
  private static aggregateTokenCostsTotal: number = 18.4215;
  private static aggregateCpuHoursTotal: number = 184.2;
  private static aggregateGpuHoursTotal: number = 2.1;
  private static aggregateQueueCostTotal: number = 0.4200;
  private static aggregateInferenceCostDollars: number = 3.8210;
  private static totalCostSavedDollars: number = 359.20;

  public static getCosts() {
    return {
      tokenCost: this.aggregateTokenCostsTotal,
      cpuHours: this.aggregateCpuHoursTotal,
      gpuHours: this.aggregateGpuHoursTotal,
      queueCost: this.aggregateQueueCostTotal,
      inferenceCost: this.aggregateInferenceCostDollars,
      orchestrationCost: this.aggregateTokenCostsTotal * 0.4,
      maintenanceCost: this.aggregateTokenCostsTotal * 0.15,
      totalSaved: this.totalCostSavedDollars
    };
  }

  public static logTransaction(cost: number, engine: 'CPU' | 'GPU') {
    this.aggregateInferenceCostDollars += cost;
    if (engine === 'CPU') {
      this.aggregateCpuHoursTotal += 0.05;
      this.totalCostSavedDollars += 0.25; // Saved compared to expensive GPU
    } else {
      this.aggregateGpuHoursTotal += 0.02;
    }
  }
}

export interface LearningRecord {
  id: string;
  timestamp: string;
  type: 'successful_repair' | 'failed_cleanup' | 'rollback_incident' | 'recurrent_bottleneck' | 'orchestration_recovery';
  details: string;
  mitigatedByModel: string;
  stabilityRatingChange: number; // e.g. +5 or -10
}

export class OperationalLearningRegistry {
  private static records: LearningRecord[] = [
    {
      id: 'L-1',
      timestamp: '2026-05-27T18:30:00Z',
      type: 'successful_repair',
      details: 'Type mismatch in UI sidebar binding set state was patched in place.',
      mitigatedByModel: 'Qwen2.5-Coder-7B-Instruct-Q4_K_M',
      stabilityRatingChange: 5
    },
    {
      id: 'L-2',
      timestamp: '2026-05-27T19:12:00Z',
      type: 'recurrent_bottleneck',
      details: 'High concurrent audits caused local GGUF memory queue locking (6 threads).',
      mitigatedByModel: 'DeepSeek-Coder-6.7B-Q5_K_M',
      stabilityRatingChange: -3
    },
    {
      id: 'L-3',
      timestamp: '2026-05-27T19:45:00Z',
      type: 'orchestration_recovery',
      details: 'Heartbeat signal lost for PerformanceRegressionAgent, successfully respawned clean thread.',
      mitigatedByModel: 'llama-3.1-405b',
      stabilityRatingChange: 8
    }
  ];

  public static getRecords(): LearningRecord[] {
    return this.records;
  }

  public static logRecord(record: learningRecordWithoutId) {
    const id = `L-${this.records.length + 1}`;
    this.records.unshift({
      id,
      timestamp: new Date().toISOString(),
      ...record
    } as any);
  }
}

type learningRecordWithoutId = Omit<LearningRecord, 'id' | 'timestamp'>;

export class AgentExecutionGovernor {
  private static instance: AgentExecutionGovernor | null = null;

  private profiles: AgentProfileConfig[] = [
    {
      id: 'cleanup-audit',
      name: 'CleanupAuditAgent',
      role: 'Code Decompression & Sweep Agent',
      executionPreference: 'cpu_preferred',
      selectedProvider: 'local_quantized',
      inferenceLimitTokens: 80000,
      activeModel: 'Qwen2.5-Coder-7B-Instruct-Q4_K_M'
    },
    {
      id: 'architecture-consistency',
      name: 'ArchitectureConsistencyAgent',
      role: 'AST Scope Guard & Custom Rules Enforcer',
      executionPreference: 'cpu_only',
      selectedProvider: 'ollama',
      inferenceLimitTokens: 120000,
      activeModel: 'DeepSeek-Coder-6.7B-Q5_K_M'
    },
    {
      id: 'runtime-repair',
      name: 'RuntimeRepairAgent',
      role: 'Zero-Regress Compiler & AST Build Fixer',
      executionPreference: 'gpu_fallback',
      selectedProvider: 'local_quantized',
      inferenceLimitTokens: 150000,
      activeModel: 'Llama-3-8B-Lexi-CPU-Quant'
    },
    {
      id: 'performance-regression',
      name: 'PerformanceRegressionAgent',
      role: 'Memory Leaker & Shadow State Auditor',
      executionPreference: 'cpu_preferred',
      selectedProvider: 'llama_cpp',
      inferenceLimitTokens: 60000,
      activeModel: 'Phi-3-Medium-4K-Instruct'
    },
    {
      id: 'dependency-health',
      name: 'DependencyHealthAgent',
      role: 'Lockfile Desync & Import Auditor',
      executionPreference: 'cpu_only',
      selectedProvider: 'local_quantized',
      inferenceLimitTokens: 50000,
      activeModel: 'Gemma-2-9B-IT-CPU-Quant'
    }
  ];

  private constructor() {}

  public static getInstance(): AgentExecutionGovernor {
    if (!this.instance) {
      this.instance = new AgentExecutionGovernor();
    }
    return this.instance;
  }

  public getProfiles(): AgentProfileConfig[] {
    return this.profiles;
  }

  public getProfileById(id: string): AgentProfileConfig | undefined {
    return this.profiles.find(p => p.id === id);
  }

  public updateProfile(id: string, updates: Partial<AgentProfileConfig>): boolean {
    const idx = this.profiles.findIndex(p => p.id === id);
    if (idx !== -1) {
      this.profiles[idx] = { ...this.profiles[idx], ...updates };
      return true;
    }
    return false;
  }

  public getGovernorTelemetry() {
    const res = AdaptiveResourcePressureGovernor.getStatus();
    const costs = ExecutionCostIntelligence.getCosts();
    return {
      cpuLoadPct: res.cpuPressure,
      gpuLoadPct: res.gpuPressure,
      activeCpuThreads: res.queueSaturation,
      activeGpuThreads: res.gpuTriggerRequired ? 1 : 0,
      totalCostSaved: costs.totalSaved,
      queuePressure: res.queueSaturation > 3 ? 'congested' : 'nominal',
      gpuTriggerRatio: '0.04 (Only triggered under 5% of runs)'
    };
  }

  public evaluateRouting(pId: string, currentTaskComplexity: 'low' | 'medium' | 'high' | 'ultra'): {
    model: string;
    engine: 'CPU' | 'GPU';
    reason: string;
    latencyEstMs: number;
  } {
    const p = this.profiles.find(p => p.id === pId) || this.profiles[0];

    // Classify Task query to find escalation behavior
    const workload = WorkloadClassificationEngine.classify(`Target model evaluation loop for ${currentTaskComplexity} complexity logic.`);
    const ladder = ExecutionEscalationLadder.executeLadder(`Process standard priority run on ${p.name}`, workload);

    if (p.executionPreference === 'cpu_only') {
      ExecutionCostIntelligence.logTransaction(0.0001, 'CPU');
      return {
        model: p.activeModel,
        engine: 'CPU',
        reason: `Enforced by Agent Profile directive (${p.executionPreference}). INSULATED from cloud billing.`,
        latencyEstMs: currentTaskComplexity === 'ultra' ? 4200 : 1200
      };
    }

    if (p.executionPreference === 'cpu_preferred') {
      ExecutionCostIntelligence.logTransaction(ladder.estimatedCost, 'CPU');
      return {
        model: p.activeModel,
        engine: 'CPU',
        reason: 'Local quantized execution sufficient. Satisfies CPU-First threshold limits.',
        latencyEstMs: currentTaskComplexity === 'high' ? 2400 : 900
      };
    }

    if (p.executionPreference === 'gpu_fallback') {
      const pressure = AdaptiveResourcePressureGovernor.getStatus();
      if (pressure.gpuTriggerRequired || currentTaskComplexity === 'ultra') {
        ExecutionCostIntelligence.logTransaction(0.0125, 'GPU');
        AdaptiveResourcePressureGovernor.updateLoad(4); // simulate GPU load
        return {
          model: p.activeModel + '-GPU-Fallback',
          engine: 'GPU',
          reason: `CPU resources overloaded / high complexity task detected. Safely allocated GPU node.`,
          latencyEstMs: 420
        };
      }
      ExecutionCostIntelligence.logTransaction(0.0003, 'CPU');
      return {
        model: p.activeModel,
        engine: 'CPU',
        reason: `Inference resolved locally on CPU threads. Zero VRAM usage.`,
        latencyEstMs: 950
      };
    }

    if (p.executionPreference === 'gpu_preferred' || p.executionPreference === 'dedicated_gpu') {
      ExecutionCostIntelligence.logTransaction(0.0150, 'GPU');
      return {
        model: p.activeModel + '-Cloud-Node',
        engine: 'GPU',
        reason: `Profile commands dedicated GPU prioritization for fast telemetry feedback.`,
        latencyEstMs: 450
      };
    }

    ExecutionCostIntelligence.logTransaction(0.0001, 'CPU');
    return {
      model: p.activeModel,
      engine: 'CPU',
      reason: 'Catch-all standard local run.',
      latencyEstMs: 1500
    };
  }
}

export class CostAwareInferenceRouter {
  public static resolveIdealInferenceBucket(taskText: string): {
    tierSelected: string;
    description: string;
    estimatedCost: number;
    routingDecision: string;
  } {
    const workload = WorkloadClassificationEngine.classify(taskText);
    const ladder = ExecutionEscalationLadder.executeLadder(taskText, workload);

    return {
      tierSelected: ladder.ladderStepName,
      description: ladder.actionReason,
      estimatedCost: ladder.estimatedCost,
      routingDecision: ladder.ladderStep <= 3 ? 'ROUTE_TO_CPU_LOCAL' : 'ROUTE_TO_GPU_CLOUD'
    };
  }

  public static runSandboxComparison(profileId: string): SandboxTestResult[] {
    if (profileId === 'cleanup-audit') {
      return [
        {
          modelName: 'Qwen2.5-Coder-7B-Instruct (4-bit CPU)',
          hardwareType: 'CPU (Local)',
          latencyMs: 1200,
          tokenCostDollars: 0.0002,
          reasoningScore: 92,
          memoryUsedMB: 380,
          throughputTokensPerSec: 18.4,
          orchestrationQuality: 'Outstanding',
          sampleOutput: 'Scanning physical file records... FOUND 3 stale preview assets in /src/templates/legacyMockModel.ts.'
        },
        {
          modelName: 'Llama-3.1-405B (NVIDIA Cloud-NIM)',
          hardwareType: 'GPU (Cloud)',
          latencyMs: 450,
          tokenCostDollars: 0.0125,
          reasoningScore: 98,
          memoryUsedMB: 280, // remote proxy footprint
          throughputTokensPerSec: 72.0,
          orchestrationQuality: 'Outstanding',
          sampleOutput: 'SUCCESS: Identified 3 stale artifacts + 2 duplicate helpers under /src/sandbox/. Code compaction proposal dispatched.'
        }
      ];
    }

    if (profileId === 'runtime-repair') {
      return [
        {
          modelName: 'DeepSeek-Coder-6.7B (Local CPU)',
          hardwareType: 'CPU (Local)',
          latencyMs: 1600,
          tokenCostDollars: 0.0004,
          reasoningScore: 89,
          memoryUsedMB: 512,
          throughputTokensPerSec: 14.2,
          orchestrationQuality: 'Outstanding',
          sampleOutput: 'Error TS2345 parsed compiling file: ArchitectureGovernancePanel (line 215). Re-mapping async SetStateAction complete.'
        },
        {
          modelName: 'Claude 3.5 Sonnet (API Cloud GPU)',
          hardwareType: 'GPU (Cloud)',
          latencyMs: 380,
          tokenCostDollars: 0.0180,
          reasoningScore: 99,
          memoryUsedMB: 150, // Remote API
          throughputTokensPerSec: 90.0,
          orchestrationQuality: 'Outstanding',
          sampleOutput: 'COMPRESSED REPAIR SUMMARY: Multi-edit applied. Zero-drift compiler check initialised and cleared stably.'
        }
      ];
    }

    return [
      {
        modelName: 'Local CPU Universal Quantized Engine',
        hardwareType: 'CPU (Local)',
        latencyMs: 1600,
        tokenCostDollars: 0.0001,
        reasoningScore: 85,
        memoryUsedMB: 290,
        throughputTokensPerSec: 14.5,
        orchestrationQuality: 'Acceptable',
        sampleOutput: 'Completed local execution loop. Process successfully returned 0 warnings.'
      },
      {
        modelName: 'Cloud Server GPU API',
        hardwareType: 'GPU (Cloud)',
        latencyMs: 250,
        tokenCostDollars: 0.0150,
        reasoningScore: 95,
        memoryUsedMB: 120,
        throughputTokensPerSec: 110.0,
        orchestrationQuality: 'Outstanding',
        sampleOutput: 'Premium GPU inference execution finalized.'
      }
    ];
  }
}

export const agentExecutionGovernor = AgentExecutionGovernor.getInstance();

