/**
 * MULTI-AGENT CONFLICT DETECTION ENGINE
 * Asserts structural soundness by scanning active work contracts, task graph files,
 * and identifying duplicate/simultaneous mutations or circular pipeline deadlocks.
 */

import { TaskGraphRegistry } from '../task-graph/taskGraph';
import { WorkContractSystem } from '../work-contracts/workContracts';
import { DependencyResolutionEngine } from '../dependency-engine/dependencyEngine';

export interface ConflictIncident {
  id: string;
  type: 'file-lock-collision' | 'circular-dependency-deadlock' | 'scope-crossover' | 'schema-mismatch';
  severity: 'critical' | 'warning' | 'info';
  description: string;
  implicatedAgents: string[];
  affectedArtifacts: string[];
  remediationPath: string;
}

export class ConflictDetectionEngine {
  private static instance: ConflictDetectionEngine;
  private taskRegistry = TaskGraphRegistry.getInstance();
  private contracts = WorkContractSystem.getInstance();
  private dependencyResolution = DependencyResolutionEngine.getInstance();

  private constructor() {}

  static getInstance(): ConflictDetectionEngine {
    if (!ConflictDetectionEngine.instance) {
      ConflictDetectionEngine.instance = new ConflictDetectionEngine();
    }
    return ConflictDetectionEngine.instance;
  }

  /**
   * Evaluates if any active or pending task would trigger a conflict or collision.
   */
  detectConflicts(): ConflictIncident[] {
    const incidents: ConflictIncident[] = [];

    // 1. Check for circular task dependency deadlocks
    const depCheck = this.dependencyResolution.detectCircularDependencies();
    if (depCheck.hasCycle && depCheck.cyclePath) {
      incidents.push({
        id: 'conflict-deadlock-01',
        type: 'circular-dependency-deadlock',
        severity: 'critical',
        description: `Orchestration circular wait deadlock detected in path: ${depCheck.cyclePath.join(' -> ')}. No tasks can execute.`,
        implicatedAgents: depCheck.cyclePath.map(tid => this.taskRegistry.getTask(tid)?.ownerAgentId || 'unknown'),
        affectedArtifacts: depCheck.cyclePath,
        remediationPath: 'Refactor the dependencies mapping to establish standard forward hierarchical streams.'
      });
    }

    // 2. Scan active task graph for overlapping file mutations
    // If two running tasks target identical files simultaneously, flag conflict.
    const tasks = this.taskRegistry.getTasks();
    const activeTasks = tasks.filter(t => t.status === 'running');

    for (let i = 0; i < activeTasks.length; i++) {
      for (let j = i + 1; j < activeTasks.length; j++) {
        const tA = activeTasks[i];
        const tB = activeTasks[j];

        if (tA.ownerAgentId === tB.ownerAgentId) continue;

        const intersectingFiles = tA.affectedFiles.filter(val => tB.affectedFiles.includes(val));
        if (intersectingFiles.length > 0) {
          incidents.push({
            id: `conflict-intersect-${tA.id}-${tB.id}`,
            type: 'file-lock-collision',
            severity: 'critical',
            description: `Simultaneous file collision hazard: Agents '${tA.ownerAgentId}' and '${tB.ownerAgentId}' are both attempting to write to ${intersectingFiles.join(', ')} simultaneously.`,
            implicatedAgents: [tA.ownerAgentId, tB.ownerAgentId],
            affectedArtifacts: intersectingFiles,
            remediationPath: `Establish a file-lock on ${intersectingFiles[0]} inside the workspace contracts registry.`
          });
        }
      }
    }

    // 3. Governance boundary checks
    // If a task attempts to change critical files (e.g. metadata.json) but does not have standard 'strict' governance, warning.
    const pendingTasks = tasks.filter(t => t.status === 'pending');
    for (const t of pendingTasks) {
      if (t.affectedFiles.includes('/metadata.json') && t.governance !== 'strict') {
        incidents.push({
          id: `conflict-gov-${t.id}`,
          type: 'scope-crossover',
          severity: 'warning',
          description: `Compliance warning: Task '${t.name}' modifies the system metadata blueprint but is under '${t.governance}' governance rule instead of 'strict'.`,
          implicatedAgents: [t.ownerAgentId],
          affectedArtifacts: ['/metadata.json'],
          remediationPath: 'Upgrade task profile to strict governance level to demand secondary compliance pass.'
        });
      }
    }

    // 4. Schema verification checks
    // Simulated DB blueprint & client validation
    const dbTask = tasks.find(t => t.id === 'task-db-schema');
    const backendTask = tasks.find(t => t.id === 'task-backend-controllers');
    if (dbTask && backendTask && dbTask.status === 'running' && backendTask.status === 'running') {
      incidents.push({
        id: 'conflict-schema-01',
        type: 'schema-mismatch',
        severity: 'warning',
        description: 'Temporary schema hazard: Remote Firestore configuration rules are currently updating while the server endpoints are routing active production live traffic.',
        implicatedAgents: ['database-agent', 'backend-agent'],
        affectedArtifacts: ['/firestore.rules', '/server.ts'],
        remediationPath: 'Suspend backend controller deployment task until the global database initialisation complies and passes validation.'
      });
    }

    return incidents;
  }
}
