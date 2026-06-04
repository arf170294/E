import React from 'react';
import { motion } from 'motion/react';
import { 
  Rocket, 
  CheckCircle2, 
  Circle, 
  ArrowRight, 
  Bot, 
  Terminal, 
  ShieldCheck, 
  Globe,
  Layout,
  Code,
  Clock,
  History,
  Compass
} from 'lucide-react';
import { BrainGearsIcon as Sparkles } from './BrainGearsIcon';
import { OnboardingState, OnboardingStep } from '../types';

interface OnboardingViewProps {
  onboardingState: OnboardingState;
  onStartStep: (stepId: OnboardingStep) => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({ 
  onboardingState,
  onStartStep
}) => {
  const [sessions, setSessions] = React.useState<{id: string, name: string, date: string}[]>(() => {
    try {
      const saved = localStorage.getItem('edya_recent_sessions');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const steps = [
    {
      id: 'welcome' as OnboardingStep,
      title: 'Welcome to EDYA',
      desc: 'Get an overview of the intelligent orchestration platform and its AI-native engineering environment.',
      icon: Sparkles,
      color: 'text-blue-400',
      bg: 'bg-blue-500/5'
    },
    {
      id: 'project_creation' as OnboardingStep,
      title: 'Create Your First Project',
      desc: 'Define your first AI-managed engineering workspace with custom parameters, constraints, and boundaries.',
      icon: Layout,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/5'
    },
    {
      id: 'welcome_builder' as OnboardingStep,
      title: 'Initialise Build Workspace',
      desc: 'Experience conversational software architecture construction with EDYA using direct workspace compilers.',
      icon: Terminal,
      color: 'text-purple-400',
      bg: 'bg-purple-500/5'
    },
    {
      id: 'repo_link' as OnboardingStep,
      title: 'Connect Repositories',
      desc: 'Enable seamless Git synchronization and smart commit management with secure branch rules.',
      icon: Globe,
      color: 'text-amber-400',
      bg: 'bg-amber-500/5'
    },
    {
      id: 'retrieval_guide' as OnboardingStep,
      title: 'Architecture Retrieval',
      desc: 'Ground the AI in your local technical context by index-indexing your core documentation sheets.',
      icon: Code,
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/5'
    },
    {
      id: 'team_invite' as OnboardingStep,
      title: 'Invite Your Team',
      desc: 'Collaborate with human engineers and automated systems inside the secured governance rails.',
      icon: Bot,
      color: 'text-rose-400',
      bg: 'bg-rose-500/5'
    },
    {
      id: 'submission_guided' as OnboardingStep,
      title: 'Governance & Review',
      desc: 'Learn about the submission, automated rule assessment, and admin approval workflows.',
      icon: ShieldCheck,
      color: 'text-blue-400',
      bg: 'bg-blue-500/5'
    }
  ];

  const completedCount = onboardingState.completedSteps.length;
  const progress = onboardingState.setupProgress;

  return (
    <div className="max-w-4xl mx-auto py-6 sm:py-10 px-4 sm:px-6 space-y-10 select-none font-sans">
      
      {/* Dynamic Progress & Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 pb-6 border-b border-[var(--color-border-dim)]/40">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/10 via-[var(--color-accent-dim)] to-blue-600/10 flex items-center justify-center border border-[var(--color-accent)]/20 shadow-md shadow-blue-500/5 shrink-0">
          <Rocket className="w-5 h-5 text-[var(--color-accent)]" />
        </div>
        <div className="flex-grow space-y-0.5">
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[var(--color-text-primary)] uppercase">System Onboarding</h1>
          <p className="text-[10.5px] text-[var(--color-text-tertiary)] font-bold uppercase leading-normal max-w-xl">
            Complete the security, workflow, and orchestration setup modules to enable full conversational compilation inside EDYA.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl p-3 text-right font-sans">
          <div className="space-y-0.5">
            <div className="text-2xl font-black text-[var(--color-accent)] tracking-tighter leading-none">{progress}%</div>
            <div className="text-[8px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Progress</div>
          </div>
          <div className="w-9 h-9 rounded-full border border-[var(--color-border-strong)] flex items-center justify-center text-[10px] font-mono font-black text-[var(--color-accent)] bg-[var(--color-bg-primary)] select-none">
            {completedCount}/{steps.length}
          </div>
        </div>
      </div>

      {/* Onboarding Steps Checklist Bento Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-1 select-none">
          <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">STAGED ENROLLMENT CHECKS</span>
          <span className="text-[8.5px] font-black uppercase text-[var(--color-text-tertiary)]">Please fulfill each step sequentially</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {steps.map((step, idx) => {
            const isCompleted = onboardingState.completedSteps.includes(step.id);
            const Icon = step.icon;
            
            return (
              <motion.div 
                key={step.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                onClick={() => !isCompleted && onStartStep(step.id)}
                className={`group p-4 sm:p-5 rounded-xl border transition-all duration-300 flex flex-col gap-3.5 relative overflow-hidden ${
                  isCompleted 
                  ? 'bg-[var(--color-bg-secondary)]/25 border-[var(--color-border-dim)]/40 opacity-60' 
                  : 'bg-[var(--color-bg-secondary)]/60 border-[var(--color-border-strong)] hover:bg-[var(--color-bg-secondary)] hover:border-[var(--color-accent)] hover:shadow-md cursor-pointer'
                }`}
              >
                {isCompleted && (
                  <div className="absolute top-4 right-4 animate-in zoom-in duration-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  </div>
                )}
                
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center border border-[var(--color-border-dim)]/20 ${step.bg} ${step.color}`}>
                  <Icon className="w-4 h-4 shrink-0" />
                </div>
                
                <div className="space-y-1 flex-grow">
                  <h3 className={`text-xs font-black uppercase tracking-tight transition-colors ${isCompleted ? 'text-[var(--color-text-tertiary)] line-through decoration-1' : 'text-[var(--color-text-primary)] group-hover:text-[var(--color-accent)]'}`}>
                    {step.title}
                  </h3>
                  <p className="text-[9.5px] text-[var(--color-text-tertiary)] leading-normal font-bold uppercase">
                    {step.desc}
                  </p>
                </div>

                {!isCompleted && (
                  <div className="flex items-center gap-1.5 text-[8.5px] font-black uppercase tracking-widest text-[var(--color-accent)] mt-1.5 pt-1.5 border-t border-[var(--color-border-dim)]/45 group-hover:translate-x-1 transition-transform">
                    Execute Directive <ArrowRight className="w-3 h-3" />
                  </div>
                )}
                {isCompleted && (
                  <div className="text-[8px] font-mono text-emerald-500/70 font-black uppercase mt-1.5 pt-1.5 border-t border-[var(--color-border-dim)]/20">
                    Step Verified
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Graceful Workspace History & Recent Development Sessions Section */}
      <div className="space-y-4 pt-1">
        <div className="flex items-center justify-between pb-1 border-b border-[var(--color-border-dim)]/30">
          <div className="flex items-center gap-1.5">
            <History className="w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">RECENT WORKSPACE SESSIONS</span>
          </div>
          <span className="text-[8.5px] font-mono text-[var(--color-text-tertiary)] uppercase font-bold">History of compilation spaces</span>
        </div>

        {sessions.length === 0 ? (
          <div className="p-6 text-center rounded-xl bg-[var(--color-bg-secondary)]/30 border border-dashed border-[var(--color-border-strong)] space-y-1.5">
            <Compass className="w-5 h-5 mx-auto text-[var(--color-text-tertiary)] opacity-50" />
            <h4 className="text-[10px] font-black text-[var(--color-text-secondary)] uppercase">No prior compilation history detected</h4>
            <p className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase max-w-xs mx-auto">
              Activate an onboarding step or trigger an AI directive inside the sidebar to initialise your developer history.
            </p>
          </div>
        ) : (
          <div className="bg-[var(--color-bg-secondary)]/50 border border-[var(--color-border-strong)] rounded-xl overflow-hidden divide-y divide-[var(--color-border-dim)]/45 shadow-sm font-sans select-text">
            {sessions.map((sess, idx) => (
              <div 
                key={sess.id || idx} 
                className="flex items-center justify-between p-3 px-4 hover:bg-[var(--color-bg-secondary)] transition-colors select-text"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] flex items-center justify-center text-[var(--color-text-tertiary)]">
                    <Clock className="w-3 h-3 text-blue-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--color-text-primary)] truncate max-w-md">{sess.name}</div>
                    <div className="text-[8.5px] font-mono text-[var(--color-text-tertiary)] mt-0.5 truncate uppercase">UUID: {sess.id}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[9px] font-mono font-medium text-[var(--color-text-tertiary)]">{sess.date}</span>
                  <div className="px-1.5 py-0.2 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[7.5px] uppercase tracking-wide font-black">
                    Live Session
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Operational Testing / Action Box */}
      <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)]/80 border border-[var(--color-border-strong)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1 text-left max-w-xl">
          <h3 className="font-extrabold text-[11px] tracking-tight text-[var(--color-text-primary)] uppercase">Ready for Production-Grade Testing?</h3>
          <p className="text-[9.5px] text-[var(--color-text-tertiary)] font-bold uppercase leading-normal">
            Completing these setup gates prepares this custom EDYA instance for decentralized network staging alignments, security audits, and sandbox validation reports.
          </p>
        </div>
        <button 
          onClick={() => window.open('https://docs.edya.ai/operational-readiness', '_blank')}
          className="px-4 py-1.5 bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-secondary)] text-[8.5px] font-black uppercase tracking-wider rounded-lg border border-[var(--color-border-strong)] hover:border-[var(--color-text-primary)] transition-all cursor-pointer select-none shrink-0"
        >
          Read Core Architecture Docs
        </button>
      </div>

    </div>
  );
};
