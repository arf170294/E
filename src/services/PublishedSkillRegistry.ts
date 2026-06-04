/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Skill, SkillTrustLevel } from '../types/projects';
import { CustomSkill, skillStudioService } from './skillStudioService';

export const INITIAL_PREBUILT_SKILLS: Skill[] = [
  { 
    id: 'p1', 
    name: 'Research', 
    description: 'Conduct comprehensive web research and compile semantic data insights.', 
    version: '1.0.0', 
    author: 'EDYA Core', 
    status: 'installed', 
    category: 'Intelligence', 
    permissions: ['url:fetch'], 
    isEnabled: true, 
    type: 'platform', 
    rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin', 'reviewer'], 
    trustLevel: 'Public', 
    isInternalOnly: false, 
    capabilities: ['Web Scraping', 'Topic Summarisation', 'Semantic Mapping'], 
    supportedApps: ['Engine', 'Chat', 'Analytics'], 
    isFavourite: true 
  },
  { 
    id: 'p2', 
    name: 'Bug Fix', 
    description: 'Debug syntax exceptions, isolate compiler faults, and execute test runs.', 
    version: '1.2.0', 
    author: 'EDYA Engineering', 
    status: 'installed', 
    category: 'Testing', 
    permissions: ['upload:execute'], 
    isEnabled: true, 
    type: 'platform', 
    rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin', 'reviewer'], 
    trustLevel: 'Verified', 
    isInternalOnly: false, 
    capabilities: ['Automated Debugging', 'Type Repair', 'Unit Test Generation'], 
    supportedApps: ['Engine', 'Testing Dashboard'], 
    isFavourite: true 
  },
  { 
    id: 'p_doc', 
    name: 'Design', 
    description: 'Design user interfaces, review wireframes, and evaluate visual components.', 
    version: '1.1.0', 
    author: 'EDYA Core', 
    status: 'installed', 
    category: 'Creative', 
    permissions: ['file:read'], 
    isEnabled: true, 
    type: 'platform', 
    rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin', 'reviewer'], 
    trustLevel: 'Public', 
    isInternalOnly: false, 
    capabilities: ['UI Generation', 'Wireframing', 'Color Contrast Validation'], 
    supportedApps: ['Engine', 'Asset Manager'] 
  },
  { 
    id: 'p_web', 
    name: 'Branding', 
    description: 'Formulate style kits, construct asset patterns, and establish branding rules.', 
    version: '2.0.0', 
    author: 'EDYA Engineering', 
    status: 'installed', 
    category: 'Creative', 
    permissions: ['web:search'], 
    isEnabled: true, 
    type: 'platform', 
    rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin', 'reviewer'], 
    trustLevel: 'Public', 
    isInternalOnly: false, 
    capabilities: ['Moodboards', 'Asset Composition', 'Style kit Formulation'], 
    supportedApps: ['Engine', 'Chat'] 
  },
  { 
    id: 'p_ocr', 
    name: 'Cleanup', 
    description: 'Identify code drift, optimise directory setups, and eliminate redundant paths.', 
    version: '1.0.5', 
    author: 'EDYA Engineering', 
    status: 'installed', 
    category: 'Maintenance', 
    permissions: ['image:read'], 
    isEnabled: true, 
    type: 'platform', 
    rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin', 'reviewer'], 
    trustLevel: 'Verified', 
    isInternalOnly: false, 
    capabilities: ['Code Drifts Isolation', 'Dead Code Elimination', 'Directory Optimization'], 
    supportedApps: ['Engine', 'Analytics'] 
  },
  { 
    id: 'p_pdf', 
    name: 'Presentation', 
    description: 'Generate premium deck layouts, report structures, and presentation briefings.', 
    version: '1.3.0', 
    author: 'EDYA Core', 
    status: 'installed', 
    category: 'Document', 
    permissions: ['file:write'], 
    isEnabled: true, 
    type: 'platform', 
    rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin', 'reviewer'], 
    trustLevel: 'Public', 
    isInternalOnly: false, 
    capabilities: ['Slide Composition', 'PDF Briefings Generation', 'Reporting Structures'], 
    supportedApps: ['Document Hub', 'Chat'] 
  },
  { 
    id: 'p_sheet', 
    name: 'Spreadsheet', 
    description: 'Process large tabular data files, compute metrics, and automate spreadsheets.', 
    version: '1.4.1', 
    author: 'EDYA Productivity', 
    status: 'installed', 
    category: 'Data', 
    permissions: ['file:write', 'file:read'], 
    isEnabled: true, 
    type: 'platform', 
    rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin', 'reviewer'], 
    trustLevel: 'Verified', 
    isInternalOnly: false, 
    capabilities: ['Tabular Parsing', 'Metric Automation', 'CSV Calculation'], 
    supportedApps: ['Document Hub', 'Analytics'] 
  },
  { 
    id: 'p_img', 
    name: 'Dashboard', 
    description: 'Deconstruct visual component streams, build stats layouts, and charts.', 
    version: '1.2.0', 
    author: 'EDYA Creative', 
    status: 'installed', 
    category: 'Analytics', 
    permissions: ['image:read'], 
    isEnabled: true, 
    type: 'platform', 
    rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin', 'reviewer'], 
    trustLevel: 'Public', 
    isInternalOnly: false, 
    capabilities: ['Chart Composition', 'Stats Layouts Generation', 'Visual Analysis'], 
    supportedApps: ['Analytics'] 
  },
  { 
    id: 'p_finance', 
    name: 'Finance', 
    description: 'Analyse financial datasets, compute tax regulations, and verify balance sheet structures.', 
    version: '1.0.0', 
    author: 'EDYA Capital', 
    status: 'installed', 
    category: 'Finance', 
    permissions: ['file:read'], 
    isEnabled: true, 
    type: 'platform', 
    rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin', 'reviewer'], 
    trustLevel: 'Restricted', 
    isInternalOnly: false, 
    capabilities: ['Tax Calculation', 'Balance Audit', 'Financial Projections'], 
    supportedApps: ['Analytics', 'Document Hub'] 
  },
  { 
    id: 'p_legal', 
    name: 'Legal', 
    description: 'Review regulatory compliance files, audit legal declarations, and verify contracts.', 
    version: '1.0.0', 
    author: 'EDYA Counsel', 
    status: 'installed', 
    category: 'Legal', 
    permissions: ['file:read'], 
    isEnabled: true, 
    type: 'platform', 
    rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin', 'reviewer'], 
    trustLevel: 'Restricted', 
    isInternalOnly: false, 
    capabilities: ['Contract Verification', 'Compliance Audit', 'Regulation Review'], 
    supportedApps: ['Document Hub'] 
  }
];

