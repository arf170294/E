/**
 * EMERGENCY SYSTEM CONTROLS
 * Implements the master kill switch, orchestration pausing,
 * and immediate execution termination mechanics for the EDYA engine.
 */

export interface EmergencyControlsStatus {
  isOrchestrationPaused: boolean;
  masterKillSwitchTripped: boolean;
  emergencyStopEngaged: boolean;
  lastTripTimestamp: string;
}

export class EmergencySystemControls {
  private static instance: EmergencySystemControls;
  private isPaused = false;
  private isKillSwitched = false;
  private isEmergencyStopped = false;
  private lastTripTimestamp = '-';

  private constructor() {}

  static getInstance(): EmergencySystemControls {
    if (!EmergencySystemControls.instance) {
      EmergencySystemControls.instance = new EmergencySystemControls();
    }
    return EmergencySystemControls.instance;
  }

  getStatus(): EmergencyControlsStatus {
    return {
      isOrchestrationPaused: this.isPaused,
      masterKillSwitchTripped: this.isKillSwitched,
      emergencyStopEngaged: this.isEmergencyStopped,
      lastTripTimestamp: this.lastTripTimestamp
    };
  }

  /**
   * Toggles the pause state of agent dispatch queues.
   */
  setPauseState(paused: boolean): void {
    this.isPaused = paused;
    this.lastTripTimestamp = new Date().toISOString();
  }

  /**
   * Activates the emergency stop procedures: immediately pauses orchestration
   * and blocks any outstanding background worker processes.
   */
  engageEmergencyStop(): void {
    this.isEmergencyStopped = true;
    this.isPaused = true;
    this.lastTripTimestamp = new Date().toISOString();
  }

  /**
   * Resets the emergency stop state to resume default mode pipelines.
   */
  disengageEmergencyStop(): void {
    this.isEmergencyStopped = false;
    this.isPaused = false;
    this.lastTripTimestamp = new Date().toISOString();
  }

  /**
   * Master Kill Switch: halts all runtime capabilities and freezes sandbox.
   * Irreversible action per session.
   */
  tripMasterKillSwitch(): void {
    this.isKillSwitched = true;
    this.engageEmergencyStop();
  }

  /**
   * Resolves whether any active executor loop represents a violation of alive parameters.
   */
  assertActivePipelineAllowed(): { allowed: boolean; reason?: string } {
    if (this.isKillSwitched) {
      return { allowed: false, reason: 'CRITICAL SHUTDOWN: Master runtime kill switch has been tripped.' };
    }
    if (this.isEmergencyStopped) {
      return { allowed: false, reason: 'EMERGENCY STOP ENGAGED: Workspace thread dispatches are frozen.' };
    }
    if (this.isPaused) {
      return { allowed: false, reason: 'ORCHESTRATION PAUSED: Processing queue has been suspended.' };
    }
    return { allowed: true };
  }
}
