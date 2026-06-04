import { UserRole } from "./auth";
import { AgentGovernanceConfig } from "./governance";

export interface SystemRecoveryCheckpoint {
  id: string;
  timestamp: number;
  label: string;
  createdBy: string; // userId
  snapshot: {
    governance: AgentGovernanceConfig;
    capabilityRegistry: any; // Simplified for now
    rbac: {
      enforced: boolean;
      roleMap: Record<string, UserRole>;
    };
    deploymentMetadata: {
      environment: 'development' | 'staging' | 'production';
      version: string;
    };
  };
  checksum: string; // Integrity verification
}

export interface RecoveryModeState {
  isActive: boolean;
  reason: 'corruption' | 'failure' | 'lockout' | 'manual';
  bootTimestamp: number;
  authenticatedSuperAdminId?: string;
  allowedOperations: string[];
}
