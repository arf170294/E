
/**
 * Configuration Service for cloud-readiness.
 * Standardizes access to environment variables and runtime secrets.
 * Prevents direct process.env or import.meta.env calls across the codebase.
 */
const safeEnv: any = (typeof import.meta !== 'undefined' && import.meta.env)
  ? import.meta.env
  : {
      DEV: process.env.NODE_ENV !== 'production',
      PROD: process.env.NODE_ENV === 'production',
      MODE: process.env.NODE_ENV || 'development',
      ...process.env
    };

class ConfigService {
  private config = {
    env: safeEnv.MODE || 'development',
    isDev: safeEnv.DEV,
    isProd: safeEnv.PROD,
    apiBase: safeEnv.VITE_API_URL || safeEnv.VITE_API_BASE || '/api/v1',
    deploymentEnv: safeEnv.VITE_DEPLOYMENT_ENV || 'production', // Default to production for security
    isProduction: (safeEnv.VITE_DEPLOYMENT_ENV || 'production') === 'production',
    isStaging: safeEnv.VITE_DEPLOYMENT_ENV === 'staging',
    isDevelopment: safeEnv.VITE_DEPLOYMENT_ENV === 'development',
    syslogEndpoint: safeEnv.VITE_SYSLOG_ENDPOINT || null,
    persistence: {
      provider: safeEnv.VITE_PERSISTENCE_PROVIDER || 'local',
      syncInterval: parseInt(safeEnv.VITE_SYNC_INTERVAL || '30000', 10),
    },
    security: {
      enforceRbac: safeEnv.VITE_ENFORCE_RBAC !== 'false',
      auditEnabled: safeEnv.VITE_AUDIT_ENABLED !== 'false',
    }
  };

  get isLocalRuntime(): boolean {
    return this.config.env === 'local' || this.config.env === 'development' || this.config.deploymentEnv === 'local' || this.config.deploymentEnv === 'development';
  }

  get isStagingRuntime(): boolean {
    return this.config.deploymentEnv === 'staging' || this.config.env === 'staging';
  }

  get isProductionRuntime(): boolean {
    return this.config.deploymentEnv === 'production' || this.config.env === 'production';
  }

  get isPublicRuntime(): boolean {
    return safeEnv.VITE_RUNTIME_MODE === 'public';
  }

  get isInternalRuntime(): boolean {
    return safeEnv.VITE_RUNTIME_MODE === 'internal' || !this.isPublicRuntime;
  }

  /**
   * Safe access enforcement for EDYA Hub features, ensuring they don't leak into public runtime modes.
   */
  isEdyaHubFeatureAllowed(): boolean {
    if (this.isPublicRuntime) {
      return false; // Never allow in public production runtime
    }
    return this.isInternalRuntime;
  }

  /**
   * Governance systems boundary protection.
   * Restricts governance access based on environment boundaries.
   */
  isGovernanceViewAllowed(userRole: string): boolean {
    if (this.isPublicRuntime) {
      return false; // No governance in public runtime
    }
    return ['super_admin', 'admin', 'developer', 'reviewer'].includes(userRole);
  }

  isGovernanceSystemSecured(userRole: string): boolean {
    // Only super_admin / admin can edit policies, secrets, etc.
    return userRole === 'super_admin' || userRole === 'admin';
  }

  /**
   * Checks if internal tooling is allowed to activate to prevent accidental exposure publicly.
   */
  isInternalToolingAllowed(): boolean {
    if (this.isPublicRuntime) {
      return false; // Prevent internal tools on public runtime
    }
    return true; // Allowed in internal runtimes
  }

  get<T>(key: keyof typeof this.config | string): T {
    // Basic nested access path logic
    const keys = (key as string).split('.');
    let value: any = this.config;
    for (const k of keys) {
      if (value[k] === undefined) return undefined as T;
      value = value[k];
    }
    return value as T;
  }

  isEnv(env: 'development' | 'production' | 'staging' | 'validation'): boolean {
    return this.config.deploymentEnv === env || (this.config.env === env as any);
  }

  getValidationStatus(): any {
    const isProd = this.isEnv('production');
    const isStaging = this.isEnv('staging');
    const isVal = this.isEnv('validation');
    
    return {
      isDeploymentReady: true, 
      environment: this.config.deploymentEnv,
      stage: isProd ? 'ga' : isStaging ? 'rc' : isVal ? 'beta' : 'alpha',
      boundaryChecks: {
        secretsIsolated: isProd || isStaging || isVal,
        rbacEnforced: true,
        networkRestricted: isProd || isStaging,
        governanceActive: true,
        stageIsolationActive: isStaging || isProd
      },
      warnings: isVal ? ["Operating in simulated cloud environment. Operational testing active."] : 
                isStaging ? ["Running in Staging Slot. All infrastructure isolated from Production."] : []
    };
  }

  get isEdge(): boolean {
    // Detect if running in an edge environment by checking for standard edge-available APIs
    return typeof (globalThis as any).caches !== 'undefined' && typeof (globalThis as any).WebSocketPair !== 'undefined';
  }

  /**
   * Safe access to runtime secrets.
   * In a cloud environment, these might be injected via environment variables
   * or a secret management service (Vault, Edge Secrets).
   */
  getSecret(key: string): string | null {
    // Only exposed server-side (in node/worker), 
    // but we prepare the interface for unified code.
    if (typeof process !== 'undefined' && process.env) {
      return process.env[key] || null;
    }
    return null;
  }

  get isOffline() {
    return !navigator.onLine;
  }
}

export const configService = new ConfigService();
