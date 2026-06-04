/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { EngineSession, sessionManager } from './EngineSessionManager';
import { previewRuntime } from '../runtime/CanonicalPreviewRuntime';
import { workspaceController } from './EngineWorkspaceController';

export class SessionIsolationBoundary {
  private static activeBoundaries: Map<string, SessionIsolationBoundary> = new Map();
  private sessionId: string;
  private runtimeMemory: Record<string, any> = {};
  private sandboxAuthorityId: string;

  private constructor(sessionId: string) {
    this.sessionId = sessionId;
    this.sandboxAuthorityId = `sb-origin-${sessionId.substring(0, 10)}`;
  }

  public static getBoundaryForSession(sessionId: string): SessionIsolationBoundary {
    let boundary = this.activeBoundaries.get(sessionId);
    if (!boundary) {
      boundary = new SessionIsolationBoundary(sessionId);
      this.activeBoundaries.set(sessionId, boundary);
    }
    return boundary;
  }

  /**
   * Initializes pristine, sandboxed state structures isolation, eliminating dual write leaks
   */
  public enforcesBoundarySeal(session: EngineSession) {
    // Sync isolation bounds to controller to flush cross contamination artifacts
    if (session.sessionId !== this.sessionId) {
      throw new Error('[SessionIsolationBoundary] Out of bounds state synchronisation attempted.');
    }

    // Isolate workspace selections
    workspaceController.updateState({
      codeWorkspaceSelectedFile: null,
      runtimeTraces: []
    });

    // Reset iframe sandbox configurations safely
    previewRuntime.clearLogs();
    
    console.log(`[SessionIsolationBoundary] Sealed environment for session boundary: ${this.sessionId} (Orig: ${this.sandboxAuthorityId})`);
  }

  public setMemoryVariable(key: string, val: any) {
    this.runtimeMemory[key] = val;
    sessionManager.setRuntimeMemoryValue(key, val);
  }

  public getMemoryVariable(key: string): any {
    return this.runtimeMemory[key];
  }

  public purgeSessionLogs() {
    this.runtimeMemory = {};
    console.log(`[SessionIsolationBoundary] Flushed persistent isolation boundary context: ${this.sessionId}`);
  }
}
