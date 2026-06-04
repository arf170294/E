import React from 'react';

interface FormFieldProps {
  label: string;
  error?: string;
  children: React.ReactNode;
  hint?: string;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  error,
  children,
  hint,
  className = '',
}) => {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-form-label)] pl-1 block">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p className="text-[9px] font-bold text-[var(--color-text-tertiary)] opacity-60 pl-1">{hint}</p>
      )}
      {error && (
        <p className="text-[9px] font-black text-red-500 pl-1 uppercase tracking-wider">{error}</p>
      )}
    </div>
  );
};

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  (props, ref) => (
    <input 
      {...props} 
      ref={ref}
      className={`w-full px-4 py-2.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl text-sm font-semibold outline-none focus:border-[var(--color-accent)] focus:ring-4 focus:ring-[var(--color-accent-dim)] transition-all placeholder:text-[var(--color-form-placeholder)] text-[var(--color-text-primary)] disabled:opacity-50 ${props.className || ''}`}
    />
  )
);

export const TextArea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  (props, ref) => (
    <textarea 
      {...props} 
      ref={ref}
      className={`w-full px-4 py-2.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl text-sm font-semibold outline-none focus:border-[var(--color-accent)] focus:ring-4 focus:ring-[var(--color-accent-dim)] transition-all placeholder:text-[var(--color-form-placeholder)] text-[var(--color-text-primary)] min-h-[100px] resize-none disabled:opacity-50 ${props.className || ''}`}
    />
  )
);

export const Toggle: React.FC<{ isActive: boolean, onToggle: () => void, disabled?: boolean }> = ({ isActive, onToggle, disabled }) => {
  return (
    <button
      onClick={onToggle}
      disabled={disabled}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
        isActive ? 'bg-[var(--color-accent)]' : 'bg-gray-200 dark:bg-gray-700'
      }`}
    >
      <span
        className={`pointer-events-none block h-4 w-4 rounded-full bg-white shadow-lg ring-0 transition-transform ${
          isActive ? 'translate-x-4' : 'translate-x-1'
        }`}
      />
    </button>
  );
};

