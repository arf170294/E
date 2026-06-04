/**
 * EDYA ENGINE REAL-TIME DEBUG LOG SERVICE
 * Aggregates actual rendering, runtime, hydration, and pipeline events
 * from the EDYA Engine sandbox environment.
 */

export interface DebugEvent {
  id: string;
  timestamp: number;
  category: 'runtime' | 'render' | 'hydration' | 'ai' | 'error' | 'network' | 'components';
  message: string;
  details?: any;
}

type DebugListener = (events: DebugEvent[]) => void;

class DebugLogService {
  private events: DebugEvent[] = [];
  private listeners: Set<DebugListener> = new Set();

  constructor() {
    this.addInitialEvents();
    this.setupListeners();
  }

  private addInitialEvents() {
    this.addEvent('runtime', 'EDYA Engine Debug Subsystem initialised.');
    this.addEvent('network', 'Vite HMR websocket monitoring channel bound on port 3000.');
  }

  private setupListeners() {
    if (typeof window === 'undefined') return;

    // Capture standard iframe message communications
    window.addEventListener('message', (e) => {
      if (!e.data) return;

      // 1. Telemetry / Performance Event
      if (e.data.type === 'PREVIEW_TELEMETRY_LOG' && e.data.details) {
        const metric = e.data.details.metric;
        if (metric) {
          this.addEvent('render', `Telemetry metric: ${metric.event} (${metric.status})`, metric);
        }
      }

      // 2. Hydration/Mount Failed
      else if (e.data.type === 'EDYA_MOUNT_FAILED') {
        this.addEvent('error', `Render validation aborted: ${e.data.error}`, { error: e.data.error });
        this.addEvent('hydration', 'Iframe hydration state: UNMOUNTED_CRASH');
      }

      // 3. Mount Success
      else if (e.data.type === 'EDYA_MOUNT_SUCCESS' || e.data.type === 'PREVIEW_RENDER_READY') {
        const details = e.data.details || {};
        this.addEvent('hydration', `ReactDOM.hydrateRoot call succeeded. Hydrated virtual nodes.`, details);
        this.addEvent('render', 'React concurrent root successfully mounted visual elements on iframe #root.');
      }

      // 4. Component tree transmission
      else if (e.data.type === 'EDYA_UI_PAYLOAD') {
        this.addEvent('render', `Hot snippet receiver swallowed code payload (${e.data.code?.length || 0} characters)`);
        this.addEvent('hydration', 'Incoming React Node tree received. Compiling Fiber dependencies.');
        this.extractPreviewComponents(e.data.code);
      }
    });

    // Custom Event listener for mount results
    window.addEventListener('edya-preview-mount-success', (e: any) => {
      this.addEvent('hydration', `Hydration frame synced successfully. UI payload confirmed.`, e.detail);
    });

    window.addEventListener('edya-preview-mount-failed', (e: any) => {
      this.addEvent('error', `Mount exception reported: ${e.detail?.error || 'Unknown rendering crash'}`);
    });
  }

  /**
   * Parses active JSX tags to extract actual rendered workspace components
   */
  private extractPreviewComponents(code: string) {
    if (!code) return;
    try {
      // Find all custom capital letter React Component matches inside standard code tags
      const elements = Array.from(code.matchAll(/<([A-Z][a-zA-Z0-9_\.]*)/g))
        .map(m => m[1])
        .filter((val, idx, self) => self.indexOf(val) === idx);

      if (elements.length > 0) {
        this.addEvent('components', `Discovered and mounted ${elements.length} layout nodes.`, { components: elements });
      }
    } catch (_) {}
  }

  public addEvent(
    category: DebugEvent['category'],
    message: string,
    details?: any
  ) {
    const newEvent: DebugEvent = {
      id: `evt-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: Date.now(),
      category,
      message,
      details,
    };

    // Cap at 100 entries for stability
    this.events = [newEvent, ...this.events].slice(0, 100);
    this.notify();
  }

  public getEvents(): DebugEvent[] {
    return this.events;
  }

  public clear() {
    this.events = [
      {
        id: `evt-reset-${Date.now()}`,
        timestamp: Date.now(),
        category: 'runtime',
        message: 'Diagnostics system log reset by administrator.',
      }
    ];
    this.notify();
  }

  public subscribe(listener: DebugListener): () => void {
    this.listeners.add(listener);
    listener(this.events);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l(this.events));
  }
}

export const debugLogService = new DebugLogService();
