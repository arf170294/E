import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Cpu, 
  Terminal, 
  Zap, 
  RefreshCw, 
  Sliders, 
  ShieldCheck, 
  Server, 
  Share2, 
  Eye, 
  CheckCircle,
  Database,
  Unplug,
  HardDrive,
  Heart
} from 'lucide-react';
import { RuntimeTelemetrySystem, TelemetryTrace } from '../../runtime/telemetry/runtimeTelemetry';
import { RuntimeDebuggingSystem, DebugStep } from '../../runtime/debugging/runtimeDebugging';
import { ConnectorObservabilitySystem, ConnectorHealthSpec } from '../../connectors/connectorObservability';
import { PerformanceOptimisationSystem, CacheRegion, ConcurrencyMetrics } from '../../runtime/performance/performanceOptimization';
import { AgentDiagnosticsRegistry, AgentDiagnosticReport } from '../../agents/diagnostics/agentDiagnostics';

export const RuntimeTelemetryObservabilityDashboard: React.FC = () => {
  const telemetrySystem = RuntimeTelemetrySystem.getInstance();
  const debuggingSystem = RuntimeDebuggingSystem.getInstance();
  const connectorObs = ConnectorObservabilitySystem.getInstance();
  const perfSystem = PerformanceOptimisationSystem.getInstance();
  const agentDiag = AgentDiagnosticsRegistry.getInstance();

  // State
  const [traces, setTraces] = useState<TelemetryTrace[]>([]);
  const [eventLogs, setEventLogs] = useState<string[]>([]);
  
  const [debugSteps, setDebugSteps] = useState<DebugStep[]>([]);
  const [debuggerLogs, setDebuggerLogs] = useState<string[]>([]);

  const [connectors, setConnectors] = useState<ConnectorHealthSpec[]>([]);
  const [cacheRegions, setCacheRegions] = useState<CacheRegion[]>([]);
  const [concurrency, setConcurrency] = useState<ConcurrencyMetrics>(perfSystem.getConcurrency());

  const [diagReports, setDiagReports] = useState<AgentDiagnosticReport[]>([]);

  // Selected details
  const [selectedTrace, setSelectedTrace] = useState<TelemetryTrace | null>(null);
  const [activeWorkerSlider, setActiveWorkerSlider] = useState<number>(concurrency.activeThreads);

  const triggerSync = () => {
    setTraces([...telemetrySystem.getTraces()]);
    setEventLogs([...telemetrySystem.getEventLogs()]);
    setDebugSteps([...debuggingSystem.getSteps()]);
    setDebuggerLogs([...debuggingSystem.getLogs()]);
    setConnectors([...connectorObs.getHealths()]);
    setCacheRegions([...perfSystem.getCacheRegions()]);
    setConcurrency(perfSystem.getConcurrency());
    setDiagReports([...agentDiag.getReports()]);
  };

  useEffect(() => {
    triggerSync();
  }, []);

  const handleRenewToken = (id: string) => {
    connectorObs.renewConnectorToken(id);
    debuggingSystem.logDebugMessage(`Token for connector '${id}' renewed successfully by administrator.`);
    triggerSync();
  };

  const handleTuneConcurrency = (val: number) => {
    perfSystem.tuneConcurrency(val);
    setActiveWorkerSlider(val);
    debuggingSystem.logDebugMessage(`Tuned concurrency limits to ${val} active operational worker threads.`);
    triggerSync();
  };

  const handleClearCacheEviction = (name: string) => {
    perfSystem.clearEvictions(name);
    debuggingSystem.logDebugMessage(`Purged cache eviction entries on region: '${name}'.`);
    triggerSync();
  };

  const handleDiagnosticsReplay = (agentName: string) => {
    agentDiag.triggerDiagnosticsReplay(agentName);
    debuggingSystem.logDebugMessage(`Re-triggered diagnostic replay on '${agentName}'. Heap garbage collected.`);
    triggerSync();
  };

  const handleRunSimulationMock = () => {
    telemetrySystem.logTrace({
      sourceAgent: 'ValidationAgent',
      targetId: 'conn-stripe',
      action: 'simulateTransactionMock',
      latencyMs: Math.round(Math.random() * 200 + 40),
      status: Math.random() > 0.82 ? 'warning' : 'success',
      payloadSummary: 'Transaction simulation processed with dynamic verification credentials.'
    });
    triggerSync();
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* 1. Header Control */}
      <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-slate-900 text-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Activity className="w-4 h-4 text-purple-400 animate-pulse" /> Observable Telemetry & Diagnostics Control Room
          </h3>
          <p className="text-xs text-slate-400 max-w-3xl">
            Live infrastructure observatory. Inspect API integration latency, view micro-agent memory usage, trigger diagnostics replays, clear cache evictions, and intercept sandbox execution traces.
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button 
            onClick={handleRunSimulationMock}
            className="text-[9.5px] font-black uppercase tracking-wider px-3.5 py-1.5 border border-purple-500/20 bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 rounded-lg transition-all"
          >
            Trigger Simulation trace
          </button>
          <button 
            onClick={() => {
              telemetrySystem.clear();
              debuggingSystem.clear();
              triggerSync();
            }}
            className="text-[9.5px] font-black uppercase tracking-wider px-3.5 py-1.5 border border-[var(--color-border-dim)] hover:bg-slate-800 text-slate-400 rounded-lg transition-all"
          >
            Clear logs
          </button>
        </div>
      </div>

      {/* 2. Visual Orchestration Pipeline Map */}
      <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2 flex items-center gap-2">
          <Share2 className="w-4 h-4 text-purple-400" /> Active Orchestration Workflow Pipeline Topology
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-center text-[10px]">
          {[
            { tag: '01', name: 'Detect', desc: 'Anomaly Monitoring' },
            { tag: '02', name: 'Simulate', desc: 'Pre-flight Check' },
            { tag: '03', name: 'Validate', desc: 'Compliance Check' },
            { tag: '04', name: 'Review', desc: 'Human Approver' },
            { tag: '05', name: 'Sandbox', desc: 'Isolated Test' },
            { tag: '06', name: 'Approve', desc: 'Security Release' },
            { tag: '07', name: 'Deploy', desc: 'Container Ship' }
          ].map((stage, idx) => (
            <div key={stage.tag} className="p-3 rounded-lg border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] flex flex-col justify-between items-center space-y-2 relative">
              <span className="text-[7.5px] font-extrabold text-purple-400 font-mono bg-purple-500/10 px-1.5 rounded-full">
                {stage.tag}
              </span>
              <strong className="text-white block uppercase tracking-tight">{stage.name}</strong>
              <p className="text-[7.5px] uppercase text-slate-500 leading-none">{stage.desc}</p>
              {idx < 6 && (
                <div className="hidden lg:block absolute -right-2 top-11 transform -translate-y-1/2 text-purple-500/40 text-xs font-black font-mono">
                  →
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 3. Primary Grid of Metrics: Telemetry Traces vs Agent Diagnostics */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Left Side: System Traces & Intercepted Payloads (7 cols) */}
        <div className="xl:col-span-7 space-y-6">
          
          {/* Telemetry Traces List */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2 flex items-center gap-2">
              <Zap className="w-4 h-4 text-purple-400" /> Active Runtime Telemetry & Latency Traces
            </h4>

            <p className="text-[10px] text-[var(--color-text-secondary)] uppercase">
              Intercepted communication requests completed between agents and target integration endpoints. Click any trace to view metadata.
            </p>

            <div className="space-y-2.5 max-h-[240px] overflow-y-auto pr-1 no-scrollbar">
              {traces.map(tr => (
                <div 
                  key={tr.id}
                  onClick={() => setSelectedTrace(tr)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    selectedTrace?.id === tr.id 
                      ? 'border-purple-500 bg-purple-500/5' 
                      : 'border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] hover:border-[var(--color-border-strong)]'
                  }`}
                >
                  <div className="flex justify-between items-center text-[8.5px] uppercase font-bold text-slate-500 border-b border-[var(--color-border-dim)] pb-1 mb-1.5">
                    <div className="flex items-center gap-1">
                      <span className="text-white font-black">{tr.sourceAgent}</span>
                      <span>→</span>
                      <span className="text-purple-400 font-extrabold">{tr.targetId}</span>
                    </div>
                    <span>{new Date(tr.timestamp).toLocaleTimeString()}</span>
                  </div>

                  <div className="flex justify-between items-start text-[10px]">
                    <span className="text-slate-200 uppercase font-black">{tr.action}</span>
                    <span className={`px-1.5 py-0.2 rounded border text-[8px] font-bold ${
                      tr.status === 'success' 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                        : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                    }`}>
                      {tr.latencyMs}ms | {tr.status.toUpperCase()}
                    </span>
                  </div>

                  <p className="text-[9.5px] text-[var(--color-text-secondary)] uppercase leading-normal mt-1.5">
                    {tr.payloadSummary}
                  </p>
                </div>
              ))}
            </div>

            {/* Trace payload detail inspector */}
            {selectedTrace && (
              <div className="p-3.5 rounded-xl bg-slate-900 border border-purple-500/25 space-y-2.5 text-[9.5px]">
                <div className="flex justify-between items-center text-[8px] text-slate-500 uppercase font-extrabold">
                  <span>Trace Metadata Payload Detail</span>
                  <button onClick={() => setSelectedTrace(null)} className="text-slate-400 hover:text-white uppercase font-bold">Close</button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-slate-500 block">UUID IDENTIFIER:</span>
                    <span className="text-slate-200 font-mono text-[9px]">{selectedTrace.id}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">ORIGIN ACTOR:</span>
                    <span className="text-slate-200 uppercase font-bold">{selectedTrace.sourceAgent}</span>
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 block">DEBUG HOOK ACTIONS:</span>
                  <p className="text-slate-300 uppercase leading-relaxed font-mono">
                    {selectedTrace.payloadSummary}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Connectors Health panel */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2 flex items-center gap-2">
              <Unplug className="w-4 h-4 text-purple-400" /> API Connector Observability & Retries Analysis
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {connectors.map(c => (
                <div key={c.id} className="p-3 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] flex flex-col justify-between space-y-3">
                  <div className="space-y-1">
                    <strong className="text-[11.5px] uppercase font-black text-slate-100 block max-w-full truncate">{c.name}</strong>
                    <div className="flex justify-between text-[8px] uppercase text-slate-500 font-bold">
                      <span>Uptime: {c.uptimeFactor}%</span>
                      <span className={`font-mono ${c.authStatus === 'active' ? 'text-emerald-400' : 'text-rose-500 font-black animate-pulse'}`}>
                        {c.authStatus.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  <div className="text-[10px] space-y-1 border-t border-[var(--color-border-dim)] pt-2 uppercase">
                    <div className="flex justify-between text-slate-400">
                      <span>Latency:</span>
                      <span className="font-extrabold text-white">{c.averageResponseMs}ms</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Retries:</span>
                      <span className="font-extrabold text-amber-500">{c.retryAttemptsCount}</span>
                    </div>
                  </div>

                  {c.authStatus === 'expired' && (
                    <button 
                      onClick={() => handleRenewToken(c.id)}
                      className="w-full py-1 bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 border border-rose-500/25 rounded text-[8.5px] font-bold uppercase tracking-wider transition-all"
                    >
                      Renew Token (Manual Fix)
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Diagnostics, Performance Caching & Live Logs (5 cols) */}
        <div className="xl:col-span-5 space-y-6">
          
          {/* Agent diagnostics health */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] border-b border(--color-border-dim) pb-2 flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-purple-400" /> Autonomous Agent Diagnostics & Memory Inspection
            </h4>

            <div className="space-y-3">
              {diagReports.map(diag => (
                <div key={diag.agentName} className="p-3 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] space-y-2 text-[10px]">
                  <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-1">
                    <strong className="text-slate-100 uppercase font-black">{diag.agentName}</strong>
                    <span className={`px-1.5 rounded text-[8px] font-bold uppercase ${
                      diag.status === 'healthy' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                    }`}>
                      {diag.status.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[8.5px] text-[var(--color-text-secondary)] uppercase">
                    <div>Heap Allocated: {(diag.heapUsedKb / 1024).toFixed(1)}MB</div>
                    <div>Coordination Success: {diag.coordinationSuccessRatePercent}%</div>
                  </div>

                  {diag.criticalIncidentLogs.length > 0 && (
                    <div className="p-1.5 bg-slate-900 border border-slate-800 rounded text-[8px] text-slate-400 leading-normal uppercase">
                      {diag.criticalIncidentLogs[0]}
                    </div>
                  )}

                  <button 
                    onClick={() => handleDiagnosticsReplay(diag.agentName)}
                    className="w-full py-1 bg-purple-600/10 hover:bg-purple-600/20 text-purple-400 rounded text-[8px] font-bold uppercase transition-all"
                  >
                    Trigger Diagnostic Replay (Clean up Heap)
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Caching & Concurrency Optimizations Foundations */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2 flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-purple-400" /> Performance Optimiser & Cache Control Room
            </h4>

            <div className="space-y-3">
              
              {/* slider for concurrent threads */}
              <div className="p-3 rounded bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] space-y-2 text-[10px]">
                <div className="flex justify-between font-black uppercase">
                  <span>Active Concurrency Queue Threads</span>
                  <span className="text-purple-400">{concurrency.activeThreads} workers</span>
                </div>
                <input 
                  type="range" 
                  min="2" 
                  max="32" 
                  value={activeWorkerSlider}
                  onChange={(e) => handleTuneConcurrency(parseInt(e.target.value))}
                  className="w-full accent-purple-500 bg-slate-900"
                />
                <div className="flex justify-between text-[7.5px] text-slate-500 uppercase">
                  <span>Lower resource limit</span>
                  <span>Average queue wait: {concurrency.averageQueueWaitMs}ms</span>
                </div>
              </div>

              {/* Cache Region stats */}
              <div className="space-y-2">
                <span className="text-[9px] uppercase font-bold text-slate-400 block">Cache Regions Stats</span>
                {cacheRegions.map(reg => (
                  <div key={reg.name} className="p-2.5 rounded bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[9.5px] uppercase flex justify-between items-center">
                    <div className="space-y-0.5 max-w-[70%]">
                      <strong className="text-slate-200 block truncate">{reg.name}</strong>
                      <span className="text-[7.5px] text-slate-500 block">Hit Ratio: {reg.hitRatioPercent}% | Capacity: {(reg.sizeBytes / 1024).toFixed(0)}KB</span>
                    </div>

                    <div className="text-right flex flex-col items-end gap-1 shrink-0">
                      <span className="text-[8px] text-amber-500 bg-amber-500/10 px-1 rounded">
                        Evictions: {reg.evictionCount}
                      </span>
                      {reg.evictionCount > 0 && (
                        <button 
                          onClick={() => handleClearCacheEviction(reg.name)}
                          className="px-1.5 py-0.5 bg-slate-900 border border-slate-850 hover:bg-slate-800 text-slate-400 text-[7px] font-bold rounded uppercase transition-all"
                        >
                          Clear evicted
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>

          {/* Debug logs inspector timeline */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2 flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-purple-400" /> Live Debugging Outputs & Signal Interceptor
            </h4>

            <div className="p-3 bg-slate-900 border border-slate-800 rounded max-h-[160px] overflow-y-auto space-y-2 pr-1 text-[9.5px] font-mono leading-relaxed uppercase select-none no-scrollbar">
              {debuggerLogs.map((log, i) => (
                <div key={i} className="text-slate-300">
                  {log}
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