export class PublishedSkillRegistry {
  private static instance: PublishedSkillRegistry;
  private changeListeners: (() => void)[] = [];
  
  // Local cache for user configurations (isEnabled, isFavourite, isHidden, linkedEmail)
  private userConfigs: Record<string, {
    isEnabled?: boolean;
    isFavourite?: boolean;
    isHidden?: boolean;
    linkedEmail?: string;
  }> = {};

  private constructor() {
    this.loadState();
  }

  public static getInstance(): PublishedSkillRegistry {
    if (!PublishedSkillRegistry.instance) {
      PublishedSkillRegistry.instance = new PublishedSkillRegistry();
    }
    return PublishedSkillRegistry.instance;
  }

  private loadState() {
    try {
      const stored = localStorage.getItem('edya_published_skills_user_configs');
      if (stored) {
        this.userConfigs = JSON.parse(stored);
      } else {
        this.userConfigs = {};
      }
    } catch (e) {
      console.error('Error loading PublishedSkillRegistry state:', e);
      this.userConfigs = {};
    }
  }

  private saveState() {
    try {
      localStorage.setItem('edya_published_skills_user_configs', JSON.stringify(this.userConfigs));
    } catch (e) {
      console.error('Error saving PublishedSkillRegistry state:', e);
    }
    this.notify();
  }

  public onChange(listener: () => void) {
    this.changeListeners.push(listener);
  }

  private notify() {
    this.changeListeners.forEach(listener => listener());
  }

  /**
   * Helper to map a custom agent from Skill Studio into a standard frontend Skill
   */
  private mapAgentToSkill(agent: CustomSkill): Skill {
    const config = this.userConfigs[agent.id] || {};
    return {
      id: agent.id,
      name: agent.name,
      type: 'custom',
      description: agent.purpose,
      version: '1.0.0',
      author: agent.ownerEmail || 'EDYA Core',
      status: 'installed',
      category: agent.category || 'Intelligence',
      permissions: agent.workflows || [],
      isEnabled: config.isEnabled !== false, // default enabled for custom skills when published
      rbacVisibility: agent.governance?.rbacConstraints || ['public_user', 'developer', 'admin', 'super_admin', 'reviewer'],
      trustLevel: (agent.badges.includes('Verified') ? 'Verified' : 'Public') as SkillTrustLevel,
      isInternalOnly: agent.isSystemAgent === false,
      capabilities: agent.workflows || [],
      supportedApps: agent.integrations || [],
      isFavourite: !!config.isFavourite,
      isHidden: !!config.isHidden,
      linkedEmail: config.linkedEmail
    };
  }

