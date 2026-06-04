/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface GeneratedArtifact {
  id: string;
  path: string;
  code: string;
  language: string;
  timestamp: number;
}

export interface EngineSession {
  sessionId: string;
  createdAt: number;
  lastActiveAt: number;
  activeOrchestrationId: string | null;
  history: string[]; // array of user prompt inputs
  artifacts: GeneratedArtifact[];
  runtimeMemory: Record<string, any>;
  previewUrl: string | null;
}

const STORAGE_SESSION_KEY = 'edya_engine_session_active_v1';

export class EngineSessionManager {
  private static instance: EngineSessionManager | null = null;
  private currentSession: EngineSession;
  private listeners: Set<(session: EngineSession) => void> = new Set();

  private constructor() {
    this.currentSession = this.loadOrCreateSession();
  }

  public static getInstance(): EngineSessionManager {
    if (!this.instance) {
      this.instance = new EngineSessionManager();
    }
    return this.instance;
  }

  public getSession(): EngineSession {
    return { ...this.currentSession };
  }

  public updateSession(updates: Partial<EngineSession>) {
    this.currentSession = {
      ...this.currentSession,
      ...updates,
      lastActiveAt: Date.now(),
    };
    this.saveSession();
    this.notify();
  }

  public addArtifact(path: string, code: string, language: string) {
    const newArt: GeneratedArtifact = {
      id: `art-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      path,
      code,
      language,
      timestamp: Date.now(),
    };
    const nextArtifacts = [...this.currentSession.artifacts.filter(a => a.path !== path), newArt];
    this.updateSession({ artifacts: nextArtifacts });
  }

  public addPromptToHistory(prompt: string) {
    const nextHistory = [...this.currentSession.history, prompt].slice(-50); // Keep last 50 prompts
    this.updateSession({ history: nextHistory });
  }

  public setRuntimeMemoryValue(key: string, value: any) {
    this.updateSession({
      runtimeMemory: {
        ...this.currentSession.runtimeMemory,
        [key]: value,
      }
    });
  }

  public clearSession() {
    this.currentSession = this.createNewSession();
    this.saveSession();
    this.notify();
  }

  public subscribe(listener: (session: EngineSession) => void): () => void {
    this.listeners.add(listener);
    listener({ ...this.currentSession });
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    const sessionCopy = { ...this.currentSession };
    this.listeners.forEach(listener => {
      try {
        listener(sessionCopy);
      } catch (e) {
        console.error('[EngineSessionManager] Listener error', e);
      }
    });
  }

  private loadOrCreateSession(): EngineSession {
    try {
      const stored = localStorage.getItem(STORAGE_SESSION_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed === 'object' && parsed.sessionId) {
          return parsed as EngineSession;
        }
      }
    } catch (e) {
      console.warn('[EngineSessionManager] Failed to read active session from localStorage.', e);
    }
    return this.createNewSession();
  }

  private createNewSession(): EngineSession {
    return {
      sessionId: `session-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      createdAt: Date.now(),
      lastActiveAt: Date.now(),
      activeOrchestrationId: null,
      history: [],
      artifacts: [],
      runtimeMemory: {},
      previewUrl: null,
    };
  }

  private saveSession() {
    try {
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(this.currentSession));
    } catch (e) {
      console.warn('[EngineSessionManager] Failed to write active session to localStorage', e);
    }
  }
}

export const sessionManager = EngineSessionManager.getInstance();
