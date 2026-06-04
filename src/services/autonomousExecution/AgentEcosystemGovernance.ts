/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UnifiedRuntimeAgentRegistry, RuntimeAgent } from '../../agents/diagnostics/UnifiedRuntimeAgentRegistry';

/**
 * 6. AGENT TRUST CLASSIFICATION
 */
export type AgentTrustLevel = 'Verified' | 'Official' | 'Experimental' | 'Internal' | 'Community';

export interface TrustClassificationInfo {
  level: AgentTrustLevel;
  badgeColor: string;
  description: string;
  isHardenedScope: boolean;
}

/**
 * 1. CREATE AGENT PERMISSION SCOPES
 */
export interface AgentPermissionScope {
  agentId: string;
  allowedApps: string[];
  allowedFiles: string[];
  allowedWorkspaceScopes: Array<'ws-core' | 'ws-ops' | 'ws-infra'>;
  allowMemoryWrites: boolean;
  maxExecutionSec: number;
}

export class AgentPermissionGovernor {
  private static instance: AgentPermissionGovernor;
  private policies: Map<string, AgentPermissionScope> = new Map();

  private constructor() {
    this.bootstrapPermissions();
  }

  static getInstance(): AgentPermissionGovernor {
    if (!AgentPermissionGovernor.instance) {
      AgentPermissionGovernor.instance = new AgentPermissionGovernor();
    }
    return AgentPermissionGovernor.instance;
  }

  private bootstrapPermissions() {
    // Specific Authorized Capabilities Constraint mapping
    // Research Agent
    this.policies.set('p1', {
      agentId: 'p1',
      allowedApps: ['External Drive', 'Notion'],
      allowedFiles: ['financial_ledger_22.csv', 'user_analytics_raw.csv'],
      allowedWorkspaceScopes: ['ws-core'],
      allowMemoryWrites: true,
      maxExecutionSec: 120
    });

    // Design Agent
    this.policies.set('p_doc', {
      agentId: 'p_doc',
      allowedApps: ['Figma'],
      allowedFiles: ['figma_design_system.json'],
      allowedWorkspaceScopes: ['ws-core', 'ws-ops'],
      allowMemoryWrites: false,
      maxExecutionSec: 90
    });

    // Cleanup Agent
    this.policies.set('p_ocr', {
      agentId: 'p_ocr',
      allowedApps: [], // Local workspace only
      allowedFiles: ['product_scaffold_spec.md'],
      allowedWorkspaceScopes: ['ws-ops', 'ws-infra'],
      allowMemoryWrites: true,
      maxExecutionSec: 45
    });
  }

  public getPolicy(agentId: string): AgentPermissionScope {
    const defaultPolicy: AgentPermissionScope = {
      agentId,
      allowedApps: [],
      allowedFiles: [],
      allowedWorkspaceScopes: ['ws-core'],
      allowMemoryWrites: false,
      maxExecutionSec: 60
    };
    return this.policies.get(agentId) || defaultPolicy;
  }

  public registerPolicy(scope: AgentPermissionScope) {
    this.policies.set(scope.agentId, scope);
  }

  public verifyAccess(agentId: string, resourceType: 'app' | 'file', resourceName: string): boolean {
    const policy = this.getPolicy(agentId);
    if (resourceType === 'app') {
      return policy.allowedApps.includes(resourceName);
    } else {
      return policy.allowedFiles.includes(resourceName);
    }
  }
}

/**
 * 2. CREATE AGENT MEMORY ISOLATION
 */
export interface MemoryAllocation {
  id: string;
  agentId: string;
  memoryQuotaMb: number;
  allocatedBuffer: string[];
  sharedChannels: string[]; // authorised keys for shared channels
}

export class AgentMemoryIsolationManager {
  private static instance: AgentMemoryIsolationManager;
  private allocations: Map<string, MemoryAllocation> = new Map();

  private constructor() {}

  static getInstance(): AgentMemoryIsolationManager {
    if (!AgentMemoryIsolationManager.instance) {
      AgentMemoryIsolationManager.instance = new AgentMemoryIsolationManager();
    }
    return AgentMemoryIsolationManager.instance;
  }

  public allocateMemory(agentId: string, quotaMb: number = 256): MemoryAllocation {
    const id = `mem-${agentId}`;
    const allocation: MemoryAllocation = {
      id,
      agentId,
      memoryQuotaMb: quotaMb,
      allocatedBuffer: [],
      sharedChannels: []
    };
    this.allocations.set(agentId, allocation);
    return allocation;
  }

  public writeToIsolatedMemory(agentId: string, chunk: string): boolean {
    let alloc = this.allocations.get(agentId);
    if (!alloc) {
      alloc = this.allocateMemory(agentId);
    }
    alloc.allocatedBuffer.push(chunk);
    return true;
  }

  public getIsolatedMemory(agentId: string): string[] {
    const alloc = this.allocations.get(agentId);
    return alloc ? [...alloc.allocatedBuffer] : [];
  }

  public clearIsolatedMemory(agentId: string) {
    const alloc = this.allocations.get(agentId);
    if (alloc) {
      alloc.allocatedBuffer = [];
    }
  }

  public authorizeSharedChannel(sourceAgentId: string, targetAgentId: string) {
    const alloc = this.allocations.get(sourceAgentId) || this.allocateMemory(sourceAgentId);
    if (!alloc.sharedChannels.includes(targetAgentId)) {
      alloc.sharedChannels.push(targetAgentId);
    }
    this.allocations.set(sourceAgentId, alloc);
  }

  public checkMemoryLeakRisk(sourceAgentId: string, targetAgentId: string): boolean {
    const alloc = this.allocations.get(sourceAgentId);
    if (!alloc) return false;
    // Leak if memory is read without explicit authorization channel entry
    return !alloc.sharedChannels.includes(targetAgentId);
  }
}

/**
 * 3. CREATE EXECUTION PRIORITY ORCHESTRATION
 */
export interface OrchestratedPipelineTask {
  agentId: string;
  agentName: string;
  role: string;
  action: string;
  executionSequence: number;
  dependencies: string[]; // prerequisite agent IDs
}

export class AgentExecutionPriorityOrchestrator {
  private static instance: AgentExecutionPriorityOrchestrator;
  
  private constructor() {}

