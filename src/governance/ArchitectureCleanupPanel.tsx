import React, { useState, useEffect } from 'react';
import { 
  Play, 
  CheckCircle, 
  AlertTriangle, 
  RotateCcw, 
  Activity, 
  Sliders, 
  Search, 
  BookOpen, 
  CheckCircle2, 
  FileCheck2, 
  Lock, 
  Workflow, 
  Sparkles, 
  Terminal, 
  FileCode, 
  Shield, 
  Clock, 
  ExternalLink 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { architectureGovernanceService, CleanupProposal } from '../services/architectureGovernanceService';
import { User } from '../types';

export const ArchitectureCleanupPanel = ({ currentUser }: { currentUser: User }) => {
  const [proposals, setProposals] = useState<CleanupProposal[]>([]);
  const [selectedProposal, setSelectedProposal] = useState<CleanupProposal | null>(null);
  const [loading, setLoading] = useState(true);
  const [simulationLogStr, setSimulationLogStr] = useState<string[]>([]);
  const [simulatingId, setSimulatingId] = useState<string | null>(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [reviewerNotes, setReviewerNotes] = useState('');
  const [newStatus, setNewStatus] = useState<CleanupProposal['status']>('proposed_for_review');

  const idxColorMap: Record<string, string> = {
    'sidebar-ownership-cleanup': 'border-purple-500/30 text-purple-600 bg-purple-500/10',
    'app-tsx-decomposition-proposal': 'border-rose-500/30 text-rose-600 bg-rose-500/10',
    'naming-consolidation-proposal': 'border-blue-500/30 text-blue-600 bg-blue-500/10',
    'dead-imports-orphan-proposal': 'border-emerald-500/30 text-emerald-600 bg-emerald-500/10',
    'registry-consolidation-proposal': 'border-teal-500/30 text-teal-600 bg-teal-500/10',
    'store-context-consolidation-proposal': 'border-amber-500/30 text-amber-600 bg-amber-500/10',
    'legacy-runtime-deprecation-proposal': 'border-orange-500/30 text-orange-600 bg-orange-500/10',
    'ui-architecture-sync-proposal': 'border-indigo-500/30 text-indigo-600 bg-indigo-500/10'
  };

  const statusMap: Record<CleanupProposal['status'], { label: string; color: string }> = {
    pending_proposal: { label: 'Pending Draft', color: 'bg-zinc-500/10 text-zinc-500 border-zinc-500/20' },
    proposed_for_review: { label: 'Proposed For Review', color: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20' },
    approved_by_human: { label: 'Approved (HIL)', color: 'bg-teal-500/10 text-teal-600 border-teal-500/20' },
    executing_dry_run: { label: 'Dry Run Running', color: 'bg-amber-500/10 text-amber-600 border-amber-500/20' },
    verified_stable: { label: 'Verified Stable', color: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' },
    deprecated: { label: 'Archived/Deprecated', color: 'bg-red-500/10 text-red-600 border-red-500/20' }
  };

  useEffect(() => {
    loadProposals();
  }, []);

  const loadProposals = async () => {
    setLoading(true);
    const data = await architectureGovernanceService.getProposals();
    setProposals(data);
    if (data.length > 0 && !selectedProposal) {
      setSelectedProposal(data[0]);
    } else if (selectedProposal) {
      const updated = data.find(p => p.id === selectedProposal.id);
      if (updated) setSelectedProposal(updated);
    }
    setLoading(false);
  };

  const handleStatusChange = async () => {
    if (!selectedProposal) return;
    setLoading(true);
    const updated = await architectureGovernanceService.updateProposalStatus(
      selectedProposal.id,
      newStatus,
      reviewerNotes,
      { id: currentUser.id, name: currentUser.name || 'Anonymous' }
    );
    setSelectedProposal(updated);
    await loadProposals();
    setShowStatusModal(false);
  };

  const runSimulation = async (id: string) => {
    setSimulatingId(id);
    setSimulationLogStr([]);
    
    // Simulate interactive log streaming for dry run
    const result = await architectureGovernanceService.runDryRunSimulation(id);
    
    let currentLog: string[] = [];
    for (const logItem of result.log) {
      currentLog.push(logItem);
      setSimulationLogStr([...currentLog]);
      await new Promise(resolve => setTimeout(resolve, 350));
    }

    setSimulatingId(null);
    await loadProposals();
  };

  if (loading && proposals.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-20">
        <div className="flex flex-col items-center gap-4">
          <Activity className="w-10 h-10 text-[var(--color-accent)] animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Analyzing System Architecture...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header and Guidelines Shield */}
      <div className="bg-[var(--color-accent-dim)] border border-[var(--color-accent)]/20 rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-[var(--color-accent)]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">Architecture Governance Sandbox</span>
          </div>
          <h2 className="text-lg font-black tracking-tight text-[var(--color-text-primary)]">Proposal-First Cleanup Pipeline</h2>
          <p className="text-xs text-[var(--color-text-secondary)] max-w-2xl">
            Controlled platform modification interface. Subsystems cannot be modified autonomously. Proposals must flow through the Human-In-The-Loop review, static diagnostics simulation, and formal validation.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-[var(--color-bg-primary)] px-4 py-2 border border-[var(--color-border-dim)] rounded-xl shadow-sm shrink-0">
          <Workflow className="w-4 h-4 text-emerald-600" />
          <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">AI-Assisted Governance</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Proposals List */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between p-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Cleanup Schedule</span>
            <span className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase">{proposals.length} active stages</span>
          </div>

          <div className="space-y-3">
            {proposals.map((prop) => {
              const active = selectedProposal?.id === prop.id;
              const styleColor = idxColorMap[prop.id] || 'border-zinc-500/20 bg-zinc-500/5 text-zinc-600';
              const status = statusMap[prop.status];

              return (
                <button
                  key={prop.id}
                  onClick={() => setSelectedProposal(prop)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all relative overflow-hidden flex flex-col gap-3 group ${
                    active 
                      ? 'bg-[var(--color-bg-secondary)] border-[var(--color-accent)] shadow-md' 
                      : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] hover:border-[var(--color-text-tertiary)] hover:bg-[var(--color-bg-secondary)]'
                  }`}
                >
                  <div className="flex items-start justify-between w-full gap-2">
                    <span className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-md border tracking-wide shrink-0 ${styleColor}`}>
                      Priority #{prop.priorityOrder}
                    </span>
                    <span className={`text-[8px] font-bold uppercase px-2 py-0.5 rounded-full border shrink-0 ${status.color}`}>
                      {status.label}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs font-black text-[var(--color-text-primary)] line-clamp-1">{prop.title}</h4>
                    <p className="text-[10px] text-[var(--color-text-tertiary)] mt-1 font-bold uppercase tracking-wider">{prop.assignedAgent}</p>
                  </div>

                  <div className="flex items-center justify-between mt-1 text-[9px] border-t border-[var(--color-border-dim)] pt-2 text-[var(--color-text-tertiary)] uppercase font-semibold">
                    <span className="flex items-center gap-1">
                      RiskLevel: <span className={prop.riskAssessment === 'High' || prop.riskAssessment === 'Critical' ? 'text-rose-500' : 'text-emerald-500'}>{prop.riskAssessment}</span>
                    </span>
                    <span className="flex items-center gap-1 group-hover:text-[var(--color-text-secondary)]">
                      Explore Case →
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Dynamic Proposal Workspace */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {selectedProposal ? (
              <motion.div
                key={selectedProposal.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
                className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl p-6 shadow-xl space-y-6"
              >
                {/* Header Section */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--color-border-dim)] pb-5">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Authoritative Case Study</span>
                      <span className="text-xs text-[var(--color-text-tertiary)]">•</span>
                      <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-accent)]">{selectedProposal.assignedAgent}</span>
                    </div>
                    <h3 className="text-[15px] font-black tracking-tight text-[var(--color-text-primary)]">{selectedProposal.title}</h3>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-center">
                    <button
                      onClick={() => {
                        setNewStatus(selectedProposal.status);
                        setReviewerNotes(selectedProposal.reviewNotes || '');
                        setShowStatusModal(true);
                      }}
                      className="px-3.5 py-1.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[9px] font-black uppercase tracking-widest rounded-xl hover:border-[var(--color-text-secondary)] transition-colors text-[var(--color-text-primary)]"
                    >
                      Audit Status
                    </button>
                    <button
                      onClick={() => runSimulation(selectedProposal.id)}
                      disabled={simulatingId !== null}
                      className="px-4 py-1.5 bg-[var(--color-accent)] text-white hover:bg-blue-600 transition-colors text-[9px] font-black uppercase tracking-widest rounded-xl flex items-center gap-2 disabled:opacity-50"
                    >
                      <Play className="w-3 h-3" />
                      Run Diagnostics
                    </button>
                  </div>
                </div>

                {/* 8 REQUIRED REPORTING FORMAT SECTIONS */}
                <div className="space-y-5">
                  {/* 1. Discovery Summary */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">
                      <Search className="w-3.5 h-3.5 text-blue-500" />
                      <span>1. Discovery Summary</span>
                    </div>
                    <div className="p-4 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-dim)] text-xs text-[var(--color-text-secondary)] leading-relaxed">
                      {selectedProposal.discoverySummary}
                    </div>
                  </div>

                  {/* 2. Ownership Analysis */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">
                      <FileCheck2 className="w-3.5 h-3.5 text-purple-500" />
                      <span>2. Ownership Analysis</span>
                    </div>
                    <div className="p-4 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-dim)] text-xs text-[var(--color-text-secondary)] leading-relaxed">
                      {selectedProposal.ownershipAnalysis}
                    </div>
                  </div>

                  {/* 3. Duplication Analysis */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                      <span>3. Duplication Analysis</span>
                    </div>
                    <div className="p-4 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-dim)] text-xs text-[var(--color-text-secondary)] leading-relaxed">
                      {selectedProposal.duplicationAnalysis}
                    </div>
                  </div>

                  {/* 4. Risk Assessment */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">
                      <Shield className="w-3.5 h-3.5 text-red-500" />
                      <span>4. Risk Assessment & Controls</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl flex flex-col gap-1">
                        <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest">Risk Category</span>
                        <span className={`text-xs font-black ${selectedProposal.riskAssessment === 'High' || selectedProposal.riskAssessment === 'Critical' ? 'text-red-500' : 'text-emerald-500'}`}>
                          {selectedProposal.riskAssessment} ({selectedProposal.riskScore}/100)
                        </span>
                      </div>
                      <div className="p-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl flex flex-col gap-1">
                        <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest">Governance Rule</span>
                        <span className="text-xs font-bold text-[var(--color-text-secondary)]">PROPOSAL-FIRST CHECK-IN</span>
                      </div>
                    </div>
                  </div>

                  {/* 5. Proposed Changes */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">
                      <FileCode className="w-3.5 h-3.5 text-teal-500" />
                      <span>5. Proposed Changes Queue</span>
                    </div>
                    <div className="border border-[var(--color-border-dim)] rounded-2xl overflow-hidden divide-y divide-[var(--color-border-dim)]">
                      {selectedProposal.proposedChanges.map((change, i) => (
                        <div key={i} className="flex gap-3 p-3.5 bg-[var(--color-bg-primary)] items-start">
                          <span className="w-5 h-5 rounded-full bg-slate-500/10 text-[10px] font-bold text-slate-500 flex items-center justify-center shrink-0 mt-0.5">
                            {i + 1}
                          </span>
                          <span className="text-xs text-[var(--color-text-secondary)] leading-relaxed">{change}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 6. Blast Radius Estimate */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">
                      <Sliders className="w-3.5 h-3.5 text-orange-500" />
                      <span>6. Blast Radius Estimate</span>
                    </div>
                    <div className="p-4 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-dim)] text-xs text-[var(--color-text-secondary)] leading-relaxed font-bold uppercase tracking-wide">
                      Scope: <span className="text-orange-600 font-extrabold">{selectedProposal.blastRadiusEstimate}</span>
                    </div>
                  </div>

                  {/* 7. Rollback Safety Notes */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">
                      <RotateCcw className="w-3.5 h-3.5 text-blue-500" />
                      <span>7. Rollback & Failover Safety Plan</span>
                    </div>
                    <div className="p-4 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-dim)] text-xs text-[var(--color-text-secondary)] leading-relaxed">
                      {selectedProposal.rollbackSafetyNotes}
                    </div>
                  </div>

                  {/* 8. Verification Status */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      <span>8. Automated Verification Status</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div className="p-3 border border-[var(--color-border-dim)] rounded-xl flex items-center gap-2 bg-[var(--color-bg-primary)]">
                        <div className={`w-2 h-2 rounded-full ${selectedProposal.verificationStatus.tscPass ? 'bg-emerald-500' : 'bg-red-500'}`} />
                        <span className="text-[10px] font-black uppercase tracking-tight text-[var(--color-text-primary)]">tsc --noEmit</span>
                      </div>
                      <div className="p-3 border border-[var(--color-border-dim)] rounded-xl flex items-center gap-2 bg-[var(--color-bg-primary)]">
                        <div className={`w-2 h-2 rounded-full ${selectedProposal.verificationStatus.buildPass ? 'bg-emerald-500' : 'bg-red-500'}`} />
                        <span className="text-[10px] font-black uppercase tracking-tight text-[var(--color-text-primary)]">npm run build</span>
                      </div>
                      <div className="p-3 border border-[var(--color-border-dim)] rounded-xl flex items-center gap-2 bg-[var(--color-bg-primary)]">
                        <div className={`w-2 h-2 rounded-full ${selectedProposal.verificationStatus.runtimeValid ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                        <span className="text-[10px] font-black uppercase tracking-tight text-[var(--color-text-primary)]">Runtime State</span>
                      </div>
                      <div className="p-3 border border-[var(--color-border-dim)] rounded-xl flex items-center gap-2 bg-[var(--color-bg-primary)]">
                        <div className={`w-2 h-2 rounded-full ${selectedProposal.verificationStatus.routingValid ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                        <span className="text-[10px] font-black uppercase tracking-tight text-[var(--color-text-primary)]">Routing SLA</span>
                      </div>
                      <div className="p-3 border border-[var(--color-border-dim)] rounded-xl flex items-center gap-2 bg-[var(--color-bg-primary)]">
                        <div className={`w-2 h-2 rounded-full ${selectedProposal.verificationStatus.governanceValid ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                        <span className="text-[10px] font-black uppercase tracking-tight text-[var(--color-text-primary)]">Gov. Integrity</span>
                      </div>
                      <div className="p-3 border border-[var(--color-border-dim)] rounded-xl flex items-center gap-2 bg-[var(--color-bg-primary)]">
                        <div className={`w-2 h-2 rounded-full ${selectedProposal.verificationStatus.uiNavValid ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                        <span className="text-[10px] font-black uppercase tracking-tight text-[var(--color-text-primary)]">UI Nav Sync</span>
                      </div>
                    </div>
                  </div>

                  {/* Review Notes Section (if reviewer notes exist) */}
                  {selectedProposal.reviewNotes && (
                    <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex flex-col gap-1 mt-4">
                      <span className="text-[9px] font-black text-amber-700 uppercase tracking-widest">Auditor Feedback Logs</span>
                      <p className="text-xs text-amber-900 leading-relaxed font-semibold italic">"{selectedProposal.reviewNotes}"</p>
                    </div>
                  )}
                </div>

                {/* Dry Run Interactive logs Console */}
                {simulatingId === selectedProposal.id && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="p-4 bg-zinc-950 text-emerald-400 font-mono text-[10px] rounded-2xl border border-zinc-800 space-y-1 max-h-[220px] overflow-y-auto no-scrollbar shadow-2xl"
                  >
                    <div className="flex items-center gap-2 border-b border-zinc-900 pb-1.5 text-zinc-400 mb-2 uppercase font-black text-[9px] tracking-widest">
                      <Terminal className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Live Diagnostic Console feedback</span>
                    </div>
                    {simulationLogStr.map((log, i) => (
                      <div key={i} className="leading-relaxed whitespace-pre-wrap">{log}</div>
                    ))}
                    <div className="w-1.5 h-3.5 bg-emerald-400 animate-pulse inline-block" />
                  </motion.div>
                )}
              </motion.div>
            ) : (
              <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl p-10 text-center text-[var(--color-text-tertiary)] flex flex-col items-center justify-center min-h-[400px]">
                <BookOpen className="w-12 h-12 mb-3 text-[var(--color-border-strong)]" />
                <span className="text-xs font-black uppercase tracking-widest">No Proposal Case Selected</span>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Reviewer Status Audit Modal */}
      {showStatusModal && selectedProposal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-sm font-black uppercase tracking-wider text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-3">
              Change Proposal Status
            </h3>

            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Interactive Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as any)}
                  className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl py-2 px-3 text-xs outline-none cursor-pointer font-bold text-[var(--color-text-primary)] text-left"
                >
                  <option value="proposed_for_review">Proposed For Review</option>
                  <option value="approved_by_human">Approve (Staged HIL Approval)</option>
                  <option value="verified_stable">Verify Stable</option>
                  <option value="deprecated">Archive / Deprecate</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Auditorial Policy Notes</label>
                <textarea
                  value={reviewerNotes}
                  onChange={(e) => setReviewerNotes(e.target.value)}
                  placeholder="Insert detailed human review guidelines, exceptions, or notes for deployment logs..."
                  rows={4}
                  className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl py-2 px-3 text-xs outline-none font-bold text-[var(--color-text-primary)] placeholder-[var(--color-text-tertiary)]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--color-border-dim)]">
              <button
                onClick={() => setShowStatusModal(false)}
                className="px-4 py-2 text-[10px] font-black uppercase tracking-widest border border-[var(--color-border-dim)] rounded-xl hover:bg-[var(--color-bg-secondary)] transition-colors text-[var(--color-text-primary)]"
              >
                Cancel
              </button>
              <button
                onClick={handleStatusChange}
                className="px-5 py-2 text-[10px] font-black uppercase tracking-widest bg-[var(--color-accent)] text-white rounded-xl hover:bg-blue-600 transition-colors"
              >
                Commit Change
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
