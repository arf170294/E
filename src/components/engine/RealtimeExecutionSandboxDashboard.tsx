import React, { useState, useEffect, useRef } from "react";
import { 
  Cpu, Terminal, Shield, RefreshCw, FileText, Download, RotateCcw, 
  Trash2, Plus, CheckCircle, AlertTriangle, AlertCircle, HelpCircle, 
  Zap, Settings, Activity, BookOpen, Layers, Check, Sparkles, Sliders
} from "lucide-react";
import { LiveRuntimeSandbox, IsolatedExecutionContainer, SafePackageInstaller, RuntimePreviewEngine } from "../../agents/design/realism/LiveRuntimeSandbox";
import { ProtectedFileManager, DiffAwareRegenerator, RegenerationConflictResolver, RuntimePatchEngine, RollbackSnapshotManager } from "../../agents/design/realism/SafeRegenerationSystem";
import { GeneratedProjectGovernor, DependencySecurityValidator, RuntimePackageAuditor, GeneratedCodePolicyEngine, SandboxResourceGovernor, RuntimeQuotaController, ExecutionIsolationPolicy } from "../../agents/design/realism/GeneratedProjectGovernor";
import { RuntimeExportManager, DeploymentBundleGenerator, SandboxArtifactExporter } from "../../agents/design/realism/RuntimeExportManager";
import { RuntimeMemoryGraph, MemoryNode } from "../../agents/design/realism/RuntimeMemoryGraph";
import { ServerOrchestrationBridge } from "../../runtime/orchestration/task-queue-management/taskQueue";
import { SandboxContainer, CodePatch, ExportBundleResult } from "../../agents/design/realism/types";
import { DesignSchema } from "../../types/design";

interface RealtimeExecutionSandboxDashboardProps {
  baseSchema: DesignSchema;
}

