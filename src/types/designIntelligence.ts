import { DesignTokenSet } from "./design";
export type { DesignTokenSet };

export interface DesignIntelligenceProfile {
  id: string;
  name: string;
  description: string;
  sourceIds: string[];
  globalRules: string[];
}

export interface DesignSource {
  id: string;
  name: string;
  category: "industry" | "layout" | "motion" | "component_library";
  description: string;
  rules: string[];
  tokens: DesignTokenSet;
  componentsText: string;
  isPreset: boolean;
  score?: number; // contextual match scoring
}

export interface MultimodalReference {
  id: string;
  type: "screenshot" | "wireframe" | "figma" | "reference_image" | "animation_reference";
  name: string;
  url?: string;
  contentBase64?: string;
}
