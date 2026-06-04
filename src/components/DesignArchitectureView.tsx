import React from 'react';
import { Layout, Palette, Layers, Smartphone, Tablet, Monitor, CheckCircle2, Component } from 'lucide-react';
import { DesignSchema } from '../types/design';

interface DesignArchitectureViewProps {
  schema: DesignSchema;
  onApprove: () => void;
}

export const DesignArchitectureView: React.FC<DesignArchitectureViewProps> = ({ schema, onApprove }) => {
  const [device, setDevice] = React.useState<'mobile' | 'tablet' | 'desktop'>('desktop');

  return (
    <div className="flex flex-col h-full bg-[var(--color-bg-primary)] rounded-2xl border border-[var(--color-border-strong)] overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="px-6 py-4 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
            <Layout className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-[14px] font-black uppercase tracking-[0.1em] text-[var(--color-text-primary)]">
              AI Design Architecture
            </h2>
            <div className="flex items-center gap-2 text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-widest">
              <span>Powered by Visual Runtime Engine</span>
              <span className="w-1 h-1 rounded-full bg-[var(--color-border-dim)]" />
              <span>Project: {schema.project}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center bg-[var(--color-bg-secondary)] rounded-lg p-1 border border-[var(--color-border-dim)]">
             <button onClick={() => setDevice('mobile')} className={`p-1.5 rounded ${device === 'mobile' ? 'bg-[var(--color-bg-primary)] shadow-sm text-blue-500' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors'}`}>
               <Smartphone className="w-3.5 h-3.5" />
             </button>
             <button onClick={() => setDevice('tablet')} className={`p-1.5 rounded ${device === 'tablet' ? 'bg-[var(--color-bg-primary)] shadow-sm text-blue-500' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors'}`}>
               <Tablet className="w-3.5 h-3.5" />
             </button>
             <button onClick={() => setDevice('desktop')} className={`p-1.5 rounded ${device === 'desktop' ? 'bg-[var(--color-bg-primary)] shadow-sm text-blue-500' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors'}`}>
               <Monitor className="w-3.5 h-3.5" />
             </button>
          </div>
          <button 
            onClick={onApprove}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Generate Code</span>
          </button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-0 overflow-hidden">
        {/* Main Content Area */}
        <div className="overflow-y-auto p-8 bg-[var(--color-bg-secondary)]/30 custom-scrollbar">
          <div className="space-y-12">
            {/* Design Tokens Section */}
            <section>
              <h3 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-tertiary)] mb-4 flex items-center gap-2">
                <Palette className="w-3 h-3" />
                Design Tokens
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]">
                   <div className="w-full h-8 rounded-md mb-3" style={{ backgroundColor: schema.designTokens.primaryColor }} />
                   <div className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase mb-1">Primary</div>
                   <code className="text-xs font-mono">{schema.designTokens.primaryColor}</code>
                </div>
                <div className="p-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]">
                   <div className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase mb-2">Typography</div>
                   <div className="text-sm font-medium tracking-tight mb-2" style={{ fontFamily: schema.designTokens.fontSans }}>
                     Ag Low Upp 123
                   </div>
                   <code className="text-[10px] font-mono opacity-50">{schema.designTokens.fontSans}</code>
                </div>
                <div className="p-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]">
                   <div className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase mb-2">Border Radius</div>
                   <div className="flex items-center gap-3">
                     <div className="w-8 h-8 bg-blue-500/20 border border-blue-500/40" style={{ borderRadius: schema.designTokens.radius }} />
                     <code className="text-xs font-mono">{schema.designTokens.radius}</code>
                   </div>
                </div>
                <div className="p-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]">
                   <div className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase mb-2">Shadow System</div>
                   <div className="flex items-center gap-3">
                     <div className="w-8 h-8 bg-white border border-gray-100" style={{ boxShadow: schema.designTokens.shadows }} />
                     <code className="text-[10px] font-mono truncate">{schema.designTokens.shadows}</code>
                   </div>
                </div>
              </div>
            </section>

            {/* Screens/Screenshots Concept Section */}
            <section>
              <h3 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-tertiary)] mb-4 flex items-center gap-2">
                <Layers className="w-3 h-3" />
                Information Architecture
              </h3>
              <div className="space-y-6">
                {schema.screens.map(screen => (
                  <div key={screen.id} className="p-6 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] relative overflow-hidden">
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-[14px] font-bold text-[var(--color-text-primary)]">{screen.name}</h4>
                        <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-tighter bg-blue-500/10 text-blue-500 border border-blue-500/20">
                          {screen.layout}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {screen.components.map(comp => (
                          <div key={comp.id} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[11px] font-medium text-[var(--color-text-secondary)]">
                            <Component className="w-3 h-3 text-blue-500/60" />
                            {comp.type}: {comp.title || 'Untitled'}
                          </div>
                        ))}
                      </div>
                    </div>
                    {/* Background subtle layout visualization */}
                    <div className="absolute top-0 right-0 w-1/3 h-full opacity-[0.03] pointer-events-none">
                      <Layout className="w-full h-full" />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Sidebar Controls */}
        <div className="border-l border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] p-6 overflow-y-auto">
          <div className="space-y-8">
            <div>
              <h4 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] mb-3">Navigation Engine</h4>
              <div className="space-y-2">
                {schema.navigation.items.map(item => (
                  <div key={item.path} className="flex items-center gap-3 px-3 py-2 rounded-lg bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
                    <div className="w-2 h-2 rounded-full bg-blue-500/40" />
                    <span className="text-xs font-medium">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/10">
               <h5 className="text-[10px] font-bold text-blue-500 uppercase mb-1">Architecture Note</h5>
               <p className="text-[11px] text-blue-700/80 leading-relaxed font-medium">
                 The Visual Runtime Engine has optimised this layout for multi-device scalability. Components are mapped to UI primitives.
               </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
