import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Clock, 
  Github, 
  Globe, 
  Layout, 
  Link2, 
  MessageSquare, 
  Play, 
  Settings, 
  Share2, 
  Shield, 
  Terminal,
  Zap,
  Box,
  Brain,
  History,
  FileCode,
  Archive,
  RotateCcw,
  Cpu,
  Workflow,
  Plus,
  Trash2,
  CheckCircle2,
  HelpCircle,
  Lock,
  Unlock
} from 'lucide-react';
import { Project, ViewType, User } from '../types';
import { skillStudioService, CustomSkill } from '../services/skillStudioService';
import { ProjectBlueprintView } from './ProjectBlueprintView';
import { gitArchitectureService } from '../services/gitArchitectureService';

export const ProjectDetails = ({ 
  project, 
  currentUser,
  onBack,
  onNavigate,
  onEdit,
  onArchive,
  onDelete
}: { 
  project: Project, 
  currentUser?: User,
  onBack: () => void,
  onNavigate: (view: ViewType, id?: string) => void,
  onEdit?: (e: React.MouseEvent) => void,
  onArchive?: (e: React.MouseEvent) => void,
  onDelete?: (e: React.MouseEvent) => void
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'blueprint' | 'engineering' | 'runtime' | 'governance' | 'project-skills' | 'git'>('overview');
  const [gitStateFlag, setGitStateFlag] = useState(0);
  const triggerGitUpdate = () => setGitStateFlag(prev => prev + 1);
  const [showBetaModal, setShowBetaModal] = useState(false);

  return (
    <div className="flex flex-col h-full bg-[var(--color-bg-primary)]">
      {/* Header */}
      <div className="p-8 border-b border-[var(--color-border-dim)] shrink-0">
        <button onClick={onBack} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[var(--tracking-system)] text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] mb-6 transition-colors font-system-label">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Portfolio
        </button>

        <div className="flex items-start justify-between">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-[2rem] bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] flex items-center justify-center text-3xl shadow-sm">
              {project.emoji}
            </div>
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-black text-[var(--color-text-primary)] uppercase tracking-[var(--tracking-platform)] font-platform-heading">{project.name}</h1>
                <span className={`px-2 py-0.5 rounded-lg border text-[9px] font-black uppercase tracking-widest ${project.archived ? 'bg-red-50 text-red-600 border-red-100' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                  {project.archived ? 'ARCHIVED' : project.status}
                </span>
              </div>
              <p className="text-xs text-[var(--color-text-secondary)] font-medium max-w-xl leading-relaxed">
                {project.description}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <button onClick={() => onNavigate('builder')} className="mbtn pri gap-2">
               <Terminal className="w-3.5 h-3.5" /> Open Workspace
             </button>
             <button onClick={onEdit} className="mbtn ghost h-10 w-10 p-0" title="Project Settings">
                <Settings className="w-4 h-4" />
             </button>
             {project.archived ? (
               <button onClick={onArchive} className="mbtn ghost h-10 px-4 text-emerald-600 hover:bg-emerald-50 gap-2">
                  <RotateCcw className="w-4 h-4" /> Restore
               </button>
             ) : (
               <button onClick={onArchive} className="mbtn ghost h-10 px-4 text-orange-600 hover:bg-orange-50 gap-2">
                  <Archive className="w-4 h-4" /> Archive
               </button>
             )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex px-8 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/30 shrink-0">
         {['overview', 'blueprint', 'engineering', 'runtime', 'governance', 'project-skills', 'git'].map(tab => (
           <button 
             key={tab}
             onClick={() => setActiveTab(tab as any)}
             className={`px-6 py-4 text-[10px] font-black uppercase tracking-widest transition-all relative ${activeTab === tab ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'}`}
           >
              {tab === 'project-skills' ? 'Skills' : tab === 'blueprint' ? 'Engineering Blueprint' : tab === 'git' ? 'Repository Governance' : tab.replace('-', ' ')}
              {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--color-accent)]" />}
           </button>
         ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-8 no-scrollbar">
         {activeTab === 'blueprint' && (
           <ProjectBlueprintView project={project} currentUser={currentUser || { id: 'sys-dev', name: 'Developer', email: 'dev@edya.io', role: 'developer' } as any} />
         )}
         {activeTab === 'overview' && (
           <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
             <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
               {[
                 { label: 'Completion', value: '78%', icon: <Zap className="text-amber-500" />, sub: 'STAGE: DEVELOPMENT' },
                 { label: 'Engineering Hours', value: '1,240', icon: <Clock className="text-blue-500" />, sub: 'LAST 30 DAYS' },
                 { label: 'Contributors', value: '12', icon: <Share2 className="text-purple-500" />, sub: '3 ACTIVE SKILLS' },
                 { label: 'Health', value: 'Optimal', icon: <Shield className="text-emerald-500" />, sub: 'NO CRITICAL CVEs' }
               ].map((stat, i) => (
                 <div key={i} className="p-4 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
                   <div className="flex items-center justify-between mb-2">
                     <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">{stat.label}</span>
                     {stat.icon}
                   </div>
                   <p className="text-xl font-black text-[var(--color-text-primary)]">{stat.value}</p>
                   <p className="text-[8px] font-bold text-[var(--color-text-tertiary)] mt-1 tracking-tighter">{stat.sub}</p>
                 </div>
               ))}
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                   <div className="p-6 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl shadow-sm">
                      <h3 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-tight mb-4">Development Activity</h3>
                      <div className="h-48 flex items-end gap-2 px-2">
                         {[40, 60, 20, 80, 50, 90, 70, 45, 65, 85, 30, 95].map((h, i) => (
                            <div key={i} className="flex-1 bg-[var(--color-accent)]/10 rounded-t-lg group relative h-full flex flex-col justify-end">
                               <div className="bg-[var(--color-accent)] rounded-t-lg transition-all duration-1000" style={{ height: `${h}%` }} />
                            </div>
                         ))}
                      </div>
                      <div className="flex justify-between mt-4 text-[9px] font-black text-[var(--color-text-tertiary)] uppercase tracking-widest">
                         <span>Jan</span>
                         <span>Dec</span>
                      </div>
                   </div>

                   <div className="p-6 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl shadow-sm">
                      <h3 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-tight mb-6">Execution Log</h3>
                      <div className="space-y-4">
                         {[1, 2, 3].map(i => (
                            <div key={i} className="flex gap-4 p-3 rounded-xl hover:bg-[var(--color-bg-secondary)] transition-colors cursor-pointer group">
                               <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                                  <Terminal className="w-4 h-4" />
                               </div>
                               <div>
                                  <p className="text-[11px] font-bold text-[var(--color-text-primary)]">Automated UI extraction triggered by Lead-Agent</p>
                                  <p className="text-[9px] font-medium text-[var(--color-text-tertiary)] mt-0.5">2 hours ago • Action Type: SYSTEM_ENGINEERING</p>
                               </div>
                            </div>
                         ))}
                      </div>
                   </div>
                </div>

                <div className="space-y-6">
                   <div className="p-6 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl shadow-sm">
                      <h3 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-widest mb-6">Orchestration</h3>
                      <div className="space-y-4">
                         {[
                           { name: 'Lead-Engineer', role: 'Architecture', status: 'Online', icon: <Brain /> },
                           { name: 'UI-Designer', role: 'Aesthetics', status: 'Idle', icon: <Box /> },
                           { name: 'Security-Audit', role: 'Compliance', status: 'Online', icon: <Shield /> }
                         ].map((agent, i) => (
                           <div key={i} className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                 <div className="w-8 h-8 rounded-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] flex items-center justify-center text-blue-500">
                                    {agent.icon}
                                 </div>
                                 <div>
                                    <p className="text-[10px] font-black text-[var(--color-text-primary)]">{agent.name}</p>
                                    <p className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-tighter">{agent.role}</p>
                                 </div>
                              </div>
                              <div className="flex items-center gap-1.5">
                                 <div className={`w-1.5 h-1.5 rounded-full ${agent.status === 'Online' ? 'bg-emerald-500' : 'bg-gray-300 animate-pulse'}`} />
                                 <span className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)]">{agent.status}</span>
                              </div>
                           </div>
                         ))}
                      </div>
                      <button onClick={() => onNavigate('builder')} className="w-full mt-6 py-2.5 rounded-xl border border-[var(--color-border-dim)] text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] hover:bg-[var(--color-bg-secondary)] transition-all">
                        Configure Team
                      </button>
                   </div>
                </div>
             </div>
           </div>
         )}

         {activeTab === 'project-skills' && (() => {
            const installedAgents = skillStudioService.getProjectSkills(project.id);
            const allPublished = skillStudioService.getAllSkills().filter(a => a.status === 'Published');
            const unattached = allPublished.filter(a => !installedAgents.some(installed => installed.id === a.id));

            const localShowToast = (message: string, type: 'info' | 'error' | 'success') => {
              window.dispatchEvent(new CustomEvent('edya-toast', { detail: { message, type } }));
            };

            return (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300 font-sans">
                
                {/* Section Header */}
                <div className="p-6 bg-zinc-950 text-white rounded-2xl border border-neutral-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Cpu className="w-5 h-5 text-blue-400" />
                      <h3 className="text-sm font-black uppercase tracking-wider text-white">Project-Scoped AI Orchestration Mesh</h3>
                    </div>
                    <p className="text-[11px] text-zinc-400 max-w-2xl leading-relaxed">
                      Deploy and govern proprietary artificial architectures inside <strong className="text-white">{project.name}</strong> workspace clusters. Only verified, certified, and risk-checked Skill Studio templates can be attached.
                    </p>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[10px]">
                    <span className="px-2.5 py-1 bg-zinc-900 border border-neutral-800 rounded-lg text-blue-400 font-semibold uppercase tracking-wider">
                      MESH: CONNECTED
                    </span>
                    <span className="px-2.5 py-1 bg-zinc-900 border border-neutral-800 rounded-lg text-emerald-400 font-semibold uppercase tracking-wider">
                      SECURE SANDBOX
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Active Installed Agents Area */}
                  <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-3">
                      <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        Active Project Skills ({installedAgents.length})
                      </h4>
                      <p className="text-[10px] text-[var(--color-text-tertiary)] font-mono">Governed sandboxes running in local scope</p>
                    </div>

                    {installedAgents.length === 0 ? (
                      <div className="p-12 text-center bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] border-dashed rounded-2xl">
                        <Cpu className="w-8 h-8 text-[var(--color-text-tertiary)] mx-auto mb-2 opacity-50" />
                        <h5 className="text-xs font-bold uppercase tracking-wide text-[var(--color-text-primary)]">No Active Skills Configured</h5>
                        <p className="text-[10px] text-[var(--color-text-tertiary)] mt-1.5 leading-relaxed max-w-md mx-auto">
                          Choose from the available Skill Studio skills on the right panel or search the catalogue to add core intelligence to this workspace.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {installedAgents.map((agent) => (
                          <div 
                            key={agent.id}
                            className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl p-4 flex flex-col justify-between transition-all hover:border-[var(--color-border-strong)]"
                          >
                            <div className="space-y-3">
                              <div className="flex items-start justify-between">
                                <div className="p-2 bg-blue-500/10 text-blue-500 rounded-lg">
                                  <Cpu className="w-4 h-4" />
                                </div>
                                <span className="text-[8px] font-mono font-black uppercase tracking-widest bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] px-2 py-0.5 rounded text-[var(--color-text-tertiary)]">
                                  Proprietary Runtime
                                </span>
                              </div>

                              <div className="space-y-1">
                                <h5 className="text-[11.5px] font-black uppercase text-[var(--color-text-primary)]">{agent.name}</h5>
                                <p className="text-[10px] text-[var(--color-text-secondary)] leading-relaxed line-clamp-2">
                                  {agent.purpose}
                                </p>
                              </div>
                            </div>

                            <div className="mt-4 pt-3 border-t border-[var(--color-border-dim)] flex items-center justify-between">
                              <div className="flex items-center gap-1.5 text-[8.5px] text-emerald-500 font-bold uppercase font-mono">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                Active Sandbox
                              </div>
                              <button 
                                onClick={() => {
                                  skillStudioService.removeSkillFromProject(project.id, agent.id);
                                  localShowToast(`Deconfigured and detached ${agent.name} from project mesh.`, 'info');
                                  setActiveTab('overview');
                                  setTimeout(() => setActiveTab('project-skills'), 50);
                                }}
                                className="p-1 px-2 border border-red-500/25 hover:bg-red-500/5 text-red-500 hover:text-red-600 rounded text-[9px] font-black uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1"
                              >
                                <Trash2 className="w-3 h-3" />
                                Uninstall
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Add Available Skill Studio Picker Sidebar */}
                  <div className="space-y-6">
                    <div className="border-b border-[var(--color-border-dim)] pb-3">
                      <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">
                        Available Mesh Catalogues
                      </h4>
                      <p className="text-[9px] text-[var(--color-text-tertiary)] font-bold uppercase mt-0.5">Install on demand with one click</p>
                    </div>

                    {unattached.length === 0 ? (
                      <div className="p-6 text-center bg-[var(--color-bg-secondary)]/50 border border-[var(--color-border-dim)] rounded-xl">
                        <HelpCircle className="w-6 h-6 text-[var(--color-text-tertiary)] mx-auto mb-2 opacity-55" />
                        <p className="text-[10px] text-[var(--color-text-tertiary)] leading-relaxed">
                          All published enterprise-ready Skill Studio skills have been deployed and active in this workspace sandbox.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {unattached.map((agent) => (
                          <div 
                            key={agent.id}
                            className="p-3.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl space-y-3 transition-all hover:border-[var(--color-border-strong)]"
                          >
                            <div className="flex items-start justify-between">
                              <div className="space-y-1">
                                <h5 className="text-[11px] font-extrabold uppercase text-[var(--color-text-primary)]">{agent.name}</h5>
                                <p className="text-[10px] text-[var(--color-text-secondary)] line-clamp-2 leading-relaxed">
                                  {agent.purpose}
                                </p>
                              </div>
                            </div>

                            <button 
                              onClick={() => {
                                skillStudioService.addSkillToProject(project.id, agent.id);
                                localShowToast(`Linked ${agent.name} with project workspace.`, 'success');
                                setActiveTab('overview');
                                setTimeout(() => setActiveTab('project-skills'), 50);
                              }}
                              className="w-full py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1 active:scale-95"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Attach to Project
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

              </div>
            );
          })()}

          {activeTab === 'governance' && (
            <div className="p-8 space-y-6 animate-in fade-in duration-200 font-sans">
              <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl space-y-4">
                <div className="space-y-1 text-left">
                  <h3 className="text-sm font-black uppercase tracking-wider text-[var(--color-text-primary)]">Project Ownership & Compliance Governance</h3>
                  <p className="text-[10px] text-[var(--color-text-tertiary)]">Enterprise-grade tracking, oversight control, and security boundaries configurations.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] space-y-2 text-left">
                    <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono block">Assigned Responsible Admin</span>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 text-xs font-bold font-mono">
                        {(project.responsibleAdmin || 'S').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[var(--color-text-primary)]">
                          {project.responsibleAdmin || 'Unassigned (Sandbox Mode)'}
                        </p>
                        <p className="text-[9px] text-[var(--color-text-tertiary)] uppercase font-mono">
                          {project.isSandbox ? 'Lightweight Sandbox Experiment' : 'Official Compliance Owner'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] space-y-2 text-left">
                    <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono block">Governance Type</span>
                    <div>
                      {project.isSandbox ? (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-orange-100 text-orange-700 text-[9px] font-bold border border-orange-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                          LIGHTWEIGHT SANDBOX
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-[9px] font-bold border border-blue-100">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                          OFFICIAL GOVERNANCE MODE
                        </div>
                      )}
                      <p className="text-[9px] text-[var(--color-text-tertiary)] mt-1.5 leading-relaxed">
                        {project.isSandbox 
                          ? 'This project is formatted as a prototype. Mandatory administrative tracking limits are disabled.'
                          : 'Administrative ownership is strictly active. Operations are logged and catalogued under compliance rules.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Part 10 — Future Architecture Declarations (Preparation) */}
                <div className="p-4 rounded-xl border border-dashed border-[var(--color-border-strong)] space-y-3 bg-[var(--color-bg-primary)]/40 mt-4 text-left">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-primary)] font-mono">Future Governance Capabilities (v2.0)</span>
                    <span className="text-[8px] font-extrabold uppercase tracking-widest text-[var(--color-text-tertiary)] bg-[var(--color-border-dim)] px-2 py-0.5 rounded">Architectural Spec</span>
                  </div>
                  <p className="text-[10px] text-[var(--color-text-tertiary)] leading-relaxed">
                    The platform architecture is optimised for upcoming dual-ownership patterns, workspace governance groups, approval transfers, and real-time ledger audits:
                  </p>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 text-[9px] text-[var(--color-text-secondary)] font-mono">
                    <div className="p-2 border border-[var(--color-border-dim)] rounded-lg">✓ Multi-Admin Workgroups</div>
                    <div className="p-2 border border-[var(--color-border-dim)] rounded-lg">✓ Dynamic Ownership Transfer</div>
                    <div className="p-2 border border-[var(--color-border-dim)] rounded-lg">✓ Organisational Workspaces</div>
                    <div className="p-2 border border-[var(--color-border-dim)] rounded-lg">✓ Audit Ownership Ledger</div>
                    <div className="p-2 border border-[var(--color-border-dim)] rounded-lg">✓ Multi-tier Approval Chains</div>
                    <div className="p-2 border border-[var(--color-border-dim)] rounded-lg">✓ Project Governance Logs</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'engineering' && (() => {
            const isOwnerOrCreator = (() => {
              if (!currentUser) return false;
              const email = currentUser.email?.toLowerCase();
              return project.responsibleAdmin?.toLowerCase() === email;
            })();
            
            // Allow super_admin, admin globally, or project owner, or collaborator with reviewAuthority
            const colOverride = project.collaboratorConfigs?.find((c: any) => c.email.toLowerCase() === currentUser?.email?.toLowerCase());
            const hasAuthAuthority = colOverride?.reviewAuthority || false;
            
            const canManageSettings = isOwnerOrCreator || currentUser?.role === 'super_admin' || currentUser?.role === 'admin' || hasAuthAuthority;

            const [collaborators, setCollaborators] = useState<any[]>(
              project.collaboratorConfigs || [
                {
                  email: 'alex.rivera@edya.ai',
                  role: 'Runtime Systems Engineer',
                  workspaceAccessLevel: 'Limited Workspace',
                  modulePermissions: ['Monaco Workspace', 'Preview Runtime', 'Runtime Diagnostics', 'Runtime Control'],
                  runtimeVisibility: 'All',
                  reviewAuthority: true
                },
                {
                  email: 'sarah.chen@edya.ai',
                  role: 'Frontend UI Lead',
                  workspaceAccessLevel: 'Limited Workspace',
                  modulePermissions: ['Monaco Workspace', 'Preview Runtime', 'UI Components', 'Notifications'],
                  runtimeVisibility: 'Scoped',
                  reviewAuthority: false
                },
                {
                  email: 'compliance.bot@edya.ai',
                  role: 'Automated Compliance Auditor',
                  workspaceAccessLevel: 'Read Only',
                  modulePermissions: ['Debug Panel', 'Notifications'],
                  runtimeVisibility: 'Scoped',
                  reviewAuthority: false
                }
              ]
            );

            const [editingEmail, setEditingEmail] = useState<string | null>(null);
            const [newCollab, setNewCollab] = useState({
              email: '',
              role: 'Systems Developer',
              workspaceAccessLevel: 'Limited Workspace',
              modulePermissions: ['Monaco Workspace', 'Preview Runtime', 'AI Assist', 'Debug Panel', 'Project Chat', 'Workflow Engine', 'UI Components', 'Runtime Diagnostics', 'Notifications'],
              runtimeVisibility: 'Scoped' as const,
              reviewAuthority: false
            });

            const handleSaveCollabList = (updated: any[]) => {
              setCollaborators(updated);
              project.collaboratorConfigs = updated;
              try {
                const allProjects = JSON.parse(localStorage.getItem('edya_projects') || '[]');
                const idx = allProjects.findIndex((p: any) => p.id === project.id);
                if (idx !== -1) {
                  allProjects[idx].collaboratorConfigs = updated;
                  localStorage.setItem('edya_projects', JSON.stringify(allProjects));
                }
              } catch (e) {
                console.error('Local persistence save failed', e);
              }
            };

            return (
              <div className="p-6 space-y-6 animate-in fade-in duration-200 text-left font-sans">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl shadow-sm">
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-wider text-[var(--color-text-primary)]">Engineering Role Matrix & Collaborators</h3>
                    <p className="text-[10px] text-[var(--color-text-tertiary)] mt-1 font-medium">Configure project-level engineering permissions, workspace visibility, and governance gates.</p>
                  </div>
                  {(canManageSettings || currentUser?.role === 'public_user') ? (
                    <button
                      onClick={() => {
                        if (currentUser?.role === 'public_user') {
                          setShowBetaModal(true);
                          return;
                        }
                        setEditingEmail('new');
                        setNewCollab({
                          email: '',
                          role: 'Software Engineer',
                          workspaceAccessLevel: 'Limited Workspace',
                          modulePermissions: ['Monaco Workspace', 'Preview Runtime', 'AI Assist', 'Debug Panel', 'Notifications'],
                          runtimeVisibility: 'Scoped',
                          reviewAuthority: false
                        });
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500 text-white hover:bg-blue-600 transition-colors rounded-xl text-[10px] font-black uppercase tracking-wider"
                    >
                      <Plus className="w-3.5 h-3.5" /> Invite Collaborator
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl text-[9px] font-bold text-[var(--color-text-tertiary)] select-none">
                      <Shield className="w-3.5 h-3.5 text-gray-400" />
                      <span>Configuration Managed by Administrator</span>
                    </div>
                  )}
                </div>

                {editingEmail && (
                  <div className="p-5 bg-[var(--color-bg-secondary)] border-2 border-indigo-500/40 rounded-2xl space-y-4 animate-in fade-in duration-200 shadow-md">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider text-indigo-400 font-mono">
                        {editingEmail === 'new' ? '🔗 Establish Scoped Collaboration Directives' : `🔧 Refine Collaboration Scope: ${editingEmail}`}
                      </span>
                      <button onClick={() => setEditingEmail(null)} className="text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] capitalize text-xs font-bold">Close [X]</button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {editingEmail === 'new' && (
                        <div className="space-y-1">
                          <span className="text-[8.5px] font-black uppercase text-[var(--color-text-tertiary)] tracking-wider block font-mono">Teammate Email</span>
                          <input
                            type="email"
                            className="w-full h-9 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl px-3 hover:border-[var(--color-border-strong)] focus:border-indigo-500 outline-none text-[11px] font-semibold text-[var(--color-text-primary)] transition-all font-mono"
                            placeholder="developer@corp.domain"
                            value={newCollab.email}
                            onChange={e => setNewCollab({ ...newCollab, email: e.target.value })}
                          />
                        </div>
                      )}
                      <div className="space-y-1">
                        <span className="text-[8.5px] font-black uppercase text-[var(--color-text-tertiary)] tracking-wider block font-mono">Custom Role designation</span>
                        <input
                          type="text"
                          className="w-full h-9 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl px-3 hover:border-[var(--color-border-strong)] focus:border-indigo-500 outline-none text-[11px] font-semibold text-[var(--color-text-primary)] transition-all"
                          placeholder="Systems Developer"
                          value={newCollab.role}
                          onChange={e => setNewCollab({ ...newCollab, role: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <span className="text-[8.5px] font-black uppercase text-[var(--color-text-tertiary)] tracking-wider block font-mono">Workspace Access Level</span>
                        <select
                          className="w-full h-9 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl px-2 hover:border-[var(--color-border-strong)] outline-none text-[10px] font-bold text-[var(--color-text-secondary)] transition-all cursor-pointer"
                          value={newCollab.workspaceAccessLevel}
                          onChange={e => setNewCollab({ ...newCollab, workspaceAccessLevel: e.target.value })}
                        >
                          <option value="Full Workspace">Full Workspace</option>
                          <option value="Limited Workspace">Limited Workspace</option>
                          <option value="Read Only">Read Only</option>
                          <option value="Review Only">Review Only</option>
                        </select>
                      </div>

                      <div className="space-y-1 col-span-2">
                        <span className="text-[8.5px] font-black uppercase text-[var(--color-text-tertiary)] tracking-wider block font-mono">Runtime Visibility</span>
                        <select
                          className="w-full h-9 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl px-2 hover:border-[var(--color-border-strong)] outline-none text-[10px] font-bold text-[var(--color-text-secondary)] transition-all cursor-pointer"
                          value={newCollab.runtimeVisibility}
                          onChange={e => setNewCollab({ ...newCollab, runtimeVisibility: e.target.value as any })}
                        >
                          <option value="All">All Infrastructures (Broad)</option>
                          <option value="Scoped">Scoped Sandbox Only</option>
                          <option value="None">No Infrastructure Gateway Access</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2.5 p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl">
                      <span className="text-[8.5px] font-black uppercase text-[var(--color-text-tertiary)] tracking-wider block font-mono">Select Assigned Workspace Modules</span>
                      <div className="flex flex-wrap gap-1.5 font-sans">
                        {[
                          'Monaco Workspace', 'Preview Runtime', 'AI Assist', 'Debug Panel', 
                          'Project Chat', 'Workflow Engine', 'UI Components', 'Runtime Diagnostics', 'Notifications',
                          'Runtime Providers', 'SMTP', 'Infrastructure', 'Runtime Control', 'Provider Credentials', 'Secrets'
                        ].map(mName => {
                          const enabled = newCollab.modulePermissions.includes(mName);
                          const isRestricted = ['Runtime Providers', 'SMTP', 'Infrastructure', 'Runtime Control', 'Provider Credentials', 'Secrets'].includes(mName);
                          return (
                            <button
                              key={mName}
                              type="button"
                              onClick={() => {
                                const next = enabled 
                                  ? newCollab.modulePermissions.filter(x => x !== mName)
                                  : [...newCollab.modulePermissions, mName];
                                setNewCollab({ ...newCollab, modulePermissions: next });
                              }}
                              className={`px-2 py-0.5 rounded border text-[9px] font-bold transition-all ${
                                enabled 
                                  ? isRestricted ? 'bg-red-500/10 border-red-500 text-red-500 font-extrabold' : 'bg-blue-500/10 border-blue-500 text-blue-500'
                                  : 'border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] hover:border-[var(--color-border-strong)] bg-transparent'
                              }`}
                            >
                              {isRestricted ? '🔒 ' : ''}{mName}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Access Summary Panel */}
                    <div className="p-3 bg-amber-500/[0.02] border border-dashed border-[var(--color-border-dim)] rounded-xl grid grid-cols-2 gap-4 text-[9px] font-sans">
                      <div>
                        <span className="text-[8px] font-black uppercase text-emerald-400 font-mono tracking-wider block mb-1.5">✓ Accessible Systems ({newCollab.modulePermissions.filter(p => !['Runtime Providers', 'SMTP', 'Infrastructure', 'Runtime Control', 'Provider Credentials', 'Secrets', 'Governance', 'Operational Policies'].includes(p)).length})</span>
                        <ul className="space-y-0.5 text-[var(--color-text-secondary)] font-medium">
                          {[
                            'Monaco Workspace', 'Preview Runtime', 'AI Assist', 'Debug Panel', 
                            'Project Chat', 'Workflow Engine', 'UI Components', 'Runtime Diagnostics', 'Notifications'
                          ].map(modName => {
                            const hasAccess = newCollab.modulePermissions.includes(modName);
                            if (!hasAccess) return null;
                            return (
                              <li key={modName} className="flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full shrink-0" />
                                <span>{modName}</span>
                              </li>
                            );
                          })}
                          {newCollab.modulePermissions.filter(p => !['Monaco Workspace', 'Preview Runtime', 'AI Assist', 'Debug Panel', 'Project Chat', 'Workflow Engine', 'UI Components', 'Runtime Diagnostics', 'Notifications', 'Runtime Providers', 'SMTP', 'Infrastructure', 'Runtime Control', 'Provider Credentials', 'Secrets'].includes(p)).map(modName => (
                            <li key={modName} className="flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full shrink-0" />
                              <span>{modName}</span>
                            </li>
                          ))}
                          {newCollab.modulePermissions.filter(p => !['Runtime Providers', 'SMTP', 'Infrastructure', 'Runtime Control', 'Provider Credentials', 'Secrets', 'Governance', 'Operational Policies'].includes(p)).length === 0 && (
                            <li className="text-[var(--color-text-tertiary)] italic">No developer assets assigned</li>
                          )}
                        </ul>
                      </div>
                      <div>
                        <span className="text-[8px] font-black uppercase text-rose-400 font-mono tracking-wider block mb-1.5">✗ Restricted Systems ({15 - newCollab.modulePermissions.length})</span>
                        <ul className="space-y-0.5 text-[var(--color-text-tertiary)] font-medium">
                          {[
                            'Runtime Providers', 'SMTP', 'Infrastructure', 'Runtime Control', 'Provider Credentials', 'Secrets'
                          ].map(modName => {
                            if (newCollab.modulePermissions.includes(modName)) return null;
                            return (
                              <li key={modName} className="flex items-center gap-1.5 opacity-70">
                                <span className="w-1.5 h-1.5 bg-rose-400 rounded-full shrink-0" />
                                <span>{modName}</span>
                              </li>
                            );
                          })}
                          {[
                            'Monaco Workspace', 'Preview Runtime', 'AI Assist', 'Debug Panel', 
                            'Project Chat', 'Workflow Engine', 'UI Components', 'Runtime Diagnostics', 'Notifications'
                          ].map(modName => {
                            if (newCollab.modulePermissions.includes(modName)) return null;
                            return (
                              <li key={modName} className="flex items-center gap-1.5 opacity-60">
                                <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full shrink-0" />
                                <span>{modName}</span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2.5 pt-1.5">
                      <button 
                        onClick={() => setEditingEmail(null)}
                        className="px-3.5 py-1.5 rounded-xl border border-[var(--color-border-dim)] hover:bg-[var(--color-bg-secondary)] text-[10px] font-bold text-[var(--color-text-secondary)] uppercase"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          if (editingEmail === 'new') {
                            if (!newCollab.email.trim()) return;
                            handleSaveCollabList([...collaborators, newCollab]);
                          } else {
                            handleSaveCollabList(collaborators.map(c => c.email === editingEmail ? { ...c, ...newCollab } : c));
                          }
                          setEditingEmail(null);
                        }}
                        className="px-4 py-1.5 rounded-xl bg-blue-500 hover:bg-blue-600 font-black text-white text-[10px] uppercase"
                      >
                        Apply Rules
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {collaborators.map(col => {
                    return (
                      <div 
                        key={col.email}
                        className="p-5 border border-[var(--color-border-dim)] rounded-2xl bg-[var(--color-bg-secondary)]/50 space-y-4 hover:border-[var(--color-border-strong)] transition-all flex flex-col justify-between shadow-sm"
                      >
                        <div className="space-y-3.5">
                          <div className="flex items-start justify-between gap-1.5">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-indigo-500/10 flex items-center justify-center font-mono font-black text-indigo-400 text-xs shadow-inner">
                                {col.email.slice(0, 2).toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <h4 className="text-xs font-black text-[var(--color-text-primary)] flex items-center gap-2 truncate">
                                  <span>{col.email.split('@')[0]}</span>
                                  {col.reviewAuthority && (
                                    <span className="text-[7.5px] font-black uppercase bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-1.5 py-0.2 rounded font-sans shrink-0">✓ Reviewer</span>
                                  )}
                                </h4>
                                <p className="text-[9px] text-[var(--color-text-tertiary)] font-mono truncate">{col.email}</p>
                              </div>
                            </div>
                            
                            <span className="text-[8px] font-black uppercase tracking-wider text-indigo-500 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20 font-mono self-start shrink-0">
                              {col.role}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-3 text-[9px] border-t border-[var(--color-border-dim)] pt-3 font-mono">
                            <div>
                              <span className="text-[7.5px] font-bold uppercase tracking-widest text-[var(--color-text-tertiary)] block">Access level</span>
                              <p className="text-[9px] font-extrabold text-blue-400 mt-0.5">{col.workspaceAccessLevel}</p>
                            </div>
                            <div>
                              <span className="text-[7.5px] font-bold uppercase tracking-widest text-[var(--color-text-tertiary)] block">Runtime isolation</span>
                              <p className="text-[9px] font-extrabold text-emerald-400 mt-0.5">🔒 {col.runtimeVisibility || 'Scoped'}</p>
                            </div>
                          </div>

                          <div className="space-y-1">
                            <span className="text-[7.5px] font-bold uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono block">Assigned Workspace Modules</span>
                            <div className="flex flex-wrap gap-1">
                              {col.modulePermissions?.map((p: string) => {
                                const isRest = ['Runtime Providers', 'SMTP', 'Infrastructure', 'Runtime Control', 'Provider Credentials', 'Secrets'].includes(p);
                                return (
                                  <span 
                                    key={p} 
                                    className={`text-[8px] font-bold px-1.5 py-0.2 rounded font-sans inline-block ${
                                      isRest 
                                        ? 'bg-red-500/10 text-red-400 border border-red-500/10' 
                                        : 'bg-[var(--color-bg-primary)] text-[var(--color-text-secondary)] border border-[var(--color-border-dim)]'
                                    }`}
                                  >
                                    {isRest ? '🔒 ' : ''}{p}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2 border-t border-[var(--color-border-dim)] pt-4 mt-2 justify-end items-center">
                          <button
                            disabled={!canManageSettings}
                            onClick={() => {
                              if (!canManageSettings) return;
                              setEditingEmail(col.email);
                              setNewCollab({ ...col });
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-[var(--color-border-dim)] hover:bg-[var(--color-bg-primary)] text-[9px] font-bold uppercase text-[var(--color-text-secondary)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Modify Permissions
                          </button>
                          <button
                            disabled={!canManageSettings}
                            onClick={() => {
                              if (!canManageSettings) return;
                              handleSaveCollabList(collaborators.filter(c => c.email !== col.email));
                            }}
                            className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                            title="Revoke collaborator access"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {activeTab === 'runtime' && (() => {
            const [debuggingState, setDebuggingState] = useState<'idle' | 'pinging' | 'completed'>('idle');
            const [debugConsole, setDebugConsole] = useState<string[]>([]);
            const [pingLatency, setPingLatency] = useState<number | null>(null);

            const runDiagnosticPing = async () => {
              setDebuggingState('pinging');
              setDebugConsole([]);
              const logLines = [
                'Establishing secure network check on gateway...',
                'Resolving system ip: gateway.edya.internal (10.128.0.4)... OK',
                'Routing verification diagnostic handshakes...',
                'TCP echo handshake #1: level=green time=11.2ms',
                'TCP echo handshake #2: level=green time=10.5ms',
                'TCP echo handshake #3: level=green time=12.1ms',
                'Encrypting diagnostic payload (ECDHE-ECDSA-AES128-GCM-SHA256)... OK',
                'Authenticating developer sandbox roles...',
                'Connectivity: TLS Web routing operational. Connected to External Cloud Run.'
              ];

              for (let i = 0; i < logLines.length; i++) {
                await new Promise(resolve => setTimeout(resolve, 300));
                setDebugConsole(prev => [...prev, `[network] ${logLines[i]}`]);
              }
              setPingLatency(Math.floor(Math.random() * 8) + 8);
              setDebuggingState('completed');
            };

            return (
              <div className="p-6 space-y-6 animate-in fade-in duration-200 text-left font-sans">
                {/* Visual Status Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-5 border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/40 rounded-2xl flex flex-col justify-between shadow-sm">
                    <span className="text-[8px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono block">Consensus Infrastructure</span>
                    <div className="mt-2.5">
                      <div className="flex items-center gap-1.5">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        <span className="text-xs font-black text-emerald-500 uppercase">OPERATIONAL</span>
                      </div>
                      <p className="text-[9.5px] text-[var(--color-text-tertiary)] mt-1 font-medium leading-relaxed">Global network router active. Diagnostic connectivity SLA levels stable.</p>
                    </div>
                  </div>

                  <div className="p-5 border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/40 rounded-2xl flex flex-col justify-between shadow-sm">
                    <span className="text-[8px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono block">Active Gateway Provider</span>
                    <div className="mt-2.5">
                      <div className="flex items-center gap-1.5">
                        <Globe className="w-4 h-4 text-blue-400" />
                        <span className="text-xs font-black text-[var(--color-text-primary)] uppercase font-mono">External Cloud Run</span>
                      </div>
                      <p className="text-[9.5px] text-[var(--color-text-tertiary)] mt-1 font-medium leading-relaxed">Platform runtime endpoint: europe-west1 (Belgium) under operational guidelines.</p>
                    </div>
                  </div>

                  <div className="p-5 border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/40 rounded-2xl flex flex-col justify-between shadow-sm">
                    <span className="text-[8px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono block">Network Connection Echo</span>
                    <div className="mt-2.5">
                      <div className="flex items-center gap-1.5">
                        <Zap className="w-4 h-4 text-yellow-400 animate-pulse" />
                        <span className="text-xs font-black text-[var(--color-text-primary)] font-mono">
                          {debuggingState === 'pinging' ? 'Testing Handshake...' : (pingLatency ? `${pingLatency}ms` : '12.4ms')}
                        </span>
                      </div>
                      <p className="text-[9.5px] text-[var(--color-text-tertiary)] mt-1 font-medium leading-relaxed font-sans">Active ping latency to target backend runner cluster.</p>
                    </div>
                  </div>
                </div>

                {/* Main providers and check buttons */}
                <div className="p-5 border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/15 rounded-2xl space-y-4 shadow-sm">
                  <div className="space-y-1">
                    <h3 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)]">Cloud Provider Availability Registry</h3>
                    <p className="text-[9.5px] text-[var(--color-text-tertiary)] font-medium">Verify edge nodes and test routing handshakes across available regional infrastructures.</p>
                  </div>

                  <div className="space-y-2.5">
                    {[
                      { name: 'External Cloud Run Core Ingress Router', zone: 'europe-west1 (Belgium)', status: 'active', desc: 'Main server runner, lightweight container sandbox system, and dynamic micro-architectures.' },
                      { name: 'AWS ECS Fargate Standby Node', zone: 'us-east-1 (N. Virginia)', status: 'standby', desc: 'Secondary active-passive cluster config. Failover router takes over automatically.' },
                      { name: 'Vercel Serverless Compilation Edge', zone: 'Global Anycast Routing', status: 'linked', desc: 'Client browser distribution assets and high-perf server caching lines.' }
                    ].map(prov => (
                      <div key={prov.name} className="p-3.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono shadow-sm">
                        <div className="space-y-0.5 min-w-0 flex-1">
                          <p className="text-xs font-bold text-[var(--color-text-primary)] flex items-center gap-2 flex-wrap">
                            <span>{prov.name}</span>
                            <span className="text-[7.5px] font-medium text-gray-400 uppercase bg-gray-500/10 px-1.5 py-0.2 rounded">{prov.zone}</span>
                          </p>
                          <p className="text-[9px] text-[var(--color-text-tertiary)] font-sans mt-0.5 leading-relaxed truncate-3-lines">{prov.desc}</p>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
                          <span className={`text-[8.5px] font-black uppercase tracking-wider px-2 py-0.5 rounded border ${
                            prov.status === 'active' 
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                              : prov.status === 'standby' 
                                ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' 
                                : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                          }`}>
                            ● {prov.status}
                          </span>
                          <button
                            onClick={runDiagnosticPing}
                            disabled={debuggingState === 'pinging'}
                            className="px-2.5 py-1.5 rounded-lg border border-[var(--color-border-dim)] hover:bg-[var(--color-bg-secondary)] text-[8.5px] font-bold uppercase text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] disabled:opacity-50 transition-colors"
                          >
                            Verify Router
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Diagnostics and raw policy block */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="p-5 border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/15 rounded-2xl space-y-4 lg:col-span-8 shadow-sm">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="space-y-0.5">
                        <h3 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] flex items-center gap-1.5">
                          <Terminal className="w-3.5 h-3.5 text-blue-400" />
                          <span>Connectivity Diagnostics Terminal</span>
                        </h3>
                        <p className="text-[9.5px] text-[var(--color-text-tertiary)] font-medium">Verify ports, route handshakes and inspect operational gateway pathways.</p>
                      </div>
                      <button
                        onClick={runDiagnosticPing}
                        disabled={debuggingState === 'pinging'}
                        className="px-3 py-1.5 bg-indigo-500 text-white hover:bg-indigo-600 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all"
                      >
                        {debuggingState === 'pinging' ? 'Running Handshakes...' : 'Verify Routing Pathway'}
                      </button>
                    </div>

                    <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-900 font-mono text-[9px] text-zinc-300 min-h-[140px] flex flex-col justify-between shadow-inner">
                      <div className="space-y-1">
                        {debugConsole.length === 0 ? (
                          <span className="text-zinc-600 block italic">// Click 'Verify Routing Pathway' above to request TCP/TLS Handshakes check.</span>
                        ) : (
                          debugConsole.map((line, idx) => (
                            <div key={idx} className="leading-relaxed border-l-2 border-indigo-500 pl-2 animate-in fade-in duration-100">{line}</div>
                          ))
                        )}
                      </div>
                      {debuggingState === 'completed' && (
                        <div className="text-emerald-400 font-bold mt-2 pt-2 border-t border-zinc-900/40">
                          ✔ ALL NETWORK INTEGRITY VERIFICATIONS HANDSHAKED SUCCESSFULLY. PROTOCOL=GREEN.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Isolated raw secrets */}
                  <div className="p-5 border border-dashed border-red-500/20 bg-red-500/5 rounded-2xl space-y-4 lg:col-span-4 flex flex-col justify-between shadow-sm">
                    <div className="space-y-1">
                      <span className="text-[8px] font-black uppercase tracking-widest text-red-400 font-mono block">Security Lock active</span>
                      <h3 className="text-xs font-black uppercase tracking-widest text-red-500 mt-1">Credentials Protection</h3>
                      <p className="text-[9.5px] text-gray-400 mt-2.5 leading-relaxed font-sans">
                        To enforce strict operational isolation, raw Cloud provider credentials and API keys remain barred within developer workspaces.
                      </p>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-[var(--color-border-dim)]">
                      <div className="space-y-1.5 font-mono">
                        <span className="text-[7.5px] font-bold uppercase tracking-widest text-[#be123c] block">Credential Secrets</span>
                        <div className="flex items-center justify-between p-2 rounded bg-zinc-950 border border-zinc-900 text-[9px]">
                          <span className="text-zinc-600">CLOUD_INGRESS_SEED</span>
                          <span className="text-zinc-500 font-bold select-none">•••••••••••••</span>
                        </div>
                        <div className="flex items-center justify-between p-2 rounded bg-zinc-950 border border-zinc-900 text-[9px]">
                          <span className="text-zinc-600">AWS_ROTATION_SEED</span>
                          <span className="text-zinc-500 font-bold select-none">•••••••••••••</span>
                        </div>
                      </div>

                      <div className="pt-1.5 font-mono">
                        <button
                          disabled
                          className="w-full h-8 bg-zinc-900 border border-zinc-800 text-[8.5px] font-extrabold text-zinc-500 rounded-lg cursor-not-allowed uppercase flex items-center justify-center gap-1.5"
                          title="Contact platform admins to manage raw secrets."
                        >
                          🔒 Secret rotation blocked
                        </button>
                        <p className="text-[7.5px] text-gray-500 text-center mt-1.5 leading-normal">API secret governance is restricted to system administrators.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {activeTab === 'git' && (() => {
             const availableRepos = gitArchitectureService.getRepositories(currentUser || { id: 'sys-dev', name: 'Developer', email: 'dev@edya.io', role: 'developer' } as any);
             const projectAudits = gitArchitectureService.getAuditLogs().filter(log => log.projectId === project.id);
             
             const [repoNameInput, setRepoNameInput] = useState('');
             const [repoVisibility, setRepoVisibility] = useState<'private' | 'public'>('private');
             const [showCreateForm, setShowCreateForm] = useState(false);
             const [selectedRepoId, setSelectedRepoId] = useState('');
             const [isReassigning, setIsReassigning] = useState(false);
             const [reassignRepoId, setReassignRepoId] = useState('');

             const [commitMessage, setCommitMessage] = useState('');
             const [commitStatus, setCommitStatus] = useState<'idle' | 'success' | 'failed'>('idle');
             const [recentCommit, setRecentCommit] = useState<any>(null);
             const [commitErrorText, setCommitErrorText] = useState('');
             const [isCommitting, setIsCommitting] = useState(false);
             const simulatedFiles = ['src/App.tsx', 'package.json', 'src/services/gitArchitectureService.ts'];

             const isSuperAdmin = currentUser?.role === 'super_admin';
             const isPublicUser = currentUser?.role === 'public_user';

             const finalUser = currentUser || { id: 'sys-dev', name: 'Developer', email: 'dev@edya.io', role: 'developer' } as any;
             const isReviewer = finalUser.role === 'reviewer';
             const isConnected = gitArchitectureService.isGitConnectionActive(finalUser);

             // Local notifications
             const showToast = (message: string, type: 'info' | 'error' | 'success') => {
               window.dispatchEvent(new CustomEvent('edya-toast', { detail: { message, type } }));
             };

             const handleConnectPersonal = () => {
               const res = gitArchitectureService.connectUserGit(
                 finalUser,
                 'github',
                 'personal',
                 'user_token_simulated_credentials',
                 finalUser.name || 'Developer',
                 finalUser.email || 'dev@edya.io'
               );
               if (res.success) {
                 showToast('Personal GitHub Profile connected successfully!', 'success');
                 triggerGitUpdate();
               } else {
                 showToast(res.error || 'Failed to connect.', 'error');
               }
             };

             const handleCommit = async () => {
               if (isReviewer) {
                 showToast('Access Denied: Reviewers cannot perform commits.', 'error');
                 return;
               }
               const clMsg = commitMessage.trim();
               if (!clMsg) {
                 showToast('Commit message is required.', 'error');
                 return;
               }
               if (clMsg.length < 3) {
                 showToast(`Commit message is too short: requires 3 chars minimum.`, 'error');
                 return;
               }
               if (clMsg.length > 250) {
                 showToast(`Commit message is too long: limit is 250 characters.`, 'error');
                 return;
               }

               setIsCommitting(true);
               setCommitStatus('idle');
               setCommitErrorText('');

               setTimeout(async () => {
                 const res = await gitArchitectureService.commitChanges(
                   finalUser,
                   project,
                   clMsg,
                   simulatedFiles
                 );

                 setIsCommitting(false);
                 if (res.success && res.commit) {
                   setRecentCommit(res.commit);
                   setCommitStatus('success');
                   setCommitMessage('');
                   showToast('Lineage compiled with cryptographic commit signature!', 'success');
                   triggerGitUpdate();
                 } else {
                   setCommitErrorText(res.error || 'Unknown linkage error.');
                   setCommitStatus('failed');
                   showToast(res.error || 'Commit failed.', 'error');
                 }
               }, 1000);
             };

             const handleRetryCommit = () => {
               setCommitStatus('idle');
               setCommitErrorText('');
             };


             const handleCreateAndLink = async () => {
               if (!repoNameInput.trim()) {
                 showToast('Repository name is required.', 'error');
                 return;
               }
               const result = gitArchitectureService.createRepository(
                 currentUser || { id: 'sys-dev', name: 'Developer', email: 'dev@edya.io', role: 'developer' } as any,
                 repoNameInput.trim(),
                 repoVisibility
               );
               if (!result.success || !result.repository) {
                 showToast(result.error || 'Failed to create repository.', 'error');
                 return;
               }
               
               // Link to project
               const linkRes = await gitArchitectureService.linkRepositoryToProject(
                 currentUser || { id: 'sys-dev', name: 'Developer', email: 'dev@edya.io', role: 'developer' } as any,
                 project,
                 result.repository
               );
               
               if (linkRes.success) {
                 showToast(`Repository '${result.repository.repositoryName}' created and locked to project successfully.`, 'success');
                 setRepoNameInput('');
                 setShowCreateForm(false);
                 triggerGitUpdate();
               } else {
                 showToast(linkRes.error || 'Failed to link repository.', 'error');
               }
             };

             const handleLinkExisting = async () => {
               if (!selectedRepoId) {
                 showToast('Please select a repository to link.', 'error');
                 return;
               }
               const targetRepo = availableRepos.find(r => r.repositoryId === selectedRepoId);
               if (!targetRepo) {
                 showToast('Repository not found.', 'error');
                 return;
               }
               
               const linkRes = await gitArchitectureService.linkRepositoryToProject(
                 currentUser || { id: 'sys-dev', name: 'Developer', email: 'dev@edya.io', role: 'developer' } as any,
                 project,
                 targetRepo
               );
               
               if (linkRes.success) {
                 showToast(`Repository '${targetRepo.repositoryName}' linked and locked to project successfully.`, 'success');
                 setSelectedRepoId('');
                 triggerGitUpdate();
               } else {
                 showToast(linkRes.error || 'Failed to link repository.', 'error');
               }
             };

             const handleUnlock = async () => {
               const res = await gitArchitectureService.unlockRepositoryLink(
                 currentUser || { id: 'sys-dev', name: 'Developer', email: 'dev@edya.io', role: 'developer' } as any,
                 project
               );
               if (res.success) {
                 showToast('Repository relationship successfully unlocked.', 'success');
                 triggerGitUpdate();
               } else {
                 showToast(res.error || 'Unlock failed.', 'error');
               }
             };

             const handleReassign = async () => {
               if (!reassignRepoId) {
                 showToast('Please select a repository.', 'error');
                 return;
               }
               const targetRepo = availableRepos.find(r => r.repositoryId === reassignRepoId);
               if (!targetRepo) {
                 showToast('Repository not found.', 'error');
                 return;
               }
               
               const res = await gitArchitectureService.reassignRepositoryLink(
                 currentUser || { id: 'sys-dev', name: 'Developer', email: 'dev@edya.io', role: 'developer' } as any,
                 project,
                 targetRepo
               );
               if (res.success) {
                 showToast(`Repository successfully reassigned to ${targetRepo.repositoryName}.`, 'success');
                 setIsReassigning(false);
                 setReassignRepoId('');
                 triggerGitUpdate();
               } else {
                 showToast(res.error || 'Reassignment failed.', 'error');
               }
             };

             const handleTransferOwnership = async (newType: 'personal' | 'organization') => {
               const res = await gitArchitectureService.transferRepositoryOwnership(
                 currentUser || { id: 'sys-dev', name: 'Developer', email: 'dev@edya.io', role: 'developer' } as any,
                 project,
                 newType
               );
               if (res.success) {
                 showToast(`Repository ownership transferred to ${newType === 'personal' ? 'Personal' : 'Organisation'} successfully.`, 'success');
                 triggerGitUpdate();
               } else {
                 showToast(res.error || 'Ownership transfer failed.', 'error');
               }
             };

             const handleArchiveLink = async () => {
               if (window.confirm("Are you sure you want to archive this repository link and unassign it?")) {
                 const res = await gitArchitectureService.archiveRepositoryLink(
                   currentUser || { id: 'sys-dev', name: 'Developer', email: 'dev@edya.io', role: 'developer' } as any,
                   project
                 );
                 if (res.success) {
                   showToast('Repository link successfully archived and removed.', 'success');
                   triggerGitUpdate();
                 } else {
                   showToast(res.error || 'Archive failed.', 'error');
                 }
               }
             };

             return (
               <div className="space-y-8 animate-in fade-in duration-200 text-left font-sans max-w-5xl mx-auto p-4">
                 {/* Section Header */}
                 <div className="p-6 bg-zinc-950 text-white rounded-2xl border border-neutral-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                   <div className="space-y-2">
                     <div className="flex items-center gap-2">
                       <Workflow className="w-5 h-5 text-indigo-400" />
                       <h3 className="text-sm font-black uppercase tracking-wider text-white">Repository Linking & Locking Governance</h3>
                     </div>
                     <p className="text-[11px] text-zinc-400 max-w-2xl leading-relaxed">
                       Once a repository is assigned to a build or project workspace inside the EDYA Engine, the repository link is immediately locked to enforce architectural isolation and absolute code lineage traceability.
                     </p>
                   </div>
                   <div className="flex items-center gap-2 shrink-0">
                     {project.linkedRepositoryId ? (
                       project.isLocked ? (
                         <span className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-950/40 border border-emerald-800/60 rounded-lg text-emerald-400 font-mono text-[9px] font-black uppercase tracking-widest">
                           <Lock className="w-3 h-3 text-emerald-400" /> RELATIONSHIP LOCKED
                         </span>
                       ) : (
                         <span className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-950/40 border border-amber-800/60 rounded-lg text-amber-400 font-mono text-[9px] font-black uppercase tracking-widest">
                           <Unlock className="w-3 h-3 text-amber-400 animate-pulse" /> UNLOCKED FOR EDITS
                         </span>
                       )
                     ) : (
                       <span className="px-2 py-1 bg-neutral-900 border border-neutral-800 rounded-lg text-zinc-400 font-mono text-[9px] font-black uppercase tracking-widest">
                         UNASSIGNED
                       </span>
                     )}
                   </div>
                 </div>

                 {project.linkedRepositoryId ? (
                   /* Case 1: Active linked repository - Display REPOSITORY STATUS PANEL */
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                     
                     {/* REPOSITORY STATUS PANEL */}
                     <div className="md:col-span-2 space-y-6">
                       <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl space-y-6">
                         <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-3">
                           <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)] font-mono flex items-center gap-2">
                             <Github className="w-4 h-4 text-indigo-500" /> Repository Status Panel
                           </h4>
                           <span className="text-[9px] text-[var(--color-text-tertiary)] font-mono">ID: {project.linkedRepositoryId}</span>
                         </div>

                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                           <div>
                             <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono block">Repository URL</span>
                             <div className="mt-1.5 flex items-center gap-2">
                               <a 
                                 href={project.linkedRepositoryUrl} 
                                 target="_blank" 
                                 rel="noopener noreferrer"
                                 className="text-xs font-bold text-indigo-500 hover:text-indigo-600 hover:underline break-all"
                               >
                                 {project.linkedRepositoryUrl}
                               </a>
                             </div>
                           </div>

                           <div>
                             <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono block">Repository Owner</span>
                             <p className="text-xs font-bold text-[var(--color-text-primary)] mt-1.5 capitalize">
                               {project.ownerType === 'personal' ? 'Personal Account' : 'EDYA Organisation'}
                             </p>
                           </div>

                           <div>
                             <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono block">Repository Visibility</span>
                             <p className="text-xs font-bold text-[var(--color-text-primary)] mt-1.5 uppercase tracking-wide">
                               {project.isSandbox ? 'Public' : 'Private'}
                             </p>
                           </div>

                           <div>
                             <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono block">Current Branch</span>
                             <p className="text-xs font-bold font-mono text-[var(--color-text-primary)] mt-1.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] px-2.5 py-1 rounded-lg inline-block text-[10px]">
                               main
                             </p>
                           </div>

                           <div>
                             <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono block">Linked By</span>
                             <p className="text-xs font-bold text-[var(--color-text-primary)] mt-1.5">
                               {project.linkedBy || 'System'}
                             </p>
                           </div>

                           <div>
                             <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono block">Linked Date</span>
                             <p className="text-xs font-bold text-[var(--color-text-primary)] mt-1.5 leading-none">
                               {project.linkedAt ? new Date(project.linkedAt).toLocaleString() : 'N/A'}
                             </p>
                           </div>
                         </div>

                         {/* Action controls for locked repository */}
                         <div className="pt-4 border-t border-[var(--color-border-dim)] flex flex-wrap gap-3">
                           <a 
                             href={project.linkedRepositoryUrl}
                             target="_blank"
                             referrerPolicy="no-referrer"
                             className="flex items-center gap-1.5 px-3 py-2 bg-indigo-500 hover:bg-indigo-600 text-white transition-all rounded-xl text-[10px] font-black uppercase tracking-wider"
                           >
                             <Play className="w-3.5 h-3.5" /> Open Repository
                           </a>
                         </div>

                          {/* COMMIT CHANGES PANEL */}
                          <div id="commit-changes-panel" className="border-t border-[var(--color-border-dim)] pt-6 space-y-6">
                            <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-3">
                              <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)] font-mono flex items-center gap-1.5">
                                <Workflow className="w-4 h-4 text-indigo-400" /> Commit Workspace Changes
                              </h4>
                              <span className="text-[9px] text-[var(--color-text-tertiary)] font-mono uppercase tracking-widest">Target branch: main</span>
                            </div>

                            {/* Connection Governance & Context Note */}
                            <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10 text-[10px] text-[var(--color-text-secondary)] space-y-1.5 leading-relaxed font-sans">
                              <p className="font-extrabold uppercase tracking-wider text-[var(--color-text-primary)] font-mono text-[9px] flex items-center gap-1">
                                <Shield className="w-3.5 h-3.5" /> Repository Targeting Rules
                              </p>
                              <p>
                                {isPublicUser ? (
                                  <span>As a <strong>Public User</strong>, commits target your registered <strong>Personal Repository</strong> ({project.linkedRepositoryUrl}). Under workspace boundary guidelines, you cannot switch repositories or commit target endpoints during active edit segments.</span>
                                ) : (
                                  <span>As a <strong>System User</strong>, commits automatically target the authoritative <strong>EDYA Organisation Repository</strong> ({project.linkedRepositoryUrl}). All commits are strictly assigned to this organisation lock and cannot be altered or bypassed by contributors.</span>
                                )}
                              </p>
                            </div>

                            {/* Requirements and Connection Checks */}
                            <div className="space-y-3.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-4 rounded-xl">
                              <h5 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono">Pre-Commit Validation Checks</h5>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div className="flex items-center gap-2">
                                  <span className={`w-2 h-2 rounded-full ${project.linkedRepositoryId ? 'bg-emerald-500' : 'bg-red-500'}`} />
                                  <div className="text-[10px]">
                                    <p className="font-bold text-[var(--color-text-primary)] font-mono text-[9px]">REPOSITORY LINKED</p>
                                    <p className="text-[9px] text-[var(--color-text-tertiary)] font-sans">{project.linkedRepositoryId ? 'Verified' : 'Required'}</p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2">
                                  <span className={`w-2 h-2 rounded-full ${project.isLocked ? 'bg-emerald-500' : 'bg-red-500'}`} />
                                  <div className="text-[10px]">
                                    <p className="font-bold text-[var(--color-text-primary)] font-mono text-[9px]">RELATIONSHIP LOCKED</p>
                                    <p className="text-[9px] text-[var(--color-text-tertiary)] font-sans">{project.isLocked ? 'Locked' : 'Unlocked (Locked Required)'}</p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2">
                                  <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500' : 'bg-red-500'}`} />
                                  <div className="text-[10px]">
                                    <p className="font-bold text-[var(--color-text-primary)] font-mono text-[9px]">CONNECTION ACTIVE</p>
                                    <p className="text-[9px] text-[var(--color-text-tertiary)] font-sans">{isConnected ? 'Connected' : 'Disconnected'}</p>
                                  </div>
                                </div>
                              </div>

                              {/* Offer profile connection if inactive */}
                              {!isConnected && isPublicUser && (
                                <div className="mt-3.5 border-t border-[var(--color-border-dim)] pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-red-500/5 -mx-4 -mb-4 p-4 rounded-b-xl">
                                  <span className="text-[9px] text-red-500 font-medium font-sans animate-pulse">Your Personal GitHub connection is inactive. You must establish connection status to unlock commit capabilities.</span>
                                  <button
                                    type="button"
                                    onClick={handleConnectPersonal}
                                    className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-[9px] font-black uppercase tracking-widest shrink-0 transition-colors"
                                  >
                                    Connect Personal GitHub
                                  </button>
                                </div>
                              )}

                              {/* Reviewer Restriction Alert */}
                              {isReviewer && (
                                <div className="mt-2.5 p-3 rounded-lg bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-amber-500 text-[10px] leading-relaxed font-sans">
                                  <strong>Reviewer Restriction:</strong> You hold view-only credentials for this environment scope and are strictly forbidden from committing or pushing source segments.
                                </div>
                              )}
                            </div>

                            {/* COMMIT COMPILATION ENGINE STATE RENDERING */}
                            {commitStatus === 'success' && (
                              <div className="p-5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-4 animate-in fade-in zoom-in-95 duration-200">
                                <div className="flex items-center gap-2">
                                  <span className="w-5 h-5 rounded-full bg-emerald-950 border border-emerald-700/50 flex flex-shrink-0 items-center justify-center text-emerald-400 text-xs font-bold font-mono">✓</span>
                                  <div>
                                    <p className="text-[11px] font-black text-emerald-400 uppercase tracking-widest font-mono">COMMIT SUCCESSFUL</p>
                                    <p className="text-[9px] text-[var(--color-text-tertiary)] font-sans">Workspace lineage segment successfully compiled and sealed!</p>
                                  </div>
                                </div>

                                <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-3.5 rounded-xl font-mono text-[9.5px] text-[var(--color-text-secondary)] grid grid-cols-1 sm:grid-cols-2 gap-3 leading-loose">
                                  <div>
                                    <span className="text-[8px] text-[var(--color-text-tertiary)] block uppercase font-black">Commit Hash Id</span>
                                    <span className="font-bold text-[var(--color-text-primary)]">{recentCommit?.id}</span>
                                  </div>
                                  <div>
                                    <span className="text-[8px] text-[var(--color-text-tertiary)] block uppercase font-black">Timestamp</span>
                                    <span>{recentCommit ? new Date(recentCommit.timestamp).toLocaleString() : ''}</span>
                                  </div>
                                  <div className="sm:col-span-2 font-mono">
                                    <span className="text-[8px] text-[var(--color-text-tertiary)] block uppercase font-black font-mono">Repository Registry Destination</span>
                                    <span className="break-all font-semibold italic text-indigo-400 font-mono">{recentCommit?.repositoryName} ({recentCommit?.branch})</span>
                                  </div>
                                  <div className="sm:col-span-2 border-t border-[var(--color-border-dim)] pt-2 mt-1">
                                    <span className="text-[8px] text-[var(--color-text-tertiary)] block uppercase font-black font-mono">Verified Message</span>
                                    <p className="text-[10px] text-[var(--color-text-primary)] italic bg-[var(--color-bg-secondary)] px-2 py-1 rounded border border-[var(--color-border-dim)] mt-1 font-mono">"{recentCommit?.commitMessage}"</p>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => setCommitStatus('idle')}
                                  className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 border border-[var(--color-border-dim)] text-[9px] text-[var(--color-text-primary)] font-black uppercase tracking-widest rounded-xl transition-all w-full sm:w-auto font-sans"
                                >
                                  Commit Another Segment
                                </button>
                              </div>
                            )}

                            {commitStatus === 'failed' && (
                              <div className="p-5 rounded-xl bg-red-500/5 border border-red-500/20 space-y-4 animate-in fade-in zoom-in-95 duration-200">
                                <div className="flex items-center gap-2">
                                  <span className="w-5 h-5 rounded-full bg-red-950 border border-red-800/60 flex flex-shrink-0 items-center justify-center text-red-500 text-xs font-bold font-mono">!</span>
                                  <div>
                                    <p className="text-[11px] font-black text-red-500 uppercase tracking-widest font-mono">COMMIT FAILED</p>
                                    <p className="text-[9px] text-red-400/80 font-sans">Security constraints or validation errors prevented safe transfer compilation.</p>
                                  </div>
                                </div>

                                <div className="p-3.5 bg-[var(--color-bg-primary)] border border-red-500/10 rounded-xl text-[10px] text-red-400 font-medium font-sans">
                                  <span className="text-[8.5px] uppercase font-black text-red-500/60 block font-mono mb-1">REASON:</span>
                                  {commitErrorText}
                                </div>

                                <div className="flex items-center gap-2.5 font-sans">
                                  <button
                                    type="button"
                                    onClick={handleRetryCommit}
                                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition-all font-sans"
                                  >
                                    Retry Transaction
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setCommitStatus('idle')}
                                    className="px-4 py-2 border border-[var(--color-border-dim)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] text-[9px] font-black uppercase tracking-widest rounded-xl transition-all font-sans"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            )}

                            {commitStatus === 'idle' && (
                              <div className="space-y-5 animate-in fade-in duration-200">
                                {/* COMMIT PREVIEW HEADER */}
                                <div className="p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl space-y-3">
                                  <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-2">
                                    <h5 className="text-[9.5px] font-black uppercase tracking-wider text-[var(--color-text-primary)] font-mono">System Compilation Preview</h5>
                                    <span className="text-[8px] bg-indigo-500/10 text-indigo-400 font-mono font-bold uppercase tracking-widest px-1.5 py-0.5 rounded">Ready</span>
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[9.5px] leading-loose font-mono">
                                    <div>
                                      <span className="text-[8px] text-[var(--color-text-tertiary)] block uppercase font-bold">TARGET REPOSITORY</span>
                                      <span className="font-semibold text-[var(--color-text-secondary)] truncate block">{project.linkedRepositoryUrl}</span>
                                    </div>
                                    <div>
                                      <span className="text-[8px] text-[var(--color-text-tertiary)] block uppercase font-bold">BRANCH TARGET</span>
                                      <span className="font-semibold text-[var(--color-text-secondary)]">main</span>
                                    </div>
                                    <div className="sm:col-span-2 border-t border-[var(--color-border-dim)] pt-2.5">
                                      <span className="text-[8px] text-[var(--color-text-tertiary)] uppercase font-bold block mb-1.5 font-mono">TRACKED WORKSPACE CHANGES ({simulatedFiles.length} files)</span>
                                      <div className="flex flex-wrap gap-2">
                                        {simulatedFiles.map(file => (
                                          <span key={file} className="px-2.5 py-1 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[8.5px] text-[var(--color-text-secondary)] font-medium rounded-lg flex items-center gap-1.5 font-mono">
                                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> {file}
                                          </span>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                {/* Form Field */}
                                <div className="space-y-2">
                                  <label className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] tracking-wider block font-mono">Commit Message</label>
                                  <textarea
                                    rows={3}
                                    disabled={isCommitting || isReviewer || !isConnected}
                                    className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl p-3 hover:border-[var(--color-border-strong)] focus:border-indigo-500 outline-none text-xs font-semibold text-[var(--color-text-primary)] transition-all placeholder:text-[var(--color-text-tertiary)] font-mono resize-none leading-relaxed"
                                    placeholder="[ Enter commit message ]"
                                    value={commitMessage}
                                    onChange={e => setCommitMessage(e.target.value)}
                                  />
                                  <div className="flex items-center justify-between text-[8px] font-mono text-[var(--color-text-tertiary)]">
                                    <span>Boundaries: Min 3 chars / Max 250 chars</span>
                                    <span className={`${commitMessage.trim().length >= 3 && commitMessage.trim().length <= 250 ? 'text-emerald-500 font-bold' : 'text-amber-500'}`}>
                                      {commitMessage.trim().length} / 250 bytes
                                    </span>
                                  </div>
                                </div>

                                {/* Trigger Button */}
                                <button
                                  type="button"
                                  onClick={handleCommit}
                                  disabled={isCommitting || isReviewer || !isConnected || !project.linkedRepositoryId || !project.isLocked}
                                  className={`w-full py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-2 font-sans ${
                                    project.linkedRepositoryId && project.isLocked && isConnected && !isReviewer
                                      ? 'bg-indigo-500 hover:bg-indigo-600 text-white shadow-lg shadow-indigo-550/25'
                                      : 'bg-neutral-900 border border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] cursor-not-allowed'
                                  }`}
                                >
                                  {isCommitting ? (
                                    <span className="flex items-center gap-1.5 justify-center">
                                      <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                      SEALING WORKSPACE LINEAGE...
                                    </span>
                                  ) : (
                                    <span>COMMIT SEGMENT</span>
                                  )}
                                </button>
                              </div>
                            )}

                            {/* Collapsible Commit Registry/History for Project */}
                            {(() => {
                              const pCommits = gitArchitectureService.getCommitsForProject(project.id);
                              if (pCommits.length === 0) return null;
                              return (
                                <div className="space-y-3.5 pt-4 border-t border-[var(--color-border-dim)]">
                                  <div className="flex items-center justify-between">
                                    <h5 className="text-[9.5px] font-black uppercase tracking-widest text-[var(--color-text-primary)] font-mono">Workspace Commit History</h5>
                                    <span className="text-[8.5px] font-mono text-[var(--color-text-tertiary)] font-bold">Total Seals: {pCommits.length}</span>
                                  </div>

                                  <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1 font-sans">
                                    {pCommits.map((c, idx) => (
                                      <div key={idx} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl space-y-2 text-[10px]">
                                        <div className="flex items-center justify-between gap-4 font-mono text-[9px] text-[var(--color-text-tertiary)] border-b border-[var(--color-border-dim)] pb-1">
                                          <div className="flex items-center gap-1.5 h-5 font-mono">
                                            <span className="font-extrabold hover:underline cursor-pointer text-indigo-400 font-mono">{c.id}</span>
                                            <span>·</span>
                                            <span className="uppercase font-bold tracking-tight bg-neutral-900 border border-neutral-800 px-1 py-0.5 rounded text-[8.5px] font-mono">{c.branch}</span>
                                          </div>
                                          <span className="text-[8.5px] font-mono">{new Date(c.timestamp).toLocaleTimeString()}</span>
                                        </div>
                                        <p className="font-bold text-[var(--color-text-primary)] font-mono">"{c.commitMessage}"</p>
                                        <div className="flex items-center gap-2 text-[8.5px] text-[var(--color-text-tertiary)] font-mono">
                                          <span>Author: <strong>{c.author}</strong> ({c.authorRole})</span>
                                          <span>·</span>
                                          <span>Files: {c.filesChanged.length} segment(s)</span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              );
                            })()}
                          </div>

                          {/* Warning labels for disallowed actions */}
                         {project.isLocked && (
                           <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 text-[10px] text-amber-600 space-y-1">
                             <p className="font-bold flex items-center gap-1 uppercase tracking-wider">
                               <Shield className="w-3.5 h-3.5" /> Enterprise Lock Constraint Active
                             </p>
                             <p className="leading-relaxed">
                               To maintain safe production lineage, you cannot <strong>change url</strong>, <strong>change owner</strong>, <strong>disconnect</strong>, <strong>replace</strong>, or <strong>transfer</strong> this linked repository relationship. Only a verified <strong>Super Admin</strong> can bypass these constraints.
                             </p>
                           </div>
                         )}
                       </div>
                     </div>

                     {/* GOVERNANCE CONTROL CENTER / ROLES VIEW */}
                     <div className="space-y-6">
                       <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl space-y-4">
                         <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)] font-mono">Governance Authorities</h4>
                         
                         {isSuperAdmin ? (
                           /* Super Admin Controls */
                           <div className="space-y-4">
                             <span className="text-[8.5px] font-extrabold text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded font-mono uppercase tracking-widest block w-fit">SUPER ADMIN OVERRIDE</span>
                             
                             <div className="space-y-3.5">
                               {/* Unlock relationship */}
                               <div className="space-y-1.5 border-t border-[var(--color-border-dim)] pt-3.5">
                                 <p className="text-[10px] font-bold text-[var(--color-text-primary)]">Link State override</p>
                                 <button
                                   onClick={handleUnlock}
                                   disabled={!project.isLocked}
                                   className={`w-full py-2 border rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${project.isLocked ? 'border-amber-500/30 text-amber-500 hover:bg-amber-500/5' : 'border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] cursor-not-allowed bg-neutral-900/40'}`}
                                 >
                                   Unlock Repository Link
                                 </button>
                               </div>

                               {/* Reassign Repository */}
                               <div className="space-y-2 border-t border-[var(--color-border-dim)] pt-4">
                                 <p className="text-[10px] font-bold text-[var(--color-text-primary)]">Reassign Workspace Repository</p>
                                 {isReassigning ? (
                                   <div className="space-y-2">
                                     <select
                                       value={reassignRepoId}
                                       onChange={e => setReassignRepoId(e.target.value)}
                                       className="w-full h-8 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg px-2.5 text-[10px] text-[var(--color-text-primary)] outline-none font-mono"
                                     >
                                       <option value="">-- Choose New Git Repo --</option>
                                       {availableRepos.filter(r => r.repositoryId !== project.linkedRepositoryId).map(r => (
                                         <option key={r.repositoryId} value={r.repositoryId}>{r.repositoryName} ({r.ownerType})</option>
                                       ))}
                                     </select>
                                     <div className="grid grid-cols-2 gap-2">
                                       <button
                                         onClick={handleReassign}
                                         className="py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-[9px] font-black uppercase tracking-widest"
                                       >
                                         Confirm
                                       </button>
                                       <button
                                         onClick={() => setIsReassigning(false)}
                                         className="py-1.5 border border-[var(--color-border-dim)] hover:bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] rounded-lg text-[9px] font-black uppercase tracking-widest"
                                       >
                                         Cancel
                                       </button>
                                     </div>
                                   </div>
                                 ) : (
                                   <button
                                     onClick={() => setIsReassigning(true)}
                                     className="w-full py-2 border border-blue-500/30 text-blue-500 hover:bg-blue-500/5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
                                   >
                                     Reassign Repository
                                   </button>
                                 )}
                               </div>

                               {/* Transfer Ownership */}
                               <div className="space-y-2 border-t border-[var(--color-border-dim)] pt-4">
                                 <p className="text-[10px] font-bold text-[var(--color-text-primary)]">Transfer Repository Ownership</p>
                                 <div className="grid grid-cols-2 gap-2">
                                   <button
                                     onClick={() => handleTransferOwnership('personal')}
                                     disabled={project.ownerType === 'personal'}
                                     className={`py-1.5 border rounded-lg text-[9px] font-black uppercase tracking-widest transition-colors ${project.ownerType === 'personal' ? 'border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] cursor-not-allowed bg-neutral-900/40' : 'border-indigo-500/30 text-indigo-500 hover:bg-indigo-500/5'}`}
                                   >
                                     To Personal
                                   </button>
                                   <button
                                     onClick={() => handleTransferOwnership('organisation')}
                                     disabled={project.ownerType === 'organisation'}
                                     className={`py-1.5 border rounded-lg text-[9px] font-black uppercase tracking-widest transition-colors ${project.ownerType === 'organisation' ? 'border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] cursor-not-allowed bg-neutral-900/40' : 'border-indigo-500/30 text-indigo-500 hover:bg-indigo-500/5'}`}
                                   >
                                     To Organisation
                                   </button>
                                 </div>
                               </div>

                               {/* Archive repository */}
                               <div className="space-y-1.5 border-t border-[var(--color-border-dim)] pt-4">
                                 <p className="text-[10px] font-bold text-red-500">Hazardous Operations</p>
                                 <button
                                   onClick={handleArchiveLink}
                                   className="w-full py-2 border border-red-500/30 text-red-500 hover:bg-red-500/5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
                                 >
                                   Archive Repository
                                 </button>
                               </div>
                             </div>
                           </div>
                         ) : (
                           /* Normal User Role View Constraints */
                           <div className="space-y-3">
                             <div className="flex items-center gap-2 p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl">
                               <Shield className="w-4 h-4 text-[var(--color-text-tertiary)]" />
                               <div>
                                 <p className="text-[10px] font-bold text-[var(--color-text-primary)] capitalize">Your Role: {currentUser?.role}</p>
                                 <p className="text-[8.5px] text-[var(--color-text-tertiary)] uppercase tracking-tighter mt-0.5">Verified Contributor</p>
                               </div>
                             </div>
                             <p className="text-[10px] text-[var(--color-text-tertiary)] leading-relaxed">
                               You are logged in as a <strong>{currentUser?.role || 'developer'}</strong>. Under strict workspace security guidelines, you can view repository definitions but do not hold authority blocks to modify ownership configurations.
                             </p>
                           </div>
                         )}
                       </div>
                     </div>
                   </div>
                 ) : (
                   /* Case 2: No repository assigned - Show create / link selection list */
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     
                     {/* OPTION A: Create a New Repo */}
                     <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl text-left space-y-4">
                       <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)] font-mono flex items-center gap-1.5">
                         <Plus className="w-4 h-4 text-emerald-500" /> Option A: Create New Repository
                       </h4>
                       <p className="text-[10px] text-[var(--color-text-tertiary)] leading-relaxed">
                         Create a fresh Git lineage repository specifically for this project. System users create repositories owned by the organisation, whilst public users create personal repositories.
                       </p>

                       <div className="space-y-4 pt-2">
                         <div className="space-y-1">
                           <span className="text-[8.5px] font-black uppercase text-[var(--color-text-tertiary)] tracking-wider block font-mono">Repository Name</span>
                           <input
                             type="text"
                             className="w-full h-9 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl px-3 hover:border-[var(--color-border-strong)] focus:border-indigo-500 outline-none text-[11px] font-semibold text-[var(--color-text-primary)] transition-all font-mono"
                             placeholder="my-governed-repo"
                             value={repoNameInput}
                             onChange={e => setRepoNameInput(e.target.value)}
                           />
                         </div>

                         <div className="space-y-2">
                           <span className="text-[8.5px] font-black uppercase text-[var(--color-text-tertiary)] tracking-wider block font-mono">Default Visibility</span>
                           
                           <div className="flex items-center gap-6">
                             <label className="flex items-center gap-2 cursor-pointer text-[10px] font-extrabold uppercase text-[var(--color-text-primary)] font-mono">
                               <input 
                                 type="radio" 
                                 checked={repoVisibility === 'private'}
                                 onChange={() => setRepoVisibility('private')}
                                 className="accent-indigo-500" 
                               />
                               Private (Default)
                             </label>

                             {!isPublicUser && (
                               <label className="flex items-center gap-2 cursor-pointer text-[10px] font-extrabold uppercase text-[var(--color-text-primary)] font-mono">
                                 <input 
                                   type="radio" 
                                   checked={repoVisibility === 'public'}
                                   onChange={() => setRepoVisibility('public')}
                                   className="accent-indigo-500" 
                                 />
                                 Public
                               </label>
                             )}
                           </div>
                           <p className="text-[9px] text-[var(--color-text-tertiary)] leading-relaxed mt-1">
                             {isPublicUser 
                               ? 'Newly created repositories must default to Private. No exceptions.' 
                               : 'Select Private for system confidentiality. Public repositories require administrative verification.'}
                           </p>
                         </div>

                         <button
                           onClick={handleCreateAndLink}
                           className="w-full mt-2 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                         >
                           Create & Link Repository
                         </button>
                       </div>
                     </div>

                     {/* OPTION B: Select and Link Existing */}
                     <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl text-left space-y-4 flex flex-col justify-between">
                       <div className="space-y-4">
                         <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)] font-mono flex items-center gap-1.5">
                           <Link2 className="w-4 h-4 text-indigo-500" /> Option B: Link Existing Repository
                         </h4>
                         <p className="text-[10px] text-[var(--color-text-tertiary)] leading-relaxed">
                           Pick an existing workspace repository registered in your connection profile to assign to this project.
                         </p>

                         {availableRepos.length === 0 ? (
                           <div className="p-6 text-center border border-dashed border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-xl">
                             <p className="text-[10px] text-[var(--color-text-tertiary)] font-bold">No connected repositories found</p>
                             <p className="text-[9px] text-[var(--color-text-tertiary)] mt-1">You must connect git first or create a new repository.</p>
                           </div>
                         ) : (
                           <div className="space-y-2 pt-2">
                             <span className="text-[8.5px] font-black uppercase text-[var(--color-text-tertiary)] tracking-wider block font-mono">Select Active Repository</span>
                             <select
                               value={selectedRepoId}
                               onChange={e => setSelectedRepoId(e.target.value)}
                               className="w-full h-9 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl px-3 hover:border-[var(--color-border-strong)] focus:border-indigo-500 outline-none text-[11px] font-semibold text-[var(--color-text-primary)] transition-all font-mono"
                             >
                               <option value="">-- Choose Repository --</option>
                               {availableRepos.map(r => (
                                 <option key={r.repositoryId} value={r.repositoryId}>
                                   {r.repositoryName} ({r.ownerType === 'personal' ? 'Personal' : 'Org'})
                                 </option>
                               ))}
                             </select>
                           </div>
                         )}
                       </div>

                       <button
                         onClick={handleLinkExisting}
                         disabled={availableRepos.length === 0 || !selectedRepoId}
                         className={`w-full py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                           availableRepos.length > 0 && selectedRepoId 
                             ? 'bg-indigo-500 hover:bg-indigo-600 text-white' 
                             : 'bg-neutral-900 border border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] cursor-not-allowed'
                         }`}
                       >
                         Link Selected Repository
                       </button>
                     </div>
                   </div>
                 )}

                 {/* AUDIT LOGGING LEDGER (Always visible at the bottom) */}
                 <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl text-left space-y-4">
                   <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-3">
                     <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)] font-mono flex items-center gap-1.5">
                       <Clock className="w-4 h-4 text-neutral-400" /> Audit Logging Ledger
                     </h4>
                     <span className="text-[9px] text-[var(--color-text-tertiary)] font-mono">Total Traces: {projectAudits.length}</span>
                   </div>

                   {projectAudits.length === 0 ? (
                     <div className="py-6 text-center text-[10px] text-[var(--color-text-tertiary)] font-bold">
                       No cryptographic linkages or ownership transfers have been logged for this project scope.
                     </div>
                   ) : (
                     <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                       {projectAudits.map(log => (
                         <div key={log.id} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex items-start justify-between gap-4 text-[10px]">
                           <div className="space-y-1">
                             <div className="flex items-center gap-2">
                               <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase font-mono tracking-wider ${
                                 log.action.includes('Unlock') ? 'bg-amber-100 text-amber-700 font-bold' : 
                                 log.action.includes('Linked') ? 'bg-indigo-100 text-indigo-700 font-bold' :
                                 log.action.includes('Reassignment') ? 'bg-blue-100 text-blue-700 font-bold' :
                                 log.action.includes('Transfer') ? 'bg-pink-100 text-pink-700 font-bold' :
                                 'bg-emerald-100 text-emerald-700 font-bold'
                               }`}>
                                 {log.action}
                               </span>
                               <span className="text-[9px] text-[var(--color-text-tertiary)] font-mono">By {log.performedBy} ({log.performedByRole})</span>
                             </div>
                             <p className="font-medium text-[var(--color-text-secondary)] leading-relaxed">{log.details}</p>
                           </div>
                           <span className="text-[8.5px] font-mono text-[var(--color-text-tertiary)] shrink-0 pt-0.5">
                             {new Date(log.timestamp).toLocaleTimeString()}
                           </span>
                         </div>
                       ))}
                     </div>
                   )}
                 </div>
               </div>
             );
          })()}

          {activeTab !== 'overview' && activeTab !== 'project-skills' && activeTab !== 'governance' && activeTab !== 'engineering' && activeTab !== 'runtime' && activeTab !== 'git' && (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-30 mt-20">
               <Settings className="w-16 h-16 mb-4 animate-spin-slow" />
               <p className="text-xs font-black uppercase tracking-[0.4em]">Section Under Refinement</p>
               <p className="text-[10px] mt-2">Active {activeTab} parameters sedang di-orchestrate.</p>
            </div>
         )}
      </div>
      {showBetaModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[500] animate-in fade-in duration-150">
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl max-w-sm w-full p-6 shadow-2xl mx-4 text-center space-y-4">
            <h3 className="text-sm font-black uppercase tracking-wider text-red-500">Not Allowed in Beta Version</h3>
            <p className="text-[11px] text-[var(--color-text-secondary)] font-semibold leading-relaxed">
              Team collaboration is not available during the public beta.
            </p>
            <button
              type="button"
              onClick={() => setShowBetaModal(false)}
              className="w-full py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-xs font-bold transition-all uppercase tracking-wider"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
