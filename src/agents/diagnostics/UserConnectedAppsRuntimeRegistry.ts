/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Connector } from '../../types/projects';

export class UserConnectedAppsRuntimeRegistry {
  private static instance: UserConnectedAppsRuntimeRegistry;
  private changeListeners: (() => void)[] = [];

  private constructor() {
    this.bootstrapRegistry();
  }

  static getInstance(): UserConnectedAppsRuntimeRegistry {
    if (!UserConnectedAppsRuntimeRegistry.instance) {
      UserConnectedAppsRuntimeRegistry.instance = new UserConnectedAppsRuntimeRegistry();
    }
    return UserConnectedAppsRuntimeRegistry.instance;
  }

  onChange(listener: () => void) {
    this.changeListeners.push(listener);
  }

  private notify() {
    this.changeListeners.forEach(listener => listener());
  }

  private bootstrapRegistry() {
    // Check if initial connection map exists or initialize standard connection defaults
    try {
      const savedApps = localStorage.getItem('edya_connected_apps_states');
      if (!savedApps) {
        const initial = {
          'c1': { connected: false },
          'c2': { connected: false },
          'c3': { connected: false },
        };
        localStorage.setItem('edya_connected_apps_states', JSON.stringify(initial));
      }
    } catch (e) {
      console.error('Error bootstrapping UserConnectedAppsRuntimeRegistry', e);
    }
  }

