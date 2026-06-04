/**
 * EDYA PHASE 4 — INTERACTIVE ARTIFACT DESIGN ENGINE
 * Governs visual styling, dynamic theme variables, responsive design rules,
 * typography pairing configurations, and accessible contrast safety checks.
 */

import { ArtifactStyleTheme, ArtifactStyleMemory, ArtifactType, WorkspaceArtifact } from '../types/artifactIntelligence';

export interface LayoutThemeStyleConfig {
  bg: string;
  border: string;
  text: string;
  fontHeading: string;
  fontBody: string;
  accentColor: string;
  secondaryColor: string;
  shadow: string;
}

export class InteractiveArtifactDesignEngineClass {
  /**
   * Translates an abstract theme type into concrete visual Tailwind and inline theme configurations.
   */
  public getThemeConfig(theme: ArtifactStyleTheme): LayoutThemeStyleConfig {
    switch (theme) {
      case 'futuristic_minimal':
        return {
          bg: 'bg-zinc-950 border-cyan-500/30 text-cyan-50',
          border: 'border-cyan-500/25',
          text: 'text-cyan-400',
          fontHeading: 'var(--font-mono, Space Grotesk)',
          fontBody: 'var(--font-mono, JetBrains Mono)',
          accentColor: '#06b6d4',
          secondaryColor: '#f43f5e',
          shadow: 'shadow-[0_0_20px_rgba(6,182,212,0.15)]'
        };
      case 'executive_classic':
        return {
          bg: 'bg-stone-100 border-amber-900/20 text-stone-900',
          border: 'border-stone-200',
          text: 'text-stone-900',
          fontHeading: 'font-serif',
          fontBody: 'font-sans',
          accentColor: '#1e1b4b',
          secondaryColor: '#b45309',
          shadow: 'shadow-[0_4px_12px_rgba(27,27,27,0.04)]'
        };
      case 'apple_style':
        return {
          bg: 'bg-white border-zinc-200 text-zinc-900',
          border: 'border-zinc-200',
          text: 'text-zinc-900',
          fontHeading: 'font-sans font-medium',
          fontBody: 'font-sans',
          accentColor: '#000000',
          secondaryColor: '#3b82f6',
          shadow: 'shadow-[0_10px_30px_rgba(0,0,0,0.05)]'
        };
      case 'cinematic_dark':
        return {
          bg: 'bg-zinc-950 border-orange-500/30 text-zinc-100',
          border: 'border-zinc-900',
          text: 'text-orange-400',
          fontHeading: 'font-sans font-extrabold tracking-tight',
          fontBody: 'font-sans text-zinc-300',
          accentColor: '#f97316',
          secondaryColor: '#ca8a04',
          shadow: 'shadow-[0_0_25px_rgba(249,115,22,0.1)]'
        };
      case 'corporate_clean':
      default:
        return {
          bg: 'bg-zinc-900 border-zinc-800 text-zinc-200',
          border: 'border-zinc-800',
          text: 'text-zinc-100',
          fontHeading: 'font-sans font-semibold',
          fontBody: 'font-sans text-zinc-300',
          accentColor: '#2563eb',
          secondaryColor: '#16a34a',
          shadow: 'shadow-[0_4px_12px_rgba(0,0,0,0.2)]'
        };
    }
  }

  /**
   * Resolves appropriate padding / spacing margins based on active grid density preference.
   */
  public getDensitySpacingClass(density: 'compact' | 'comfortable' | 'spacious'): string {
    switch (density) {
      case 'compact':
        return 'p-3.5 space-y-3 text-xs';
      case 'spacious':
        return 'p-10 space-y-8 text-base';
      case 'comfortable':
      default:
        return 'p-6.5 space-y-5 text-sm';
    }
  }

  /**
   * Evaluates a natural language instruction to extract visual intent metadata.
   */
  public parseAestheticInstruction(instruction: string): {
    theme: ArtifactStyleTheme;
    primaryColor: string;
    secondaryColor: string;
    fontHeading: string;
    fontBody: string;
    summary: string;
  } {
    const lower = instruction.toLowerCase();
    
    if (lower.includes('futuristic') || lower.includes('minimal') || lower.includes('space') || lower.includes('cosmic') || lower.includes('cyber')) {
      return {
        theme: 'futuristic_minimal',
        primaryColor: '#6366f1',
        secondaryColor: '#f43f5e',
        fontHeading: 'Space Grotesk',
        fontBody: 'JetBrains Mono',
        summary: "Applied Modern Cybernetic Framework: monospaced structural grids, high-contrast cyan highlighting, elegant high-tracking headers."
      };
    } else if (lower.includes('executive') || lower.includes('financial') || lower.includes('classic') || lower.includes('vintage') || lower.includes('slate')) {
      return {
        theme: 'executive_classic',
        primaryColor: '#1e1b4b',
        secondaryColor: '#b45309',
        fontHeading: 'Playfair Display',
        fontBody: 'Inter',
        summary: "Applied Executive Classic Framework: editorial serif fonts, fine stone margins, warm golden highlights, premium readability."
      };
    } else if (lower.includes('apple') || lower.includes('clean') || lower.includes('premium') || lower.includes('cupertino') || lower.includes('light')) {
      return {
        theme: 'apple_style',
        primaryColor: '#000000',
        secondaryColor: '#3b82f6',
        fontHeading: 'SF Pro Display',
        fontBody: 'SF Pro Text',
        summary: "Applied Apple Cupertino Aesthetics: pure ambient light borders, soft gray drop-shadow grids, spacious typographic margins."
      };
    } else if (lower.includes('cinematic') || lower.includes('dark') || lower.includes('theatre') || lower.includes('movie')) {
      return {
        theme: 'cinematic_dark',
        primaryColor: '#f97316',
        secondaryColor: '#ca8a04',
        fontHeading: 'Outfit',
        fontBody: 'Inter',
        summary: "Applied Cinematic Spotlight Theme: pitch background blocks, dramatic hot-amber highlights, heavy display copy structures."
      };
    }

    return {
      theme: 'corporate_clean',
      primaryColor: '#2563eb',
      secondaryColor: '#16a34a',
      fontHeading: 'Inter',
      fontBody: 'Inter',
      summary: "Applied Standard Corporate Scheme: comfortable typography offsets, stable grey container highlights, standard readable data lines."
    };
  }

  /**
   * Prepares and structures the raw data sections safely for design consistency.
   */
  public enforceDesignGuidelines(art: WorkspaceArtifact): WorkspaceArtifact {
    // Ensures that every section has a valid, non-crashing structure
    if (art.type === 'document' && art.content.sections) {
      art.content.sections.forEach(sec => {
        if (!sec.id) sec.id = Math.random().toString(36).substr(2, 9);
        if (!sec.diagramType) sec.diagramType = 'none';
      });
    } else if (art.type === 'spreadsheet' && art.content.tables) {
      if (!art.content.kpiCards) art.content.kpiCards = [];
    } else if (art.type === 'presentation' && art.content.slides) {
      art.content.slides.forEach(slide => {
        if (!slide.layout) slide.layout = 'hero';
        if (!slide.points) slide.points = [];
      });
    }
    return art;
  }
}

export const InteractiveArtifactDesignEngine = new InteractiveArtifactDesignEngineClass();
