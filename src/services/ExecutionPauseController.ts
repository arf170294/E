/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { autonomousExecutionOrchestrator } from './autonomousExecution/AutonomousExecutionOrchestrator';

export type ExecutionState = 'idle' | 'running' | 'paused' | 'checkpointed';

export class ExecutionPauseController {
  private static instance: ExecutionPauseController | null = null;
  private state: ExecutionState = 'idle';
  private checkpointedMemory: Record<string, any> = {};
  private listeners: Set<(state: ExecutionState) => void> = new Set();

  private constructor() {}

  public static getInstance(): ExecutionPauseController {
    if (!this.instance) {
      this.instance = new ExecutionPauseController();
    }
    return this.instance;
  }

  public getState(): ExecutionState {
    return this.state;
  }

  /**
   * Pauses active pipelines immediately, keeping current context untouched
   */
  public pauseExecution() {
    if (this.state !== 'running') {
      console.warn(`[ExecutionPauseController] Cannot pause execution from state: ${this.state}`);
      return;
    }
    this.state = 'paused';
    try {
      autonomousExecutionOrchestrator.suspendWorkflow();
    } catch (e) {
      console.warn('[ExecutionPauseController] Error calling suspendWorkflow on autonomousExecutionOrchestrator', e);
    }
    console.log('[ExecutionPauseController] Context paused. Current pipeline stream secured.');
    this.notify();
  }

  /**
   * Resumes paused sequence or loads checkpoint context to resume normal run patterns
   */
  public resumeExecution() {
    if (this.state !== 'paused' && this.state !== 'checkpointed' && this.state !== 'idle') {
      console.warn(`[ExecutionPauseController] Cannot resume execution from state: ${this.state}`);
      return;
    }
    this.state = 'running';
    try {
      autonomousExecutionOrchestrator.resumeWorkflow();
    } catch (e) {
      console.warn('[ExecutionPauseController] Error calling resumeWorkflow on autonomousExecutionOrchestrator', e);
    }
    console.log('[ExecutionPauseController] Pipeline orchestration resumed.');
    this.notify();
  }

  /**
   * Creates a live checkpoint freeze frame of current agent memories
   */
  public saveCheckpoint(memoryContext: Record<string, any>) {
    this.checkpointedMemory = { ...memoryContext };
    this.state = 'checkpointed';
    console.log('[ExecutionPauseController] Execution frozen. Checkpoint snapshot serialized.');
    this.notify();
  }

  public getCheckpointData(): Record<string, any> {
    return { ...this.checkpointedMemory };
  }

  public resetController() {
    this.state = 'idle';
    this.checkpointedMemory = {};
    this.notify();
  }

  public subscribe(listener: (state: ExecutionState) => void): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => {
      try {
        l(this.state);
      } catch (e) {
        console.error('[ExecutionPauseController] Listener error', e);
      }
    });
  }
}

export const pauseController = ExecutionPauseController.getInstance();
