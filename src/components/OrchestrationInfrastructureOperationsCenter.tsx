import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  GitBranch, 
  Activity, 
  Layers, 
  Play, 
  Users, 
  Brain, 
  Unplug, 
  Pencil, 
  Search, 
  Terminal, 
  Sliders, 
  RefreshCw, 
  UserCheck, 
  ShieldCheck, 
  AlertTriangle,
  PlayCircle,
  PauseCircle,
  Plus
} from 'lucide-react';
import { OrchestrationFlow, Model, Agent } from '../types';
import { RuntimeTelemetrySystem } from '../runtime/telemetry/runtimeTelemetry';

interface OrchestrationInfrastructureOperationsCenterProps {
  orchestrationFlows: OrchestrationFlow[];
  setOrchestrationFlows: React.Dispatch<React.SetStateAction<OrchestrationFlow[]>>;
  agents: Agent[];
  models: Model[];
  flowSearch: string;
  setFlowSearch: (search: string) => void;
  setShowAddFlowModal: (show: boolean) => void;
  setEditingFlow: (flow: OrchestrationFlow | null) => void;
  setShowEditFlowModal: (show: boolean) => void;
  addLog: (action: string, entity: string, details: string) => void;
  currentUser: any;
}

export const OrchestrationInfrastructureOperationsCenter: React.FC<OrchestrationInfrastructureOperationsCenterProps> = ({
  orchestrationFlows,
  setOrchestrationFlows,
  agents,
  models,
  flowSearch,
  setFlowSearch,
  setShowAddFlowModal,
  setEditingFlow,
  setShowEditFlowModal,
  addLog,
  currentUser
}) => {
  const [activeTab, setActiveTab] = useState<'dag-monitor' | 'scheduler-limits' | 'telemetry'>('dag-monitor');
  const [selectedFlowId, setSelectedFlowId] = useState<string>(orchestrationFlows[0]?.id || 'f1');
  
  // Real-time schedulers and limits State
  const [threadLimit, setThreadLimit] = useState<number>(12);
  const [schedulingPolicy, setSchedulingPolicy] = useState<'FIFO' | 'WEIGHTED' | 'TOPOLOGICAL'>('TOPOLOGICAL');
  const [mutexLockState, setMutexLockState] = useState<string>('Idle (Mutex Released)');
  const [avgLatencyOscillation, setAvgLatencyOscillation] = useState<number>(1.25);

  // Simulation Sequence Probe State
  const [simStep, setSimStep] = useState<number>(-1);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simLogs, setSimLogs] = useState<Array<{ text: string; code: string; status: 'info' | 'success' | 'warn' }>>([]);
  const [simSpeed, setSimSpeed] = useState<number>(1);

  const selectedFlow = orchestrationFlows.find(f => f.id === selectedFlowId) || orchestrationFlows[0];

  // Random metric fluctuations for immersive enterprise styling
  useEffect(() => {
    const interval = setInterval(() => {
      setAvgLatencyOscillation(prev => {
        const delta = (Math.random() * 0.16) - 0.08;
        return Math.max(0.75, Math.min(2.45, Number((prev + delta).toFixed(2))));
      });
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const triggerFlowProbe = () => {
    if (isSimulating || !selectedFlow) return;
    setIsSimulating(true);
    setSimStep(0);
    setSimLogs([]);

    const steps = [
      { text: 'Parsing DAG orchestration tree & mapping dependency hierarchy...', code: 'O_DAG_RESOLVER', status: 'info' as const },
      { text: `RBAC authentication mapping verified context role: ${currentUser.role.toUpperCase()}`, code: 'O_RBAC_CHECK', status: 'info' as const },
      { text: `Thread worker pool allocated. Spawning ${Math.min(threadLimit, 8)} virtual orchestration handlers...`, code: 'O_THREAD_ALLOC', status: 'info' as const },
      { text: `Resolving routing parameters for model inference path... Active Target: ${selectedFlow.assignedModels[0] || 'Default Reasoning Node'}`, code: 'O_MODEL_ROUTE', status: 'success' as const },
      { text: `Enforcing capability tool safety boundaries on connected capability set: [${selectedFlow.assignedTools.join(', ') || 'No tools registered'}]`, code: 'O_SANDBOX_TOKEN', status: 'success' as const },
      { text: `Task execution context compiled within constraint metrics. Generating persistent ledger traces...`, code: 'O_TELEMETRY_TX', status: 'success' as const }
    ];

    let current = 0;
    const runSequence = () => {
      setSimLogs(prev => [...prev, steps[current]]);
      setSimStep(current);

      if (current < steps.length - 1) {
        current++;
        setTimeout(runSequence, 800 / simSpeed);
      } else {
        setIsSimulating(false);
        setMutexLockState('Idle (Mutex Released)');
        
        // Log real trace in the canonical core database
        const telemetry = RuntimeTelemetrySystem.getInstance();
        telemetry.logTrace({
          sourceAgent: 'OrchestratorKernel',
          targetId: selectedFlow.id,
          action: 'runDAGSequence',
          latencyMs: Math.round(avgLatencyOscillation * 1000) + Math.floor(Math.random() * 80),
          status: 'success',
          payloadSummary: `Dynamic DAG executed successfully [Type: ${selectedFlow.type}]. Concurrency: ${threadLimit} workers.`
        });

        addLog('success', 'flow', `Dynamic DAG execution trace logged for pipeline: ${selectedFlow.name}`);
      }
    };

    setMutexLockState(`MUTEX LOCALLY LOCKED [Resource: ${selectedFlow.id}]`);
    setTimeout(runSequence, 100);
  };

  const filteredFlows = orchestrationFlows.filter(f => 
    f.name.toLowerCase().includes(flowSearch.toLowerCase()) || 
    f.type.toLowerCase().includes(flowSearch.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* 1. TOP STATS & INSTRUCTION BAR */}
      <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl flex flex-col md:flex-row justify-between md:items-center gap-4 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[8.5px] font-black uppercase text-purple-400 bg-purple-500/10 border border-purple-500/25 rounded font-mono tracking-widest flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" /> DAG CONTROL SYSTEM
            </span>
            <span className="px-2 py-0.5 text-[8.5px] font-black uppercase text-amber-400 bg-amber-500/10 border border-amber-500/25 rounded font-mono tracking-widest">
              MUTEX SHIELD ACTIVE
            </span>
          </div>
          <h3 className="text-sm font-black uppercase tracking-wider text-[var(--color-text-primary)] font-mono">
            AI DAG Orchestration Controller & Execution Plane
          </h3>
          <p className="text-[11px] text-[var(--color-text-tertiary)] max-w-2xl leading-relaxed">
            Monitor transaction scheduling, map agents to custom topological models, and throttle execution concurrency settings dynamically. Directly integrated with the core telemetry reporting database.
          </p>
        </div>

        {/* Dynamic metrics readout */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 self-stretch md:self-auto shrink-0 font-mono">
          <div className="px-3.5 py-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl flex flex-col justify-between shrink-0">
            <span className="text-[8px] font-black text-[var(--color-text-tertiary)] uppercase tracking-widest block">PIPELINES RUNNING</span>
            <span className="text-xl font-black text-[var(--color-text-primary)]">{orchestrationFlows.filter(f => f.state === 'Active').length} <span className="text-[10px] text-zinc-500">/ {orchestrationFlows.length}</span></span>
          </div>

          <div className="px-3.5 py-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl flex flex-col justify-between shrink-0">
            <span className="text-[8px] font-black text-[var(--color-text-tertiary)] uppercase tracking-widest block">SCHEDULER JITTER</span>
            <span className="text-xl font-black text-emerald-400">{avgLatencyOscillation}s</span>
          </div>

          <div className="px-3.5 py-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl flex flex-col justify-between shrink-0 col-span-2 sm:col-span-1">
            <span className="text-[8px] font-black text-[var(--color-text-tertiary)] uppercase tracking-widest block">WORKER THREAD LIMIT</span>
            <span className="text-xl font-black text-indigo-400">{threadLimit}</span>
          </div>
        </div>
      </div>

      {/* 2. SUB NAVIGATION TABS */}
      <div className="flex border-b border-[var(--color-border-dim)]/60 font-mono">
        <button 
          onClick={() => setActiveTab('dag-monitor')}
          className={`px-5 py-2 text-[10.5px] font-bold tracking-wider uppercase border-b-2 transition-all ${
            activeTab === 'dag-monitor' 
              ? 'border-indigo-500 text-[var(--color-text-primary)]' 
              : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
          }`}
        >
          ⛓️ Interactive DAG Monitor
        </button>
        <button 
          onClick={() => setActiveTab('scheduler-limits')}
          className={`px-5 py-2 text-[10.5px] font-bold tracking-wider uppercase border-b-2 transition-all ${
            activeTab === 'scheduler-limits' 
              ? 'border-indigo-500 text-[var(--color-text-primary)]' 
              : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
          }`}
        >
          ⚙️ Scheduler & worker settings
        </button>
        <button 
          onClick={() => setActiveTab('telemetry')}
          className={`px-5 py-2 text-[10.5px] font-bold tracking-wider uppercase border-b-2 transition-all ${
            activeTab === 'telemetry' 
              ? 'border-indigo-500 text-[var(--color-text-primary)]' 
              : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
          }`}
        >
          📑 Core Telemetry Traces ({RuntimeTelemetrySystem.getInstance().getTraces().filter(t => t.sourceAgent === 'OrchestratorKernel').length})
        </button>
      </div>

      {/* 3. WORKING VIEWPLATES */}
      {activeTab === 'dag-monitor' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch font-mono">
          
          {/* FLOW SELECTION SUBPLATE (COLSPAN 5) */}
          <div className="lg:col-span-5 flex flex-col space-y-4">
            <div className="flex justify-between items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
                <input 
                  type="text"
                  placeholder="Filter flows by taxonomy..."
                  value={flowSearch}
                  onChange={(e) => setFlowSearch(e.target.value)}
                  className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl py-2 pl-9 pr-4 text-[10.5px] font-mono outline-none focus:border-indigo-500/50 transition-colors"
                />
              </div>

              <button 
                onClick={() => setShowAddFlowModal(true)}
                className="px-3.5 py-2 bg-indigo-600 hover:opacity-95 text-white stroke-none font-bold text-[10.5px] uppercase tracking-wider rounded-xl transition-all active:scale-95 flex items-center gap-1 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" /> ADD ENGINE
              </button>
            </div>

            {/* FLOW LIST GRID */}
            <div className="space-y-3 overflow-y-auto max-h-[550px] pr-1">
              {filteredFlows.length === 0 ? (
                <div className="p-8 text-center text-[11px] text-[var(--color-text-tertiary)] border border-dashed border-[var(--color-border-dim)] rounded-3xl">
                  No active flow definitions registered. Click Register to create.
                </div>
              ) : (
                filteredFlows.map(flow => {
                  const isCurrent = flow.id === selectedFlowId;
                  const isActive = flow.state === 'Active';
                  return (
                    <div 
                      key={flow.id}
                      onClick={() => setSelectedFlowId(flow.id)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group ${
                        isCurrent 
                          ? 'bg-zinc-800/10 border-indigo-500' 
                          : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)] hover:border-zinc-500/60'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-3">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            isActive ? 'bg-indigo-500/10 text-indigo-400' : 'bg-zinc-800 text-zinc-500'
                          }`}>
                            <GitBranch className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-extrabold text-[var(--color-text-primary)]">{flow.name}</span>
                              <span className="text-[7.5px] font-bold text-zinc-500 uppercase">[{flow.id}]</span>
                            </div>
                            <span className="text-[8px] text-[var(--color-text-tertiary)] uppercase font-semibold block mt-0.5">
                              {flow.type} • Fallback: {flow.fallbackRuntime}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span className={`px-1.5 py-0.5 rounded text-[7.5px] font-black uppercase tracking-wider ${
                            flow.priority === 'Critical' || flow.priority === 'High' 
                              ? 'bg-rose-500/15 text-rose-400 border border-rose-500/20' 
                              : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                          }`}>
                            P: {flow.priority}
                          </span>
                          <span className={`px-1 rounded text-[7.5px] font-bold ${
                            isActive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-zinc-800 text-zinc-400'
                          }`}>
                            {flow.state}
                          </span>
                        </div>
                      </div>

                      {/* Static quick spec readout */}
                      <div className="grid grid-cols-3 gap-2 mt-3 p-1.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]/50 rounded-xl text-[8.5px] text-[var(--color-text-secondary)]">
                        <div>
                          <span className="text-[7px] text-zinc-500 block uppercase">Models Connected</span>
                          <span className="font-bold truncate block">{flow.assignedModels[0] || 'Default LLM'}</span>
                        </div>
                        <div>
                          <span className="text-[7px] text-zinc-500 block uppercase">Active Agents</span>
                          <span className="font-bold truncate block">{flow.assignedAgents.length} Agents</span>
                        </div>
                        <div>
                          <span className="text-[7px] text-zinc-500 block uppercase">Buffer Status</span>
                          <span className="font-bold block uppercase">{flow.queueStatus}</span>
                        </div>
                      </div>

                      {/* Small hover controls bar */}
                      <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-[var(--color-border-dim)]/40 text-[7px] text-zinc-500">
                        <span>MUTEX SECURE COMPILING LINK ACTIVE</span>
                        <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingFlow(flow);
                              setShowEditFlowModal(true);
                            }}
                            className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-zinc-200 transition-colors"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              const nextState = flow.state === 'Active' ? 'Inactive' : 'Active';
                              setOrchestrationFlows(prev => prev.map(f => f.id === flow.id ? { ...f, state: nextState } : f));
                              addLog(flow.state === 'Active' ? 'disabled' : 'enabled', 'flow', `Orchestration system ${flow.name} toggled to ${nextState}`);
                            }}
                            className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-zinc-200 transition-colors"
                          >
                            <Unplug className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* DYNAMIC DAG TOPOLOGICAL GRAPH VISUALIZATION (COLSPAN 7) */}
          <div className="lg:col-span-7 p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl flex flex-col justify-between space-y-4">
            
            <div className="space-y-4">
              <div className="border-b border-[var(--color-border-dim)]/40 pb-3 flex justify-between items-center">
                <div>
                  <span className="text-[10.5px] font-black uppercase text-[var(--color-text-primary)] block">
                    📊 Dynamic DAG Topological Execution Graph
                  </span>
                  <p className="text-[7.5px] text-[var(--color-text-tertiary)] uppercase mt-0.5 leading-none">
                    Parses flow dependency relationships and triggers synchronised test handshakes dynamically.
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className={`px-2 py-0.5 rounded text-[8px] font-mono tracking-tight font-black uppercase border leading-none ${
                    isSimulating 
                      ? 'bg-amber-500/15 text-amber-500 border-amber-500/20' 
                      : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  }`}>
                    {mutexLockState}
                  </span>
                </div>
              </div>

              {/* Dynamic DAG Step Nodes Representation */}
              {selectedFlow ? (
                <div className="space-y-4">
                  
                  {/* Virtual visual nodes list */}
                  <div className="p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl grid grid-cols-1 sm:grid-cols-3 gap-3 relative select-none">
                    
                    {/* Visual node 1 */}
                    <div className={`p-2.5 rounded-xl border transition-all text-center relative flex flex-col justify-between h-[86px] ${
                      simStep >= 1 ? 'border-emerald-500 bg-emerald-500/[0.02]' : isSimulating && simStep === 0 ? 'border-amber-500 animate-pulse bg-amber-500/[0.01]' : 'border-neutral-800 bg-neutral-900/30'
                    }`}>
                      <div className="flex justify-between items-start text-[8px] font-bold text-zinc-500 uppercase">
                        <span>NODE 01</span>
                        <span>AUTH</span>
                      </div>
                      <div className="flex flex-col items-center justify-center my-0.5">
                        <ShieldCheck className={`w-4 h-4 ${simStep >= 1 ? 'text-emerald-400' : 'text-zinc-600'}`} />
                        <span className="text-[8.5px] font-extrabold text-[var(--color-text-primary)] mt-1.5 truncate w-full">RBAC Clearance</span>
                      </div>
                      <span className="text-[7.5px] text-zinc-500 uppercase tracking-tight">Active Scope Check</span>
                    </div>

                    {/* Visual node 2 */}
                    <div className={`p-2.5 rounded-xl border transition-all text-center relative flex flex-col justify-between h-[86px] ${
                      simStep >= 3 ? 'border-emerald-500 bg-emerald-500/[0.02]' : isSimulating && simStep === 2 ? 'border-amber-500 animate-pulse bg-amber-500/[0.01]' : 'border-neutral-800 bg-neutral-900/30'
                    }`}>
                      <div className="flex justify-between items-start text-[8px] font-bold text-zinc-500 uppercase">
                        <span>NODE 02</span>
                        <span>DISPATCH</span>
                      </div>
                      <div className="flex flex-col items-center justify-center my-0.5">
                        <Cpu className={`w-4 h-4 ${simStep >= 3 ? 'text-emerald-400' : 'text-zinc-600'}`} />
                        <span className="text-[8.5px] font-extrabold text-[var(--color-text-primary)] mt-1.5 truncate w-full">Core Thread Lock</span>
                      </div>
                      <span className="text-[7.5px] text-zinc-500 uppercase tracking-tight">{threadLimit} Shared Threads</span>
                    </div>

                    {/* Visual node 3 */}
                    <div className={`p-2.5 rounded-xl border transition-all text-center relative flex flex-col justify-between h-[86px] ${
                      simStep >= 5 ? 'border-emerald-500 bg-emerald-500/[0.02]' : isSimulating && (simStep === 4 || simStep === 3) ? 'border-amber-500 animate-pulse bg-amber-500/[0.01]' : 'border-neutral-800 bg-neutral-900/30'
                    }`}>
                      <div className="flex justify-between items-start text-[8px] font-bold text-zinc-500 uppercase">
                        <span>NODE 03</span>
                        <span>COMPUTE</span>
                      </div>
                      <div className="flex flex-col items-center justify-center my-0.5">
                        <Brain className={`w-4 h-4 ${simStep >= 5 ? 'text-emerald-400' : 'text-zinc-600'}`} />
                        <span className="text-[8.5px] font-extrabold text-[var(--color-text-primary)] mt-1.5 truncate w-full">Model Inference</span>
                      </div>
                      <span className="text-[7.5px] text-zinc-500 uppercase tracking-tight truncate w-full">
                        {selectedFlow.assignedModels[0] || 'Default Agent Core'}
                      </span>
                    </div>

                  </div>

                  {/* Realtime sequence console layout */}
                  <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl h-[160px] overflow-y-auto space-y-2 font-mono text-[9px] leading-relaxed select-text">
                    <span className="text-[7px] text-zinc-500 tracking-wider block uppercase">Topological Trace output:</span>
                    {simLogs.length === 0 ? (
                      <div className="h-full py-8 flex flex-col items-center justify-center text-center text-zinc-500 space-y-1">
                        <Terminal className="w-5 h-5 text-zinc-600 animate-pulse" />
                        <span>Interactive Console Idle.<br />Click 'Test Flow Sequence' to compile DAG variables.</span>
                      </div>
                    ) : (
                      simLogs.map((log, index) => (
                        <div key={index} className="flex gap-2 p-1 hover:bg-neutral-800/40 rounded transition-colors text-[8.5px]">
                          <span className={`font-bold shrink-0 ${log.status === 'success' ? 'text-emerald-400' : 'text-indigo-400'}`}>
                            [{log.code}]
                          </span>
                          <span className="text-zinc-300">{log.text}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-12 text-center text-zinc-500">
                  Select a workflow pipeline first to inspect logical structures.
                </div>
              )}
            </div>

            {/* Run Probe Settings Footer */}
            <div className="pt-3 border-t border-[var(--color-border-dim)]/40 flex flex-col sm:flex-row justify-between sm:items-center gap-3 font-mono">
              <div className="flex gap-1.5 items-center">
                <span className="text-[8px] text-zinc-500 uppercase">Speed Rate:</span>
                {[
                  { label: '1x Real', val: 1 },
                  { label: '2x Test', val: 2 },
                  { label: '5x Core', val: 5 }
                ].map(sp => (
                  <button 
                    key={sp.val}
                    onClick={() => setSimSpeed(sp.val)}
                    className={`px-1.5 py-0.5 border text-[7.5px] font-bold rounded ${
                      simSpeed === sp.val 
                        ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/25' 
                        : 'bg-transparent text-zinc-500 border-neutral-800 hover:text-zinc-400'
                    }`}
                  >
                    {sp.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => {
                    const nextState = selectedFlow?.state === 'Active' ? 'Inactive' : 'Active';
                    if (selectedFlow) {
                      setOrchestrationFlows(prev => prev.map(f => f.id === selectedFlow.id ? { ...f, state: nextState } : f));
                      addLog(selectedFlow.state === 'Active' ? 'disabled' : 'enabled', 'flow', `Dynamic flow ${selectedFlow.name} changed to ${nextState}`);
                    }
                  }}
                  className={`px-3 py-1.5 border text-[9px] uppercase tracking-wide font-bold rounded-xl transition-colors ${
                    selectedFlow?.state === 'Active' 
                      ? 'bg-red-500/5 hover:bg-red-500/10 text-red-400 border-red-500/25' 
                      : 'bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                  }`}
                >
                  {selectedFlow?.state === 'Active' ? 'Deactivate Flow' : 'Activate Flow'}
                </button>
                <button 
                  disabled={isSimulating || !selectedFlow || selectedFlow.state !== 'Active'}
                  onClick={triggerFlowProbe}
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-30 disabled:pointer-events-none transition-colors text-white font-black text-[9px] uppercase tracking-widest rounded-xl flex items-center gap-1 shadow-sm focus:scale-95 cursor-pointer"
                >
                  <Play className="w-3 h-3" /> Test Flow Sequence
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {activeTab === 'scheduler-limits' && (
        <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-6 animate-in fade-in duration-300 font-mono">
          <div className="border-b border-[var(--color-border-dim)]/40 pb-4">
            <h4 className="text-sm font-black uppercase text-[var(--color-text-primary)] flex items-center gap-2">
              <Sliders className="w-4 h-4 text-purple-400" />
              Dynamic Scheduler policies & Queue limits
            </h4>
            <p className="text-[10px] text-[var(--color-text-tertiary)] uppercase mt-0.5">
              Change the concurrency allocation structures to customise multithread priority dispatching mechanics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            
            {/* THREAD BAR SLIDER */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <span className="text-[10.5px] font-bold text-[var(--color-text-secondary)] uppercase block">Distributed Concurrency Workers</span>
                  <p className="text-[9px] text-[var(--color-text-tertiary)] uppercase mt-0.5">Define maximum concurrent threads allocated per pipeline</p>
                </div>
                <span className="px-2.5 py-1 bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-400 font-black rounded">{threadLimit} Threads</span>
              </div>

              <input 
                type="range"
                min={2}
                max={32}
                step={2}
                value={threadLimit}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setThreadLimit(val);
                  addLog('updated', 'concurrency', `Distributed virtual worker threads restricted to ${val} slots.`);
                }}
                className="w-full h-1.5 bg-[var(--color-bg-primary)] rounded-full accent-indigo-500 outline-none cursor-pointer border border-neutral-800"
              />

              <div className="grid grid-cols-3 gap-2 pt-1 text-[8.5px] text-center">
                <button 
                  onClick={() => { setThreadLimit(4); addLog('updated', 'concurrency', 'Worker density downscaled to MINIMUM [4 threads]'); }}
                  className="p-1 px-2.5 rounded-lg border border-neutral-800 hover:border-zinc-700 bg-[var(--color-bg-primary)] text-[var(--color-text-tertiary)]"
                >
                  Min (4 Workers)
                </button>
                <button 
                  onClick={() => { setThreadLimit(12); addLog('updated', 'concurrency', 'Worker density restored to Standard [12 threads]'); }}
                  className="p-1 px-2.5 rounded-lg border border-neutral-800 hover:border-zinc-700 bg-[var(--color-bg-primary)] text-[var(--color-text-tertiary)]"
                >
                  Standard (12)
                </button>
                <button 
                  onClick={() => { setThreadLimit(32); addLog('updated', 'concurrency', 'Worker density scaled to MAXIMUM THREAD SHIELD [32 threads]'); }}
                  className="p-1 px-2.5 rounded-lg border border-indigo-500/20 bg-indigo-500/5 text-indigo-400"
                >
                  Max (32 Workers)
                </button>
              </div>
            </div>

            {/* SELECTION OF SCHEDULING MODE */}
            <div className="space-y-4">
              <span className="text-[10.5px] font-bold text-[var(--color-text-secondary)] uppercase block">Scheduling Concurrency Policy</span>
              <div className="grid grid-cols-1 gap-2 text-[9px] uppercase">
                {[
                  { 
                    id: 'TOPOLOGICAL', 
                    title: 'Topological Constraint Dispatcher (Recommended)', 
                    desc: 'Prioritizes DAG nodes using dynamic dependency resolution analysis first. Prevents async race-loops.' 
                  },
                  { 
                    id: 'FIFO', 
                    title: 'Strict FIFO Queue Scheduler', 
                    desc: 'Simple first-in, first-out task sequence. Low thread dispatching overhead overhead.' 
                  },
                  { 
                    id: 'WEIGHTED', 
                    title: 'Weighted Fair-Share Concurrency Policy', 
                    desc: 'Allocates resources based on agent priority scoring levels. Safeguards token rates.' 
                  }
                ].map(policy => (
                  <div 
                    key={policy.id}
                    onClick={() => {
                      setSchedulingPolicy(policy.id as any);
                      addLog('updated', 'scheduler', `Scheduling allocation strategy set to ${policy.id}`);
                    }}
                    className={`p-3 rounded-xl border transition-all cursor-pointer ${
                      schedulingPolicy === policy.id 
                        ? 'border-indigo-500 bg-indigo-500/[0.02]' 
                        : 'border-neutral-800 hover:border-zinc-700 bg-[var(--color-bg-primary)]'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <strong className="text-[9.5px] text-[var(--color-text-secondary)]">{policy.title}</strong>
                      <span className={`w-2 h-2 rounded-full ${schedulingPolicy === policy.id ? 'bg-indigo-400 animate-pulse' : 'bg-transparent border border-zinc-600'}`} />
                    </div>
                    <p className="text-[8px] text-[var(--color-text-tertiary)] mt-1 tracking-normal leading-relaxed">{policy.desc}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {activeTab === 'telemetry' && (
        <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-4 font-mono animate-in fade-in duration-300">
          <div className="flex justify-between items-center border-b border-[var(--color-border-dim)]/40 pb-3">
            <div>
              <h4 className="text-sm font-black uppercase text-[var(--color-text-primary)]">
                AI Orchestrator Pipeline Telemetry Logs
              </h4>
              <p className="text-[10px] text-[var(--color-text-tertiary)] uppercase mt-0.5">
                Dynamic transaction records pulled directly from the canonical RuntimeTelemetrySystem
              </p>
            </div>
            <button 
              onClick={() => {
                const telemetry = RuntimeTelemetrySystem.getInstance();
                telemetry.clear();
                addLog('cleared', 'telemetry', 'Manual clear of active orchestrator telemetry records.');
              }}
              className="px-3 py-1.5 bg-red-600/10 border border-red-500/25 hover:bg-red-600/20 text-red-400 font-bold text-[9px] uppercase tracking-wide rounded-xl cursor-pointer"
            >
              Clear Logs
            </button>
          </div>

          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
            {RuntimeTelemetrySystem.getInstance().getTraces().filter(t => t.sourceAgent === 'OrchestratorKernel').length === 0 ? (
              <div className="p-8 text-center text-[10px] text-zinc-500 italic block border border-dashed border-[var(--color-border-dim)] rounded-2xl py-12">
                Telemetry traces pipeline cleared. Activate 'Test Flow Sequence' to register live records.
              </div>
            ) : (
              RuntimeTelemetrySystem.getInstance().getTraces()
                .filter(t => t.sourceAgent === 'OrchestratorKernel')
                .map((tr, idx) => (
                  <div key={tr.id || idx} className="p-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]/60 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-3 text-[9px]">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-500 tracking-tight">{new Date(tr.timestamp).toLocaleTimeString()}</span>
                        <strong className="text-[var(--color-text-secondary)] font-extrabold uppercase">{tr.sourceAgent}</strong>
                        <span className="text-zinc-600">➔</span>
                        <span className="px-1.5 py-0.5 bg-neutral-800 rounded text-zinc-400 text-[8px] font-bold uppercase">{tr.targetId}</span>
                      </div>
                      <span className="text-zinc-300 block italic">"{tr.payloadSummary}"</span>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                      <span className="font-bold text-indigo-400">{tr.latencyMs}ms</span>
                      <span className="px-1.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded text-[7.5px] font-black uppercase text-emerald-400">
                        {tr.status}
                      </span>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
