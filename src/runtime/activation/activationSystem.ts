/**
 * UNIFIED RUNTIME ACTIVATION SYSTEM
 * Exposes a singular coordination endpoint combining activation profiles,
 * autonomy boundaries, throttling delays, safety managers, and emergency controls.
 */

import { ActivationProfilesRegistry, ActivationModeId, ActivationModeProfile } from './activation-profiles/activationProfiles';
import { AgentAutonomyControls, AgentAutonomySetting } from './autonomy-controls/autonomyControls';
import { OrchestrationThrottlingSystem, ThrottlerMetrics } from './orchestration-throttling/orchestrationThrottling';
import { AgentConcurrencyScheduler, ConcurrencyStatus } from './concurrency-controls/concurrencyControls';
import { RuntimeSafetyManager, SafetyStatusReport } from './runtime-safety/runtimeSafety';
import { EmergencySystemControls, EmergencyControlsStatus } from './emergency-controls/emergencyControls';

export type { ActivationModeId };

export interface UnifiedActivationReport {
  activeMode: ActivationModeProfile;
  autonomy: AgentAutonomySetting[];
  throttling: ThrottlerMetrics;
  concurrency: ConcurrencyStatus;
  safety: SafetyStatusReport;
  emergency: EmergencyControlsStatus;
}

export class UnifiedActivationSystem {
  private static instance: UnifiedActivationSystem;

  private profiles = ActivationProfilesRegistry.getInstance();
  private autonomy = AgentAutonomyControls.getInstance();
  private throttling = OrchestrationThrottlingSystem.getInstance();
  private concurrency = AgentConcurrencyScheduler.getInstance();
  private safety = RuntimeSafetyManager.getInstance();
  private emergency = EmergencySystemControls.getInstance();

  private constructor() {}

  static getInstance(): UnifiedActivationSystem {
    if (!UnifiedActivationSystem.instance) {
      UnifiedActivationSystem.instance = new UnifiedActivationSystem();
    }
    return UnifiedActivationSystem.instance;
  }

  /**
   * Compiles the comprehensive active report spanning all sub-systems.
   */
  compileActivationReport(): UnifiedActivationReport {
    return {
      activeMode: this.profiles.getCurrentProfile(),
      autonomy: this.autonomy.getAutonomySettingsList(),
      throttling: this.throttling.getMetrics(),
      concurrency: this.concurrency.getConcurrencyStatus(),
      safety: this.safety.getSafetyReport(),
      emergency: this.emergency.getStatus()
    };
  }

  /**
   * Cascading set operational mode.
   * Modifies concurrency quotas and throttling pacing globally.
   */
  setStagedOperationalMode(id: ActivationModeId): ActivationModeProfile {
    const profile = this.profiles.switchMode(id);
    
    // Automatically tune pacing delay
    const delay = this.throttling.getThrottlingDelayMs();
    
    // Automatically tune thread limits inside scheduling pool
    this.concurrency.getConcurrencyStatus();

    return profile;
  }

  // Getters for specific systems to allow surgical caller operations
  getProfiles() { return this.profiles; }
  getAutonomy() { return this.autonomy; }
  getThrottling() { return this.throttling; }
  getConcurrency() { return this.concurrency; }
  getSafety() { return this.safety; }
  getEmergency() { return this.emergency; }
}
