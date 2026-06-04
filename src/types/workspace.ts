export type ViewType = 'builder' | 'chats' | 'projects' | 'users' | 'log' | 'teamchat' | 'history' | 'activity' | 'settings' | 'edya_chat' | 'operations' | 'onboarding' | 'feedback_management' | 'ai_workforce' | 'workforce' | 'notifications_full' | 'governance' | 'skill_studio' | 'admin_panel' | 'edya_core' | 'edya_hub';

export type SettingsPanelType = 'profile' | 'appearance' | 'security' | 'portal' | 'system' | 'github' | 'workforce' | 'connectors' | 'skills' | 'activity' | 'prompts' | 'governance' | 'editor' | 'runtime' | 'edya_core' | 'operations' | 'skill_studio' | 'admin_panel' | 'users' | 'interface_memory' | 'engine_maintenance' | 'design_repo' | 'permissions';

export interface EditorSettings {
  fontSize: number;
  wordWrap: 'on' | 'off';
  minimap: boolean;
  lineNumbers: 'on' | 'off';
  theme: 'vs-dark' | 'vs-light';
  tabSize: number;
  formatOnSave: boolean;
  fontLigatures: boolean;
  folding: boolean;
  indentGuides: boolean;
  stickyScroll: boolean;
}

export interface AppSettings {
  editor: EditorSettings;
  theme: 'dark' | 'light' | 'system';
  notifications: boolean;
  autoSave: boolean;
}

export interface BuildCheckpoint {
  id: string;
  chatId: string;
  title: string;
  genCode: string;
  timestamp: number;
  authorId: string;
}

export interface OperationSnapshot {
  id: string;
  type: string;
  payload: any;
  timestamp: number;
  userId: string;
  status: 'pending' | 'recovered' | 'discarded';
}

export interface OnboardingHint {
  id: string;
  targetView: ViewType | 'all';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high';
  actionLabel?: string;
  actionView?: ViewType;
}

export type EventCategory = 'code_commit' | 'security_scan' | 'approval_request' | 'deployment_ready' | 'threshold_exceeded' | 'manual_trigger';
export type TriggerType = 'Webhook' | 'Scheduled' | 'Rule-based' | 'Manual' | 'threshold-based' | 'webhook trigger' | 'escalation trigger';

export interface AutomationTrigger {
  id: string;
  name: string;
  event?: EventCategory;
  type: TriggerType;
  status: 'active' | 'inactive' | string;
  lastFired?: string | number;
  conditions?: string;
  category?: string;
  source?: string;
  rateLimit?: string;
  assignedOrchestrationIds?: string[];
  assignedAgents?: string[];
  retryPolicy?: any;
  healthState?: any;
  lastTriggered?: string | number;
  executionActions?: string[] | string;
}

export interface SearchHistoryItem {
  id: string;
  query?: string;
  timestamp: number;
  type?: string;
  title?: string;
}

export type OnboardingStep = 'welcome' | 'project_creation' | 'welcome_builder' | 'repo_link' | 'retrieval_guide' | 'team_invite' | 'submission_guided' | string;

export interface OnboardingState {
  userId: string;
  isFirstUse: boolean;
  completedSteps: string[];
  dismissedHints: string[];
  setupProgress: number; // 0-100
  lastStepAt: number;
}

export type PromptMode = 'engineering' | 'operational';
