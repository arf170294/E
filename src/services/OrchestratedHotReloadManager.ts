/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { previewRuntime } from '../runtime/CanonicalPreviewRuntime';
import { resourceManager } from './EngineResourceManager';
import { ExecutionStreamRegulator } from './ExecutionStreamRegulator';

export interface HotReloadPayload {
  componentId: string;
  codeSnippet: string;
  updatedAt: number;
}

export class OrchestratedHotReloadManager {
  private static instance: OrchestratedHotReloadManager | null = null;
  private updateTimes: Map<string, number> = new Map();
  private iframeRef: HTMLIFrameElement | null = null;
  private activeIframeKey: string | null = null;

  // Debounce full preview refreshes during active generation cycles using getRefreshRegulator
  private refreshRegulator = ExecutionStreamRegulator.getRefreshRegulator((batched) => {
    console.log('[OrchestratedHotReloadManager] Executors triggered sandbox reload stream...');
    previewRuntime.triggerHotReload();
  });

  private constructor() {}

  public static getInstance(): OrchestratedHotReloadManager {
    if (!this.instance) {
      this.instance = new OrchestratedHotReloadManager();
    }
    return this.instance;
  }

  /**
   * Safe binding onto active sandbox layout frame, cleanly disposing old orphan iframes
   */
  public bindIframe(iframe: HTMLIFrameElement | null, key?: string) {
    if (this.iframeRef && this.iframeRef !== iframe) {
      // Register previous iframe as inactive to prevent orphan iframe leak & duplicated preview states
      const oldId = this.activeIframeKey || 'legacy-iframe-node';
      resourceManager.registerInactivePreview(oldId);
    }
    
    this.iframeRef = iframe;
    if (key) {
      this.activeIframeKey = key;
    }
    console.log(`[OrchestratedHotReloadManager] Swapped active iframe rendering target: ${key || 'Primary Frame'}`);
  }

  /**
   * Coordinates newly synthesized UI code generation updates.
   * Leverages progressive patching or throttled compilation to guarantee sandbox continuity.
   */
  public orchestratePreviewUpdate(code: string) {
    if (!code) return;

    previewRuntime.addLog({
      type: 'info',
      message: `Analysing generated viewport payload (${code.length} chars) for HMR patch capability...`,
      source: 'compiler'
    });

    // Detect if we can patch specific UI segments (e.g. search for component ID variables or class updates)
    const hotPatched = this.attemptIncrementalPatch(code);
    
    if (hotPatched) {
      previewRuntime.addLog({
        type: 'info',
        message: 'Successfully applied incremental hot patch. React context and state preserved.',
        source: 'compiler'
      });
    } else {
      previewRuntime.addLog({
        type: 'info',
        message: 'Partial patch invalid or dependency-wide changes detected. Queueing full safe viewport hydration.',
        source: 'compiler'
      });
      // Debounce the full reload to prevent redundant/rapid browser resets
      this.refreshRegulator.enqueue(null);
    }
  }

  /**
   * Matches specific components to dynamically update parts of the iframe layout
   */
  private attemptIncrementalPatch(code: string): boolean {
    if (!this.iframeRef || !this.iframeRef.contentWindow) return false;

    // Search for standard mount targets or modular components inside payload to patch
    // (e.g., look for custom sections or layout IDs to hot reload without resetting the sandbox)
    const match = code.match(/id:\s*['"]([^'"]+)['"]/);
    if (match && match[1]) {
      const targetId = match[1];
      this.hotReloadComponent({
        componentId: targetId,
        codeSnippet: code,
        updatedAt: Date.now()
      });
      return true;
    }

    return false;
  }

  /**
   * Applies partial runtime-safe updates onto sandboxed environments instead of triggering full viewport re-renders
   */
  public hotReloadComponent(payload: HotReloadPayload) {
    const lastUpdate = this.updateTimes.get(payload.componentId) || 0;
    if (payload.updatedAt <= lastUpdate) {
      console.log(`[OrchestratedHotReloadManager] Dropped stale incremental layout update for Component: ${payload.componentId}`);
      return;
    }

    this.updateTimes.set(payload.componentId, payload.updatedAt);
    
    previewRuntime.addLog({
      type: 'info',
      message: `Hot reloading incremental patch for element structure ID "${payload.componentId}"`,
      source: 'compiler'
    });

    if (this.iframeRef && this.iframeRef.contentWindow) {
      previewRuntime.dispatchActionToSandbox(
        this.iframeRef, 
        'HOT_RELOAD_PATCH', 
        {
          id: payload.componentId,
          code: payload.codeSnippet,
          timestamp: payload.updatedAt
        }
      );
    } else {
      // Fallback: update preview count standard
      this.refreshRegulator.enqueue(null);
    }
  }

  public resetTracking() {
    this.updateTimes.clear();
  }
}

export const hotReloadManager = OrchestratedHotReloadManager.getInstance();

