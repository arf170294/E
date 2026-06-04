import { TraceEvent, CollaboratorAgent, DecomposedTask } from './types';

export interface CollaborationMessage {
  id: string;
  senderId: string;
  receiverId: string;
  timestamp: string;
  subject: string;
  body: string;
  attachedTaskId?: string;
  variablesScope?: Record<string, any>;
}

export class AgentCollaborationProtocol {
  private static instance: AgentCollaborationProtocol;
  private messagesHistory: CollaborationMessage[] = [];

  private constructor() {}

  static getInstance(): AgentCollaborationProtocol {
    if (!AgentCollaborationProtocol.instance) {
      AgentCollaborationProtocol.instance = new AgentCollaborationProtocol();
    }
    return AgentCollaborationProtocol.instance;
  }

  createHandoffMessage(
    sender: CollaboratorAgent,
    receiverId: string,
    task: DecomposedTask,
    summary: string,
    variablesScope?: Record<string, any>
  ): CollaborationMessage {
    const message: CollaborationMessage = {
      id: `msg-${Math.round(Math.random() * 900000 + 100000)}`,
      senderId: sender.id,
      receiverId,
      timestamp: new Date().toISOString(),
      subject: `Task Handoff: ${task.title}`,
      body: `Agent [${sender.name}] completed work phase. Delegating to next collaborator [${receiverId}]. Summary: ${summary}`,
      attachedTaskId: task.id,
      variablesScope: variablesScope || {}
    };

    this.messagesHistory.push(message);
    return message;
  }

  getMessagesForAgent(agentId: string): CollaborationMessage[] {
    return this.messagesHistory.filter(m => m.receiverId === agentId || m.senderId === agentId);
  }

  getAllMessages(): CollaborationMessage[] {
    return this.messagesHistory;
  }

  clearHistory() {
    this.messagesHistory = [];
  }
}
export const agentCollaborationProtocol = AgentCollaborationProtocol.getInstance();
