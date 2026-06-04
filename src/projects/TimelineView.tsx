import React from 'react';
import { Project } from '../types';

export const TimelineView = ({ projects }: { projects: Project[] }) => {
  return (
    <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl overflow-hidden shadow-sm">
      <div className="p-8 border-b border-[var(--color-border-dim)] flex items-center justify-between">
        <h3 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">Engineering Roadmap</h3>
        <div className="flex gap-4">
           {['Q1', 'Q2', 'Q3', 'Q4'].map(q => (
             <span key={q} className="text-[10px] font-black text-[var(--color-text-tertiary)] opacity-30">{q} 2026</span>
           ))}
        </div>
      </div>
      <div className="p-4 space-y-4">
        {projects.map((project, i) => (
          <div key={project.id} className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-2">
               <span className="text-[10px] font-bold text-[var(--color-text-primary)]">{project.name}</span>
               <span className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)] opacity-60">{project.status}</span>
            </div>
            <div className="h-4 bg-[var(--color-bg-secondary)] rounded-full relative overflow-hidden group">
               <div 
                 className={`absolute inset-y-0 rounded-full transition-all duration-1000 ${
                    i % 3 === 0 ? 'bg-blue-500' : i % 3 === 1 ? 'bg-emerald-500' : 'bg-amber-500'
                 }`} 
                 style={{ left: `${(i * 10) % 50}%`, width: `${30 + (i * 5) % 60}%` }} 
               />
               <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
