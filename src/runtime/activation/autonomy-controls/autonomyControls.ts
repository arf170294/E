/**
 * AUTONOMY CONTROLS SYSTEM
 * Manages per-agent autonomy bounds, token limit factors, and priority controls.
 * Interfaces with global activation modes to safe-guard execution pipelines.
 */

import { ActivationProfilesRegistry, ActivationModeId } from '../activation-profiles/activationProfiles';

export interface AgentAutonomySetting {
  agentId: string;
  autonomyLimit: 'read-only' | 'sandbox-only' | 'governed-mutation' | 'unrestricted-sandbox';
  maxAllowedRps: number;
  priorityEscalationEntitled: boolean;
  requiresManualReviewForDiskWrite: boolean;
  maxConsecutiveActions: number;
}

export class AgentAutonomyControls {
  private static instance: AgentAutonomyControls;
  private profileRegistry = ActivationProfilesRegistry.getInstance();
  private agentSettings: Map<string, AgentAutonomySetting> = new Map();

  private constructor() {
    this.bootstrapAgentAutonomy();
  }

  static getInstance(): AgentAutonomyControls {
    if (!AgentAutonomyControls.instance) {
      AgentAutonomyControls.instance = new AgentAutonomyControls();
    }
    return AgentAutonomyControls.instance;
  }

  private bootstrapAgentAutonomy() {
    // Planner
    this.agentSettings.set('planner-agent', {
      agentId: 'planner-agent',
      autonomyLimit: 'governed-mutation',
      maxAllowedRps: 2,
      priorityEscalationEntitled: true,
      requiresManualReviewForDiskWrite: true,
      maxConsecutiveActions: 4
    });

    // Frontend Agent
    this.agentSettings.set('frontend-agent', {
      agentId: 'frontend-agent',
      autonomyLimit: 'unrestricted-sandbox',
      maxAllowedRps: 10,
      priorityEscalationEntitled: false,
      requiresManualReviewForDiskWrite: false,
      maxConsecutiveActions: 8
    });

    // Backend Agent
    this.agentSettings.set('backend-agent', {
      agentId: 'backend-agent',
      autonomyLimit: 'governed-mutation',
      maxAllowedRps: 8,
      priorityEscalationEntitled: true,
      requiresManualReviewForDiskWrite: true,
      maxConsecutiveActions: 6
    });

    // Governance Agent
    this.agentSettings.set('governance-agent', {
      agentId: 'governance-agent',
      autonomyLimit: 'sandbox-only',
      maxAllowedRps: 3,
      priorityEscalationEntitled: true,
      requiresManualReviewForDiskWrite: true,
      maxConsecutiveActions: 3
    });
  }

  getAutonomySetting(agentId: string): AgentAutonomySetting {
    return this.agentSettings.get(agentId) || {
      agentId,
      autonomyLimit: 'read-only',
      maxAllowedRps: 1,
      priorityEscalationEntitled: false,
      requiresManualReviewForDiskWrite: true,
      maxConsecutiveActions: 2
    };
  }

  getAutonomySettingsList(): AgentAutonomySetting[] {
    return Array.from(this.agentSettings.values());
  }

  updateAutonomyLimit(agentId: string, limit: AgentAutonomySetting['autonomyLimit']): void {
    const existing = this.getAutonomySetting(agentId);
    existing.autonomyLimit = limit;
    this.agentSettings.set(agentId, existing);
  }

  /**
   * Asserts whether an agent has authorization to perform a write action autonomously
   * considering both the agent's current state and active global mode.
   */
  evaluateAutonomyAllowance(agentId: string, isSensitiveMutation: boolean): {
    permitted: boolean;
    reason: string;
    escalateForApproval: boolean;
  } {
    const mode = this.profileRegistry.getCurrentProfile();
    const setting = this.getAutonomySetting(agentId);

    // 1. Safe Mode restrictions
    if (mode.id === 'safe') {
      if (isSensitiveMutation) {
        return {
          permitted: false,
          reason: `Action blocked. Run mode is locked in SAFE MODE. Direct sensitive mutations are strictly prohibited.`,
          escalateForApproval: true
        };
      }
      return {
        permitted: setting.autonomyLimit !== 'read-only',
        reason: setting.autonomyLimit === 'read-only' ? 'Agent has read-only profile.' : 'Permitted under strict read guidelines.',
        escalateForApproval: true
      };
    }

    // 2. Read-only limits
    if (setting.autonomyLimit === 'read-only') {
      return {
        permitted: false,
        reason: 'Execution blocked. Target agent has explicit read-only constraints.',
        escalateForApproval: false
      };
    }

    // 3. Collaborative mode checks
    if (mode.id === 'collaborative' && isSensitiveMutation && setting.requiresManualReviewForDiskWrite) {
      return {
        permitted: false,
        reason: 'Sensitive filesystem write requires human verification in Collaborative Mode.',
        escalateForApproval: true
      };
    }

    return {
      permitted: true,
      reason: 'Authorized according to agent profile and active activation mode.',
      escalateForApproval: false
    };
  }
}
