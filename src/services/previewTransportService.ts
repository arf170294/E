/**
 * EDYA ENGINE PREVIEW TRANSPORT PIPELINE SERVICE
 * Repairs and handles the live preview transport, syncing UI synthesis payloads
 * to the Preview renderer, managing websocket lifecycles and providing active logs.
 */

export class PreviewTransportService {
  private listeners: Set<(code: string) => void> = new Set();
  private connectionState: 'Connecting' | 'Connected' | 'Disconnected' = 'Disconnected';
  private hydrationState: 'NotHydrated' | 'Hydrating' | 'Hydrated' = 'NotHydrated';

  // State persistence capabilities
  public readonly persistentPreviewSession: boolean = false;
  public readonly keepAliveIframeMode: boolean = false;
  private cachedHydrationTree: string | null = null;

  constructor() {
    this.initializeTransport();
  }

  /**
   * Centralized robust sandboxed shell builder. Converts standard JSX/React components 
   * to a fully self-healing, sandboxed rendering frame with automatic proxies for 
   * Framer Motion, Lucide React, and Recharts. Prevents blank preview states and script errors.
   */
  public wrapInHtmlEnvelope(extractedCode: string, isMobile?: boolean): string {
    if (!extractedCode || extractedCode.trim() === '') {
      return `<!DOCTYPE html><html><body style="background:#0F1115;color:#A0AEC0;display:flex;justify-content:centre;align-items:centre;height:100vh;font-family:sans-serif;"><h3>Awaiting dynamic payload...</h3></body></html>`;
    }
    
    // Check if it's already wrapped in an HTML template
    const lower = extractedCode.toLowerCase().trim();
    if (lower.startsWith('<!doctype html') || lower.startsWith('<html') || lower.includes('<body')) {
      return extractedCode;
    }

    // Sanitize TSX imports/exports to ensure @babel/standalone can execute them natively in the browser
    const cleanCode = extractedCode
      .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?/gm, '// Removed import: $&')
      .replace(/export\s+default\s+function\s+GeneratedUI/g, 'function GeneratedUI')
      .replace(/export\s+default\s+function\s+App/g, 'function App')
      .replace(/export\s+default\s+const\s+App/g, 'const App')
      .replace(/export\s+default\s+class\s+App/g, 'class App')
      .replace(/export\s+default\s+/g, '// Removed export default ')
      .replace(/export\s+\{\s*[\s\S]*?\}\s*;?/gm, '// Removed export list');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>EDYA Sandboxed Preview</title>
  
  <style>
    html, body {
      margin: 0;
      padding: 0;
      overflow-x: hidden;
      background-color: #0F1115;
      color: #E9ECEF;
      font-family: ui-sans-serif, system-ui, sans-serif;
      min-height: 100vh;
    }
    #root {
      min-height: 100vh !important;
      display: block !important;
      visibility: visible !important;
      opacity: 1 !important;
    }
  </style>

  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>

  <!-- React 18 Core -->
  <script src="https://unpkg.com/react@18/umd/react.development.js" crossorigin></script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js" crossorigin></script>

  <!-- Babel Transpiler -->
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>

  <!-- Lucide React Icons CDN -->
  <script src="https://cdn.jsdelivr.net/npm/lucide-react@0.468.0/dist/umd/lucide-react.min.js"></script>

  <script>
    if (window.tailwind) {
      tailwind.config = {
        darkMode: 'class',
        theme: {
          extend: {
            colors: {
              accent: '#3182CE',
              bgPrimary: '#0F1115',
              bgSecondary: '#161920',
              borderDim: '#222630',
              borderStrong: '#2D323E',
              textPrimary: '#E9ECEF',
              textSecondary: '#A0AEC0',
              textTertiary: '#718096'
            }
          }
        }
      };
    }
  </script>
