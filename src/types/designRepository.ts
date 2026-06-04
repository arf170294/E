/**
 * EDYA FRONTEND DESIGN REPOSITORY INTEGRATION SYSTEM
 * Declarative TypeScript definitions for design system repositories,
 * telemetry indicators, blending maps, and rollbacks.
 */

import { DesignTokenSet } from "./design";

export interface DesignRepository {
  id: string;
  url: string;
  name: string;
  branch: string;
  filePath: string;
  isActive: boolean;
  priorityLevel: 'primary' | 'fallback' | 'workspace_override';
  tokens: DesignTokenSet;
  philosophy: string[];
  motionRules: {
    transitionType: string;
    durationMs: number;
    easingCurve: string;
  };
  componentsText: string;
  compatibilityScore: number;
  compatibilityReport: DesignCompatibilityReport;
  versionCount: number;
  commitHash: string;
  lastSyncTime: string;
}

export interface DesignCompatibilityReport {
  responsiveIndex: number; // 0-100
  accessibilityIndex: number; // 0-100
  cpuSafetyIndex: number; // 0-100
  iframeIndex: number; // 0-100
  motionDensity: 'calm' | 'fluid' | 'aggressive';
  layoutConflicts: string[];
  warnings: string[];
}

export interface BlendingWeight {
  repoId: string;
  tokenWeight: number; // 0-1
  spacingWeight: number; // 0-1
  motionWeight: number; // 0-1
}

export interface DesignSystemCheckpoint {
  id: string;
  repoId: string;
  versionNumber: number;
  timestamp: string;
  author: string;
  tokensSnapshot: DesignTokenSet;
  summary: string;
}

export interface BlendingPreset {
  id: string;
  name: string;
  description: string;
  weights: BlendingWeight[];
  isActive: boolean;
}
