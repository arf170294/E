/**
 * ENVIRONMENT INTELLIGENCE ROUTER
 * Checks hardware constraints (local RAM, GPU limits) and transit states
 * to restrict models based on environment variables.
 */

import { ModelProfile } from '../capability-registry/capabilityRegistry';

export interface HardwareAllocationInfo {
  availableRamMb: number;
  availableVramGb: number;
  isOffGridOffline: boolean;
  transitRttMs: number;
  useStrictVramLimits: boolean;
}

export class EnvironmentRoutingSystem {
  private static instance: EnvironmentRoutingSystem;
  private currentHardware: HardwareAllocationInfo;

  private constructor() {
    this.currentHardware = {
      availableRamMb: 8192,  // 8GB virtual sandbox RAM
      availableVramGb: 12,   // Secondary GPU allocation
      isOffGridOffline: false,
      transitRttMs: 45,
      useStrictVramLimits: true
    };
  }

  static getInstance(): EnvironmentRoutingSystem {
    if (!EnvironmentRoutingSystem.instance) {
      EnvironmentRoutingSystem.instance = new EnvironmentRoutingSystem();
    }
    return EnvironmentRoutingSystem.instance;
  }

  getHardwareState(): HardwareAllocationInfo {
    return this.currentHardware;
  }

  setHardwareState(state: Partial<HardwareAllocationInfo>) {
    this.currentHardware = {
      ...this.currentHardware,
      ...state
    };
  }

  /**
   * Filters out candidates who do not match hardware ceilings or connection states.
   */
  filterByEnvironment(models: ModelProfile[]): ModelProfile[] {
    const hw = this.currentHardware;

    return models.filter((m) => {
      // 1. Connection states: if off-grid, only allowed local offline models
      if (hw.isOffGridOffline && m.environmentCompatibility === 'cloud') {
        return false;
      }

      // 2. Strict VRAM ceilings
      if (hw.useStrictVramLimits && m.environmentCompatibility !== 'cloud') {
        if (m.gpuRequirementGb > hw.availableVramGb) {
          return false; // Model overrides GPU allocation limit
        }
      }

      // 3. Simple RAM limits
      if (m.memoryUsageMb > hw.availableRamMb && m.environmentCompatibility === 'local') {
        return false; // Local memory exhaust
      }

      return true;
    });
  }
}
