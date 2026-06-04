import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  AlertOctagon,
  TrendingDown,
  Clock,
  UserCheck,
  Lock,
  Search,
  Download,
  Flame,
  UserX,
  RefreshCw,
  Sliders,
  Database,
  Eye,
  Activity,
  Zap,
  Cpu,
  HelpCircle,
  Key,
  ShieldAlert as PanicIcon
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Section } from "../components/shared/Section";
import { DataTable, Badge } from "../components/shared/DataTable";
import {
  trustGovernanceEngine,
  CriticalAction,
  AuditRecord,
  EmergencyFreezeState,
  ProviderTrustScore,
  ZeroizationLog,
  ScannerCheck
} from "../security/trustGovernance";
import { UserRole } from "../types/auth";

export const TrustGovernancePanel = ({
  currentUser,
  isAdminOrSuper
}: {
  currentUser: any;
  isAdminOrSuper: boolean;
}) => {
  // State
  const [approvals, setApprovals] = useState<CriticalAction[]>([]);
  const [auditRecords, setAuditRecords] = useState<AuditRecord[]>([]);
  const [emergencyState, setEmergencyState] = useState<EmergencyFreezeState>({
    isFrozen: false,
    initiatedBy: '',
    initiatedAt: null,
    scopes: { orchestration: false, externalProviders: false, deployments: false, gpuRouting: false, hybridRouting: false, isolateClusters: false },
    isolationBands: []
  });
  const [trustScores, setTrustScores] = useState<ProviderTrustScore[]>([]);
  const [zeroizeLogs, setZeroizeLogs] = useState<ZeroizationLog[]>([]);
  const [scannerChecks, setScannerChecks] = useState<ScannerCheck[]>([]);

  // Filter/UI States
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [selectedEscalationAction, setSelectedEscalationAction] = useState<string | null>(null);
  const [escalationTime, setEscalationTime] = useState<number>(15);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);

  // Initialize
  useEffect(() => {
    refreshAll();
  }, []);

  const refreshAll = () => {
    setApprovals([...trustGovernanceEngine.approvalsGateway.getActiveRequests()]);
    setAuditRecords([...trustGovernanceEngine.auditLedger.getRecords()]);
    setEmergencyState({ ...trustGovernanceEngine.emergencyController.getState() });
    setTrustScores([...trustGovernanceEngine.trustScorer.getTrustScores()]);
    setZeroizeLogs([...trustGovernanceEngine.secretZeroizer.getLogs()]);
    setScannerChecks([...trustGovernanceEngine.isolationValidator.getChecks()]);
  };

  // 1. HITL Gate Hanlders
  const handleApproveStep = (id: string) => {
    try {
      const userRole = (currentUser.role || 'reviewer') as UserRole;
      const userName = currentUser.name || 'Anonymous Principal';
      trustGovernanceEngine.approvalsGateway.approveStep(id, userRole, userName);
      trustGovernanceEngine.auditLedger.record(
        userName,
        userRole,
        `HITL Approval Step Registered`,
        'security',
        `Approved transaction step for Action ID: ${id}`
      );
      refreshAll();
    } catch (err: any) {
      alert(err.message || 'Approval registration failed.');
    }
  };

  const handleRejectAction = (id: string) => {
    try {
      const userRole = (currentUser.role || 'reviewer') as UserRole;
      const userName = currentUser.name || 'Anonymous Principal';
      trustGovernanceEngine.approvalsGateway.rejectAction(id, userName);
      trustGovernanceEngine.auditLedger.record(
        userName,
        userRole,
        `Action Gate Rejected`,
        'security',
        `Rejected active operational proposal for Action ID: ${id}`
      );
      refreshAll();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleEscalationRequest = (id: string) => {
    try {
      const userRole = (currentUser.role || 'reviewer') as UserRole;
      const userName = currentUser.name || 'Anonymous Principal';
      trustGovernanceEngine.approvalsGateway.escalateAction(id, escalationTime);
      trustGovernanceEngine.auditLedger.record(
        userName,
        userRole,
        `Temporary Escalation Requested`,
        'security',
        `Requested role extension for query item ${id} spanning ${escalationTime} minutes.`
      );
      setSelectedEscalationAction(null);
      refreshAll();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleEmergencyOverride = (id: string) => {
    try {
      const userRole = (currentUser.role || 'reviewer') as UserRole;
      const userName = currentUser.name || 'Anonymous Principal';
      if (!['super_admin', 'infra_admin', 'admin'].includes(userRole)) {
        alert('Emergency overrides require elevated administration authorisation.');
        return;
      }
      trustGovernanceEngine.approvalsGateway.triggerOverride(id, userName);
      refreshAll();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // 2. Emergency Freeze Trigger
  const handleEmergencyFreezeToggle = () => {
    const userRole = (currentUser.role || 'reviewer') as UserRole;
    const userName = currentUser.name || 'Anonymous Principal';
    if (!['super_admin', 'infra_admin', 'admin'].includes(userRole)) {
      alert('Activating or deactivating the emergency global freeze requires elevated system officer roles.');
      return;
    }

    if (emergencyState.isFrozen) {
      trustGovernanceEngine.emergencyController.resetAll(userName);
    } else {
      trustGovernanceEngine.emergencyController.freezeAll(userName);
    }
    refreshAll();
  };

  const handleToggleFreezeScope = (scope: keyof EmergencyFreezeState['scopes']) => {
    const userRole = (currentUser.role || 'reviewer') as UserRole;
    const userName = currentUser.name || 'Anonymous Principal';
    if (!['super_admin', 'infra_admin', 'admin'].includes(userRole)) {
      alert('Modifying specific isolation rings requires high-level oversight.');
      return;
    }

    if (emergencyState.scopes[scope]) {
      // Partial recovery
      trustGovernanceEngine.emergencyController.recoverScope(scope, userName);
    } else {
      alert('Use Global Kill-Switch trigger to establish a safe boundary freeze first.');
    }
    refreshAll();
  };

  const handleQuarantineGroup = (id: string) => {
    const userRole = (currentUser.role || 'reviewer') as UserRole;
    const userName = currentUser.name || 'Anonymous Principal';
    if (emergencyState.isolationBands.includes(id)) {
      trustGovernanceEngine.emergencyController.liftQuarantine(id, userName);
    } else {
      trustGovernanceEngine.emergencyController.quarantineCluster(id, userName);
    }
    refreshAll();
  };

  // 3. Provider Trust Performance Shifter
  const handleSimulateProviderSway = (providerId: string, latencyShift: number, failRateShift: number) => {
    trustGovernanceEngine.trustScorer.simulateLivePerformanceShift(providerId, latencyShift, failRateShift);
    const provider = trustScores.find(p => p.providerId === providerId);
    if (provider) {
      const userRole = (currentUser.role || 'reviewer') as UserRole;
      const userName = currentUser.name || 'Anonymous Principal';
      trustGovernanceEngine.auditLedger.record(
        'Intelligent Router',
        'system_agent',
        `Live Provider Parameter Mutation`,
        'provider',
        `Recalculated stability and latency metric weights for: ${provider.name}. Latency shift: ${latencyShift}ms; failure shift: ${(failRateShift * 100).toFixed(2)}%.`
      );
    }
    refreshAll();
  };

  // 4. Secure Zeroization Engine
  const handleZeroizeState = (trigger: Parameters<typeof trustGovernanceEngine.secretZeroizer.executeZeroize>[0]) => {
    const userRole = (currentUser.role || 'reviewer') as UserRole;
    const userName = currentUser.name || 'Anonymous Principal';
    
    trustGovernanceEngine.secretZeroizer.executeZeroize(trigger, userName);
    refreshAll();
  };

  // 5. Tenant Isolation Boundary Scanner
  const handleRunBoundaryScan = () => {
    setIsScanning(true);
    setScanProgress(5);
    const interval = setInterval(() => {
      setScanProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          const userRole = (currentUser.role || 'reviewer') as UserRole;
          const userName = currentUser.name || 'Anonymous Principal';
          trustGovernanceEngine.isolationValidator.runFullScan(userName, trustGovernanceEngine.auditLedger);
          refreshAll();
          return 100;
        }
        return p + 25;
      });
    }, 200);
  };

  // 6. Audit Trail Export
  const handleExportAuditLogs = () => {
    const exportedData = trustGovernanceEngine.auditLedger.exportLedger();
    const blob = new Blob([exportedData], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `edya_immutable_audit_ledger_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Filter logs
  const filteredRecords = auditRecords.filter(r => {
    const queryMatch = r.principal.toLowerCase().includes(searchQuery.toLowerCase()) ||
                       r.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
                       r.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
                       r.signature.toLowerCase().includes(searchQuery.toLowerCase());
    const categoryMatch = categoryFilter === "all" || r.category === categoryFilter;
    return queryMatch && categoryMatch;
  });

  return (
    <div className="space-y-8 text-[var(--color-text-primary)] animate-in fade-in duration-300">
      
      {/* 1. RUNTIME EMERGENCY PANIC BUTTON PANEL (Top Alert) */}
      <div className={`p-6 border border-dashed rounded-3xl transition-all ${emergencyState.isFrozen ? 'bg-red-950/20 border-red-500/55 shadow-lg shadow-red-950/20' : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)]'}`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className={`p-4 rounded-2xl ${emergencyState.isFrozen ? 'bg-red-500 text-white animate-pulse' : 'bg-red-500/10 text-red-500'}`}>
              <AlertOctagon size={32} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black uppercase tracking-wide">
                  {emergencyState.isFrozen ? "SYSTEM IMMOBILIZED • EXECUTION FREEZE ACTIVE" : "GLOBAL EMERGENCY PANIC SHUTDOWN"}
                </h2>
                <Badge variant={emergencyState.isFrozen ? "danger" : "outline"}>
                  {emergencyState.isFrozen ? "HALTED" : "ARMED"}
                </Badge>
              </div>
              <p className="text-xs text-[var(--color-text-tertiary)] mt-1 max-w-2xl font-sans leading-relaxed">
                Enterprise Kill-Switch Engine bypasses active routing trees, halts physical execution queues, blocks external provider interfaces, and isolates cluster network nodes immediately in response to high-threat warnings.
              </p>
              {emergencyState.isFrozen && (
                <div className="mt-2 text-xs font-mono text-red-400">
                  CRITICAL BLOCKER CONFIGURED BY: {emergencyState.initiatedBy} • TERMINATED: {new Date(emergencyState.initiatedAt || 0).toLocaleTimeString()}
                </div>
              )}
            </div>
          </div>
          <div>
            <button
              id="emergency_panic_btn"
              onClick={handleEmergencyFreezeToggle}
              className={`px-6 py-3 rounded-xl font-platform-heading text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${emergencyState.isFrozen ? 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-md' : 'bg-red-600 text-white hover:bg-red-500 hover:scale-[1.02] active:scale-[0.98]'}`}
            >
              {emergencyState.isFrozen ? "LIFT SECURE GLOBAL FREEZE" : "ENGAGE GLOBAL EXECUTION FREEZE"}
            </button>
          </div>
        </div>

        {/* Isolation Sub-Scopes Tracker */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mt-6">
          {(Object.keys(emergencyState.scopes) as Array<keyof typeof emergencyState.scopes>).map((scopeName) => {
            const isScopeActive = emergencyState.scopes[scopeName];
            return (
              <div
                key={scopeName}
                onClick={() => handleToggleFreezeScope(scopeName)}
                className={`p-3 border rounded-xl text-center cursor-pointer transition-all ${isScopeActive ? 'bg-red-950/30 border-red-500 text-red-300' : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] hover:border-[var(--color-border-hover)]'}`}
              >
                <div className="text-[10px] font-mono uppercase tracking-tight text-[var(--color-text-tertiary)]">
                  {scopeName.replace(/([A-Z])/g, ' $1')}
                </div>
                <div className="text-xs font-black uppercase mt-1">
                  {isScopeActive ? "FROZEN" : "RUNNING"}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. GRID DETAILS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN (HITL & Multi-step approvals + Isolation scanner) */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* HITL Approval Gateway */}
          <Section
            title="HITL Trust Gates & Multi-Step Approvals"
            subtitle="Secure validation barriers requiring physical human oversight"
          >
            <div className="space-y-4 mt-4">
              {approvals.length === 0 ? (
                <div className="p-8 text-center border border-[var(--color-border-dim)] rounded-2xl text-[var(--color-text-tertiary)]">
                  No pending critical approvals detected. Platform gates fully clear.
                </div>
              ) : (
                approvals.map((act) => (
                  <div key={act.id} className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl relative overflow-hidden">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <code className="text-[10px] px-2 py-0.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded text-[var(--color-accent)] font-mono">
                            {act.type.toUpperCase()}
                          </code>
                          <span className="text-[11px] font-mono text-[var(--color-text-tertiary)]">
                            ID: {act.id}
                          </span>
                        </div>
                        <h4 className="text-sm font-black text-[var(--color-text-primary)] mt-1">{act.title}</h4>
                        <p className="text-xs text-[var(--color-text-secondary)] mt-1 font-sans leading-relaxed">{act.description}</p>
                        
                        {/* Interactive Escalation values */}
                        {act.temporaryEscalationMinutes && (
                          <div className="mt-2 text-[11px] font-bold text-orange-400 uppercase">
                            Escalation Period Active: Remaining {act.temporaryEscalationMinutes}m
                          </div>
                        )}

                        {/* Signatures status */}
                        <div className="flex flex-wrap items-center gap-2 mt-3 text-[10px] font-mono">
                          <span className="text-[var(--color-text-tertiary)]">Sign-offs ({act.currentStep}/{act.totalSteps}):</span>
                          {act.approvals.length === 0 ? (
                            <span className="text-orange-400 italic">No certifiers resolved</span>
                          ) : (
                            act.approvals.map((cert, ci) => (
                              <span key={ci} className="bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded text-[9px]">
                                {cert.approvedBy} ({cert.role})
                              </span>
                            ))
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-2 shrink-0">
                        {act.status === 'pending' || act.status === 'escalated' ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleApproveStep(act.id)}
                              className="px-2.5 py-1.5 bg-emerald-700/80 hover:bg-emerald-600 text-white border border-emerald-600 rounded-lg text-[9px] font-black uppercase tracking-wider cursor-pointer transition-all"
                            >
                              Sign Step
                            </button>
                            <button
                              onClick={() => handleRejectAction(act.id)}
                              className="px-2.5 py-1.5 bg-red-950/40 hover:bg-red-900 border border-red-900 text-red-300 rounded-lg text-[9px] font-black uppercase tracking-wider cursor-pointer transition-all"
                            >
                              Reject
                            </button>
                            <button
                              onClick={() => setSelectedEscalationAction(act.id)}
                              className="p-1.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg text-[var(--color-text-secondary)] hover:text-orange-400 hover:border-orange-500/40 cursor-pointer transition-all"
                              title="Request Escalation Limit"
                            >
                              <Clock size={12} />
                            </button>
                            {act.emergencyOverrideSupported && (
                              <button
                                onClick={() => handleEmergencyOverride(act.id)}
                                className="p-1.5 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500 hover:text-white cursor-pointer transition-all"
                                title="Emergency Override (Bypass Normal Sign-off)"
                              >
                                <Lock size={12} />
                              </button>
                            )}
                          </div>
                        ) : (
                          <Badge variant={act.status === 'approved' ? 'success' : 'danger'}>
                            {act.status.toUpperCase()}
                          </Badge>
                        )}
                        <span className="text-[9px] text-[var(--color-text-tertiary)] font-mono">
                          Required Roles: {act.requiredRoles.join(', ')}
                        </span>
                      </div>
                    </div>

                    {/* Temporary Escalation Submodal Context */}
                    <AnimatePresence>
                      {selectedEscalationAction === act.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-4 pt-4 border-t border-[var(--color-border-dim)] space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-bold uppercase tracking-tight text-[var(--color-text-secondary)]">
                              Escalation Duration (minutes):
                            </label>
                            <span className="text-xs font-mono font-bold text-[var(--color-accent)]">{escalationTime} mins</span>
                          </div>
                          <input
                            type="range"
                            min="5"
                            max="180"
                            step="5"
                            value={escalationTime}
                            onChange={(e) => setEscalationTime(Number(e.target.value))}
                            className="w-full accent-[var(--color-accent)] cursor-pointer"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => setSelectedEscalationAction(null)}
                              className="px-3 py-1 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg text-[9px] font-black uppercase text-[var(--color-text-secondary)]"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleEscalationRequest(act.id)}
                              className="px-3 py-1 bg-orange-600 hover:bg-orange-500 text-white rounded-lg text-[9px] font-black uppercase"
                            >
                              Approve Temporary Grant
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                  </div>
                ))
              )}
            </div>
          </Section>

          {/* Tenant Isolation Boundaries Scanning */}
          <Section
            title="Tenant & Context Isolation Verification"
            subtitle="Automated checks scanning micro-namespaces and memory partitions"
          >
            <div className="mt-4 p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-black uppercase font-platform-heading">Multi-Namespace Scanner</h4>
                  <p className="text-xs text-[var(--color-text-tertiary)] mt-0.5">Scans network interfaces, token isolation blocks, and notification scopes.</p>
                </div>
                <button
                  onClick={handleRunBoundaryScan}
                  disabled={isScanning}
                  className="px-4 py-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl text-xs font-black uppercase text-[var(--color-accent)] tracking-wider hover:border-[var(--color-accent)] hover:text-white hover:bg-[var(--color-accent)] disabled:opacity-50 transition-all cursor-pointer flex items-center gap-2"
                >
                  <RefreshCw size={12} className={isScanning ? 'animate-spin' : ''} />
                  {isScanning ? "Scanning..." : "Execute Isolation Scan"}
                </button>
              </div>

              {isScanning && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-emerald-400">ANALYSING STATIC AND PORT ISOLATION BORDERS...</span>
                    <span>{scanProgress}%</span>
                  </div>
                  <div className="w-full bg-[var(--color-bg-primary)] h-1.5 rounded-full overflow-hidden border border-[var(--color-border-dim)]">
                    <div className="bg-emerald-500 h-full transition-all duration-300" style={{ width: `${scanProgress}%` }} />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                {scannerChecks.map((check) => (
                  <div key={check.id} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex items-start gap-2.5">
                    {check.status === "passed" ? (
                      <ShieldCheck className="text-emerald-500 shrink-0" size={16} />
                    ) : check.status === "warning" ? (
                      <ShieldAlert className="text-orange-500 shrink-0" size={16} />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-dashed border-sky-400 animate-spin shrink-0" />
                    )}
                    <div>
                      <div className="text-xs font-black uppercase tracking-tight text-[var(--color-text-primary)]">{check.name}</div>
                      <p className="text-[10px] text-[var(--color-text-tertiary)] mt-0.5 leading-snug">{check.description}</p>
                      <div className="text-[9px] font-mono text-[var(--color-text-tertiary)] mt-1 uppercase">
                        Verified: {new Date(check.checkedAt).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Section>

        </div>

        {/* RIGHT COLUMN (Provider Trust Analytics & Secret zeroizer) */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* Provider Trust Intelligence Scorer & Live Stats */}
          <Section
            title="Provider Trust Intelligence Analytics"
            subtitle="Live scoring based on reasoning, coding quality, failure rate, and GPU routing"
          >
            <div className="space-y-4 mt-4">
              {trustScores.map((score) => {
                const isUnderperforming = score.failureRate > 0.02 || score.latencyMs > 400;
                return (
                  <div key={score.providerId} className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-black uppercase text-[var(--color-text-primary)] font-platform-heading">{score.name}</h4>
                        <div className="text-[9px] font-mono text-[var(--color-text-tertiary)] mt-0.5">NODE ID: {score.providerId.toUpperCase()}</div>
                      </div>
                      <Badge variant={isUnderperforming ? "warning" : "success"}>
                        Stability Index: {score.stabilityIndex}%
                      </Badge>
                    </div>

                    {/* Stats strip */}
                    <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono">
                      <div className="p-1.5 bg-[var(--color-bg-primary)] rounded">
                        <div className="text-[var(--color-text-tertiary)] font-bold">Latency</div>
                        <div className="text-xs font-black text-[var(--color-accent)] mt-0.5">{score.latencyMs}ms</div>
                      </div>
                      <div className="p-1.5 bg-[var(--color-bg-primary)] rounded">
                        <div className="text-[var(--color-text-tertiary)] font-bold">Failure %</div>
                        <div className="text-xs font-black text-red-400 mt-0.5">{(score.failureRate * 100).toFixed(2)}%</div>
                      </div>
                      <div className="p-1.5 bg-[var(--color-bg-primary)] rounded">
                        <div className="text-[var(--color-text-tertiary)] font-bold">GPU Eff.</div>
                        <div className="text-xs font-black text-emerald-400 mt-0.5">{score.gpuEfficiency}%</div>
                      </div>
                    </div>

                    {/* Action indicators and manual sways */}
                    <div className="flex items-center justify-between text-[10px] pt-1">
                      <span className="text-[var(--color-text-tertiary)]">
                        Reasoning Quality: <strong className="text-[var(--color-text-primary)]">{score.reasoningQualityScore}/10</strong>
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleSimulateProviderSway(score.providerId, 50, 0.01)}
                          className="px-1.5 py-0.5 bg-[var(--color-bg-primary)] border border-red-500/20 text-red-400 rounded hover:bg-red-500/10 transition-all text-[9px] cursor-pointer"
                        >
                          + Spike Lat
                        </button>
                        <button
                          onClick={() => handleSimulateProviderSway(score.providerId, -50, -0.01)}
                          className="px-1.5 py-0.5 bg-[var(--color-bg-primary)] border border-emerald-500/20 text-emerald-400 rounded hover:bg-emerald-500/10 transition-all text-[9px] cursor-pointer"
                        >
                          - Optimise Node
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Section>

          {/* Secret Zeroization Trigger */}
          <Section
            title="Secret Zeroization & Sanitization"
            subtitle="Instant memory wipes of ephemeral keys and sandbox session states"
          >
            <div className="mt-4 p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-4">
              <div className="p-3 bg-red-950/15 border border-red-500/20 text-red-300 rounded-xl flex items-start gap-2.5">
                <PanicIcon className="text-red-500 shrink-0 mt-0.5" size={16} />
                <div className="text-[11px] leading-relaxed font-sans">
                  <strong>ZEROIZATION MODE ENGAGED.</strong> When a sandbox region gets recycled or a policy fail-remedy triggers, RAM registers overwrite sensitive OAuth and developer secrets completely with Null byte buffers (0x00).
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleZeroizeState('runtime_destroyed')}
                  className="px-3 py-1.5 bg-red-800/80 hover:bg-red-700 text-white rounded-lg text-[9px] font-black uppercase tracking-wider cursor-pointer"
                >
                  Zeroize Sandbox (Manual)
                </button>
                <button
                  onClick={() => handleZeroizeState('emergency_freeze_triggered')}
                  className="px-3 py-1.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg text-[9px] font-black uppercase text-red-400 tracking-wider hover:border-red-500 cursor-pointer"
                >
                  Flush RAM Credentials
                </button>
              </div>

              {/* Zeroed Log History */}
              <div className="space-y-2 mt-2">
                <div className="text-[10px] font-mono text-[var(--color-text-tertiary)] uppercase tracking-tight">Active zeroed registers logs</div>
                <div className="max-h-36 overflow-y-auto space-y-1.5 pr-2">
                  {zeroizeLogs.map((log) => (
                    <div key={log.id} className="p-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg text-[10px] font-mono flex items-center justify-between">
                      <div className="truncate pr-4">
                        <span className="text-red-400 font-bold uppercase">[{log.triggerEvent.toLowerCase()}]</span>{" "}
                        <span className="text-[var(--color-text-secondary)]">{log.targetKey}</span>
                      </div>
                      <span className="text-emerald-400 uppercase font-black shrink-0">
                        {log.bytesZeroed} B ZEROED
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Section>

        </div>

      </div>

      {/* 3. IMMUTABLE SYSTEM AUDIT LEDGER (Full Width footer component) */}
      <Section
        title="Immutable Enterprise Audit Ledger"
        subtitle="Chronological, append-only security logs guarded by cryptographic chaining"
        headerActions={
          <div className="flex items-center gap-3">
            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg text-xs font-bold text-[var(--color-text-primary)] outline-none"
            >
              <option value="all">ALL CATEGORIES</option>
              <option value="runtime">RUNTIME CONFIG</option>
              <option value="orchestration">ORCHESTRATION</option>
              <option value="provider">ROUTING SCORING</option>
              <option value="security">SECURITY ALERTS</option>
              <option value="zeroization">ZEROIZATION</option>
              <option value="isolation">TENANT BOUNDS</option>
            </select>

            <button
              onClick={handleExportAuditLogs}
              className="px-3 py-1.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[var(--color-text-secondary)] rounded-lg hover:text-[var(--color-accent)] cursor-pointer hover:border-[var(--color-accent)] transition-all flex items-center gap-2 text-xs font-black uppercase"
            >
              <Download size={13} />
              Export Trail
            </button>
          </div>
        }
      >
        <div className="space-y-4 mt-4">
          
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3.5 top-2.5 text-[var(--color-text-tertiary)]" size={15} />
            <input
              type="text"
              placeholder="Search ledger logs by unique cryptographic chain signature, action detail, or principal..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-xs text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent)] transition-all"
            />
          </div>

          {/* Ledger Table */}
          <DataTable
            data={filteredRecords}
            keyExtractor={(r) => r.id}
            columns={[
              {
                header: "Chain Signature Verification Proof",
                accessor: (r: AuditRecord) => (
                  <div className="flex flex-col">
                    <span className="text-[10px] font-mono text-emerald-400 font-bold truncate max-w-[210px]" title={r.signature}>
                      {r.signature}
                    </span>
                    <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase mt-0.5">
                      ✓ APPEND-ONLY CHAIN SECURED
                    </span>
                  </div>
                )
              },
              {
                header: "Category",
                accessor: (r: AuditRecord) => (
                  <Badge variant={
                    r.category === 'security' ? 'danger' :
                    r.category === 'zeroization' ? 'warning' :
                    r.category === 'provider' ? 'outline' : 'neutral'
                  }>
                    {r.category.toUpperCase()}
                  </Badge>
                )
              },
              {
                header: "Action Operation Log",
                accessor: (r: AuditRecord) => (
                  <div className="flex flex-col max-w-[320px]">
                    <span className="text-xs font-black text-[var(--color-text-primary)] truncate">
                      {r.action}
                    </span>
                    <span className="text-[10px] text-[var(--color-text-secondary)] line-clamp-2 mt-0.5">
                      {r.details}
                    </span>
                  </div>
                )
              },
              {
                header: "Principal Office",
                accessor: (r: AuditRecord) => (
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-[var(--color-text-primary)]">{r.principal}</span>
                    <span className="text-[9px] font-mono text-[var(--color-text-tertiary)] uppercase mt-0.5">
                      Role: {r.role}
                    </span>
                  </div>
                )
              },
              {
                header: "Temporal UTC",
                accessor: (r: AuditRecord) => (
                  <span className="text-[10px] font-mono text-[var(--color-text-secondary)]">
                    {new Date(r.timestamp).toLocaleTimeString()}
                  </span>
                )
              }
            ]}
          />

        </div>
      </Section>

    </div>
  );
};
