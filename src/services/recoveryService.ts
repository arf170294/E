import { OperationSnapshot, BuildCheckpoint, User, RecoveryModeState, SystemRecoveryCheckpoint } from "../types";
import { persistenceService } from "./persistenceService";
import { analyticsService } from "./analyticsService";
import { governanceService } from "./governanceService";
import { configService } from "./configService";

/**
 * Recovery Service for operational resilience.
 * Manages mission-critical operation snapshots and session restoration.
 */
class RecoveryService {
  private STORAGE_KEY = 'edya_recovery_snapshots';
  private CHECKPOINT_KEY = 'edya_build_checkpoints';
  private SYSTEM_CHECKPOINTS_KEY = 'edya_system_recovery_checkpoints';
  private RECOVERY_STATE_KEY = 'edya_recovery_mode_state';

  private recoveryModeState: RecoveryModeState = {
    isActive: false,
    reason: 'manual',
    bootTimestamp: 0,
    allowedOperations: ['diagnostics', 'verification', 'rollback']
  };

  constructor() {
    this.initRecoveryState();
  }

  private async initRecoveryState() {
    const savedState = await persistenceService.getUIState<RecoveryModeState>(this.RECOVERY_STATE_KEY);
    if (savedState && savedState.isActive) {
      this.recoveryModeState = savedState;
      console.warn(`[RECOVERY_MODE] System booted in PROTECTED SAFE MODE. Reason: ${this.recoveryModeState.reason}`);
    }
  }

  /**
   * Protected Recovery Mode Activation (Part 1)
   */
  async enterRecoveryMode(user: User, reason: RecoveryModeState['reason']): Promise<void> {
    if (user.role !== 'super_admin') {
      throw new Error("RECOVERY_ACCESS_DENIED: Only Super Admins can initiate recovery mode.");
    }

    this.recoveryModeState = {
      isActive: true,
      reason,
      bootTimestamp: Date.now(),
      authenticatedSuperAdminId: user.id,
      allowedOperations: ['diagnostics', 'verification', 'rollback', 'restore_checkpoint']
    };

    await persistenceService.saveUIState(this.RECOVERY_STATE_KEY, this.recoveryModeState);
    
    // Log immutable audit entry
    await governanceService.logSystemEvent({
      timestamp: Date.now(),
      type: 'GOVERNANCE_ACTION',
      severity: 'CRITICAL',
      principalId: user.id,
      principalName: user.name,
      action: 'SYSTEM_RECOVERY_MODE_ACTIVATED',
      metadata: { reason, state: this.recoveryModeState }
    } as any);

    console.info("[RECOVERY_SERVICE] System entering protected recovery mode...");
    window.location.reload(); // Force reboot into safe mode
  }

  async exitRecoveryMode(user: User): Promise<void> {
    if (user.role !== 'super_admin') {
      throw new Error("RECOVERY_ACCESS_DENIED: Only Super Admins can exit recovery mode.");
    }

    this.recoveryModeState.isActive = false;
    await persistenceService.saveUIState(this.RECOVERY_STATE_KEY, this.recoveryModeState);
    
    await governanceService.logSystemEvent({
      timestamp: Date.now(),
      type: 'GOVERNANCE_ACTION',
      severity: 'INFO',
      principalId: user.id,
      principalName: user.name,
      action: 'SYSTEM_RECOVERY_MODE_DEACTIVATED',
      metadata: { actor: user.name }
    } as any);

    window.location.reload();
  }

  getRecoveryState(): RecoveryModeState {
    return this.recoveryModeState;
  }

  /**
   * System Recovery Checkpoint (Part 1)
   */
  async createSystemCheckpoint(user: User, label: string): Promise<SystemRecoveryCheckpoint> {
    const govConfig = await governanceService.getGovernanceConfig();
    
    const checkpoint: SystemRecoveryCheckpoint = {
      id: `sys-cp-${Date.now()}`,
      timestamp: Date.now(),
      label,
      createdBy: user.id,
      snapshot: {
        governance: govConfig,
        capabilityRegistry: {}, 
        rbac: {
          enforced: configService.get<boolean>('security.enforceRbac'),
          roleMap: {} 
        },
        deploymentMetadata: {
          environment: configService.get<'development' | 'staging' | 'production'>('deploymentEnv'),
          version: '1.2.0'
        }
      },
      checksum: btoa(JSON.stringify(govConfig)).substring(0, 16)
    };

    const checkpoints = await this.listSystemCheckpoints();
    checkpoints.unshift(checkpoint);
    await persistenceService.saveUIState(this.SYSTEM_CHECKPOINTS_KEY, checkpoints.slice(0, 50));

    return checkpoint;
  }

  async listSystemCheckpoints(): Promise<SystemRecoveryCheckpoint[]> {
    return await persistenceService.getUIState<SystemRecoveryCheckpoint[]>(this.SYSTEM_CHECKPOINTS_KEY) || [];
  }

