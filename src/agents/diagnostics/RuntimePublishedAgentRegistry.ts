/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Skill } from '../../types/projects';
import { UnifiedRuntimeAgentRegistry } from './UnifiedRuntimeAgentRegistry';

export class RuntimePublishedAgentRegistry {
  private static instance: RuntimePublishedAgentRegistry;
  private changeListeners: (() => void)[] = [];

  private constructor() {
    this.bootstrapRegistry();
    UnifiedRuntimeAgentRegistry.getInstance().onChange(() => this.notify());
  }

  static getInstance(): RuntimePublishedAgentRegistry {
    if (!RuntimePublishedAgentRegistry.instance) {
      RuntimePublishedAgentRegistry.instance = new RuntimePublishedAgentRegistry();
    }
    return RuntimePublishedAgentRegistry.instance;
  }

  onChange(listener: () => void) {
    this.changeListeners.push(listener);
    UnifiedRuntimeAgentRegistry.getInstance().onChange(listener);
  }

  private notify() {
    this.changeListeners.forEach(listener => listener());
  }

  private bootstrapRegistry() {
    // Initializer if any localstorage needs initialization
  }

  /**
   * Registers a newly published agent into the runtime registry.
   */
  public publishAgent(agentData: { id: string; name: string; description: string; category?: string }) {
    UnifiedRuntimeAgentRegistry.getInstance().publishAgent({
      id: agentData.id,
      name: agentData.name,
      description: agentData.description,
      category: agentData.category || 'Intelligence',
      author: 'EDYA Core',
      permissions: [],
      rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin', 'reviewer'],
      trustLevel: 'Public',
      isInternalOnly: false
    });
  }

  /**
   * Unpublishes an agent, removing it from the runtime registry
   */
  public unpublishAgent(id: string) {
    UnifiedRuntimeAgentRegistry.getInstance().unpublishAgent(id);
  }

  /**
   * Returns all runtime published agents from the authoritative UnifiedRuntimeAgentRegistry, filtered by target role visibility constraints.
   */
  public getPublishedAgents(userRole: string = 'public_user'): Skill[] {
    const list = UnifiedRuntimeAgentRegistry.getInstance().getAsSkills();
    const roleToUse = (userRole || 'public_user').toLowerCase();
    const filtered = list.filter(item => {
      const rbacList = item.rbacVisibility ? item.rbacVisibility.map(r => String(r).toLowerCase()) : [];
      const isVisible = rbacList.length === 0 || rbacList.includes(roleToUse);
      const isInternalRestricted = item.isInternalOnly && !['super_admin', 'admin', 'developer', 'reviewer'].includes(roleToUse);
      return isVisible && !isInternalRestricted;
    });
    return filtered.sort((a, b) => a.name.localeCompare(b.name));
  }
}
