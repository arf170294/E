import React from 'react';
import { Activity } from 'lucide-react';
import { ActivityLog, User } from '../types';

export const ActivityFeedView = ({ logs, currentUser }: { logs: ActivityLog[], currentUser: User }) => {
  return (
    <div className="pview flex-1 flex flex-col min-h-0 overflow-hidden">
      <div className="flex items-center justify-between mb-6 shrink-0">
        <div className="animate-in fade-in slide-in-from-left-4 duration-500">
          <h1 className="ptitle">Operational Activity</h1>
          <p className="psub">Detailed audit log of system actions and governance events</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] bg-[var(--color-bg-secondary)] px-3 py-1.5 rounded-xl border border-[var(--color-border-dim)] shadow-sm">
            {logs.length} Total Events
          </span>
        </div>
      </div>

      <div className="flex-1 bg-[var(--color-bg-primary)] rounded-2xl border border-[var(--color-border-strong)] overflow-hidden flex flex-col shadow-sm">
        <div className="overflow-x-auto">
          <div className="min-w-[800px]">
            <table className="w-full border-collapse">
              <thead className="sticky top-0 bg-[var(--color-bg-secondary)]/90 backdrop-blur-md z-10">
                <tr className="border-b border-[var(--color-border-dim)]">
                  <th className="text-left p-4 text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] w-48">Timestamp</th>
                  <th className="text-left p-4 text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] w-32">Action</th>
                  <th className="text-left p-4 text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] w-32">Entity</th>
                  <th className="text-left p-4 text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] w-40">User</th>
                  <th className="text-left p-4 text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Details</th>
                </tr>
              </thead>
            </table>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto no-scrollbar">
          <div className="min-w-[800px]">
            <table className="w-full border-collapse">
              <tbody className="divide-y divide-[var(--color-border-dim)]">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-20 text-center">
                      <div className="flex flex-col items-center gap-3 opacity-20">
                        <Activity className="w-10 h-10" />
                        <p className="text-[10px] font-black uppercase tracking-[0.2em]">No operational logs found</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  [...logs].sort((a,b) => b.timestamp - a.timestamp).map(log => (
                    <tr key={log.id} className="hover:bg-[var(--color-bg-secondary)]/50 transition-colors group">
                      <td className="p-4 whitespace-nowrap text-[10px] font-medium text-[var(--color-text-tertiary)] w-48">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="p-4 w-32">
                        <span className="px-2 py-0.5 rounded-lg bg-[var(--color-accent-dim)] text-[var(--color-accent)] text-[9px] font-black uppercase tracking-wider border border-[var(--color-accent)]/10">
                          {log.action.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="p-4 text-[10px] font-bold text-[var(--color-text-primary)] w-32">
                        {log.entity}
                      </td>
                      <td className="p-4 w-40">
                        <div className="flex items-center gap-2">
                           <div className="w-6 h-6 rounded-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] flex items-center justify-center text-[9px] font-black text-[var(--color-text-secondary)]">
                             {(log.userName || '').split(' ').map(n => n[0]).join('')}
                           </div>
                           <span className="text-[10px] font-bold text-[var(--color-text-primary)] truncate max-w-[100px]">{log.userName}</span>
                        </div>
                      </td>
                      <td className="p-4 text-[10px] text-[var(--color-text-secondary)] leading-relaxed font-medium">
                        {log.details}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
