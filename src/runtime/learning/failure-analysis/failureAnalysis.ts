/**
 * FAILURE ANALYSIS
 * Analyzes compiler errors, AST violations, QA benchmark drops,
 * namespace conflicts, and timeout regressions. Runs correlation analytics.
 */

export type FailureCategory = 'compile_error' | 'lint_violation' | 'qa_regression' | 'concurrency_collision' | 'timeout';

export interface FailureIncident {
  id: string;
  timestamp: number;
  category: FailureCategory;
  agentId: string;
  associatedModel: string;
  errorMessage: string;
  suggestedAction: string;
  resolved: boolean;
}

export class FailureAnalysisEngine {
  private static instance: FailureAnalysisEngine;
  private failures: FailureIncident[] = [];

  static getInstance(): FailureAnalysisEngine {
    if (!FailureAnalysisEngine.instance) {
      FailureAnalysisEngine.instance = new FailureAnalysisEngine();
      FailureAnalysisEngine.instance.populateSeedLogs();
    }
    return FailureAnalysisEngine.instance;
  }

  logFailure(incident: Omit<FailureIncident, 'id' | 'timestamp' | 'resolved'>): void {
    this.failures.unshift({
      ...incident,
      id: `incident-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      resolved: false
    });
    if (this.failures.length > 50) {
      this.failures.pop();
    }
  }

  getFailures(): FailureIncident[] {
    return this.failures;
  }

  resolveIncident(id: string): void {
    const found = this.failures.find(f => f.id === id);
    if (found) {
      found.resolved = true;
    }
  }

  getAssociatedFailureCount(agentId: string): number {
    return this.failures.filter(f => f.agentId === agentId).length;
  }

  private populateSeedLogs(): void {
    this.failures.push({
      id: "incident-seed-1",
      timestamp: Date.now() - 3600000,
      category: 'lint_violation',
      agentId: 'frontend-agent',
      associatedModel: 'gemma-2-9b-it',
      errorMessage: 'Type any detected under ironclad validation criteria.',
      suggestedAction: 'Route to critical reasoning llama-3.3-70b model.',
      resolved: true
    });
  }
}
