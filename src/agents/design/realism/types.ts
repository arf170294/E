export interface SandboxContainer {
  id: string;
  projectId: string;
  variantId: string;
  status: 'stopped' | 'building' | 'running' | 'crashed' | 'compiled';
  createdAt: number;
  cpuUsagePercent: number;
  memoryUsageMb: number;
  uptimeMs: number;
  hotReloadState: 'idle' | 'pushing' | 'completed' | 'failed';
  logs: SandboxLogItem[];
}

export interface SandboxLogItem {
  timestamp: string;
  type: 'compile' | 'runtime' | 'sys' | 'error';
  message: string;
}

export interface ProtectedFileInfo {
  path: string;
  category: 'api' | 'auth' | 'custom-logic' | 'governance-policy';
  lastModifiedBy: string;
  isOverwritable: boolean;
  checksum: string;
}

export interface CodePatch {
  path: string;
  originalContent: string;
  targetContent: string;
  replacementContent: string;
  mode: 'full' | 'component-only' | 'layout-only' | 'styling-only' | 'patch';
}

export interface PatchConflict {
  filePath: string;
  line: number;
  targetExcerpt: string;
  incomingExcerpt: string;
  resolved: boolean;
}

export interface SandboxQuotas {
  cpuLimitCores: number;
  memoryLimitMb: number;
  networkAllowed: boolean;
  packageInstallLimitCount: number;
  executionTimeoutMs: number;
}

export interface ExportBundleResult {
  bundleName: string;
  sizeBytes: number;
  manifest: Record<string, any>;
  filesCount: number;
  dockerfileIncluded: boolean;
  zipDataUrl?: string;
}
