/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Shield, Sparkles, Sliders, Check, Code2, AlertTriangle, Play, HelpCircle } from 'lucide-react';
import { PrebuiltSkill, getDefaultSkillStudioCustomization } from '../services/skillProtectionService';

interface SkillSuggestBlockProps {
  recommendedAgents: PrebuiltSkill[];
  onSelectAction: (action: 'use' | 'customise' | 'custom', agent: PrebuiltSkill, customConfig?: any) => void;
}

export const SkillSuggestBlock: React.FC<SkillSuggestBlockProps> = ({
  recommendedAgents,
  onSelectAction,
}) => {
  const [activeCustomizingId, setActiveCustomizingId] = useState<string | null>(null);
  const [isDone, setIsDone] = useState<boolean>(false);
  const [doneMsg, setDoneMsg] = useState<string>('');
  
  // Customisation Form states
  const [selectedWorkflow, setSelectedWorkflow] = useState<string>('');
  const [confidence, setConfidence] = useState<number>(85);
  const [threads, setThreads] = useState<number>(6);
  const [selectedConnector, setSelectedConnector] = useState<string>('Sentry Logs');

  const handleUseAgent = (agent: PrebuiltSkill) => {
    setDoneMsg(`Successfully deployed official managed unit: ${agent.name}. Proprietary handshake completed.`);
    setIsDone(true);
    onSelectAction('use', agent);
  };

  const handleOpenCustomize = (agent: PrebuiltSkill) => {
    setActiveCustomizingId(agent.id);
    const defaults = getDefaultSkillStudioCustomization(agent.id);
    setSelectedWorkflow(defaults.workflows[0]);
  };

  const handleSaveCustomize = (agent: PrebuiltSkill) => {
    const config = {
      workflow: selectedWorkflow,
      confidenceGate: confidence,
      allocatedScale: threads,
      primaryConnector: selectedConnector
    };
    setDoneMsg(`Centralized parameters configured & locked for ${agent.name}. Operational policy active.`);
    setIsDone(true);
    setActiveCustomizingId(null);
    onSelectAction('customise', agent, config);
  };

  const handleCustomSetup = () => {
    // Generate dummy agent
    const dummyAgent = recommendedAgents[0] || { id: 'custom-skill', name: 'Custom Skill' };
    setDoneMsg('Establishing standalone workspace with Alternative Topology. Central orchestration protected.');
    setIsDone(true);
    onSelectAction('custom', dummyAgent as any);
  };

  if (isDone) {
    return (
      <div className="w-full mt-2 p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 font-bold text-[11px] leading-relaxed flex items-center gap-2 animate-in fade-in duration-300">
        <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
        <div>
          <span className="font-mono text-[8px] block opacity-75">GOVERNANCE & ARCHITECTURE SECURED</span>
          <p className="mt-0.5">{doneMsg}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mt-2 p-3 rounded-lg border border-amber-500/20 bg-amber-500/5 space-y-3 animate-in fade-in duration-300">
      <div className="flex items-start gap-2">
        <div className="w-7 h-7 rounded-md bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
          <Shield className="w-3.5 h-3.5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[7.5px] font-black uppercase text-amber-500 tracking-wider">Enterprise Security Rule</span>
            <span className="px-1 py-0.2 bg-red-500/10 text-red-500 rounded text-[7px] font-black uppercase">PROPRIETARY ROUTING ACTIVE</span>
          </div>
          <h4 className="text-[10px] font-black text-[var(--color-text-primary)] leading-tight mt-0.5">
            EDYA has identified prebuilt official Skill Studio skills that match your specs.
          </h4>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {recommendedAgents.slice(0, 2).map(agent => {
          const isCustomizing = activeCustomizingId === agent.id;
          
          return (
            <div key={agent.id} className="p-2.5 rounded-lg bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-2">
              <div className="flex flex-wrap items-center gap-1.5 justify-between">
                <span className="text-[10px] font-black text-[var(--color-text-primary)] uppercase tracking-tight">{agent.name}</span>
                <div className="flex gap-1 flex-wrap">
                  {agent.badges.map(b => (
                    <span key={b} className="px-1 py-0.2 text-[6.5px] font-black uppercase rounded bg-amber-500/10 text-amber-500 border border-amber-500/5">
                      {b}
                    </span>
                  ))}
                </div>
              </div>
              
              <p className="text-[9.5px] text-[var(--color-text-secondary)] leading-normal font-bold uppercase">
                {agent.description}
              </p>

              <div className="p-1.5 bg-[var(--color-bg-primary)] rounded border border-[var(--color-border-dim)]/40 text-[8.5px] text-indigo-400 font-bold uppercase flex gap-1 items-start leading-snug">
                <span>💡</span>
                <span>{agent.suggestedReason}</span>
              </div>

              {isCustomizing ? (
                <div className="mt-2 p-2.5 rounded-lg bg-[var(--color-bg-primary)] border border-amber-500/20 space-y-2.5 animate-in slide-in-from-top-1">
                  <span className="text-[8px] font-black uppercase text-amber-500 tracking-wider block">Managed Runtime Configurator</span>
                  
                  {/* Select Workflow */}
                  <div className="space-y-0.5">
                    <label className="text-[7.5px] uppercase font-black tracking-wider text-[var(--color-text-tertiary)]">Trigger Workflow</label>
                    <div className="relative">
                      <select 
                        value={selectedWorkflow}
                        onChange={(e) => setSelectedWorkflow(e.target.value)}
                        className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded px-1.5 py-0.5 text-[9.5px] text-[var(--color-text-primary)] leading-tight outline-none focus:border-amber-500/40"
                      >
                        <option>Autonomous audit log review</option>
                        <option>Emergency lock security lockout</option>
                        <option>Slack integration push</option>
                      </select>
                    </div>
                  </div>

                  {/* Sliders */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <div className="flex justify-between text-[7.5px] font-black uppercase text-[var(--color-text-tertiary)]">
                        <span>CONFID_GATE</span>
                        <span className="text-amber-500 font-mono">{confidence}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="50" 
                        max="100" 
                        value={confidence} 
                        onChange={(e) => setConfidence(Number(e.target.value))} 
                        className="w-full accent-amber-500 h-1" 
                      />
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex justify-between text-[7.5px] font-black uppercase text-[var(--color-text-tertiary)]">
                        <span>ALLOC_SCALE</span>
                        <span className="text-amber-500 font-mono">{threads} Threads</span>
                      </div>
                      <input 
                        type="range" 
                        min="1" 
                        max="12" 
                        value={threads} 
                        onChange={(e) => setThreads(Number(e.target.value))} 
                        className="w-full accent-amber-500 h-1" 
                      />
                    </div>
                  </div>

                  {/* Connectors */}
                  <div className="space-y-0.5">
                    <label className="text-[7.5px] uppercase font-black tracking-wider text-[var(--color-text-tertiary)]">Linked Central Gateway</label>
                    <div className="flex gap-1">
                      {['Sentry Logs', 'Slack Notify', 'REST Gateways'].map(c => (
                        <button 
                          key={c}
                          onClick={() => setSelectedConnector(c)}
                          className={`px-1.5 py-0.2 rounded text-[7.5px] font-black uppercase border transition-colors ${selectedConnector === c ? 'bg-amber-500/10 text-amber-500 border-amber-500/30' : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)] border-[var(--color-border-dim)]'}`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-1.5 pt-1">
                    <button 
                      onClick={() => handleSaveCustomize(agent)}
                      className="flex-1 py-1 rounded bg-amber-500 hover:bg-amber-600 text-slate-950 text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer text-center"
                    >
                      Save Parameters
                    </button>
                    <button 
                      onClick={() => setActiveCustomizingId(null)}
                      className="px-2 py-1 rounded bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[9px] text-[var(--color-text-primary)] font-black uppercase"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-1.5 pt-1">
                  <button 
                    onClick={() => handleUseAgent(agent)}
                    className="flex-1 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 text-[8.5px] font-black uppercase tracking-wider rounded transition-all active:scale-95 shadow cursor-pointer text-center"
                  >
                    Use Managed Module
                  </button>
                  <button 
                    onClick={() => handleOpenCustomize(agent)}
                    className="flex-1 py-1 bg-[var(--color-bg-primary)] border border-amber-500/30 hover:bg-[var(--color-bg-secondary)] text-amber-500 text-[8.5px] font-black uppercase tracking-wider rounded transition-all cursor-pointer text-center"
                  >
                    Customise Module
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row justify-between sm:items-center pt-2 border-t border-[var(--color-border-dim)]/40 gap-2">
        <span className="text-[8.5px] font-black uppercase text-[var(--color-text-tertiary)] leading-normal">
          ⚠️ Customised workspace setup utilizes non-cloned, separate topology layouts to protect proprietary architectures.
        </span>
        <button 
          onClick={handleCustomSetup}
          className="px-2 py-0.5 border border-red-500/10 hover:bg-red-500/5 text-red-500 rounded uppercase text-[8px] font-black tracking-wider transition-colors select-none self-end"
        >
          Build Custom Skill
        </button>
      </div>
    </div>
  );
};
