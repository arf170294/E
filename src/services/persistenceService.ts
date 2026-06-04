import { Chat, ChatMessage, Project, Submission, ActivityLog, AppNotification, Repository, User, WorkflowState, BuildCheckpoint, FeedbackEntry } from "../types";
import { configService } from "./configService";
import { analyticsService } from "./analyticsService";
import { SupabasePersistenceAdapter } from "./database/supabasePersistenceAdapter";
import { secretManagementService } from "./secretManagementService";

export interface PersistenceMetadata {
  lastSyncedAt?: number;
  provider: 'local' | 'cloud_edge' | 'firestore' | 'memory';
  status: 'online' | 'offline' | 'syncing' | 'error';
}

/**
 * Standardized interface for backend-ready persistence.
 * Prepares the application for transition to Cloudflare D1 or Firestore.
 */
export interface IPersistenceAdapter {
  // Conversations
  saveChat(chat: Chat): Promise<void>;
  getChat(id: string): Promise<Chat | null>;
  listChats(userId: string): Promise<Chat[]>;
  listAllChats(): Promise<Chat[]>;
  deleteChat(id: string): Promise<void>;
  
  // History
  saveMessages(chatId: string, messages: ChatMessage[]): Promise<void>;
  
  // Projects & Governance
  saveProject(project: Project): Promise<void>;
  getProject(id: string): Promise<Project | null>;
  listProjects(userId: string): Promise<Project[]>;
  listAllProjects(): Promise<Project[]>;
  
  // Submissions & Workflows
  saveSubmission(submission: Submission): Promise<void>;
  listSubmissions(projectId: string): Promise<Submission[]>;
  
  // Activity & Audit
  saveActivity(log: ActivityLog): Promise<void>;
  listActivity(filters?: any): Promise<ActivityLog[]>;
  
  // Workflow States & Recovery
  saveWorkflowState(state: WorkflowState): Promise<void>;
  getWorkflowState(userId: string, type: string): Promise<WorkflowState | null>;
  clearWorkflowState(userId: string, type: string): Promise<void>;
  
  // Notifications
  saveNotification(notif: AppNotification): Promise<void>;
  listNotifications(userId: string): Promise<AppNotification[]>;
  
  // Feedback
  saveFeedback(feedback: FeedbackEntry): Promise<void>;
  
  // Repositories
  saveRepository(repo: Repository): Promise<void>;
  listRepositories(): Promise<Repository[]>;
  
  // Token Accounting
  updateTokenUsage(userId: string, tokensIn: number, tokensOut: number): Promise<void>;
  
  // Generic Entity Persistence (for simulation scale)
  listEntities<T>(entityType: string): Promise<T[]>;
  saveEntities<T>(entityType: string, entities: T[]): Promise<void>;

  // UI State & preferences
  saveUIState(key: string, state: any): Promise<void>;
  getUIState<T>(key: string): Promise<T | null>;
  saveSecret?(key: string, value: string): Promise<void>;

  // Metadata & Sync
  getMetadata(): PersistenceMetadata;
  sync(): Promise<void>;
  autosave(userId: string, type: string, data: any): Promise<void>;
  getAutosave<T>(userId: string, type: string): Promise<T | null>;
  clearAutosave(userId: string, type: string): Promise<void>;
  
  // Checkpoints & Rollback
  saveCheckpoint(checkpoint: BuildCheckpoint): Promise<void>;
  listCheckpoints(chatId: string): Promise<BuildCheckpoint[]>;
  getCheckpoint(id: string): Promise<BuildCheckpoint | null>;
  deleteCheckpoint(id: string): Promise<void>;
  performOperationalCleanup(): Promise<void>;
  clearAll(): Promise<void>;
}

/**
 * Local implementation of persistence using window.localStorage.
 * Enhanced with support for all architectural entities.
 */
