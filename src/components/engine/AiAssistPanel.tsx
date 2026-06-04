import React, { useRef, useEffect, useState } from 'react';
import { 
  Sparkles, 
  Bot, 
  HelpCircle, 
  Cpu, 
  Send, 
  X, 
  RefreshCw, 
  Check, 
  Copy, 
  ChevronRight, 
  FileCode, 
  Gauge, 
  Hammer,
  FileBadge,
  AlertTriangle,
  Activity,
  Fingerprint,
  Undo,
  BrainCircuit,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import Markdown from 'react-markdown';
import { REGISTERED_FOUNDATION_AGENTS, IntelligentAgent } from '../../services/aiAgentFoundations';
import { projectMemoryService } from '../../services/projectMemoryService';

export interface AiMessage {
  role: 'user' | 'assistant';
  text: string;
  suggestion?: string;
  action?: string;
  confidence?: 'High Confidence' | 'Likely Fix' | 'Experimental Suggestion';
  confidenceRationale?: string;
  explanationReasoning?: string; // Storing the "Why suggested" response
  loadingReasoning?: boolean;
}

interface AiAssistPanelProps {
  isOpen: boolean;
  onClose: () => void;
  loading: boolean;
  error: string;
  history: AiMessage[];
  input: string;
  setInput: (value: string) => void;
  onAction: (action: 'explain' | 'refactor' | 'performance' | 'convert_typescript' | 'custom' | 'diagnose' | 'why_suggestion', messageIndex?: number) => void;
  onApplySuggestion: (suggestion: string) => void;
  autocompleteEnabled: boolean;
  setAutocompleteEnabled: (enabled: boolean) => void;
  hasSelection: boolean;
  onClearHistory: () => void;
  activeMode: 'minimal' | 'assistive' | 'runtime-aware' | 'deep-engineering';
  onChangeMode: (mode: 'minimal' | 'assistive' | 'runtime-aware' | 'deep-engineering') => void;
  editorValue: string;
  selectedText: string;
  lastRuntimeError?: string;
}

export const AiAssistPanel: React.FC<AiAssistPanelProps> = ({
  isOpen,
  onClose,
  loading,
  error,
  history,
  input,
  setInput,
  onAction,
  onApplySuggestion,
  autocompleteEnabled,
  setAutocompleteEnabled,
  hasSelection,
  onClearHistory,
  activeMode,
  onChangeMode,
  editorValue,
  selectedText,
  lastRuntimeError
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showAgents, setShowAgents] = useState(false);
  
  // Track which suggestions are in diff mode vs unified mode
  const [diffViewConfig, setDiffViewConfig] = useState<Record<number, boolean>>({});
  // Track rejected suggestions
  const [rejectedSuggestions, setRejectedSuggestions] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, loading]);

  if (!isOpen) return null;

  // Simple line-by-line diff generator
  const renderInlineDiff = (original: string, proposal: string) => {
    const origLines = (original || "").split('\n').slice(0, 40); // Limit size for UI elegance
    const propLines = (proposal || "").split('\n').slice(0, 40);

    const isDifferent = original.trim() !== proposal.trim();

    if (!isDifferent || !original) {
      return (
        <div className="text-[10px] space-y-1">
          <div className="text-[8px] text-zinc-500 uppercase font-black tracking-wider mb-1">Proposed Code Block:</div>
          <pre className="p-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg text-[9px] font-mono text-emerald-400 overflow-x-auto whitespace-pre no-scrollbar">
            {proposal}
          </pre>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2 text-[9px]">
          <div>
            <span className="text-red-400 font-extrabold uppercase tracking-widest text-[8px] block mb-1">◀ Current Selection</span>
            <div className="border border-red-500/20 bg-red-500/5 rounded-lg p-2 max-h-[160px] overflow-auto no-scrollbar font-mono text-[9px] text-red-300 whitespace-pre">
              {origLines.map((l, i) => (
                <div key={i} className="truncate select-none"><span className="text-red-500/40 select-none mr-1.5">{i+1}</span>- {l}</div>
              ))}
              {origLines.length === 40 && <div className="text-zinc-600 italic">...truncated...</div>}
            </div>
          </div>
          <div>
            <span className="text-emerald-400 font-extrabold uppercase tracking-widest text-[8px] block mb-1">▶ Proposed Patch</span>
            <div className="border border-emerald-500/20 bg-emerald-500/5 rounded-lg p-2 max-h-[160px] overflow-auto no-scrollbar font-mono text-[9px] text-emerald-300 whitespace-pre">
              {propLines.map((l, i) => (
                <div key={i} className="truncate select-none"><span className="text-emerald-500/40 select-none mr-1.5">{i+1}</span>+ {l}</div>
              ))}
              {propLines.length === 40 && <div className="text-zinc-600 italic">...truncated...</div>}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-80 border-l border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] flex flex-col h-full shrink-0 select-none overflow-hidden relative" id="edya-ai-assist-sidebar">
      
      {/* Sidebar Header */}
      <div className="h-10 border-b border-[var(--color-border-dim)] px-2.5 flex items-center justify-between bg-[var(--color-bg-primary)]">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-orange-400 animate-pulse" />
          <span className="text-[10px] uppercase font-black tracking-widest text-[var(--color-text-primary)]">EDYA AI CODER</span>
        </div>
        <div className="flex items-center gap-1">
          {/* Assist Modes Selector Selector */}
          <select 
            value={activeMode}
            onChange={(e) => onChangeMode(e.target.value as any)}
            className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[9px] font-black uppercase text-[var(--color-text-secondary)] rounded-md px-1 py-0.5 cursor-pointer focus:outline-none focus:border-[var(--color-accent)] font-sans"
            title="AI Observability Mode"
          >
            <option value="minimal">Minimal</option>
            <option value="assistive">Assistive</option>
            <option value="runtime-aware">Runtime-Aware</option>
            <option value="deep-engineering">Deep Eng</option>
          </select>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-[var(--color-bg-tertiary)] hover:text-[var(--color-text-primary)] text-[var(--color-text-tertiary)] rounded-md transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Mode Status Notice Banner */}
      <div className="px-3 py-1 bg-[var(--color-bg-tertiary)]/70 text-[8px] font-black text-[var(--color-text-tertiary)] border-b border-[var(--color-border-dim)] flex items-center justify-between font-sans">
        <span className="uppercase tracking-widest text-[7px]">MODE CONFIG:</span>
        <span className="text-[var(--color-accent)] uppercase tracking-wider">
          {activeMode === 'minimal' && 'Ghost completed inline text only'}
          {activeMode === 'assistive' && 'Direct suggestions + prompt inputs'}
          {activeMode === 'runtime-aware' && 'Diagnostics telemetry live feed enabled'}
          {activeMode === 'deep-engineering' && 'Deep architecture context analysis enabled'}
        </span>
      </div>

      {/* Message & Actions Body */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4 flex flex-col no-scrollbar bg-[var(--color-bg-tertiary)]/30" ref={scrollRef}>
        
        {/* CRITICAL RUNTIME ERROR OBSERVER BANNER (If present & Runtime Aware is enabled) */}
        {activeMode !== 'minimal' && (activeMode === 'runtime-aware' || activeMode === 'deep-engineering') && lastRuntimeError && (
          <div className="p-2.5 bg-red-500/10 border border-red-500/30 rounded-xl flex flex-col gap-1.5 animate-pulse relative">
            <div className="flex items-center gap-1.5 text-red-400 text-[10px] font-extrabold uppercase tracking-wide">
              <AlertTriangle className="w-3.5 h-3.5" />
              Runtime Error Event Captured
            </div>
            <p className="text-[9px] text-red-200 font-mono leading-tight max-h-[50px] overflow-hidden text-ellipsis line-clamp-2 select-text">
              {lastRuntimeError}
            </p>
            <button
              onClick={() => onAction('diagnose')}
              className="py-1 px-2.5 bg-red-600 hover:bg-red-500 text-white text-[8px] font-black uppercase tracking-widest rounded-md shadow-sm transition-colors text-center cursor-pointer font-sans"
            >
              Ask EDYA to Troubleshoot & Compile
            </button>
          </div>
        )}

        {/* Dynamic Diagnostics / Telemetry Info segment */}
        {activeMode !== 'minimal' && (
          <div className="px-2.5 py-1.5 bg-[var(--color-bg-primary)]/80 rounded-xl border border-[var(--color-border-dim)] flex items-center justify-between text-[10px] text-[var(--color-text-secondary)] font-sans">
            <span className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
              Diagnostics:
            </span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span className="font-extrabold text-[8px] uppercase text-emerald-400">Preview Active</span>
            </span>
          </div>
        )}

        {/* Multi-Agent status footer toggle */}
        {activeMode !== 'minimal' && (
          <div className="border border-[var(--color-border-dim)] rounded-xl bg-[var(--color-bg-primary)]/50 overflow-hidden">
            <button
              onClick={() => setShowAgents(!showAgents)}
              className="w-full px-2.5 py-1.5 flex items-center justify-between text-[10px] font-black uppercase text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-primary)]/80 transition-all cursor-pointer font-sans"
            >
              <span className="flex items-center gap-1.5">
                <BrainCircuit className="w-3.5 h-3.5 text-orange-400" />
                Intelligent Agent Grid
              </span>
              <span className="text-[8px] px-1.5 py-0.5 rounded bg-[var(--color-bg-tertiary)] text-[var(--color-text-tertiary)]">
                {showAgents ? 'Collapse' : 'Expand (6 Agents)'}
              </span>
            </button>
            {showAgents && (
              <div className="p-2 border-t border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] text-[9px] space-y-2 max-h-[140px] overflow-y-auto no-scrollbar font-sans">
                {REGISTERED_FOUNDATION_AGENTS.map((agent) => (
                  <div key={agent.id} className="flex items-center justify-between border-b border-[var(--color-border-dim)]/40 pb-1 last:border-0 last:pb-0">
                    <div className="min-w-0">
                      <div className="font-black text-[var(--color-text-primary)] flex items-center gap-1">
                        <span className="w-1 h-1 rounded-full bg-emerald-400" />
                        {agent.name}
                      </div>
                      <div className="text-[8px] text-[var(--color-text-tertiary)] truncate">{agent.role}</div>
                    </div>
                    <span className="px-1 bg-[var(--color-bg-tertiary)] text-[8px] font-mono text-emerald-400 rounded">
                      IDLE
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Action Grid Matrix (Disabled in Minimal Mode to avoid clutter) */}
        {activeMode !== 'minimal' && (
          <div className="space-y-1.5 select-none font-sans">
            <span className="text-[8px] uppercase font-black tracking-widest text-[var(--color-text-tertiary)] block mb-1">LIGHTWEIGHT ENG DIRECTIVES</span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() => onAction('explain')}
                className="flex items-center gap-1.5 p-2 bg-[var(--color-bg-primary)]/50 hover:bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl text-left hover:border-[var(--color-accent)] transition-all group cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5 text-blue-400 group-hover:scale-110 transition-transform" />
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-[var(--color-text-primary)]">Explain</div>
                  <div className="text-[8px] text-[var(--color-text-tertiary)] truncate">Deconstruct selection</div>
                </div>
              </button>
              <button
                onClick={() => onAction('refactor')}
                className="flex items-center gap-1.5 p-2 bg-[var(--color-bg-primary)]/50 hover:bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl text-left hover:border-[var(--color-accent)] transition-all group cursor-pointer"
              >
                <Hammer className="w-3.5 h-3.5 text-orange-400 group-hover:scale-110 transition-transform" />
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-[var(--color-text-primary)]">Refactor</div>
                  <div className="text-[8px] text-[var(--color-text-tertiary)] truncate">Polished layout overrides</div>
                </div>
              </button>
              <button
                onClick={() => onAction('performance')}
                className="flex items-center gap-1.5 p-2 bg-[var(--color-bg-primary)]/50 hover:bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl text-left hover:border-[var(--color-accent)] transition-all group cursor-pointer"
              >
                <Gauge className="w-3.5 h-3.5 text-purple-400 group-hover:scale-110 transition-transform" />
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-[var(--color-text-primary)]">Optimize</div>
                  <div className="text-[8px] text-[var(--color-text-tertiary)] truncate">Check memory/renders</div>
                </div>
              </button>
              <button
                onClick={() => onAction('convert_typescript')}
                className="flex items-center gap-1.5 p-2 bg-[var(--color-bg-primary)]/50 hover:bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl text-left hover:border-[var(--color-accent)] transition-all group cursor-pointer"
              >
                <FileBadge className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition-transform" />
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-[var(--color-text-primary)]">Type Safe</div>
                  <div className="text-[8px] text-[var(--color-text-tertiary)] truncate">Convert to TS</div>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* History Area */}
        <div className="flex-1 space-y-4 min-h-[140px]">
          {activeMode === 'minimal' ? (
            <div className="h-full flex flex-col items-center justify-center opacity-35 text-center py-6 gap-2 select-none">
              <BrainCircuit className="w-8 h-8 text-[var(--color-text-tertiary)] animate-pulse" />
              <div className="text-[9px] uppercase font-bold tracking-wider text-[var(--color-text-tertiary)] font-mono">
                Minimal Mode Enabled.<br />
                <span className="font-medium normal-case font-sans">Predictive Autocomplete active directly in code editor frame. Panels collapsed.</span>
              </div>
            </div>
          ) : history.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center opacity-30 text-center py-6 gap-2 select-none">
              <Bot className="w-8 h-8 text-[var(--color-text-tertiary)]" />
              <div className="text-[9px] uppercase font-bold tracking-wider text-[var(--color-text-tertiary)] font-sans">
                AI Assistant Idle.<br />
                <span className="font-medium normal-case">Trigger an engineering directive or enter a custom prompt.</span>
              </div>
            </div>
          ) : (
            <div className="space-y-3.5">
              {history.map((msg, index) => {
                const isRejected = rejectedSuggestions[index] === true;
                if (isRejected) return null;

                const isDiffActive = diffViewConfig[index] === true;

                return (
                  <div 
                    key={index} 
                    className={`flex flex-col gap-1.5 ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    {/* Sender label */}
                    <span className="text-[8px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] opacity-60 font-mono">
                      {msg.role === 'user' ? 'Developer' : 'EDYA Intelligence'}
                    </span>

                    {/* Message Bubble container */}
                    <div className={`p-3 rounded-2xl border text-xs max-w-full leading-relaxed overflow-x-auto ${
                      msg.role === 'user' 
                        ? 'bg-[var(--color-accent)]/10 text-[var(--color-text-primary)] border-[var(--color-accent)]/20' 
                        : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] border-[var(--color-border-dim)]'
                    }`}>
                      {msg.role === 'assistant' ? (
                        <div className="markdown-body select-text space-y-2 prose prose-invert max-w-none text-xs leading-normal font-sans">
                          <Markdown>{msg.text}</Markdown>
                        </div>
                      ) : (
                        <span className="font-medium select-text">{msg.text}</span>
                      )}

                      {/* Proposal Code Patch Diff Render if suggestion exists */}
                      {msg.role === 'assistant' && msg.suggestion && (
                        <div className="border border-[var(--color-border-strong)] rounded-xl overflow-hidden mt-3 shadow-md bg-[var(--color-bg-primary)]">
                          
                          {/* Suggestion Top segment with dynamic confidence ratings! */}
                          <div className="bg-[var(--color-bg-secondary)] px-2.5 py-1.5 border-b border-[var(--color-border-dim)] flex flex-col gap-1.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[8px] uppercase tracking-widest font-black text-[var(--color-accent)] flex items-center gap-1 font-sans">
                                <Sparkles className="w-3 h-3 text-[var(--color-accent)] shrink-0" />
                                Suggested by EDYA
                              </span>
                              <div className="flex items-center gap-1">
                                <span className="text-[7px] text-[var(--color-text-tertiary)] uppercase font-mono mr-1">Confidence Indicator:</span>
                                <span className={`text-[8px] uppercase tracking-wider font-extrabold flex items-center gap-1 p-0.5 px-1.5 rounded bg-[var(--color-bg-tertiary)] ${
                                  msg.confidence === 'High Confidence' ? 'text-emerald-400' :
                                  msg.confidence === 'Likely Fix' ? 'text-violet-400' : 'text-amber-400'
                                }`}>
                                  {msg.confidence || 'Likely Fix'}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center justify-between mt-1 pt-1 border-t border-[var(--color-border-dim)]/40">
                              <span className="text-[8px] text-[var(--color-text-tertiary)] uppercase font-sans font-semibold">Workspace Controls</span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => setDiffViewConfig(prev => ({ ...prev, [index]: !prev[index] }))}
                                  className={`px-2 py-0.5 rounded text-[8px] font-sans border transition-colors cursor-pointer ${
                                    isDiffActive 
                                      ? 'bg-purple-600/25 border-purple-500/40 text-purple-300 hover:bg-purple-600/40' 
                                      : 'bg-[var(--color-bg-tertiary)] hover:bg-[var(--color-bg-primary)] text-[8px] text-[var(--color-text-secondary)] border-[var(--color-border-dim)]'
                                  }`}
                                  title="Toggle safe patch preview"
                                >
                                  {isDiffActive ? 'Dismiss Patch Preview' : 'Preview Patch'}
                                </button>
                                <button
                                  onClick={() => {
                                    navigator.clipboard.writeText(msg.suggestion || '');
                                  }}
                                  className="p-1 px-1.5 hover:bg-[var(--color-bg-tertiary)] text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] rounded text-[8px] flex items-center gap-1 cursor-pointer border border-transparent hover:border-[var(--color-border-dim)]"
                                  title="Copy pure code block to clipboard"
                                >
                                  <Copy className="w-2.5 h-2.5" />
                                  Copy
                                </button>
                              </div>
                            </div>
                            
                            {/* Confidence rationale summary */}
                            {msg.confidenceRationale && (
                              <div className="text-[8px] text-[var(--color-text-tertiary)] font-mono leading-tight bg-[var(--color-bg-primary)]/40 p-1.5 rounded-lg border border-[var(--color-border-dim)]/45">
                                <span className="text-[var(--color-text-secondary)] font-extrabold font-sans">RATIONALE:</span> {msg.confidenceRationale}
                              </div>
                            )}
                          </div>

                          {/* Split diff side-by-side or clean view of suggestion code */}
                          <div className="p-2 bg-[var(--color-bg-primary)]/80 select-text">
                            {isDiffActive ? (
                              renderInlineDiff(selectedText || editorValue, msg.suggestion)
                            ) : (
                              <pre className="p-2 text-[9px] text-[#A0AEC0] font-mono leading-normal max-h-[160px] overflow-auto select-text whitespace-pre no-scrollbar border border-[var(--color-border-dim)] rounded-lg bg-[var(--color-bg-primary)]">
                                {msg.suggestion}
                              </pre>
                            )}
                          </div>

                          {/* EXPLAINABILITY SUBSECTION: Why Suggested */}
                          {msg.explanationReasoning ? (
                            <div className="p-2.5 bg-zinc-900/40 border-t border-[var(--color-border-dim)] text-[9px] font-mono leading-normal select-text space-y-1">
                              <span className="text-[var(--color-accent)] font-black uppercase text-[8px] flex items-center gap-1 font-sans">
                                <BrainCircuit className="w-3.5 h-3.5" />
                                EDYA Rationalization Report
                              </span>
                              <div className="prose prose-invert max-w-none text-[9px] leading-relaxed text-[#A0AEC0] font-sans">
                                <Markdown>{msg.explanationReasoning}</Markdown>
                              </div>
                            </div>
                          ) : msg.loadingReasoning ? (
                            <div className="p-2 border-t border-[var(--color-border-dim)]/40 flex items-center gap-1.5 text-[8px] text-zinc-500 font-mono">
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              Deconstructing compilation decisions...
                            </div>
                          ) : (
                            <div className="px-2 pb-2 bg-[var(--color-bg-primary)]/80 text-right animate-in fade-in duration-100">
                              <button
                                onClick={() => onAction('why_suggestion', index)}
                                className="text-[8px] text-zinc-500 hover:text-[var(--color-accent)] font-extrabold uppercase tracking-wider font-sans underline cursor-pointer"
                              >
                                Why did EDYA suggest this patch?
                              </button>
                            </div>
                          )}

                          {/* REJECT & APPLY DUAL CONTROLS */}
                          <div className="p-2.5 bg-[var(--color-bg-secondary)] border-t border-[var(--color-border-dim)] flex items-center gap-1.5">
                            <button
                              onClick={() => setRejectedSuggestions(prev => ({ ...prev, [index]: true }))}
                              className="w-1/3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-red-400 text-[8px] font-black uppercase tracking-wider rounded-lg border border-zinc-700/60 transition-colors cursor-pointer"
                            >
                              Reject Suggestion
                            </button>
                            <button
                              onClick={() => {
                                onApplySuggestion(msg.suggestion || '');
                                // Record in memory preference
                                const errorReason = msg.confidenceRationale || "Applied code refinement";
                                projectMemoryService.recordResolvedError(errorReason);
                              }}
                              className="w-2/3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[9px] font-black uppercase tracking-wider rounded-lg shadow-sm transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                              Apply Suggestion
                            </button>
                          </div>

                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Loading / Processing display */}
        {loading && (
          <div className="flex items-center gap-2.5 p-3 bg-[var(--color-bg-primary)]/40 rounded-xl border border-[var(--color-border-dim)]">
            <RefreshCw className="w-3.5 h-3.5 text-[var(--color-accent)] animate-spin" />
            <span className="text-[10px] font-mono text-[var(--color-text-secondary)]">Assembling predictive recommendations...</span>
          </div>
        )}

        {/* Error Notice */}
        {error && (
          <div className="p-3 bg-red-500/5 border border-red-500/10 text-red-400 text-[10px] rounded-xl flex flex-col gap-1 leading-relaxed">
            <span className="font-bold uppercase tracking-wider text-[8px] font-sans">Assist Error</span>
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Input Prompter Footer */}
      <div className="p-2.5 border-t border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] flex flex-col gap-2 shrink-0">
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            if (!input.trim() || loading) return;
            onAction('custom');
          }}
          className="flex items-center gap-1.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] focus-within:border-[var(--color-accent)] rounded-xl px-2.5 py-1.5 transition-all w-full"
        >
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading || activeMode === 'minimal'}
            placeholder={activeMode === 'minimal' ? 'Prompt locked in Minimal Mode' : 'Ask EDYA to construct...'}
            className="flex-1 bg-transparent border-none text-[11px] text-[var(--color-text-primary)] placeholder-zinc-500 focus:outline-none focus:ring-0 leading-tight py-0.5"
          />
          <button 
            type="submit"
            disabled={!input.trim() || loading || activeMode === 'minimal'}
            className={`p-1.5 rounded-lg transition-all ${
              input.trim() && !loading && activeMode !== 'minimal'
                ? 'bg-[var(--color-accent)] text-white cursor-pointer' 
                : 'text-zinc-600'
            }`}
          >
            <Send className="w-3 h-3" />
          </button>
        </form>

        {/* Console logs clear options */}
        {history.length > 0 && activeMode !== 'minimal' && (
          <button 
            onClick={onClearHistory}
            className="text-center text-[9px] text-[var(--color-text-tertiary)] hover:text-red-400 uppercase tracking-widest font-black transition-colors py-0.5 cursor-pointer font-sans"
          >
            Clear Conversation Logs
          </button>
        )}
      </div>
    </div>
  );
};

export default AiAssistPanel;
