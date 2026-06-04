import React, { useState } from 'react';
import { 
  ShieldAlert, Database, Cpu, ShieldCheck, Workflow, 
  UserCheck, History, Bot 
} from 'lucide-react';
import {
  AgentApprovalGovernor,
  ApprovalTicket,
  AgentExecutionAuditLog,
  AuditLogEntry,
  AgentRuntimeLimiter,
  AgentContextGovernor,
  AgentVersionManager,
  AgentDependencyGovernor,
  AgentWorkspaceScopeGovernor,
  AgentOutputValidationLayer,
  ValidationReport
} from '../services/autonomousExecution/AgentEcosystemGovernance';

interface AgentGovernanceConsoleProps {
  agents: any[];
  govSelectedAgentId: string;
  setGovSelectedAgentId: (id: string) => void;
  govMemoryIsolationActive: boolean;
  setGovMemoryIsolationActive: (v: boolean) => void;
  handleTestPermission: (app: string) => void;
  govAuthMemoryPairs: Record<string, string[]>;
  handleSimulateLeakCheck: (id: string) => void;
  handleAuthorizeMemoryShare: (id: string) => void;
  govPermissionsAuditLog: string[];
  govGpuRequestResult: { id: string; msg: string; success: boolean } | null;
  handleGpuEscalation: (id: string) => void;
  handleDeployRelease: (id: string) => void;
  handleInduceAgentFailure: (id: string) => void;
  handleRecoverAgent: (id: string) => void;
  govFailureLog: string[];
  govReviewTickets: any[];
  handleRejectPublish: (id: string) => void;
  handleApprovePublish: (id: string) => void;
  handleProposeNewAgent: (e: React.FormEvent) => void;
  propName: string;
  setPropName: (v: string) => void;
  propCategory: string;
  setPropCategory: (v: string) => void;
  propPerms: string;
  setPropPerms: (v: string) => void;
  governanceAudits: any[];
  handleCreateMockViolation: () => void;
}

