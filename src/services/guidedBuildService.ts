import { persistenceService } from './persistenceService';
import { coreGovernanceService } from './coreGovernanceService';

export interface ArchitectureMemoryEntry {
  id: string;
  title: string;
  description: string;
  domain: string;
  filePath: string;
  timestamp: number;
}

export interface ScaffoldingState {
  isActive: boolean;
  step: number; // 1: Topic & Scope, 2: Domain & Placement, 3: Persistence & State, 4: Security & API, 5: Review & Scaffold
  featureName: string;
  description: string;
  domain: string;
  routePlacement: string;
  stateMechanism: string;
  persistence: string;
  orchestration: string;
  security: string;
  apiOwnership: string;
}

export interface RefactorState {
  isActive: boolean;
  step: 'idle' | 'analyse' | 'explain' | 'propose' | 'blast_radius' | 'apply' | 'verify' | 'completed';
  targetComponent: string;
  discoveryNotes: string;
  explanation: string;
  proposal: string[];
  blastRadius: { component: string; risk: 'High' | 'Medium' | 'Low'; impact: string }[];
  logs: string[];
  currentProgress: number;
}

export type UniversalUserMode = 'beginner' | 'guided_builder' | 'advanced_eng' | 'internal_dev' | 'arch_admin';

export interface GuidedBuildState {
  guidedBuildModeEnabled: boolean;
  engineeringMode: 'beginner' | 'advanced';
  userMode: UniversalUserMode;
  memories: ArchitectureMemoryEntry[];
}

const DEFAULT_MEMORIES: ArchitectureMemoryEntry[] = [
  {
    id: 'mem-1',
    title: 'Centralized telemetry records registry integration',
    description: 'Avoid custom console logs or file buffers. Standardized on pipeline telemetry observers.',
    domain: 'AI Operations',
    filePath: '/src/services/telemetryService.ts',
    timestamp: Date.now() - 3600000 * 24 * 3
  },
  {
    id: 'mem-2',
    title: 'Model Capability Registry singular routing source',
    description: 'Blocked shadow lists for multi-modal prompts. Connected connector endpoints directly into single authority.',
    domain: 'AI Infrastructure',
    filePath: '/src/services/modelRegistry.ts',
    timestamp: Date.now() - 3600000 * 24 * 5
  }
];

class GuidedBuildService {
  private STORAGE_KEY = 'edya_guided_build_state_v2';
  private MEMORY_KEY = 'edya_guided_build_memories_v2';

  async getSettings(): Promise<GuidedBuildState> {
    const saved = await persistenceService.getUIState<GuidedBuildState>(this.STORAGE_KEY);
    if (saved) {
      if (!saved.userMode) {
        saved.userMode = saved.engineeringMode === 'beginner' ? 'beginner' : 'advanced_eng';
      }
      return saved;
    }

    const initial: GuidedBuildState = {
      guidedBuildModeEnabled: true,
      engineeringMode: 'beginner',
      userMode: 'guided_builder',
      memories: []
    };
    await persistenceService.saveUIState(this.STORAGE_KEY, initial);
    return initial;
  }

  async saveSettings(settings: GuidedBuildState): Promise<void> {
    await persistenceService.saveUIState(this.STORAGE_KEY, settings);
  }

  async getMemories(): Promise<ArchitectureMemoryEntry[]> {
    const saved = await persistenceService.getUIState<ArchitectureMemoryEntry[]>(this.MEMORY_KEY);
    if (saved && saved.length > 0) return saved;

    await persistenceService.saveUIState(this.MEMORY_KEY, DEFAULT_MEMORIES);
    return DEFAULT_MEMORIES;
  }

  async addMemory(entry: Omit<ArchitectureMemoryEntry, 'id' | 'timestamp'>): Promise<ArchitectureMemoryEntry> {
    const memories = await this.getMemories();
    const newEntry: ArchitectureMemoryEntry = {
      ...entry,
      id: `mem-${Date.now()}`,
      timestamp: Date.now()
    };
    memories.unshift(newEntry);
    await persistenceService.saveUIState(this.MEMORY_KEY, memories);
    return newEntry;
  }

  async purgeMemory(id: string): Promise<void> {
    const memories = await this.getMemories();
    const filtered = memories.filter(m => m.id !== id);
    await persistenceService.saveUIState(this.MEMORY_KEY, filtered);
  }

