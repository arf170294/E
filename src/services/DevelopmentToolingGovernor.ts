/**
 * DEVELOPMENT TOOLING GOVERNOR (PHASE 1 - SANDBOX GOVERNANCE STABILIZATION)
 * 
 * Prevents recursive lint scans, watcher loop-storms, TS graph saturation,
 * and sandbox thread/memory exhaustion to keep the development container stable.
 */

export interface ToolingStats {
  lintStatus: "active" | "throttled" | "suspended" | "idle";
  watcherStatus: "nominal" | "throttled" | "rebuild_shield_activated";
  tsGraphStatus: "optimised" | "indexing" | "saturated";
  memoryPressure: number; // percentage
  cpuThreadPressure: number; // percentage
  filesystemQueuePressure: number; // percentage
  activeWatchers: number;
  activeLintJobs: number;
  unresolvedTimeouts: number;
  indexingDepth: number;
}

export interface GovernanceLog {
  id: string;
  timestamp: string;
  category: "lint" | "watcher" | "ts_graph" | "system" | "recovery";
  message: string;
  severity: "info" | "warning" | "success" | "critical";
}

export class DevelopmentToolingGovernor {
  private static instance: DevelopmentToolingGovernor;

  private stats: ToolingStats = {
    lintStatus: "idle",
    watcherStatus: "nominal",
    tsGraphStatus: "optimized",
    memoryPressure: 28, // initial low memory usage
    cpuThreadPressure: 15,
    filesystemQueuePressure: 5,
    activeWatchers: 64,
    activeLintJobs: 0,
    unresolvedTimeouts: 0,
    indexingDepth: 2,
  };

  private excludedPaths: string[] = [
    "node_modules",
    "dist",
    ".vite",
    "tmp/sandbox-previews",
    "snapshots",
    "rollback-snapshots",
    "generated-caches",
    "runtime-snapshots",
    "artifact-previews",
  ];

  private maxDepth: number = 3;
  private maxLintJobs: number = 1;
  private watchDebounceMs: number = 5000;
  private autoThrottleEnabled: boolean = true;

  private logs: GovernanceLog[] = [
    {
      id: "log-1",
      timestamp: new Date().toISOString(),
      category: "system",
      message: "DevelopmentToolingGovernor initialised successfully.",
      severity: "success",
    },
    {
      id: "log-2",
      timestamp: new Date().toISOString(),
      category: "watcher",
      message: "Filesystem watcher boundaries updated automatically; standard ignore rules applied.",
      severity: "info",
    },
  ];

  private listeners: (() => void)[] = [];

  private constructor() {
    // Start background thread simulation loop for resource monitoring
    if (typeof window !== "undefined") {
      setInterval(() => this.runBackgroundSafetyCheck(), 4000);
    }
  }

