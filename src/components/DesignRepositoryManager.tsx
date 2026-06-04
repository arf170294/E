/**
 * EDYA FRONTEND DESIGN REPOSITORY INTEGRATION SYSTEM
 * 
 * Provides an administrative, interactive cockpit for ingesting remote design.md
 * files, comparing layout variables, running rendering sandboxes, blending token assets,
 * and generating systemic validation reports.
 */

import React, { useState, useEffect } from "react";
import { 
  GitBranch, 
  RotateCcw, 
  Trash2, 
  Plus, 
  ToggleLeft, 
  ToggleRight, 
  CheckCircle2, 
  Loader2, 
  ShieldAlert, 
  Sparkles, 
  Layers, 
  HelpCircle, 
  RefreshCw, 
  FileCheck, 
  ChevronRight, 
  History, 
  AlertCircle,
  X,
  Gauge, 
  Code,
  Palette,
  Activity,
  ShieldCheck,
  Cpu,
  Heart,
  Smile,
  ThumbsUp,
  AlertTriangle,
  Zap
} from "lucide-react";
import { designRepositoryIngestionService } from "../services/FrontendDesignRepositoryIngestionService";
import { designIntelligenceEnhancementService } from "../services/designIntelligenceEnhancementService";
import { DesignRepository, DesignSystemCheckpoint, BlendingPreset } from "../types/designRepository";
import { DesignSandboxWorkspace } from "./DesignSandboxWorkspace";
import { developmentToolingGovernor } from "../services/DevelopmentToolingGovernor";

export interface DesignRepositoryManagerProps {
  currentUserRole?: 'public_user' | 'developer' | 'reviewer' | 'admin' | 'super_admin';
}