class LocalPersistenceAdapter implements IPersistenceAdapter {
  private KEYS = {
    CHATS: 'edya_chats_persistence',
    PROJECTS: 'edya_projects_persistence',
    SUBMISSIONS: 'edya_submissions_persistence',
    ACTIVITY: 'edya_activity_persistence',
    NOTIFICATIONS: 'edya_notifications_persistence',
    REPOS: 'edya_repositories_persistence',
    USAGE: 'edya_token_usage',
    AGENTS: 'edya_agents_persistence',
    POLICIES: 'edya_policies_persistence',
    PROVIDERS: 'edya_providers_persistence',
    SERVERS: 'edya_servers_persistence',
    USERS: 'edya_users_persistence',
    CONNECTORS: 'edya_connectors_persistence',
    SEARCH_HISTORY: 'edya_search_history_persistence',
    CODING_PROJECTS: 'edya_coding_projects_persistence',
    CODING_TASKS: 'edya_coding_tasks_persistence',
    FEEDBACKS: 'edya_feedbacks_persistence',
    WORKFLOW_STATES: 'edya_workflow_states_persistence',
    AUTOSAVES: 'edya_cloud_autosaves_persistence',
    CHECKPOINTS: 'edya_checkpoints_persistence'
  };

  async saveChat(chat: Chat): Promise<void> {
    const chats = await this.listAllInternal<Chat>(this.KEYS.CHATS);
    const index = chats.findIndex(c => c.id === chat.id);
    if (index >= 0) chats[index] = chat;
    else chats.push(chat);
    this.saveAllInternal(this.KEYS.CHATS, chats);
  }

  async getChat(id: string): Promise<Chat | null> {
    const chats = await this.listAllInternal<Chat>(this.KEYS.CHATS);
    return chats.find(c => c.id === id) || null;
  }

  async listChats(userId: string): Promise<Chat[]> {
    analyticsService.trackEvent('retrievalUsage');
    // In local sandbox client storage, return all saved conversations to ensure history
    // is preserved when user switches simulation roles (e.g. guest to super_admin).
    return this.listAllInternal<Chat>(this.KEYS.CHATS);
  }

  async listAllChats(): Promise<Chat[]> {
    analyticsService.trackEvent('retrievalUsage');
    return this.listAllInternal<Chat>(this.KEYS.CHATS);
  }

  async deleteChat(id: string): Promise<void> {
    const chats = await this.listAllInternal<Chat>(this.KEYS.CHATS);
    const filtered = chats.filter(c => c.id !== id);
    this.saveAllInternal(this.KEYS.CHATS, filtered);
  }

  async saveMessages(chatId: string, messages: ChatMessage[]): Promise<void> {
    const chat = await this.getChat(chatId);
    if (chat) {
      chat.messages = messages;
      await this.saveChat(chat);
    }
  }

  // --- Projects ---
  async saveProject(project: Project): Promise<void> {
    const items = await this.listAllInternal<Project>(this.KEYS.PROJECTS);
    const index = items.findIndex(i => i.id === project.id);
    if (index >= 0) items[index] = project;
    else items.push(project);
    this.saveAllInternal(this.KEYS.PROJECTS, items);
  }

  async getProject(id: string): Promise<Project | null> {
    const items = await this.listAllInternal<Project>(this.KEYS.PROJECTS);
    return items.find(i => i.id === id) || null;
  }

  async listProjects(userId: string): Promise<Project[]> {
    analyticsService.trackEvent('retrievalUsage');
    const items = await this.listAllInternal<Project>(this.KEYS.PROJECTS);
    return items.filter(i => i.memberIds?.includes(userId) || i.ownerId === userId);
  }

  async listAllProjects(): Promise<Project[]> {
    analyticsService.trackEvent('retrievalUsage');
    return this.listAllInternal<Project>(this.KEYS.PROJECTS);
  }