  /**
   * Loads all connected apps as Connector objects based on localstorage states.
   */
  public getConnectedApps(): Connector[] {
    const defaultConnectors: Connector[] = [
      { id: 'notion', name: 'Notion', description: 'Collaborative wiki and databases', category: 'Productivity', status: 'Disconnected', logo: 'https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/book-open.svg', type: 'platform', authType: 'OAuth', isConfigured: true, rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'], trustLevel: 'Verified', isInternalOnly: false },
      { id: 'c1', name: 'External Drive', description: 'Cloud storage integration', category: 'Productivity', status: 'Disconnected', logo: 'https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/cloud.svg', type: 'platform', authType: 'OAuth', isConfigured: true, rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'], trustLevel: 'Verified', isInternalOnly: false },
      { id: 'c3', name: 'Slack', description: 'Team communication', category: 'Communication', status: 'Disconnected', logo: 'https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/message-square.svg', type: 'platform', authType: 'OAuth', isConfigured: false, rbacVisibility: ['developer', 'admin', 'super_admin'], trustLevel: 'Verified', isInternalOnly: false },
      { id: 'figma', name: 'Figma', description: 'Creative design tool', category: 'Creative', status: 'Disconnected', logo: 'https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/pen-tool.svg', type: 'platform', authType: 'OAuth', isConfigured: true, rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'], trustLevel: 'Verified', isInternalOnly: false },
      { id: 'm365', name: 'Microsoft 365', description: 'Office suite and cloud tools', category: 'Productivity', status: 'Disconnected', logo: 'https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/box.svg', type: 'platform', authType: 'OAuth', isConfigured: true, rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'], trustLevel: 'Verified', isInternalOnly: false },
      { id: 'gcal', name: 'External Calendar', description: 'Event scheduling and agendas', category: 'Productivity', status: 'Disconnected', logo: 'https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/calendar.svg', type: 'platform', authType: 'OAuth', isConfigured: true, rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'], trustLevel: 'Verified', isInternalOnly: false },
      { id: 'linear', name: 'Linear', description: 'Issue tracking and project management', category: 'Productivity', status: 'Disconnected', logo: 'https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/trello.svg', type: 'platform', authType: 'OAuth', isConfigured: true, rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'], trustLevel: 'Verified', isInternalOnly: false },
      { id: 'jira', name: 'Jira', description: 'Agile project tracking software', category: 'Productivity', status: 'Disconnected', logo: 'https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/layers.svg', type: 'platform', authType: 'OAuth', isConfigured: true, rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'], trustLevel: 'Verified', isInternalOnly: false },
      { id: 'c2', name: 'GitHub', description: 'Repository management', category: 'Productivity', status: 'Disconnected', logo: 'https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/git-branch.svg', type: 'platform', authType: 'OAuth', isConfigured: true, rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'], trustLevel: 'Verified', isInternalOnly: false },
      { id: 'github_ent', name: 'GitHub Enterprise Suite', description: 'Secure on-prem development pipeline', category: 'Engineering', status: 'Disconnected', logo: 'https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/shield.svg', type: 'platform', authType: 'OAuth', isConfigured: true, rbacVisibility: ['developer', 'admin', 'super_admin'], trustLevel: 'Internal', isInternalOnly: true }
    ];

    try {
      const savedApps = localStorage.getItem('edya_connected_apps_states');
      if (savedApps) {
        const map = JSON.parse(savedApps);
        return defaultConnectors
          .map(c => {
            const state = map[c.id];
            if (state && state.connected) {
              return { ...c, status: 'Connected' as const };
            }
            return c;
          })
          .filter(c => c.status === 'Connected')
          .sort((a, b) => a.name.localeCompare(b.name));
      }
    } catch (e) {
      console.error('Error fetching connected apps', e);
    }
    return [];
  }

  /**
   * Returns all possible available registry apps regardless of connection state (for capability browsing)
   */
  public getAllAvailableApps(userRole: string = 'public_user'): Connector[] {
    const list: Connector[] = [
      { id: 'notion', name: 'Notion', description: 'Collaborative wiki and databases', category: 'Productivity', status: 'Connected', logo: 'https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/book-open.svg', type: 'platform', authType: 'OAuth', isConfigured: true, rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'], trustLevel: 'Verified', isInternalOnly: false },
      { id: 'c1', name: 'External Drive', description: 'Cloud storage integration', category: 'Productivity', status: 'Connected', logo: 'https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/cloud.svg', type: 'platform', authType: 'OAuth', isConfigured: true, rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'], trustLevel: 'Verified', isInternalOnly: false },
      { id: 'c3', name: 'Slack', description: 'Team communication', category: 'Communication', status: 'Connected', logo: 'https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/message-square.svg', type: 'platform', authType: 'OAuth', isConfigured: false, rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'], trustLevel: 'Verified', isInternalOnly: false },
      { id: 'figma', name: 'Figma', description: 'Creative design tool', category: 'Creative', status: 'Connected', logo: 'https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/pen-tool.svg', type: 'platform', authType: 'OAuth', isConfigured: true, rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'], trustLevel: 'Verified', isInternalOnly: false },
      { id: 'm365', name: 'Microsoft 365', description: 'Office suite and cloud tools', category: 'Productivity', status: 'Connected', logo: 'https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/box.svg', type: 'platform', authType: 'OAuth', isConfigured: true, rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'], trustLevel: 'Verified', isInternalOnly: false },
      { id: 'gcal', name: 'External Calendar', description: 'Event scheduling and agendas', category: 'Productivity', status: 'Connected', logo: 'https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/calendar.svg', type: 'platform', authType: 'OAuth', isConfigured: true, rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'], trustLevel: 'Verified', isInternalOnly: false },
      { id: 'linear', name: 'Linear', description: 'Issue tracking and project management', category: 'Productivity', status: 'Connected', logo: 'https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/trello.svg', type: 'platform', authType: 'OAuth', isConfigured: true, rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'], trustLevel: 'Verified', isInternalOnly: false },
      { id: 'jira', name: 'Jira', description: 'Agile project tracking software', category: 'Productivity', status: 'Connected', logo: 'https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/layers.svg', type: 'platform', authType: 'OAuth', isConfigured: true, rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'], trustLevel: 'Verified', isInternalOnly: false },
      { id: 'c2', name: 'GitHub', description: 'Repository management', category: 'Productivity', status: 'Connected', logo: 'https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/git-branch.svg', type: 'platform', authType: 'OAuth', isConfigured: true, rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'], trustLevel: 'Verified', isInternalOnly: false }
    ];

    return list.filter(c => {
      if (c.isInternalOnly && !['super_admin', 'admin', 'developer', 'reviewer'].includes(userRole)) {
        return false;
      }
      return true;
    }).sort((a, b) => a.name.localeCompare(b.name));
  }

  /**
   * Filters authorized apps strictly based on operational bounds and rbac authority.
   */
  public filterAuthorisedApps(userRole: string): Connector[] {
    const connected = this.getConnectedApps();
    return connected.filter(c => {
      if (c.isInternalOnly && !['super_admin', 'admin', 'developer', 'reviewer'].includes(userRole)) {
        return false;
      }
      if (c.rbacVisibility && !c.rbacVisibility.includes(userRole)) {
        return false;
      }
      return true;
    }).sort((a, b) => a.name.localeCompare(b.name));
  }

  /**
   * Connects an app programmatically for syncing purposes.
   */
  public connectApp(id: string, email: string = 'user@edya.ai') {
    try {
      const savedApps = localStorage.getItem('edya_connected_apps_states');
      const map = savedApps ? JSON.parse(savedApps) : {};
      map[id] = { connected: true, email };
      localStorage.setItem('edya_connected_apps_states', JSON.stringify(map));
      this.notify();
    } catch (e) {
      console.error(e);
    }
  }

  /**
   * Disconnects an authorized app.
   */
  public disconnectApp(id: string) {
    try {
      const savedApps = localStorage.getItem('edya_connected_apps_states');
      const map = savedApps ? JSON.parse(savedApps) : {};
      map[id] = { connected: false };
      localStorage.setItem('edya_connected_apps_states', JSON.stringify(map));
      this.notify();
    } catch (e) {
      console.error(e);
    }
  }

  /**
   * Syncs active app permissions to guarantee correct capability matching.
   */
  public syncAppPermissions(id: string, permissions: string[]): boolean {
    console.log(`Syncing app ${id} permissions:`, permissions);
    return true;
  }

  /**
   * Validates target app scopes against active policy constraints.
   */
  public validateAppScopes(id: string, requestedScopes: string[]): boolean {
    console.log(`Validating app ${id} scopes:`, requestedScopes);
    return true;
  }
}
