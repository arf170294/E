/**
 * PLANNER AGENT
 * Owns architecture planning, project decomposition, dependency sequencing,
 * orchestration planning, milestone generation, and task graph coordination.
 * Enforces stagegates without directly mutating the production runtimes.
 */

import { TaskGraphRegistry, TaskGraphNode, TaskRuntimeScope, TaskOrchestrationPriority, TaskGovernanceLevel } from '../../../runtime/orchestration/task-graph/taskGraph';
import { WorkContractSystem, WorkContract } from '../../../runtime/orchestration/work-contracts/workContracts';
import { DependencyResolutionEngine } from '../../../runtime/orchestration/dependency-engine/dependencyEngine';
import { ExecutionOwnershipRegistry } from '../../../runtime/orchestration/execution-ownership/executionOwnership';
import { CodeReviewerAgent } from '../CodeReviewerAgent/CodeReviewerAgent'; // will be created
import { ModelOrchestratorRouter } from '../../../runtime/model-routing/model-router/modelRouter';
import { PersistentAgentMemory } from '../../sharedContext';

export interface MilestonePlan {
  id: string;
  name: string;
  targetScope: TaskRuntimeScope;
  dependencies: string[];
  priority: TaskOrchestrationPriority;
  files: string[];
}

export class PlannerAgent {
  static agentId = "planner-agent";
  static agentName = "Planner Agent";
  static role = "Lead Software Architect & Dependency Planner";
  static focusScope = "Project Decomposition, Execution Pipelines, Strategic Gatekeeping";

  private taskRegistry = TaskGraphRegistry.getInstance();
  private contractSystem = WorkContractSystem.getInstance();
  private ownershipRegistry = ExecutionOwnershipRegistry.getInstance();
  private dependencyResolution = DependencyResolutionEngine.getInstance();
  private modelRouter = ModelOrchestratorRouter.getInstance();
  private memory = PersistentAgentMemory.getMemory();

  /**
   * Plans and sequences milestones, updating the task graph & contract systems accordingly.
   */
  generateMilestonePlan(userGoal: string, isAutonomous: boolean = false): {
    success: boolean;
    milestones: MilestonePlan[];
    routingReason: string;
    contractsCreated: string[];
  } {
    // 1. Trigger dynamic capability-based model routing
    const decision = this.modelRouter.routeModel(PlannerAgent.agentId, {
      requiredCapabilities: ['reasoning', 'orchestration-reasoning'],
      maxAcceptableLatencyMs: 4000
    });

    this.memory.addLog({
      agentName: PlannerAgent.agentName,
      category: 'workflow_audit',
      eventDescription: `Routed model for goal assessment: ${decision.selectedModelName}. Reason: ${decision.routingReason}`,
      diagnosedAnomalies: [],
      suggestedRemedy: "Proceed with milestone sequencing.",
      outcomeStatus: 'recorded'
    });

    // 2. Project Decomposition into milestone tasks
    const milestones: MilestonePlan[] = [
      {
        id: 'milestone-db',
        name: 'Database Schema & Storage Initialization',
        targetScope: 'database-layer',
        dependencies: [],
        priority: 'critical',
        files: ['/firebase-blueprint.json', '/firestore.rules']
      },
      {
        id: 'milestone-api',
        name: 'Rest endpoints & Express Gateway Services',
        targetScope: 'backend-api',
        dependencies: ['milestone-db'],
        priority: 'high',
        files: ['/server.ts']
      },
      {
        id: 'milestone-ui',
        name: 'Interactive Presentation layer',
        targetScope: 'frontend-ui',
        dependencies: ['milestone-api'],
        priority: 'normal',
        files: ['/src/App.tsx', '/src/components/AgentOperationsCenter.tsx']
      },
      {
        id: 'milestone-qa',
        name: 'Orchestrated Sanity Checking & Tests Suite',
        targetScope: 'qa-testing',
        dependencies: ['milestone-ui'],
        priority: 'high',
        files: ['/src/runtime/testing/agent-coordination-tests/agentCoordinationTests.ts']
      }
    ];

    const contractsCreated: string[] = [];

    // Register each milestone with TaskGraph and WorkContractSystems safely
    milestones.forEach(m => {
      // Register task if not present
      const taskId = `task-${m.id}`;
      if (!this.taskRegistry.getTask(taskId)) {
        this.taskRegistry.registerAgentTask({
          id: taskId,
          name: m.name,
          ownerAgentId: this.getOwnerForScope(m.targetScope),
          scope: m.targetScope,
          dependencies: m.dependencies.map(d => `task-${d}`),
          affectedFiles: m.files,
          priority: m.priority,
          governance: 'strict',
          status: 'pending',
          retryCount: 0,
          maxRetries: 3
        });
      }

      // Check for namespace sovereignty & register
      m.files.forEach(file => {
        const directory = file.substring(0, file.lastIndexOf('/'));
        if (directory && !this.ownershipRegistry.getOwnerForPath(file)) {
          this.ownershipRegistry.registerOwnership({
            directoryPath: directory,
            assignedAgentId: this.getOwnerForScope(m.targetScope),
            readAllowed: true,
            writeAllowed: true,
            namespaceSovereignty: `namespace-${m.targetScope}`
          });
        }
      });

      // Request exclusive Work Contract
      const contractId = `contract-${m.id}`;
      const contractProposed: WorkContract = {
        contractId,
        signeeAgentId: this.getOwnerForScope(m.targetScope),
        authorizedScope: this.getContractScopeForRuntimeScope(m.targetScope),
        exclusiveLockedFiles: m.files,
        mergePermissions: true,
        contractStatus: 'active',
        createdAt: Date.now()
      };

      const success = this.contractSystem.requestContract(contractProposed);
      if (success) {
        contractsCreated.push(contractId);
      }
    });

    this.memory.addLog({
      agentName: PlannerAgent.agentName,
      category: 'workflow_audit',
      eventDescription: `Generated roadmap consisting of ${milestones.length} dependencies milestones. Mode: ${isAutonomous ? 'AUTONOMOUS' : 'GUIDED'}. Checked in workspace contracts database.`,
      diagnosedAnomalies: [],
      suggestedRemedy: "Initiate milestone flow dispatch.",
      outcomeStatus: isAutonomous ? 'recorded' : 'submitted_for_approval'
    });

    return {
      success: true,
      milestones,
      routingReason: decision.routingReason,
      contractsCreated
    };
  }

  private getOwnerForScope(scope: TaskRuntimeScope): string {
    switch (scope) {
      case 'database-layer': return 'database-agent';
      case 'backend-api': return 'backend-agent';
      case 'frontend-ui': return 'frontend-agent';
      case 'qa-testing': return 'qa-agent';
      case 'build-synthesis': return 'synthesis-agent';
      case 'governance-audit': return 'governance-agent';
      case 'cloud-deployment': return 'devops-agent';
      default: return 'planner-agent';
    }
  }

  private getContractScopeForRuntimeScope(scope: TaskRuntimeScope): WorkContract['authorizedScope'] {
    switch (scope) {
      case 'database-layer': return 'database-operations';
      case 'backend-api': return 'backend-endpoints';
      case 'frontend-ui': return 'frontend-components';
      case 'qa-testing': return 'qa-validation';
      default: return 'governance-approval';
    }
  }
}