  // --- Submissions ---
  async saveSubmission(submission: Submission): Promise<void> {
    const items = await this.listAllInternal<Submission>(this.KEYS.SUBMISSIONS);
    const index = items.findIndex(i => i.id === submission.id);
    if (index >= 0) items[index] = submission;
    else items.push(submission);
    this.saveAllInternal(this.KEYS.SUBMISSIONS, items);
  }

  async listSubmissions(projectId: string): Promise<Submission[]> {
    analyticsService.trackEvent('retrievalUsage');
    const items = await this.listAllInternal<Submission>(this.KEYS.SUBMISSIONS);
    return items.filter(i => i.projectId === projectId);
  }

  // --- Activity ---
  async saveActivity(log: ActivityLog): Promise<void> {
    const items = await this.listAllInternal<ActivityLog>(this.KEYS.ACTIVITY);
    items.unshift(log); // newest first
    this.saveAllInternal(this.KEYS.ACTIVITY, items.slice(0, 1000)); // cap at 1000 for local
  }

  async listActivity(filters?: any): Promise<ActivityLog[]> {
    return this.listAllInternal<ActivityLog>(this.KEYS.ACTIVITY);
  }

  // --- Workflow States ---
  async saveWorkflowState(state: WorkflowState): Promise<void> {
    const items = await this.listAllInternal<WorkflowState>(this.KEYS.WORKFLOW_STATES);
    const index = items.findIndex(i => i.userId === state.userId && i.type === state.type);
    if (index >= 0) items[index] = state;
    else items.push(state);
    this.saveAllInternal(this.KEYS.WORKFLOW_STATES, items);
  }

  async getWorkflowState(userId: string, type: string): Promise<WorkflowState | null> {
    const items = await this.listAllInternal<WorkflowState>(this.KEYS.WORKFLOW_STATES);
    return items.find(i => i.userId === userId && i.type === type) || null;
  }

  async clearWorkflowState(userId: string, type: string): Promise<void> {
    const items = await this.listAllInternal<WorkflowState>(this.KEYS.WORKFLOW_STATES);
    const filtered = items.filter(i => !(i.userId === userId && i.type === type));
    this.saveAllInternal(this.KEYS.WORKFLOW_STATES, filtered);
  }

  // --- Autosaves ---
  async autosave(userId: string, type: string, data: any): Promise<void> {
    const items = await this.listAllInternal<any>(this.KEYS.AUTOSAVES);
    const id = `${userId}_${type}`;
    const entry = { id, userId, type, data, updatedAt: Date.now() };
    const index = items.findIndex(i => i.id === id);
    if (index >= 0) items[index] = entry;
    else items.push(entry);
    this.saveAllInternal(this.KEYS.AUTOSAVES, items);
  }

  async getAutosave<T>(userId: string, type: string): Promise<T | null> {
    const items = await this.listAllInternal<any>(this.KEYS.AUTOSAVES);
    const id = `${userId}_${type}`;
    const entry = items.find(i => i.id === id);
    return entry ? entry.data : null;
  }

  async clearAutosave(userId: string, type: string): Promise<void> {
    const items = await this.listAllInternal<any>(this.KEYS.AUTOSAVES);
    const id = `${userId}_${type}`;
    const filtered = items.filter(i => i.id !== id);
    this.saveAllInternal(this.KEYS.AUTOSAVES, filtered);
  }

  // --- Checkpoints ---
  async saveCheckpoint(checkpoint: BuildCheckpoint): Promise<void> {
    const items = await this.listAllInternal<BuildCheckpoint>(this.KEYS.CHECKPOINTS);
    const index = items.findIndex(i => i.id === checkpoint.id);
    if (index >= 0) items[index] = checkpoint;
    else items.push(checkpoint);
    this.saveAllInternal(this.KEYS.CHECKPOINTS, items);
  }

  async listCheckpoints(chatId: string): Promise<BuildCheckpoint[]> {
    const items = await this.listAllInternal<BuildCheckpoint>(this.KEYS.CHECKPOINTS);
    return items.filter(i => i.chatId === chatId).sort((a, b) => b.timestamp - a.timestamp);
  }

