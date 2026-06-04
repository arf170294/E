import React, { useState, useEffect, useRef } from 'react';
import { 
  Activity, 
  Cpu, 
  Terminal, 
  Zap, 
  RefreshCw, 
  Sliders, 
  ShieldCheck, 
  Server as ServerIcon, 
  Share2, 
  Eye, 
  Clock,
  Database,
  Unplug,
  HardDrive,
  Heart,
  Search,
  AlertCircle,
  Play,
  Pause,
  Shuffle,
  Info,
  CheckCircle2,
  Lock,
  ArrowRight,
  Triangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Section, StatCard } from './shared/Section';
import { WorkforceProject } from '../types/governance';
import { RuntimeTelemetrySystem, TelemetryTrace } from '../runtime/telemetry/runtimeTelemetry';
import { OrchestrationTopologyEngine, TopologyNode, TopologyLink, SandboxExecutionStep } from '../hub/runtime-monitoring/orchestrationTopology';

interface WorkforceExecutionMonitoringProps {
  activeProject: WorkforceProject;
  currentUser: { id: string; name: string; role: string };
}

export const WorkforceExecutionMonitoring: React.FC<WorkforceExecutionMonitoringProps> = ({ 
  activeProject, 
  currentUser 
}) => {
  const telemetrySystem = RuntimeTelemetrySystem.getInstance();
  const topologyEngine = OrchestrationTopologyEngine.getInstance();

  // Core component states
  const [nodes, setNodes] = useState<TopologyNode[]>([]);
  const [links, setLinks] = useState<TopologyLink[]>([]);
  const [sandboxTraces, setSandboxTraces] = useState<SandboxExecutionStep[]>([]);
  const [traces, setTraces] = useState<TelemetryTrace[]>([]);
  const [eventLogs, setEventLogs] = useState<string[]>([]);

  // Filters & Controls
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'agents' | 'models' | 'runtimes' | 'queues' | 'tools' | 'orchestration'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLiveScanning, setIsLiveScanning] = useState(true);
  const [focusedNodeId, setFocusedNodeId] = useState<string | null>('sandbox-cont');
  
  // Simulated fault testing
  const [faultNodeId, setFaultNodeId] = useState<string | null>(null);

  const fetchLiveStates = () => {
    setNodes([...topologyEngine.getNodes()]);
    setLinks([...topologyEngine.getLinks()]);
    setSandboxTraces([...topologyEngine.getSandboxTraces()]);
    setTraces([...telemetrySystem.getTraces()]);
    setEventLogs([...telemetrySystem.getEventLogs()]);
  };

  // Sync state on load
  useEffect(() => {
    fetchLiveStates();
  }, [activeProject]);

  // Live Auto-scanning ticker simulating live model executions
  useEffect(() => {
    let interval: any;
    if (isLiveScanning) {
      interval = setInterval(() => {
        // Occasionally generate a random trace step or latency drift
        const randomChance = Math.random();
        
        if (randomChance > 0.6) {
          // Add a new sandbox trace
          const actions = [
            'Evaluating local context vectors against security boundaries',
            'Synchronising operational variable storage hashes',
            'Conducting pre-flight compilation checkout for code synthesis',
            'Intercepting system write attempts on protected node registry',
            'Resolving cross-agent message handshakes on blackboards'
          ];
          const evaluators = ['Validation Auditor Node', 'Workflow Router Node', 'Planner Agent Node', 'Security Guard Auditor'];
          const isSafe = randomChance > 0.72;
          
          topologyEngine.addSandboxTrace({
            action: actions[Math.floor(Math.random() * actions.length)],
            evaluatedBy: evaluators[Math.floor(Math.random() * evaluators.length)],
            isSafe,
            ...(isSafe ? {} : { exceptionCaught: 'BOUNDARY_WARN: Attempted call bypassed by zero-trust VM sandbox.' })
          });
        }

        if (randomChance > 0.4) {
          // Log a telemetry trace to central telemetry
          const agents = ['RuntimeHealthAgent', 'DeploymentAgent', 'ValidationAgent', 'DesignAgent'];
          const targets = ['conn-gcal', 'dep-sandbox-latest', 'gov-rbac-sandbox', 'conn-stripe'];
          const actionsList = ['validateConnection', 'promoteCluster', 'auditPermissions', 'processHandshake'];
          const randomLatency = Math.floor(Math.random() * 320) + 40;

          telemetrySystem.logTrace({
            sourceAgent: agents[Math.floor(Math.random() * agents.length)],
            targetId: targets[Math.floor(Math.random() * targets.length)],
            action: actionsList[Math.floor(Math.random() * actionsList.length)],
            latencyMs: randomLatency,
            status: randomLatency > 280 ? 'warning' : 'success',
            payloadSummary: `Telemetry scan evaluated under isolation boundaries within ${(randomLatency * 1.5).toFixed(0)} microseconds.`
          });
        }

        fetchLiveStates();
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [isLiveScanning]);

  const handleTriggerVerificationRun = () => {
    topologyEngine.addSandboxTrace({
      action: 'Triggered manual end-to-end operational execution integrity run',
      evaluatedBy: currentUser.name,
      isSafe: true
    });
    
    telemetrySystem.logTrace({
      sourceAgent: 'OperationalControl',
      targetId: 'gate',
      action: 'dispatchIntention',
      latencyMs: 12,
      status: 'success',
      payloadSummary: `Manual verification execution run launched securely on sandboxed thread by ${currentUser.name}.`
    });

    fetchLiveStates();
  };

  const handleStimulateFault = (nodeId: string) => {
    setFaultNodeId(nodeId);
    
    topologyEngine.addSandboxTrace({
      action: `STIMULATE_FAULT: Node '${nodeId}' testing redundancy and self-healing protocols`,
      evaluatedBy: 'TelemetrySystemController',
      isSafe: false,
      exceptionCaught: `SIMULATED_ALERT: Node '${nodeId}' injected with offline heartbeat test.`
    });

    telemetrySystem.logTrace({
      sourceAgent: 'RedundancyController',
      targetId: nodeId,
      action: 'injectHeartbeatFailure',
      latencyMs: 250,
      status: 'error',
      payloadSummary: `Injected offline heartbeat failure to test self-healing container recovery on port 3000.`
    });

    fetchLiveStates();

    // Recover automatically in 5s
    setTimeout(() => {
      setFaultNodeId(null);
      topologyEngine.addSandboxTrace({
        action: `SELF_HEALING: Node '${nodeId}' recovered successfully, restarting namespace containers`,
        evaluatedBy: 'SelfHealingOrchestrator',
        isSafe: true
      });
      fetchLiveStates();
    }, 5000);
  };

  const focusedNode = nodes.find(n => n.id === focusedNodeId);

  // Dynamic filter trace calculation
  const filteredTraces = traces.filter(tr => {
    const matchesCategory = categoryFilter === 'all' || 
      (categoryFilter === 'agents' && tr.sourceAgent.toLowerCase().includes('agent')) ||
      (categoryFilter === 'runtimes' && tr.targetId.includes('sandbox')) ||
      (categoryFilter === 'orchestration' && tr.action.includes('promote')) ||
      (categoryFilter === 'tools' && tr.action.includes('Connection'));

    const matchesSearch = searchQuery === '' || 
      tr.sourceAgent.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tr.targetId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tr.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tr.payloadSummary.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-300">
      
      {/* Sci-Fi Metric Bars Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label="Active Core Nodes" 
          value={nodes.filter(n => n.id !== faultNodeId).length} 
          subValue="STABILIZED KERNEL" 
          icon={<Cpu className="w-4 h-4 text-blue-500" />} 
        />
        <StatCard 
          label="Cumulative Latency" 
          value={`${(traces.reduce((sum, tr) => sum + tr.latencyMs, 0) / (traces.length || 1)).toFixed(0)} ms`} 
          subValue="NETWORKHandshakes" 
          icon={<Clock className="w-4 h-4 text-purple-500" />} 
        />
        <StatCard 
          label="Sandbox Safety Vetoes" 
          value={sandboxTraces.filter(t => !t.isSafe).length} 
          subValue="ZERO EXCLUSIONS" 
          icon={<ShieldCheck className="w-4 h-4 text-emerald-500" />} 
        />
        <StatCard 
          label="Operational Heartbeat" 
          value={isLiveScanning ? 'LIVE SCANNING' : 'PAUSED'} 
          subValue="AUTO METRICS SYNC" 
          icon={<Zap className={`w-4 h-4 ${isLiveScanning ? 'text-amber-500 animate-pulse' : 'text-slate-500'}`} />} 
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">

        {/* 1. NODE TOPOLOGY CORRELATOR (7 Cols) */}
        <div className="xl:col-span-8 space-y-6">
          <div className="p-6 rounded-3xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--color-border-dim)] pb-3">
              <div>
                <h3 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-purple-500" /> Mesh Runtime Topology Correlator
                </h3>
                <p className="text-[10px] text-[var(--color-text-secondary)] uppercase mt-0.5">
                  Interlocked agent coordination graph evaluating actions under safe container limitations on port 3000.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleTriggerVerificationRun}
                  className="px-3.5 py-1.5 bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-[9px] font-black uppercase tracking-wider text-purple-400 rounded-xl transition-all"
                >
                  Trigger Verification Trace
                </button>
                <button
                  onClick={() => setIsLiveScanning(!isLiveScanning)}
                  className={`p-2 rounded-lg border transition-all ${isLiveScanning ? 'bg-amber-500/10 border-amber-500/30 text-amber-500' : 'bg-slate-500/10 border-slate-500/30 text-slate-400'}`}
                  title={isLiveScanning ? 'Pause Auto-Scanning' : 'Resume Auto-Scanning'}
                >
                  {isLiveScanning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Visual Grid representing Topology Network Map */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {nodes.map(node => {
                const isFailed = faultNodeId === node.id || node.status === 'error';
                const isSelected = focusedNodeId === node.id;
                
                return (
                  <div 
                    key={node.id}
                    onClick={() => setFocusedNodeId(node.id)}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between h-[115px] relative group ${
                      isFailed ? 'border-red-500/40 bg-red-950/5 hover:bg-red-950/10' :
                      isSelected ? 'border-[var(--color-accent)] bg-[var(--color-accent-dim)]/10 shadow-md' :
                      'border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] hover:border-[var(--color-text-tertiary)] hover:bg-[var(--color-bg-secondary)]'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <span className="text-[7.5px] font-black uppercase px-2 py-0.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-md text-[var(--color-text-secondary)]">
                        {node.type}
                      </span>
                      <span className={`w-1.5 h-1.5 rounded-full ${isFailed ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`} />
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-[11px] font-black uppercase text-[var(--color-text-primary)] leading-tight">{node.label}</h4>
                      <p className="text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase tracking-wide">ID: {node.id}</p>
                    </div>

                    <div className="flex items-center justify-between text-[8px] border-t border-[var(--color-border-dim)] pt-1.5 mt-1">
                      <span className="text-slate-500 font-bold uppercase">Mesh Load</span>
                      <span className={`font-black ${node.loadPercent > 60 ? 'text-amber-500' : 'text-emerald-500'}`}>
                        {node.loadPercent}%
                      </span>
                    </div>

                    {/* Simple overlay badge */}
                    {isFailed && (
                      <div className="absolute inset-0 bg-red-950/70 border border-red-500/30 rounded-2xl flex items-center justify-center text-[9px] font-black uppercase tracking-widest text-red-400">
                        SIM_FAULT_INJECTED
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Focused Node Control Dashboard */}
            <AnimatePresence mode="wait">
              {focusedNode && (
                <motion.div 
                  key={focusedNode.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  className="p-5 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] flex flex-col md:flex-row justify-between items-start md:items-center gap-4 uppercase"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <strong className="text-xs font-black text-[var(--color-text-primary)]">{focusedNode.label}</strong>
                      <span className="text-[7.5px] font-extrabold text-blue-500 bg-blue-500/15 px-2 py-0.5 rounded-md border border-blue-500/20">{focusedNode.type}</span>
                    </div>
                    <p className="text-[9.5px] text-[var(--color-text-secondary)] font-sans tracking-tight">
                      Capable Node Execution Profile: Enforcing structural Ast bounds under isolated namespace container schemas.
                    </p>
                  </div>

                  <div className="flex gap-2 shrink-0 w-full md:w-auto">
                    <button
                      disabled={faultNodeId === focusedNode.id}
                      onClick={() => handleStimulateFault(focusedNode.id)}
                      className="flex-1 md:flex-none px-3 py-1.5 red-600 border border-red-500/20 bg-red-500/10 text-red-500 hover:bg-red-500/20 text-[9px] font-black rounded-lg transition-all"
                    >
                      Stimulate Node Fault
                    </button>
                    <button
                      onClick={() => {
                        topologyEngine.addSandboxTrace({
                          action: `Dispatched sandbox containment isolation block on node: '${focusedNode.id}'`,
                          evaluatedBy: 'Governance Agent',
                          isSafe: true
                        });
                        fetchLiveStates();
                      }}
                      className="flex-1 md:flex-none px-3 py-1.5 border border-[var(--color-border-dim)] hover:bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] text-[9px] font-black rounded-lg transition-all"
                    >
                      Isolate Thread bounds
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Connected Lines / Latencies details */}
          <div className="p-5 rounded-3xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-3">
            <h4 className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2 flex items-center gap-2">
              <Sliders className="w-3.5 h-3.5 text-blue-500" /> Active Latency Interconnect Mesh
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[9.5px] uppercase">
              {links.map((link, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] flex items-center justify-between font-bold">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[var(--color-text-primary)] font-black">{link.source}</span>
                    <span className="text-[var(--color-text-tertiary)]">→</span>
                    <span className="text-purple-400 font-black">{link.target}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[8.5px]">
                    <span className="text-slate-500 tracking-wider">LATENCY</span>
                    <span className={link.latencyMs > 200 ? 'text-amber-500' : 'text-emerald-500'}>{link.latencyMs}ms</span>
                    <span className={`w-1.5 h-1.5 rounded-full ${link.status === 'normal' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 2. LIVE SANDBOX EXECUTIONS LEDGER (4 Cols) */}
        <div className="xl:col-span-4 space-y-6">
          <div className="p-5 rounded-3xl bg-slate-950 text-slate-100 border border-[var(--color-border-dim)] space-y-4 font-mono h-[420px] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-2.5">
                <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-accent)] flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-[var(--color-accent)] animate-pulse" /> Local Sandbox VM Trace
                </span>
                <span className="text-[8px] font-bold px-1.5 py-0.5 bg-blue-500/10 border border-blue-500/25 text-blue-400 rounded-md">PORT 3000 LOCK</span>
              </div>

              <div className="space-y-2.5 max-h-[310px] overflow-y-auto no-scrollbar pr-1">
                {sandboxTraces.slice().reverse().map(trace => (
                  <div 
                    key={trace.tick} 
                    className={`p-2.5 rounded-xl text-[9px] uppercase border transition-all ${
                      trace.isSafe 
                        ? 'border-slate-800 bg-slate-900/40 text-slate-300' 
                        : 'border-red-900/40 bg-red-950/20 text-red-400'
                    }`}
                  >
                    <div className="flex justify-between items-center text-[7.5px] border-b border-slate-800 pb-1 mb-1 font-extrabold text-slate-500">
                      <span>EVAL: {trace.evaluatedBy}</span>
                      <span>TICK #{trace.tick}</span>
                    </div>
                    <p className="font-semibold leading-relaxed tracking-tight">{trace.action}</p>
                    {trace.exceptionCaught && (
                      <p className="text-[8px] text-red-500 mt-1 pl-1 border-l border-red-500/40 leading-none">
                        ⚠️ {trace.exceptionCaught}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-900 text-[8px] text-slate-500 flex justify-between uppercase">
              <span>Security Level: Absolute Zero System Trust</span>
              <span>Tick count: {sandboxTraces.length}</span>
            </div>
          </div>

          {/* Quick Informational Guard Indicator */}
          <div className="p-5 rounded-3xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-2 uppercase">
            <h5 className="text-[9.5px] font-black text-[var(--color-text-primary)] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" /> Containment Isolation Rules
            </h5>
            <p className="text-[8.5px] text-[var(--color-text-secondary)] leading-relaxed font-bold font-sans">
              To guarantee zero resource intrusion during live synthesis operations, workspace writes are isolated inside the VM namespace. Telemetry is polled microsecond-perfect from local signals.
            </p>
          </div>
        </div>

      </div>

      {/* 3. CENTRAL TELEMETRY INTERCEPTOR (Full Width) */}
      <Section
        title="Websocket Telemetry Signals Interceptor"
        subtitle="Detailed microsegment handshakes and latency profiles logged live across domain agents."
        controls={
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 w-full">
            {/* Horizontal tab categories */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button 
                onClick={() => setCategoryFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${categoryFilter === 'all' ? 'bg-[var(--color-text-primary)] text-[var(--color-bg-primary)] shadow-sm' : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)] hover:bg-[var(--color-bg-primary)]'}`}
              >
                All Handshakes
              </button>
              {(['agents', 'models', 'runtimes', 'tools', 'orchestration'] as const).map(cat => (
                <button 
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${categoryFilter === cat ? 'bg-[var(--color-accent)] text-white shadow-sm' : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)] hover:bg-[var(--color-bg-primary)]'}`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Subsearch input */}
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
              <input
                placeholder="Lookup signals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl text-xs outline-none focus:border-[var(--color-accent)] uppercase text-[var(--color-text-primary)] font-bold tracking-tight transition-all"
              />
            </div>
          </div>
        }
      >
        <div className="space-y-2 max-h-[280px] overflow-y-auto no-scrollbar pr-1">
          <AnimatePresence initial={false}>
            {filteredTraces.length === 0 ? (
              <div className="p-8 text-center rounded-2xl border border-dashed border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] col-span-full">
                <p className="text-[10px] text-[var(--color-text-tertiary)] uppercase font-black">No signals intercepted matching lookup credentials.</p>
              </div>
            ) : (
              filteredTraces.map(trace => (
                <motion.div 
                  key={trace.id}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-3.5 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)] uppercase font-mono text-[9.5px] grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
                >
                  {/* Origin */}
                  <div className="md:col-span-3 flex flex-col space-y-0.5">
                    <span className="text-[11px] font-black text-[var(--color-text-primary)]">{trace.sourceAgent}</span>
                    <span className="text-[8px] text-slate-500 font-bold tracking-wider">{new Date(trace.timestamp).toLocaleTimeString()} | ID: {trace.id}</span>
                  </div>

                  {/* Gateway link */}
                  <div className="md:col-span-2 flex items-center gap-1.5 text-purple-500 font-extrabold text-[8.5px]">
                    <span className="truncate max-w-[120px]">Target: {trace.targetId}</span>
                  </div>

                  {/* Operation */}
                  <div className="md:col-span-2 text-[var(--color-text-secondary)] font-bold">
                    {trace.action}
                  </div>

                  {/* Performance */}
                  <div className="md:col-span-2 flex items-center gap-4 text-[9px]">
                    <span className={`px-2 py-0.5 rounded text-[8px] font-black ${trace.latencyMs > 220 ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}>
                      {trace.latencyMs}ms
                    </span>
                    <span className={`font-black ${trace.status === 'success' ? 'text-emerald-500' : 'text-amber-500 animate-pulse'}`}>
                      {trace.status}
                    </span>
                  </div>

                  {/* Message Summary payload */}
                  <div className="md:col-span-3 text-[8.5px] text-slate-500 truncate max-w-full font-sans tracking-tight">
                    {trace.payloadSummary}
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </Section>

    </div>
  );
};
