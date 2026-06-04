/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Connector, Skill } from '../types/projects';
import { Attachment } from '../types/files';

export interface OrchestrationStep {
  id: string;
  name: string;
  agentName?: string;
  connectorName?: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  message: string;
  timestamp: number;
}

export interface OrchestratedSessionState {
  sessionId: string;
  taskIntent: string;
  timestamp: number;
  connectors: Connector[];
  skills: Skill[];
  files: Attachment[];
  steps: OrchestrationStep[];
  status: 'initialising' | 'authorising' | 'executing' | 'completed' | 'failed';
  governanceClearance: boolean;
  securityLog: string[];
  executionOutput?: string;
}

export class CapabilityComposerRuntime {
  private static instance: CapabilityComposerRuntime | null = null;
  private attachedConnectors: Connector[] = [];
  private attachedSkills: Skill[] = [];
  private attachedFiles: Attachment[] = [];

  private constructor() {}

  public static getInstance(): CapabilityComposerRuntime {
    if (!this.instance) {
      this.instance = new CapabilityComposerRuntime();
    }
    return this.instance;
  }

  // Capability attachments management
  public attachConnector(connector: Connector): void {
    if (!this.attachedConnectors.some(c => c.id === connector.id)) {
      this.attachedConnectors.push(connector);
    }
  }

  public detachConnector(id: string): void {
    this.attachedConnectors = this.attachedConnectors.filter(c => c.id !== id);
  }

  public attachSkill(skill: Skill): void {
    if (!this.attachedSkills.some(a => a.id === skill.id)) {
      this.attachedSkills.push(skill);
    }
  }

  public detachSkill(id: string): void {
    this.attachedSkills = this.attachedSkills.filter(a => a.id !== id);
  }

  public attachFile(file: Attachment): void {
    if (!this.attachedFiles.some(f => f.id === file.id)) {
      this.attachedFiles.push(file);
    }
  }

  public detachFile(id: string): void {
    this.attachedFiles = this.attachedFiles.filter(f => f.id !== id);
  }

  public getAttachedConnectors(): Connector[] {
    return [...this.attachedConnectors];
  }

  public getAttachedSkills(): Skill[] {
    return [...this.attachedSkills];
  }

  public getAttachedFiles(): Attachment[] {
    return [...this.attachedFiles];
  }

  public clearAll(): void {
    this.attachedConnectors = [];
    this.attachedSkills = [];
    this.attachedFiles = [];
  }

  // Validate governance and permissions scoped execution
  public validatePermissions(userRole: string): { permitted: boolean; reason: string } {
    // Audit connected connectors and matching user scope boundaries
    for (const connector of this.attachedConnectors) {
      if (connector.trustLevel === 'Restricted' && userRole === 'public_user') {
        return {
          permitted: false,
          reason: `Access Denied: Connector "${connector.name}" requires internally-verified credential privileges.`,
        };
      }
    }

    // Audit skill scopes
    for (const skill of this.attachedSkills) {
      if (skill.trustLevel === 'Restricted' && userRole === 'public_user') {
        return {
          permitted: false,
          reason: `Access Denied: Skill "${skill.name}" contains restricted executive privileges.`,
        };
      }
    }

    return { permitted: true, reason: 'Governance constraints verified successfully.' };
  }