  async getCheckpoint(id: string): Promise<BuildCheckpoint | null> {
    const items = await this.listAllInternal<BuildCheckpoint>(this.KEYS.CHECKPOINTS);
    return items.find(i => i.id === id) || null;
  }

  async deleteCheckpoint(id: string): Promise<void> {
    const items = await this.listAllInternal<BuildCheckpoint>(this.KEYS.CHECKPOINTS);
    const filtered = items.filter(i => i.id !== id);
    this.saveAllInternal(this.KEYS.CHECKPOINTS, filtered);
  }

  // --- Notifications ---
  async saveNotification(notif: AppNotification): Promise<void> {
    const items = await this.listAllInternal<AppNotification>(this.KEYS.NOTIFICATIONS);
    const index = items.findIndex(i => i.id === notif.id);
    if (index >= 0) items[index] = notif;
    else items.push(notif);
    this.saveAllInternal(this.KEYS.NOTIFICATIONS, items);
  }

  async listNotifications(userId: string): Promise<AppNotification[]> {
    const items = await this.listAllInternal<AppNotification>(this.KEYS.NOTIFICATIONS);
    return items.filter(i => i.userId === userId);
  }

  // --- Feedback ---
  async saveFeedback(fb: FeedbackEntry): Promise<void> {
    const items = await this.listAllInternal<FeedbackEntry>(this.KEYS.FEEDBACKS);
    const index = items.findIndex(i => i.id === fb.id);
    if (index >= 0) items[index] = fb;
    else items.push(fb);
    this.saveAllInternal(this.KEYS.FEEDBACKS, items);
  }

  // --- Repositories ---
  async saveRepository(repo: Repository): Promise<void> {
    const items = await this.listAllInternal<Repository>(this.KEYS.REPOS);
    const index = items.findIndex(i => i.id === repo.id);
    if (index >= 0) items[index] = repo;
    else items.push(repo);
    this.saveAllInternal(this.KEYS.REPOS, items);
  }

  async listRepositories(): Promise<Repository[]> {
    return this.listAllInternal<Repository>(this.KEYS.REPOS);
  }

  async updateTokenUsage(userId: string, tokensIn: number, tokensOut: number): Promise<void> {
    const usageStr = localStorage.getItem(this.KEYS.USAGE) || '{}';
    const usage = JSON.parse(usageStr);
    const userUsage = usage[userId] || { tokensIn: 0, tokensOut: 0 };
    
    usage[userId] = {
      tokensIn: (userUsage.tokensIn || 0) + tokensIn,
      tokensOut: (userUsage.tokensOut || 0) + tokensOut
    };
    
    localStorage.setItem(this.KEYS.USAGE, JSON.stringify(usage));
  }

  async listEntities<T>(entityType: string): Promise<T[]> {
    const key = (this.KEYS as any)[entityType.toUpperCase()] || `edya_${entityType}_persistence`;
    return this.listAllInternal<T>(key);
  }

  async saveEntities<T>(entityType: string, entities: T[]): Promise<void> {
    const key = (this.KEYS as any)[entityType.toUpperCase()] || `edya_${entityType}_persistence`;
    this.saveAllInternal(key, entities);
  }

  async saveUIState(key: string, state: any): Promise<void> {
    localStorage.setItem(`edya_ui_${key}`, JSON.stringify(state));
  }

  async getUIState<T>(key: string): Promise<T | null> {
    const data = localStorage.getItem(`edya_ui_${key}`);
    try {
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  getMetadata(): PersistenceMetadata {
    return { 
      provider: 'local',
      status: 'online'
    };
  }

  async sync(): Promise<void> {
    console.log("Persistence: Local sync complete (no-op).");
  }

  async clearAll(): Promise<void> {
    Object.values(this.KEYS).forEach(key => localStorage.removeItem(key));
    // Also clear UI states
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('edya_ui_')) {
            localStorage.removeItem(key);
            i--; // adjust index after removal
        }
    }
  }