  /**
   * Run real-time heuristics scan on current active file imports/contents
   * and simulate instantly visible live coding governance alerts.
   */
  async scanCodeHeuristics(code: string, filePath: string | null): Promise<{
    hasViolation: boolean;
    ruleId: string;
    title: string;
    description: string;
    recommendation: string;
    severity: 'error' | 'warning' | 'info';
  }[]> {
    const alerts: any[] = [];
    if (!code) return alerts;

    // Rule 9: Custom scheduler warnings
    if (code.match(/setInterval|setTimeout/i) && code.match(/queue|schedule|dispatcher|task/i) && !code.includes('OrchestrationTaskQueue')) {
      alerts.push({
        hasViolation: true,
        ruleId: 'RULE-9',
        title: 'Custom Executor / Loop detected',
        description: 'Creating un-prioritized intervals bypasses the Runtime Intelligence orchestration scheduler.',
        recommendation: 'EDYA recommends refactoring task scheduling into the centralized OrchestrationTaskQueue.',
        severity: 'error'
      });
    }

    // Rule 10: Duplicates
    if (code.match(/class\s+ModelRegistry|class\s+CapabilityRegistry/i)) {
      alerts.push({
        hasViolation: true,
        ruleId: 'RULE-10',
        title: 'Registry Redeclaration Detected',
        description: 'Creating independent model lookups conflicts with the physical modelRegistry system.',
        recommendation: 'Extend the existing ModelCapabilityRegistry mapping inside AI Infrastructure instead.',
        severity: 'error'
      });
    }

    // Rule 5: App.tsx mutations
    if (filePath && filePath.endsWith('App.tsx') && (code.match(/useEffect/i) || code.match(/useState/i)) && code.length > 500) {
      alerts.push({
        hasViolation: true,
        ruleId: 'RULE-5',
        title: 'Root Composition State Bloat',
        description: 'Housing deep core domain state loops inside App.tsx violates lightweight layout isolation.',
        recommendation: 'Defer operational logic to standalone context packages or domain persistence handlers.',
        severity: 'warning'
      });
    }

    // Shadow storage writes
    if (code.match(/localStorage\.setItem|sessionStorage\.setItem/i) && !code.includes('persistenceService')) {
      alerts.push({
        hasViolation: true,
        ruleId: 'RULE-8',
        title: 'Shadow local persistence bypassed',
        description: 'Direct browser storage mutations cause state mismatch and async loop desynchronization.',
        recommendation: 'Delegate standard client reads/writes of keys through persistenceService.',
        severity: 'warning'
      });
    }

    // Navigation and Routing
    if (code.match(/tab|router|link/i) && code.match(/admin|reviewer/i) && !code.includes('static navigation')) {
      alerts.push({
        hasViolation: true,
        ruleId: 'RULE-2',
        title: 'Inline router layout mapping detected',
        description: 'Active tab configurations should adhere to the canonical sidebar schema strictly.',
        recommendation: 'Ensure routes register natively in const lists inside /src/config/constants.ts.',
        severity: 'info'
      });
    }

    return alerts;
  }

  /**
   * Analyzes an architectural user query to provide Mentor Context Guidance checks
   */
  async analyzeIntentForCoaching(text: string): Promise<{
    shouldIntercept: boolean;
    suggestionType: 'ownership' | 'auth' | 'runtime' | 'duplicate' | 'scaffold';
    warningMessage: string;
    advice: string;
    detectedDomain: string;
    recommendedPlacement: string;
  } | null> {
    const normalized = text.toLowerCase();

    // Payments
    if (normalized.includes('payment') || normalized.includes('billing') || normalized.includes('stripe') || normalized.includes('checkout')) {
      return {
        shouldIntercept: true,
        suggestionType: 'ownership',
        warningMessage: 'Payments belong inside the physical Finance Domain.',
        advice: 'EDYA recommends isolating stripe clients and transaction models under a unified /src/services/billingService.ts to preserve strict ledger boundaries.',
        detectedDomain: 'AI Operations & Finance',
        recommendedPlacement: '/src/services/billingService.ts'
      };
    }

    // Auth
    if (normalized.includes('auth') || normalized.includes('login') || normalized.includes('role') || normalized.includes('permission')) {
      return {
        shouldIntercept: true,
        suggestionType: 'auth',
        warningMessage: 'Authentication directly affects governance & RBAC security boundaries.',
        advice: 'EDYA recommends using the core authService.ts providers and extending User contexts instead of standing up sidecar cookie parses.',
        detectedDomain: 'Security Oversight & Governance',
        recommendedPlacement: '/src/services/authService.ts'
      };
    }

    // Custom queue / async / loops
    if (normalized.includes('scheduler') || normalized.includes('interval') || normalized.includes('dispatch') || normalized.includes('background worker')) {
      return {
        shouldIntercept: true,
        suggestionType: 'runtime',
        warningMessage: 'This introduces custom concurrency orchestration behavior.',
        advice: 'All task execution loops must register inside the OrchestrationTaskQueue instance to prevent multi-session drift and starvation.',
        detectedDomain: 'Runtime Intelligence',
        recommendedPlacement: '/src/runtime/orchestration/taskQueue.ts'
      };
    }

    // Registry duplicates
    if (normalized.includes('registry') || normalized.includes('connector list') || normalized.includes('model list')) {
      return {
        shouldIntercept: true,
        suggestionType: 'duplicate',
        warningMessage: 'A similar connector/model provider registry system already exists.',
        advice: 'Instead of making a standalone config file, you should subscribe components to modelRegistry or connectorRegistry databases under AI Infrastructure.',
        detectedDomain: 'AI Infrastructure',
        recommendedPlacement: '/src/services/modelRegistry.ts'
      };
    }

    // Scaffolding a feature check
    if (normalized.includes('create feature') || normalized.includes('scaffold') || normalized.includes('add component') || normalized.includes('new page')) {
      return {
        shouldIntercept: true,
        suggestionType: 'scaffold',
        warningMessage: 'Scaffolding custom logic requires domain placement reviews.',
        advice: 'Would you like to trigger EDYA Safe Feature Scaffolding to automatically structure file paths, state, persistence, and security compliance?',
        detectedDomain: 'Self-Governing Framework',
        recommendedPlacement: '/src/components/*'
      };
    }

    return null;
  }
}

export const guidedBuildService = new GuidedBuildService();
