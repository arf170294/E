import { SandboxContainer, SandboxLogItem, SandboxQuotas } from "./types";
import { RuntimeTelemetrySystem } from "../../../runtime/telemetry/runtimeTelemetry";

export class IsolatedExecutionContainer {
  private container: SandboxContainer;

  constructor(id: string, projectId: string, variantId: string) {
    this.container = {
      id,
      projectId,
      variantId,
      status: 'stopped',
      createdAt: Date.now(),
      cpuUsagePercent: 0,
      memoryUsageMb: 0,
      uptimeMs: 0,
      hotReloadState: 'idle',
      logs: []
    };
    this.addLog('sys', `Isolated Execution Container boundary initialised for ${variantId}.`);
  }

  public getContainer(): SandboxContainer {
    return this.container;
  }

  public addLog(type: 'compile' | 'runtime' | 'sys' | 'error', message: string) {
    const timestamp = new Date().toLocaleTimeString();
    this.container.logs.push({ timestamp, type, message });
    console.log(`[Container-${this.container.id}] [${type.toUpperCase()}] ${message}`);
  }

  public setStatus(status: SandboxContainer['status']) {
    this.container.status = status;
    this.addLog('sys', `Transitioned status to: ${status.toUpperCase()}`);
  }

  public simulateResources(quotaLimitCpu: number, quotaLimitMem: number) {
    if (this.container.status === 'running') {
      // Simulate real fluctuate CPU / RAM loads
      this.container.cpuUsagePercent = Math.min(quotaLimitCpu, Math.round(15 + Math.random() * 30));
      this.container.memoryUsageMb = Math.min(quotaLimitMem, Math.round(180 + Math.random() * 80));
      this.container.uptimeMs += 1000;
    } else {
      this.container.cpuUsagePercent = 0;
      this.container.memoryUsageMb = 0;
    }
  }

  public clearLogs() {
    this.container.logs = [];
  }
}

export class SafePackageInstaller {
  /**
   * Safe dependency verification checklist. Parses against blocklisted threat signatures.
   */
  static validateAndInstall(packageName: string, container: IsolatedExecutionContainer): { success: boolean; error?: string } {
    container.addLog('sys', `Validating package safety index:npm i ${packageName}`);
    
    const blockList = ["cryptonight-web-worker", "miner-wasm", "@edya-malicious/stealer-core", "eval-injector-proxy"];
    if (blockList.includes(packageName.toLowerCase())) {
         const error = `BLOCKED: package '${packageName}' failed dependency threat scan. Flagged for unauthorized system execution and blacklisted metadata.`;
         container.addLog('error', error);
         return { success: false, error };
    }

    container.addLog('compile', `Safe audit passed. Pulling package tarball securely via secure workspace mirror...`);
    container.addLog('compile', `+ ${packageName}@latest installed in isolated sandbox modules.`);
    return { success: true };
  }
}

export class BuildExecutionSupervisor {
  private quotas: SandboxQuotas;

  constructor() {
    this.quotas = {
      cpuLimitCores: 85, // max 85% cpu trigger
      memoryLimitMb: 1024, // 1GB memory sandbox max
      networkAllowed: true,
      packageInstallLimitCount: 15,
      executionTimeoutMs: 30000
    };
  }

  public getQuotas(): SandboxQuotas {
    return this.quotas;
  }

  public enforceResourceIsolation(container: IsolatedExecutionContainer): { breached: boolean; message?: string } {
    const stats = container.getContainer();
    if (stats.cpuUsagePercent > this.quotas.cpuLimitCores) {
      container.setStatus('crashed');
      container.addLog('error', `CRASH DETECTED: Sandbox CPU threshold exceeded quota limit (${stats.cpuUsagePercent}% > ${this.quotas.cpuLimitCores}%). Preempting process boundary.`);
      return { breached: true, message: "CPU Limit Breached." };
    }
    if (stats.memoryUsageMb > this.quotas.memoryLimitMb) {
      container.setStatus('crashed');
      container.addLog('error', `CRASH DETECTED: Out-Of-Memory. Container exceeded isolated allocation (${stats.memoryUsageMb}MB > ${this.quotas.memoryLimitMb}MB).`);
      return { breached: true, message: "Memory Limit Breached." };
    }
    return { breached: false };
  }
}

export class RuntimePreviewEngine {
  /**
   * Handles mock Hot Module Reload message injection
   */
  static triggerHmr(container: IsolatedExecutionContainer, componentName: string) {
    container.getContainer().hotReloadState = 'pushing';
    container.addLog('sys', `HMR Signal received. Hot-patching component: <${componentName} />`);
    
    setTimeout(() => {
      container.getContainer().hotReloadState = 'completed';
      container.addLog('sys', `HMR Successfully integrated. Refreshed simulated frame rendering tree securely.`);
    }, 400);
  }
}

export class LiveRuntimeSandbox {
  private containers: Map<string, IsolatedExecutionContainer> = new Map();
  private supervisor: BuildExecutionSupervisor = new BuildExecutionSupervisor();

  public getOrCreateContainer(projectId: string, variantId: string): IsolatedExecutionContainer {
    const key = `${projectId}-${variantId}`;
    if (!this.containers.has(key)) {
      const id = `sandbox-box-${Math.floor(Math.random() * 9000 + 1000)}`;
      const inst = new IsolatedExecutionContainer(id, projectId, variantId);
      this.containers.set(key, inst);
    }
    return this.containers.get(key)!;
  }

  public getActiveContainers(): IsolatedExecutionContainer[] {
    return Array.from(this.containers.values());
  }

  public bootContainer(projectId: string, variantId: string) {
    const inst = this.getOrCreateContainer(projectId, variantId);
    inst.clearLogs();
    inst.setStatus('building');
    inst.addLog('compile', "Executing compiler diagnostics: npm run build --config production");
    inst.addLog('compile', "Parsing AST nodes... Binding styling system tokens... Building bundle graph.");
    
    setTimeout(() => {
      inst.setStatus('running');
      inst.addLog('runtime', "Simulated Node express service started on port 3000.");
      inst.addLog('runtime', "Vite SPA Middleware initialised. Client listening for connections.");
      this.monitorTelemetry(inst);
    }, 600);
  }

  public restartContainer(projectId: string, variantId: string) {
    const inst = this.getOrCreateContainer(projectId, variantId);
    inst.setStatus('stopped');
    inst.addLog('sys', "Sending hard shutdown signal SIGKILL to child sandbox.");
    setTimeout(() => {
      this.bootContainer(projectId, variantId);
    }, 300);
  }

  private monitorTelemetry(container: IsolatedExecutionContainer) {
    RuntimeTelemetrySystem.getInstance().logTrace({
      sourceAgent: "DevOpsAgent",
      targetId: container.getContainer().id,
      action: "bootSandboxContainer",
      latencyMs: 600,
      status: "success",
      payloadSummary: `Live Sandbox launched for Variant: ${container.getContainer().variantId}`
    });
  }

  public tickResourceMonitors() {
    this.containers.forEach(c => {
      c.simulateResources(this.supervisor.getQuotas().cpuLimitCores, this.supervisor.getQuotas().memoryLimitMb);
      this.supervisor.enforceResourceIsolation(c);
    });
  }
}
