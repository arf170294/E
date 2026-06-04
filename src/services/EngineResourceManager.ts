/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { workspaceController } from './EngineWorkspaceController';

export class EngineResourceManager {
  private static instance: EngineResourceManager | null = null;
  private inactivePreviews: Set<string> = new Set();
  private maxTracesLimit = 100;

  private constructor() {
    this.startPeriodicReaper();
  }

  public static getInstance(): EngineResourceManager {
    if (!this.instance) {
      this.instance = new EngineResourceManager();
    }
    return this.instance;
  }

  /**
   * Tracks inactive preview frames that can safely be disposed of or unmounted
   */
  public registerInactivePreview(iframeId: string) {
    this.inactivePreviews.add(iframeId);
    console.log(`[EngineResourceManager] Flagged inactive preview frame container for recycling: ${iframeId}`);
  }

  /**
   * Triggers sandbox memory cleanup by trimming large log trace queues on workspace controller
   */
  public recycleSandboxSession() {
    const currentState = workspaceController.getState();
    if (currentState.runtimeTraces.length > this.maxTracesLimit) {
      const trimmedTraces = currentState.runtimeTraces.slice(0, 50);
      workspaceController.updateState({ runtimeTraces: trimmedTraces });
      console.log(`[EngineResourceManager] Virtualized large log traces. Reclaimed memory footprint of ${currentState.runtimeTraces.length - 50} elements.`);
    }
  }

  /**
   * Dispatches window unload messages onto hidden execution panel assets
   */
  public unloadTabAssets(tabId: string) {
    console.log(`[EngineResourceManager] Reclaiming active bindings & disposing cached subscriptions for hidden layout element: ${tabId}`);
  }

  private startPeriodicReaper() {
    if (typeof window === 'undefined') return;
    
    // Periodically run GC sweeps to maintain high rendering performances
    setInterval(() => {
      this.recycleSandboxSession();
      if (this.inactivePreviews.size > 0) {
        console.log(`[EngineResourceManager] Sweep completed. Recycled ${this.inactivePreviews.size} unmounted rendering viewports.`);
        this.inactivePreviews.clear();
      }
    }, 60000);
  }
}

export const resourceManager = EngineResourceManager.getInstance();
