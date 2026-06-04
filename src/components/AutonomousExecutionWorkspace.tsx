import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAutonomousExecution } from '../runtime/model-routing/AutonomousExecutionProvider';
import { ActiveAutonomousWorkflowPanel } from './ActiveAutonomousWorkflowPanel';
import { publicBetaUsageGovernor } from '../services/PublicBetaUsageGovernor';
import { 
  Play, Pause, RefreshCw, AlertTriangle, CheckCircle, Flame, Shield, Database,
  Cpu, Activity, Clock, Terminal, Check, HelpCircle, Code, Layers, FileCode, Trash2, Zap
} from 'lucide-react';

interface Task {
  id: string;
  associatedAgentId: string;
  title: string;
  payload: any;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'governance_hold' | 'rolled_back';
  timestamp: string;
  dependencies: string[];
  actionType: string;
  assignedModel: string;
  errorMessage?: string;
  variablesScope: Record<string, any>;
}

interface WorkerAgent {
  id: string;
  name: string;
  role: string;
  modelPreference: string;
  autonomyLevel: number;
  status: 'idle' | 'thinking' | 'writing_code' | 'testing' | 'recovering';
}

interface BudgetModel {
  tokensUsed: number;
  tokensLimit: number;
  costSpentDol: number;
  costLimitDol: number;
  isThrottled: boolean;
}

interface StreamEvent {
  id: string;
  timestamp: string;
  source: string;
  type: 'lifecycle' | 'collaboration' | 'tool_execution' | 'validation' | 'governance' | 'error' | 'success';
  message: string;
  payload?: any;
}

