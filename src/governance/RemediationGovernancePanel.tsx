/**
 * EDYA PHASE 3 — SAFE OPERATIONAL SELF-MAINTENANCE PANEL
 * Reference: RULE 12 (Proposal-First Mode) & RULE 7 (Governance Authority)
 */

import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Play, 
  Clock, 
  RefreshCcw, 
  FileText, 
  ChevronRight, 
  Check, 
  X, 
  RotateCcw, 
  AlertTriangle, 
  HelpCircle, 
  Terminal, 
  FileCode, 
  Zap, 
  Layers, 
  Lock, 
  Eye, 
  ArrowRight,
  Shield,
  ThumbsDown,
  Info,
  SlidersHorizontal,
  Activity,
  Award,
  BookOpen,
  Cpu,
  Fingerprint,
  TrendingDown,
  TrendingUp,
  History,
  Timer,
  AlertOctagon,
  Brain,
  Trash2
} from 'lucide-react';
import { User } from '../types';
import { 
  RemediationProposal, 
  RemediationHistoryEntry, 
  RollbackSnapshot,
  SafetyAuditLogEntry,
  LearningRecommendation,
  RecoveryPlaybook,
  QualityScore,
  LiveExecutionProgress,
  SafetyMetrics
} from '../types/remediation';
import { remediationOrchestrator } from '../services/remediationOrchestrator';
import { safeMaintenanceEngine } from '../services/remediationMaintenanceEngine';
import { AdaptiveIntelligence } from '../services/operationalDetection/AdaptiveOperationalLearningEngine';

interface RemediationGovernancePanelProps {
  currentUser: User;
  currentProjectId?: string;
}

