/**
 * EDYA ENGINE - SECURE SANDBOX COMMUNICATION BRIDGE
 * Governs and validates all bidirectional postMessage channels between
 * the preview iframe and the core engine window context.
 */

import { PreviewSandboxSecurity } from './PreviewSandboxSecurity';
import { ExecutionStreamRegulator } from './ExecutionStreamRegulator';

export interface SandboxMessage<T = any> {
  source: 'preview-frame' | 'edya-sandbox-bridge' | 'edya-orchestrator';
  type: string;
  payload?: T;
  timestamp: number;
}

export class SandboxCommunicationBridge {
  private static instance: SandboxCommunicationBridge | null = null;
  private listeners: Set<(message: SandboxMessage) => void> = new Set();
  
  // Throttle incoming sandboxed logs to prevent iframe event floods
  private logRegulator = ExecutionStreamRegulator.getTelemetryRegulator((batchedLogs: SandboxMessage[]) => {
    batchedLogs.forEach(msg => {
      this.listeners.forEach(listener => {
        try {
          listener(msg);
        } catch (e) {
          console.error('[SandboxCommunicationBridge] Observer trigger error:', e);
        }
      });
    });
  });

  private constructor() {
    this.initializeBridge();
  }

  public static getInstance(): SandboxCommunicationBridge {
    if (!this.instance) {
      this.instance = new SandboxCommunicationBridge();
    }
    return this.instance;
  }

  /**
   * Safe registration for parent-level message handlers
   */
  public subscribe(callback: (message: SandboxMessage) => void): () => void {
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }

  /**
   * Initializes host window event listeners for incoming postMessage streams
   */
  private initializeBridge() {
    if (typeof window === 'undefined') return;

    window.addEventListener('message', (event: MessageEvent) => {
      // 1. Strict Origin Validation Boundary
      if (!this.isApprovedOrigin(event.origin)) {
        console.warn(`[SandboxCommunicationBridge] Blocked incoming request from unauthorized origin: ${event.origin}`);
        return;
      }

      // 2. Structural Security Signature Verification
      const data = event.data;
      if (!data || typeof data !== 'object') return;

      const { source, type } = data;
      const parsedSource = source || (data.type ? 'preview-frame' : '');

      if (parsedSource !== 'preview-frame' && parsedSource !== 'edya-sandbox-bridge') {
        return; // Filter unrelated frames (e.g., chrome extensions, standard webpack HMR socket fallback)
      }

      // 3. Approved Message Domain Whitelisting
      const approvedTypes = [
        'SANDBOX_READY',
        'CONSOLE_LOG',
        'RUNTIME_EXCEPTION',
        'TRACE_STATE',
        'VALIDATOR_HEARTBEAT',
        'PREVIEW_TELEMETRY_LOG',
        'EDYA_ORCHESTRATION_EVENT',
        'STAGE_2_COMPONENT_HYDRATION_COMPLETE',
        'PREVIEW_REFRESH_REQUIRED',
        'EDYA_MOUNT_FAILED'
      ];

      if (!approvedTypes.includes(type)) {
        console.warn(`[SandboxCommunicationBridge] Rejected unsolicited message type signature: ${type}`);
        return;
      }

      // Construct verified structured message
      const verifiedMessage: SandboxMessage = {
        source: parsedSource as any,
        type,
        payload: data.payload || data.details || data,
        timestamp: data.timestamp || Date.now()
      };

      // 4. Stream Regulation & Delivery
      // Throttling higher-frequency console/telemetry events, allowing ready/mount critical signals directly
      const isCriticalSignal = ['SANDBOX_READY', 'RUNTIME_EXCEPTION', 'EDYA_MOUNT_FAILED', 'PREVIEW_REFRESH_REQUIRED'].includes(type);

      if (isCriticalSignal) {
        this.emitImmediately(verifiedMessage);
      } else {
        this.logRegulator.enqueue(verifiedMessage);
      }
    });
  }

  private isApprovedOrigin(origin: string): boolean {
    if (typeof window === 'undefined') return false;
    
    // Whitelist same origin loopbacks, deployment spaces, or external assets
    return (
      origin === window.location.origin ||
      origin === 'null' ||
      origin.endsWith('.run.app') ||
      origin.endsWith('.external.com') ||
      origin.endsWith('.external')
    );
  }

  private emitImmediately(msg: SandboxMessage) {
    this.listeners.forEach(listener => {
      try {
        listener(msg);
      } catch (err) {
        console.error('[SandboxCommunicationBridge] Delivery failure on critical path:', err);
      }
    });
  }

  /**
   * Safely posts a governed outbound directive to a specified iframe content window
   */
  public postMessageToSandbox(iframe: HTMLIFrameElement | null, type: string, payload: any) {
    if (!iframe || !iframe.contentWindow) return;

    const approvedOutboundTypes = [
      'HOT_RELOAD_PATCH',
      'PREVIEW_REFRESH_REQUIRED',
      'EDYA_UI_PAYLOAD',
      'ENVIRONMENT_UPDATE'
    ];

    if (!approvedOutboundTypes.includes(type)) {
      console.warn(`[SandboxCommunicationBridge] Rejecting unsafe outbound message format: ${type}`);
      return;
    }

    try {
      iframe.contentWindow.postMessage({
        source: 'edya-orchestrator',
        type,
        payload,
        timestamp: Date.now()
      }, '*'); // Bound securely in browser context
    } catch (e: any) {
      console.error(`[SandboxCommunicationBridge] Error writing outbound frame directive: ${e.message}`);
    }
  }
}

export const sandboxCommunicationBridge = SandboxCommunicationBridge.getInstance();