  async performOperationalCleanup(): Promise<void> {
    // Lifecycle Management: Remove temporary autosaves older than 48 hours
    const items = await this.listAllInternal<any>(this.KEYS.AUTOSAVES);
    const fortyEightHoursAgo = Date.now() - (48 * 60 * 60 * 1000);
    const filtered = items.filter(i => {
      const isTemporary = i.type === 'draft' || i.type === 'temp_analysis';
      if (isTemporary && i.updatedAt < fortyEightHoursAgo) return false;
      return true;
    });
    
    if (filtered.length !== items.length) {
      console.info(`[Lifecycle] Cleaned up ${items.length - filtered.length} temporary analysis artefacts.`);
      this.saveAllInternal(this.KEYS.AUTOSAVES, filtered);
    }
  }

  private async listAllInternal<T>(key: string): Promise<T[]> {
    try {
      if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
        return [];
      }
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  private saveAllInternal(key: string, data: any[]): void {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return;
    }
    localStorage.setItem(key, JSON.stringify(data));
  }
}

/**
 * Architectural preparation for portable edge persistence.
 * This adapter is designed to interface with modern cloud edge databases (e.g., D1, Firestore, Supabase).
 */
class EdgePersistenceAdapter extends LocalPersistenceAdapter {
  override async sync(): Promise<void> {
    console.log("Edge Persistence: Syncing local buffer with cloud operational layer...");
    // 1. Collect dirty records from local cache
    // 2. Transmit to edge-agnostic sync endpoint
    // 3. Resolve conflicts and update local state
    await new Promise(resolve => setTimeout(resolve, 800)); // Simulate cloud latency
    console.log("Edge Persistence: Cloud sync successful.");
  }

  override getMetadata(): PersistenceMetadata {
    return { 
      provider: 'cloud_edge',
      status: 'online'
    };
  }
}

export class PersistenceService {
  private adapter: IPersistenceAdapter;
  private syncTimer: any = null;

  constructor() {
    this.runPersistenceMigration();
    // Detect provider based on environment/config - default to local for portability
    const provider = configService.get<string>('persistence.provider');
    const safeEnv = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : (process.env || {});
    const hasSupabase = !!safeEnv.VITE_SUPABASE_URL && !!safeEnv.VITE_SUPABASE_ANON_KEY;

    if (provider === 'supabase' || (hasSupabase && provider !== 'local')) {
      this.adapter = new SupabasePersistenceAdapter();
    } else {
      this.adapter = new LocalPersistenceAdapter();
    }
    
    this.startAutoSync();
  }

  private startAutoSync() {
    const interval = configService.get<number>('persistence.syncInterval');
    if (interval > 0) {
      this.syncTimer = setInterval(() => this.sync(), interval);
    }
  }

  private runPersistenceMigration() {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return;
    }

    const migrationMap: Record<string, string> = {
      'constructProjects': 'workforceProjects',
      'constructState': 'workforceState',
      'constructTabs': 'workforceTabs',
      'aiConstructProjects': 'workforceProjects',
      'edya_ui_constructProjects': 'edya_ui_workforceProjects',
      'edya_ui_constructState': 'edya_ui_workforceState',
      'edya_ui_constructTabs': 'edya_ui_workforceTabs',
      'edya_ui_aiConstructProjects': 'edya_ui_workforceProjects',
      'edya_ui_activeConstructTab': 'edya_ui_activeWorkforceTab',
      'edya_ui_selectedAIConstructProjectId': 'edya_ui_selectedWorkforceProjectId',
      'activeConstructTab': 'activeWorkforceTab',
      'selectedAIConstructProjectId': 'selectedWorkforceProjectId'
    };