  async restoreSystemCheckpoint(user: User, checkpointId: string): Promise<void> {
    if (user.role !== 'super_admin') {
      throw new Error("RECOVERY_ACCESS_DENIED: Restoring checkpoints requires Super Admin verification.");
    }

    const checkpoints = await this.listSystemCheckpoints();
    const checkpoint = checkpoints.find(cp => cp.id === checkpointId);
    
    if (!checkpoint) throw new Error("Checkpoint not found.");

    // Restore governance config
    await governanceService.updateGovernanceConfig(checkpoint.snapshot.governance, user);

    await governanceService.logSystemEvent({
      timestamp: Date.now(),
      type: 'GOVERNANCE_ACTION',
      severity: 'CRITICAL',
      principalId: user.id,
      principalName: user.name,
      action: 'SYSTEM_ROLLBACK_PERFORMED',
      metadata: { checkpointId, label: checkpoint.label }
    } as any);

    console.info(`[RECOVERY_SERVICE] System restored to checkpoint: ${checkpoint.label}`);
  }

  async createSnapshot(type: string, payload: any, userId: string): Promise<string> {
    const snapshots = await this.getSnapshots();
    const id = 'snap-' + Math.random().toString(36).substr(2, 9);
    const snapshot: OperationSnapshot = {
      id,
      type,
      payload,
      timestamp: Date.now(),
      userId,
      status: 'pending'
    };

    snapshots.push(snapshot);
    await persistenceService.saveUIState(this.STORAGE_KEY, snapshots);
    return id;
  }

  async resolveSnapshot(id: string, status: 'recovered' | 'discarded'): Promise<void> {
    if (status === 'recovered') {
      analyticsService.trackEvent('recoveryEvents');
    }
    const snapshots = await this.getSnapshots();
    const index = snapshots.findIndex(s => s.id === id);
    if (index >= 0) {
      snapshots[index].status = status;
      await persistenceService.saveUIState(this.STORAGE_KEY, snapshots);
    }
  }

  async getSnapshots(): Promise<OperationSnapshot[]> {
    return await persistenceService.getUIState<OperationSnapshot[]>(this.STORAGE_KEY) || [];
  }

  async getInterruptedSnapshots(userId: string): Promise<OperationSnapshot[]> {
    const snapshots = await this.getSnapshots();
    return snapshots.filter(s => s.userId === userId && s.status === 'pending');
  }

  // BUILD CHECKPOINTS
  async createCheckpoint(chatId: string, title: string, genCode: string, userId: string): Promise<BuildCheckpoint> {
    const checkpoint: BuildCheckpoint = {
      id: `chk-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      chatId,
      title,
      genCode,
      timestamp: Date.now(),
      authorId: userId
    };
    await persistenceService.saveCheckpoint(checkpoint);
    analyticsService.trackEvent('workflowStarts'); // Reuse as build-related metric
    return checkpoint;
  }

  async getCheckpoints(chatId?: string): Promise<BuildCheckpoint[]> {
    if (chatId) return await persistenceService.listCheckpoints(chatId);
    // If no chatId, we might need a listAllCheckpoints, but for now we follow the existing pattern
    const all = await persistenceService.listEntities<BuildCheckpoint>('CHECKPOINTS');
    return all.sort((a, b) => b.timestamp - a.timestamp);
  }

  async deleteCheckpoint(id: string): Promise<void> {
    await persistenceService.deleteCheckpoint(id);
  }

  /**
   * Validates the operational integrity of a build session.
   */
  async validateBuildConsistency(chatId: string, genCode: string): Promise<boolean> {
    if (!chatId || !genCode) return false;
    // Structural check to prevent corrupted restores
    return genCode.includes('<html') || genCode.includes('import') || genCode.length > 50;
  }

  async cleanupSnapshots(): Promise<void> {
    const snapshots = await this.getSnapshots();
    const oneDayAgo = Date.now() - 86400000;
    const filtered = snapshots.filter(s => s.timestamp > oneDayAgo).slice(-50);
    await persistenceService.saveUIState(this.STORAGE_KEY, filtered);
  }

  // DRAFT PERSISTENCE (Lightweight)
  async saveDraft(type: string, data: any, userId: string): Promise<void> {
    const key = `edya_draft_${type}_${userId}`;
    await persistenceService.saveUIState(key, {
      data,
      updatedAt: Date.now()
    });
  }

  async getDraft<T>(type: string, userId: string): Promise<T | null> {
    const key = `edya_draft_${type}_${userId}`;
    const draft = await persistenceService.getUIState<{ data: T, updatedAt: number }>(key);
    
    // Auto-expire drafts older than 48 hours for cleanliness
    if (draft && Date.now() - draft.updatedAt < 172800000) {
      return draft.data;
    }
    
    if (draft) await this.clearDraft(type, userId);
    return null;
  }

  async clearDraft(type: string, userId: string): Promise<void> {
    const key = `edya_draft_${type}_${userId}`;
    localStorage.removeItem(`edya_ui_${key}`);
  }
}

export const recoveryService = new RecoveryService();
