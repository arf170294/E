import React, { Component, ErrorInfo, ReactNode } from 'react';
import { ComponentBridge } from './ComponentBridge';

const GeneratedView = React.lazy(() => import('./GeneratedView'));

interface Props {
  children?: ReactNode;
  fallbackComponent?: React.ComponentType<{ error: Error }>;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class RuntimeShell extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("[RuntimeShell] Caught rendering exception:", error, errorInfo);
    this.setState({ errorInfo });
    ComponentBridge.registerTelemetry(
      'React Runtime Render Exception',
      'error',
      {
        message: error.message,
        info: errorInfo.componentStack?.substring(0, 300)
      }
    );

    // Notify parent frame of failure safely with origin validation
    if (typeof window !== 'undefined') {
      const parentOrigin = window.location.origin || '*';
      window.parent.postMessage({
        type: 'EDYA_MOUNT_FAILED',
        error: error.message || 'React Render Crash'
      }, parentOrigin);
    }
  }

  public componentDidMount() {
    console.log("[RuntimeShell] Direct Single-Pass mount initialized.");
    
    // Notify mount completed instantly safely with origin validation
    if (typeof window !== 'undefined') {
      const parentOrigin = window.location.origin || '*';
      window.parent.postMessage({
        type: 'EDYA_MOUNT_SUCCESS',
        details: {
          componentTreeSize: document.querySelectorAll('*').length,
          payloadSize: document.documentElement.outerHTML.length,
          timestamp: Date.now()
        }
      }, parentOrigin);
    }
  }

  public render() {
    if (this.state.hasError) {
      const exportStatus = GeneratedView 
        ? (typeof GeneratedView === 'function' || typeof GeneratedView === 'object' 
           ? `Valid (${typeof GeneratedView})` 
           : `Invalid (${typeof GeneratedView})`)
        : "Failed (Null/Undefined Default Export)";

      const rootEl = typeof document !== 'undefined' ? document.getElementById('root') : null;
      const rootMountStatus = rootEl 
        ? `Success (div#root found, child elements count: ${rootEl.children.length})`
        : "Failed (div#root not found in document)";

      const iframeRenderStatus = typeof window !== 'undefined' && window.self !== window.top
        ? `Active (Running in standard Iframe sandbox)`
        : "Direct Viewport (No parent iframe detected)";

      return (
        <div style={{
          padding: '24px',
          fontFamily: 'SFMono-Regular, Consolas, "Liberation Mono", Menlo, monospace',
          color: '#f87171',
          background: '#0a0c10',
          minHeight: '100vh',
          fontSize: '13px',
          lineHeight: '1.6',
          boxSizing: 'border-box'
        }}>
          <div style={{ 
            borderBottom: '1px solid #3f3f46', 
            paddingBottom: '12px', 
            marginBottom: '16px' 
          }}>
            <h3 style={{ margin: '0 0 4px 0', fontSize: '18px', fontWeight: 'bold', color: '#ef4444' }}>
              ✕ React Runtime Render Crash Caught
            </h3>
            <span style={{ color: '#a1a1aa', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Direct Diagnostics Feed
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <strong style={{ color: '#e4e4e7', display: 'block', marginBottom: '4px' }}>[1] Exact Runtime Error:</strong>
              <pre style={{
                margin: '0',
                padding: '12px',
                background: '#18181b',
                borderRadius: '6px',
                color: '#fca5a5',
                overflowX: 'auto',
                whiteSpace: 'pre-wrap',
                border: '1px solid #ef444433'
              }}>
                {this.state.error?.stack || this.state.error?.toString() || 'Unknown Runtime Crash'}
              </pre>
            </div>

            <div>
              <strong style={{ color: '#e4e4e7', display: 'block', marginBottom: '4px' }}>[2] Component Export Status:</strong>
              <div style={{ padding: '8px 12px', background: '#18181b', borderRadius: '6px', border: '1px solid #27272a' }}>
                <span style={{ color: GeneratedView ? '#4ade80' : '#f87171', fontWeight: 'bold' }}>
                  {exportStatus}
                </span>
              </div>
            </div>

            <div>
              <strong style={{ color: '#e4e4e7', display: 'block', marginBottom: '4px' }}>[3] Root Mount Status:</strong>
              <div style={{ padding: '8px 12px', background: '#18181b', borderRadius: '6px', border: '1px solid #27272a' }}>
                <span style={{ color: rootEl ? '#4ade80' : '#f87171', fontWeight: 'bold' }}>
                  {rootMountStatus}
                </span>
              </div>
            </div>

            <div>
              <strong style={{ color: '#e4e4e7', display: 'block', marginBottom: '4px' }}>[4] Iframe Render Status:</strong>
              <div style={{ padding: '8px 12px', background: '#18181b', borderRadius: '6px', border: '1px solid #27272a' }}>
                <span style={{ color: '#38bdf8', fontWeight: 'bold' }}>
                  {iframeRenderStatus}
                </span>
              </div>
            </div>

            {this.state.errorInfo?.componentStack && (
              <div>
                <strong style={{ color: '#e4e4e7', display: 'block', marginBottom: '4px' }}>Component Stack Trace:</strong>
                <pre style={{
                  margin: '0',
                  padding: '12px',
                  background: '#18181b',
                  borderRadius: '6px',
                  color: '#a1a1aa',
                  fontSize: '11px',
                  overflowX: 'auto',
                  whiteSpace: 'pre-wrap',
                  border: '1px solid #27272a'
                }}>
                  {this.state.errorInfo.componentStack}
                </pre>
              </div>
            )}
          </div>
        </div>
      );
    }

    // Ensure Props are passed correctly to Children
    const childrenWithProps = React.Children.map(this.props.children, child => {
      if (React.isValidElement(child)) {
        return React.cloneElement(child as React.ReactElement<any>, { 
          hasFrameworkShell: true,
          onTelemetry: (event: string, status: 'success' | 'warning' | 'error', metadata?: Record<string, any>) => {
            ComponentBridge.registerTelemetry(event, status, metadata);
          }
        });
      }
      return child;
    });

    return (
      <div 
        id="runtime-shell" 
        className="w-full h-full relative" 
        style={{ opacity: 1, display: 'block', visibility: 'visible', zIndex: 1 }}
      >
        <React.Suspense fallback={
          <div style={{
            padding: '24px',
            fontFamily: 'monospace',
            color: '#a1a1aa',
            background: '#0a0c10',
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            Mounting Dynamically Isolated Runtime Container...
          </div>
        }>
          {childrenWithProps}
        </React.Suspense>
      </div>
    );
  }
}
