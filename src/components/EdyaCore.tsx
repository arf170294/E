import React, { useState, useEffect } from 'react';
import { 
  Folder, 
  Wrench, 
  ShoppingBag, 
  ShieldCheck, 
  GitBranch, 
  Cpu, 
  Cloud, 
  Users, 
  Activity, 
  Bot, 
  Layers, 
  ArrowUpRight, 
  TrendingUp, 
  ExternalLink, 
  Play, 
  Pause,
  Check, 
  AlertTriangle, 
  Clock, 
  RefreshCw,
  Search,
  Plus,
  Compass,
  MessageSquare,
  Terminal,
  Code2,
  FileCode,
  Gauge
} from 'lucide-react';
import { BrainGearsIcon as Sparkles } from './BrainGearsIcon';
import { motion, AnimatePresence } from 'motion/react';
import { Project, User } from '../types';
import { WorkforceProject } from '../types/governance';

// Subsystems/Workspaces Consolidated inside EdyaCore
import { AgentMeshWorkspace } from './AgentMeshWorkspace';
import { ExecutionTimelineVisualizer } from './engine/ExecutionTimelineVisualizer';

// Canonical Controllers & Repositories
import { workspaceController, EngineWorkspaceState } from '../services/EngineWorkspaceController';
import { previewRuntime, PreviewRuntimeState } from '../runtime/CanonicalPreviewRuntime';
import { sessionManager, EngineSession } from '../services/EngineSessionManager';
import { SessionIsolationBoundary } from '../services/SessionIsolationBoundary';
import { artifactManager } from '../services/ArtifactLifecycleManager';
import { pauseController, ExecutionState } from '../services/ExecutionPauseController';
import { agentLoadBalancer } from '../services/AgentLoadBalancer';
import { resourceManager } from '../services/EngineResourceManager';

// Active Runtime Governance Systems & Sandbox Briding
import { sandboxCommunicationBridge, SandboxMessage } from '../services/SandboxCommunicationBridge';
import { PreviewSandboxSecurity } from '../services/PreviewSandboxSecurity';
import { hotReloadManager } from '../services/OrchestratedHotReloadManager';
import { ExecutionStreamRegulator } from '../services/ExecutionStreamRegulator';

// Direct Autonomous Orchestrator Service Bindings
import { autonomousExecutionOrchestrator } from '../services/autonomousExecution/AutonomousExecutionOrchestrator';
import { executionMemoryManager } from '../services/autonomousExecution/ExecutionMemoryManager';
import { RuntimeAuthorityManager } from '../runtime/orchestration/RuntimeAuthorityManager';
import { RuntimeRecoveryCoordinator } from '../runtime/orchestration/RuntimeRecoveryCoordinator';
import { AgentEventBus } from '../runtime/orchestration/AgentEventBus';
import { WorkflowCheckpointEngine } from '../runtime/orchestration/WorkflowCheckpointEngine';
import { DynamicRuntimeTopologyManager } from '../runtime/orchestration/DynamicRuntimeTopologyManager';

interface EdyaCoreProps {
  currentUser: User;
  projects?: Project[];
  users?: User[];
  onNavigateToView: (view: 'builder' | 'skill_studio' | 'governance' | 'projects') => void;
}

