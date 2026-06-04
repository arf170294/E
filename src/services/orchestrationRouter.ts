import { AgentType, AgentInfo, AutonomousTask } from '../types/engine';

// Define the Prompt Strategy Mode types
export type PromptStrategyMode = 'conversational' | 'ai_engineering';
export type EngineExecutionMode = 'guided' | 'autonomous';

export interface OrchestrationRoutingConfig {
  executionMode: EngineExecutionMode;
  promptStrategy: PromptStrategyMode;
}

export interface RouterDecision {
  tasks: AutonomousTask[];
  orchestrationFlow: string;
  executionOrder: 'sequential' | 'parallel' | 'hybrid';
  participatingAgents: AgentType[];
  planningDepth: 'lightweight' | 'structured' | 'deep';
  communicationStyle: 'conversational' | 'dense_technical' | 'guided-collab' | 'goal-driven';
}

// Global Registry of all currently registered and available Agents
// This list is dynamically evaluated, making it easily extensible for future agents!
export const COMPREHENSIVE_AGENTS_REGISTRY: Record<AgentType, AgentInfo & { capabilities: string[]; keywords: string[] }> = {
  'Design': {
    type: 'Design',
    name: 'Design Agent',
    avatar: '🎨',
    role: 'UI/UX & Layout Aesthetics',
    capabilities: ['theming', 'layouts', 'css', 'tailwind', 'components', 'responsive'],
    keywords: ['style', 'theme', 'colour', 'background', 'layout', 'css', 'tailwind', 'font', 'padding', 'margin', 'ui', 'ux']
  },
  'Interactive Runtime': {
    type: 'Interactive Runtime',
    name: 'Runtime Agent',
    avatar: '⚡',
    role: 'State Simulation & Interactivity',
    keywords: ['state', 'interactive', 'click', 'event', 'handler', 'button', 'input', 'toast', 'notification', 'modal', 'popup', 'dialog'],
    capabilities: ['state-management', 'events', 'mock-interacts']
  },
  'Visualization': {
    type: 'Visualization',
    name: 'Viz Expert',
    avatar: '📊',
    role: 'D3 & Recharts Integration',
    keywords: ['chart', 'graph', 'visualization', 'd3', 'recharts', 'svg', 'metric', 'trends', 'bar', 'line', 'pie', 'area'],
    capabilities: ['charts', 'metrics', 'svg-generator']
  },
  'Runtime': {
    type: 'Runtime',
    name: 'Compute Agent',
    avatar: '⚙️',
    role: 'Logical Execution & APIs',
    keywords: ['api', 'fetch', 'endpoint', 'json', 'data', 'rest', 'query', 'mock', 'websocket', 'realtime'],
    capabilities: ['logical-pipelines', 'apis', 'calculations']
  },
  'Governance': {
    type: 'Governance',
    name: 'Guard Agent',
    avatar: '🛡️',
    role: 'Security & Policy Sanity',
    keywords: ['security', 'rbac', 'governance', 'policy', 'moderation', 'guardrail', 'decrypt', 'encrypt', 'audit', 'compliance'],
    capabilities: ['compliance-checks', 'rbac-enforcement', 'safety-guard']
  },
  'Deployment': {
    type: 'Deployment',
    name: 'Deploy Agent',
    avatar: '🚀',
    role: 'Containerisation & DNS',
    keywords: ['deploy', 'build', 'publish', 'container', 'host', 'dns', 'url', 'production', 'release', 'compile'],
    capabilities: ['ci-cd', 'build-bundle', 'deployment-matrix']
  },
  'Spreadsheet': {
    type: 'Spreadsheet',
    name: 'Sheets Agent',
    avatar: '🧮',
    role: 'Data Layout & Ledgering',
    keywords: ['spreadsheet', 'sheets', 'excel', 'csv', 'ledger', 'formula', 'cell', 'row', 'column', 'tabular', 'calculation'],
    capabilities: ['formulas', 'tabular-computation', 'ledgers']
  },
  'Document': {
    type: 'Document',
    name: 'Doc Engineer',
    avatar: '📂',
    role: 'PDF & Schema Compilation',
    keywords: ['document', 'doc', 'pdf', 'schema', 'export', 'print', 'markdown', 'text', 'word', 'file'],
    capabilities: ['pdf-generation', 'schema-validation', 'doc-parsing']
  },
  'Presentation': {
    type: 'Presentation',
    name: 'Slide Expert',
    avatar: '🎭',
    role: 'Deck Frameworks',
    keywords: ['slide', 'presentation', 'deck', 'powerpoint', 'carousel', 'animate', 'transition', 'showcase'],
    capabilities: ['slide-compilers', 'deck-structures']
  }
};