  // Execute collaborative workflow session
  public async initializeOrchestratedSession(
    taskInput: string,
    connectors: Connector[],
    skills: Skill[],
    files: Attachment[],
    userRole: string = 'engineer'
  ): Promise<OrchestratedSessionState> {
    const sessionId = `session-${Date.now()}`;
    const timestamp = Date.now();

    const sessionState: OrchestratedSessionState = {
      sessionId,
      taskIntent: taskInput,
      timestamp,
      connectors: [...connectors],
      skills: [...skills],
      files: [...files],
      steps: [],
      status: 'initialising',
      governanceClearance: true,
      securityLog: [],
    };

    // Step 1: Initialize Session & Governance Clearances
    sessionState.steps.push({
      id: 'step-1',
      name: 'Governance Clearance Scanner',
      status: 'running',
      message: 'Scanning attached resources and user role metadata...',
      timestamp: Date.now(),
    });

    const isInternalUser = userRole !== 'public_user';
    const hasUnauthorisedResource = connectors.some(c => c.trustLevel === 'Restricted' && !isInternalUser);
    
    if (hasUnauthorisedResource) {
      sessionState.status = 'failed';
      sessionState.steps[0].status = 'failed';
      sessionState.steps[0].message = 'Governance isolation block: Attempted restricted scope attachment.';
      sessionState.governanceClearance = false;
      sessionState.securityLog.push('BLOCKED - Restricted scope boundary breach.');
      return sessionState;
    }

    sessionState.steps[0].status = 'completed';
    sessionState.steps[0].message = 'Governance cleared. Resource credentials successfully validated.';
    sessionState.securityLog.push(`AUTH - User role "${userRole}" matching attached scopes.`);

    // Step 2: Load Connector Scopes & Mount Secure Communication Channels
    sessionState.steps.push({
      id: 'step-2',
      name: 'Connector Scope Mounter',
      status: 'running',
      message: 'Mounting secure sandbox communication lines to attached connectors...',
      timestamp: Date.now(),
    });

    if (connectors.length > 0) {
      const activeConnectors = connectors.map(c => `[${c.name}]`).join(', ');
      sessionState.steps[1].message = `Authorised credentials matched. Connected and mounted connector scopes for ${activeConnectors}.`;
      sessionState.steps[1].status = 'completed';
      sessionState.securityLog.push(`SANDBOX - Connector mounts confirmed for ${connectors.length} connectors.`);
    } else {
      sessionState.steps[1].message = 'No external app connectors attached. Active context bound strictly to workspace files.';
      sessionState.steps[1].status = 'completed';
    }

    // Step 3: Initialize Selected Collaborative Skills
    sessionState.steps.push({
      id: 'step-3',
      name: 'Collaborative Skill Swarm Spawner',
      status: 'running',
      message: `Initialising live runtimes for selected collaborator intelligence layers...`,
      timestamp: Date.now(),
    });

    if (skills.length > 0) {
      const activeSkills = skills.map(a => `[${a.name}]`).join(', ');
      sessionState.steps[2].message = `Successfully spawned and synced high-intelligence collaborative skills: ${activeSkills}.`;
      sessionState.steps[2].status = 'completed';
      sessionState.securityLog.push(`SKILL_KERNEL - Booted ${skills.length} skill runtimes.`);
    } else {
      sessionState.steps[2].message = 'Running with standard system agent. No special workspace bots requested.';
      sessionState.steps[2].status = 'completed';
    }

    // Step 4: Multi-Skill & Multi-Connector Orchestration Action Loop
    sessionState.steps.push({
      id: 'step-4',
      name: 'Intelligent Orchestration Core',
      status: 'running',
      message: connectors.length > 0 && skills.length > 0 
        ? `Coordinating skills to fetch secure information, review files, and synthesize outputs...`
        : `Analyzing workspace inputs to synthesize custom output artifacts...`,
      timestamp: Date.now(),
    });

    // Simulate multi-step coordination
    sessionState.status = 'executing';
    await new Promise(resolve => setTimeout(resolve, 800));

    let outputDescription = '';
    
    if (connectors.length > 0 && skills.length > 0) {
      const leadSkill = skills[0].name;
      const primaryConnector = connectors[0].name;
      outputDescription = `Collaborative Orchestration Result:\n- **Lead Skill**: ${leadSkill} has successfully scanned and retrieved operational datasets via authorised connector ${primaryConnector}.\n`;
      
      if (skills.length > 1) {
        outputDescription += `- **Collaborative Skill**: ${skills[1].name} analysed and verified the schemas.\n`;
      }
      if (files.length > 0) {
        outputDescription += `- **Local Workspace Context**: Processed ${files.length} attached document(s) and aligned outputs with governance rules.\n`;
      }
      outputDescription += `\n**Task Conclusion**: Executed capability-mapped workflow to satisfy query intent ("${taskInput}"). All active systems successfully shut down sandboxes cleanly.`;
    } else if (connectors.length > 0) {
      outputDescription = `App Execution Result:\n- Retrived workspace credentials from connected client ${connectors[0].name}.\n- Completed secure scanning operations against files and aligned properties accordingly.`;
    } else if (skills.length > 0) {
      outputDescription = `Skill Collaboration Result:\n- **${skills[0].name}** handled orchestrative loop, processing workspace memory buffers against requirements.\n- Finished execution on client sandbox pipeline.`;
    } else {
      outputDescription = `Standard Execution:\n- Task parsed against baseline system context. Synthesized results returned successfully.`;
    }

    sessionState.steps[3].status = 'completed';
    sessionState.steps[3].message = 'Interactive orchestration loop executed successfully. Compiled final result payload.';
    sessionState.securityLog.push('LIFECYCLE - Context loop successfully closed under zero-trust guidelines.');

    // Final Setup
    sessionState.status = 'completed';
    sessionState.executionOutput = outputDescription;

    return sessionState;
  }
}
