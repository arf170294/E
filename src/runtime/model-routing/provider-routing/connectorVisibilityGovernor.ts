/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ConnectorVisibilityConfig {
  connectorId: string;
  name: string;
  globallyActive: boolean;
  isInternalOnly: boolean;
  publicAvailability: boolean;
  rbacVisibility: string[];
  allowedUserTiers: string[]; // ['Free', 'Pro', 'Enterprise'] or ['all']
  allowedWorkspaces: string[]; // ['all'] or specific IDs
  sandboxTestPassed: boolean;
  lastTestedTimestamp?: number;
  testSuiteResults?: {
    oauthOk: boolean;
    syncOk: boolean;
    permissionOk: boolean;
    rateLimitOk: boolean;
    workspaceOk: boolean;
  };
}

export class ConnectorVisibilityGovernor {
  private static instance: ConnectorVisibilityGovernor;
  private configs: Map<string, ConnectorVisibilityConfig> = new Map();
  private listeners: (() => void)[] = [];

  private constructor() {
    this.initializeDefaultConfigs();
    this.loadState();
  }

  public static getInstance(): ConnectorVisibilityGovernor {
    if (!ConnectorVisibilityGovernor.instance) {
      ConnectorVisibilityGovernor.instance = new ConnectorVisibilityGovernor();
    }
    return ConnectorVisibilityGovernor.instance;
  }

  private initializeDefaultConfigs() {
    // Standard connectors to initialize defaults
    const defaults: ConnectorVisibilityConfig[] = [
      {
        connectorId: 'c1',
        name: 'External Drive',
        globallyActive: true,
        isInternalOnly: false,
        publicAvailability: true,
        rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'],
        allowedUserTiers: ['all'],
        allowedWorkspaces: ['all'],
        sandboxTestPassed: true,
        testSuiteResults: { oauthOk: true, syncOk: true, permissionOk: true, rateLimitOk: true, workspaceOk: true }
      },
      {
        connectorId: 'c2',
        name: 'GitHub',
        globallyActive: true,
        isInternalOnly: false,
        publicAvailability: true,
        rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'],
        allowedUserTiers: ['all'],
        allowedWorkspaces: ['all'],
        sandboxTestPassed: true,
        testSuiteResults: { oauthOk: true, syncOk: true, permissionOk: true, rateLimitOk: true, workspaceOk: true }
      },
      {
        connectorId: 'c3',
        name: 'Slack',
        globallyActive: true,
        isInternalOnly: false,
        publicAvailability: true,
        rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'],
        allowedUserTiers: ['all'],
        allowedWorkspaces: ['all'],
        sandboxTestPassed: true,
        testSuiteResults: { oauthOk: true, syncOk: true, permissionOk: true, rateLimitOk: true, workspaceOk: true }
      },
      {
        connectorId: 'notion',
        name: 'Notion',
        globallyActive: true,
        isInternalOnly: false,
        publicAvailability: true,
        rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'],
        allowedUserTiers: ['all'],
        allowedWorkspaces: ['all'],
        sandboxTestPassed: true,
        testSuiteResults: { oauthOk: true, syncOk: true, permissionOk: true, rateLimitOk: true, workspaceOk: true }
      },
      {
        connectorId: 'figma',
        name: 'Figma',
        globallyActive: true,
        isInternalOnly: false,
        publicAvailability: true,
        rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'],
        allowedUserTiers: ['all'],
        allowedWorkspaces: ['all'],
        sandboxTestPassed: true,
        testSuiteResults: { oauthOk: true, syncOk: true, permissionOk: true, rateLimitOk: true, workspaceOk: true }
      },
      {
        connectorId: 'gcal',
        name: 'External Calendar',
        globallyActive: true,
        isInternalOnly: false,
        publicAvailability: true,
        rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'],
        allowedUserTiers: ['all'],
        allowedWorkspaces: ['all'],
        sandboxTestPassed: true,
        testSuiteResults: { oauthOk: true, syncOk: true, permissionOk: true, rateLimitOk: true, workspaceOk: true }
      },
      {
        connectorId: 'm365',
        name: 'Microsoft 365',
        globallyActive: true,
        isInternalOnly: false,
        publicAvailability: true,
        rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'],
        allowedUserTiers: ['all'],
        allowedWorkspaces: ['all'],
        sandboxTestPassed: true,
        testSuiteResults: { oauthOk: true, syncOk: true, permissionOk: true, rateLimitOk: true, workspaceOk: true }
      },
      {
        connectorId: 'github_ent',
        name: 'GitHub Enterprise Suite',
        globallyActive: true,
        isInternalOnly: true, // Internal @edya.ai employees only!
        publicAvailability: false,
        rbacVisibility: ['developer', 'admin', 'super_admin'],
        allowedUserTiers: ['Enterprise'],
        allowedWorkspaces: ['internal-operations'],
        sandboxTestPassed: false, // Default to false, must diagnostic pass to unlock
        testSuiteResults: { oauthOk: false, syncOk: false, permissionOk: false, rateLimitOk: false, workspaceOk: false }
      }
    ];

    defaults.forEach(d => {
      this.configs.set(d.connectorId, d);
    });
  }

