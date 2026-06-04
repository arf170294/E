// EDYA Workspace Storage Orchestrator - Local and Cloud Artifact Mapping Registry
import { SelfHostedStorageManager, LocalModelRegistry, RegisteredArtifact, StorageNode } from './distributedTopology';

export interface ArtifactReplicationState {
  artifactId: string;
  sourceNodeId: string;
  targetNodeId: string;
  replicationStatus: 'completed' | 'queued' | 'replicating' | 'failed';
  speedMbps: number;
  progressPercent: number;
}

export class ModelArtifactRegistry {
  private static instance: ModelArtifactRegistry;
  private replicationQueue: ArtifactReplicationState[] = [];
  private listeners: (() => void)[] = [];

  private constructor() {
    this.bootstrapReplicationStates();
  }

  static getInstance(): ModelArtifactRegistry {
    if (!ModelArtifactRegistry.instance) {
      ModelArtifactRegistry.instance = new ModelArtifactRegistry();
    }
    return ModelArtifactRegistry.instance;
  }

  onChange(listener: () => void) {
    this.listeners.push(listener);
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  private bootstrapReplicationStates() {
    this.replicationQueue = [
      {
        artifactId: 'art-deepseek-v3',
        sourceNodeId: 'store-nas-01',
        targetNodeId: 'store-local-disk',
        replicationStatus: 'completed',
        speedMbps: 450,
        progressPercent: 100
      },
      {
        artifactId: 'art-qwen-72b',
        sourceNodeId: 'store-r2-01',
        targetNodeId: 'store-nas-01',
        replicationStatus: 'replicating',
        speedMbps: 120,
        progressPercent: 68
      }
    ];
  }

  getStorageNodes(): StorageNode[] {
    return SelfHostedStorageManager.getInstance().getStorageNodes();
  }

  getArtifactNodes(): RegisteredArtifact[] {
    return LocalModelRegistry.getInstance().getArtifacts();
  }

  getReplicationQueue(): ArtifactReplicationState[] {
    return this.replicationQueue;
  }

  triggerArtifactReplication(artifactId: string, targetNodeId: string): boolean {
    const registry = LocalModelRegistry.getInstance();
    const artifact = registry.getArtifacts().find(art => art.id === artifactId);
    
    const storageManager = SelfHostedStorageManager.getInstance();
    const targetNode = storageManager.getStorageNodes().find(s => s.id === targetNodeId);

    if (!artifact || !targetNode) return false;

    // Standardize checks to prevent duplicate queues
    const existing = this.replicationQueue.find(q => q.artifactId === artifactId && q.targetNodeId === targetNodeId);
    if (existing) return true;

    const newReplication: ArtifactReplicationState = {
      artifactId,
      sourceNodeId: artifact.parentStorageNodeId,
      targetNodeId,
      replicationStatus: 'queued',
      speedMbps: 0,
      progressPercent: 0
    };

    this.replicationQueue.push(newReplication);
    this.notify();

    // Kick off background simulated download/replication cycle
    this.simulateReplication(newReplication);
    return true;
  }

  private simulateReplication(state: ArtifactReplicationState) {
    let interval = setInterval(() => {
      if (state.progressPercent < 100) {
        state.replicationStatus = 'replicating';
        state.speedMbps = Math.round(80 + Math.random() * 120);
        state.progressPercent = Math.min(100, state.progressPercent + 20);
        this.notify();
      } else {
        state.replicationStatus = 'completed';
        state.speedMbps = 0;
        
        // Sync cachedModelIds into actual physical storage node
        const node = SelfHostedStorageManager.getInstance().getStorageNodes().find(s => s.id === state.targetNodeId);
        if (node && !node.cachedModelIds.includes(state.artifactId)) {
          node.cachedModelIds.push(state.artifactId);
        }

        clearInterval(interval);
        this.notify();
      }
    }, 1500);
  }
}
