import { Chat, ChatMessage, Project, Submission, ActivityLog, AppNotification, Repository, WorkflowState, BuildCheckpoint, FeedbackEntry } from "../../types";
import { IPersistenceAdapter, PersistenceMetadata } from "../persistenceService";
import { supabase } from "../../lib/supabase";

/**
 * Supabase implementation of persistence.
 * Connects all architectural entities to PostgreSQL tables.
 */
export class SupabasePersistenceAdapter implements IPersistenceAdapter {
  
  async saveChat(chat: Chat): Promise<void> {
    await supabase.from('chats').upsert(chat);
  }

  async getChat(id: string): Promise<Chat | null> {
    const { data } = await supabase.from('chats').select('*').eq('id', id).single();
    return data;
  }

  async listChats(userId: string): Promise<Chat[]> {
    const { data } = await supabase.from('chats').select('*').or(`userId.eq.${userId},memberIds.cs.{${userId}}`);
    return data || [];
  }

  async listAllChats(): Promise<Chat[]> {
    const { data } = await supabase.from('chats').select('*');
    return data || [];
  }

  async deleteChat(id: string): Promise<void> {
    await supabase.from('chats').delete().eq('id', id);
  }

  async saveMessages(chatId: string, messages: ChatMessage[]): Promise<void> {
    await supabase.from('chats').update({ messages }).eq('id', chatId);
  }

  async saveProject(project: Project): Promise<void> {
    await supabase.from('projects').upsert(project);
  }

  async getProject(id: string): Promise<Project | null> {
    const { data } = await supabase.from('projects').select('*').eq('id', id).single();
    return data;
  }

  async listProjects(userId: string): Promise<Project[]> {
    const { data } = await supabase.from('projects').select('*').or(`ownerId.eq.${userId},memberIds.cs.{${userId}}`);
    return data || [];
  }

  async listAllProjects(): Promise<Project[]> {
    const { data } = await supabase.from('projects').select('*');
    return data || [];
  }

  async saveSubmission(submission: Submission): Promise<void> {
    await supabase.from('submissions').upsert(submission);
  }

  async listSubmissions(projectId: string): Promise<Submission[]> {
    const { data } = await supabase.from('submissions').select('*').eq('projectId', projectId);
    return data || [];
  }

  async saveActivity(log: ActivityLog): Promise<void> {
    await supabase.from('activities').insert(log);
  }

  async listActivity(filters?: any): Promise<ActivityLog[]> {
    let query = supabase.from('activities').select('*').order('timestamp', { ascending: false });
    if (filters?.userId) query = query.eq('userId', filters.userId);
    const { data } = await query;
    return data || [];
  }

  async saveWorkflowState(state: WorkflowState): Promise<void> {
    await supabase.from('workflow_states').upsert(state);
  }

  async getWorkflowState(userId: string, type: string): Promise<WorkflowState | null> {
    const { data } = await supabase.from('workflow_states').select('*').match({ userId, type }).single();
    return data;
  }

  async clearWorkflowState(userId: string, type: string): Promise<void> {
    await supabase.from('workflow_states').delete().match({ userId, type });
  }

  async saveNotification(notif: AppNotification): Promise<void> {
    await supabase.from('notifications').upsert(notif);
  }

  async listNotifications(userId: string): Promise<AppNotification[]> {
    const { data } = await supabase.from('notifications').select('*').eq('userId', userId);
    return data || [];
  }

  async saveFeedback(feedback: FeedbackEntry): Promise<void> {
    await supabase.from('feedbacks').upsert(feedback);
  }

  async saveRepository(repo: Repository): Promise<void> {
    await supabase.from('repositories').upsert(repo);
  }

  async listRepositories(): Promise<Repository[]> {
    const { data } = await supabase.from('repositories').select('*');
    return data || [];
  }

  async updateTokenUsage(userId: string, tokensIn: number, tokensOut: number): Promise<void> {
    const { data: user } = await supabase.from('profiles').select('tokensIn, tokensOut').eq('id', userId).single();
    if (user) {
      await supabase.from('profiles').update({
        tokensIn: (user.tokensIn || 0) + tokensIn,
        tokensOut: (user.tokensOut || 0) + tokensOut
      }).eq('id', userId);
    }
  }

  async listEntities<T>(entityType: string): Promise<T[]> {
    const { data } = await supabase.from(entityType.toLowerCase()).select('*');
    return data || [];
  }

  async saveEntities<T>(entityType: string, entities: T[]): Promise<void> {
    await supabase.from(entityType.toLowerCase()).upsert(entities as any);
  }

  async saveUIState(key: string, state: any): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase.from('user_settings').upsert({
        user_id: user.id,
        key: `ui_${key}`,
        value: state,
        updated_at: new Date().toISOString()
      });
    }
  }

  async getUIState<T>(key: string): Promise<T | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    const { data } = await supabase.from('user_settings').select('value').match({ user_id: user.id, key: `ui_${key}` }).single();
    return data?.value || null;
  }

  getMetadata(): PersistenceMetadata {
    return { 
      provider: 'cloud_edge',
      status: 'online'
    };
  }

  async sync(): Promise<void> {
    // Supabase is realtime, sync is mostly handled by the backend
  }

  async autosave(userId: string, type: string, data: any): Promise<void> {
    await supabase.from('autosaves').upsert({
      id: `${userId}_${type}`,
      userId,
      type,
      data,
      updatedAt: Date.now()
    });
  }

  async getAutosave<T>(userId: string, type: string): Promise<T | null> {
    const { data } = await supabase.from('autosaves').select('data').match({ userId, type }).single();
    return data?.data || null;
  }

  async clearAutosave(userId: string, type: string): Promise<void> {
    await supabase.from('autosaves').delete().match({ userId, type });
  }

  async saveCheckpoint(checkpoint: BuildCheckpoint): Promise<void> {
    await supabase.from('checkpoints').upsert(checkpoint);
  }

  async listCheckpoints(chatId: string): Promise<BuildCheckpoint[]> {
    const { data } = await supabase.from('checkpoints').select('*').eq('chatId', chatId).order('timestamp', { ascending: false });
    return data || [];
  }

  async getCheckpoint(id: string): Promise<BuildCheckpoint | null> {
    const { data } = await supabase.from('checkpoints').select('*').eq('id', id).single();
    return data;
  }

  async deleteCheckpoint(id: string): Promise<void> {
    await supabase.from('checkpoints').delete().eq('id', id);
  }

  async performOperationalCleanup(): Promise<void> {
    // Could implement a cleanup function for old autosaves
  }

  async clearAll(): Promise<void> {
    // Dangerous, usually not needed for cloud persistence unless debugging
  }
}
