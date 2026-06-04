import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Settings2, 
  Activity, 
  Key, 
  Globe, 
  CloudSun, 
  Newspaper, 
  TrendingUp, 
  Zap, 
  AlertCircle, 
  CheckCircle2, 
  ToggleLeft, 
  ToggleRight,
  Database,
  BarChart3,
  Terminal,
  Lock
} from 'lucide-react';
import { toolRegistry } from '../../services/tools/toolRegistry';
import { Tool, ToolStatus } from '../../types/tools';

export const ToolManagement: React.FC = () => {
  const [tools, setTools] = useState<Tool[]>(toolRegistry.getTools());
  const [configStatus, setConfigStatus] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab ] = useState<'registry' | 'security' | 'monitoring'>('registry');

  useEffect(() => {
    const fetchConfigStatus = async () => {
      try {
        const res = await fetch('/api/tools/config');
        const data = await res.json();
        setConfigStatus(data);
      } catch (err) {
        console.error("Failed to fetch tool config status");
      }
    };
    fetchConfigStatus();
  }, []);

  const toggleTool = (id: string) => {
    const tool = toolRegistry.getTool(id);
    if (tool) {
      toolRegistry.updateTool(id, { enabled: !tool.enabled });
      setTools([...toolRegistry.getTools()]);
    }
  };

  const getStatusIcon = (status: ToolStatus, envName?: string) => {
    const isConfigured = envName ? configStatus[envName.split('_')[0].toLowerCase()] : true;
    
    if (!isConfigured) return <Key className="w-3.5 h-3.5 text-amber-500" />;
    if (status === 'healthy') return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />;
    return <AlertCircle className="w-3.5 h-3.5 text-rose-500" />;
  };

  return (
    <div className="flex flex-col h-full bg-[var(--color-bg-primary)]">
      {/* Header */}
      <div className="px-6 py-4 border-b border-[var(--color-border-dim)] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-[14px] font-black uppercase tracking-[0.1em] text-[var(--color-text-primary)]">
              API & Tool Governance
            </h2>
            <p className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-widest">
              Centralised Runtime Connectivity & Security
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-[var(--color-bg-secondary)] p-1 rounded-xl border border-[var(--color-border-dim)]">
          <button 
            onClick={() => setActiveTab('registry')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'registry' ? 'bg-[var(--color-bg-primary)] text-[var(--color-accent)] shadow-sm' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'}`}
          >
            <Settings2 className="w-3.5 h-3.5" />
            Registry
          </button>
          <button 
            onClick={() => setActiveTab('monitoring')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'monitoring' ? 'bg-[var(--color-bg-primary)] text-[var(--color-accent)] shadow-sm' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'}`}
          >
            <Activity className="w-3.5 h-3.5" />
            Monitoring
          </button>
          <button 
            onClick={() => setActiveTab('security')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'security' ? 'bg-[var(--color-bg-primary)] text-[var(--color-accent)] shadow-sm' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'}`}
          >
            <Lock className="w-3.5 h-3.5" />
            Security
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        {activeTab === 'registry' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {tools.map(tool => (
                <div key={tool.id} className="p-5 rounded-2xl bg-[var(--color-bg-secondary)]/30 border border-[var(--color-border-dim)] hover:border-[var(--color-accent)]/30 transition-all group">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-[var(--color-bg-primary)] flex items-center justify-center border border-[var(--color-border-dim)] group-hover:scale-110 transition-transform">
                      {tool.category === 'search' && <Globe className="w-5 h-5 text-blue-500" />}
                      {tool.category === 'weather' && <CloudSun className="w-5 h-5 text-amber-500" />}
                      {tool.category === 'news' && <Newspaper className="w-5 h-5 text-rose-500" />}
                      {tool.category === 'finance' && <TrendingUp className="w-5 h-5 text-emerald-500" />}
                      {tool.category === 'crypto' && <Zap className="w-5 h-5 text-indigo-500" />}
                    </div>
                    <button 
                      onClick={() => toggleTool(tool.id)}
                      className={`transition-colors ${tool.enabled ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-tertiary)]'}`}
                    >
                      {tool.enabled ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8" />}
                    </button>
                  </div>
                  
                  <div className="space-y-1 mb-4">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[13px] font-black tracking-tight text-[var(--color-text-primary)]">{tool.name}</h3>
                      {getStatusIcon(tool.health, tool.apiKeyEnvName)}
                    </div>
                    <p className="text-[11px] text-[var(--color-text-tertiary)] leading-snug font-medium line-clamp-2">
                      {tool.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-[var(--color-border-dim)] gap-2">
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest">Provider</span>
                      <span className="text-[11px] font-bold text-[var(--color-text-secondary)]">{tool.provider}</span>
                    </div>
                    <div className="flex flex-col text-right">
                      <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest">Visibility</span>
                      <span className="text-[11px] font-bold text-[var(--color-text-secondary)] uppercase tracking-tighter">{tool.visibility.replace('_', ' ')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 rounded-2xl bg-blue-500/5 border border-blue-500/10 flex items-center gap-6">
               <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0">
                 <Database className="w-6 h-6" />
               </div>
               <div>
                 <h4 className="text-sm font-black text-blue-900 dark:text-blue-100 mb-1">New Connector Framework</h4>
                 <p className="text-xs text-blue-700/70 dark:text-blue-300/50 font-medium">
                   EDYA now supports intent-based tool routing. You can add custom API connectors by defining new tool schemas in the registry.
                 </p>
               </div>
            </div>
          </div>
        )}

        {activeTab === 'monitoring' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
               {[
                 { label: 'Total API Calls', value: '1,284', icon: Terminal, color: 'blue' },
                 { label: 'Success Rate', value: '99.2%', icon: CheckCircle2, color: 'emerald' },
                 { label: 'Avg Latency', value: '142ms', icon: Activity, color: 'amber' },
                 { label: 'Active Quota', value: '14/50', icon: BarChart3, color: 'rose' },
               ].map((stat, i) => (
                 <div key={i} className="p-5 rounded-2xl bg-[var(--color-bg-secondary)]/30 border border-[var(--color-border-dim)]">
                   <div className="flex items-center gap-3 mb-3">
                     <div className={`p-2 rounded-lg bg-${stat.color}-500/10 text-${stat.color}-500`}>
                       <stat.icon className="w-4 h-4" />
                     </div>
                     <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">{stat.label}</span>
                   </div>
                   <div className="text-2xl font-black text-[var(--color-text-primary)]">{stat.value}</div>
                 </div>
               ))}
            </div>
            
            <div className="h-64 rounded-2xl bg-[var(--color-bg-secondary)]/30 border border-[var(--color-border-dim)] flex items-center justify-center text-[var(--color-text-tertiary)] italic font-bold">
               Realtime operational charts will appear here...
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="max-w-2xl mx-auto py-12 text-center">
            <div className="w-20 h-20 rounded-3xl bg-rose-500/10 flex items-center justify-center text-rose-500 mx-auto mb-6">
              <Lock className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-black text-[var(--color-text-primary)] mb-3 tracking-tight">Enterprise Security & Rotation</h3>
            <p className="text-[var(--color-text-tertiary)] font-medium mb-8 leading-relaxed">
              API keys are stored exclusively in secure environment variables. For production deployments, we recommend using Cloud Secret Manager or AWS KMS for key orchestration.
            </p>
            <div className="grid grid-cols-1 gap-3">
               <button className="px-6 py-3 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[var(--color-text-primary)] font-black uppercase tracking-widest text-[10px] hover:bg-[var(--color-bg-primary)] transition-all">
                 Download Audit Logs
               </button>
               <button className="px-6 py-3 rounded-xl bg-rose-600 text-white font-black uppercase tracking-widest text-[10px] hover:bg-rose-700 transition-all shadow-lg shadow-rose-500/20">
                 Rotate All Access Keys
               </button>
            </div>
          </div>
        )}
      </div>

      <div className="px-6 py-3 border-t border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/50 flex items-center justify-between text-[10px] font-black text-[var(--color-text-tertiary)] uppercase tracking-widest">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Governance Active</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            <span>Tool Router: Operational</span>
          </div>
        </div>
        <span>RBAC v2.4.0</span>
      </div>
    </div>
  );
};