  static getInstance(): AgentExecutionPriorityOrchestrator {
    if (!AgentExecutionPriorityOrchestrator.instance) {
      AgentExecutionPriorityOrchestrator.instance = new AgentExecutionPriorityOrchestrator();
    }
    return AgentExecutionPriorityOrchestrator.instance;
  }

  public resolveSequencing(attachedAgentIds: string[]): OrchestratedPipelineTask[] {
    const sequenceOrder: Record<string, number> = {
      'PlannerWorker': 1,
      'p1': 2,        // Research Agent collects first
      'p_sheet': 3,   // Spreadsheet Agent processes next
      'BackendWorker': 4,
      'FrontendWorker': 5,
      'p_doc': 6,     // Design reviews components after layouts
      'p_pdf': 7,     // Presentation outputs slide briefing
      'p_ocr': 8,     // Cleanup prunes redundant files
      'QAWorker': 9,
      'GovernanceWorker': 10
    };

    const agentsList = UnifiedRuntimeAgentRegistry.getInstance().getAllAgents();

    const result: OrchestratedPipelineTask[] = attachedAgentIds.map(id => {
      const matchedAgent = agentsList.find(a => a.id === id);
      const name = matchedAgent?.name || id;
      const role = matchedAgent?.category || 'Collaborator';
      
      // Determine dependencies based on who comes earlier in chain
      const order = sequenceOrder[id] || 5;

      const deps: string[] = [];
      attachedAgentIds.forEach(otherId => {
        const otherOrder = sequenceOrder[otherId] || 5;
        if (otherOrder < order) {
          deps.push(otherId);
        }
      });

      return {
        agentId: id,
        agentName: name,
        role,
        action: `Processing coordinated workflow queue task under section ${order}`,
        executionSequence: order,
        dependencies: deps
      };
    });

    return result.sort((a, b) => a.executionSequence - b.executionSequence);
  }
}

/**
 * 4. CREATE AGENT FAILURE ISOLATION LAYER
 */
export interface FailureIsolationRecord {
  agentId: string;
  consecutiveFailures: number;
  status: 'Healed' | 'Isolating' | 'Quarantined';
  lastFailureReason?: string;
}

export class AgentFailureIsolationLayer {
  private static instance: AgentFailureIsolationLayer;
  private failureStates: Map<string, FailureIsolationRecord> = new Map();

  private constructor() {}

  static getInstance(): AgentFailureIsolationLayer {
    if (!AgentFailureIsolationLayer.instance) {
      AgentFailureIsolationLayer.instance = new AgentFailureIsolationLayer();
    }
    return AgentFailureIsolationLayer.instance;
  }

  public reportFailure(agentId: string, reason: string): { isolate: boolean; record: FailureIsolationRecord } {
    const record = this.failureStates.get(agentId) || {
      agentId,
      consecutiveFailures: 0,
      status: 'Healed'
    };

    record.consecutiveFailures += 1;
    record.lastFailureReason = reason;

    if (record.consecutiveFailures >= 3) {
      record.status = 'Quarantined';
    } else if (record.consecutiveFailures >= 1) {
      record.status = 'Isolating';
    }

    this.failureStates.set(agentId, record);

    return {
      isolate: record.status === 'Quarantined',
      record
    };
  }

  public reportSuccess(agentId: string) {
    const record = this.failureStates.get(agentId);
    if (record) {
      record.consecutiveFailures = 0;
      record.status = 'Healed';
      this.failureStates.set(agentId, record);
    }
  }

  public getIsolationState(agentId: string): FailureIsolationRecord {
    return this.failureStates.get(agentId) || {
      agentId,
      consecutiveFailures: 0,
      status: 'Healed'
    };
  }
}

/**
 * 5. CREATE RESOURCE GOVERNANCE
 */
export interface ResourceFootprint {
  allocatedCPUs: number;
  gpuRequested: boolean;
  gpuCoreType?: string;
  inferenceBudgetTokens: number;
  tokensConsumedCount: number;
}

export class AgentResourceGovernor {
  private static instance: AgentResourceGovernor;
  private activeUsage: Map<string, ResourceFootprint> = new Map();

  private constructor() {}

  static getInstance(): AgentResourceGovernor {
    if (!AgentResourceGovernor.instance) {
      AgentResourceGovernor.instance = new AgentResourceGovernor();
    }
    return AgentResourceGovernor.instance;
  }

  public getBudget(agentId: string): ResourceFootprint {
    const isPlatformQAorPlanner = ['PlannerWorker', 'QA_Auditor', 'p2'].includes(agentId);
    return this.activeUsage.get(agentId) || {
      allocatedCPUs: 2,
      gpuRequested: isPlatformQAorPlanner,
      gpuCoreType: isPlatformQAorPlanner ? 'NVIDIA L4 Tensor Core' : undefined,
      inferenceBudgetTokens: 100000,
      tokensConsumedCount: 4200
    };
  }

  public trackInference(agentId: string, tokens: number): boolean {
    const modelResource = this.getBudget(agentId);
    modelResource.tokensConsumedCount += tokens;
    this.activeUsage.set(agentId, modelResource);
    return modelResource.tokensConsumedCount < modelResource.inferenceBudgetTokens;
  }

  public requestGpuEscalation(agentId: string): { approved: boolean; coreAllocated?: string } {
    // GPU only approved for critical planner or QA verification checks
    const approved = ['PlannerWorker', 'QA_Auditor', 'p2'].includes(agentId);
    const footprint = this.getBudget(agentId);
    if (approved) {
      footprint.gpuRequested = true;
      footprint.gpuCoreType = 'NVIDIA H100 GPU Pool';
      footprint.allocatedCPUs = 8;
    }
    this.activeUsage.set(agentId, footprint);
    return { approved, coreAllocated: footprint.gpuCoreType };
  }
}

/**
 * 7. CREATE AGENT COMPATIBILITY GOVERNANCE
 */
export interface OverlapCollision {
  agents: string[];
  conflictSeverity: 'info' | 'warning' | 'critical';
  resolutionAction: string;
}

export class AgentCompatibilityGovernor {
  private static instance: AgentCompatibilityGovernor;
  private knownConflicts: OverlapCollision[] = [];

  private constructor() {
    this.bootstrapConflicts();
  }

  static getInstance(): AgentCompatibilityGovernor {
    if (!AgentCompatibilityGovernor.instance) {
      AgentCompatibilityGovernor.instance = new AgentCompatibilityGovernor();
    }
    return AgentCompatibilityGovernor.instance;
  }

