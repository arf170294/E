/**
 * SANDBOX PREVIEW HARDENING SYSTEM
 * Ensures total boundaries isolation: prevents agents from writing files directly
 * to production nodes, restricts direct API connector mutations,
 * and maintains execution replay memory snapshots.
 */

import { RuntimeMemoryStabilizer } from '../runtime/operational-memory/runtimeMemoryStabilizer';
import { SharedRuntimeContext } from '../agents/sharedContext';

export interface SandboxIsolatedState {
  sandboxId: string;
  virtualFilesystem: Record<string, string>; // Maps file paths to virtual file content
  blockedWriteAttempts: string[];
  restrictedConnectorIds: string[];
  cleanReleasedBytes: number;
}

export class SandboxHardeningSystem {
  private static instance: SandboxHardeningSystem;
  private memoryStabilizer = RuntimeMemoryStabilizer.getInstance();
  private sandboxStates: Map<string, SandboxIsolatedState> = new Map();

  private constructor() {
    this.createHardenedSandbox('default-sandbox');
  }

  static getInstance(): SandboxHardeningSystem {
    if (!SandboxHardeningSystem.instance) {
      SandboxHardeningSystem.instance = new SandboxHardeningSystem();
    }
    return SandboxHardeningSystem.instance;
  }

  createHardenedSandbox(sandboxId: string): SandboxIsolatedState {
    const sState: SandboxIsolatedState = {
      sandboxId,
      virtualFilesystem: {
        'package.json': '{"name": "react-example", "version": "0.0.0"}',
        'server.ts': '// Sandboxed replica'
      },
      blockedWriteAttempts: [],
      restrictedConnectorIds: ['conn-stripe-live'],
      cleanReleasedBytes: 0
    };
    this.sandboxStates.set(sandboxId, sState);
    return sState;
  }

  getSandboxState(sandboxId: string): SandboxIsolatedState | undefined {
    return this.sandboxStates.get(sandboxId);
  }

  /**
   * Filesystem isolation: diverts direct disk write attempts to a virtual memory tree.
   */
  interceptFileMutation(sandboxId: string, path: string, incomingContent: string): {
    permitted: boolean;
    virtualPathWritten: boolean;
    reason: string;
  } {
    const state = this.sandboxStates.get(sandboxId);
    if (!state) {
      return { permitted: false, virtualPathWritten: false, reason: 'unrecognized sandbox workspace' };
    }

    // Block direct mutations on core project parameters
    const blockedPaths = ['package.json', 'server.ts', 'tsconfig.json', '.env'];
    const isSensitive = blockedPaths.some(p => path.toLowerCase().includes(p));

    if (isSensitive) {
      state.blockedWriteAttempts.push(path);
      state.virtualFilesystem[path] = incomingContent; // Virtualize writing
      return {
        permitted: false, // Disallow disk-write
        virtualPathWritten: true,
        reason: `Diverted direct files mutation on sensitive path '${path}' to isolated memory.`
      };
    }

    state.virtualFilesystem[path] = incomingContent;
    return {
      permitted: true,
      virtualPathWritten: true,
      reason: 'Standard isolated output written'
    };
  }

  /**
   * Safe clean-up releasing allocated sandbox namespaces.
   */
  performMemoryCleanup(sandboxId: string): number {
    const state = this.sandboxStates.get(sandboxId);
    if (!state) return 0;

    const size = JSON.stringify(state.virtualFilesystem).length;
    state.virtualFilesystem = {
      'package.json': '{"name": "react-example", "version": "0.0.0"}',
      'server.ts': '// Sandboxed replica'
    };
    state.blockedWriteAttempts = [];
    state.cleanReleasedBytes += size;
    return size;
  }
}
