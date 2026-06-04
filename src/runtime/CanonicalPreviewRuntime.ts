/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { sandboxCommunicationBridge } from '../services/SandboxCommunicationBridge';

export interface PreviewEventLog {
  id: string;
  timestamp: number;
  type: 'log' | 'info' | 'warn' | 'error' | 'trace';
  message: string;
  source: 'sandbox' | 'reconstruction' | 'compiler' | 'runtime';
  details?: any;
}

export interface PreviewRuntimeState {
  currentUrl: string;
  isReady: boolean;
  appId: string | null;
  logs: PreviewEventLog[];
  hotReloadVersion: number;
  lastUpdated: number;
}

export type PreviewListener = (state: PreviewRuntimeState) => void;

class CanonicalPreviewRuntime {
  private static instance: CanonicalPreviewRuntime | null = null;
  private state: PreviewRuntimeState = {
    currentUrl: '',
    isReady: false,
    appId: null,
    logs: [],
    hotReloadVersion: 1,
    lastUpdated: Date.now(),
  };
  private listeners: Set<PreviewListener> = new Set();

  private constructor() {
    this.setupIframeMessaging();
  }

  public static getInstance(): CanonicalPreviewRuntime {
    if (!this.instance) {
      this.instance = new CanonicalPreviewRuntime();
    }
    return this.instance;
  }

  public getState(): PreviewRuntimeState {
    return { ...this.state };
  }

  public subscribe(listener: PreviewListener): () => void {
    this.listeners.add(listener);
    listener({ ...this.state });
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    const currentState = { ...this.state };
    this.listeners.forEach(listener => {
      try {
        listener(currentState);
      } catch (e) {
        console.error('[CanonicalPreviewRuntime] Listener error', e);
      }
    });
  }

  public loadPreviewUrl(url: string, appId?: string) {
    this.state = {
      ...this.state,
      currentUrl: url,
      appId: appId || this.state.appId,
      isReady: false,
      lastUpdated: Date.now(),
    };
    this.addLog({
      type: 'info',
      message: `Loading preview payload URL: ${url}`,
      source: 'runtime'
    });
    this.notify();
  }

  public markAsReady() {
    this.state = {
      ...this.state,
      isReady: true,
      lastUpdated: Date.now(),
    };
    this.addLog({
      type: 'info',
      message: 'Preview environment mounted successfully.',
      source: 'sandbox'
    });
    this.notify();
  }

  public triggerHotReload() {
    this.state = {
      ...this.state,
      hotReloadVersion: this.state.hotReloadVersion + 1,
      lastUpdated: Date.now(),
    };
    this.addLog({
      type: 'info',
      message: `Hot reloading runtime to environment revision v${this.state.hotReloadVersion}`,
      source: 'compiler'
    });
    this.notify();
  }

  public addLog(entry: Omit<PreviewEventLog, 'id' | 'timestamp'>) {
    const newLog: PreviewEventLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      timestamp: Date.now(),
      ...entry,
    };
    this.state = {
      ...this.state,
      logs: [...this.state.logs, newLog].slice(-200), // maintain maximum 200 log items
    };
    this.notify();
  }

  public clearLogs() {
    this.state = {
      ...this.state,
      logs: [],
    };
    this.notify();
  }

  private setupIframeMessaging() {
    if (typeof window === 'undefined') return;

    // Subscribed via secure sandboxed communication bridge
    sandboxCommunicationBridge.subscribe((msg) => {
      const { type, payload } = msg;

      if (type === 'SANDBOX_READY') {
        this.markAsReady();
      } else if (type === 'CONSOLE_LOG' && payload) {
        this.addLog({
          type: payload.level || 'log',
          message: payload.message || '',
          source: 'sandbox',
          details: payload.args
        });
      } else if (type === 'RUNTIME_EXCEPTION' && payload) {
        this.addLog({
          type: 'error',
          message: `Uncaught Exception: ${payload.message}`,
          source: 'sandbox',
          details: payload.stack
        });
      } else if (type === 'TRACE_STATE' && payload) {
        this.addLog({
          type: 'trace',
          message: `Trace point: ${payload.actionName} with payload: ${JSON.stringify(payload.data)}`,
          source: 'runtime',
          details: payload
        });
      }
    });

    console.log('[CanonicalPreviewRuntime] Unified message bindings integrated with secure SandboxCommunicationBridge');
  }


  /**
   * Dispatches interactive state event downward into the sandbox window
   */
  public dispatchActionToSandbox(iframeRef: HTMLIFrameElement | null, actionType: string, payload: any) {
    if (!iframeRef || !iframeRef.contentWindow) return;
    try {
      iframeRef.contentWindow.postMessage({
        source: 'edya-orchestrator',
        type: actionType,
        payload
      }, '*');
      this.addLog({
        type: 'info',
        message: `Dispatched action boundary state: ${actionType}`,
        source: 'runtime'
      });
    } catch (e: any) {
      this.addLog({
        type: 'warn',
        message: `Failed postMessage routing: ${e.message}`,
        source: 'runtime'
      });
    }
  }
}

export const previewRuntime = CanonicalPreviewRuntime.getInstance();
