/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Skill } from '../../types/projects';
import { PublishedSkillRegistry } from '../../services/PublishedSkillRegistry';

export interface RuntimeAgent {
  id: string;
  name: string;
  description: string;
  category: string;
  version: string;
  author: string;
  status: 'installed' | 'draft' | 'sandboxed';
  permissions: string[];
  isEnabled: boolean;
  type: 'platform' | 'custom';
  rbacVisibility: string[];
  trustLevel: 'Public' | 'Verified' | 'Private' | 'Restricted';
  isInternalOnly: boolean;
  parentAgentId?: string; // For parent/specialist relationships
  domain?: string;
  workflows?: string[];
  triggers?: string[];
}

export class UnifiedRuntimeAgentRegistry {
  private static instance: UnifiedRuntimeAgentRegistry;
  private changeListeners: (() => void)[] = [];

  private constructor() {
    PublishedSkillRegistry.getInstance().onChange(() => this.notify());
  }

  static getInstance(): UnifiedRuntimeAgentRegistry {
    if (!UnifiedRuntimeAgentRegistry.instance) {
      UnifiedRuntimeAgentRegistry.instance = new UnifiedRuntimeAgentRegistry();
    }
    return UnifiedRuntimeAgentRegistry.instance;
  }

  onChange(listener: () => void) {
    this.changeListeners.push(listener);
  }

  private notify() {
    this.changeListeners.forEach(listener => listener());
  }

  /**
   * Main authoritive API returning all consolidated runtime agents as the master ecosystem identity list
   */
  public getAllAgents(): RuntimeAgent[] {
    const skills = PublishedSkillRegistry.getInstance().getPublishedSkills('super_admin');
    return skills.map(p => ({
      id: p.id,
      name: p.name,
      description: p.description || '',
      category: p.category || 'Intelligence',
      version: p.version || '1.0.0',
      author: p.author || 'EDYA Core',
      status: 'installed',
      permissions: p.permissions || [],
      isEnabled: p.isEnabled !== false,
      type: p.type === 'platform' ? 'platform' : 'custom',
      rbacVisibility: p.rbacVisibility || ['public_user', 'developer', 'admin', 'super_admin', 'reviewer'],
      trustLevel: (p.trustLevel || 'Public') as any,
      isInternalOnly: !!p.isInternalOnly,
      domain: p.category || 'Intelligence',
      workflows: p.capabilities || [],
      triggers: []
    }));
  }

  /**
   * Converts all unified agents to standard frontend Skills for compatibility
   */
  public getAsSkills(): Skill[] {
    return PublishedSkillRegistry.getInstance().getPublishedSkills('super_admin');
  }

  /**
   * Single-source authorization/capability loading resolver
   */
  public loadCapabilities(agentId: string): string[] {
    const agent = this.getAllAgents().find(a => a.id === agentId);
    if (!agent) return [];
    return [...(agent.workflows || []), ...(agent.permissions || [])];
  }

  /**
   * Publishes custom agents to the authoritative database
   */
  public publishAgent(agentData: Omit<RuntimeAgent, 'version' | 'status' | 'type' | 'isEnabled'>) {
    try {
      const stored = localStorage.getItem('edya_runtime_published_agents');
      let list: any[] = [];
      if (stored) {
        list = JSON.parse(stored);
      }

      list = list.filter(item => item.id !== agentData.id);
      list.push({
        id: agentData.id,
        name: agentData.name,
        description: agentData.description,
        category: agentData.category || 'Intelligence',
        version: '1.0.0',
        author: agentData.author || 'EDYA Core',
        status: 'installed',
        isEnabled: true,
        type: 'custom',
        rbacVisibility: agentData.rbacVisibility || ['public_user', 'developer', 'admin'],
        trustLevel: agentData.trustLevel || 'Public',
        isInternalOnly: agentData.isInternalOnly || false,
        parentAgentId: agentData.parentAgentId,
        workflows: agentData.workflows || [],
        triggers: agentData.triggers || []
      });

      localStorage.setItem('edya_runtime_published_agents', JSON.stringify(list));
      this.notify();
    } catch (e) {
      console.error('Error publishing inside UnifiedRuntimeAgentRegistry:', e);
    }
  }

  public unpublishAgent(id: string) {
    try {
      const stored = localStorage.getItem('edya_runtime_published_agents');
      if (stored) {
        let list: any[] = JSON.parse(stored);
        list = list.filter(item => item.id !== id);
        localStorage.setItem('edya_runtime_published_agents', JSON.stringify(list));
        this.notify();
      }
    } catch (e) {
      console.error('Error unpublishing in UnifiedRuntimeAgentRegistry:', e);
    }
  }
}
