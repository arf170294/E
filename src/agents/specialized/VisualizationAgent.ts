/**
 * EDYA VisualizationAgent
 * Specializes in compiling table grid variables, KPI trends, cost charts forecasts,
 * and turning numeric reports into beautiful structural dashboards.
 */

import { WorkspaceArtifact } from '../../types/artifactIntelligence';

export class VisualizationAgentClass {
  public name = "VisualizationAgent";
  public role = "Interactivity, Math, & Chart Design Architect";

  /**
   * Recalculates metrics or adjusts charts representation based on a state content snapshot.
   */
  public ensureInteractiveCalculations(art: WorkspaceArtifact): WorkspaceArtifact {
    if (art.type === 'spreadsheet' && art.content.tables && art.content.kpiCards) {
      const mainTable = art.content.tables[0];
      if (mainTable && mainTable.rows) {
        let totalCost = 0;
        
        mainTable.rows.forEach(row => {
          if (row.cost) {
            // Safe parse numeric value (e.g. "$5,100" -> 5100)
            const cleaned = parseFloat(row.cost.replace(/[$,\s]/g, ''));
            if (!isNaN(cleaned)) {
              totalCost += cleaned;
            }
          }
        });

        // Sync main KPI card
        if (art.content.kpiCards[0]) {
          const original = art.content.kpiCards[0].value;
          const formattedNewCost = `$${totalCost.toLocaleString()} / mo`;
          
          if (totalCost > 0 && original !== formattedNewCost) {
            art.content.kpiCards[0].value = formattedNewCost;
            art.content.kpiCards[0].trend = "Recalculated from active table cells";
          }
        }
      }
    }
    return art;
  }
}

export const VisualizationAgent = new VisualizationAgentClass();