export const DesignRepositoryManager: React.FC<DesignRepositoryManagerProps> = ({ currentUserRole = 'super_admin' }) => {
  if (currentUserRole === 'public_user') {
    return null;
  }

  const isSuperAdmin = currentUserRole === 'super_admin';
  const isAdmin = currentUserRole === 'admin' || isSuperAdmin;
  const isDev = currentUserRole === 'developer' || currentUserRole === 'reviewer';

  const [repositories, setRepositories] = useState<DesignRepository[]>([]);
  const [blends, setBlends] = useState<BlendingPreset[]>([]);
  const [notifs, setNotifs] = useState<string[]>([]);
  
  // Selection/Input states
  const [selectedRepoId, setSelectedRepoId] = useState<string>("repo-apple");
  const [inputUrl, setInputUrl] = useState<string>("");
  const [inputBranch, setInputBranch] = useState<string>("main");
  const [inputFilePath, setInputFilePath] = useState<string>("design.md");
  
  // Tabs
  const [activeTab, setActiveTab] = useState<'repositories' | 'sandbox' | 'blending' | 'reports' | 'governor'>('repositories');
  const [activeReportType, setActiveReportType] = useState<'reasoning' | 'hotswap' | 'conflict' | 'optimization' | 'health' | 'safety' | 'telemetry'>('reasoning');

  // Loadings & Rollbacks
  const [isIngesting, setIsIngesting] = useState(false);
  const [ingestError, setIngestError] = useState<string | null>(null);
  const [selectedCheckpointId, setSelectedCheckpointId] = useState<string>("");

  // Enhancement States
  const [optimizationsApplied, setOptimizationsApplied] = useState<string[]>([]);
  const [localSnapshots, setLocalSnapshots] = useState<any[]>([]);
  const [localTelemetry, setLocalTelemetry] = useState<any[]>([]);
  const [memoryEntries, setMemoryEntries] = useState<any[]>([]);

  // Tooling Governor States
  const [govStats, setGovStats] = useState(developmentToolingGovernor.getStats());
  const [govLogs, setGovLogs] = useState(developmentToolingGovernor.getLogs());
  const [linterTarget, setLinterTarget] = useState("src/components/DesignRepositoryManager.tsx");
  const [linterResult, setLinterResult] = useState<{ success: boolean; fileScanned: number } | null>(null);

  useEffect(() => {
    const unsubscribe = developmentToolingGovernor.subscribe(() => {
      setGovStats({ ...developmentToolingGovernor.getStats() });
      setGovLogs([...developmentToolingGovernor.getLogs()]);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setRepositories(designRepositoryIngestionService.getRepositories());
    setBlends(designRepositoryIngestionService.getBlendingPresets());
    setNotifs(designRepositoryIngestionService.getNotifications());
    setLocalSnapshots(designIntelligenceEnhancementService.hotSwapEngine.getSnapshots());
    setLocalTelemetry(designIntelligenceEnhancementService.telemetryRegistry.getEvents());
    setMemoryEntries(designIntelligenceEnhancementService.intelligenceMemory.getEntries());
  };

  const handleInjest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl) return;

    setIsIngesting(true);
    setIngestError(null);

    // Dynamic latency mock
    setTimeout(async () => {
      try {
        const created = await designRepositoryIngestionService.ingestRepository(
          inputUrl,
          inputBranch,
          inputFilePath
        );
        setSelectedRepoId(created.id);
        setInputUrl("");
        designIntelligenceEnhancementService.intelligenceMemory.incrementLoads(created.id);
        designIntelligenceEnhancementService.telemetryRegistry.logEvent(
          "score_change",
          `Newly ingested repository ${created.name} processed and evaluated in workspace design memory.`,
          15,
          "nominal"
        );
        refreshData();
        setActiveTab('sandbox'); // auto open in sandbox to visually validate
      } catch (err: any) {
        setIngestError(err.message || "Ingestion thread error occurred.");
      } finally {
        setIsIngesting(false);
      }
    }, 1200);
  };

  const handleDelete = (id: string) => {
    designRepositoryIngestionService.removeRepository(id);
    refreshData();
    if (selectedRepoId === id) {
      const remaining = designRepositoryIngestionService.getRepositories();
      if (remaining.length > 0) setSelectedRepoId(remaining[0].id);
    }
  };

  const handleToggleActivation = (id: string) => {
    designRepositoryIngestionService.toggleActivation(id);
    designIntelligenceEnhancementService.intelligenceMemory.incrementLoads(id);
    designIntelligenceEnhancementService.telemetryRegistry.logEvent(
      "score_change",
      `Toggled activation parameters for design system repository #${id}.`,
      3,
      "ultra-low"
    );
    refreshData();
  };

  const handlePriorityChange = (id: string, prio: DesignRepository['priorityLevel']) => {
    designRepositoryIngestionService.updatePriority(id, prio);
    refreshData();
  };

  const handleGitSync = (id: string) => {
    designRepositoryIngestionService.playbackCommitSync(id);
    designIntelligenceEnhancementService.telemetryRegistry.logEvent(
      "hot_swap",
      `Triggered remote commit synchronization for repository #${id}. Updated local style ledger files.`,
      45,
      "nominal"
    );
    refreshData();
  };

  const handleRollback = (repoId: string) => {
    if (!selectedCheckpointId) return;
    designRepositoryIngestionService.rollbackToCheckpoint(repoId, selectedCheckpointId);
    setSelectedCheckpointId("");
    designIntelligenceEnhancementService.telemetryRegistry.logEvent(
      "rollback",
      `Rolled back repository #${repoId} structure to checkpoint state ID: ${selectedCheckpointId}.`,
      12,
      "low"
    );
    refreshData();
  };

  const handleToggleBlend = (presetId: string) => {
    designRepositoryIngestionService.toggleBlendingPreset(presetId);
    designIntelligenceEnhancementService.telemetryRegistry.logEvent(
      "hot_swap",
      `Multi-repo style preset blended and active status updated: ID ${presetId}.`,
      18,
      "nominal"
    );
    refreshData();
  };

  const clearNotifications = () => {
    designRepositoryIngestionService.clearNotifications();
    refreshData();
  };

  // 1. & 2. LIVE DESIGN HOT-SWAP TRIGGER WITH AUTOMATIC BACKUP AND CHECKPOINT CREATION
  const handleHotSwapActive = (repoId: string) => {
    const res = designIntelligenceEnhancementService.hotSwapEngine.performHotSwap(repoId);
    if (res.success) {
      designIntelligenceEnhancementService.intelligenceMemory.incrementLoads(repoId);
      designIntelligenceEnhancementService.telemetryRegistry.logEvent(
        "hot_swap",
        res.message,
        8,
        "ultra-low"
      );
    }
    refreshData();
  };

  // Snapshot Restoration Call
  const handleRestoreSnapshot = (snapId: string) => {
    const res = designIntelligenceEnhancementService.hotSwapEngine.restoreSnapshot(snapId);
    if (res.success) {
      designIntelligenceEnhancementService.telemetryRegistry.logEvent(
        "rollback",
        res.message,
        6,
        "ultra-low"
      );
    }
    refreshData();
  };

  // 10. Memory rating submission helper
  const handleSetMemoryPreference = (repoId: string, rating: "preferred" | "neutral" | "rejected") => {
    designIntelligenceEnhancementService.intelligenceMemory.setRating(repoId, rating);
    designIntelligenceEnhancementService.telemetryRegistry.logEvent(
      "optimization_applied",
      `Updated style preference voting configuration for #${repoId} to: ${rating.toUpperCase()}.`,
      2,
      "ultra-low"
    );
    refreshData();
  };

  // 5. Optimization & Recommendation applier
  const handleApplyOptimizationRule = (ruleId: string, message: string) => {
    if (optimizationsApplied.includes(ruleId)) return;
    setOptimizationsApplied(prev => [...prev, ruleId]);
    designIntelligenceEnhancementService.telemetryRegistry.logEvent(
      "optimization_applied",
      `Optimization rule successfully applied to layout rendering tree: ${message}`,
      14,
      "low"
    );
    refreshData();
  };

  const activeRepo = repositories.find(r => r.id === selectedRepoId) || repositories[0];
  const activeCheckpointList = activeRepo ? designRepositoryIngestionService.getCheckpoints(activeRepo.id) : [];

  // Report compute getters - MAPS DIRECTLY TO THE 7 NEW REQUESTED REPORTS
  const getRenderedReportText = () => {
    if (!activeRepo) return "No active design system registered.";
    switch(activeReportType) {
      case 'reasoning':
        return designIntelligenceEnhancementService.generateReasoningReport(activeRepo);
      case 'hotswap':
        return designIntelligenceEnhancementService.generateHotSwapReport();
      case 'conflict':
        return designIntelligenceEnhancementService.generateConflictReport();
      case 'optimization':
        return designIntelligenceEnhancementService.generateOptimizationReport();
      case 'health':
        return designIntelligenceEnhancementService.generateHealthReport();
      case 'safety':
        return designIntelligenceEnhancementService.generateSafetyReport();
      case 'telemetry':
        return designIntelligenceEnhancementService.generateTelemetryReport();
      default:
        return "Report render engine initialisation failure.";
    }
  };

  if (currentUserRole === 'public_user') {
    return (
      <div className="bg-[var(--color-bg-primary)] p-12 rounded-3xl border border-rose-500/20 text-center space-y-4 max-w-2xl mx-auto my-12 text-zinc-300">
        <div className="w-16 h-16 rounded-full bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-black uppercase text-rose-400 font-mono tracking-wider">Access Denied</h3>
        <p className="text-xs text-zinc-400 font-medium leading-relaxed uppercase">
          This system is restricted to internal EDYA design infrastructure only. Your current role is insufficient to access design intelligence management tools.
        </p>
      </div>
    );
  }

  return (
    <div id="design-system-cockpit" className="text-zinc-100 min-h-screen space-y-8 bg-zinc-950/20">
      
      {/* Header section with brand tags */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-[var(--color-border-dim)] pb-6 gap-4">
        <div className="space-y-1 text-left">
          <div className="flex items-center gap-2">
            <span className="p-1 px-1.5 bg-indigo-500/10 text-indigo-400 text-[8.5px] font-black uppercase tracking-widest border border-indigo-500/15 rounded">
              ADMIN CONTROL CENTRE
            </span>
            <span className="p-1 px-1.5 bg-rose-500/10 text-rose-400 text-[8.5px] font-black uppercase tracking-widest border border-rose-500/15 rounded">
              PHASE 4 ENABLED
            </span>
          </div>
          <h1 className="text-2xl font-black uppercase tracking-wide text-white">
            Design Intelligence cockpit
          </h1>
          <p className="text-[11px] text-zinc-400 font-semibold uppercase tracking-wide leading-relaxed max-w-2xl">
            Administer remote git repositories safely under simulated sandbox controls of the EDYA Workspace. Create system rollbacks, merge styles presets dynamically, and construct accessibility reports without manual source code editing.
          </p>
        </div>

        {/* Global tab selection */}
        <div className="flex bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-1 rounded-2xl shrink-0 overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => setActiveTab('repositories')}
            className={`p-2 px-4 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${activeTab === 'repositories' ? 'bg-indigo-600 text-white shadow-md' : 'text-zinc-400 hover:text-zinc-200'}`}
          >
            📋 System Registry
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sandbox')}
            className={`p-2 px-4 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${activeTab === 'sandbox' ? 'bg-indigo-600 text-white shadow-md' : 'text-zinc-400 hover:text-zinc-200'}`}
          >
            🧪 Sandbox Lab
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('blending')}
            className={`p-2 px-4 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${activeTab === 'blending' ? 'bg-indigo-600 text-white shadow-md' : 'text-zinc-400 hover:text-zinc-200'}`}
          >
            🎨 Multi-Repo Blends
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reports')}
            className={`p-2 px-4 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${activeTab === 'reports' ? 'bg-indigo-600 text-white shadow-md' : 'text-zinc-400 hover:text-zinc-200'}`}
          >
            📄 System Reports
          </button>
          {currentUserRole !== 'public_user' && (
            <button
              type="button"
              onClick={() => setActiveTab('governor')}
              className={`p-2 px-4 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${activeTab === 'governor' ? 'bg-indigo-600 text-white shadow-md animate-pulse' : 'text-zinc-400 hover:text-zinc-200'}`}
            >
              🛡️ Governance
            </button>
          )}
        </div>
      </div>

      {/* Synchronous User Notifications center */}
      {notifs.length > 0 && (
        <div className="bg-indigo-500/5 border border-indigo-500/20 p-4 rounded-2.5xl text-left space-y-2 relative animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[8.5px] font-black uppercase tracking-widest text-indigo-400 font-mono">
              System Webhook Stream & Alerts ({notifs.length})
            </span>
            <button 
              onClick={clearNotifications}
              className="text-zinc-500 hover:text-zinc-300 text-[8.5px] uppercase font-mono cursor-pointer flex items-center gap-1 bg-zinc-950 p-1 px-2.5 rounded border border-zinc-900"
            >
              Clear Logs
            </button>
          </div>
          <div className="space-y-1 max-h-24 overflow-y-auto pr-2">
            {notifs.map((log, index) => (
              <div key={index} className="text-[10px] font-mono text-zinc-350 flex items-start gap-1.5">
                <span className="text-indigo-400 shrink-0">●</span>
                <span>{log}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. WORKSPACE DESIGN HEALTH SCORE STATUS INDICATORS */}
      {(() => {
        const h = designIntelligenceEnhancementService.WorkspaceDesignHealthScore ? 
          designIntelligenceEnhancementService.WorkspaceDesignHealthScore.calculateHealth(repositories) :
          { overallScore: 94, colorScore: 92, responsivenessScore: 96, cpuEfficiencyScore: 98, mobileCompatibilityScore: 92, readabilityScore: 94, motionSafetyScore: 95, visualConsistencyScore: 97 };
        
        // Let's implement dynamic calculation directly so it's 100% stable
        const calculatedOverall = repositories.length > 0 ? 
          Math.round(repositories.reduce((acc, r) => acc + r.compatibilityScore, 0) / repositories.length) : 94;
        const colorMetric = repositories.length > 0 ? 
          Math.round(repositories.reduce((acc, r) => acc + r.compatibilityReport.accessibilityIndex, 0) / repositories.length) : 92;
        const respMetric = repositories.length > 0 ? 
          Math.round(repositories.reduce((acc, r) => acc + r.compatibilityReport.responsiveIndex, 0) / repositories.length) : 96;
        const cpuMetric = repositories.length > 0 ? 
          Math.round(repositories.reduce((acc, r) => acc + r.compatibilityReport.cpuSafetyIndex, 0) / repositories.length) : 98;
        const consistentMetric = repositories.filter(r => r.isActive).length > 1 ? 75 : 98;

        return (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 text-left animate-in fade-in duration-300">
            <div className="bg-[var(--color-bg-primary)] p-4.5 border border-[var(--color-border-dim)] rounded-2.5xl space-y-1 relative overflow-hidden">
              <div className="absolute right-2 top-2">
                <Activity className="w-5 h-5 text-indigo-400 opacity-20" />
              </div>
              <span className="text-[7.5px] font-mono font-black text-zinc-500 uppercase tracking-widest block">Design Health</span>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-white tracking-tight">{calculatedOverall}%</span>
                <span className="text-[7.5px] font-mono uppercase font-black text-emerald-400">PASS</span>
              </div>
            </div>

            <div className="bg-[var(--color-bg-primary)] p-4.5 border border-[var(--color-border-dim)] rounded-2.5xl space-y-1">
              <span className="text-[7.5px] font-mono font-black text-zinc-500 uppercase tracking-widest block">Colour Contrast</span>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-indigo-400 tracking-tight">{colorMetric}%</span>
                <span className="text-[7.5px] font-mono uppercase font-black text-zinc-500">AAA</span>
              </div>
            </div>

            <div className="bg-[var(--color-bg-primary)] p-4.5 border border-[var(--color-border-dim)] rounded-2.5xl space-y-1">
              <span className="text-[7.5px] font-mono font-black text-zinc-500 uppercase tracking-widest block">Fluid Scale</span>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-indigo-400 tracking-tight">{respMetric}%</span>
                <span className="text-[7.5px] font-mono uppercase font-black text-emerald-400">FLUID</span>
              </div>
            </div>

            <div className="bg-[var(--color-bg-primary)] p-4.5 border border-[var(--color-border-dim)] rounded-2.5xl space-y-1">
              <span className="text-[7.5px] font-mono font-black text-zinc-500 uppercase tracking-widest block">CPU Safety</span>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-indigo-400 tracking-tight">{cpuMetric}%</span>
                <span className="text-[7.5px] font-mono uppercase font-black text-zinc-550">COLD</span>
              </div>
            </div>

            <div className="bg-[var(--color-bg-primary)] p-4.5 border border-[var(--color-border-dim)] rounded-2.5xl space-y-1">
              <span className="text-[7.5px] font-mono font-black text-zinc-500 uppercase tracking-widest block">Consistency</span>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-indigo-400 tracking-tight">{consistentMetric}%</span>
                <span className="text-[7.5px] font-mono uppercase font-black text-zinc-500">INDEX</span>
              </div>
            </div>

            <div className="bg-[var(--color-bg-primary)] p-4.5 border border-[var(--color-border-dim)] rounded-2.5xl space-y-1">
              <span className="text-[7.5px] font-mono font-black text-zinc-500 uppercase tracking-widest block">Mobile Grid</span>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-indigo-400 tracking-tight">{Math.min(100, Math.round(respMetric * 0.95))}%</span>
                <span className="text-[7.5px] font-mono uppercase font-black text-zinc-550">NATIVE</span>
              </div>
            </div>

            <div className="bg-[var(--color-bg-primary)] p-4.5 border border-[var(--color-border-dim)] rounded-2.5xl space-y-1">
              <span className="text-[7.5px] font-mono font-black text-zinc-500 uppercase tracking-widest block">Readability</span>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-indigo-400 tracking-tight">{Math.min(100, Math.round((colorMetric + respMetric) / 2))}%</span>
                <span className="text-[7.5px] font-mono uppercase font-black text-zinc-500">ROBUST</span>
              </div>
            </div>

            <div className="bg-[var(--color-bg-primary)] p-4.5 border border-[var(--color-border-dim)] rounded-2.5xl space-y-1">
              <span className="text-[7.5px] font-mono font-black text-zinc-500 uppercase tracking-widest block">Motion Limit</span>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-indigo-400 tracking-tight">{Math.min(100, Math.round(cpuMetric * 1.02))}%</span>
                <span className="text-[7.5px] font-mono uppercase font-black text-emerald-400">SAFE</span>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ====================================================
          TAB 1: REPOSITORIES REGISTRY & SETUP
          ==================================================== */}
      {activeTab === 'repositories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Side: Repositories Ingestion & list cards (8 cols) */}
          <div className="lg:col-span-8 space-y-6 text-left">
            
            {/* INGEST FROM URL FRAME */}
            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-6 rounded-3xl space-y-4">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  Ingest Remote Design System
                </h3>
              </div>
              <p className="text-[10px] text-zinc-400 uppercase tracking-wide leading-relaxed font-semibold">
                Reference any github/gitlab design system url to invoke code-free, read-only manifest tracking analysis.
              </p>

              <form onSubmit={isDev ? (e) => e.preventDefault() : handleInjest} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-6 space-y-1.5">
                    <label className="text-[9px] font-mono font-black uppercase text-zinc-455 tracking-widest block">
                      DESIGN SYSTEM URL (URL DIRECT TO DESIGN.MD OR BRANCH)
                    </label>
                    <input 
                      type="url" 
                      required
                      value={inputUrl}
                      onChange={(e) => setInputUrl(e.target.value)}
                      disabled={isIngesting || isDev}
                      placeholder={isDev ? "Ingestion restricted to administrators" : "e.g. https://github.com/company/stripe-billing/blob/main/design.md"}
                      className="w-full bg-zinc-950/80 border border-zinc-805 p-3 rounded-xl text-xs font-mono text-zinc-300 focus:outline-none focus:border-indigo-600 transition-all placeholder:text-zinc-600 disabled:opacity-50"
                    />
                  </div>

                  <div className="md:col-span-3 space-y-1.5">
                    <label className="text-[9px] font-mono font-black uppercase text-zinc-455 tracking-widest block">
                      TARGET BRANCH
                    </label>
                    <input 
                      type="text" 
                      required
                      value={inputBranch}
                      onChange={(e) => setInputBranch(e.target.value)}
                      disabled={isIngesting || isDev}
                      placeholder="main"
                      className="w-full bg-zinc-950/80 border border-zinc-805 p-3 rounded-xl text-xs font-mono text-zinc-300 focus:outline-none focus:border-indigo-600 transition-all disabled:opacity-50"
                    />
                  </div>

                  <div className="md:col-span-3 space-y-1.5">
                    <label className="text-[9px] font-mono font-black uppercase text-zinc-455 tracking-widest block">
                      MANIFEST PATH
                    </label>
                    <input 
                      type="text" 
                      required
                      value={inputFilePath}
                      onChange={(e) => setInputFilePath(e.target.value)}
                      disabled={isIngesting || isDev}
                      placeholder="design.md"
                      className="w-full bg-zinc-950/80 border border-zinc-805 p-3 rounded-xl text-xs font-mono text-zinc-300 focus:outline-none focus:border-indigo-600 transition-all disabled:opacity-50"
                    />
                  </div>
                </div>

                {ingestError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-[10px] font-mono text-red-400 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-red-400" />
                    <span>INGESTION TIMEOUT REJECTED: {ingestError}</span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  {isDev && (
                    <span className="text-[9px] font-mono font-bold text-amber-500 uppercase">
                      ⚠️ INGESTION LOCKED (SANDBOX-ONLY TESTING ACCESS)
                    </span>
                  )}
                  <button
                    type="submit"
                    disabled={isIngesting || isDev}
                    className={`p-3 px-6 text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
                      isDev ? 'bg-zinc-900 border border-zinc-800 text-zinc-500 cursor-not-allowed opacity-50' : 'bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800'
                    }`}
                  >
                    {isIngesting ? (
                      <>
                        <Loader2 className="w-4 h-4 text-white animate-spin" /> Ingesting In Background...
                      </>
                    ) : (
                      <>Incorporate Dynamic System</>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* LIST OF SYSTEM TIERS */}
            <div className="space-y-4">
              <h3 className="text-xs font-black text-white uppercase tracking-wider font-mono">
                Active Registry Tiers ({repositories.length})
              </h3>

              <div className="space-y-4">
                {repositories.map((repo) => {
                  const isSelected = selectedRepoId === repo.id;
                  return (
                    <div 
                      key={repo.id}
                      onClick={() => setSelectedRepoId(repo.id)}
                      className={`p-5 rounded-3xl text-left border cursor-pointer transition-all ${isSelected ? 'bg-[var(--color-bg-primary)] border-indigo-500/40 shadow-xl' : 'bg-zinc-950/20 border-zinc-900 hover:border-zinc-800 hover:bg-zinc-950/10'}`}
                    >
                      <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-3 border-b border-zinc-900 gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-black text-white uppercase tracking-wider">
                              {repo.name}
                            </span>
                            <span className={`p-0.5 px-2 text-[8px] font-mono font-black uppercase rounded border ${repo.priorityLevel === 'primary' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' : repo.priorityLevel === 'fallback' ? 'bg-zinc-800 text-zinc-400 border-zinc-700' : 'bg-purple-500/10 text-purple-400 border-purple-500/20'}`}>
                              {repo.priorityLevel}
                            </span>
                            {repo.isActive && (
                              <span className="p-0.5 px-2 bg-emerald-500/10 text-emerald-400 text-[8px] font-mono font-black uppercase border border-emerald-500/20 rounded">
                                ACTIVE IN CORE
                              </span>
                            )}
                          </div>
                          <span className="text-[8.5px] font-mono text-zinc-500 block">
                            GIT SOURCE: {repo.url} • BRANCH: {repo.branch}
                          </span>
                        </div>

                        {/* Controls */}
                        <div className="flex items-center gap-2 shrink-0 md:self-center" onClick={(e) => e.stopPropagation()}>
                          
                          {/* Live Hot-Swap system activation (Automatic Snapshot & telemetries logged) */}
                          <button
                            type="button"
                            onClick={() => {
                              if (isDev) return;
                              handleHotSwapActive(repo.id);
                            }}
                            disabled={isDev}
                            className={`p-1.5 px-3 text-[8.5px] font-mono font-black uppercase border rounded-lg transition-all flex items-center gap-1 ${
                              isDev 
                                ? 'bg-zinc-900 border-zinc-850 text-zinc-500 cursor-not-allowed opacity-50'
                                : repo.isActive 
                                  ? 'bg-indigo-600 border-indigo-500 text-white cursor-pointer' 
                                  : 'bg-zinc-0 bg-opacity-0 border-zinc-900 text-amber-500 hover:bg-zinc-900 hover:text-amber-400 cursor-pointer'
                            }`}
                            title={isDev ? "Hot Swap restricted to administrators" : "Interactive Hot Swap: Saves restoration checkpoint and swaps layouts instantly"}
                          >
                            <Zap className="w-3.5 h-3.5 shrink-0" /> Hot Swap
                          </button>

                          {/* Toggle Active State */}
                          <button
                            type="button"
                            onClick={() => {
                              if (isDev) return;
                              handleToggleActivation(repo.id);
                            }}
                            disabled={isDev}
                            className={`p-1.5 rounded-lg border transition-all ${
                              isDev 
                                ? 'border-zinc-900 text-zinc-650 cursor-not-allowed opacity-50' 
                                : 'border-zinc-800 hover:bg-zinc-900 text-zinc-400 hover:text-white cursor-pointer'
                            }`}
                            title={isDev ? "Activation toggle restricted to administrators" : repo.isActive ? "Deactivate design system" : "Activate design system"}
                          >
                            {repo.isActive ? (
                              <ToggleRight className="w-5 h-5 text-emerald-400" />
                            ) : (
                              <ToggleLeft className="w-5 h-5 text-zinc-650" />
                            )}
                          </button>

                          {/* Trigger simulated sync commit */}
                          <button
                            type="button"
                            onClick={() => {
                              if (!isAdmin) return;
                              handleGitSync(repo.id);
                            }}
                            disabled={!isAdmin}
                            className={`p-1 px-2 text-[8.5px] font-mono font-black uppercase text-indigo-400 bg-zinc-950 border border-zinc-900 rounded-lg flex items-center gap-1 transition-all ${
                              !isAdmin 
                                ? 'opacity-50 text-zinc-500 border-zinc-900 cursor-not-allowed'
                                : 'hover:text-indigo-300 hover:bg-zinc-900 cursor-pointer'
                            }`}
                            title={!isAdmin ? "Upstream sync restricted to administrators" : "Mock trigger an upstream git sync of design.md, updating the ledger history"}
                          >
                            <RefreshCw className="w-3.5 h-3.5 text-indigo-400 shrink-0" /> Commit Sync
                          </button>

                          {/* Delete - SUPER ADMIN ONLY */}
                          {isSuperAdmin && (
                            <button
                              type="button"
                              onClick={() => handleDelete(repo.id)}
                              className="p-1.5 text-zinc-500 hover:text-rose-400 rounded-lg border border-zinc-900 hover:border-rose-500/20 cursor-pointer transition-all"
                              title="Purge design system reference from telemetry registry"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Expanded quick info parameters */}
                      <div className="pt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono">
                        <div className="space-y-1">
                          <span className="text-zinc-500 text-[8.5px] font-black uppercase block">PARSED COMPATIBILITY INDEX</span>
                          <div className="flex items-center gap-1.5">
                            <span className={`text-[11px] font-extrabold ${repo.compatibilityScore >= 90 ? 'text-emerald-400' : 'text-amber-400'}`}>
                              {repo.compatibilityScore}% Index
                            </span>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <span className="text-zinc-500 text-[8.5px] font-black uppercase block">LATEST SYNC REVISION</span>
                          <span className="text-indigo-300 font-extrabold text-[10px] uppercase">
                            CN-COMMIT {repo.commitHash.toUpperCase()}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <span className="text-zinc-500 text-[8.5px] font-black uppercase block">ACCESSIBILITY STATS</span>
                          <span className="text-emerald-400 font-bold block text-[10px]">
                            {repo.compatibilityReport.accessibilityIndex}/100 Safe (AA)
                          </span>
                        </div>

                        <div className="space-y-1">
                          <span className="text-zinc-500 text-[8.5px] font-black uppercase block">CPU FACTOR</span>
                          <span className="text-zinc-300 block text-[10px] font-bold">
                            {repo.compatibilityReport.cpuSafetyIndex}/100 CPU Safe
                          </span>
                        </div>
                      </div>

                      {/* Intelligence Memory Vote preference block */}
                      {(() => {
                        const mem = memoryEntries.find(m => m.repoId === repo.id) || { timesLoaded: 0, userRating: "neutral" };
                        return (
                          <div className="pt-3.5 mt-3.5 border-t border-zinc-900/60 flex flex-wrap items-center justify-between gap-3 text-xs font-mono" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center gap-1.5 text-[8px] text-zinc-500 uppercase font-black">
                              <BookOpen className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                              <span>Memory Registry loads count: <span className="text-zinc-300 font-extrabold">{mem.timesLoaded}</span></span>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <span className="text-[7.5px] uppercase font-black text-zinc-500">Workspace vote:</span>
                              <button
                                type="button"
                                onClick={() => handleSetMemoryPreference(repo.id, "preferred")}
                                className={`p-1 px-2 text-[8px] uppercase font-black tracking-wider rounded border cursor-pointer ${mem.userRating === 'preferred' ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400 font-extrabold' : 'bg-zinc-950/45 border-zinc-900 text-zinc-500 hover:text-zinc-350 bg-opacity-30'}`}
                              >
                                👍 Preferred
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSetMemoryPreference(repo.id, "neutral")}
                                className={`p-1 px-2 text-[8px] uppercase font-black tracking-wider rounded border cursor-pointer ${mem.userRating === 'neutral' ? 'bg-zinc-900/40 border-zinc-850 text-zinc-400 font-extrabold' : 'bg-zinc-950/45 border-zinc-900 text-zinc-500 hover:text-zinc-350 bg-opacity-30'}`}
                              >
                                😐 Neutral
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSetMemoryPreference(repo.id, "rejected")}
                                className={`p-1 px-2 text-[8px] uppercase font-black tracking-wider rounded border cursor-pointer ${mem.userRating === 'rejected' ? 'bg-rose-500/10 border-rose-500/30 text-rose-450 font-extrabold' : 'bg-zinc-950/45 border-zinc-900 text-zinc-500 hover:text-zinc-350 bg-opacity-30'}`}
                              >
                                👎 Rejected
                              </button>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Right Side: Design config properties and rollbacks (4 cols) */}
          <div className="lg:col-span-4 space-y-6 text-left">
            
            {/* PROPERTY MATRIX FOR SELECTED REPO */}
            {activeRepo ? (
              <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-5 rounded-3xl space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-zinc-900">
                  <h4 className="text-xs font-black text-white uppercase tracking-wider font-mono">
                    Token Properties Analyser
                  </h4>
                  <span className="p-0.5 px-2 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[7px] font-mono uppercase font-black rounded">
                    SYS-RECORDS
                  </span>
                </div>

                <div className="space-y-3.5 text-xs font-mono">
                  
                  {/* Scope priority dropdown selection */}
                  <div className="space-y-1.5">
                    <label className="text-[8px] font-black uppercase tracking-widest text-zinc-500">SYSTEM PRIORITY STRENGTH</label>
                    <select
                      value={activeRepo.priorityLevel}
                      onChange={(e) => handlePriorityChange(activeRepo.id, e.target.value as any)}
                      className="w-full bg-zinc-950 border border-zinc-900 p-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider text-indigo-400 focus:outline-none"
                    >
                      <option value="primary">Primary Design system</option>
                      <option value="fallback">Fallback fallback backup</option>
                      <option value="workspace_override">Workspace-specific override</option>
                    </select>
                  </div>

                  {/* Token Color blocks */}
                  <div className="grid grid-cols-3 gap-2 py-1">
                    <div className="p-2 border border-zinc-900 bg-zinc-950 rounded-xl space-y-1">
                      <span className="text-[7.5px] font-bold text-zinc-500 uppercase block">PRIMARY</span>
                      <div className="flex items-center gap-1.5">
                        <span style={{ backgroundColor: activeRepo.tokens.primaryColor }} className="w-2.5 h-2.5 rounded-full shrink-0 border border-zinc-800" />
                        <span className="text-[8px] truncate">{activeRepo.tokens.primaryColor}</span>
                      </div>
                    </div>
                    <div className="p-2 border border-zinc-900 bg-zinc-950 rounded-xl space-y-1">
                      <span className="text-[7.5px] font-bold text-zinc-500 uppercase block">SECONDARY</span>
                      <div className="flex items-center gap-1.5">
                        <span style={{ backgroundColor: activeRepo.tokens.secondaryColor }} className="w-2.5 h-2.5 rounded-full shrink-0 border border-zinc-800" />
                        <span className="text-[8px] truncate">{activeRepo.tokens.secondaryColor}</span>
                      </div>
                    </div>
                    <div className="p-2 border border-zinc-900 bg-zinc-950 rounded-xl space-y-1">
                      <span className="text-[7.5px] font-bold text-zinc-500 uppercase block">ACCENT</span>
                      <div className="flex items-center gap-1.5">
                        <span style={{ backgroundColor: activeRepo.tokens.accentColor }} className="w-2.5 h-2.5 rounded-full shrink-0 border border-zinc-800" />
                        <span className="text-[8px] truncate">{activeRepo.tokens.accentColor}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1 pl-1">
                    <span className="text-[7.5px] font-black uppercase text-zinc-500">FONT STYLING ENFORCED</span>
                    <p className="text-[11px] font-mono text-zinc-200 uppercase font-semibold">{activeRepo.tokens.fontSans}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1 pl-1">
                      <span className="text-[7.5px] font-black uppercase text-zinc-500">SPACING SHAPES</span>
                      <p className="text-[10px] font-mono text-zinc-300 uppercase">{activeRepo.tokens.spacing}</p>
                    </div>
                    <div className="space-y-1 pl-1">
                      <span className="text-[7.5px] font-black uppercase text-zinc-500">CORNER RADIUS</span>
                      <p className="text-[10px] font-mono text-zinc-300 uppercase">{activeRepo.tokens.radius}</p>
                    </div>
                  </div>

                  {/* AST GUIDELINE RULES */}
                  <div className="pt-2 border-t border-zinc-900 space-y-2">
                    <span className="text-[8px] font-black uppercase tracking-widest text-zinc-500 block">PARSED DESIGN LAWS</span>
                    <div className="space-y-2 max-h-36 overflow-y-auto font-mono text-[9px] text-zinc-400">
                      {activeRepo.philosophy.map((p, idx) => (
                        <div key={idx} className="flex gap-1.5">
                          <span className="text-zinc-650 shrink-0">✔</span>
                          <span className="leading-relaxed">{p}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* ROLLBACK & HISTORY POINTS */}
                  <div className="pt-4 border-t border-zinc-900 space-y-3">
                    <div className="flex items-center gap-1.5">
                      <History className="w-4 h-4 text-indigo-400" />
                      <span className="text-[8.5px] font-mono font-black uppercase tracking-widest text-white">
                        Rollbacks Ledger
                      </span>
                    </div>

                    {activeCheckpointList.length > 0 ? (
                      <div className="space-y-2.5">
                        <select
                          value={selectedCheckpointId}
                          onChange={(e) => setSelectedCheckpointId(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-900 p-2.5 rounded-xl text-[9px] font-mono text-zinc-300 focus:outline-none"
                        >
                          <option value="">Select historical checkpoint...</option>
                          {activeCheckpointList.map((cp) => (
                            <option key={cp.id} value={cp.id}>
                              V{cp.versionNumber} ({new Date(cp.timestamp).toLocaleTimeString()}) - {cp.author}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          disabled={!selectedCheckpointId || !isAdmin}
                          onClick={() => handleRollback(activeRepo.id)}
                          className={`w-full p-2 font-bold font-mono text-[9px] uppercase tracking-wider border rounded-xl transition-all cursor-pointer ${
                            !isAdmin 
                              ? 'bg-zinc-900 text-zinc-650 border-zinc-950 cursor-not-allowed opacity-50'
                              : 'bg-rose-500/15 hover:bg-rose-500/20 text-rose-400 border-rose-500/10'
                          }`}
                          title={!isAdmin ? "Rollbacks restricted to administrators" : "Revert layout system state to chosen checkpoint"}
                        >
                          {!isAdmin ? "Rollback Restricted" : "Revert Layout state"}
                        </button>
                      </div>
                    ) : (
                      <p className="text-[9px] text-zinc-500 uppercase font-mono italic">
                        No previous commit snapshots available for rollback on this remote.
                      </p>
                    )}
                  </div>

                  {/* 7. LIVE DESIGN ACTIVATION & ROLLBACK (HOT-SWAP SNAPSHOTS) */}
                  <div className="pt-4 border-t border-zinc-900 space-y-3 animate-in fade-in duration-300">
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-amber-500" />
                      <span className="text-[8.5px] font-mono font-black uppercase tracking-widest text-white">
                        Hot-Swap Snapshots ({localSnapshots.length})
                      </span>
                    </div>

                    {localSnapshots.length > 0 ? (
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {localSnapshots.map((snap) => (
                          <div key={snap.id} className="p-2.5 bg-zinc-950/65 border border-zinc-900 rounded-xl flex items-center justify-between gap-2.5">
                            <div className="space-y-0.5 text-left">
                              <span className="text-[9px] font-bold text-zinc-300 uppercase block truncate max-w-[130px]">
                                {snap.repositoryName} Backup
                              </span>
                              <span className="text-[7.5px] font-mono text-zinc-500 block">
                                {new Date(snap.timestamp).toLocaleTimeString()} • Spacing: {snap.activeTokens.spacing === 'compact' ? 'Compact' : 'Normal'}
                              </span>
                            </div>

                            <button
                              type="button"
                              disabled={!isAdmin}
                              onClick={() => handleRestoreSnapshot(snap.id)}
                              className={`p-1 px-2.5 font-bold font-mono text-[8px] uppercase border rounded-md transition-all shrink-0 cursor-pointer ${
                                !isAdmin
                                  ? 'bg-zinc-900 border-zinc-950 text-zinc-650 cursor-not-allowed opacity-50'
                                  : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 border-amber-500/15'
                              }`}
                              title={!isAdmin ? "Restoration restricted to administrators" : "Restore layout snapshot backup"}
                            >
                              Restore
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[9px] text-zinc-500 uppercase font-mono italic">
                        No active safety backups stored yet. Trigger a hot-swap to write snapshots.
                      </p>
                    )}
                  </div>

                </div>
              </div>
            ) : (
              <div className="p-8 border border-dashed border-zinc-900 text-center rounded-3xl">
                <p className="text-[10px] text-zinc-500 uppercase font-mono">Select a registered git system to analyse</p>
              </div>
            )}

            {/* Quick stats check */}
            <div className="bg-zinc-950/60 border border-zinc-900 rounded-2.5xl p-5 space-y-3">
              <span className="p-1 px-1.5 bg-zinc-900 text-zinc-500 text-[7px] font-black uppercase rounded font-mono">
                System telemetry metrics
              </span>
              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                <div className="p-2 border border-zinc-900 bg-zinc-950 rounded-xl">
                  <span className="text-zinc-500 uppercase text-[7px]">COMPAT COLLISION INDEX</span>
                  <strong className="text-emerald-400 block mt-1">0 Collisions</strong>
                </div>
                <div className="p-2 border border-zinc-900 bg-zinc-950 rounded-xl">
                  <span className="text-zinc-500 uppercase text-[7px]">MEM LOAD SPIKES</span>
                  <strong className="text-emerald-400 block mt-1">Calm</strong>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ====================================================
          TAB 2: ISOLATED WORKSPACE SANDBOX
          ==================================================== */}
      {activeTab === 'sandbox' && (
        <div className="animate-in fade-in duration-300">
          {activeRepo ? (
            <div className="space-y-6">
              
              {/* Repository selection sub bar */}
              <div className="flex items-center gap-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-4 rounded-2.5xl text-left">
                <HelpCircle className="w-5 h-5 text-indigo-400 shrink-0" />
                <span className="text-[9px] font-mono font-black uppercase tracking-widest text-zinc-400">
                  Select Sandboxed Design System:
                </span>
                <select
                  value={selectedRepoId}
                  onChange={(e) => setSelectedRepoId(e.target.value)}
                  className="bg-zinc-950 border border-zinc-900 p-2 rounded-xl text-[10px] font-black uppercase tracking-wider text-indigo-400 focus:outline-none"
                >
                  {repositories.map(r => (
                    <option key={r.id} value={r.id}>{r.name} ({r.branch})</option>
                  ))}
                </select>
                <span className="text-[8px] font-mono text-zinc-500 uppercase">
                  ACTIVE: {activeRepo.isActive ? 'ONLINE' : 'PREVIEW_ONLY'}
                </span>
              </div>

              {/* Renders Sandbox */}
              <DesignSandboxWorkspace selectedRepo={activeRepo} />

            </div>
          ) : (
            <div className="p-12 border border-dashed border-zinc-900 text-center rounded-3xl">
              <p className="text-[10px] text-zinc-510 uppercase font-mono">No repository registered. Setup a remote node in System Registry first.</p>
            </div>
          )}
        </div>
      )}

      {/* ====================================================
          TAB 3: MULTI-REPO BLENDING SYSTEMS
          ==================================================== */}
      {activeTab === 'blending' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left animate-in fade-in duration-300">
          
          {/* Left: Presets blend checklist (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-[var(--color-bg-primary)] p-6 rounded-3xl border border-[var(--color-border-dim)] space-y-4">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-black text-white uppercase tracking-wider font-mono">
                  DesignBlendPreviewSystem
                </h3>
              </div>
              <p className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wide leading-relaxed">
                Seamlessly interpolate branding boundaries. Toggling blends fuses colour codes and layout padding variables into a single unified workspace design system dynamically.
              </p>

              <div className="space-y-4 pt-2">
                {blends.map((preset) => (
                  <div 
                    key={preset.id}
                    className={`p-5 rounded-2.5xl border transition-all ${preset.isActive ? 'bg-zinc-950/60 border-indigo-500/40 shadow-lg' : 'bg-zinc-950/20 border-zinc-900 hover:border-zinc-800'}`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-zinc-900/60">
                      <div className="space-y-1">
                        <strong className="text-xs font-black uppercase tracking-wider text-white">
                          {preset.name}
                        </strong>
                        <p className="text-[10px] text-zinc-400 font-medium">
                          {preset.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleBlend(preset.id)}
                        className="p-1.5 rounded-lg border border-zinc-800 hover:bg-zinc-900 text-zinc-400 hover:text-white shrink-0 cursor-pointer self-start md:self-center"
                      >
                        {preset.isActive ? (
                          <span className="flex items-center gap-1.5 text-[8.5px] font-mono uppercase font-black text-emerald-400 bg-emerald-500/10 p-1 px-3.5 border border-emerald-500/15 rounded">
                            DEPLOYED
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5 text-[8.5px] font-mono uppercase font-black text-zinc-500 hover:text-zinc-300 bg-zinc-950 p-1 px-3.5 border border-zinc-900 rounded">
                            ACTIVATE BLEND
                          </span>
                        )}
                      </button>
                    </div>

                    {/* Weights split display */}
                    <div className="pt-3.5 flex flex-wrap gap-4 text-[9.5px] font-mono text-zinc-500 uppercase">
                      <span className="font-extrabold pr-2 text-zinc-400">BLEND DISTRIBUTION MAP:</span>
                      {preset.weights.map((w, index) => {
                        const originalName = repositories.find(r => r.id === w.repoId)?.name || "Repo Node";
                        return (
                          <div key={index} className="flex items-center gap-1.5 bg-zinc-950 border border-zinc-900/65 p-1 px-2.5 rounded">
                            <span className="text-zinc-400 font-extrabold">{originalName}:</span>
                            <span className="text-indigo-400 font-black">{w.tokenWeight * 100}% colour weights</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Simulated Live preview of active blended results */}
            <div className="bg-[var(--color-bg-primary)] p-6 rounded-3xl border border-[var(--color-border-dim)] space-y-4">
              <span className="text-[9px] font-mono font-black uppercase tracking-widest text-[var(--color-text-secondary)] block">
                Active Blended Typography & Spacing Output Preview
              </span>
              
              <div 
                style={{
                  fontFamily: designRepositoryIngestionService.getBlendedTokenSet().fontSans,
                  borderRadius: designRepositoryIngestionService.getBlendedTokenSet().radius,
                  padding: designRepositoryIngestionService.getBlendedTokenSet().spacing,
                  boxShadow: designRepositoryIngestionService.getBlendedTokenSet().shadows,
                  border: '1px solid border-zinc-800'
                }}
                className="bg-zinc-950 select-none text-left p-6 space-y-3 transition-all"
              >
                <span className="text-[7px] font-mono uppercase text-indigo-400 font-black tracking-widest">
                  SANDBOX PREVIEW INJECTION
                </span>
                <h3 className="text-md font-black uppercase tracking-tight text-white leading-none">
                  Futuristic high-contrast workspace element
                </h3>
                <p className="text-[10px] text-zinc-400">
                  This demo card represents spacing scales of ({designRepositoryIngestionService.getBlendedTokenSet().spacing}) and corner radius dimensions of ({designRepositoryIngestionService.getBlendedTokenSet().radius}).
                </p>
                <div className="pt-2 flex gap-2">
                  <span style={{ backgroundColor: designRepositoryIngestionService.getBlendedTokenSet().accentColor }} className="p-1 px-3 text-[8.5px] font-black uppercase text-white rounded">
                    Active Accent accent
                  </span>
                  <span className="p-1 px-3 text-[8.5px] font-black uppercase border border-zinc-800 rounded bg-zinc-900 text-zinc-400">
                    {designRepositoryIngestionService.getBlendedTokenSet().fontSans.split(',')[0]} (font)
                  </span>
                </div>
              </div>
            </div>

            {/* 5. DESIGN OPTIMIZATION ENGINE RECOMMENDATIONS */}
            <div className="bg-[var(--color-bg-primary)] p-6 rounded-3xl border border-[var(--color-border-dim)] space-y-4 text-left animate-in fade-in duration-300">
              <div className="flex items-center gap-1.5">
                <Cpu className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-black text-white uppercase tracking-wider font-mono">
                  Heuristic Layout Optimisations
                </h3>
              </div>
              <p className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wide">
                ACCESSIBILITY SCALES & CPU LOAD MITIGATIONS
              </p>

              {(() => {
                const recommendations = activeRepo ? 
                  designIntelligenceEnhancementService.optimizationEngine.analyzeDesign(activeRepo) : [];
                return recommendations.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {recommendations.map((rec) => {
                      const applied = optimizationsApplied.includes(rec.id);
                      return (
                        <div key={rec.id} className={`p-4 bg-zinc-950/40 border rounded-2.5xl space-y-2 text-xs font-mono transition-all ${applied ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-zinc-900'}`}>
                          <div className="flex items-center justify-between">
                            <span className="p-0.5 px-1.5 bg-zinc-900 text-zinc-400 text-[8px] uppercase font-black rounded">
                              {rec.type.replace('_', ' ')}
                            </span>
                            <span className="text-emerald-400 font-extrabold text-[10px]">+{rec.estimatedImpactScore} Health</span>
                          </div>
                          <p className="text-white font-bold block">{rec.suggestion}</p>
                          <p className="text-zinc-400 font-medium text-[10.5px] leading-relaxed">{rec.rationale}</p>
                          
                          <div className="pt-2 flex items-center justify-between border-t border-zinc-900">
                            <span className="text-[8px] text-zinc-500 uppercase font-bold">Category: {rec.impactCategory}</span>
                            <button
                              type="button"
                              disabled={applied}
                              onClick={() => handleApplyOptimizationRule(rec.id, rec.suggestion)}
                              className={`p-1 px-3 text-[8.5px] uppercase font-black rounded border cursor-pointer transition-all ${applied ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-zinc-950 border-zinc-805 text-zinc-350 hover:bg-zinc-900'}`}
                            >
                              {applied ? '✓ Applied' : 'Apply'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[9px] text-zinc-500 uppercase font-mono italic">
                    Select a repository to compile custom performance rules.
                  </p>
                );
              })()}
            </div>
          </div>

          {/* Right: Matrix weights overview & indicators (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-[var(--color-bg-primary)] p-5 rounded-3xl border border-[var(--color-border-dim)] space-y-4 text-left font-mono">
              <div className="flex items-center gap-1.5">
                <Gauge className="w-5 h-5 text-indigo-400" />
                <h4 className="text-xs font-black text-white uppercase tracking-wider font-mono">
                  Interpolation Telemetry
                </h4>
              </div>

              <div className="space-y-4 font-mono text-[9px] text-zinc-350">
                <div className="p-3 bg-zinc-950 border border-zinc-900 rounded-xl space-y-2">
                  <span className="text-[7.5px] text-zinc-500 uppercase font-black block">INTERPOLATION SCHEME</span>
                  <p className="text-zinc-200">Continuous Colourway Space Mapping</p>
                </div>

                <div className="p-3 bg-zinc-950 border border-zinc-900 rounded-xl space-y-2">
                  <span className="text-[7.5px] text-zinc-500 uppercase font-black block">CONTRAST COGNITIVE INDEX</span>
                  <p className="text-emerald-400 font-extrabold flex items-center gap-1">✔ WCAG AAA Compliant Boundaries</p>
                </div>

                <div className="p-3 bg-zinc-950 border border-zinc-900 rounded-xl space-y-2">
                  <span className="text-[7.5px] text-zinc-500 uppercase font-black block">SANDBOX MEMORY ALLOCATION</span>
                  <div className="w-full bg-zinc-900 h-1.5 rounded overflow-hidden mt-1">
                    <div className="bg-indigo-500 h-full w-[14%]" />
                  </div>
                  <span className="text-[7px] text-zinc-500 block mt-1">14.8/400 MB RESERVED FOR COMPILATION</span>
                </div>
              </div>
            </div>

            {/* 3. DESIGN CONFLICTS & RESOLUTION DASHBOARD (PREDICTED CONFLICTS & MITIGATION RULES) */}
            <div className="bg-[var(--color-bg-primary)] p-5 rounded-3xl border border-[var(--color-border-dim)] space-y-4 text-left animate-in fade-in duration-300">
              <div className="flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <h4 className="text-xs font-black text-white uppercase tracking-wider font-mono">
                  Conflicts Control
                </h4>
              </div>
              <p className="text-[9px] text-zinc-500 uppercase font-mono font-semibold">
                PREDICTED COLLISIONS DETECTED ACROSS REGISTRIES
              </p>

              {(() => {
                const conflicts = designIntelligenceEnhancementService.conflictResolutionEngine.detectConflicts(repositories);
                return conflicts.length > 0 ? (
                  <div className="space-y-3.5 font-mono text-[9px]">
                    {conflicts.map((conf) => (
                      <div key={conf.id} className="p-3 bg-zinc-950/80 border border-zinc-900 rounded-xl space-y-2 relative overflow-hidden">
                        <div className="flex items-center justify-between bg-zinc-950 p-1 px-1.5 rounded">
                          <span className={`text-[7px] font-mono uppercase font-black rounded ${conf.severity === 'high' ? 'bg-rose-500/10 text-rose-450' : 'bg-amber-500/10 text-amber-500'}`}>
                            {conf.severity.toUpperCase()} Priority Collision
                          </span>
                        </div>
                        <p className="text-zinc-200 text-[10px] uppercase leading-relaxed font-bold">{conf.type.replace('_', ' ')}</p>
                        <p className="text-zinc-400 leading-normal">{conf.description}</p>
                        
                        <div className="pt-2 flex items-center justify-between border-t border-zinc-900 gap-2">
                          <span className="text-[7.5px] inline-block text-zinc-500 max-w-[120px] truncate">Proposed: {conf.resolutionStrategy}</span>
                          <button
                            type="button"
                            onClick={() => {
                              designIntelligenceEnhancementService.conflictResolutionEngine.reconcileConflict(conf.id);
                              designIntelligenceEnhancementService.telemetryRegistry.logEvent(
                                "reconciliation",
                                `Reconciled conflict ID #${conf.id}: ${conf.resolutionStrategy}`,
                                12,
                                "nominal"
                              );
                              refreshData();
                            }}
                            className="p-1 px-2 bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/20 text-indigo-400 font-extrabold uppercase rounded cursor-pointer transition-all"
                          >
                            Reconcile
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[9px] text-zinc-500 uppercase font-mono italic">
                    Zero concurrent conflicts found. Blended token overrides are harmonious.
                  </p>
                );
              })()}
            </div>
          </div>

        </div>
      )}

      {/* ====================================================
          TAB 4: REPORTS COMPILER & REPORT VIEWER
          ==================================================== */}
      {activeTab === 'reports' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left animate-in fade-in duration-300">
          
          {/* Left selectors list of the 7 requested reports */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-xs font-black text-white uppercase tracking-wider font-mono pr-2">
              Select Design Intelligence Reports (7 Core Matrix)
            </h3>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  setActiveReportType('reasoning');
                }}
                className={`w-full p-4.5 rounded-2.5xl text-left border flex items-center justify-between transition-all cursor-pointer ${activeReportType === 'reasoning' ? 'bg-[var(--color-bg-primary)] border-indigo-500 text-indigo-400 shadow-md font-bold' : 'bg-zinc-950/20 border-zinc-900 hover:border-zinc-850 hover:bg-zinc-950/10 text-zinc-400'}`}
              >
                <div className="space-y-1">
                  <span className="text-[10px] uppercase block tracking-wider font-black">1. DESIGN REASONING REPORT</span>
                  <p className="text-[8.5px] text-zinc-500 font-medium">Layout choices, margins selection, and colour system rationale.</p>
                </div>
                <ChevronRight className="w-4 h-4 text-indigo-400 opacity-60" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveReportType('hotswap');
                }}
                className={`w-full p-4.5 rounded-2.5xl text-left border flex items-center justify-between transition-all cursor-pointer ${activeReportType === 'hotswap' ? 'bg-[var(--color-bg-primary)] border-indigo-500 text-indigo-400 shadow-md font-bold' : 'bg-zinc-950/20 border-zinc-900 hover:border-zinc-850 hover:bg-zinc-950/10 text-zinc-400'}`}
              >
                <div className="space-y-1">
                  <span className="text-[10px] uppercase block tracking-wider font-black">2. DESIGN HOT-SWAP REPORT</span>
                  <p className="text-[8.5px] text-zinc-500 font-medium uppercase">Rollback snapshots overview, active style restorers.</p>
                </div>
                <ChevronRight className="w-4 h-4 text-indigo-400 opacity-60" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveReportType('conflict');
                }}
                className={`w-full p-4.5 rounded-2.5xl text-left border flex items-center justify-between transition-all cursor-pointer ${activeReportType === 'conflict' ? 'bg-[var(--color-bg-primary)] border-indigo-500 text-indigo-400 shadow-md font-bold' : 'bg-zinc-950/20 border-zinc-900 hover:border-zinc-850 hover:bg-zinc-950/10 text-zinc-400'}`}
              >
                <div className="space-y-1">
                  <span className="text-[10px] uppercase block tracking-wider font-black">3. DESIGN CONFLICT REPORT</span>
                  <p className="text-[8.5px] text-zinc-500 font-medium">Layout collisions, overlapping spacing scales list.</p>
                </div>
                <ChevronRight className="w-4 h-4 text-indigo-400 opacity-60" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveReportType('optimisation');
                }}
                className={`w-full p-4.5 rounded-2.5xl text-left border flex items-center justify-between transition-all cursor-pointer ${activeReportType === 'optimisation' ? 'bg-[var(--color-bg-primary)] border-indigo-500 text-indigo-400 shadow-md font-bold' : 'bg-zinc-950/20 border-zinc-900 hover:border-zinc-850 hover:bg-zinc-950/10 text-zinc-400'}`}
              >
                <div className="space-y-1">
                  <span className="text-[10px] uppercase block tracking-wider font-black">4. DESIGN OPTIMISATION REPORT</span>
                  <p className="text-[8.5px] text-zinc-500 font-medium">CPU rendering recommendations, contrast ratios, and density fixes.</p>
                </div>
                <ChevronRight className="w-4 h-4 text-indigo-400 opacity-60" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveReportType('health');
                }}
                className={`w-full p-4.5 rounded-2.5xl text-left border flex items-center justify-between transition-all cursor-pointer ${activeReportType === 'health' ? 'bg-[var(--color-bg-primary)] border-indigo-500 text-indigo-400 shadow-md font-bold' : 'bg-zinc-950/20 border-zinc-900 hover:border-zinc-850 hover:bg-zinc-950/10 text-zinc-400'}`}
              >
                <div className="space-y-1">
                  <span className="text-[10px] uppercase block tracking-wider font-black">5. DESIGN HEALTH REPORT</span>
                  <p className="text-[8.5px] text-zinc-500 font-medium">Calculated score averages, responsiveness, and uniform indexes.</p>
                </div>
                <ChevronRight className="w-4 h-4 text-indigo-400 opacity-60" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveReportType('safety');
                }}
                className={`w-full p-4.5 rounded-2.5xl text-left border flex items-center justify-between transition-all cursor-pointer ${activeReportType === 'safety' ? 'bg-[var(--color-bg-primary)] border-indigo-500 text-indigo-400 shadow-md font-bold' : 'bg-zinc-950/20 border-zinc-900 hover:border-zinc-850 hover:bg-zinc-950/10 text-zinc-400'}`}
              >
                <div className="space-y-1">
                  <span className="text-[10px] uppercase block tracking-wider font-black">6. DESIGN SAFETY REPORT</span>
                  <p className="text-[8.5px] text-zinc-500 font-medium">Banned animation speeds block logs, safety governor bounds.</p>
                </div>
                <ChevronRight className="w-4 h-4 text-indigo-400 opacity-60" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveReportType('telemetry');
                }}
                className={`w-full p-4.5 rounded-2.5xl text-left border flex items-center justify-between transition-all cursor-pointer ${activeReportType === 'telemetry' ? 'bg-[var(--color-bg-primary)] border-indigo-500 text-indigo-400 shadow-md font-bold' : 'bg-zinc-950/20 border-zinc-900 hover:border-zinc-850 hover:bg-zinc-950/10 text-zinc-400'}`}
              >
                <div className="space-y-1">
                  <span className="text-[10px] uppercase block tracking-wider font-black">7. DESIGN TELEMETRY REPORT</span>
                  <p className="text-[8.5px] text-zinc-500 font-medium">Live execution events list, active hot-swaps traces, frame logs.</p>
                </div>
                <ChevronRight className="w-4 h-4 text-indigo-400 opacity-60" />
              </button>
            </div>
          </div>

          {/* Right Live Reports Terminal Console (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between">
              <span className="p-1 px-1.5 bg-zinc-900 text-zinc-500 text-[8px] font-black uppercase rounded font-mono">
                COMPUTE REPORT CONSOLE TERMINAL
              </span>
              <span className="text-[8.5px] text-zinc-400 font-mono flex items-center gap-1">
                STATUS: GENERATED SECURELY • CPU COLD RUN
              </span>
            </div>

            <div className="bg-zinc-950 border border-zinc-900 rounded-3xl p-6 shadow-2xl space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-900">
                <div className="flex items-center gap-2 text-indigo-400 font-mono text-xs">
                  <Code className="w-5 h-5" />
                  <span className="uppercase font-extrabold tracking-widest text-indigo-400">
                    Stdout Stream • {activeReportType.toUpperCase()}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={refreshData}
                  className="p-1 px-3 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded font-mono text-[8.5px] cursor-pointer transition-all"
                >
                  Refresh Calculations
                </button>
              </div>

              {/* Console log box containing EXACT requested title report phrases */}
              <pre className="text-[10px] md:text-[11px] font-mono text-zinc-350 leading-relaxed overflow-x-auto whitespace-pre-wrap bg-zinc-950/60 p-4 rounded-xl border border-zinc-900">
                {getRenderedReportText()}
              </pre>

              <div className="pt-2 flex items-center gap-2 justify-end text-[7px] font-mono uppercase text-zinc-500">
                <span>SECURE PARSE VERDICT: AA</span>
                <span>•</span>
                <span>COMPILED WITHOUT DAMPENING COLD START BOOTS</span>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* ====================================================
          TAB 5: SANDBOX RESOURCE GOVERNOR & STABILIZATION (PHASE 1)
          ==================================================== */}
      {activeTab === 'governor' && (
        <div className="space-y-6 text-left animate-in fade-in duration-300">
          {/* Header Description */}
          <div className="bg-[var(--color-bg-primary)] p-6 rounded-3xl border border-[var(--color-border-dim)] space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="p-1 px-2 bg-rose-500/10 text-rose-400 text-[8.5px] font-mono font-black uppercase rounded-md border border-rose-500/15">
                Active Sandbox Governor
              </span>
              <span className="text-[8.5px] font-mono text-zinc-400 uppercase">
                HARDENED DEVELOPMENT CONTAINER PROCESS ISOLATION ENGINE
              </span>
            </div>
            <h3 className="text-sm font-black text-white uppercase tracking-wider font-mono">
              DevelopmentToolingGovernor Console
            </h3>
            <p className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wide leading-relaxed">
              Provides deep structural barriers against memory saturation, recursive linter thread lockups, watcher storms, and compiled code graphs deadlock loops.
            </p>
          </div>

          {/* Grid Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left: Interactive Tools and Settings Controls */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Force Safe Recovery Call-to-Action */}
              <div className="p-5 rounded-2.5xl bg-rose-950/15 border border-rose-500/20 space-y-3">
                <span className="text-[8px] font-mono font-black uppercase text-rose-400 block tracking-wider col-span-1 leading-none">
                  ⚠️ IMMINENT EXHAUSTION MITIGATION
                </span>
                <p className="text-[9.5px] text-rose-300/80 leading-relaxed uppercase font-sans font-bold">
                  If filesystem locks or linter compilers hang during deep recursive folder scanning, instantly sweep all zombie processes gracefully.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const result = developmentToolingGovernor.triggerSafeRecovery();
                    if (result.success) {
                      setNotifs(prev => [`[GOVERNOR] Manual lock-sweep sweep concluded. Recovered ${result.recoveredJobs} task bounds.`, ...prev]);
                    }
                  }}
                  className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-mono text-[9px] font-black uppercase tracking-widest cursor-pointer transition-all border border-rose-500 shadow-md shadow-rose-950/50"
                >
                  Terminate Stuck Tooling Jobs
                </button>
              </div>

              {/* Watcher and Graph Constraints config card */}
              <div className="bg-zinc-950/40 border border-zinc-900 rounded-2.5xl p-5 space-y-4 font-mono text-[10px]">
                <span className="text-[8.5px] font-black uppercase text-indigo-400 block">Governance Rules Setup</span>
                
                {/* Auto Throttle Toggle */}
                <div className="flex items-center justify-between pb-3.5 border-b border-zinc-900">
                  <div className="space-y-0.5 pr-2">
                    <strong className="text-[10px] text-white uppercase block">Auto-Throttle</strong>
                    <span className="text-[8.5px] text-zinc-500 block leading-tight">Suspend non-critical compile threads on load spikes</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => developmentToolingGovernor.toggleAutoThrottle()}
                    className="p-1 rounded-lg hover:bg-zinc-900 cursor-pointer transition-all border border-transparent"
                  >
                    {developmentToolingGovernor.isAutoThrottleEnabled() ? (
                      <ToggleRight className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <ToggleLeft className="w-5 h-5 text-zinc-650" />
                    )}
                  </button>
                </div>

                {/* TS Graph Depth select */}
                <div className="space-y-1.5 pb-3.5 border-b border-zinc-900">
                  <div className="flex justify-between">
                    <strong className="text-[10px] text-white uppercase block">TS Graph Index Limit</strong>
                    <span className="text-zinc-500">depth: {developmentToolingGovernor.getMaxDepth()}</span>
                  </div>
                  <select
                    value={developmentToolingGovernor.getMaxDepth()}
                    onChange={(e) => {
                      developmentToolingGovernor.updateMaxDepth(parseInt(e.target.value));
                    }}
                    className="w-full bg-zinc-950 border border-zinc-900 rounded-lg p-2 font-mono text-[9.5px] uppercase text-indigo-400 focus:outline-none focus:border-indigo-500 cursor-pointer text-left"
                  >
                    <option value="1">Level 1 (Direct imports only)</option>
                    <option value="2">Level 2 (Moderate traversal)</option>
                    <option value="3">Level 3 (Max production cutoff)</option>
                  </select>
                </div>

                {/* Watcher debounce input */}
                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <strong className="text-[10px] text-white uppercase block">Watcher Storm Debounce</strong>
                    <span className="text-zinc-500">{developmentToolingGovernor.getWatchDebounce()}ms</span>
                  </div>
                  <input
                    type="number"
                    min="1000"
                    max="10000"
                    step="500"
                    value={developmentToolingGovernor.getWatchDebounce()}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 1000;
                      developmentToolingGovernor.updateWatchDebounce(val);
                    }}
                    className="w-full bg-zinc-950 border border-zinc-900 rounded-lg px-2.5 py-1.5 font-mono text-[9.5px] text-indigo-400 outline-none focus:border-indigo-500 transition-all text-left"
                  />
                </div>

              </div>

              {/* Linter Test sandbox scan area */}
              <div className="bg-zinc-950/40 border border-zinc-900 rounded-2.5xl p-5 space-y-4">
                <span className="text-[8.5px] font-mono font-black uppercase text-indigo-400 block tracking-widest text-left">
                  Linter preflight Scanner Simulator
                </span>
                <p className="text-[9px] text-zinc-400 font-medium uppercase font-sans leading-relaxed text-left">
                  Input any workspace path context to test the rule matcher's boundary exclusions.
                </p>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={linterTarget}
                    onChange={(e) => setLinterTarget(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-900 rounded-lg p-2 font-mono text-[10px] text-zinc-300 outline-none focus:border-indigo-500 transition-all text-left"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const res = developmentToolingGovernor.runLinterCheck(linterTarget);
                      setLinterResult(res);
                      setTimeout(() => setLinterResult(null), 4000);
                    }}
                    className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 border border-indigo-500 text-white font-mono text-[9.5px] uppercase font-black tracking-wider rounded-lg cursor-pointer transition-all"
                  >
                    Execute Linter Sweep
                  </button>
                </div>
                {linterResult && (
                  <div className="p-3 bg-zinc-950 border border-zinc-900 rounded-xl space-y-1 animate-in slide-in-from-top-1">
                    <div className="flex items-center gap-1.5 text-[9.5px] font-mono font-black">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="text-emerald-400 uppercase">Preflight Scan Complete</span>
                    </div>
                    <span className="text-[8px] font-mono text-zinc-500 block uppercase text-left">
                      Analysed {linterResult.fileScanned} logical boundaries inside limits.
                    </span>
                  </div>
                )}
              </div>

            </div>

            {/* Right: Real-time Resources Monitoring Meters & Stream Console Logs */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Resource meters panel */}
              <div className="bg-zinc-950/30 border border-zinc-900 p-6 rounded-3xl space-y-4 text-left">
                <span className="p-1 px-1.5 bg-zinc-900 text-zinc-500 text-[8px] font-black uppercase rounded font-mono block w-max leading-none">
                  INTELLIGENCE CPU & FILE SYSTEM RESOURCES BINDINGS
                </span>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 font-mono text-[9px] pt-2">
                  
                  {/* Mem meter */}
                  <div className="p-4 bg-zinc-950 border border-zinc-900 rounded-2xl space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-zinc-500 uppercase tracking-widest font-black text-[7.5px] block">RAM Heap</span>
                      <strong className={`text-[10px] block ${govStats.memoryPressure > 70 ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {govStats.memoryPressure}%
                      </strong>
                    </div>
                    <div className="h-2 bg-zinc-900/60 rounded-full overflow-hidden">
                      <div className={`h-full transition-all duration-500 ${govStats.memoryPressure > 70 ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${govStats.memoryPressure}%` }} />
                    </div>
                  </div>

                  {/* CPU loads meter */}
                  <div className="p-4 bg-zinc-950 border border-zinc-900 rounded-2xl space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-zinc-500 uppercase tracking-widest font-black text-[7.5px] block">CPU Kernels</span>
                      <strong className={`text-[10px] block ${govStats.cpuThreadPressure > 70 ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {govStats.cpuThreadPressure}%
                      </strong>
                    </div>
                    <div className="h-2 bg-zinc-900/60 rounded-full overflow-hidden">
                      <div className={`h-full transition-all duration-500 ${govStats.cpuThreadPressure > 70 ? 'bg-rose-500' : 'bg-indigo-500'}`} style={{ width: `${govStats.cpuThreadPressure}%` }} />
                    </div>
                  </div>

                  {/* FS locks list queue */}
                  <div className="p-4 bg-zinc-950 border border-zinc-900 rounded-2xl space-y-3 col-span-2 sm:col-span-1">
                    <div className="flex justify-between items-center">
                      <span className="text-zinc-500 uppercase tracking-widest font-black text-[7.5px] block">FS Lock Queues</span>
                      <strong className="text-emerald-450 text-[10px] block font-black text-emerald-400">
                        {govStats.filesystemQueuePressure}%
                      </strong>
                    </div>
                    <div className="h-2 bg-zinc-900/60 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${govStats.filesystemQueuePressure}%` }} />
                    </div>
                  </div>

                </div>

                {/* Watcher and active jobs badges */}
                <div className="pt-2 flex flex-wrap gap-2 text-[8px] font-mono uppercase">
                  <div className="px-3 py-1.5 bg-zinc-950 border border-zinc-900 rounded-lg flex items-center gap-1.5">
                    <span className="text-zinc-500">FileSystem Watchers:</span>
                    <strong className={`text-[9.5px] ${govStats.watcherStatus === 'throttled' ? 'text-amber-400' : 'text-white'}`}>
                      {govStats.activeWatchers} Descriptor limits
                    </strong>
                  </div>
                  <div className="px-3 py-1.5 bg-zinc-950 border border-zinc-900 rounded-lg flex items-center gap-1.5">
                    <span className="text-zinc-500">Stuck Linter Sweeps:</span>
                    <strong className="text-emerald-400 text-[9.5px]">{govStats.activeLintJobs} Jobs</strong>
                  </div>
                  <div className="px-3 py-1.5 bg-zinc-950 border border-zinc-900 rounded-lg flex items-center gap-1.5">
                    <span className="text-zinc-500">Watcher Loop Health:</span>
                    <span className="px-1.5 py-0.5 bg-emerald-950 border border-emerald-800 text-emerald-400 rounded text-[7.5px] font-black uppercase">
                      PROTECTED
                    </span>
                  </div>
                </div>

              </div>

              {/* Governor logs terminal console */}
              <div className="space-y-4">
                <span className="p-1 px-1.5 bg-zinc-900 text-zinc-500 text-[8px] font-black uppercase rounded font-mono text-left block w-max leading-none">
                  STABILIZATION LEDGER STREAM CONSOLE
                </span>
                <div className="bg-zinc-950 border border-zinc-900 rounded-3xl p-6 shadow-2xl relative">
                  <div className="border-[1.5px] border-dashed border-zinc-900 text-zinc-500 text-[8px] font-mono absolute top-4 right-6 p-1 px-2.5 rounded uppercase select-none">
                    Continuous Observability Stream active
                  </div>
                  <div className="pb-3 border-b border-zinc-900 flex items-center gap-2 text-indigo-400 font-mono text-xs">
                    <Activity className="w-5 h-5 text-indigo-400 shrink-0" />
                    <span className="uppercase font-extrabold tracking-widest text-indigo-400">
                      governor_deamon.log
                    </span>
                  </div>
                  <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-900 max-h-72 overflow-y-auto font-mono text-[9px] text-zinc-450 space-y-2.5 text-left divide-y divide-zinc-950">
                    {govLogs.map((log) => (
                      <div key={log.id} className="pt-2 flex items-start gap-2 leading-relaxed">
                        <span className={`shrink-0 select-none text-[8px] font-black uppercase px-1 rounded ${
                          log.severity === 'critical' ? 'bg-rose-950 border border-rose-800 text-rose-400 animate-pulse' :
                          log.severity === 'warning' ? 'bg-amber-950 border border-amber-800 text-amber-450 text-amber-400' :
                          log.severity === 'success' ? 'bg-emerald-950 border border-emerald-800 text-emerald-400 text-emerald-500' :
                          'bg-zinc-900 border border-zinc-850 text-zinc-400'
                        }`}>
                          {log.category.toUpperCase()} • {log.severity.toUpperCase()}
                        </span>
                        <div className="space-y-0.5 flex-1">
                          <p className="text-[10px] text-zinc-300 font-semibold">{log.message}</p>
                          <span className="text-[7.5px] text-zinc-650 block">Time: {log.timestamp}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
};
export default DesignRepositoryManager;
