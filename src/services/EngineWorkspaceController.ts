/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PersistenceService } from './persistenceService';
import { ExecutionStreamRegulator } from './ExecutionStreamRegulator';

export interface EngineWorkspaceState {
  activePanel: 'orchestration' | 'workforce' | 'mesh' | 'preview';
  splitLayout: 'equal' | 'code-heavy' | 'preview-heavy' | 'fullscreen-preview';
  previewVisible: boolean;
  codeWorkspaceSelectedFile: string | null;
  runtimeTraces: any[];
  orchestrationViewport: {
    zoom: number;
    panX: number;
    panY: number;
    selectedNodeId: string | null;
  };
}

const DEFAULT_STATE: EngineWorkspaceState = {
  activePanel: 'orchestration',
  splitLayout: 'equal',
  previewVisible: true,
  codeWorkspaceSelectedFile: null,
  runtimeTraces: [],
  orchestrationViewport: {
    zoom: 1,
    panX: 0,
    panY: 0,
    selectedNodeId: null,
  }
};

const STORAGE_KEY = 'edya_engine_workspace_state_v1';

export class EngineWorkspaceController {
  private static instance: EngineWorkspaceController | null = null;
  private state: EngineWorkspaceState = { ...DEFAULT_STATE };
  private listeners: Set<(state: EngineWorkspaceState) => void> = new Set();
  
  // Real-time stream regulator for active execution events
  private traceRegulator: ExecutionStreamRegulator<any>;

  private constructor() {
    this.restoreSession();
    this.traceRegulator = new ExecutionStreamRegulator<any>((batched) => {
      const nextTraces = [...batched, ...this.state.runtimeTraces].slice(0, 100);
      this.updateState({ runtimeTraces: nextTraces });
    }, 150, 40);
  }

  public static getInstance(): EngineWorkspaceController {
    if (!this.instance) {
      this.instance = new EngineWorkspaceController();
    }
    return this.instance;
  }

  public getState(): EngineWorkspaceState {
    return { ...this.state };
  }

  public updateState(updates: Partial<EngineWorkspaceState>) {
    this.state = {
      ...this.state,
      ...updates
    };
    this.saveSession();
    this.notify();
  }

  public updateViewport(updates: Partial<EngineWorkspaceState['orchestrationViewport']>) {
    this.state = {
      ...this.state,
      orchestrationViewport: {
        ...this.state.orchestrationViewport,
        ...updates
      }
    };
    this.saveSession();
    this.notify();
  }

  public subscribe(listener: (state: EngineWorkspaceState) => void): () => void {
    this.listeners.add(listener);
    // Emit initial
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
      } catch (err) {
        console.error('[EngineWorkspaceController] Error in listener', err);
      }
    });
  }

  private saveSession() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.warn('[EngineWorkspaceController] Failed to safe session to localStorage', e);
    }
  }

  private restoreSession() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        this.state = {
          ...DEFAULT_STATE,
          ...parsed
        };
      }
    } catch (e) {
      console.warn('[EngineWorkspaceController] Failed to restore session', e);
      this.state = { ...DEFAULT_STATE };
    }
  }

  public addRuntimeTrace(trace: any) {
    this.traceRegulator.enqueue(trace);
  }

  public clearTraces() {
    this.traceRegulator.clearQueue();
    this.updateState({ runtimeTraces: [] });
  }

  public resetToDefaults() {
    this.state = { ...DEFAULT_STATE };
    this.saveSession();
    this.notify();
  }
}

export const workspaceController = EngineWorkspaceController.getInstance();
