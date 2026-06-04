/**
 * CROSS-PLATFORM EXECUTION PREPARATION
 * Models and registers modular target wrappers allowing deployment pipelines to compile 
 * structured workflow logic toward web, mobile, desktop, voice, edge, or local-first environments.
 */

export type PlatformTargetType = 'web' | 'mobile' | 'desktop' | 'voice' | 'edge' | 'offline';

export interface PlatformConfigSpec {
  id: PlatformTargetType;
  title: string;
  underlyingEngine: string; // e.g. "React DOM Stack", "ReactNative WebView Bridge", "Electron Main IPC Router"
  supportedProtocols: string[];
  latencyCapMs: number;
  unsupportedNodeModules: string[];
}

export class PlatformSupportRegistry {
  private static instance: PlatformSupportRegistry;
  private platforms: PlatformConfigSpec[] = [];

  private constructor() {
    this.bootstrapPlatforms();
  }

  static getInstance(): PlatformSupportRegistry {
    if (!PlatformSupportRegistry.instance) {
      PlatformSupportRegistry.instance = new PlatformSupportRegistry();
    }
    return PlatformSupportRegistry.instance;
  }

  private bootstrapPlatforms() {
    this.platforms = [
      {
        id: 'web',
        title: 'Universal Web Canvas Target',
        underlyingEngine: 'Vite React DOM / Tailwind CSS',
        supportedProtocols: ['HTTP/2', 'WebSockets', 'REST', 'GraphQL'],
        latencyCapMs: 250,
        unsupportedNodeModules: ['fs', 'child_process', 'path']
      },
      {
        id: 'mobile',
        title: 'React Native Wrapper & WebView',
        underlyingEngine: 'Hermes Engine JS / Bridge API',
        supportedProtocols: ['HTTP/2', 'JSON-RPC', 'Secure WebSockets'],
        latencyCapMs: 400,
        unsupportedNodeModules: ['fs', 'child_process', 'd3']
      },
      {
        id: 'desktop',
        title: 'Electron Desktop Sandbox Frame',
        underlyingEngine: 'Chromium Renderer / Node IPC Router',
        supportedProtocols: ['HTTP/2', 'Local IPC', 'File System Direct Access'],
        latencyCapMs: 50,
        unsupportedNodeModules: []
      },
      {
        id: 'voice',
        title: 'Conversational Voice Interface Engine',
        underlyingEngine: 'Dialogflow NLP Intent Mapping Parser',
        supportedProtocols: ['SSML', 'gRPC Web Streams'],
        latencyCapMs: 1200,
        unsupportedNodeModules: ['fs', 'child_process', 'path', 'canvas']
      },
      {
        id: 'edge',
        title: 'V8 Isolate CDN Serverless Workers',
        underlyingEngine: 'Cloudflare Worker Threads',
        supportedProtocols: ['HTTP/3', 'gRPC Sovereign Channels', 'Redis PubSub'],
        latencyCapMs: 30,
        unsupportedNodeModules: ['child_process', 'vm']
      },
      {
        id: 'offline',
        title: 'Local-First Decoupled Database Client',
        underlyingEngine: 'SQLite Native WASM with IndexedDB Sync',
        supportedProtocols: ['Offline Deferred Batching', 'Direct LocalStorage Dump'],
        latencyCapMs: 5,
        unsupportedNodeModules: ['external_api_connectors']
      }
    ];
  }

  getPlatforms(): PlatformConfigSpec[] {
    return this.platforms;
  }

  testPlatformCompatibility(platformId: PlatformTargetType, activeConnectorIds: string[]): { compatible: boolean; issues: string[] } {
    const platform = this.platforms.find(p => p.id === platformId);
    if (!platform) {
      return { compatible: false, issues: ['Target platform unregistered in current system registry.'] };
    }

    const issues: string[] = [];
    if (platformId === 'offline' && activeConnectorIds.some(c => c.includes('stripe') || c.includes('hubspot'))) {
      issues.push(`Local-First Offline database target cannot maintain direct synchronisation with high-latency transaction gateways (Stripe/HubSpot). Sync queues will be deferred until network availability.`);
    }

    if (platformId === 'voice' && activeConnectorIds.length > 2) {
      issues.push(`NLP Voice models are restricted to a maximum of 2 active concurrent connectors to avoid speech conversion bottlenecks.`);
    }

    if (platformId === 'mobile' && activeConnectorIds.some(c => c.includes('pos'))) {
      issues.push(`Physical POS terminal webhook callbacks may require dedicated native socket drivers instead of a standard React Native WebView.`);
    }

    return {
      compatible: issues.length === 0,
      issues
    };
  }
}
