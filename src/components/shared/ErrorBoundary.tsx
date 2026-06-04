import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  name: string;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`[ErrorBoundary - ${this.props.name}] Uncaught error:`, error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div 
          className="p-6 m-4 rounded-xl bg-[var(--color-bg-secondary)] border border-red-500/20 text-[var(--color-text-primary)] flex flex-col justify-center items-center text-center gap-4 animate-in fade-in duration-300"
          id={`error-boundary-${this.props.name.toLowerCase().replace(/\s+/g, '-')}`}
        >
          <div className="p-3 rounded-full bg-red-500/10 text-red-500">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">
              {this.props.name} Crash Prevented
            </h3>
            <p className="text-[11px] text-[var(--color-text-secondary)] mt-1.5 max-w-sm">
              The {this.props.name} panel encountered an structural runtime issue. The rest of the platform remains operational.
            </p>
            {this.state.error && (
              <pre className="mt-3 p-3 rounded-lg bg-[var(--color-bg-tertiary)] text-[10px] text-red-400 font-mono text-left max-w-md overflow-x-auto border border-[var(--color-border-dim)]">
                {this.state.error.message || 'Unknown runtime transition failure'}
              </pre>
            )}
          </div>
          <button
            onClick={this.handleReset}
            className="flex items-center gap-2 px-4 py-2 bg-[var(--color-accent)] text-white hover:opacity-95 rounded-xl text-[10px] font-black uppercase tracking-widest cursor-pointer transition-all active:scale-95"
            id={`reset-btn-${this.props.name.toLowerCase().replace(/\s+/g, '-')}`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset Panel State
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
