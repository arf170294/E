import fs from 'fs';
import path from 'path';

export interface GovernanceAuditRecord {
  id: string;
  timestamp: string;
  actor: string;
  provider: string;
  action: 
    | 'Provider Added'
    | 'Provider Activated'
    | 'Provider Deactivated'
    | 'Credential Rotated'
    | 'Health Check Executed'
    | 'Discovery Executed'
    | 'Models Registered'
    | 'Routing Validated'
    | 'Execution Validated'
    | 'Fallback Triggered'
    | 'Production Ready Approved'
    | 'Production Ready Revoked';
  result: 'PASS' | 'FAIL' | 'SUCCESS' | 'REVOKED' | string;
  details?: string;
}

const AUDITS_FILE = path.join(process.cwd(), 'src', 'services', 'infrastructure', 'governance_audit_logs.json');

export class GovernanceAuditService {
  private static instance: GovernanceAuditService;
  private records: GovernanceAuditRecord[] = [];

  private constructor() {
    this.loadRecordsFromDisk();
  }

  public static getInstance(): GovernanceAuditService {
    if (!GovernanceAuditService.instance) {
      GovernanceAuditService.instance = new GovernanceAuditService();
    }
    return GovernanceAuditService.instance;
  }

  private loadRecordsFromDisk() {
    try {
      if (fs.existsSync(AUDITS_FILE)) {
        const raw = fs.readFileSync(AUDITS_FILE, 'utf8');
        this.records = JSON.parse(raw);
      } else {
        this.records = [];
      }
    } catch (e) {
      console.error('[GovernanceAuditService] Error loading audits:', e);
      this.records = [];
    }
  }

  private saveRecordsToDisk() {
    try {
      const dir = path.dirname(AUDITS_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(AUDITS_FILE, JSON.stringify(this.records, null, 2), 'utf8');
    } catch (e) {
      console.error('[GovernanceAuditService] Error saving audits:', e);
    }
  }

  public logEvent(
    actor: string,
    provider: string,
    action: GovernanceAuditRecord['action'],
    result: GovernanceAuditRecord['result'],
    details?: string
  ): GovernanceAuditRecord {
    const record: GovernanceAuditRecord = {
      id: `gov-aud-${Math.random().toString(36).substring(4)}`,
      timestamp: new Date().toISOString(),
      actor,
      provider,
      action,
      result,
      details
    };
    this.records.unshift(record);
    if (this.records.length > 500) {
      this.records = this.records.slice(0, 500);
    }
    this.saveRecordsToDisk();
    return record;
  }

  public getHistory(): GovernanceAuditRecord[] {
    this.loadRecordsFromDisk();
    return this.records;
  }

  public clearHistory(): void {
    this.records = [];
    this.saveRecordsToDisk();
  }
}
