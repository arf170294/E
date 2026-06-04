/**
 * RUNTIME SANDBOX ISOLATION & VERIFICATION
 * Sets limits, enforces sandbox policies, and monitors execution containers
 * for memory exhaustion, process loops, or network breaches.
 */

import { User } from '../../types';

export interface SandboxQuota {
  maxMemoryMb: number;
  maxCpuSeconds: number;
  allowExternalNetwork: boolean;
  filesystemAccess: 'isolated' | 'read-only' | 'unrestricted';
  timeoutSeconds: number;
  maxSubprocesses: number;
}

export interface RuntimeIsolationState {
  containerId: string;
  status: 'active' | 'suspended' | 'deprovisioned' | 'breached';
  quota: SandboxQuota;
  cpuUsagePercent: number;
  memoryUsageMb: number;
  networkRequestsCount: number;
  activeProcesses: number;
}

export class RuntimeVerifier {
  private static instance: RuntimeVerifier;
  private sandboxRegistry = new Map<string, RuntimeIsolationState>();

  private constructor() {}

  static getInstance(): RuntimeVerifier {
    if (!RuntimeVerifier.instance) {
      RuntimeVerifier.instance = new RuntimeVerifier();
    }
    return RuntimeVerifier.instance;
  }

  /**
   * Generates a rigid sandbox quota based on user class
   */
  getQuotaForUser(user: User): SandboxQuota {
    if (user.role === 'public_user') {
      return {
        maxMemoryMb: 256,
        maxCpuSeconds: 15,
        allowExternalNetwork: false,
        filesystemAccess: 'isolated',
        timeoutSeconds: 30,
        maxSubprocesses: 0
      };
    }
    if (user.role === 'developer' || user.role === 'reviewer') {
      return {
        maxMemoryMb: 1024,
        maxCpuSeconds: 60,
        allowExternalNetwork: true,
        filesystemAccess: 'read-only',
        timeoutSeconds: 120,
        maxSubprocesses: 2
      };
    }
    // Administrators / Super Admin
    return {
      maxMemoryMb: 4096,
      maxCpuSeconds: 300,
      allowExternalNetwork: true,
      filesystemAccess: 'unrestricted',
      timeoutSeconds: 600,
      maxSubprocesses: 10
    };
  }

  /**
   * Provisions a secure sandbox container state
   */
  provisionSandbox(user: User, containerId: string): RuntimeIsolationState {
    const quota = this.getQuotaForUser(user);
    const state: RuntimeIsolationState = {
      containerId,
      status: 'active',
      quota,
      cpuUsagePercent: 0,
      memoryUsageMb: 15,
      networkRequestsCount: 0,
      activeProcesses: 1
    };
    this.sandboxRegistry.set(containerId, state);
    return state;
  }

  getSandbox(containerId: string): RuntimeIsolationState | undefined {
    return this.sandboxRegistry.get(containerId);
  }

  /**
   * Evaluates if a sandbox has breached any limits
   */
  verifySandboxState(containerId: string): { compliant: boolean; error?: string } {
    const sandbox = this.sandboxRegistry.get(containerId);
    if (!sandbox) {
      return { compliant: false, error: "Sandbox registry lookup failed." };
    }

    if (sandbox.status === 'breached') {
      return { compliant: false, error: "Sandbox was previously terminated due to security guidelines." };
    }

    // Check resource usage
    if (sandbox.memoryUsageMb > sandbox.quota.maxMemoryMb) {
      this.terminateSandbox(containerId, 'Memory limit exceeded');
      return { compliant: false, error: `Sandbox allocation limit exceeded: Memory consumed (${sandbox.memoryUsageMb}MB) > Limit (${sandbox.quota.maxMemoryMb}MB)` };
    }

    if (sandbox.activeProcesses > sandbox.quota.maxSubprocesses) {
      this.terminateSandbox(containerId, 'Subprocess nesting limit exceeded');
      return { compliant: false, error: `Process spawning policy violation. Process count: ${sandbox.activeProcesses}` };
    }

    return { compliant: true };
  }

  /**
   * Force trigger shutdown
   */
  terminateSandbox(containerId: string, reason: string) {
    const sandbox = this.sandboxRegistry.get(containerId);
    if (sandbox) {
      sandbox.status = 'breached';
      sandbox.activeProcesses = 0;
      sandbox.memoryUsageMb = 0;
      console.warn(`[RUNTIME KILL SWITCH TRIGGERED] Sandbox ${containerId} deprovisioned because: ${reason}`);
    }
  }

  getRegistrySnapshot(): RuntimeIsolationState[] {
    return Array.from(this.sandboxRegistry.values());
  }
}
