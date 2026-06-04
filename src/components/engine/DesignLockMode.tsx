import React, { useState } from 'react';
import { 
  Lock, Unlock, ShieldAlert, AlignLeft, 
  Type, Move, Grid, Smartphone, Play, 
  HelpCircle, RefreshCw, CheckCircle, Flame
} from 'lucide-react';

interface DesignLockModeProps {
  onToggleLock: (active: boolean) => void;
  isLocked: boolean;
  onUpdateSettings: (settings: Record<string, boolean>) => void;
  lockSettings: Record<string, boolean>;
}

export const DesignLockMode: React.FC<DesignLockModeProps> = ({
  onToggleLock,
  isLocked,
  onUpdateSettings,
  lockSettings
}) => {
  const [showExplanation, setShowExplanation] = useState(false);

  const toggleSetting = (key: string) => {
    onUpdateSettings({
      ...lockSettings,
      [key]: !lockSettings[key]
    });
  };

  const parametersList = [
    { key: 'preserveSpacing', label: 'Strict Horizontal & Vertical Spacings', icon: Move, description: 'Locks absolute padding and gap constraints between card slots.' },
    { key: 'preserveTypography', label: 'Locked Type Scale & Weight Pairs', icon: Type, description: 'Prevents the AI from downgrading Space Grotesk or Mono layout pairs.' },
    { key: 'preserveAlignment', label: 'Symmetrical Layout Alignment Guard', icon: AlignLeft, description: 'Forces strict grid lines and alignment rules horizontally.' },
    { key: 'preserveFidelity', label: 'Zero Visual Drift Guard', icon: Grid, description: 'Restricts downstream code modification to preserve visual tokens.' }
  ];

  return (
    <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl overflow-hidden flex flex-col h-full text-left">
      <div className="px-4.5 py-3 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isLocked ? (
            <Lock className="w-4 h-4 text-emerald-500 animate-pulse" />
          ) : (
            <Unlock className="w-4 h-4 text-gray-400" />
          )}
          <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">
            Design Consistency Safeguards (Design Lock)
          </span>
        </div>
        <button 
          onClick={() => onToggleLock(!isLocked)}
          className={`px-3 py-1 text-[8.5px] font-black uppercase tracking-wider rounded-lg border transition-all ${
            isLocked 
              ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/30' 
              : 'bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-tertiary)] text-[var(--color-text-secondary)] border-[var(--color-border-strong)]'
          }`}
        >
          {isLocked ? 'Lock Status: ACTIVE' : 'Lock Status: DEACTIVATED'}
        </button>
      </div>

      <div className="p-5 flex-1 space-y-5 overflow-y-auto custom-scrollbar">
        {/* Locking Banner info box */}
        <div className={`p-4 rounded-xl border flex gap-3.5 items-start ${
          isLocked 
            ? 'bg-emerald-500/5 border-emerald-500/10' 
            : 'bg-amber-500/5 border-amber-500/10'
        }`}>
          {isLocked ? (
            <Lock className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
          ) : (
            <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          )}
          <div className="space-y-1">
            <h4 className={`text-[10px] font-black uppercase tracking-wide ${
              isLocked ? 'text-emerald-400' : 'text-amber-500'
            }`}>
              {isLocked ? 'Design Aesthetics Frozen Successfully' : 'Risk of Aesthetic Drift Warning'}
            </h4>
            <p className="text-[9.5px] font-medium leading-relaxed text-[var(--color-text-tertiary)] uppercase">
              {isLocked 
                ? 'DOWNSTREAM GENERATION SYSTEMS AND MODIFICATION WORKFLOWS ARE TO STRICLY RESPECT PLATFORM COMPONENT TOKEN CONSTRAINTS without visual decay.' 
                : 'Generators might shift margins, font-sizes, and colour pairings during structural code updates. Activate lock to ensure complete fidelity.'}
            </p>
          </div>
        </div>

        {/* Individual Locks Toggle list */}
        <div className="space-y-3">
          <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">
            Freeze-Lock System Directives
          </span>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {parametersList.map(item => {
              const Icon = item.icon;
              const active = lockSettings[item.key];
              return (
                <button
                  key={item.key}
                  disabled={!isLocked}
                  onClick={() => toggleSetting(item.key)}
                  className={`p-3.5 rounded-xl border text-left transition-all relative flex gap-3 items-start select-none ${
                    !isLocked ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'
                  } ${
                    active && isLocked
                      ? 'bg-[var(--color-bg-secondary)] border-emerald-500/40 text-[var(--color-text-primary)] shadow-sm' 
                      : 'bg-[var(--color-bg-secondary)]/50 border-[var(--color-border-dim)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)]'
                  }`}
                >
                  <div className={`p-1.5 rounded-lg border shrink-0 ${
                    active && isLocked ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] text-[var(--color-text-tertiary)]'
                  }`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[9.5px] font-black uppercase block">{item.label}</span>
                    <span className="text-[8px] font-bold text-[var(--color-text-tertiary)] block uppercase leading-snug">
                      {item.description}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Responsive Inference stacking behavior preview panel */}
        <div className="pt-4 border-t border-[var(--color-border-dim)] space-y-3">
          <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">
            Responsive Layout Inferences
          </span>
          <div className="grid grid-cols-3 gap-2 text-center text-[8.5px] font-semibold text-[var(--color-text-secondary)] uppercase">
            <div className="p-2.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg space-y-1">
              <span className="text-[10px] font-black text-[var(--color-text-primary)]">DESKTOP</span>
              <p className="text-[7.5px] text-[var(--color-text-tertiary)] uppercase font-mono">12 Grid (Normal)</p>
            </div>
            <div className="p-2.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg space-y-1">
              <span className="text-[10px] font-black text-amber-500">TABLET</span>
              <p className="text-[7.5px] text-[var(--color-text-tertiary)] uppercase font-mono">6 GRID (Inferred)</p>
            </div>
            <div className="p-2.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg space-y-1">
              <span className="text-[10px] font-black text-sky-500">MOBILE</span>
              <p className="text-[7.5px] text-[var(--color-text-tertiary)] uppercase font-mono">FLOW STACK (Sequential)</p>
            </div>
          </div>
          <span className="text-[7.5px] text-[var(--color-text-tertiary)] block uppercase font-bold text-center">
            * VISUAL ENGINE automatically appends tailwind responsive prefixes on compiling target layout tree *
          </span>
        </div>
      </div>
    </div>
  );
};
