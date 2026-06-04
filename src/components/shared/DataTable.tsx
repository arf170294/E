import React from 'react';

interface Column<T> {
  header: string;
  accessor?: keyof T | ((item: T) => React.ReactNode);
  className?: string;
  headerClassName?: string;
  align?: 'left' | 'right' | 'center';
  id?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (item: T) => string;
  rowClassName?: string;
  onRowClick?: (item: T) => void;
  isLoading?: boolean;
  emptyMessage?: string;
}

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  rowClassName = '',
  onRowClick,
  isLoading,
  emptyMessage = 'No records found',
}: DataTableProps<T>) {
  return (
    <table className="w-full text-left border-collapse">
      <thead>
        <tr className="border-b border-[var(--color-border-dim)] bg-[var(--color-bg-primary)]/50">
          {columns.map((col, idx) => (
            <th 
              key={idx}
              className={`p-4 text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] ${col.headerClassName || ''} ${col.align === 'right' ? 'text-right' : ''}`}
            >
              {col.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-[var(--color-border-dim)] bg-[var(--color-bg-primary)]">
        {isLoading ? (
          <tr>
            <td colSpan={columns.length} className="p-8 text-center text-[var(--color-text-tertiary)] text-xs font-bold uppercase tracking-widest">
              Loading...
            </td>
          </tr>
        ) : data.length === 0 ? (
          <tr>
            <td colSpan={columns.length} className="p-8 text-center text-[var(--color-text-tertiary)] text-xs font-bold uppercase tracking-widest">
              {emptyMessage}
            </td>
          </tr>
        ) : (
          data.map((item) => (
            <tr 
              key={keyExtractor(item)} 
              className={`hover:bg-[var(--color-bg-secondary)]/30 transition-colors group ${onRowClick ? 'cursor-pointer' : ''} ${rowClassName}`}
              onClick={() => onRowClick?.(item)}
            >
              {columns.map((col, idx) => (
                <td 
                  key={idx} 
                  className={`p-4 text-sm ${col.className || ''} ${col.align === 'right' ? 'text-right' : ''}`}
                >
                  {typeof col.accessor === 'function' 
                    ? col.accessor(item) 
                    : col.accessor 
                      ? (item[col.accessor] as unknown as React.ReactNode)
                      : null
                  }
                </td>
              ))}
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}

export const Badge: React.FC<{ 
  children: React.ReactNode; 
  variant?: 'indigo' | 'amber' | 'green' | 'red' | 'gray' | 'blue' | 'purple' | 'emerald' | 'rose' | 'slate' | 'success' | 'info' | 'warning' | 'danger' | 'neutral' | string;
  className?: string;
  rounded?: boolean;
  size?: 'sm' | 'md' | 'lg';
}> = ({ children, variant = 'gray', className = '', rounded, size = 'md' }) => {
  const variants: Record<string, string> = {
    indigo: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-500 dark:text-white',
    amber: 'bg-amber-100 text-amber-600 dark:bg-amber-500 dark:text-white',
    green: 'bg-green-100 text-green-600 dark:bg-green-500 dark:text-white',
    emerald: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500 dark:text-white',
    red: 'bg-red-100 text-red-600 dark:bg-red-500 dark:text-white',
    rose: 'bg-rose-100 text-rose-600 dark:bg-rose-500 dark:text-white',
    blue: 'bg-blue-100 text-blue-600 dark:bg-blue-500 dark:text-white',
    purple: 'bg-purple-100 text-purple-600 dark:bg-purple-500 dark:text-white',
    slate: 'bg-slate-100 text-slate-600 dark:bg-slate-500 dark:text-white',
    gray: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-white',
    neutral: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-white',
    success: 'bg-green-100 text-green-600 dark:bg-green-500 dark:text-white',
    info: 'bg-blue-100 text-blue-600 dark:bg-blue-500 dark:text-white',
    warning: 'bg-amber-100 text-amber-600 dark:bg-amber-500 dark:text-white',
    danger: 'bg-red-100 text-red-600 dark:bg-red-500 dark:text-white',
  };

  const variantClass = variants[variant] || variants.gray;
  const sizeClass = size === 'sm' ? 'text-[7px]' : size === 'lg' ? 'text-[9px] px-2 py-1' : 'text-[8px] px-1.5 py-0.5';

  return (
    <span className={`${sizeClass} ${rounded ? 'rounded-full' : 'rounded'} font-black uppercase tracking-tighter ${variantClass} ${className}`}>
      {children}
    </span>
  );
};

export const StatusIndicator: React.FC<{ 
  status: string;
  className?: string;
  label?: string;
  pulse?: boolean;
}> = ({ status, className = '', label, pulse }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'Healthy':
      case 'Active':
      case 'Online':
      case 'Success':
      case 'Synced':
      case 'Completed':
      case 'Validated':
      case 'Ready':
      case 'Approved':
        return 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]';
      case 'Degraded':
      case 'Paused':
      case 'Warning':
      case 'Processing':
      case 'Optimising':
      case 'Updating':
      case 'Retrying':
      case 'Recovering':
      case 'Scaling':
      case 'Deploying':
        return 'bg-amber-500 animate-pulse';
      case 'Offline':
      case 'Inactive':
      case 'Down':
      case 'Error':
      case 'Failure':
      case 'Rejected':
      case 'Critical':
      case 'Compromised':
      case 'Interrupted':
      case 'Revoked':
        return 'bg-red-500';
      default:
        return 'bg-gray-400';
    }
  };

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <div className={`w-1.5 h-1.5 rounded-full ${getStatusColor()} ${pulse ? 'animate-pulse' : ''}`} />
      <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">{label || status}</span>
    </div>
  );
};