/**
 * Orchestration Router: Dynamically matches tasks and participants based on Goal content,
 * applying the 2-layer matrix of Execution Mode & Prompt Strategy.
 */
export class OrchestrationRouter {
  
  /**
   * Routes the goal to the execution & strategy models and constructs a dynamic task list.
   */
  static routeGoal(goal: string, config: OrchestrationRoutingConfig): RouterDecision {
    const { executionMode, promptStrategy } = config;
    const lowGoal = goal.toLowerCase();

    // 1. Dynamic Agent Matchmaking (Relevance and context mapping)
    const matchingAgents = new Set<AgentType>();
    
    // Always attach basic logical executors if the list is empty
    matchingAgents.add('Runtime');

    // Sweep across all agent keyword/capability matrices to dynamically register participants
    Object.entries(COMPREHENSIVE_AGENTS_REGISTRY).forEach(([type, info]) => {
      const matchWord = info.keywords.some(kw => lowGoal.includes(kw));
      const matchCap = info.capabilities.some(cap => lowGoal.includes(cap));
      if (matchWord || matchCap) {
        matchingAgents.add(type as AgentType);
      }
    });

    // Strategy-based modifiers for agent lists (e.g., Governance is always added in AI Engineering, Design on any visual theme)
    if (promptStrategy === 'ai_engineering') {
      matchingAgents.add('Governance');
    }
    if (lowGoal.includes('dashboard') || lowGoal.includes('visual') || lowGoal.includes('screen') || lowGoal.includes('landing')) {
      matchingAgents.add('Design');
    }

    const participatingAgents = Array.from(matchingAgents);

    // 2. Select Execution & Dependency properties
    const planningDepth = promptStrategy === 'ai_engineering' ? 'deep' : 'lightweight';
    const communicationStyle = executionMode === 'autonomous' 
      ? (promptStrategy === 'ai_engineering' ? 'dense_technical' : 'goal-driven')
      : (promptStrategy === 'ai_engineering' ? 'guided-collab' : 'conversational');

    const executionOrder = executionMode === 'autonomous' ? 'hybrid' : 'sequential';

    // 3. Auto task decomposition (Dynamic planning without hardcoded tasks)
    const tasks: AutonomousTask[] = [];

    if (executionMode === 'guided') {
      // Guided execution focus: step-by-step collaborative tasks
      const subAgents = participatingAgents.filter(a => a !== 'Governance' && a !== 'Deployment');
      
      tasks.push({
        id: 'guided-step-1',
        title: `Interactive Foundation Assembly`,
        description: `Collaborative layout initialisation & base wireframe. (${promptStrategy === 'ai_engineering' ? 'Strict specification bounds applied' : 'Lightweight dialogue mode'})`,
        assignedAgents: subAgents.slice(0, 2).concat(['Design']),
        status: 'pending',
        progress: 0,
        logs: ['Preparing workspace iteration buffers...', 'Awaiting human direction...']
      });

      if (participatingAgents.includes('Visualization')) {
        tasks.push({
          id: 'guided-step-2',
          title: 'Stepwise Metrics Rendering',
          description: 'Refined chart vectors, customised parameters, and interactive metric listeners.',
          assignedAgents: ['Visualization', 'Interactive Runtime'],
          status: 'pending',
          progress: 0,
          logs: [],
          requiresReview: true,
          checkpointTitle: 'Human Visual Approval'
        });
      }

      tasks.push({
        id: 'guided-step-final',
        title: 'Incremental Governance & Polish',
        description: `Verify sandbox boundaries and finalize iterative changes.`,
        assignedAgents: ['Governance', 'Runtime'],
        status: 'pending',
        progress: 0,
        logs: []
      });

    } else {
      // Autonomous Mode focus: Goal-driven, automatic decomposition, parallel execution logs
      // Generate a comprehensive set of tasks depending on the active matched agents
      let idCounter = 1;
      
      // Step A: Design and Visuals
      if (participatingAgents.includes('Design') || participatingAgents.includes('Presentation')) {
        tasks.push({
          id: `auto-task-${idCounter++}`,
          title: `Layout Topology & Aesthetic Architecture`,
          description: `Construct responsive container matrices, configure index styles, and load CSS theme bounds.`,
          assignedAgents: participatingAgents.includes('Design') ? ['Design'] : ['Presentation'],
          status: 'pending',
          progress: 0,
          logs: ['Isolating CSS variables...', 'Applying atomic layout design rules.']
        });
      }

      // Step B: Industry vertical agents (Spreadsheet or Visualization)
      if (participatingAgents.includes('Spreadsheet')) {
        tasks.push({
          id: `auto-task-${idCounter++}`,
          title: 'Dynamic Calculation Engine & Spreadsheet Cell Integration',
          description: 'Mapping reactive Excel formulas, managing layout parameters, and rendering tabular grid matrices.',
          assignedAgents: ['Spreadsheet', 'Interactive Runtime'],
          status: 'pending',
          progress: 0,
          logs: [],
          requiresReview: true,
          checkpointTitle: 'Formula Pipeline Verification'
        });
      }

      if (participatingAgents.includes('Visualization')) {
        tasks.push({
          id: `auto-task-${idCounter++}`,
          title: 'Svg Chart Vectors & Container Metrics',
          description: 'Implement responsive SVG render panels based on dynamic data arrays.',
          assignedAgents: ['Visualization', 'Interactive Runtime'],
          status: 'pending',
          progress: 0,
          logs: [],
          requiresReview: true,
          checkpointTitle: 'View Matrix Approval'
        });
      }

      // Step C: Logical interactions
      tasks.push({
        id: `auto-task-${idCounter++}`,
        title: `${promptStrategy === 'ai_engineering' ? 'Core Architecture Endpoint Simulation' : 'State Simulation & Interactivity Hub'}`,
        description: `Binds system interactions, state loops, and ${promptStrategy === 'ai_engineering' ? 'API proxy endpoints' : 'conversational triggers'}.`,
        assignedAgents: ['Runtime', 'Interactive Runtime'],
        status: 'pending',
        progress: 0,
        logs: []
      });

      // Step D: Security or deployment compliance checks
      tasks.push({
        id: `auto-task-${idCounter++}`,
        title: 'Transactional Security & Governance Scan',
        description: 'Verify RBAC access configurations, sanitize secrets, and lock runtime buffers.',
        assignedAgents: ['Governance', 'Deployment'],
        status: 'pending',
        progress: 0,
        logs: [],
        requiresReview: true,
        checkpointTitle: 'Sandbox Isolation Signature Checkpoint'
      });
    }

    const orchestrationFlow = `Execution flow routed via ${executionMode.toUpperCase()} mode with ${promptStrategy.toUpperCase()} prompt strategy. Participating Agents: ${participatingAgents.join(', ')}.`;

    return {
      tasks,
      orchestrationFlow,
      executionOrder,
      participatingAgents,
      planningDepth,
      communicationStyle
    };
  }
}
