/**
 * VISUAL RUNTIME - RUNTIME DESIGN TOKEN ARCHITECTURE
 * Extracts exact color variables, font families, margins, borders, animated motion parameters,
 * and responsive scale rules. Ensures total style compliance across viewports.
 */

import { DesignTokenSet } from "../../../types/design";
import { DesignConfigManager } from "../../../agents/design/config/designConfigManager";

export interface AnimationRules {
  transitionType: 'spring' | 'tween';
  durationFast: number; // in seconds
  durationNormal: number;
  durationSlow: number;
  damping: number;
  stiffness: number;
  easing: string;
  staggerChildren: number;
}

export interface ResponsiveBreakpoints {
  mobileMax: number; // e.g. 639
  tabletMax: number; // e.g. 1023
  desktopMin: number; // e.g. 1024
  wideMin: number; // e.g. 1280
}

export interface RuntimeDesignTokenArchitecture {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    borderDim: string;
    borderStrong: string;
    canvasBg: string;
    panelBg: string;
  };
  typography: {
    sans: string;
    display: string;
    mono: string;
    baseSize: string;
    headingWeight: string;
  };
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    negativeMarginSpacer: string;
  };
  shadows: {
    none: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
  radius: {
    none: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    full: string;
  };
  animation: AnimationRules;
  breakpoints: ResponsiveBreakpoints;
}

export class TokenExtractor {
  /**
   * Harmonizes custom stylesheet tokens with standard system theme-aware CSS variables
   */
  static extractSystemTokens(customTokens?: Partial<DesignTokenSet>): DesignTokenSet {
    const activeConfig = DesignConfigManager.getActiveConfig().parsedSchema;
    return {
      primaryColor: customTokens?.primaryColor || activeConfig.tokens.primaryAccent,
      secondaryColor: customTokens?.secondaryColor || '#64748b',
      accentColor: customTokens?.accentColor || '#a855f7',
      fontSans: customTokens?.fontSans || activeConfig.tokens.fontSans,
      radius: customTokens?.radius || activeConfig.tokens.radiusXl,
      spacing: customTokens?.spacing || activeConfig.tokens.spacingMd,
      shadows: customTokens?.shadows || 'medium'
    };
  }

  /**
   * Extracts the fully augmented typography, spacing, animation, and responsive design systems code
   */
  static extractDesignTokenArchitecture(customTokens?: Partial<DesignTokenSet>): RuntimeDesignTokenArchitecture {
    const base = this.extractSystemTokens(customTokens);
    
    return {
      colors: {
        primary: base.primaryColor,
        secondary: base.secondaryColor || '#64748b',
        accent: base.accentColor || '#a855f7',
        borderDim: 'var(--color-border-dim, rgba(255,255,255,0.06))',
        borderStrong: 'var(--color-border-strong, rgba(255,255,255,0.12))',
        canvasBg: 'var(--color-bg-primary, #030712)',
        panelBg: 'var(--color-bg-secondary, #111827)'
      },
      typography: {
        sans: base.fontSans,
        display: 'Space Grotesk, sans-serif',
        mono: 'JetBrains Mono, SFMono-Regular, monospace',
        baseSize: '14px',
        headingWeight: '800'
      },
      spacing: {
        xs: '0.25rem',
        sm: '0.5rem',
        md: base.spacing,
        lg: '1.5rem',
        xl: '2rem',
        negativeMarginSpacer: '-1rem'
      },
      shadows: {
        none: 'none',
        sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
      },
      radius: {
        none: '0px',
        sm: '0.125rem',
        md: '0.375rem',
        lg: '0.5rem',
        xl: base.radius,
        full: '9999px'
      },
      animation: {
        transitionType: 'spring',
        durationFast: 0.15,
        durationNormal: 0.3,
        durationSlow: 0.6,
        damping: 24,
        stiffness: 180,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        staggerChildren: 0.05
      },
      breakpoints: {
        mobileMax: 639,
        tabletMax: 1023,
        desktopMin: 1024,
        wideMin: 1280
      }
    };
  }
}
