import { OnboardingState, OnboardingHint, User, ViewType } from "../types";
import { persistenceService } from "./persistenceService";

/**
 * Onboarding Service for first-use experience.
 * Prepared for controlled public onboarding in staging deployments.
 */
class OnboardingService {
  private STORAGE_KEY = 'edya_onboarding_state';

  private defaultHints: OnboardingHint[] = [
    {
      id: 'first_login',
      targetView: 'edya_chat',
      title: 'Welcome to EDYA Chat',
      message: 'Your intelligent orchestration environment is ready. Start a conversation to explore system capabilities.',
      priority: 'high',
      actionLabel: 'Quick Start',
    },
    {
      id: 'project_creation',
      targetView: 'projects',
      title: 'Initialise your first Project',
      message: 'Projects help you organise workflows, submissions, and deployments in one central place.',
      priority: 'medium',
      actionLabel: 'Create Project',
    },
    {
      id: 'welcome_builder',
      targetView: 'builder',
      title: 'Welcome to EDYA Engine',
      message: 'This is where you turn natural language into polished applications. Start by describing your idea.',
      priority: 'high',
      actionLabel: 'Launch Example',
    },
    {
      id: 'repo_linking',
      targetView: 'settings',
      title: 'Connect your Repository',
      message: 'Linking a GitHub repository allows EDYA to sync your builds and manage codebase history.',
      priority: 'medium',
      actionLabel: 'Go to Connectors',
      actionView: 'settings'
    },
    {
      id: 'team_invite',
      targetView: 'users',
      title: 'Invite your Team',
      message: 'Collaboration is key to architectural success. Invite colleagues to your workspace.',
      priority: 'medium',
      actionLabel: 'Invite Members',
    },
    {
      id: 'first_upload',
      targetView: 'edya_chat',
      title: 'Architecture Retrieval',
      message: 'Upload existing documentation or codebases to ground the AI in your specific technical context.',
      priority: 'medium',
      actionLabel: 'Try Upload',
    },
    {
      id: 'workflow_submission',
      targetView: 'builder',
      title: 'Collaborative Workflows',
      message: 'Submit your architectural builds for review to ensure deployment-ready quality.',
      priority: 'low',
      actionLabel: 'View Review Flow',
    }
  ];

  async getState(userId: string): Promise<OnboardingState> {
    const state = await persistenceService.getUIState<OnboardingState>(`${this.STORAGE_KEY}_${userId}`);
    if (state) return state;

    return {
      userId,
      isFirstUse: true,
      completedSteps: [],
      dismissedHints: [],
      setupProgress: 0,
      lastStepAt: Date.now()
    };
  }

  async saveState(state: OnboardingState): Promise<void> {
    await persistenceService.saveUIState(`${this.STORAGE_KEY}_${state.userId}`, state);
  }

  async completeStep(userId: string, stepId: string): Promise<OnboardingState> {
    const state = await this.getState(userId);
    if (!state.completedSteps.includes(stepId)) {
      state.completedSteps.push(stepId);
      state.isFirstUse = false;
      state.lastStepAt = Date.now();
      state.setupProgress = Math.min(100, Math.round((state.completedSteps.length / 7) * 100)); // Adjusted to 7 steps
      await this.saveState(state);
    }
    return state;
  }

  async dismissHint(userId: string, hintId: string): Promise<OnboardingState> {
    const state = await this.getState(userId);
    if (!state.dismissedHints.includes(hintId)) {
      state.dismissedHints.push(hintId);
      await this.saveState(state);
    }
    return state;
  }

  async getRelevantHints(userId: string, currentView: ViewType, userRole: string): Promise<OnboardingHint[]> {
    const state = await this.getState(userId);
    
    // Filter out internal engineering hints for public users
    const isPublicUser = userRole === 'public_user';

    return this.defaultHints.filter(hint => {
      // 1. Check persistence
      if (state.dismissedHints.includes(hint.id)) return false;
      if (state.completedSteps.includes(hint.id)) return false;

      // 2. Check view relevance
      const viewMatch = hint.targetView === 'all' || hint.targetView === currentView;
      if (!viewMatch) return false;

      // 3. Security/Boundary Check
      if (isPublicUser) {
        const publicSafeHints = ['first_login', 'project_creation', 'welcome_builder', 'first_upload', 'workflow_submission'];
        if (!publicSafeHints.includes(hint.id)) return false;
      }

      return true;
    });
  }

  async resetOnboarding(userId: string): Promise<void> {
    const freshState: OnboardingState = {
      userId,
      isFirstUse: true,
      completedSteps: [],
      dismissedHints: [],
      setupProgress: 0,
      lastStepAt: Date.now()
    };
    await this.saveState(freshState);
  }
}

export const onboardingService = new OnboardingService();
