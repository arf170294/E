import fs from 'fs';
import path from 'path';

const isBrowser = typeof window !== 'undefined';

export class ExecutionMemoryManager {
  private static instance: ExecutionMemoryManager;
  private memory: Record<string, any> = {};
  private filePath: string = '';

  private constructor() {
    if (!isBrowser) {
      try {
        const cwd = typeof process !== 'undefined' && process.cwd ? process.cwd() : '';
        this.filePath = path.join(cwd, 'src', 'runtime', 'generated', 'executionMemory.json');
        this.ensureDirectory(this.filePath);
      } catch (err) {
        console.warn('[Memory Manager] Node initialization skipped/failed:', err);
      }
    }
    this.loadSnapshots();
  }

  static getInstance(): ExecutionMemoryManager {
    if (!ExecutionMemoryManager.instance) {
      ExecutionMemoryManager.instance = new ExecutionMemoryManager();
    }
    return ExecutionMemoryManager.instance;
  }

  private ensureDirectory(filePath: string) {
    if (isBrowser || !fs || !fs.existsSync || !path || !path.dirname) return;
    try {
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    } catch (e) {
      console.warn('[Memory Manager] Cannot ensure directory:', e);
    }
  }

  private loadSnapshots() {
    if (isBrowser) {
      try {
        const localData = localStorage.getItem('edya_execution_memory');
        if (localData) {
          this.memory = JSON.parse(localData);
          console.log(`[Memory Manager] Browser local memory hydrated with keys: ${Object.keys(this.memory).join(', ')}`);
          return;
        }
      } catch (e) {
        console.error('[Memory Manager] Browser memory hydration failed:', e);
      }
      this.memory = {};
      return;
    }

    try {
      if (fs && fs.existsSync && fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        if (raw.trim()) {
          this.memory = JSON.parse(raw);
          console.log(`[Memory Manager] Operational memory hydrated with keys: ${Object.keys(this.memory).join(', ')}`);
          return;
        }
      }
    } catch (e) {
      console.error("[Memory Manager] Hydration failure, starting with clean memory map:", e);
    }
    this.memory = {};
  }

  private persistSnapshot() {
    if (isBrowser) {
      try {
        localStorage.setItem('edya_execution_memory', JSON.stringify(this.memory, null, 2));
      } catch (e) {
        console.error('[Memory Manager] Browser local storage write failed:', e);
      }
      return;
    }

    try {
      this.ensureDirectory(this.filePath);
      if (fs && fs.writeFileSync) {
        fs.writeFileSync(this.filePath, JSON.stringify(this.memory, null, 2), 'utf-8');
      }
    } catch (e) {
      console.error("[Memory Manager] Persist state file fail:", e);
    }
  }

  get(key: string): any {
    return this.memory[key];
  }

  set(key: string, value: any) {
    this.memory[key] = value;
    this.persistSnapshot();
  }

  setAll(data: Record<string, any>) {
    this.memory = { ...this.memory, ...data };
    this.persistSnapshot();
  }

  getAll(): Record<string, any> {
    return this.memory;
  }

  delete(key: string) {
    delete this.memory[key];
    this.persistSnapshot();
  }

  clear() {
    this.memory = {};
    this.persistSnapshot();
  }
}
export const executionMemoryManager = ExecutionMemoryManager.getInstance();
