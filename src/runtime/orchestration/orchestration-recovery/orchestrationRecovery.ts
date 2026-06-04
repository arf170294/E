/**
 * ORCHESTRATION RECOVERY MANAGER
 * Scans active task streams, identifies stalled executors, and handles
 * recovery protocols: restarting, re-queueing with higher delay jiffies, or human escalations.
 * Incorporates task reassignment, dependency recovery, failed-agent reboot, and blocked-task escalation.
 */

import { OrchestrationTaskQueue, QueuedTask } from '../task-queue-management/taskQueue';
import { AgentLifecycleManager } from '../../../agents/runtime/lifecycle-manager/lifecycleManager';
import { TaskGraphRegistry, TaskGraphNode } from '../task-graph/taskGraph';

export interface StalledWarning {
  taskId: string;
  associatedAgentId: string;
  durationMs: number;
  remedyApplied: string;
}

export interface RecoveryEventLog {
  timestamp: string;
  type: 'task-reassignment' | 'orchestration-retry' | 'dependency-recovery' | 'rollback' | 'agent-reboot' | 'task-escalation';
  targetId: string;
  description: string;
}

export class OrchestrationRecoveryManager {
  private static instance: OrchestrationRecoveryManager;
  private queue = OrchestrationTaskQueue.getInstance();
  private taskRegistry = TaskGraphRegistry.getInstance();
  private maxAllowedDurationMs = 8000;
  private recoveryLogs: RecoveryEventLog[] = [];

  private constructor() {
    this.bootstrapRecoveryLogMock();
  }

  static getInstance(): OrchestrationRecoveryManager {
    if (!OrchestrationRecoveryManager.instance) {
      OrchestrationRecoveryManager.instance = new OrchestrationRecoveryManager();
    }
    return OrchestrationRecoveryManager.instance;
  }

  private bootstrapRecoveryLogMock() {
    this.recoveryLogs.push({
      timestamp: new Date(Date.now() - 30 * 60000).toISOString(),
      type: 'agent-reboot',
      targetId: 'database-agent',
      description: 'Rebooted Database Agent due to Firestore blue-screen connection hangup.'
    });
    this.recoveryLogs.push({
      timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
      type: 'dependency-recovery',
      targetId: 'task-backend-controllers',
      description: 'Reset status pathways on server tasks following dynamic database schema update.'
    });
    this.recoveryLogs.push({
      timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
      type: 'task-escalation',
      targetId: 'task-qa-assertion',
      description: 'Escalated critical QA validation task to high priority due to pending release freeze.'
    });
  }

  getRecoveryLogs(): RecoveryEventLog[] {
    return this.recoveryLogs;
  }

  /**
   * Action trigger for UI: Simulated Reassignment
   */
  triggerTaskReassignment(taskId: string, targetAgentId: string): string {
    const task = this.taskRegistry.getTask(taskId);
    if (!task) return 'Task not found in registry.';
    
    const previousOwner = task.ownerAgentId;
    task.ownerAgentId = targetAgentId;
    task.status = 'pending';
    
    const desc = `Reassigned task '${task.name}' from ${previousOwner} to ${targetAgentId} and reset execution status to pending.`;
    this.recoveryLogs.unshift({
      timestamp: new Date().toISOString(),
      type: 'task-reassignment',
      targetId: taskId,
      description: desc
    });
    return desc;
  }

  /**
   * Action trigger for UI: Trigger Rollback
   */
  triggerRollbackOrchestration(): string {
    const tasks = this.taskRegistry.getTasks();
    let count = 0;
    tasks.forEach(task => {
      if (task.id === 'task-frontend-views' || task.id === 'task-qa-assertion') {
        task.status = 'pending';
        count++;
      }
    });

    const desc = `Rolled back ${count} downstream tasks (Frontend/QA) to clean state following schema revision.`;
    this.recoveryLogs.unshift({
      timestamp: new Date().toISOString(),
      type: 'rollback',
      targetId: 'system-graph',
      description: desc
    });
    return desc;
  }

  /**
   * Action trigger for UI: Blocked Task Escalation
   */
  triggerBlockedTaskEscalation(taskId: string): string {
    const task = this.taskRegistry.getTask(taskId);
    if (!task) return 'Task not found.';

    task.priority = 'critical';
    task.status = 'pending'; // Retry with escalation energy

    const desc = `Escalated task '${task.name}' to critical priority and put it back in the execution queue.`;
    this.recoveryLogs.unshift({
      timestamp: new Date().toISOString(),
      type: 'task-escalation',
      targetId: taskId,
      description: desc
    });
    return desc;
  }

  /**
   * Action trigger for UI: Agent Reboot Recovery
   */
  triggerAgentReboot(agentId: string): string {
    const lifecycle = AgentLifecycleManager.getInstance();
    lifecycle.shutdownAgent(agentId).then(() => {
      lifecycle.bootAgent(agentId);
    });

    const desc = `Triggered hardware thread loop reset and fresh boot sequence of agent: '${agentId}'.`;
    this.recoveryLogs.unshift({
      timestamp: new Date().toISOString(),
      type: 'agent-reboot',
      targetId: agentId,
      description: desc
    });
    return desc;
  }

  /**
   * Evaluates if any 'processing' stream has stalled out.
   */
  scavengeStalledTasks(): StalledWarning[] {
    const activeTasks = this.queue.getTasks();
    const warnings: StalledWarning[] = [];
    const now = Date.now();

    activeTasks.forEach(task => {
      if (task.status === 'processing') {
        const elapsed = now - new Date(task.timestamp).getTime();
        
        if (elapsed > this.maxAllowedDurationMs) {
          // Task has stalled. Apply repair.
          const remedy = this.mitigateStalledTask(task);
          warnings.push({
            taskId: task.id,
            associatedAgentId: task.associatedAgentId,
            durationMs: elapsed,
            remedyApplied: remedy
          });
        }
      }
    });

    return warnings;
  }

  private mitigateStalledTask(task: QueuedTask): string {
    const lifecycle = AgentLifecycleManager.getInstance();
    
    // Cycle target agent's thread to break loops
    lifecycle.shutdownAgent(task.associatedAgentId).then(() => {
      lifecycle.bootAgent(task.associatedAgentId);
    });

    // Reset task back to pending for retry on next thread pool dispatch
    task.status = 'pending';
    task.timestamp = new Date().toISOString(); // Reset elapsed counter

    const remedy = `Hard restarted agent '${task.associatedAgentId}' and re-queued task back into the schedule dispatcher.`;
    this.recoveryLogs.unshift({
      timestamp: new Date().toISOString(),
      type: 'orchestration-retry',
      targetId: task.id,
      description: remedy
    });
    return remedy;
  }
}
