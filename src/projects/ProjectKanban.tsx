import React from 'react';
import { MoreHorizontal, Plus } from 'lucide-react';
import { Project } from '../types';

export const ProjectKanban = ({ projects }: { projects: Project[] }) => {
  const columns = [
    { id: 'Discovery', statuses: ['Planning'] },
    { id: 'Planned', statuses: ['planned'] },
    { id: 'In Progress', statuses: ['active', 'In Progress'] },
    { id: 'Review Required', statuses: ['review', 'Review'] },
    { id: 'Approved', statuses: ['approved'] },
    { id: 'Commit Ready', statuses: ['commit_ready'] },
    { id: 'Committed', statuses: ['committed'] }
  ];

  return (
    <div className="flex gap-6 h-full min-h-[600px] pb-10 overflow-x-auto no-scrollbar">
      {columns.map(col => (
        <div key={col.id} className="w-80 shrink-0 flex flex-col gap-4">
          <div className="flex items-center justify-between px-2 shrink-0">
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-[var(--color-text-secondary)]">{col.id}</h3>
            <span className="text-[10px] font-bold text-[var(--color-text-tertiary)] bg-[var(--color-bg-secondary)] px-2 py-0.5 rounded-full">
              {projects.filter(p => col.statuses.includes(p.status)).length}
            </span>
          </div>
          <div className="flex-1 bg-[var(--color-bg-secondary)]/30 rounded-2xl border border-dashed border-[var(--color-border-dim)] p-2 flex flex-col gap-3 min-h-[400px]">
             {projects
              .filter(p => col.statuses.includes(p.status))
              .map(project => (
                <div key={project.id} className="p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl shadow-sm hover:border-[var(--color-accent)]/50 transition-all cursor-pointer group">
                   <div className="flex justify-between items-start mb-2">
                      <span className="text-[8px] font-black uppercase tracking-widest text-[var(--color-accent)]">{project.id}</span>
                      <button className="opacity-0 group-hover:opacity-100"><MoreHorizontal className="w-3.5 h-3.5 text-[var(--color-text-tertiary)]" /></button>
                   </div>
                   <h4 className="text-[11px] font-black text-[var(--color-text-primary)] mb-1">{project.name}</h4>
                   <p className="text-[10px] text-[var(--color-text-tertiary)] line-clamp-2 leading-relaxed">{project.description}</p>
                </div>
             ))}
             <button className="w-full py-3 flex items-center justify-center gap-2 border border-dashed border-[var(--color-border-dim)] rounded-xl text-[10px] font-bold text-[var(--color-text-tertiary)] hover:bg-[var(--color-bg-primary)] hover:border-[var(--color-accent)]/30 transition-all">
               <Plus className="w-3 h-3" /> Add Project
             </button>
          </div>
        </div>
      ))}
    </div>
  );
};