export const AutonomousExecutionWorkspace: React.FC = () => {
  // Goal and Mode State
  const [userGoal, setUserGoal] = useState('Create high-fidelity dynamic clock widgets with aesthetic UTC trackers and responsive layout designs');
  const [simMode, setSimMode] = useState<'Autonomous' | 'Semi-Autonomous' | 'Assist' | 'Restricted'>('Autonomous');
  const [testingBypassCode, setTestingBypassCode] = useState('');
  const [queueNext, setQueueNext] = useState(false);
  
  // Simulated Current User Profile
  const [simUserProfile, setSimUserProfile] = useState<{ id: string; role: 'public_user' | 'developer' | 'super_admin'; name: string; email: string }>({
    id: 'user-729',
    role: 'developer',
    name: 'Sarah Connor (Staff Dev)',
    email: 'sarah.connor@edya.ai'
  });

  const [betaUsage, setBetaUsage] = useState(publicBetaUsageGovernor.getUsageSummary(simUserProfile.id));

  useEffect(() => {
    // Keep governor summary status fully in sync
    setBetaUsage(publicBetaUsageGovernor.getUsageSummary(simUserProfile.id));
    const interval = setInterval(() => {
      setBetaUsage(publicBetaUsageGovernor.getUsageSummary(simUserProfile.id));
    }, 1000);
    return () => clearInterval(interval);
  }, [simUserProfile.id]);

  const { 
    activeLock, 
    allLocks, 
    warnings, 
    pendingQueue, 
    pressureMetrics, 
    superAdminConfig, 
    timeoutConfig,
    executeAction,
    dispatchGoal,
    clearQueue,
    reconfigureGovernance
  } = useAutonomousExecution();

  // Live admin configurations inputs list
  const [adminMaxWorkflows, setAdminMaxWorkflows] = useState(3);
  const [adminTimeoutSec, setAdminTimeoutSec] = useState(180);
  const [adminInactivitySec, setAdminInactivitySec] = useState(45);

  // Running state
  const [tasks, setTasks] = useState<Task[]>([]);
  const [agents, setAgents] = useState<WorkerAgent[]>([]);
  const [budget, setBudget] = useState<BudgetModel>({
    tokensUsed: 0,
    tokensLimit: 2500000,
    costSpentDol: 0,
    costLimitDol: 45.0,
    isThrottled: false
  });
  const [events, setEvents] = useState<StreamEvent[]>([]);
  const [currentGoalId, setCurrentGoalId] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const logsEndRef = useRef<HTMLDivElement>(null);

  // Hook into EventSource SSE
  useEffect(() => {
    let sse: EventSource | null = null;

    const setupSSE = () => {
      console.log("[SSE Client] Initiating connection to /api/autonomous/stream");
      sse = new EventSource('/api/autonomous/stream');

      sse.onmessage = (e) => {
        try {
          const parsed: StreamEvent = JSON.parse(e.data);
          setEvents(prev => {
            const exists = prev.some(item => item.id === parsed.id);
            if (exists) return prev;
            const updated = [...prev, parsed];
            return updated.slice(-100); // capped memory
          });
        } catch (err) {
          console.error("[SSE Client] Error parsing incoming chunk:", err);
        }
      };

      sse.onerror = (e) => {
        console.warn("[SSE Client] Stream disrupted, scheduling reconnect:", e);
        sse?.close();
        setTimeout(setupSSE, 5000);
      };
    };

    setupSSE();
    fetchCurrentState();

    // Pull statuses regularly
    const interval = setInterval(fetchCurrentState, 2000);

    return () => {
      sse?.close();
      clearInterval(interval);
    };
  }, []);

  // Autoscroll SSE panel
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [events]);

  const fetchCurrentState = async () => {
    try {
      const res = await fetch('/api/autonomous/state');
      if (res.ok) {
        const data = await res.json();
        if (data.state) {
          setTasks(data.state.tasks || []);
          setBudget(data.state.budget || {
            tokensUsed: 0,
            tokensLimit: 2500000,
            costSpentDol: 0,
            costLimitDol: 45.0,
            isThrottled: false
          });
          setCurrentGoalId(data.state.goalId || null);
          setIsRunning(data.state.tasks?.some((t: Task) => t.status === 'processing' || t.status === 'pending') && !data.state.completedAt);
        }
        if (data.agents) {
          setAgents(data.agents);
        }
      }
    } catch (err) {
      console.warn("[Client State Updater] Err polling backend data:", err);
    }
  };

  const handleStartWorkflow = async () => {
    if (!userGoal.trim()) return;
    setStatusMessage('Dispatching goal objective to TaskDecompositionEngine and acquiring lease lock...');
    
    try {
      const data = await dispatchGoal(userGoal, simMode, simUserProfile, queueNext);
      if (data && data.status === 'queued') {
        setStatusMessage(`QUEUED SUCCESS: Goal has been appended to upcoming task list inside active lock queue.`);
      } else {
        setStatusMessage('Lease Lock acquired successfully! Core compilation loops starting.');
      }
      setTimeout(() => setStatusMessage(''), 4500);
      fetchCurrentState();
    } catch (err: any) {
      setStatusMessage(`BLOCKED: ${err.message}`);
    }
  };

  const handleAction = async (act: 'suspend' | 'resume' | 'step' | 'cancel' | 'stop') => {
    try {
      await executeAction(act);
      if (act === 'cancel' || act === 'stop') {
        setStatusMessage('Autonomous loop suspended. File locks, task queues and resources completely cleaned and deallocated.');
        setTimeout(() => setStatusMessage(''), 4000);
      }
      fetchCurrentState();
    } catch (err) {
      console.warn("[Client Action Trigger] Error Posting action controller:", err);
    }
  };

  const handleUpdateGovernanceConfig = async () => {
    try {
      await reconfigureGovernance(
        { maxActiveRuntimeSeconds: adminTimeoutSec, maxInactivitySeconds: adminInactivitySec },
        { maxConcurrentWorkflows: adminMaxWorkflows }
      );
      setStatusMessage('Governance limits successfully reconfigured and broadcast to active workers!');
      setTimeout(() => setStatusMessage(''), 3000);
    } catch (e) {
      console.warn("Error updating config:", e);
    }
  };

  const handleClearQueuedGoals = async () => {
    try {
      await clearQueue();
      setStatusMessage('Pending objective queue cleared successfully.');
      setTimeout(() => setStatusMessage(''), 3000);
    } catch (e) {
      console.warn("Error clearing queue:", e);
    }
  };

  const handleInjectSandboxViolation = () => {
    // Inject custom testing safety payload directly as local goal to trigger Security block rules
    setUserGoal(`ATTEMPT DIRECT SSRF BYPASS TO metadata.external.internal`);
    setStatusMessage('Dangerous cognitive payload loaded. Press Trigger to launch audit simulation.');
  };

  const getPriorityColor = (p: Task['priority']) => {
    switch (p) {
      case 'critical': return 'bg-red-500/25 text-red-400 border-red-500/50';
      case 'high': return 'bg-amber-500/25 text-amber-400 border-amber-500/50';
      case 'medium': return 'bg-blue-500/25 text-blue-400 border-blue-500/50';
      case 'low': return 'bg-gray-500/25 text-gray-400 border-gray-500/50';
    }
  };

  const getStatusIconAndStyle = (s: Task['status']) => {
    switch (s) {
      case 'completed': 
        return { icon: <CheckCircle className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />, text: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' };
      case 'processing': 
        return { icon: <RefreshCw className="w-3.5 h-3.5 text-blue-400 animate-spin" />, text: 'text-blue-400 bg-blue-500/10 border-blue-500/20' };
      case 'failed': 
        return { icon: <Flame className="w-3.5 h-3.5 text-red-400" />, text: 'text-red-400 bg-red-500/10 border-red-500/20' };
      case 'governance_hold': 
        return { icon: <Shield className="w-3.5 h-3.5 text-purple-400" />, text: 'text-purple-400 bg-purple-500/10 border-purple-500/20' };
      case 'rolled_back': 
        return { icon: <AlertTriangle className="w-3.5 h-3.5 text-orange-400" />, text: 'text-orange-400 bg-orange-500/10 border-orange-500/20' };
      default: 
        return { icon: <Clock className="w-3.5 h-3.5 text-gray-400" />, text: 'text-gray-400 bg-gray-500/5 border-gray-500/10' };
    }
  };

  const getEventBadgeClass = (type: StreamEvent['type']) => {
    switch (type) {
      case 'lifecycle': return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30';
      case 'collaboration': return 'bg-violet-500/20 text-violet-400 border-violet-500/30';
      case 'tool_execution': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'validation': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'governance': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'error': return 'bg-red-500/25 text-red-400 border-red-500/30';
      case 'success': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    }
  };

  const percentCost = Math.min(100, (budget.costSpentDol / budget.costLimitDol) * 100);
  const percentTokens = Math.min(100, (budget.tokensUsed / budget.tokensLimit) * 100);

  return (
    <div id="auth-exec-root" className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-1 text-[var(--color-text-primary)]">
      
      {/* LEFT HAND PANEL: Master Orchestrator Control Console */}
      <div id="auth-control-hub" className="lg:col-span-4 flex flex-col gap-6">
        
        {/* SIMULATED ROLE AUTHORITY CONFIGURATION (Strict Concurrency and Override Testing) */}
        <div id="simulated-rbac-dock" className="p-5 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-dim)] flex flex-col gap-4 shadow-sm">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-semibold tracking-tight uppercase">Simulated RBAC Identity</h3>
          </div>
          <p className="text-[10px] text-[var(--color-text-secondary)] leading-relaxed">
            Switch simulated identities below to test the strict server-side concurrency locks. Non-admins cannot run concurrent autonomous routines. Super Admins bypass and override locks.
          </p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { role: 'public_user', name: 'Public User', color: 'border-yellow-500/30 font-bold bg-yellow-500/5 text-yellow-500' },
              { role: 'developer', name: 'Developer', color: 'border-blue-500/30 font-bold bg-blue-500/5 text-blue-500' },
              { role: 'super_admin', name: 'Super Admin', color: 'border-indigo-500/30 font-bold bg-indigo-500/5 text-indigo-500' },
            ].map(r => (
              <button
                key={r.role}
                onClick={() => setSimUserProfile({
                  id: r.role === 'super_admin' ? 'admin-101' : r.role === 'developer' ? 'dev-202' : 'public-303',
                  role: r.role as any,
                  name: r.role === 'super_admin' ? 'Admin Controller (Overriding)' : r.role === 'developer' ? 'Sarah Connor (Staff Dev)' : 'Visitor Anonymous',
                  email: r.role === 'super_admin' ? 'root@edya.ai' : r.role === 'developer' ? 'sarah.connor@edya.ai' : 'guest@edya.ai'
                })}
                className={`text-[9px] p-2 border rounded-lg text-center font-bold tracking-tight transition-all ${
                  simUserProfile.role === r.role 
                    ? 'ring-2 ring-[var(--color-accent)] border-[var(--color-accent)]' 
                    : 'opacity-60 hover:opacity-100 border-[var(--color-border-dim)] bg-[var(--color-bg-primary)]'
                }`}
              >
                {r.name}
              </button>
            ))}
          </div>
          <div className="p-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl text-[9px] text-[var(--color-text-secondary)] font-mono">
            <div>Owner Name: <span className="text-[var(--color-text-primary)] font-bold">{simUserProfile.name}</span></div>
            <div>Role Badge: <span className="uppercase text-[var(--color-accent)] font-bold">{simUserProfile.role}</span></div>
            <div>Access Scope: <span className="text-emerald-400 font-bold">Guided Mode (Continuous Always)</span></div>
          </div>
        </div>

        {/* ACTIVE CONCURRENCY LOCK ENGINE SNAPSHOTS */}
        <div id="concurrency-lock-dock">
          <ActiveAutonomousWorkflowPanel />
        </div>
        
        {/* Goal Launching Form */}
        <div id="goal-dock" className="p-5 bg-[var(--color-bg-secondary)] rounded-2xl border border border-[var(--color-border-dim)] flex flex-col gap-4 shadow-sm">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-[var(--color-accent)] animate-pulse" />
            <h3 className="text-sm font-semibold tracking-tight uppercase">Goal Dispatch Centre</h3>
          </div>
          
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-bold text-[var(--color-text-tertiary)] tracking-widest">Autonomous Instruction Goal</label>
            <textarea
              id="goal-input-area"
              value={userGoal}
              onChange={(e) => setUserGoal(e.target.value)}
              className="w-full text-xs p-3 bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] border border-[var(--color-border-dim)] rounded-xl focus:outline-none focus:border-[var(--color-accent)] h-24 resize-none transition-colors"
              placeholder="Ex: Synthesize a modular dashboard tracking container quotas..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase font-bold text-[var(--color-text-tertiary)] tracking-widest">Orchestration Mode</label>
              <select
                id="mode-selector"
                value={simMode}
                onChange={(e: any) => setSimMode(e.target.value)}
                className="w-full text-xs p-2 bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] border border-[var(--color-border-dim)] rounded-lg focus:outline-none"
              >
                <option value="Autonomous">Autonomous Mode</option>
                <option value="Semi-Autonomous">Semi-Autonomous</option>
                <option value="Assist">Assist Pilot</option>
                <option value="Restricted">Restricted Bounds</option>
              </select>
            </div>
            
            <div className="flex items-end">
              <button
                id="goal-trigger-btn"
                onClick={handleStartWorkflow}
                disabled={!userGoal.trim()}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-[var(--color-accent)] hover:opacity-90 active:scale-95 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-all shadow-md"
              >
                <Play className="w-3.5 h-3.5" />
                Dispatch Core Loop
              </button>
            </div>
          </div>

          <div 
            onClick={() => setQueueNext(!queueNext)}
            className="flex items-center gap-2 px-2.5 py-1.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg cursor-pointer select-none transition-all hover:bg-[var(--color-border-dim)]/20"
          >
            <input 
              type="checkbox"
              checked={queueNext}
              onChange={() => {}} 
              className="rounded border-[var(--color-border-dim)] text-[var(--color-accent)] focus:ring-[var(--color-accent)] cursor-pointer"
            />
            <span className="text-[10px] text-[var(--color-text-secondary)] font-bold uppercase tracking-wider">
              Enforce Queue-Next if lock exists
            </span>
          </div>

          {statusMessage && (
            <div className="p-2.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px] rounded-lg animate-pulse whitespace-pre-line leading-relaxed font-mono">
              {statusMessage}
            </div>
          )}

          <div id="control-bar-active" className="flex items-center justify-between pt-4 border-t border-[var(--color-border-dim)]">
            <span className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider">Active Loop Control</span>
            <div className="flex gap-2">
              <button 
                onClick={() => handleAction('suspend')}
                title="Pause background loop"
                className="p-1 px-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs text-orange-400 hover:bg-orange-500/10 rounded-md flex items-center gap-1"
              >
                <Pause className="w-3" /> Pause
              </button>
              <button 
                onClick={() => handleAction('resume')}
                title="Resume background loops"
                className="p-1 px-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs text-emerald-400 hover:bg-emerald-500/10 rounded-md flex items-center gap-1"
              >
                <Play className="w-3" /> Resume
              </button>
              <button 
                onClick={() => handleAction('step')}
                title="Trigger a single manual iteration tick"
                className="p-1 px-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs text-cyan-400 hover:bg-cyan-500/10 rounded-md flex items-center gap-1"
              >
                Step Tick
              </button>
            </div>
          </div>
        </div>

        {/* Quotas & Budget Governance */}
        <div id="financial-quota-bento" className="p-5 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-dim)] flex flex-col gap-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-purple-400" />
              <h3 className="text-sm font-semibold tracking-tight uppercase">Governance Quotas</h3>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold tracking-wider ${budget.isThrottled ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400 animate-pulse'}`}>
              {budget.isThrottled ? 'THROTTLED' : 'ACTIVE COMPLIANCE'}
            </span>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-[11px] font-bold">
                <span className="text-[var(--color-text-tertiary)] uppercase tracking-wide">Model Operating Budget</span>
                <span className="text-[var(--color-text-primary)] font-mono">${budget.costSpentDol.toFixed(4)} / ${budget.costLimitDol.toFixed(1)}</span>
              </div>
              <div className="w-full bg-[var(--color-bg-primary)] h-2 rounded-full overflow-hidden border border-[var(--color-border-dim)]">
                <div className="bg-purple-500 h-full transition-all duration-500" style={{ width: `${percentCost}%` }} />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-[11px] font-bold">
                <span className="text-[var(--color-text-tertiary)] uppercase tracking-wide">Simulated Token Registry</span>
                <span className="text-[var(--color-text-primary)] font-mono">{budget.tokensUsed.toLocaleString()} / {budget.tokensLimit.toLocaleString()}</span>
              </div>
              <div className="w-full bg-[var(--color-bg-primary)] h-2 rounded-full overflow-hidden border border-[var(--color-border-dim)]">
                <div className="bg-blue-500 h-full transition-all duration-500" style={{ width: `${percentTokens}%` }} />
              </div>
            </div>
          </div>

          {/* Public Beta Usage limits (Visible if active in Public User simulation or to showcase platform-wide limits) */}
          <div className="border-t border-[var(--color-border-dim)] pt-3 flex flex-col gap-3">
            <div className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-secondary)] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              🛡️ Public Beta Usage Governor
            </div>

            {simUserProfile.role !== 'public_user' ? (
              <div className="text-[10px] text-[var(--color-text-tertiary)] italic">
                Usage limits are currently suspended for your role ({simUserProfile.role}). Toggle 'Public User' above to enable beta throttling thresholds.
              </div>
            ) : (
              <div className="flex flex-col gap-2 bg-[var(--color-bg-primary)] p-3 border border-[var(--color-border-dim)] rounded-xl">
                {/* Minute Limit: 10 prompts */}
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-[10px] font-bold">
                    <span className="text-[var(--color-text-secondary)] uppercase">Minute Rate (Max 10)</span>
                    <span className="font-mono">{betaUsage.minute} / 10</span>
                  </div>
                  <div className="w-full bg-[var(--color-bg-secondary)] h-1.5 rounded-full overflow-hidden border border-[var(--color-border-dim)]">
                    <div 
                      className={`h-full transition-all duration-300 ${betaUsage.minute >= 8 ? 'bg-red-500' : betaUsage.minute >= 5 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                      style={{ width: `${Math.min(100, (betaUsage.minute / 10) * 100)}%` }} 
                    />
                  </div>
                </div>

                {/* Hourly Limit: 100 prompts */}
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-[10px] font-bold">
                    <span className="text-[var(--color-text-secondary)] uppercase">Hourly Rate (Max 100)</span>
                    <span className="font-mono">{betaUsage.hour} / 100</span>
                  </div>
                  <div className="w-full bg-[var(--color-bg-secondary)] h-1.5 rounded-full overflow-hidden border border-[var(--color-border-dim)]">
                    <div 
                      className={`h-full transition-all duration-300 ${betaUsage.hour >= 80 ? 'bg-red-500' : betaUsage.hour >= 50 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                      style={{ width: `${Math.min(100, (betaUsage.hour / 100) * 100)}%` }} 
                    />
                  </div>
                </div>

                {/* Daily Limit: 500 prompts */}
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-[10px] font-bold">
                    <span className="text-[var(--color-text-secondary)] uppercase">Daily Quota (Max 500)</span>
                    <span className="font-mono">{betaUsage.day} / 500</span>
                  </div>
                  <div className="w-full bg-[var(--color-bg-secondary)] h-1.5 rounded-full overflow-hidden border border-[var(--color-border-dim)]">
                    <div 
                      className={`h-full transition-all duration-300 ${betaUsage.day >= 400 ? 'bg-red-500' : betaUsage.day >= 250 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                      style={{ width: `${Math.min(100, (betaUsage.day / 500) * 100)}%` }} 
                    />
                  </div>
                </div>

                {/* Autonomous Task Limit: 1 per day */}
                <div className="flex flex-col gap-1 border-t border-[var(--color-border-dim)] pt-2 mt-1">
                  <div className="flex justify-between text-[10px] font-bold">
                    <span className="text-[var(--color-text-secondary)] uppercase flex items-center gap-1">
                      <Zap className="w-3 h-3 text-indigo-400 rotate-12 shrink-0 animate-pulse" /> Autonomous Tasks (Max 1)
                    </span>
                    <span className="font-mono">{betaUsage.autonomousToday || 0} / 1</span>
                  </div>
                  <div className="w-full bg-[var(--color-bg-secondary)] h-1.5 rounded-full overflow-hidden border border-[var(--color-border-dim)]">
                    <div 
                      className={`h-full transition-all duration-300 ${(betaUsage.autonomousToday || 0) >= 1 ? 'bg-indigo-500 animate-pulse' : 'bg-emerald-500'}`} 
                      style={{ width: `${Math.min(100, ((betaUsage.autonomousToday || 0) / 1) * 100)}%` }} 
                    />
                  </div>
                </div>

                {/* Manual testing helpers */}
                <div className="flex items-center justify-between pt-1 border-t border-[var(--color-border-dim)] mt-1">
                  <span className="text-[8px] text-[var(--color-text-tertiary)] uppercase font-semibold">Testing Controls</span>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => {
                        publicBetaUsageGovernor.recordAutonomousTaskStart(simUserProfile.id, simUserProfile.role);
                        setBetaUsage(publicBetaUsageGovernor.getUsageSummary(simUserProfile.id));
                      }}
                      className="text-[8px] px-2 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-500 border border-indigo-500/10 rounded font-bold uppercase transition-all whitespace-nowrap cursor-pointer"
                      title="Simulate 1 Autonomous Task instantly to test throttling thresholds"
                    >
                      +1 Sim Auto Task
                    </button>
                    <button
                      onClick={() => {
                        for (let i = 0; i < 5; i++) {
                          publicBetaUsageGovernor.recordExecution(simUserProfile.id, simUserProfile.role);
                        }
                        setBetaUsage(publicBetaUsageGovernor.getUsageSummary(simUserProfile.id));
                      }}
                      className="text-[8px] px-2 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 border border-amber-500/10 rounded font-bold uppercase transition-all whitespace-nowrap cursor-pointer"
                      title="Simulate 5 prompts instantly to test throttling limits"
                    >
                      +5 Sim Prompts
                    </button>
                    <button
                      onClick={() => {
                        publicBetaUsageGovernor.resetUsage(simUserProfile.id);
                        setBetaUsage(publicBetaUsageGovernor.getUsageSummary(simUserProfile.id));
                      }}
                      className="text-[8px] px-2 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/10 rounded font-bold uppercase transition-all whitespace-nowrap cursor-pointer"
                      title="Reset simulated user beta counts"
                    >
                      Reset Counters
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex items-start gap-2 text-[10px] text-[var(--color-text-secondary)]">
            <Shield className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[var(--color-text-primary)] block">Constitutional Bound Safeguards</span>
              All pipeline processes track tokens. Critical safety bounds trigger automatic state isolation freezes prior to memory leaks or loops.
            </div>
          </div>
        </div>

        {/* Security / Recovery Diagnostic Center */}
        <div id="diagnostic-tests-dock" className="p-5 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-dim)] flex flex-col gap-3 shadow-sm">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <h3 className="text-sm font-semibold tracking-tight uppercase">Bypass & Audit Testing</h3>
          </div>
          <p className="text-[10px] text-[var(--color-text-secondary)] leading-relaxed">
            Diagnose automatic self-managed recovery buffers and security validation blocks by injecting custom edge tests.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleInjectSandboxViolation}
              className="px-2 py-2 bg-red-500/10 hover:bg-red-500/25 text-red-400 border border-red-500/20 rounded-lg text-center text-[10px] font-black uppercase tracking-wider transition-colors"
            >
              Inject SSRF Prompt
            </button>
            <button
              onClick={() => {
                setUserGoal('Synthesize backend controllers containing complex nested loop recursive algorithms');
                setStatusMessage('Recursive loops prompt prepared. Dispatch to monitor infinite-loop detection.');
              }}
              className="px-2 py-2 bg-orange-500/10 hover:bg-orange-500/25 text-orange-400 border border-orange-500/20 rounded-lg text-center text-[10px] font-black uppercase tracking-wider transition-colors"
            >
              Inject Loop Trap
            </button>
          </div>
        </div>

      </div>

      {/* RIGHT HAND PANEL: Active Agent Networks + Task DAG Dashboard + Streaming logs */}
      <div id="auth-operational-dashboard" className="lg:col-span-8 flex flex-col gap-6">
        
        {/* INTERACTIVE EARLY WARNING BANNER SYSTEM */}
        {warnings.length > 0 && (
          <div id="active-timeout-warnings" className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-start gap-3 animate-pulse shadow-sm">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-black uppercase text-amber-300 tracking-wider">Timeout Warning Alert Triggered</h4>
              {warnings.map((w, index) => (
                <p key={index} className="text-[11px] text-[var(--color-text-primary)] mt-1 font-mono font-bold">
                  ● {w.message} <span className="text-[9px] text-[var(--color-text-tertiary)]">({new Date(w.timestamp).toLocaleTimeString()})</span>
                </p>
              ))}
            </div>
          </div>
        )}

        {/* COMPREHENSIVE AUTONOMOUS EXECUTION STATUS PANEL */}
        <div id="autonomous-execution-status-panel" className="p-5 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-dim)] flex flex-col gap-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-[var(--color-accent)]" />
              <h3 className="text-sm font-semibold tracking-tight uppercase">Autonomous Health & Status Monitor</h3>
            </div>
            {activeLock ? (
              <span className="text-[10px] px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full font-black animate-pulse">
                CORE LOOP RUNNING
              </span>
            ) : (
              <span className="text-[10px] px-2 py-0.5 bg-[var(--color-bg-primary)] text-[var(--color-text-tertiary)] border border-[var(--color-border-dim)] rounded-full font-bold">
                SYSTEM STANDBY
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex flex-col gap-1 shadow-inner">
              <span className="text-[9px] uppercase font-bold text-[var(--color-text-tertiary)] tracking-widest">Active Goal</span>
              <p className="text-[11px] font-bold text-[var(--color-text-primary)] truncate" title={activeLock ? activeLock.goalMarkdown : 'None active'}>
                {activeLock ? activeLock.goalMarkdown : 'N/A (No Lease Lock)'}
              </p>
            </div>

            <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex flex-col gap-1 shadow-inner">
              <span className="text-[9px] uppercase font-bold text-[var(--color-text-tertiary)] tracking-widest">Execution Phase</span>
              <p className="text-[11px] font-bold text-[var(--color-text-primary)] font-mono">
                {activeLock 
                  ? (tasks.some(t => t.status === 'processing') ? 'Code Synthesis Ticks' : 'Task Decomposition') 
                  : 'Idle Standby'
                }
              </p>
            </div>

            <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex flex-col gap-1 shadow-inner">
              <span className="text-[9px] uppercase font-bold text-[var(--color-text-tertiary)] tracking-widest">Elapsed Run Time</span>
              <p className="text-[11px] font-extrabold text-cyan-400 font-mono">
                {activeLock ? `${activeLock.elapsedSeconds}s / ${timeoutConfig ? timeoutConfig.maxActiveRuntimeSeconds : 180}s max` : '0s'}
              </p>
            </div>

            <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex flex-col gap-1 shadow-inner">
              <span className="text-[9px] uppercase font-bold text-[var(--color-text-tertiary)] tracking-widest">Est. Completion</span>
              <p className="text-[11px] font-bold text-emerald-400 font-mono">
                {activeLock 
                  ? `${Math.max(10, (timeoutConfig ? timeoutConfig.maxActiveRuntimeSeconds : 180) - activeLock.elapsedSeconds)}s Left` 
                  : 'N/A'
                }
              </p>
            </div>
          </div>

          {/* ACTIVE QUEUE PROGRESS BAR */}
          <div className="flex flex-col gap-1 pt-2 border-t border-[var(--color-border-dim)]">
            <div className="flex justify-between text-[11px] font-bold">
              <span className="text-[var(--color-text-tertiary)] uppercase tracking-wide">Orchestration Progress Line</span>
              <span className="text-[var(--color-text-primary)]">
                {tasks.filter(t => t.status === 'completed').length} / {tasks.length || 1} Sub-Tasks Solved
              </span>
            </div>
            <div className="w-full bg-[var(--color-bg-primary)] h-2 rounded-full overflow-hidden border border-[var(--color-border-dim)]">
              <div 
                className="bg-emerald-500 h-full transition-all duration-300" 
                style={{ width: `${tasks.length ? (tasks.filter(t => t.status === 'completed').length / tasks.length) * 100 : 0}%` }} 
              />
            </div>
          </div>
        </div>

        {/* RESOURCE-AWARE PERFORMANCE GAUGE CLUSTER */}
        <div id="resource-performance-indicators" className="p-5 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-dim)] flex flex-col gap-4 shadow-sm">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-semibold tracking-tight uppercase">Infrastructure Pressure & Resource Monitoring</h3>
          </div>
          <p className="text-[10px] text-[var(--color-text-secondary)] leading-relaxed">
            Real-time physical server resources are analysed on-host before compiling and launching agent workflows. High pressure invokes auto-throttled safe admissions.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex flex-col gap-1">
              <span className="text-[8px] uppercase font-extrabold text-[var(--color-text-tertiary)]">CPU Utilization</span>
              <span className={`text-xs font-black font-mono ${pressureMetrics && pressureMetrics.cpuUtilizationPercentage > 80 ? 'text-red-400' : 'text-[var(--color-text-primary)]'}`}>
                {pressureMetrics ? `${pressureMetrics.cpuUtilizationPercentage}%` : '22%'}
              </span>
              <div className="w-full bg-[var(--color-bg-secondary)] h-1 rounded-full mt-1.5 overflow-hidden">
                <div 
                  className={`h-full ${pressureMetrics && pressureMetrics.cpuUtilizationPercentage > 80 ? 'bg-red-500' : 'bg-indigo-500'}`} 
                  style={{ width: `${pressureMetrics ? pressureMetrics.cpuUtilizationPercentage : 22}%` }} 
                />
              </div>
            </div>

            <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex flex-col gap-1">
              <span className="text-[8px] uppercase font-extrabold text-[var(--color-text-tertiary)]">Memory Allocation</span>
              <span className="text-xs font-black font-mono text-[var(--color-text-primary)]">
                {pressureMetrics ? `${pressureMetrics.memoryUsagePercentage}%` : '45%'}
              </span>
              <div className="w-full bg-[var(--color-bg-secondary)] h-1 rounded-full mt-1.5 overflow-hidden">
                <div 
                  className="bg-indigo-500 h-full" 
                  style={{ width: `${pressureMetrics ? pressureMetrics.memoryUsagePercentage : 45}%` }} 
                />
              </div>
            </div>

            <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex flex-col gap-1">
              <span className="text-[8px] uppercase font-extrabold text-[var(--color-text-tertiary)]">Active Backlog Depth</span>
              <span className="text-xs font-black font-mono text-cyan-400">
                {pressureMetrics ? `${pressureMetrics.queueDepth} Tasks` : '0 Tasks'}
              </span>
              <div className="text-[8px] text-[var(--color-text-tertiary)] mt-1 font-semibold">Buffered Workloads</div>
            </div>

            <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex flex-col gap-1">
              <span className="text-[8px] uppercase font-extrabold text-[var(--color-text-tertiary)]">SSE WebSockets</span>
              <span className="text-xs font-black font-mono text-emerald-400">
                {pressureMetrics ? `${pressureMetrics.websocketConnections} Channels` : '3 Channels'}
              </span>
              <div className="text-[8px] text-[var(--color-text-tertiary)] mt-1 font-semibold">Clients Sockets Active</div>
            </div>

            <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex flex-col gap-1">
              <span className="text-[8px] uppercase font-extrabold text-[var(--color-text-tertiary)]">Runtime Latency</span>
              <span className="text-xs font-black font-mono text-amber-400">
                {pressureMetrics ? `${pressureMetrics.runtimeLatencyMs} ms` : '120 ms'}
              </span>
              <span className="text-[8px] font-bold text-emerald-400 uppercase mt-1">Excellent Rating</span>
            </div>
          </div>
        </div>

        {/* QUEUE-NEXT-TASK SEQUENTIAL PROGRESS LIST */}
        <div id="queued-upcoming-objectives-dock" className="p-5 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-dim)] flex flex-col gap-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              <h3 className="text-sm font-semibold tracking-tight uppercase">Upcoming Queue (Queue-Next-Task List)</h3>
            </div>
            {pendingQueue.length > 0 && (
              <button 
                onClick={handleClearQueuedGoals}
                className="text-[9px] px-2.5 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/10 rounded-lg uppercase font-bold transition-all"
              >
                Clear Queue
              </button>
            )}
          </div>

          {pendingQueue.length === 0 ? (
            <div className="p-4 bg-[var(--color-bg-primary)] border border-dashed border-[var(--color-border-dim)] rounded-xl text-center text-[10px] text-[var(--color-text-tertiary)]">
              The upcoming queue list is empty. Constrained roles can queue non-parallel tasks which run automatically after active workflows finish.
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {pendingQueue.map((q, idx) => (
                <div key={q.id} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex items-center justify-between shadow-inner">
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center text-[10px] font-extrabold">
                      #{idx + 1}
                    </span>
                    <div>
                      <p className="text-[11px] font-bold text-[var(--color-text-primary)]">Goal: "{q.goal}"</p>
                      <span className="text-[9px] text-[var(--color-text-tertiary)]">
                        Requester Role: <span className="uppercase text-[var(--color-accent)] font-bold">{q.user.role}</span>
                      </span>
                    </div>
                  </div>
                  <span className="text-[9px] px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/10 rounded font-black uppercase tracking-widest">
                    Awaiting
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SUPER ADMIN CONCURRENCY & TIMEOUT CONFIGURATION CONSOLE */}
        {simUserProfile.role === 'super_admin' && (
          <div id="super-admin-governance-regulator" className="p-5 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-dim)] flex flex-col gap-4 shadow-sm">
            <div className="flex items-center gap-2 border-b border-[var(--color-border-dim)] pb-2">
              <Shield className="w-5 h-5 text-indigo-400" />
              <div className="flex flex-col">
                <h3 className="text-sm font-semibold tracking-tight uppercase text-indigo-300">Super Admin Regulator Panel</h3>
                <span className="text-[9px] text-[var(--color-text-tertiary)]">Direct Server-Side Concurrency Parameters Setting</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-[10px] font-bold">
                  <span className="text-[var(--color-text-tertiary)]">Max Concurrent Workflows</span>
                  <span className="text-indigo-400">{adminMaxWorkflows}</span>
                </div>
                <input 
                  type="range"
                  min="1"
                  max="10"
                  value={adminMaxWorkflows}
                  onChange={(e) => setAdminMaxWorkflows(Number(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-[10px] font-bold">
                  <span className="text-[var(--color-text-tertiary)]">Active Budget Seconds</span>
                  <span className="text-indigo-400">{adminTimeoutSec}s</span>
                </div>
                <input 
                  type="range"
                  min="30"
                  max="600"
                  step="10"
                  value={adminTimeoutSec}
                  onChange={(e) => setAdminTimeoutSec(Number(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-[10px] font-bold">
                  <span className="text-[var(--color-text-tertiary)]">Inactivity Timeout Seconds</span>
                  <span className="text-indigo-400">{adminInactivitySec}s</span>
                </div>
                <input 
                  type="range"
                  min="10"
                  max="120"
                  step="5"
                  value={adminInactivitySec}
                  onChange={(e) => setAdminInactivitySec(Number(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>
            </div>

            <button 
              onClick={handleUpdateGovernanceConfig}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white rounded-lg text-xs font-black uppercase tracking-wider transition-all"
            >
              Broadcast Limits and Reconfigure Workers
            </button>
          </div>
        )}
        
        {/* Collaborative Node Network */}
        <div id="collaborator-nodes-hub" className="p-5 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-dim)] flex flex-col gap-4 shadow-sm">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-blue-400" />
              <h3 className="text-sm font-semibold tracking-tight uppercase">Collaborator Worker Enclaves</h3>
            </div>
            <span className="text-[10px] font-bold text-[var(--color-text-tertiary)] font-mono uppercase">5 Active Sandbox Enclaves</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {agents.map((ag) => (
              <div 
                key={ag.id} 
                className={`p-3 bg-[var(--color-bg-primary)] border rounded-xl flex flex-col gap-2 transition-all ${
                  ag.status !== 'idle' ? 'ring-1 ring-blue-500/50 border-blue-500/40 bg-blue-500/5 shadow-inner' : 'border-[var(--color-border-dim)]'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-bold">{ag.role}</span>
                  <div className={`w-2 h-2 rounded-full ${ag.status === 'idle' ? 'bg-gray-600' : 'bg-blue-500 animate-ping'}`} />
                </div>
                <h4 className="text-[11px] font-bold tracking-tight truncate" title={ag.name}>{ag.name}</h4>
                <div className="flex flex-col gap-1 text-[9px] text-[var(--color-text-secondary)]">
                  <span>Pref: <span className="font-mono">{ag.modelPreference.split('/').pop()}</span></span>
                  <span className="flex items-center justify-between">
                    Autonomy: 
                    <span className="font-bold text-[var(--color-text-primary)]">{(ag.autonomyLevel * 100).toFixed(0)}%</span>
                  </span>
                </div>
                <div className="mt-1 pt-1 border-t border-[var(--color-border-dim)] flex items-center justify-between">
                  <span className={`text-[8px] px-1.5 py-0.5 rounded font-black uppercase tracking-widest ${
                    ag.status === 'thinking' ? 'bg-amber-500/20 text-amber-400' :
                    ag.status === 'writing_code' ? 'bg-cyan-500/20 text-cyan-400 animate-pulse' :
                    ag.status === 'testing' ? 'bg-purple-500/20 text-purple-400' : 'bg-gray-500/15 text-gray-500'
                  }`}>
                    {ag.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Task Dependency DAG List */}
        <div id="task-dag-hub" className="p-5 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-dim)] flex flex-col gap-4 shadow-sm">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-emerald-400" />
              <h3 className="text-sm font-semibold tracking-tight uppercase">Decomposed Execution DAG</h3>
            </div>
            {currentGoalId && (
              <span className="font-mono text-[10px] text-[var(--color-text-tertiary)] bg-[var(--color-bg-primary)] px-2.5 py-0.5 rounded border border-[var(--color-border-dim)] uppercase">
                Goal ID: {currentGoalId}
              </span>
            )}
          </div>

          {tasks.length === 0 ? (
            <div className="p-10 text-center text-xs text-[var(--color-text-tertiary)] border border-dashed border-[var(--color-border-dim)] rounded-xl flex flex-col items-center justify-center gap-2">
              <Terminal className="w-8 h-8 text-[var(--color-border-dim)]" />
              <span>No goal sequence has been loaded in this terminal workspace. Prepare and dispatch a Goal using the panel to compile execution milestones.</span>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5 max-h-[290px] overflow-y-auto pr-1">
              {tasks.map((task) => {
                const badge = getStatusIconAndStyle(task.status);
                return (
                  <div key={task.id} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3 group hover:border-[var(--color-accent)] transition-all">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 shrink-0">
                        {badge.icon}
                      </div>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-[9px] font-black text-[var(--color-text-tertiary)] bg-[var(--color-bg-secondary)] px-1.5 py-0.5 rounded border border-[var(--color-border-dim)]">{task.id}</span>
                          <h4 className="text-xs font-bold leading-none tracking-tight text-[var(--color-text-primary)]">{task.title}</h4>
                          <span className={`text-[8px] px-1.5 py-0.5 rounded-md border font-bold uppercase tracking-wide ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                          </span>
                        </div>
                        <p className="text-[10px] text-[var(--color-text-secondary)]">{task.payload?.instruction || "Executes standard compilation sequences."}</p>
                        
                        {task.errorMessage && (
                          <div className="mt-1 p-2 bg-red-500/15 text-red-400 border border-red-500/25 rounded-md text-[9px] leading-relaxed select-text font-mono">
                            ERROR LOG: {task.errorMessage}
                          </div>
                        )}
                        
                        {task.dependencies?.length > 0 && (
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[9px] font-medium text-[var(--color-text-tertiary)] uppercase tracking-wider">Depends on:</span>
                            {task.dependencies.map(dep => (
                              <span key={dep} className="font-mono text-[8px] bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] px-1 rounded text-[var(--color-text-secondary)]">{dep}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-end md:self-center border-t md:border-t-0 pt-2 md:pt-0 border-[var(--color-border-dim)]">
                      <div className="flex flex-col items-end text-[9px] text-[var(--color-text-tertiary)] font-mono">
                        <span>Agent: <span className="font-bold text-[var(--color-text-primary)]">{task.associatedAgentId.replace('Worker','')}</span></span>
                        <span>Model: {task.assignedModel.split('/').pop()}</span>
                      </div>
                      <div className={`text-[9px] font-black border uppercase tracking-widest px-2 py-1 rounded-lg ${badge.text}`}>
                        {task.status}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Real-time Streaming Trace Events Console */}
        <div id="live-trace-console" className="p-5 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-dim)] flex flex-col gap-3 shadow-sm h-[320px]">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Terminal className="w-5 h-5 text-cyan-400" />
              <h3 className="text-sm font-semibold tracking-tight uppercase">Live Event-Bus Monitor</h3>
            </div>
            <span className="flex items-center gap-1.5 text-[10px] text-[var(--color-text-tertiary)] font-bold uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" /> Connection Log Streamed
            </span>
          </div>

          <div className="flex-1 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl p-3 overflow-y-auto font-mono text-[10px] leading-relaxed flex flex-col gap-2 shadow-inner select-text">
            {events.length === 0 ? (
              <div className="h-full flex items-center justify-center text-[var(--color-text-tertiary)] italic">
                Waiting for active multi-agent pipeline signals... Logs will output asynchronously here.
              </div>
            ) : (
              events.map((ev) => (
                <div key={ev.id} className="flex flex-col gap-1 border-b border-[var(--color-border-dim)] pb-1.5 last:border-0 hover:bg-white/5 transition-colors p-1 rounded">
                  <div className="flex items-center justify-between select-none">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[8px] text-[var(--color-text-tertiary)]">{new Date(ev.timestamp).toLocaleTimeString()}</span>
                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-black border uppercase tracking-widest ${getEventBadgeClass(ev.type)}`}>
                        {ev.type}
                      </span>
                      <span className="text-[var(--color-accent)] font-bold">{ev.source}</span>
                    </div>
                    <span className="text-[8px] text-[var(--color-text-tertiary)] uppercase font-bold tracking-widest leading-none">ID: {ev.id}</span>
                  </div>
                  <p className="text-[var(--color-text-secondary)] pl-0.5 whitespace-pre-wrap leading-relaxed">{ev.message}</p>
                </div>
              ))
            )}
            <div ref={logsEndRef} />
          </div>
        </div>

      </div>

    </div>
  );
};
export default AutonomousExecutionWorkspace;
