import { DecomposedTask, TaskPriority } from './types';

export class TaskDecompositionEngine {
  private ai: any = null;

  constructor() {
    // Unsupported legacy systems decommissioned. No client initialization is performed.
    this.ai = null;
  }

  /**
   * Decomposes an overarching engineering goal into a highly structured list of dependent tasks.
   */
  async decompose(goalId: string, goalMarkdown: string): Promise<DecomposedTask[]> {
    console.log(`[Decomposition Engine] Parsing goal [${goalId}]`);

    if (this.ai) {
      try {
        const modelId = 'llama-3.1-8b';
        const prompt = `
          You are EDYA's TaskDecompositionEngine. You translate complex engineering goals into a Directed Acyclic Graph (DAG) of dependent software engineering tasks.
          
          GOAL: "${goalMarkdown}"
          
          Analyze this goal and break it down into exactly 4-6 highly specific, practical developer tasks.
          Assign each task to the correct agent of:
          - planner (Planner)
          - frontend (Frontend)
          - backend (Backend)
          - auditing (Governance_Officer)
          - testing (QA_Auditor)
          - security (Security_Enforcer)
          
          You MUST respond with a valid JSON array matching this exact typescript structure:
          Array<{
            id: string, // short alphanumeric ID e.g., "t-1", "t-2"
            title: string, // clear name of task e.g. "Implement user schema"
            payload: any, // details of what is required
            priority: "low" | "medium" | "high" | "critical",
            dependencies: string[], // list of other task ids that must be complete first
            actionType: "plan" | "code_frontend" | "code_backend" | "governance_audit" | "qa_test" | "deploy-recovery",
            assignedAgentId: string // e.g., "PlannerWorker", "FrontendWorker", "BackendWorker", "QAWorker"
          }>
          
          Be professional. Ensure dependencies are sequentially correctly chained (e.g. backend/frontend depends on planning, tests depend on backend/frontend).
          Format your response ONLY as rich JSON. Do not wrap in backticks or Markdown blocks, return raw text parseable by JSON.parse.
        `;

        const response = await this.ai.models.generateContent({
          model: modelId,
          contents: prompt
        });

        const rawText = response.text || "";
        const jsonMatch = rawText.match(/\[[\s\S]*\]/);
        const parsedTasks = JSON.parse(jsonMatch ? jsonMatch[0] : rawText);

        if (Array.isArray(parsedTasks)) {
          return parsedTasks.map((t: any, index: number) => ({
            id: t.id || `t-${index + 1}`,
            title: t.title || `Task ${index + 1}`,
            payload: t.payload || { description: "Undocumented task step" },
            priority: (t.priority || 'medium') as TaskPriority,
            status: 'pending',
            timestamp: new Date().toISOString(),
            dependencies: t.dependencies || [],
            actionType: t.actionType || 'plan',
            assignedModel: 'meta/llama-3.1-70b-instruct',
            variablesScope: {},
            associatedAgentId: t.assignedAgentId || 'PlannerWorker'
          }));
        }
      } catch (err) {
        console.warn("[Decomposition Engine] AI decomposition failed or timed out. Falling back to deterministic pipeline parsing:", err);
      }
    }

    // High quality deterministic fallback matching the scope of the goal or default
    return this.createDeterministicDAG(goalId, goalMarkdown);
  }

  private createDeterministicDAG(goalId: string, goalMarkdown: string): DecomposedTask[] {
    const normalized = goalMarkdown.toLowerCase();
    
    // Core custom template if we have design/interactive requirements
    const isFrontendCentric = normalized.includes('ui') || normalized.includes('css') || normalized.includes('page') || normalized.includes('dashboard') || normalized.includes('react');
    const isBackendCentric = normalized.includes('api') || normalized.includes('database') || normalized.includes('db') || normalized.includes('endpoints') || normalized.includes('server');

    const tasks: DecomposedTask[] = [
      {
        id: 't-1',
        title: 'Formulate Architectural Implementation Plan',
        payload: { instruction: `Analyze overarching goal: "${goalMarkdown}" and design interface structures, payload routing pipelines, and component states.` },
        priority: 'high',
        status: 'pending',
        timestamp: new Date().toISOString(),
        dependencies: [],
        actionType: 'plan',
        assignedModel: 'rule-based-planner',
        variablesScope: {},
        associatedAgentId: 'PlannerWorker'
      }
    ];

    if (isBackendCentric || !isFrontendCentric) {
      tasks.push({
        id: 't-2',
        title: 'Construct API and Backend Logical Pipelines',
        payload: { instruction: 'Implement state controllers, server endpoint handlers, database collections layout, and transactional schemas.' },
        priority: 'high',
        status: 'pending',
        timestamp: new Date().toISOString(),
        dependencies: ['t-1'],
        actionType: 'code_backend',
        assignedModel: 'rule-based-coder',
        variablesScope: {},
        associatedAgentId: 'BackendWorker'
      });
    }

    tasks.push({
      id: 't-3',
      title: 'Synthesize Modular Frontend Layout Components',
      payload: { instruction: 'Generate high-fidelity, polished, theme-responsive layouts with user parameters panels, stats charts, and real-time feed listings.' },
      priority: 'medium',
      status: 'pending',
      timestamp: new Date().toISOString(),
      dependencies: isBackendCentric ? ['t-2'] : ['t-1'],
      actionType: 'code_frontend',
      assignedModel: 'rule-based-frontend',
      variablesScope: {},
      associatedAgentId: 'FrontendWorker'
    });

    tasks.push({
      id: 't-4',
      title: 'Run Integration Testing and AST Verifications',
      payload: { instruction: 'Conduct sanity checks on syntax, verify missing import patterns, perform mock runtime simulation, and audit exception structures.' },
      priority: 'high',
      status: 'pending',
      timestamp: new Date().toISOString(),
      dependencies: ['t-3'],
      actionType: 'qa_test',
      assignedModel: 'rule-based-scanner',
      variablesScope: {},
      associatedAgentId: 'QAWorker'
    });

    tasks.push({
      id: 't-5',
      title: 'Audit Governance Compliance and Resource Budgets',
      payload: { instruction: 'Verify strict alignment with the EDYA Constitutional boundaries, analyze budget limits, run safety analysis, and authorize deploy markers.' },
      priority: 'high',
      status: 'pending',
      timestamp: new Date().toISOString(),
      dependencies: ['t-4'],
      actionType: 'governance_audit',
      assignedModel: 'rule-based-governor',
      variablesScope: {},
      associatedAgentId: 'GovernanceWorker'
    });

    return tasks;
  }
}
export const taskDecompositionEngine = new TaskDecompositionEngine();
