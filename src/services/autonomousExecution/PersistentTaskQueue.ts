import fs from 'fs';
import path from 'path';
import { DecomposedTask, TaskPriority } from './types';

const isBrowser = typeof window !== 'undefined';

export class PersistentTaskQueue {
  private static instance: PersistentTaskQueue;
  private queue: DecomposedTask[] = [];
  private filePath: string = '';

  private constructor() {
    if (!isBrowser) {
      try {
        const cwd = typeof process !== 'undefined' && process.cwd ? process.cwd() : '';
        this.filePath = path.join(cwd, 'src', 'runtime', 'generated', 'executionQueue.json');
        this.ensureDirectoryExistence(this.filePath);
      } catch (err) {
        console.warn('[Queue persistent] Node initialization skipped/failed:', err);
      }
    }
    this.loadSnapshots();
  }

  static getInstance(): PersistentTaskQueue {
    if (!PersistentTaskQueue.instance) {
      PersistentTaskQueue.instance = new PersistentTaskQueue();
    }
    return PersistentTaskQueue.instance;
  }

  private ensureDirectoryExistence(filePath: string) {
    if (isBrowser || !fs || !fs.existsSync || !path || !path.dirname) return;
    try {
      const dirname = path.dirname(filePath);
      if (fs.existsSync(dirname)) {
        return true;
      }
      fs.mkdirSync(dirname, { recursive: true });
    } catch (e) {
      console.warn('[Queue persistent] Cannot ensure directory:', e);
    }
  }

  private loadSnapshots() {
    if (isBrowser) {
      try {
        const localData = localStorage.getItem('edya_execution_queue');
        if (localData) {
          this.queue = JSON.parse(localData);
          console.log(`[Queue persistent] Hydrated ${this.queue.length} tasks from browser localStorage`);
          return;
        }
      } catch (e) {
        console.error('[Queue persistent] Browser queue hydration failed:', e);
      }
      this.queue = [];
      return;
    }

    try {
      if (fs && fs.existsSync && fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        if (raw.trim()) {
          this.queue = JSON.parse(raw);
          console.log(`[Queue persistent] Hydrated ${this.queue.length} tasks from ${this.filePath}`);
          return;
        }
      }
    } catch (e) {
      console.error("[Queue persistent] Failed to hydrate states, starting empty queue:", e);
    }
    this.queue = [];
  }

  private persistSnapshot() {
    if (isBrowser) {
      try {
        localStorage.setItem('edya_execution_queue', JSON.stringify(this.queue, null, 2));
      } catch (e) {
        console.error('[Queue persistent] Browser local storage write failed:', e);
      }
      return;
    }

    try {
      this.ensureDirectoryExistence(this.filePath);
      if (fs && fs.writeFileSync) {
        fs.writeFileSync(this.filePath, JSON.stringify(this.queue, null, 2), 'utf-8');
      }
    } catch (e) {
      console.error("[Queue persistent] Failed to write queue snapshots to node storage:", e);
    }
  }

  getTasks(): DecomposedTask[] {
    return this.queue;
  }

  setTasks(tasks: DecomposedTask[]) {
    this.queue = tasks;
    this.sortQueue();
    this.persistSnapshot();
  }

  enqueueTask(task: Omit<DecomposedTask, 'id' | 'status' | 'timestamp' | 'variablesScope'>): DecomposedTask {
    const newTask: DecomposedTask = {
      ...task,
      id: `task-${Math.round(Math.random() * 900000 + 100000)}`,
      status: 'pending',
      timestamp: new Date().toISOString(),
      variablesScope: {}
    };

    this.queue.push(newTask);
    this.sortQueue();
    this.persistSnapshot();
    return newTask;
  }

  private sortQueue() {
    const priorityWeights: Record<TaskPriority, number> = { critical: 4, high: 3, medium: 2, low: 1 };
    
    this.queue.sort((a, b) => {
      const wa = priorityWeights[a.priority];
      const wb = priorityWeights[b.priority];
      if (wa !== wb) return wb - wa;
      return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
    });
  }

  acquireNextRunnable(): DecomposedTask | undefined {
    for (const task of this.queue) {
      if (task.status === 'pending') {
        // Resolve DAG dependencies
        const hasUnresolved = task.dependencies.some(depId => {
          const depTask = this.queue.find(q => q.id === depId);
          return !depTask || depTask.status !== 'completed';
        });

        if (!hasUnresolved) {
          return task;
        }
      }
    }
    return undefined;
  }

  updateTaskStatus(id: string, status: DecomposedTask['status'], errorMsg?: string) {
    const found = this.queue.find(t => t.id === id);
    if (found) {
      found.status = status;
      if (errorMsg) found.errorMessage = errorMsg;
      found.timestamp = new Date().toISOString();
      this.persistSnapshot();
    }
  }

  clearQueue() {
    this.queue = [];
    this.persistSnapshot();
  }
}
export const persistentTaskQueue = PersistentTaskQueue.getInstance();
