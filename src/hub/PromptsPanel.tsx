import React from 'react';
import { Bot, Activity, Square, Plus, Settings2 } from 'lucide-react';
import { Section, StatCard } from '../components/shared/Section';
import { ControlBar } from '../components/shared/ControlBar';
import { DataTable } from '../components/shared/DataTable';
import { User, Agent } from '../types';

interface PromptsPanelProps {
  currentUser: User;
  agents: Agent[];
  agentSearch: string;
  setAgentSearch: (val: string) => void;
  setShowAddSkillModal: (val: boolean) => void;
  setEditingAgent: (agent: Agent) => void;
  setShowEditAgentModal: (val: boolean) => void;
}

export const PromptsPanel: React.FC<PromptsPanelProps> = ({
  currentUser,
  agents,
  agentSearch,
  setAgentSearch,
  setShowAddSkillModal,
  setEditingAgent,
  setShowEditAgentModal,
}) => {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 w-full h-full flex-1 flex flex-col min-h-0 min-w-0 overflow-y-auto p-4 md:p-8 font-sans">
      <div className="space-y-8 max-w-7xl mx-auto w-full">
        <Section
          title="Platform Prompts"
          subtitle="Manage global AI assistant behaviours and prompt orchestration configurations"
          stats={
            <>
              <StatCard label="Total Units" value={agents.length} subValue="DEPLOYED" icon={<Bot className="w-4 h-4 text-blue-500" />} />
              <StatCard label="Operational" value={agents.filter(a => a.status === 'Operational').length} subValue="READY" icon={<Activity className="w-4 h-4 text-emerald-500" />} />
              <StatCard label="Sandbox" value={agents.filter(a => a.status === 'Sandbox').length} subValue="ISOLATED" icon={<Square className="w-4 h-4 text-amber-500" />} />
            </>
          }
          controls={
            <ControlBar 
              searchPlaceholder="Search prompts..."
              searchValue={agentSearch}
              onSearchChange={(val) => setAgentSearch(val)}
              actions={
                <button 
                  onClick={() => setShowAddSkillModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--color-accent)] text-white rounded-lg text-[11px] font-bold hover:opacity-90 transition-all shadow-sm active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" />
                  New Prompts
                </button>
              }
            />
          }
        >
          <DataTable 
            data={agents.filter(a => a.name.toLowerCase().includes(agentSearch.toLowerCase()) || a.role.toLowerCase().includes(agentSearch.toLowerCase()))}
            keyExtractor={(agent) => agent.id}
            columns={[
              {
                header: "Prompt Descriptor",
                accessor: (agent) => (
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                      agent.status === 'Operational' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                      agent.status === 'Sandbox' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                      'bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)] border-[var(--color-border-dim)]'
                    }`}>
                      <Bot className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="text-[11px] font-black text-[var(--color-text-primary)]">{agent.name}</p>
                      </div>
                      <div className="flex items-center gap-1 opacity-60">
                        <p className="text-[9px] font-bold uppercase tracking-wider">{agent.role}</p>
                      </div>
                    </div>
                  </div>
                )
              },
              {
                header: "Behavioural Definition",
                accessor: (agent) => (
                  <div className="space-y-1 max-w-[250px]">
                    <p className="text-[10px] text-[var(--color-text-secondary)] line-clamp-2 italic">
                      {agent.assignedSystem}
                    </p>
                  </div>
                )
              },
              {
                header: "Operational State",
                accessor: (agent) => (
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1.5">
                      <div className={`w-1.5 h-1.5 rounded-full ${
                        agent.status === 'Operational' ? 'bg-emerald-500' : 'bg-amber-500'
                      }`} />
                      <span className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-primary)]">{agent.status}</span>
                    </div>
                  </div>
                )
              },
              {
                header: "Actions",
                align: 'right',
                accessor: (agent) => (
                  <div className="flex justify-end gap-2 group-hover:opacity-100 opacity-60">
                    <button 
                      onClick={() => { setEditingAgent(agent); setShowEditAgentModal(true); }}
                      className="p-1.5 text-[var(--color-text-tertiary)] hover:text-[var(--color-accent)] transition-colors"
                    >
                      <Settings2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )
              }
            ]}
          />
        </Section>
      </div>
    </div>
  );
};
