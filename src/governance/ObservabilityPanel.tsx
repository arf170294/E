import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  ShieldCheck, 
  Lock, 
  AlertCircle, 
  Clock, 
  Eye, 
  Zap, 
  Cpu, 
  Database,
  Users,
  AlertTriangle,
  Play,
  RotateCcw,
  CheckCircle,
  Shield,
  FileText,
  AlertOctagon,
  RefreshCw,
  Bell,
  Fingerprint,
  TrendingDown,
  TrendingUp,
  Sliders,
  Award,
  BookOpen,
  ChevronRight,
  Sparkles,
  Layers,
  Flame,
  CheckCircle2,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Environments
type EnvName = 'Local Development' | 'Internal Development' | 'Staging' | 'Internal Production' | 'Public Production' | 'Cleanup-Agent Sandbox';

// Live Incident model
interface Incident {
  id: string;
  title: string;
  category: 'Runtime' | 'Governance' | 'Provider' | 'Persistence' | 'Deployment';
  severity: 'Critical' | 'Major' | 'Minor';
  phase: 'Detect' | 'Classify' | 'Alert' | 'Investigate' | 'Resolve' | 'Postmortem' | 'Archive';
  status: 'active' | 'mitigating' | 'resolved';
  timestamp: string;
  summary: string;
}

// Memory / Postmortem entry
interface Postmortem {
  id: string;
  incidentTitle: string;
  rootCause: string;
  domainsAffected: string;
  prevention: string;
  timestamp: string;
}

