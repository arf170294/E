import { DecomposedTask } from './types';

export interface WorkflowSnapshot {
  id: string;
  name: string;
  timestamp: string;
  activeTaskId: string | null;
  tasksState: DecomposedTask[];
  variables: Record<string, any>;
  metadata: {
    governanceLevel: string;
    loopCount: number;
    lockActive: boolean;
  };
}

export class ExecutionSnapshotManager {
  private static instance: ExecutionSnapshotManager;
  private snapshots: WorkflowSnapshot[] = [];

  private constructor() {}

  static getInstance(): ExecutionSnapshotManager {
    if (!ExecutionSnapshotManager.instance) {
      ExecutionSnapshotManager.instance = new ExecutionSnapshotManager();
    }
    return ExecutionSnapshotManager.instance;
  }

  takeSnapshot(
    name: string,
    activeTaskId: string | null,
    tasks: DecomposedTask[],
    vars: Record<string, any>,
    governance: string,
    loopsCount: number,
    locked: boolean
  ): WorkflowSnapshot {
    const snap: WorkflowSnapshot = {
      id: `ws-snap-${Math.floor(Math.random() * 90000 + 10000)}`,
      name,
      timestamp: new Date().toISOString(),
      activeTaskId,
      tasksState: JSON.parse(JSON.stringify(tasks)), // deep clone state
      variables: { ...vars },
      metadata: {
        governanceLevel: governance,
        loopCount: loopsCount,
        lockActive: locked
      }
    };

    this.snapshots.push(snap);
    return snap;
  }

  getSnapshots(): WorkflowSnapshot[] {
    return this.snapshots;
  }

  getSnapshot(id: string): WorkflowSnapshot | undefined {
    return this.snapshots.find(s => s.id === id);
  }

  deleteSnapshot(id: string): boolean {
    const initSize = this.snapshots.length;
    this.snapshots = this.snapshots.filter(s => s.id !== id);
    return this.snapshots.length < initSize;
  }
}

export const executionSnapshotManager = ExecutionSnapshotManager.getInstance();
