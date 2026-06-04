import React, { useState } from 'react';
import { 
  Eye, Cpu, Layers, Sparkles, Compass, 
  Settings, CheckCircle, Crosshair, HelpCircle, 
  Tv, Monitor, Smartphone, Tablet, GitBranch, Play,
  Lock, RefreshCw, Layers2, Zap, Layout
} from 'lucide-react';
import { ComponentType } from '../../types/design';

export interface DetectedComponent {
  id: string;
  type: ComponentType | 'button' | 'filter' | 'search_bar' | 'workflow_panel' | 'analytics_widget' | 'table' | 'navigation_bar';
  name: string;
  purpose: string;
  interactionPotential: string;
  layoutGroup?: string;
  hierarchy: 'root' | 'child' | 'leaf';
  coordinates: { x: number; y: number; w: number; h: number }; // Percentage basis for scaling overlays
  responsiveMode?: 'stack' | 'hide' | 'scale' | 'wrap';
  connectedRuntime?: string;
}

interface ComponentDetectionProps {
  components: DetectedComponent[];
  selectedId: string | null;
  onSelectComponent: (id: string | null) => void;
  hoveredId: string | null;
  onHoverComponent: (id: string | null) => void;
  responsiveView: 'desktop' | 'tablet' | 'mobile';
  designLockActive: boolean;
}

