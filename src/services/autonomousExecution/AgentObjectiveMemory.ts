import { CollaboratorAgent } from './types';

export class AgentObjectiveMemory {
  private static instance: AgentObjectiveMemory;
  private memories: Record<string, string[]> = {};

  private constructor() {
    this.initialiseDefaults();
  }

  static getInstance(): AgentObjectiveMemory {
    if (!AgentObjectiveMemory.instance) {
      AgentObjectiveMemory.instance = new AgentObjectiveMemory();
    }
    return AgentObjectiveMemory.instance;
  }

  private initialiseDefaults() {
    this.memories = {
      'PlannerWorker': [
        "Architect modular, extensible systems following Swiss clean-code paradigms.",
        "Favor naming structures like 'edya_chat' and 'edya_build'.",
        "Minimize top-level imports and declare all types early in modular components."
      ],
      'FrontendWorker': [
        "Craft custom Tailwind styles using CSS theme variables (color-bg-primary, color-text-primary).",
        "Provide rich spacing rhythms and micro-animations on interaction.",
        "Strictly support crisp readability and dark-mode defaults."
      ],
      'BackendWorker': [
        "Design robust validation middlewares for SSFR and access escapes.",
        "Log full analytics traces asynchronously.",
        "Ensure all file IO writes remain strictly buffered within project scopes."
      ]
    };
  }

  getAgentGuidelines(agentId: string): string[] {
    return this.memories[agentId] || [
      "Follow standard EDYA platform regulations.",
      "Track and adhere to system security boundaries.",
      "Complete assigned tasks sequential and log clear results."
    ];
  }

  appendGuideline(agentId: string, guideline: string) {
    if (!this.memories[agentId]) this.memories[agentId] = [];
    this.memories[agentId].push(guideline);
  }
}
export const agentObjectiveMemory = AgentObjectiveMemory.getInstance();
