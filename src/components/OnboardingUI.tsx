import React, { useState } from 'react';
import { X, ArrowRight, Info, ChevronDown, ChevronUp } from 'lucide-react';
import { BrainGearsIcon as Sparkles } from './BrainGearsIcon';
import { OnboardingHint as OnboardingHintType } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface OnboardingHintProps {
  hint: OnboardingHintType;
  onDismiss: (id: string) => void;
  onAction?: (hint: OnboardingHintType) => void;
}

export const OnboardingHint: React.FC<OnboardingHintProps> = ({ hint, onDismiss, onAction }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-[var(--color-bg-secondary)] border border-[var(--color-accent)]/30 rounded-xl p-3 shadow-lg shadow-[var(--color-accent)]/5 max-w-[280px] sm:max-w-xs relative group overflow-hidden transition-all duration-300 text-left pointer-events-auto"
    >
      {/* Decorative backdrop */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-[var(--color-accent)]/5 rounded-full -mr-12 -mt-12 blur-2xl group-hover:bg-[var(--color-accent)]/10 transition-colors pointer-events-none" />
      
      <div className="flex items-center justify-between relative z-10 gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <div className="p-1 bg-[var(--color-accent)]/10 rounded-lg text-[8px] font-black uppercase text-[var(--color-accent)] tracking-wider shrink-0 flex items-center gap-1 select-none">
            <Sparkles className="w-3 h-3 text-[var(--color-accent)]" />
            <span>Tip</span>
          </div>
          {isCollapsed && (
            <h3 className="text-[10px] font-black text-[var(--color-text-primary)] truncate uppercase tracking-tight select-none">
              {hint.title}
            </h3>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-tertiary)] rounded-md transition-all cursor-pointer"
            title={isCollapsed ? "Expand Tip" : "Collapse Tip"}
          >
            {isCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
          <button 
            onClick={() => onDismiss(hint.id)}
            className="p-1 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-tertiary)] rounded-md transition-all cursor-pointer"
            title="Dismiss Card"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {!isCollapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-2.5 relative z-10">
              <h3 className="text-[11px] font-black text-[var(--color-text-primary)] uppercase tracking-tight">
                {hint.title}
              </h3>
              <p className="text-[9.5px] text-[var(--color-text-secondary)] mt-1 font-bold leading-normal uppercase">
                {hint.message}
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between relative z-10 pt-2 border-t border-[var(--color-border-dim)]/40">
              <div className="flex items-center gap-1.5 select-none">
                <div className="w-1 h-1 rounded-full bg-[var(--color-accent)]" />
                <span className="text-[7.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">
                  Quick Tip
                </span>
              </div>
              {hint.actionLabel && (
                <button 
                  onClick={() => onAction?.(hint)}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-[var(--color-accent)] text-white rounded-lg text-[9px] font-black hover:shadow-md hover:shadow-[var(--color-accent)]/20 transition-all active:scale-95 cursor-pointer"
                >
                  <span>{hint.actionLabel}</span>
                  <ArrowRight className="w-2.5 h-2.5" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export const MiniOnboardingCard: React.FC<{ progress: number; onResume: () => void }> = ({ progress, onResume }) => (
  <div className="p-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl shadow-sm max-w-xs text-left">
    <div className="flex items-center justify-between mb-2">
      <div className="flex items-center gap-1.5">
        <Info className="w-3 h-3 text-[var(--color-accent)] shrink-0" />
        <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-primary)] block">Getting Started</span>
      </div>
      <span className="text-[8px] font-black text-[var(--color-accent)] bg-[var(--color-accent)]/15 px-1.5 py-0.2 rounded-full">{progress}%</span>
    </div>
    <div className="w-full h-1 bg-[var(--color-bg-tertiary)] rounded-full overflow-hidden mb-2.5">
      <div 
        className="h-full bg-[var(--color-accent)] transition-all duration-500" 
        style={{ width: `${progress}%` }} 
      />
    </div>
    <p className="text-[8.5px] text-[var(--color-text-secondary)] font-bold mb-2.5 uppercase tracking-tight leading-normal">Fulfill steps to activate architectural capabilities.</p>
    <button 
      onClick={onResume}
      className="w-full py-1.5 bg-[var(--color-bg-tertiary)] border border-[var(--color-border-dim)] rounded-lg text-[9px] font-black text-[var(--color-text-primary)] hover:border-[var(--color-accent)]/30 hover:text-[var(--color-accent)] transition-all cursor-pointer"
    >
      Continue Setup
    </button>
  </div>
);
