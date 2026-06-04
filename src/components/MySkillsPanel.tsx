import React, { useState, useMemo } from 'react';
import { 
  Search, Bot, Cpu, Shield, Eye, EyeOff, Star, Lock, 
  User as UserIcon, Sparkles, Package, ListFilter, Tag, 
  Compass, CheckCircle2, ChevronRight, Check, AlertCircle, Info, Bookmark, HelpCircle
} from 'lucide-react';
import { Skill } from '../types/projects';
import { persistenceService } from '../services/persistenceService';
import { UserSkillRegistry } from '../services/UserSkillRegistry';

interface MySkillsPanelProps {
  skills: Skill[];
  setSkills: React.Dispatch<React.SetStateAction<Skill[]>>;
  currentUser: { email: string; role: string; id: string };
  onAddLog: (action: string, entityType: string, details: string) => void;
  setLinkingTarget: (target: { type: string; id: string; name: string } | null) => void;
  setLinkingEmail: (val: string) => void;
  setLinkingPassword: (val: string) => void;
  setLinkingCredentials: (val: string) => void;
  setLinkingError: (val: string) => void;
  setShowLinkAccountModal: (show: boolean) => void;
}

export const MySkillsPanel: React.FC<MySkillsPanelProps> = ({
  skills,
  setSkills,
  currentUser,
  onAddLog,
  setLinkingTarget,
  setLinkingEmail,
  setLinkingPassword,
  setLinkingCredentials,
  setLinkingError,
  setShowLinkAccountModal
}) => {
  const [skillSearch, setSkillSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showHidden, setShowHidden] = useState(false);
  const [isCategoriesMenuOpen, setIsCategoriesMenuOpen] = useState(false);

  const categories = useMemo(() => {
    const cats = new Set<string>();
    skills.forEach(p => {
      if (p.category) cats.add(p.category);
    });
    return ['All', ...Array.from(cats)];
  }, [skills]);

  const isSystemUser = ['super_admin', 'admin', 'developer', 'reviewer'].includes(currentUser.role);
  const isAdmin = ['admin', 'super_admin'].includes(currentUser.role);

  const toggleFavourite = async (id: string, name: string) => {
    const updated = skills.map(p => {
      if (p.id === id) {
        const newVal = !p.isFavourite;
        onAddLog('audit', 'skill', `Skill: ${name} marked as ${newVal ? 'Favourite' : 'Standard'} | User: ${currentUser.email}`);
        return { ...p, isFavourite: newVal };
      }
      return p;
    });
    setSkills(updated);
    await persistenceService.saveEntities('skills', updated);
  };

  const toggleHidden = async (id: string, name: string) => {
    const updated = skills.map(p => {
      if (p.id === id) {
        const newVal = !p.isHidden;
        onAddLog('audit', 'skill', `Skill: ${name} marked as ${newVal ? 'Hidden' : 'Visible'} in Library | User: ${currentUser.email}`);
        return { ...p, isHidden: newVal };
      }
      return p;
    });
    setSkills(updated);
    await persistenceService.saveEntities('skills', updated);
  };

  const filteredSkills = useMemo(() => {
    return skills
      .filter(p => {
        // Filter out if is internal-only and user is not system user
        if (p.isInternalOnly && !isSystemUser) return false;
        
        // Filter by category
        if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
        
        // Filter by search query
        if (skillSearch.trim()) {
          const query = skillSearch.toLowerCase();
          const nameMatch = p.name.toLowerCase().includes(query);
          const descMatch = (p.description || '').toLowerCase().includes(query);
          const capMatch = (p.capabilities || []).some(c => c.toLowerCase().includes(query));
          const appMatch = (p.supportedApps || []).some(a => a.toLowerCase().includes(query));
          if (!nameMatch && !descMatch && !capMatch && !appMatch) return false;
        }

        // Handle hidden status toggle
        if (p.isHidden && !showHidden) return false;

        return true;
      })
      // Sort: Favourites first, then activated first, then alphabetically
      .sort((a, b) => {
        if (a.isFavourite && !b.isFavourite) return -1;
        if (!a.isFavourite && b.isFavourite) return 1;
        
        const aActive = UserSkillRegistry.getInstance().isSkillActive(currentUser.id, a.id);
        const bActive = UserSkillRegistry.getInstance().isSkillActive(currentUser.id, b.id);
        if (aActive && !bActive) return -1;
        if (!aActive && bActive) return 1;
        
        return a.name.localeCompare(b.name);
      });
  }, [skills, selectedCategory, skillSearch, showHidden, isSystemUser]);

  return (
    <div className="space-y-6 text-left max-w-full overflow-x-hidden min-w-0" id="my-skills-library-container">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--color-border-dim)] pb-5">
        <div className="space-y-1">
          <h2 className="text-lg font-black tracking-tight text-[var(--color-text-primary)] uppercase flex items-center gap-2">
            <Compass className="w-5 h-5 text-[var(--color-accent)] animate-pulse-slow" />
            Personal Skills Library
          </h2>
          <p className="text-xs text-[var(--color-text-tertiary)] max-w-xl">
            Browse corporate, platform, and community skills. Favourite critical workflows, inspect verification badges, view backend capabilities, and configure linked accounts.
          </p>
        </div>

        {/* Action Controls Search & Show Hidden */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--color-text-tertiary)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input 
              placeholder="Search skills, capacity, apps..." 
              className="pl-10 pr-4 py-2 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)] text-xs outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)]/20 transition-all text-[var(--color-text-primary)] w-64 h-9" 
              value={skillSearch}
              onChange={(e) => setSkillSearch(e.target.value)}
              id="skill-search-input"
            />
          </div>

          <label className="flex items-center gap-2 px-3 h-9 bg-[var(--color-bg-secondary)]/50 border border-[var(--color-border-dim)] hover:bg-[var(--color-bg-secondary)] rounded-xl text-[10px] font-bold uppercase tracking-wide text-[var(--color-text-secondary)] transition-all cursor-pointer select-none">
            <input 
              type="checkbox" 
              checked={showHidden} 
              onChange={() => setShowHidden(!showHidden)}
              className="accent-[var(--color-accent)] rounded"
            />
            <span>Show Hidden</span>
          </label>
        </div>
      </div>

      {/* Categories Dropdown Button */}
      <div className="relative shrink-0 flex justify-start mb-1 z-30">
        <button
          onClick={() => setIsCategoriesMenuOpen(!isCategoriesMenuOpen)}
          className="px-3.5 py-2.5 rounded-lg text-[10px] uppercase tracking-wider font-extrabold border cursor-pointer bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)] flex items-center gap-1.5 transition-all duration-150 font-mono"
        >
          <span>
            Categories: <span className="text-[var(--color-accent)] font-semibold normal-case ml-1 font-sans">{selectedCategory}</span>
          </span>
          <ChevronRight className={`w-3.5 h-3.5 transition-transform duration-150 ${isCategoriesMenuOpen ? 'rotate-90' : ''}`} />
        </button>

        {isCategoriesMenuOpen && (
          <>
            {/* Backdrop to close the popup when clicking off page */}
            <div 
              className="fixed inset-0 z-40 cursor-default" 
              style={{ zIndex: 9998 }}
              onClick={() => setIsCategoriesMenuOpen(false)} 
            />
            <div 
              className="absolute left-0 top-full mt-1.5 w-60 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] shadow-xl py-1 flex flex-col max-h-80 overflow-y-auto"
              style={{ zIndex: 9999 }}
            >
              <div className="px-3 py-1.5 border-b border-[var(--color-border-dim)] text-[9px] uppercase font-black tracking-widest text-[var(--color-text-tertiary)] bg-[var(--color-bg-secondary)]/30">
                Select Category
              </div>
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setIsCategoriesMenuOpen(false);
                    }}
                    className={`px-4 py-2 text-left text-[11.5px] font-semibold transition-colors duration-100 flex items-center justify-between cursor-pointer ${
                      isSelected 
                        ? 'bg-blue-500/10 text-blue-400 font-bold' 
                        : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-text-primary)]'
                    }`}
                  >
                    <span>{cat}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-blue-500" />}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Main Skills Grid */}
      {filteredSkills.length === 0 ? (
        <div className="p-12 border-2 border-dashed border-[var(--color-border-dim)] rounded-3xl flex flex-col items-center justify-center text-center bg-[var(--color-bg-secondary)]/10">
          <Package className="w-10 h-10 text-[var(--color-text-tertiary)] mb-3 opacity-30" />
          <p className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)] mb-1">No Skills Found</p>
          <p className="text-xs text-[var(--color-text-tertiary)] max-w-sm">
            Adjust your filters or query to find system-approved, platform-integrated or user-scoped capabilities.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5 w-full min-w-0 [content-visibility:auto]">
          {filteredSkills.map((skill) => {
            const isActive = UserSkillRegistry.getInstance().isSkillActive(currentUser.id, skill.id);
            const trustColorClass = 
              skill.trustLevel === 'Verified' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' :
              skill.trustLevel === 'Restricted' ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25 animate-pulse-slow' :
              skill.trustLevel === 'Internal' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20' :
              'bg-blue-500/5 text-blue-650 dark:text-blue-400 border-blue-500/10';

            return (
              <div 
                key={skill.id} 
                className={`flex flex-col p-4 border rounded-xl bg-[var(--color-bg-primary)]/40 hover:bg-[var(--color-bg-secondary)]/10 hover:shadow-md hover:border-[var(--color-accent)]/30 transition-all duration-200 relative group overflow-hidden w-full min-w-0 ${
                  skill.isHidden ? 'opacity-45 border-dashed border-red-500/40 bg-red-500/5 hover:opacity-75' : 'border-[var(--color-border-dim)]'
                }`}
              >
                {/* Background Spark effect for Gold star favorites */}
                {skill.isFavourite && (
                  <div className="absolute -top-12 -right-12 w-24 h-24 bg-amber-500/5 rounded-full blur-xl pointer-events-none" />
                )}

                {/* Top header line of Card */}
                <div className="flex items-start justify-between gap-3 mb-2.5">
                  <div className="flex gap-2.5 min-w-0">
                    {/* Skill Icon */}
                    <div className="w-9.5 h-9.5 rounded-lg bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]/80 flex items-center justify-center shadow-sm shrink-0">
                      <Bot className={`w-4 h-4 ${skill.isEnabled ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-tertiary)]'}`} />
                    </div>

                    <div className="space-y-0.5 text-left min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11.5px] font-black text-[var(--color-text-primary)] tracking-tight truncate">{skill.name}</span>
                        
                        {/* Favorite Flag */}
                        {skill.isFavourite && (
                          <Star className="w-3 h-3 fill-amber-400 text-amber-500 shrink-0" />
                        )}

                        {/* Category Tag */}
                        {skill.category && (
                          <span className="text-[7px] font-black uppercase bg-[var(--color-text-primary)]/5 text-[var(--color-text-secondary)] px-1 py-0.5 rounded tracking-wider border border-[var(--color-border-dim)]/50 shrink-0">
                            {skill.category}
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-1.5 text-[8.5px] text-[var(--color-text-tertiary)] font-bold uppercase tracking-wider">
                        <span>v{skill.version || '1.0.0'}</span>
                        <span>&nbsp;&bull;&nbsp;</span>
                        <span className="truncate">{skill.author || 'Ecosystem'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar for favorite & mute */}
                  <div className="flex items-center gap-1 shrink-0">
                    {/* Favorite Button */}
                    <button
                      onClick={() => toggleFavourite(skill.id, skill.name)}
                      className={`p-1 rounded-lg border transition-all cursor-pointer ${
                        skill.isFavourite 
                          ? 'bg-amber-400/15 border-amber-400/45 text-amber-500 hover:bg-amber-400/25' 
                          : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] hover:border-amber-400'
                      }`}
                      title={skill.isFavourite ? "Remove from Favourites" : "Add to Favourites"}
                    >
                      <Star className="w-3 h-3" />
                    </button>

                    {/* Hide Toggle */}
                    <button
                      onClick={() => toggleHidden(skill.id, skill.name)}
                      className={`p-1 rounded-lg border transition-all cursor-pointer ${
                        skill.isHidden 
                          ? 'bg-rose-500/15 border-rose-500/40 text-rose-500 hover:bg-rose-500/25' 
                          : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] hover:border-rose-500'
                      }`}
                      title={skill.isHidden ? "Unhide in Selection Panels" : "Hide in Selection Panels"}
                    >
                      {skill.isHidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    </button>
                  </div>
                </div>

                {/* Description */}
                <p className="text-[10.5px] text-[var(--color-text-secondary)] leading-snug text-left mb-3 font-medium min-h-[28px] line-clamp-2">
                  {skill.description}
                </p>

                {/* Capabilities (Chips) */}
                {skill.capabilities && skill.capabilities.length > 0 && (
                  <div className="mb-3 text-left">
                    <span className="text-[7.5px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block mb-1">
                      Core Operations Capabilities
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {skill.capabilities.map(cap => (
                        <span key={cap} className="text-[8px] font-bold text-[var(--color-text-secondary)] bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded px-1.5 py-0.5 tracking-wide">
                          {cap}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Supported Applications Badge Line */}
                {skill.supportedApps && skill.supportedApps.length > 0 && (
                  <div className="mb-3 text-left border-t border-[var(--color-border-dim)]/40 pt-2.5">
                    <span className="text-[7.5px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block mb-1">
                      Supported Workspace Apps
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {skill.supportedApps.map(app => (
                        <span key={app} className="text-[7.5px] font-black uppercase bg-indigo-500/5 text-indigo-500 dark:text-indigo-400 border border-indigo-500/10 rounded-full px-1.5 py-0.2 tracking-wider">
                          {app}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bottom line: Trust level classification & Enablement trigger */}
                <div className="mt-auto pt-2.5 border-t border-[var(--color-border-dim)]/40 flex items-center justify-between gap-3">
                  {/* Trust Classification badge */}
                  <div className={`text-[8px] font-black uppercase px-2 py-0.5 border rounded-full tracking-wider ${trustColorClass}`}>
                    Trust: {skill.trustLevel || 'Public'}
                  </div>

                  {/* Enablement Control using user-level activation */}
                  <div className="flex items-center gap-1.5">
                    {isActive ? (
                      <button 
                        className="px-3 py-1.5 border border-red-500/30 hover:border-red-500 bg-red-500/5 text-red-500 rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-all duration-150 cursor-pointer hover:bg-red-500/10 active:scale-[0.98]"
                        onClick={() => {
                          UserSkillRegistry.getInstance().deactivateSkill(currentUser.id, skill.id);
                          onAddLog('deactivated', 'skill', `Skill: ${skill.name} was deactivated by user ${currentUser.email}`);
                        }}
                      >
                        Deactivate
                      </button>
                    ) : (
                      <button 
                        className="px-3 py-1.5 border border-[var(--color-accent)]/30 hover:border-[var(--color-accent)] bg-[var(--color-accent)]/5 text-[var(--color-accent)] rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-all duration-150 cursor-pointer hover:bg-[var(--color-accent)]/15 active:scale-[0.98]"
                        onClick={() => {
                          UserSkillRegistry.getInstance().activateSkill(currentUser.id, skill.id);
                          onAddLog('activated', 'skill', `Skill: ${skill.name} was activated by user ${currentUser.email}`);
                        }}
                      >
                        Activate
                      </button>
                    )}
                  </div>
                </div>

                {/* Linked Email annotation if linking exists */}
                {(skill as any).linkedEmail && (
                  <div className="mt-2.5 bg-[var(--color-bg-secondary)]/50 rounded-xl p-2 border border-[var(--color-border-dim)] text-left flex flex-col gap-0.5">
                    <span className="text-[8.5px] font-black font-mono text-[var(--color-accent)] opacity-85 break-all">
                      Linked: {(skill as any).linkedEmail}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[7.5px] font-black uppercase text-emerald-600 dark:text-emerald-400 tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
                      Domain Authenticated
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Global Skill Studio showcase under skills library */}
      {isAdmin && (
        <section className="space-y-4 pt-4 border-t border-[var(--color-border-dim)]/50" id="global-skills-studio">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--color-text-primary)]">Global Skill Studio Showcase</h4>
            <span className="text-[7px] font-black text-amber-600 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded uppercase tracking-widest">Ecosystem Inventory</span>
          </div>
          <div className="grid grid-cols-1 gap-3">
            <div className="p-10 border-2 border-dashed border-[var(--color-border-dim)] rounded-3xl flex flex-col items-center justify-center text-center bg-[var(--color-bg-secondary)]/20 shadow-inner">
               <Package className="w-9 h-9 text-[var(--color-text-tertiary)] mb-3 opacity-30" />
              <p className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] mb-1">Skill Studio Extension Port Locked</p>
              <p className="text-[10px] text-[var(--color-text-tertiary)] opacity-60 max-w-sm">
                Corporate skills governance active. Custom workspace capabilities and skill engines are securely compiled and side-loaded via the Developer Hub.
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
export default MySkillsPanel;
