import React, { useState } from 'react';
import { useAutonomousExecution } from '../runtime/model-routing/AutonomousExecutionProvider';
import { useRuntimeVisibility } from '../runtime/model-routing/contextGovernance';
import { 
  Activity, Play, Shield, ShieldAlert, BadgeInfo, CheckCircle, 
  Trash2, Layers, AlertCircle, Sparkles, Sliders, RefreshCw, BarChart2, ShieldCheck, Clock
} from 'lucide-react';
import { DetectionAnomaly } from '../services/operationalDetection/types';

export const OperationalAlertCenter: React.FC = () => {
  const { 
    detections, 
    health, 
    ignoreDetection,
    activeLock,
    sseStatus,
    fetchState
  } = useAutonomousExecution();

  const { config: { activeRole } } = useRuntimeVisibility();
  
  // Selected anomaly for detail drilldown
  const [selectedAnomalyId, setSelectedAnomalyId] = useState<string | null>(null);
  const [historyTab, setHistoryTab] = useState<'active' | 'ignored' | 'trends'>('active');

  // Filter based on user profile permission constraints
  // Public Users/Developer see local only; Admins see system wide
  const isAdmin = activeRole === 'admin' || activeRole === 'super_admin';
  
  const filteredDetections = detections.filter(anomaly => {
    if (!isAdmin && !anomaly.isWorkspaceLocal) return false;
    return true;
  });

  const activeDetections = filteredDetections.filter(d => !d.ignored);
  const ignoredDetections = filteredDetections.filter(d => d.ignored);

  const selectedAnomaly = detections.find(d => d.id === selectedAnomalyId);

  // Auto select first active item
  if (!selectedAnomalyId && activeDetections.length > 0) {
    setSelectedAnomalyId(activeDetections[0].id);
  }

  return (
    <div className="space-y-6 text-left">
      
      {/* SECTION 1: HIGH DENSITY METRIC GAUGES - WORKSPACE health SCORING */}
      <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--color-border-dim)]/40 pb-3">
          <div className="space-y-0.5">
            <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest block">
              Workspace Operational Integrity Score
            </span>
            <h3 className="text-sm font-black text-[var(--color-text-primary)] uppercase flex items-center gap-1.5 matches-tab">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Platform Perception Evaluation
            </h3>
          </div>

          <div className="flex items-baseline gap-1 bg-black/15 px-3 py-1.5 rounded-xl border border-[var(--color-border-dim)]/40 shadow-inner">
            <span className="text-lg font-black font-mono text-indigo-500 dark:text-indigo-400">
              {health.overallScore}
            </span>
            <span className="text-[8px] font-black text-[var(--color-text-tertiary)] uppercase font-mono">% Health</span>
          </div>
        </div>

        {/* Dynamic Metric Bars */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 pt-1">
          {[
            { label: 'Runtime Stability', val: health.runtimeStability, color: 'from-blue-500 to-indigo-500' },
            { label: 'Memory Governance', val: health.memoryGovernance, color: 'from-amber-500 to-yellow-500' },
            { label: 'Orchestration Consistency', val: health.orchestrationConsistency, color: 'from-purple-500 to-indigo-600' },
            { label: 'Dependency Integrity', val: health.dependencyHealth, color: 'from-emerald-500 to-teal-500' },
            { label: 'Websocket Stability', val: health.websocketStability, color: 'from-cyan-500 to-blue-500' },
            { label: 'Resource Cleanup Debt', val: health.cleanupDebt, color: 'from-pink-500 to-rose-500', isDebt: true },
            { label: 'Preview Stability', val: health.previewStability, color: 'from-emerald-500 to-sky-500' },
            { label: 'Execution Reliability', val: health.executionReliability, color: 'from-indigo-400 to-blue-600' }
          ].map((metric, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex justify-between items-center text-[8.5px] font-semibold text-[var(--color-text-secondary)] uppercase">
                <span>{metric.label}</span>
                <span className="font-mono font-black">
                  {metric.isDebt ? `${metric.val}% Debt` : `${metric.val}%`}
                </span>
              </div>
              <div className="h-1.5 w-full bg-slate-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                <div 
                  className={`h-full bg-gradient-to-r ${metric.color} transition-all duration-500`}
                  style={{ width: `${metric.isDebt ? 100 - metric.val : metric.val}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2: INTERACTIVE HISTORICAL LEDGER / LIST VIEW */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 min-h-[300px]">
        
        {/* Left Side: Navigation list of anomalies */}
        <div className="md:col-span-5 space-y-3 flex flex-col">
          <div className="flex items-center justify-between border-b border-[var(--color-border-dim)]/40 pb-2.5">
            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">
              Anomalies Ledger ({activeDetections.length})
            </span>

            <div className="flex gap-1">
              <button 
                onClick={() => setHistoryTab('active')}
                className={`px-2 py-0.5 rounded text-[8px] font-black uppercase transition-all ${
                  historyTab === 'active' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/30' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                Active
              </button>
              <button 
                onClick={() => setHistoryTab('ignored')}
                className={`px-2 py-0.5 rounded text-[8px] font-black uppercase transition-all ${
                  historyTab === 'ignored' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/30' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                Ignored ({ignoredDetections.length})
              </button>
            </div>
          </div>

          <div className="space-y-2 max-h-[320px] overflow-y-auto custom-scrollbar flex-1 pr-1">
            {historyTab === 'active' && activeDetections.length === 0 && (
              <div className="p-8 text-center text-[10px] text-[var(--color-text-tertiary)] bg-[var(--color-bg-secondary)] border border-dashed border-[var(--color-border-dim)] rounded-xl flex flex-col justify-center items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-500 animate-bounce" />
                <span className="font-extrabold uppercase text-[9px] text-[var(--color-text-primary)]">System State Prised</span>
                <span className="leading-relaxed">All observation checks reporting perfect compliance. Zero drift verified.</span>
              </div>
            )}

            {historyTab === 'ignored' && ignoredDetections.length === 0 && (
              <div className="p-8 text-center text-[9.5px] text-[var(--color-text-tertiary)] italic bg-[var(--color-bg-secondary)] rounded-xl">
                No alerts currently temporary postponed.
              </div>
            )}

            {historyTab === 'active' && activeDetections.map((anomaly) => (
              <div 
                key={anomaly.id}
                onClick={() => setSelectedAnomalyId(anomaly.id)}
                className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                  selectedAnomalyId === anomaly.id 
                    ? 'bg-indigo-500/10 border-indigo-500/30 shadow-inner scale-[0.99]' 
                    : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)] hover:bg-neutral-800/15'
                }`}
              >
                <div className="flex items-center justify-between text-[8px] font-mono leading-none uppercase">
                  <span className="font-bold text-[var(--color-text-tertiary)]">{anomaly.agentName}</span>
                  <span className={`px-1 rounded-sm font-black text-[7px] ${
                    anomaly.riskLevel === 'CRITICAL' ? 'bg-red-500/20 text-red-400' :
                    anomaly.riskLevel === 'HIGH' ? 'bg-orange-500/20 text-orange-400' :
                    anomaly.riskLevel === 'MEDIUM' ? 'bg-amber-500/20 text-amber-400' :
                    'bg-blue-500/20 text-blue-400'
                  }`}>
                    {anomaly.riskLevel}
                  </span>
                </div>

                <h4 className="text-[9.5px] font-bold text-[var(--color-text-primary)] truncate mt-1.5 uppercase tracking-wide">
                  {anomaly.title}
                </h4>
                
                <div className="flex justify-between items-center text-[7.5px] font-mono text-[var(--color-text-tertiary)] uppercase mt-2 border-t border-[var(--color-border-dim)]/40 pt-1.5">
                  <span>Confidence: <strong className="text-emerald-500">{anomaly.confidenceScore}%</strong></span>
                  <span>{new Date(anomaly.timestamp).toLocaleTimeString()}</span>
                </div>
              </div>
            ))}

            {historyTab === 'ignored' && ignoredDetections.map((anomaly) => (
              <div 
                key={anomaly.id}
                onClick={() => setSelectedAnomalyId(anomaly.id)}
                className={`p-3 rounded-xl border text-left cursor-pointer opacity-60 transition-all ${
                  selectedAnomalyId === anomaly.id 
                    ? 'bg-zinc-800 border-zinc-700' 
                    : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)]'
                }`}
              >
                <div className="flex items-center justify-between text-[8px] font-mono leading-none uppercase">
                  <span>{anomaly.agentName}</span>
                  <span className="text-zinc-400">IGNORED</span>
                </div>
                <h4 className="text-[9.5px] font-bold text-[var(--color-text-primary)] truncate mt-1 text-left uppercase">
                  {anomaly.title}
                </h4>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Deep Drilldown Explanations Engine Area */}
        <div className="md:col-span-7">
          {selectedAnomaly ? (
            <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl p-5 h-full flex flex-col justify-between space-y-4">
              
              <div className="space-y-3.5 flex-1">
                <div className="flex items-center justify-between border-b border-[var(--color-border-dim)]/40 pb-3">
                  <div className="space-y-0.5">
                    <span className="text-[8px] font-mono font-bold uppercase text-[var(--color-text-tertiary)] tracking-wider">
                      Authoritative Explanation Engine
                    </span>
                    <h3 className="text-xs font-black uppercase text-[var(--color-text-primary)] tracking-tight">
                      Anomaly Diagnostics: {selectedAnomaly.title}
                    </h3>
                  </div>
                  
                  <span className={`px-2 py-0.5 rounded-full text-[8px] font-mono font-black uppercase ${
                    selectedAnomaly.severity === 'critical' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                    selectedAnomaly.severity === 'error' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' :
                    'bg-amber-500/10 text-amber-400'
                  }`}>
                    {selectedAnomaly.severity} severity
                  </span>
                </div>

                {/* Drilldown details */}
                <div className="space-y-3 text-[10px] leading-relaxed text-[var(--color-text-secondary)]">
                  <div>
                    <span className="text-[8.5px] font-mono text-zinc-500 uppercase block font-bold">What was detected:</span>
                    <p className="text-[var(--color-text-primary)] font-semibold mt-0.5">
                      {selectedAnomaly.explanation}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="p-2.5 bg-black/10 border border-[var(--color-border-dim)]/30 rounded-xl">
                      <span className="text-[7.5px] text-zinc-500 uppercase block font-bold">Why it matters</span>
                      <p className="text-[9px] font-medium leading-normal mt-0.5 text-slate-300">
                        {selectedAnomaly.whyItMatters}
                      </p>
                    </div>

                    <div className="p-2.5 bg-black/10 border border-[var(--color-border-dim)]/30 rounded-xl">
                      <span className="text-[7.5px] text-zinc-500 uppercase block font-bold">Potential impact paths</span>
                      {selectedAnomaly.potentialImpact.length > 0 ? (
                        <ul className="list-disc pl-3 text-[9px] mt-0.5 space-y-0.5 text-stone-300">
                          {selectedAnomaly.potentialImpact.map((imp, idx) => (
                            <li key={idx}>{imp}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-[9px] italic mt-0.5 text-zinc-500">No severe impacts projected.</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 border-t border-[var(--color-border-dim)]/30 pt-3 text-[8.5px] font-mono uppercase">
                    <div>
                      <span className="text-zinc-500 font-bold block">Affected coordinates</span>
                      <span className="text-[10px] text-indigo-400 font-black block mt-0.5">
                        {selectedAnomaly.affectedSystems.join(', ')}
                      </span>
                    </div>

                    <div>
                      <span className="text-zinc-500 font-bold block">False-Positive Likelihood</span>
                      <span className="text-[10px] text-rose-400 font-black block mt-0.5">
                        {selectedAnomaly.likelihoodOfFalsePositive}% Probability
                      </span>
                    </div>
                  </div>

                  <div className="p-2.5 bg-indigo-500/5 border border-indigo-500/25 rounded-xl font-mono text-[8px] leading-normal text-indigo-300 mt-2">
                    <span className="font-extrabold uppercase">Confidence Metrics Logic</span>
                    <p className="mt-0.5">{selectedAnomaly.confidenceReasoning}</p>
                  </div>
                </div>
              </div>

              {/* Action and snooze interface */}
              {!selectedAnomaly.ignored && (
                <div className="pt-4 border-t border-[var(--color-border-dim)]/40 flex gap-3">
                  <button 
                    onClick={() => ignoreDetection(selectedAnomaly.id)}
                    className="flex-1 py-2 bg-gradient-to-r from-zinc-800 to-zinc-900 border border-zinc-700 hover:brightness-110 text-amber-500 font-black text-[9px] uppercase rounded-xl shadow cursor-pointer transition-all active:scale-95 text-center"
                  >
                    Postpone / Ignore Temporarily
                  </button>
                </div>
              )}

            </div>
          ) : (
            <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl p-5 h-full flex flex-col justify-center items-center text-center text-[10px] text-[var(--color-text-tertiary)]">
              <Activity className="w-8 h-8 text-indigo-400 animate-pulse mb-2" />
              <span>Select an item from the anomalies matrix to load deep diagnostics explanation metrics.</span>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
