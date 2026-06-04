import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Activity, 
  Layers, 
  Network, 
  ShieldAlert, 
  Zap, 
  Coins, 
  Clock, 
  RefreshCw, 
  Play, 
  Power, 
  Clock3, 
  Trash2, 
  Share2, 
  ArrowRight, 
  Sliders, 
  CheckCircle2, 
  AlertTriangle, 
  Database, 
  Terminal, 
  HelpCircle,
  Unplug
} from 'lucide-react';

import { ExtensibleAgentRegistry, DynamicAgent } from '../agents/diagnostics/agentRegistry';
import { 
  RuntimeHeartbeatManager, 
  HeartbeatMetrics, 
  RuntimeStateName,
  AgentDependencyGraph,
  DependencyLink,
  RuntimeExecutionDependencyResolver,
  RuntimeMutationLockManager,
  ProviderEconomicsTracker,
  RuntimeCostIntelligence,
  CostAwareRoutingAdvisor,
  OrchestrationTraceViewer,
  TraceLog,
  RuntimeRecoveryCoordinator,
  SelfHealingAudit,
  OrchestrationSelfHealingManager,
  GPUHealthObserver
} from '../runtime/model-routing/runtimeMaturitySubsystems';

import { OrchestrationTopologyEngine } from '../hub/runtime-monitoring/orchestrationTopology';

