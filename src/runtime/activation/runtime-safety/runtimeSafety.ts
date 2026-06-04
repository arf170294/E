/**
 * RUNTIME SAFETY SYSTEMS
 * Connects sandbox isolation layers, system rollback execution,
 * quarantine containment, and session replay snapshots.
 */

import { SandboxHardeningSystem } from '../../../sandbox/sandboxHardening';
import { RuntimeMemoryStabilizer } from '../../operational-memory/runtimeMemoryStabilizer';
import { ExtensibleAgentRegistry } from '../../../agents/diagnostics/agentRegistry';
import { AgentLifecycleManager } from '../../../agents/runtime/lifecycle-manager/lifecycleManager';

export interface SafetyStatusReport {
  sandboxIsolateActive: boolean;
  blockedFileMutationsCount: number;
  quarantinedAgentIds: string[];
  totalSnapshotsPruned: number;
  lastRollbackTimestamp: string;
}

export class RuntimeSafetyManager {
  private static instance: RuntimeSafetyManager;
  private sandboxHardening = SandboxHardeningSystem.getInstance();
  private memoryStabilizer = RuntimeMemoryStabilizer.getInstance();
  private agentRegistry = ExtensibleAgentRegistry.getInstance();
  
  private quarantinedAgents: Set<string> = new Set();
  private lastRollbackTime = '-';

  private constructor() {}

  static getInstance(): RuntimeSafetyManager {
    if (!RuntimeSafetyManager.instance) {
      RuntimeSafetyManager.instance = new RuntimeSafetyManager();
    }
    return RuntimeSafetyManager.instance;
  }

  getSafetyReport(): SafetyStatusReport {
    const sandboxState = this.sandboxHardening.getSandboxState('default-sandbox');
    const blockedCount = sandboxState ? sandboxState.blockedWriteAttempts.length : 0;
    const snapshotsCount = this.memoryStabilizer.getSnapshots().length;

    return {
      sandboxIsolateActive: true,
      blockedFileMutationsCount: blockedCount,
      quarantinedAgentIds: Array.from(this.quarantinedAgents),
      totalSnapshotsPruned: snapshotsCount,
      lastRollbackTimestamp: this.lastRollbackTime
    };
  }

  /**
   * Puts an agent in quarantine (isolating it from sending or receiving delegation requests).
   */
  isolateAgentToQuarantine(agentId: string): void {
    this.quarantinedAgents.add(agentId);
    
    // Mutate state in global agent registry to sandboxed
    const agents = this.agentRegistry.getAgents();
    const target = agents.find(a => a.id === agentId);
    if (target) {
      target.status = 'sandboxed';
      target.healthScore = Math.max(20, target.healthScore - 15);
    }
  }

  /**
   * Reclaims an agent from quarantine and returns it to active duty.
   */
  releaseAgentFromQuarantine(agentId: string): void {
    this.quarantinedAgents.delete(agentId);
    
    // Cycle hotboot via lifecycle manager to clear stale states
    AgentLifecycleManager.getInstance().bootAgent(agentId);
  }

  /**
   * Drops virtual workspace state and rebuilds clean sandboxing boundaries.
   */
  wipeAndResetSandboxSpace(): number {
    return this.sandboxHardening.performMemoryCleanup('default-sandbox');
  }

  /**
   * Performs an immediate rollback by loading a specific historic memory snapshot.
   */
  revertToReplaySnapshot(snapshotId: string): boolean {
    const res = this.memoryStabilizer.revertToSnapshot(snapshotId);
    if (res.success) {
      this.lastRollbackTime = new Date().toISOString();
      return true;
    }
    return false;
  }
}
