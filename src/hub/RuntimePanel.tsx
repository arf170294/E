import React, { useState, useEffect, useRef } from 'react';
import { 
  Eye, Layers, RefreshCcw, PlayCircle, Bot, Settings2, Cpu, PauseCircle, 
  XCircle, RotateCcw, Gavel, Siren, EyeOff, CheckCircle2, AlertCircle, Clock, Zap,
  Save, Database, Sparkles, Smartphone, Moon, Type, Check, HelpCircle,
  Activity, FileCode, Server, ShieldCheck, ArrowUpRight
} from 'lucide-react';
import { Section, StatCard } from '../components/shared/Section';
import { ControlBar } from '../components/shared/ControlBar';
import { DataTable } from '../components/shared/DataTable';
import { User } from '../types';
import { experienceBlueprintService, PRESETS } from '../services/experienceBlueprintService';
import { DesignConfigManager } from '../agents/design/config/designConfigManager';

interface RuntimePanelProps {
  currentUser?: User;
  modificationForm?: any;
  setModificationForm?: (val: any) => void;
  governedTasks?: any[];
  setGovernedTasks?: React.Dispatch<React.SetStateAction<any[]>>;
  addLog?: (type: string, domain: string, msg: string) => void;
  simTier?: string;
  setSimTier?: (tier: any) => void;
  dynSuperAdminLimit?: number;
  setDynSuperAdminLimit?: (val: number) => void;
  governedSubTab?: string;
  setGovernedSubTab?: (tab: string) => void;
  runawayMitigationEnabled?: boolean;
  setRunawayMitigationEnabled?: (val: boolean) => void;
  recursivePreventionEnabled?: boolean;
  setRecursivePreventionEnabled?: (val: boolean) => void;
  maxApiExecutionLimit?: number;
  setMaxApiExecutionLimit?: (val: number) => void;
  abnormalTokenSpeedLimit?: number;
  setAbnormalTokenSpeedLimit?: (val: number) => void;
  stormPreventionActive?: boolean;
  setStormPreventionActive?: (val: boolean) => void;
  models?: any[];
  setModels?: React.Dispatch<React.SetStateAction<any[]>>;
  defaultSubTab?: string;
}

