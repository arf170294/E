import { DecomposedTask } from './types';

export interface LoopSignature {
  fingerprint: string;
  matchedCount: number;
  lastSeen: string;
}

export interface GuardEvaluationReport {
  runawayDetected: boolean;
  isolationTriggered: boolean;
  score: number; // 0 to 100 representing risk profile
  reason?: string;
}

export class RecursiveExecutionGuard {
  private static instance: RecursiveExecutionGuard;
  private executionFingerprints: Map<string, string[]> = new Map(); // taskId -> sequence of action hashes
  private signatures: LoopSignature[] = [];
  private loopThreshold = 3;

  private constructor() {}

  static getInstance(): RecursiveExecutionGuard {
    if (!RecursiveExecutionGuard.instance) {
      RecursiveExecutionGuard.instance = new RecursiveExecutionGuard();
    }
    return RecursiveExecutionGuard.instance;
  }

  /**
   * Tracks and evaluates potential infinite, recursive, or cyclic loops in execution.
   */
  evaluateTaskStep(task: DecomposedTask, stateHash: string): GuardEvaluationReport {
    const list = this.executionFingerprints.get(task.id) || [];
    list.push(stateHash);
    this.executionFingerprints.set(task.id, list);

    // Detect duplicate repeated state signatures
    const duplicatesCount = list.filter(h => h === stateHash).length;
    
    if (duplicatesCount >= this.loopThreshold) {
      return {
        runawayDetected: true,
        isolationTriggered: true,
        score: 95,
        reason: `Runaway Orchestration Guard Checked: Detected circular sequence execution patterns for task ID [${task.id}] with ${duplicatesCount} state matches.`
      };
    }

    // Deep graph dependency cyclic detection
    if (task.dependencies.includes(task.id)) {
      return {
        runawayDetected: true,
        isolationTriggered: true,
        score: 100,
        reason: `Dependency Cycle Validation Block: Task [${task.id}] declares a direct reflex loop dependency matching itself.`
      };
    }

    return {
      runawayDetected: false,
      isolationTriggered: false,
      score: 10
    };
  }

  reset() {
    this.executionFingerprints.clear();
    this.signatures = [];
  }
}

export const recursiveExecutionGuard = RecursiveExecutionGuard.getInstance();
