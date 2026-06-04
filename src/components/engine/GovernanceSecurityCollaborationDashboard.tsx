import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  UserCheck, 
  Lock, 
  Users, 
  Cpu, 
  GitPullRequest, 
  AlertOctagon, 
  Play, 
  CheckCircle, 
  Plus, 
  Send, 
  RefreshCw, 
  Settings2, 
  Wifi, 
  FileLock2, 
  Layers, 
  TrendingUp, 
  AlertTriangle,
  Zap
} from 'lucide-react';
import { HumanGovernanceManager, ApprovalRequest, EscalationTicket } from '../../hub/governance/humanGovernance';
import { SecureExecutionFabric, AgentSandboxProfile, SecurityIncident } from '../../runtime/security/securityFabric';
import { CollaborativeOrchestrationEngine, CollaboratorActor, SharedSessionTask, LiveMessage } from '../../runtime/collaboration/collaborationEngine';
import { PlatformSupportRegistry, PlatformConfigSpec, PlatformTargetType } from '../../runtime/platforms/platformSupport';
import { SelfOptimisationEngine, OptimizationDirective, LifecycleStage } from '../../runtime/optimisation/selfOptimisation';

export const GovernanceSecurityCollaborationDashboard: React.FC = () => {
  const gov = HumanGovernanceManager.getInstance();
  const sec = SecureExecutionFabric.getInstance();
  const coll = CollaborativeOrchestrationEngine.getInstance();
  const plat = PlatformSupportRegistry.getInstance();
  const opt = SelfOptimisationEngine.getInstance();

  // Multi-state hooks
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [escalations, setEscalations] = useState<EscalationTicket[]>([]);
  const [emergencyActive, setEmergencyActive] = useState<boolean>(gov.isEmergencyStopActive());
  const [overrideLogs, setOverrideLogs] = useState<string[]>([]);

  const [profiles, setProfiles] = useState<AgentSandboxProfile[]>([]);
  const [securityIncidents, setSecurityIncidents] = useState<SecurityIncident[]>([]);
  const [secrets, setSecrets] = useState<{ keyName: string; isConfigured: boolean; valueMask: string }[]>([]);

  const [actors, setActors] = useState<CollaboratorActor[]>([]);
  const [tasks, setTasks] = useState<SharedSessionTask[]>([]);
  const [chatFeed, setChatFeed] = useState<LiveMessage[]>([]);
  const [inputText, setInputText] = useState<string>('');

  const [platforms, setPlatforms] = useState<PlatformConfigSpec[]>([]);
  const [selectedPlatId, setSelectedPlatId] = useState<PlatformTargetType>('web');
  const [compatibleReport, setCompatibleReport] = useState<{ compatible: boolean; issues: string[] }>({ compatible: true, issues: [] });

  const [directives, setDirectives] = useState<OptimizationDirective[]>([]);
  const [optError, setOptError] = useState<string | null>(null);

  // Load baseline states on mount
  const syncState = () => {
    setApprovals([...gov.getApprovals()]);
    setEscalations([...gov.getEscalations()]);
    setEmergencyActive(gov.isEmergencyStopActive());
    setOverrideLogs([...gov.getOverrideLogs()]);

    setProfiles(sec.getProfiles());
    setSecurityIncidents([...sec.getSecurityIncidents()]);
    setSecrets(sec.getSecrets());

    setActors([...coll.getActors()]);
    setTasks([...coll.getTasks()]);
    setChatFeed([...coll.getChatFeed()]);

    setPlatforms(plat.getPlatforms());
    setDirectives([...opt.getDirectives()]);
  };

  useEffect(() => {
    syncState();
  }, []);

  // Update compatibility logs whenever target platform or selected indicators change
  useEffect(() => {
    const report = plat.testPlatformCompatibility(selectedPlatId, ['conn-stripe', 'conn-gcal']);
    setCompatibleReport(report);
  }, [selectedPlatId]);

  // Master Approval Handler
  const handleApprove = (id: string) => {
    gov.approveRequest(id, 'areefr3hman@gmail.com');
    syncState();
  };

  const handleReject = (id: string) => {
    gov.rejectRequest(id, 'areefr3hman@gmail.com');
    syncState();
  };

  const handleEscalate = (id: string, reason: string) => {
    gov.escalateRequest(id, reason);
    syncState();
  };

  // Master Emergency Control Handlers
  const handleToggleEmergencyStop = () => {
    const nextState = !emergencyActive;
    gov.setEmergencyStop(nextState);
    syncState();
  };

  const handleCustomOverride = (e: React.FormEvent) => {
    e.preventDefault();
    gov.injectManualOverride('Orchestration Manual Refactoring Route', 'Injected manual connection overrides bypass validation constraints.');
    syncState();
  };

  // Test Scope Execution under security sandbox constraints
  const testAgentExecution = (agent: string, scope: any) => {
    const res = sec.verifyExecutionPermission(agent, scope);
    if (!res.approved) {
      gov.injectManualOverride('Security Sandbox Access Denied', `Agent '${agent}' access block on scope '${scope}'. Reason: ${res.reason}`);
    } else {
      gov.injectManualOverride('Security Sandbox Authorised', `Agent '${agent}' successfully acquired isolation lease for scope '${scope}'.`);
    }
    syncState();
  };

  // Chat Feed messenger submission
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText) return;
    coll.postMessage('areefr3hman@gmail.com', inputText);
    setInputText('');
    
    // Tiny mock delay to simulate co-pilot response
    setTimeout(() => {
      coll.postMessage('lead-sre-bot@edya.io', 'Message received. Processing operational context correlation.', 'success');
      syncState();
    }, 850);

    syncState();
  };

  // Move task status
  const cycleTask = (id: string, status: 'pending' | 'in_progress' | 'completed') => {
    coll.setTaskStatus(id, status);
    syncState();
  };

  // Progress optimization directive
  const advanceDirectiveStage = (id: string) => {
    const res = opt.advanceLifecycleStage(id);
    if (!res.success) {
      setOptError(res.error || 'Stage advancement error. Governance restricted.');
    } else {
      setOptError(null);
    }
    syncState();
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* 1. Header with integrated emergency control state overview */}
      <div className={`p-5 rounded-xl border transition-all ${
        emergencyActive 
          ? 'bg-red-950/20 border-red-500 text-red-100 shadow-lg shadow-red-500/5' 
          : 'bg-slate-900 border-indigo-500/20 text-slate-100'
      } flex flex-col md:flex-row justify-between items-start md:items-center gap-4`}>
        <div className="space-y-1">
          <h3 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
            <Shield className={`w-4 h-4 ${emergencyActive ? 'text-red-500 animate-ping' : 'text-indigo-400'}`} />
            Sovereign Architecture Governance & Secure Execution Mesh
          </h3>
          <p className="text-xs text-slate-400 max-w-3xl">
            EDYA Sandbox Isolation Controls. Multi-actor approval queues, secure capability boundaries preventing direct production mutations, collaborative co-pilot tasks, and cross-platform verification runtimes.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <span className="text-[7px] uppercase font-bold text-slate-500 block">Master Stop Gate</span>
            <span className={`text-[9.5px] uppercase font-black tracking-wide ${emergencyActive ? 'text-red-500' : 'text-emerald-400'}`}>
              {emergencyActive ? '🚨 MUTATIONS LOCKED' : '✓ CONSTRAINTS ACTIVE'}
            </span>
          </div>
          <button 
            onClick={handleToggleEmergencyStop}
            className={`px-4 py-2 text-[10.5px] font-black uppercase tracking-wide rounded-xl border transition-all ${
              emergencyActive 
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-500' 
                : 'bg-red-600 hover:bg-red-700 text-white border-red-500 shadow-md shadow-red-700/20'
            }`}
          >
            {emergencyActive ? 'Resume Auto-Engine' : 'EMERGENCY STOP (LOCK)'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Human Approvals, SecOps Incidents, Platforms Compile (7 cols) */}
        <div className="xl:col-span-7 space-y-6">
          
          {/* Part 1: Human-in-the-Loop Governance approval desk */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2 flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-purple-400" /> Human approval checkpoint desk
            </h4>

            <p className="text-[10px] text-[var(--color-text-secondary)] uppercase">
              The following promotional and refactoring proposals are currently queued. Review risk scores, analyse compliance anomalies, and manually override parameters safely.
            </p>

            <div className="space-y-3">
              {approvals.map(req => (
                <div key={req.id} className="p-3.5 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] space-y-3">
                  <div className="flex justify-between items-start">
                    <div className="space-y-0.5">
                      <span className="text-[8px] tracking-wider uppercase font-black px-1.5 py-0.2 rounded bg-slate-900 text-indigo-400 border border-indigo-500/20">
                        {req.requestType.replace(/_/g, ' ')}
                      </span>
                      <strong className="text-[11px] font-black text-slate-100 uppercase tracking-tight block leading-snug">
                        {req.title}
                      </strong>
                    </div>
                    <div className="text-right">
                      <span className="text-[7.5px] uppercase text-slate-500 block">Risk Matrix</span>
                      <span className={`text-[10.5px] font-black ${req.riskScore > 60 ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {req.riskScore}/100 Risk
                      </span>
                    </div>
                  </div>

                  <p className="text-[10px] uppercase leading-relaxed text-[var(--color-text-secondary)]">
                    {req.details}
                  </p>

                  <div className="flex justify-between items-center text-[7.5px] uppercase text-[var(--color-text-tertiary)] font-bold">
                    <span>Source agent: {req.sourceAgent} | State: {req.status.toUpperCase()}</span>
                    <span>Approved by: {req.approversMatched.join(', ') || 'N/A'}</span>
                  </div>

                  {req.status === 'pending' && (
                    <div className="flex gap-2 pt-1 border-t border-[var(--color-border-dim)]">
                      <button 
                        onClick={() => handleApprove(req.id)}
                        className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[9.5px] uppercase font-bold tracking-wider transition-all"
                      >
                        Clear Proposal
                      </button>
                      <button 
                        onClick={() => handleReject(req.id)}
                        className="px-3 py-1 bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/25 rounded text-[9.5px] uppercase font-bold tracking-wider transition-all"
                      >
                        Reject
                      </button>
                      <button 
                        onClick={() => handleEscalate(req.id, 'Elevated security whitelists required.')}
                        className="px-3 py-1 bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-300 rounded text-[9.5px] uppercase font-bold tracking-wider transition-all"
                      >
                        Escalate
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Part 2: Secure Execution Fabric (Profiles and restricted secrets) */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2 flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-emerald-400" /> Isolated Sandbox profiles & Restricted Credentials
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Agent security sandboxes */}
              <div className="space-y-2">
                <span className="text-[9px] uppercase font-bold text-slate-400 block">Agent Isolation Profiles</span>
                <div className="space-y-2">
                  {profiles.map(p => (
                    <div key={p.agentName} className="p-2.5 rounded bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[9.5px] leading-relaxed">
                      <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-1 mb-1">
                        <strong>{p.agentName}</strong>
                        <span className="text-[7.5px] text-emerald-400">{p.executionMode}</span>
                      </div>
                      <div className="text-[8px] uppercase text-[var(--color-text-secondary)]">
                        <div>CPU Limit: {p.cpuQuotaPercent}% | Mem: {p.memoryCapLimitMb}MB</div>
                        <div className="text-[7.5px] text-slate-500">Tenant: {p.assignedTenantId}</div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {p.allowedScopes.map(sc => (
                            <span key={sc} className="px-1 bg-slate-900 rounded border border-slate-800 text-[6.5px] font-mono font-bold">
                              {sc}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="mt-2 flex gap-1.5">
                        <button 
                          onClick={() => testAgentExecution(p.agentName, 'promote:production')}
                          className="px-1.5 py-0.5 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 rounded text-[7.5px] font-bold uppercase transition-all"
                        >
                          Test Promote production
                        </button>
                        <button 
                          onClick={() => testAgentExecution(p.agentName, 'access:secrets')}
                          className="px-1.5 py-0.5 bg-purple-600/10 hover:bg-purple-600/20 text-purple-400 rounded text-[7.5px] font-bold uppercase transition-all"
                        >
                          Test Access secrets
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Secret Store masking config */}
              <div className="space-y-2">
                <span className="text-[9px] uppercase font-bold text-slate-400 block font-mono">Encrypted Mask Vault</span>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
                  <div className="text-[8px] text-[var(--color-text-secondary)] uppercase">
                    Secrets must remain isolated in secure server processes. Frontend displays are always masked to avoid credential leaks.
                  </div>
                  <div className="space-y-1.5">
                    {secrets.map(secKey => (
                      <div key={secKey.keyName} className="p-1.5 rounded bg-slate-950 flex justify-between items-center text-[9px] font-mono">
                        <span className="text-slate-200">{secKey.keyName}</span>
                        <span className={`text-[8px] px-1 rounded uppercase ${secKey.isConfigured ? 'text-emerald-400 bg-emerald-500/10' : 'text-amber-500 bg-amber-500/10'}`}>
                          {secKey.valueMask}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>

            {/* Simulated Sandboxed Incidents logs */}
            {securityIncidents.length > 0 && (
              <div className="p-3 bg-red-600/5 border border-red-500/25 rounded-lg space-y-1.5 text-[9.5px]">
                <strong className="text-red-400 uppercase tracking-tight flex items-center gap-1">
                  <AlertOctagon className="w-3.5 h-3.5" /> SECURE ISOLATION VIOLATIONS DETECTED
                </strong>
                <div className="space-y-1 pr-1 max-h-[120px] overflow-y-auto no-scrollbar">
                  {securityIncidents.map(inc => (
                    <div key={inc.id} className="border-t border-red-500/10 pt-1 flex justify-between items-start leading-normal text-[9px]">
                      <div>
                        <span className="text-slate-200 uppercase font-bold">[{inc.agentName}]</span> Attempted: <code className="text-slate-400 bg-slate-900 px-1 rounded">{inc.attemptedScope}</code>
                        <div className="text-slate-400 uppercase">{inc.rejectionReason}</div>
                      </div>
                      <span className="text-red-500 uppercase font-bold text-[7.5px] bg-red-500/10 border border-red-500/20 rounded px-1">{inc.actionTaken}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Part 4: Cross-Platform Execution prep workspace */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-cyan-400" /> Platform-agnostic compile target sandbox
            </h4>

            <p className="text-[10px] text-[var(--color-text-secondary)] uppercase">
              Configure and test system schemas targeting browser runtimes, native iOS/Android builds, Electron wrappers, Dial-intent voice channels, or CDN isolated edge servers.
            </p>

            <div className="flex flex-wrap gap-2 text-[10px]">
              {platforms.map(p => (
                <button 
                  key={p.id}
                  onClick={() => setSelectedPlatId(p.id)}
                  className={`p-2 rounded font-bold uppercase border transition-all ${
                    selectedPlatId === p.id 
                      ? 'bg-cyan-600 text-white border-cyan-500 shadow' 
                      : 'bg-[var(--color-bg-primary)] hover:bg-slate-800 text-slate-300 border-[var(--color-border-dim)]'
                  }`}
                >
                  {p.title.split(' ')[0]} {p.id.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Static analytics on the selected wrapper target */}
            {(() => {
              const activePlat = platforms.find(p => p.id === selectedPlatId);
              if (!activePlat) return null;
              return (
                <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-850 space-y-3 text-[10.5px]">
                  <div className="flex justify-between items-start border-b border-slate-800 pb-1.5">
                    <div>
                      <span className="text-[7.5px] uppercase font-bold text-cyan-400">Target Spec Configuration</span>
                      <strong className="text-white block uppercase tracking-tight">{activePlat.title}</strong>
                    </div>
                    <span className="text-[8px] font-mono text-slate-500 font-bold uppercase">{activePlat.underlyingEngine}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-[8px] text-slate-500 uppercase font-black block">Supported Protocols:</span>
                      <p className="text-slate-300 uppercase">{activePlat.supportedProtocols.join(', ')}</p>
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-500 uppercase font-black block">Latency Ceiling Constraint:</span>
                      <p className="text-slate-300 uppercase">{activePlat.latencyCapMs}ms max SLA</p>
                    </div>
                  </div>

                  <div className="text-[9.5px] border-t border-slate-800 pt-1.5">
                    <span className="text-red-400 font-bold uppercase block text-[8px] mb-1">Restricted Core Node Modules (Sandboxed):</span>
                    {activePlat.unsupportedNodeModules.length === 0 ? (
                      <span className="text-slate-500 uppercase italic">None: full access layout permitted.</span>
                    ) : (
                      <div className="flex gap-1">
                        {activePlat.unsupportedNodeModules.map(m => (
                          <code key={m} className="px-1.5 py-0.2 bg-red-500/15 border border-red-500/20 text-red-400 rounded font-mono text-[8px]">
                            {m}
                          </code>
                        ))}
                      </div>
                    )}
                  </div>

                  {compatibleReport.compatible ? (
                    <div className="p-2 rounded bg-emerald-500/10 border border-emerald-500/20 text-[8.5px] uppercase font-extrabold text-emerald-400">
                      ✓ No active compiler collisions detected for layout integration specs.
                    </div>
                  ) : (
                    <div className="p-2 rounded bg-amber-500/10 border border-amber-500/20 text-[8.5px] uppercase font-extrabold text-amber-500 space-y-0.5">
                      <strong>Target Adaptations Identified:</strong>
                      {compatibleReport.issues.map((iss, i) => (
                        <p key={i} className="font-medium text-slate-300">{iss}</p>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>

        {/* RIGHT COLUMN: Multi-User Collaboration Feed & Self Optimization Gated Pipeline (5 cols) */}
        <div className="xl:col-span-5 space-y-6">
          
          {/* Part 3: Collaborative Orchestration Feed */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-indigo-400 animate-pulse" /> Live Collaborative Co-pilot Room
            </h4>

            {/* Active collaborators list */}
            <div className="flex gap-2 border-b border-[var(--color-border-dim)] pb-2 overflow-x-auto no-scrollbar">
              {actors.map(act => (
                <div key={act.id} className="p-2 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[9px] shrink-0 text-center flex items-center gap-1.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${act.status === 'active' ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                  <div>
                    <strong className="text-slate-100 block max-w-[120px] truncate">{act.name}</strong>
                    <span className="text-[7.5px] uppercase text-slate-500 block">{act.role}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Collaborative System Tasks list */}
            <div className="space-y-2">
              <span className="text-[9px] uppercase font-bold text-slate-400 block mb-1">Delegated Action Items</span>
              <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1 no-scrollbar">
                {tasks.map(task => (
                  <div key={task.id} className="p-2.5 rounded bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] flex justify-between items-center text-[9.5px]">
                    <div className="space-y-1">
                      <strong className="text-slate-200 block uppercase leading-snug">{task.title}</strong>
                      <span className="text-[7.5px] uppercase text-slate-500 block">Assigned: {task.assignedTo} | context: {task.workflowContextId}</span>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className={`px-1 rounded uppercase font-bold text-[7px] border ${
                        task.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                        task.status === 'in_progress' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                      }`}>
                        {task.status}
                      </span>
                      {task.status !== 'completed' && (
                        <button 
                          onClick={() => cycleTask(task.id, task.status === 'pending' ? 'in_progress' : 'completed')}
                          className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded text-[7.5px] text-slate-400 font-bold uppercase hover:bg-slate-800 transition-all"
                        >
                          Advance Task
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Mock chat feed dialogue */}
            <div className="space-y-2 pt-2 border-t border-[var(--color-border-dim)]">
              <span className="text-[9px] uppercase font-bold text-slate-400 block">Session Discussion Stream</span>
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 h-[150px] overflow-y-auto space-y-2.5 flex flex-col justify-end text-[9.5px] leading-relaxed no-scrollbar">
                {chatFeed.map(msg => (
                  <div key={msg.id} className="space-y-0.5">
                    <div className="flex justify-between items-center text-[7.5px] font-extrabold text-slate-500">
                      <span className={msg.systemTag ? 'text-indigo-400' : 'text-slate-300'}>{msg.actorName}</span>
                      <span>{new Date(msg.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className={`p-1.5 rounded uppercase leading-snug ${msg.systemTag ? 'bg-indigo-950/20 text-indigo-300' : 'bg-slate-950 text-slate-200'}`}>
                      {msg.text}
                    </p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendMessage} className="flex gap-2">
                <input 
                  type="text" 
                  value={inputText}
                  placeholder="Type advice or ask co-pilot..."
                  onChange={(e) => setInputText(e.target.value)}
                  className="w-full p-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[10px] text-white rounded outline-none focus:border-indigo-500/40 uppercase"
                />
                <button 
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded text-[10px] uppercase flex items-center gap-1 transition-all"
                >
                  <Send className="w-3 h-3" /> Discuss
                </button>
              </form>
            </div>
          </div>

          {/* Part 5: Self-Optimisation Gated Pipeline (Gated by Detect -> Simulate -> Approve -> Deploy) */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-purple-400 flex items-center gap-1.5 border-b border-[var(--color-border-dim)] pb-2">
              <TrendingUp className="w-4 h-4 text-purple-400" /> Self-Healing & Optimisation Gated Pipeline
            </h4>

            <p className="text-[10px] text-[var(--color-text-secondary)] uppercase">
              Compliance-vetted optimisation pipeline. Autopilot recommendations list below, but absolutely require manual approvals to progress onto the live sandbox.
            </p>

            <div className="space-y-3">
              {directives.map(dir => (
                <div key={dir.id} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl space-y-2 text-[10px]">
                  <div className="flex justify-between items-center">
                    <strong className="text-slate-100 uppercase tracking-tight leading-snug">{dir.title}</strong>
                    <span className="text-[8px] font-bold px-1.5 py-0.2 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 font-mono">
                      +{dir.efficiencyGainScorePercent}% Efficiency
                    </span>
                  </div>

                  <div className="text-[9px] uppercase leading-relaxed text-[var(--color-text-secondary)]">
                    <div>Anomaly detected: <em className="text-red-400 not-italic font-mono">{dir.anomalyDetected}</em></div>
                    <div className="mt-1 flex items-center gap-1">
                      <span className="text-slate-500">Current Phase:</span>
                      <strong className="text-cyan-400 font-extrabold font-mono text-[9.5px]">
                        {dir.currentStage}
                      </strong>
                    </div>
                  </div>

                  <div className="flex justify-between items-center border-t border-[var(--color-border-dim)] pt-2 mt-1">
                    <span className="text-[7.5px] uppercase text-slate-500">
                      Sandbox Approved: {dir.sandboxTestedPassed ? 'YES (Verified)' : 'PENDING'}
                    </span>
                    {dir.currentStage !== 'DEPLOYED' && (
                      <button 
                        onClick={() => advanceDirectiveStage(dir.id)}
                        className="px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded text-[8px] font-bold uppercase transition-all"
                      >
                        Advance Phase
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Error alerts if user tries to advance without satisfying approvals criteria */}
            {optError && (
              <div className="p-3 bg-red-600/5 border border-red-500/25 rounded-lg text-[9.5px] text-red-500 leading-normal uppercase font-semibold">
                {optError}
              </div>
            )}
          </div>

          {/* Override Logs audit timeline ticker */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2">
              📋 Operational Override & Governance Auditing Trails
            </h4>
            <div className="p-3 rounded bg-slate-900 border border-slate-800 max-h-[140px] overflow-y-auto space-y-1.5 pr-1 no-scrollbar text-[9.5px] font-mono leading-relaxed">
              {overrideLogs.map((log, i) => (
                <div key={i} className="text-slate-300 uppercase leading-normal">
                  {log}
                </div>
              ))}
            </div>
            <form onSubmit={handleCustomOverride} className="flex gap-2 text-[10px]">
              <button 
                type="submit"
                className="w-full py-1.5 bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-300 font-black uppercase tracking-wide rounded"
              >
                Injected Manual Refactoring Bypass Check
              </button>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
};
