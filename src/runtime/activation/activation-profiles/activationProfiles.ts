/**
 * RUNTIME ACTIVATION PROFILES
 * Defines the operational boundaries and governance constraints for each of the
 * four staged activation modes: Safe, Collaborative, Autonomous Build, and Experimental.
 */

export type ActivationModeId = 'safe' | 'collaborative' | 'autonomous_build' | 'experimental';

export interface ActivationModeProfile {
  id: ActivationModeId;
  name: string;
  autonomyLevel: 'low' | 'medium' | 'high' | 'limitless-simulation';
  orchestrationThrottlingMs: number;
  concurrencyLimit: number;
  requireStrictApprovals: boolean;
  priorityFilters: 'critical-only' | 'standard' | 'all';
  maxMemoryCeilingMb: number;
  maxTokenCeilingPercentage: number;
  description: string;
}

export class ActivationProfilesRegistry {
  private static instance: ActivationProfilesRegistry;
  private currentModeId: ActivationModeId = 'collaborative'; // Default starting mode
  private profiles: Record<ActivationModeId, ActivationModeProfile> = {
    safe: {
      id: 'safe',
      name: 'Safe Staged Mode',
      autonomyLevel: 'low',
      orchestrationThrottlingMs: 2000,
      concurrencyLimit: 2,
      requireStrictApprovals: true,
      priorityFilters: 'critical-only',
      maxMemoryCeilingMb: 128,
      maxTokenCeilingPercentage: 40,
      description: 'Strict sandboxing with extremely constrained concurrency. Every file mutation and API connection requires absolute human-in-the-loop approval.'
    },
    collaborative: {
      id: 'collaborative',
      name: 'Collaborative Engineering Mode',
      autonomyLevel: 'medium',
      orchestrationThrottlingMs: 500,
      concurrencyLimit: 4,
      requireStrictApprovals: true,
      priorityFilters: 'standard',
      maxMemoryCeilingMb: 196,
      maxTokenCeilingPercentage: 75,
      description: 'Synchronous human-agent co-engineering. Agents propose code architectures, queue workflows, and coordinate via shared telemetry pipelines.'
    },
    autonomous_build: {
      id: 'autonomous_build',
      name: 'Autonomous Build Mode',
      autonomyLevel: 'high',
      orchestrationThrottlingMs: 100,
      concurrencyLimit: 6,
      requireStrictApprovals: false,
      priorityFilters: 'all',
      maxMemoryCeilingMb: 256,
      maxTokenCeilingPercentage: 100,
      description: 'Unbound recursive generation. Engages multi-agent design, automatic compilation vetting, and sandboxed deployment simulation.'
    },
    experimental: {
      id: 'experimental',
      name: 'Experimental Stress Mode',
      autonomyLevel: 'limitless-simulation',
      orchestrationThrottlingMs: 0,
      concurrencyLimit: 12,
      requireStrictApprovals: false,
      priorityFilters: 'all',
      maxMemoryCeilingMb: 512,
      maxTokenCeilingPercentage: 150,
      description: 'High-frequency concurrency overload. Extends maximum thread capacity to audit deadlocks, memory scaling limits, and race conditions.'
    }
  };

  private constructor() {}

  static getInstance(): ActivationProfilesRegistry {
    if (!ActivationProfilesRegistry.instance) {
      ActivationProfilesRegistry.instance = new ActivationProfilesRegistry();
    }
    return ActivationProfilesRegistry.instance;
  }

  getCurrentModeId(): ActivationModeId {
    return this.currentModeId;
  }

  getCurrentProfile(): ActivationModeProfile {
    return this.profiles[this.currentModeId];
  }

  getProfile(id: ActivationModeId): ActivationModeProfile {
    return this.profiles[id];
  }

  getProfiles(): ActivationModeProfile[] {
    return Object.values(this.profiles);
  }

  /**
   * Promotes the system's operational activation mode and triggers necessary cascades.
   */
  switchMode(id: ActivationModeId): ActivationModeProfile {
    this.currentModeId = id;
    return this.getCurrentProfile();
  }
}