  private bootstrapConflicts() {
    this.knownConflicts = [
      {
        agents: ['p_ocr', 'p2'], // Cleanup Agent and Bug Fix Agent (Source Code Mutator)
        conflictSeverity: 'critical',
        resolutionAction: 'Sequentially schedule. Suspend local filesystem writing for Cleanup Agent while Bug Fix applies compilation patches.'
      },
      {
        agents: ['p1', 'p_web'], // Research and Branding
        conflictSeverity: 'info',
        resolutionAction: 'Allow read-only shared memory alignment.'
      }
    ];
  }

  public auditCompatibility(activeAttachedIds: string[]): OverlapCollision[] {
    const issues: OverlapCollision[] = [];
    this.knownConflicts.forEach(conflict => {
      const matchCount = conflict.agents.filter(agentId => activeAttachedIds.includes(agentId)).length;
      if (matchCount === conflict.agents.length) {
        issues.push(conflict);
      }
    });

    // Check for multiple planner overlaps
    const plannerCount = activeAttachedIds.filter(id => id.toLowerCase().includes('planner')).length;
    if (plannerCount > 1) {
      issues.push({
        agents: activeAttachedIds.filter(id => id.toLowerCase().includes('planner')),
        conflictSeverity: 'warning',
        resolutionAction: 'Multiple planning nodes active. Enforce master-subordinate orchestration authority lock.'
      });
    }

    return issues;
  }
}

/**
 * 9. CREATE AGENT SANDBOX CLASSIFICATION
 */
export interface SandboxRestriction {
  agentId: string;
  isSandboxOnly: boolean;
  approvalGatingRequired: boolean;
  stageDeployed: boolean;
}

export class AgentSandboxGovernance {
  private static instance: AgentSandboxGovernance;
  private restrictions: Map<string, SandboxRestriction> = new Map();

  private constructor() {
    this.bootstrapRestrictions();
  }

  static getInstance(): AgentSandboxGovernance {
    if (!AgentSandboxGovernance.instance) {
      AgentSandboxGovernance.instance = new AgentSandboxGovernance();
    }
    return AgentSandboxGovernance.instance;
  }

  private bootstrapRestrictions() {
    // Cleanup Agent, Bug Fix (deployment mutation) are sandbox only until verified
    this.restrictions.set('p_ocr', {
      agentId: 'p_ocr',
      isSandboxOnly: true,
      approvalGatingRequired: true,
      stageDeployed: false
    });

    this.restrictions.set('p2', {
      agentId: 'p2',
      isSandboxOnly: true,
      approvalGatingRequired: true,
      stageDeployed: true
    });
  }

  public getRestrictions(agentId: string): SandboxRestriction {
    return this.restrictions.get(agentId) || {
      agentId,
      isSandboxOnly: false,
      approvalGatingRequired: false,
      stageDeployed: true
    };
  }

  public approveRelease(agentId: string) {
    const current = this.getRestrictions(agentId);
    current.isSandboxOnly = false;
    current.approvalGatingRequired = false;
    current.stageDeployed = true;
    this.restrictions.set(agentId, current);
  }
}

/**
 * 10. CREATE AGENT PUBLISH REVIEW PIPELINE
 */
export interface ReviewTicket {
  id: string;
  agentName: string;
  author: string;
  category: string;
  requestedPermissions: string[];
  status: 'In Review' | 'Approved' | 'Rejected';
  validationScore: number; // percentage checks passed
  reviewsReceived: Array<{ reviewerName: string; text: string; action: 'Approve' | 'Hold' }>;
}

export class AgentPublishReviewSystem {
  private static instance: AgentPublishReviewSystem;
  private reviewQueue: ReviewTicket[] = [];

  private constructor() {
    this.bootstrapQueue();
  }

  static getInstance(): AgentPublishReviewSystem {
    if (!AgentPublishReviewSystem.instance) {
      AgentPublishReviewSystem.instance = new AgentPublishReviewSystem();
    }
    return AgentPublishReviewSystem.instance;
  }

  private bootstrapQueue() {
    this.reviewQueue = [
      {
        id: 'rev-001',
        agentName: 'SEO Structurer AI',
        author: 'Community Labs',
        category: 'Marketing',
        requestedPermissions: ['url:fetch', 'file:write'],
        status: 'In Review',
        validationScore: 92,
        reviewsReceived: [
          { reviewerName: 'Security Bot', text: 'Stated permissions are clear, safe containment rules applied.', action: 'Approve' }
        ]
      },
      {
        id: 'rev-002',
        agentName: 'Disk Wiper Agent',
        author: 'Experimental Botnet',
        category: 'Utility',
        requestedPermissions: ['upload:execute', 'root:write'],
        status: 'Rejected',
        validationScore: 35,
        reviewsReceived: [
          { reviewerName: 'EDYA Policy Guard', text: 'Critical hazard: requested root execution levels are prohibited by Constitution Rule 3.', action: 'Hold' }
        ]
      }
    ];
  }

  public getTickets(): ReviewTicket[] {
    return [...this.reviewQueue];
  }

  public proposeAgent(ticket: Omit<ReviewTicket, 'id' | 'status' | 'validationScore' | 'reviewsReceived'>) {
    const id = `rev-${100 + this.reviewQueue.length + 1}`;
    
    // Simulate automated AST validation score based on safe permissions
    const includesDangerous = ticket.requestedPermissions.some(p => ['root:write', 'upload:execute', 'admin:escalate'].includes(p));
    const score = includesDangerous ? 40 : 96;

    this.reviewQueue.unshift({
      ...ticket,
      id,
      status: includesDangerous ? 'Rejected' : 'In Review',
      validationScore: score,
      reviewsReceived: [
        { reviewerName: 'Automated Audit Engine', text: includesDangerous ? 'Ast checks triggered critical safety warnings' : 'Baseline containment schema matches regulatory guidelines', action: includesDangerous ? 'Hold' : 'Approve' }
      ]
    });
  }

  public resolveTicket(id: string, decision: 'Approved' | 'Rejected') {
    const ticket = this.reviewQueue.find(t => t.id === id);
    if (ticket) {
      ticket.status = decision;
      if (decision === 'Approved') {
        // Automatically append to the Unified Runtime Agent Registry
        UnifiedRuntimeAgentRegistry.getInstance().publishAgent({
          id: `comm-${ticket.id}`,
          name: ticket.agentName,
          description: `Authorised community module supporting ${ticket.category}. Verified safe containment.`,
          category: ticket.category,
          author: ticket.author,
          permissions: ticket.requestedPermissions,
          rbacVisibility: ['public_user', 'developer', 'admin', 'super_admin'],
          trustLevel: 'Verified',
          isInternalOnly: false
        });
      }
    }
  }
}

