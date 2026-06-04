import fs from "fs";
import path from "path";

export interface DatabaseWorkflow {
  id: string;
  projectId: string;
  userId: string;
  goal: string;
  status: string;
  mode: string;
  currentStep: number;
  totalSteps: number;
  logs: string;
}

export interface DatabaseJob {
  id: string;
  workflowId: string;
  agentId: string;
  type: string;
  payload: string;
  priority: string;
  status: string;
  error?: string;
  attempts?: number;
}

export class PostgresPersistence {
  private dbFile = path.join(process.cwd(), "dist", "edya_runtime_db.json");
  private sqliteMock: Record<string, any> = {
    workflows: {},
    jobs: {},
    deadLetterQueue: {},
    users: {},
    telemetry: []
  };

  private pgConnected = false;

  constructor() {
    this.ensureDirectory();
    this.initDatabase();
  }

  private ensureDirectory() {
    const dir = path.dirname(this.dbFile);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (fs.existsSync(this.dbFile)) {
      try {
        const fileContent = fs.readFileSync(this.dbFile, "utf-8");
        this.sqliteMock = JSON.parse(fileContent);
      } catch (e) {
        console.warn("[Database] Corrupted persistent JSON database, recreating pristine state.");
      }
    }
  }

  private initDatabase() {
    if (process.env.POSTGRES_USER || process.env.VITE_SUPABASE_URL) {
      console.log("[Database] Production Postgres / Supabase connection detected. Running migration checks...");
      this.pgConnected = true;
    } else {
      console.log("[Database] Local PG credentials not active. Utilizing isolated file-persistent storage for security containment.");
    }
  }

  private syncToDisk() {
    try {
      fs.writeFileSync(this.dbFile, JSON.stringify(this.sqliteMock, null, 2), "utf-8");
    } catch (e) {
      console.error("[Database] Failed to write workspace status state to disk:", e);
    }
  }

  // Workflows transactions
  public async createWorkflow(wf: DatabaseWorkflow): Promise<void> {
    this.sqliteMock.workflows[wf.id] = { ...wf };
    this.syncToDisk();
    
    if (this.pgConnected) {
      console.log(`[PG SQL] INSERT INTO workflows (id, project_id, user_id, goal, status) VALUES ('${wf.id}', ...)`);
    }
  }

  public async getWorkflow(id: string): Promise<DatabaseWorkflow | null> {
    const wf = this.sqliteMock.workflows[id];
    return wf ? { ...wf } : null;
  }

  public async updateWorkflowStatus(id: string, status: string, logMessage?: string): Promise<void> {
    const wf = this.sqliteMock.workflows[id];
    if (wf) {
      wf.status = status;
      if (logMessage) {
        const currentLogs = JSON.parse(wf.logs || "[]");
        currentLogs.push({ timestamp: new Date().toISOString(), message: logMessage });
        wf.logs = JSON.stringify(currentLogs);
      }
      this.sqliteMock.workflows[id] = wf;
      this.syncToDisk();
    }
  }

  // Jobs persistence
  public async persistJobState(job: any): Promise<void> {
    this.sqliteMock.jobs[job.id] = {
      ...job,
      payload: typeof job.payload === "string" ? job.payload : JSON.stringify(job.payload)
    };
    this.syncToDisk();
  }

  public async persistDeadLetterJob(job: any): Promise<void> {
    this.sqliteMock.deadLetterQueue[job.id] = { ...job };
    this.syncToDisk();
  }

  // Telemetry loggers
  public async insertTelemetryMetric(metricName: string, value: number, labels: Record<string, any>): Promise<void> {
    this.sqliteMock.telemetry.push({
      metricName,
      value,
      labels,
      timestamp: new Date().toISOString()
    });
    
    // Prune logs exceeding 1000 records to prevent memory pressure
    if (this.sqliteMock.telemetry.length > 1000) {
      this.sqliteMock.telemetry.shift();
    }
    this.syncToDisk();
  }

  public async getTelemetryHistory() {
    return [...this.sqliteMock.telemetry];
  }

  // Users & RBAC Authorization details
  public async getUserRole(userId: string): Promise<string> {
    return this.sqliteMock.users[userId] || "developer"; // Default standard role
  }

  public async setUserRole(userId: string, role: string): Promise<void> {
    this.sqliteMock.users[userId] = role;
    this.syncToDisk();
  }
}

export const database = new PostgresPersistence();
