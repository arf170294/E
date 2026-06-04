import { SynthesisVariant } from "./types";
import { DesignSchema } from "../../../types/design";

export class DesignVariantSynthesizer {
  /**
   * Generates multiple diverse design variant options for the user to compare.
   */
  static generateVariants(baseSchema: DesignSchema): SynthesisVariant[] {
    return [
      {
        id: 'enterprise',
        name: 'Enterprise Layout Variant',
        description: 'Framed structural grid prioritizing security, scalability, and information architecture controls.',
        layoutDifference: '3-Column Grid + Static Command Left Sidebar',
        runtimeComplexityScore: 42,
        dependencyCount: 5,
        performanceEstimateMs: 140,
        governanceScore: 98,
        accessibilityScore: 92,
        mobileCompatibilityScore: 85,
        designConsistencyScore: 95
      },
      {
        id: 'modern-saas',
        name: 'Modern SaaS Variant',
        description: 'Vibrant, high-contrast visual structures utilizing micro-animations and dynamic workspace layouts.',
        layoutDifference: 'Fluid Bento Grid + Floating Context Bar',
        runtimeComplexityScore: 68,
        dependencyCount: 8,
        performanceEstimateMs: 180,
        governanceScore: 88,
        accessibilityScore: 94,
        mobileCompatibilityScore: 95,
        designConsistencyScore: 90
      },
      {
        id: 'mobile-first',
        name: 'Mobile-First Variant',
        description: 'Compact visual nodes and touch-optimised navigation drawers tailored for small viewport limits.',
        layoutDifference: 'Single-Column Viewport Stack + Gesture Bottom Sheet',
        runtimeComplexityScore: 35,
        dependencyCount: 4,
        performanceEstimateMs: 90,
        governanceScore: 90,
        accessibilityScore: 96,
        mobileCompatibilityScore: 100,
        designConsistencyScore: 92
      },
      {
        id: 'dense-ops',
        name: 'Operational Dense Variant',
        description: 'Maximizes information density with telemetry feeds, compact logs grids, and massive active tables.',
        layoutDifference: 'Multi-Terminal Tiles + Horizontal Split Panes',
        runtimeComplexityScore: 78,
        dependencyCount: 12,
        performanceEstimateMs: 240,
        governanceScore: 92,
        accessibilityScore: 82,
        mobileCompatibilityScore: 60,
        designConsistencyScore: 88
      },
      {
        id: 'minimal-runtime',
        name: 'Minimal Runtime Variant',
        description: 'Zero external dependencies, lightning-fast rendering speeds, and hyper-clean system-level layouts.',
        layoutDifference: 'Centered Canvas Card + Classic Margin Reset',
        runtimeComplexityScore: 12,
        dependencyCount: 2,
        performanceEstimateMs: 40,
        governanceScore: 99,
        accessibilityScore: 98,
        mobileCompatibilityScore: 92,
        designConsistencyScore: 99
      }
    ];
  }

  /**
   * Transforms the baseline design schema to match the requested variant style characteristics.
   */
  static adaptSchemaToVariant(base: DesignSchema, variantId: string): DesignSchema {
    const copy = JSON.parse(JSON.stringify(base)) as DesignSchema;
    
    // Adapt tokens & layout settings based on selection
    if (variantId === 'enterprise') {
      copy.designTokens.radius = "8px";
      copy.designTokens.primaryColor = "#3b82f6"; // Blue
      copy.project = `${base.project} (Enterprise Edition)`;
    } else if (variantId === 'modern-saas') {
      copy.designTokens.radius = "16px";
      copy.designTokens.primaryColor = "#ff007f"; // Vibrant Pink
      copy.project = `${base.project} (SaaS Pro)`;
    } else if (variantId === 'mobile-first') {
      copy.designTokens.radius = "20px";
      copy.designTokens.primaryColor = "#10b981"; // Emerald Green
      copy.project = `${base.project} (Mobile Web)`;
    } else if (variantId === 'dense-ops') {
      copy.designTokens.radius = "4px";
      copy.designTokens.primaryColor = "#a855f7"; // Purple
      copy.project = `${base.project} (Dense Ops Control)`;
    } else if (variantId === 'minimal-runtime') {
      copy.designTokens.radius = "0px";
      copy.designTokens.primaryColor = "#6b7280"; // Cool gray
      copy.project = `${base.project} (Minimal Core)`;
    }

    return copy;
  }
}