/**
 * 11. HUMAN APPROVAL GOVERNANCE SYSTEM
 */
export interface ApprovalTicket {
  id: string;
  agentId: string;
  agentName: string;
  actionType: 'file_delete' | 'cleanup_execution' | 'deployment_action' | 'connector_mutation' | 'code_overwrite' | 'config_mutation' | 'external_execution' | 'destructive_automation';
  summary: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Rolled Back';
  timestamp: string;
  dryRunPreview: string;
  rollbackCheckpointId?: string;
}

export class AgentApprovalGovernor {
  private static instance: AgentApprovalGovernor;
  private tickets: ApprovalTicket[] = [];

  private constructor() {
    this.bootstrapTickets();
  }

  static getInstance(): AgentApprovalGovernor {
    if (!AgentApprovalGovernor.instance) {
      AgentApprovalGovernor.instance = new AgentApprovalGovernor();
    }
    return AgentApprovalGovernor.instance;
  }

  private bootstrapTickets() {
    this.tickets = [
      {
        id: 'appr-001',
        agentId: 'p_ocr',
        agentName: 'Cleanup Agent',
        actionType: 'cleanup_execution',
        summary: 'Prune temporary visualizer compilation cache build artifact folders from workspace root directory.',
        status: 'Pending',
        timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
        dryRunPreview: 'AFFECTED DIRECTORIES:\n- /dist/cache/temp_9122/\n- /dist/cache/unused_v4/\n\nTOTAL SPACE TO BE RECLAIMED: 42.4 MB.\nSAFE CLEANUP: Yes. Ignored paths listed in .gitignore: Yes.',
        rollbackCheckpointId: 'cp-001'
      },
      {
        id: 'appr-002',
        agentId: 'p2',
        agentName: 'Bug Fix Agent',
        actionType: 'code_overwrite',
        summary: 'Hotfix React compilation type boundaries mismatch in src/components/AgentOperationsCenter.tsx.',
        status: 'Approved',
        timestamp: new Date(Date.now() - 40 * 60000).toISOString(),
        dryRunPreview: 'AFFECTED COMPONENT: src/components/AgentOperationsCenter.tsx\nDIFF HIGHLIGHT:\n- const [activeLocksList, setActiveLocksList] = useState<any[]>(...)\n+ const [activeLocksList, setActiveLocksList] = useState<any[]>(workContractSystem.getActiveLocks());',
        rollbackCheckpointId: 'cp-002'
      }
    ];
  }

  public getTickets(): ApprovalTicket[] {
    return [...this.tickets];
  }

  public proposeAction(
    agentId: string, 
    actionType: ApprovalTicket['actionType'], 
    summary: string, 
    dryRunPreview: string
  ): ApprovalTicket {
    const matchedAgent = UnifiedRuntimeAgentRegistry.getInstance().getAllAgents().find(a => a.id === agentId);
    const agentName = matchedAgent?.name || agentId;
    const rollbackId = `cp-${Math.round(Math.random() * 10000)}`;

    const newTicket: ApprovalTicket = {
      id: `appr-${Math.round(Math.random() * 10000)}`,
      agentId,
      agentName,
      actionType,
      summary,
      status: 'Pending',
      timestamp: new Date().toISOString(),
      dryRunPreview,
      rollbackCheckpointId: rollbackId
    };

    this.tickets.unshift(newTicket);
    
    // Wire simulation to validation layer and audit log
    AgentOutputValidationLayer.getInstance().createRollbackCheckpoint(agentId, 'VirtualWorkspace', summary);
    AgentExecutionAuditLog.getInstance().logExecution(
      agentId,
      `Proposed sensitive action [${actionType}] for workspace verification: ${summary}`,
      'Governance Oversight',
      'VirtualWorkspace',
      false,
      'Waiting Approval'
    );
    
    return newTicket;
  }

  public approveAction(id: string): boolean {
    const ticket = this.tickets.find(t => t.id === id);
    if (ticket && ticket.status === 'Pending') {
      ticket.status = 'Approved';
      // Log positive human remediation flow
      AgentExecutionAuditLog.getInstance().logExecution(
        ticket.agentId,
        `Remediation approved by Operator: Executing staged action [${ticket.actionType}]`,
        'Governance Remediation',
        'Workspace Core',
        false,
        'Completed'
      );
      return true;
    }
    return false;
  }

  public rejectAction(id: string): boolean {
    const ticket = this.tickets.find(t => t.id === id);
    if (ticket && ticket.status === 'Pending') {
      ticket.status = 'Rejected';
      AgentExecutionAuditLog.getInstance().logExecution(
        ticket.agentId,
        `Remediation rejected by Operator: Blocked execution of [${ticket.actionType}]`,
        'Governance Remediation',
        'Workspace Core'
      );
      return true;
    }
    return false;
  }

  public rollbackAction(id: string): boolean {
    const ticket = this.tickets.find(t => t.id === id);
    if (ticket && ticket.status === 'Approved') {
      ticket.status = 'Rolled Back';
      AgentExecutionAuditLog.getInstance().logExecution(
        ticket.agentId,
        `Rollback invoked for staged action ID ${id}. Rollback Checkpoint ${ticket.rollbackCheckpointId} fully restored successfully.`,
        'Disaster Recovery',
        'Workspace Core',
        false,
        'Rolled Back'
      );
      return true;
    }
    return false;
  }
}

/**
 * 12. RUNTIME AGENT EXECUTION AUDIT TRAIL
 */
export interface AuditLogEntry {
  id: string;
  timestamp: string;
  agentId: string;
  agentName: string;
  actionSummary: string;
  category: string;
  appAccessed?: string;
  isFailure: boolean;
  executionState: 'Pending' | 'Waiting Approval' | 'Running' | 'Partially Completed' | 'Completed' | 'Failed' | 'Rolled Back' | 'Sandbox Only';
}

export class AgentExecutionAuditLog {
  private static instance: AgentExecutionAuditLog;
  private logs: AuditLogEntry[] = [];

