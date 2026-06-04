import React, { useState, useRef } from 'react';
import { 
  Clock, 
  Plus, 
  Search,
  Bell,
  Archive,
  MoreHorizontal,
  Folder,
  ChevronRight,
  Zap,
  Eye,
  CheckCircle2,
  Workflow,
  ShieldCheck,
  RotateCcw,
  MessageSquare,
  Terminal,
  History,
  GitBranch
} from 'lucide-react';
import { 
  motion, 
  AnimatePresence 
} from 'motion/react';
import { Project, ViewType, User, AppNotification, Connector, Skill } from '../types';
import { ProjectDetails } from './ProjectDetails';
import { CreateProjectModal } from './CreateProjectModal';
import { DataTable } from '../components/shared/DataTable';
import { Section } from '../components/shared/Section';
import { NotificationCentre } from '../notifications/NotificationCenter';

interface ProjectWorkspaceProps {
  currentUser: User;
  projects: Project[];
  activeProjectId: string | null;
  onProjectSelect: (id: string) => void;
  onNavigate: (view: ViewType, id?: string) => void;
  onCreateProject?: (project: Partial<Project>, invitedEmails: string[]) => void;
  onEditProject?: (e: React.MouseEvent, project: Project) => void;
  onDeleteProject?: (e: React.MouseEvent, id: string) => void;
  onArchiveProject?: (project: Project) => void;
  users?: User[];
  repositories?: any[];
  connectors?: Connector[];
  skills?: Skill[];
  notificationsList?: AppNotification[];
  onMarkAsRead?: (id: string) => void;
  onClearNotifications?: () => void;
  handleOpenProjectChat: (e: React.MouseEvent, project: Project) => void;
  handleOpenProjectBuilder: (project: Project) => void;
}