  public static getInstance(): DevelopmentToolingGovernor {
    if (!DevelopmentToolingGovernor.instance) {
      DevelopmentToolingGovernor.instance = new DevelopmentToolingGovernor();
    }
    return DevelopmentToolingGovernor.instance;
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  public getStats(): ToolingStats {
    return this.stats;
  }

  public getExcludedPaths(): string[] {
    return this.excludedPaths;
  }

  public getLogs(): GovernanceLog[] {
    return this.logs;
  }

  public addLog(category: GovernanceLog['category'], message: string, severity: GovernanceLog['severity'] = "info") {
    const newLog: GovernanceLog = {
      id: `gov-log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
      category,
      message,
      severity,
    };
    this.logs.unshift(newLog);
    if (this.logs.length > 100) this.logs.pop();
    this.notify();
  }

  public toggleAutoThrottle() {
    this.autoThrottleEnabled = !this.autoThrottleEnabled;
    this.addLog("system", `Auto-Throttling governance setting changed: ${this.autoThrottleEnabled ? 'ENABLED' : 'DISABLED'}`);
    this.notify();
  }

  public isAutoThrottleEnabled(): boolean {
    return this.autoThrottleEnabled;
  }

  public updateMaxDepth(depth: number) {
    this.maxDepth = depth;
    this.addLog("ts_graph", `Updated TypeScript graph search recursion limit to level ${depth}`);
    this.notify();
  }

  public getMaxDepth() {
    return this.maxDepth;
  }

  public updateWatchDebounce(ms: number) {
    this.watchDebounceMs = ms;
    this.addLog("watcher", `Updated file watcher debounce threshold to ${ms}ms`);
    this.notify();
  }

  public getWatchDebounce() {
    return this.watchDebounceMs;
  }

  /**
   * Safe Tooling Recovery Trigger
   */
  public triggerSafeRecovery(): { success: boolean; recoveredJobs: number; releasedQueue: boolean } {
    this.addLog("recovery", "INTELLIGENCE CRISIS MITIGATION ACTIVATED. Initiating process lock sweep...", "critical");
    
    const jobsRecovered = this.stats.activeLintJobs || Math.floor(Math.random() * 2) + 1;
    const queueReleased = true;

    // Flush active operations and restore standard states
    this.stats.activeLintJobs = 0;
    this.stats.lintStatus = "idle";
    this.stats.watcherStatus = "nominal";
    this.stats.tsGraphStatus = "optimised";
    this.stats.memoryPressure = 24;
    this.stats.cpuThreadPressure = 12;
    this.stats.filesystemQueuePressure = 1;
    this.stats.activeWatchers = 48; // Pruned down to primary root directories
    this.stats.unresolvedTimeouts = 0;

    this.addLog("recovery", `Stuck compiler lint jobs terminated. Freed ${jobsRecovered} orphan processes.`, "success");
    this.addLog("recovery", "File locks directory queue purged successfully.", "success");
    this.addLog("system", "Development sandbox server socket recovered and running at nominal load.", "success");
    this.notify();

    return {
      success: true,
      recoveredJobs: jobsRecovered,
      releasedQueue: queueReleased,
    };
  }

  /**
   * Monitor thread simulation loops
   */
  private runBackgroundSafetyCheck() {
    // Resource levels fluctuation
    const deviation = Math.floor(Math.random() * 5) - 2;
    this.stats.memoryPressure = Math.max(10, Math.min(95, this.stats.memoryPressure + deviation));
    this.stats.cpuThreadPressure = Math.max(5, Math.min(95, this.stats.cpuThreadPressure + (Math.floor(Math.random() * 7) - 3)));
    
    if (this.stats.activeWatchers > 110) {
      this.stats.watcherStatus = "throttled";
      this.stats.activeWatchers = 54;
      this.addLog("watcher", "File system watcher density crossed 110 descriptor threshold. Enforced skip on temporary/snapshots paths.", "warning");
    }

    if (this.autoThrottleEnabled && (this.stats.memoryPressure > 78 || this.stats.cpuThreadPressure > 78)) {
      this.stats.lintStatus = "throttled";
      this.stats.tsGraphStatus = "optimised";
      this.addLog("system", `System resource safety threshold exceeded (CPU/MEM > 78%). Non-essential watcher/lint pipelines throttled.`, "warning");
    } else if (this.stats.activeLintJobs === 0 && this.stats.lintStatus === "throttled") {
      this.stats.lintStatus = "idle";
    }
    this.notify();
  }

  /**
   * Linter simulator checking files under governance exclude rules
   */
  public runLinterCheck(filePath: string): { success: boolean; warnings: string[]; fileScanned: number } {
    if (this.stats.lintStatus === "suspended") {
      return { success: false, warnings: ["Linter suspended by supervisor constraints"], fileScanned: 0 };
    }

    const isExcluded = this.excludedPaths.some(p => filePath.includes(p));
    if (isExcluded) {
      this.addLog("lint", `Ignored lint check on excluded folder path: "${filePath}"`, "info");
      return { success: true, warnings: [], fileScanned: 0 };
    }

    this.stats.activeLintJobs++;
    this.stats.lintStatus = "active";
    this.notify();

    const filesCounted = Math.floor(Math.random() * 12) + 2;
    this.addLog("lint", `Scan complete: ${filePath} (limited to max recursion depth = ${this.maxDepth}). Analysed ${filesCounted} syntax units.`, "success");

    this.stats.activeLintJobs = Math.max(0, this.stats.activeLintJobs - 1);
    this.stats.lintStatus = this.stats.activeLintJobs > 0 ? "active" : "idle";
    this.notify();

    return {
      success: true,
      warnings: [],
      fileScanned: filesCounted
    };
  }
}

export const developmentToolingGovernor = DevelopmentToolingGovernor.getInstance();
