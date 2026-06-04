import React from 'react';

interface SettingsContainerProps {
  title?: React.ReactNode;
  subtitle?: string;
  children: React.ReactNode;
  headerActions?: React.ReactNode;
  className?: string;
}

export const SettingsContainer: React.FC<SettingsContainerProps> = ({
  title,
  subtitle,
  children,
  headerActions,
  className = '',
}) => {
  const hasHeader = title || subtitle || headerActions;

  return (
    <div className={`space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 ${className}`}>
      {hasHeader && (
        <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-6">
          <div>
            {typeof title === 'string' ? (
              <h2 className="text-2xl font-black tracking-tight text-[var(--color-text-primary)]">{title}</h2>
            ) : (
              title
            )}
            {subtitle && (
              <p className="text-xs text-[var(--color-text-tertiary)] font-bold uppercase tracking-widest mt-1 opacity-70">
                {subtitle}
              </p>
            )}
          </div>
          {headerActions && (
            <div className="flex items-center gap-3">
              {headerActions}
            </div>
          )}
        </div>
      )}
      <div className="space-y-12">
        {children}
      </div>
    </div>
  );
};

interface SettingsItemProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  children?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

export const SettingsItem: React.FC<SettingsItemProps> = ({
  title,
  description,
  action,
  children,
  icon,
  className = '',
}) => {
  return (
    <div className={`group ${className}`}>
      <div className="flex items-start justify-between gap-6 mb-4">
        <div className="flex gap-4">
          {icon && (
            <div className="w-10 h-10 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] flex items-center justify-center shrink-0 group-hover:border-[var(--color-accent)]/30 transition-all shadow-sm">
              {icon}
            </div>
          )}
          <div>
            <h4 className="text-sm font-black text-[var(--color-text-primary)] tracking-tight">{title}</h4>
            <p className="text-[11px] text-[var(--color-text-tertiary)] font-medium mt-0.5 leading-relaxed max-w-xl">{description}</p>
          </div>
        </div>
        {action && (
          <div className="shrink-0">
            {action}
          </div>
        )}
      </div>
      {children && (
        <div className="mt-4 p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl shadow-inner-sm">
          {children}
        </div>
      )}
    </div>
  );
};

export const ConfigPanel: React.FC<{
  title: string;
  children: React.ReactNode;
  className?: string;
}> = ({ title, children, className = '' }) => {
  return (
    <div className={`bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl overflow-hidden shadow-sm ${className}`}>
      <div className="px-6 py-4 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/30">
        <h5 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">{title}</h5>
      </div>
      <div className="p-6 space-y-6">
        {children}
      </div>
    </div>
  );
};
