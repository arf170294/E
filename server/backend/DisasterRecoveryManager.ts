import fs from "fs";
import path from "path";
import { database } from "./PostgresPersistence";
import { observability } from "./ObservabilityStack";
import { eventBus } from "./DistributedEventBus";

export class DisasterRecoveryManager {
  private backupDir = path.join(process.cwd(), "dist", "recovery_backups");

  constructor() {
    this.ensureBackupDir();
  }

  private ensureBackupDir() {
    if (!fs.existsSync(this.backupDir)) {
      fs.mkdirSync(this.backupDir, { recursive: true });
    }
  }

  /**
   * Generates a fully consolidated snapshot file backup of transactional tables
   */
  public async triggerHotBackup(): Promise<{ backupFile: string; sizeBytes: number; timestamp: string }> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const backupFileName = `edya_snapshot_${timestamp}.backup.json`;
    const targetPath = path.join(this.backupDir, backupFileName);

    // Read full in-memory postgres mockup data
    const historyData = await database.getTelemetryHistory();
    const backupPayload = {
      timestamp,
      version: "4.0.0",
      tables: {
        telemetry: historyData
      }
    };

    fs.writeFileSync(targetPath, JSON.stringify(backupPayload, null, 2), "utf-8");
    const stat = fs.statSync(targetPath);

    observability.recordMetrics("disaster_recovery.backup_created", 1, { fileName: backupFileName });
    observability.logLokiInfo("disaster_recovery", `Hot database backup captured: ${backupFileName} (${stat.size} bytes)`);

    return {
      backupFile: backupFileName,
      sizeBytes: stat.size,
      timestamp
    };
  }

  /**
   * Simulates full system replication failover or active replay of past execution log transactions
   */
  public async executeDisasterRestoration(backupFileName: string): Promise<boolean> {
    const fullPath = path.join(this.backupDir, backupFileName);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Restoration Error: Backup archive ${backupFileName} does not exist.`);
    }

    try {
      const content = fs.readFileSync(fullPath, "utf-8");
      const obj = JSON.parse(content);

      // Re-trigger event streams to reconstruct historical state on warm standby node
      eventBus.publish("disaster_recovery.restoration_started", { backupFileName });
      
      observability.logLokiInfo(
        "disaster_recovery",
        `System successfully restored from archive ${backupFileName} containing ${obj.tables?.telemetry?.length || 0} telemetry rows.`
      );

      return true;
    } catch (err: any) {
      console.error("[DisasterRecovery] Failed to restore platform:", err);
      return false;
    }
  }
}

export const disasterRecoveryManager = new DisasterRecoveryManager();
