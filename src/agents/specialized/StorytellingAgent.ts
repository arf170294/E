/**
 * EDYA StorytellingAgent
 * Directs emotional sequencing, slides formatting density, narrative pacing, 
 * and structural transition flags across multi-slide documents.
 */

import { WorkspaceArtifact } from '../../types/artifactIntelligence';

export class StorytellingAgentClass {
  public name = "StorytellingAgent";
  public role = "Transition Pacing & Layout Sequence Director";

  /**
   * Adjusts the chronological sequencing and text complexity of dynamic outputs to prevent readability fatigue.
   */
  public optimizeSlideSequencePacing(art: WorkspaceArtifact): WorkspaceArtifact {
    if (art.type === 'presentation' && art.content.slides) {
      art.content.slides.forEach((slide, index) => {
        // Enforce progressive disclosure by organizing longer bullet lists 
        if (slide.points && slide.points.length > 3) {
          slide.points = slide.points.slice(0, 3); // Keeps slides clean and punchy
        }
        
        // Dynamic layouts rotation to stimulate interest
        if (index === 0) {
          slide.layout = 'hero';
        } else if (index === 1) {
          slide.layout = 'big-stat';
        } else if (index === 2) {
          slide.layout = 'split';
        }
      });
    }

    return art;
  }
}

export const StorytellingAgent = new StorytellingAgentClass();
