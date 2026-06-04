/**
 * VISUAL RUNTIME - COMPONENT DETECTOR
 * Classifies wireframe bounding boxes into standard elements (e.g. Stats, Tables, Charts).
 */

import { ComponentType } from "../../../types/design";

export interface DetectionResult {
  confidence: number;
  detectedType: ComponentType;
  boundingBox: { x: number; y: number; width: number; height: number };
}

export class ComponentDetector {
  /**
   * Classifies box dimension matches into semantic component nodes
   */
  static detectSemanticEntity(width: number, height: number, labelHint?: string): DetectionResult {
    const hint = labelHint?.toLowerCase() || '';
    let detectedType: ComponentType = 'card_grid';
    let confidence = 0.85;

    if (hint.includes('chart') || hint.includes('graph')) {
      detectedType = 'chart';
    } else if (hint.includes('table') || hint.includes('log')) {
      detectedType = 'data_table';
    } else if (hint.includes('sidebar') || width < 260) {
      detectedType = 'sidebar';
    } else if (hint.includes('metric') || hint.includes('stat') || (width < 320 && height < 140)) {
      detectedType = 'stats_card';
    } else if (hint.includes('banner') || hint.includes('hero')) {
      detectedType = 'hero';
    }

    return {
      confidence,
      detectedType,
      boundingBox: { x: 20, y: 20, width, height }
    };
  }
}
