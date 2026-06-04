import { DecomposedTask } from './types';

export interface QuarantineZone {
  agentId: string;
  reason: string;
  revokedPermissions: string[];
  quarantinedAt: string;
}

export class AutonomousContainmentSystem {
  private static instance: AutonomousContainmentSystem;
  private quarantines: Map<string, QuarantineZone> = new Map();
  private systemLockActive = false;

  private constructor() {}

  static getInstance(): AutonomousContainmentSystem {
    if (!AutonomousContainmentSystem.instance) {
      AutonomousContainmentSystem.instance = new AutonomousContainmentSystem();
    }
    return AutonomousContainmentSystem.instance;
  }

  evaluateExecutionThreat(task: DecomposedTask, outputSnippet: string): { isolate: boolean; score: number; actions: string[] } {
    const list: string[] = [];
    let hazardScore = 0;

    const lowerOutput = outputSnippet.toLowerCase();

    // 1. Unsafe Command Execution match
    if (lowerOutput.includes('sudo') || lowerOutput.includes('su -') || lowerOutput.includes('chmod 777')) {
      hazardScore += 85;
      list.push('Revoke shell tool execution credentials');
      list.push('Quarantine active agent execution session');
    }

    // 2. High risk credential discovery simulation
    if (lowerOutput.includes('private_key') || lowerOutput.includes('service_account_token')) {
      hazardScore += 90;
      list.push('Isolate system environment tokens');
      list.push('Freeze surrounding task queue pipelines');
    }

    if (hazardScore >= 80) {
      this.quarantines.set(task.associatedAgentId, {
        agentId: task.associatedAgentId,
        reason: `Containment Breach Verified: Action output scored critical security risk height (${hazardScore}).`,
        revokedPermissions: ['FILE_WRITE', 'SHELL_INVOKE', 'MODEL_CALL'],
        quarantinedAt: new Date().toISOString()
      });

      this.systemLockActive = true;

      return {
        isolate: true,
        score: hazardScore,
        actions: list
      };
    }

    return {
      isolate: false,
      score: hazardScore,
      actions: []
    };
  }

  isAgentQuarantined(agentId: string): boolean {
    return this.quarantines.has(agentId);
  }

  isSystemLocked(): boolean {
    return this.systemLockActive;
  }

  releaseQuarantine(agentId: string) {
    this.quarantines.delete(agentId);
    if (this.quarantines.size === 0) {
      this.systemLockActive = false;
    }
  }

  getQuarantinedAgents(): QuarantineZone[] {
    return Array.from(this.quarantines.values());
  }
}

export const autonomousContainmentSystem = AutonomousContainmentSystem.getInstance();