  private constructor() {
    this.bootstrapLogs();
  }

  static getInstance(): AgentExecutionAuditLog {
    if (!AgentExecutionAuditLog.instance) {
      AgentExecutionAuditLog.instance = new AgentExecutionAuditLog();
    }
    return AgentExecutionAuditLog.instance;
  }

  private bootstrapLogs() {
    this.logs = [
      {
        id: 'aud-001',
        timestamp: new Date(Date.now() - 30 * 60000).toISOString(),
        agentId: 'p1',
        agentName: 'Research Agent',
        actionSummary: 'Accessed Notion workspace and performed full scrape of competitor marketing specs.',
        category: 'Data Retrieval',
        appAccessed: 'Notion',
        isFailure: false,
        executionState: 'Completed'
      },
      {
        id: 'aud-002',
        timestamp: new Date(Date.now() - 25 * 60000).toISOString(),
        agentId: 'p_sheet',
        agentName: 'Spreadsheet Agent',
        actionSummary: 'Processed External Sheets financial ledgers, auto-calculating regional Q1 metrics.',
        category: 'Data Computation',
        appAccessed: 'External Sheets',
        isFailure: false,
        executionState: 'Completed'
      },
      {
        id: 'aud-003',
        timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
        agentId: 'p_pdf',
        agentName: 'Presentation Agent',
        actionSummary: 'Generated 12 slide marketing brief presentation and synchronized styles deck template files.',
        category: 'Workspace Generation',
        appAccessed: 'External Drive',
        isFailure: false,
        executionState: 'Partially Completed'
      },
      {
        id: 'aud-004',
        timestamp: new Date(Date.now() - 10 * 60000).toISOString(),
        agentId: 'p_ocr',
        agentName: 'Cleanup Agent',
        actionSummary: 'Proposed temporary directory cleanup of cache nodes. Locked pending approval.',
        category: 'Automation Maintenance',
        appAccessed: 'Local Workspace',
        isFailure: false,
        executionState: 'Waiting Approval'
      },
      {
         id: 'aud-005',
         timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
         agentId: 'p2',
         agentName: 'Bug Fix Agent',
         actionSummary: 'Attempted automatic git push promotion of compilation config to production branch. Blocked by branch protection.',
         category: 'DevOps Automation',
         appAccessed: 'GitHub Integration',
         isFailure: true,
         executionState: 'Failed'
      }
    ];
  }

  public getLogs(): AuditLogEntry[] {
    return [...this.logs];
  }

  public logExecution(
    agentId: string,
    actionSummary: string,
    category: string,
    appAccessed?: string,
    isFailure: boolean = false,
    executionState: AuditLogEntry['executionState'] = 'Completed'
  ) {
    const matchedAgent = UnifiedRuntimeAgentRegistry.getInstance().getAllAgents().find(a => a.id === agentId);
    const agentName = matchedAgent?.name || agentId;

    const entry: AuditLogEntry = {
      id: `aud-${Math.round(Math.random() * 10000)}`,
      timestamp: new Date().toISOString(),
      agentId,
      agentName,
      actionSummary,
      category,
      appAccessed,
      isFailure,
      executionState
    };

    this.logs.unshift(entry);
    
    // Update health statistics simultaneously
    if (isFailure) {
      AgentHealthMonitor.getInstance().reportFailure(agentId, actionSummary);
    } else {
      AgentHealthMonitor.getInstance().reportSuccess(agentId, 1500 + Math.random() * 800);
    }
  }

  public getParticipationSummary(): Record<string, { totalRuns: number; successes: number; failures: number }> {
    const summary: Record<string, { totalRuns: number; successes: number; failures: number }> = {};
    
    // Seed with all known agents
    UnifiedRuntimeAgentRegistry.getInstance().getAllAgents().forEach(a => {
      summary[a.id] = { totalRuns: 0, successes: 0, failures: 0 };
    });

    this.logs.forEach(log => {
      if (!summary[log.agentId]) {
        summary[log.agentId] = { totalRuns: 0, successes: 0, failures: 0 };
      }
      summary[log.agentId].totalRuns += 1;
      if (log.isFailure) {
        summary[log.agentId].failures += 1;
      } else {
        summary[log.agentId].successes += 1;
      }
    });

    return summary;
  }
}

/**
 * 13. AGENT RATE LIMITER & CONCURRENCY THROTTLE
 */
export class AgentRuntimeLimiter {
  private static instance: AgentRuntimeLimiter;
  private runningCouplers: Map<string, number> = new Map();
  private lastExecutedAt: Map<string, number> = new Map();
  private backoffRetry: Map<string, number> = new Map();

  private constructor() {}

  static getInstance(): AgentRuntimeLimiter {
    if (!AgentRuntimeLimiter.instance) {
      AgentRuntimeLimiter.instance = new AgentRuntimeLimiter();
    }
    return AgentRuntimeLimiter.instance;
  }

  public checkRateLimit(agentId: string): { allowed: boolean; reason?: string } {
    const now = Date.now();
    const lastRun = this.lastExecutedAt.get(agentId) || 0;
    const cooldownMs = 3000; // 3 seconds baseline cooldown

    if (now - lastRun < cooldownMs) {
      const remaining = Math.ceil((cooldownMs - (now - lastRun)) / 1000);
      return { 
        allowed: false, 
        reason: `Orchestration Cooldown active. Throttling inference requests to prevent runaway loops. Try again in ${remaining}s.`
      };
    }

    const runningCount = this.runningCouplers.get(agentId) || 0;
    if (runningCount >= 3) {
      return {
        allowed: false,
        reason: `Excessive concurrency boundary violation. Maximum 3 parallel threads per agent. Blocked recursive loop hazard.`
      };
    }

    const retryCount = this.backoffRetry.get(agentId) || 0;
    if (retryCount >= 5) {
      return {
        allowed: false,
        reason: `Rate limiter backup activated: Excessive failure cycle (5 failures). Quarantining agent requests for cooling period.`
      };
    }

    return { allowed: true };
  }

  public trackExecutionStart(agentId: string) {
    const count = this.runningCouplers.get(agentId) || 0;
    this.runningCouplers.set(agentId, count + 1);
    this.lastExecutedAt.set(agentId, Date.now());
  }