export const RuntimePanel: React.FC<RuntimePanelProps> = ({
  currentUser: propCurrentUser,
  modificationForm: propModificationForm,
  setModificationForm: propSetModificationForm,
  governedTasks: propGovernedTasks,
  setGovernedTasks: propSetGovernedTasks,
  addLog: propAddLog,
  simTier: propSimTier,
  setSimTier: propSetSimTier,
  dynSuperAdminLimit: propDynSuperAdminLimit,
  setDynSuperAdminLimit: propSetDynSuperAdminLimit,
  governedSubTab: propGovernedSubTab,
  setGovernedSubTab: propSetGovernedSubTab,
  runawayMitigationEnabled: propRunawayMitigationEnabled,
  setRunawayMitigationEnabled: propSetRunawayMitigationEnabled,
  recursivePreventionEnabled: propRecursivePreventionEnabled,
  setRecursivePreventionEnabled: propSetRecursivePreventionEnabled,
  maxApiExecutionLimit: propMaxApiExecutionLimit,
  setMaxApiExecutionLimit: propSetMaxApiExecutionLimit,
  abnormalTokenSpeedLimit: propAbnormalTokenSpeedLimit,
  setAbnormalTokenSpeedLimit: propSetAbnormalTokenSpeedLimit,
  stormPreventionActive: propStormPreventionActive,
  setStormPreventionActive: propSetStormPreventionActive,
  models,
  setModels,
  defaultSubTab,
}) => {
  // Fallback to local state hooks if props not provided (full Hub encapsulation)
  const [localCurrentUser] = useState<any>({ id: 'usr-admin', name: 'Super Admin', role: 'super_admin' });
  const currentUser = propCurrentUser || localCurrentUser;

  const [localModificationForm, setLocalModificationForm] = useState<any>(null);
  const modificationForm = propModificationForm !== undefined ? propModificationForm : localModificationForm;
  const setModificationForm = propSetModificationForm || setLocalModificationForm;

  const [localGovernedTasks, setLocalGovernedTasks] = useState<any[]>([
    { id: 'gov-01', title: 'Compile Secure Engine AST', type: 'execution', priority: 'High', status: 'completed', acuWeight: 15, maxDuration: '5m', maxRetries: 3, maxExecutionDepth: 2, tokenLimitEst: 50000, cost: 'Low' },
    { id: 'gov-02', title: 'Verify Gateway Token Signatures', type: 'watcher', priority: 'Critical', status: 'active', acuWeight: 25, maxDuration: 'persistent', maxRetries: 5, maxExecutionDepth: 5, tokenLimitEst: 200000, cost: 'Medium' },
    { id: 'gov-03', title: 'Sync Workforce Project Metastore', type: 'workflow', priority: 'Medium', status: 'queued', acuWeight: 10, maxDuration: '1h', maxRetries: 2, maxExecutionDepth: 1, tokenLimitEst: 80000, cost: 'Medium' },
    { id: 'gov-04', title: 'NIM Endpoint Sampling Benchmark', type: 'automation', priority: 'High', status: 'active', acuWeight: 30, maxDuration: '5m', maxRetries: 3, maxExecutionDepth: 3, tokenLimitEst: 150000, cost: 'Medium' },
    { id: 'gov-05', title: 'Audit Administrator Actions Log', type: 'watcher', priority: 'Low', status: 'completed', acuWeight: 5, maxDuration: '24h', maxRetries: 1, maxExecutionDepth: 1, tokenLimitEst: 10000, cost: 'Low' }
  ]);
  const governedTasks = propGovernedTasks !== undefined ? propGovernedTasks : localGovernedTasks;
  const setGovernedTasks = propSetGovernedTasks || setLocalGovernedTasks;

  const addLog = propAddLog || ((type: string, domain: string, msg: string) => {
    console.log(`[Runtime Panel Log] [${type.toUpperCase()}] [${domain}] ${msg}`);
  });

  const [localSimTier, setLocalSimTier] = useState<string>('super_admin');
  const simTier = propSimTier || localSimTier;
  const setSimTier = propSetSimTier || setLocalSimTier;

  const [localDynSuperAdminLimit, setLocalDynSuperAdminLimit] = useState<number>(150);
  const dynSuperAdminLimit = propDynSuperAdminLimit !== undefined ? propDynSuperAdminLimit : localDynSuperAdminLimit;
  const setDynSuperAdminLimit = propSetDynSuperAdminLimit || setLocalDynSuperAdminLimit;

  const [localGovernedSubTab, setLocalGovernedSubTab] = useState<string>(defaultSubTab || 'orchestrator');
  const governedSubTab = propGovernedSubTab || localGovernedSubTab;
  const setGovernedSubTab = propSetGovernedSubTab || setLocalGovernedSubTab;

  const [localRunawayMitigationEnabled, setLocalRunawayMitigationEnabled] = useState<boolean>(true);
  const runawayMitigationEnabled = propRunawayMitigationEnabled !== undefined ? propRunawayMitigationEnabled : localRunawayMitigationEnabled;
  const setRunawayMitigationEnabled = propSetRunawayMitigationEnabled || setLocalRunawayMitigationEnabled;

  const [localRecursivePreventionEnabled, setLocalRecursivePreventionEnabled] = useState<boolean>(true);
  const recursivePreventionEnabled = propRecursivePreventionEnabled !== undefined ? propRecursivePreventionEnabled : localRecursivePreventionEnabled;
  const setRecursivePreventionEnabled = propSetRecursivePreventionEnabled || setLocalRecursivePreventionEnabled;

  const [localMaxApiExecutionLimit, setLocalMaxApiExecutionLimit] = useState<number>(300);
  const maxApiExecutionLimit = propMaxApiExecutionLimit !== undefined ? propMaxApiExecutionLimit : localMaxApiExecutionLimit;
  const setMaxApiExecutionLimit = propSetMaxApiExecutionLimit || setLocalMaxApiExecutionLimit;

  const [localAbnormalTokenSpeedLimit, setLocalAbnormalTokenSpeedLimit] = useState<number>(250000);
  const abnormalTokenSpeedLimit = propAbnormalTokenSpeedLimit !== undefined ? propAbnormalTokenSpeedLimit : localAbnormalTokenSpeedLimit;
  const setAbnormalTokenSpeedLimit = propSetAbnormalTokenSpeedLimit || setLocalAbnormalTokenSpeedLimit;

  const [localStormPreventionActive, setLocalStormPreventionActive] = useState<boolean>(false);
  const stormPreventionActive = propStormPreventionActive !== undefined ? propStormPreventionActive : localStormPreventionActive;
  const setStormPreventionActive = propSetStormPreventionActive || setLocalStormPreventionActive;

  // --- Interface Memory states ---
  const [scopes, setScopes] = useState<any[]>([]);
  const [selectedScope, setSelectedScope] = useState<string>("global");
  const [blueprintText, setBlueprintText] = useState<string>("");
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<"clean" | "draft" | "saving" | "saved">("clean");
  const autosaveTimerRef = useRef<NodeJS.Timeout | null>(null);

  // --- Model discovery registration local states ---
  const [customRegName, setCustomRegName] = useState('');
  const [customRegProviderId, setCustomRegProviderId] = useState('p-ollama');
  const [customRegParams, setCustomRegParams] = useState('7B-Q4_K');
  const [customRegContext, setCustomRegContext] = useState('8k');
  const [customRegEngineState, setCustomRegEngineState] = useState('Self-hosted');
  const [isProbingActive, setIsProbingActive] = useState(false);
  const [activeProbingLogs, setActiveProbingLogs] = useState<string[]>([]);

  // --- AI Runtime Settings local states ---
  const [injectionPlacement, setInjectionPlacement] = useState<'sys' | 'user' | 'bypass'>('sys');
  const [customNvidiaSystemPrompt, setCustomNvidiaSystemPrompt] = useState(
    `# NVIDIA NIM Optimisation instructions\n- Enforce strict JSON output schemas where relevant.\n- Custom streaming token length: 2048.\n- Minimize explanation verbosity; focus output on pure code blocks.`
  );

  // Load scope projects list on mount
  useEffect(() => {
    const savedProjects = localStorage.getItem("workforceProjects") || localStorage.getItem("edya_ui_workforceProjects");
    if (savedProjects) {
       try {
         const parsed = JSON.parse(savedProjects);
         if (Array.isArray(parsed)) {
           setScopes(parsed.map(p => ({ id: p.id, name: p.name, description: p.description })));
         }
       } catch (e) {}
    } else {
       setScopes([
         { id: "proj-01", name: "Fintech Analytics Engine" }
       ]);
    }
  }, []);

  // Reload blueprint when scope changes
  useEffect(() => {
    const text = experienceBlueprintService.getBlueprint(selectedScope === "global" ? null : selectedScope);
    setBlueprintText(text);
    setSaveStatus("clean");
    setIsSaved(false);
  }, [selectedScope]);

  // Handle blueprint manual saving
  const handleSaveBlueprint = () => {
    setSaveStatus("saving");
    experienceBlueprintService.saveBlueprint(
      selectedScope === "global" ? null : selectedScope,
      blueprintText
    );
    setTimeout(() => {
      setSaveStatus("saved");
      setIsSaved(true);
      setTimeout(() => {
        setIsSaved(false);
      }, 2000);
    }, 600);
  };

  // Handle blueprint typing with autosave debouncer
  const handleChangeBlueprint = (val: string) => {
    setBlueprintText(val);
    setSaveStatus("draft");

    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
    }
    autosaveTimerRef.current = setTimeout(() => {
      experienceBlueprintService.saveBlueprint(
        selectedScope === "global" ? null : selectedScope,
        val
      );
      setSaveStatus("saved");
    }, 1200);
  };

  // Handle blueprint resetting
  const handleResetBlueprint = () => {
    if (confirm("Reset current blueprint constraints to default system rules? All local edits will be cleared.")) {
      const resetText = experienceBlueprintService.resetBlueprint(
        selectedScope === "global" ? null : selectedScope
      );
      setBlueprintText(resetText);
      setSaveStatus("clean");
    }
  };

  // Handle preload presets
  const handleLoadPreset = (presetKey: string) => {
    const preset = PRESETS[presetKey];
    if (preset) {
      handleChangeBlueprint(preset);
      setSaveStatus("saving");
      setTimeout(() => {
         setSaveStatus("saved");
      }, 500);
    }
  };

  const getAutonomousLimit = () => {
    if (simTier === 'super_admin') return dynSuperAdminLimit;
    if (simTier === 'developer') return 75;
    if (simTier === 'business') return 40;
    if (simTier === 'pro') return 20;
    return 10;
  };

  return (
    <div className="animate-in fade-in duration-300 w-full flex-1 flex flex-col min-h-0 min-w-0 overflow-y-auto p-4 md:p-8 space-y-8 pb-32 font-sans">
      {/* Modal for modifying orchestration limits/tasks */}
      {modificationForm && (
        <div className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl p-6 max-w-md w-full space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-3">
              <h4 className="font-bold text-sm text-[var(--color-text-primary)]">Modify Orchestration Parameters</h4>
              <button 
                onClick={() => setModificationForm(null)} 
                className="p-1 px-2 hover:bg-black/5 rounded-lg text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors"
              >
                ✕
              </button>
            </div>
            
            <p className="text-xs text-[var(--color-text-tertiary)] leading-relaxed font-sans">
              Adjust limits and priority for <strong className="text-[var(--color-text-secondary)]">"{modificationForm.title}"</strong> before execution.
            </p>

            <div className="space-y-4 text-xs font-sans">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block">Priority Tier</label>
                <select 
                  value={modificationForm.priority}
                  onChange={(e) => setModificationForm({...modificationForm, priority: e.target.value as any})}
                  className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl py-2 px-3 text-xs font-bold text-[var(--color-text-primary)] outline-none"
                >
                  <option value="Critical">Critical (e.g. Fraud, Recovery, Security)</option>
                  <option value="High">High (e.g. Real-time, Customer Escalation)</option>
                  <option value="Medium">Medium (e.g. CRM Sync, Monitoring)</option>
                  <option value="Low">Low (e.g. Analytics, Background Job)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block">Duration Constraint</label>
                <select 
                  value={modificationForm.maxDuration}
                  onChange={(e) => setModificationForm({...modificationForm, maxDuration: e.target.value as any})}
                  className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl py-2 px-3 text-xs font-bold text-[var(--color-text-primary)] outline-none"
                >
                  <option value="5m">5 Minutes Maximum</option>
                  <option value="1h">1 Hour Maximum</option>
                  <option value="24h">24 Hours Maximum</option>
                  <option value="persistent">Persistent Monitoring</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block">Token Allocation Cap</label>
                <input 
                  type="number" 
                  step={10000}
                  value={modificationForm.tokenLimitEst}
                  onChange={(e) => setModificationForm({...modificationForm, tokenLimitEst: Math.max(0, parseInt(e.target.value) || 0)})}
                  className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl py-2 px-3 text-xs font-bold text-[var(--color-text-primary)] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block">Max Retry Retries</label>
                  <input 
                    type="number" 
                    min={1} 
                    max={10}
                    value={modificationForm.maxRetries}
                    onChange={(e) => setModificationForm({...modificationForm, maxRetries: Math.max(1, parseInt(e.target.value) || 1)})}
                    className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl py-2 px-3 text-xs font-bold text-[var(--color-text-primary)] outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block">Max Execution Depth</label>
                  <input 
                    type="number" 
                    min={1} 
                    max={10}
                    value={modificationForm.maxExecutionDepth}
                    onChange={(e) => setModificationForm({...modificationForm, maxExecutionDepth: Math.max(1, parseInt(e.target.value) || 1)})}
                    className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl py-2 px-3 text-xs font-bold text-[var(--color-text-primary)] outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-[var(--color-border-dim)] justify-end font-sans">
              <button 
                onClick={() => setModificationForm(null)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  setGovernedTasks(prev => prev.map(t => t.id === modificationForm.id ? {
                    ...t,
                    priority: modificationForm.priority,
                    maxDuration: modificationForm.maxDuration,
                    tokenLimitEst: modificationForm.tokenLimitEst,
                    maxRetries: modificationForm.maxRetries,
                    maxExecutionDepth: modificationForm.maxExecutionDepth,
                    cost: modificationForm.tokenLimitEst > 250000 ? 'High' : modificationForm.tokenLimitEst > 80000 ? 'Medium' : 'Low'
                  } : t));
                  addLog('updated', 'task_governance', `Applied workspace limits tuning to task: ${modificationForm.title}`);
                  setModificationForm(null);
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Apply Parameters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header Intro and Dynamic Limits Header Card */}
      <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--color-border-dim)] pb-5 font-sans">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-[9px] font-black uppercase text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 rounded-md">Autonomous Core</span>
              <span className="px-2 py-0.5 text-[9px] font-black uppercase text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-md">RBAC Governor</span>
              <span className="px-2 py-0.5 text-[9px] font-black uppercase text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-md">Priority-Aware</span>
            </div>
            <h3 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">Autonomous Task Governance</h3>
            <p className="text-xs text-[var(--color-text-tertiary)] max-w-2xl leading-relaxed">
              Configure priority-based scheduling, safe durational limitations, human authorisation handshakes, and advanced throttling policies. Guided under the British English system protection guidelines.
            </p>
          </div>
          
          <div className="space-y-1.5 min-w-[200px]">
            <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">Simulation Authority Tier</label>
            <select 
              value={simTier}
              onChange={(e) => {
                const val = e.target.value as any;
                setSimTier(val);
                addLog('updated', 'runtime_governance', `Subscription tier simulated as: ${val.toUpperCase()}`);
              }}
              className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-xl py-2 px-3 text-xs font-bold text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent)] transition-all select-none"
            >
              <option value="public_user">Public User (Limited Authority)</option>
              <option value="pro">Pro User (Up to Medium Authority)</option>
              <option value="business">Business User (Moderate Authority)</option>
              <option value="developer">Developer (High Authority)</option>
              <option value="super_admin">Super Admin (Dynamic System Overlord)</option>
            </select>
          </div>
        </div>

        {/* Target limits indicator cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-sans">
          <div className="p-4 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] space-y-1">
            <span className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider block">Allocated Limit</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-black text-[var(--color-text-primary)]">{getAutonomousLimit()}</span>
              <span className="text-xs text-[var(--color-text-tertiary)] font-bold">Concurrent Tasks</span>
            </div>
            <p className="text-[10px] text-[var(--color-text-tertiary)] leading-normal mt-1">
              {simTier === 'super_admin' ? 'Dynamic system-managed allocation.' : 'Fixed RBAC ceiling constraint.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] space-y-1">
            <span className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider block">Active Allocation</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-black text-[var(--color-text-primary)]">
                {governedTasks.filter(t => ['active', 'paused', 'queued', 'awaiting approval'].includes(t.status)).length}
              </span>
              <span className="text-xs text-[var(--color-text-tertiary)] font-bold">/ {getAutonomousLimit()} Tasks</span>
            </div>
            <div className="w-full bg-[var(--color-border-dim)] h-1.5 rounded-full overflow-hidden mt-1 px-0">
              <div 
                className="h-full bg-indigo-500 rounded-full transition-all" 
                style={{ width: `${Math.min(100, (governedTasks.filter(t => ['active', 'paused', 'queued', 'awaiting approval'].includes(t.status)).length / getAutonomousLimit()) * 100)}%` }}
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] space-y-1">
            <span className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider block">Autonomous Capacity Units (ACU)</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-black text-indigo-400">
                {governedTasks
                  .filter(t => ['active', 'paused', 'queued', 'awaiting approval'].includes(t.status))
                  .reduce((acc, t) => acc + t.acuWeight, 0)}
              </span>
              <span className="text-xs text-[var(--color-text-tertiary)] font-bold">ACUs Utilised</span>
            </div>
            <p className="text-[10px] text-[var(--color-text-tertiary)] leading-normal mt-1 italic">
              Operational load capacity mapped dynamically to current workspace priorities.
            </p>
          </div>
        </div>

        {/* Super Admin Limit custom toggle slider */}
        {simTier === 'super_admin' && (
          <div className="p-4 bg-indigo-500/5 rounded-2xl border border-indigo-500/10 space-y-3 animate-in slide-in-from-top-2 duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-indigo-400 uppercase tracking-wide">Administrator Throttle Controller</p>
                <p className="text-[10px] text-[var(--color-text-tertiary)]">Slide to adjust the dynamic workspace concurrency limit in real-time.</p>
              </div>
              <span className="px-3 py-1 bg-indigo-500/15 border border-indigo-500/20 text-xs font-black text-indigo-400 rounded-lg">{dynSuperAdminLimit} Max Tasks</span>
            </div>
            <input 
              type="range"
              min={5}
              max={300}
              step={5}
              value={dynSuperAdminLimit}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                setDynSuperAdminLimit(val);
                addLog('updated', 'runtime_limit', `Super Admin concurrency ceiling adjusted to: ${val}`);
              }}
              className="w-full accent-indigo-500 h-1.5 bg-[var(--color-border-dim)] rounded-full outline-none"
            />
          </div>
        )}
      </div>

      {/* Sub-tabs system for EDYA Task Priority, Approval queue, and Throttling/Dependency sandboxes */}
      <div className="flex items-center gap-1 border-b border-[var(--color-border-dim)] pb-px font-sans overflow-x-auto whitespace-nowrap scrollbar-none">
        <button 
          onClick={() => setGovernedSubTab('orchestrator')}
          className={`px-4 py-2.5 text-xs font-bold tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
            governedSubTab === 'orchestrator' 
              ? 'border-indigo-500 text-[var(--color-text-primary)] font-black' 
              : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
          }`}
        >
          Orchestration Space
        </button>
        <button 
          onClick={() => setGovernedSubTab('approvals')}
          className={`px-4 py-2.5 text-xs font-bold tracking-wider uppercase border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            governedSubTab === 'approvals' 
              ? 'border-indigo-500 text-[var(--color-text-primary)] font-black' 
              : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
          }`}
        >
          <span>Central Approval Queue</span>
          {governedTasks.filter(t => t.status === 'awaiting approval').length > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black leading-none animate-pulse">
              {governedTasks.filter(t => t.status === 'awaiting approval').length} Actionable
            </span>
          )}
        </button>
        <button 
          onClick={() => setGovernedSubTab('sandboxes')}
          className={`px-4 py-2.5 text-xs font-bold tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
            governedSubTab === 'sandboxes' 
              ? 'border-indigo-500 text-[var(--color-text-primary)] font-black' 
              : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
          }`}
        >
          Futures & Templates
        </button>
        <button 
          onClick={() => setGovernedSubTab('ai_runtime')}
          className={`px-4 py-2.5 text-xs font-bold tracking-wider uppercase border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            governedSubTab === 'ai_runtime' 
              ? 'border-indigo-500 text-[var(--color-text-primary)] font-black' 
              : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
          }`}
        >
          <Cpu className="w-3.5 h-3.5 text-indigo-400" />
          <span>AI Runtime Settings</span>
        </button>
        <button 
          onClick={() => setGovernedSubTab('interface_memory')}
          className={`px-4 py-2.5 text-xs font-bold tracking-wider uppercase border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            governedSubTab === 'interface_memory' 
              ? 'border-indigo-500 text-[var(--color-text-primary)] font-black' 
              : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
          }`}
        >
          <Database className="w-3.5 h-3.5 text-amber-400" />
          <span>Blueprint Engine</span>
        </button>
        <button 
          onClick={() => setGovernedSubTab('platform_systems')}
          className={`px-4 py-2.5 text-xs font-bold tracking-wider uppercase border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            governedSubTab === 'platform_systems' 
              ? 'border-indigo-500 text-[var(--color-text-primary)] font-black' 
              : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
          }`}
        >
          <Server className="w-3.5 h-3.5 text-emerald-400" />
          <span>Platform Host Services</span>
        </button>
        <button 
          onClick={() => setGovernedSubTab('model_discovery')}
          className={`px-4 py-2.5 text-xs font-bold tracking-wider uppercase border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            governedSubTab === 'model_discovery' 
              ? 'border-indigo-500 text-[var(--color-text-primary)] font-black' 
              : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>Evolving Models Engine</span>
        </button>
      </div>

      {/* TAB 1: Orchestration Workspace Monitor */}
      {governedSubTab === 'orchestrator' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h4 className="text-sm font-black uppercase tracking-widest text-[var(--color-text-primary)]">Active Task Registers</h4>
                <p className="text-[11px] text-[var(--color-text-tertiary)]">Interactive priorities and estimated cost mapping of running engines.</p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[10px] font-mono text-[var(--color-text-tertiary)] font-bold font-mono">
                {governedTasks.length} Registrations Listed
              </span>
            </div>

            {/* Grid of governed tasks */}
            <div className="grid grid-cols-1 gap-4">
              {governedTasks.map(task => {
                const getTaskIcon = (type: string) => {
                  switch (type) {
                    case 'watcher': return <Eye className="w-4 h-4 text-emerald-400" />;
                    case 'workflow': return <Layers className="w-4 h-4 text-indigo-400" />;
                    case 'loop': return <RefreshCcw className="w-4 h-4 text-amber-500 animate-spin" />;
                    case 'execution': return <PlayCircle className="w-4 h-4 text-blue-400" />;
                    case 'agent': return <Bot className="w-4 h-4 text-fuchsia-400" />;
                    case 'automation': return <Settings2 className="w-4 h-4 text-purple-400" />;
                    default: return <Cpu className="w-4 h-4 text-slate-400" />;
                  }
                };

                const getStatusPill = (status: string) => {
                  switch (status) {
                    case 'active':
                      return <span className="px-2.5 py-1 text-[9px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full uppercase tracking-wider">Active</span>;
                    case 'paused':
                      return <span className="px-2.5 py-1 text-[9px] font-bold text-[var(--color-text-tertiary)] bg-[var(--color-border-dim)] rounded-full uppercase tracking-wider">Paused</span>;
                    case 'queued':
                      return <span className="px-2.5 py-1 text-[9px] font-bold text-blue-500 bg-blue-500/10 border border-blue-500/25 rounded-full uppercase tracking-wider">Queued</span>;
                    case 'completed':
                      return <span className="px-2.5 py-1 text-[9px] font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 rounded-full uppercase tracking-wider">Completed</span>;
                    case 'failed':
                      return <span className="px-2.5 py-1 text-[9px] font-bold text-red-500 bg-red-500/10 border border-red-500/25 rounded-full uppercase tracking-wider">Failed</span>;
                    case 'terminated':
                      return <span className="px-2.5 py-1 text-[9px] font-bold text-slate-500 border border-slate-700 rounded-full uppercase tracking-wider">Terminated</span>;
                    case 'awaiting approval':
                      return <span className="px-2.5 py-1 text-[9px] font-bold text-amber-500 bg-amber-500/10 border border-amber-500/20 rounded-full uppercase tracking-wider animate-pulse">Awaiting Approval</span>;
                    default:
                      return null;
                  }
                };

                // Visual Indicators for Core Priority
                const getPriorityBadge = (priority: string) => {
                  switch (priority) {
                    case 'Critical':
                      return (
                        <span className="px-2 py-0.5 text-[9px] font-black uppercase text-rose-500 bg-rose-500/10 border border-rose-500/20 rounded flex items-center gap-1 font-mono">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                          Critical Priority
                        </span>
                      );
                    case 'High':
                      return (
                        <span className="px-2 py-0.5 text-[9px] font-black uppercase text-amber-500 bg-amber-500/10 border border-amber-500/20 rounded flex items-center gap-1 font-mono">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                          High Priority
                        </span>
                      );
                    case 'Medium':
                      return (
                        <span className="px-2 py-0.5 text-[9px] font-bold uppercase text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 rounded font-mono">
                          Medium Priority
                        </span>
                      );
                    case 'Low':
                      return (
                        <span className="px-2 py-0.5 text-[9px] font-bold uppercase text-[var(--color-text-tertiary)] bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded font-mono">
                          Low Priority
                        </span>
                      );
                    default:
                      return null;
                  }
                };

                // Visual indicators for Runtime Cost estimation
                const getCostBadge = (cost: string) => {
                  switch (cost) {
                    case 'High':
                      return <span className="px-2 py-0.5 text-[9px] font-bold uppercase text-orange-500 bg-orange-500/5 border border-orange-500/10 rounded font-mono">High Runtime Cost</span>;
                    case 'Medium':
                      return <span className="px-2 py-0.5 text-[9px] font-bold uppercase text-indigo-400 bg-indigo-500/5 border border-indigo-500/10 rounded font-mono">Medium Runtime Cost</span>;
                    case 'Low':
                      return <span className="px-2 py-0.5 text-[9px] font-bold uppercase text-emerald-400 bg-emerald-500/5 border border-emerald-500/10 rounded font-mono">Low Runtime Cost</span>;
                    default:
                      return null;
                  }
                };

                // Text descriptions for Priority influence behaviour
                const getPriorityDesc = (priority: string) => {
                  switch (priority) {
                    case 'Critical': return 'Primary execution priority — fraud alerts, deployment recovery safeguards & emergency loops.';
                    case 'High': return 'Prioritised scheduling queue — customer escalations and real-time coordination feeds.';
                    case 'Medium': return 'Standard operational scheduling — automated CRM sync loops and system status monitoring.';
                    case 'Low': return 'Low-tier background processing — analytics recalculation, logs harvesting & general tasks.';
                    default: return '';
                  }
                };

                return (
                  <div 
                    key={task.id} 
                    className={`p-5 rounded-3xl border transition-all space-y-4 ${
                      task.status === 'active' 
                        ? 'border-emerald-500/20 bg-emerald-500/[0.01]' 
                        : task.status === 'awaiting approval'
                        ? 'border-amber-500/30 bg-amber-500/[0.02]'
                        : 'border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 font-sans">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] flex items-center justify-center shrink-0">
                          {getTaskIcon(task.type)}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap font-mono">
                            <span className="text-[10px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest">{task.type}</span>
                            <span className="text-[10px] text-[var(--color-text-tertiary)]">• ID: {task.id}</span>
                            <span className="text-[9px] font-bold text-indigo-400 bg-indigo-500/5 px-2 py-0.5 rounded border border-indigo-500/10 uppercase tracking-widest">{task.acuWeight} ACU Weight</span>
                          </div>
                          <h5 className="text-[13px] font-bold text-[var(--color-text-primary)] leading-tight">{task.title}</h5>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 self-start sm:self-center">
                        <div className="text-right hidden sm:block">
                          <span className="text-[8px] font-black text-[var(--color-text-tertiary)] uppercase tracking-widest block">Runtime Dynamic</span>
                          <span className="text-xs font-mono font-bold text-[var(--color-text-primary)] block font-mono">{task.duration}</span>
                        </div>
                        {getStatusPill(task.status)}
                      </div>
                    </div>

                    {/* Priority alignment & Pre-estimation caps indicators */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl text-[11px] font-sans">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          {getPriorityBadge(task.priority)}
                          <span className="text-[9px] text-[var(--color-text-tertiary)] font-bold">Priority Effect</span>
                        </div>
                        <p className="text-[10px] text-[var(--color-text-tertiary)] leading-tight">
                          {getPriorityDesc(task.priority)}
                        </p>
                      </div>

                      <div className="space-y-1 border-t md:border-t-0 md:border-l border-[var(--color-border-dim)] pt-2.5 md:pt-0 md:pl-3 w-full">
                        <div className="flex items-center gap-2 flex-wrap justify-between font-mono">
                          <div className="flex items-center gap-1.5">
                            {getCostBadge(task.cost)}
                            <span className="text-indigo-400 font-bold text-[10px]">{(task.tokenLimitEst / 1000).toFixed(0)}k token ceiling</span>
                          </div>
                          <span className="text-[10px] text-[var(--color-text-tertiary)]">{task.apiIntensity} expected API calls</span>
                        </div>
                        <p className="text-[10px] text-[var(--color-text-tertiary)] leading-snug">
                          Orchestration Complexity is classified as <strong className="text-[var(--color-text-secondary)]">{task.complexity}</strong>. Controls runaways and prevents token burns.
                        </p>
                      </div>
                    </div>

                    {/* Soliciting Agents and Target Execution Action Description */}
                    <div className="text-xs font-sans text-[var(--color-text-secondary)] space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 bg-[var(--color-border-strong)] rounded text-[9px] font-bold uppercase text-[var(--color-text-tertiary)] font-mono">Origin Agent</span>
                        <span className="text-[11px] font-bold text-[var(--color-text-primary)]">{task.requestingAgent}</span>
                      </div>
                      <div className="flex items-start gap-1.5 pl-0.5">
                        <span className="px-1.5 py-0.5 bg-[var(--color-border-strong)] rounded text-[9px] font-bold uppercase text-[var(--color-text-tertiary)] mt-0.5 shrink-0 font-mono">Action Details</span>
                        <p className="text-[11px] leading-relaxed italic text-[var(--color-text-tertiary)]">"{task.requestedAction}"</p>
                      </div>
                    </div>

                    {/* Controls and Limits selectors */}
                    <div className="pt-4 border-t border-[var(--color-border-dim)] flex flex-col md:flex-row md:items-center justify-between gap-4 font-sans text-xs">
                      {/* Dropdown for configurable limit duration */}
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider">Durational Limit:</span>
                        <select
                          value={task.maxDuration}
                          onChange={(e) => {
                            const limitVal = e.target.value as any;
                            setGovernedTasks(prev => prev.map(t => t.id === task.id ? { ...t, maxDuration: limitVal } : t));
                            addLog('updated', 'task_governance', `Configured durational limit of ${task.id} as: ${limitVal.toUpperCase()}`);
                          }}
                          className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg py-1 px-2 text-[11px] font-black uppercase outline-none focus:border-[var(--color-accent)] cursor-pointer text-[var(--color-text-primary)] font-sans"
                        >
                          <option value="5m">5 Minutes Max</option>
                          <option value="1h">1 Hour Max</option>
                          <option value="24h">24 Hours Max</option>
                          <option value="persistent">Persistent Monitoring</option>
                        </select>
                      </div>

                      {/* Interactive control buttons */}
                      <div className="flex items-center justify-end gap-2 flex-wrap">
                        {/* Modify parameters / tuning trigger */}
                        {['active', 'paused', 'queued', 'awaiting approval'].includes(task.status) && (
                          <button 
                            onClick={() => {
                              setModificationForm({
                                id: task.id,
                                title: task.title,
                                priority: task.priority,
                                maxDuration: task.maxDuration,
                                tokenLimitEst: task.tokenLimitEst,
                                maxRetries: task.maxRetries || 3,
                                maxExecutionDepth: task.maxExecutionDepth || 1
                              });
                            }}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[10px] font-black text-[var(--color-text-secondary)] bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] hover:border-[var(--color-text-secondary)] transition-all uppercase tracking-wider cursor-pointer"
                          >
                            <Settings2 className="w-3 h-3" />
                            <span>Modify / Tune</span>
                          </button>
                        )}

                        {/* Pause action */}
                        {(task.status === 'active' || task.status === 'queued') && (
                          <button 
                            onClick={() => {
                              setGovernedTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'paused' } : t));
                              addLog('updated', 'task_governance', `Paused task: ${task.title}`);
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black text-[var(--color-text-secondary)] bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-text-primary)] transition-all uppercase tracking-wider cursor-pointer"
                          >
                            <PauseCircle className="w-3.5 h-3.5" />
                            <span>Pause</span>
                          </button>
                        )}

                        {/* Resume action */}
                        {(task.status === 'paused' || task.status === 'awaiting approval') && (
                          <button 
                            onClick={() => {
                              setGovernedTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'active' } : t));
                              addLog('updated', 'task_governance', `Resumed task: ${task.title}`);
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all uppercase tracking-wider cursor-pointer"
                          >
                            <PlayCircle className="w-3.5 h-3.5" />
                            <span>Resume</span>
                          </button>
                        )}

                        {/* Terminate action */}
                        {['active', 'paused', 'queued', 'awaiting approval'].includes(task.status) && (
                          <button 
                            onClick={() => {
                              setGovernedTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'terminated' } : t));
                              addLog('deleted', 'task_governance', `Terminated task: ${task.title}`);
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black text-red-500 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all uppercase tracking-wider cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Terminate</span>
                          </button>
                        )}

                        {/* Reset terminated/completed task back to Queued */}
                        {['completed', 'failed', 'terminated'].includes(task.status) && (
                          <button 
                            onClick={() => {
                              setGovernedTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'queued', durationSec: 0, duration: '0s' } : t));
                              addLog('added', 'task_governance', `Re-queued task: ${task.title}`);
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black text-[var(--color-text-tertiary)] hover:text-indigo-400 border border-transparent hover:border-indigo-500/25 transition-all uppercase tracking-wider cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Re-run</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CENTRAL APPROVAL QUEUE */}
      {governedSubTab === 'approvals' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="p-5 bg-amber-500/5 border border-amber-500/20 rounded-3xl space-y-2">
            <div className="flex items-center gap-2">
              <Gavel className="w-4 h-4 text-amber-500 shrink-0" />
              <h4 className="text-sm font-bold text-amber-400 uppercase tracking-wider">Central Gatekeeper Environment</h4>
            </div>
            <p className="text-xs text-[var(--color-text-tertiary)] leading-relaxed font-sans">
              Any high-impact action requiring outbound messaging, financial transactions, container deployment, file deletion, or irreversible processes sits in this queue waiting for explicit developer/administrator validation.
            </p>
          </div>

          {/* Active authorization check card */}
          <div className="p-4 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-sans">
            <div>
              <span className="text-[10px] text-[var(--color-text-tertiary)] uppercase font-mono block">Active Session Security Context</span>
              <span className="text-[13px] font-black text-[var(--color-text-primary)]">
                Simulated Role: <span className="text-indigo-400 uppercase">{simTier}</span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] text-[var(--color-text-tertiary)]">Quick Simulate:</span>
              <button 
                onClick={() => {
                  setSimTier('super_admin');
                  addLog('updated', 'simulation', 'Simulated role elevated to Super Admin');
                }}
                className="px-2.5 py-1 rounded bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/20 text-indigo-400 font-bold text-[10px] uppercase transition-all cursor-pointer"
              >
                Super Admin
              </button>
              <button 
                onClick={() => {
                  setSimTier('public_user');
                  addLog('updated', 'simulation', 'Simulated role downgraded to Public User');
                }}
                className="px-2.5 py-1 rounded bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] hover:bg-black/5 text-[var(--color-text-tertiary)] font-bold text-[10px] uppercase transition-all cursor-pointer"
              >
                Public User
              </button>
            </div>
          </div>

          {/* Approvals List */}
          <div className="space-y-4">
            {governedTasks.filter(t => t.status === 'awaiting approval').length === 0 ? (
              <div className="p-12 text-center border border-dashed border-[var(--color-border-dim)] rounded-3xl space-y-3 bg-[var(--color-bg-secondary)]/10">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400">
                  ✓
                </div>
                <div className="space-y-1">
                  <h5 className="font-bold text-sm text-[var(--color-text-primary)]">All clear. No pending approval items.</h5>
                  <p className="text-xs text-[var(--color-text-tertiary)] max-w-sm mx-auto leading-relaxed">
                    Your autonomous agents are sailing securely within configured limits under real-time policy rules.
                  </p>
                </div>
                <button 
                  onClick={() => {
                    // Seed an approval item back to let them test the execution:
                    setGovernedTasks(prev => prev.map(t => t.id === 'gov-02' ? { ...t, status: 'awaiting approval' } : t));
                    addLog('added', 'governance', 'Re-instated settlement pipeline pipeline waiting queue item.');
                  }}
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-bold underline cursor-pointer"
                >
                  Trigger Test Settlement pipeline approval registration
                </button>
              </div>
            ) : (
              <div className="space-y-4 font-sans">
                {governedTasks.filter(t => t.status === 'awaiting approval').map(task => {
                  const isCritical = task.priority === 'Critical';
                  let isAuthorised = false;
                  let authorityRequirementLabel = '';
                  
                  if (simTier === 'super_admin' || simTier === 'developer') {
                    isAuthorised = true;
                  } else if (simTier === 'business' || simTier === 'pro') {
                    if (!isCritical) {
                      isAuthorised = true;
                    } else {
                      authorityRequirementLabel = 'Developer / Super Admin Authority Required';
                    }
                  } else {
                    authorityRequirementLabel = 'Pro, Business, or Admin Permission Required';
                  }

                  return (
                    <div key={task.id} className="p-5 rounded-3xl bg-[var(--color-bg-secondary)] border border-amber-500/20 shadow-sm space-y-4 animate-in slide-in-from-top-1">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap text-[10px] font-mono">
                            <span className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 rounded font-black text-amber-500 uppercase">
                              Pending {task.actionRequirement?.toUpperCase()} Action
                            </span>
                            <span className="font-mono text-[var(--color-text-tertiary)]">Task ID: {task.id}</span>
                            {task.priority === 'Critical' ? (
                              <span className="px-2 py-0.5 font-black uppercase bg-red-500/15 text-red-500 border border-red-500/20 rounded">
                                Critical Threat/Flow
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 font-bold uppercase bg-orange-500/10 text-orange-400 border border-orange-500/20 rounded">
                                {task.priority} Priority
                              </span>
                            )}
                          </div>
                          <h5 className="text-[14px] font-bold text-[var(--color-text-primary)]">{task.title}</h5>
                        </div>

                        <div className="flex items-center gap-2 font-mono">
                          <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)]">Estimated Usage:</span>
                          <span className="px-2 py-0.5 text-[10px] font-bold text-indigo-400 bg-indigo-500/5 border border-indigo-500/15 rounded">
                            {(task.tokenLimitEst / 1000).toFixed(0)}k Tokens
                          </span>
                        </div>
                      </div>

                      {/* Specific approval documentation details */}
                      <div className="p-4 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] space-y-2.5 text-xs text-[var(--color-text-secondary)]">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] block">Requesting Service Origin</span>
                            <span className="font-bold text-[var(--color-text-primary)]">{task.requestingAgent}</span>
                          </div>
                          <div>
                            <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] block">Solicited Operation</span>
                            <span className="font-bold text-amber-500">{task.requestedAction}</span>
                          </div>
                        </div>
                        <div className="border-t border-[var(--color-border-dim)] pt-2.5">
                          <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] block">Orchestration System Impact</span>
                          <p className="text-[11px] text-[var(--color-text-tertiary)] leading-relaxed mt-0.5 font-sans">
                            {task.orchestrationImpact}
                          </p>
                        </div>
                      </div>

                      {/* Central Actions validation bar */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[var(--color-border-dim)]">
                        <div>
                          {!isAuthorised ? (
                            <div className="flex items-center gap-1 text-[11px] font-bold text-red-500 bg-red-500/5 px-2.5 py-1.5 rounded-xl border border-red-500/10">
                              <span>🔒 Authority Mismatch: {authorityRequirementLabel}</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 uppercase tracking-wide">
                              <span>✓ Authorised by Role Tier</span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          {/* Approve */}
                          <button 
                            disabled={!isAuthorised}
                            onClick={() => {
                              setGovernedTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'active' } : t));
                              addLog('added', 'task_governance', `Authorised and fired: ${task.title}`);
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase transition-all cursor-pointer ${
                              isAuthorised 
                                ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-sm' 
                                : 'bg-[var(--color-border-strong)] text-[var(--color-text-tertiary)] cursor-not-allowed opacity-50'
                            }`}
                          >
                            Approve
                          </button>

                          {/* Reject */}
                          <button 
                            onClick={() => {
                              setGovernedTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'terminated' } : t));
                              addLog('deleted', 'task_governance', `Rejected and cancelled action queue: ${task.title}`);
                            }}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold uppercase transition-all bg-[var(--color-bg-primary)] border border-transparent hover:border-red-500/20 text-red-500 hover:bg-red-500/10 cursor-pointer"
                          >
                            Reject
                          </button>

                          {/* Modify */}
                          <button 
                            onClick={() => {
                              setModificationForm({
                                id: task.id,
                                title: task.title,
                                priority: task.priority,
                                maxDuration: task.maxDuration,
                                tokenLimitEst: task.tokenLimitEst,
                                maxRetries: task.maxRetries || 3,
                                maxExecutionDepth: task.maxExecutionDepth || 1
                              });
                            }}
                            className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-[var(--color-text-secondary)] bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] hover:border-[var(--color-text-primary)] transition-all cursor-pointer uppercase"
                          >
                            Modify Limits
                          </button>

                          {/* Pause execution */}
                          <button 
                            onClick={() => {
                              setGovernedTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'paused' } : t));
                              addLog('updated', 'task_governance', `Paused queue validation for task: ${task.title}`);
                            }}
                            className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-primary)] transition-all cursor-pointer uppercase"
                          >
                            Pause
                          </button>

                          {/* Escalate Priority */}
                          <button 
                            disabled={task.priority === 'Critical'}
                            onClick={() => {
                              const nextPrioMap: {[key: string]: any} = { 'Low': 'Medium', 'Medium': 'High', 'High': 'Critical' };
                              const nextPrio = nextPrioMap[task.priority] || 'Critical';
                              setGovernedTasks(prev => prev.map(t => t.id === task.id ? { ...t, priority: nextPrio } : t));
                              addLog('updated', 'task_governance', `Escalated task: ${task.title} priority to ${nextPrio.toUpperCase()}`);
                            }}
                            className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-amber-500 bg-amber-500/5 hover:bg-amber-500/15 border border-transparent hover:border-amber-500/20 transition-all cursor-pointer uppercase disabled:opacity-30 disabled:pointer-events-none"
                          >
                            Escalate
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: FUTURES SWITCHES & TEMPLATES SKILLS LIBRARY */}
      {governedSubTab === 'sandboxes' && (
        <div className="space-y-8 animate-in fade-in duration-300">
          
          {/* Throttling preparation switches */}
          <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl space-y-6">
            <div className="space-y-1">
              <h4 className="text-sm font-black uppercase tracking-widest text-[var(--color-text-primary)]">Future Resource Throttling Sandbox</h4>
              <p className="text-[11px] text-[var(--color-text-tertiary)]">Configure advanced runtime barriers to limit token usage, execution speeds, and loop retries.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
              <div className="p-4 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[var(--color-text-primary)]">Max Token Limit Cap</span>
                  <span className="px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-400 font-mono text-[10px] font-mono">750,000 Cap</span>
                </div>
                <p className="text-[10px] text-[var(--color-text-tertiary)] leading-normal">
                  Proactively constraint total allowed LLM context tokens within a 5-minute rolling window.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[var(--color-text-primary)]">API Rate Limit Throttle</span>
                  <span className="px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-400 font-mono text-[10px] font-mono">20 calls / min</span>
                </div>
                <p className="text-[10px] text-[var(--color-text-tertiary)] leading-normal">
                  Prevents outbound REST client blocks by introducing progressive backoff delays.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] space-y-2">
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="font-bold text-[var(--color-text-primary)] font-sans text-xs">Max Retries Safeguard</span>
                  <span className="font-bold text-amber-500">Enabled</span>
                </div>
                <input 
                  type="range"
                  min={1}
                  max={10}
                  defaultValue={3}
                  className="w-full accent-amber-500 h-1 bg-[var(--color-border-dim)] outline-none rounded"
                />
                <p className="text-[10px] text-[var(--color-text-tertiary)] leading-normal">
                  Caps repeating API attempts. Prevents compounding recursive failure costs.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] space-y-2">
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="font-bold text-[var(--color-text-primary)] font-sans text-xs">Execution Chain Depth limit</span>
                  <span className="font-bold text-amber-500">Max 5 Iterations</span>
                </div>
                <input 
                  type="range"
                  min={1}
                  max={10}
                  defaultValue={5}
                  className="w-full h-1 bg-[var(--color-border-dim)] outline-none rounded accent-indigo-500"
                />
                <p className="text-[10px] text-[var(--color-text-tertiary)] leading-normal">
                  Limits how deep the sub-agent network can spin nested workflows autonomously.
                </p>
              </div>
            </div>
          </div>

          {/* Task Dependency Awareness */}
          <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl space-y-6 text-xs font-sans">
            <div className="space-y-1">
              <h4 className="text-sm font-black uppercase tracking-widest text-[var(--color-text-primary)]">Future Task Dependency Panel</h4>
              <p className="text-[11px] text-[var(--color-text-tertiary)]">Configure links and chain safety behaviours so Task B pauses if Task A stalls.</p>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] space-y-3.5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-mono text-[9px] font-bold">gov-03</span>
                  <span className="font-bold text-[var(--color-text-primary)]">Vercel Deployment Automation</span>
                </div>
                <span className="text-[10px] text-[var(--color-text-tertiary)] font-bold">DEPENDS DIRECTLY ON:</span>
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-mono text-[9px] font-bold">gov-01</span>
                  <span className="font-bold text-[var(--color-text-primary)] font-sans">Asset Ledger Watcher</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-[var(--color-border-dim)] text-[10px] leading-snug">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[var(--color-text-primary)] uppercase">Dependency Pausing</span>
                    <span className="text-emerald-500 font-black">ACTIVE</span>
                  </div>
                  <p className="text-[9px] text-[var(--color-text-tertiary)]">Auto-halts downstream Vercel task if AST integrity is violated.</p>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[var(--color-text-primary)] uppercase">Chain Fallback Protection</span>
                    <span className="text-emerald-500 font-black">ACTIVE</span>
                  </div>
                  <p className="text-[9px] text-[var(--color-text-tertiary)]">Intercepts and blocks pipeline triggers if dependent checks return non-zero.</p>
                </div>
                <div className="space-y-1.5 font-mono text-[10px]">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[var(--color-text-primary)] font-sans text-[10px] uppercase">Loop Prevention Shield</span>
                    <span className="text-indigo-400 font-black">STANDBY</span>
                  </div>
                  <p className="text-[9px] text-[var(--color-text-tertiary)] font-sans">Blocks mutual cyclic dependencies of agents calling A to B to A.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Autonomous Task Template blueprints */}
          <div className="space-y-4 font-sans text-xs">
            <div className="space-y-0.5">
              <h4 className="text-sm font-black uppercase tracking-widest text-[var(--color-text-primary)] font-mono">Autonomous Task Template Blueprints</h4>
              <p className="text-[11px] text-[var(--color-text-tertiary)]">Clone predefined enterprise blueprints into the active governor runtime queue.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  id: 'tpl-1',
                  title: 'CRM Synchronisation Automator',
                  priority: 'Medium',
                  cost: 'Low',
                  acu: 12,
                  desc: 'Synchronises workspace activities and client logs to custom CRM storage pipelines.',
                  agent: 'CRM Broker Agent',
                  action: 'Sync 30 daily client profiles',
                  impact: 'Establishes active pipeline updates.'
                },
                {
                  id: 'tpl-2',
                  title: 'Deployment & Auto-Rollback Guarddog',
                  priority: 'Critical',
                  cost: 'High',
                  acu: 25,
                  desc: 'Monitors runtime server HTTP code states. Automatically issues rollbacks on 500 error storms.',
                  agent: 'CI/CD Guarddog Daemon',
                  action: 'Immediate rollback container revision',
                  impact: 'Forces safe rolling recovery sequence.'
                },
                {
                  id: 'tpl-3',
                  title: 'Banking Alert Anomalous Charge Lookout',
                  priority: 'Critical',
                  cost: 'High',
                  acu: 15,
                  desc: 'Tracks micro-refund transaction events to block simulated account drainage attacks.',
                  agent: 'Vault Recon Sentinel',
                  action: 'Halt payment integration pipeline',
                  impact: 'Executes circuit-breaker limits.'
                },
                {
                  id: 'tpl-4',
                  title: 'Meeting Insight Summariser Workspace Sync',
                  priority: 'Low',
                  cost: 'Medium',
                  acu: 8,
                  desc: 'Transcribes micro-meetings data and updates index structures asynchronously.',
                  agent: 'Scribe Intellect Agent v2',
                  action: 'Map workspace transcriptions',
                  impact: 'Provides clean knowledge base records.'
                }
              ].map(tpl => (
                <div key={tpl.id} className="p-5 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between flex-wrap gap-2 text-[9px] font-mono">
                      <span className={`px-2 py-0.5 rounded font-black uppercase ${
                        tpl.priority === 'Critical' ? 'bg-red-500/10 text-red-500' : 'bg-indigo-500/10 text-indigo-400'
                      }`}>
                        {tpl.priority} Priority
                      </span>
                      <span>{tpl.acu} ACU weight</span>
                    </div>
                    <h5 className="font-bold text-[13px] text-[var(--color-text-primary)] leading-tight">{tpl.title}</h5>
                    <p className="text-[11px] text-[var(--color-text-tertiary)] leading-snug">{tpl.desc}</p>
                  </div>

                  <button 
                    onClick={() => {
                      const newId = `gov-${Date.now().toString().slice(-2)}`;
                      const newlyMade = {
                        id: newId,
                        title: tpl.title,
                        type: 'workflow' as any,
                        status: 'queued' as any,
                        duration: '0s',
                        durationSec: 0,
                        maxDuration: '1h' as any,
                        acuWeight: tpl.acu,
                        priority: tpl.priority as any,
                        cost: tpl.cost as any,
                        tokenLimitEst: tpl.cost === 'High' ? 350000 : tpl.cost === 'Medium' ? 120000 : 25000,
                        apiIntensity: tpl.cost === 'High' ? 80 : tpl.cost === 'Medium' ? 30 : 10,
                        complexity: (tpl.cost === 'High' ? 'Complex' : tpl.cost === 'Medium' ? 'Moderate' : 'Simple') as any,
                        requestingAgent: tpl.agent,
                        requestedAction: tpl.action,
                        orchestrationImpact: tpl.impact,
                        dependencies: ['gov-01'],
                        maxRetries: 3,
                        maxExecutionDepth: 2
                      };
                      setGovernedTasks(prev => [newlyMade, ...prev]);
                      addLog('added', 'task_governance', `Instantiated workflow register template "${tpl.title}" under ID ${newId}`);
                    }}
                    className="w-full py-2 bg-[var(--color-bg-primary)] border border-indigo-500/20 hover:bg-indigo-500/10 transition-colors rounded-xl text-[11px] font-black uppercase text-indigo-400 text-center cursor-pointer"
                  >
                    Instantiate Blueprint Template
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {governedSubTab === 'ai_runtime' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl space-y-6">
            <div className="flex items-center gap-2 border-b border-[var(--color-border-dim)] pb-4">
              <Cpu className="w-5 h-5 text-indigo-400" />
              <div>
                <h4 className="text-sm font-black uppercase tracking-wider text-[var(--color-text-primary)]">NVIDIA Inference & AI Runtime Settings</h4>
                <p className="text-[11px] text-[var(--color-text-tertiary)]">Configure prompt injections, system-level safety guidelines, and active model adapters.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Prompt Injection Policy Card */}
              <div className="p-5 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)]">Blueprint Prompt Injection Strategy</label>
                  <p className="text-[11px] text-[var(--color-text-tertiary)]">Select how experience blueprints are presented to endpoints (e.g., NVIDIA NIM) during orchestrations.</p>
                </div>
                <div className="space-y-2 font-sans">
                  {[
                    { id: 'sys', title: 'System Instructions Prepending (Recommended)', desc: 'Injects constraints directly into the top shadow context (Prepend on /chat/completions).' },
                    { id: 'user', title: 'User Prompt Wrapping', desc: 'Pre-pends to the final user payload using standard [INTERFACE MEMORY] XML block tags.' },
                    { id: 'bypass', title: 'Developer Bypass mode', desc: 'Disables prompt injections. Sandbox environment executes raw instructions unfiltered.' }
                  ].map(opt => (
                    <label key={opt.id} className="flex gap-3 p-3 rounded-xl border border-[var(--color-border-dim)] hover:border-indigo-500/30 transition-all cursor-pointer select-none">
                      <input 
                        type="radio" 
                        name="injStrategy" 
                        checked={injectionPlacement === opt.id}
                        onChange={() => {
                          setInjectionPlacement(opt.id as any);
                          addLog('updated', 'ai_runtime', `AI prompt injection placement strategy adjusted to: ${opt.id.toUpperCase()}`);
                        }}
                        className="accent-indigo-500 shrink-0 mt-0.5" 
                      />
                      <div className="space-y-0.5">
                        <span className="text-[11px] font-bold text-[var(--color-text-primary)] block leading-snug">{opt.title}</span>
                        <span className="text-[9.5px] text-[var(--color-text-tertiary)] block leading-tight">{opt.desc}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Advanced NVIDIA NIM Prompts custom settings */}
              <div className="p-5 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] space-y-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)]">NVIDIA Inference System Instructions</label>
                    <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-[9px] font-mono font-bold tracking-widest uppercase text-center shrink-0">NIM Config</span>
                  </div>
                  <p className="text-[11px] text-[var(--color-text-tertiary)]">These instructions will be appended specifically to NVIDIA Compatible Adapter requests to optimise code execution layout.</p>
                  <textarea
                    value={customNvidiaSystemPrompt}
                    onChange={(e) => setCustomNvidiaSystemPrompt(e.target.value)}
                    spellCheck={false}
                    className="font-mono bg-[var(--color-bg-secondary)] text-xs p-3 border border-[var(--color-border-dim)] rounded-xl w-full h-[140px] outline-none hover:border-indigo-500/30 focus:border-indigo-500 transition-all resize-none text-[var(--color-text-primary)] focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div className="flex justify-end">
                  <button 
                    type="button"
                    onClick={() => {
                      addLog('updated', 'ai_runtime', 'NVIDIA Inference System Instructions updated and compiled successfully.');
                      alert('Inference settings applied to OpenAICompatibleAdapter namespace.');
                    }}
                    className="px-4 py-2 bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all cursor-pointer shrink-0 flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" /> Save NVIDIA NIM Strategy
                  </button>
                </div>
              </div>
            </div>

            {/* Diagnostics Dashboard & Payload Console block */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Adapters status list */}
              <div className="p-5 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)] block">Verified AI Adapters Connectivity</label>
                <div className="space-y-2 text-xs font-sans">
                  {[
                    { id: 'nvidia', name: 'NVIDIA NIM Gateway', status: 'Healthy', type: 'OpenAI Interface', latency: '89ms', rate: '55.8 t/s', code: '🟢 Online' },
                    { id: 'ollama', name: 'Ollama Isolate', status: 'Standby', type: 'Local Host Node', latency: 'N/A', rate: 'N/A', code: '🟡 Standby' },
                    { id: 'vllm', name: 'vLLM Inference Cluster', status: 'Degraded', type: 'Shared Backend', latency: 'N/A', rate: 'N/A', code: '🔴 Offline' }
                  ].map(adp => (
                    <div key={adp.id} className="p-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <span className="font-bold text-[12px] block text-[var(--color-text-primary)] leading-none mb-0.5">{adp.name}</span>
                        <span className="text-[10px] text-[var(--color-text-tertiary)] block">{adp.type}</span>
                      </div>
                      <div className="text-right shrink-0 font-mono text-[10px]">
                        <span className={`font-black uppercase tracking-wider block ${adp.status === 'Healthy' ? 'text-green-500' : adp.status === 'Standby' ? 'text-amber-500' : 'text-rose-500'}`}>{adp.code}</span>
                        {adp.latency !== 'N/A' && (
                          <span className="text-[9px] text-[var(--color-text-tertiary)] block mt-0.5">{adp.latency} | {adp.rate}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payload telemetry stats */}
              <div className="p-5 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)] block">Operational Telemetry Logs</label>
                
                <div className="grid grid-cols-2 gap-3 text-center font-sans">
                  <div className="p-3 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
                    <span className="text-[9px] text-[var(--color-text-tertiary)] uppercase font-bold block">Secure Gateway</span>
                    <span className="text-[16px] font-black text-indigo-400 block mt-1">CORS Bypass</span>
                    <span className="text-[8px] text-green-500 font-bold uppercase block mt-0.5">Active</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
                    <span className="text-[9px] text-[var(--color-text-tertiary)] uppercase font-bold block">Sandbox Limit</span>
                    <span className="text-[16px] font-black text-indigo-400 block mt-1">12.4 MB</span>
                    <span className="text-[8px] text-[var(--color-text-tertiary)] font-bold block mt-0.5">Heap memory</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
                    <span className="text-[9px] text-[var(--color-text-tertiary)] uppercase font-bold block">REST Calls</span>
                    <span className="text-[16px] font-black text-indigo-400 block mt-1">184 Calls</span>
                    <span className="text-[8px] text-[var(--color-text-tertiary)] font-bold block mt-0.5">Outbound audits</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
                    <span className="text-[9px] text-[var(--color-text-tertiary)] uppercase font-bold block">Latency Trend</span>
                    <span className="text-[10px] font-black text-indigo-400 block mt-1">98 ms</span>
                    <span className="text-[8px] text-emerald-500 font-bold block mt-0.5">-12% (Optimised)</span>
                  </div>
                </div>
              </div>

              {/* Live JSON Payload Logger Console */}
              <div className="p-5 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] space-y-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)]">Dynamic Proxy Dispatch Console</label>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  </div>
                  <p className="text-[11px] text-[var(--color-text-tertiary)] mt-1">Simulated output representation in real-time shows exactly how the system instruction wrapper renders:</p>
                </div>
                
                <div className="bg-[var(--color-bg-secondary)] p-3 rounded-xl border border-[var(--color-border-dim)] font-mono text-[9.5px] text-[var(--color-text-secondary)] whitespace-pre overflow-x-auto leading-relaxed h-[130px] scrollbar-thin">
{`{
  "method": "POST",
  "endpoint": "/chat/completions",
  "body": {
    "model": "nvidia/llama-3.1-405b",
    "messages": [
      {
        "role": "system",
        "content": "[INJECTED BLUEPRINT RULES]\\n${(blueprintText || 'DEFAULT RULES').split('\n')[0]}...\\n\\n[NIM OPTIONS]\\n${customNvidiaSystemPrompt.split('\n')[0]}..."
      }
    ]
  }
}`}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {governedSubTab === 'interface_memory' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl space-y-6">
            <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-4">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-amber-400" />
                <div>
                  <h4 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-normal">
                    Interface Memory Runtime Settings
                  </h4>
                  <p className="text-[11px] text-[var(--color-text-tertiary)] mt-1">
                    Configure dynamic UI/UX rules. EDYA Engine orchestration automatically processes these rules in real-time.
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[9px] font-black uppercase tracking-widest shrink-0">
                Orchestration Enabled
              </span>
            </div>

            {/* Scope Selector Row */}
            <div className="flex flex-col md:flex-row gap-4 p-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] font-sans">
              <div className="flex-1 space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)] block">
                  Interface Inheritance Scope
                </label>
                <p className="text-[11px] text-[var(--color-text-tertiary)]">
                  Define rules globally or override for specific workspace environments.
                </p>
              </div>
              <div className="flex items-center shrink-0">
                <select
                  value={selectedScope}
                  onChange={(e) => setSelectedScope(e.target.value)}
                  className="h-10 px-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] text-xs font-bold outline-none text-[var(--color-text-primary)] w-[260px] hover:border-[var(--color-accent)] focus:border-[var(--color-accent)] transition-all"
                >
                  <option value="global">Global Platform Blueprint</option>
                  {scopes.map(s => (
                    <option key={s.id} value={s.id}>
                      Project: {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Editor Block */}
            <div className="space-y-3 font-sans">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)]">
                  Active Guidelines & Design Constraints
                </label>
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-[var(--color-text-tertiary)]">
                  {saveStatus === "clean" && (
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-blue-400 shrink-0" /> Loaded</span>
                  )}
                  {saveStatus === "draft" && (
                    <span className="flex items-center gap-1 animate-pulse"><Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" /> Editing draft...</span>
                  )}
                  {saveStatus === "saving" && (
                    <span className="flex items-center gap-1"><Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-spin shrink-0" /> Persisting ...</span>
                  )}
                  {saveStatus === "saved" && (
                    <span className="flex items-center gap-1 text-emerald-400 font-bold"><Check className="w-3.5 h-3.5 shrink-0" /> Autosaved</span>
                  )}
                </div>
              </div>

              <textarea
                value={blueprintText}
                onChange={(e) => handleChangeBlueprint(e.target.value)}
                spellCheck={false}
                className="font-mono bg-[var(--color-bg-primary)] text-xs p-4 border border-[var(--color-border-dim)] rounded-2xl w-full h-[280px] outline-none hover:border-[var(--color-accent)] focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)] transition-all resize-none shadow-inner leading-relaxed text-[var(--color-text-primary)]"
                placeholder="[INTERFACE MEMORY BLUEPRINT]..."
              />

              {/* Buttons */}
              <div className="flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={handleResetBlueprint}
                  className="px-4 py-2.5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-secondary)] text-xs font-black uppercase tracking-wider text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                  title="Reset to default rules"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset Default
                </button>

                <button
                  type="button"
                  onClick={handleSaveBlueprint}
                  disabled={saveStatus === "saving"}
                  className="px-5 py-2.5 rounded-xl bg-[var(--color-accent)] hover:opacity-95 text-white text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-md active:scale-95 disabled:opacity-50"
                >
                  {isSaved ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Saved!
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" /> Compile Rules
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Visual Validation Real-Time Checker Results panel */}
            <div className="p-4 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] space-y-2.5">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)]">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Compiler Blueprint Markdown Security Verification</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-[10px] font-mono text-[var(--color-text-tertiary)]">
                <div className="p-2 border border-green-500/10 bg-green-500/[0.02] rounded-lg">
                  <span className="text-green-500 font-bold block">✓ Isolation Validation</span>
                  <span className="block mt-0.5">No settings/API override found inside rules. Secure.</span>
                </div>
                <div className="p-2 border border-green-500/10 bg-green-500/[0.02] rounded-lg">
                  <span className="text-green-500 font-bold block">✓ Formats Match</span>
                  <span className="block mt-0.5">Title [INTERFACE MEMORY BLUEPRINT] tags verified.</span>
                </div>
                <div className="p-2 border border-green-500/10 bg-green-500/[0.02] rounded-lg">
                  <span className="text-green-500 font-bold block">✓ Structural Density</span>
                  <span className="block mt-0.5">Compiles nicely to compact viewport specs.</span>
                </div>
                <div className="p-2 border border-indigo-500/10 bg-indigo-500/[0.02] rounded-lg">
                  <span className="text-indigo-400 font-bold block"> Rule Metrics</span>
                  <span className="block mt-0.5">{(blueprintText || '').split('\n').filter(l => l.trim().startsWith('-')).length} directives loaded across 3 scopes.</span>
                </div>
              </div>
            </div>

            {/* Scenarios and Testing rules presets */}
            <div className="p-5 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] space-y-4">
              <div className="flex items-center gap-2.5">
                <Database className="w-4 h-4 text-[var(--color-accent)]" />
                <h4 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-wide">
                  Validation & Simulation Scenarios
                </h4>
              </div>
              <p className="text-[11px] text-[var(--color-text-tertiary)] leading-relaxed text-left font-sans">
                Inject temporary operational scenarios to test how well EDYA matches custom layouts without copy pasting during development sandbox simulations.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => handleLoadPreset("mobile_compact")}
                  className="flex items-center gap-3 p-3 text-left rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] hover:border-[var(--color-accent)] transition-all group cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-400 flex items-center justify-center group-hover:bg-[var(--color-accent)]/10 group-hover:text-[var(--color-accent)] transition-colors shrink-0">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h5 className="text-[10px] font-black text-[var(--color-text-primary)] uppercase">Mobile Top Bar</h5>
                    <p className="text-[9px] text-[var(--color-text-tertiary)] truncate mt-0.5 font-sans">Mobile compact rounding</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleLoadPreset("operational_dark")}
                  className="flex items-center gap-3 p-3 text-left rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] hover:border-[var(--color-accent)] transition-all group cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center group-hover:bg-[var(--color-accent)]/10 group-hover:text-[var(--color-accent)] transition-colors shrink-0">
                    <Moon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h5 className="text-[10px] font-black text-[var(--color-text-primary)] uppercase">Dark Aesthetic</h5>
                    <p className="text-[9px] text-[var(--color-text-tertiary)] truncate mt-0.5 font-sans">High contrast deep slate</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleLoadPreset("compact_inputs")}
                  className="flex items-center gap-3 p-3 text-left rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] hover:border-[var(--color-accent)] transition-all group cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center group-hover:bg-[var(--color-accent)]/10 group-hover:text-[var(--color-accent)] transition-colors shrink-0">
                    <Type className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h5 className="text-[10px] font-black text-[var(--color-text-primary)] uppercase">High Density</h5>
                    <p className="text-[9px] text-[var(--color-text-tertiary)] truncate mt-0.5 font-sans">Bottom sticky inputs</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {governedSubTab === 'platform_systems' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl space-y-6">
            <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-4">
              <div className="flex items-center gap-2">
                <Server className="w-5 h-5 text-emerald-400 animate-pulse" />
                <div>
                  <h4 className="text-sm font-black uppercase tracking-widest text-[var(--color-text-primary)]">Core Infrastructure Systems Console</h4>
                  <p className="text-[11px] text-[var(--color-text-tertiary)]">Real-time status, health telemetry, and low-level specifications of internal host engines.</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[var(--color-bg-primary)] border border-green-500/20 text-[10px] text-green-500 font-bold uppercase animate-pulse shrink-0">
                4 kernel services online
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
              {[
                {
                  id: 'c4',
                  name: 'Orchestration Runtime System',
                  type: 'Infrastructure Connector',
                  status: 'Connected',
                  pings: '12ms',
                  cpu: '1.2%',
                  ram: '240MB',
                  desc: 'Governs container lifecycle audits, task prioritization queues, and background workspace daemon processes.',
                  compliance: 'SOC-2 Validated | SEC Rule 17a-4 compliant'
                },
                {
                  id: 'c7',
                  name: 'EDYA Infrastructure Services',
                  type: 'Infrastructure Connector',
                  status: 'Connected',
                  pings: '8ms',
                  cpu: '0.8%',
                  ram: '154MB',
                  desc: 'Exposes internal high-frequency index caches, socket handshake controllers, and memory key-value lookup clusters.',
                  compliance: 'Secure Isolates | Low-Latency Transport SSL'
                },
                {
                  id: 'p3',
                  name: 'EDYA Infrastructure Kernel',
                  type: 'Platform Host Skill',
                  status: 'Active',
                  pings: 'Local (Host)',
                  cpu: '0.4%',
                  ram: '512MB',
                  desc: 'Central secure boot kernel coordinating code sandbox isolates, file layout compilation, and AST validation pipelines.',
                  compliance: 'Zero-Trust Sandboxing | Root-Level Compliance'
                },
                {
                  id: 'p4',
                  name: 'Restricted Governance Audit',
                  type: 'Platform Compliance Skill',
                  status: 'Active',
                  pings: 'Real-time',
                  cpu: '0.2%',
                  ram: '98MB',
                  desc: 'Highly restricted master validation checkpoint scanner, digitally signing action audits of privileged administrator configurations.',
                  compliance: 'Immutable Transaction Log | Cryptographic Handshake'
                }
              ].map(sys => (
                <div key={sys.id} className="p-5 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] hover:border-indigo-500/30 transition-all flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex justify-between items-center">
                      <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-mono text-[9.5px] font-bold uppercase tracking-wider shrink-0">{sys.type}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                        <span className="font-mono text-[9px] text-green-500 font-semibold uppercase">{sys.status}</span>
                      </div>
                    </div>
                    <h5 className="font-bold text-[13px] text-[var(--color-text-primary)] leading-none">{sys.name}</h5>
                    <p className="text-[11px] text-[var(--color-text-tertiary)] leading-snug">{sys.desc}</p>
                    
                    <div className="grid grid-cols-3 gap-2 py-2 border-y border-[var(--color-border-dim)] text-[9px] font-mono font-bold text-[var(--color-text-tertiary)] uppercase text-center">
                      <div className="border-r border-[var(--color-border-dim)]">Ping: <span className="text-[var(--color-text-primary)]">{sys.pings}</span></div>
                      <div className="border-r border-[var(--color-border-dim)]">CPU: <span className="text-[var(--color-text-primary)]">{sys.cpu}</span></div>
                      <div>RAM: <span className="text-[var(--color-text-primary)]">{sys.ram}</span></div>
                    </div>
                  </div>

                  <div className="text-[8.5px] font-bold text-indigo-400 flex items-center gap-1 font-mono uppercase">
                    <span>Shield:</span>
                    <span className="text-[var(--color-text-tertiary)]">{sys.compliance}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {governedSubTab === 'model_discovery' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl space-y-6">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 font-sans border-b border-[var(--color-border-dim)] pb-4">
              <div className="space-y-0.5">
                <h4 className="text-sm font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-cyan-400" />
                  <span>Self-Evolving AI Model Orchestrator & Discovery</span>
                </h4>
                <p className="text-[11px] text-[var(--color-text-tertiary)] text-left">Dynamic runtime probing, sandboxed model probation, automated promotion safety audits, and live telemetry tracking.</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="px-2.5 py-1 rounded-full bg-[var(--color-bg-primary)] border border-green-500/20 text-[10px] text-green-500 font-bold uppercase animate-pulse">
                  Autonomous Probing Daemon Active
                </span>
              </div>
            </div>

            {/* Main Bento Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left & Mid */}
              <div className="lg:col-span-2 space-y-6">
                {/* Simulated Endpoint Probe / Registrator */}
                <div className="p-5 rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] space-y-4 shadow-sm relative overflow-hidden text-left">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full filter blur-xl pointer-events-none" />
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-indigo-400 animate-pulse" />
                    <h5 className="text-[12px] font-black uppercase tracking-wider text-[var(--color-text-secondary)]">Probe & Register New Local Runtime Endpoint</h5>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider block">Endpoint Node Name</label>
                      <input 
                        type="text"
                        placeholder="e.g. DeepSeek-R1-Distill-14B"
                        value={customRegName}
                        onChange={(e) => setCustomRegName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[var(--color-text-primary)] outline-none focus:border-indigo-500/50 transition-all font-sans"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider block">Runtime Driver Host</label>
                      <select 
                        value={customRegProviderId}
                        onChange={(e) => setCustomRegProviderId(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[var(--color-text-primary)] outline-none focus:border-indigo-500/50 transition-all font-sans"
                      >
                        <option value="p-ollama">Local Offline driver (Ollama)</option>
                        <option value="p-vllm">vLLM Inference Cluster</option>
                        <option value="p-llama-cpp">llama.cpp Secure Socket</option>
                        <option value="nim-nvidia">NVIDIA NIM Host Access</option>
                        <option value="p-private-endpoint">Private Custom Endpoint</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider block">Dimension & Quantization</label>
                      <select 
                        value={customRegParams}
                        onChange={(e) => setCustomRegParams(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[var(--color-text-primary)] outline-none focus:border-indigo-500/50 transition-all font-sans"
                      >
                        <option value="7B-Q4_K">7 Billion Parameters (INT4 Quantised)</option>
                        <option value="14B-BF16">14 Billion Parameters (Brain Float 16)</option>
                        <option value="32B-Q8_0">32 Billion Parameters (INT8 Quantised)</option>
                        <option value="70B-FP16">70 Billion Parameters (Full FP16 Unquantised)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider block">Context Window Spec</label>
                      <select 
                        value={customRegContext}
                        onChange={(e) => setCustomRegContext(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[var(--color-text-primary)] outline-none focus:border-indigo-500/50 transition-all font-sans"
                      >
                        <option value="8k">8,192 Context tokens</option>
                        <option value="32k">32,768 Context tokens</option>
                        <option value="128k">131,072 Context tokens</option>
                        <option value="1M">1,048,576 Context tokens (Deep Context)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-1.5">
                      <input 
                        type="checkbox" 
                        id="chk-self-hosted-local"
                        checked={customRegEngineState === 'Self-hosted'}
                        onChange={(e) => setCustomRegEngineState(e.target.checked ? 'Self-hosted' : 'Hosted')}
                        className="rounded accent-indigo-500 cursor-pointer" 
                      />
                      <label htmlFor="chk-self-hosted-local" className="text-[11px] font-bold text-[var(--color-text-secondary)] cursor-pointer select-none">Deploy as local Offline hardware isolate</label>
                    </div>
                    <button 
                      type="button"
                      disabled={isProbingActive || !customRegName.trim()}
                      onClick={async () => {
                        if (!customRegName.trim()) return;
                        setIsProbingActive(true);
                        setActiveProbingLogs(['[DISCOVERY] Handshaking secure runtime daemon...']);
                        
                        setTimeout(() => {
                          setActiveProbingLogs(prev => [...prev, '[INSPECTOR] Mapping model layers ... detected Llama Architecture.']);
                        }, 400);
                        setTimeout(() => {
                          setActiveProbingLogs(prev => [...prev, '[PROBER] Verifying tool-calling schema compliance ... Success.']);
                        }, 800);
                        setTimeout(() => {
                          setActiveProbingLogs(prev => [...prev, '[BENCHMARK] Launching prompt sampling scenario ... compiling scores.']);
                        }, 1250);
                        setTimeout(() => {
                          const modelId = `os-${customRegName.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
                          const modelToAdd: any = {
                            id: modelId,
                            name: customRegName,
                            providerId: customRegProviderId,
                            runtimeName: customRegProviderId.replace('p-', '').toUpperCase(),
                            state: customRegEngineState,
                            category: customRegName.toLowerCase().includes('code') ? 'coding' : 'conversational',
                            contextWindow: customRegContext,
                            tokenLimits: '100 RPM',
                            inferenceStatus: 'Active',
                            healthStatus: 'Healthy',
                            assignedAgentsCount: 0,
                            metadata: {
                              architecture: 'Llama-3',
                              parameters: customRegParams,
                              quantization: customRegParams.includes('Q') ? customRegParams : undefined
                            }
                          };
                          if (setModels) {
                            setModels(prev => [...prev, modelToAdd]);
                          }
                          setActiveProbingLogs(prev => [...prev, `[LIFECYCLE] Model registered! Staging model in sandboxed PROBATION mode.`]);
                          setIsProbingActive(false);
                          setCustomRegName('');
                        }, 1800);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-[var(--color-accent)] hover:opacity-95 text-white text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-md active:scale-95 disabled:opacity-50"
                    >
                      {isProbingActive ? 'Probing Link...' : 'Register Local Endpoint'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Sidebar Bento Console */}
              <div className="space-y-6">
                {/* Active register prober feed console */}
                <div className="p-5 rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)]">Probe Terminal</label>
                    <span className="flex items-center gap-1 font-mono text-[9px] text-[var(--color-text-tertiary)] uppercase font-semibold">
                      <span className={`w-1.5 h-1.5 rounded-full ${isProbingActive ? 'bg-amber-500 animate-pulse' : 'bg-green-500'}`} />
                      {isProbingActive ? 'Probing Link...' : 'Console Ready'}
                    </span>
                  </div>
                  
                  <div className="bg-[var(--color-bg-secondary)] p-4 rounded-xl border border-[var(--color-border-dim)] font-mono text-[9.5px] text-[var(--color-text-secondary)] space-y-2 h-[130px] overflow-y-auto leading-relaxed scrollbar-thin scrollbar-thumb-[var(--color-border-strong)] scrollbar-track-transparent">
                    {activeProbingLogs.length === 0 ? (
                      <div className="text-[var(--color-text-tertiary)] italic">Ready for dynamic endpoint sampling scanner audits.</div>
                    ) : (
                      activeProbingLogs.map((log, idx) => (
                        <div key={idx} className={log.includes('registered') ? 'text-green-400 font-bold' : log.includes('DISCOVERY') ? 'text-indigo-400' : 'text-slate-300'}>
                          {log}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl space-y-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Siren className="w-4 h-4 text-rose-500 animate-pulse" />
            <h4 className="text-sm font-black uppercase tracking-widest text-[var(--color-text-primary)]">System-level Policy Protection</h4>
          </div>
          <p className="text-[11px] text-[var(--color-text-tertiary)]">Prevent uncontrolled infinite loops, abnormal API/token burns, and recursive storms.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Runaway mitigation toggle */}
          <div className="p-4 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] flex items-center justify-between gap-3">
            <div className="space-y-0.5 max-w-[70%]">
              <h5 className="text-[12px] font-bold text-[var(--color-text-primary)]">Runaway Orchestration Shield</h5>
              <p className="text-[10px] text-[var(--color-text-tertiary)] leading-snug">Automatically kill long-lasting workspace tasks showing static outputs.</p>
            </div>
            <button 
              onClick={() => {
                const n = !runawayMitigationEnabled;
                setRunawayMitigationEnabled(n);
                addLog('updated', 'system_safety', `Runaway Orchestration Shield toggled: ${n}`);
              }}
              className={`w-11 h-6 rounded-full relative transition-colors cursor-pointer ${runawayMitigationEnabled ? 'bg-indigo-500' : 'bg-[var(--color-border-strong)]'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm ${runawayMitigationEnabled ? 'left-6' : 'left-1'}`} />
            </button>
          </div>

          {/* Recursive block toggle */}
          <div className="p-4 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] flex items-center justify-between gap-3">
            <div className="space-y-0.5 max-w-[70%]">
              <h5 className="text-[12px] font-bold text-[var(--color-text-primary)]">Recursive Execution Blocker</h5>
              <p className="text-[10px] text-[var(--color-text-tertiary)] leading-snug">Prevent nested loops spawning downstream autonomous tasks.</p>
            </div>
            <button 
              onClick={() => {
                const n = !recursivePreventionEnabled;
                setRecursivePreventionEnabled(n);
                addLog('updated', 'system_safety', `Recursive Execution Blocker toggled: ${n}`);
              }}
              className={`w-11 h-6 rounded-full relative transition-colors cursor-pointer ${recursivePreventionEnabled ? 'bg-indigo-500' : 'bg-[var(--color-border-strong)]'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm ${recursivePreventionEnabled ? 'left-6' : 'left-1'}`} />
            </button>
          </div>

          {/* Excessive API executions threshold slider */}
          <div className="p-4 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h5 className="text-[12px] font-bold text-[var(--color-text-primary)] font-sans">API Execution ceiling</h5>
                <p className="text-[10px] text-[var(--color-text-tertiary)]">Block execution if task spawns duplicate outgoing requests.</p>
              </div>
              <span className="px-2.5 py-1 text-[11px] font-black text-rose-400 bg-rose-500/10 rounded-lg">{maxApiExecutionLimit} Checks</span>
            </div>
            <input 
              type="range"
              min={50}
              max={1000}
              step={50}
              value={maxApiExecutionLimit}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                setMaxApiExecutionLimit(val);
                addLog('updated', 'system_safety', `Maximum API ceiling limit updated to: ${val}`);
              }}
              className="w-full h-1 bg-[var(--color-border-dim)] outline-none rounded-full accent-rose-500"
            />
          </div>

          {/* Abnormal token usage velocity protection dial */}
          <div className="p-4 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h5 className="text-[12px] font-bold text-[var(--color-text-primary)]">Token Flow Bandwidth Limit</h5>
                <p className="text-[10px] text-[var(--color-text-tertiary)] animate-pulse">Protects subscription context from abnormal LLM burns.</p>
              </div>
              <span className="px-2.5 py-1 text-[10px] font-mono font-bold text-indigo-400 bg-indigo-500/10 rounded-lg">{(abnormalTokenSpeedLimit / 1000).toFixed(0)}k t/sec</span>
            </div>
            <input 
              type="range"
              min={50000}
              max={1000000}
              step={50000}
              value={abnormalTokenSpeedLimit}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                setAbnormalTokenSpeedLimit(val);
                addLog('updated', 'system_safety', `Token throughput target configured: ${val} tokens per second`);
              }}
              className="w-full h-1 bg-[var(--color-border-dim)] outline-none rounded-full accent-indigo-500"
            />
          </div>
        </div>

        {/* Orchestration storms prevention trigger simulation */}
        <div className="p-4 bg-rose-500/[0.02] border border-rose-500/20 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              <span className="text-[10px] font-black uppercase text-rose-500 tracking-wider">Dynamic Throttling Safeguard</span>
            </div>
            <p className="text-[11px] text-[var(--color-text-tertiary)] leading-relaxed max-w-xl">
              Simulate or respond manually to coordinated orchestration storm alerts by deploying system locks to automatically pause queue registrations.
            </p>
          </div>
          <button 
            onClick={() => {
              const next = !stormPreventionActive;
              setStormPreventionActive(next);
              if (next) {
                // Throttled: Pause active loop tasks and notify logs
                setGovernedTasks(prev => prev.map(t => t.id === 'gov-06' || t.status === 'active' ? { ...t, status: 'paused' } : t));
                addLog('deleted', 'storm_safeguard', 'DEPLOYED EMERGENCY STORM INTERLOCK: Paused all active execution spaces.');
              } else {
                addLog('added', 'storm_safeguard', 'Lifted Storm interlock. Workflows safe to resume.');
              }
            }}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              stormPreventionActive 
                ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/15 border border-rose-500' 
                : 'bg-[var(--color-bg-primary)] border border-rose-500/20 text-rose-500 hover:bg-rose-500/10'
            }`}
          >
            {stormPreventionActive ? 'Storm Lock Active (Release)' : 'Simulate Storm Lock'}
          </button>
        </div>
      </div>
    </div>
  );
};
