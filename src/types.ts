export * from './types/auth';
export * from './types/projects';
export * from './types/agents';
export * from './types/governance';
export * from './types/runtime';
export * from './types/notifications';
export * from './types/workspace';
export * from './types/files';
export * from './types/tools';
export * from './types/models';
export * from './types/chats';
export * from './types/design';
export * from './types/designIntelligence';
export * from './types/documents';
export * from './types/oversight';
export * from './types/recovery';
export * from './types/secrets';
export * from './types/email';
export * from './types/git';

export interface WorkflowState {
  id: string;
  userId: string;
  type: 'chat_draft' | 'project_form' | 'submission_edit' | 'connector_setup';
  data: any;
  updatedAt: number;
  view?: any;
}
