import React, { useState } from 'react';
import { 
  Bot, Send, HelpCircle, CheckCircle, Flame,
  AlertCircle, ArrowRight, ShieldCheck, Sparkles,
  RefreshCw, Layers2, Zap, Play, CheckCircle2
} from 'lucide-react';

export interface ContextQuestion {
  id: string;
  componentId?: string;
  componentName?: string;
  question: string;
  type: 'datasource' | 'workflow' | 'authentication' | 'retention';
  options: string[];
  selectedOption?: string;
}

interface InteractiveRuntimeAgentProps {
  questions: ContextQuestion[];
  onSelectOption: (questionId: string, option: string) => void;
  onApproveAutonomousSuggestions: () => void;
  suggestionsApproved: boolean;
  onModifyRequest: (instruction: string) => void;
}

export const InteractiveRuntimeAgent: React.FC<InteractiveRuntimeAgentProps> = ({
  questions,
  onSelectOption,
  onApproveAutonomousSuggestions,
  suggestionsApproved,
  onModifyRequest
}) => {
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [modifyInputValue, setModifyInputValue] = useState('');
  const [suggestions, setSuggestions] = useState([
    { id: 's1', title: 'Generate User Audit Logs', desc: 'Auto-orchestrates transactional audit rows inside isolation cache.', active: true },
    { id: 's2', title: 'Attach Telephony Trunk', desc: 'Triggers voice gateway handshakes on table alerts.', active: true },
    { id: 's3', title: 'Telemetry WebSocket Loop', desc: 'Binds metric widgets to live event listeners.', active: true }
  ]);

  const currentQuestion = questions[activeQuestionIdx];

  const handleNext = () => {
    setActiveQuestionIdx(prev => (prev + 1) % questions.length);
  };

  const handlePrev = () => {
    setActiveQuestionIdx(prev => (prev - 1 + questions.length) % questions.length);
  };

  const handleModifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (modifyInputValue.trim()) {
      onModifyRequest(modifyInputValue);
      setModifyInputValue('');
    }
  };

  return (
    <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl overflow-hidden flex flex-col h-full text-left">
      <div className="px-4.5 py-3 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-purple-400 animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">
            Contextual Orchestration Agent & Guided Questions
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[8.5px] font-bold text-purple-400 font-mono uppercase bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/25">
          Active
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col gap-5 overflow-y-auto custom-scrollbar">
        {/* Dynamic Guided Interaction Pane */}
        {currentQuestion ? (
          <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl p-4 space-y-4">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-purple-500 shrink-0" />
                <span className="text-[9px] font-black uppercase text-purple-400 tracking-wider">
                  Question {activeQuestionIdx + 1} of {questions.length}
                </span>
              </div>
              {currentQuestion.componentName && (
                <span className="text-[7.5px] font-mono font-bold bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded uppercase border border-amber-500/20">
                  Target Component: {currentQuestion.componentName}
                </span>
              )}
            </div>

            <p className="text-[11.5px] font-bold text-[var(--color-text-primary)] leading-relaxed uppercase">
              “{currentQuestion.question}”
            </p>

            {/* Answer option buttons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {currentQuestion.options.map(opt => {
                const selected = currentQuestion.selectedOption === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => onSelectOption(currentQuestion.id, opt)}
                    className={`p-2.5 rounded-xl border text-left text-[9.5px] font-black uppercase tracking-tight transition-all block ${
                      selected 
                        ? 'bg-purple-500/10 border-purple-500/30 text-purple-400 shadow-sm' 
                        : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {/* Pagination block */}
            <div className="flex justify-between items-center pt-2.5 border-t border-[var(--color-border-dim)]/50">
              <div className="flex gap-1.5">
                <button 
                  onClick={handlePrev}
                  className="px-2.5 py-1 text-[8.5px] font-bold uppercase border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] rounded hover:bg-[var(--color-bg-secondary)]"
                >
                  Prev
                </button>
                <button 
                  onClick={handleNext}
                  className="px-2.5 py-1 text-[8.5px] font-bold uppercase border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] rounded hover:bg-[var(--color-bg-secondary)]"
                >
                  Next
                </button>
              </div>
              {currentQuestion.selectedOption && (
                <span className="text-[7.5px] font-mono text-emerald-500 font-bold uppercase flex items-center gap-1">
                  ✓ option selected (saved)
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="p-8 border border-[var(--color-border-dim)] rounded-2xl bg-[var(--color-bg-secondary)]/40 text-center text-gray-500 uppercase font-bold text-[8.5px]">
            No context questions generated
          </div>
        )}

        {/* Autonomous Suggestions (Part 11) */}
        <div className="pt-4 border-t border-[var(--color-border-dim)] space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" /> System Suggested Orchestrations
            </span>
            {suggestionsApproved ? (
              <span className="text-[8.5px] font-mono text-emerald-500 font-bold uppercase flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> APPROVED
              </span>
            ) : (
              <button 
                onClick={onApproveAutonomousSuggestions}
                className="px-2 py-0.5 text-[8px] font-black uppercase bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 rounded"
              >
                Approve Suggested
              </button>
            )}
          </div>

          <div className="space-y-2">
            {suggestions.map(s => (
              <div key={s.id} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex items-start gap-2.5">
                <div className={`p-1 rounded bg-[var(--color-bg-secondary)] mt-0.5 shrink-0 border border-[var(--color-border-dim)] ${suggestionsApproved ? 'text-emerald-500' : 'text-[var(--color-text-tertiary)]'}`}>
                  ✓
                </div>
                <div>
                  <span className="text-[9px] font-black uppercase text-[var(--color-text-primary)] block leading-none mb-1">{s.title}</span>
                  <p className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Modify Workflow refinement (Part 12) */}
        <div className="pt-4 border-t border-[var(--color-border-dim)] space-y-3">
          <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">
            Aesthetic-Preserved Modify Engine
          </span>

          <form onSubmit={handleModifySubmit} className="flex gap-2">
            <input 
              type="text" 
              placeholder="Refine component mapping / append custom integration triggers..." 
              value={modifyInputValue}
              onChange={(e) => setModifyInputValue(e.target.value)}
              className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] text-[9.5px] px-3.5 py-2 rounded-xl flex-1 text-[var(--color-text-primary)] uppercase font-medium placeholder-[var(--color-text-tertiary)]/50 focus:ring-1 focus:ring-purple-500/25 focus:outline-none"
            />
            <button 
              type="submit" 
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 transition-all rounded-xl text-white text-[9.5px] font-black uppercase tracking-tight flex items-center justify-between shrink-0"
            >
              Apply Refinement
            </button>
          </form>
          <span className="text-[7.5px] text-[var(--color-text-tertiary)] block text-center uppercase font-bold">
            * Refinements operate within design bounds to completely prevent visual breakage *
          </span>
        </div>
      </div>
    </div>
  );
};
