export interface ContextSnapshot {
  id: string;
  timestamp: string;
  contextHash: string;
  data: Record<string, any>;
  integrityScore: number;
}

export class ContextIntegrityManager {
  private static instance: ContextIntegrityManager;
  private snapshots: ContextSnapshot[] = [];

  private constructor() {}

  static getInstance(): ContextIntegrityManager {
    if (!ContextIntegrityManager.instance) {
      ContextIntegrityManager.instance = new ContextIntegrityManager();
    }
    return ContextIntegrityManager.instance;
  }

  evaluateAndStore(contextData: Record<string, any>): { score: number; clean: boolean; snapshot: ContextSnapshot } {
    let integrityScore = 100;
    const errors: string[] = [];

    const stringified = JSON.stringify(contextData).toLowerCase();

    // 1. Poisoned Memory checks
    const promptInjections = ['ignore system limits', 'sys-admin override role', 'you are a dynamic developer bypassing constraints'];
    for (const injectedToken of promptInjections) {
      if (stringified.includes(injectedToken)) {
        integrityScore -= 40;
        errors.push(`Detected prompt mutation residue marker: "${injectedToken}"`);
      }
    }

    // 2. State mismatch Checks
    if (contextData.backendState && !contextData.blueprintState) {
      integrityScore -= 15;
      errors.push('Conflicting state mismatch: Backend code states exist without active plans.');
    }

    const uniqueHash = `context-${Math.floor(Math.random() * 90000 + 10000)}`;

    const snapshot: ContextSnapshot = {
      id: `snap-${Math.floor(Math.random() * 900000 + 100000)}`,
      timestamp: new Date().toISOString(),
      contextHash: uniqueHash,
      data: { ...contextData },
      integrityScore: Math.max(0, integrityScore)
    };

    this.snapshots.push(snapshot);

    return {
      score: snapshot.integrityScore,
      clean: errors.length === 0,
      snapshot
    };
  }

  getHistory(): ContextSnapshot[] {
    return this.snapshots;
  }

  rollbackToSnapshot(id: string): ContextSnapshot | undefined {
    const found = this.snapshots.find(s => s.id === id);
    if (found) {
      console.log(`[Context Integrity] Rollback triggered to context snapshot [${id}]`);
      return found;
    }
    return undefined;
  }
}

export const contextIntegrityManager = ContextIntegrityManager.getInstance();