export const RealtimeExecutionSandboxDashboard: React.FC<RealtimeExecutionSandboxDashboardProps> = ({
  baseSchema
}) => {
  // Navigation tabs
  const [panelTab, setPanelTab] = useState<'sandbox' | 'patching' | 'governance' | 'exporter' | 'memory'>('sandbox');

  // Multi-variant identifiers
  const [activeVariant, setActiveVariant] = useState<'enterprise' | 'modern-saas' | 'dense-ops'>('modern-saas');

  // Live Sandbox state
  const [sandboxEngine] = useState(() => new LiveRuntimeSandbox());
  const [activeContainers, setActiveContainers] = useState<SandboxContainer[]>([]);
  const [newPackageName, setNewPackageName] = useState("");
  const [packageInstallError, setPackageInstallError] = useState<string | null>(null);

  // Safe Patching state
  const [protectionManager] = useState(() => new ProtectedFileManager());
  const [rollbackManager] = useState(() => new RollbackSnapshotManager());
  const [protectedFiles, setProtectedFiles] = useState(() => protectionManager.getProtectedFiles());
  const [patchCodeOriginal, setPatchCodeOriginal] = useState(`// AUTO-GENERATED - Original Layout System
import React from 'react';

export const SaaSWorkspace = () => {
  return (
    <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="card">Analytics Node</div>
    </div>
  );
};`);
  const [patchCodeIncoming, setPatchCodeIncoming] = useState(`// AUTO-GENERATED - Refreshed Workspace Version
import React from 'react';

export const SaaSWorkspace = () => {
  return (
    <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-6">
      <div className="card">Analytics Node</div>
      <div className="card">Predictive Signal</div>
    </div>
  );
};`);
  const [patchResultMsg, setPatchResultMsg] = useState<{ status: 'success' | 'failed' | null; detail: string }>({ status: null, detail: "" });
  const [patchDraftPath, setPatchDraftPath] = useState("/src/components/SaaSWorkspace.tsx");
  const [patchConflictSample, setPatchConflictSample] = useState(false);

  // Export Bundle state
  const [exportResult, setExportResult] = useState<ExportBundleResult | null>(null);

  // Memory states
  const [memoryGraph] = useState(() => RuntimeMemoryGraph.getInstance());
  const [memoryNodes, setMemoryNodes] = useState<MemoryNode[]>([]);
  const [newMemoryTitle, setNewMemoryTitle] = useState("");
  const [newMemoryCategory, setNewMemoryCategory] = useState<MemoryNode['category']>('convention');

  // Console automatic scroll
  const consoleBottomRef = useRef<HTMLDivElement>(null);

  // Tick simulation loop for stats & resources
  useEffect(() => {
    // Initial boot
    sandboxEngine.bootContainer(baseSchema.project, "modern-saas");
    sandboxEngine.bootContainer(baseSchema.project, "enterprise");
    updateContainerStates();

    const interval = setInterval(() => {
      sandboxEngine.tickResourceMonitors();
      updateContainerStates();
    }, 1200);

    // Seed snapshot for rollback
    rollbackManager.saveSnapshot("/src/components/SaaSWorkspace.tsx", patchCodeOriginal);

    setMemoryNodes(memoryGraph.getAllNodes());
    triggerPackaging();

    return () => clearInterval(interval);
  }, [baseSchema, sandboxEngine]);

  const updateContainerStates = () => {
    const containers = sandboxEngine.getActiveContainers().map(c => c.getContainer());
    setActiveContainers(containers);
  };

  const triggerPackaging = () => {
    const res = RuntimeExportManager.shipWorkspaceBundle(baseSchema.project, [
      { title: "SaaS Layout Node", type: "workspace_layout" },
      { title: "Security Gatekeeper", type: "auth_proxy" }
    ]);
    setExportResult(res);
  };

  const handleInstallPackage = (containerId: string) => {
    if (!newPackageName.trim()) return;
    setPackageInstallError(null);

    const activeInst = sandboxEngine.getActiveContainers().find(c => c.getContainer().id === containerId);
    if (!activeInst) return;

    const res = SafePackageInstaller.validateAndInstall(newPackageName.trim().toLowerCase(), activeInst);
    if (!res.success) {
      setPackageInstallError(res.error || "Installation rejected.");
    } else {
      setNewPackageName("");
    }
    updateContainerStates();
  };

  // Hot Reload simulator
  const handleTriggerHmr = (containerId: string) => {
    const activeInst = sandboxEngine.getActiveContainers().find(c => c.getContainer().id === containerId);
    if (!activeInst) return;
    RuntimePreviewEngine.triggerHmr(activeInst, "SaaSWorkspace");
    updateContainerStates();
  };

  // Safe Patch apply layout
  const handleApplyDesignPatch = () => {
    setPatchResultMsg({ status: null, detail: "" });

    // 1. Audit check
    const codeCheck = GeneratedCodePolicyEngine.parseCodeSafety(patchCodeIncoming);
    if (!codeCheck.compliant) {
      setPatchResultMsg({
        status: 'failed',
        detail: `COMPLIANCE FAILURE: ${codeCheck.failures[0]}`
      });
      return;
    }

    // 2. Diff patch check
    const diffPatch = DiffAwareRegenerator.generateDiffPatch(patchDraftPath, patchCodeOriginal, patchCodeIncoming);
    
    // 3. Application check against protection rules
    const res = RuntimePatchEngine.applySafePatch(patchDraftPath, patchCodeOriginal, diffPatch, protectionManager);
    if (res.success) {
      rollbackManager.saveSnapshot(patchDraftPath, patchCodeOriginal);
      setPatchCodeOriginal(res.code);
      setPatchResultMsg({
        status: 'success',
        detail: "Safe project patch integrated cleanly. Original code upgraded & structural state cached in snapshot history."
      });
      memoryGraph.insertNode('regeneration-history', "Successful diff patching applied", { path: patchDraftPath });
      setMemoryNodes(memoryGraph.getAllNodes());
    } else {
      setPatchResultMsg({
        status: 'failed',
        detail: res.reason || "Action aborted."
      });
    }
  };

  const handleRollback = () => {
    const prev = rollbackManager.rollbackToLatest(patchDraftPath, patchCodeOriginal);
    if (prev.success) {
      setPatchCodeOriginal(prev.content);
      setPatchResultMsg({
        status: 'success',
        detail: "Hard Rollback completed successfully. Workspace code state returned to primary cached snapshot."
      });
    } else {
      setPatchResultMsg({
        status: 'failed',
        detail: "Rollback failed. Zero previous cache snapshots detected for this file."
      });
    }
  };

  const toggleFileProtection = (path: string, val: boolean) => {
    protectionManager.toggleProtection(path, val);
    setProtectedFiles(protectionManager.getProtectedFiles());
  };

  const handleInsertMemoryNode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemoryTitle.trim()) return;

    memoryGraph.insertNode(newMemoryCategory, newMemoryTitle.trim(), {
      source: "Manual Governance Override",
      appliedAt: Date.now()
    });

    setNewMemoryTitle("");
    setMemoryNodes(memoryGraph.getAllNodes());
  };

  const activeSandbox = activeContainers.find(c => c.variantId === activeVariant);

  return (
    <div className="flex-grow flex flex-col p-6 overflow-y-auto space-y-6">
      
      {/* 1. COMPONENT TITLE PROFILE */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--color-border-dim)] pb-5 shrink-0">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-[var(--color-text-primary)]">
            Execution Realism Sandbox & Safe Regeneration Environment
          </h3>
          <p className="text-[10px] text-[var(--color-text-tertiary)] mt-1">
            Sandbox generated targets, apply AST-safe diff layout modifications, lock source modules, and watch active system resources.
          </p>
        </div>
        <div className="flex items-center gap-1.5 font-sans">
          <span className="px-2 py-1 bg-purple-500/10 text-purple-400 border border-purple-500/15 rounded-xl text-[9px] font-black uppercase tracking-widest">
            AST PATCH SAFE
          </span>
          <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 rounded-xl text-[9px] font-black uppercase tracking-widest">
            Realtime Sandbox Active
          </span>
        </div>
      </div>

      {/* 2. INNER PANELS MENU */}
      <div className="flex bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] p-1.5 rounded-2xl gap-2 font-sans overflow-x-auto shrink-0">
        {[
          { id: 'sandbox', label: '⚡ Sandbox Containers', icon: Cpu },
          { id: 'patching', label: '🧬 Astro Safe Patching', icon: RotateCcw },
          { id: 'governance', label: '🛡️ Policy & Quotas', icon: Shield },
          { id: 'exporter', label: '📦 Production Packager', icon: FileText },
          { id: 'memory', label: '🧠 Scoped Memory context', icon: BookOpen }
        ].map(tab => {
          const ActiveIcon = tab.icon;
          const isActive = panelTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setPanelTab(tab.id as any);
                if (tab.id === 'memory') setMemoryNodes(memoryGraph.getAllNodes());
              }}
              className={`px-3.5 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                isActive 
                  ? 'bg-purple-500/10 text-purple-400 border border-purple-500/15' 
                  : 'text-[var(--color-text-tertiary)] border border-transparent'
              }`}
            >
              <ActiveIcon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. SWITCHABLE VIEWPORTS */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* PANEL A: SANDBOX CONTAINER MANAGER */}
        {panelTab === 'sandbox' && (
          <>
            <div className="col-span-1 xl:col-span-7 space-y-6 text-left">
              <div className="p-5 rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] space-y-4">
                
                <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-2.5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-2">
                    <Activity className="w-4 h-4 text-purple-400 animate-pulse" /> Sandbox Controller
                  </span>
                  
                  <div className="flex gap-1.5 bg-[var(--color-bg-secondary)]/60 border border-[var(--color-border-strong)] p-1 rounded-xl">
                    {[
                      { id: 'modern-saas', label: 'SaaS Variant' },
                      { id: 'enterprise', label: 'Enterprise Variant' }
                    ].map(v => (
                      <button
                        key={v.id}
                        onClick={() => setActiveVariant(v.id as any)}
                        className={`px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase tracking-wider cursor-pointer ${
                          activeVariant === v.id 
                            ? 'bg-purple-500/10 text-purple-400 border border-purple-500/15' 
                            : 'text-[var(--color-text-tertiary)]'
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>

                {activeSandbox ? (
                  <div className="space-y-4 text-xs font-sans">
                    
                    {/* CONTAINER SPEC GRID */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] p-3 rounded-2xl">
                      <div>
                        <span className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase block">STATUS INDEX</span>
                        <span className="font-extrabold text-[12px] text-purple-400 uppercase tracking-widest">{activeSandbox.status}</span>
                      </div>
                      <div>
                        <span className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase block">CPU FLUCTUATION</span>
                        <span className="font-mono text-[12px] text-[var(--color-text-primary)] font-bold">{activeSandbox.cpuUsagePercent}% / 80% LIMIT</span>
                      </div>
                      <div>
                        <span className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase block">ALLOCATED MEMORY</span>
                        <span className="font-mono text-[12px] text-[var(--color-text-primary)] font-bold">{activeSandbox.memoryUsageMb}MB / 512MB</span>
                      </div>
                      <div>
                        <span className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase block">UPTIME TRACK</span>
                        <span className="font-mono text-[12px] text-emerald-400 font-bold">{Math.round(activeSandbox.uptimeMs / 1000)}s</span>
                      </div>
                    </div>

                    {/* SANDBOX CONTROLS BAR */}
                    <div className="flex flex-wrap gap-2 pt-1 border-t border-[var(--color-border-dim)]">
                      <button
                        onClick={() => sandboxEngine.bootContainer(baseSchema.project, activeVariant)}
                        className="px-3.5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-95 text-white text-[9px] font-black uppercase tracking-widest rounded-xl hover:-translate-y-0.5 duration-75 cursor-pointer"
                      >
                        Start Sandbox Container
                      </button>

                      <button
                        onClick={() => sandboxEngine.restartContainer(baseSchema.project, activeVariant)}
                        className="px-3.5 py-2 bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] text-[var(--color-text-secondary)] text-[9px] font-black uppercase tracking-widest rounded-xl cursor-pointer"
                      >
                        Restart Sandbox (SIGKILL)
                      </button>

                      <button
                        onClick={() => handleTriggerHmr(activeSandbox.id)}
                        className="px-3.5 py-2 bg-[var(--color-bg-secondary)]/30 hover:bg-[var(--color-bg-secondary)] text-purple-400 border border-purple-500/15 text-[9px] font-black uppercase tracking-widest rounded-xl cursor-pointer"
                      >
                        Trigger Hot Module Reload
                      </button>
                    </div>

                    {/* INTERACTIVE DEPENDENCY INSTALLER SECTION */}
                    <div className="p-3 bg-purple-500/[0.02] border border-purple-500/10 rounded-2xl space-y-2 text-left">
                      <span className="text-[9.5px] font-black uppercase tracking-widest text-[#a855f7] block rounded">
                        Simulated Ingress Package Installer
                      </span>
                      <p className="text-[9.5px] text-[var(--color-text-tertiary)] leading-snug font-semibold">
                        Install third-party items securely inside active container. Flag and blocks malicious/unknown modules immediately.
                      </p>
                      
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newPackageName}
                          onChange={(e) => setNewPackageName(e.target.value)}
                          placeholder="e.g. lodash-es, or cryptonight-web-worker (fails)"
                          className="flex-1 px-3 py-1.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-purple-500 rounded-xl"
                        />
                        <button
                          onClick={() => handleInstallPackage(activeSandbox.id)}
                          className="px-3 py-1.5 bg-[var(--color-bg-primary)] border border-purple-500/15 hover:border-purple-500/30 text-purple-400 text-[9px] font-black uppercase tracking-widest rounded-xl cursor-pointer shrink-0 transition-colors"
                        >
                          npm install
                        </button>
                      </div>

                      {packageInstallError && (
                        <div className="flex items-center gap-1.5 text-red-400 font-extrabold text-[9px] uppercase tracking-wide leading-relaxed mt-1">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>{packageInstallError}</span>
                        </div>
                      )}
                    </div>

                  </div>
                ) : (
                  <span className="text-xs text-[var(--color-text-tertiary)]">Booting up container sandbox...</span>
                )}

              </div>
            </div>

            {/* CONTAINER SHELL LOG TERMINAL */}
            <div className="col-span-1 xl:col-span-5 space-y-6">
              <div className="p-4 rounded-2xl border border-[var(--color-border-strong)] bg-slate-950 text-slate-100 font-mono text-[10px] text-left flex flex-col h-[380px]">
                
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-2 shrink-0">
                  <span className="text-[9.5px] font-black uppercase tracking-widest text-slate-300 flex items-center gap-1.5">
                    <Terminal className="w-4 h-4 text-purple-400" /> Container Console Logger Trace
                  </span>
                  <span className="px-1.5 py-0.5 bg-purple-500/10 text-purple-400 text-[8px] font-mono tracking-wide rounded border border-purple-500/15">
                    PORT 3000
                  </span>
                </div>

                <div className="flex-grow overflow-y-auto space-y-1.5 pr-1 text-[9.5px]">
                  {activeSandbox && activeSandbox.logs.map((log, idx) => {
                    let logColor = "text-slate-300";
                    if (log.type === 'error') logColor = "text-red-400 font-bold";
                    if (log.type === 'compile') logColor = "text-cyan-400";
                    if (log.type === 'runtime') logColor = "text-emerald-400";

                    return (
                      <div key={idx} className="flex items-start gap-1 leading-snug">
                        <span className="text-slate-600">[{log.timestamp}]</span>
                        <span className="text-purple-400 font-bold">[{log.type.toUpperCase()}]</span>
                        <span className={logColor}>{log.message}</span>
                      </div>
                    );
                  })}
                  <div ref={consoleBottomRef} />
                </div>
              </div>
            </div>
          </>
        )}

        {/* PANEL B: AST SAFE REGENERATION & SNAPS */}
        {panelTab === 'patching' && (
          <div className="col-span-1 xl:col-span-12 space-y-6 text-left">
            <div className="p-5 rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] space-y-6">
              
              <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-3">
                <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-purple-400" /> AST-Aware Differential Patching Engine
                </span>
                <span className="text-[8px] text-[var(--color-text-tertiary)] font-mono font-bold uppercase">Safe Code Zone Guard</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* File system protection locks */}
                <div className="p-4 bg-[var(--color-bg-secondary)]/30 border border-[var(--color-border-strong)] rounded-2xl space-y-3.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-secondary)] block">
                    Protected System Modules (ReadOnly Locked)
                  </span>
                  <div className="space-y-2">
                    {protectedFiles.map(file => (
                      <div key={file.path} className="flex items-center justify-between bg-[var(--color-bg-primary)] p-2 rounded-xl border border-[var(--color-border-strong)]">
                        <div className="min-w-0">
                          <span className="text-[11px] font-bold text-[var(--color-text-primary)] block truncate">{file.path}</span>
                          <span className="text-[8.5px] font-mono text-purple-400 uppercase tracking-tighter">Category: {file.category}</span>
                        </div>
                        <button
                          onClick={() => toggleFileProtection(file.path, file.isOverwritable)}
                          className={`px-2.5 py-1 text-[8.5px] font-black uppercase rounded-lg border cursor-pointer transition-all ${
                            !file.isOverwritable
                              ? "bg-red-500/10 text-red-400 border-red-500/15"
                              : "bg-teal-500/10 text-teal-400 border-teal-500/15"
                          }`}
                        >
                          {!file.isOverwritable ? "Write Locked" : "Writable"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Patch execution actions */}
                <div className="p-4 bg-[var(--color-bg-secondary)]/30 border border-[var(--color-border-strong)] rounded-2xl space-y-3.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-secondary)] block">
                    Safe Patch Compilation Workspace
                  </span>
                  
                  <div className="space-y-2">
                    <div>
                      <label className="text-[8.5px] font-semibold text-[var(--color-text-tertiary)] uppercase block mb-1">COMPILING TARGET PATH</label>
                      <input
                        type="text"
                        value={patchDraftPath}
                        onChange={(e) => setPatchDraftPath(e.target.value)}
                        className="w-full px-3 py-1.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] text-xs text-[var(--color-text-primary)] rounded-xl"
                      />
                    </div>

                    <div className="flex gap-2 text-xs">
                      <button
                        onClick={handleApplyDesignPatch}
                        className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-95 text-white text-[9.5px] font-black uppercase tracking-widest rounded-xl hover:-translate-y-0.5 duration-75 cursor-pointer flex items-center gap-1.5"
                      >
                        <Zap className="w-3.5 h-3.5" /> Apply AST-Safe Patch
                      </button>

                      <button
                        onClick={handleRollback}
                        className="px-4 py-2 bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] text-[var(--color-text-secondary)] text-[9.5px] font-black uppercase tracking-widest rounded-xl cursor-pointer flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Revert snapshot (hard roll)
                      </button>
                    </div>

                    {patchResultMsg.status && (
                      <div className={`p-3 rounded-xl border text-[10px] uppercase font-bold text-left leading-relaxed mt-2 ${
                        patchResultMsg.status === 'success' 
                          ? "bg-emerald-500/5 text-emerald-400 border-emerald-500/10"
                          : "bg-red-500/5 text-red-400 border-red-500/10"
                      }`}>
                        {patchResultMsg.detail}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* CODE SIDE-BY-SIDE COMPARE */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                <div>
                  <span className="text-[9px] font-semibold text-[var(--color-text-tertiary)] uppercase block mb-1.5">Original Code block (Cached Baseline)</span>
                  <textarea
                    value={patchCodeOriginal}
                    onChange={(e) => setPatchCodeOriginal(e.target.value)}
                    rows={8}
                    className="w-full p-3 bg-slate-900 text-cyan-400 rounded-2xl border border-[var(--color-border-strong)] leading-relaxed text-[10px] focus:outline-none"
                  />
                </div>

                <div>
                  <span className="text-[9px] font-semibold text-[var(--color-text-tertiary)] uppercase block mb-1.5">Incoming Schema Mod Block (Layout Variant Update)</span>
                  <textarea
                    value={patchCodeIncoming}
                    onChange={(e) => setPatchCodeIncoming(e.target.value)}
                    rows={8}
                    className="w-full p-3 bg-slate-900 text-teal-400 rounded-2xl border border-[var(--color-border-strong)] leading-relaxed text-[10px] focus:outline-none"
                  />
                </div>
              </div>

            </div>
          </div>
        )}

        {/* PANEL C: SECURITY GOVERNANCE & POLICY QUOTAS */}
        {panelTab === 'governance' && (
          <div className="col-span-1 xl:col-span-12 space-y-6 text-left">
            <div className="p-5 rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] space-y-4">
              
              <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-2.5">
                <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-400" /> Compliance Policies and Quota Constraints
                </span>
                <span className="text-[8px] text-[var(--color-text-tertiary)] font-mono font-bold uppercase">Live Guardians</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* System Resource limits */}
                <div className="p-4 bg-[var(--color-bg-secondary)]/30 border border-[var(--color-border-strong)] rounded-2xl space-y-3">
                  <span className="text-[10.5px] font-black uppercase tracking-wider text-[var(--color-text-secondary)] block">
                    Execution Quota Limits
                  </span>
                  <div className="space-y-1.5 text-xs text-[var(--color-text-secondary)] font-medium">
                    <div className="flex justify-between">
                      <span>Max Core Allocation:</span>
                      <span className="font-mono font-bold text-slate-100">80% CPU</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Secure Frame Ram:</span>
                      <span className="font-mono font-bold text-slate-100">512 MB</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Restricted Loopbacks:</span>
                      <span className="font-mono font-bold text-slate-100">Active</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Max Compile Timeout:</span>
                      <span className="font-mono font-bold text-slate-100">15000ms</span>
                    </div>
                  </div>
                </div>

                {/* Directives Lists */}
                <div className="p-4 bg-[var(--color-bg-secondary)]/30 border border-[var(--color-border-strong)] rounded-2xl space-y-3 md:col-span-2 text-xs">
                  <span className="text-[10.5px] font-black uppercase tracking-wider text-[var(--color-text-secondary)] block">
                    Active Environment Directives
                  </span>
                  <ul className="space-y-2 text-[10px] font-semibold text-[var(--color-text-tertiary)] list-disc pl-4 leading-relaxed">
                    {ExecutionIsolationPolicy.getIsolationDirectives().map((directive, idx) => (
                      <li key={idx} className="marker:text-purple-400">{directive}</li>
                    ))}
                  </ul>
                </div>

              </div>

              {/* SERVER-AUTHORITATIVE TRANSITION READY */}
              <div className="border border-purple-500/15 p-5 rounded-2xl bg-purple-500/[0.01] space-y-4">
                <div className="flex items-center justify-between border-b border-purple-500/10 pb-2.5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#a855f7] flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-purple-400 rotate-90" /> Server-Authoritative Transition Readiness Gateway
                  </span>
                  <span className="px-1.5 py-0.5 bg-purple-500/10 text-purple-400 text-[8px] font-mono tracking-wider uppercase border border-purple-500/15 rounded">
                    Boundary Active
                  </span>
                </div>

                <p className="text-[9.5px] text-[var(--color-text-tertiary)] leading-snug font-semibold max-w-4xl">
                  EDYA has prepared a full suite of cloud migration boundaries. Switch orchestration streams dynamically between low-latency client-side browsers and stateful, persistent Kubernetes clusters.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-sans">
                  
                  <div className="p-3.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl space-y-1">
                    <span className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase block">DISTRIBUTED BUILD EXECUTION</span>
                    <span className="text-[10px] font-black uppercase token tracking-wider text-teal-400">READY TO RE-ROUTE</span>
                    <span className="text-[8.5px] font-mono text-[var(--color-text-tertiary)] block">Redirect builds to sandboxed Docker servers</span>
                  </div>

                  <div className="p-3.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl space-y-1">
                    <span className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase block">WEBSOCKET ORCHESTRATION</span>
                    <span className="text-[10px] font-extrabold text-teal-400 tracking-tighter truncate block">ws://k8s-plane:3000/api/ws</span>
                    <span className="text-[8.5px] font-mono text-[var(--color-text-tertiary)] block">Duplex communication stream handshaked</span>
                  </div>

                  <div className="p-3.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl space-y-1">
                    <span className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase block">REMOTE SANDBOX EXECUTION WORKERS</span>
                    <span className="text-[10px] font-black uppercase token tracking-wider text-purple-400 flex items-center gap-1.5 animate-pulse">
                      ● SYNCED READY
                    </span>
                    <span className="text-[8.5px] font-mono text-[var(--color-text-tertiary)] block">Pool allocations decoupled from page state</span>
                  </div>

                </div>

                <div className="flex items-center gap-2.5 p-3.5 bg-purple-500/[0.03] border border-purple-500/10 rounded-2xl justify-between">
                  <div className="flex items-center gap-2 text-[10px] font-semibold text-[var(--color-text-secondary)]">
                    <CheckCircle className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>Persistent Runtime Queues ready to sync to remote REST endpoints under Rule 9 governance mandate.</span>
                  </div>
                  <button 
                    type="button"
                    onClick={async () => {
                      const boundaryStatus = ServerOrchestrationBridge.getTransitionStatus();
                      console.log("[Trigger Sync] Current Status:", boundaryStatus);
                      await ServerOrchestrationBridge.syncQueueWithBackend([]);
                      alert("Boundary handshaked: Sent task queue list to remote server orchestration worker.");
                    }}
                    className="px-3 py-1.5 bg-purple-500/10 hover:bg-purple-500/15 text-purple-400 border border-purple-500/15 text-[8.5px] font-black uppercase tracking-wider rounded-lg cursor-pointer"
                  >
                    Sync Queue Handshake
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* PANEL D: PRODUCTION PACKAGER */}
        {panelTab === 'exporter' && (
          <div className="col-span-1 xl:col-span-12 space-y-6 text-left">
            <div className="p-5 rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] space-y-6">
              
              <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-3">
                <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-purple-400" /> Production Bundler & Docker Exporter Manifest
                </span>
                <span className="text-[8px] text-[var(--color-text-tertiary)] font-mono font-bold uppercase">Ready to Deploy</span>
              </div>

              {exportResult && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* General Manifest metrics */}
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-2xl">
                        <span className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase block">ARCHIVE PACK NAME</span>
                        <span className="text-[11px] font-extrabold text-[var(--color-text-primary)] block truncate mt-1">{exportResult.bundleName}.zip</span>
                      </div>

                      <div className="p-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-2xl">
                        <span className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase block">PACK SIZE</span>
                        <span className="text-[11px] font-extrabold text-[var(--color-text-primary)] block mt-1">{(exportResult.sizeBytes / 1024 / 1024).toFixed(2)} MB</span>
                      </div>
                    </div>

                    <div className="p-4 bg-[var(--color-bg-secondary)]/30 border border-[var(--color-border-strong)] rounded-2xl font-mono text-[9px] text-left leading-relaxed text-[var(--color-text-secondary)] space-y-1.5">
                      <span className="text-[9px] font-bold text-purple-400 block mb-1">DEPLOYMENT MANIFEST JSON</span>
                      <pre className="overflow-x-auto select-all max-h-[140px] text-cyan-400/90 font-medium">
                        {JSON.stringify(exportResult.manifest, null, 2)}
                      </pre>
                    </div>

                    <a
                      href={exportResult.zipDataUrl}
                      download={`${exportResult.bundleName}.zip`}
                      className="inline-flex items-center gap-2.5 px-4.5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-95 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg transition-transform cursor-pointer"
                    >
                      <Download className="w-4 h-4" /> Download Complete ZIP Package
                    </a>
                  </div>

                  {/* Dockerfile Output */}
                  <div className="p-4 bg-slate-900 rounded-2xl border border-[var(--color-border-strong)] text-left font-mono text-[9.5px]">
                    <span className="text-[9px] font-bold text-teal-400 block border-b border-slate-800 pb-1.5 mb-2 uppercase">Dockerfile Manifest Configuration</span>
                    <pre className="text-slate-300 overflow-x-auto max-h-[220px] leading-relaxed">
                      {DeploymentBundleGenerator.generateProductionDockerfile()}
                    </pre>
                  </div>

                </div>
              )}

            </div>
          </div>
        )}

        {/* PANEL E: SCOPED MEMORY TRACKS */}
        {panelTab === 'memory' && (
          <div className="col-span-1 xl:col-span-12 space-y-6 text-left">
            <div className="p-5 rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] space-y-6">
              
              <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-3">
                <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-purple-400" /> Scoped Project Cognitive Memory Nodes
                </span>
                
                <button
                  onClick={() => {
                    memoryGraph.resetToDefaults();
                    setMemoryNodes(memoryGraph.getAllNodes());
                  }}
                  className="px-3 py-1 bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] text-[9px] uppercase font-black text-red-400 tracking-wider rounded-lg transition-all cursor-pointer"
                >
                  Hard Reset Memory Graph
                </button>
              </div>

              {/* Memory list visual lists grids */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <div className="space-y-3 text-xs">
                  <span className="text-[9.5px] font-black uppercase tracking-wider text-[var(--color-text-secondary)] block">
                    Register Cognitive System Constraint
                  </span>
                  
                  <form onSubmit={handleInsertMemoryNode} className="space-y-3 bg-[var(--color-bg-secondary)]/45 p-4 rounded-2xl border border-[var(--color-border-strong)]">
                    <div>
                      <label className="text-[8.5px] font-bold text-[var(--color-text-tertiary)] uppercase block mb-1">MEMORY COGNITIVE PATTERN</label>
                      <input
                        type="text"
                        value={newMemoryTitle}
                        onChange={(e) => setNewMemoryTitle(e.target.value)}
                        placeholder="e.g. Prefer Space Grotesk elegant font for display nodes"
                        className="w-full px-3 py-1.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] text-xs text-[var(--color-text-primary)] focus:outline-none rounded-xl"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-1 items-end">
                      <div>
                        <label className="text-[8.5px] font-bold text-[var(--color-text-tertiary)] uppercase block mb-1">CONVENTIONS CLASS</label>
                        <select
                          value={newMemoryCategory}
                          onChange={(e) => setNewMemoryCategory(e.target.value as any)}
                          className="w-full px-3 py-1.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] text-xs text-[var(--color-text-primary)] focus:outline-none rounded-xl"
                        >
                          <option value="convention">Coding Conventions</option>
                          <option value="preferred-architecture">Architectural Preference</option>
                          <option value="design-language">Design Language Rules</option>
                        </select>
                      </div>

                      <button
                        type="submit"
                        className="py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-95 text-white text-[9.5px] font-black uppercase tracking-widest rounded-xl cursor-pointer"
                      >
                        Insert Node Into Memory
                      </button>
                    </div>
                  </form>
                </div>

                <div className="space-y-3 text-xs.">
                  <span className="text-[9.5px] font-black uppercase tracking-wider text-[var(--color-text-secondary)] block text-left">
                    Active System Memory records
                  </span>
                  <div className="space-y-2 max-h-[220px] overflow-y-auto pr-2">
                    {memoryNodes.map(node => (
                      <div key={node.id} className="p-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl text-left font-sans">
                        <div className="flex justify-between items-center gap-2 mb-1">
                          <span className="font-extrabold text-[11px] text-[var(--color-text-primary)] truncate">{node.title}</span>
                          <span className="px-1.5 py-0.5 bg-purple-500/10 text-purple-400 text-[7px] font-mono tracking-wider uppercase border border-purple-500/15 rounded">
                            {node.category.replace('-', ' ')}
                          </span>
                        </div>
                        <span className="text-[8.5px] font-mono text-[var(--color-text-tertiary)] uppercase font-semibold block">NodeID: {node.id}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

      </div>

    </div>
  );
};