    try {
      for (const [oldKey, newKey] of Object.entries(migrationMap)) {
        const value = localStorage.getItem(oldKey);
        if (value !== null) {
          if (localStorage.getItem(newKey) === null) {
            localStorage.setItem(newKey, value);
            console.log(`[Persistence Migration] Moved legacy key "${oldKey}" to "${newKey}"`);
          }
          localStorage.removeItem(oldKey);
        }
      }

      // Normalize activeView
      const savedView = localStorage.getItem('edya_ui_activeView');
      if (savedView) {
        try {
          const parsed = JSON.parse(savedView);
          if (parsed === 'ai_construct' || parsed === 'ai_workforce' || parsed === 'construct') {
            localStorage.setItem('edya_ui_activeView', JSON.stringify('workforce'));
            console.log('[Persistence Migration] Normalized activeView from legacy list to "workforce"');
          }
        } catch (e) {}
      }

      // Normalize activeEdyaHubPanel
      const savedPanel = localStorage.getItem('edya_ui_activeEdyaHubPanel');
      if (savedPanel) {
        try {
          const parsed = JSON.parse(savedPanel);
          if (parsed === 'construct' || parsed === 'ai_construct' || parsed === 'ai_workforce') {
            localStorage.setItem('edya_ui_activeEdyaHubPanel', JSON.stringify('workforce'));
            console.log('[Persistence Migration] Normalized activeEdyaHubPanel to "workforce"');
          }
        } catch (e) {}
      }
    } catch (e) {
      console.error('[Persistence Migration Error]', e);
    }
  }

  setAdapter(adapter: IPersistenceAdapter) {
    this.adapter = adapter;
  }

  get currentAdapter() {
    return this.adapter;
  }

  // --- Persistence Abstractions ---
  
  async saveChat(chat: Chat) { 
    // Redact secrets from chat messages before saving
    if (chat.messages) {
      chat.messages = chat.messages.map(m => ({
        ...m,
        text: secretManagementService.redact(m.text)
      }));
    }
    return this.adapter.saveChat(chat); 
  }
  async getChat(id: string) { return this.adapter.getChat(id); }
  async listChats(userId: string) { return this.adapter.listChats(userId); }
  async listAllChats() { return this.adapter.listAllChats(); }
  async listAllBuilds(currentUser: User): Promise<Chat[]> {
    if (currentUser.role !== 'super_admin') {
      throw new Error(`Unauthorized: Role '${currentUser.role}' is not permitted to execute global build queries.`);
    }
    const chats = await this.listAllChats();
    return chats.filter(c => c.type === 'edya_build');
  }

  filterChatsByVisibility(chats: Chat[], currentUser: User, projects: Project[]): Chat[] {
    const assignedProjectIds = projects
      .filter(p => p.memberIds?.includes(currentUser.id) || p.ownerId === currentUser.id || p.responsibleAdmin === currentUser.id)
      .map(p => p.id);

    return chats.filter(c => {
      // Chat visibility must remain untouched as per instructions
      if (c.type !== 'edya_build') {
        return true;
      }

      // 1. Super Admin: All user builds
      if (currentUser.role === 'super_admin') {
        return true;
      }

      // 2. Admin: Own, Team, Assigned Project. No Global Build visibility
      if (currentUser.role === 'admin') {
        if (c.userId === currentUser.id) return true;
        if (c.linkedProjectId && assignedProjectIds.includes(c.linkedProjectId)) return true;
        if (c.memberIds?.includes(currentUser.id)) return true;
        return false;
      }

      // 3. Developer / Reviewer: Own, Assigned Project / Review
      if (currentUser.role === 'developer' || currentUser.role === 'reviewer') {
        if (c.userId === currentUser.id) return true;
        if (c.linkedProjectId && assignedProjectIds.includes(c.linkedProjectId)) return true;
        if (c.memberIds?.includes(currentUser.id)) return true;
        return false;
      }

      // 4. Public / System User: Own only
      if (c.userId === currentUser.id) return true;

      return false;
    });
  }
  async deleteChat(id: string) { return this.adapter.deleteChat(id); }

  async saveProject(project: Project) { return this.adapter.saveProject(project); }
  async getProject(id: string) { return this.adapter.getProject(id); }
  async listProjects(userId: string) { return this.adapter.listProjects(userId); }
  async listAllProjects() { return this.adapter.listAllProjects(); }

  async saveSubmission(submission: Submission) { return this.adapter.saveSubmission(submission); }
  async listSubmissions(projectId: string) { return this.adapter.listSubmissions(projectId); }

  async saveActivity(log: ActivityLog) { 
    if (log.details) {
      log.details = secretManagementService.redact(log.details);
    }
    return this.adapter.saveActivity(log); 
  }
  async listActivity(filters?: any) { return this.adapter.listActivity(filters); }

  async saveWorkflowState(state: WorkflowState) { return this.adapter.saveWorkflowState(state); }
  async getWorkflowState(userId: string, type: string) { return this.adapter.getWorkflowState(userId, type); }
  async clearWorkflowState(userId: string, type: string) { return this.adapter.clearWorkflowState(userId, type); }

  async saveNotification(notif: AppNotification) { return this.adapter.saveNotification(notif); }
  async listNotifications(userId: string) { return this.adapter.listNotifications(userId); }

  async saveFeedback(feedback: FeedbackEntry) { return this.adapter.saveFeedback(feedback); }

  async saveRepository(repo: Repository) { return this.adapter.saveRepository(repo); }
  async listRepositories() { return this.adapter.listRepositories(); }

  async updateTokenUsage(userId: string, tokensIn: number, tokensOut: number) {
    return this.adapter.updateTokenUsage(userId, tokensIn, tokensOut);
  }
  
  async autosave(userId: string, type: string, data: any) {
    return this.adapter.autosave(userId, type, data);
  }

  async getAutosave<T>(userId: string, type: string) {
    return this.adapter.getAutosave<T>(userId, type);
  }

  async clearAutosave(userId: string, type: string) {
    return this.adapter.clearAutosave(userId, type);
  }

  async saveCheckpoint(checkpoint: BuildCheckpoint) { return this.adapter.saveCheckpoint(checkpoint); }
  async listCheckpoints(chatId: string) { return this.adapter.listCheckpoints(chatId); }
  async getCheckpoint(id: string) { return this.adapter.getCheckpoint(id); }
  async deleteCheckpoint(id: string) { return this.adapter.deleteCheckpoint(id); }
  async performOperationalCleanup() { return this.adapter.performOperationalCleanup(); }

  async saveUIState(key: string, state: any) { return this.adapter.saveUIState(key, state); }
  async getUIState<T>(key: string) { return this.adapter.getUIState<T>(key); }

  async saveSecret(key: string, value: string) {
    return this.adapter.saveUIState(`secret_${key}`, value);
  }

  /**
   * Tracks operational validation milestones in staging.
   */
  async logOperationalValidation(milestone: string, details: any = {}) {
    const isVal = configService.isEnv('validation') || configService.isEnv('staging');
    if (!isVal) return;

    console.info(`[Validation] ${milestone}`, details);
    
    // In a real cloud env, this would be sent to a dedicated validation log endpoint
    await this.saveActivity({
      id: `val-${Date.now()}`,
      userId: 'system',
      userName: 'Operational Validator',
      action: milestone,
      entity: 'Validation',
      details: JSON.stringify(details),
      timestamp: Date.now(),
      type: 'lifecycle'
    });
  }

  async listEntities<T>(entityType: string) { return this.adapter.listEntities<T>(entityType); }
  async saveEntities<T>(entityType: string, entities: T[]) { return this.adapter.saveEntities<T>(entityType, entities); }

  async sync() {
    return this.adapter.sync();
  }

  async clearAll() {
    return this.adapter.clearAll();
  }

  getMetadata() {
    return this.adapter.getMetadata();
  }
}

export const persistenceService = new PersistenceService();
