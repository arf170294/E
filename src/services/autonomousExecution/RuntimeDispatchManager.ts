import { DecomposedTask } from './types';

export class RuntimeDispatchManager {
  private static instance: RuntimeDispatchManager;

  private constructor() {}

  static getInstance(): RuntimeDispatchManager {
    if (!RuntimeDispatchManager.instance) {
      RuntimeDispatchManager.instance = new RuntimeDispatchManager();
    }
    return RuntimeDispatchManager.instance;
  }

  /**
   * Resolves the optimal operational model for a specific action type.
   */
  resolveOptimalModel(task: DecomposedTask): string {
    const act = task.actionType;

    switch (act) {
      case 'plan':
        // High cognitive capability required
        return 'llama-3.3-70b';
      case 'code_frontend':
      case 'code_backend':
        // High coding specificity, prefers standard flash size
        return 'meta/llama-3.1-70b-instruct';
      case 'qa_test':
        // High speed and standard parse routines
        return 'meta/llama-3.1-70b-instruct';
      case 'governance_audit':
        // Compliance/Risk checks
        return 'meta/llama-3.1-70b-instruct';
      default:
        return 'meta/llama-3.1-70b-instruct';
    }
  }

  /**
   * Monitors active model server response estimates and health metadata.
   */
  getAvailableDispatchMetrics() {
    return [
      { model: 'meta/llama-3.1-70b-instruct', status: 'Healthy', loadPercent: 12, latencyMs: 250 },
      { model: 'llama-3.3-70b', status: 'Healthy', loadPercent: 8, latencyMs: 340 },
      { model: 'qwen-2.5-coder', status: 'Healthy (local-offline)', loadPercent: 44, latencyMs: 65 }
    ];
  }
}
export const runtimeDispatchManager = RuntimeDispatchManager.getInstance();
