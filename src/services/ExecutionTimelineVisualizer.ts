/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TimelinePhase } from '../components/engine/ExecutionTimelineVisualizer';

export class ExecutionTimelineController {
  private static instance: ExecutionTimelineController | null = null;
  private currentPhases: TimelinePhase[] = [];
  private listeners: Set<(phases: TimelinePhase[]) => void> = new Set();

  private constructor() {}

  public static getInstance(): ExecutionTimelineController {
    if (!this.instance) {
      this.instance = new ExecutionTimelineController();
    }
    return this.instance;
  }

  public getPhases(): TimelinePhase[] {
    return [...this.currentPhases];
  }

  /**
   * Registers a brand new lifecycle phase trace onto the active visualizer timeline
   */
  public addPhase(phase: Omit<TimelinePhase, 'id' | 'timestamp'>) {
    const newPhase: TimelinePhase = {
      id: `phase-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toLocaleTimeString(),
      ...phase
    };
    this.currentPhases = [...this.currentPhases, newPhase].slice(-50); // limit to last 50 phases
    this.notify();
  }

  /**
   * Safe status update of a existing phase
   */
  public updatePhaseStatus(phaseId: string, status: TimelinePhase['status'], durationMs?: number) {
    this.currentPhases = this.currentPhases.map(p => {
      if (p.id === phaseId) {
        return { ...p, status, durationMs: durationMs || p.durationMs };
      }
      return p;
    });
    this.notify();
  }

  public clearTimeline() {
    this.currentPhases = [];
    this.notify();
  }

  public subscribe(listener: (phases: TimelinePhase[]) => void): () => void {
    this.listeners.add(listener);
    listener([...this.currentPhases]);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    const copy = [...this.currentPhases];
    this.listeners.forEach(l => {
      try {
        l(copy);
      } catch (e) {
        console.error('[ExecutionTimelineController] Listener error', e);
      }
    });
  }
}

export const timelineController = ExecutionTimelineController.getInstance();