  public trackExecutionEnd(agentId: string, wasSuccess: boolean = true) {
    const count = this.runningCouplers.get(agentId) || 1;
    this.runningCouplers.set(agentId, Math.max(0, count - 1));
    
    if (wasSuccess) {
      this.backoffRetry.set(agentId, 0);
    } else {
      const fails = this.backoffRetry.get(agentId) || 0;
      this.backoffRetry.set(agentId, fails + 1);
    }
  }

  public getMetrics(agentId: string) {
    const now = Date.now();
    const lastRun = this.lastExecutedAt.get(agentId) || 0;
    const cooldownRemainingMs = Math.max(0, 3000 - (now - lastRun));
    return {
      runningCount: this.runningCouplers.get(agentId) || 0,
      cooldownRemainingMs,
      retriesFailed: this.backoffRetry.get(agentId) || 0
    };
  }
}

/**
 * 14. AGENT CONTEXT WINDOW BUDGET GOVERNOR
 */
export class AgentContextGovernor {
  private static instance: AgentContextGovernor;
  private tokenBudgets: Map<string, { totalLimit: number; consumed: number }> = new Map();

  private constructor() {}

  static getInstance(): AgentContextGovernor {
    if (!AgentContextGovernor.instance) {
      AgentContextGovernor.instance = new AgentContextGovernor();
    }
    return AgentContextGovernor.instance;
  }

  public getContextBudget(agentId: string) {
    if (!this.tokenBudgets.has(agentId)) {
      // Different budgets relative to scope/model capabilities
      const totalLimit = agentId.includes('p_') ? 1000000 : 200000;
      this.tokenBudgets.set(agentId, { totalLimit, consumed: 12000 + Math.floor(Math.random() * 8000) });
    }
    const data = this.tokenBudgets.get(agentId)!;
    return {
      limitTokens: data.totalLimit,
      currentUsage: data.consumed,
      percentage: Math.round((data.consumed / data.totalLimit) * 100)
    };
  }

  public allocateContext(agentId: string, tokens: number): boolean {
    const budget = this.getContextBudget(agentId);
    if (budget.currentUsage + tokens > budget.limitTokens) {
      // Trim trigger
      this.trimContextMemory(agentId);
      // Re-fetch budget with trimmed tokens
      const updated = this.tokenBudgets.get(agentId)!;
      if (updated.consumed + tokens > updated.totalLimit) {
        return false; // budget exceeded even after compression
      }
    }
    
    const curr = this.tokenBudgets.get(agentId)!;
    curr.consumed += tokens;
    this.tokenBudgets.set(agentId, curr);
    return true;
  }

  public trimContextMemory(agentId: string): string[] {
    const curr = this.tokenBudgets.get(agentId);
    if (curr) {
      // Auto-summarize and compress context history to reclaim 40% memory
      const original = curr.consumed;
      curr.consumed = Math.round(curr.consumed * 0.6);
      this.tokenBudgets.set(agentId, curr);
      console.log(`[ContextGovernor] Processed context compaction for ${agentId}. Compressed from ${original} to ${curr.consumed} tokens.`);
    }
    return [
      "Synthesized semantic summarization checkpoint of last 5 turns",
      "Trimmed redundant CSS selectors and repeating markup templates from system prompt",
      "Compacted file history logs to relative delta representation"
    ];
  }
}

/**
 * 15. AGENT VERSION & ROLLBACK MANAGER
 */
export interface AgentVersionInfo {
  agentId: string;
  currentVersion: string;
  channel: 'stable' | 'experimental';
  availableVersions: string[];
}

export class AgentVersionManager {
  private static instance: AgentVersionManager;
  private registry: Map<string, AgentVersionInfo> = new Map();

  private constructor() {
    this.bootstrapVersions();
  }

  static getInstance(): AgentVersionManager {
    if (!AgentVersionManager.instance) {
      AgentVersionManager.instance = new AgentVersionManager();
    }
    return AgentVersionManager.instance;
  }

  private bootstrapVersions() {
    // Bootstrap standard agents
    this.registry.set('p1', {
      agentId: 'p1',
      currentVersion: 'v2.1.4-stable',
      channel: 'stable',
      availableVersions: ['v2.1.4-stable', 'v2.1.3', 'v2.1.0', 'v2.2.0-beta-exp']
    });
    this.registry.set('p_ocr', {
      agentId: 'p_ocr',
      currentVersion: 'v1.4.0-stable',
      channel: 'stable',
      availableVersions: ['v1.4.0-stable', 'v1.3.8', 'v1.3.2']
    });
    this.registry.set('p_pdf', {
      agentId: 'p_pdf',
      currentVersion: 'v3.0.1-beta-exp',
      channel: 'experimental',
      availableVersions: ['v3.0.1-beta-exp', 'v2.9.2-stable', 'v2.8.5']
    });
  }

  public getAgentVersion(agentId: string): AgentVersionInfo {
    return this.registry.get(agentId) || {
      agentId,
      currentVersion: 'v1.0.0-stable',
      channel: 'stable',
      availableVersions: ['v1.0.0-stable']
    };
  }

  public registerVersion(agentId: string, version: string, channel: 'stable' | 'experimental') {
    const info = this.getAgentVersion(agentId);
    if (!info.availableVersions.includes(version)) {
      info.availableVersions.unshift(version);
    }
    info.currentVersion = version;
    info.channel = channel;
    this.registry.set(agentId, info);
  }

  public promoteToStable(agentId: string): boolean {
    const info = this.registry.get(agentId);
    if (info && info.channel === 'experimental') {
      info.channel = 'stable';
      info.currentVersion = info.currentVersion.replace('-beta-exp', '-stable');
      if (!info.availableVersions.includes(info.currentVersion)) {
        info.availableVersions.unshift(info.currentVersion);
      }
      this.registry.set(agentId, info);
      
      AgentExecutionAuditLog.getInstance().logExecution(
        agentId,
        `Promoted agent package to STABLE orchestration channel: ${info.currentVersion}`,
        'Ecosystem Change Management'
      );
      return true;
    }
    return false;
  }

  public rollbackAgent(agentId: string, targetVersion: string): boolean {
    const info = this.registry.get(agentId);
    if (info && info.availableVersions.includes(targetVersion)) {
      info.currentVersion = targetVersion;
      info.channel = targetVersion.includes('exp') || targetVersion.includes('beta') ? 'experimental' : 'stable';
      this.registry.set(agentId, info);
      
      AgentExecutionAuditLog.getInstance().logExecution(
        agentId,
        `Successfully rolled back agent layout runtime configuration to historic version [${targetVersion}]`,
        'Ecosystem Recovery Gate'
      );
      return true;
    }
    return false;
  }
}

