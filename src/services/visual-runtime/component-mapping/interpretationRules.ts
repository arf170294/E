/**
 * VISUAL RUNTIME - COMPONENT INTERPRETATION RULES
 * Translates semantic tags and layout labels under the policy layer of design.md.
 */

import { ComponentType } from "../../../types/design";

export class InterpretationRules {
  /**
   * Retrieves interpretation and layout rules for specific component classes
   */
  static getInterpretation(tag: ComponentType): string {
    const rules: Record<ComponentType, string> = {
      sidebar: 'Main navigation router container. Parses list items and supports toggle shortcuts.',
      stats_card: 'KPI micro-charts or key metrics connected to live subscription loops.',
      data_table: 'Tabular spreadsheet view with inline filter actions & row selection state.',
      hero: 'High visibility banner with Display typography headers and central primary button.',
      chart: 'High fidelity SVG interactive charts (pie, bar, line, custom area graphs).',
      form: 'Schema-governed field controls supporting responsive text and button locks.',
      nav: 'Top or navigation row layout containing anchors.',
      header: 'Context top bar indicating paths, workspace options, and notifications dropdowns.',
      footer: 'Bottom metadata frame featuring rights, settings shortcuts, and help guides.',
      card_grid: 'Adaptive grid container sizing from mobile columns to desktop spans.',
      modal: 'Escape key responsive modal card layer for operations confirmations.'
    };

    return rules[tag] || 'Generic sandbox component block.';
  }
}
