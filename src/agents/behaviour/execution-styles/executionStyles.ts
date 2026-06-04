/**
 * AGENT EXECUTION PERSONALITIES
 * Tailors fine-grained execution personalities such as:
 * - conservative planner
 * - fast frontend generator
 * - strict QA validator
 * - optimisation-heavy synthesis
 */

export interface ExecutionPersonality {
  agentId: string;
  styleName: string;
  bias: 'cautious' | 'accelerated' | 'rigorous' | 'optimisation-dense';
  tokenPacingFactor: number;
}

export const EXECUTION_PERSONALITIES: Record<string, ExecutionPersonality> = {
  'planner-agent': {
    agentId: 'planner-agent',
    styleName: 'conservative-planner',
    bias: 'cautious',
    tokenPacingFactor: 1.2
  },
  'frontend-agent': {
    agentId: 'frontend-agent',
    styleName: 'fast-frontend-generator',
    bias: 'accelerated',
    tokenPacingFactor: 0.8
  },
  'backend-agent': {
    agentId: 'backend-agent',
    styleName: 'secure-logic-architect',
    bias: 'rigorous',
    tokenPacingFactor: 1.1
  },
  'database-agent': {
    agentId: 'database-agent',
    styleName: 'cautious-schema-validator',
    bias: 'cautious',
    tokenPacingFactor: 1.3
  },
  'qa-agent': {
    agentId: 'qa-agent',
    styleName: 'strict-qa-validator',
    bias: 'rigorous',
    tokenPacingFactor: 1.4
  },
  'synthesis-agent': {
    agentId: 'synthesis-agent',
    styleName: 'optimisation-heavy-synthesis',
    bias: 'optimisation-dense',
    tokenPacingFactor: 0.95
  }
};

export class ExecutionStyleRegistry {
  private static instance: ExecutionStyleRegistry;
  private currentStyles = new Map<string, ExecutionPersonality>(
    Object.entries(EXECUTION_PERSONALITIES)
  );

  static getInstance(): ExecutionStyleRegistry {
    if (!ExecutionStyleRegistry.instance) {
      ExecutionStyleRegistry.instance = new ExecutionStyleRegistry();
    }
    return ExecutionStyleRegistry.instance;
  }

  getStyle(agentId: string): ExecutionPersonality | undefined {
    return this.currentStyles.get(agentId);
  }

  setStyle(agentId: string, personality: ExecutionPersonality): void {
    this.currentStyles.set(agentId, personality);
  }

  getAllStyles(): ExecutionPersonality[] {
    return Array.from(this.currentStyles.values());
  }
}
