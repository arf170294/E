// EDYA Runtime Core - Secure Code Execution Sandbox Isolation Manager
import { RuntimeTelemetrySystem } from '../telemetry/runtimeTelemetry';

export interface SandboxStatus {
  id: string;
  agentId: string;
  isolationLevel: 'strict' | 'normal' | 'permissive';
  vramCapGb: number;
  cpuShares: number;
  outboundPortsBlocked: number[];
  networkFiltering: 'blocked' | 'intranet-only' | 'open';
  activeSandboxState: 'provisioned' | 'unmounted' | 'compromised';
  temporaryDirectory: string;
}

export class ExecutionSandboxManager {
  private static instance: ExecutionSandboxManager;
  private sandboxes: SandboxStatus[] = [];
  private listeners: (() => void)[] = [];

  private constructor() {
    this.sandboxes = [
      {
        id: 'box-01',
        agentId: 'agent-build-01',
        isolationLevel: 'strict',
        vramCapGb: 16,
        cpuShares: 4,
        outboundPortsBlocked: [22, 25, 3306, 5432, 27017],
        networkFiltering: 'intranet-only',
        activeSandboxState: 'provisioned',
        temporaryDirectory: '/var/edya/sandboxes/agent-build-01-tmp'
      }
    ];
  }

  static getInstance(): ExecutionSandboxManager {
    if (!ExecutionSandboxManager.instance) {
      ExecutionSandboxManager.instance = new ExecutionSandboxManager();
    }
    return ExecutionSandboxManager.instance;
  }

  onChange(listener: () => void) {
    this.listeners.push(listener);
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  getSandboxes(): SandboxStatus[] {
    return this.sandboxes;
  }

  /**
   * Generates a fully virtualized execution sandbox environment profile for an agent.
   */
  provisionSandbox(agentId: string, level: 'strict' | 'normal' | 'permissive'): SandboxStatus {
    const existing = this.sandboxes.find(s => s.agentId === agentId);
    if (existing) {
      existing.isolationLevel = level;
      this.notify();
      return existing;
    }

    const newBox: SandboxStatus = {
      id: `box-${Math.random().toString(36).substr(2, 9)}`,
      agentId,
      isolationLevel: level,
      vramCapGb: level === 'strict' ? 8 : level === 'normal' ? 16 : 32,
      cpuShares: level === 'strict' ? 2 : level === 'normal' ? 4 : 8,
      outboundPortsBlocked: level === 'strict' ? [22, 25, 80, 443, 3306, 5432] : level === 'normal' ? [22, 25, 3306] : [],
      networkFiltering: level === 'strict' ? 'blocked' : level === 'normal' ? 'intranet-only' : 'open',
      activeSandboxState: 'provisioned',
      temporaryDirectory: `/var/edya/sandboxes/${agentId}-isolated`
    };

    this.sandboxes.push(newBox);
    this.notify();

    try {
      RuntimeTelemetrySystem.getInstance().logTrace({
        sourceAgent: 'ExecutionSandboxManager',
        targetId: agentId,
        action: 'SANDBOX_PROVISIONED',
        latencyMs: 140,
        status: 'success',
        payloadSummary: `Secure sandbox isolation level: "${level}" successfully mounted at path: ${newBox.temporaryDirectory}.`
      });
    } catch (_) {}

    return newBox;
  }

  /**
   * Sanitizes proposed command-strings before letting code-execution agents invoke shell kernels.
   */
  auditShellExecution(agentId: string, fullCommand: string): { allowed: boolean; dangerTokensDetected: string[] } {
    const dangerousTokens = [
      'rm -rf', 'wget', 'curl', 'nc', 'bash -i', '/dev/tcp', 'sh -l', 'chmod', 'sudo', 'iptables', 'ufw', 'docker', 'systemctl'
    ];

    const detected = dangerousTokens.filter(tok => fullCommand.toLowerCase().includes(tok));
    const isAllowed = detected.length === 0;

    if (!isAllowed) {
      try {
        RuntimeTelemetrySystem.getInstance().logTrace({
          sourceAgent: 'ExecutionSandboxManager',
          targetId: agentId,
          action: 'SANDBOX_SHIELD_VIOLATION',
          latencyMs: 12,
          status: 'error',
          payloadSummary: `Prevented execution of malicious tokens: [${detected.join(', ')}] on Shell request.`
        });
      } catch (_) {}
    }

    return {
      allowed: isAllowed,
      dangerTokensDetected: detected
    };
  }
}