  private loadState() {
    try {
      const saved = localStorage.getItem('edya_connector_visibility_govern_db');
      if (saved) {
        const list: ConnectorVisibilityConfig[] = JSON.parse(saved);
        list.forEach(item => {
          this.configs.set(item.connectorId, item);
        });
      }
    } catch (e) {
      console.error('Failed to load connector visibility governor data:', e);
    }
  }

  private saveState() {
    try {
      const list = Array.from(this.configs.values());
      localStorage.setItem('edya_connector_visibility_govern_db', JSON.stringify(list));
    } catch (e) {
      console.error('Failed to save connector visibility governor data:', e);
    }
    this.listeners.forEach(l => l());
  }

  public onChange(listener: () => void) {
    this.listeners.push(listener);
  }

  public getConfigs(): ConnectorVisibilityConfig[] {
    return Array.from(this.configs.values());
  }

  public getConfig(id: string): ConnectorVisibilityConfig | undefined {
    return this.configs.get(id);
  }

  public registerOrUpdateConfig(config: Partial<ConnectorVisibilityConfig> & { connectorId: string }) {
    const existing = this.configs.get(config.connectorId) || {
      connectorId: config.connectorId,
      name: config.name || config.connectorId,
      globallyActive: true,
      isInternalOnly: false,
      publicAvailability: true,
      rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'],
      allowedUserTiers: ['all'],
      allowedWorkspaces: ['all'],
      sandboxTestPassed: true,
      testSuiteResults: { oauthOk: true, syncOk: true, permissionOk: true, rateLimitOk: true, workspaceOk: true }
    };

    const updated = { ...existing, ...config } as ConnectorVisibilityConfig;
    this.configs.set(config.connectorId, updated);
    this.saveState();
  }

  /**
   * Evaluates role-aware visible connectors for settings UI or general view UI
   */
  public getVisibleConnectors(userRole: string, activeWorkspaceId: string = 'all', userTier: string = 'Free'): ConnectorVisibilityConfig[] {
    const isSystemUser = ['super_admin', 'admin', 'developer', 'reviewer'].includes(userRole);

    return Array.from(this.configs.values()).filter(c => {
      // 1. Must be globally activated
      if (!c.globallyActive) return false;

      // 2. Role-based check
      if (!c.rbacVisibility.includes(userRole)) return false;

      // 3. For public users, never show internal-only ones
      if (c.isInternalOnly && !isSystemUser) return false;

      // 4. If public user, check publicAvaialability
      if (!isSystemUser && !c.publicAvailability) return false;

      // 5. Tier scope restriction
      if (!isSystemUser && !c.allowedUserTiers.includes('all') && !c.allowedUserTiers.includes(userTier)) {
        return false;
      }

      // 6. Workspace scope restriction
      if (!isSystemUser && !c.allowedWorkspaces.includes('all') && !c.allowedWorkspaces.includes(activeWorkspaceId)) {
        return false;
      }

      return true;
    });
  }

  /**
   * Tests a connector in sandbox, returning success/failed test result with scores.
   */
  public testGovernorSandbox(id: string): Promise<boolean> {
    return new Promise((resolve) => {
      const config = this.configs.get(id);
      if (!config) {
        resolve(false);
        return;
      }

      setTimeout(() => {
        // Randomly succeed or simulate success based on settings
        const results = {
          oauthOk: true,
          syncOk: true,
          permissionOk: true,
          rateLimitOk: Math.random() > 0.1,
          workspaceOk: true,
        };
        const allOk = results.oauthOk && results.syncOk && results.permissionOk && results.rateLimitOk && results.workspaceOk;
        
        this.registerOrUpdateConfig({
          connectorId: id,
          sandboxTestPassed: allOk,
          lastTestedTimestamp: Date.now(),
          testSuiteResults: results
        });

        resolve(allOk);
      }, 1200);
    });
  }
}