export const ProjectWorkspace: React.FC<ProjectWorkspaceProps> = ({
  currentUser,
  projects,
  activeProjectId,
  onProjectSelect,
  onNavigate,
  onCreateProject,
  onEditProject,
  onDeleteProject,
  onArchiveProject,
  users = [],
  repositories = [],
  connectors = [],
  skills = [],
  notificationsList = [],
  onMarkAsRead,
  onClearNotifications,
  handleOpenProjectChat,
  handleOpenProjectBuilder
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showNotificationCentre, setShowNotificationCentre] = useState(false);
  const notificationCentreRef = useRef<HTMLDivElement>(null);

  const filteredProjects = projects.filter(p => 
    (p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.description.toLowerCase().includes(searchQuery.toLowerCase())) &&
    (showArchived ? true : !p.archived)
  );

  const activeProject = projects.find(p => p.id === activeProjectId);

  const handleCreateProject = (project: Partial<Project>, invitedEmails: string[]) => {
    onCreateProject?.(project, invitedEmails);
    setIsModalOpen(false);
  };

  const kanbanColumns = [
                      { id: 'active', label: 'In Progress', color: 'blue', icon: Zap },
                      { id: 'review', label: 'Review Required', color: 'orange', icon: Eye },
                      { id: 'approved', label: 'Approved', color: 'amber', icon: CheckCircle2 },
                      { id: 'commit_ready', label: 'Commit Ready', color: 'indigo', icon: Workflow },
                      { id: 'committed', label: 'Committed', color: 'emerald', icon: ShieldCheck },
                      { id: 'rolled_back', label: 'Rolled Back', color: 'red', icon: RotateCcw },
                      { id: 'archived', label: 'Archived', color: 'gray', icon: Archive }
  ];

  if (activeProjectId && activeProject) {
    return (
      <ProjectDetails 
        project={activeProject} 
        currentUser={currentUser}
        onBack={() => onProjectSelect('')}
        onNavigate={onNavigate}
        onEdit={(e) => onEditProject?.(e, activeProject)}
        onArchive={(e) => onArchiveProject?.(activeProject)}
        onDelete={(e) => onDeleteProject?.(e, activeProject.id)}
      />
    );
  }

  const stats = [
    { label: 'TOTAL PROJECTS', value: projects.length, sub: 'active workspaces' },
    { label: 'ENGINEERING', value: projects.filter(p => !p.archived && (p.status === 'active' || p.status === 'In Progress')).length, sub: 'active engine phase' },
    { label: 'UNDER REVIEW', value: projects.filter(p => !p.archived && (p.status === 'review' || p.status === 'Review')).length, sub: 'awaiting approval' },
    { label: 'OPERATIONAL', value: projects.filter(p => !p.archived && (p.status === 'committed' || p.status === 'approved')).length, sub: 'deployed engines' },
  ];

  return (
    <div className="pview pt-4" style={{ flex: 1, overflowY: 'auto' }}>
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-[var(--tracking-platform)] text-[var(--color-text-primary)] font-platform-heading">Projects Hub</h1>
              <p className="text-xs sm:text-sm text-[var(--color-text-tertiary)] uppercase tracking-[var(--tracking-system)] font-semibold mt-1 font-system-label">Collaborate, build and review active projects</p>
            </div>
            <div className="relative" ref={notificationCentreRef}>
              <button 
                onClick={() => setShowNotificationCentre(!showNotificationCentre)}
                className={`flex items-center justify-center transition-all relative p-2 rounded-xl border ${showNotificationCentre ? 'text-[var(--color-accent)] border-[var(--color-accent)] bg-[var(--color-accent-dim)]' : 'text-[var(--color-text-tertiary)] border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-accent)] shadow-sm'}`}
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {notificationsList.filter(n => n.status === 'unread').length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[8px] font-black rounded-full flex items-center justify-center border-2 border-[var(--color-bg-primary)]">
                    {notificationsList.filter(n => n.status === 'unread').length}
                  </span>
                )}
              </button>
              <AnimatePresence>
                {showNotificationCentre && (
                  <NotificationCentre 
                    notifications={notificationsList}
                    onMarkAsRead={onMarkAsRead || (() => {})}
                    onClearAll={onClearNotifications || (() => {})}
                    onClose={() => setShowNotificationCentre(false)}
                    onNavigate={onNavigate}
                  />
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
        <button className="mbtn pri" onClick={() => setIsModalOpen(true)}>
          + Create project
        </button>
      </div>

      {/* SEARCH & FILTERS */}
      <div className="my-4 flex items-center justify-between">
        <div className="relative flex-1 max-w-[420px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-tertiary)]" />
          <input
            className="minput pl-10"
            id="project-search"
            placeholder="Search project context, notes or history..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            type="text"
          />
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowArchived(!showArchived)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[10px] font-black uppercase transition-all ${showArchived ? 'bg-orange-50 border-orange-200 text-orange-600 shadow-sm' : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] hover:border-[var(--color-accent)]'}`}
          >
            <Archive className="w-3.5 h-3.5" />
            {showArchived ? 'Showing Archived' : 'Show Archived'}
          </button>
        </div>
      </div>

      {/* STATS */}
      <div className="statrow">
        <div className="statcard">
          <div className="statlbl">Total projects</div>
          <div className="statval">
            {currentUser.role === 'public_user' 
              ? projects.filter(p => !p.archived && p.memberIds?.includes(currentUser.id)).length 
              : projects.length}
          </div>
          <div className="statsub">active workspaces</div>
        </div>
        <div className="statcard">
          <div className="statlbl">In Progress</div>
          <div className="statval text-blue-500">
            {projects
              .filter(p => currentUser.role === 'public_user' ? p.memberIds?.includes(currentUser.id) : true)
              .filter(p => p.status === 'active' || p.status === 'In Progress').length}
          </div>
          <div className="statsub">development phase</div>
        </div>
        <div className="statcard">
          <div className="statlbl">Pending Review</div>
          <div className="statval text-orange-500">
            {projects
              .filter(p => currentUser.role === 'public_user' ? p.memberIds?.includes(currentUser.id) : true)
              .filter(p => p.status === 'review' || p.status === 'Review').length}
          </div>
          <div className="statsub">awaiting approval</div>
        </div>
        <div className="statcard">
          <div className="statlbl">Commit Ready</div>
          <div className="statval text-indigo-500">
            {projects
              .filter(p => currentUser.role === 'public_user' ? p.memberIds?.includes(currentUser.id) : true)
              .filter(p => p.status === 'approved' || p.status === 'commit_ready').length}
          </div>
          <div className="statsub">ready for finalise</div>
        </div>
      </div>

      {/* PROJECTS KANBAN */}
      <div className="flex gap-6 mt-5 pb-8 w-full min-w-0 min-h-[600px] overflow-x-auto overflow-y-visible">
        {kanbanColumns.map(col => {
          const colProjects = projects.filter(p => {
            const isSuperAdmin = currentUser.role === 'super_admin';
            const isOwn = p.ownerId === currentUser.id;
            const isMember = p.memberIds?.includes(currentUser.id);
            return isSuperAdmin || isOwn || isMember;
          }).filter(p => {
             const statusMatch = p.status === col.id || 
                               (col.id === 'active' && p.status === 'In Progress') || 
                               (col.id === 'review' && p.status === 'Review');
             return statusMatch && (showArchived ? p.archived : !p.archived);
          });
          
          return (
            <div key={col.id} className="flex-1 flex flex-col gap-4 min-w-[320px] max-w-[400px]">
              <div className="sticky top-0 z-30 py-4 bg-[var(--color-bg-primary)] flex items-center justify-between px-2 border-b border-[var(--color-border-dim)] shadow-sm backdrop-blur-md bg-opacity-90">
               <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${
                    col.id === 'active' ? 'bg-blue-500' : 
                    col.id === 'review' ? 'bg-orange-500' : 
                    col.id === 'approved' ? 'bg-amber-500' :
                    col.id === 'commit_ready' ? 'bg-indigo-500' :
                    col.id === 'committed' ? 'bg-emerald-500' :
                    col.id === 'rolled_back' ? 'bg-red-500' : 'bg-gray-400'
                  }`} />
                  <span className="text-[11px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">{col.label}</span>
                  {(() => {
                    const count = projects
                      .filter(p => currentUser.role === 'public_user' ? p.memberIds?.includes(currentUser.id) : true)
                      .filter(p => p.status === col.id || (col.id === 'active' && p.status === 'In Progress') || (col.id === 'review' && p.status === 'Review')).length;
                    
                    return count > 0 ? (
                      <span className="bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)] text-[10px] px-1.5 rounded-md font-bold">
                        {count}
                      </span>
                    ) : null;
                  })()}
               </div>
               <MoreHorizontal className="w-4 h-4 text-[var(--color-text-tertiary)]" />
            </div>

            <div className={`flex flex-col gap-3 transition-all duration-300 bg-[var(--color-bg-secondary)] rounded-2xl p-3 border border-dashed border-[var(--color-border-dim)]`} 
                 style={{ minHeight: `${Math.max(500, 200 + colProjects.length * 150)}px` }}>
              {colProjects
                    .map(p => {
                      if (col.id === 'active' && p.isTriagePending) {
                        return (
                          <div
                            key={p.id}
                            className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-[var(--color-accent)] transition-all flex flex-col items-center justify-center gap-6 text-center group project-pulse min-h-[180px]"
                          >
                             <div className="flex flex-col items-center gap-1">
                               <MessageSquare className="w-5 h-5 text-[var(--color-accent)] opacity-40 mb-1" />
                               <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--color-text-primary)]">Feedback</span>
                             </div>
                             <div className="w-full">
                               <button 
                                 onClick={(e) => {
                                   e.stopPropagation();
                                   onEditProject?.(e, p);
                                 }}
                                 className="mbtn pri w-full py-2.5 rounded-xl shadow-lg shadow-[var(--color-accent)]/10 text-[10px] font-black uppercase tracking-widest whitespace-nowrap"
                               >
                                 Create Project
                               </button>
                             </div>
                          </div>
                        );
                      }

                      return (
                      <div
                        key={p.id}
                        className={`bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-[var(--color-accent)] transition-all cursor-pointer group ${p.isTriagePending ? 'project-pulse' : ''}`}
                        onClick={() => {
                          handleOpenProjectBuilder(p);
                        }}
                      >
                        <div className={`flex flex-col gap-4 w-full`}>
                          <div className="flex justify-between items-start w-full">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                  <h4 className="text-sm font-bold text-[var(--color-text-primary)] group-hover:text-[var(--color-accent)] transition-colors">{p.name}</h4>
                                {p.status === 'review' && (
                                  <span className="text-[8px] font-black uppercase bg-orange-50 text-orange-600 border border-orange-100 px-1.5 rounded">Action Needed</span>
                                )}
                              </div>
                              <p className={`text-[11px] text-[var(--color-text-secondary)] font-medium mt-1 line-clamp-2`}>{p.description}</p>
                            </div>
                            <div className={`flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity`}>
                              <button 
                                className="p-1.5 hover:bg-blue-50 text-blue-600 rounded-md"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenProjectChat(e, p);
                                }}
                                title="Project Chat"
                              >
                                <MessageSquare className="w-3 h-3" />
                              </button>
                              <button 
                                className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-md transition-colors"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenProjectBuilder(p);
                                }}
                                title="Open Builder"
                              >
                                <Terminal className="w-3 h-3" />
                              </button>
                              {(currentUser.role === 'admin' || currentUser.role === 'super_admin' || (p.ownerId === currentUser.id && currentUser.role !== 'developer')) && (
                                <button 
                                  className="p-1.5 hover:bg-blue-50 text-blue-600 rounded-md transition-colors"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onEditProject?.(e, p);
                                  }}
                                  title="Update Workflow"
                                >
                                  <Workflow className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>

                            <div className="flex items-center justify-between">
                              <div className="flex -space-x-2">
                                {(p.memberIds || []).slice(0, 3).map(mid => (
                                  <div key={mid} className="w-6 h-6 rounded-full bg-[var(--color-bg-secondary)] border border-[var(--color-bg-primary)] flex items-center justify-center text-[8px] font-bold text-[var(--color-text-tertiary)]">
                                    {users.find(u => u.id === mid)?.initials || mid.toString().slice(0, 2).toUpperCase()}
                                  </div>
                                ))}
                                {p.members > 3 && (
                                  <div className="w-6 h-6 rounded-full bg-[var(--color-accent-dim)] border border-[var(--color-bg-primary)] flex items-center justify-center text-[8px] font-bold text-[var(--color-accent)]">
                                    +{p.members - 3}
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <div className="flex items-center gap-1 text-[10px] text-[var(--color-text-tertiary)] font-bold">
                                  <Workflow className="w-3 h-3" />
                                  <span>{p.repositoryIds?.length || 0}</span>
                                </div>
                                <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-border-dim)]" />
                                <div className="flex items-center gap-1 text-[10px] text-[var(--color-text-tertiary)] font-bold">
                                  <History className="w-3 h-3" />
                                  <span>{Math.floor(Math.random() * 10) + 1}d</span>
                                </div>
                              </div>
                            </div>
                          
                          {/* Protected Commit Action */}
                          {((p.status === 'approved' || p.status === 'commit_ready') && 
                            p.repositoryIds && p.repositoryIds.length > 0 && 
                            (currentUser.role === 'admin' || currentUser.role === 'super_admin' || (p.ownerId === currentUser.id && currentUser.role !== 'developer'))) && (
                            <div className="flex flex-col gap-2 pt-3 border-t border-[var(--color-border-dim)]">
                              <div className="flex items-center justify-between">
                                <span className="text-[9px] font-black uppercase text-blue-600 tracking-widest">Protected execution</span>
                                <ShieldCheck className="w-3 h-3 text-blue-500" />
                              </div>
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onArchiveProject?.(p);
                                }}
                                className="w-full flex items-center justify-center gap-2 py-2 bg-blue-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 transition-all shadow-sm"
                              >
                                <GitBranch className="w-3.5 h-3.5" /> Finalise Commit
                              </button>
                            </div>
                          )}

                          {p.status === 'committed' && (
                            <div className="flex items-center gap-2 mt-1 py-2 px-3 bg-emerald-50 rounded-xl border border-emerald-100">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span className="text-[9px] font-black uppercase text-emerald-700">Code Committed</span>
                            </div>
                          )}
                        </div>
                      </div>
                      );
                    })}
              
              {/* Empty States */}
              {projects
                .filter(p => {
                  const isSuperAdmin = currentUser.role === 'super_admin';
                  const isOwn = p.ownerId === currentUser.id;
                  const isMember = p.memberIds?.includes(currentUser.id);
                  return isSuperAdmin || isOwn || isMember;
                })
                .filter(p => (p.status === col.id) && (showArchived ? p.archived : !p.archived)).length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-center opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                   <div className="w-12 h-12 rounded-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] flex items-center justify-center mb-4 text-[var(--color-text-tertiary)]">
                     <Folder className="w-6 h-6" />
                   </div>
                   <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">No {col.label.toLowerCase()} projects</span>
                   <p className="text-[9px] text-[var(--color-text-tertiary)] mt-2 max-w-[140px] lowercase font-medium">Create an engine to initialise your first project in this workspace.</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>

      <CreateProjectModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onCreate={handleCreateProject}
        currentUser={currentUser}
        users={users}
        repositories={repositories}
        connectors={connectors}
        skills={skills}
      />
    </div>
  );
};
