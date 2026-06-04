import React from 'react';
import { Project } from '../types';

export const ProjectAnalytics = ({ projects }: { projects: Project[] }) => {
  return (
    <div className="space-y-8 pb-10">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Platform Health', value: '99.4%' },
          { label: 'Build velocity', value: '+12.4%' },
          { label: 'Active sessions', value: '458' },
          { label: 'Error rate', value: '0.04%' }
        ].map((stat, i) => (
          <div key={i} className="p-6 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[var(--color-text-tertiary)] mb-2">{stat.label}</p>
            <p className="text-2xl font-black text-[var(--color-text-primary)]">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <div className="p-8 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl h-80 flex flex-col">
            <h3 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)] mb-8">Resource Allocation</h3>
            <div className="flex-1 flex items-end justify-center gap-4">
               {projects.map((p, i) => (
                  <div key={p.id} className="w-12 bg-[var(--color-bg-secondary)] rounded-t-xl relative group flex flex-col justify-end h-full">
                     <div 
                       className="w-full bg-[var(--color-accent)] rounded-t-xl transition-all duration-1000" 
                       style={{ height: `${20 + (i * 20) % 70}%` }} 
                     />
                     <span className="absolute -bottom-6 left-1/2 -track-x-1/2 text-[8px] font-black uppercase whitespace-nowrap overflow-hidden text-ellipsis max-w-[48px]">{p.name}</span>
                  </div>
               ))}
            </div>
         </div>
      </div>
    </div>
  );
};