export const RemediationGovernancePanel: React.FC<RemediationGovernancePanelProps> = ({ 
  currentUser, 
  currentProjectId = 'global-infra' 
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'queue' | 'intelligence' | 'quality' | 'playbooks' | 'audit' | 'vault'>('queue');
  
  // States and Data
  const [proposals, setProposals] = useState<RemediationProposal[]>([]);
  const [selectedProposal, setSelectedProposal] = useState<RemediationProposal | null>(null);
  const [history, setHistory] = useState<RemediationHistoryEntry[]>([]);
  const [snapshots, setSnapshots] = useState<RollbackSnapshot[]>([]);
  const [auditLogs, setAuditLogs] = useState<SafetyAuditLogEntry[]>([]);
  const [learningRecs, setLearningRecs] = useState<LearningRecommendation[]>([]);
  const [playbooks, setPlaybooks] = useState<RecoveryPlaybook[]>([]);
  const [currentQualityScore, setCurrentQualityScore] = useState<QualityScore | null>(null);

  // Phase 4 Adaptive UI states
  const [intelOverview, setIntelOverview] = useState<any>(null);
  const [learningProfile, setLearningProfile] = useState<any>(null);
  const [fpRules, setFpRules] = useState<any[]>([]);
  const [explainLogs, setExplainLogs] = useState<any[]>([]);
  const [scheduledTasks, setScheduledTasks] = useState<any[]>([]);
  const [trends, setTrends] = useState<any[]>([]);
  const [customFpTitle, setCustomFpTitle] = useState('');
  const [customFpReason, setCustomFpReason] = useState('');
  const [sensitivitySlider, setSensitivitySlider] = useState(1.0);
  
  // Execution Simulation states
  const [runningPipelineId, setRunningPipelineId] = useState<string | null>(null);
  const [pipelineProgress, setPipelineProgress] = useState<LiveExecutionProgress | null>(null);
  const [isSimulatingId, setIsSimulatingId] = useState<string | null>(null);
  const [isSimulatingRollback, setIsSimulatingRollback] = useState(false);
  
  // Feedback Overlays
  const [showFalsePositiveModal, setShowFalsePositiveModal] = useState<string | null>(null);
  const [falsePositiveText, setFalsePositiveText] = useState('');
  const [diffViewMode, setDiffViewMode] = useState<'split' | 'unified'>('split');
  const [showToast, setShowToast] = useState<{ message: string; type: 'success' | 'err' | 'warning' } | null>(null);

  useEffect(() => {
    refreshData();
    // Refresh cycle for execution animations
    const timer = setInterval(() => {
      if (runningPipelineId) {
        const prog = safeMaintenanceEngine.getProgress(runningPipelineId);
        if (prog) {
          setPipelineProgress({ ...prog });
        }
      }
    }, 400);

    return () => clearInterval(timer);
  }, [currentUser, currentProjectId, runningPipelineId]);

  const refreshData = () => {
    const list = remediationOrchestrator.getProposals(currentUser, currentProjectId);
    setProposals(list);
    setHistory(remediationOrchestrator.getHistory());
    setSnapshots(remediationOrchestrator.getSnapshots());
    
    // Phase 3 engines
    setAuditLogs(safeMaintenanceEngine.getAuditLogs());
    setLearningRecs(safeMaintenanceEngine.getLearningRecommendations());
    setPlaybooks(safeMaintenanceEngine.getPlaybooks());
    const calculatedScore = safeMaintenanceEngine.calculateQualityMetrics();
    setCurrentQualityScore(calculatedScore);

    // Phase 4 Adaptive Loaders
    const overview = AdaptiveIntelligence.assembleIntelligencePayload(
      list.length,
      calculatedScore ? calculatedScore.fixSuccessRate : 100,
      calculatedScore ? calculatedScore.rollbackFrequency : 0,
      calculatedScore ? calculatedScore.falsePositiveRate : 0
    );
    setIntelOverview(overview);
    const profile = AdaptiveIntelligence.getWorkspaceProfile();
    setLearningProfile(profile);
    setFpRules(AdaptiveIntelligence.getFpRules());
    setExplainLogs(AdaptiveIntelligence.getExplainabilityRecords());
    setScheduledTasks(AdaptiveIntelligence.getScheduledTasks());
    setTrends(AdaptiveIntelligence.getTrends());
    setSensitivitySlider(profile.customSensitivityBias);

    // Select first proposal by default
    if (list.length > 0 && !selectedProposal) {
      setSelectedProposal(list[0]);
    } else if (selectedProposal) {
      const updated = remediationOrchestrator.getProposalById(selectedProposal.id);
      if (updated) setSelectedProposal(updated);
    }
  };

  const triggerToast = (msg: string, type: 'success' | 'err' | 'warning' = 'success') => {
    setShowToast({ message: msg, type });
    setTimeout(() => {
      setShowToast(null);
    }, 4500);
  };

  // Safe Pre-check Simulation
  const handleSimulate = async (id: string) => {
    setIsSimulatingId(id);
    try {
      await remediationOrchestrator.simulateRemediation(id);
      triggerToast("Sandboxed Simulation validations passed", "success");
      refreshData();
    } catch (e: any) {
      triggerToast(`Simulation block: ${e.message}`, "err");
    } finally {
      setIsSimulatingId(null);
    }
  };

  // Safe Maintenance Execution Applier (Pipeline + Safety Gates)
  const handleExecuteRemediationPipeline = async (id: string, forceFailure: boolean = false) => {
    setRunningPipelineId(id);
    triggerToast("Initiating SafeRemediationExecutionPipeline thread...", "warning");
    
    try {
      // In Demo Mode: if forceFailure is true, mock runtime errors trigger immediate dynamic rollback
      const actualId = forceFailure ? 'prop-03' : id; // circular routing triggers automatic rollback simulation
      
      const success = await safeMaintenanceEngine.executeApprovedPipeline(actualId, currentUser, currentProjectId);
      refreshData();
      
      if (success) {
        triggerToast("Self-maintenance execution success. Health updated.", "success");
      } else {
        triggerToast("Execution loop protected: Automatic rollback executed.", "warning");
      }
    } catch (e: any) {
      triggerToast(`Pipeline stopped: ${e.message}`, "err");
    } finally {
      // Keep logs visible briefly before clear
      setTimeout(() => {
        setRunningPipelineId(null);
        setPipelineProgress(null);
      }, 4000);
    }
  };

  const handlePostpone = (id: string) => {
    remediationOrchestrator.updateProposalStatus(id, 'POSTPONED');
    safeMaintenanceEngine.addAuditLog('PROPOSAL_GEN', id, currentUser.email, `Proposal postponed by user interest.`, 'User Panel', 'INFO');
    triggerToast("Remediation proposal postponed.");
    refreshData();
  };

  const handleIgnore = (id: string) => {
    remediationOrchestrator.updateProposalStatus(id, 'REJECTED');
    safeMaintenanceEngine.addAuditLog('PROPOSAL_GEN', id, currentUser.email, `Proposal ignored / rejected by user.`, 'User Panel', 'WARNING');
    triggerToast("Remediation proposal ignored.");
    refreshData();
  };

  const submitFalsePositive = () => {
    if (!showFalsePositiveModal) return;
    remediationOrchestrator.markAsFalsePositive(showFalsePositiveModal, falsePositiveText);
    safeMaintenanceEngine.addAuditLog('PROPOSAL_GEN', showFalsePositiveModal, currentUser.email, `Marked as false-positive: ${falsePositiveText}`, 'AI Learning Engine', 'WARNING');
    triggerToast("Threshold criteria adjusted from feedback.", "success");
    setFalsePositiveText('');
    setShowFalsePositiveModal(null);
    refreshData();
  };

  const handleRollback = async (historyId: string) => {
    try {
      const ok = await remediationOrchestrator.triggerRollback(historyId);
      if (ok) {
        safeMaintenanceEngine.addAuditLog('AUTO_ROLLBACK', historyId, currentUser.email, `Manual execution of rollback recovery checkpoint.`, 'Repository Core', 'CRITICAL');
        triggerToast("System configuration recovered to stable level.", "success");
      }
      refreshData();
    } catch (e: any) {
      triggerToast(`Rollback failure: ${e.message}`, "err");
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      {/* Dynamic Toast Alert Notification Header */}
      {showToast && (
        <div className={`fixed bottom-6 right-6 z-[200] px-5 py-4 rounded-2xl shadow-xl flex items-center gap-3 border transition-all animate-bounce ${
          showToast.type === 'success' 
            ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/30' 
            : showToast.type === 'err'
            ? 'bg-red-950/90 text-red-200 border-red-500/30'
            : 'bg-amber-950/90 text-amber-200 border-amber-500/30'
        }`}>
          {showToast.type === 'success' && <ShieldCheck className="w-5 h-5 text-emerald-400" />}
          {showToast.type === 'err' && <ShieldAlert className="w-5 h-5 text-red-400" />}
          {showToast.type === 'warning' && <AlertOctagon className="w-5 h-5 text-amber-400" />}
          <span className="text-xs font-semibold tracking-wide uppercase font-mono">{showToast.message}</span>
        </div>
      )}

      {/* Primary Landing Header */}
      <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl p-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-1 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, var(--color-border-strong) 1px, transparent 0)', backgroundSize: '24px 24px' }} />
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <h2 className="ptitle text-lg lg:text-xl tracking-wider uppercase font-black">PHASE 3 — Safe Operational Self-Maintenance</h2>
            </div>
            <p className="psub tracking-wider text-[10px] sm:text-xs">
              Activating SafeRemediationExecutionPipeline & SafeOperationalRollbackEngine to heal codebase anomalies autonomously under real-time safety gates.
            </p>
          </div>
          <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] font-black uppercase rounded-xl font-mono tracking-widest">
            Lock State: Safe self-healing active
          </span>
        </div>
      </div>

      {/* Nav Sub-Tabs Menu for Phase 3 Dashboards */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--color-border-dim)] pb-3">
        {[
          { id: 'queue', label: 'Proposal Approval Queue', icon: SlidersHorizontal },
          { id: 'intelligence', label: 'Operational Intelligence', icon: Brain },
          { id: 'quality', label: 'Quality & Learning Insights', icon: Award },
          { id: 'playbooks', label: 'Recovery Playbooks', icon: BookOpen },
          { id: 'audit', label: 'Safety Audit Ledger', icon: Terminal },
          { id: 'vault', label: 'Immutable History Vault', icon: History }
        ].map(tab => {
          const isActive = activeSubTab === tab.id;
          const IconComp = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 text-[10px] uppercase font-black rounded-xl transition-all cursor-pointer ${
                isActive 
                  ? 'bg-[var(--color-accent)] text-zinc-950 shadow-sm font-black' 
                  : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] border border-[var(--color-border-dim)]'
              }`}
            >
              <IconComp className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ----------------- SUBTAB 1: PROPOSAL APPROVAL QUEUE (MAIN PIPELINE) ----------------- */}
      {activeSubTab === 'queue' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* List panel */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <div className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] pl-1 flex justify-between">
              <span>Remediation Workspace Proposals</span>
              <span>PENDING ({proposals.filter(p => p.status === 'PENDING').length})</span>
            </div>
            
            {proposals.length === 0 ? (
              <div className="p-8 text-center bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl text-[var(--color-text-tertiary)] font-bold text-xs uppercase">
                No active codebase proposal remediations requested.
              </div>
            ) : (
              proposals.map(prop => {
                const isSelected = selectedProposal?.id === prop.id;
                const isHigh = prop.riskClassification === 'HIGH';
                const hasPassedSim = prop.simulationResult.status === 'PASSED';
                const restricted = currentUser.role === 'public_user' && prop.creatorWorkspaceId === 'global-infra';

                return (
                  <div
                    key={prop.id}
                    onClick={() => setSelectedProposal(prop)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer group ${
                      isSelected 
                        ? 'bg-[var(--color-accent-dim)] border-[var(--color-accent)] shadow-md translate-x-1' 
                        : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2.5 mb-2">
                      <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[8px] font-black tracking-wider uppercase ${
                        isHigh ? 'bg-purple-500/10 text-purple-400 border border-purple-500/25' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      }`}>
                        {prop.riskClassification} Risk Target
                      </span>
                      <span className="text-[8px] font-extrabold text-[var(--color-text-tertiary)] font-mono">
                        CONF: {prop.confidence}%
                      </span>
                    </div>

                    <h4 className="text-[10.5px] font-black text-[var(--color-text-primary)] leading-snug group-hover:text-[var(--color-accent)] transition-colors mb-2">
                      {prop.title}
                    </h4>

                    <div className="flex items-center justify-between text-[8px] font-mono font-bold uppercase tracking-wider text-[var(--color-text-tertiary)] pt-1.5 border-t border-[var(--color-border-dim)]">
                      <span>Status: {prop.status}</span>
                      <span className={`flex items-center gap-1 ${hasPassedSim ? 'text-emerald-400 font-bold' : 'text-amber-400'}`}>
                        Precheck: {prop.simulationResult.status}
                      </span>
                    </div>
                    {restricted && (
                      <div className="mt-2 text-[8px] font-black text-red-400 uppercase tracking-widest bg-red-500/10 p-1.5 rounded-lg border border-red-500/15 text-center">
                        ⚠️ Platform System Boundary
                      </div>
                    )}
                  </div>
                );
              })
            )}
            
            {/* Interactive Demo Control Module */}
            <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl space-y-3">
              <div className="flex items-center gap-1.5 text-amber-400 border-b border-zinc-900 pb-1.5">
                <Cpu className="w-4 h-4" />
                <span className="text-[9.5px] font-black uppercase tracking-wider">Auto-Healing Sandbox Simulator</span>
              </div>
              <p className="text-[8.5px] text-zinc-400 leading-normal uppercase font-bold">
                Test the **SafeOperationalRollbackEngine**! Click below to fire a proposal containing memory-pressure anomalies. The engine will detect limits compromised and reverse code mutations back safely.
              </p>
              <button
                onClick={() => handleExecuteRemediationPipeline('prop-03', true)}
                disabled={runningPipelineId !== null}
                className="w-full py-2 bg-red-950 hover:bg-red-900 border border-red-800 text-red-200 text-[9px] font-black uppercase tracking-wider rounded-xl cursor-pointer py-2.5 transition-colors text-center"
              >
                Trigger Anomalous Execution (Test Rollback)
              </button>
            </div>
          </div>

          {/* Details & Diff Panel */}
          <div className="lg:col-span-8 space-y-6">
            {selectedProposal ? (
              <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl overflow-hidden shadow-sm">
                
                {/* Detail Header */}
                <div className="p-6 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] flex flex-wrap justify-between items-center gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className={`px-2 py-0.5 rounded text-[8px] font-black tracking-widest uppercase ${
                        selectedProposal.riskClassification === 'HIGH' 
                          ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' 
                          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      }`}>
                        {selectedProposal.riskClassification} RISK LEVEL
                      </span>
                      <span className="text-[9.5px] font-black text-[var(--color-text-tertiary)] font-mono">
                        Estimated Confidence weight: {selectedProposal.confidence}%
                      </span>
                    </div>
                    <h3 className="text-sm font-black text-[var(--color-text-primary)] leading-snug">
                      {selectedProposal.title}
                    </h3>
                  </div>

                  <span className="px-2.5 py-1 bg-[var(--color-bg-tertiary)] border border-[var(--color-border-dim)] rounded-lg text-[9px] font-extrabold tracking-wider text-[var(--color-text-primary)] font-mono">
                    {selectedProposal.status}
                  </span>
                </div>

                {/* Pipeline Progress Monitor Screen (Only when running) */}
                {runningPipelineId === selectedProposal.id && pipelineProgress && (
                  <div className="p-6 bg-zinc-950 border-b border-zinc-800 space-y-6">
                    <div className="flex justify-between items-center bg-zinc-900 p-3 rounded-xl border border-zinc-800">
                      <div className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-emerald-500 animate-pulse" />
                        <div>
                          <h6 className="text-[10px] font-black text-emerald-400 uppercase font-mono">SafeRemediationExecutionPipeline Active</h6>
                          <p className="text-[8.5px] text-zinc-500 font-mono">STAGING CODE MUTATIONS UNDER DOCKER JAIL</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-zinc-300 font-mono text-[9px] font-bold">
                        <span>Rollback Guard:</span>
                        <span className={`px-1.5 py-0.5 rounded text-[8.5px] ${pipelineProgress.rollbackProtectionActive ? 'bg-emerald-950 border border-emerald-500/30 text-emerald-400 font-black' : 'bg-zinc-800 text-zinc-500'}`}>
                          {pipelineProgress.rollbackProtectionActive ? "ACTIVE" : "STANDBY"}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                      {pipelineProgress.stages.map((st, sIdx) => {
                        const isRun = st.status === 'RUNNING';
                        const isDone = st.status === 'COMPLETED';
                        const isFail = st.status === 'FAILED';
                        
                        return (
                          <div 
                            key={sIdx} 
                            className={`p-3 border rounded-xl text-center space-y-1.5 transition-all relative ${
                              isRun 
                                ? 'bg-indigo-950/20 border-indigo-500 shadow-md scale-102 font-mono text-indigo-300' 
                                : isDone 
                                ? 'bg-emerald-950/15 border-emerald-800/40 text-emerald-400' 
                                : isFail 
                                ? 'bg-red-950/25 border-red-500 text-red-300' 
                                : 'bg-transparent border-zinc-900 text-zinc-600'
                            }`}
                          >
                            <span className="text-[8.5px] font-semibold tracking-wider uppercase block">{sIdx + 1}. {st.stageName}</span>
                            <span className="text-[7.5px] font-bold uppercase tracking-widest block font-mono">
                              {st.status}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Stage terminal logs */}
                    <div className="p-4 bg-black border border-zinc-900 font-mono text-[9px] text-zinc-400 rounded-xl space-y-1 max-h-40 overflow-y-auto custom-scrollbar">
                      {pipelineProgress.logs.map((log, lIdx) => (
                        <div key={lIdx} className="leading-relaxed">{log}</div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Body Details */}
                <div className="p-6 space-y-6">
                  
                  {/* Incident Anomaly */}
                  <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] p-4 rounded-2xl">
                    <div className="flex gap-2.5">
                      <Info className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <div>
                        <h5 className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-primary)] mb-1">Detected Issue telemetry</h5>
                        <p className="text-[10px] font-bold text-[var(--color-text-secondary)] uppercase leading-relaxed">
                          {selectedProposal.issue}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Impact metrics grid */}
                  <div>
                    <h5 className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] mb-3">Post-Remediation Projected Improvements</h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 border border-[var(--color-border-dim)] rounded-xl space-y-1 bg-gradient-to-b from-transparent to-[var(--color-bg-secondary)]">
                        <span className="text-[8px] font-black uppercase tracking-wider text-emerald-500">🏎️ CPU Performance Margin</span>
                        <p className="text-[9.5px] font-bold text-[var(--color-text-primary)] leading-snug uppercase">{selectedProposal.estimatedImpact.performance}</p>
                      </div>
                      <div className="p-4 border border-[var(--color-border-dim)] rounded-xl space-y-1 bg-gradient-to-b from-transparent to-[var(--color-bg-secondary)]">
                        <span className="text-[8px] font-black uppercase tracking-wider text-indigo-500">🕸️ Event Stream Synchronisation</span>
                        <p className="text-[9.5px] font-bold text-[var(--color-text-primary)] leading-snug uppercase">{selectedProposal.estimatedImpact.websocket}</p>
                      </div>
                      <div className="p-4 border border-[var(--color-border-dim)] rounded-xl space-y-1 bg-gradient-to-b from-transparent to-[var(--color-bg-secondary)]">
                        <span className="text-[8px] font-black uppercase tracking-wider text-purple-500">💾 JVM Heap Pressure Purge</span>
                        <p className="text-[9.5px] font-bold text-[var(--color-text-primary)] leading-snug uppercase">{selectedProposal.estimatedImpact.memory}</p>
                      </div>
                      <div className="p-4 border border-[var(--color-border-dim)] rounded-xl space-y-1 bg-gradient-to-b from-transparent to-[var(--color-bg-secondary)] text-left">
                        <span className="text-[8px] font-black uppercase tracking-wider text-amber-500">🛡️ Render Stability Thread Guard</span>
                        <p className="text-[9.5px] font-bold text-[var(--color-text-primary)] leading-snug uppercase">{selectedProposal.estimatedImpact.stability}</p>
                      </div>
                    </div>
                  </div>

                  {/* Side by Side Operational Diff Viewer */}
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <h5 className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">OperationalDiffViewer — Side-by-Side Review</h5>
                      <div className="flex bg-[var(--color-bg-secondary)] p-0.5 rounded-lg border border-[var(--color-border-dim)]">
                        <button
                          onClick={() => setDiffViewMode('split')}
                          className={`px-2 py-1 text-[8px] font-bold uppercase rounded ${diffViewMode === 'split' ? 'bg-[var(--color-bg-primary)] shadow-xs' : 'opacity-60'}`}
                        >
                          Split
                        </button>
                        <button
                          onClick={() => setDiffViewMode('unified')}
                          className={`px-2 py-1 text-[8px] font-bold uppercase rounded ${diffViewMode === 'unified' ? 'bg-[var(--color-bg-primary)] shadow-xs' : 'opacity-60'}`}
                        >
                          Unified
                        </button>
                      </div>
                    </div>

                    <div className="border border-[var(--color-border-dim)] rounded-2xl overflow-hidden shadow-xs bg-[#090909]">
                      <div className="px-4 py-2 border-b border-zinc-800 bg-zinc-900/40 flex flex-wrap justify-between items-center gap-2">
                        <div className="flex items-center gap-2 font-mono text-[8.5px] text-zinc-400">
                          <FileCode className="w-3.5 h-3.5" />
                          <span>FILE: {selectedProposal.affectedFiles.join(', ')}</span>
                        </div>
                        <span className="text-[7.5px] font-black text-zinc-500 uppercase font-mono bg-zinc-800 px-1.5 py-0.5 rounded">
                          PROPOSAL-FIRST GOVERNED
                        </span>
                      </div>

                      {diffViewMode === 'split' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-zinc-800 font-mono text-[9px] text-zinc-300">
                          <div className="p-4 overflow-x-auto custom-scrollbar">
                            <span className="text-[8px] font-bold text-zinc-500 block mb-2 border-b border-zinc-900 pb-1 uppercase">Current Implementation</span>
                            <pre className="max-h-40 leading-relaxed uppercase">
                              <code>{selectedProposal.originalCode || "// file configuration details"}</code>
                            </pre>
                          </div>
                          <div className="p-4 overflow-x-auto custom-scrollbar bg-emerald-950/5">
                            <span className="text-[8px] font-extrabold text-emerald-400 block mb-2 border-b border-zinc-900 pb-1 uppercase">Proposed Refactoring</span>
                            <pre className="max-h-40 leading-relaxed uppercase">
                              <code>{selectedProposal.modifiedCode || selectedProposal.proposedFix}</code>
                            </pre>
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 overflow-x-auto font-mono text-[9px] text-zinc-300 bg-emerald-950/10 uppercase leading-relaxed max-h-48 custom-scrollbar">
                          <pre>
                            <code>{selectedProposal.proposedFix}</code>
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Pre-Execution simulation */}
                  <div>
                    <h5 className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] mb-3">Staging & Simulation Pipeline</h5>
                    <div className="border border-[var(--color-border-dim)] rounded-2xl overflow-hidden bg-[var(--color-bg-secondary)]">
                      <div className="p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-[var(--color-border-dim)]">
                        <div>
                          <span className="text-[10px] font-black text-[var(--color-text-primary)] block uppercase">Automated Precheck Validator</span>
                          <span className="text-[8px] font-bold text-[var(--color-text-tertiary)] block uppercase mt-0.5">Executes syntactical compilation & sandbox boundary audit</span>
                        </div>
                        <button
                          onClick={() => handleSimulate(selectedProposal.id)}
                          disabled={isSimulatingId !== null || selectedProposal.status !== 'PENDING'}
                          className="mbtn ghost font-black text-[9px] uppercase px-3.5 py-1.5"
                        >
                          {isSimulatingId === selectedProposal.id ? "Analysing build..." : "Trigger Simulation Check"}
                        </button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 p-4 gap-4 bg-[var(--color-bg-primary)]">
                        {[
                          { lbl: "Compilation State", ok: selectedProposal.simulationResult.checks.compile },
                          { lbl: "Dependency Boundaries", ok: selectedProposal.simulationResult.checks.dependency },
                          { lbl: "Container Boundary", ok: selectedProposal.simulationResult.checks.sessionIsolation },
                          { lbl: "Execution Lock Consistency", ok: selectedProposal.simulationResult.checks.executionLock },
                          { lbl: "Websocket Connection Loops", ok: selectedProposal.simulationResult.checks.websocketIntegrity },
                          { lbl: "Render Performance", ok: selectedProposal.simulationResult.checks.renderStability },
                          { lbl: "Lifecycle Stability", ok: selectedProposal.simulationResult.checks.runtimeLifecycle },
                          { lbl: "Orchestrator Continuity", ok: selectedProposal.simulationResult.checks.orchestrationContinuity }
                        ].map((chk, idx) => (
                          <div key={idx} className="flex items-center gap-2 font-mono text-[8px] uppercase">
                            {selectedProposal.simulationResult.status === 'PENDING' ? (
                              <Clock className="w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
                            ) : chk.ok ? (
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            ) : (
                              <X className="w-3.5 h-3.5 text-red-500 shrink-0" />
                            )}
                            <span className="font-extrabold text-[var(--color-text-secondary)]">{chk.lbl}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Anti-corruption Rollback Protection Frame */}
                  <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl flex flex-wrap justify-between items-center gap-3 text-left">
                    <div className="flex gap-2.5">
                      <Lock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5 animate-pulse" />
                      <div>
                        <h6 className="text-[9.5px] font-black text-emerald-400 uppercase">RollbackProtectionEngine Active</h6>
                        <p className="text-[8.5px] text-[var(--color-text-tertiary)] uppercase font-semibold leading-relaxed max-w-lg">
                          Safe rollback protection is pre-engineered. Any memory spikes, compilation failures, or thread deadlocks during execution automatically restore codebase configurations back to stable rest points index within milliseconds.
                        </p>
                      </div>
                    </div>
                    <span className="text-[8px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono font-black py-1 px-1.5 rounded uppercase">
                      READY TO PROTECT
                    </span>
                  </div>

                </div>

                {/* Bottom Action Footer with Scoping Constraints */}
                <div className="p-4 border-t border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] flex flex-wrap gap-2 justify-end">
                  
                  <button
                    onClick={() => setShowFalsePositiveModal(selectedProposal.id)}
                    disabled={selectedProposal.status !== 'PENDING'}
                    className="action-btn text-zinc-500 border-zinc-200"
                  >
                    <ThumbsDown className="w-3 h-3 text-red-500" />
                    [FALSE POSITIVE]
                  </button>

                  <button
                    onClick={() => handleIgnore(selectedProposal.id)}
                    disabled={selectedProposal.status !== 'PENDING'}
                    className="action-btn text-orange-500 border-zinc-200"
                  >
                    [IGNORE FIX]
                  </button>

                  <button
                    onClick={() => handlePostpone(selectedProposal.id)}
                    disabled={selectedProposal.status !== 'PENDING'}
                    className="action-btn text-indigo-400 border-zinc-200"
                  >
                    [POSTPONE]
                  </button>

                  {/* Safe Maintenance Execution Trigger */}
                  {currentUser.role === 'public_user' && selectedProposal.creatorWorkspaceId === 'global-infra' ? (
                    <div className="text-[9px] font-bold text-red-400 bg-red-400/10 border border-red-500/15 p-2 rounded-xl flex items-center gap-1.5 uppercase tracking-wider font-mono">
                      <Lock className="w-3.5 h-3.5" />
                      Execution boundaries restricted to Admin Workspace.
                    </div>
                  ) : (
                    <button
                      onClick={() => handleExecuteRemediationPipeline(selectedProposal.id)}
                      disabled={
                        runningPipelineId !== null || 
                        selectedProposal.status !== 'PENDING'
                      }
                      className="mbtn pri text-[9.5px] font-black uppercase tracking-wider px-4.5 py-2 rounded-xl text-center self-center flex items-center gap-1.5 cursor-pointer shadow-indigo-500/10"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      {runningPipelineId === selectedProposal.id ? "Healer working..." : "Approve & Execute Remediation"}
                    </button>
                  )}

                </div>

              </div>
            ) : (
              <div className="p-16 text-center bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl text-[var(--color-text-tertiary)] font-bold text-xs uppercase">
                Select a code proposal to analyse Safe Self-Maintenance checks.
              </div>
            )}
          </div>

        </div>
      )}

      {/* ----------------- SUBTAB 1.5: OPERATIONAL INTELLIGENCE DASHBOARD (PHASE 4) ----------------- */}
      {activeSubTab === 'intelligence' && intelOverview && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* Header Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            {/* Trust Metric */}
            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between">
              <div>
                <span className="text-[8px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block mb-1">
                  Maintenance Trust Rating
                </span>
                <span className="text-3xl font-black font-mono tracking-tight text-emerald-400">
                  {intelOverview.systemTrustScore}%
                </span>
              </div>
              <div className="mt-4 flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[8.5px] font-bold text-[var(--color-text-secondary)] uppercase font-mono">
                  {intelOverview.systemTrustScore > 85 ? "HIGHLY TRUSTWORTHY" : "ADEQUATE GUARD"}
                </span>
              </div>
            </div>

            {/* Noise Multiplier Adjuster */}
            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-5 rounded-2xl flex flex-col justify-between md:col-span-2">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[8px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">
                    Adaptive Sensitivity Governor
                  </span>
                  <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[8px] font-black font-mono rounded">
                    MULTIPLIER: {sensitivitySlider.toFixed(2)}X
                  </span>
                </div>
                <p className="text-[8px] font-semibold text-[var(--color-text-tertiary)] uppercase leading-relaxed mb-3">
                  Adjusting bias scales classification trigger thresholds dynamically based on sandbox learning profile stability records
                </p>
                
                <input 
                  type="range" 
                  min="0.4" 
                  max="2.0" 
                  step="0.1" 
                  value={sensitivitySlider} 
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setSensitivitySlider(val);
                    AdaptiveIntelligence.updateManualSensitivityBias(val);
                    refreshData();
                    triggerToast(`Sensitivity bias scaled: ${val.toFixed(2)}x`, "warning");
                  }}
                  className="w-full accent-indigo-500 bg-[var(--color-bg-tertiary)] hover:accent-indigo-400 cursor-pointer h-1 rounded"
                />
              </div>
              <div className="flex justify-between text-[7px] text-[var(--color-text-tertiary)] font-bold uppercase tracking-widest pt-1 font-mono">
                <span>0.4x (Squelch noise)</span>
                <span>1.0x (Standard)</span>
                <span>2.0x (Hyper critical)</span>
              </div>
            </div>

            {/* Total Silenced Alarm Metrics */}
            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <span className="text-[8px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block mb-1">
                  Suppressed Telemetry noise
                </span>
                <span className="text-3xl font-black font-mono tracking-tight text-indigo-400">
                  {intelOverview.alertsReducedCount} Alarms
                </span>
              </div>
              <p className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider pt-2 border-t border-[var(--color-border-dim)]">
                Reduced by active classifier filters
              </p>
            </div>

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

            {/* Left Panel: Charts and Risks */}
            <div className="lg:col-span-8 space-y-6">

              {/* Dynamic Epoch Trend Graph */}
              <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl p-6 text-left">
                <div className="flex justify-between items-start mb-6 border-b border-[var(--color-border-dim)] pb-3">
                  <div>
                    <h4 className="text-xs font-black uppercase text-[var(--color-text-primary)] tracking-widest">
                      Epoch Learning & Noise Decay Chart
                    </h4>
                    <p className="text-[8.5px] font-bold text-[var(--color-text-tertiary)] uppercase mt-0.5">
                      Visualizing decay of false alarm triggers and gradual calibration of workspace trust across 7 execution epochs
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[8px] bg-emerald-500/10 text-emerald-400 font-mono font-black border border-emerald-500/15">
                    MODEL CALIBRATED
                  </span>
                </div>

                {/* Simulated Custom Responsive Pixel Graph via CSS flex and grid meters */}
                <div className="space-y-4 pt-2">
                  <div className="grid grid-cols-7 gap-3 text-center">
                    {trends.map((pt, idx) => {
                      const maxFp = 10;
                      const fpHeight = Math.max(8, (pt.falsePositiveCount / maxFp) * 100);
                      const trustHeight = pt.trustScore;

                      return (
                        <div key={idx} className="space-y-3 flex flex-col items-center">
                          {/* Bars Frame */}
                          <div className="h-28 w-12 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg relative flex items-end justify-around p-1 overflow-hidden">
                            {/* False Positives Bar */}
                            <div 
                              style={{ height: `${fpHeight}%` }}
                              className="w-3 bg-red-500/30 border-t border-red-500 rounded transition-all duration-500"
                              title={`False Positives: ${pt.falsePositiveCount}`}
                            />
                            {/* Trust Bar */}
                            <div 
                              style={{ height: `${trustHeight}%` }}
                              className="w-3 bg-emerald-500/30 border-t border-emerald-500 rounded transition-all duration-500"
                              title={`Trust score: ${pt.trustScore}%`}
                            />
                          </div>

                          <span className="text-[7.5px] text-[var(--color-text-tertiary)] font-mono font-black uppercase block">
                            EP-{idx + 1}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-center gap-6 border-t border-[var(--color-border-dim)] pt-3 text-[8px] font-mono font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-1.5 bg-red-400 rounded-sm inline-block" />
                      False Alarms count (Descending)
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-1.5 bg-emerald-400 rounded-sm inline-block" />
                      Stabilized System Trust (Ascending)
                    </span>
                  </div>
                </div>
              </div>

              {/* Predictive Live Failure Risks Scoreboard */}
              <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl overflow-hidden text-left">
                <div className="px-6 py-4 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] flex justify-between items-center">
                  <div>
                    <h4 className="text-xs font-black uppercase text-[var(--color-text-primary)] tracking-widest">
                      Predictive Runtime Outage Risk Indicator
                    </h4>
                    <p className="text-[8.5px] font-bold text-[var(--color-text-tertiary)] uppercase mt-0.5">
                      Continuously projecting telemetry trend velocities to intercept container instability variables
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5 text-zinc-400 animate-pulse" />
                    <span className="text-[8px] font-bold text-zinc-400 font-mono uppercase tracking-widest">REAL-TIME FORECASTER</span>
                  </div>
                </div>

                <div className="divide-y divide-[var(--color-border-dim)]">
                  {intelOverview.predictedRisks.length === 0 ? (
                    <div className="p-8 text-center text-zinc-500 font-bold uppercase text-[10px]">
                      Zero forecasted system hazards. Global thread matrix completely safe.
                    </div>
                  ) : (
                    intelOverview.predictedRisks.map((risk: any) => {
                      const isHigh = risk.probability > 60;
                      return (
                        <div key={risk.id} className="p-4.5 space-y-3 hover:bg-[var(--color-bg-secondary)]/30 transition-all font-mono">
                          <div className="flex flex-wrap items-center justify-between gap-2.5">
                            <div className="flex items-center gap-2">
                              <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                                isHigh ? 'bg-rose-500/10 text-red-400 border border-red-500/20' : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                              }`}>
                                {risk.riskType.replace('_', ' ')}
                              </span>
                              <h5 className="text-[10px] font-black tracking-wide text-zinc-200 uppercase">{risk.system}</h5>
                            </div>
                            <span className="text-[9px] font-bold text-[var(--color-text-tertiary)] font-mono uppercase">
                              TIME_TO_IMPACT: <strong className="text-red-400 font-mono font-black">{risk.timeToImpactMinutes} MINS</strong>
                            </span>
                          </div>

                          {/* Probability slide visualization */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[7.5px] text-[var(--color-text-tertiary)] font-bold uppercase tracking-widest">
                              <span>Outage Probability Coefficient</span>
                              <span>{risk.probability}% RISK</span>
                            </div>
                            <div className="w-full bg-[var(--color-bg-tertiary)] border border-[var(--color-border-dim)] h-1.5 rounded-full overflow-hidden">
                              <div 
                                style={{ width: `${risk.probability}%` }}
                                className={`h-full transition-all duration-500 ${isHigh ? 'bg-red-500' : 'bg-amber-500'}`}
                              />
                            </div>
                          </div>

                          <div className="p-3 bg-zinc-950/80 border border-zinc-900 rounded-xl space-y-1.5">
                            <div className="text-[8.5px] font-bold text-zinc-400 leading-normal uppercase">
                              Signal Trigger: {risk.triggerCondition}
                            </div>
                            <div className="text-[8.5px] font-extrabold text-indigo-400 leading-normal uppercase flex items-center gap-1.5">
                              <span className="w-1 h-1 bg-indigo-500 rounded-full" />
                              Dynamic Fix: {risk.recommendation}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

            </div>

            {/* Right Panel: Suppression settings & Scheduler queue */}
            <div className="lg:col-span-4 space-y-6">

              {/* False Positive Silencer Rulebook list */}
              <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl p-5 text-left space-y-4">
                <div>
                  <h4 className="text-xs font-black uppercase text-[var(--color-text-primary)] tracking-widest">
                    Telemetry Silencing Filter Ledger
                  </h4>
                  <p className="text-[8.5px] font-bold text-[var(--color-text-tertiary)] uppercase mt-0.5">
                    Authorised exceptions avoiding user warning fatigue for harmless sandbox triggers
                  </p>
                </div>

                <div className="space-y-3 max-h-56 overflow-y-auto custom-scrollbar pr-1">
                  {fpRules.length === 0 ? (
                    <div className="p-6 text-center text-zinc-500 uppercase font-black font-mono text-[9px] border border-dashed border-[var(--color-border-dim)] rounded-xl">
                      Empty silencing ledger.
                    </div>
                  ) : (
                    fpRules.map((rule) => (
                      <div key={rule.id} className="p-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl flex items-start justify-between gap-3 font-mono">
                        <div className="space-y-1 max-w-[80%]">
                          <h6 className="text-[9px] font-black tracking-wide text-zinc-300 uppercase leading-snug">{rule.anomalyTitle}</h6>
                          <div className="text-[7.5px] text-zinc-500 uppercase font-semibold">Matched: {rule.agentName}</div>
                          <p className="text-[8px] text-[var(--color-text-tertiary)] leading-normal lowercase italic">"{rule.reason}"</p>
                          <span className="inline-block px-1 bg-indigo-500/10 text-indigo-400 text-[7px] font-black rounded-sm uppercase tracking-wider">
                            Silenced: {rule.silencedCount}x
                          </span>
                        </div>
                        <button 
                          onClick={() => {
                            AdaptiveIntelligence.deleteFpRule(rule.id);
                            refreshData();
                            triggerToast("Suppression rule revoked successfully.", "warning");
                          }}
                          className="p-1 rounded hover:bg-[var(--color-bg-tertiary)] border border-rose-500/10 text-rose-400/80 hover:text-red-400 cursor-pointer"
                          title="Revoke Suppressed Pattern Exception"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Create custom filter rule form */}
                <div className="p-3.5 bg-zinc-950 border border-zinc-900 rounded-xl space-y-2.5">
                  <div className="text-[8.5px] font-black uppercase text-indigo-400 tracking-wider font-mono">Suppression Pattern Register</div>
                  
                  <input 
                    type="text"
                    value={customFpTitle}
                    onChange={(e) => setCustomFpTitle(e.target.value)}
                    placeholder="Signature String (e.g. Memory spike)"
                    className="w-full bg-zinc-900 text-[8.5px] p-2 rounded-lg border border-zinc-800 text-zinc-200 font-mono outline-hidden focus:ring-1 focus:ring-indigo-500"
                  />
                  
                  <textarea
                    value={customFpReason}
                    onChange={(e) => setCustomFpReason(e.target.value)}
                    placeholder="Harmless reason rationale..."
                    className="w-full bg-zinc-900 text-[8.5px] p-2 h-11 rounded-lg border border-zinc-800 text-zinc-200 font-mono outline-hidden focus:ring-1 focus:ring-indigo-500 resize-none"
                  />

                  <button
                    disabled={!customFpTitle.trim() || !customFpReason.trim()}
                    onClick={() => {
                      AdaptiveIntelligence.addFalsePositiveFallback(customFpTitle, 'UserCustomAgent', customFpReason);
                      setCustomFpTitle('');
                      setCustomFpReason('');
                      refreshData();
                      triggerToast("Custom suppression pattern registered safely.", "success");
                    }}
                    className="w-full py-1.5 bg-indigo-950/40 hover:bg-indigo-900 text-indigo-300 text-[8.5px] font-black tracking-wider uppercase rounded-lg cursor-pointer transition-colors"
                  >
                    Register Safe Deviation
                  </button>
                </div>
              </div>

              {/* Advanced Maintenance Scheduler Queue */}
              <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl p-5 text-left space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-xs font-black uppercase text-[var(--color-text-primary)] tracking-widest">
                      Intelligent Task Scheduler
                    </h4>
                    <p className="text-[8.5px] font-bold text-[var(--color-text-tertiary)] uppercase mt-0.5">
                      Batching deferred fixes under low workload thresholds to prevent frame locks
                    </p>
                  </div>
                  <Calendar className="w-4 h-4 text-[var(--color-text-tertiary)]" />
                </div>

                <div className="space-y-2.5 divide-y divide-[var(--color-border-dim)] max-h-52 overflow-y-auto custom-scrollbar">
                  {scheduledTasks.map((tsk) => {
                    const isUrgent = tsk.urgency === 'urgent' || tsk.urgency === 'immediate';
                    return (
                      <div key={tsk.id} className="pt-2 hover:bg-[var(--color-bg-secondary)]/10 transition-colors font-mono space-y-1">
                        <div className="flex justify-between items-center text-[8.5px] font-extrabold uppercase">
                          <span className="text-zinc-300">ID: {tsk.id}</span>
                          <span className={`px-1 rounded-sm text-[7px] font-black ${isUrgent ? 'bg-red-500/10 text-red-400' : 'bg-zinc-800 text-zinc-400'}`}>
                            {tsk.urgency}
                          </span>
                        </div>
                        <p className="text-[8.5px] text-[var(--color-text-secondary)] leading-normal uppercase font-bold">{tsk.rationale}</p>
                        <div className="flex justify-between text-[7px] text-[var(--color-text-tertiary)] pt-1 font-semibold uppercase">
                          <span>Execution window: low-activity</span>
                          <span>ST: {new Date(tsk.scheduledTime).toLocaleTimeString()}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  onClick={() => {
                    AdaptiveIntelligence.triggerSchedulerSync();
                    refreshData();
                    triggerToast("Quiet-hour scheduler sync complete.", "success");
                  }}
                  className="w-full py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[8.5px] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)] font-black uppercase tracking-wider rounded-xl cursor-pointer transition-colors"
                >
                  Evaluate Idle Constraints
                </button>
              </div>

            </div>

          </div>

          {/* Explainability Record Ledger System */}
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl overflow-hidden text-left shadow-xs">
            <div className="px-6 py-4.5 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] flex justify-between items-center">
              <div>
                <h4 className="text-xs font-black uppercase text-[var(--color-text-primary)] tracking-widest">
                  OperationalExplainabilityRegistry Memory
                </h4>
                <p className="text-[8.5px] font-bold text-[var(--color-text-tertiary)] uppercase mt-0.5">
                  Full self-describability traces explaining AI reasoning, anomalies, and classifier parameter modifiers
                </p>
              </div>
              <span className="px-2 py-0.5 text-[8px] bg-indigo-500/10 text-indigo-400 font-mono font-black border border-indigo-500/15 uppercase tracking-widest">
                AI Trace logs
              </span>
            </div>

            <div className="max-h-72 overflow-y-auto custom-scrollbar font-mono text-[9px]">
              {explainLogs.length === 0 ? (
                <div className="p-8 text-center text-zinc-500 font-semibold uppercase">
                  Zero active explainability trace records logged.
                </div>
              ) : (
                <div className="divide-y divide-[var(--color-border-dim)]">
                  {explainLogs.map((log) => {
                    const isSuccess = log.type === 'SUCCESSFUL_FIX';
                    const isRoll = log.type === 'ROLLBACK';
                    const isFp = log.type === 'FALSE_POSITIVE';

                    return (
                      <div key={log.id} className="p-4 hover:bg-[var(--color-bg-secondary)]/40 transition-colors space-y-2">
                        <div className="flex flex-wrap justify-between items-center gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-zinc-500 font-bold">{new Date(log.timestamp).toLocaleTimeString()}</span>
                            <span className={`inline-block px-1.5 py-0.5 rounded text-[7.5px] font-black ${
                              isSuccess ? 'bg-emerald-950 text-emerald-300' :
                              isRoll ? 'bg-rose-950 text-rose-300 animate-pulse' :
                              isFp ? 'bg-amber-950 text-amber-300' :
                              'bg-zinc-900 text-zinc-300'
                            }`}>
                              {log.type}
                            </span>
                            <span className="text-indigo-400 font-bold uppercase">Element: {log.targetElement}</span>
                          </div>
                          <span className="text-[8px] text-zinc-500 uppercase tracking-wider">GUID: {log.id}</span>
                        </div>

                        <p className="text-zinc-200 text-[9.5px] uppercase font-semibold leading-normal">{log.reasoning}</p>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 pt-1.5 border-t border-[var(--color-border-dim)]/50">
                          {log.lessonsLearned && log.lessonsLearned.length > 0 && (
                            <div className="md:col-span-6 space-y-1">
                              <span className="text-[7.5px] text-indigo-400 font-black uppercase tracking-wider">Lessons Logged:</span>
                              <div className="space-y-0.5 text-[8.5px] text-zinc-400">
                                {log.lessonsLearned.map((l: string, idx: number) => (
                                  <div key={idx} className="flex items-start gap-1 uppercase font-bold">
                                    <span className="text-emerald-500 shrink-0 select-none">›</span>
                                    <span>{l}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="md:col-span-6 space-y-1">
                            <span className="text-[7.5px] text-zinc-500 font-black uppercase tracking-wider">Telemetry snapshot state:</span>
                            <div className="text-[7.5px] text-zinc-400 uppercase flex flex-wrap gap-2.5 font-bold">
                              {Object.entries(log.telemetrySnapshot).map(([k, v]) => (
                                <span key={k} className="bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-900 leading-none inline-block">
                                  {k.toUpperCase()}: {String(v).toUpperCase()}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

        </div>
      )}

      {/* ----------------- SUBTAB 2: QUALITY & LEARNING INSIGHTS ----------------- */}
      {activeSubTab === 'quality' && currentQualityScore && (
        <div className="space-y-6">
          
          {/* Quality Evaluator Scoreboard */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            <div className="lg:col-span-1 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl p-6 flex flex-col items-center justify-center text-center relative overflow-hidden">
              <div className="absolute top-4 right-4 text-[var(--color-text-tertiary)]"><Award className="w-6 h-6" /></div>
              <h5 className="text-[10px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest mb-1">EDYA REMEDIATION QUALITY</h5>
              <div className="text-4xl lg:text-5xl font-black text-emerald-500 font-mono tracking-tighter my-2">
                {currentQualityScore.overallScore}/100
              </div>
              <p className="text-[8px] font-mono font-black uppercase bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded tracking-wider">
                System Intelligence Index
              </p>
            </div>

            <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Successful Repairs", val: `${currentQualityScore.fixSuccessRate}%`, change: "No anomalies missed", up: true },
                { label: "Automatic Rollbacks", val: `${currentQualityScore.rollbackFrequency}%`, change: "Controlled recoveries", up: false },
                { label: "Performance Margin", val: `+${currentQualityScore.performanceImprovementPercent}%`, change: "Faster container index", up: true },
                { label: "False Positive rate", val: `${currentQualityScore.falsePositiveRate}%`, change: "Refined AI classifiers", up: false }
              ].map((card, cI) => (
                <div key={cI} className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-4 rounded-2xl flex flex-col justify-between text-left">
                  <span className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)] tracking-wide">{card.label}</span>
                  <div className="text-xl font-bold text-[var(--color-text-primary)] my-2 font-mono">{card.val}</div>
                  <span className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase flex items-center gap-1">
                    {card.up ? <TrendingUp className="w-3 h-3 text-emerald-500" /> : <TrendingDown className="w-3 h-3 text-amber-500" />}
                    {card.change}
                  </span>
                </div>
              ))}
            </div>

          </div>

          {/* Learning Feedback Loop Ledger */}
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl overflow-hidden shadow-xs text-left">
            <div className="px-6 py-4 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]">
              <h4 className="text-xs font-black uppercase text-[var(--color-text-primary)] tracking-widest">
                OperationalLearningFeedbackLoop Insights
              </h4>
              <p className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase mt-0.5">
                Refining AI model proposal weights dynamically from verified execution telemetry logs
              </p>
            </div>

            <div className="divide-y divide-[var(--color-border-dim)]">
              {learningRecs.length === 0 ? (
                <div className="p-8 text-center text-zinc-500 uppercase font-bold text-xs">
                  Zero learning cycles experienced. Execute repairs to train the model weightings.
                </div>
              ) : (
                learningRecs.map(rec => (
                  <div key={rec.id} className="p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:bg-[var(--color-bg-secondary)]/50 transition-all font-mono">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[9.5px] font-black text-indigo-400 uppercase">SYSTEM: {rec.targetSystem}</span>
                        <span className="text-[8px] text-zinc-500">Log ID: {rec.id}</span>
                      </div>
                      <p className="text-[9px] text-zinc-300 uppercase font-black">Pattern: {rec.originalAnomalyPattern}</p>
                    </div>

                    <div className="flex flex-col sm:items-end gap-1.5">
                      <span className={`px-2 py-0.5 rounded text-[8.5px] font-black ${rec.verifiedSuccessfulPattern ? 'bg-emerald-950/20 text-emerald-400' : 'bg-rose-950/20 text-rose-400'}`}>
                        CONFIDENCE FACTOR: {rec.refinedConfidenceModifier > 0 ? `+${rec.refinedConfidenceModifier}%` : `${rec.refinedConfidenceModifier}%`}
                      </span>
                      <span className="text-[8px] text-zinc-500 uppercase font-semibold">Tuned Constraint: {rec.suggestedSafetyBoundaryValue}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      )}

      {/* ----------------- SUBTAB 3: RECOVERY PLAYBOOKS ----------------- */}
      {activeSubTab === 'playbooks' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          {playbooks.map(p => (
            <div key={p.id} className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl p-5 space-y-4 flex flex-col justify-between shadow-xs">
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <span className="text-[8px] font-mono font-bold uppercase text-[var(--color-text-tertiary)] bg-[var(--color-bg-secondary)] px-2 py-0.5 rounded border border-[var(--color-border-dim)]">
                    {p.id}
                  </span>
                  <span className="font-mono text-[8.5px] text-emerald-500 font-extrabold flex items-center gap-1 uppercase">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                    Auto-execute armed
                  </span>
                </div>
                <h4 className="text-[11px] font-black uppercase text-[var(--color-text-primary)] leading-normal">
                  {p.name}
                </h4>
                <div className="text-[8px] font-mono font-bold text-indigo-400 uppercase tracking-widest bg-indigo-500/5 p-1 px-2 rounded-lg inline-block">
                  Trigger: {p.triggerCondition}
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-[var(--color-border-dim)]">
                <span className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest">Procedural recovery steps:</span>
                <div className="space-y-1.5 font-mono text-[8.5px] uppercase font-bold text-[var(--color-text-secondary)]">
                  {p.steps.map((st, sI) => (
                    <div key={sI} className="leading-relaxed flex items-start gap-1">
                      <ChevronRight className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{st}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ----------------- SUBTAB 4: SAFETY AUDIT LEDGER ----------------- */}
      {activeSubTab === 'audit' && (
        <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl overflow-hidden shadow-sm text-left font-mono">
          <div className="px-6 py-4 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] flex justify-between items-center flex-wrap gap-2">
            <div>
              <h4 className="text-xs font-black uppercase text-[var(--color-text-primary)] tracking-widest">
                OperationalSafetyAuditLog Registry
              </h4>
              <p className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase mt-0.5">
                Enterprise traceability ledger of all approvals, sandbox compiles, safety checks and restoration snapshots
              </p>
            </div>
            <span className="px-2 py-0.5 rounded text-[8px] bg-indigo-500/10 text-indigo-400 font-black">
              SECURE SHA256 BLOCK CHAIN
            </span>
          </div>

          <div className="max-h-[500px] overflow-y-auto custom-scrollbar">
            {auditLogs.length === 0 ? (
              <div className="p-12 text-center text-zinc-500 uppercase font-bold text-xs">
                Safety logs registry empty.
              </div>
            ) : (
              <table className="utbl">
                <thead>
                  <tr>
                    <th>TIMESTAMP</th>
                    <th>EVENT IDENTIFIER</th>
                    <th>TARGET SYSTEM</th>
                    <th>LEDGER EVENT DETAILS</th>
                    <th>RISK BOUND</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map(log => {
                    const isCritical = log.criticality === 'CRITICAL';
                    const isWarn = log.criticality === 'WARNING';
                    
                    return (
                      <tr key={log.id} className="hover:bg-[var(--color-bg-secondary)]/50 transition-colors uppercase text-[9px]">
                        <td className="text-zinc-500 font-bold">{new Date(log.timestamp).toLocaleTimeString()}</td>
                        <td>
                          <span className={`inline-block px-1.5 py-0.5 rounded font-black text-[7.5px] ${
                            log.eventType === 'AUTO_ROLLBACK' ? 'bg-rose-950 text-rose-300' :
                            log.eventType === 'EXECUTION_SUCCESS' ? 'bg-emerald-950 text-emerald-300' :
                            'bg-zinc-900 text-zinc-400'
                          }`}>
                            {log.eventType}
                          </span>
                        </td>
                        <td className="text-indigo-400 font-semibold">{log.systemImpacted}</td>
                        <td className="text-zinc-300 font-bold max-w-sm lowercase truncate">{log.message}</td>
                        <td>
                          <span className={`inline-block px-1 rounded text-[7.5px] font-black ${
                            isCritical ? 'bg-rose-500/10 text-rose-400' : isWarn ? 'bg-amber-500/10 text-amber-400' : 'bg-zinc-800 text-zinc-400'
                          }`}>
                            {log.criticality}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* ----------------- SUBTAB 5: IMMUTABLE VAULT (RUNS LEDGER) ----------------- */}
      {activeSubTab === 'vault' && (
        <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl overflow-hidden shadow-sm text-left">
          <div className="px-6 py-4 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]">
            <h4 className="text-xs font-black uppercase text-[var(--color-text-primary)] tracking-widest">
              Physical Restoration Ledger
            </h4>
            <p className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase mt-0.5">
              Historical timeline indices of certified, rollback-governed repo self-maint loops
            </p>
          </div>

          <div className="utbl-container max-h-[500px] overflow-y-auto">
            {history.length === 0 ? (
              <div className="p-12 text-center text-[var(--color-text-tertiary)] font-bold text-xs uppercase">
                No codebase modification history records.
              </div>
            ) : (
              <table className="utbl">
                <thead>
                  <tr>
                    <th>ANOMALY CONCISE</th>
                    <th>AUTHORISED BY</th>
                    <th>TIMESTAMP</th>
                    <th>RESTORATION STATUS</th>
                    <th>INTEGRITY ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map(entry => (
                    <tr key={entry.id} className="hover:bg-[var(--color-bg-secondary)]/50 transition-colors uppercase text-[9.5px]">
                      <td>
                        <div className="font-bold text-[10.5px] text-[var(--color-text-primary)]">{entry.title}</div>
                        <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] block">ID: {entry.id}</span>
                      </td>
                      <td className="font-mono text-[9px] text-[var(--color-text-secondary)]">{entry.userEmail}</td>
                      <td className="font-mono text-[9px] text-[var(--color-text-tertiary)]">
                        {new Date(entry.timestamp).toLocaleTimeString()}
                      </td>
                      <td>
                        <span className={`status-badge ${entry.status === 'ROLLED_BACK' ? 'suspended' : 'active'}`}>
                          {entry.status === 'ROLLED_BACK' ? 'ROLLED BACK' : 'STABLE ACTIVE'}
                        </span>
                      </td>
                      <td>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              alert(`Execution logs for ${entry.id}:\n\n` + entry.executionLogs.join('\n'));
                            }}
                            className="action-btn text-indigo-400 border-zinc-200"
                          >
                            Trace Logs
                          </button>
                          {entry.status !== 'ROLLED_BACK' && (
                            <button
                              onClick={() => handleRollback(entry.id)}
                              className="action-btn text-red-500 border-zinc-200 flex items-center gap-1.5"
                            >
                              <RotateCcw className="w-3 h-3" />
                              Rollback
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* False Positive Feedback Overlay Modal */}
      {showFalsePositiveModal && (
        <div className="overlay">
          <div className="modal">
            <div className="mh">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="mhtitle">Adjust Machine Learning Weights</h3>
                  <div className="mhsub font-mono uppercase text-[9px]">Tuning classification parameters for operational confidence log</div>
                </div>
                <button 
                  onClick={() => setShowFalsePositiveModal(null)}
                  className="p-1 rounded-lg hover:bg-[var(--color-bg-secondary)] cursor-pointer"
                >
                  <X className="w-5 h-5 text-[var(--color-text-secondary)]" />
                </button>
              </div>
            </div>

            <div className="mb space-y-3">
              <label className="mlabel">Explain the deliberate architecture pattern of this code:</label>
              <textarea
                value={falsePositiveText}
                onChange={(e) => setFalsePositiveText(e.target.value)}
                placeholder="Example: The stream indexing is deliberate because we split telemetry pipelines..."
                className="mtarea focus:ring-4 focus:ring-emerald-500/20"
              />
              <p className="text-[8.5px] font-bold text-[var(--color-text-tertiary)] uppercase leading-normal">
                Submitting this logs the pattern directly into the confidence evaluator loop weightings to prevent duplicate detections.
              </p>
            </div>

            <div className="mfoot flex gap-2 justify-end">
              <button 
                onClick={() => setShowFalsePositiveModal(null)}
                className="btn-ghost"
              >
                Cancel
              </button>
              <button 
                onClick={submitFalsePositive}
                disabled={!falsePositiveText.trim()}
                className="btn-primary"
              >
                Refine Confidence Weightings
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
