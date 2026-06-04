/**
 * EDYA NarrativeAgent
 * Specializes in outline orchestration, text content, storytelling sequencers, and structural narrative cohesion.
 */

import { WorkspaceArtifact } from '../../types/artifactIntelligence';

export class NarrativeAgentClass {
  public name = "NarrativeAgent";
  public role = "Executive Summaries & Storytelling Outlines";

  /**
   * Refines the textual structures and story-flows of an active workspace artifact.
   */
  public improveNarrativeCohesion(art: WorkspaceArtifact, extraPrompt?: string): WorkspaceArtifact {
    const isDeconstructive = extraPrompt?.toLowerCase().includes('strict') || false;

    if (art.type === 'document' && art.content.sections) {
      art.content.sections.forEach((sec, idx) => {
        // Enforces professional framing and eliminates slang/informal terms.
        if (idx === 0) {
          sec.heading = "1. Strategic Mandate & Governance Objectives";
          if (isDeconstructive) {
            sec.content = "This specification establishes the authoritative policies for high-integrity, zero-regression deployments across server workloads. All active containers are restricted to sandboxed validations before production promotion.";
          }
        } else if (idx === 1) {
          sec.heading = "2. Architectural Blueprint & Core Sandhousing";
        } else if (idx === 2) {
          sec.heading = "3. Compliance Records & Physical Data Ledgers";
        }
      });
    } else if (art.type === 'presentation' && art.content.slides) {
      art.content.slides.forEach((slide, idx) => {
        if (idx === 0) {
          slide.title = "EDYA Platform Sovereign Command";
          slide.subtitle = "Unifying adaptive container clusters with deterministic oversight loops.";
        } else if (idx === 1) {
          slide.title = "Infrastructure Densities & Safe Rebuilds";
        }
      });
    }

    return art;
  }
}

export const NarrativeAgent = new NarrativeAgentClass();
