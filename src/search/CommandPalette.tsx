/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Search, 
  X, 
  Loader2, 
  ChevronRight, 
  Folder, 
  MessageSquare, 
  Layers, 
  Terminal, 
  Cpu, 
  Settings, 
  Users, 
  Activity, 
  Wrench, 
  Lock, 
  GitBranch, 
  FileText,
  Bookmark
} from 'lucide-react';
import { SearchResultItem } from './GlobalSearchEngine';
import { VisibilityPolicyEngine } from '../runtime/model-routing/visibilityGovernance';

// Interface mapping
export interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: any;
  globalSearchQuery: string;
  setGlobalSearchQuery: (query: string) => void;
  globalSearchResults: SearchResultItem[];
  isGlobalSearching: boolean;
  clearGlobalSearch: () => void;
  
  // Navigation hooks from App.tsx
  setActiveView: (view: string) => void;
  setActiveEdyaHubPanel?: (panel: string) => void;
  setActiveSettingsPanel?: (tabs: string) => void;
  setActiveChat?: (chat: any) => void;
  setChatMessages?: (msgs: any[]) => void;
  setBuilderMainTab?: (tab: string) => void;
  setBuildStatus?: (status: string) => void;
  setIsGenerating?: (val: boolean) => void;
  setIsTyping?: (val: boolean) => void;
  setActiveProjectId?: (id: string) => void;
  setGovernedSubTab?: (tab: string) => void;
  setActiveWorkforceTab?: (tab: string) => void;
}

