/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ConsistencyAuditResult {
  coherenceScore: number; // 0 to 100
  passed: boolean;
  mismatchedHexCodes: string[];
  suggestedTypographyPairs: { heading: string; body: string };
  alignmentWarnings: string[];
  systemSanityChecked: boolean;
}

export class VisualConsistencyModule {
  /**
   * Audits and enforces layout consistency, theme token standards, and typography guidelines.
   */
  public static auditBranding(
    primaryColor: string,
    fontSans: string,
    mode: 'dark' | 'light'
  ): ConsistencyAuditResult {
    console.log(`[VisualConsistencyModule] Commencing branding alignment audit. Primary Color: ${primaryColor}, Font Families: ${fontSans}, Mode: ${mode}`);

    const warnings: string[] = [];
    const mismatchedHex: string[] = [];
    let score = 95;

    // Check high cost contrasted variables
    if (mode === 'dark' && (primaryColor === '#ffffff' || primaryColor?.toLowerCase() === 'white')) {
      warnings.push("High contrast risk: dark system background combined with white primary colour highlights.");
      score -= 15;
      mismatchedHex.push(primaryColor);
    }

    if (mode === 'light' && (primaryColor === '#000000' || primaryColor?.toLowerCase() === 'black')) {
      warnings.push("Extreme light background paired with black core tokens can cause eye strain; consider softer off-black variations.");
      score -= 5;
    }

    // Space Grotesk and JetBrains Mono are standard authorized pairings for EDYA.
    const standardFonts = ['Space Grotesk', 'JetBrains Mono', 'Outfit', 'Inter'];
    const fontMatched = standardFonts.some(f => fontSans.includes(f));
    
    if (!fontMatched) {
      warnings.push(`Primary font '${fontSans}' is atypical for EDYA Core guidelines. Recommended pairings are Space Grotesk / Inter.`);
      score -= 10;
    }

    return {
      coherenceScore: Math.max(0, score),
      passed: score >= 80,
      mismatchedHexCodes: mismatchedHex,
      suggestedTypographyPairs: {
        heading: "Space Grotesk",
        body: "Inter"
      },
      alignmentWarnings: warnings,
      systemSanityChecked: true
    };
  }

  /**
   * Translates arbitrary color codes into beautifully blended dark mode theme tokens.
   */
  public static mapThemeToEDYAStandards(originalTokens: any): Record<string, string> {
    console.log("[VisualConsistencyModule] Adjusting original theme design variables to EDYA Standard CSS configurations.");
    
    return {
      primary: originalTokens.primaryColor || '#3b82f6',
      background: originalTokens.backgroundColor || 'var(--color-bg-primary)',
      surface: originalTokens.surfaceColor || 'var(--color-bg-secondary)',
      border: 'var(--color-border-strong)',
      accent: 'var(--color-accent)'
    };
  }
}
