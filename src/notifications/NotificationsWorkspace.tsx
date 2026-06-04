import React, { useState } from 'react';
import { 
  Bell, 
  Trash2, 
  CheckCircle2, 
  Bot, 
  Plus, 
  UserPlus, 
  ShieldAlert, 
  Sparkles,
  Maximize2
} from 'lucide-react';
import { AppNotification, FeedbackEntry, User, ViewType } from '../types';

export const NotificationsWorkspace = ({
  notifications,
  feedbacks,
  currentUser,
  onNavigate,
  onTriageFeedback,
  onStatusChange,
  onClearNotifications
}: {
  notifications: AppNotification[],
  feedbacks: FeedbackEntry[],
  currentUser: User,
  onNavigate: (view: ViewType, id?: string) => void,
  onTriageFeedback: (feedback: FeedbackEntry) => void,
  onStatusChange: (id: string, status: 'pending' | 'reviewed' | 'resolved' | 'Added to Project') => void,
  onClearNotifications: (confirmed?: boolean) => void
}) => {
  const [selectedFeedbackId, setSelectedFeedbackId] = useState<string | null>(null);

  const isAdmin = currentUser.role === 'admin' || 
                  currentUser.role === 'super_admin' || 
                  currentUser.role === 'developer' || 
                  currentUser.role === 'reviewer' || 
                  currentUser.role === 'qa' || 
                  currentUser.role === 'infra_admin' || 
                  currentUser.role === 'designer';
  
  const [activeTab, setActiveTab] = useState<'feedback' | 'assignments' | 'alerts' | 'system'>(isAdmin ? 'feedback' : 'assignments');
  
  const filteredNotifications = notifications.filter(n => {
    if (activeTab === 'assignments') return n.type.toLowerCase().includes('assign') || ['workflow_submission', 'review_request', 'approval', 'commit_readiness', 'user_invite'].includes(n.type);
    if (activeTab === 'alerts') return n.priority === 'critical' || n.priority === 'high' || n.type === 'security_warning';
    if (activeTab === 'system') return ['system', 'update', 'feedback', 'project_update', 'workflow_state_change', 'workflow_blocked', 'rollback_event'].includes(n.type);
    return false;
  });

  const activeFeedbacks = feedbacks.filter(f => f.status !== 'resolved');
  const selectedFeedback = activeFeedbacks.find(f => f.id === selectedFeedbackId);

  return (
    <div className="pview flex-1 flex flex-col min-h-0">
      <div className="flex items-center justify-between gap-4 mb-6 shrink-0">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="ptitle">Workspace Centre</h1>
            <p className="psub">Centralised operational oversight and notification management</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-[var(--color-bg-secondary)] p-0.5 rounded-xl border border-[var(--color-border-strong)] h-10">
            {isAdmin && (
              <button
                onClick={() => setActiveTab('feedback')}
                className={`px-4 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'feedback' ? 'bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[var(--color-accent)] shadow-sm' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'}`}
              >
                Feedback {feedbacks.filter(f => f.status === 'pending').length > 0 && <span className="ml-1 opacity-60">({feedbacks.filter(f => f.status === 'pending').length})</span>}
              </button>
            )}
            <button
              onClick={() => setActiveTab('assignments')}
              className={`px-4 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'assignments' ? 'bg-[var(--color-bg-primary)] text-[var(--color-accent)] shadow-sm' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'}`}
            >
              Assignments
            </button>
            <button
              onClick={() => setActiveTab('alerts')}
              className={`px-4 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'alerts' ? 'bg-[var(--color-bg-primary)] text-[var(--color-accent)] shadow-sm' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'}`}
            >
              Alerts
            </button>
            <button
              onClick={() => setActiveTab('system')}
              className={`px-4 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'system' ? 'bg-[var(--color-bg-primary)] text-[var(--color-accent)] shadow-sm' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'}`}
            >
              System
            </button>
          </div>
          {activeTab !== 'feedback' && (
             <button onClick={() => onClearNotifications()} className="mbtn ghost gap-2">
               <Trash2 className="w-3.5 h-3.5" /> Clear All
             </button>
          )}
          <button
            onClick={() => onNavigate('projects')}
            className="flex items-center gap-1.5 px-4 h-10 text-xs font-bold font-platform-heading uppercase tracking-wider text-[var(--color-text-secondary)] hover:text-[var(--color-accent)] bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] hover:border-[var(--color-accent)]/30 rounded-xl transition-all cursor-pointer shadow-sm active:scale-95 shrink-0"
            title="Back to Projects"
          >
            &lt; Back to Projects
          </button>
        </div>
      </div>

      <div className="flex-1 flex gap-6 min-h-0">
        {activeTab === 'feedback' && isAdmin ? (
          <>
            {/* Feedback List */}
            <div className="w-80 flex flex-col gap-3 overflow-y-auto no-scrollbar pr-1">
              {activeFeedbacks.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center opacity-30 bg-[var(--color-bg-primary)] rounded-2xl border border-dashed border-[var(--color-border-dim)] p-8">
                  <CheckCircle2 className="w-10 h-10 mb-3" />
                  <p className="text-[10px] font-black uppercase tracking-widest">Inbox Zero</p>
                  <p className="text-[9px] mt-2 font-medium">All operational feedback has been triaged.</p>
                </div>
              ) : (
                    activeFeedbacks
                  .sort((a, b) => b.timestamp - a.timestamp)
                  .map(fb => (
                  <div 
                    key={fb.id}
                    onClick={() => {
                      setSelectedFeedbackId(fb.id);
                      if (fb.status === 'pending') {
                        onStatusChange(fb.id, 'reviewed');
                      }
                    }}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer group relative ${selectedFeedbackId === fb.id ? 'bg-[var(--color-accent-dim)] border-[var(--color-accent)]' : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] hover:border-[var(--color-accent)]/30'} ${fb.status === 'reviewed' ? 'opacity-80' : ''}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-[var(--color-text-primary)]">{fb.userName}</span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          {fb.userRole && (
                            <span className="text-[8px] font-bold text-[var(--color-text-tertiary)] opacity-60 uppercase tracking-tighter">{fb.userRole.replace('_', ' ')}</span>
                          )}
                          {fb.status === 'reviewed' && (
                            <span className="text-[7px] font-black text-[var(--color-text-tertiary)] bg-[var(--color-bg-secondary)] px-1 py-0.5 rounded tracking-widest border border-[var(--color-border-dim)] uppercase opacity-75">Reviewed</span>
                          )}
                        </div>
                      </div>
                      <span className="text-[8px] font-bold text-[var(--color-text-tertiary)]">{new Date(fb.timestamp).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[9px] font-bold text-[var(--color-accent)] uppercase tracking-wider">{fb.category}</span>
                    </div>
                    <p className="text-[10px] text-[var(--color-text-secondary)] line-clamp-2 leading-relaxed">{fb.text}</p>
                  </div>
                ))
              )}
            </div>

            {/* Feedback Detail */}
            <div className="flex-1 bg-[var(--color-bg-primary)] rounded-2xl border border-[var(--color-border-dim)] flex flex-col overflow-hidden">
              {selectedFeedback ? (
                <div className="flex-1 flex flex-col min-h-0">
                  <div className="p-8 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/30">
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-[var(--color-accent-dim)] border border-[var(--accent)]/10 flex items-center justify-center text-sm font-black text-[var(--color-accent)]">
                          {(selectedFeedback.userName || '').split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <h3 className="text-lg font-black text-[var(--color-text-primary)]">{selectedFeedback.userName}</h3>
                          <p className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-widest">{selectedFeedback.userEmail}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                         <span className="px-2.5 py-1 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[9px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest">
                           ID: {selectedFeedback.id}
                         </span>
                         <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-black uppercase text-emerald-600 tracking-widest">
                           {selectedFeedback.category}
                         </span>
                      </div>
                    </div>
                    <div className="bg-[var(--color-bg-primary)] p-6 rounded-2xl border border-[var(--color-border-dim)] shadow-sm">
                      <p className="text-xs leading-relaxed text-[var(--color-text-secondary)] font-medium whitespace-pre-wrap">
                        {selectedFeedback.text}
                      </p>
                    </div>
                  </div>
                  <div className="flex-1 p-8 overflow-y-auto">
                    <div className="flex flex-col gap-6">
                      <div className="flex items-center justify-between">
                         <div>
                           <h4 className="text-[11px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">Governance Actions</h4>
                           <p className="text-[10px] text-[var(--color-text-tertiary)] mt-1">Convert feedback into operational workflows</p>
                         </div>
                         <div className="flex gap-3">
                           <button 
                             onClick={() => onStatusChange(selectedFeedback.id, 'resolved')}
                             className="mbtn ghost border-emerald-500/30 text-emerald-600 hover:bg-emerald-50 mr-auto"
                           >
                              Mark as Resolved
                           </button>
                           <button 
                             onClick={() => onTriageFeedback(selectedFeedback)}
                             className="mbtn pri gap-2"
                           >
                             <Plus className="w-3.5 h-3.5" /> Add to Projects
                           </button>
                         </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/50">
                          <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] mb-2 block tracking-widest">Submitted via</span>
                          <div className="flex items-center gap-2">
                             <div className="p-1 px-2 rounded bg-blue-500/10 text-blue-600 border border-blue-500/20 text-[10px] font-black uppercase">
                               {selectedFeedback.metadata?.view || 'General'}
                             </div>
                             <span className="text-[10px] font-medium text-[var(--color-text-tertiary)]">Interactive Portal</span>
                          </div>
                        </div>
                        <div className="p-4 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/50">
                          <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] mb-2 block tracking-widest">User Sentiment</span>
                          <div className="flex items-center gap-1.5">
                             {[1, 2, 3, 4, 5].map(s => (
                               <Sparkles key={s} className={`w-3 h-3 ${s <= (selectedFeedback.rating || 0) ? 'text-amber-500 fill-amber-500' : 'text-gray-300'}`} />
                             ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center opacity-30">
                  <Bot className="w-16 h-16 mb-4 text-[var(--color-text-tertiary)]" />
                  <p className="text-xs font-black uppercase tracking-[0.3em]">Operational Review Required</p>
                  <p className="text-[10px] mt-2 max-w-xs mx-auto leading-relaxed">Select a feedback entry from the list to begin governance review and project triage.</p>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 bg-[var(--color-bg-primary)] rounded-2xl border border-[var(--color-border-dim)] flex flex-col overflow-hidden">
             <div className="flex-1 overflow-y-auto no-scrollbar">
               {filteredNotifications.length === 0 ? (
                 <div className="p-20 flex flex-col items-center justify-center text-center gap-3 opacity-30">
                   <Bell className="w-12 h-12" />
                   <p className="text-xs font-black uppercase tracking-[0.2em]">No items in this category</p>
                 </div>
               ) : (
                 <div className="divide-y divide-[var(--color-border-dim)]">
                   {filteredNotifications.map(n => (
                     <div 
                       key={n.id} 
                       className="p-6 hover:bg-[var(--color-bg-secondary)]/50 transition-colors flex items-center justify-between group"
                     >
                        <div className="flex items-start gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            n.priority === 'critical' ? 'bg-red-500/10 text-red-600' :
                            n.priority === 'high' ? 'bg-orange-500/10 text-orange-600' :
                            'bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)]'
                          }`}>
                            {activeTab === 'assignments' ? <UserPlus className="w-5 h-5" /> : 
                             activeTab === 'alerts' ? <ShieldAlert className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="text-sm font-bold text-[var(--color-text-primary)]">{n.title}</h4>
                              <span className="text-[9px] font-bold text-[var(--color-text-tertiary)]">{new Date(n.timestamp).toLocaleString()}</span>
                            </div>
                            <p className="text-[11px] text-[var(--color-text-secondary)] font-medium leading-relaxed max-w-2xl">{n.message}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                           {n.projectId && (
                             <button 
                               onClick={() => onNavigate('projects', n.projectId)}
                               className="mbtn ghost text-[10px] h-8 px-4"
                             >
                               Jump to Context
                             </button>
                           )}
                           <button className="mbtn ghost text-[10px] h-8 px-4 opacity-0 group-hover:opacity-100 transition-opacity">Archive</button>
                        </div>
                     </div>
                   ))}
                 </div>
               )}
             </div>
          </div>
        )}
      </div>
    </div>
  );
};
