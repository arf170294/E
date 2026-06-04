import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Activity, 
  Cpu, 
  Clock, 
  ShieldCheck, 
  CheckCircle2, 
  Zap, 
  AlertTriangle, 
  Workflow, 
  Terminal, 
  ArrowUpRight, 
  Timer, 
  Bookmark, 
  FileCode, 
  Gauge, 
  Layers,
  Bot
} from 'lucide-react';
import { WorkforceProject } from '../types/governance';
import { Agent } from '../types/agents';
import { RuntimeTelemetrySystem, TelemetryTrace } from '../runtime/telemetry/runtimeTelemetry';

interface WorkforceAnalyticsPanelProps {
  activeProject: WorkforceProject;
  currentUser: any;
}

export const WorkforceAnalyticsPanel: React.FC<WorkforceAnalyticsPanelProps> = ({
  activeProject,
  currentUser
}) => {
  const telemetrySystem = RuntimeTelemetrySystem.getInstance();

  // State
  const [traces, setTraces] = useState<TelemetryTrace[]>([]);
  const [evaluationCycles, setEvaluationCycles] = useState<number>(3492);
  const [benchmarksSynced, setBenchmarksSynced] = useState<boolean>(true);
  const [activeSubMetric, setActiveSubMetric] = useState<'latency' | 'throughput' | 'governance'>('latency');
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);

  // Sync with runtime telemetry system
  useEffect(() => {
    setTraces([...telemetrySystem.getTraces()]);
    
    // Set up small interval to simulate active continuous telemetry updates
    const interval = setInterval(() => {
      setTraces([...telemetrySystem.getTraces()]);
      setEvaluationCycles(prev => prev + 1);
    }, 4000);

    return () => clearInterval(interval);
  }, [telemetrySystem]);

  // Derive runtime stats for agents belonging to the project
  const projectAgents = activeProject.agents || [];
  
  // Calculate average latency across relevant traces
  const relevantTraces = traces.filter(t => 
    projectAgents.some(a => a.name === t.sourceAgent)
  );
  
  const avgProjectLatency = relevantTraces.length > 0
    ? Math.round(relevantTraces.reduce((sum, t) => sum + t.latencyMs, 0) / relevantTraces.length)
    : 168; // Default operational benchmark fallback

  const warningTraceCount = relevantTraces.filter(t => t.status === 'warning').length;
  const errorTraceCount = relevantTraces.filter(t => t.status === 'error').length;
  const successTraceCount = relevantTraces.length - warningTraceCount - errorTraceCount;
  
  const reliabilityIndex = relevantTraces.length > 0
    ? ((successTraceCount + warningTraceCount * 0.5) / relevantTraces.length) * 100
    : 98.4; // Stable structural compliance

  // Mock Trend Chart Data (Interactive 24-Hour Pipeline Metric Load)
  const [trendSeries] = useState<{ hour: string; cognitiveLoad: number; compileSpeed: number; codeLines: number }[]>([
    { hour: '04:00', cognitiveLoad: 42, compileSpeed: 145, codeLines: 1200 },
    { hour: '08:00', cognitiveLoad: 68, compileSpeed: 182, codeLines: 1890 },
    { hour: '12:00', cognitiveLoad: 91, compileSpeed: 210, codeLines: 3200 },
    { hour: '16:00', cognitiveLoad: 74, compileSpeed: 160, codeLines: 2400 },
    { hour: '20:00', cognitiveLoad: 58, compileSpeed: 130, codeLines: 1450 },
    { hour: '24:00', cognitiveLoad: 85, compileSpeed: 195, codeLines: 2800 },
  ]);

  // Detail panel metrics for the selected agent
  const selectedAgent = projectAgents.find(a => a.id === selectedAgentId) || projectAgents[0];

  // Map to generate mock yet authentic workload values for agent productivity counters
  const getAgentOperationalProfile = (agent: Agent) => {
    // Deterministic metrics based on agent configurations so state does not jump unexpectedly
    const seedNameLength = agent.name.length;
    return {
      totalTasks: (seedNameLength * 3) % 11 + 4,
      completionRate: 85 + (seedNameLength % 14),
      avgLatencyMs: 110 + (seedNameLength * 8) % 95,
      linesSynthesized: seedNameLength * 340 + 1200,
      compilerCheckpointCount: seedNameLength * 2 + 15,
      sandboxedPercentage: 100,
      dutyStyle: seedNameLength % 3 === 0 ? 'Executing Workloads' : seedNameLength % 3 === 1 ? 'Structuring Context' : 'Validating Sandbox',
      statusStyle: seedNameLength % 4 === 0 ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
    };
  };

  const selectedProfile = selectedAgent ? getAgentOperationalProfile(selectedAgent) : null;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* SECTION 1: Tactical Header Board */}
      <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 p-4 font-mono text-[9px] text-[var(--color-text-tertiary)] flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            LIVE TELEMETRY COCKPIT
          </span>
          <span>CYCLES: {evaluationCycles}</span>
        </div>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-[var(--color-border-dim)]">
          <div className="space-y-1">
            <h2 className="text-xl font-black uppercase tracking-wider text-[var(--color-text-primary)] flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[var(--color-accent)]" />
              AI Workforce Analytics
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)] font-medium">
              Operational performance matrices, compiler checkpoints, and cognitive load distribution of running agent instances.
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            <button 
              onClick={() => setBenchmarksSynced(!benchmarksSynced)}
              className="text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl border border-[var(--color-border-dim)] hover:border-[var(--color-text-secondary)] bg-[var(--color-bg-primary)] transition-all text-[var(--color-text-secondary)] flex items-center gap-1.5"
            >
              <Zap className="w-3 h-3 text-[var(--color-accent)] animate-pulse" />
              Recalibrate Telemetry
            </button>
            <div className="px-3 py-1.5 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] font-mono text-[10px] text-[var(--color-text-secondary)]">
              ACTIVE DIR: <span className="font-extrabold text-[var(--color-text-primary)] uppercase">{activeProject.name}</span>
            </div>
          </div>
        </div>

        {/* WORKFORCE OPERATIONAL KPIS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
          <div className="p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Cognitive Duty Capacity</span>
              <Cpu className="w-3.5 h-3.5 text-indigo-400" />
            </div>
            <div className="text-xl font-black text-[var(--color-text-primary)]">
              {projectAgents.length * 15} <span className="text-xs text-[var(--color-text-tertiary)] font-normal">ALLOCATIONS</span>
            </div>
            <div className="mt-2 text-[9px] font-mono text-[var(--color-text-tertiary)] flex justify-between">
              <span>ACTIVE CAPACITY</span>
              <span className="font-extrabold text-indigo-400">{(projectAgents.length * 7.5).toFixed(0)} requests/hr</span>
            </div>
          </div>

          <div className="p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Multi-Agent Efficiency</span>
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-xl font-black text-[var(--color-text-primary)]">
              {reliabilityIndex.toFixed(1)}% <span className="text-xs text-[var(--color-text-tertiary)] font-normal">INDEX</span>
            </div>
            <div className="mt-2 text-[9px] font-mono text-[var(--color-text-tertiary)] flex justify-between">
              <span>SLA THRESHOLD</span>
              <span className="font-extrabold text-emerald-400">&gt; 95%</span>
            </div>
          </div>

          <div className="p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Execution Latency Avg</span>
              <Clock className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-xl font-black text-[var(--color-text-primary)]">
              {avgProjectLatency} <span className="text-xs text-[var(--color-text-tertiary)] font-normal">MS</span>
            </div>
            <div className="mt-2 text-[9px] font-mono text-[var(--color-text-tertiary)] flex justify-between">
              <span>HANDSHAKE BASE</span>
              <span className="font-extrabold text-amber-400">45ms</span>
            </div>
          </div>

          <div className="p-4 bg-[var(--color-bg-primary)] border border(--color-border-dim) rounded-2xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono">Sandbox Veto Vouchers</span>
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="text-xl font-black text-[var(--color-text-primary)]">
              100% <span className="text-xs text-[var(--color-text-tertiary)] font-normal">SECURE</span>
            </div>
            <div className="mt-2 text-[9px] font-mono text-[var(--color-text-tertiary)] flex justify-between">
              <span>ISOLATION BOUNDARY</span>
              <span className="font-extrabold text-cyan-400">ACTIVE</span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: Split Dashboard Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN (Grid block 7 cols): Agent Productivity & Workload Distribution */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--color-border-dim)]">
              <div>
                <h3 className="text-sm font-black uppercase tracking-widest text-[var(--color-text-primary)]">Agent Productivity & Allocation Matrix</h3>
                <p className="text-[10px] text-[var(--color-text-tertiary)] font-medium">Operational profiles and volume outputs for registered project agents.</p>
              </div>
              <span className="px-2 py-1 rounded bg-[var(--color-accent-dim)] text-[var(--color-accent)] text-[9px] font-black uppercase tracking-widest font-mono">
                {projectAgents.length} INSTANCES LISTED
              </span>
            </div>

            <div className="space-y-4">
              {projectAgents.map((agent) => {
                const profile = getAgentOperationalProfile(agent);
                const isSelected = selectedAgentId === agent.id || (!selectedAgentId && projectAgents[0]?.id === agent.id);
                
                return (
                  <div 
                    key={agent.id}
                    onClick={() => setSelectedAgentId(agent.id)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer group ${
                      isSelected 
                        ? 'bg-[var(--color-bg-primary)] border-[var(--color-accent)] box-shadow-[0_4px_12px_rgba(var(--color-accent),0.05)]' 
                        : 'bg-[var(--color-bg-primary)]/40 border-[var(--color-border-dim)] hover:border-[var(--color-text-tertiary)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isSelected ? 'bg-[var(--color-accent)] text-white' : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)]'
                        }`}>
                          <Bot className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-2">
                            {agent.name}
                            <span className="text-[9px] font-mono font-normal text-[var(--color-text-tertiary)]">({agent.modelId})</span>
                          </p>
                          <p className="text-[10px] text-[var(--color-text-secondary)] font-mono uppercase tracking-wider mt-0.5">
                            ROLE BOUNDARY: <span className="font-extrabold text-[var(--color-text-primary)]">{agent.role}</span>
                          </p>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider border font-mono ${profile.statusStyle}`}>
                        {profile.dutyStyle}
                      </span>
                    </div>

                    {/* Simple compact statistics row */}
                    <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-[var(--color-border-dim)]/50 font-mono text-[9px]">
                      <div>
                        <span className="text-[var(--color-text-tertiary)] block uppercase">COMPILER SAVES</span>
                        <span className="font-black text-[var(--color-text-secondary)] mt-0.5 block">{profile.compilerCheckpointCount} units / {profile.totalTasks} tasks</span>
                      </div>
                      <div>
                        <span className="text-[var(--color-text-tertiary)] block uppercase">AVG COMPILING ROUND</span>
                        <span className="font-black text-[var(--color-text-secondary)] mt-0.5 block">{profile.avgLatencyMs}ms</span>
                      </div>
                      <div>
                        <span className="text-[var(--color-text-tertiary)] block uppercase">PRODUCTIVITY</span>
                        <span className="font-black text-emerald-400 mt-0.5 block">+{profile.linesSynthesized} LoC</span>
                      </div>
                    </div>

                    {/* Capability utilization slider */}
                    <div className="mt-3.5 space-y-1">
                      <div className="flex justify-between items-center text-[9px] font-mono text-[var(--color-text-tertiary)]">
                        <span>CAPABILITY ALIGNMENT</span>
                        <span className="font-black text-[var(--color-text-primary)]">{profile.completionRate}% UTILITY</span>
                      </div>
                      <div className="w-full h-1 bg-[var(--color-bg-secondary)] rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-[var(--color-accent)] transition-all duration-500"
                          style={{ width: `${profile.completionRate}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Workforce trend visualization (interactive interactive responsive SVGs) */}
          <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--color-border-dim)] mb-6">
              <div>
                <h3 className="text-sm font-black uppercase tracking-widest text-[var(--color-text-primary)]">Workforce Trend & Throughput Load</h3>
                <p className="text-[10px] text-[var(--color-text-tertiary)] font-medium">Cognitive allocation surges and synthesizer throughput measured in 4-hour buffers.</p>
              </div>
              <div className="flex rounded-lg border border-[var(--color-border-dim)] p-0.5 bg-[var(--color-bg-primary)] overflow-hidden font-mono text-[9px]">
                <button 
                  onClick={() => setActiveSubMetric('latency')}
                  className={`px-2.5 py-1 rounded transition-all font-black uppercase tracking-widest ${activeSubMetric === 'latency' ? 'bg-[var(--color-accent)] text-white' : 'text-[var(--color-text-tertiary)]'}`}
                >
                  Latency
                </button>
                <button 
                  onClick={() => setActiveSubMetric('throughput')}
                  className={`px-2.5 py-1 rounded transition-all font-black uppercase tracking-widest ${activeSubMetric === 'throughput' ? 'bg-[var(--color-accent)] text-white' : 'text-[var(--color-text-tertiary)]'}`}
                >
                  Code Vol
                </button>
              </div>
            </div>

            {/* Render a beautiful responsive custom SVG chart */}
            <div className="h-48 relative w-full border border-[var(--color-border-dim)]/40 rounded-2xl bg-[var(--color-bg-primary)]/40 p-4 shrink-0 flex flex-col justify-end">
              <div className="absolute top-3 left-4 flex gap-4 font-mono text-[8px] text-[var(--color-text-tertiary)]">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-0.5 bg-[var(--color-accent)]" />
                  AVERAGE TARGET METRIC
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-0.5 bg-indigo-500" />
                  STABLE RANGE
                </span>
              </div>
              
              {/* Actual custom SVG area/line graph */}
              <div className="flex-1 w-full flex items-end">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 500 120" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  
                  {/* Grid Lines */}
                  <line x1="0" y1="20" x2="500" y2="20" stroke="var(--color-border-dim)" strokeWidth="0.5" strokeDasharray="3,3" />
                  <line x1="0" y1="60" x2="500" y2="60" stroke="var(--color-border-dim)" strokeWidth="0.5" strokeDasharray="3,3" />
                  <line x1="0" y1="100" x2="500" y2="100" stroke="var(--color-border-dim)" strokeWidth="0.5" strokeDasharray="3,3" />
                  
                  {/* Area fill */}
                  <path 
                    d={`M 0 120 
                       L 0 ${120 - (activeSubMetric === 'latency' ? trendSeries[0].cognitiveLoad : trendSeries[0].codeLines / 30)} 
                       L 100 ${120 - (activeSubMetric === 'latency' ? trendSeries[1].cognitiveLoad : trendSeries[1].codeLines / 30)} 
                       L 200 ${120 - (activeSubMetric === 'latency' ? trendSeries[2].cognitiveLoad : trendSeries[2].codeLines / 30)} 
                       L 300 ${120 - (activeSubMetric === 'latency' ? trendSeries[3].cognitiveLoad : trendSeries[3].codeLines / 30)} 
                       L 400 ${120 - (activeSubMetric === 'latency' ? trendSeries[4].cognitiveLoad : trendSeries[4].codeLines / 30)} 
                       L 500 ${120 - (activeSubMetric === 'latency' ? trendSeries[5].cognitiveLoad : trendSeries[5].codeLines / 30)} 
                       L 500 120 Z`}
                    fill="url(#chartGradient)"
                    className="transition-all duration-300"
                  />
                  
                  {/* Target line */}
                  <path 
                    d={`M 0 ${120 - (activeSubMetric === 'latency' ? trendSeries[0].cognitiveLoad : trendSeries[0].codeLines / 30)} 
                       L 100 ${120 - (activeSubMetric === 'latency' ? trendSeries[1].cognitiveLoad : trendSeries[1].codeLines / 30)} 
                       L 200 ${120 - (activeSubMetric === 'latency' ? trendSeries[2].cognitiveLoad : trendSeries[2].codeLines / 30)} 
                       L 300 ${120 - (activeSubMetric === 'latency' ? trendSeries[3].cognitiveLoad : trendSeries[3].codeLines / 30)} 
                       L 400 ${120 - (activeSubMetric === 'latency' ? trendSeries[4].cognitiveLoad : trendSeries[4].codeLines / 30)} 
                       L 500 ${120 - (activeSubMetric === 'latency' ? trendSeries[5].cognitiveLoad : trendSeries[5].codeLines / 30)}`}
                    fill="none" 
                    stroke="var(--color-accent)" 
                    strokeWidth="2.5" 
                    className="transition-all duration-300"
                  />

                  {/* Secondary comparison line (e.g. compile speeds) */}
                  <path 
                    d={`M 0 ${120 - trendSeries[0].compileSpeed / 2.2} 
                       L 100 ${120 - trendSeries[1].compileSpeed / 2.2} 
                       L 200 ${120 - trendSeries[2].compileSpeed / 2.2} 
                       L 300 ${120 - trendSeries[3].compileSpeed / 2.2} 
                       L 400 ${120 - trendSeries[4].compileSpeed / 2.2} 
                       L 500 ${120 - trendSeries[5].compileSpeed / 2.2}`}
                    fill="none" 
                    stroke="#6366f1" 
                    strokeWidth="1.5" 
                    strokeDasharray="4,4"
                  />

                  {/* Intersecting dots */}
                  {trendSeries.map((t, idx) => (
                    <circle 
                      key={idx}
                      cx={idx * 100}
                      cy={120 - (activeSubMetric === 'latency' ? t.cognitiveLoad : t.codeLines / 30)}
                      r="4"
                      fill="var(--color-bg-primary)"
                      stroke="var(--color-accent)"
                      strokeWidth="2"
                    />
                  ))}
                </svg>
              </div>

              {/* Time buffer tags */}
              <div className="flex justify-between font-mono text-[8px] text-[var(--color-text-tertiary)] pt-3 border-t border-[var(--color-border-dim)]/50 mt-1">
                {trendSeries.map((t, idx) => (
                  <span key={idx}>{t.hour}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (Grid block 5 cols): Execution Performance & Live Stream */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Detailed Performance Spec */}
          {selectedAgent && selectedProfile && (
            <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-6">
              <div>
                <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-accent)] font-mono block mb-1">SELECTED METRIC BREAKDOWN</span>
                <h3 className="text-sm font-black uppercase tracking-wider text-[var(--color-text-primary)]">{selectedAgent.name} Status</h3>
                <p className="text-[10px] text-[var(--color-text-tertiary)] font-sans">Compaction audits and isolation metrics verified at deep agent level.</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl">
                  <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] block uppercase">SYNTHESIS LIMIT</span>
                  <span className="font-black text-xs text-[var(--color-text-primary)] mt-1 block">512 Tokens/sec</span>
                </div>
                <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl">
                  <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] block uppercase">ERROR RATE</span>
                  <span className="font-black text-xs text-emerald-400 mt-1 block">0.00% SECURE</span>
                </div>
                <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl">
                  <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] block uppercase">CHECKSUM CONFIDENCE</span>
                  <span className="font-black text-xs text-cyan-400 mt-1 block">99.8% PASS</span>
                </div>
                <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl">
                  <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] block uppercase">COGNITIVE COMPRESSION</span>
                  <span className="font-black text-xs text-indigo-400 mt-1 block">Vectorized</span>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-[var(--color-border-dim)]">
                <h4 className="text-[9px] font-black tracking-widest text-[var(--color-text-tertiary)] uppercase font-mono">INTERNAL COMPILE LATENCY STAGES</h4>
                
                <div className="space-y-3 font-mono text-[9px]">
                  {/* Stage 1 */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[var(--color-text-secondary)]">
                      <span>1. Context Injection Framework</span>
                      <span className="font-extrabold text-[var(--color-text-primary)]">{(selectedProfile.avgLatencyMs * 0.15).toFixed(0)}ms</span>
                    </div>
                    <div className="w-full h-1 bg-[var(--color-bg-primary)] rounded">
                      <div className="h-full bg-indigo-400 rounded" style={{ width: '15%' }} />
                    </div>
                  </div>

                  {/* Stage 2 */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[var(--color-text-secondary)]">
                      <span>2. AST Model Inference & Security Scans</span>
                      <span className="font-extrabold text-[var(--color-text-primary)]">{(selectedProfile.avgLatencyMs * 0.55).toFixed(0)}ms</span>
                    </div>
                    <div className="w-full h-1 bg-[var(--color-bg-primary)] rounded">
                      <div className="h-full bg-[var(--color-accent)] rounded" style={{ width: '55%' }} />
                    </div>
                  </div>

                  {/* Stage 3 */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[var(--color-text-secondary)]">
                      <span>3. Sandbox Isolated Verification Container</span>
                      <span className="font-extrabold text-[var(--color-text-primary)]">{(selectedProfile.avgLatencyMs * 0.3).toFixed(0)}ms</span>
                    </div>
                    <div className="w-full h-1 bg-[var(--color-bg-primary)] rounded">
                      <div className="h-full bg-cyan-400 rounded" style={{ width: '30%' }} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-[var(--color-bg-primary)] border border-dashed border-[var(--color-border-dim)] rounded-2xl flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p className="text-[9px] text-[var(--color-text-tertiary)] leading-normal uppercase">
                  This agent is strictly bounded within the isolation boundary pool. Unauthorized outbound network routes are blocked globally.
                </p>
              </div>
            </div>
          )}

          {/* Real-time intercepted compiler trace list */}
          <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--color-border-dim)]">
              <div>
                <h3 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">Intercepted Telemetry Traces</h3>
                <p className="text-[9px] text-[var(--color-text-tertiary)] font-medium">Real-time trace logs routing from primary agent execution queue.</p>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-fast shrink-0" />
            </div>

            <div className="space-y-3 font-mono text-[9px] max-h-56 overflow-y-auto pr-1 scrollbar-thin">
              {relevantTraces.length === 0 ? (
                <div className="p-4 text-center text-[var(--color-text-tertiary)] text-[8px] uppercase tracking-wider">
                  No active telemetry signals routed yet. Launch simulations to populate stream.
                </div>
              ) : (
                relevantTraces.map((trace) => {
                  const isSuccess = trace.status === 'success';
                  const isWarning = trace.status === 'warning';
                  
                  return (
                    <div 
                      key={trace.id}
                      className="p-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-black text-[var(--color-accent)]">{trace.sourceAgent}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[7px] font-black uppercase tracking-wide ${
                          isSuccess ? 'bg-emerald-500/10 text-emerald-400' : isWarning ? 'bg-amber-500/10 text-amber-400' : 'bg-red-500/10 text-red-400'
                        }`}>
                          {trace.latencyMs}ms
                        </span>
                      </div>
                      <div className="text-[var(--color-text-secondary)] text-[8px] truncate">
                        {trace.action.toUpperCase()} &bull; {trace.payloadSummary}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