export function RuntimeMaturityDashboard() {
  const [activeTab, setActiveTab] = useState<'liveness' | 'dependencies' | 'locking' | 'economics' | 'timeline' | 'healing'>('liveness');
  const [agents, setAgents] = useState<DynamicAgent[]>([]);
  const [heartbeats, setHeartbeats] = useState<HeartbeatMetrics[]>([]);
  const [dependencies, setDependencies] = useState<DependencyLink[]>([]);
  const [traces, setTraces] = useState<TraceLog[]>([]);
  const [recoveryAudits, setRecoveryAudits] = useState<SelfHealingAudit[]>([]);

  // Simulator Inputs
  const [inputTokens, setInputTokens] = useState<number>(150000);
  const [outputTokens, setOutputTokens] = useState<number>(35000);
  const [executionHours, setExecutionHours] = useState<number>(4);
  const [selectedSimAgent, setSelectedSimAgent] = useState<string>('planner-agent');
  const [adviseStrategy, setAdviseStrategy] = useState<'cheapest' | 'fastest' | 'most_reliable' | 'best_reasoning' | 'local_only'>('cheapest');
  const [advisedRoute, setAdvisedRoute] = useState<{ modelId: string; providerId: string } | null>(null);

  // Failure cascade simulation select
  const [cascadeTarget, setCascadeTarget] = useState<string>('planner-agent');
  const [affectedNodes, setAffectedNodes] = useState<string[]>([]);

  // Dependency add inputs
  const [depSource, setDepSource] = useState<string>('');
  const [depTarget, setDepTarget] = useState<string>('');
  const [depType, setDepType] = useState<'design_pipeline' | 'api_pipeline' | 'runtime_com' | 'gov_validation' | 'deployment_link' | 'memory_sync'>('api_pipeline');

  // Trigger effect to update subscription streams
  useEffect(() => {
    const registry = ExtensibleAgentRegistry.getInstance();
    setAgents(registry.getAgents());

    const updateHeartbeats = () => {
      setHeartbeats(RuntimeHeartbeatManager.getInstance().getAllHeartbeats());
    };
    const updateTraces = () => {
      setTraces(OrchestrationTraceViewer.getInstance().getTraces());
    };
    const updateRecovery = () => {
      setRecoveryAudits(RuntimeRecoveryCoordinator.getInstance().getRecoveryAudits());
    };

    updateHeartbeats();
    updateTraces();
    updateRecovery();

    const unsubHeartbeat = RuntimeHeartbeatManager.getInstance().subscribe(updateHeartbeats);
    const unsubTraces = OrchestrationTraceViewer.getInstance().subscribe(updateTraces);
    const unsubRecovery = RuntimeRecoveryCoordinator.getInstance().subscribe(updateRecovery);

    // Initial advisory route
    setAdvisedRoute(CostAwareRoutingAdvisor.getOptimalRouting(adviseStrategy));

    return () => {
      unsubHeartbeat();
      unsubTraces();
      unsubRecovery();
    };
  }, [adviseStrategy]);

  // Handle strategy change
  const handleStrategyChange = (strat: typeof adviseStrategy) => {
    setAdviseStrategy(strat);
    setAdvisedRoute(CostAwareRoutingAdvisor.getOptimalRouting(strat));
  };

  // Simulated live load trigger
  const handleSimulateLoad = (agentId: string) => {
    OrchestrationTraceViewer.getInstance().simulateLiveExecution(agentId);
  };

  // Manual degradation trigger
  const handleDegradeAgent = (agentId: string) => {
    RuntimeHeartbeatManager.getInstance().reportDegradation(agentId, 'Connection timeouts over critical boundary.');
  };

  // Manual quarantine trigger
  const handleQuarantineAgent = (agentId: string) => {
    RuntimeHeartbeatManager.getInstance().forceQuarantine(agentId);
  };

  // Break Lock trigger
  const handleBreakLock = (agentId: string) => {
    RuntimeMutationLockManager.getInstance().forceBreakLock(agentId);
    setHeartbeats(RuntimeHeartbeatManager.getInstance().getAllHeartbeats());
  };

  // Simulated dependency add
  const handleAddDependency = () => {
    if (!depSource || !depTarget || depSource === depTarget) return;
    AgentDependencyGraph.getInstance().addDependency(depSource, depTarget, depType);
    setDependencies([...AgentDependencyGraph.getInstance().getLinks()]);
  };

  const handleResetDependencies = () => {
    localStorage.removeItem('edya4_agent_dependencies');
    location.reload();
  };

  // Run Cascade simulator
  const runCascadeSimulation = (agentId: string) => {
    setCascadeTarget(agentId);
    const cascaded = AgentDependencyGraph.getInstance().propagateFailure(agentId);
    setAffectedNodes(cascaded);
  };

  // Trigger Self-healing on all degraded runtimes
  const handleGlobalHeal = () => {
    OrchestrationSelfHealingManager.healAll();
  };

  // Status badging style helpers
  const getStatusBadgeStyles = (status: RuntimeStateName) => {
    switch (status) {
      case 'HEALTHY':
        return 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20';
      case 'DEGRADED':
        return 'bg-amber-500/15 text-amber-500 border border-amber-500/30 animate-pulse';
      case 'RECOVERING':
        return 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30';
      case 'STALLED':
        return 'bg-yellow-500/15 text-yellow-500 border border-yellow-500/30 animate-pulse';
      case 'QUARANTINED':
        return 'bg-purple-500/20 text-purple-400 border border-purple-500/30';
      case 'FAILED':
        return 'bg-rose-500/20 text-rose-500 border border-rose-500/30 animate-pulse';
      case 'OFFLINE':
        return 'bg-zinc-500/10 text-zinc-400 border border-zinc-500/20';
      case 'FALLBACK ACTIVE':
        return 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/30';
      default:
        return 'bg-zinc-500/10 text-zinc-400 border border-zinc-500/20';
    }
  };

  // Calculations for simulated budget
  const simulatedCost = RuntimeCostIntelligence.getCostProjection(
    selectedSimAgent,
    inputTokens,
    outputTokens,
    executionHours
  );

  const circularDependencies = AgentDependencyGraph.getInstance().circularDependencyDetection();
  const bottlenecks = AgentDependencyGraph.getInstance().orchestrationBottleneckDetection();
  const sortedLaunchOrder = RuntimeExecutionDependencyResolver.resolveStartupOrder();

  return (
    <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--color-border-dim)] pb-5">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-[var(--color-text-primary)] flex items-center gap-2">
            <Activity className="w-4 h-4 text-purple-500 animate-pulse" />
            V4 Enterprise Runtime Health & Trace Monitoring Panel
          </h3>
          <p className="text-[10px] text-[var(--color-text-tertiary)] font-mono uppercase mt-1">
            IMMUTABLE HEARTBEATS &bull; DEPENDENCY PROPAGATION &bull; HEALING ASSURANCE
          </p>
        </div>
        
        {/* Tab triggers */}
        <div className="flex flex-wrap gap-1.5 bg-[var(--color-bg-primary)] p-1 rounded-2xl border border-[var(--color-border-dim)] max-w-fit">
          <button
            onClick={() => setActiveTab('liveness')}
            className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'liveness'
                ? 'bg-purple-500 text-white shadow-md'
                : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-secondary)]'
            }`}
          >
            Heartbeat Radar
          </button>
          <button
            onClick={() => setActiveTab('dependencies')}
            className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'dependencies'
                ? 'bg-purple-500 text-white shadow-md'
                : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-secondary)]'
            }`}
          >
            Dependencies
          </button>
          <button
            onClick={() => setActiveTab('locking')}
            className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'locking'
                ? 'bg-purple-500 text-white shadow-md'
                : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-secondary)]'
            }`}
          >
            Edit Locks ({Array.from(heartbeats.filter(h => RuntimeMutationLockManager.getInstance().isLocked(h.agentId))).length})
          </button>
          <button
            onClick={() => setActiveTab('economics')}
            className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'economics'
                ? 'bg-purple-500 text-white shadow-md'
                : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-secondary)]'
            }`}
          >
            Cost Advisor
          </button>
          <button
            onClick={() => setActiveTab('timeline')}
            className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'timeline'
                ? 'bg-purple-500 text-white shadow-md'
                : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-secondary)]'
            }`}
          >
            Execution Traces ({traces.length})
          </button>
          <button
            onClick={() => setActiveTab('healing')}
            className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'healing'
                ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white shadow-md'
                : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-secondary)]'
            }`}
          >
            Self-Healing Recovery ({recoveryAudits.filter(a => a.status === 'IN_PROGRESS').length} Active)
          </button>
        </div>
      </div>

      {/* Tab 1: HEARTBEAT MONITOR RADAR */}
      {activeTab === 'liveness' && (
        <div className="space-y-6 text-left">
          <div className="bg-[var(--color-bg-primary)] p-4 border border-[var(--color-border-dim)] rounded-2xl relative">
            <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest block mb-1">REAL-TIME LIVENESS BEATS MONITOR</span>
            <p className="text-[9px] text-[var(--color-text-tertiary)]">
              This panel tracks active socket heartbeats and processes feedback loop latency. 
              Clicking <strong>Execute Task</strong> triggers synthetic workload executions that emit live runtime metrics into telemetry.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {heartbeats.map((beat) => {
              const agentDetails = agents.find(a => a.id === beat.agentId);
              const isMutationLocked = RuntimeMutationLockManager.getInstance().isLocked(beat.agentId);
              const gpuStats = GPUHealthObserver.getInstance().getObserverStats(beat.gpuPoolId);

              return (
                <div 
                  key={beat.agentId} 
                  className="bg-[var(--color-bg-primary)]/40 border border-[var(--color-border-dim)] p-5 rounded-2xl space-y-4 hover:border-purple-500/20 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    {/* Header */}
                    <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border-dim)] pb-2.5">
                      <div>
                        <span className="font-sans font-black text-xs text-[var(--color-text-primary)] block uppercase">
                          {agentDetails ? agentDetails.name : beat.agentId}
                        </span>
                        <span className="text-[8.5px] font-mono text-[var(--color-text-tertiary)]">{beat.agentId}</span>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-md text-[8px] font-mono font-black uppercase tracking-widest ${getStatusBadgeStyles(beat.status)}`}>
                        {beat.status}
                      </span>
                    </div>

                    {/* Metrics grid */}
                    <div className="grid grid-cols-2 gap-3 font-mono text-[9px] text-[var(--color-text-secondary)]">
                      <div>
                        <span className="text-[var(--color-text-tertiary)] block font-bold">Last Dynamic Tick:</span>
                        <span className="text-[var(--color-text-primary)] text-[10px] font-bold">
                          {new Date(beat.lastTick).toLocaleTimeString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-[var(--color-text-tertiary)] block font-bold">Latency Response:</span>
                        <span className="text-emerald-400 font-extrabold text-[10px]">
                          {beat.providerLatencyMs} ms
                        </span>
                      </div>
                      <div>
                        <span className="text-[var(--color-text-tertiary)] block font-bold">Allocated Host Cluster:</span>
                        <span className="text-amber-500 uppercase font-black">
                          {beat.gpuPoolId.replace('pool-', '')}
                        </span>
                      </div>
                      <div>
                        <span className="text-[var(--color-text-tertiary)] block font-bold">H100/RTX Heat Temp:</span>
                        <span className="text-emerald-400 font-bold">
                          {gpuStats.temperatureC}°C (Fan {gpuStats.fanSpeedPercent}%)
                        </span>
                      </div>
                      <div>
                        <span className="text-[var(--color-text-tertiary)] block font-bold font-mono">Websocket Tun:</span>
                        <span className={`font-black uppercase ${beat.websocketHealth === 'connected' ? 'text-emerald-500' : 'text-rose-500 animate-pulse'}`}>
                          {beat.websocketHealth}
                        </span>
                      </div>
                      <div>
                        <span className="text-[var(--color-text-tertiary)] block font-bold">VM RAM Pressure:</span>
                        <div className="space-y-1">
                          <span className={`${beat.memoryPressurePercent > 80 ? 'text-rose-500' : 'text-[var(--color-text-primary)]'} font-bold`}>
                            {beat.memoryPressurePercent}% Usage
                          </span>
                          <div className="w-full bg-[var(--color-bg-secondary)] h-1 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full transition-all duration-300 ${beat.memoryPressurePercent > 80 ? 'bg-rose-500' : 'bg-purple-500'}`} style={{ width: `${beat.memoryPressurePercent}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Additional Sub-states metrics */}
                    <div className="flex justify-between items-center text-[8.5px] font-bold font-mono bg-[var(--color-bg-primary)] p-2 rounded-xl border border-[var(--color-border-dim)]">
                      <div className="text-zinc-400 uppercase">
                        Crashes: <span className="text-rose-400 font-black">{beat.crashStateCount}</span>
                      </div>
                      <div className="text-zinc-400 uppercase">
                        Backlogs: <span className="text-amber-400 font-black">{beat.executionBacklog}</span>
                      </div>
                      <div className="text-zinc-400 uppercase">
                        Failovers: <span className="text-indigo-400 font-black">{beat.fallbackActivations}</span>
                      </div>
                    </div>
                  </div>

                  {/* Operational Triggers */}
                  <div className="pt-3 border-t border-[var(--color-border-dim)]/50 flex flex-wrap gap-2 justify-end">
                    <button
                      onClick={() => handleSimulateLoad(beat.agentId)}
                      disabled={beat.status === 'QUARANTINED' || beat.status === 'FAILED'}
                      className="px-2.5 py-1.5 rounded-lg border border-purple-500/20 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 text-[8px] tracking-wider uppercase font-black transition-all flex items-center gap-1 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Play className="w-2.5 h-2.5" />
                      <span>Execute Task</span>
                    </button>
                    <button
                      onClick={() => handleDegradeAgent(beat.agentId)}
                      className="px-2.5 py-1.5 rounded-lg border border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/15 text-amber-500 text-[8px] tracking-wider uppercase font-black transition-all flex items-center gap-1 active:scale-95 cursor-pointer"
                    >
                      <AlertTriangle className="w-2.5 h-2.5" />
                      <span>Degrade Liveness</span>
                    </button>
                    <button
                      onClick={() => handleQuarantineAgent(beat.agentId)}
                      className="px-2.5 py-1.5 rounded-lg border border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/15 text-rose-500 text-[8px] tracking-wider uppercase font-black transition-all flex items-center gap-1 active:scale-95 cursor-pointer"
                    >
                      <Zap className="w-2.5 h-2.5" />
                      <span>Quarantine</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: AGENT DEPENDENCY GRAPH */}
      {activeTab === 'dependencies' && (
        <div className="space-y-6 text-left">
          <div className="bg-[var(--color-bg-primary)] p-4 border border-[var(--color-border-dim)] rounded-2xl">
            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block mb-1">INTER-AGENT TOPOLOGY CONNECTIONS &amp; CASCADE PROPAGATION</span>
            <p className="text-[9px] text-[var(--color-text-tertiary)]">
              This graph maps active architectural and operational dependencies. If a root system (like Planner node) suffers a stall, error cascade streams automatically propagate failures downstream to all consumers.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Visualizer Frame */}
            <div className="lg:col-span-2 bg-[var(--color-bg-primary)]/40 p-5 border border-[var(--color-border-dim)] rounded-3xl space-y-4 flex flex-col justify-between">
              <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-wider">Interactive Dependency Connections Schematics</h4>
              
              {/* SVG D3-like Grid representing logical node map */}
              <div className="relative bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]/50 rounded-2xl h-80 flex items-center justify-center overflow-hidden">
                <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                  {/* Grid backing */}
                  <defs>
                    <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="1"/>
                    </pattern>
                    <marker id="arrow" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 0 L 10 5 L 0 10 z" fill="#818cf8"/>
                    </marker>
                    <marker id="arrow-cascade" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 0 L 10 5 L 0 10 z" fill="#f43f5e"/>
                    </marker>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />

                  {/* Link connections */}
                  {/* Core Planner to Code Builder Link */}
                  <line x1="80" y1="160" x2="220" y2="80" stroke={affectedNodes.includes('coder-agent') && (cascadeTarget === 'planner-agent') ? '#f43f5e' : '#818cf8'} strokeWidth="2" markerEnd={affectedNodes.includes('coder-agent') && (cascadeTarget === 'planner-agent') ? 'url(#arrow-cascade)' : 'url(#arrow)'} strokeDasharray="1 1" />
                  
                  {/* Code Builder to Governor */}
                  <line x1="220" y1="80" x2="360" y2="160" stroke={affectedNodes.includes('auditor-agent') && (cascadeTarget === 'planner-agent' || cascadeTarget === 'coder-agent') ? '#f43f5e' : '#818cf8'} strokeWidth="2" markerEnd={affectedNodes.includes('auditor-agent') && (cascadeTarget === 'planner-agent' || cascadeTarget === 'coder-agent') ? 'url(#arrow-cascade)' : 'url(#arrow)'} />
                  
                  {/* Governor to Deployment */}
                  <line x1="360" y1="160" x2="500" y2="80" stroke={affectedNodes.includes('dep-agent') && (cascadeTarget === 'planner-agent' || cascadeTarget === 'coder-agent' || cascadeTarget === 'auditor-agent') ? '#f43f5e' : '#818cf8'} strokeWidth="2" markerEnd={affectedNodes.includes('dep-agent') && (cascadeTarget === 'planner-agent' || cascadeTarget === 'coder-agent' || cascadeTarget === 'auditor-agent') ? 'url(#arrow-cascade)' : 'url(#arrow)'} />
                  
                  {/* Deployment back to Planner (Triggering Circular validation loop) */}
                  <line x1="500" y1="80" x2="80" y2="160" stroke="#a855f7" strokeWidth="1.5" strokeDasharray="4 4" markerEnd="url(#arrow)" />

                  {/* SVG Nodes Circles */}
                  {/* Planner */}
                  <g className="cursor-pointer select-none" onClick={() => runCascadeSimulation('planner-agent')}>
                    <circle cx="80" cy="160" r="18" fill="#1e1b4b" stroke={cascadeTarget === 'planner-agent' ? '#ec4899' : '#818cf8'} strokeWidth="2.5" />
                    <text x="80" y="164" fill="#fff" fontStyle="bold" fontSize="9" textAnchor="middle" fontFamily="monospace">PLAN</text>
                  </g>
                  {/* Coder */}
                  <g className="cursor-pointer select-none" onClick={() => runCascadeSimulation('coder-agent')}>
                    <circle cx="220" cy="80" r="18" fill="#1e1b4b" stroke={cascadeTarget === 'coder-agent' ? '#ec4899' : (affectedNodes.includes('coder-agent') ? '#f43f5e' : '#818cf8')} strokeWidth="2.5" />
                    <text x="220" y="84" fill="#fff" fontSize="9" textAnchor="middle" fontFamily="monospace">CODE</text>
                  </g>
                  {/* Auditor/Gov */}
                  <g className="cursor-pointer select-none" onClick={() => runCascadeSimulation('auditor-agent')}>
                    <circle cx="360" cy="160" r="18" fill="#1e1b4b" stroke={cascadeTarget === 'auditor-agent' ? '#ec4899' : (affectedNodes.includes('auditor-agent') ? '#f43f5e' : '#818cf8')} strokeWidth="2.5" />
                    <text x="360" y="164" fill="#fff" fontSize="9" textAnchor="middle" fontFamily="monospace">GOV</text>
                  </g>
                  {/* Deployment */}
                  <g className="cursor-pointer select-none" onClick={() => runCascadeSimulation('dep-agent')}>
                    <circle cx="500" cy="80" r="18" fill="#1e1b4b" stroke={cascadeTarget === 'dep-agent' ? '#ec4899' : (affectedNodes.includes('dep-agent') ? '#f43f5e' : '#818cf8')} strokeWidth="2.5" />
                    <text x="500" y="84" fill="#fff" fontSize="9" textAnchor="middle" fontFamily="monospace">DEPL</text>
                  </g>
                </svg>

                <div className="absolute top-3 left-3 bg-[#0a001a]/80 backdrop-blur-md border border-[var(--color-border-dim)] rounded-xl px-3 py-1.5 text-[8.5px] text-[var(--color-text-tertiary)] font-mono flex gap-2">
                  <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-indigo-500 inline-block"></span> Normal Route</span>
                  <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-rose-500 inline-block animate-pulse"></span> Affected Cascade</span>
                </div>

                <div className="absolute bottom-3 text-[8.5px] text-[var(--color-text-tertiary)] font-mono">
                  Click any node to **Simulate Failure Propagation Cascade**
                </div>
              </div>

              {/* Dynamic propagation readouts */}
              <div className="bg-[var(--color-bg-primary)] p-4 border border-[var(--color-border-dim)] rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-[9px]">
                <div>
                  <span className="text-[var(--color-text-tertiary)] uppercase block font-bold">Failure Origination Kernel:</span>
                  <span className="text-rose-400 font-extrabold uppercase bg-rose-500/10 px-2 py-1 rounded border border-rose-500/20 inline-block mt-1">
                    {cascadeTarget}
                  </span>
                </div>
                <div>
                  <span className="text-[var(--color-text-tertiary)] uppercase block font-bold">Dowstream Cascades Sinks:</span>
                  {affectedNodes.length > 0 ? (
                    <div className="flex gap-1.5 mt-1">
                      {affectedNodes.map(n => (
                        <span key={n} className="bg-rose-500/15 text-rose-300 border border-rose-500/10 px-1.5 py-0.5 rounded font-black text-[8px] uppercase">
                          {n}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-emerald-500 font-extrabold block mt-1">NONE (Isolated Node)</span>
                  )}
                </div>
              </div>
            </div>

            {/* Diagnostics and Analytics Info panel */}
            <div className="space-y-4">
              {/* Circular loops panel */}
              <div className="bg-[var(--color-bg-primary)]/40 p-5 border border-[var(--color-border-dim)] rounded-3xl space-y-3.5">
                <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest block">Circular Loop Audit Roster</span>
                
                {circularDependencies.length > 0 ? (
                  <div className="space-y-2">
                    <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-2xl text-[9px] text-amber-500 font-bold flex items-start gap-2 leading-tight">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
                      <div>
                        CYCLE_DETECTED: Nested synchronisation channels might result in cascading scheduling locks or loops!
                      </div>
                    </div>
                    {circularDependencies.map((cycle, i) => (
                      <div key={i} className="bg-[var(--color-bg-primary)] p-3 border border-[var(--color-border-dim)] rounded-xl flex items-center gap-1.5 text-[8.5px] font-mono text-[var(--color-text-secondary)]">
                        <span className="text-purple-400 font-black flex items-center gap-1">Loop {i+1}: </span>
                        <span>{cycle.join(' -> ')}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-emerald-500/10 border border-emerald-500/10 p-3 rounded-2xl text-[9px] text-emerald-500 font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    Zero recursive cyclic loops. Dependency tree topology stable.
                  </div>
                )}
              </div>

              {/* Bootstrapped bottlenecks and launch solver order */}
              <div className="bg-[var(--color-bg-primary)]/40 p-5 border border-[var(--color-border-dim)] rounded-3xl space-y-4">
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block">Runtime Network Bottlenecks</span>
                
                <div className="space-y-2 font-mono text-[9px]">
                  {bottlenecks.map((b) => (
                    <div key={b.agentId} className="flex justify-between items-center bg-[var(--color-bg-primary)] px-3 py-2 border border-[var(--color-border-dim)] rounded-xl">
                      <span className="font-extrabold text-[var(--color-text-primary)] uppercase">{b.agentId}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[var(--color-text-tertiary)]">Consumer Weight:</span>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-black ${b.degree > 1 ? 'bg-amber-500/10 text-amber-500' : 'bg-zinc-500/15 text-zinc-400'}`}>
                          {b.degree} connections
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 pt-2 border-t border-[var(--color-border-dim)]/50">
                  <span className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider block font-mono">Resolved Linear Startup Sequence</span>
                  <div className="flex flex-wrap gap-1.5">
                    {sortedLaunchOrder.map((nodeId, idx) => (
                      <div key={nodeId} className="flex items-center gap-1">
                        <span className="px-2 py-0.5 rounded bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[8px] font-mono font-black text-[var(--color-text-secondary)] uppercase">
                          {nodeId.replace('-agent', '')}
                        </span>
                        {idx !== sortedLaunchOrder.length - 1 && <ArrowRight className="w-2.5 h-2.5 text-[var(--color-text-tertiary)]" />}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: RUNTIME MUTATION LOCKING */}
      {activeTab === 'locking' && (
        <div className="space-y-6 text-left">
          <div className="bg-[var(--color-bg-primary)] p-4 border border-[var(--color-border-dim)] rounded-2xl relative">
            <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest block mb-1">CONCURRENT RE-ROUTING OPTIMISTIC LEASE LOCKS</span>
            <p className="text-[9px] text-[var(--color-text-tertiary)]">
              This mechanism utilizes optimistic transactional leasing to lock routing strategies, GPU resource maps, or sandbox environments during configurations. This safeguards against dual-write overlaps and concurrent modification collisions on identical cluster backplane channels.
            </p>
          </div>

          <div className="bg-[var(--color-bg-primary)]/40 p-5 border border-[var(--color-border-dim)] rounded-3xl space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-3">
              <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-wider">Active Resource Leases & Mutex Locking Registers</h4>
              <span className="text-[8.5px] font-mono text-[var(--color-text-tertiary)] uppercase">Lease LeaseTime: 30000 ms</span>
            </div>

            <div className="space-y-3 font-mono text-[9px]">
              {heartbeats.map((hb) => {
                const isLocked = RuntimeMutationLockManager.getInstance().isLocked(hb.agentId);
                const agentDetails = agents.find(a => a.id === hb.agentId);

                return (
                  <div key={hb.agentId} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl">
                    <div className="space-y-1">
                      <span className="font-extrabold text-[10px] text-[var(--color-text-primary)] uppercase">
                        {agentDetails ? agentDetails.name : hb.agentId}
                      </span>
                      <span className="text-[8px] text-[var(--color-text-tertiary)] block">Thread pipeline boundaries: {hb.agentId}</span>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${isLocked ? 'bg-cyan-400 animate-pulse' : 'bg-zinc-500'}`} />
                        <span className={`font-black uppercase text-[8px] ${isLocked ? 'text-cyan-400' : 'text-zinc-500'}`}>
                          {isLocked ? 'LOCKED (ACTIVE COLLABORATION EDIT)' : 'UNLOCKED / AVAILABLE'}
                        </span>
                      </div>

                      {isLocked ? (
                        <button
                          onClick={() => handleBreakLock(hb.agentId)}
                          className="px-3 py-1 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white border border-rose-500/20 rounded-xl transition-all cursor-pointer font-black text-[8px] uppercase tracking-wider"
                        >
                          Break Lock Mutex
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            RuntimeMutationLockManager.getInstance().acquireLock(hb.agentId);
                            setHeartbeats(RuntimeHeartbeatManager.getInstance().getAllHeartbeats());
                          }}
                          className="px-3 py-1 bg-[var(--color-bg-secondary)] hover:bg-cyan-500/10 text-[var(--color-text-secondary)] hover:text-cyan-400 border border-[var(--color-border-dim)] rounded-xl transition-all cursor-pointer font-black text-[8px] uppercase tracking-wider"
                        >
                          Acquire Guard Lock
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: PROVIDER COST INTELLIGENCE */}
      {activeTab === 'economics' && (
        <div className="space-y-6 text-left">
          <div className="bg-[var(--color-bg-primary)] p-4 border border-[var(--color-border-dim)] rounded-2xl">
            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest block mb-1">PROVIDER TRANSACTIONAL PRICE ECONOMICS</span>
            <p className="text-[9px] text-[var(--color-text-tertiary)]">
              This module maps pricing metrics ($M tokens, Watt-hours computed, average execution latency) per Large Language Model. You can estimate cost projections across payloads and optimise route priorities below.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Rates chart cards */}
            <div className="lg:col-span-2 space-y-4">
              <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-wider">Model Pricing & VRAM Allocation Indices</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {ProviderEconomicsTracker.getInstance().getAllEconomics().map((econ) => (
                  <div key={econ.modelId} className="bg-[var(--color-bg-primary)] p-4 border border-[var(--color-border-dim)] rounded-2xl space-y-3 font-mono text-[9px]">
                    <div className="flex justify-between items-start border-b border-[var(--color-border-dim)] pb-2">
                      <span className="font-extrabold text-[10px] text-[var(--color-text-primary)] max-w-xs">{econ.modelId}</span>
                      <span className="px-1.5 py-0.5 rounded bg-zinc-500/15 text-[8px] text-zinc-400 uppercase tracking-wider">{econ.providerId.replace('p-', '')}</span>
                    </div>

                    <div className="space-y-1.5 text-[var(--color-text-secondary)]">
                      <div className="flex justify-between">
                        <span>Input Rate ($/M):</span>
                        <span className="text-[var(--color-text-primary)] font-bold">${econ.tokenCostPerMillionInput.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Output Rate ($/M):</span>
                        <span className="text-[var(--color-text-primary)] font-bold">${econ.tokenCostPerMillionOutput.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Cluster GPU ($/hr):</span>
                        <span className="text-[var(--color-text-primary)] font-bold">${econ.gpuCostPerHour.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Engine Load Latency:</span>
                        <span className="text-emerald-400 font-bold">{econ.meanLatencyMs} ms</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Reliability Level:</span>
                        <span className="text-emerald-400 font-bold">{econ.reliabilityPercent}%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Memory Efficiency:</span>
                        <span className="px-1.5 py-0.2 bg-purple-500/10 text-purple-400 rounded text-[8px] font-black">{econ.vramMemoryEfficiencyScore}/10</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Smart Optimization Advisor & projection simulator */}
            <div className="space-y-4">
              <div className="bg-[var(--color-bg-primary)]/40 p-5 border border-[var(--color-border-dim)] rounded-3xl space-y-4">
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block">Operational Cost Calculator</span>
                
                <div className="space-y-3.5 text-[9px] font-mono">
                  <div>
                    <label className="text-[var(--color-text-tertiary)] uppercase block font-bold mb-1.5">Select Pipeline Agent:</label>
                    <select
                      value={selectedSimAgent}
                      onChange={e => setSelectedSimAgent(e.target.value)}
                      className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl px-2.5 py-2 text-xs outline-none text-[var(--color-text-primary)] cursor-pointer"
                    >
                      {agents.map(ag => (
                        <option key={ag.id} value={ag.id}>{ag.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[var(--color-text-tertiary)] uppercase font-bold flex justify-between">
                      <span>Input Volume:</span>
                      <span className="text-[var(--color-text-primary)]">{(inputTokens / 1000).toFixed(0)}k Toks</span>
                    </span>
                    <input 
                      type="range" min="1000" max="1000000" step="5000" 
                      value={inputTokens} onChange={e => setInputTokens(Number(e.target.value))}
                      className="w-full accent-purple-500 h-1 bg-[var(--color-bg-secondary)] rounded-lg outline-none cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[var(--color-text-tertiary)] uppercase font-bold flex justify-between">
                      <span>Output Volume:</span>
                      <span className="text-[var(--color-text-primary)]">{(outputTokens / 1000).toFixed(0)}k Toks</span>
                    </span>
                    <input 
                      type="range" min="500" max="250000" step="2500" 
                      value={outputTokens} onChange={e => setOutputTokens(Number(e.target.value))}
                      className="w-full accent-purple-500 h-1 bg-[var(--color-bg-secondary)] rounded-lg outline-none cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[var(--color-text-tertiary)] uppercase font-bold flex justify-between">
                      <span>VM Lease Duration:</span>
                      <span className="text-[var(--color-text-primary)]">{executionHours} hrs</span>
                    </span>
                    <input 
                      type="range" min="1" max="48" step="1" 
                      value={executionHours} onChange={e => setExecutionHours(Number(e.target.value))}
                      className="w-full accent-purple-500 h-1 bg-[var(--color-bg-secondary)] rounded-lg outline-none cursor-pointer"
                    />
                  </div>

                  <div className="p-3 border border-dashed border-emerald-500/20 bg-emerald-500/5 rounded-2xl">
                    <span className="text-[var(--color-text-tertiary)] uppercase block font-bold font-sans">Projected Billing Rate:</span>
                    <span className="text-emerald-400 font-extrabold text-lg block mt-1">${simulatedCost.toFixed(3)} USD</span>
                    <span className="text-[7.5px] text-[var(--color-text-tertiary)] block mt-1">Calculates localized node allocations + provider egress pricing tokens combined.</span>
                  </div>
                </div>
              </div>

              {/* Advisory advisor card */}
              <div className="bg-[var(--color-bg-primary)]/40 p-5 border border-[var(--color-border-dim)] rounded-3xl space-y-4">
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block">Cost-Aware Route Auto-Advisor</span>
                
                <div className="space-y-3 font-mono text-[9px]">
                  <div>
                    <label className="text-[var(--color-text-tertiary)] uppercase block font-bold mb-1.5">Optimization Criteria Goal:</label>
                    <select
                      value={adviseStrategy}
                      onChange={e => handleStrategyChange(e.target.value as any)}
                      className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl px-2.5 py-2 text-xs outline-none text-[var(--color-text-primary)] cursor-pointer"
                    >
                      <option value="cheapest">Cheapest Ingress Expense Route</option>
                      <option value="fastest">Lowest Response Mean Latency</option>
                      <option value="most_reliable">Superior Service Assurance Levels</option>
                      <option value="local_only">Strictly Local OSS Edge Nodes Only</option>
                    </select>
                  </div>

                  {advisedRoute && (
                    <div className="p-3 border border-indigo-500/30 bg-indigo-500/5 rounded-2xl space-y-1">
                      <span className="text-indigo-400 uppercase block font-extrabold text-[8.5px]">Recommended Kernel Target:</span>
                      <span className="text-[var(--color-text-primary)] font-black uppercase text-[10px] block">{advisedRoute.modelId}</span>
                      <span className="text-[8px] text-[var(--color-text-tertiary)] uppercase tracking-tight block">Routing Category ID: {advisedRoute.providerId}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: EXECUTION TRACE TIMELINE */}
      {activeTab === 'timeline' && (
        <div className="space-y-6 text-left font-mono">
          <div className="bg-[var(--color-bg-primary)] p-4 border border-[var(--color-border-dim)] rounded-2xl relative font-sans">
            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block mb-1">HIGH-FIDELITY ACTIVE EXECUTION IMMUTABLE TRACE LOGS</span>
            <p className="text-[9px] text-[var(--color-text-tertiary)]">
              This log tracks real-time model routing, fallback interventions, sandboxed compiles, and self-healing restorations. Use this to audit token outputs, model routing times, and execution safety compliance.
            </p>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto no-scrollbar border border-[var(--color-border-dim)]/50 rounded-2xl p-4 bg-[var(--color-bg-primary)]">
            {traces.length > 0 ? (
              traces.map((tr) => (
                <div key={tr.id} className="p-3.5 border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/30 rounded-2xl text-[9px] space-y-2 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5 flex-1 select-text">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="bg-purple-500 text-white px-2 py-0.5 rounded text-[8px] font-black">{tr.id}</span>
                      <span className="text-[var(--color-text-primary)] font-black uppercase">{tr.agentName} ({tr.agentId})</span>
                      <span className="text-[var(--color-text-tertiary)]">&bull; {new Date(tr.timestamp).toLocaleString()}</span>
                    </div>

                    <p className="text-[var(--color-text-secondary)] leading-normal">
                      Initiated runtime thread execution via <strong className="text-zinc-300">{tr.modelId}</strong> [Provider: {tr.providerId}]. 
                      Task size: {tr.tokenInput} input / {tr.tokenOutput} output tokens.
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 text-[8px] uppercase">
                      <span className="px-1.5 py-0.2 bg-zinc-500/15 rounded text-zinc-400">{tr.activityType.replace('_', ' ')}</span>
                      {tr.fallbackActive && (
                        <span className="px-1.5 py-0.2 bg-indigo-500/10 text-indigo-400 rounded font-black border border-indigo-500/20">
                          Fallback Active (Resolved by {tr.healingTraceId})
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1.5 shrink-0 justify-between">
                    <span className="text-indigo-400 font-extrabold text-[10px] bg-indigo-500/5 border border-indigo-500/10 px-2 py-0.5 rounded">
                      {tr.latencyMs} ms latency
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-black border ${
                      tr.status === 'success' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/10' :
                      tr.status === 'healed' ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/10' :
                      'bg-rose-500/20 text-rose-500 border border-rose-500/10'
                    }`}>
                      {tr.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center p-8">
                <p className="text-zinc-500 text-xs text-left text-center">No trace events captured. Execute tasks from the Heartbeat Radar.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 6: SELF-HEALING RECOVERY GOVERNANCE */}
      {activeTab === 'healing' && (
        <div className="space-y-6 text-left">
          <div className="bg-[var(--color-bg-primary)] p-4 border border-[var(--color-border-dim)] rounded-2xl relative">
            <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest block mb-1">AUDITABLE DEGRADED LIVENESS SELF-HEALING COORDINATOR</span>
            <p className="text-[9px] text-[var(--color-text-tertiary)] font-sans">
              When an agent's heartbeat is interrupted, timeouts elevate, or memory capacity exceeds 95% thresholds, EDYA handles recovery autonomously yet traceably. This coordinator fails over routes, releases deadlocks, and spins up alternative offline cores smoothly.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border border-indigo-500/20 bg-indigo-500/5 rounded-2xl font-mono text-[9px]">
            <div>
              <span className="text-[var(--color-text-primary)] font-black uppercase tracking-wider block text-xs">Governor Level Restoration Assurance</span>
              <p className="text-[var(--color-text-tertiary)] mt-0.5">Scans all registered VM instances and executes failsafe parameters instantly.</p>
            </div>
            <button
              onClick={handleGlobalHeal}
              className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-600 hover:to-indigo-600 text-white font-black uppercase text-[10px] tracking-wider rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
            >
              Trigger System-Wide Healer
            </button>
          </div>

          {/* Audit trace trail stream loggers list */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-wider">Historical & Live Healing Streams</h4>
            
            <div className="space-y-3 font-mono text-[9px]">
              {recoveryAudits.length > 0 ? (
                recoveryAudits.map((audit) => {
                  const agentDetails = agents.find(a => a.id === audit.agentId);

                  return (
                    <div 
                      key={audit.id} 
                      className="p-4 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-3xl space-y-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-dim)] pb-2.5">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/10 text-[8px] font-black">{audit.id}</span>
                          <span className="text-[var(--color-text-primary)] font-black uppercase">RESTORED: {agentDetails ? agentDetails.name : audit.agentId}</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-black ${
                          audit.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-cyan-500/15 text-cyan-400 animate-pulse'
                        }`}>
                          {audit.status}
                        </span>
                      </div>

                      <div className="space-y-1 text-[var(--color-text-secondary)]">
                        <span className="text-[var(--color-text-tertiary)] block font-bold">Heal Cause Origin:</span>
                        <p>{audit.cause}</p>
                      </div>

                      <div className="space-y-1.5 pt-1.5">
                        <span className="text-[var(--color-text-tertiary)] font-bold block uppercase tracking-wider text-[8px]">Applied Restoration Actions:</span>
                        <div className="space-y-1 pl-3.5 border-l border-[var(--color-border-dim)] text-[8.5px] leading-relaxed text-[var(--color-text-secondary)]">
                          {audit.appliedActions.map((act, i) => (
                            <p key={i} className="relative before:content-['•'] before:absolute before:-left-3.5 before:text-purple-400">{act}</p>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-8 border border-dashed border-[var(--color-border-dim)] text-center rounded-2xl">
                  <p className="text-[var(--color-text-tertiary)]">No active healing restoration loops tracked. Trigger a liveness degradation on any agent to inspect restoration audits.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
