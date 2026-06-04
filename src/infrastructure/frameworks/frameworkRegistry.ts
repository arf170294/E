/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AIActionFramework {
  id: string;
  name: string;
  type: 'agentic' | 'pipeline' | 'evaluation' | 'compiling';
  status: 'active' | 'installed' | 'available' | 'deprecated';
  supportedModels: string[];
  maxAgentConcurrency: number;
  features: string[];
}

export class FrameworkRegistry {
  private static instance: FrameworkRegistry;
  private frameworks: AIActionFramework[] = [];

  private constructor() {
    this.initializeFrameworks();
  }

  static getInstance(): FrameworkRegistry {
    if (!this.instance) {
      this.instance = new FrameworkRegistry();
    }
    return this.instance;
  }

  private initializeFrameworks() {
    this.frameworks.push({
      id: 'framework-langgraph',
      name: 'LangGraph (Agentic state cycles)',
      type: 'agentic',
      status: 'active',
      supportedModels: ['Meta Llama-3-70B', 'Mistral Large 2 (NIM)'],
      maxAgentConcurrency: 16,
      features: ['Long-term checkpoint storage', 'Arbitrary state updates', 'Feedback validation loops']
    });

    this.frameworks.push({
      id: 'framework-crewai',
      name: 'CrewAI (Role-based orchestration)',
      type: 'agentic',
      status: 'installed',
      supportedModels: ['Meta Llama-3-70B', 'Qwen-2.5-Coder-7B GGUF'],
      maxAgentConcurrency: 8,
      features: ['Hierarchical task scheduling', 'Memory-backed tools', 'Local custom agent definition']
    });

    this.frameworks.push({
      id: 'framework-autogen',
      name: 'Microsoft AutoGen (Conversational framework)',
      type: 'agentic',
      status: 'available',
      supportedModels: ['Meta Llama-3-70B'],
      maxAgentConcurrency: 32,
      features: ['Multi-agent conversational chats', 'Autonomous file sandbox execution', 'Llama-NIM pipeline']
    });

    this.frameworks.push({
      id: 'framework-dspy',
      name: 'Stanford DSPy (Programmatic prompt compile)',
      type: 'compiling',
      status: 'available',
      supportedModels: ['Mistral Large 2 (NIM)', 'Qwen-2.5-Coder-7B GGUF'],
      maxAgentConcurrency: 1,
      features: ['Bootstrapping prompt generators', 'Zero-shot pipeline optimisation', 'Automatic assertions']
    });

    this.frameworks.push({
      id: 'framework-langchain',
      name: 'LangChain Orchestrator Express',
      type: 'pipeline',
      status: 'active',
      supportedModels: ['Meta Llama-3-70B', 'Mistral Large 2 (NIM)', 'Llama-3-8B GGUF Spec'],
      maxAgentConcurrency: 8,
      features: ['Output parser bindings', 'Stream token routing', 'Universal model routing middleware']
    });
  }

  getFrameworks(): AIActionFramework[] {
    return this.frameworks;
  }

  toggleFrameworkStatus(id: string) {
    const f = this.frameworks.find(fw => fw.id === id);
    if (f) {
      if (f.status === 'active') f.status = 'installed';
      else if (f.status === 'installed') f.status = 'available';
      else if (f.status === 'available') f.status = 'active';
    }
  }
}
