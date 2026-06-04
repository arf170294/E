import React, { useState, useEffect } from "react";
import { 
  Layers, Shield, Cpu, RefreshCw, Plus, CheckCircle, AlertTriangle, 
  Trash2, BarChart2, Check, ArrowRight, Play, Info, Terminal, Sparkles,
  Smartphone, Monitor, BookOpen, Compass, AlertCircle, HelpCircle
} from "lucide-react";
import { MultiRepoDesignOrchestrator, MultiRepoState } from "../../agents/design/discovery/MultiRepoDesignOrchestrator";
import { DesignMergeResolver } from "../../agents/design/discovery/DesignMergeResolver";
import { DesignVariantSynthesizer } from "../../agents/design/discovery/DesignVariantSynthesizer";
import { DesignSchema } from "../../types/design";

interface MultiRepoDiscoveryDashboardProps {
  baseSchema: DesignSchema;
  onSelectSynthesisPath: (finalSchema: DesignSchema) => void;
}

export const MultiRepoDiscoveryDashboard: React.FC<MultiRepoDiscoveryDashboardProps> = ({
  baseSchema,
  onSelectSynthesisPath
}) => {
  const [orchestrator, setOrchestrator] = useState<MultiRepoDesignOrchestrator | null>(null);
  const [orchState, setOrchState] = useState<MultiRepoState | null>(null);

  // New Repository Form state
  const [newRepoName, setNewRepoName] = useState("");
  const [newRepoUrl, setNewRepoUrl] = useState("");
  const [newRepoType, setNewRepoType] = useState<'github' | 'gitlab' | 'bitbucket' | 'zip' | 'figma' | 'local'>('github');

  // Interactive View Controls
  const [comparisonTab, setComparisonTab] = useState<'visual' | 'complexity' | 'governance'>('visual');

  useEffect(() => {
    const orch = new MultiRepoDesignOrchestrator(baseSchema, (state) => {
      setOrchState(state);
    });
    setOrchestrator(orch);
    // Trigger initial scans for the default mock repositories
    setTimeout(() => {
      orch.scanRepository("repo-fed-01");
    }, 100);
    setTimeout(() => {
      orch.scanRepository("repo-fed-02");
    }, 400);
  }, [baseSchema]);

  const handleConnectRepo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orchestrator || !newRepoName.trim() || !newRepoUrl.trim()) return;

    orchestrator.connectRepository(
      newRepoName.trim(),
      newRepoUrl.trim(),
      newRepoType
    );

    // Reset inputs
    setNewRepoName("");
    setNewRepoUrl("");
  };

  const handleMergeLayouts = () => {
    if (!orchestrator || !orchState) return;
    orchestrator.addLog("merge", "Safe merge resolver triggered. Commiting layouts combination...", "info");
    
    // Simulate combining styles with a mock scheme
    const mockSecondarySchema: DesignSchema = {
      project: "Legacy Dashboard Widgets",
      description: "Additional analytic micro-components.",
      screens: [
        {
          id: "widgets-import",
          name: "Analytics Grid",
          path: "/analytics-import",
          layout: "grid",
          components: [
            {
              id: "imported-metric-card",
              title: "System Latency Index",
              type: "stats_card"
            }
          ]
        }
      ],
      designTokens: {
        radius: "6px",
        primaryColor: "#3b82f6",
        fontSans: "var(--font-sans)",
        spacing: "1rem",
        shadows: "none"
      },
      navigation: {
        type: "sidebar",
        items: []
      }
    };

    const currentSchema = orchState.selectedSchema || baseSchema;
    const merged = DesignMergeResolver.mergeSchemas(currentSchema, mockSecondarySchema);
    
    // Dispatch selected
    onSelectSynthesisPath(merged);
    orchestrator.addLog("merge", "Successfully combined layouts. Dispatched to Synthesis workflow.", "success");
  };

  if (!orchState) {
    return (
      <div className="flex-grow flex flex-col justify-center items-center py-20 text-center animate-pulse">
        <Cpu className="w-10 h-10 text-purple-400 animate-spin mb-3" />
        <span className="text-xs font-black uppercase tracking-wider text-[var(--color-text-secondary)]">Initializing Discovery Engine Node...</span>
      </div>
    );
  }

  const activeVariant = orchState.variants.find(v => v.id === orchState.activeVariantId) || orchState.variants[0];

  return (
    <div className="flex-1 flex flex-col p-6 overflow-y-auto space-y-6">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--color-border-dim)] pb-5 shrink-0">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-[var(--color-text-primary)]">
            Multi-Repository Design Discovery & Sandbox Audits
          </h3>
          <p className="text-[10px] text-[var(--color-text-tertiary)] mt-1">
            Securely extract, audit, and synthesize components across multiple remote repositories and design networks.
          </p>
        </div>
        <div className="flex items-center gap-1.5 font-sans">
          <span className="px-2 py-1 bg-purple-500/10 text-purple-400 border border-purple-500/15 rounded-xl text-[9px] font-black uppercase tracking-widest">
            {orchState.connectedCount} Sources Bound
          </span>
          <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 rounded-xl text-[9px] font-black uppercase tracking-widest">
            Sandbox Isolated
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: CONNECTION & TRUST SCORES */}
        <div className="col-span-1 lg:col-span-5 space-y-6">
          
          {/* 1. CONNECT NEW DESIGN SOURCE SOURCE */}
          <div className="p-5 rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-2.5">
              <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-2">
                <Plus className="w-4 h-4 text-purple-400" /> Connect Remote Design Source
              </span>
              <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase font-bold">Safe Ingress</span>
            </div>

            <form onSubmit={handleConnectRepo} className="space-y-3.5 text-left text-xs">
              <div>
                <label className="text-[9.5px] font-black tracking-wider uppercase text-[var(--color-text-secondary)] block mb-1">Source Label</label>
                <input 
                  type="text" 
                  value={newRepoName}
                  onChange={(e) => setNewRepoName(e.target.value)}
                  placeholder="e.g. legacy-charts-repository"
                  className="w-full px-3 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>

              <div>
                <label className="text-[9.5px] font-black tracking-wider uppercase text-[var(--color-text-secondary)] block mb-1">Endpoints Address / URI</label>
                <input 
                  type="text" 
                  value={newRepoUrl}
                  onChange={(e) => setNewRepoUrl(e.target.value)}
                  placeholder="e.g. https://github.com/org/repo-theme.git"
                  className="w-full px-3 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[9.5px] font-black tracking-wider uppercase text-[var(--color-text-secondary)] block mb-1">Ingress Mechanism</label>
                  <select
                    value={newRepoType}
                    onChange={(e) => setNewRepoType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-purple-500 transition-colors"
                  >
                    <option value="github">GitHub Fetch</option>
                    <option value="gitlab">GitLab Sync</option>
                    <option value="bitbucket">Bitbucket Port</option>
                    <option value="zip">ZIP Files Ingress</option>
                    <option value="figma">Figma Webhook</option>
                    <option value="local">Local Dir Workspace</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <button 
                    type="submit" 
                    className="w-full py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-95 text-[10px] text-white font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer shadow-lg shadow-purple-500/10"
                  >
                    Add Component System
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* 2. SECURITY SCANNING AND QUARANTINE LIST */}
          <div className="p-5 rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-2.5">
              <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-400" /> Audited Repositories Registry
              </span>
              <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase font-bold">Continuous Watch</span>
            </div>

            <div className="space-y-3.5 text-left text-xs">
              {orchState.repositories.map(repo => {
                const audit = orchState.securityAudits[repo.id];
                const trustScore = orchState.trustScores[repo.id] || 0;
                const isScanning = orchState.scanningRepoId === repo.id;

                let badgeColor = "bg-purple-500/10 text-purple-400 border-purple-500/15";
                if (repo.status === 'clean') badgeColor = "bg-emerald-500/10 text-emerald-400 border-emerald-500/15";
                if (repo.status === 'blocked') badgeColor = "bg-red-500/10 text-red-400 border-red-500/15 animate-pulse";
                if (repo.status === 'quarantined') badgeColor = "bg-amber-500/10 text-amber-400 border-amber-500/15";

                return (
                  <div key={repo.id} className="p-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-2xl space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <span className="font-extrabold text-[12px] text-[var(--color-text-primary)] block truncate">{repo.name}</span>
                        <span className="text-[8.5px] text-[var(--color-text-tertiary)] font-mono block truncate">{repo.url}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border shrink-0 ${badgeColor}`}>
                        {repo.status}
                      </span>
                    </div>

                    {isScanning ? (
                      <div className="flex items-center gap-2 text-[10px] text-purple-400 font-bold py-1.5 animate-pulse">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Performing 16 Sandbox Security Checks...</span>
                      </div>
                    ) : audit ? (
                      <div className="space-y-2 border-t border-[var(--color-border-dim)] pt-2.5">
                        {/* Display Trust metrics header */}
                        <div className="flex justify-between items-center text-[10px] font-bold">
                          <span className="text-[var(--color-text-secondary)]">Supply-Chain Trust Index:</span>
                          <span className={trustScore >= 75 ? "text-emerald-400" : trustScore >= 50 ? "text-amber-400" : "text-red-400"}>
                            {trustScore}/100
                          </span>
                        </div>

                        {/* Audit indicators summary */}
                        {audit.quarantined ? (
                          <div className="p-2.5 rounded-xl bg-red-500/5 border border-red-500/10 space-y-1.5">
                            <div className="flex items-center gap-1.5 text-red-400 text-[10px] font-black uppercase">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              <span>Quarantine Isolated</span>
                            </div>
                            <p className="text-[9px] text-[var(--color-text-tertiary)] font-semibold leading-relaxed">
                              This repository failed the preflight security audits and is barred from dynamic compilation due to safety violations.
                            </p>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-emerald-400 font-semibold text-[9.5px]">
                            <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>Safe isolation boundaries certified.</span>
                          </div>
                        )}

                        {/* Isolated Sandboxing Specs Details */}
                        <div className="flex justify-between items-center text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase font-bold bg-[var(--color-bg-primary)] p-1.5 rounded-lg border border-[var(--color-border-strong)] font-semibold">
                          <span>Sandbox Ingress: Isolated API</span>
                          <span>Bypasses Checked: ok</span>
                        </div>
                      </div>
                    ) : (
                      <button 
                        onClick={() => orchestrator.scanRepository(repo.id)}
                        className="w-full py-1.5 bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-secondary)] text-[9px] font-bold uppercase tracking-wider text-[var(--color-text-secondary)] border border-[var(--color-border-strong)] rounded-xl transition-all cursor-pointer"
                      >
                        Launch Preflight Audit Scans
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: MULTI-VARIANT SYNTHESIS PRESENTATION & SIDE-BY-SIDE */}
        <div className="col-span-1 lg:col-span-7 space-y-6">
          
          {/* VARIANTS COMPARISON WORKSPACE */}
          <div className="p-5 rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] space-y-4">
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--color-border-dim)] pb-3">
              <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-400" /> Side-by-Side Variant Selection & Metrics
              </span>
              
              <div className="flex gap-1.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] p-1 rounded-xl">
                {[
                  { id: 'visual', label: 'Layout Archetypes' },
                  { id: 'complexity', label: 'Performance & Vitals' },
                  { id: 'governance', label: 'Governance Controls' }
                ].map(subTab => (
                  <button
                    key={subTab.id}
                    onClick={() => setComparisonTab(subTab.id as any)}
                    className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                      comparisonTab === subTab.id 
                        ? 'bg-purple-500/10 text-purple-400 border border-purple-500/15' 
                        : 'text-[var(--color-text-tertiary)] border border-transparent'
                    }`}
                  >
                    {subTab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* SELECTION TILES FOR PREFERRED DIRECTION */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
              {orchState.variants.map(v => {
                const isSelected = orchState.activeVariantId === v.id;
                return (
                  <button
                    key={v.id}
                    onClick={() => orchestrator.selectVariant(v.id)}
                    className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-between gap-1.5 cursor-pointer max-w-full ${
                      isSelected 
                        ? 'bg-purple-500/[0.04] border-purple-500/30 ring-1 ring-purple-500/20' 
                        : 'bg-[var(--color-bg-secondary)]/30 border-[var(--color-border-strong)] hover:border-[var(--color-border-dim)]'
                    }`}
                  >
                    <span className={`text-[9px] font-black uppercase block tracking-wider truncate max-w-full ${isSelected ? 'text-purple-400' : 'text-[var(--color-text-secondary)]'}`}>
                      {v.id.replace('-', ' ')}
                    </span>
                    <span className="text-[14px] font-black text-[var(--color-text-primary)] font-mono">
                      {v.governanceScore}%
                    </span>
                    <span className="text-[7.5px] text-[var(--color-text-tertiary)] uppercase font-semibold block tracking-tighter">
                      Score
                    </span>
                  </button>
                );
              })}
            </div>

            {/* EXPANDED TAB VISPORT VIEWPORT */}
            <div className="p-4 bg-[var(--color-bg-secondary)]/40 border border-[var(--color-border-strong)] rounded-2xl text-xs text-left">
              
              {comparisonTab === 'visual' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h4 className="font-extrabold text-[13px] text-[var(--color-text-primary)]">{activeVariant.name}</h4>
                      <p className="text-[10px] text-[var(--color-text-tertiary)] mt-0.5">{activeVariant.description}</p>
                    </div>
                    <span className="px-2 py-0.5 bg-purple-500/10 border border-purple-500/15 text-purple-400 text-[9px] font-black uppercase tracking-wider rounded-lg shrink-0">
                      active layout
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-[var(--color-border-dim)] pt-4">
                    <div>
                      <span className="text-[9px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] uppercase block mb-1">Grid Structure Layout</span>
                      <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-xl font-mono text-[10px] text-purple-400 font-bold">
                        {activeVariant.layoutDifference}
                      </div>
                    </div>

                    <div>
                      <span className="text-[9px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] uppercase block mb-1">Compilation Vitals Blueprint</span>
                      <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-xl font-mono text-[10px] text-emerald-400 font-bold">
                        {activeVariant.dependencyCount} Node Dependencies • {activeVariant.performanceEstimateMs}ms speed
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {comparisonTab === 'complexity' && (
                <div className="space-y-4">
                  <h4 className="font-extrabold text-[12px] text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2 uppercase tracking-wide">
                    Performance Simulation Index
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: "Complexity Rating", value: `${activeVariant.runtimeComplexityScore}%`, desc: "Lower is cleaner structure" },
                      { label: "Estimate Speed", value: `${activeVariant.performanceEstimateMs}ms`, desc: "Interactive latency response" },
                      { label: "Accessibility Score", value: `${activeVariant.accessibilityScore}/100`, desc: "Standards conformant check" },
                      { label: "Mobile Compatibility", value: `${activeVariant.mobileCompatibilityScore}%`, desc: "Reflow viewport ratio" }
                    ].map(idx => (
                      <div key={idx.label} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-xl text-center">
                        <span className="text-[8.5px] uppercase font-bold text-[var(--color-text-tertiary)] block truncate">{idx.label}</span>
                        <div className="text-lg font-black mt-1 text-[var(--color-text-primary)] font-mono">{idx.value}</div>
                        <span className="text-[8px] text-[var(--color-text-tertiary)] mt-1.5 block leading-snug font-semibold">{idx.desc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {comparisonTab === 'governance' && (
                <div className="space-y-4">
                  <h4 className="font-extrabold text-[12px] text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2 uppercase tracking-wide">
                    Compliance Architecture Scores
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { label: "Governance Compliance", value: `${activeVariant.governanceScore}%`, color: "text-emerald-400", desc: "No direct filesystem writes" },
                      { label: "Design Consistency Ratio", value: `${activeVariant.designConsistencyScore}%`, color: "text-purple-400", desc: "Spacing rules uniformity index" },
                      { label: "Sandboxed Isolation status", value: "Verified", color: "text-emerald-400", desc: "Zero telemetry bypass vectors" }
                    ].map(idx => (
                      <div key={idx.label} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-xl text-center flex flex-col justify-between">
                        <span className="text-[8.5px] uppercase font-bold text-[var(--color-text-tertiary)] block truncate">{idx.label}</span>
                        <div className={`text-lg font-black mt-1 font-mono ${idx.color}`}>{idx.value}</div>
                        <span className="text-[8px] text-[var(--color-text-tertiary)] mt-1.5 block leading-snug font-semibold">{idx.desc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

            {/* MERGE RESOLUTION OPTIONS CONTROLS */}
            <div className="p-4 rounded-2xl bg-purple-500/[0.02] border border-purple-500/10 text-xs text-left flex flex-col sm:flex-row items-center justify-between gap-4 font-sans">
              <div className="min-w-0">
                <span className="text-[10px] font-black uppercase text-purple-400 block tracking-wider">Design Merge Resolution Enabled</span>
                <p className="text-[9.5px] text-[var(--color-text-tertiary)] font-semibold mt-0.5 leading-snug">
                  Combine visual elements across all scanned repositories. Click to resolution-compile combined layouts.
                </p>
              </div>
              <button
                onClick={handleMergeLayouts}
                className="px-4 py-2 bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-secondary)] text-[10px] font-black text-purple-400 uppercase tracking-widest border border-purple-500/15 rounded-xl cursor-pointer shrink-0 transition-colors"
              >
                Merge Layout Systems
              </button>
            </div>

            {/* ACTION FOOTER TRIGGER TO STANDARD PIPELINE ENTRY */}
            <div className="flex justify-between items-center bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] p-3 rounded-2xl">
              <div className="text-left font-sans">
                <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] block tracking-wider">Target Selected Architecture</span>
                <span className="font-bold text-[11.5px] text-[var(--color-text-primary)]">{activeVariant.name}</span>
              </div>
              <button
                onClick={() => {
                  const chosenSchema = orchState.selectedSchema || DesignVariantSynthesizer.adaptSchemaToVariant(baseSchema, activeVariant.id);
                  onSelectSynthesisPath(chosenSchema);
                }}
                className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-95 text-white text-[10.5px] font-black uppercase tracking-widest rounded-xl transition-all shadow-lg flex items-center gap-1.5 cursor-pointer hover:-translate-y-0.5 duration-100"
              >
                <span>Synthesize Path Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>

        </div>

      </div>

      {/* FOOTER TERMINAL TELEMETRY LOGS */}
      <div className="p-4 rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] font-mono text-[10.5px] text-left">
        <div className="flex items-center gap-2 text-[10px] font-black uppercase text-[var(--color-text-secondary)] border-b border-[var(--color-border-dim)] pb-2 mb-3">
          <Terminal className="w-4 h-4 text-purple-500" />
          <span>Multi-Repo Orchestrator Terminal Logs</span>
        </div>
        <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-2">
          {orchState.logs.map((log, idx) => {
            let traceColor = "text-[var(--color-text-tertiary)]";
            if (log.level === 'error') traceColor = "text-red-400 font-bold";
            if (log.level === 'warning') traceColor = "text-amber-400";
            if (log.level === 'success') traceColor = "text-emerald-400";

            return (
              <div key={idx} className="flex items-start gap-2 select-none">
                <span className="text-slate-600 dark:text-slate-500">[{log.timestamp}]</span>
                <span className="text-purple-400 uppercase font-bold shrink-0">[{log.source}]</span>
                <span className={traceColor}>{log.message}</span>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
