
import { apiService } from "./apiService";
import { authService } from "./authService";
import { persistenceService } from "./persistenceService";
import { recoveryService } from "./recoveryService";
import { securityService } from "./securityService";
import { configService } from "./configService";
import { analyticsService } from "./analyticsService";
import { onboardingService } from "./onboardingService";
import { coreGovernanceWatcher } from "./governanceWatcherService";
import { Project, CodingTask, ActivityLog, Submission, OperationalError, User, Repository } from "../types";

/**
 * High-level engineering service for handling operational workflows.
 * Bridges frontend state, persistent local storage, and future backend APIs.
 */
class EngineeringService {
  
  // Projects
  async getProjects(userId: string): Promise<Project[]> {
    if (!authService.isAuthenticated()) return [];

    const user = authService.getCurrentUser() as User;
    const env = configService.get<string>('deploymentEnv');

    // 1. Try to sync/fetch from API if online
    const apiRes = await apiService.getProjects();
    if (apiRes.data && Array.isArray(apiRes.data)) {
      // Update local storage with fresh data
      for (const p of apiRes.data) {
        await persistenceService.saveProject(p);
      }
      return apiRes.data.map(p => securityService.enforceCloudBoundaries(p, user, env));
    }

    // 2. Fallback to local persistence
    const localProjects = await persistenceService.listProjects(userId);
    return localProjects.map(p => securityService.enforceCloudBoundaries(p, user, env));
  }

  async saveProject(project: Project): Promise<void> {
    const isNew = !project.id || !(await persistenceService.getProject(project.id));
    
    // Allow all roles to create and modify projects for this enterprise center
    const requiredRole = 'public_user';
    if (!authService.meetsRequirement(requiredRole)) {
      throw new Error(`Forbidden: Insufficient privileges for project ${isNew ? 'creation' : 'modification'}.`);
    }

    // Onboarding trigger
    const user = authService.getCurrentUser();
    if (user) {
      await onboardingService.completeStep(user.id, 'project_creation');
    }

    // 1. Save locally first (Optimistic)
    await persistenceService.saveProject(project);

    // 2. Log lifecycle event
    if (user) {
      await this.logActivity({
        userId: user.id,
        userName: user.name,
        action: isNew ? 'Created Project' : 'Updated Project',
        entity: 'Project',
        details: `${isNew ? 'Created' : 'Updated'} project: ${project.name}`,
        projectId: project.id,
        type: 'lifecycle',
        metadata: { status: project.status }
      });
    }

    // 3. Sync to API
    const apiRes = await apiService.createProject(project);
    if (apiRes.error) {
       const err = apiRes.error as OperationalError;
       console.warn(`Sync failed [${err.code}]: ${err.message}. Operation marked for retry.`);
       // Mark as pending in local _db metadata
       if (project._db) {
         project._db.syncState = 'pending';
         await persistenceService.saveProject(project);
       }
    }
  }

  // Workflows
  async executeTask(task: CodingTask): Promise<void> {
    if (!authService.meetsRequirement('developer')) {
      throw new Error("Forbidden: Insufficient privileges for task execution.");
    }

    // 1. Create recovery snapshot
    const snapId = await recoveryService.createSnapshot('workflow_execution', task, task.id);
    analyticsService.trackEvent('workflowStarts');

    try {
      await apiService.auditLog({
        action: 'task_execution',
        entity: 'workflow',
        details: `Executing task: ${task.title}`,
        projectId: task.projectId
      });

      const res = await apiService.executeWorkflow(task.id, task);
      if (res.error) {
        analyticsService.trackEvent('workflowFailures');
        throw res.error;
      }
      
      // 2. Resolve snapshot on success
      await recoveryService.resolveSnapshot(snapId, 'recovered');
      analyticsService.trackEvent('workflowSuccesses');
    } catch (error: any) {
      analyticsService.trackEvent('workflowFailures');
      console.error("Critical workflow failure. Operational continuity preserved via snapshot.", error);
      throw error;
    }
  }