export const ComponentDetection: React.FC<ComponentDetectionProps> = ({
  components,
  selectedId,
  onSelectComponent,
  hoveredId,
  onHoverComponent,
  responsiveView,
  designLockActive
}) => {
  const [showCoordinates, setShowCoordinates] = useState(true);
  const [detectionConfidence, setDetectionConfidence] = useState(98.4);

  // Filter components based on responsive layout simulation
  const visibleComponents = components.filter(comp => {
    if (responsiveView === 'mobile') {
      // simulate some elements hidden or repositioned
      return comp.type !== 'sidebar'; // hide sidebar/desktop layout elements but keep main
    }
    return true;
  });

  return (
    <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl overflow-hidden flex flex-col h-full">
      {/* Upper bar */}
      <div className="px-4.5 py-3 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Crosshair className="w-4 h-4 text-sky-500 animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">
            AI Layout Scanner & Component Classifier
          </span>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input 
              type="checkbox" 
              checked={showCoordinates} 
              onChange={() => setShowCoordinates(!showCoordinates)}
              className="w-3 h-3 rounded bg-[var(--color-bg-secondary)] border-[var(--color-border-strong)] text-[var(--color-accent)] focus:ring-0"
            />
            <span className="text-[8.5px] font-bold uppercase tracking-wider text-[var(--color-text-tertiary)]">Overlay Bounds</span>
          </label>
          <div className="px-2 py-0.5 rounded bg-sky-500/10 border border-sky-500/20 text-[8.5px] font-mono font-bold text-sky-500">
            Confidence: {detectionConfidence}%
          </div>
        </div>
      </div>

      {/* Main Schematic canvas representation of design */}
      <div className="flex-1 bg-[var(--color-bg-secondary)]/40 p-6 flex items-center justify-center relative min-h-[300px] overflow-hidden">
        
        {/* Render responsive frame container */}
        <div 
          className={`relative border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] shadow-2xl transition-all duration-500 ease-in-out ${
            responsiveView === 'desktop' ? 'w-full max-w-lg h-[280px] rounded-xl' :
            responsiveView === 'tablet' ? 'w-[75%] h-[280px] rounded-xl' :
            'w-[45%] h-[280px] rounded-3xl border-4 border-[var(--color-text-primary)]'
          }`}
        >
          {/* Internal Layout Preview Mock */}
          <div className="absolute inset-0 p-3 flex flex-col gap-2 overflow-hidden text-left bg-gradient-to-br from-[var(--color-bg-primary)] to-[var(--color-bg-secondary)]/30">
            
            {/* Design Lock Indicator watermark */}
            {designLockActive && (
              <div className="absolute top-2 right-2 flex items-center gap-1 text-[7.5px] font-black uppercase bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-1.5 py-0.5 rounded z-30">
                <Lock className="w-2.5 h-2.5" /> Design Locked
              </div>
            )}

            {/* Static layout segments represent structural wireframe */}
            <div className="flex-1 flex gap-2 w-full h-full relative">
              {/* Sidebar preview if view is not mobile */}
              {responsiveView !== 'mobile' && (
                <div className="w-[20%] rounded bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] p-1.5 flex flex-col gap-1.5">
                  <div className="h-2 w-8 bg-[var(--color-accent)]/20 rounded" />
                  <div className="h-1.5 w-10 bg-[var(--color-text-tertiary)]/20 rounded" />
                  <div className="h-1.5 w-9 bg-[var(--color-text-tertiary)]/20 rounded" />
                  <div className="h-1.5 w-8 bg-[var(--color-text-tertiary)]/20 rounded" />
                </div>
              )}

              {/* Main Content Pane */}
              <div className="flex-1 flex flex-col gap-2">
                {/* Header wireframe */}
                <div className="h-5 rounded bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] px-2 flex items-center justify-between">
                  <div className="h-1.5 w-16 bg-[var(--color-text-secondary)]/25 rounded" />
                  <div className="h-2 w-2 rounded-full bg-[var(--color-text-tertiary)]/30" />
                </div>

                {/* Dashboard stats widget grid */}
                <div className="grid grid-cols-3 gap-1.5 shrink-0">
                  <div className="h-9 rounded bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] p-1 flex flex-col justify-between">
                    <div className="h-1 w-6 bg-[var(--color-text-tertiary)]/30 rounded" />
                    <div className="h-2.5 w-8 bg-[var(--color-text-primary)]/45 rounded" />
                  </div>
                  <div className="h-9 rounded bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] p-1 flex flex-col justify-between">
                    <div className="h-1 w-6 bg-[var(--color-text-tertiary)]/30 rounded" />
                    <div className="h-2.5 w-8 bg-[var(--color-text-primary)]/45 rounded" />
                  </div>
                  <div className="h-9 rounded bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] p-1 flex flex-col justify-between">
                    <div className="h-1 w-6 bg-[var(--color-text-tertiary)]/30 rounded" />
                    <div className="h-2.5 w-8 bg-[var(--color-text-primary)]/45 rounded" />
                  </div>
                </div>

                {/* Table or canvas body */}
                <div className="flex-1 rounded bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] p-2 flex flex-col gap-1.5">
                  <div className="h-2 w-14 bg-sky-500/10 rounded" />
                  <div className="space-y-1">
                    <div className="h-1.5 w-full bg-[var(--color-text-tertiary)]/10 rounded" />
                    <div className="h-1.5 w-full bg-[var(--color-text-tertiary)]/10 rounded" />
                    <div className="h-1.5 w-[85%] bg-[var(--color-text-tertiary)]/10 rounded text-right mb-0.5" />
                  </div>
                </div>
              </div>
            </div>

            {/* Simulated bounding boxes relative overlay wrapper */}
            {showCoordinates && visibleComponents.map(comp => {
              // Map percentage coordinates based on responsive configuration
              let { x, y, w, h } = comp.coordinates;
              
              if (responsiveView === 'tablet') {
                // adjust horizontally slightly
                if (comp.type === 'sidebar') return null; // hidden or compressed
              } else if (responsiveView === 'mobile') {
                if (comp.type === 'sidebar' || comp.layoutGroup === 'sidebar-left') return null;
                // upscale content widths to consume full space
                w = Math.min(w * 1.25, 95);
                x = Math.max(x - 5, 2);
              }

              const isHovered = hoveredId === comp.id;
              const isSelected = selectedId === comp.id;

              return (
                <div
                  key={comp.id}
                  onMouseEnter={() => onHoverComponent(comp.id)}
                  onMouseLeave={() => onHoverComponent(null)}
                  onClick={() => onSelectComponent(comp.id)}
                  className={`absolute rounded cursor-pointer z-20 flex flex-col justify-between transition-all font-mono text-[6px] border ${
                    isSelected ? 'border-amber-500 bg-amber-500/10 shadow-lg shadow-amber-500/10 scale-[1.01]' :
                    isHovered ? 'border-sky-500 bg-sky-500/15' :
                    'border-sky-500/40 bg-sky-500/2'
                  }`}
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    width: `${w}%`,
                    height: `${h}%`
                  }}
                >
                  {/* Bounding box label anchor */}
                  <div className={`px-1 py-0.5 rounded-br text-[6px] font-black uppercase tracking-tight self-start text-white select-none shrink-0 ${
                    isSelected ? 'bg-amber-500' :
                    isHovered ? 'bg-sky-500' :
                    'bg-sky-500/60'
                  }`}>
                    {comp.type}
                  </div>
                  
                  {/* Realtime link indicator */}
                  {comp.connectedRuntime && (
                    <div className="absolute right-1 bottom-1 flex items-center gap-0.5 bg-purple-500/80 px-1 py-0.5 rounded text-[5px] text-white uppercase font-black tracking-tight animate-pulse">
                      <Cpu className="w-1.5 h-1.5" /> {comp.connectedRuntime}
                    </div>
                  )}
                </div>
              );
            })}

          </div>
        </div>

        {/* Hover/Select micro-HUD overlay details */}
        {designLockActive && (
          <div className="absolute bottom-4 left-6 right-6 backdrop-blur-md bg-[var(--color-bg-primary)]/80 border border-emerald-500/30 p-2.5 rounded-xl flex items-center justify-between text-left shadow-lg">
            <div className="flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-emerald-500" />
              <div>
                <span className="text-[7.5px] font-black uppercase text-emerald-500 block tracking-widest leading-none">Design Lock Mode Enabled</span>
                <span className="text-[8.5px] font-bold text-[var(--color-text-secondary)]">Vitals: exact spacing, margins & typography locked.</span>
              </div>
            </div>
            <span className="text-[7.5px] font-mono text-[var(--color-text-tertiary)] uppercase uppercase leading-none">Drift Ratio: 0.0%</span>
          </div>
        )}
      </div>

      {/* Footer classified list view */}
      <div className="p-4 border-t border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/20 text-left">
        <h4 className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] mb-2.5">
          Classified Structural Elements
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {components.map(comp => (
            <button
              key={comp.id}
              onMouseEnter={() => onHoverComponent(comp.id)}
              onMouseLeave={() => onHoverComponent(null)}
              onClick={() => onSelectComponent(comp.id)}
              className={`p-2 rounded-lg border text-left transition-all ${
                selectedId === comp.id ? 'bg-amber-500/5 border-amber-500/40 text-[var(--color-text-primary)] shadow-sm' :
                hoveredId === comp.id ? 'bg-sky-500/5 border-sky-500/30' :
                'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)]'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[9.5px] font-black uppercase tracking-tight text-[var(--color-text-primary)] truncate">
                  {comp.name}
                </span>
                <span className="text-[7px] font-mono uppercase bg-[var(--color-bg-secondary)] px-1 py-0.5 rounded text-[var(--color-text-tertiary)] border border-[var(--color-border-dim)]">
                  {comp.type}
                </span>
              </div>
              <p className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase mt-1 truncate">
                {comp.purpose}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
