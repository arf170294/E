import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check, Terminal } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className }) => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(content.length < 2000);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const isLong = content.length >= 2000;

  return (
    <div className={`markdown-body ${className || ''}`}>
      <div className={`relative transition-all duration-500 overflow-hidden ${!isExpanded ? 'max-h-[600px]' : 'max-h-[none]'}`}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            code({ node, inline, className, children, ...props }: any) {
              const match = /language-(\w+)/.exec(className || '');
              const language = match ? match[1] : '';
              const codeContent = String(children).replace(/\n$/, '');

              // Detect log or terminal format
              const isTerminal = language === 'bash' || language === 'shell' || language === 'sh';
              const isLog = language === 'log' || codeContent.includes('[INFO]') || codeContent.includes('[ERROR]') || codeContent.includes('stdout:') || codeContent.includes('stderr:');

              if (!inline && (language || isLog)) {
                return (
                  <div className={`relative group my-8 rounded-2xl overflow-hidden border border-[var(--color-border-strong)] shadow-2xl transition-all ${isTerminal ? 'bg-[#0d1117]' : 'bg-[var(--color-bg-secondary)]'}`}>
                    <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--color-border-dim)] bg-black/20 backdrop-blur-md">
                      <div className="flex items-center gap-4">
                        {isTerminal ? (
                          <div className="flex gap-1.5 px-1">
                            <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
                            <div className="w-2.5 h-2.5 rounded-full bg-amber-500/50" />
                            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/50" />
                          </div>
                        ) : (
                          <Terminal className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                        )}
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--color-text-primary)]">
                            {isTerminal ? 'Operational Terminal' : language || 'System Log'}
                          </span>
                          <span className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-tight">
                            {isTerminal ? 'Shell Execution Environment' : 'Structured Data Output'}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleCopy(codeContent)}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--color-bg-primary)] hover:bg-[var(--color-accent)] hover:text-white text-[var(--color-text-secondary)] transition-all border border-[var(--color-border-strong)] text-[10px] font-black shadow-sm active:scale-95"
                      >
                        {copiedCode === codeContent ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                            AUTHORISED
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            COPY SNIPPET
                          </>
                        )}
                      </button>
                    </div>
                    <div className="relative overflow-hidden">
                      <SyntaxHighlighter
                        style={vscDarkPlus as any}
                        language={language || 'bash'}
                        PreTag="div"
                        className={`!m-0 !p-6 !text-[13px] font-mono leading-relaxed !bg-transparent custom-scrollbar`}
                        customStyle={{
                          backgroundColor: 'transparent',
                          margin: 0,
                          padding: '1.5rem',
                        }}
                        {...props}
                      >
                        {codeContent}
                      </SyntaxHighlighter>
                    </div>
                  </div>
                );
              }

              return (
                <code className="bg-[var(--color-bg-tertiary)] text-[var(--color-accent)] px-1.5 py-0.5 rounded-md font-mono text-[0.9em] border border-[var(--color-border-dim)]" {...props}>
                  {children}
                </code>
              );
            },
            table({ children }) {
              return (
                <div className="my-8 overflow-x-auto rounded-2xl border border-[var(--color-border-strong)] shadow-2xl bg-[var(--color-bg-primary)] custom-scrollbar">
                  <table className="w-full text-left border-collapse min-w-[500px]">
                    {children}
                  </table>
                </div>
              );
            },
            h1({ children }) {
              return <h1 className="text-xl sm:text-2xl font-bold uppercase tracking-[var(--tracking-platform)] text-[var(--color-text-primary)] font-platform-heading mt-8 mb-4 border-b border-[var(--color-border-dim)] pb-2">{children}</h1>;
            },
            h2({ children }) {
              return <h2 className="text-lg font-bold uppercase tracking-[var(--tracking-platform)] text-[var(--color-text-primary)] font-platform-heading mt-8 mb-4">{children}</h2>;
            },
            h3({ children }) {
              return <h3 className="text-sm font-bold uppercase tracking-[var(--tracking-platform)] text-[var(--color-text-primary)] font-platform-heading mt-6 mb-3">{children}</h3>;
            },
            h4({ children }) {
              return <h4 className="text-xs font-bold uppercase tracking-[var(--tracking-system)] text-[var(--color-text-secondary)] font-system-label mt-5 mb-2">{children}</h4>;
            },
            thead({ children }) {
              return <thead className="bg-[var(--color-bg-secondary)]/50 backdrop-blur-sm border-b border-[var(--color-border-strong)]">{children}</thead>;
            },
            th({ children }) {
              return <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-[var(--color-text-tertiary)]">{children}</th>;
            },
            td({ children }) {
              return <td className="px-6 py-4 text-[12px] border-b border-[var(--color-border-dim)] text-[var(--color-text-primary)] font-bold leading-relaxed">{children}</td>
            },
            ul({ children }) {
              return <ul className="list-disc pl-8 my-6 space-y-3 text-[13px] leading-relaxed text-[var(--color-text-primary)] dark:text-zinc-100 font-medium marker:text-[var(--color-accent)]">{children}</ul>;
            },
            ol({ children }) {
              return <ol className="list-decimal pl-8 my-6 space-y-3 text-[13px] leading-relaxed text-[var(--color-text-primary)] dark:text-zinc-100 font-medium marker:text-[var(--color-accent)]">{children}</ol>;
            },
            blockquote({ children }) {
              return (
                <blockquote className="border-l-4 border-[var(--color-accent)] bg-[var(--color-accent-dim)] px-8 py-6 my-8 italic text-[var(--color-text-secondary)] rounded-2xl border border-[var(--color-border-dim)] shadow-sm">
                  <div className="flex items-start gap-4">
                    <span className="text-4xl text-[var(--color-accent)] opacity-20 -mt-2">"</span>
                    <div className="flex-1 font-semibold leading-relaxed text-[13px]">{children}</div>
                  </div>
                </blockquote>
              );
            },
            p({ children }) {
              return <p className="mb-5 last:mb-0 leading-[1.8] text-[13px] text-[var(--color-text-primary)] dark:text-zinc-100 font-semibold tracking-tight">{children}</p>;
            }
          }}
        >
          {content}
        </ReactMarkdown>
        {isLong && !isExpanded && (
          <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[var(--color-bg-primary)] via-[var(--color-bg-primary)]/80 to-transparent flex items-end justify-center pb-8">
            <button 
              onClick={() => setIsExpanded(true)}
              className="px-8 py-3 bg-[var(--color-bg-primary)] border border-[var(--color-accent)]/30 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] text-[var(--color-accent)] shadow-2xl hover:bg-[var(--color-accent)] hover:text-white transition-all active:scale-95"
            >
              Reveal Extended Output
            </button>
          </div>
        )}
      </div>
      {isLong && isExpanded && (
        <div className="flex justify-center mt-4">
          <button 
            onClick={() => setIsExpanded(false)}
            className="px-6 py-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-full text-xs font-black uppercase tracking-widest text-[var(--color-text-tertiary)] shadow-lg hover:scale-105 transition-transform"
          >
            Show less
          </button>
        </div>
      )}
    </div>
  );
};
