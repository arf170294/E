import React from 'react';

interface SectionProps {
  title: string;
  subtitle?: string;
  headerActions?: React.ReactNode;
  stats?: React.ReactNode;
  controls?: React.ReactNode;
  childrenAboveTable?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const Section: React.FC<SectionProps> = ({
  title,
  subtitle,
  headerActions,
  stats,
  controls,
  childrenAboveTable,
  children,
  className = '',
}) => {
  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-6">
        <div>
          <h4 className="text-lg font-black uppercase tracking-wider text-[var(--color-text-primary)]">{title}</h4>
          {subtitle && (
            <p className="text-[10px] text-[var(--color-text-tertiary)] font-medium mt-1">{subtitle}</p>
          )}
        </div>
        {headerActions && (
          <div className="flex items-center gap-2">
            {headerActions}
          </div>
        )}
      </div>

      {stats && (
        <div className="w-full">
          {stats}
        </div>
      )}

      {controls && (
        <div className="p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl flex flex-wrap items-center gap-4 shadow-sm">
          {controls}
        </div>
      )}

      {childrenAboveTable && (
        <div>
          {childrenAboveTable}
        </div>
      )}

      <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl overflow-hidden overflow-x-auto shadow-sm">
        {children}
      </div>
    </div>
  );
};

interface StatCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  trend?: string;
  trendColor?: string;
  icon?: React.ReactNode;
  iconBg?: string;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subValue,
  trend,
  trendColor = 'text-green-500',
  icon,
  iconBg = 'bg-[var(--color-accent-dim)]',
  className = '',
}) => {
  return (
    <div className={`p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl relative overflow-hidden group hover:border-[var(--color-accent)]/50 transition-all shadow-sm ${className}`}>
      {(icon || trend) && (
        <div className="flex items-center justify-between mb-3">
          {icon && (
            <div className={`w-8 h-8 rounded-lg ${iconBg} flex items-center justify-center`}>
              {icon}
            </div>
          )}
          {trend && (
            <span className={`text-[9px] font-black ${trendColor} uppercase tracking-widest`}>{trend}</span>
          )}
        </div>
      )}
      <p className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] mb-0.5">{label}</p>
      <p className="text-xl font-black text-[var(--color-text-primary)]">
        {value} 
        {subValue && (
          <span className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-widest ml-1">{subValue}</span>
        )}
      </p>
    </div>
  );
};
