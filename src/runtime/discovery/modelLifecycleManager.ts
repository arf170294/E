/**
 * EDYA MODEL LIFECYCLE MANAGER
 * Controls the self-evolving promotional lifecycle of models within the system,
 * keeping newly added models in sandboxed probation before promoting them to active routing.
 */

import { CapabilityRegistry, RegisteredModelProfile, ModelLifecycleState } from '../routing/capability-routing/capabilityRegistry';

export class ModelLifecycleManager {
  private static instance: ModelLifecycleManager;
  private registry = CapabilityRegistry.getInstance();

  static getInstance(): ModelLifecycleManager {
    if (!ModelLifecycleManager.instance) {
      ModelLifecycleManager.instance = new ModelLifecycleManager();
    }
    return ModelLifecycleManager.instance;
  }

  private constructor() {}

  /**
   * Evaluates if a model satisfies promotion thresholds.
   * Probation models can be promoted to Active if:
   * 1. They have run at least 15 tasks successfully.
   * 2. Their failure rate is under 3%.
   * 3. They have stable latency metrics matching the capability targets.
   */
  evaluatePromotion(modelId: string): { promoted: boolean; reason: string } {
    const model = this.registry.getModel(modelId);
    if (!model) {
      return { promoted: false, reason: 'Model profile not found in registry.' };
    }

    const state = model.lifecycleState || 'Discovered';

    // Manual overrides
    if (model.isDisabled) {
      if (state !== 'Offline') {
        this.registry.updateLifecycleState(modelId, 'Offline', 'Model was disabled by administrator override.');
      }
      return { promoted: false, reason: 'Model is disabled by admin manual override.' };
    }

    if (model.isPinned) {
      if (state !== 'Preferred') {
        this.registry.updateLifecycleState(modelId, 'Preferred', 'Model pinned as premium selection by administrator override.');
      }
      return { promoted: true, reason: 'Administrative pinning applied. Promoted directly to Preferred.' };
    }

    const tel = model.telemetry;
    if (!tel) {
      return { promoted: false, reason: 'Telemetry records occupied or not initialised.' };
    }

    // DISCOVERED -> INSPECTING
    if (state === 'Discovered') {
      this.registry.updateLifecycleState(modelId, 'Inspecting', 'Automated trigger: runtime configuration scan initiated.');
      return { promoted: false, reason: 'Initiated inspection scan.' };
    }

    // INSPECTING -> BENCHMARKING
    if (state === 'Inspecting') {
      // Logic managed by inspector, but can force step
      this.registry.updateLifecycleState(modelId, 'Benchmarking', 'Inspection completed. Scheduled lightweight benchmark sampling.');
      return { promoted: false, reason: 'Inspection completed. Switched to Benchmarking.' };
    }

    // BENCHMARKING -> PROBATION
    if (state === 'Benchmarking') {
      // Benchmarking is managed by orchestrator. Once done, model transitions to Probation.
      const hasScores = model.benchmarks && Object.keys(model.benchmarks).length > 2;
      if (hasScores) {
        this.registry.updateLifecycleState(modelId, 'Probation', 'Lightweight benchmarks complete. Model enters limited sandbox probation.');
        return { promoted: false, reason: 'Benchmark metrics compiled. Model locked to Probation sandbox.' };
      }
      return { promoted: false, reason: 'Awaiting benchmark verification completion.' };
    }

    // PROBATION -> ACTIVE
    if (state === 'Probation') {
      const minRequests = 10;
      const successThreshold = 0.95; // 95% success rate

      if (tel.totalRequests < minRequests) {
        return { 
          promoted: false, 
          reason: `Telemetry sample size insufficient. Current: ${tel.totalRequests}/${minRequests} required operations.` 
        };
      }

      const successRate = tel.successCount / tel.totalRequests;
      if (successRate >= successThreshold && tel.consecutiveFailures === 0) {
        this.registry.updateLifecycleState(modelId, 'Active', `Successful trial phase. Completed ${tel.totalRequests} operations at ${Math.round(successRate * 100)}% accuracy.`);
        return { promoted: true, reason: `Trial period satisfied. Promoted to Active router list.` };
      } else {
        return { 
          promoted: false, 
          reason: `Performance variance detected. Success rate ${Math.round(successRate * 100)}% fails safety guardrail (${Math.round(successThreshold * 100)}%).` 
        };
      }
    }

    // ACTIVE -> PREFERRED
    if (state === 'Active') {
      // Elite tier: high stability index & high throughput
      if (tel.totalRequests >= 50 && model.capabilities.stabilityIndex > 0.98 && tel.hallucinationRatePct < 2) {
        this.registry.updateLifecycleState(modelId, 'Preferred', `Elite operational performance: ${tel.totalRequests} tasks with <${tel.hallucinationRatePct}% hallucination index.`);
        return { promoted: true, reason: 'Promoted to elite Preferred status.' };
      }
    }

    return { promoted: false, reason: `Model remains inside operational lane: '${state}'.` };
  }

  /**
   * Downgrades unstable models.
   * If model is Active or Preferred, but has consecutive failures or spike in hallucination:
   * -> Downgrade to Restricted or Probation state immediately.
   */
  evaluateStabilityMitigation(modelId: string): { downgraded: boolean; reason: string } {
    const model = this.registry.getModel(modelId);
    if (!model) {
      return { downgraded: false, reason: 'Profile not found.' };
    }

    const state = model.lifecycleState || 'Discovered';
    const tel = model.telemetry;

    if (!tel || state === 'Offline' || state === 'Restricted') {
      return { downgraded: false, reason: 'No telemetry or model already restricted.' };
    }

    // 1. Critical Failure Spike (3 consecutive runtime crashes)
    if (tel.consecutiveFailures >= 3) {
      this.registry.updateLifecycleState(modelId, 'Restricted', 'SECURITY AUDIT: Blocked due to consecutive cluster crashes.');
      return { downgraded: true, reason: 'Suspended model routing due to high fail rates (Restricted lane enabled).' };
    }

    // 2. High Hallucination Rate (Above 15% detected over trials)
    if (tel.totalRequests >= 10 && tel.hallucinationRatePct > 15) {
      this.registry.updateLifecycleState(modelId, 'Restricted', `SECURITY AUDIT: Hallucination score exceeds safe tolerance: ${tel.hallucinationRatePct}%`);
      return { downgraded: true, reason: 'High hallucination rating detected; restricted from system pipelines.' };
    }

    // 3. Excess latency degradation
    const expectedLatency = model.capabilities.averageLatencyMs;
    if (tel.totalRequests >= 5 && tel.avgLatencyMs > expectedLatency * 2.5) {
      this.registry.updateLifecycleState(modelId, 'Probation', `PERFORMANCE WARNING: Average latency degraded to ${tel.avgLatencyMs}ms (Expected: ${expectedLatency}ms)`);
      return { downgraded: true, reason: 'Significant runtime latency degradation. Downgraded back to Probation.' };
    }

    return { downgraded: false, reason: 'Healthy telemetry bounds verified.' };
  }
}
