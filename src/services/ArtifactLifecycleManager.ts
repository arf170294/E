/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GeneratedArtifact, sessionManager } from './EngineSessionManager';

export interface ArtifactRecoverySnapshot {
  id: string;
  timestamp: number;
  artifactsSnapshot: GeneratedArtifact[];
  label: string;
}

export class ArtifactLifecycleManager {
  private static instance: ArtifactLifecycleManager | null = null;
  private snapshots: ArtifactRecoverySnapshot[] = [];
  private retentionIntervalMs = 7 * 24 * 60 * 60 * 1000; // 7 days retention default

  private constructor() {}

  public static getInstance(): ArtifactLifecycleManager {
    if (!this.instance) {
      this.instance = new ArtifactLifecycleManager();
    }
    return this.instance;
  }

  /**
   * Captures the active current artifact build state as a recovery rollback target
   */
  public captureSnapshot(label: string) {
    const session = sessionManager.getSession();
    const snapshot: ArtifactRecoverySnapshot = {
      id: `snap-${Date.now()}`,
      timestamp: Date.now(),
      artifactsSnapshot: [...session.artifacts],
      label: label
    };

    this.snapshots.push(snapshot);
    console.log(`[ArtifactLifecycleManager] Recovery snapshot captured successfully: "${label}" (${session.artifacts.length} artifacts saved)`);
  }

  /**
   * Performs rollbacks onto previous structural state configurations
   */
  public rollbackToSnapshot(snapshotId: string) {
    const target = this.snapshots.find(s => s.id === snapshotId);
    if (!target) {
      throw new Error(`[ArtifactLifecycleManager] Rollback targeted snapshot not found: ${snapshotId}`);
    }

    sessionManager.updateSession({ artifacts: [...target.artifactsSnapshot] });
    console.log(`[ArtifactLifecycleManager] System rolled back onto snapshot configuration state: "${target.label}"`);
  }

  /**
   * Sweeps and enforces strict storage lifespans on obsolete items to optimize RAM footprints
   */
  public enforceRetentionPolicy() {
    const now = Date.now();
    const beforeLength = this.snapshots.length;
    this.snapshots = this.snapshots.filter(snap => {
      const isExpired = (now - snap.timestamp) > this.retentionIntervalMs;
      return !isExpired;
    });

    if (beforeLength !== this.snapshots.length) {
      console.log(`[ArtifactLifecycleManager] Garbage sweep completed. Expired ${beforeLength - this.snapshots.length} legacy recovery structures.`);
    }
  }

  public getSnapshots(): ArtifactRecoverySnapshot[] {
    return [...this.snapshots];
  }
}

export const artifactManager = ArtifactLifecycleManager.getInstance();
