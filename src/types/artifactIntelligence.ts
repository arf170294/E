/**
 * EDYA PHASE 4 — ARTIFACT INTELLIGENCE & INTERACTIVE DESIGN SYSTEM TYPES
 */

export type ArtifactType = 'document' | 'spreadsheet' | 'presentation';

export type ArtifactStyleTheme = 'futuristic_minimal' | 'executive_classic' | 'apple_style' | 'cinematic_dark' | 'corporate_clean';

export interface ArtifactStyleMemory {
  workspaceId: string;
  preferredTheme: ArtifactStyleTheme;
  primaryColor: string;
  secondaryColor: string;
  fontHeading: string;
  fontBody: string;
  gridDensity: 'compact' | 'comfortable' | 'spacious';
  vibeSetting: string;
  lastUpdated: number;
}

export interface ArtifactVersion {
  id: string;
  artifactId: string;
  versionNumber: number;
  timestamp: number;
  author: string;
  styleTheme: ArtifactStyleTheme;
  stateSnapshot: any; // Contains structured content for document, spreadsheet, or presentation slide decks
  changeSummary: string;
  isApprovedForExport: boolean;
}

export interface StaleArtifact {
  id: string;
  title: string;
  type: ArtifactType;
  linkedProject: string;
  outdatedReason: 'expired_metrics' | 'outdated_financials' | 'stale_analytics' | 'broken_references';
  originalMetricsSnippet: string;
  suggestedUpdatedSnippet: string;
  lastRunTimestamp: number;
  isApprovedRegen: boolean;
}

export interface CollaborativeAgent {
  id: string;
  name: string;
  role: string;
  status: 'idle' | 'analysing' | 'collaborating' | 'optimising';
  contributionLog: string[];
}

export interface WorkspaceArtifact {
  id: string;
  title: string;
  type: ArtifactType;
  description: string;
  lastEditedBy: string;
  lastEditedAt: number;
  currentTheme: ArtifactStyleTheme;
  versionsCount: number;
  content: {
    // Standard Document representation
    documentTitle?: string;
    sections?: Array<{
      id: string;
      heading: string;
      content: string;
      callout?: string;
      diagramType?: 'flow' | 'bento' | 'none';
    }>;
    // Standard Spreadsheet representation
    sheetTitle?: string;
    kpiCards?: Array<{ heading: string; value: string; trend: string; isPositive: boolean }>;
    tables?: Array<{
      headers: string[];
      rows: Array<Record<string, any>>;
    }>;
    chartType?: 'bar' | 'line' | 'heatmap';
    forecastAvailable?: boolean;
    // Standard Presentation representation
    slides?: Array<{
      id: string;
      title: string;
      subtitle?: string;
      layout: 'hero' | 'grid' | 'split' | 'big-stat';
      points?: string[];
      statValue?: string;
      statLabel?: string;
      workflowAction?: string;
    }>;
  };
}