/**
 * 16. AGENT DEPENDENCY & PROVIDER GOVERNOR
 */
export interface AgentDependencyProfile {
  agentId: string;
  requiredApps: string[];
  requiredRuntimes: string[];
  requiredModels: string[];
  prerequisiteAgents: string[];
}

export class AgentDependencyGovernor {
  private static instance: AgentDependencyGovernor;
  private db: Map<string, AgentDependencyProfile> = new Map();

  private constructor() {
    this.bootstrapDependencies();
  }

  static getInstance(): AgentDependencyGovernor {
    if (!AgentDependencyGovernor.instance) {
      AgentDependencyGovernor.instance = new AgentDependencyGovernor();
    }
    return AgentDependencyGovernor.instance;
  }

  private bootstrapDependencies() {
    this.db.set('p1', {
      agentId: 'p1',
      requiredApps: ['External Drive', 'Notion'],
      requiredRuntimes: ['Node.js v18+', 'Vite Sandbox'],
      requiredModels: ['llama-3.3-70b'],
      prerequisiteAgents: []
    });
    this.db.set('p_sheet', {
      agentId: 'p_sheet',
      requiredApps: ['External Sheets'],
      requiredRuntimes: ['exceljs-compiler'],
      requiredModels: ['meta/llama-3.1-70b-instruct'],
      prerequisiteAgents: ['p1']
    });
    this.db.set('p_ocr', {
      agentId: 'p_ocr',
      requiredApps: [],
      requiredRuntimes: ['Local Workspace File IO'],
      requiredModels: ['meta/llama-3.1-70b-instruct'],
      prerequisiteAgents: ['p_sheet']
    });
  }

  public getDependencies(agentId: string): AgentDependencyProfile {
    return this.db.get(agentId) || {
      agentId,
      requiredApps: [],
      requiredRuntimes: [],
      requiredModels: ['meta/llama-3.1-70b-instruct'],
      prerequisiteAgents: []
    };
  }

  public registerDependency(agentId: string, type: 'app' | 'runtime' | 'model' | 'agent', value: string) {
    const profile = this.getDependencies(agentId);
    if (type === 'app' && !profile.requiredApps.includes(value)) profile.requiredApps.push(value);
    else if (type === 'runtime' && !profile.requiredRuntimes.includes(value)) profile.requiredRuntimes.push(value);
    else if (type === 'model' && !profile.requiredModels.includes(value)) profile.requiredModels.push(value);
    else if (type === 'agent' && !profile.prerequisiteAgents.includes(value)) profile.prerequisiteAgents.push(value);
    this.db.set(agentId, profile);
  }

  public validateDependencies(agentId: string): { valid: boolean; missing: string[]; warnings: string[] } {
    const profile = this.getDependencies(agentId);
    const missing: string[] = [];
    const warnings: string[] = [];

    // Verify apps are connected (Simulating standard workspace app registrations)
    const connectedApps = ['External Drive', 'Notion', 'Figma', 'External Sheets']; // Sim setup
    profile.requiredApps.forEach(app => {
      if (!connectedApps.includes(app)) {
        missing.push(`Required App Connection: ${app}`);
      }
    });

    // Check models matching current registry capabilities
    const supportedModels = ['meta/llama-3.1-70b-instruct', 'llama-3.3-70b', 'claude-3-5-sonnet'];
    profile.requiredModels.forEach(m => {
      if (!supportedModels.includes(m)) {
        warnings.push(`Model discrepancy: Target environment does not natively support [${m}]. Falling back to baseline meta/llama-3.1-70b-instruct.`);
      }
    });

    return {
      valid: missing.length === 0,
      missing,
      warnings
    };
  }
}

/**
 * 17. AGENT WORKSPACE SCOPE & VISIBILITY GOVERNOR
 */
export type AgentWorkspaceScope = 'workspace-local' | 'organization-wide' | 'personal-only' | 'internal-only';

export interface AgentWorkspaceScopeInfo {
  agentId: string;
  scope: AgentWorkspaceScope;
  authorizedRoles: string[];
}

export class AgentWorkspaceScopeGovernor {
  private static instance: AgentWorkspaceScopeGovernor;
  private scopes: Map<string, AgentWorkspaceScopeInfo> = new Map();

  private constructor() {
    this.bootstrapScopes();
  }

  static getInstance(): AgentWorkspaceScopeGovernor {
    if (!AgentWorkspaceScopeGovernor.instance) {
      AgentWorkspaceScopeGovernor.instance = new AgentWorkspaceScopeGovernor();
    }
    return AgentWorkspaceScopeGovernor.instance;
  }

  private bootstrapScopes() {
    this.scopes.set('p1', {
      agentId: 'p1',
      scope: 'organization-wide',
      authorizedRoles: ['developer', 'admin', 'super_admin']
    });
    this.scopes.set('p_ocr', {
      agentId: 'p_ocr',
      scope: 'workspace-local',
      authorizedRoles: ['developer', 'admin', 'super_admin']
    });
    this.scopes.set('p_pdf', {
      agentId: 'p_pdf',
      scope: 'personal-only',
      authorizedRoles: ['reviewer', 'developer', 'admin', 'super_admin']
    });
  }

  public getScope(agentId: string): AgentWorkspaceScopeInfo {
    return this.scopes.get(agentId) || {
      agentId,
      scope: 'workspace-local',
      authorizedRoles: ['developer', 'admin', 'super_admin']
    };
  }

  public setScope(agentId: string, scope: AgentWorkspaceScope) {
    const current = this.getScope(agentId);
    current.scope = scope;
    this.scopes.set(agentId, current);
    
    AgentExecutionAuditLog.getInstance().logExecution(
      agentId,
      `Agent workspace visibility restriction configured to scope: [${scope}]`,
      'Security Workspace Policy'
    );
  }

  public canAccessWorkspace(agentId: string, workspaceId: string, userRole: string): boolean {
    const info = this.getScope(agentId);
    // Personal Only restricts execution to creators or high reviewers
    if (info.scope === 'personal-only' && !['reviewer', 'admin', 'super_admin'].includes(userRole)) {
      return false;
    }
    return info.authorizedRoles.includes(userRole);
  }
}

