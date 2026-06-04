import React, { useState } from 'react';
import { 
  GitBranch, 
  Cpu, 
  Settings, 
  FileCode, 
  CheckCircle, 
  Workflow, 
  Users, 
  Play, 
  Pause,
  Clock,
  ShieldAlert,
  Server
} from 'lucide-react';
import { motion } from 'motion/react';

export interface TimelinePhase {
  id: string;
  name: string;
  agent: string;
  status: 'pending' | 'active' | 'completed' | 'failed';
  durationMs?: number;
  timestamp: string;
  category: 'decomposition' | 'collaboration' | 'orchestration' | 'transition' | 'artifact' | 'validation' | 'deployment';
  description: string;
  subTasks?: string[];
}

export const ExecutionTimelineVisualizer: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [isPlaying, setIsPlaying] = useState(true);

  const [phases, setPhases] = useState<TimelinePhase[]>([
    {
      id: 'phase-1',
      name: 'Task Decomposition Phase',
      agent: 'Librarian Router Agent',
      status: 'completed',
      durationMs: 780,
      timestamp: '14:50:32',
      category: 'decomposition',
      description: 'Parsed incoming user workspace directives and mapped functional targets down into localized granular schemas.',
      subTasks: ['Syntax trees mapped successfully', 'Subsystems scope compiled', 'Identity check validation passed']
    },
    {
      id: 'phase-2',
      name: 'Contextual Multi-Agent Collaboration Bridge',
      agent: 'EDYA Consensus Engine',
      status: 'completed',
      durationMs: 1450,
      timestamp: '14:50:41',
      category: 'collaboration',
      description: 'Negotiated asset limits and execution permissions among structural mesh instances.',
      subTasks: ['Design rules loaded from context', 'Agent token allowance calibrated', 'RBAC credentials signed']
    },
    {
      id: 'phase-3',
      name: 'Dynamic Code Reconstruction',
      agent: 'Synthesis Builder AI v4',
      status: 'completed',
      durationMs: 2900,
      timestamp: '14:51:03',
      category: 'orchestration',
      description: 'Synthesized high-performance React modules matching the canonical governance variables.',
      subTasks: ['Compiled layout templates in memory', 'Inserted Tailwind accessibility directives', 'Type imports optimised']
    },
    {
      id: 'phase-4',
      name: 'Vessel Pipeline Validation Heartbeat',
      agent: 'Stability Compiler Validator',
      status: 'active',
      timestamp: '14:52:11',
      category: 'validation',
      description: 'Validating types against project metadata profiles and testing sandbox isolation limits.',
      subTasks: ['Simulating runtime exceptions', 'Checking CSP boundary headers', 'Memory limit checks']
    },
    {
      id: 'phase-5',
      name: 'Preview Server Stage transition',
      agent: 'Vite Ingress Controller',
      status: 'pending',
      timestamp: 'Awaiting',
      category: 'transition',
      description: 'Provisioning DevPort 3000 mapping inside secure sandbox environment layer.',
      subTasks: ['Mount dev-server container node', 'Expose secure frame origins']
    },
    {
      id: 'phase-6',
      name: 'Clearance Gateway Deployment Flow',
      agent: 'Cloud Run Orchestrator',
      status: 'pending',
      timestamp: 'Awaiting',
      category: 'deployment',
      description: 'Register stable container build images onto secure multi-tenant operational pipeline lists.',
      subTasks: ['Secure rules upload validation', 'Production bundling verification', 'Warm cluster handshake']
    }
  ]);

  const categories = [
    { id: 'all', label: 'All Operations' },
    { id: 'decomposition', label: 'Decomposition' },
    { id: 'collaboration', label: 'Collaboration' },
    { id: 'orchestration', label: 'Orchestration' },
    { id: 'artifact', label: 'Artifacts' },
    { id: 'validation', label: 'Validation' },
    { id: 'deployment', label: 'Deployments' }
  ];

  const filteredPhases = activeFilter === 'all' 
    ? phases 
    : phases.filter(p => p.category === activeFilter);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'decomposition': return GitBranch;
      case 'collaboration': return Users;
      case 'orchestration': return Workflow;
      case 'artifact': return FileCode;
      case 'validation': return CheckCircle;
      case 'deployment': return Server;
      default: return Cpu;
    }
  };

  return (
    <div className="flex flex-col h-full bg-[var(--color-bg-secondary)] text-left font-sans">
      
      {/* Header Panel */}
      <div className="p-4 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] flex justify-between items-center shrink-0">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[var(--color-accent)]" />
            <h3 className="text-xs font-black uppercase tracking-wider">Autonomous Execution Timeline</h3>
          </div>
          <p className="text-[8.5px] uppercase font-bold text-[var(--color-text-tertiary)]">
            Trace the live lifecycle phases of dynamic orchestration runs and compiled transitions
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className={`p-2 rounded-xl border transition-all ${
              isPlaying 
                ? 'bg-amber-500/10 text-amber-500 border-amber-500/20 hover:bg-amber-500/20' 
                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Categories Filter Tabs */}
      <div className="flex gap-2 p-3 bg-[var(--color-bg-primary)] border-b border-[var(--color-border-dim)] overflow-x-auto no-scrollbar shrink-0">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveFilter(cat.id)}
            className={`px-3 py-1 rounded-xl text-[8.5px] font-black uppercase tracking-wider transition-all border shrink-0 ${
              activeFilter === cat.id
                ? 'bg-[var(--color-bg-secondary)] border-[var(--color-accent)] text-[var(--color-accent)]'
                : 'bg-transparent border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Main Timeline Stream */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        <div className="relative pl-6">
          {/* Vertical Linkage Line */}
          <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-[var(--color-border-dim)] pointer-events-none" />

          <div className="space-y-6">
            {filteredPhases.map((phase, idx) => {
              const Icon = getCategoryIcon(phase.category);
              return (
                <div key={phase.id} className="relative group">
                  
                  {/* Timeline Node Point Indicator */}
                  <div className={`absolute -left-[22px] top-1.5 w-4 h-4 rounded-full border flex items-center justify-center transition-all ${
                    phase.status === 'completed' ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400' :
                    phase.status === 'active' ? 'bg-[var(--color-accent-dim)] border-[var(--color-accent)] text-[var(--color-accent)] animate-pulse shadow-lg shadow-[var(--color-accent)]/20' :
                    phase.status === 'failed' ? 'bg-rose-500/10 border-rose-500/30 text-rose-500' :
                    'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] text-[var(--color-text-tertiary)]'
                  }`}>
                    <Icon className="w-2 h-2" />
                  </div>

                  {/* Main Event Box */}
                  <div className={`p-4 bg-[var(--color-bg-primary)] border rounded-2xl transition-all space-y-2 text-left ${
                    phase.status === 'active' ? 'border-[var(--color-accent)] shadow-md shadow-indigo-500/5' : 'border-[var(--color-border-dim)]'
                  }`}>
                    <div className="flex justify-between items-start flex-wrap gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[7.5px] uppercase font-black tracking-widest text-[var(--color-accent)] font-mono">
                            {phase.category}
                          </span>
                          <span className="text-slate-500 text-[8px] font-mono">|</span>
                          <span className="text-[8.5px] font-bold text-[var(--color-text-secondary)]">
                            {phase.agent}
                          </span>
                        </div>
                        <h4 className="text-[11px] font-black uppercase mt-1">
                          {phase.name}
                        </h4>
                      </div>

                      <div className="flex items-center gap-2 font-mono text-[7.5px] font-bold uppercase text-[var(--color-text-tertiary)]">
                        {phase.durationMs && <span>{phase.durationMs}ms</span>}
                        <span>•</span>
                        <span>{phase.timestamp}</span>
                      </div>
                    </div>

                    <p className="text-[10px] text-[var(--color-text-secondary)] font-medium leading-relaxed">
                      {phase.description}
                    </p>

                    {/* Nested Sub-Tasks Checkpoints */}
                    {phase.subTasks && phase.subTasks.length > 0 && (
                      <div className="mt-2.5 pt-2.5 border-t border-[var(--color-border-dim)] space-y-1.5 pl-2">
                        {phase.subTasks.map((st, sIdx) => (
                          <div key={sIdx} className="flex items-center gap-2 text-[8px] font-mono text-slate-400 font-bold uppercase">
                            <span className={`w-1.2 h-1.2 rounded-full ${
                              phase.status === 'completed' ? 'bg-emerald-500' :
                              phase.status === 'active' ? 'bg-amber-400 animate-ping' : 'bg-slate-600'
                            }`} />
                            {st}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Validation Checkpoint Bar */}
      <div className="px-4 py-2.5 bg-[var(--color-bg-primary)] border-t border-[var(--color-border-dim)] flex items-center justify-between text-[8px] font-mono text-[var(--color-text-tertiary)] shrink-0 select-none">
        <span className="flex items-center gap-1">
          <ShieldAlert className="w-3 h-3 text-emerald-500" />
          GOVERNANCE CHECKPOINT: TYPE SECURITY 100% SECURE
        </span>
        <button 
          onClick={() => {
            setPhases(phases.map(p => ({ ...p, status: p.id === 'phase-4' ? 'completed' : p.status })));
          }}
          className="text-indigo-400 font-black tracking-widest hover:underline uppercase"
        >
          FORCE MANUAL APPROVAL TRIGGER
        </button>
      </div>
    </div>
  );
};