export const EdyaCore: React.FC<EdyaCoreProps> = ({
  currentUser,
  projects = [],
  users = [],
  onNavigateToView
}) => {
  // Sync states with canonical controllers
  const [workspaceState, setWorkspaceState] = useState<EngineWorkspaceState>(workspaceController.getState());
  const [previewState, setPreviewState] = useState<PreviewRuntimeState>(previewRuntime.getState());
  const [sessionState, setSessionState] = useState<EngineSession>(sessionManager.getSession());
  const [executionState, setExecutionState] = useState<ExecutionState>(pauseController.getState());
  const [snapshots, setSnapshots] = useState(artifactManager.getSnapshots());

  // Deep autonomous controllers state references
  const [activeOutages, setActiveOutages] = useState(() => DynamicRuntimeTopologyManager.getInstance().getActiveOutages());
  const [recoveryLogs, setRecoveryLogs] = useState(() => RuntimeRecoveryCoordinator.getInstance().getLogs());
  const [eventBusHistory, setEventBusHistory] = useState(() => AgentEventBus.getInstance().getEvents());

  // Throttled Sandbox Bridge governance / audit logs to prevent React render storms
  const [activeGovernanceLogs, setActiveGovernanceLogs] = useState<string[]>([]);
  const logBufferRef = React.useRef<string[]>([]);

  // Local navigation tab inside the single engine authority
  const [activeSubTab, setActiveSubTab] = useState<'platform' | 'projects' | 'mesh' | 'governance' | 'workflows' | 'deployments' | 'timeline'>('platform');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Load dynamic workforce projects from Storage
  const [workforceProjects, setWorkforceProjects] = useState<WorkforceProject[]>([]);
  const [selectedWorkforceProjectId, setSelectedWorkforceProjectId] = useState<string | null>(null);

  // Subscribe to central engine controllers & live orchestration events
  useEffect(() => {
    const unsubWorkspace = workspaceController.subscribe(setWorkspaceState);
    const unsubPreview = previewRuntime.subscribe(setPreviewState);
    const unsubSession = sessionManager.subscribe(setSessionState);
    const unsubPause = pauseController.subscribe(setExecutionState);

    const topoMgr = DynamicRuntimeTopologyManager.getInstance();
    const recoveryCoord = RuntimeRecoveryCoordinator.getInstance();
    const eventBus = AgentEventBus.getInstance();

    // Setup active listeners for topology changes, recovery runs, and message dispatches
    topoMgr.onChange(() => {
      setActiveOutages([...topoMgr.getActiveOutages()]);
    });

    recoveryCoord.onChange(() => {
      setRecoveryLogs([...recoveryCoord.getLogs()]);
    });

    eventBus.onChange(() => {
      setEventBusHistory([...eventBus.getEvents()]);
    });

    // Buffer logs and batch update the UI state using a lightweight stream regulator (every 1000ms, max 10 logs)
    const bridgeRegulator = new ExecutionStreamRegulator<SandboxMessage>((batchedMsgs) => {
      const formattedLogs = batchedMsgs.map(msg => {
        const timeStr = new Date(msg.timestamp).toLocaleTimeString();
        let payloadDesc = 'Message dispatched';
        if (msg.payload) {
          if (typeof msg.payload === 'string') {
            payloadDesc = msg.payload;
          } else if (msg.payload.message) {
            payloadDesc = msg.payload.message;
          } else if (msg.payload.level && msg.payload.message) {
            payloadDesc = `[${msg.payload.level.toUpperCase()}] ${msg.payload.message}`;
          } else {
            payloadDesc = JSON.stringify(msg.payload).substring(0, 100);
          }
        }
        return `• [${timeStr}] [${msg.type}] ${payloadDesc}`;
      });

      logBufferRef.current = [...formattedLogs, ...logBufferRef.current].slice(0, 50);
      setActiveGovernanceLogs([...logBufferRef.current]);
    }, 1000, 10);

    const unsubBridge = sandboxCommunicationBridge.subscribe((msg) => {
      const isCritical = ['RUNTIME_EXCEPTION', 'EDYA_MOUNT_FAILED', 'PREVIEW_REFRESH_REQUIRED'].includes(msg.type);
      bridgeRegulator.enqueue(msg, isCritical);
    });

    // Seed initial logs
    logBufferRef.current = [
      `• [${new Date().toLocaleTimeString()}] [SYSTEM] Global security policies synchronized with tenant permissions`,
      `• [${new Date().toLocaleTimeString()}] [RBAC] Active user ${currentUser.name} workspace authority established`,
      `• [${new Date().toLocaleTimeString()}] [SECURITY] Global webhook integrity scanner compiled successfully`
    ];
    setActiveGovernanceLogs([...logBufferRef.current]);

    // Initial sweeps on mount
    artifactManager.enforceRetentionPolicy();

    // Load active projects on mount
    const savedProjectsStr = localStorage.getItem("workforceProjects") || localStorage.getItem("edya_ui_workforceProjects");
    if (savedProjectsStr) {
      try {
        const parsed = JSON.parse(savedProjectsStr);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setWorkforceProjects(parsed);
          setSelectedWorkforceProjectId(parsed[0].id);
        }
      } catch (err) {
        console.warn('[EdyaCore] Error parsing workforce projects', err);
      }
    }

    return () => {
      unsubWorkspace();
      unsubPreview();
      unsubSession();
      unsubPause();
      unsubBridge();
      bridgeRegulator.clearQueue();
    };
  }, []);

  // Clean layout assets & drop cached trace subscribers when changing tabs
  useEffect(() => {
    resourceManager.unloadTabAssets(`tab-element-${activeSubTab}`);
  }, [activeSubTab]);

  // Handle workspace re-sweeps when session transitions or project shifts
  useEffect(() => {
    if (selectedWorkforceProjectId) {
      resourceManager.recycleSandboxSession();
    }
  }, [selectedWorkforceProjectId]);

  // Seal session boundary automatically on session ID shifts
  useEffect(() => {
    if (sessionState && sessionState.sessionId) {
      try {
        const boundary = SessionIsolationBoundary.getBoundaryForSession(sessionState.sessionId);
        boundary.enforcesBoundarySeal(sessionState);
        previewRuntime.addLog({
          type: 'info',
          message: `Enforced session isolation boundary seal on ID ${sessionState.sessionId.substring(0, 12).toUpperCase()}`,
          source: 'isolation' as any
        });
      } catch (err: any) {
        console.warn('[EdyaCore] Isolation boundary error', err);
      }
    }
  }, [sessionState?.sessionId]);

  const activeWorkforceProject = workforceProjects.find(p => p.id === selectedWorkforceProjectId) || workforceProjects[0];

  // Core orchestration stats
  const coreStats = [
    { label: "Active Project Repos", value: projects.length.toString(), desc: "Source repositories integrated", icon: Folder, color: "text-indigo-400" },
    { label: "Active Session ID", value: sessionState.sessionId.substring(0, 12).toUpperCase(), desc: "Session tracking telemetry unique GUID", icon: Terminal, color: "text-amber-400" },
    { label: "Canonic Run Steps", value: `${sessionState.artifacts.length} Compiled`, desc: "Total active pipeline compiled steps", icon: FileCode, color: "text-emerald-400" },
    { label: "Compliance Gateway", value: "100% Secure", desc: "Dual approval RBAC validation active", icon: ShieldCheck, color: "text-rose-400" }
  ];

  const operationalWorkflows = [
    { id: "wf-101", name: "Outbound Treasury Multi-sig Escalation", trigger: "Transaction Exceeds £10k", target: "Operations Core Sync", status: "Armed" },
    { id: "wf-102", name: "EMEA Regional SFTP Clearance Dispatcher", trigger: "Cleared Ledger Signature Received", target: "SFTP Secure Queue", status: "Active" },
    { id: "wf-103", name: "Cognitive Self-Healing Log Audit Pipeline", trigger: "Integrations Degradation Event", target: "Recovery Agent Engine", status: "Idle" },
    { id: "wf-104", name: "Design System Token Synchronisation Handshake", trigger: "Figma API Webhook Trigger", target: "Layout Validator Generator", status: "Armed" }
  ];

  const deploymentEnvironments = [
    { name: "Live Production Cluster", url: "https://ops.edya.internal/prod", commit: "v2.5.1-stable", uatStatus: "Success" },
    { name: "Global Clearance Sandbox", url: "https://ops.edya.internal/clearance-uat", commit: "v2.5.2-rc1", uatStatus: "Staged" },
    { name: "Developer Feature Stage", url: "https://ops.edya.internal/dev-staging", commit: "v2.5.3-alpha9", uatStatus: "Building" }
  ];

  return (
    <div className="flex-1 flex flex-col min-h-0 text-left bg-[var(--color-bg-primary)] font-sans text-[var(--color-text-primary)]">
      
      {/* Top Consolidated Action Banner & Metadata */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 p-6 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] shrink-0">
        <div className="space-y-1.5Packed">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-[var(--color-accent)] animate-pulse" />
            <h2 className="text-base font-black uppercase tracking-[0.2em]">EDYA Unified Engine Console</h2>
            <div className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[8px] font-black rounded uppercase tracking-wider">
              Single Authority Active
            </div>
          </div>
          <p className="text-[9.5px] uppercase tracking-widest text-[var(--color-text-tertiary)] font-extrabold">
            Unified Viewport: Workspace state, design reconstruction logs, dynamic agent mesh metrics, and hot preview streams
          </p>
        </div>

        {/* Selected Workforce Project Sync selection menu */}
        <div className="flex items-center gap-3">
          {workforceProjects.length > 0 && (
            <div className="flex items-center gap-2 bg-[var(--color-bg-primary)] px-3 py-1.5 rounded-xl border border-[var(--color-border-dim)]">
              <span className="text-[8px] font-black font-mono text-[var(--color-text-tertiary)] uppercase">Context:</span>
              <select
                value={selectedWorkforceProjectId || ''}
                onChange={(e) => setSelectedWorkforceProjectId(e.target.value)}
                className="bg-transparent border-none text-[10px] font-black uppercase text-[var(--color-text-primary)] outline-none cursor-pointer"
              >
                {workforceProjects.map(proj => (
                  <option key={proj.id} value={proj.id} className="bg-[var(--color-bg-secondary)]">
                    {proj.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Pause controller governance controls */}
          <div className="flex items-center gap-1.5 bg-[var(--color-bg-primary)] p-1 rounded-xl border border-[var(--color-border-dim)]">
            <button
              onClick={() => {
                if (executionState === 'running') {
                  pauseController.pauseExecution();
                } else {
                  // Simulate simple run or resume
                  if (executionState === 'idle') {
                    // Save mock checkpoint first to transition safely
                    pauseController.saveCheckpoint({ step: sessionState.artifacts.length });
                  }
                  pauseController.resumeExecution();
                }
              }}
              className={`p-1.5 rounded-lg transition-all flex items-center justify-center ${
                executionState === 'running' 
                  ? 'bg-amber-500/10 text-amber-500 hover:bg-amber-500/20' 
                  : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
              }`}
            >
              {executionState === 'running' ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
            </button>
            <span className="text-[7.5px] font-mono font-black uppercase px-2 text-[var(--color-text-tertiary)] select-none">
              Orchestrator: {executionState}
            </span>
          </div>

          <button 
            onClick={() => onNavigateToView('builder')}
            className="px-4 py-2 bg-[var(--color-accent)] text-white rounded-xl text-[9.5px] font-black uppercase tracking-widest hover:opacity-90 transition-all flex items-center gap-1.5 shadow-lg shadow-[var(--color-accent)]/10 text-center shrink-0"
          >
            <Wrench className="w-3.5 h-3.5" />
            Launch Autonomous Builder
          </button>
        </div>
      </div>

      {/* Sub Navigation Core Tabs */}
      <div className="flex border-b border-[var(--color-border-dim)] shrink-0 gap-2 overflow-x-auto no-scrollbar px-6 py-2.5 bg-[var(--color-bg-secondary)]">
        {[
          { id: 'platform', label: 'Platform Controls', icon: Layers },
          { id: 'mesh', label: 'Active Agent Mesh', icon: Cpu },
          { id: 'timeline', label: 'Execution Timeline', icon: Clock },
          { id: 'projects', label: 'Ecosystem Projects', icon: Folder },
          { id: 'governance', label: 'Governance Gateway', icon: ShieldCheck },
          { id: 'workflows', label: 'Orchestration Rules', icon: GitBranch },
          { id: 'deployments', label: 'Deploy Environments', icon: Cloud }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveSubTab(tab.id as any);
                workspaceController.updateState({ activePanel: tab.id as any });
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all border ${
                activeSubTab === tab.id 
                  ? 'bg-[var(--color-bg-primary)] text-[var(--color-accent)] border-[var(--color-accent)]/20 shadow-xs' 
                  : 'text-[var(--color-text-tertiary)] bg-transparent border-transparent hover:text-[var(--color-text-primary)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Dynamic Log & Pipeline Status Bar */}
      <div className="px-6 py-2 bg-indigo-950/15 border-b border-[var(--color-border-dim)] flex flex-wrap items-center justify-between text-[8px] font-mono text-[var(--color-text-tertiary)] select-none shrink-0 gap-2">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            CANONICAL PIPELINE STATUS: ACTIVE
          </span>
          <span className="text-[var(--color-border-strong)]">|</span>
          <span>REVISION REF: V{previewState.hotReloadVersion}</span>
          <span className="text-[var(--color-border-strong)]">|</span>
          <span>SANDBOX STATE: {previewState.isReady ? 'READY' : 'PROVISIONING'}</span>
        </div>
        <div className="flex items-center gap-2 text-indigo-400">
          <Activity className="w-3.5 h-3.5 animate-pulse" />
          <span>LATEST LOG: {previewState.logs[previewState.logs.length - 1]?.message || 'Awaiting initial runtime events...'}</span>
        </div>
      </div>

      {/* Primary Sub Tabs Views */}
      <div className="flex-1 min-h-0 flex flex-col overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSubTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="flex-grow flex flex-col min-h-0"
          >

            {/* PLATFORM OVERVIEW */}
            {activeSubTab === 'platform' && (
              <div className="p-6 lg:p-8 space-y-6">
                
                {/* Stats blocks showing dynamic session information */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {coreStats.map((stat, idx) => {
                    const Icon = stat.icon;
                    return (
                      <div 
                        key={idx} 
                        className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl flex flex-col justify-between space-y-3 shrink-0"
                      >
                        <div className="flex justify-between items-start">
                          <span className="text-[9px] uppercase tracking-widest font-black text-[var(--color-text-tertiary)]">{stat.label}</span>
                          <div className={`p-2 bg-[var(--color-bg-primary)] rounded-xl border border-[var(--color-border-dim)] ${stat.color}`}>
                            <Icon className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xl font-black tracking-tight">{stat.value}</p>
                          <p className="text-[8.5px] uppercase font-bold text-[var(--color-text-tertiary)] leading-loose">{stat.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Split grid for graphs & recent consolidated logs */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  
                  {/* Performance graph */}
                  <div className="lg:col-span-8 space-y-6">
                    <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-xs font-black uppercase">Consolidated Pipeline Processing Load</h3>
                          <p className="text-[8px] uppercase font-bold text-[var(--color-text-tertiary)] mt-0.5">Automated compilation cycles and agent communications</p>
                        </div>
                        <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[8px] font-black uppercase rounded-lg">ONLINE METRICS</span>
                      </div>

                      <div className="h-44 flex flex-col justify-end relative pt-4">
                        <svg className="w-full flex-1" viewBox="0 0 500 120" fill="none">
                          <line x1="0" y1="30" x2="500" y2="30" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 6" className="text-[var(--color-border-dim)]" />
                          <line x1="0" y1="60" x2="500" y2="60" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 6" className="text-[var(--color-border-dim)]" />
                          <line x1="0" y1="90" x2="500" y2="90" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 6" className="text-[var(--color-border-dim)]" />
                          <line x1="0" y1="110" x2="500" y2="110" stroke="currentColor" strokeWidth="0.5" className="text-[var(--color-border-dim)]" />
                          <path d="M0 95 L50 82 L100 40 L150 78 L200 45 L250 85 L300 20 L350 42 L400 30 L450 68 L500 15" stroke="var(--color-accent)" strokeWidth="2.5" fill="none" />
                          <path d="M0 95 Q50 82, 100 40 T200 45 T300 20 T400 30 T500 15 L500 120 L0 120 Z" fill="url(#core-fill-consol)" opacity="0.1" />
                          <defs>
                            <linearGradient id="core-fill-consol" x1="0%" y1="0%" x2="0%" y2="100%">
                              <stop offset="0%" stopColor="var(--color-accent)" />
                              <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          <circle cx="300" cy="20" r="4" className="fill-[var(--color-accent)] stroke-[var(--color-bg-primary)] ring-2" />
                        </svg>
                        
                        <div className="flex justify-between items-center text-[7.5px] font-mono text-[var(--color-text-tertiary)] uppercase mt-2 pt-2 border-t border-[var(--color-border-dim)]">
                          <span>Start (00:00)</span>
                          <span>Canonical Sync Pipeline Load</span>
                          <span>Latest (14:52)</span>
                        </div>
                      </div>
                    </div>

                    {/* Dynamic Pipeline Logs Tracker */}
                    <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-4 text-left">
                      <div className="flex justify-between items-center pb-2 border-b border-[var(--color-border-dim)]">
                        <h3 className="text-xs font-black uppercase">Canonical Pipeline Audited Event Trace</h3>
                        <button 
                          onClick={() => previewRuntime.clearLogs()}
                          className="text-[8px] font-bold text-rose-500 uppercase tracking-widest hover:underline"
                        >
                          Flush Logs
                        </button>
                      </div>

                      <div className="space-y-2 max-h-48 overflow-y-auto font-mono text-[9px] text-[var(--color-text-secondary)]">
                        {previewState.logs.length === 0 ? (
                          <div className="py-8 text-center text-[var(--color-text-tertiary)] uppercase font-bold">
                            No telemetry logs captured in the current session pipeline.
                          </div>
                        ) : (
                          [...previewState.logs].reverse().map((log) => (
                            <div key={log.id} className="flex gap-4 hover:bg-[var(--color-bg-primary)]/40 p-1.5 rounded transition-all">
                              <span className="text-[var(--color-text-tertiary)] shrink-0 font-bold">
                                [{new Date(log.timestamp).toLocaleTimeString()}]
                              </span>
                              <span className={`px-1.5 py-0.2 rounded font-bold uppercase text-[7px] shrink-0 self-start ${
                                log.type === 'error' ? 'bg-rose-500/10 text-rose-400' :
                                log.type === 'warn' ? 'bg-amber-500/10 text-amber-500' :
                                log.type === 'info' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-slate-500/10 text-slate-400'
                              }`}>
                                {log.type}
                              </span>
                              <span className="text-[var(--color-text-tertiary)] uppercase font-bold text-[7.5px] shrink-0">
                                {log.source}
                              </span>
                              <span className="font-semibold">{log.message}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Sidebar stats column inside control panel */}
                  <div className="lg:col-span-4 space-y-6">
                    {/* Sandbox authority information card */}
                    <div className="p-5 bg-gradient-to-br from-indigo-500/10 via-[var(--color-accent-dim)]/5 to-transparent border border-[var(--color-border-dim)] rounded-3xl space-y-3">
                      <div className="flex items-center gap-1.5 text-[var(--color-accent)]">
                        <Sparkles className="w-4 h-4 animate-spin text-[var(--color-accent)]" />
                        <span className="text-[9px] uppercase font-black tracking-widest">Compiler Validation</span>
                      </div>
                      <h4 className="text-xs font-black uppercase">Consolidated Pipeline State</h4>
                      <p className="text-[10px] font-semibold text-[var(--color-text-secondary)] leading-loose">
                        Your generated applications execute within an isolated container on host DevPort 3000 mapping, strictly protected under real-time telemetry observation rules.
                      </p>
                      <button 
                        onClick={() => onNavigateToView('builder')}
                        className="w-full text-center py-2 bg-[var(--color-bg-primary)] border border-indigo-500/20 text-indigo-400 hover:text-white hover:bg-indigo-600 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
                      >
                        Launch Interactive Sandbox
                      </button>
                    </div>
                    {/* Mini workspace panel */}
                    <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] uppercase tracking-widest font-black text-[var(--color-text-tertiary)]">Workspace Artifacts & snapshots</span>
                        <button 
                          onClick={() => {
                            const label = `Snapshot ${new Date().toLocaleTimeString()}`;
                            artifactManager.captureSnapshot(label);
                            setSnapshots(artifactManager.getSnapshots());
                          }}
                          className="text-[8px] font-black uppercase text-indigo-400 hover:underline"
                        >
                          + Create Snap
                        </button>
                      </div>

                      {/* Display captured recovery snappoints */}
                      {snapshots.length > 0 && (
                        <div className="space-y-1.5 p-2.5 bg-[var(--color-bg-primary)] rounded-full-none rounded-2xl border border-[var(--color-border-dim)]">
                          <span className="text-[7.5px] uppercase font-black tracking-wider text-[var(--color-text-tertiary)] font-mono">Rollback Snappoints:</span>
                          <div className="space-y-1">
                            {snapshots.map((snap) => (
                              <div key={snap.id} className="flex justify-between items-center text-[8px] font-mono">
                                <span className="truncate text-slate-400 font-bold max-w-[130px]">{snap.label}</span>
                                <button
                                  onClick={() => {
                                    try {
                                      artifactManager.rollbackToSnapshot(snap.id);
                                      setSnapshots(artifactManager.getSnapshots());
                                      previewRuntime.addLog({
                                        type: 'info',
                                        message: `Rolled back workspace to snapshot state: ${snap.label}`,
                                        source: 'snapshots' as any
                                      });
                                    } catch (err: any) {
                                      console.error(err);
                                    }
                                  }}
                                  className="text-amber-500 font-black hover:underline uppercase"
                                >
                                  Rollback
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="space-y-2">
                        {sessionState.artifacts.length === 0 ? (
                          <p className="text-[10px] text-[var(--color-text-tertiary)] uppercase font-semibold leading-relaxed">
                            No files synthesized in this sandbox session yet. Build changes to stream real-time code modifications!
                          </p>
                        ) : (
                          sessionState.artifacts.map((art) => (
                            <div key={art.id} className="p-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex items-center justify-between">
                              <div>
                                <p className="text-[9.5px] font-bold">{art.path}</p>
                                <p className="text-[7.5px] font-bold uppercase text-[var(--color-text-tertiary)] mt-0.5">{art.language}</p>
                              </div>
                              <span className="text-[7.5px] font-black uppercase text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">Synced</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* LIVE RUNTIME GOVERNORS & INTEGRATION PLATFORM */}
                    <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-4">
                      <div className="flex justify-between items-center pb-2 border-b border-[var(--color-border-dim)]">
                        <div className="flex items-center gap-1.5">
                          <Gauge className="w-3.5 h-3.5 text-[var(--color-accent)] shrink-0 animate-pulse" />
                          <span className="text-[9px] uppercase tracking-widest font-black text-[var(--color-text-primary)]">Enterprise Runtime Governors</span>
                        </div>
                        <div className="px-1.5 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-[7px] text-emerald-400 font-extrabold rounded uppercase tracking-wider">
                          Fully Governed
                        </div>
                      </div>

                      {/* Direct Thread Controls & Step Tick */}
                      <div className="space-y-2">
                        <span className="text-[7.5px] font-black uppercase font-mono text-[var(--color-text-tertiary)]">Loop & Memory Schedulers:</span>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => {
                              autonomousExecutionOrchestrator.forceManualStep();
                              previewRuntime.addLog({
                                type: 'info',
                                message: 'Triggered manual tick cycle step on global Autonomous Execution Orchestrator',
                                source: 'orchestrator' as any
                              });
                            }}
                            className="py-1.5 px-2 bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[8.5px] text-[var(--color-text-primary)] font-black uppercase rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
                          >
                            <Play className="w-2.5 h-2.5 text-emerald-400" /> Manual Step
                          </button>
                          <button
                            onClick={() => {
                              resourceManager.recycleSandboxSession();
                              executionMemoryManager.clear();
                              previewRuntime.addLog({
                                type: 'info',
                                message: 'Discharged stale memory traces and reclaimed active sandbox container tokens.',
                                source: 'gov_officer' as any
                              });
                            }}
                            className="py-1.5 px-2 bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[8.5px] text-rose-400 font-black uppercase rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
                          >
                            <RefreshCw className="w-2.5 h-2.5" /> Purge Memory
                          </button>
                        </div>
                      </div>

                      {/* Self-Healing Outages Matrix */}
                      <div className="space-y-2 pt-2 border-t border-[var(--color-border-dim)]">
                        <div className="flex justify-between items-center text-[7.5px] font-mono uppercase font-black text-[var(--color-text-tertiary)]">
                          <span>Dynamic Topology Failovers:</span>
                          <button
                            onClick={() => {
                              DynamicRuntimeTopologyManager.getInstance().triggerOutageSimulation('gpu-rtx-4090', 'VRAM_EXHAUSTION');
                            }}
                            className="text-[7px] text-indigo-400 uppercase tracking-widest hover:underline"
                          >
                            + Mock Outage
                          </button>
                        </div>

                        <div className="space-y-1.5 max-h-24 overflow-y-auto">
                          {activeOutages.length === 0 ? (
                            <div className="p-2 text-center text-[8px] bg-[var(--color-bg-primary)] border border-dashed border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] rounded-xl font-bold uppercase select-none">
                              No active outages. Topologies optimal.
                            </div>
                          ) : (
                            activeOutages.map((outage) => (
                              <div key={outage.id} className="p-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl space-y-1">
                                <div className="flex justify-between items-center">
                                  <span className="text-[8px] font-mono font-bold text-slate-400 bg-[var(--color-bg-secondary)] px-1 py-0.2 rounded shrink-0">
                                    {outage.type}
                                  </span>
                                  <span className={`px-1 rounded text-[7px] font-black uppercase tracking-wider shrink-0 select-none ${
                                    outage.resolved ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                                  }`}>
                                    {outage.resolved ? 'RESOLVED' : 'ACTIVE'}
                                  </span>
                                </div>
                                <p className="text-[8px] font-medium text-slate-400 lowercase italic leading-relaxed truncate">
                                  {outage.recoveryAction}
                                </p>
                                {!outage.resolved && (
                                  <button
                                    onClick={() => {
                                      DynamicRuntimeTopologyManager.getInstance().resolveOutage(outage.id);
                                    }}
                                    className="w-full text-center py-0.5 mt-1 text-[7px] font-black tracking-widest bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 uppercase rounded transition-all cursor-pointer"
                                  >
                                    Execute Self-Heal Protocol
                                  </button>
                                )}
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      {/* Decoupled Asynchronous Event Bus */}
                      <div className="space-y-2 pt-2 border-t border-[var(--color-border-dim)]">
                        <div className="flex justify-between items-center text-[7.5px] font-mono uppercase font-black text-[var(--color-text-tertiary)]">
                          <span>Agent Event Bus Channels:</span>
                          <button
                            onClick={() => {
                              AgentEventBus.getInstance().publish({
                                sourceAgentId: 'ConsoleGovernor',
                                eventType: 'DATA_PROCESSED',
                                payload: { pingMs: 14 }
                              });
                            }}
                            className="text-[7px] text-cyan-400 uppercase tracking-widest hover:underline"
                          >
                            Broadcast Diagnostic
                          </button>
                        </div>
                        <div className="max-h-24 overflow-y-auto pl-2 border-l border-[var(--color-border-dim)] space-y-1">
                          {eventBusHistory.slice(0, 3).map((ev) => (
                            <div key={ev.id} className="text-[7.5px] font-mono text-[var(--color-text-tertiary)] flex flex-col">
                              <span className="font-bold text-slate-400">
                                [{new Date(ev.timestamp).toLocaleTimeString()}] {ev.sourceAgentId} → {ev.eventType}
                              </span>
                              <span className="text-[7px] text-slate-500 font-semibold truncate">
                                msg delivered with index: {ev.id}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Runtime Recovery Coordinator Logs */}
                      <div className="space-y-2 pt-2 border-t border-[var(--color-border-dim)]">
                        <span className="text-[7.5px] font-mono uppercase font-black text-[var(--color-text-tertiary)]">Reliability & Recovery Actions:</span>
                        <div className="max-h-24 overflow-y-auto pl-2 border-l border-orange-500/30 space-y-1 font-mono text-[7.5px] text-[var(--color-text-tertiary)] pb-1">
                          {recoveryLogs.slice(0, 3).map((log) => (
                            <div key={log.id} className="flex gap-1.5">
                              <span className="text-orange-400 font-bold">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                              <span className="font-semibold text-slate-400 truncate">{(log as any).actionDescription}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* AGENT MESH WORKSPACE VIEW */}
            {activeSubTab === 'mesh' && (
              <div className="flex-1 min-h-0 flex flex-col p-4">
                <div className="flex justify-between items-center px-4 py-2 border-b border-[var(--color-border-dim)] shrink-0 bg-[var(--color-bg-secondary)] rounded-t-2xl">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-indigo-400" />
                    <span className="text-[10px] font-black uppercase tracking-wider">ACTIVE AGENT MESH MONITOR WORKSPACE</span>
                  </div>
                  <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase font-bold">
                    Subsystem Node Context: {activeWorkforceProject?.name || "System Base Registry"}
                  </span>
                </div>
                <div className="flex-1 min-h-0 border-x border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] rounded-b-2xl overflow-hidden flex flex-col">
                  {/* Embed Canonical Agent Mesh Workspace */}
                  {activeWorkforceProject ? (
                    <AgentMeshWorkspace 
                      activeProject={activeWorkforceProject} 
                      currentUser={currentUser} 
                    />
                  ) : (
                    <div className="flex-grow flex flex-col items-center justify-center p-8 bg-[var(--color-bg-secondary)]">
                      <Cpu className="w-12 h-12 text-[var(--color-text-tertiary)] animate-pulse mb-4" />
                      <p className="text-xs uppercase tracking-widest font-mono font-black text-[var(--color-text-tertiary)]">
                        Please establish at least one workforce project directory to initialise the unified metadata mesh telemetry matrix views.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* EXECUTION TIMELINE VIEW */}
            {activeSubTab === 'timeline' && (
              <div className="flex-1 min-h-0 flex flex-col p-4">
                <div className="flex-grow flex flex-col border border-[var(--color-border-dim)] rounded-2xl overflow-hidden">
                  <ExecutionTimelineVisualizer />
                </div>
              </div>
            )}

            {/* ECOSYSTEM PROJECTS */}
            {activeSubTab === 'projects' && (
              <div className="p-6 md:p-8 space-y-4">
                <div className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl flex items-center gap-3">
                  <Search className="w-4 h-4 text-[var(--color-text-tertiary)] shrink-0" />
                  <input 
                    type="text"
                    placeholder="Query workspace projects database..."
                    className="flex-1 bg-transparent border-none text-[10.5px] font-mono font-bold focus:outline-none placeholder-slate-500"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {projects.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase())).map((proj) => (
                    <div
                      key={proj.id}
                      className="p-5 rounded-3xl border text-left transition-all flex flex-col justify-between space-y-4 border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]"
                    >
                      <div>
                        <div className="flex justify-between items-center">
                          <h4 className="text-xs font-black uppercase">{proj.name}</h4>
                          <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${
                            proj.status === 'active' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-slate-500/10 text-slate-500'
                          }`}>
                            {proj.status === 'active' ? 'ACTIVE' : 'IDLE'}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-2 truncate font-semibold leading-relaxed">
                          {proj.description || "Custom enterprise operational workspace."}
                        </p>
                      </div>

                      <div className="flex justify-between items-center text-[8px] font-mono text-[var(--color-text-tertiary)] pt-3 border-t border-[var(--color-border-dim)]">
                        <span>Commit: {(proj as any).gitBranch || 'master'}</span>
                        <span>{(proj as any).commits?.length || 0} Commit Traces</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* GOVERNANCE CONTROLS */}
            {activeSubTab === 'governance' && (
              <div className="p-6 md:p-8 space-y-6">
                <div className="p-6 bg-[var(--color-bg-secondary)] border border-dashed border-[var(--color-border-dim)] rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-xs font-black uppercase text-rose-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-rose-400" />
                      Global Enterprise Sandbox Restrictions
                    </h3>
                    <p className="text-[10px] font-semibold text-[var(--color-text-secondary)] leading-loose max-w-xl">
                      All AI Engine activities are logged, vetted, and subject to Role-Based Access Controls (RBAC) dual-approval mechanisms before dispatching live runtime changes.
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-xl text-[8.5px] font-black uppercase tracking-wider">
                    Compliance Layer 1 Active
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-4">
                    <h4 className="text-xs font-black uppercase flex items-center justify-between">
                      <span>Compliance Audit Logs</span>
                      <span className="text-[7px] font-mono text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded uppercase tracking-wider font-bold">Throttled via Stream Regulator (1s)</span>
                    </h4>
                    
                    <div className="space-y-2.5 font-mono text-[8px] text-slate-300 leading-relaxed pl-2 border-l border-[var(--color-border-dim)] max-h-56 overflow-y-auto">
                      {activeGovernanceLogs.length === 0 ? (
                        <p className="text-slate-500">• Readying secure system sandbox event logs...</p>
                      ) : (
                        activeGovernanceLogs.map((log, index) => (
                          <p key={index} className="truncate tracking-wide text-slate-400 font-semibold">{log}</p>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-4">
                    <h4 className="text-xs font-black uppercase">Enforced Guardrails</h4>
                    
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { l: "Container DevPort Target", v: "3000 Exclusive", status: "Secure" },
                        { l: "Iframe Sandbox Flags", v: PreviewSandboxSecurity.getSecuredSandboxFlags().substring(0, 22) + "...", status: "Enforced" },
                        { l: "Content Security Policy (CSP)", v: "Origin Whitelist CSP", status: "Enforced" },
                        { l: "PostMessage Verification", v: "Sandbox Bridge Bound", status: "Active" },
                        { l: "Micro-Component HMR Patch", v: "State Preservation", status: "Active" },
                        { l: "Execution Refresh Throttle", v: "400ms Debounce", status: "Enabled" }
                      ].map((gd, i) => (
                        <div key={i} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl flex flex-col justify-between">
                          <span className="text-[7px] font-black uppercase text-slate-400 leading-normal">{gd.l}</span>
                          <span className="text-[9px] font-mono font-black mt-1 text-slate-200">{gd.v}</span>
                          <span className="text-[7px] uppercase font-bold text-emerald-500 mt-1 flex items-center gap-1">
                            <Check className="w-2.5 h-2.5" />
                            {gd.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ORCHESTRATION RULES WORKFLOWS */}
            {activeSubTab === 'workflows' && (
              <div className="p-6 md:p-8">
                <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-4">
                  <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-3">
                    <h3 className="text-xs font-black uppercase">Active Serverless Orchestration Rules</h3>
                    <span className="text-[8px] font-black uppercase text-slate-400 tracking-wider">4 Dispatch Paths</span>
                  </div>

                  <div className="divide-y divide-[var(--color-border-dim)] text-[9.5px]">
                    {operationalWorkflows.map((wf) => (
                      <div key={wf.id} className="py-3 flex justify-between items-center">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[8px] font-mono font-bold text-slate-400 bg-[var(--color-bg-primary)] px-1 py-0.5 rounded">{wf.id}</span>
                            <p className="font-black">{wf.name}</p>
                          </div>
                          <p className="text-[8px] font-semibold text-[var(--color-text-tertiary)] uppercase mt-0.5">Condition: {wf.trigger} → Target Handshake: {wf.target}</p>
                        </div>

                        <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[8px] font-black uppercase tracking-wider rounded-lg">
                          {wf.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* DEPLOYMENTS FEED */}
            {activeSubTab === 'deployments' && (
              <div className="p-6 md:p-8">
                <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-4">
                  <h3 className="text-xs font-black uppercase">Production Deployment Systems</h3>
                  
                  <div className="space-y-3">
                    {deploymentEnvironments.map((env, i) => (
                      <div key={i} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl flex items-center justify-between">
                        <div>
                          <p className="text-[10px] font-black uppercase">{env.name}</p>
                          <a href="#" className="text-[8.5px] font-mono text-[var(--color-text-tertiary)] hover:underline flex items-center gap-1 mt-0.5">
                            {env.url} <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        </div>

                        <div className="flex items-center gap-4">
                          <span className="text-[8.5px] font-mono text-slate-400 uppercase">Commit: <span className="font-bold">{env.commit}</span></span>
                          <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                            env.uatStatus === 'Success' ? 'bg-emerald-500/10 text-emerald-400' :
                            env.uatStatus === 'Staged' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-amber-500/10 text-amber-500'
                          }`}>
                            {env.uatStatus}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
