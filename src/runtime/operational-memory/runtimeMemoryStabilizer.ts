/**
 * OPERATIONAL SYSTEM MEMORY STABILIZER
 * Implements high-fidelity state tracking, context retention snapshotting,
 * cross-agent blackboard sharing, and state rollback replays.
 */

import { SharedRuntimeContext, TaskDelegationContract } from '../../agents/sharedContext';

export interface MemorySnapshot {
  snapshotId: string;
  timestamp: string;
  contextState: SharedRuntimeContext;
  delegations: TaskDelegationContract[];
  description: string;
}

export class RuntimeMemoryStabilizer {
  private static instance: RuntimeMemoryStabilizer;
  private snapshots: MemorySnapshot[] = [];
  private sharedBlackboard: Map<string, any> = new Map();
  private multiStepContinuityState: Record<string, { currentStep: number; totalSteps: number; resultsHistory: any[] }> = {};

  private constructor() {}

  static getInstance(): RuntimeMemoryStabilizer {
    if (!RuntimeMemoryStabilizer.instance) {
      RuntimeMemoryStabilizer.instance = new RuntimeMemoryStabilizer();
    }
    return RuntimeMemoryStabilizer.instance;
  }

  getSnapshots(): MemorySnapshot[] {
    return this.snapshots;
  }

  /**
   * multi-step continuity: tracks steps and state history of multi-step chains.
   */
  startMultiStepChain(chainId: string, totalSteps: number): void {
    this.multiStepContinuityState[chainId] = {
      currentStep: 1,
      totalSteps,
      resultsHistory: []
    };
  }

  recordStepCompletion(chainId: string, stepResult: any): void {
    const chain = this.multiStepContinuityState[chainId];
    if (chain) {
      chain.resultsHistory.push(stepResult);
      chain.currentStep = Math.min(chain.totalSteps, chain.currentStep + 1);
    }
  }

  getChainState(chainId: string) {
    return this.multiStepContinuityState[chainId];
  }

  /**
   * Blackboard memory sharing across workforce agents.
   */
  writeToBlackboard(key: string, value: any): void {
    this.sharedBlackboard.set(key, value);
  }

  readFromBlackboard<T = any>(key: string): T | undefined {
    return this.sharedBlackboard.get(key) as T;
  }

  /**
   * Snapshot-based state preservation. Supports runtime rollback memory.
   */
  createReplaySnapshot(description: string, currentContext: SharedRuntimeContext, currentDelegations: TaskDelegationContract[]): MemorySnapshot {
    const newSnapshot: MemorySnapshot = {
      snapshotId: `snap-${Date.now()}-${Math.round(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      // Performs structural clone to prevent active reference bypasses
      contextState: JSON.parse(JSON.stringify(currentContext)),
      delegations: JSON.parse(JSON.stringify(currentDelegations)),
      description
    };

    this.snapshots.unshift(newSnapshot);
    if (this.snapshots.length > 20) {
      this.snapshots.pop(); // Cap memory bounds
    }

    return newSnapshot;
  }

  /**
   * Recovers system states to a target snapshot (rollback memory).
   */
  revertToSnapshot(snapshotId: string): { success: boolean; context?: SharedRuntimeContext; delegations?: TaskDelegationContract[] } {
    const found = this.snapshots.find(s => s.snapshotId === snapshotId);
    if (!found) {
      return { success: false };
    }

    return {
      success: true,
      context: JSON.parse(JSON.stringify(found.contextState)),
      delegations: JSON.parse(JSON.stringify(found.delegations))
    };
  }
}