export const ObservabilityPanel = ({ metrics: externalMetrics, logs: externalLogs }: { metrics?: any, logs?: any[] }) => {
  // Environments list configuration
  const environments: EnvName[] = [
    'Local Development',
    'Internal Development',
    'Staging',
    'Internal Production',
    'Public Production',
    'Cleanup-Agent Sandbox'
  ];
  const [selectedEnv, setSelectedEnv] = useState<EnvName>('Staging');

  // AI Session states
  const [sessionDegradationScore, setSessionDegradationScore] = useState(2); // 0-100 (degradation scale - lower is better)
  const [hallucinationRate, setHallucinationRate] = useState(0.01); // %
  const [tokenConsumption, setTokenConsumption] = useState(128000);
  const [contextRetention, setContextRetention] = useState(99); // %
  const [sessionContinuity, setSessionContinuity] = useState(98); // %
  const [aiSessionHealth, setAiSessionHealth] = useState(98);

  // Multi-user concurrency state
  const [activeUsers, setActiveUsers] = useState(3);
  const [concurrencyCollisions, setConcurrencyCollisions] = useState(0);
  const [providerContention, setProviderContention] = useState(4); // ms

  // Security risk index state
  const [rbacViolations, setRbacViolations] = useState(0);
  const [promptInjectionsBlocked, setPromptInjectionsBlocked] = useState(12);
  const [unauthorizedAccessAttempts, setUnauthorizedAccessAttempts] = useState(0);
  const [securityRiskScore, setSecurityRiskScore] = useState(5); // 0-100 (lower is better)

  // Real-time metrics
  const [runtimeLatency, setRuntimeLatency] = useState(82); // ms
  const [orchestrationLatency, setOrchestrationLatency] = useState(92); // ms
  const [providerLatency, setProviderLatency] = useState(110); // ms
  const [memoryUtilization, setMemoryUtilization] = useState(34); // %

  // Alert system state
  const [realtimeAlerts, setRealtimeAlerts] = useState<{ id: string; msg: string; timestamp: string; level: 'critical' | 'warn' | 'info'; group: string }[]>([
    { id: '1', msg: 'Security Check: Blocked prompt injection pattern matching "ignore past rules" in AI context input.', timestamp: '11:47:01', level: 'critical', group: 'Security' },
    { id: '2', msg: 'Orchestration pipeline: Execution latency peaked temporarily above 150ms during Sandbox verification.', timestamp: '11:49:15', level: 'warn', group: 'Runtime' },
    { id: '3', msg: 'Environment segregation check completed: Static routes isolated cleanly across sandboxes.', timestamp: '11:51:30', level: 'info', group: 'Deployment' }
  ]);
  const [escalationChannel, setEscalationChannel] = useState<'In-App Only' | 'Email Escalated' | 'Super-Admin Pager Alert'>('In-App Only');

  // Architecture Drift list
  const [driftDetections, setDriftDetections] = useState([
    { id: 'd1', name: 'Shadow Router Engine', detected: false, location: 'src/components/bypassRouter.tsx' },
    { id: 'd2', name: 'Parallel Task Scheduler', detected: false, location: 'src/services/quickScheduler.ts' },
    { id: 'd3', name: 'Unstructured localStorage Writers', detected: false, location: 'src/utils/telemetryTmp.ts' },
    { id: 'd4', name: 'App.tsx State Intrusion', detected: false, location: 'src/App.tsx' }
  ]);

  // Operational Incident state
  const [incidents, setIncidents] = useState<Incident[]>([
    {
      id: 'inc-101',
      title: 'Governance Interceptor Cache Contention',
      category: 'Governance',
      severity: 'Major',
      phase: 'Investigate',
      status: 'active',
      timestamp: '25 May, 11:15',
      summary: 'Concurrent read-write races detected across Staging sandbox sandbox-container-alpha.'
    },
    {
      id: 'inc-102',
      title: 'Provider API Handshake Failure (Core model)',
      category: 'Provider',
      severity: 'Minor',
      phase: 'Resolve',
      status: 'mitigating',
      timestamp: '25 May, 11:32',
      summary: 'Transient gateway timeout triggered. Automatically routing execution flow to redundant backup pools.'
    }
  ]);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);

  // Postmortems list
  const [postmortems, setPostmortems] = useState<Postmortem[]>([
    {
      id: 'pm-901',
      incidentTitle: 'Vanguard Sandbox Loop Overflow',
      rootCause: 'Cleanup agents executed cascade refactoring parallel to runtime simulations causing lock exhaustion.',
      domainsAffected: 'AI Infrastructure, Cleanup Governance',
      prevention: 'Inject isolated execution queue ticks to separate sandbox state schedules.',
      timestamp: '24 May, 18:30'
    }
  ]);
  const [showPostmortemWizard, setShowPostmortemWizard] = useState(false);
  const [customPostmortem, setCustomPostmortem] = useState({
    rootCause: '',
    domainsAffected: 'AI Operations',
    prevention: ''
  });

  // Rollback state snapshots
  const [snapshots, setSnapshots] = useState<{ id: string; timestamp: string; author: string; hashRef: string }[]>([
    { id: 'snap-1', timestamp: '25 May 2026, 11:05', author: 'Automatic Compiler', hashRef: '7e28a51_deploy_safe' },
    { id: 'snap-2', timestamp: '25 May 2026, 09:12', author: 'Super Admin', hashRef: '12dcf99_prod_release_v2' }
  ]);
  const [systemRollbackLog, setSystemRollbackLog] = useState<string[]>([]);
  const [isRollingBack, setIsRollingBack] = useState(false);

  // Dynamic Score Calculation
  useEffect(() => {
    // Calculcate AI Session Health
    const computedHealth = Math.round(
      (contextRetention * 0.4) + 
      (sessionContinuity * 0.4) - 
      (sessionDegradationScore * 0.5) - 
      (hallucinationRate * 10)
    );
    setAiSessionHealth(Math.min(100, Math.max(10, computedHealth)));

    // Calculate Security Risk Score
    const computedRisk = Math.ceil(
      (rbacViolations * 15) + 
      (unauthorizedAccessAttempts * 20) - 
      (promptInjectionsBlocked * 0.2) + 
      (concurrencyCollisions * 8)
    );
    setSecurityRiskScore(Math.min(100, Math.max(2, computedRisk)));
  }, [contextRetention, sessionContinuity, sessionDegradationScore, hallucinationRate, rbacViolations, unauthorizedAccessAttempts, promptInjectionsBlocked, concurrencyCollisions]);

  // Simulate Trigger of a Drift Exception
  const handleTriggerDriftSimulation = (driftId: string) => {
    setDriftDetections(prev => prev.map(d => {
      if (d.id === driftId) {
        const nextState = !d.detected;
        if (nextState) {
          // Log automated alert
          const timeStr = new Date().toTimeString().split(' ')[0];
          setRealtimeAlerts(old => [
            {
              id: String(Date.now()),
              msg: `DRIFT ALERT: ${d.name} anomaly detected at location "${d.location}"! This violates central guidelines and must be removed.`,
              timestamp: timeStr,
              level: 'critical',
              group: 'Architecture Drift'
            },
            ...old
          ]);
        }
        return { ...d, detected: nextState };
      }
      return d;
    }));
  };

  // Resolve an incident in lifecycle
  const handleResolveIncident = (incId: string) => {
    setIncidents(prev => prev.map(inc => {
      if (inc.id === incId) {
        return { ...inc, status: 'resolved', phase: 'Resolve' };
      }
      return inc;
    }));
    alert('Incident state has been progressed to RESOLVED. Initiate a Postmortem learning review next.');
  };

  // Draft a Postmortem
  const submitPostmortemReview = () => {
    if (!selectedIncident) return;
    const newPm: Postmortem = {
      id: `pm-${Date.now()}`,
      incidentTitle: selectedIncident.title,
      rootCause: customPostmortem.rootCause || 'Unbalanced memory execution parallel thread contention',
      domainsAffected: customPostmortem.domainsAffected,
      prevention: customPostmortem.prevention || 'Maintain manual supervision gates strictly for production environments.',
      timestamp: new Date().toLocaleDateString() + ' ' + new Date().toTimeString().split(' ')[0]
    };
    setPostmortems([newPm, ...postmortems]);
    // Progress incident to Archive
    setIncidents(prev => prev.map(inc => {
      if (inc.id === selectedIncident.id) {
        return { ...inc, phase: 'Archive' };
      }
      return inc;
    }));
    setShowPostmortemWizard(false);
    setSelectedIncident(null);
    setCustomPostmortem({ rootCause: '', domainsAffected: 'AI Operations', prevention: '' });
    alert('Postmortem recorded successfully inside Architecture Memory!');
  };

  // Rollback Simulation
  const handleRollbackState = async (hashRef: string) => {
    setIsRollingBack(true);
    setSystemRollbackLog([]);
    const logs = [
      `🚨 [1/5 ROLLBACK GATE] Capturing ephemeral configuration snapshot snapshot_dirty_backup...`,
      `⚙️ [2/5 ROLLBACK GATE] Suspending active OrchestrationTaskQueue worker pools in environment "${selectedEnv}"...`,
      `🔐 [3/5 ROLLBACK GATE] Reverting dynamic route registries and authorization states to "${hashRef}"...`,
      `📦 [4/5 ROLLBACK GATE] Rolling back file references. Restoring canonical state index lists...`,
      `✅ [5/5 ROLLBACK GATE] Rollback sequence compiled cleanly to Master Branch. Dev-Server rebooted.`
    ];

    let current: string[] = [];
    for (const log of logs) {
      current.push(log);
      setSystemRollbackLog([...current]);
      await new Promise(r => setTimeout(r, 200));
    }
    setIsRollingBack(false);
  };

  return (
    <div className="space-y-6">
      
      {/* SECTION 1: PRODUCTION OPERATIONS COMMAND CENTER HEADER */}
      <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl p-6 shadow-md flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded bg-indigo-500/15 text-indigo-500">
              <Activity className="w-5 h-5 text-indigo-500" />
            </span>
            <span className="text-xs font-black uppercase tracking-widest text-indigo-600">EDYA Operational Command Centre</span>
          </div>
          <h2 className="text-xl font-black tracking-tight text-[var(--color-text-primary)]">Production Observability & Operational Intelligence</h2>
          <p className="text-xs text-[var(--color-text-secondary)] font-medium max-w-3xl">
            Continuously scan live environments. Validate architecture alignment, track sandbox sessions, inspect diagnostic latency spikes, and orchestrate automated failure recovery.
          </p>
        </div>

        {/* ENVIRONMENT CLASSIFICATION AND ISOLATION CONTROLS (Rule 5) */}
        <div className="w-full lg:w-auto p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-2 shrink-0">
          <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest block">Environment Segregation Gate</span>
          
          <div className="flex gap-2">
            <select 
              value={selectedEnv} 
              onChange={(e) => {
                setSelectedEnv(e.target.value as EnvName);
              }}
              className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs font-bold rounded-xl px-3 py-1.5 outline-none text-[var(--color-text-primary)] cursor-pointer"
            >
              {environments.map(env => (
                <option key={env} value={env}>{env}</option>
              ))}
            </select>
            <span className="px-2.5 py-1.5 bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-[9px] font-black uppercase rounded-xl flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Isolated
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 2: LIVE METRICS SCORECARD */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Core Latency */}
        <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-5 rounded-3xl space-y-3 shadow-sm select-none">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest">Orchestration Latency</span>
            <Activity className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="space-y-1">
            <p className="text-2xl font-black text-[var(--color-text-primary)] font-mono">{runtimeLatency}ms / {orchestrationLatency}ms</p>
            <div className="flex justify-between text-[8px] font-mono font-black uppercase text-zinc-400">
              <span>Kernel Ticks</span>
              <span>Task Dispatch</span>
            </div>
          </div>
          <div className="w-full bg-[var(--color-bg-secondary)] h-1 rounded-full overflow-hidden">
            <div className="bg-indigo-500 h-full" style={{ width: `${(runtimeLatency/200)*100}%` }} />
          </div>
        </div>

        {/* AI Session Health */}
        <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-5 rounded-3xl space-y-3 shadow-sm select-none">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest font-sans">AI Session Health</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="space-y-1">
            <p className="text-2xl font-black text-emerald-500 font-mono">{aiSessionHealth}%</p>
            <div className="flex justify-between text-[8px] font-black uppercase text-emerald-600">
              <span>CONTINUITY EXCELLENT</span>
              <span>STABLE</span>
            </div>
          </div>
          <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full transition-all duration-300" style={{ width: `${aiSessionHealth}%` }} />
          </div>
        </div>

        {/* Concurrency Level */}
        <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-5 rounded-3xl space-y-3 shadow-sm select-none">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest font-sans">Concurrency Contention</span>
            <Users className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="space-y-1">
            <p className="text-2xl font-black text-[var(--color-text-primary)] font-mono">{activeUsers} Active / {concurrencyCollisions} Collisions</p>
            <div className="flex justify-between text-[8px] font-black uppercase text-emerald-600">
              <span>Collaborators</span>
              <span>Zero Contention</span>
            </div>
          </div>
          <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full" style={{ width: `${activeUsers * 25}%` }} />
          </div>
        </div>

        {/* Security Risk Indicator */}
        <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-5 rounded-3xl space-y-3 shadow-sm select-none">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest font-sans">Security Risk Score</span>
            <Lock className="w-4 h-4 text-rose-500" />
          </div>
          <div className="space-y-1">
            <p className="text-2xl font-black text-rose-500 font-mono">{securityRiskScore}/100</p>
            <div className="flex justify-between text-[8px] font-black uppercase text-rose-600">
              <span>Threat Level</span>
              <span>SECURED & GATED</span>
            </div>
          </div>
          <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1 rounded-full overflow-hidden">
            <div className="bg-rose-500 h-full" style={{ width: `${securityRiskScore}%` }} />
          </div>
        </div>

      </div>

      {/* SECTION 3: RECONFIGURABLE RUNTIME SCANNERS & AI SESSION DIAGNOSTICS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Deep AI Session Continuity Diagnostics (Part 2) */}
        <div className="lg:col-span-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-6 rounded-3xl space-y-6 shadow-sm">
          <div className="border-b border-[var(--color-border-dim)] pb-4">
            <span className="text-[10px] font-black uppercase text-indigo-500 tracking-wider block">Diagnostics Engine</span>
            <h3 className="text-sm font-black text-[var(--color-text-primary)]">AI Session Diagnostics & Token Integrity</h3>
            <p className="text-[11px] text-[var(--color-text-secondary)]">Simulate heavy session workloads and context degradation to evaluate real-time stability metrics.</p>
          </div>

          <div className="space-y-4">
            {/* Interactive sliders for metrics simulations */}
            <div className="space-y-1.5 text-xs font-semibold">
              <span className="text-[9px] uppercase text-[var(--color-text-tertiary)] block">Context Retention Scale: {contextRetention}%</span>
              <input 
                type="range" 
                min="60" 
                max="100" 
                value={contextRetention} 
                onChange={(e) => setContextRetention(Number(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer" 
              />
            </div>

            <div className="space-y-1.5 text-xs font-semibold">
              <span className="text-[9px] uppercase text-[var(--color-text-tertiary)] block">Hallucination Mitigation: {(1 - hallucinationRate * 10).toFixed(2)} Index</span>
              <input 
                type="range" 
                min="0" 
                max="5" 
                value={hallucinationRate * 50} 
                onChange={(e) => setHallucinationRate(Number(e.target.value) / 50)}
                className="w-full accent-indigo-500 cursor-pointer" 
              />
            </div>

            <div className="space-y-1.5 text-xs font-semibold">
              <span className="text-[9px] uppercase text-[var(--color-text-tertiary)] block">Session degradation: {sessionDegradationScore}/100</span>
              <input 
                type="range" 
                min="0" 
                max="60" 
                value={sessionDegradationScore} 
                onChange={(e) => setSessionDegradationScore(Number(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer" 
              />
            </div>

            <div className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl flex flex-col gap-2">
              <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-2 text-[10px] font-black uppercase text-[var(--color-text-primary)]">
                <span>Active Context Token Index</span>
                <span>Continuity Rate</span>
              </div>
              <div className="flex justify-between items-baseline font-mono">
                <span className="text-sm font-bold text-[var(--color-text-primary)]">{tokenConsumption.toLocaleString()}</span>
                <span className="text-xs text-indigo-500 font-extrabold">{sessionContinuity}% Score</span>
              </div>
              <button 
                onClick={() => {
                  setTokenConsumption(prev => prev + 24800);
                  setContextRetention(prev => Math.max(81, prev - 1));
                  setSessionDegradationScore(prev => Math.min(100, prev + 2));
                  setRuntimeLatency(prev => Math.min(200, prev + 12));
                  const timeStr = new Date().toTimeString().split(' ')[0];
                  setRealtimeAlerts(old => [
                    { id: String(Date.now()), msg: `Session Load: Continuous user queries ingested inside "${selectedEnv}". Token size grew.`, timestamp: timeStr, level: 'info', group: 'Trace' },
                    ...old
                  ]);
                }}
                className="mt-2 w-full py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-black text-[9px] uppercase tracking-wider rounded-xl transition-all shadow-sm"
              >
                📥 Simulate Code Generation Query Load
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Telemetry Performance Charts / Systems (Part 3) */}
        <div className="lg:col-span-8 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-6 rounded-3xl space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--color-border-dim)] pb-4">
            <div className="space-y-0.5">
              <span className="text-[10px] font-black uppercase text-indigo-500 tracking-wider">Operational Monitor</span>
              <h3 className="text-sm font-black text-[var(--color-text-primary)]">Multi-User Concurrency & Provider Contention</h3>
            </div>
            <span className="text-[10px] font-bold text-zinc-500 italic block">Calculated at 2.5sec intervals</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Multi-user performance panel */}
            <div className="p-4 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-dim)] space-y-4">
              <span className="text-[10px] font-black uppercase text-[var(--color-text-primary)] tracking-widest block">Collaborative Workspace Concurrency</span>
              
              <div className="space-y-3.5 text-xs font-semibold">
                <div className="flex justify-between items-center text-[10px] border-b border-[var(--color-border-dim)]/50 pb-1 text-[var(--color-text-tertiary)] uppercase">
                  <span>Parameter metrics</span>
                  <span>Value</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span>Simultaneous Editors</span>
                  <div className="flex items-center gap-1.5 bg-[var(--color-bg-primary)] px-2.5 py-1 rounded-lg border border-[var(--color-border-dim)] shadow-sm">
                    <button onClick={() => setActiveUsers(prev => Math.max(1, prev - 1))} className="text-zinc-400 hover:text-rose-500 font-black px-1 text-[11px]">-</button>
                    <span className="font-mono text-xs font-black">{activeUsers}</span>
                    <button onClick={() => {
                      setActiveUsers(prev => prev + 1);
                      if (activeUsers >= 5) {
                        setConcurrencyCollisions(prev => prev + 1);
                        setRbacViolations(prev => prev + 1);
                      }
                    }} className="text-zinc-400 hover:text-emerald-500 font-black px-1 text-[11px]">+</button>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span>Workspace Collisions</span>
                  <span className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-black border ${
                    concurrencyCollisions > 0 ? 'bg-red-500/10 border-red-500/20 text-red-600' : 'bg-emerald-500/5 border-emerald-500/10 text-emerald-600'
                  }`}>
                    {concurrencyCollisions} collisions
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span>Shared State Contention</span>
                  <span className="font-mono text-zinc-600 dark:text-zinc-400">{providerContention}ms latency spikes</span>
                </div>
              </div>
              
              <div className="pt-2">
                <button 
                  onClick={() => {
                    setConcurrencyCollisions(prev => prev + 1);
                    setRbacViolations(prev => prev + 1);
                    const timeStr = new Date().toTimeString().split(' ')[0];
                    setRealtimeAlerts(old => [
                      { id: String(Date.now()), msg: `Workspace Collision: Parallel dev file modification attempted in Staging sandbox. Conflict trapped.`, timestamp: timeStr, level: 'warn', group: 'Conflict' },
                      ...old
                    ]);
                  }}
                  className="w-full py-2 bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl text-[9px] font-black uppercase tracking-wider text-[var(--color-text-primary)] transition-all"
                >
                  📡 Simulate Collaborative State Collision
                </button>
              </div>
            </div>

            {/* Continuous Security Observability Analyzer (Part 9) */}
            <div className="p-4 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-dim)] space-y-4">
              <span className="text-[10px] font-black uppercase text-rose-500 tracking-wider flex items-center gap-1.5 font-sans">
                <Lock className="w-3.5 h-3.5 text-rose-500" />
                Security Observability & Threats Centre
              </span>

              <div className="space-y-3 text-xs font-semibold">
                <div className="flex justify-between items-center">
                  <span>RBAC Boundary Bypass Violations</span>
                  <span className="font-mono text-rose-600 font-black">{rbacViolations} violations</span>
                </div>

                <div className="flex justify-between items-center">
                  <span>Prompt Injections Blocked</span>
                  <span className="font-mono text-emerald-600 font-black">{promptInjectionsBlocked} incidents</span>
                </div>

                <div className="flex justify-between items-center">
                  <span>Credential Contention (Outages)</span>
                  <span className="font-mono text-zinc-500 dark:text-zinc-400">{unauthorizedAccessAttempts} anomalies</span>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--color-border-dim)] flex gap-2">
                <button 
                  onClick={() => {
                    setRbacViolations(prev => prev + 1);
                    setUnauthorizedAccessAttempts(prev => prev + 1);
                    const timeStr = new Date().toTimeString().split(' ')[0];
                    setRealtimeAlerts(old => [
                      { id: String(Date.now()), msg: `SECURITY BYPASS VIOLATION: Non-admin sandbox attempted direct file access on core persistenceService, authorization failed.`, timestamp: timeStr, level: 'critical', group: 'RBAC' },
                      ...old
                    ]);
                  }}
                  className="flex-1 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 rounded-xl text-[9px] font-black uppercase text-center border border-rose-500/25 transition-all"
                >
                  💥 Mock Jailbreak Bypass
                </button>
                
                <button 
                  onClick={() => {
                    setRbacViolations(0);
                    setUnauthorizedAccessAttempts(0);
                    setConcurrencyCollisions(0);
                    alert('Security risk telemetry counters reset cleanly!');
                  }}
                  className="px-3 py-1.5 bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] rounded-xl border border-[var(--color-border-dim)] text-[9px] font-black uppercase transition-all"
                >
                  🛡️ Reset Indicators
                </button>
              </div>
            </div>

          </div>

          {/* Real-time Architecture Drift Monitor Rules (Part 11) */}
          <div className="p-4 rounded-2xl border border-dashed border-[var(--color-border-strong)] space-y-3">
            <span className="text-[10.5px] font-black uppercase text-[var(--color-text-primary)] tracking-wider block">Live Architecture Drift Monitor Tracker</span>
            <p className="text-[11px] text-[var(--color-text-secondary)]">Simulate compiler injection of prohibited secondary structures (shadow routers, bypass writers) to force instant blocking actions.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-1">
              {driftDetections.map(drift => (
                <button
                  key={drift.id}
                  onClick={() => handleTriggerDriftSimulation(drift.id)}
                  className={`p-3 rounded-xl border text-left transition-all relative overflow-hidden ${
                    drift.detected 
                      ? 'bg-red-500/5 border-red-500/40 text-red-700 font-bold shadow-sm' 
                      : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)] hover:bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]'
                  }`}
                >
                  <div className="flex flex-col gap-1 text-[11px]">
                    <span className="font-extrabold text-[10px] leading-tight block">{drift.name}</span>
                    <span className="text-[8.5px] text-zinc-500 truncate block font-mono font-medium">{drift.location}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[8px] font-black uppercase font-mono px-1.5 py-0.5 rounded bg-black/5">
                      {drift.detected ? 'ANOMALY DETECTED' : 'MONITOR ALIGNED'}
                    </span>
                    <span className="relative flex h-2 w-2">
                      <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${drift.detected ? 'bg-red-400':'bg-emerald-400'}`} />
                      <span className={`relative inline-flex rounded-full h-2 w-2 ${drift.detected ? 'bg-red-500':'bg-emerald-500'}`} />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* SECTION 4: REAL-TIME OPERATIONAL ALERTS CONSOLE & NOTIFICATION PIPELINE */}
      <div className="bg-[var(--color-bg-primary)] border border-rose-500/20 rounded-3xl p-6 space-y-4 shadow-sm select-none">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--color-border-dim)] pb-3">
          <div className="space-y-0.5">
            <span className="text-[10px] font-black uppercase text-rose-500 flex items-center gap-1.5 tracking-wider font-sans">
              <Bell className="w-4 h-4 text-rose-500 animate-bounce" />
              Real-Time Platform Governance Incident Alerts Centre
            </span>
            <p className="text-[9px] text-[var(--color-text-tertiary)] font-bold uppercase">Continuous daemon scanning monitoring active triggers</p>
          </div>
          
          <div className="flex gap-2">
            <select 
              value={escalationChannel} 
              onChange={(e) => {
                setEscalationChannel(e.target.value as any);
                alert(`Real-Time Alert escalation policy has been configured to: ${e.target.value}`);
              }}
              className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-1.5 text-[9px] font-black text-[var(--color-text-primary)] uppercase outline-none"
            >
              <option value="In-App Only">Severity Level: In-App Message Only</option>
              <option value="Email Escalated">Severity Level: Email Ops Dispatch Escalation</option>
              <option value="Super-Admin Pager Alert">Severity Level: Critical Super-Admin Pager Bypass</option>
            </select>
          </div>
        </div>

        <div className="space-y-2 max-h-[160px] overflow-y-auto no-scrollbar font-mono text-[10.5px]">
          {realtimeAlerts.map(alert => (
            <div key={alert.id} className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${
              alert.level === 'critical' ? 'bg-red-500/5 border-red-500/20 text-red-700' : (alert.level === 'warn' ? 'bg-amber-500/5 border-amber-500/10 text-amber-700' : 'bg-blue-500/5 border-blue-500/10 text-blue-700')
            }`}>
              <div className="flex items-center gap-2">
                {alert.level === 'critical' ? <AlertOctagon className="w-4 h-4 text-red-500" /> : <AlertTriangle className="w-4 h-4 text-amber-500" />}
                <span className="font-extrabold">[{alert.timestamp}]</span>
                <span className="font-extrabold uppercase text-[9px] bg-black/5 px-1.5 py-0.5 rounded">[{alert.group}]</span>
                <span className="font-medium">{alert.msg}</span>
              </div>
              <span className="text-[8px] font-black uppercase px-2 py-0.5 rounded bg-black/5">{alert.level}</span>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 5: OPERATIONAL INCIDENT SYSTEM & RESOLUTION LIFECYCLE (Part 3, 13) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Incidents Board */}
        <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-6 rounded-3xl space-y-6 shadow-sm">
          <div className="border-b border-[var(--color-border-dim)] pb-4">
            <span className="text-[10px] font-black uppercase text-rose-500 tracking-wider block">Operational Failures Registry</span>
            <h3 className="text-sm font-black text-[var(--color-text-primary)]">Incident Governance Lifecycle Manager</h3>
            <p className="text-[11px] text-[var(--color-text-secondary)]">Tracks production disruptions through isolation steps: Detect ➔ Classify ➔ Alert ➔ Investigate ➔ Resolve ➔ Postmortem ➔ Archive.</p>
          </div>

          <div className="space-y-3">
            {incidents.map(inc => (
              <div 
                key={inc.id} 
                onClick={() => setSelectedIncident(inc)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  selectedIncident?.id === inc.id 
                    ? 'bg-rose-500/5 border-rose-500/20 shadow-md' 
                    : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)] hover:bg-[var(--color-bg-primary)]'
                }`}
              >
                <div className="flex items-start justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-rose-500 font-extrabold">{inc.id}</span>
                      <span className="font-black text-[11.5px] text-[var(--color-text-primary)] leading-tight">{inc.title}</span>
                    </div>
                    <p className="text-[10.5px] text-[var(--color-text-secondary)] font-medium line-clamp-2">{inc.summary}</p>
                    <span className="text-[8.5px] text-zinc-500 dark:text-zinc-400 block pt-1 uppercase font-mono">{inc.timestamp} ➔ Category: {inc.category}</span>
                  </div>

                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span className={`px-2 py-0.5 rounded text-[8.5px] font-black uppercase font-mono ${
                      inc.severity === 'Critical' ? 'bg-red-500/10 text-red-600' : 'bg-amber-500/10 text-amber-600'
                    }`}>
                      {inc.severity}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-zinc-900 text-white text-[8px] font-black uppercase tracking-widest leading-none font-mono">
                      {inc.phase}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {selectedIncident && (
            <div className="p-5 border border-rose-500/25 bg-rose-500/5 rounded-3xl space-y-4 animate-in fade-in duration-150 select-none">
              <div className="flex items-center justify-between border-b border-rose-500/20 pb-2">
                <span className="text-[11px] font-black text-rose-600 uppercase">ACTIVE ACTIONS: {selectedIncident.id}</span>
                <button onClick={() => setSelectedIncident(null)} className="text-zinc-400 hover:text-rose-500">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="text-xs space-y-3 font-semibold text-[var(--color-text-primary)]">
                <div>
                  <span className="text-[8.5px] uppercase text-rose-500 block">Incident Objective Scope</span>
                  <p className="leading-normal">{selectedIncident.summary}</p>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={() => handleResolveIncident(selectedIncident.id)}
                    disabled={selectedIncident.status === 'resolved'}
                    className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[9px] uppercase tracking-wider rounded-xl transition-all disabled:opacity-40"
                  >
                    ✔️ Progress to Resolved State
                  </button>

                  <button 
                    onClick={() => {
                      if (selectedIncident.status !== 'resolved') {
                        alert('Incident must be marked Resolved prior to establishing a Postmortem review.');
                        return;
                      }
                      setShowPostmortemWizard(true);
                    }}
                    className="py-2 px-3 bg-zinc-900 hover:bg-zinc-800 text-white font-mono text-[9px] uppercase tracking-wider rounded-xl transition-all"
                  >
                    📖 Trigger Postmortem Learning Review
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Postmortems & Platform Memory (Part 13) */}
        <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-6 rounded-3xl space-y-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="border-b border-[var(--color-border-dim)] pb-4">
              <span className="text-[10px] font-black uppercase text-indigo-500 tracking-wider block">Incident Learning System</span>
              <h3 className="text-sm font-black text-[var(--color-text-primary)]">Postmortem RCA & Architecture Memory</h3>
              <p className="text-[11px] text-[var(--color-text-secondary)]">Incidents resolved in production undergo root cause analyses stored permanently inside Project Memory to prevent drift repetition.</p>
            </div>

            <div className="space-y-3 font-mono text-xs">
              {postmortems.map(pm => (
                <div key={pm.id} className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl space-y-2">
                  <div className="flex justify-between items-baseline border-b border-[var(--color-border-dim)]/50 pb-1.5 font-sans">
                    <span className="font-extrabold text-[12px] text-[var(--color-text-primary)]">{pm.incidentTitle}</span>
                    <span className="text-[9px] text-zinc-500">{pm.timestamp}</span>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase text-indigo-400 block font-sans">Root Cause Exception</span>
                    <p className="text-[10.5px] text-[var(--color-text-primary)] leading-relaxed">{pm.rootCause}</p>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase text-indigo-400 block font-sans">Strategic Mitigation Block</span>
                    <p className="text-[10.5px] text-[var(--color-text-secondary)] leading-relaxed">{pm.prevention}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Postmortem entry wizard */}
          {showPostmortemWizard && (
            <div className="p-5 border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)] rounded-3xl space-y-4 animate-in zoom-in-95 mt-4 select-none">
              <span className="text-[10px] font-black uppercase text-indigo-600 tracking-widest block font-sans">Record Postmortem Root Cause Analysis</span>
              
              <div className="space-y-3 font-semibold text-xs">
                <div className="space-y-1">
                  <label className="text-[8.5px] uppercase font-sans text-zinc-500">Root Cause Account</label>
                  <textarea 
                    value={customPostmortem.rootCause} 
                    onChange={(e) => setCustomPostmortem({...customPostmortem, rootCause: e.target.value})}
                    placeholder="e.g. Memory saturation during high-throughput verification calls..."
                    className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl p-2.5 text-xs outline-none" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[8.5px] uppercase font-sans text-zinc-500">Action Plan Preventative Steps</label>
                  <input 
                    type="text" 
                    value={customPostmortem.prevention} 
                    onChange={(e) => setCustomPostmortem({...customPostmortem, prevention: e.target.value})}
                    placeholder="e.g. Integrate custom priority hooks inside persistenceService..."
                    className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl p-2.5 text-xs outline-none" 
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={submitPostmortemReview}
                  className="flex-1 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-black text-[9px] uppercase tracking-wider rounded-xl font-sans"
                >
                  ✔️ Save Postmortem to Architecture Memory
                </button>
                <button 
                  onClick={() => setShowPostmortemWizard(false)}
                  className="px-3 py-2 bg-zinc-900 hover:bg-zinc-800 text-white text-[9px] font-black uppercase rounded-xl font-sans"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* SECTION 6: ENVIRONMENT GOVERNED DEPLOYMENT SCORECARD & ACTIVE SNAPSHOT BACKUPS (Part 6, 7) */}
      <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl p-6 shadow-md space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--color-border-dim)] pb-5">
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase text-emerald-600 tracking-widest flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              One-Click Snapshots Rollback & Environment Governance
            </span>
            <h3 className="text-sm font-black text-[var(--color-text-primary)]">Pre-Deployment Verification Score & Snapshots</h3>
            <p className="text-xs text-[var(--color-text-secondary)]">Snapshots dynamically protect system mappings. Trigger configurations rollback immediately back to solid compiler hashes.</p>
          </div>

          <button
            onClick={() => {
              const newSnap = {
                id: `snap-${Date.now()}`,
                timestamp: new Date().toLocaleDateString() + ' ' + new Date().toTimeString().split(' ')[0],
                author: 'System Operator',
                hashRef: `0x${Math.floor(Math.random()*1000000).toString(16)}_backup_gate`
              };
              setSnapshots([newSnap, ...snapshots]);
              alert(`Snapshot saved successfully! Check rollback ledger below.`);
            }}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[10px] uppercase rounded-xl transition-all"
          >
            📸 Capture Backup Snapshot
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          
          {/* Snapshots lists */}
          <div className="md:col-span-5 space-y-3">
            <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">Active Config Backups</span>
            
            <div className="space-y-2">
              {snapshots.map(snap => (
                <div key={snap.id} className="p-3.5 rounded-2xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] flex justify-between items-center text-xs font-semibold select-none">
                  <div className="space-y-0.5">
                    <span className="font-mono text-emerald-600 tracking-wider block font-bold">{snap.hashRef}</span>
                    <span className="text-[9.5px] text-[var(--color-text-tertiary)] block">{snap.timestamp}</span>
                    <span className="text-[8.5px] text-zinc-500 uppercase font-black">{snap.author}</span>
                  </div>
                  
                  <button
                    onClick={() => handleRollbackState(snap.hashRef)}
                    disabled={isRollingBack}
                    className="px-2.5 py-1 bg-rose-500 hover:bg-rose-600 text-white rounded-lg text-[8.5px] font-black uppercase transition-all"
                  >
                    Rollback
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Rollback Logs Feedback Console */}
          <div className="md:col-span-7 space-y-3 font-mono">
            <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">Rollback Actions Logger output</span>
            
            {systemRollbackLog.length > 0 ? (
              <div className="p-4 bg-zinc-950 text-emerald-400 rounded-3xl border border-zinc-900 text-[10.5px] space-y-1.5 max-h-[170px] overflow-y-auto shadow-md">
                {systemRollbackLog.map((log, k) => (
                  <div key={k} className="py-0.5 border-b border-zinc-900/40 leading-normal">{log}</div>
                ))}
              </div>
            ) : (
              <div className="p-8 border border-[var(--color-border-dim)] rounded-3xl text-center text-[var(--color-text-tertiary)] italic text-sm">
                Awaiting restoration sequence triggers... Click rollback on any snapshot item.
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
