/**
 * COLLABORATIVE ORCHESTRATION ENGINE
 * Models multi-user operational sessions, shared agent-to-agent negotiation loops,
 * and collaborative runtime tasks targeting layout stability.
 */

export interface CollaboratorActor {
  id: string;
  name: string;
  role: 'Human Administrator' | 'SRE Co-Pilot' | 'Autonomous Agent' | 'Governance Auditor';
  status: 'active' | 'idle' | 'offline';
  clientChannel: string; // e.g., "browser-tab-241", "node-process-7"
}

export interface SharedSessionTask {
  id: string;
  title: string;
  assignedTo: string; // actor ID or name
  status: 'pending' | 'in_progress' | 'completed';
  workflowContextId: string;
  complexity: 'low' | 'medium' | 'high';
}

export interface LiveMessage {
  id: string;
  actorName: string;
  timestamp: string;
  text: string;
  systemTag?: 'info' | 'critical' | 'success';
}

export class CollaborativeOrchestrationEngine {
  private static instance: CollaborativeOrchestrationEngine;
  private actors: CollaboratorActor[] = [];
  private collaborativeTasks: SharedSessionTask[] = [];
  private liveChatFeed: LiveMessage[] = [];

  private constructor() {
    this.bootstrapCollaborativeSession();
  }

  static getInstance(): CollaborativeOrchestrationEngine {
    if (!CollaborativeOrchestrationEngine.instance) {
      CollaborativeOrchestrationEngine.instance = new CollaborativeOrchestrationEngine();
    }
    return CollaborativeOrchestrationEngine.instance;
  }

  private bootstrapCollaborativeSession() {
    this.actors = [
      { id: 'usr-1', name: 'areefr3hman@gmail.com', role: 'Human Administrator', status: 'active', clientChannel: 'browser-main-frame' },
      { id: 'usr-2', name: 'lead-sre-bot@edya.io', role: 'SRE Co-Pilot', status: 'active', clientChannel: 'grpc-agent-bridge' },
      { id: 'agt-1', name: 'RuntimeHealthAgent', role: 'Autonomous Agent', status: 'active', clientChannel: 'loopback-core' },
      { id: 'agt-2', name: 'GovernanceAgent', role: 'Autonomous Agent', status: 'active', clientChannel: 'loopback-gov' }
    ];

    this.collaborativeTasks = [
      {
        id: 'coll-task-01',
        title: 'Calibrate rate-limiting jitter for External Calendar Sync v4 API',
        assignedTo: 'lead-sre-bot@edya.io',
        status: 'in_progress',
        workflowContextId: 'wf-booking-slot',
        complexity: 'medium'
      },
      {
        id: 'coll-task-02',
        title: 'Audit Stripe POS Callback whitelists against local security VPC bounds',
        assignedTo: 'RuntimeHealthAgent',
        status: 'pending',
        workflowContextId: 'wf-stripe-purchase',
        complexity: 'high'
      }
    ];

    this.liveChatFeed = [
      {
        id: 'msg-01',
        actorName: 'System Monitor',
        timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
        text: 'Multi-User Governance coordination bridge initialised.',
        systemTag: 'info'
      },
      {
        id: 'msg-02',
        actorName: 'areefr3hman@gmail.com',
        timestamp: new Date(Date.now() - 3600000 * 3.8).toISOString(),
        text: 'Is the GCal connector exception persisting under the current rate limit?'
      },
      {
        id: 'msg-03',
        actorName: 'RuntimeHealthAgent',
        timestamp: new Date(Date.now() - 3600000 * 3.5).toISOString(),
        text: 'Affirmative. External Calendar API returned status code 429. Restructuring backoff policies to avoid cascade failures on wf-booking-slot.',
        systemTag: 'success'
      }
    ];
  }

  getActors(): CollaboratorActor[] {
    return this.actors;
  }

  getTasks(): SharedSessionTask[] {
    return this.collaborativeTasks;
  }

  getChatFeed(): LiveMessage[] {
    return this.liveChatFeed;
  }

  addActor(actor: Omit<CollaboratorActor, 'id'>): CollaboratorActor {
    const newActor: CollaboratorActor = {
      ...actor,
      id: `usr-${Math.round(Math.random() * 100000)}`
    };
    this.actors.push(newActor);
    this.postMessage('System Monitor', `${actor.name} (${actor.role}) has joined the collaborative operational session.`, 'info');
    return newActor;
  }

  removeActor(id: string) {
    const index = this.actors.findIndex(a => a.id === id);
    if (index !== -1) {
      const actor = this.actors[index];
      this.actors.splice(index, 1);
      this.postMessage('System Monitor', `${actor.name} has disconnected.`, 'info');
    }
  }

  addTask(task: Omit<SharedSessionTask, 'id' | 'status'>): SharedSessionTask {
    const newTask: SharedSessionTask = {
      ...task,
      id: `coll-task-${Math.round(Math.random() * 100000)}`,
      status: 'pending'
    };
    this.collaborativeTasks.push(newTask);
    this.postMessage('System Monitor', `New collaborative task assigned to ${task.assignedTo}: "${task.title}"`, 'info');
    return newTask;
  }

  setTaskStatus(id: string, status: SharedSessionTask['status']) {
    const task = this.collaborativeTasks.find(t => t.id === id);
    if (task) {
      task.status = status;
      this.postMessage('System Monitor', `Task "${task.title}" updated to status: ${status.toUpperCase()}`, 'info');
    }
  }

  postMessage(actorName: string, text: string, systemTag?: LiveMessage['systemTag']) {
    const msg: LiveMessage = {
      id: `msg-${Math.round(Math.random() * 100000)}`,
      actorName,
      timestamp: new Date().toISOString(),
      text,
      systemTag
    };
    this.liveChatFeed.push(msg);
    // Keep it trimmed
    if (this.liveChatFeed.length > 50) {
      this.liveChatFeed.shift();
    }
  }

  clear() {
    this.collaborativeTasks = [];
    this.postMessage('System Monitor', 'Collaboration board and session memory wiped.', 'critical');
  }
}
