import React, { useState, useEffect, useRef } from 'react';
import { 
  Terminal, 
  Activity, 
  Layers, 
  Cpu, 
  AlertTriangle, 
  Wifi, 
  Trash2, 
  ChevronDown, 
  ChevronUp, 
  Settings, 
  CheckCircle,
  Play,
  PlayCircle
} from 'lucide-react';
import { debugLogService, DebugEvent } from '../../services/debugLogService';

interface DebugPanelProps {
  onHeightChange?: (height: number) => void;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideHeader?: boolean;
}

export const DebugPanel: React.FC<DebugPanelProps> = ({ onHeightChange, isOpen: controlledIsOpen, onOpenChange, hideHeader }) => {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalIsOpen;
  const setIsOpen = (open: boolean) => {
    if (onOpenChange) {
      onOpenChange(open);
    } else {
      setInternalIsOpen(open);
    }
  };

  const [panelHeight, setPanelHeight] = useState(240);
  const [activeTab, setActiveTab] = useState<'runtime' | 'render' | 'hydration' | 'ai' | 'errors' | 'network' | 'tree'>(() => {
    return (localStorage.getItem('edya_debug_active_tab') as any) || 'runtime';
  });
  const [events, setEvents] = useState<DebugEvent[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'all' | 'high'>('all');
  const isResizing = useRef(false);

  useEffect(() => {
    localStorage.setItem('edya_debug_active_tab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    // Subscribe to real runtime debugger logs
    const unsubscribe = debugLogService.subscribe((newEvents) => {
      setEvents(newEvents);
    });
    return () => unsubscribe();
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    isResizing.current = true;
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isResizing.current) return;
    const windowHeight = window.innerHeight;
    const newHeight = windowHeight - e.clientY;
    // Set boundaries (min 150px, max 80% of screen)
    const boundedHeight = Math.max(150, Math.min(newHeight, windowHeight * 0.8));
    setPanelHeight(boundedHeight);
    if (onHeightChange) {
      onHeightChange(boundedHeight);
    }
  };

  const handleMouseUp = () => {
    isResizing.current = false;
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  };

  const clearLogs = () => {
    debugLogService.clear();
  };

  // Filter events based on active tab category mapping, text queries, and severity filtering
  const filteredEvents = events.filter(evt => {
    let matchesTab = false;
    const isErrorOrCrash = evt.category === 'error' || 
                         evt.message.toLowerCase().includes('fail') || 
                         evt.message.toLowerCase().includes('crash') || 
                         evt.message.toLowerCase().includes('exception') || 
                         evt.message.toLowerCase().includes('rejected');

    if (activeTab === 'errors') {
      matchesTab = isErrorOrCrash;
    } else if (activeTab === 'tree') {
      matchesTab = evt.category === 'components';
    } else {
      matchesTab = (evt.category as string) === activeTab;
    }

    if (!matchesTab) return false;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const messageMatches = evt.message.toLowerCase().includes(query);
      const detailsMatches = evt.details ? JSON.stringify(evt.details).toLowerCase().includes(query) : false;
      const categoryMatches = (evt.category as string).toLowerCase().includes(query);
      if (!messageMatches && !detailsMatches && !categoryMatches) return false;
    }

    if (severityFilter === 'high') {
      if (!isErrorOrCrash && !evt.message.toLowerCase().includes('abort') && !evt.message.toLowerCase().includes('timeout')) {
        return false;
      }
    }

    return true;
  });

  const getTabIcon = (tab: typeof activeTab) => {
    switch (tab) {
      case 'runtime': return <Terminal className="w-3.5 h-3.5" />;
      case 'render': return <Activity className="w-3.5 h-3.5" />;
      case 'hydration': return <CheckCircle className="w-3.5 h-3.5" />;
      case 'ai': return <Cpu className="w-3.5 h-3.5" />;
      case 'errors': return <AlertTriangle className="w-3.5 h-3.5 text-red-400" />;
      case 'network': return <Wifi className="w-3.5 h-3.5" />;
      case 'tree': return <Layers className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div 
      className={`bg-[var(--color-bg-primary)] flex flex-col transition-all duration-300 relative select-none shrink-0 ${
        isOpen 
          ? 'border-t border-[var(--color-border-dim)]' 
          : (hideHeader ? 'h-0 border-t-0 overflow-hidden' : 'border-t border-[var(--color-border-dim)] h-10')
      }`}
      style={isOpen ? { height: `${panelHeight}px` } : (hideHeader ? { height: '0px' } : {})}
      id="edya-debugger-panel"
    >
      {/* Draggable Resizer Bar (Only shows when opened) */}
      {isOpen && (
        <div 
          onMouseDown={handleMouseDown}
          className="absolute -top-[3px] left-0 right-0 h-[6px] cursor-ns-resize hover:bg-[var(--color-accent)]/50 transition-colors z-[100]"
          title="Drag to resize panel"
        />
      )}

      {/* Panel Toolbar Header */}
      {(!hideHeader || isOpen) && (
        <div className={`${hideHeader ? 'h-8' : 'h-10'} bg-[var(--color-bg-secondary)] border-b border-[var(--color-border-dim)] px-4 flex items-center justify-between shrink-0 select-none z-10`}>
          <div className="flex items-center gap-4">
            {!hideHeader ? (
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsOpen(!isOpen)}
                  className="flex items-center gap-2 hover:bg-[var(--color-bg-tertiary)] hover:text-[var(--color-text-primary)] px-2.5 py-1.5 rounded-xl transition-all cursor-pointer text-[10px] font-black uppercase text-[var(--color-text-secondary)]"
                  title="Toggle Debugger Drawer"
                  id="edya-debugger-toggle-btn"
                >
                  {isOpen ? <ChevronDown className="w-3.5 h-3.5 text-amber-500" /> : <ChevronUp className="w-3.5 h-3.5 text-emerald-500" />}
                  <span>Debug Panel</span>
                </button>
                <div className="flex items-center gap-1.5 text-[9px] font-mono leading-none lowercase tracking-normal">
                  <span className="bg-sky-50 dark:bg-sky-950/30 text-sky-600 dark:text-sky-400 px-1.5 py-0.5 rounded font-bold border border-sky-100 dark:border-sky-500/20">
                    {events.length} logs
                  </span>
                  <span className="bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 px-1.5 py-0.5 rounded font-bold border border-red-150 dark:border-red-500/20">
                    {events.filter(e => e.category === 'error').length} errors
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-[10px] uppercase font-black tracking-wider text-[var(--color-text-tertiary)]">
                <span>Console Diagnostics</span>
              </div>
            )}
          </div>

          {/* Tab Selection */}
          {isOpen && (
            <div className="flex items-center bg-[var(--color-bg-primary)] p-0.5 rounded-xl border border-[var(--color-border-strong)] shrink-0 max-w-[500px] overflow-x-auto no-scrollbar">
              {(['runtime', 'render', 'hydration', 'ai', 'errors', 'network', 'tree'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-[9px] font-bold rounded-lg transition-all capitalize select-none cursor-pointer ${
                    activeTab === tab 
                      ? 'bg-[var(--color-accent)] text-white shadow-sm' 
                      : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  {getTabIcon(tab)}
                  <span className="hidden sm:inline">{tab === 'errors' ? 'Errors' : tab === 'tree' ? 'Tree' : tab}</span>
                </button>
              ))}
            </div>
          )}

          {/* Action controls */}
          <div className="flex items-center gap-2">
            {isOpen && (
              <>
                {/* Modern search input log query filter */}
                <input
                  type="text"
                  placeholder="Search logs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg text-[10px] px-2.5 py-1 outline-none focus:border-[var(--color-accent)] w-24 sm:w-36 text-[var(--color-text-primary)] placeholder-zinc-500 font-mono"
                  title="Filter log query or stack traces"
                />

                {/* Severity level prioritization */}
                <button
                  onClick={() => setSeverityFilter(prev => prev === 'all' ? 'high' : 'all')}
                  className={`px-2 py-1 border rounded-lg text-[9px] font-black uppercase tracking-wider transition-all select-none cursor-pointer ${
                    severityFilter === 'high'
                      ? 'bg-red-500/10 text-red-400 border-red-500/30'
                      : 'bg-zinc-800/20 text-[var(--color-text-tertiary)] border-[var(--color-border-dim)] hover:text-[var(--color-text-primary)]'
                  }`}
                  title="Only view critical failures, errors or execution crashes"
                >
                  Priority Only
                </button>

                <button 
                  onClick={clearLogs}
                  className="p-1.5 text-[var(--color-text-tertiary)] hover:text-red-400 hover:bg-[var(--color-bg-tertiary)] rounded-lg transition-all cursor-pointer"
                  title="Clear Diagnostics Cache"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                {hideHeader && (
                  <button 
                    onClick={() => setIsOpen(false)}
                    className="p-1.5 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-tertiary)] rounded-lg transition-all cursor-pointer"
                    title="Minimize"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Panel Inner Content Area (Only render and animate when panel expanded) */}
      {isOpen && (
        <div className="flex-1 min-h-0 w-full overflow-y-auto no-scrollbar bg-[var(--color-bg-tertiary)] text-[var(--color-text-primary)] p-4 font-mono text-xs select-text">
          {filteredEvents.length === 0 ? (
            <div className="h-full w-full flex flex-col items-center justify-center opacity-30 text-center gap-3">
              <Terminal className="w-8 h-8 text-[var(--color-text-tertiary)]" />
              <div className="text-[10px] uppercase font-black tracking-widest leading-relaxed text-[var(--color-text-tertiary)]">
                Diagnostics queue empty.<br />
                <span className="font-medium normal-case">No current events captured in "{activeTab}" pipeline.</span>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5 max-w-full">
              {filteredEvents.map((evt) => (
                <div 
                  key={evt.id} 
                  className={`flex items-start gap-3.5 py-1 px-2.5 rounded-lg border border-transparent transition-all overflow-hidden ${
                    evt.category === 'error' 
                      ? 'bg-red-500/5 text-red-500 border border-red-500/10 hover:border-red-500/20 shadow-sm' 
                      : evt.category === 'hydration' 
                      ? 'bg-indigo-500/5 text-indigo-400 border border-indigo-500/10 hover:border-indigo-500/20'
                      : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)]'
                  }`}
                >
                  {/* Timestamp */}
                  <span className="text-[10px] text-[var(--color-text-tertiary)] font-bold tracking-wider shrink-0 select-none opacity-60">
                    [{new Date(evt.timestamp).toLocaleTimeString([], { hour12: false })}]
                  </span>

                  {/* Category Pill */}
                  <span className={`text-[8px] leading-tight font-black uppercase text-center px-2 py-0.5 rounded-md tracking-tighter shrink-0 select-none ${
                    evt.category === 'error' ? 'bg-red-500/20 text-red-400' :
                    evt.category === 'hydration' ? 'bg-indigo-500/25 text-indigo-300' :
                    evt.category === 'ai' ? 'bg-amber-500/20 text-amber-400' :
                    evt.category === 'components' ? 'bg-teal-500/20 text-teal-300' :
                    'bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)]'
                  }`}>
                    {evt.category}
                  </span>

                  {/* Message and Metadata details JSON */}
                  <div className="flex-1 min-w-0 flex flex-col gap-1 text-[11px] leading-relaxed">
                    <span className="whitespace-pre-wrap select-text break-words pr-2">
                      {evt.message}
                    </span>
                    {evt.category === 'error' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if ((window as any).triggerAiDiagnosis) {
                            (window as any).triggerAiDiagnosis(evt.message, evt.details);
                          }
                        }}
                        className="mt-1 w-fit flex items-center gap-1 px-2 py-0.5 bg-red-500/10 hover:bg-red-500/25 border border-red-500/30 text-red-400 rounded text-[9px] font-black uppercase tracking-wider shrink-0 transition-all cursor-pointer"
                        title="Analyse and suggest code fix with Core AI Agent"
                      >
                        <Cpu className="w-2.5 h-2.5" />
                        <span>Fix with AI</span>
                      </button>
                    )}
                    {evt.details && (
                      <pre className="text-[10px] text-[var(--color-text-tertiary)] whitespace-pre-wrap select-text bg-[var(--color-bg-primary)] p-2 rounded-lg border border-[var(--color-border-dim)] mt-1 max-w-full overflow-x-auto no-scrollbar">
                        {JSON.stringify(evt.details, null, 2)}
                      </pre>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
export default DebugPanel;