  /**
   * Main authority API returns ALL published skills (prebuilt + custom studio published)
   */
  public getPublishedSkills(userRole: string = 'public_user'): Skill[] {
    const roleToUse = (userRole || 'public_user').toLowerCase();
    
    // 1. Get all prebuilt skills
    const prebuilt: Skill[] = INITIAL_PREBUILT_SKILLS.map(skill => {
      const config = this.userConfigs[skill.id] || {};
      return {
        ...skill,
        isEnabled: config.isEnabled !== undefined ? config.isEnabled : skill.isEnabled,
        isFavourite: config.isFavourite !== undefined ? config.isFavourite : skill.isFavourite,
        isHidden: config.isHidden !== undefined ? config.isHidden : skill.isHidden,
        linkedEmail: config.linkedEmail || (skill as any).linkedEmail
      };
    });

    // 2. Get all published studio agents
    const customPublished: Skill[] = skillStudioService.getAllSkills()
      .filter(agent => agent.status === 'Published')
      .map(agent => this.mapAgentToSkill(agent));

    // Combine lists
    const combined: Skill[] = [...prebuilt];
    customPublished.forEach(cs => {
      const idx = combined.findIndex(item => item.id === cs.id);
      if (idx !== -1) {
        combined[idx] = cs;
      } else {
        combined.push(cs);
      }
    });

    // Apply role-based filtering
    const filtered = combined.filter(item => {
      const rbacList = item.rbacVisibility ? item.rbacVisibility.map(r => String(r).toLowerCase()) : [];
      const isVisible = rbacList.length === 0 || rbacList.includes(roleToUse);
      const isInternalRestricted = item.isInternalOnly && !['super_admin', 'admin', 'developer', 'reviewer'].includes(roleToUse);
      return isVisible && !isInternalRestricted;
    });

    // Sort: Favourites first, then enabled, then alphabetically
    return filtered.sort((a, b) => {
      if (a.isFavourite && !b.isFavourite) return -1;
      if (!a.isFavourite && b.isFavourite) return 1;
      if (a.isEnabled && !b.isEnabled) return -1;
      if (!a.isEnabled && b.isEnabled) return 1;
      return a.name.localeCompare(b.name);
    });
  }

  /**
   * Publishes/Registers a skill in the database
   */
  public publishSkill(agentId: string) {
    skillStudioService.updateSkill(agentId, {
      status: 'Published',
      publishedAt: Date.now()
    });
    this.notify();
  }

  /**
   * Retire/Unpublishes a skill from the registry
   */
  public retireSkill(agentId: string) {
    skillStudioService.updateSkill(agentId, {
      status: 'Archived'
    });
    this.notify();
  }

  /**
   * Updates state of a published skill (toggle enable/disable)
   */
  public toggleEnableSkill(id: string, isEnabled: boolean) {
    if (!this.userConfigs[id]) this.userConfigs[id] = {};
    this.userConfigs[id].isEnabled = isEnabled;
    this.saveState();
  }

  /**
   * Toggle dynamic favorite state of a skill
   */
  public toggleFavouriteSkill(id: string, isFavourite: boolean) {
    if (!this.userConfigs[id]) this.userConfigs[id] = {};
    this.userConfigs[id].isFavourite = isFavourite;
    this.saveState();
  }

  /**
   * Toggle hide status of a skill
   */
  public toggleHiddenSkill(id: string, isHidden: boolean) {
    if (!this.userConfigs[id]) this.userConfigs[id] = {};
    this.userConfigs[id].isHidden = isHidden;
    this.saveState();
  }

  /**
   * Links account auth email to a skill
   */
  public linkSkillAccount(id: string, email: string) {
    if (!this.userConfigs[id]) this.userConfigs[id] = {};
    this.userConfigs[id].linkedEmail = email;
    this.userConfigs[id].isEnabled = true;
    this.saveState();
  }

  /**
   * Synchronise multiple skills from App.tsx state back to user configurations
   */
  public syncState(skills: Skill[]) {
    let changed = false;
    skills.forEach(p => {
      const active = this.userConfigs[p.id] || {};
      if (
        active.isEnabled !== p.isEnabled ||
        active.isFavourite !== p.isFavourite ||
        active.isHidden !== p.isHidden ||
        active.linkedEmail !== p.linkedEmail
      ) {
        this.userConfigs[p.id] = {
          isEnabled: p.isEnabled,
          isFavourite: p.isFavourite,
          isHidden: p.isHidden,
          linkedEmail: p.linkedEmail
        };
        changed = true;
      }
    });
    if (changed) {
      this.saveState();
    }
  }
}