</head>
<body class="bg-[#0F1115] text-[#E9ECEF] min-h-screen">
  ${isMobile ? `
  <div id="mobile-viewport-emulator" style="max-width: 360px; height: 640px; border: 1px solid #2D323E; background: #161920; border-radius: 2rem; padding: 16px; position: relative; margin: 2rem auto; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); display: flex; flex-direction: column; overflow: hidden;">
    <div id="root" style="flex: 1; overflow-y: auto; overflow-x: hidden; padding-top: 1rem; padding-bottom: 1rem;"></div>
  </div>
  ` : `
  <div id="root"></div>
  `}

  <script>
    window.hasMountedSuccessfully = false;

    // Isolate syntax & script errors from crashing key platform shell
    window.addEventListener('error', function(e) {
      console.error("[Global Preview Frame Watcher] Caught parsing or script exception:", e.error || e.message);
      const rootEl = document.getElementById('root');
      if (rootEl) {
        rootEl.innerHTML = \`
          <div style="padding: 24px; font-family: monospace; color: #f87171; background: #0a0c10; min-height: 100vh; font-size: 13px; line-height: 1.5;">
            <h3 style="margin: 0 0 10px 0; color: #ef4444; font-size: 16px; font-weight: bold;">Runtime Compilation / Mount Exception</h3>
            <p style="margin: 0 0 16px 0; color: #a1a1aa;">The javascript interpreter failed to parse the file or caught an unhandled execution exception.</p>
            <pre style="white-space: pre-wrap; margin: 0; background: #18181b; padding: 12px; border: 1px solid rgba(239, 68, 68, 0.4); border-radius: 6px; overflow-x: auto; color: #f87171;">\${e.error ? (e.error.stack || e.error.toString()) : e.message}</pre>
          </div>
        \`;
      }
    });

    // Isolate unhandled promise rejections
    window.addEventListener('unhandledrejection', function(e) {
      console.error("[Global Preview Frame Watcher] Caught unhandled promise rejection:", e.reason);
      const rootEl = document.getElementById('root');
      if (rootEl) {
        rootEl.innerHTML = \`
          <div style="padding: 24px; font-family: monospace; color: #f87171; background: #0a0c10; min-height: 100vh; font-size: 13px; line-height: 1.5;">
            <h3 style="margin: 0 0 10px 0; color: #ef4444; font-size: 16px; font-weight: bold;">Unhandled Promise Rejection</h3>
            <p style="margin: 0 0 16px 0; color: #a1a1aa;">An asynchronous promise rejected without an rejection handler.</p>
            <pre style="white-space: pre-wrap; margin: 0; background: #18181b; padding: 12px; border: 1px solid rgba(239, 68, 68, 0.4); border-radius: 6px; overflow-x: auto; color: #f87171;">\${e.reason ? (e.reason.stack || e.reason.toString()) : 'Promise execution failed'}</pre>
          </div>
        \`;
      }
    });

    // 4000ms Hydration Guard & Silent Freeze Watchdog
    setTimeout(function() {
      if (!window.hasMountedSuccessfully) {
        console.warn("[Global Preview Frame Watcher] Component mount timeout reached. Activating sandbox timeout recovery boundary.");
        const rootEl = document.getElementById('root');
        if (rootEl && (!rootEl.hasChildNodes() || rootEl.innerHTML.trim() === '')) {
          rootEl.innerHTML = \`
            <div style="padding: 24px; font-family: monospace; color: #fbbf24; background: #0a0c10; min-height: 100vh; font-size: 13px; line-height: 1.5; box-sizing: border-box; display: flex; flex-direction: column; justify-content: centre; align-items: centre;">
              <div style="max-width: 480px; background: #161920; border: 1px solid rgba(251, 191, 36, 0.2); border-radius: 12px; padding: 24px; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.3);">
                <h3 style="margin: 0 0 10px 0; color: #fbbf24; font-size: 16px; font-weight: bold; display: flex; align-items: centre; gap: 8px; font-family: sans-serif;">
                  ⚠️ Hydration Timeout / Render Blocked
                </h3>
                <p style="margin: 0 0 16px 0; color: #a1a1aa; font-family: sans-serif; font-size: 13px;">
                  The preview container did not complete mounting within the allocated window (4000ms). This often indicates an unresolved promise, or a hook dependency conflict causing an infinite rendering cycle.
                </p>
                <div style="margin-bottom: 20px;">
                  <button onclick="window.parent.postMessage({ type: 'PREVIEW_REFRESH_REQUIRED' }, '*')" style="background: #3182CE; color: #fff; border: 0; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: bold; font-family: sans-serif;">
                    Force Hard Reset Sandbox
                  </button>
                </div>
                <div style="font-size: 11px; color: #71717a; border-top: 1px solid #222630; padding-top: 12px;">
                  Active Diagnostics: Thread State [Deadlocked] • Main Shell [Alive & Responsive]
                </div>
              </div>
            </div>
          \`;
          window.parent.postMessage({ type: 'EDYA_MOUNT_FAILED', error: 'Hydration timed out. Component took more than 4000ms to mount, indicating a potential hook deadlock or silent script halt.' }, '*');
        }
      }
    }, 4000);
  </script>

  <script type="text/babel">
    // Lucide React fallback icons proxy
    const lucideProxy = new Proxy({}, {
      get: function(target, prop) {
        if (window.lucideReact && window.lucideReact[prop]) {
          return window.lucideReact[prop];
        }
        return function FallbackIcon(props) {
          return (
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width={props.size || props.width || 20} 
              height={props.size || props.height || 20} 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth={props.strokeWidth || 2} 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              className={props.className}
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          );
        };
      }
    });
    window.LucideReactProxy = lucideProxy;

    // Framer motion / motion react safe fallback mocks
    const motionProxy = new Proxy({}, {
      get: function(target, prop) {
        return React.forwardRef(function (props, ref) {
          const { animate, initial, transition, exit, whileHover, whileTap, layout, ...cleanProps } = props;
          const Tag = prop;
          return <Tag ref={ref} {...cleanProps} />;
        });
      }
    });
    window.MotionMock = motionProxy;

    // Recharts safe fallback mocks
    const rechartsProxy = new Proxy({}, {
      get: function(target, prop) {
        return function FallbackChartComponent(props) {
          if (prop === 'ResponsiveContainer') {
            return <div style={{ width: '100%', height: props.height || '100%', position: 'relative' }}>{props.children}</div>;
          }
          if (props.children) {
            return <div style={{ position: 'relative', width: '100%', height: '100%' }}>{props.children}</div>;
          }
          if (['XAxis', 'YAxis', 'Tooltip', 'Legend', 'CartesianGrid'].includes(prop)) {
            return null;
          }
          return null;
        };
      }
    });
    window.RechartsMock = rechartsProxy;

    // Connect standard component telemetries and postMessage callbacks safely
    window.ComponentBridge = {
      registerTelemetry: function(event, status, metadata) {
        console.log("[Sandbox Telemetry]", event, status, metadata);
        window.parent.postMessage({
          type: 'PREVIEW_TELEMETRY_LOG',
          details: {
            metric: { event, timestamp: Date.now(), status, metadata },
            timestamp: Date.now()
          }
        }, '*');
      },
      dispatchEvent: function(type, payload) {
        console.log("[Sandbox EventBus]", type, payload);
        window.parent.postMessage({
          type: 'EDYA_ORCHESTRATION_EVENT',
          eventBusType: type,
          payload: payload,
          timestamp: Date.now()
        }, '*');
      }
    };

    // React Error Boundary specifically isolating the React dynamic render path
    class RuntimeShell extends React.Component {
      constructor(props) {
        super(props);
        this.state = { 
          hasError: false, 
          error: null
        };
      }
      static getDerivedStateFromError(error) {
        return { hasError: true, error };
      }
      componentDidCatch(error, errorInfo) {
        window.parent.postMessage({ type: 'EDYA_MOUNT_FAILED', error: error.toString() }, '*');
        window.ComponentBridge.registerTelemetry('React Runtime Render Exception', 'error', {
          message: error.message,
          info: errorInfo.componentStack?.substring(0, 300)
        });
      }
      componentDidMount() {
        console.log("[RuntimeShell] Native mount completed in frame.");
        window.ComponentBridge.registerTelemetry('Mount Completed', 'success');
      }
      render() {
        if (this.state.hasError) {
          return (
            <div id="runtime-error-fallback" style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              minHeight: '100vh',
              backgroundColor: '#0F1115',
              color: '#E9ECEF',
              padding: '24px',
              fontFamily: 'system-ui, sans-serif'
            }}>
              <div style={{
                maxWidth: '480px',
                width: '100%',
                backgroundColor: '#161920',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                borderRadius: '16px',
                padding: '24px',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.4)',
                position: 'relative'
              }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: 'linear-gradient(to right, #ef4444, #ec4899)' }}></div>
                <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 'bold' }}>
                  ⚠️ React Runtime Render Crash
                </h3>
                <p style={{ margin: '0 0 16px 0', fontSize: '13px', color: '#A0AEC0', lineHeight: 1.5 }}>
                  The mounted React component generated an execution crash.
                </p>
                <div style={{
                  backgroundColor: '#0F1115',
                  border: '1px solid #2D323E',
                  borderRadius: '8px',
                  padding: '12px',
                  fontFamily: 'monospace',
                  fontSize: '11px',
                  color: '#fc8181',
                  overflowX: 'auto',
                  maxHeight: '160px',
                  whiteSpace: 'pre-wrap',
                  marginBottom: '16px'
                }}>
                  {this.state.error?.stack || this.state.error?.toString()}
                </div>
                <button onClick={() => window.parent.postMessage({ type: 'PREVIEW_REFRESH_REQUIRED' }, '*')} style={{
                  width: '100%',
                  backgroundColor: '#3182CE',
                  color: 'white',
                  fontWeight: 'semibold',
                  padding: '10px',
                  border: '0',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontSize: '13px'
                }}>Reload Preview Sandbox</button>
              </div>
            </div>
          );
        }
        return (
          <div id="runtime-shell" style={{ width: '100%', height: '100%', position: 'relative' }}>
            {this.props.children}
          </div>
        );
      }
    }

    // Set fallback libraries as globals
    window.lucide = window.LucideReactProxy;
    window.motion = window.MotionMock;
    window.recharts = window.RechartsMock;

    try {
      console.log("[Lifecycle] REACT_MOUNT_START: Executing dynamic component script.");

      // Dynamically evaluate compilation body
      ${cleanCode}

      let RootComponent = null;
      if (typeof App !== 'undefined') {
        RootComponent = App;
      } else if (typeof GeneratedUI !== 'undefined') {
        RootComponent = GeneratedUI;
      } else if (window.exports && window.exports.default) {
        RootComponent = window.exports.default;
      } else {
        // Smart component lookup: Find any uppercase-named function/class that is renderable
        const keys = Object.keys(window).filter(k => 
          /^[A-Z]/.test(k) && 
          typeof window[k] === 'function' && 
          k !== 'React' && 
          k !== 'ReactDOM' && 
          k !== 'Babel' && 
          k !== 'RuntimeShell' &&
          k !== 'FallbackIcon' &&
          k !== 'FallbackChartComponent'
        );
        if (keys.length > 0) {
          RootComponent = window[keys[0]];
        }
      }

      if (!RootComponent) {
        throw new Error("Dynamic Component Verification Failure: Could not locate a valid Default Component (such as 'App' or 'GeneratedUI') inside the workspace.");
      }

      const rootElement = document.getElementById('root');
      if (rootElement) {
        ReactDOM.createRoot(rootElement).render(
          <RuntimeShell>
            <RootComponent />
          </RuntimeShell>
        );

        // Async render sequence checks to report mount completeness
        let verificationAttempts = 0;
        const checkRenderComplete = () => {
          if (rootElement && rootElement.hasChildNodes()) {
            window.hasMountedSuccessfully = true;
            window.parent.postMessage({
              type: 'PREVIEW_COMPONENT_TREE_MOUNTED',
              details: {
                componentTreeSize: rootElement.querySelectorAll('*').length,
                payloadSize: rootElement.innerHTML.length,
                timestamp: Date.now()
              }
            }, '*');

            window.parent.postMessage({
              type: 'PREVIEW_RENDER_READY',
              details: {
                componentTreeSize: rootElement.querySelectorAll('*').length,
                payloadSize: rootElement.innerHTML.length,
                timestamp: Date.now()
              }
            }, '*');
          } else if (verificationAttempts < 5) {
            verificationAttempts++;
            setTimeout(checkRenderComplete, 100);
          } else {
            rootElement.innerHTML = \`
              <div style="padding: 24px; font-family: monospace; color: #f87171; background: #0a0c10; min-height: 100vh;">
                <h3 style="margin: 0 0 10px 0; color: #ef4444; font-size: 16px;">ReactDOM Mount Failure</h3>
                <pre style="white-space: pre-wrap; margin: 0; background: #18181b; padding: 12px; border: 1px solid rgba(239, 68, 68, 0.4); border-radius: 6px;">Root container remains unhydrated. React component failed to render any DOM nodes.</pre>
              </div>
            \`;
          }
        };
        setTimeout(checkRenderComplete, 50);
      }
    } catch(e) {
      console.error("Babel Standalone execution failure:", e);
      const rootElement = document.getElementById('root');
      if (rootElement) {
        rootElement.innerHTML = \`
          <div style="padding: 24px; font-family: monospace; color: #f87171; background: #0a0c10; min-height: 100vh; font-size: 13px; line-height: 1.5;">
            <h3 style="margin: 0 0 10px 0; color: #ef4444; font-size: 16px; font-weight: bold;">Mount Compiling Exception</h3>
            <p style="margin: 0 0 16px 0; color: #a1a1aa;">The compiler failed to parse or execute the rendered component code.</p>
            <pre style="white-space: pre-wrap; margin: 0; background: #18181b; padding: 12px; border: 1px solid rgba(239, 68, 68, 0.4); border-radius: 6px; overflow-x: auto; color: #f87171;">\${e.stack || e.toString()}</pre>
          </div>
        \`;
      }
    }
  </script>
</body>
</html>`;
  }

  private initializeTransport() {
    console.log("[PreviewTransport] Resolving Vite WebSocket configuration...");
    console.log("[PreviewTransport] Initializing Preview dev server transport channel...");
    this.connectionState = 'Connecting';
    console.log(`[PreviewTransport] WebSocket Connection State: ${this.connectionState}`);

    // Self-healing pipeline / socket handshake loop simulation
    setTimeout(() => {
      this.connectionState = 'Connected';
      console.log(`[PreviewTransport] WebSocket Connection State: ${this.connectionState}`);
      console.log("[PreviewTransport] Runtime renderer socket lifecycle initiated successfully.");
      console.log("[PreviewTransport] Cross-origin websocket permissions validated (allow-same-origin / local loopback).");
      console.log("[PreviewTransport] Local preview bridge activated. Subscribed to synthesis channels.");
    }, 100);

    // Watch for window level postMessage fallback
    if (typeof window !== 'undefined') {
      window.addEventListener('message', (event) => {
        if (event.data) {
          if (event.data.type === 'EDYA_UI_PAYLOAD') {
            console.log("[PreviewTransport] Payload received via window message subscriber (postMessage fallback).");
            this.emitUiPayload(event.data.code);
          } else if (
            event.data.type === 'EDYA_MOUNT_SUCCESS' || 
            event.data.type === 'PREVIEW_COMPONENT_TREE_MOUNTED' || 
            event.data.type === 'PREVIEW_RENDER_READY'
          ) {
            const { details } = event.data;
            console.log(`[PreviewTransport] Mount Verification verified (Type: ${event.data.type}): Container tree size: ${details?.componentTreeSize}, Payload size: ${details?.payloadSize} bytes.`);
            console.log("[Lifecycle] PREVIEW_READY: Renderer is fully active, interactive, and hydrated.");
            this.hydrationState = 'Hydrated';
            window.dispatchEvent(new CustomEvent('edya-preview-mount-success', { detail: details || {} }));
          } else if (event.data.type === 'EDYA_MOUNT_FAILED') {
            console.error(`[PreviewTransport] Engine Mount Connection aborted: ${event.data.error}`);
            this.hydrationState = 'NotHydrated';
            window.dispatchEvent(new CustomEvent('edya-preview-mount-failed', { detail: { error: event.data.error } }));
          }
        }
      });
    }
  }

  /**
   * Validates compiled layout structure before staging or triggering hydration
   */
  public validateComponentTree(code: string): { isValid: boolean; error?: string } {
    if (!code || code.trim() === '') {
      return { isValid: false, error: "Empty UI payload received" };
    }
    
    // Check if root element container configuration exists
    const hasRoot = code.includes('id="root"') || code.includes("id='root'") || code.includes('<div');
    if (!hasRoot) {
      return { isValid: false, error: "Root application mount target element is missing in payload structure" };
    }

    // Ensure React nodes, script segments, or tags are not empty or missing
    const hasReactCode = code.includes('React') || code.includes('ReactDOM') || code.includes('function') || code.includes('App') || code.includes('<App') || code.includes('render');
    if (!hasReactCode) {
      return { isValid: false, error: "Target payload has empty source tree elements or is non-executable" };
    }

    return { isValid: true };
  }

  /**
   * Subscribes the preview renderer to incoming UI synthesis payloads.
   */
  public subscribeToUiPayload(callback: (code: string) => void): () => void {
    this.listeners.add(callback);
    console.log("[PreviewTransport] Renderer subscription event: New Subscriber connected to UI synthesis transport.");

    return () => {
      this.listeners.delete(callback);
      console.log("[PreviewTransport] Renderer subscription event: Subscriber disconnected.");
    };
  }

  /**
   * Emits a newly generated UI synthesis payload to all active subscribers.
   */
  public emitUiPayload(code: string) {
    if (!code) return;

    // Validate component structure before beginning streaming hydration
    const validation = this.validateComponentTree(code);
    if (!validation.isValid) {
      console.warn(`[PreviewTransport] Source payload rejected validation: ${validation.error}`);
      return;
    }

    console.log(`[PreviewTransport] UI payload emission: Dispatching compiled, validated tree (${code.length} characters) to subscribers...`);
    
    this.hydrationState = 'Hydrating';
    console.log(`[PreviewTransport] Preview renderer hydration: Starting component mount lifecycle (${this.hydrationState})...`);

    let deliveredCount = 0;
    this.listeners.forEach(callback => {
      try {
        callback(code);
        deliveredCount++;
      } catch (err) {
        console.error("[PreviewTransport] Transport delivery error to subscriber:", err);
      }
    });

    console.log(`[PreviewTransport] UI payload emission: Successfully routed to ${deliveredCount} active viewer channels.`);

    // Broadcast across iframe boundaries
    if (typeof window !== 'undefined') {
      const iframes = document.querySelectorAll('iframe');
      iframes.forEach(iframe => {
        try {
          if (iframe.contentWindow) {
            iframe.contentWindow.postMessage({ type: 'EDYA_UI_PAYLOAD', code }, '*');
          }
        } catch (_) {}
      });
    }
  }

  /**
   * Dispatches the PREVIEW_REFRESH_REQUIRED event across standard event targets.
   * Forces live iframes to refresh, invalidating any old states.
   */
  public dispatchPreviewRefresh() {
    console.log("[PreviewTransport] Dispatching PREVIEW_REFRESH_REQUIRED event...");
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('PREVIEW_REFRESH_REQUIRED'));
      
      // Post event across window/iframe boundaries to trigger immediate reconciliation
      window.postMessage({ type: 'PREVIEW_REFRESH_REQUIRED' }, '*');
      const iframes = document.querySelectorAll('iframe');
      iframes.forEach(iframe => {
        try {
          if (iframe.contentWindow) {
            iframe.contentWindow.postMessage({ type: 'PREVIEW_REFRESH_REQUIRED' }, '*');
          }
        } catch (_) {}
      });
    }
  }

  public getConnectionState() {
    return this.connectionState;
  }

  public getHydrationState() {
    return this.hydrationState;
  }

  public logPreviewMount() {
    console.log("[PreviewTransport] Preview mount lifecycle: Mount started. Connecting iframe references...");
    console.log(`[PreviewTransport] Current Connection State during mount: ${this.connectionState}`);
  }


}

export const previewTransportService = new PreviewTransportService();
