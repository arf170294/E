/**
 * TASK GRAPH SYSTEM
 * Manages the multi-agent task dependency graph, ordering of execution pipelines,
 * and tracks the active coordination state between the engineering workspace agents.
 */

export type TaskRuntimeScope = 
  | 'database-layer'
  | 'backend-api'
  | 'frontend-ui'
  | 'qa-testing'
  | 'build-synthesis'
  | 'governance-audit'
  | 'cloud-deployment';

export type TaskOrchestrationPriority = 'critical' | 'high' | 'normal' | 'low';
export type TaskGovernanceLevel = 'strict' | 'standard' | 'relaxed';
export type TaskExecutionStatus = 'pending' | 'running' | 'completed' | 'failed' | 'blocked';

export interface TaskGraphNode {
  id: string;
  name: string;
  ownerAgentId: string;
  scope: TaskRuntimeScope;
  dependencies: string[]; // List of task IDs this task depends on
  affectedFiles: string[];
  priority: TaskOrchestrationPriority;
  governance: TaskGovernanceLevel;
  status: TaskExecutionStatus;
  retryCount: number;
  maxRetries: number;
  errorMessage?: string;
  assignedTimestamp?: number;
}

export class TaskGraphRegistry {
  private static instance: TaskGraphRegistry;
  private tasks: Map<string, TaskGraphNode> = new Map();

  private constructor() {
    this.bootstrapStandardTaskGraph();
  }

  static getInstance(): TaskGraphRegistry {
    if (!TaskGraphRegistry.instance) {
      TaskGraphRegistry.instance = new TaskGraphRegistry();
    }
    return TaskGraphRegistry.instance;
  }

  private bootstrapStandardTaskGraph() {
    // 1. Planner initializes the flow
    this.tasks.set('task-plan-init', {
      id: 'task-plan-init',
      name: 'Synthesize Architectural Blueprint & Execution Map',
      ownerAgentId: 'planner-agent',
      scope: 'database-layer', // starting boundary
      dependencies: [],
      affectedFiles: ['/src/architecture.md', '/src/types.ts'],
      priority: 'critical',
      governance: 'strict',
      status: 'completed',
      retryCount: 0,
      maxRetries: 3
    });

    // 2. Database Agent provisioning schema
    this.tasks.set('task-db-schema', {
      id: 'task-db-schema',
      name: 'Provisions Firestore Blueprint Scaffolding',
      ownerAgentId: 'database-agent',
      scope: 'database-layer',
      dependencies: ['task-plan-init'],
      affectedFiles: ['/firebase-blueprint.json', '/firestore.rules'],
      priority: 'high',
      governance: 'strict',
      status: 'running',
      retryCount: 0,
      maxRetries: 2
    });

    // 3. Backend Agent building API controllers
    this.tasks.set('task-backend-controllers', {
      id: 'task-backend-controllers',
      name: 'Implement Server Controllers & Express Middleware Proxies',
      ownerAgentId: 'backend-agent',
      scope: 'backend-api',
      dependencies: ['task-db-schema'],
      affectedFiles: ['/server.ts'],
      priority: 'high',
      governance: 'standard',
      status: 'pending',
      retryCount: 0,
      maxRetries: 3
    });

    // 4. Frontend Agent building visual modules
    this.tasks.set('task-frontend-views', {
      id: 'task-frontend-views',
      name: 'Create Responsive Vite React Landing Views & Dashboards',
      ownerAgentId: 'frontend-agent',
      scope: 'frontend-ui',
      dependencies: ['task-backend-controllers'],
      affectedFiles: ['/src/App.tsx', '/src/components/AgentOperationsCenter.tsx'],
      priority: 'normal',
      governance: 'standard',
      status: 'pending',
      retryCount: 0,
      maxRetries: 3
    });

    // 5. Validation Agent running QA checking
    this.tasks.set('task-qa-assertion', {
      id: 'task-qa-assertion',
      name: 'Execute Integration Sanity Testing & Syntax Assertion',
      ownerAgentId: 'validation-agent',
      scope: 'qa-testing',
      dependencies: ['task-frontend-views'],
      affectedFiles: ['/src/runtime/testing/agent-coordination-tests/agentCoordinationTests.ts'],
      priority: 'normal',
      governance: 'strict',
      status: 'pending',
      retryCount: 0,
      maxRetries: 2
    });

    // 6. Governance auditor review
    this.tasks.set('task-gov-audit', {
      id: 'task-gov-audit',
      name: 'Enforce Vulnerability Scanning & Compliance Standards Audit',
      ownerAgentId: 'governance-agent',
      scope: 'governance-audit',
      dependencies: ['task-qa-assertion'],
      affectedFiles: [],
      priority: 'critical',
      governance: 'strict',
      status: 'pending',
      retryCount: 0,
      maxRetries: 1
    });

    // 7. Cloud Deployment
    this.tasks.set('task-cloud-deploy', {
      id: 'task-cloud-deploy',
      name: 'Conclude Production Compile & Deploy to Cloud Run Instance',
      ownerAgentId: 'governance-agent',
      scope: 'cloud-deployment',
      dependencies: ['task-gov-audit'],
      affectedFiles: ['/metadata.json'],
      priority: 'high',
      governance: 'strict',
      status: 'pending',
      retryCount: 0,
      maxRetries: 2
    });
  }

  // Future agents can automatically register new task templates here
  registerAgentTask(task: TaskGraphNode) {
    this.tasks.set(task.id, task);
  }

  updateTaskStatus(taskId: string, status: TaskExecutionStatus, error?: string) {
    const task = this.tasks.get(taskId);
    if (task) {
      task.status = status;
      if (error) {
        task.errorMessage = error;
      }
      if (status === 'running') {
        task.assignedTimestamp = Date.now();
      }
    }
  }

  getTasks(): TaskGraphNode[] {
    return Array.from(this.tasks.values());
  }

  getTask(taskId: string): TaskGraphNode | undefined {
    return this.tasks.get(taskId);
  }

  getTasksByOwner(agentId: string): TaskGraphNode[] {
    return this.getTasks().filter(t => t.ownerAgentId === agentId);
  }
}
