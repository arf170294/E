/**
 * ENVIRONMENT RUNTIME PROFILES
 * Resolves gateway addresses, OAuth permissions, and sandbox constraints from local sandboxes,
 * staging nodes, and production deployments.
 */

export interface EnvironmentProfile {
  envName: 'local' | 'staging' | 'production';
  isolateFileSystem: boolean;
  enableLiveConnectors: boolean;
  requireManualDeployApproval: boolean;
  governanceVetoThreshold: 'lenient' | 'standard' | 'strict';
}

export class EnvironmentProfileSystem {
  private static instance: EnvironmentProfileSystem;
  private currentEnv: EnvironmentProfile = {
    envName: 'local',
    isolateFileSystem: true,
    enableLiveConnectors: false,
    requireManualDeployApproval: true,
    governanceVetoThreshold: 'standard'
  };

  private constructor() {}

  static getInstance(): EnvironmentProfileSystem {
    if (!EnvironmentProfileSystem.instance) {
      EnvironmentProfileSystem.instance = new EnvironmentProfileSystem();
    }
    return EnvironmentProfileSystem.instance;
  }

  getCurrentProfile(): EnvironmentProfile {
    return this.currentEnv;
  }

  /**
   * Promotes the system's operational strictness during environment shifts.
   */
  shiftEnvironment(env: EnvironmentProfile['envName']): void {
    if (env === 'local') {
      this.currentEnv = {
        envName: 'local',
        isolateFileSystem: true,
        enableLiveConnectors: false,
        requireManualDeployApproval: true,
        governanceVetoThreshold: 'standard'
      };
    } else if (env === 'staging') {
      this.currentEnv = {
        envName: 'staging',
        isolateFileSystem: true,
        enableLiveConnectors: true,
        requireManualDeployApproval: true,
        governanceVetoThreshold: 'standard'
      };
    } else {
      this.currentEnv = {
        envName: 'production',
        isolateFileSystem: true,
        enableLiveConnectors: true,
        requireManualDeployApproval: true,
        governanceVetoThreshold: 'strict'
      };
    }
  }
}
