import React from 'react';
import { Search, X, Loader2 } from 'lucide-react';

export interface GlobalSearchBarProps {
  scopeId?: string; // If provided, can write identifiers to console telemetry
  value: string; // Controlled text value
  onChange: (value: string) => void; // Value update coordinator
  onClear?: () => void; // Triggered when inputs are cleared
  placeholder?: string; // Customizable helper text
  className?: string; // Class overlays
  isLoading?: boolean; // Controls spinner visibility
  autoFocus?: boolean; // Native focus state on mount
}

export const GlobalSearchBar: React.FC<GlobalSearchBarProps> = ({
  scopeId,
  value,
  onChange,
  onClear,
  placeholder = 'Search...',
  className = '',
  isLoading = false,
  autoFocus = false,
}) => {
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  const handleClearClick = () => {
    onChange('');
    if (onClear) {
      onClear();
    }
  };

  return (
    <div 
      id={`edya-search-container-${scopeId || 'generic'}`}
      className={`relative w-full flex items-center group ${className}`}
    >
      {/* Icon Indicator */}
      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 flex items-center justify-center text-[var(--color-text-secondary)] group-focus-within:text-[var(--color-primary)] transition-colors duration-150 pointer-events-none">
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin text-[var(--color-text-tertiary)]" />
        ) : (
          <Search className="w-4 h-4" />
        )}
      </div>

      {/* Input Element */}
      <input
        id={`edya-search-input-${scopeId || 'generic'}`}
        type="text"
        value={value}
        onChange={handleInputChange}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="w-full text-xs font-sans pl-10 pr-10 py-2.5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-primary)] focus:outline-none focus:border-[var(--color-text-secondary)] focus:bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] placeholder-[var(--color-text-tertiary)] tracking-wide transition-all duration-200"
      />

      {/* Clear Trigger */}
      {value && (
        <button
          id={`edya-search-clear-${scopeId || 'generic'}`}
          type="button"
          onClick={handleClearClick}
          className="absolute right-3 top-1/2 -translate-y-1/2 hover:scale-105 active:scale-95 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] p-1 rounded-md hover:bg-[var(--color-bg-secondary)] transition-all duration-150 cursor-pointer"
          title="Clear search query"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
