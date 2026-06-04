import React from 'react';
import { Search } from 'lucide-react';

interface ControlBarProps {
  searchPlaceholder?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  filters?: React.ReactNode;
  actions?: React.ReactNode;
}

export const ControlBar: React.FC<ControlBarProps> = ({
  searchPlaceholder = 'Search...',
  searchValue,
  onSearchChange,
  filters,
  actions,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-4 w-full">
      {filters && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)]">Filter By:</span>
          {filters}
        </div>
      )}
      <div className="flex-1 min-w-[200px]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
          <input 
            placeholder={searchPlaceholder}
            className="w-full pl-9 pr-4 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-[11px] outline-none focus:border-[var(--color-accent)] transition-all font-bold"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
};

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => {
  return (
    <select 
      {...props}
      className={`px-3 py-1.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg text-[10px] font-bold outline-none focus:border-[var(--color-accent)] transition-all ${props.className || ''}`}
    />
  );
};
