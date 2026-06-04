import React, { useState } from 'react';
import { 
  GitCommit, ArrowRight, Zap, Database, 
  Layers, Terminal, HelpCircle, AlertCircle, 
  Cpu, Link, Play, RefreshCw, Layers2, ShieldCheck, CheckCircle
} from 'lucide-react';
import { DetectedComponent } from './ComponentDetection';

export interface RuntimeTargetMapping {
  componentId: string;
  sourceName: string;
  componentType: string;
  targetRuntime: 'Navigation Runtime' | 'Metrics Engine' | 'Data Runtime' | 'Workflow Triggers' | 'Notification Layer' | 'Offline Cache Engine';
  connectionStatus: 'connected' | 'idle' | 'warning';
  dataSource?: string;
  eventsTriggered?: string[];
}

interface RuntimeMapperProps {
  components: DetectedComponent[];
  mappings: RuntimeTargetMapping[];
  onUpdateMapping: (componentId: string, updates: Partial<RuntimeTargetMapping>) => void;
  selectedComponentId: string | null;
}

export const RuntimeMapper: React.FC<RuntimeMapperProps> = ({
  components,
  mappings,
  onUpdateMapping,
  selectedComponentId
}) => {
  const [hoveredMappingId, setHoveredMappingId] = useState<string | null>(null);

  const runtimeEngines = [
    { id: 'Navigation Runtime', name: 'Navigation Runtime', desc: 'SaaS Navigation & dynamic micro-frontends routing', icon: Layers, tech: 'Single-spa Router' },
    { id: 'Metrics Engine', name: 'Metrics Engine', desc: 'Secure asynchronous telemetry aggregation', icon: Zap, tech: 'D3 Core & Redux' },
    { id: 'Data Runtime', name: 'Data Runtime', desc: 'Local IndexedDB metadata mirror sync system', icon: Database, tech: 'Persistence ORM' },
    { id: 'Workflow Triggers', name: 'Workflow Triggers', desc: 'State machine orchestrator representing operations actions', icon: Cpu, tech: 'XState Engine' },
    { id: 'Notification Layer', name: 'Notification/Automation Layer', desc: 'Dynamic alert routing & team notifications handler', icon: AlertCircle, tech: 'WebSocket Conduit' }
  ];

  const handleTargetChange = (compId: string, targetValue: any) => {
    onUpdateMapping(compId, { targetRuntime: targetValue, connectionStatus: 'connected' });
  };

  return (
    <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl overflow-hidden flex flex-col h-full text-left">
      <div className="px-4.5 py-3 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link className="w-4 h-4 text-purple-500 animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">
            Design-to-Runtime Blueprint Architecture
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[7.5px] px-2 py-0.5 rounded font-black bg-purple-500/10 text-purple-400 border border-purple-500/20 uppercase tracking-widest">
            VISUAL SYNTHESIS RUNTIME
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-y-auto custom-scrollbar">
        {/* Left Side: Component Nodes */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Visual Interface Nodes</span>
            <span className="text-[7.5px] font-mono font-bold text-gray-400 uppercase">Input Elements</span>
          </div>

          <div className="space-y-2.5">
            {mappings.map(map => {
              const comp = components.find(c => c.id === map.componentId);
              const isSelected = selectedComponentId === map.componentId;
              const isHovered = hoveredMappingId === map.componentId;

              return (
                <div 
                  key={map.componentId}
                  onMouseEnter={() => setHoveredMappingId(map.componentId)}
                  onMouseLeave={() => setHoveredMappingId(null)}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    isSelected ? 'bg-amber-500/5 border-amber-500/40 shadow-sm' :
                    isHovered ? 'bg-[var(--color-bg-secondary)] border-[var(--color-border-strong)]' :
                    'bg-[var(--color-bg-secondary)]/40 border-[var(--color-border-dim)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-black uppercase text-[var(--color-text-primary)]">{map.sourceName}</span>
                        <span className="text-[7px] font-mono px-1 py-0.2 rounded bg-sky-500/10 text-sky-400 uppercase font-black">{map.componentType}</span>
                      </div>
                      <p className="text-[8.5px] font-bold text-[var(--color-text-tertiary)] uppercase mt-0.5">
                        Inferred Potential: {comp?.interactionPotential || 'Dynamic State Binding'}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase">To:</span>
                      <select 
                        value={map.targetRuntime}
                        onChange={(e) => handleTargetChange(map.componentId, e.target.value)}
                        className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] text-[9px] font-bold uppercase rounded px-2 py-0.5 text-[var(--color-text-primary)] select-none cursor-pointer focus:ring-0"
                      >
                        {runtimeEngines.map(eng => (
                          <option key={eng.id} value={eng.id}>{eng.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Inner properties section */}
                  {isSelected && (
                    <div className="mt-3 pt-2.5 border-t border-[var(--color-border-dim)] space-y-2 text-[8.5px] uppercase font-bold text-[var(--color-text-secondary)]">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[8px] font-mono text-[var(--color-text-tertiary)]">Connection Strategy:</span>
                        <input 
                          type="text" 
                          value={map.dataSource || ''} 
                          onChange={(e) => onUpdateMapping(map.componentId, { dataSource: e.target.value })}
                          placeholder="e.g. database.accounts"
                          className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] text-[8.5px] p-1 rounded w-[150px] uppercase font-mono"
                        />
                      </div>
                      <div className="flex items-start justify-between gap-4 pt-1">
                        <span className="text-[8px] font-mono text-[var(--color-text-tertiary)]">Orchestrations:</span>
                        <div className="flex gap-1.5 flex-wrap justify-end max-w-[180px]">
                          {(map.eventsTriggered || ['onActionTrigger']).map((evt, idx) => (
                            <span key={idx} className="bg-purple-500/10 border border-purple-500/20 text-[7px] font-mono px-1.5 py-0.5 rounded text-purple-400">
                              {evt}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Connection cable indicator */}
                  <div className="mt-2.5 flex items-center gap-1.5 text-[7.5px] font-semibold text-[var(--color-text-tertiary)] border-t border-dashed border-[var(--color-border-dim)]/50 pt-2 font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse shrink-0" />
                    <span>Signal conduit active &gt; mapped to [{map.targetRuntime}]</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Runtime Target Engines */}
        <div className="space-y-3.5 border-t lg:border-t-0 lg:border-l border-[var(--color-border-dim)] lg:pl-6 pt-5 lg:pt-0">
          <div className="flex items-center justify-between">
            <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Active Runtime Platform Services</span>
            <span className="text-[7.5px] font-mono font-bold text-gray-400 uppercase">Orchestration Receivers</span>
          </div>

          <div className="space-y-3">
            {runtimeEngines.map(eng => {
              // Count connected sources
              const connections = mappings.filter(m => m.targetRuntime === eng.id);
              const Icon = eng.icon;

              return (
                <div key={eng.id} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] container-box text-[var(--color-text-secondary)] mt-0.5 shrink-0">
                    <Icon className="w-4 h-4 text-purple-500" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <h5 className="text-[10px] font-black uppercase text-[var(--color-text-primary)]">{eng.name}</h5>
                      <span className="text-[7.5px] font-mono font-bold text-purple-400 uppercase bg-purple-500/5 px-1.5 py-0.5 rounded border border-purple-500/10">
                        {eng.tech}
                      </span>
                    </div>
                    <p className="text-[9.5px] font-medium text-[var(--color-text-tertiary)] uppercase leading-relaxed">
                      {eng.desc}
                    </p>
                    <div className="flex items-center justify-between pt-1 font-mono text-[7.5px]">
                      <span className="text-[var(--color-text-tertiary)] uppercase font-semibold">Connections: {connections.length} Mapped</span>
                      {connections.length > 0 && (
                        <span className="text-emerald-500 flex items-center gap-1 font-bold">
                          <ShieldCheck className="w-2.5 h-2.5" /> Dynamic Bridge Active
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
