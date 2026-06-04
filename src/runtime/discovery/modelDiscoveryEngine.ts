/**
 * EDYA MODEL DISCOVERY AND SELF-EVOLVING LIFECYCLE ENGINE
 * Connects runtime providers, capability scores, benchmarks, real telemetry,
 * and automated promotions/demotions into a unified orchestrator.
 */

import { CapabilityRegistry, RegisteredModelProfile, ModelLifecycleState, ModelEngineCapabilities } from '../routing/capability-routing/capabilityRegistry';
import { ModelLifecycleManager } from './modelLifecycleManager';
import { RuntimeInspector } from './runtimeInspector';
import { BenchmarkOrchestrator } from './benchmarkOrchestrator';
import { Model } from '../../types/models';

export interface DiscoveryLogs {
  timestamp: number;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export class ModelDiscoveryEngine {
  private static instance: ModelDiscoveryEngine;

  private registry = CapabilityRegistry.getInstance();
  private lifecycleManager = ModelLifecycleManager.getInstance();
  private inspector = RuntimeInspector.getInstance();
  private benchmarkOrchestrator = BenchmarkOrchestrator.getInstance();

  private discoveryLogs: DiscoveryLogs[] = [];
  private isAutoDiscoveryProcessing = false;

  static getInstance(): ModelDiscoveryEngine {
    if (!ModelDiscoveryEngine.instance) {
      ModelDiscoveryEngine.instance = new ModelDiscoveryEngine();
    }
    return ModelDiscoveryEngine.instance;
  }

  private constructor() {
    this.addLog('AI Infrastructure discovery listeners mounted.', 'info');
  }

  private addLog(message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') {
    this.discoveryLogs.unshift({
      timestamp: Date.now(),
      message,
      type
    });
    if (this.discoveryLogs.length > 100) {
      this.discoveryLogs.pop();
    }
  }

  getLogs(): DiscoveryLogs[] {
    return this.discoveryLogs;
  }

  /**
   * Run dynamic scan of imported or custom-added models from UI state.
   * If a model doesn't exist in Registry of Capability, we discover, register,
   * inspect, run benchmarking, and place inside Probation state.
   */
  async discoverModelsFromList(modelsList: Model[]): Promise<void> {
    if (this.isAutoDiscoveryProcessing) return;
    this.isAutoDiscoveryProcessing = true;

    try {
      for (const m of modelsList) {
        let profile = this.registry.getModel(m.id);
        
        // 1. DISCOVERY PHASE
        if (!profile) {
          this.addLog(`Discovered new model instance targeting runtime endpoint '${m.id}'...`, 'info');
          
          // 2. INSPECTION PHASE
          profile = this.inspector.inspectAndRegister(m);
          this.registry.registerModel(profile);
          this.addLog(`Registered capability profile for '${profile.name}' on vLLM/Ollama lanes.`, 'success');

          // Transition state: Discovered -> Inspecting -> Benchmarking
          this.registry.updateLifecycleState(m.id, 'Inspecting', 'Automatic cluster discovery inspection initialisation.');
          this.addLog(`Probing parameters and token ceilings for ${profile.name}...`, 'info');
          
          await this.delay(400);
          this.registry.updateLifecycleState(m.id, 'Benchmarking', 'Completed metadata inspection; staging benchmark validation.');
          
          // 3. BENCHMARK ENVELOPE (ASYNCHRONOUSLY LAUNCHED)
          this.runAsyncBenchmark(m.id);
        } else {
          // If the model exists, check if its lifecycle state has evolved or needs recovery checks
          this.evaluateContinuousEvolution(m.id);
        }
      }
    } catch (e: any) {
      this.addLog(`Auto-Discovery failed: ${e.message}`, 'error');
    } finally {
      this.isAutoDiscoveryProcessing = false;
    }
  }

  private async runAsyncBenchmark(modelId: string) {
    try {
      this.addLog(`Running safe-sandbox lightweight benchmark profiling of '${modelId}'...`, 'info');
      await this.benchmarkOrchestrator.runLightweightBenchmarkSuite(modelId, (stepLog) => {
        this.addLog(stepLog, 'info');
      });
      
      // Update state to Probation
      this.registry.updateLifecycleState(modelId, 'Probation', 'Benchmark telemetry consolidated. Placed in live sandboxed Probation.');
      this.addLog(`Model '${modelId}' promoted to probation mode. Restricted sandbox routing enabled.`, 'success');
    } catch (err: any) {
      this.addLog(`Benchmarking suite interrupted for '${modelId}': ${err.message}`, 'error');
      this.registry.updateLifecycleState(modelId, 'Offline', `Benchmark suite failed with error: ${err.message}`);
    }
  }

  /**
   * Evaluator loops checking if models in Probation can be promoted,
   * or if failing models should be restricted.
   */
  private evaluateContinuousEvolution(modelId: string) {
    const model = this.registry.getModel(modelId);
    if (!model) return;

    // Check stability and mitigate consecutive failures
    const safetyCheck = this.lifecycleManager.evaluateStabilityMitigation(modelId);
    if (safetyCheck.downgraded) {
      this.addLog(`STABILITY ALERT: Downgraded '${model.name}' to restricted state. Reason: ${safetyCheck.reason}`, 'error');
      return;
    }

    // Check for potential promotion (Probation -> Active -> Preferred)
    const promoCheck = this.lifecycleManager.evaluatePromotion(modelId);
    if (promoCheck.promoted) {
      this.addLog(`LIFECYCLE PROMOTION: '${model.name}' promoted successfully. State detail: ${promoCheck.reason}`, 'success');
    }
  }

  /**
   * Collects dynamic streaming interaction feedback from active user sessions 
   * and system orchestration tasks. Evolving the routing score continuously.
   */
  reportTelemetryFeedback(modelId: string, success: boolean, latencyMs: number, hallucinationDetected: boolean = false) {
    this.registry.updateTelemetry(modelId, success, latencyMs, hallucinationDetected);
    
    // Evaluate if this changes its stability check
    this.evaluateContinuousEvolution(modelId);
  }

  /**
   * Applies manual override settings directly onto model structures
   */
  applyManualOverride(
    modelId: string, 
    overrides: {
      isPinned?: boolean;
      isDisabled?: boolean;
      lifecycleState?: ModelLifecycleState;
      scoreOverrides?: Partial<ModelEngineCapabilities>;
    }
  ) {
    const model = this.registry.getModel(modelId);
    if (!model) {
      this.addLog(`Cannot apply overrides, model '${modelId}' not registered`, 'error');
      return;
    }

    if (overrides.isDisabled !== undefined) {
      model.isDisabled = overrides.isDisabled;
      if (overrides.isDisabled) {
        this.registry.updateLifecycleState(modelId, 'Offline', 'Manual override: administrator disabled model.');
        this.addLog(`Model '${model.name}' manually restricted from all routing queries.`, 'warning');
      } else {
        this.registry.updateLifecycleState(modelId, 'Active', 'Manual override: administrator enabled model.');
        this.addLog(`Model '${model.name}' manual restriction lifted; reinstated to Active lane.`, 'success');
      }
    }

    if (overrides.isPinned !== undefined) {
      model.isPinned = overrides.isPinned;
      if (overrides.isPinned) {
        this.registry.updateLifecycleState(modelId, 'Preferred', 'Manual override: administrator pinned model as primary.');
        this.addLog(`Model '${model.name}' pinned to high-reliability Preferred lane.`, 'success');
      } else {
        this.registry.updateLifecycleState(modelId, 'Active', 'Manual override: administrator unpinned model.');
      }
    }

    if (overrides.lifecycleState !== undefined) {
      this.registry.updateLifecycleState(modelId, overrides.lifecycleState, 'Manual override requested by administrator.');
      this.addLog(`Model '${model.name}' lifecycle state explicitly updated to '${overrides.lifecycleState}'.`, 'info');
    }

    if (overrides.scoreOverrides !== undefined) {
      model.scoreOverrides = { ...model.scoreOverrides, ...overrides.scoreOverrides };
      model.capabilities = { ...model.capabilities, ...overrides.scoreOverrides };
      this.addLog(`Model '${model.name}' capabilities parameters updated dynamically.`, 'success');
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