  // Activity
  async logActivity(log: Omit<ActivityLog, 'id' | 'timestamp'>): Promise<void> {
    const fullLog: ActivityLog = {
      ...log,
      id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now()
    };
    
    await persistenceService.saveActivity(fullLog);
    await apiService.auditLog(fullLog);
  }

  // Submissions
  async submitForReview(submission: Submission): Promise<void> {
    const user = authService.getCurrentUser();
    
    // Core Governance Watcher Detection (Part 7)
    if (user) {
        const isTampering = await coreGovernanceWatcher.inspectEngineeringSubmission(
            submission.note || "System Submission", 
            submission.code, 
            user, 
            submission.projectId
        );
        
        if (isTampering) {
            // Flag submission as suspicious and notify (Part 6)
            submission.status = 'rejected';
            submission.securityStatus = 'tampering_detected';
            submission.note = `[CORE_GOVERNANCE] Tamper attempt detected in code submission. Operation blocked and reported to Super Admins.`;
        }
    }

    analyticsService.trackEvent('totalSubmissions');
    await persistenceService.saveSubmission(submission);
    
    await this.logActivity({
      userId: submission.submittedBy,
      userName: submission.userName,
      action: 'Submitted',
      entity: 'Project',
      details: `Project code submission for review`,
      projectId: submission.projectId,
      type: 'submission'
    });
  }

  async setSubmissionStatus(submissionId: string, projectId: string, status: 'approved' | 'rejected'): Promise<void> {
    if (!authService.meetsRequirement('reviewer')) {
       throw new Error("Forbidden: Insufficient privileges for code review actions.");
    }
    
    const submissions = await persistenceService.listSubmissions(projectId);
    const sub = submissions.find(s => s.id === submissionId);
    if (!sub) return;

    const user = authService.getCurrentUser();

    if (status === 'approved') {
      analyticsService.trackEvent('totalApprovals');
      analyticsService.trackReviewDelay(Date.now() - sub.timestamp);
    }

    sub.status = status;
    await persistenceService.saveSubmission(sub);

    const project = await persistenceService.getProject(projectId);
    if (project) {
      if (status === 'approved') project.status = 'committed';
      await persistenceService.saveProject(project);
    }

    if (user) {
      await this.logActivity({
        userId: user.id,
        userName: user.name,
        action: status === 'approved' ? 'Approved Submission' : 'Rejected Submission',
        entity: 'Submission',
        details: `${status === 'approved' ? 'Approved' : 'Rejected'} code submission for project ${project?.name || projectId}`,
        projectId,
        type: 'approval',
        metadata: { submissionId, status }
      });
    }
  }

  // Repository & Commits
  async linkRepository(projectId: string, repo: Repository): Promise<void> {
    if (!authService.meetsRequirement('developer')) {
      throw new Error("Forbidden: Insufficient privileges for repository linkage.");
    }

    const project = await persistenceService.getProject(projectId);
    if (!project) throw new Error("Project not found.");

    project.repositoryIds = [...(project.repositoryIds || []), repo.id];
    await persistenceService.saveProject(project);
    await persistenceService.saveRepository(repo);

    const user = authService.getCurrentUser();
    if (user) {
      await this.logActivity({
        userId: user.id,
        userName: user.name,
        action: 'Linked Repository',
        entity: 'Repository',
        details: `Linked repository ${repo.name} to project ${project.name}`,
        projectId,
        type: 'repository',
        metadata: { repoId: repo.id, repoUrl: repo.url }
      });
    }
  }

  async pushCommit(projectId: string, commitDetails: string): Promise<void> {
    if (!authService.meetsRequirement('developer')) {
      throw new Error("Forbidden: Insufficient privileges for commit actions.");
    }

    const user = authService.getCurrentUser();
    if (user) {
      await this.logActivity({
        userId: user.id,
        userName: user.name,
        action: 'Pushed Commit',
        entity: 'Project',
        details: `Pushed version: ${commitDetails}`,
        projectId,
        type: 'commit'
      });
    }
  }
}

export const engineeringService = new EngineeringService();
