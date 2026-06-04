/**
 * SPDX-License-Identifier: Apache-2.0
 * INITIATIVE: PUBLIC BETA USAGE GOVERNOR
 * 
 * Rules:
 * Count all prompt executions, routed executions, and provider executions.
 * Apply limits before provider selection.
 * Limits remain identical regardless of model or connected provider.
 * Governor is completely provider-agnostic and does not know provider names.
 */

export interface AutonomousTaskRecord {
  userId: string;
  taskId: string;
  startedAt: number;
  completedAt: number | null;
  status: 'started' | 'completed' | 'failed';
}

export class PublicBetaUsageGovernor {
  private static instance: PublicBetaUsageGovernor | null = null;
  private memoryUsage: Record<string, number[]> = {};
  private autonomousTasksMemory: Record<string, AutonomousTaskRecord[]> = {};

  public static getInstance(): PublicBetaUsageGovernor {
    if (!this.instance) {
      this.instance = new PublicBetaUsageGovernor();
    }
    return this.instance;
  }

  private constructor() {}

  /**
   * Retrieves autonomous tasks for the given user, pruning any older than 24 hours.
   */
  private getAutonomousTasks(userId: string): AutonomousTaskRecord[] {
    const key = `edya_beta_governor_autonomous_tasks_${userId}`;
    const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    let tasks: AutonomousTaskRecord[] = [];

    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          tasks = parsed;
        }
      } catch (e) {
        console.error("[BetaUsageGovernor] Error loading stored autonomous tasks:", e);
      }
    } else {
      tasks = this.autonomousTasksMemory[userId] || [];
    }

    // Prune entries older than 24 hours
    const now = Date.now();
    const twentyFourHoursAgo = now - 86400000;
    return tasks.filter(t => t.startedAt > twentyFourHoursAgo);
  }

  /**
   * Persists autonomous tasks for the given user.
   */
  private saveAutonomousTasks(userId: string, tasks: AutonomousTaskRecord[]) {
    const key = `edya_beta_governor_autonomous_tasks_${userId}`;
    this.autonomousTasksMemory[userId] = tasks;
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(key, JSON.stringify(tasks));
      } catch (e) {
        console.error("[BetaUsageGovernor] Error saving autonomous tasks:", e);
      }
    }
  }

  /**
   * Evaluates if an autonomous task can proceed based on user role and daily limits.
   */
  public evaluateAndCheckAutonomous(userId: string, userRole: string): { allowed: boolean; errorTitle?: string; error?: string } {
    const exemptedRoles = ['system_user', 'developer', 'reviewer', 'admin', 'super_admin'];
    if (exemptedRoles.includes(userRole)) {
      return { allowed: true };
    }

    // Role scope is specifically only public_user
    if (userRole !== 'public_user') {
      return { allowed: true };
    }

    const tasks = this.getAutonomousTasks(userId);
    // Limit to 1 per day (24 hours)
    if (tasks.length >= 1) {
      return {
        allowed: false,
        errorTitle: "Autonomous Task Limit Reached",
        error: "Public beta users may run one autonomous task per day."
      };
    }

    return { allowed: true };
  }

  /**
   * Records starting of an autonomous task.
   */
  public recordAutonomousTaskStart(userId: string, userRole: string, taskId?: string): string {
    const generatedTaskId = taskId || `task-${Math.round(Math.random() * 900000 + 100000)}`;
    const exemptedRoles = ['system_user', 'developer', 'reviewer', 'admin', 'super_admin'];
    if (exemptedRoles.includes(userRole) || userRole !== 'public_user') {
      return generatedTaskId;
    }

    const now = Date.now();
    const tasks = this.getAutonomousTasks(userId);
    const newTask: AutonomousTaskRecord = {
      userId,
      taskId: generatedTaskId,
      startedAt: now,
      completedAt: null,
      status: 'started'
    };
    const updated = [...tasks, newTask];
    this.saveAutonomousTasks(userId, updated);
    return generatedTaskId;
  }

  /**
   * Updates state of an autonomous task (completed/failed).
   */
  public updateAutonomousTaskStatus(userId: string, taskId: string, status: 'completed' | 'failed'): void {
    const tasks = this.getAutonomousTasks(userId);
    const updated = tasks.map(t => {
      if (t.taskId === taskId) {
        return {
          ...t,
          completedAt: Date.now(),
          status
        };
      }
      return t;
    });
    this.saveAutonomousTasks(userId, updated);
  }

  /**
   * Retrieves timestamps of executions for the given user, pruning any older than 24 hours.
   */
  private getUsageTimestamps(userId: string): number[] {
    const key = `edya_beta_governor_usage_${userId}`;
    const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    let timestamps: number[] = [];

    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          timestamps = parsed.filter(t => typeof t === 'number');
        }
      } catch (e) {
        console.error("[BetaUsageGovernor] Error loading stored timestamps:", e);
      }
    } else {
      timestamps = this.memoryUsage[userId] || [];
    }

    // Prune entries older than 24 hours
    const now = Date.now();
    const twentyFourHoursAgo = now - 86400000;
    return timestamps.filter(t => t > twentyFourHoursAgo);
  }

  /**
   * Persists timestamps of executions for the given user.
   */
  private saveUsageTimestamps(userId: string, timestamps: number[]) {
    const key = `edya_beta_governor_usage_${userId}`;
    this.memoryUsage[userId] = timestamps;
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(key, JSON.stringify(timestamps));
      } catch (e) {
        console.error("[BetaUsageGovernor] Error saving timestamps:", e);
      }
    }
  }

  /**
   * Evaluates if a prompt execution can proceed based on user role and window limits.
   * Applying this before provider routing and selection occurs.
   */
  public evaluateAndCheck(userId: string, userRole: string): { allowed: boolean; error?: string } {
    // Limits apply specifically to standard public_user role
    if (userRole !== 'public_user') {
      return { allowed: true };
    }

    const now = Date.now();
    const timestamps = this.getUsageTimestamps(userId);

    // 1. Minute Limit (10 prompts/minute)
    const activeMinute = timestamps.filter(t => t > (now - 60000));
    if (activeMinute.length >= 10) {
      return {
        allowed: false,
        error: "Rate Limit Reached\nTry again in a moment."
      };
    }

    // 2. Hourly Limit (100 prompts/hour)
    const activeHour = timestamps.filter(t => t > (now - 3600000));
    if (activeHour.length >= 100) {
      return {
        allowed: false,
        error: "Hourly Usage Limit Reached\nTry again later."
      };
    }

    // 3. Daily Limit (500 prompts/day)
    if (timestamps.length >= 500) {
      return {
        allowed: false,
        error: "Daily Usage Limit Reached\nPlease return tomorrow."
      };
    }

    return { allowed: true };
  }

  /**
   * Records a single prompt execution for token consumption and limit window tracing.
   */
  public recordExecution(userId: string, userRole: string): void {
    if (userRole !== 'public_user') {
      return;
    }

    const now = Date.now();
    const timestamps = this.getUsageTimestamps(userId);
    const updated = [...timestamps, now];
    this.saveUsageTimestamps(userId, updated);
  }

  /**
   * Live Execution Validation: Counted once as Provider Validation Run.
   * Helps safeguard against loops or abusive remote calls under quota constraints.
   */
  public recordProviderValidationRun(userId: string, userRole: string): void {
    if (userRole === 'public_user') {
      this.recordExecution(userId, userRole);
    }
  }

  /**
   * Fetches active usage snapshot
   */
  public getUsageSummary(userId: string): { 
    minute: number; 
    hour: number; 
    day: number; 
    maxMinute: number; 
    maxHour: number; 
    maxDay: number;
    autonomousToday: number;
    maxAutonomous: number;
  } {
    const now = Date.now();
    const timestamps = this.getUsageTimestamps(userId);

    const minuteCount = timestamps.filter(t => t > (now - 60000)).length;
    const hourCount = timestamps.filter(t => t > (now - 3600000)).length;
    const dayCount = timestamps.filter(t => t > (now - 86400000)).length;

    const autonomousCount = this.getAutonomousTasks(userId).length;

    return {
      minute: minuteCount,
      hour: hourCount,
      day: dayCount,
      maxMinute: 10,
      maxHour: 100,
      maxDay: 500,
      autonomousToday: autonomousCount,
      maxAutonomous: 1
    };
  }

  /**
   * Manual reset for verification & testing ease
   */
  public resetUsage(userId: string): void {
    this.saveUsageTimestamps(userId, []);
    this.saveAutonomousTasks(userId, []);
  }
}

export const publicBetaUsageGovernor = PublicBetaUsageGovernor.getInstance();