// Icon mapper for scopes
const getScopeIcon = (scopeId: string) => {
  switch (scopeId) {
    case 'pages': return Terminal;
    case 'panels': return Cpu;
    case 'settings': return Settings;
    case 'projects': return Folder;
    case 'builds': return Layers;
    case 'users': return Users;
    case 'models': return Activity;
    case 'providers': return Wrench;
    case 'credentials': return Lock;
    case 'git_repositories': return GitBranch;
    case 'governance_reports': return FileText;
    case 'workforces': return Users;
    case 'model_discovery_actions': return Activity;
    default: return Bookmark;
  }
};

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  currentUser,
  globalSearchQuery,
  setGlobalSearchQuery,
  globalSearchResults,
  isGlobalSearching,
  clearGlobalSearch,
  setActiveView,
  setActiveEdyaHubPanel,
  setActiveSettingsPanel,
  setActiveChat,
  setChatMessages,
  setBuilderMainTab,
  setBuildStatus,
  setIsGenerating,
  setIsTyping,
  setActiveProjectId,
  setGovernedSubTab,
  setActiveWorkforceTab
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [activeTabFilter, setActiveTabFilter] = useState<'all' | 'nav' | 'entities'>('all');

  // Role checking for individual search scopes & results
  const isEntityAuthorized = useMemo(() => {
    return (scopeId: string, item: any): boolean => {
      const role = currentUser?.role || 'public_user';
      const email = currentUser?.email || '';
      const engine = VisibilityPolicyEngine.getInstance();

      // 1. Pages
      if (scopeId === 'pages') {
        if (item.featureId) {
          return engine.isFeatureVisible(item.featureId, role, { email });
        }
        return true;
      }

      // 2. Hub Panels
      if (scopeId === 'panels') {
        if (item.featureId) {
          return engine.isFeatureVisible(item.featureId, role, { email });
        }
        return false;
      }

      // 3. Settings Tabs
      if (scopeId === 'settings') {
        const restrictedTabs = ['connectors', 'permissions', 'system'];
        if (restrictedTabs.includes(item.id)) {
          return ['admin', 'infra_admin', 'super_admin'].includes(role);
        }
        return true;
      }

      // 4. Projects
      if (scopeId === 'projects') {
        return engine.isFeatureVisible('view_projects', role, { email });
      }

      // 5. Builds
      if (scopeId === 'builds') {
        if (role === 'super_admin') return true;
        if (role === 'public_user') {
          return item.userId === currentUser?.id;
        }
        // Limit critical builds access to high profiles only
        if (item.userRole === 'super_admin' || item.userRole === 'admin') {
          return ['admin', 'super_admin', 'infra_admin'].includes(role);
        }
        return true;
      }

      // 6. Users control
      if (scopeId === 'users') {
        return ['admin', 'infra_admin', 'super_admin'].includes(role);
      }

      // 7. Models
      if (scopeId === 'models') {
        return true;
      }

      // 8. Providers
      if (scopeId === 'providers') {
        return ['admin', 'infra_admin', 'super_admin'].includes(role);
      }

      // 9. Secrets / Credentials
      if (scopeId === 'credentials') {
        return ['admin', 'infra_admin', 'super_admin'].includes(role);
      }

      // 10. Git repos
      if (scopeId === 'git_repositories') {
        return !['public_user'].includes(role);
      }

      // 11. Reports
      if (scopeId === 'governance_reports') {
        return ['admin', 'infra_admin', 'reviewer', 'super_admin'].includes(role);
      }

      // 12. Workforces
      if (scopeId === 'workforces') {
        return !['public_user'].includes(role);
      }

      return true;
    };
  }, [currentUser]);

  // Apply strict filtering on current list of search results
  const filteredResults = useMemo(() => {
    const rawFiltered = globalSearchResults.filter(item => isEntityAuthorized(item.scopeId, item.entity));
    
    // Categorize into Navigation vs Entity Search Mode based on filter tab
    if (activeTabFilter === 'nav') {
      return rawFiltered.filter(r => ['pages', 'panels', 'settings'].includes(r.scopeId));
    }
    if (activeTabFilter === 'entities') {
      return rawFiltered.filter(r => !['pages', 'panels', 'settings'].includes(r.scopeId));
    }
    return rawFiltered;
  }, [globalSearchResults, activeTabFilter, isEntityAuthorized]);

  // Reset selected cursor whenever query or tab switches
  useEffect(() => {
    setSelectedIdx(0);
  }, [globalSearchQuery, activeTabFilter]);

  // Automatically refocus search input on render
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Click outside to close helper
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  // Execute selected item option callback
  const handleSelect = (item: SearchResultItem) => {
    if (item.action) {
      item.action();
    } else {
      // Dynamic routing fallbacks for complex nodes
      if (item.id === 'chat-diagnostics') {
        setActiveView('edya_hub');
        setActiveEdyaHubPanel?.('runtime');
        setActiveWorkforceTab?.('chat-diagnostics');
      } else if (item.scopeId === 'pages') {
        setActiveView(item.id);
      } else if (item.scopeId === 'panels') {
        setActiveView('edya_hub');
        setActiveEdyaHubPanel?.(item.id);
      } else if (item.scopeId === 'settings') {
        setActiveView('settings');
        setActiveSettingsPanel?.(item.id);
      } else if (item.scopeId === 'projects') {
        setActiveView('projects');
        setActiveProjectId?.(item.id);
      } else if (item.scopeId === 'builds') {
        setActiveView('builder');
        setActiveChat?.(item.entity);
      } else if (item.scopeId === 'users') {
        setActiveView('edya_hub');
        setActiveEdyaHubPanel?.('users');
      } else if (item.scopeId === 'governance_reports') {
        setActiveView('edya_hub');
        setActiveEdyaHubPanel?.('governance');
      } else if (item.scopeId === 'workforces') {
        setActiveView('edya_hub');
        setActiveEdyaHubPanel?.('workforce');
      } else if (item.scopeId === 'credentials') {
        setActiveView('edya_hub');
        setActiveEdyaHubPanel?.('infra_control');
      } else if (item.scopeId === 'model_discovery_actions') {
        setActiveView('edya_hub');
        setActiveEdyaHubPanel?.('runtime');
        setGovernedSubTab?.('model_discovery');
      }
    }
    onClose();
    clearGlobalSearch();
  };

  // Up, down, enter keyboard listener bindings inside palette
  useEffect(() => {
    const handleKeys = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx(prev => (filteredResults.length > 0 ? (prev + 1) % filteredResults.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx(prev => (filteredResults.length > 0 ? (prev - 1 + filteredResults.length) % filteredResults.length : 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredResults[selectedIdx]) {
          handleSelect(filteredResults[selectedIdx]);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.altKey && e.key === 'n') {
        // Alt + N shortcut to switch filter mode
        e.preventDefault();
        setActiveTabFilter(prev => prev === 'nav' ? 'entities' : 'nav');
      }
    };
    window.addEventListener('keydown', handleKeys);
    return () => window.removeEventListener('keydown', handleKeys);
  }, [isOpen, filteredResults, selectedIdx, onClose]);

  // Grouping results helper to map scopes elegantly
  const groupedResults = useMemo(() => {
    const groups: { [key: string]: SearchResultItem[] } = {};
    filteredResults.forEach(item => {
      if (!groups[item.scopeId]) {
        groups[item.scopeId] = [];
      }
      groups[item.scopeId].push(item);
    });
    return groups;
  }, [filteredResults]);

  // Flat results index mapper reference for cursor index calculation
  const getFlatItemIndex = (scopeId: string, itemIdx: number) => {
    let baseOffset = 0;
    const scopeKeys = Object.keys(groupedResults);
    for (const key of scopeKeys) {
      if (key === scopeId) {
        return baseOffset + itemIdx;
      }
      baseOffset += groupedResults[key].length;
    }
    return 0;
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-[3px] z-[250] flex justify-center pt-[10vh] px-4 animate-in fade-in duration-200">
      <div 
        ref={containerRef}
        className="w-full max-w-[640px] bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[520px] animate-in zoom-in-95 duration-200"
      >
        {/* Large Input Field Area */}
        <div className="p-4 border-b border-[var(--color-border-dim)] flex items-center justify-between gap-3 bg-[var(--color-bg-secondary)]/30 shrink-0">
          <div className="relative flex-1 flex items-center">
            {isGlobalSearching ? (
              <Loader2 className="absolute left-3.5 w-4.5 h-4.5 animate-spin text-[var(--color-accent)]" />
            ) : (
              <Search className="absolute left-3.5 w-4.5 h-4.5 text-[var(--color-text-tertiary)]" />
            )}
            <input
              ref={inputRef}
              type="text"
              value={globalSearchQuery}
              onChange={(e) => setGlobalSearchQuery(e.target.value)}
              placeholder="Search chapters, builders, modules, projects, systems, models, vault..."
              className="w-full text-xs font-sans pl-11 pr-10 py-3 rounded-2xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-primary)] focus:outline-none focus:border-[var(--color-accent)] focus:bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] placeholder-[var(--color-text-tertiary)] tracking-wide transition-all"
            />
            {globalSearchQuery && (
              <button
                onClick={() => {
                  setGlobalSearchQuery('');
                  clearGlobalSearch();
                }}
                className="absolute right-3.5 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] p-1 rounded-md transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            onClick={() => {
              onClose();
              clearGlobalSearch();
            }}
            className="px-3.5 py-2.5 hover:bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] rounded-xl transition-all font-semibold text-xs border border-[var(--color-border-dim)] cursor-pointer"
          >
            Esc
          </button>
        </div>

        {/* Tab Filters / Navigation Modes */}
        <div className="flex gap-1.5 p-3 px-4 bg-[var(--color-bg-secondary)]/15 border-b border-[var(--color-border-dim)] shrink-0 select-none overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTabFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors border cursor-pointer ${
              activeTabFilter === 'all'
                ? 'bg-[var(--color-accent)] text-white border-transparent shadow-xs'
                : 'bg-transparent text-[var(--color-text-secondary)] border-[var(--color-border-dim)] hover:bg-[var(--color-bg-secondary)]'
            }`}
          >
            All Results
          </button>
          <button
            onClick={() => setActiveTabFilter('nav')}
            className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors border cursor-pointer ${
              activeTabFilter === 'nav'
                ? 'bg-[var(--color-accent)] text-white border-transparent shadow-xs'
                : 'bg-transparent text-[var(--color-text-secondary)] border-[var(--color-border-dim)] hover:bg-[var(--color-bg-secondary)]'
            }`}
          >
            Navigation Mode
          </button>
          <button
            onClick={() => setActiveTabFilter('entities')}
            className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors border cursor-pointer ${
              activeTabFilter === 'entities'
                ? 'bg-[var(--color-accent)] text-white border-transparent shadow-xs'
                : 'bg-transparent text-[var(--color-text-secondary)] border-[var(--color-border-dim)] hover:bg-[var(--color-bg-secondary)]'
            }`}
          >
            Entity Search Mode
          </button>
        </div>

        {/* Dynamic Results Grid Container */}
        <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
          {!globalSearchQuery.trim() ? (
            <div className="flex flex-col items-center justify-center p-12 text-center space-y-4">
              <div className="w-12 h-12 bg-[var(--color-accent-dim)] rounded-2xl flex items-center justify-center text-[var(--color-accent)] animate-bounce mb-1">
                <Search className="w-6 h-6" />
              </div>
              <div className="max-w-[340px]">
                <p className="text-xs font-extrabold text-[var(--color-text-primary)]">Platform Command Palette</p>
                <p className="text-[10px] text-[var(--color-text-tertiary)] mt-1.5 leading-relaxed font-sans">
                  Instantly locate tools, active workforces, compliance reports, and credentials. Fully integrated with secure role authorisation metrics.
                </p>
              </div>
            </div>
          ) : filteredResults.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center opacity-70 space-y-3">
              <div className="w-10 h-10 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-400">
                <X className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[var(--color-text-primary)]">Search criteria returned 0 results</p>
                <p className="text-[10px] text-[var(--color-text-tertiary)] mt-1 font-sans">
                  The resources may be hidden or require administrative roles. Check connection scopes.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.keys(groupedResults).map(scopeId => {
                const scopeItems = groupedResults[scopeId];
                const scopeName = scopeItems[0].scopeName;
                
                return (
                  <div key={scopeId} className="space-y-1.5 animate-in slide-in-from-top-1 dur-100">
                    <h4 className="text-[9px] font-black uppercase tracking-[0.2em] text-[var(--color-text-tertiary)] px-3 select-none">
                      {scopeName}
                    </h4>
                    <div className="space-y-0.5">
                      {scopeItems.map((item, idx) => {
                        const ScopeIcon = getScopeIcon(item.scopeId);
                        const globalItemIdx = getFlatItemIndex(item.scopeId, idx);
                        const isItemSelected = globalItemIdx === selectedIdx;

                        return (
                          <button
                            key={item.id}
                            onClick={() => handleSelect(item)}
                            onMouseEnter={() => setSelectedIdx(globalItemIdx)}
                            className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all group ${
                              isItemSelected 
                                ? 'bg-[var(--color-accent)]/[0.08] dark:bg-[var(--color-accent)]/[0.12] border-l-4 border-l-[var(--color-accent)] translate-x-1.5' 
                                : 'hover:bg-[var(--color-bg-secondary)] border-l-4 border-l-transparent'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-colors shrink-0 ${
                                isItemSelected 
                                  ? 'bg-[var(--color-accent)]/10 text-[var(--color-accent)] border-[var(--color-accent)]/20' 
                                  : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] border-[var(--color-border-dim)]'
                              }`}>
                                <ScopeIcon className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <p className={`text-xs font-bold truncate ${
                                  isItemSelected ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-primary)]'
                                }`}>
                                  {item.title}
                                </p>
                                {item.subtitle && (
                                  <p className="text-[10px] text-[var(--color-text-tertiary)] truncate max-w-[420px] font-sans">
                                    {item.subtitle}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              {item.status && (
                                <span className={`text-[8px] font-black px-2 py-0.5 rounded-md uppercase font-mono border ${
                                  item.status.toLowerCase() === 'active' || item.status.toLowerCase() === 'operational' || item.status.toLowerCase() === 'healthy'
                                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600'
                                    : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)] text-[var(--color-text-tertiary)]'
                                }`}>
                                  {item.status}
                                </span>
                              )}
                              <ChevronRight className={`w-3.5 h-3.5 transition-all text-zinc-300 font-bold ${
                                isItemSelected ? 'text-[var(--color-accent)] translate-x-0.5 opacity-100' : 'opacity-0 group-hover:opacity-40'
                              }`} />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Beautiful Status Panel Footer */}
        <div className="p-3 border-t border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/50 flex flex-wrap items-center justify-between text-[8px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] gap-2 shrink-0 select-none px-4">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="px-1 py-0.5 rounded bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] font-mono text-[9px] text-[var(--color-text-primary)]">↑↓</span> Navigate
            </span>
            <span className="flex items-center gap-1.5">
              <span className="px-1 py-0.5 rounded bg-[var(--color-bg-primary)] border border border-[var(--color-border-strong)] font-mono text-[9px] text-[var(--color-text-primary)]">⏎</span> Choose
            </span>
            <span className="flex items-center gap-1.5">
              <span className="px-1 py-0.5 rounded bg-[var(--color-bg-primary)] border border border-[var(--color-border-strong)] font-mono text-[9px] text-[var(--color-text-primary)]">Esc</span> Close
            </span>
            <span className="flex items-center gap-1.5">
              <span className="px-1 py-0.5 rounded bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] font-mono text-[9px] text-[var(--color-text-primary)]">Alt+N</span> Filter Tab
            </span>
          </div>
          <span className="text-[7.5px] font-bold font-mono tracking-tight text-right lowercase text-[var(--color-text-tertiary)] opacity-60">
            RBAC-verified session isolation initialised
          </span>
        </div>
      </div>
    </div>
  );
};