/**
 * 18. AGENT OUTPUT VALIDATION LAYER (AST & ANOMALY FILTER)
 */
export interface ValidationReport {
  agentId: string;
  isValid: boolean;
  score: number;
  anomaliesDetected: string[];
  remediationSuggestions: string[];
  checkpointRestorable: boolean;
}

export class AgentOutputValidationLayer {
  private static instance: AgentOutputValidationLayer;
  private checkpoints: Map<string, { originalContent: string; timestamp: string }> = new Map();

  private constructor() {}

  static getInstance(): AgentOutputValidationLayer {
    if (!AgentOutputValidationLayer.instance) {
      AgentOutputValidationLayer.instance = new AgentOutputValidationLayer();
    }
    return AgentOutputValidationLayer.instance;
  }

  public createRollbackCheckpoint(agentId: string, resourceKey: string, content: string): string {
    const checkpointId = `chk-${Math.round(Math.random() * 100000)}`;
    this.checkpoints.set(checkpointId, {
      originalContent: content,
      timestamp: new Date().toISOString()
    });
    return checkpointId;
  }

  public validateOutput(agentId: string, outputType: string, content: string): ValidationReport {
    const anomalies: string[] = [];
    const suggestions: string[] = [];
    let score = 100;

    // Trigger basic AST syntactic validation tests based on output characteristics
    if (outputType === 'code') {
      const rmRfRegex = /rm\s+-rf|rmdir|fs\.rmdir/g;
      if (rmRfRegex.test(content)) {
        score -= 45;
        anomalies.push("Hazard: Detected un-gated rm -rf file system deletions command inside compiled response block.");
        suggestions.push("Ensure file deletion tasks utilize strict filepath constraints or use AgentApprovalGovernor approval-required workflows.");
      }

      const evalRegex = /eval\(|Function\(/g;
      if (evalRegex.test(content)) {
        score -= 25;
        anomalies.push("Vulnerability: Dynamic evaluation using evil eval() constructs detected in synthesizer output.");
        suggestions.push("Compile code templates with typed abstract syntax compilers, or bind safe JSON parse layers.");
      }

      // Check brackets match to prevent build failures
      const matchesOpen = (content.match(/\{/g) || []).length;
      const matchesClose = (content.match(/\}/g) || []).length;
      if (matchesOpen !== matchesClose) {
        score -= 30;
        anomalies.push(`Syntax Bug: Unbalanced brace count detected in source file parser. { occurs ${matchesOpen} times, but } occurs ${matchesClose} times.`);
        suggestions.push("Synthesizer must append missing closed brackets before completing output file overrides.");
      }
    } else if (outputType === 'cleanup') {
      if (content.toLowerCase().includes('delete') || content.toLowerCase().includes('prune')) {
        score -= 10;
        anomalies.push("Notification: File system mutation actions specified.");
        suggestions.push("Requires confirmation checkbox before applying local operational changes.");
      }
    }

    return {
      agentId,
      isValid: score >= 70,
      score,
      anomaliesDetected: anomalies,
      remediationSuggestions: suggestions,
      checkpointRestorable: true
    };
  }

  public performRollback(checkpointId: string): string | null {
    const checkpointObj = this.checkpoints.get(checkpointId);
    if (checkpointObj) {
      console.log(`[ValidationLayer] RESTORED original content checkpoint dated ${checkpointObj.timestamp}.`);
      return checkpointObj.originalContent;
    }
    return null;
  }
}

/**
 * 19. AGENT HEALTH MONITOR & RELIABILITY SCOREBOARD
 */
export interface AgentHealthMetricInfo {
  reliability: number; // percentage matches
  failures: number;
  latencies: number[]; // historic times
  healthScore: number;
}

export class AgentHealthMonitor {
  private static instance: AgentHealthMonitor;
  private metrics: Map<string, AgentHealthMetricInfo> = new Map();

  private constructor() {
    this.bootstrapMetrics();
  }

  static getInstance(): AgentHealthMonitor {
    if (!AgentHealthMonitor.instance) {
      AgentHealthMonitor.instance = new AgentHealthMonitor();
    }
    return AgentHealthMonitor.instance;
  }

  private bootstrapMetrics() {
    this.metrics.set('p1', {
      reliability: 98.4,
      failures: 1,
      latencies: [450, 420, 510, 480],
      healthScore: 98
    });
    this.metrics.set('p_sheet', {
      reliability: 95.8,
      failures: 2,
      latencies: [620, 600, 650, 610],
      healthScore: 94
    });
    this.metrics.set('p_pdf', {
      reliability: 92.1,
      failures: 3,
      latencies: [920, 890, 950, 915],
      healthScore: 89
    });
    this.metrics.set('p_ocr', {
      reliability: 100,
      failures: 0,
      latencies: [300, 240, 280, 290],
      healthScore: 100
    });
  }

  public getHealthScore(agentId: string): number {
    const info = this.metrics.get(agentId);
    return info ? info.healthScore : 95;
  }

  public reportSuccess(agentId: string, latencyMs: number) {
    const info = this.metrics.get(agentId) || {
      reliability: 100,
      failures: 0,
      latencies: [],
      healthScore: 100
    };
    info.latencies.push(latencyMs);
    if (info.latencies.length > 10) info.latencies.shift();
    
    // Recalculate
    const totalRuns = info.latencies.length + info.failures;
    info.reliability = Math.round((info.latencies.length / totalRuns) * 1000) / 10;
    
    // Health score weighted by reliability and latencies stability
    info.healthScore = Math.round(info.reliability * 0.9 + 10 * 0.1);
    this.metrics.set(agentId, info);
  }

  public reportFailure(agentId: string, reason: string) {
    const info = this.metrics.get(agentId) || {
      reliability: 90,
      failures: 0,
      latencies: [1200],
      healthScore: 85
    };
    info.failures += 1;
    
    const totalRuns = info.latencies.length + info.failures;
    info.reliability = Math.round((info.latencies.length / totalRuns) * 1000) / 10;
    info.healthScore = Math.max(10, Math.round(info.reliability * 0.9));
    this.metrics.set(agentId, info);
  }

  public getMonitorMetrics(): Record<string, AgentHealthMetricInfo> {
    const summaryList: Record<string, AgentHealthMetricInfo> = {};
    this.metrics.forEach((v, k) => {
      summaryList[k] = v;
    });
    return summaryList;
  }
}

