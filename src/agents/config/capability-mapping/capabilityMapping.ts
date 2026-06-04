/**
 * AGENT CAPABILITY MAPPING SYSTEM
 * Resolves specific task strings to the proper agent handler
 * based on the registered competencies and skills.
 */

export interface CapabilityRule {
  capabilityId: string;
  name: string;
  associatedAgentId: string;
  competencyKeywords: string[];
}

export class CapabilityMappingSystem {
  private static instance: CapabilityMappingSystem;
  private mappings: CapabilityRule[] = [];

  private constructor() {
    this.bootstrapMappings();
  }

  static getInstance(): CapabilityMappingSystem {
    if (!CapabilityMappingSystem.instance) {
      CapabilityMappingSystem.instance = new CapabilityMappingSystem();
    }
    return CapabilityMappingSystem.instance;
  }

  private bootstrapMappings() {
    this.mappings = [
      {
        capabilityId: 'cap-schema-validation',
        name: 'Validate Sandbox Schema Structure',
        associatedAgentId: 'validation-agent',
        competencyKeywords: ['schema', 'validate', 'types', 'sandbox', 'firestore', 'blueprint']
      },
      {
        capabilityId: 'cap-bundle-shaking',
        name: 'Vite Compilation and Tree Shaking Check',
        associatedAgentId: 'synthesis-agent',
        competencyKeywords: ['compile', 'bundle', 'vite', 'esbuild', 'packaging', 'shaking']
      },
      {
        capabilityId: 'cap-theme-generation',
        name: 'Tailwind Component Theming',
        associatedAgentId: 'frontend-agent',
        competencyKeywords: ['tailwind', 'css', 'layout', 'ux', 'colours', 'jsx', 'component']
      },
      {
        capabilityId: 'cap-endpoint-building',
        name: 'API Route Binding & Express Middleware setup',
        associatedAgentId: 'backend-agent',
        competencyKeywords: ['endpoint', 'routing', 'express', 'api', 'gateway', 'middleware']
      },
      {
        capabilityId: 'cap-policy-evaluation',
        name: 'Regulatory Veto Decisioning',
        associatedAgentId: 'governance-agent',
        competencyKeywords: ['compliance', 'veto', 'override', 'governance', 'policy', 'escort']
      }
    ];
  }

  getMappings(): CapabilityRule[] {
    return this.mappings;
  }

  /**
   * Matches task terms to the most competent agent provider.
   */
  lookupCompetetentAgent(taskDescription: string): string | undefined {
    const desc = taskDescription.toLowerCase();
    
    // Find matching rule with highest keyword overlap
    let bestAgentId: string | undefined = undefined;
    let highestScore = 0;

    for (const rule of this.mappings) {
      let score = 0;
      for (const keyword of rule.competencyKeywords) {
        if (desc.includes(keyword)) {
          score++;
        }
      }

      if (score > highestScore) {
        highestScore = score;
        bestAgentId = rule.associatedAgentId;
      }
    }

    // Default fallback if no tag matches
    return bestAgentId || 'planner-agent';
  }
}