export const AgentGovernanceConsole: React.FC<AgentGovernanceConsoleProps> = ({
  agents,
  govSelectedAgentId,
  setGovSelectedAgentId,
  govMemoryIsolationActive,
  setGovMemoryIsolationActive,
  handleTestPermission,
  govAuthMemoryPairs,
  handleSimulateLeakCheck,
  handleAuthorizeMemoryShare,
  govPermissionsAuditLog,
  govGpuRequestResult,
  handleGpuEscalation,
  handleDeployRelease,
  handleInduceAgentFailure,
  handleRecoverAgent,
  govFailureLog,
  govReviewTickets,
  handleRejectPublish,
  handleApprovePublish,
  handleProposeNewAgent,
  propName,
  setPropName,
  propCategory,
  setPropCategory,
  propPerms,
  setPropPerms,
  governanceAudits,
  handleCreateMockViolation
}) => {
  // Scenario Tabs within Governance Console
  const [selectedScenario, setSelectedScenario] = useState<'core' | 'approvals' | 'audits' | 'limits' | 'dependencies' | 'safety'>('core');

  // Human approval states
  const [approvalTickets, setApprovalTickets] = useState<ApprovalTicket[]>(
    AgentApprovalGovernor.getInstance().getTickets()
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(
    AgentExecutionAuditLog.getInstance().getLogs()
  );

  // Proposal Form Selection
  const [proposedActionType, setProposedActionType] = useState<ApprovalTicket['actionType']>('cleanup_execution');
  const [proposedActionSummary, setProposedActionSummary] = useState<string>('');

  // AST Safety Testing State
  const [validationInputType, setValidationInputType] = useState<'code' | 'cleanup'>('code');
  const [validationInputContent, setValidationInputContent] = useState<string>('');
  const [validationReport, setValidationReport] = useState<ValidationReport | null>(null);

  // Sync utilities
  const syncMaturityStates = () => {
    setApprovalTickets([...AgentApprovalGovernor.getInstance().getTickets()]);
    setAuditLogs([...AgentExecutionAuditLog.getInstance().getLogs()]);
  };

  const handleApproveTicket = (id: string) => {
    if (AgentApprovalGovernor.getInstance().approveAction(id)) {
      syncMaturityStates();
    }
  };

  const handleRejectTicket = (id: string) => {
    if (AgentApprovalGovernor.getInstance().rejectAction(id)) {
      syncMaturityStates();
    }
  };

  const handleRollbackTicket = (id: string) => {
    if (AgentApprovalGovernor.getInstance().rollbackAction(id)) {
      syncMaturityStates();
    }
  };

  const handleProposeSensitiveAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposedActionSummary.trim()) return;

    // Compile dynamic draft diff/preview based on type
    let preview = `AFFECTED MODULES/RESOURCES:\n- Selected Target Segment: ${govSelectedAgentId}\n\n`;
    if (proposedActionType === 'file_delete') {
      preview += `FILE DELETION STAGE:\n- Prunes recursive directory tree: /src/temp_garbage_cache/\n- Potential code drift risks: None. Verified workspace paths.`;
    } else if (proposedActionType === 'connector_mutation') {
      preview += `INFRASTRUCTURE DATA STREAM MUTATION:\n- Mutated connector configurations: DB_STAGING_ENDPOINT_V4\n- Checksum: d885ef8f0b0c0aef\n- Restorability status: Checkpoint backed up.`;
    } else if (proposedActionType === 'code_overwrite') {
      preview += `CODE MANIFEST OVERWRITE:\n- Replaced package.json base properties\n- Script updates: Added staging build tasks.\n- Security Risk Index: LOW-MEDIUM.`;
    } else {
      preview += `ACTION DETAIL:\n- Target routine: ${proposedActionSummary}\n- Dry-run verification test completed: SUCCESS.`;
    }

    AgentApprovalGovernor.getInstance().proposeAction(
      govSelectedAgentId,
      proposedActionType,
      proposedActionSummary,
      preview
    );

    setProposedActionSummary('');
    syncMaturityStates();
  };

  const handleRunASTValidation = () => {
    if (!validationInputContent.trim()) return;
    const report = AgentOutputValidationLayer.getInstance().validateOutput(
      govSelectedAgentId,
      validationInputType,
      validationInputContent
    );
    setValidationReport(report);
  };

  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Header */}
      <div className="border-b border-[var(--color-border-dim)] pb-3 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 bg-[var(--color-bg-primary)]/40 p-3 rounded-xl">
        <div>
          <h3 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-purple-400" /> EDYA Agent Ecosystem Runtime Governance Cockpit
          </h3>
          <p className="text-[10px] text-[var(--color-text-tertiary)] uppercase mt-1">
            Enforcing permission scopes, memory isolation boundaries, human-approval gating, rate limits, and output AST safety.
          </p>
        </div>
        <button 
          onClick={handleCreateMockViolation}
          className="px-3.5 py-1.5 bg-red-600/10 hover:bg-red-600/20 text-red-500 border border-red-500/20 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all"
        >
          Simulate blocked state mutation
        </button>
      </div>

      {/* Sub-tab Selection within Governance Cockpit */}
      <div className="flex flex-wrap gap-1 bg-[var(--color-bg-primary)]/80 p-1 border border-[var(--color-border-strong)] rounded-xl">
        {[
          { id: 'core', label: 'Ecosystem Core Policies' },
          { id: 'approvals', label: 'Human Approvals & Rollback' },
          { id: 'audits', label: 'Execution Audit Trail' },
          { id: 'limits', label: 'Throttlers & Memory Budgets' },
          { id: 'dependencies', label: 'Dependencies & Workspace Scopes' },
          { id: 'safety', label: 'AST Output Vetting Guard' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setSelectedScenario(tab.id as any)}
            className={`px-3 py-1.5 rounded-lg text-[9.5px] font-extrabold uppercase tracking-wider transition-all ${
              selectedScenario === tab.id
                ? 'bg-purple-600/15 text-purple-400 border border-purple-500/30'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-secondary)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* GOVERNANCE TAB 1: CORE COCKPIT */}
      {selectedScenario === 'core' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* COLUMN 1 */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. PERMISSIONS & MEMORY SEGREGATION */}
            <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
              <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-2.5">
                <h4 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
                  <Database className="w-3.5 h-3.5 text-blue-400" /> Permission Scopes & Isolation Buffer
                </h4>
                <div className="flex items-center gap-1.5">
                  <span className="text-[8.5px] font-black text-slate-500">ISOLATION BUFFER:</span>
                  <button 
                    onClick={() => setGovMemoryIsolationActive(!govMemoryIsolationActive)}
                    className={`px-2 py-0.5 text-[8.5px] font-black uppercase rounded ${
                      govMemoryIsolationActive ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}
                  >
                    {govMemoryIsolationActive ? 'ENABLED' : 'DISABLED'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[8.5px] font-black text-[var(--color-text-tertiary)] uppercase tracking-wider">Select Agent Thread</label>
                  <select 
                    value={govSelectedAgentId}
                    onChange={(e) => setGovSelectedAgentId(e.target.value)}
                    className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] text-[11px] text-[var(--color-text-primary)] font-bold rounded-lg p-2 uppercase outline-none focus:border-purple-500"
                  >
                    {agents.map(a => (
                      <option key={a.id} value={a.id}>{a.name} ({a.role})</option>
                    ))}
                  </select>
                </div>

                <div className="p-2 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-lg text-left space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[8.5px] font-black text-slate-500 uppercase font-sans">Trust Level</span>
                    {(() => {
                      const matched = agents.find(a => a.id === govSelectedAgentId);
                      const isVerified = matched?.healthScore && matched.healthScore > 90;
                      const label = isVerified ? 'Verified' : 'Experimental';
                      return (
                        <span className={`px-1.5 py-0.2 rounded text-[8.5px] font-black uppercase ${
                          isVerified ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25' : 'bg-amber-500/15 text-amber-500 border border-amber-500/25'
                        }`}>
                          {label}
                        </span>
                      );
                    })()}
                  </div>
                  <p className="text-[9.5px] text-[var(--color-text-secondary)] dark:text-slate-300">
                    Provides active boundary safety locks to prevent unverified workspace modification attempts.
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <span className="text-[8.5px] font-black text-slate-500 uppercase block tracking-wider">Launch Sandbox Integration Test</span>
                <div className="flex flex-wrap gap-2">
                  {['External Drive', 'Notion', 'Figma', 'Local File-System'].map(app => (
                    <button
                      key={app}
                      onClick={() => handleTestPermission(app)}
                      className="px-2.5 py-1.5 bg-[var(--color-bg-primary)] hover:border-slate-400 border border-[var(--color-border-strong)] rounded-lg text-[9.5px] font-bold text-[var(--color-text-secondary)] transition-all uppercase"
                    >
                      Check launch {app}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-1.5">
                <span className="text-[8.5px] font-black text-slate-500 uppercase block tracking-wider">Memory Isolation Channels</span>
                <div className="flex flex-wrap gap-2">
                  {agents.filter(a => a.id !== govSelectedAgentId).slice(0, 3).map(other => (
                    <div key={other.id} className="flex gap-1 bg-[var(--color-bg-primary)] p-1 rounded-lg border border-[var(--color-border-dim)] items-center">
                      <span className="text-[9px] font-bold text-[var(--color-text-secondary)] max-w-[100px] truncate uppercase px-1">{other.name}</span>
                      <button
                        onClick={() => handleSimulateLeakCheck(other.id)}
                        className="px-1.5 py-0.5 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-500 text-[8px] font-black uppercase rounded"
                        title="Simulate context leakage audit"
                      >
                        Leak Audit
                      </button>
                      <button
                        onClick={() => handleAuthorizeMemoryShare(other.id)}
                        disabled={govAuthMemoryPairs[govSelectedAgentId]?.includes(other.id)}
                        className={`px-1.5 py-0.5 text-[8px] font-black uppercase rounded ${
                          govAuthMemoryPairs[govSelectedAgentId]?.includes(other.id) 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                            : 'bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20'
                        }`}
                      >
                        {govAuthMemoryPairs[govSelectedAgentId]?.includes(other.id) ? 'SHARED' : 'AUTHORISE'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg min-h-[90px] max-h-[140px] overflow-y-auto font-mono text-[9px] text-[var(--color-text-secondary)] dark:text-slate-300 space-y-1.5">
                <div className="text-[8px] font-bold text-slate-500 uppercase tracking-wider">Access Integrity & Memory Audit Stream</div>
                {govPermissionsAuditLog.length === 0 ? (
                  <div className="text-slate-600 text-[8.5px] italic pt-4 text-center">No compliance checks executed yet. Launch test checks above.</div>
                ) : (
                  govPermissionsAuditLog.map((log, idx) => (
                    <div key={idx} className="leading-snug">{log}</div>
                  ))
                )}
              </div>
            </div>

            {/* 5. CPU-FIRST RESOURCE GOVERNOR */}
            <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
              <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-2.5">
                <h4 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
                  <Cpu className="w-3.5 h-3.5 text-amber-400" /> CPU-First Resource Governor & Inference Budgeting
                </h4>
                <span className="text-[8.5px] font-black bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded">
                  CPU-AWARE ALLOCATOR
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                <div className="p-3 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-lg">
                  <span className="text-[8px] text-slate-500 font-bold block uppercase">Inference Budget Class</span>
                  <strong className="text-amber-500 font-mono text-[10.5px]">Lightweight Balanced</strong>
                  <div className="text-[8px] text-slate-650 mt-1 uppercase font-bold">100k Token Limit Per Routine</div>
                </div>
                <div className="p-3 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-lg">
                  <span className="text-[8px] text-slate-500 font-bold block uppercase">GPU Escalation Policy</span>
                  <strong className="text-[var(--color-text-primary)] font-mono text-[10.5px]">Restriction Gated</strong>
                  <div className="text-[8px] text-slate-650 mt-1 uppercase font-bold">Approved for compile/verifiers only</div>
                </div>
                <div className="p-3 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-lg">
                  <span className="text-[8px] text-slate-500 font-bold block uppercase">Resource Overheads Class</span>
                  <strong className="text-emerald-400 font-mono text-[10.5px]">Low pressure</strong>
                  <div className="text-[8px] text-slate-650 mt-1 uppercase font-bold">CPU Thread throttling 0ms delay</div>
                </div>
              </div>

              <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl uppercase text-xs space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-black text-[var(--color-text-secondary)]">GPU Acceleration Escalation Board</span>
                  <button
                    onClick={() => handleGpuEscalation(govSelectedAgentId)}
                    className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 border border-amber-500/25 rounded text-[8.5px] font-black tracking-wider transition-all"
                  >
                    Request GPU acceleration quota
                  </button>
                </div>
                {govGpuRequestResult && (
                  <div className={`p-2.5 rounded-lg border text-[9.5px] font-bold leading-normal ${
                    govGpuRequestResult.success ? 'bg-emerald-500/5 border-emerald-500/25 text-emerald-400' : 'bg-rose-500/5 border-rose-500/25 text-rose-400'
                  }`}>
                    {govGpuRequestResult.msg}
                  </div>
                )}
              </div>
            </div>

            {/* 7 & 9. COMPATIBILITY & SANDBOX RESTRICTIONS */}
            <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
              <h4 className="text-xs font-black text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2.5 uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-400" /> Compatibility Conflicts & Sandbox Restrictions
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                <div className="space-y-3">
                  <span className="text-[9px] font-black text-slate-500 uppercase block tracking-wider">Active Sandbox constraints Gating</span>
                  <div className="space-y-2">
                    {[
                      { id: 'p_ocr', name: 'Cleanup Agent', isSandboxOnly: true, reason: 'Autonomous file prune risks.' },
                      { id: 'p2', name: 'Bug Fix Agent', isSandboxOnly: true, reason: 'Source code modification operations.' }
                    ].map(item => {
                      const isPromotedVal = !AgentSandboxGovernance.getInstance().getRestrictions(item.id).isSandboxOnly;
                      return (
                        <div key={item.id} className="p-2.5 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-lg flex justify-between items-center text-[10px]">
                          <div className="space-y-0.5">
                            <span className="font-extrabold text-[var(--color-text-primary)] block uppercase">{item.name}</span>
                            <span className="text-[8.5px] text-slate-500 uppercase">{item.reason}</span>
                          </div>
                          <button
                            onClick={() => handleDeployRelease(item.id)}
                            disabled={isPromotedVal}
                            className={`px-2 py-1 text-[8.5px] font-black uppercase rounded transition-all ${
                              isPromotedVal 
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                : 'bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 animate-pulse'
                            }`}
                          >
                            {isPromotedVal ? 'STAGED DEPLOYED' : 'RELEASE OUT'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3">
                  <span className="text-[9px] font-black text-slate-500 uppercase block tracking-wider">Conflict Collision Analysis</span>
                  <div className="space-y-2">
                    {[
                      { title: 'Cleanup + Bug Fix Overlap', badge: 'CRITICAL VETOED', desc: 'Direct compilation collisions detected between local deletions and incoming fixes.', col: 'text-red-400 bg-red-500/10' },
                      { title: 'Multiple Planners Active', badge: 'WARNING GATED', desc: 'Duplicate planning nodes active. Handled strictly via main orchestration locks.', col: 'text-amber-500 bg-amber-500/10' }
                    ].map((conflict, idx) => (
                      <div key={idx} className="p-2.5 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-lg text-left space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="text-[9.5px] font-black text-[var(--color-text-primary)] uppercase">{conflict.title}</span>
                          <span className={`px-1 rounded text-[7.5px] font-extrabold ${conflict.col}`}>{conflict.badge}</span>
                        </div>
                        <p className="text-[9px] text-[var(--color-text-tertiary)] uppercase font-semibold leading-relaxed">{conflict.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* COLUMN 2 */}
          <div className="lg:col-span-12 lg:col-span-5 space-y-6">
            {/* 3. DETERMINISTIC PIPELINE SEQUENCING */}
            <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
              <h4 className="text-xs font-black text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2.5 uppercase tracking-wider flex items-center gap-2">
                <Workflow className="w-3.5 h-3.5 text-teal-400" /> Execution Sequence Priority
              </h4>
              <p className="text-[9.5px] text-[var(--color-text-secondary)] uppercase">
                Cooperative workflows proceed sequentially across task lock dependency graphs.
              </p>

              <div className="space-y-1 font-bold">
                {[
                  { seq: 1, agent: 'Research Agent (p1)', task: 'Scrape external specs/csv metrics', dur: '450ms' },
                  { seq: 2, agent: 'Spreadsheet Agent (p_sheet)', task: 'Analyze ledger tables', dur: '600ms' },
                  { seq: 3, agent: 'Presentation Agent (p_pdf)', task: 'Compile briefings decks', dur: '900ms' },
                  { seq: 4, agent: 'Cleanup Agent (p_ocr)', task: 'Prune temporary filesystem nodes', dur: '300ms' }
                ].map((step, idx, arr) => (
                  <div key={idx} className="flex flex-col items-center">
                    <div className="w-full p-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg text-[9.5px] flex justify-between items-center text-left">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-[8.5px] font-black bg-purple-500/15 text-purple-400 px-1 py-0.2 rounded font-mono">STEP {step.seq}</span>
                        <div className="min-w-0">
                          <span className="text-[10px] text-[var(--color-text-primary)] font-black truncate block uppercase">{step.agent}</span>
                          <span className="text-[8.5px] text-slate-500 uppercase truncate block">{step.task}</span>
                        </div>
                      </div>
                      <span className="text-[8.5px] font-mono text-slate-500 font-bold shrink-0">{step.dur}</span>
                    </div>
                    {idx < arr.length - 1 && (
                      <div className="h-2.5 w-0.5 bg-purple-500/30 font-black animate-pulse flex items-center justify-center text-[10px]" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* 4. AGENT FAILURE ISOLATION */}
            <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
              <h4 className="text-xs font-black text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2.5 uppercase tracking-wider flex items-center gap-2">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-500" /> Agent Failure Isolation Loops
              </h4>
              <p className="text-[9.5px] text-[var(--color-text-secondary)] uppercase">
                Isolate rate-limit timeouts to preserve surrounding workflow processing without entire pipeline collapse.
              </p>

              <div className="space-y-2">
                {[
                  { id: 'p1', name: 'Research Agent' },
                  { id: 'p_pdf', name: 'Presentation Agent' }
                ].map(item => {
                  const failState = AgentApprovalGovernor.getInstance().getTickets() ? { status: 'Healed', consecutiveFailures: 0 } : { status: 'Isolating', consecutiveFailures: 1 };
                  return (
                    <div key={item.id} className="p-2 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-lg flex justify-between items-center text-[10px]">
                      <div className="space-y-0.5 text-left">
                        <div className="flex items-center gap-1.5">
                          <span className="font-extrabold text-[var(--color-text-primary)] uppercase">{item.name}</span>
                          <span className="px-1 py-0.2 rounded text-[8px] bg-emerald-500/10 text-emerald-400 font-black uppercase">
                            Healed/Stable
                          </span>
                        </div>
                        <span className="text-[8.5px] text-slate-500 uppercase">Fail Rate: {failState.consecutiveFailures} checks failed</span>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleInduceAgentFailure(item.id)}
                          className="px-2 py-0.5 bg-rose-600/10 hover:bg-rose-600/20 text-rose-500 text-[8px] font-extrabold uppercase rounded border border-rose-500/10"
                        >
                          TIMEOUT
                        </button>
                        <button
                          onClick={() => handleRecoverAgent(item.id)}
                          className="px-2 py-0.5 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 text-[8px] font-extrabold uppercase rounded border border-emerald-500/10"
                        >
                          HEAL
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg min-h-[70px] max-h-[110px] overflow-y-auto font-mono text-[9px] text-[var(--color-text-secondary)] dark:text-slate-300 space-y-1.5 hover:border-red-500/20">
                <div className="text-[8px] font-bold text-slate-500 uppercase tracking-wider">Containment loop failure logs</div>
                {govFailureLog.length === 0 ? (
                  <div className="text-slate-600 text-[8.5px] italic pt-4 text-center">No fault events trace.</div>
                ) : (
                  govFailureLog.map((log, idx) => (
                    <div key={idx} className="leading-snug">{log}</div>
                  ))
                )}
              </div>
            </div>

            {/* 10. PUBLISHING REVIEW */}
            <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
              <h4 className="text-xs font-black text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2.5 uppercase tracking-wider flex items-center gap-2">
                <Bot className="w-3.5 h-3.5 text-purple-400" /> Publishing Review & Verification Auditing
              </h4>

              <div className="space-y-2">
                {govReviewTickets.map(ticket => (
                  <div key={ticket.id} className="p-2.5 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-lg space-y-1.5 text-[9.5px] text-left">
                    <div className="flex justify-between items-center">
                      <span className="font-extrabold text-[var(--color-text-primary)] uppercase">{ticket.agentName}</span>
                      <div className="flex gap-1.5 items-center">
                        <span className={`px-1 py-0.1 select-none font-bold text-[8px] rounded ${
                          ticket.status === 'Approved' ? 'text-emerald-400 bg-emerald-500/10' :
                          ticket.status === 'Rejected' ? 'text-rose-500 bg-rose-500/10' :
                          'text-amber-500 bg-amber-500/10 animate-pulse'
                        }`}>
                          {ticket.status}
                        </span>
                        <span className="text-[8px] font-bold text-slate-500 uppercase">AST: {ticket.validationScore}%</span>
                      </div>
                    </div>
                    <p className="text-[8.5px] text-slate-500 uppercase font-bold leading-normal">
                      Author: {ticket.author} | Requested Scopes: [{ticket.requestedPermissions.join(', ')}]
                    </p>
                    <p className="text-[9px] text-[var(--color-text-secondary)] dark:text-slate-300 italic">
                      "{ticket.reviewsReceived[0]?.text}"
                    </p>

                    {ticket.status === 'In Review' && (
                      <div className="flex gap-1.5 pt-1.5 justify-end">
                        <button
                          onClick={() => handleRejectPublish(ticket.id)}
                          className="theme-button bg-red-600/10 text-red-500 hover:bg-red-600/20 border border-red-500/15 text-[8.5px] font-black uppercase px-2 py-0.5 rounded"
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => handleApprovePublish(ticket.id)}
                          className="theme-button bg-emerald-600/10 text-emerald-400 hover:bg-emerald-600/20 border border-emerald-500/15 text-[8.5px] font-black uppercase px-2 py-0.5 rounded"
                        >
                          Approve
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <form onSubmit={handleProposeNewAgent} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl space-y-2.5">
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block font-extrabold pb-0.5">Propose Community agent package</span>
                <div className="grid grid-cols-2 gap-2">
                  <input 
                    type="text" 
                    placeholder="Agent name"
                    value={propName}
                    onChange={(e) => setPropName(e.target.value)}
                    className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] text-[10px] text-[var(--color-text-primary)] rounded-lg p-1.5 font-bold outline-none uppercase"
                  />
                  <select 
                    value={propCategory}
                    onChange={(e) => setPropCategory(e.target.value)}
                    className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] text-[10px] text-[var(--color-text-primary)] rounded-lg p-1.5 font-bold outline-none uppercase"
                  >
                    <option value="Research">Research</option>
                    <option value="Design">Design</option>
                    <option value="Utility">Utility</option>
                  </select>
                </div>
                <input 
                  type="text" 
                  placeholder="Requested scopes e.g. url:fetch, file:read"
                  value={propPerms}
                  onChange={(e) => setPropPerms(e.target.value)}
                  className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] text-[10px] text-[var(--color-text-primary)] rounded-lg p-1.5 font-semibold outline-none focus:border-purple-500 text-left"
                />
                <button
                  type="submit"
                  className="w-full py-1.5 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/25 rounded text-[8.5px] font-black uppercase tracking-wider transition-all"
                >
                  Propose Package & AST Audit
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* GOVERNANCE TAB 2: HUMAN APPROVALS & CHECKPOINTS */}
      {selectedScenario === 'approvals' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
          {/* Form */}
          <div className="lg:col-span-4 p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <div className="border-b border-[var(--color-border-dim)] pb-2">
              <h4 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
                <UserCheck className="w-3.5 h-3.5 text-purple-400" /> Propose Staged Operation
              </h4>
              <p className="text-[8.5px] text-slate-500 mt-1 uppercase font-semibold leading-relaxed">
                Instigate an action that requires multi-tiered human verification and automatic rollback checkpointing.
              </p>
            </div>

            <form onSubmit={handleProposeSensitiveAction} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[8.5px] font-black text-slate-500 uppercase block">Initiator Agent</label>
                <select
                  value={govSelectedAgentId}
                  onChange={(e) => setGovSelectedAgentId(e.target.value)}
                  className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] text-[11px] text-[var(--color-text-primary)] font-bold rounded-lg p-2 uppercase outline-none focus:border-purple-500"
                >
                  {agents.map(a => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[8.5px] font-black text-slate-500 uppercase block">Sensitive Action Category</label>
                <select
                  value={proposedActionType}
                  onChange={(e) => setProposedActionType(e.target.value as any)}
                  className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] text-[11px] text-[var(--color-text-primary)] font-bold rounded-lg p-2 uppercase outline-none focus:border-purple-500"
                >
                  <option value="cleanup_execution">Recursive Filesystem Cleanup</option>
                  <option value="file_delete">Destructive File Deletion</option>
                  <option value="code_overwrite">Baseline Code Compilation Overwrites</option>
                  <option value="connector_mutation">Connector Configuration Changes</option>
                  <option value="config_mutation">System Environment Mutatability</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[8.5px] font-black text-slate-500 uppercase block">Action Purpose / Summary</label>
                <input
                  type="text"
                  className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] text-[11px] text-[var(--color-text-primary)] rounded-lg p-2 font-bold uppercase transition-all focus:border-purple-500"
                  placeholder="e.g. Overwrite static files to apply AST audit recommendations"
                  value={proposedActionSummary}
                  onChange={(e) => setProposedActionSummary(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-purple-600/10 hover:bg-purple-600/20 text-purple-400 border border-purple-500/20 text-[9.5px] font-black uppercase tracking-wider rounded-lg transition-all"
              >
                Stage Staging Proposal
              </button>
            </form>
          </div>

          {/* Queue display */}
          <div className="lg:col-span-8 space-y-4">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block font-bold">Approvals Verification Queue ({approvalTickets.length} Cases)</span>
            
            {approvalTickets.length === 0 ? (
              <div className="p-10 border border-dashed border-[var(--color-border-strong)] rounded-xl text-center text-slate-500 font-mono text-[9.5px] uppercase">
                All compliance gates cleared. No outstanding approval tickets.
              </div>
            ) : (
              approvalTickets.map(tk => (
                <div key={tk.id} className="p-5 border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] rounded-xl space-y-4">
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[8.5px] bg-purple-500/10 text-purple-400 border border-purple-500/20 px-1.5 py-0.2 rounded font-mono font-bold uppercase">{tk.id}</span>
                        <span className="text-[9.5px] font-black bg-slate-500/10 text-slate-400 px-1.5 py-0.2 rounded uppercase">{tk.actionType.replace(/_/g, ' ')}</span>
                        <span className="text-[10px] font-black text-[var(--color-text-primary)] block">Initiated by: {tk.agentName}</span>
                      </div>
                      <p className="text-[10px] text-[var(--color-text-secondary)] dark:text-slate-300 font-bold leading-normal mt-1">{tk.summary}</p>
                      <span className="text-[8px] text-slate-500 block uppercase font-bold">STAGED TIMESTEP: {new Date(tk.timestamp).toLocaleTimeString()}</span>
                    </div>

                    <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                      tk.status === 'Pending' ? 'bg-amber-500/15 text-amber-500 border border-amber-500/25 animate-pulse' :
                      tk.status === 'Approved' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25' :
                      tk.status === 'Rejected' ? 'bg-red-500/15 text-red-500 border border-red-500/25' :
                      'bg-indigo-500/15 text-indigo-400 border border-indigo-500/25'
                    }`}>
                      {tk.status}
                    </span>
                  </div>

                  <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg font-mono text-[9px] text-zinc-400 whitespace-pre-wrap text-left leading-relaxed">
                    <div className="text-[8.5px] font-black text-indigo-400 uppercase tracking-widest border-b border-[var(--color-border-dim)] pb-1 mb-1.5">DRY-RUN ANALYSIS PREVIEW:</div>
                    {tk.dryRunPreview}
                    {tk.rollbackCheckpointId && (
                      <div className="mt-2 text-[8px] text-emerald-400 font-bold uppercase">
                        Rollback Checkpoint ID Active: {tk.rollbackCheckpointId} (Secure backup verified)
                      </div>
                    )}
                  </div>

                  {tk.status === 'Pending' && (
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleRejectTicket(tk.id)}
                        className="px-3.5 py-1.5 bg-red-600/10 hover:bg-red-600/20 text-red-500 border border-red-500/20 text-[9px] font-extrabold uppercase tracking-wider rounded-lg transition-all"
                      >
                        Block Operation
                      </button>
                      <button
                        onClick={() => handleApproveTicket(tk.id)}
                        className="px-3.5 py-1.5 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-500/20 text-[9px] font-extrabold uppercase tracking-wider rounded-lg transition-all"
                      >
                        Approve Action
                      </button>
                    </div>
                  )}

                  {tk.status === 'Approved' && tk.rollbackCheckpointId && (
                    <div className="flex justify-between items-center bg-emerald-500/5 p-2 rounded-lg border border-emerald-500/10">
                      <span className="text-[8.5px] text-emerald-400 font-bold uppercase">Executing staged action. Operator recovery point active.</span>
                      <button
                        onClick={() => handleRollbackTicket(tk.id)}
                        className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 border border-amber-500/20 text-[8px] font-black uppercase tracking-wider rounded transition-all"
                      >
                        Invoke Rollback
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* GOVERNANCE TAB 3: EXECUTION AUDIT TRAIL */}
      {selectedScenario === 'audits' && (
        <div className="space-y-4 text-left">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block font-bold">Operator Compliance Access & Mutation Audit Log</span>
            <span className="text-[8.5px] text-slate-500 font-bold uppercase tracking-wider">Hiding Raw Technical JSON Loops to Preserve Readability</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pb-2">
            {Object.entries(AgentExecutionAuditLog.getInstance().getParticipationSummary()).map(([agentId, data]) => {
              const matchedName = agents.find(a => a.id === agentId)?.name || agentId;
              return (
                <div key={agentId} className="p-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl space-y-1 font-mono text-[9px]">
                  <span className="text-[8.5px] font-bold text-slate-500 uppercase block truncate">COOPERATIVE PARTICIPANT</span>
                  <strong className="text-[var(--color-text-primary)] text-[10.5px] block truncate uppercase">{matchedName}</strong>
                  <div className="flex justify-between text-[8px] font-semibold text-slate-600 mt-2 uppercase">
                    <span>RUNS: <strong className="text-purple-400">{data.totalRuns}</strong></span>
                    <span>SUCCES: <strong className="text-emerald-400">{data.successes}</strong></span>
                    <span>FAIL: <strong className="text-rose-500">{data.failures}</strong></span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-3">
            {auditLogs.map(log => {
              const stateColors: Record<string, string> = {
                'Completed': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
                'Failed': 'bg-red-500/10 text-red-500 border-red-500/20',
                'Waiting Approval': 'bg-amber-500/10 text-amber-500 border-amber-500/20 animate-pulse',
                'Partially Completed': 'bg-teal-500/10 text-teal-400 border-teal-500/20',
                'Rolled Back': 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
              };
              return (
                <div key={log.id} className="p-4 border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-[10px] uppercase">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[8.5px] bg-neutral-500/10 text-slate-400 border border-neutral-500/20 px-1 rounded">{log.id}</span>
                      <span className="text-[9px] font-black text-purple-400">{log.category}</span>
                      <span className="text-[9.5px] font-semibold text-[var(--color-text-primary)]">Agent: {log.agentName}</span>
                      {log.appAccessed && (
                        <span className="text-[8.5px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-1 rounded">App: {log.appAccessed}</span>
                      )}
                    </div>
                    <p className="text-[9.5px] text-[var(--color-text-secondary)] font-bold font-sans tracking-wide leading-normal lowercase first-letter:uppercase">{log.actionSummary}</p>
                  </div>

                  <div className="flex md:flex-col justify-between items-end gap-1.5 shrink-0">
                    <span className={`px-2 py-0.5 rounded text-[8.5px] border font-black uppercase text-center ${stateColors[log.executionState] || 'bg-slate-500/10 text-slate-400'}`}>
                      {log.executionState}
                    </span>
                    <span className="text-[8px] text-slate-500 font-bold">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* GOVERNANCE TAB 4: RATE LIMITS & BUDGETS */}
      {selectedScenario === 'limits' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
          {/* Budgets */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <div className="border-b border-[var(--color-border-dim)] pb-2.5">
              <h4 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
                <History className="w-3.5 h-3.5 text-blue-400" /> Active Context Token Budgets
              </h4>
              <p className="text-[8.5px] text-slate-500 mt-1 uppercase font-semibold leading-normal">
                Observe active RAM and semantic token ingestion sizes. Prevent costly runtime overflow traps.
              </p>
            </div>

            <div className="space-y-4">
              {agents.map(a => {
                const budget = AgentContextGovernor.getInstance().getContextBudget(a.id);
                return (
                  <div key={a.id} className="space-y-1.5">
                    <div className="flex justify-between items-center text-[10px] font-mono">
                      <span className="font-extrabold text-[var(--color-text-primary)] uppercase">{a.name}</span>
                      <span className="text-slate-500 font-bold">
                        {budget.currentUsage.toLocaleString()} / <strong className="text-indigo-400">{budget.limitTokens.toLocaleString()} TOKENS</strong> ({budget.percentage}%)
                      </span>
                    </div>
                    <div className="h-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg overflow-hidden flex">
                      <div 
                        className={`h-full rounded-lg transition-all ${
                          budget.percentage > 80 ? 'bg-red-550' : budget.percentage > 50 ? 'bg-amber-500' : 'bg-purple-550'
                        }`} 
                        style={{ width: `${budget.percentage}%` }}
                      />
                    </div>
                    <div className="flex justify-end gap-1.5 pt-1">
                      <button
                        onClick={() => {
                          AgentContextGovernor.getInstance().trimContextMemory(a.id);
                          syncMaturityStates();
                        }}
                        className="px-2 py-0.5 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 text-[8px] font-black uppercase rounded"
                      >
                        Trim In-memory History
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Rate limits */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <div className="border-b border-[var(--color-border-dim)] pb-2.5">
              <h4 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-500" /> Throttling & Runaway Protection
              </h4>
              <p className="text-[8.5px] text-slate-500 mt-1 uppercase font-semibold leading-normal">
                Orchestrator tracks execution timestamps and throttles triggers within 3 seconds to prevent loops.
              </p>
            </div>

            <div className="space-y-4 font-mono text-[9.5px]">
              {agents.map(a => {
                const metrics = AgentRuntimeLimiter.getInstance().getMetrics(a.id);
                const isThrottled = metrics.cooldownRemainingMs > 0;
                return (
                  <div key={a.id} className="p-2.5 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-lg flex justify-between items-center">
                    <div className="space-y-0.5 text-left">
                      <span className="font-extrabold text-[var(--color-text-primary)] uppercase font-sans text-[10px] block">{a.name}</span>
                      <div className="flex gap-2 text-[8px] text-slate-500 font-bold uppercase font-extrabold pt-0.5">
                        <span>ACTIVE THREADS: {metrics.runningCount}</span>
                        <span>•</span>
                        <span>FAIL RETRIES: {metrics.retriesFailed} / 5</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {isThrottled ? (
                        <span className="px-2 py-0.5 bg-red-650/10 text-red-500 animate-pulse text-[8px] font-black uppercase rounded border border-red-500/20">
                          COOLDOWN {Math.ceil(metrics.cooldownRemainingMs / 1000)}s
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[8px] font-black uppercase rounded border border-emerald-500/20">
                          READY
                        </span>
                      )}

                      <button
                        onClick={() => {
                          AgentRuntimeLimiter.getInstance().trackExecutionStart(a.id);
                          syncMaturityStates();
                        }}
                        className="px-2 py-1 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 rounded text-[8px] font-black"
                      >
                        RUN
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* GOVERNANCE TAB 5: DEPENDENCIES & WORKSPACE VISIBILITY SCOPES */}
      {selectedScenario === 'dependencies' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
          {/* Dependencies */}
          <div className="lg:col-span-7 p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <div className="border-b border-[var(--color-border-dim)] pb-2">
              <h4 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-blue-400" /> Environment Dependencies Inspector
              </h4>
              <p className="text-[8.5px] text-slate-500 mt-1 uppercase font-semibold leading-relaxed">
                Verify that requisite models, connected micro-applications, and specific runtime engines are live to prevent task crashes.
              </p>
            </div>

            <div className="space-y-4 font-mono text-[9.5px]">
              {agents.map(a => {
                const deps = AgentDependencyGovernor.getInstance().getDependencies(a.id);
                const validation = AgentDependencyGovernor.getInstance().validateDependencies(a.id);
                return (
                  <div key={a.id} className="p-3 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-lg space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-extrabold text-[var(--color-text-primary)] uppercase font-sans text-[10px] block">{a.name}</span>
                        <span className="text-[8px] text-slate-505 uppercase font-black tracking-widest pt-1 block">REQUIRED RESOURCES PACKAGES:</span>
                      </div>
                      
                      <span className={`px-2 py-0.5 rounded text-[8.5px] font-black border uppercase ${
                        validation.valid ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/15 text-rose-500 border-rose-500/20 animate-pulse'
                      }`}>
                        {validation.valid ? 'AUTHORISED' : 'MISSING REQUISITE'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[8.5px]">
                      <div>
                        <span className="text-slate-500 font-bold block uppercase pb-0.5">Models Needed</span>
                        <span className="text-[var(--color-text-secondary)] font-semibold uppercase">{deps.requiredModels.join(', ') || 'gemma-2'}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 font-bold block uppercase pb-0.5">Apps Connected</span>
                        <span className="text-[var(--color-text-secondary)] font-semibold uppercase">{deps.requiredApps.join(', ') || 'Local Sandbox'}</span>
                      </div>
                      <div className="col-span-2 pt-1">
                        <span className="text-slate-500 font-bold block uppercase pb-0.5">Runtime Requirements</span>
                        <span className="text-[var(--color-text-secondary)] font-semibold uppercase">{deps.requiredRuntimes.join(', ') || 'Node runtime'}</span>
                      </div>
                    </div>

                    {validation.warnings.length > 0 && (
                      <div className="p-2 bg-yellow-500/5 text-yellow-500 rounded border border-yellow-500/10 text-[8.5px] leading-relaxed">
                        {validation.warnings.join('\n')}
                      </div>
                    )}
                    {validation.missing.length > 0 && (
                      <div className="p-2 bg-rose-500/5 text-rose-500 rounded border border-rose-500/10 text-[8.5px] leading-relaxed select-all">
                        CRITICAL: {validation.missing.join(', ')}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Visibility scopes & versions */}
          <div className="lg:col-span-5 space-y-6">
            {/* Scope visibility */}
            <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
              <div className="border-b border-[var(--color-border-dim)] pb-2">
                <h4 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
                  <ShieldAlert className="w-3.5 h-3.5 text-teal-400" /> Workspace Visibility Limitations
                </h4>
                <p className="text-[8.5px] text-slate-500 mt-1 uppercase font-semibold leading-relaxed">
                  Restrict agent execution capability visibility to prevent credential escalation and boundary leaks.
                </p>
              </div>

              <div className="space-y-3 font-mono text-[9.5px]">
                {agents.map(a => {
                  const scopeInfo = AgentWorkspaceScopeGovernor.getInstance().getScope(a.id);
                  return (
                    <div key={a.id} className="p-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg flex justify-between items-center">
                      <div className="space-y-0.5 text-left">
                        <span className="font-extrabold text-[var(--color-text-primary)] uppercase font-sans text-[10px] block">{a.name}</span>
                        <span className="text-[8px] text-slate-500 font-bold uppercase">GATES: [{scopeInfo.authorizedRoles.join(', ')}]</span>
                      </div>

                      <select
                        value={scopeInfo.scope}
                        onChange={(e) => {
                          AgentWorkspaceScopeGovernor.getInstance().setScope(a.id, e.target.value as any);
                          syncMaturityStates();
                        }}
                        className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded text-[9.5px] text-[var(--color-text-primary)] uppercase font-bold p-1 outline-none"
                      >
                        <option value="workspace-local">workspace-local</option>
                        <option value="organisation-wide">organisation-wide</option>
                        <option value="personal-only">personal-only</option>
                        <option value="internal-only">internal-only</option>
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Versions */}
            <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
              <div className="border-b border-[var(--color-border-dim)] pb-2">
                <h4 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
                  <History className="w-3.5 h-3.5 text-purple-400" /> Code Package Version Rollbacks
                </h4>
                <p className="text-[8.5px] text-slate-500 mt-1 uppercase font-semibold leading-relaxed">
                  Safely lock or revert an agent's visual layer back to audited base tags inside the control registry.
                </p>
              </div>

              <div className="space-y-3 font-mono text-[9.5px]">
                {agents.map(a => {
                  const verInfo = AgentVersionManager.getInstance().getAgentVersion(a.id);
                  return (
                    <div key={a.id} className="p-2.5 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-lg space-y-2 text-left">
                      <div className="flex justify-between items-center">
                        <span className="font-extrabold text-[var(--color-text-primary)] uppercase font-sans text-[10px]">{a.name}</span>
                        <span className={`px-1 py-0.2 rounded text-[7.5px] font-black uppercase ${
                          verInfo.channel === 'stable' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                        }`}>
                          {verInfo.channel}
                        </span>
                      </div>

                      <div className="flex justify-between items-center gap-2">
                        <span className="text-[8.5px] font-bold text-slate-500 uppercase">CURRENT REGISTRY: {verInfo.currentVersion}</span>
                        
                        <select
                          value={verInfo.currentVersion}
                          onChange={(e) => {
                            AgentVersionManager.getInstance().rollbackAgent(a.id, e.target.value);
                            syncMaturityStates();
                          }}
                          className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded text-[9px] text-[var(--color-text-primary)] p-0.5 uppercase outline-none focus:border-purple-500 text-left font-black"
                        >
                          {verInfo.availableVersions.map(v => (
                            <option key={v} value={v}>{v}</option>
                          ))}
                        </select>
                      </div>

                      {verInfo.channel === 'experimental' && (
                        <div className="text-right">
                          <button
                            onClick={() => {
                              AgentVersionManager.getInstance().promoteToStable(a.id);
                              syncMaturityStates();
                            }}
                            className="px-2 py-0.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-[8px] font-black uppercase rounded"
                          >
                            Promote to Stable Channel
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GOVERNANCE TAB 6: AST SAFETY OUTPUT VETTING */}
      {selectedScenario === 'safety' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-2 text-left">
          {/* Pasteurizer Code Test */}
          <div className="lg:col-span-5 p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <div className="border-b border-[var(--color-border-dim)] pb-2.5">
              <h4 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-400" /> Output Sanitization & AST analysis Checkup
              </h4>
              <p className="text-[8.5px] text-slate-500 mt-1 uppercase font-semibold leading-relaxed">
                Paste mock agent synthesiser scripts or terminal lines to verify output safety and catch unbalanced brackets, rm -rf mutations, or dynamic evaluation blocks.
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex gap-4 text-[9px] uppercase font-bold text-slate-500 justify-start">
                <label className="flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="radio"
                    name="valType"
                    checked={validationInputType === 'code'}
                    onChange={() => setValidationInputType('code')}
                    className="accent-purple-500"
                  />
                  Code Synthesizer Script
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="radio"
                    name="valType"
                    checked={validationInputType === 'cleanup'}
                    onChange={() => setValidationInputType('cleanup')}
                    className="accent-purple-500"
                  />
                  Cleanup Mutation Directives
                </label>
              </div>

              <div className="space-y-1.5">
                <label className="text-[8.5px] font-black text-slate-500 uppercase block font-mono text-left">Input Document Workspace (TS/Shell)</label>
                <textarea
                  rows={8}
                  className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg p-3 text-[11px] font-mono text-[var(--color-text-primary)] outline-none focus:border-purple-500 leading-normal"
                  placeholder={
                    validationInputType === 'code' 
                      ? "export function performCleanup() {\n  eval(\"const data = fs.rmdirSync('/src/temp');\");\n}"
                      : "rm -rf /dist/cache/\nrm -rf /"
                  }
                  value={validationInputContent}
                  onChange={(e) => setValidationInputContent(e.target.value)}
                />
              </div>

              <div className="flex justify-between items-center flex-wrap gap-2 pt-1">
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setValidationInputContent(`export function clearBuffers() {\n  eval("const fileList = fs.readdirSync('/temp');");\n  // Unclosed curly bracket`)}
                    className="px-2 py-1 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] hover:border-slate-500 rounded text-[8px] font-bold text-slate-500 uppercase"
                  >
                    Load Eval Hazard
                  </button>
                  <button
                    onClick={() => setValidationInputContent(`function destruct() {\n  fs.rmdirSync('./node_modules');`)}
                    className="px-2 py-1 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] hover:border-slate-500 rounded text-[8px] font-bold text-slate-500 uppercase"
                  >
                    Load Deletion Warn
                  </button>
                </div>

                <button
                  onClick={handleRunASTValidation}
                  className="px-4 py-1.5 bg-teal-500/15 hover:bg-teal-500/20 text-teal-400 border border-teal-500/25 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all animate-pulse"
                >
                  Audit Output Integrity
                </button>
              </div>
            </div>
          </div>

          {/* Compliance Report */}
          <div className="lg:col-span-7 p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <div className="border-b border-[var(--color-border-dim)] pb-2">
              <h4 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-400" /> Output Validation Compliance Report
              </h4>
              <p className="text-[8.5px] text-slate-500 mt-1 uppercase font-semibold leading-relaxed text-left">
                Live audit feedback showing code sanitization results, security hazards, syntax warnings and automated repairs.
              </p>
            </div>

            {!validationReport ? (
              <div className="p-10 border border-dashed border-[var(--color-border-strong)] rounded-xl text-center text-slate-500 font-mono text-[9.5px] uppercase">
                Select templates and click 'Audit Output' to compile.
              </div>
            ) : (
              <div className="space-y-4 font-mono text-[9.5px] text-left">
                <div className="flex justify-between items-center font-bold">
                  <span className="text-[8px] text-slate-500 font-black uppercase block tracking-wider font-extrabold pb-0.5">Safety Score Index</span>
                  <strong className={`text-[12px] font-black ${
                    validationReport.isValid ? 'text-emerald-400' : 'text-red-500 animate-pulse'
                  }`}>
                    {validationReport.score}% ({validationReport.isValid ? 'SAFE VERIFIED' : 'GATED INTERCEPTED'})
                  </strong>
                </div>

                <div className="h-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg overflow-hidden">
                  <div 
                    className={`h-full rounded-lg transition-all ${
                      validationReport.isValid ? 'bg-emerald-500' : 'bg-red-500'
                    }`} 
                    style={{ width: `${validationReport.score}%` }}
                  />
                </div>

                <div className="space-y-2">
                  <span className="text-[8px] text-slate-500 font-black uppercase tracking-widest block font-extrabold pb-0.5">Anomaly Violations Found ({validationReport.anomaliesDetected.length}):</span>
                  {validationReport.anomaliesDetected.length === 0 ? (
                    <div className="p-2.5 bg-emerald-500/5 text-emerald-400 border border-emerald-500/10 rounded-lg text-left font-bold uppercase leading-relaxed text-[8.5px]">
                      Excellent. Outward payload contains no malicious structures, unbalanced scopes, or file deletion loops.
                    </div>
                  ) : (
                    validationReport.anomaliesDetected.map((an, idx) => (
                      <div key={idx} className="p-2.5 bg-red-500/5 text-red-500 border border-red-500/10 rounded-lg uppercase leading-normal">
                        Violation #{idx+1}: {an}
                      </div>
                    ))
                  )}
                </div>

                {validationReport.remediationSuggestions.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <span className="text-[8px] text-slate-500 font-black uppercase tracking-widest block font-extrabold pb-0.5 font-extrabold pb-0.5 text-slate-500 uppercase">Governance Repair Recommendations:</span>
                    {validationReport.remediationSuggestions.map((sg, idx) => (
                      <div key={idx} className="p-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] text-[var(--color-text-secondary)] dark:text-zinc-300 rounded uppercase leading-relaxed text-[8.5px]">
                        👉 Recommendation: {sg}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* HISTORIC AUDIT CONTROL TRAIL REPLICATOR */}
      <div className="space-y-4">
        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block font-bold">Historic Audit Control trail</span>
        {governanceAudits.map(g => (
          <div key={g.id} className={`p-4 rounded-xl border text-xs uppercase flex justify-between items-start gap-4 ${
            g.governanceVetoApplied ? 'bg-red-550/5 border-red-500/25 border border-red-500/20' : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)]'
          }`}>
            <div className="space-y-1 text-left">
              <div className="flex items-center gap-2">
                <span className="text-[10.5px] font-black text-[var(--color-text-primary)]">{g.policyId}</span>
                <span className={`px-1.5 py-0.2 rounded text-[8px] font-bold ${
                  g.actionTaken === 'permitted' ? 'bg-emerald-500/10 text-emerald-400' :
                  g.actionTaken === 'blocked_and_quarantined' ? 'bg-red-500/10 text-red-550 font-extrabold' :
                  'bg-amber-500/10 text-amber-550'
                }`}>
                  {g.actionTaken.replace(/_/g, ' ')}
                </span>
              </div>

              <p className="text-[10px] text-[var(--color-text-secondary)] dark:text-slate-300 font-bold leading-normal">{g.description}</p>
              
              <div className="flex gap-2 text-[8px] text-slate-500 font-mono">
                <span>Acted Agent: {g.actedAgent}</span>
                <span>•</span>
                <span>TICKED: {new Date(g.timestamp).toLocaleTimeString()}</span>
              </div>
            </div>

            {g.governanceVetoApplied && (
              <div className="shrink-0 text-right px-2 py-1 bg-red-650/10 border border-red-500/20 rounded font-black text-red-500 text-[8.5px] uppercase">
                Veto Active
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
