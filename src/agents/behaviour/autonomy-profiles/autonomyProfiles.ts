/**
 * AUTONOMY PROFILES
 * Configures specific execution privileges, disk write limitations,
 * and sandbox authorization layers.
 */

import { AutonomyLevel } from '../behaviour-profiles/behaviourProfiles';

export interface AutonomyPrivileges {
  allowAutoCommit: boolean;
  allowSandboxBypass: boolean;
  allowDependencyAdd: boolean;
  requireHumanApprovalForDeploy: boolean;
  maxMemoryAllowedMb: number;
}

export class AutonomyProfileManager {
  static getPrivilegesForLevel(level: AutonomyLevel): AutonomyPrivileges {
    switch (level) {
      case 'low':
        return {
          allowAutoCommit: false,
          allowSandboxBypass: false,
          allowDependencyAdd: false,
          requireHumanApprovalForDeploy: true,
          maxMemoryAllowedMb: 64
        };
      case 'medium':
        return {
          allowAutoCommit: true,
          allowSandboxBypass: false,
          allowDependencyAdd: true,
          requireHumanApprovalForDeploy: true,
          maxMemoryAllowedMb: 128
        };
      case 'high':
        return {
          allowAutoCommit: true,
          allowSandboxBypass: false,
          allowDependencyAdd: true,
          requireHumanApprovalForDeploy: false,
          maxMemoryAllowedMb: 256
        };
      case 'limitless':
        return {
          allowAutoCommit: true,
          allowSandboxBypass: true, // Warn: governed limits still active
          allowDependencyAdd: true,
          requireHumanApprovalForDeploy: false,
          maxMemoryAllowedMb: 512
        };
    }
  }
}
