/**
 * VISUAL RUNTIME - COMPONENT CLASSIFIER
 * Classifies low-level visual wireframes into semantic classifications with interactive bounds.
 */

export interface ClassifiedEntity {
  id: string;
  category: 
    | 'dashboard'
    | 'workspace'
    | 'navigation'
    | 'sidebar'
    | 'card'
    | 'form'
    | 'table'
    | 'chart'
    | 'workflow_section'
    | 'cta_zone'
    | 'modal'
    | 'mobile_navigation';
  accuracy: number;
  interactiveComplexity: 'Low' | 'Medium' | 'High';
  suggestedAction: string;
}

export class ComponentClassifier {
  /**
   * Semantically classifies wireframe elements based on dimensions, text labels, and structural hints
   */
  static classifyComponent(label: string, width: number, height: number): ClassifiedEntity {
    const hint = label.toLowerCase();
    const id = `entity-${Math.random().toString(36).substr(2, 5)}`;
    
    let category: ClassifiedEntity['category'] = 'card';
    let accuracy = 0.88;
    let interactiveComplexity: ClassifiedEntity['interactiveComplexity'] = 'Low';
    let suggestedAction = "Render as static content box with standard typography constraints.";

    // Classify
    if (hint.includes('navigation') || hint.includes('header')) {
      category = 'navigation';
      suggestedAction = "Assemble as responsive header bar with toggleable profile options.";
    } else if (hint.includes('sidebar') || hint.includes('drawer') || width < 260) {
      category = 'sidebar';
      interactiveComplexity = 'Medium';
      suggestedAction = "Compile as double-rail drawer collapse panel linked to main workspace actions.";
    } else if (hint.includes('chart') || hint.includes('graph') || hint.includes('recharts') || hint.includes('line') || hint.includes('bar')) {
      category = 'chart';
      interactiveComplexity = 'High';
      suggestedAction = "Integrate Recharts core chart canvas loaded dynamically with active metrics feed.";
    } else if (hint.includes('table') || hint.includes('log') || hint.includes('grid') || hint.includes('list')) {
      category = 'table';
      interactiveComplexity = 'Medium';
      suggestedAction = "Render searchable data_table list view featuring checkbox-actions and dynamic filtration.";
    } else if (hint.includes('input') || hint.includes('form') || hint.includes('submit') || hint.includes('save') || hint.includes('booking')) {
      category = 'form';
      interactiveComplexity = 'High';
      suggestedAction = "Synthesize interactive input controls bound to central state managers and validate inputs.";
    } else if (hint.includes('cta') || hint.includes('button') || hint.includes('action') || hint.includes('trigger')) {
      category = 'cta_zone';
      interactiveComplexity = 'Medium';
      suggestedAction = "Bind active state triggers or open guided modal workflow overlays on clicks.";
    } else if (hint.includes('modal') || hint.includes('dialog') || hint.includes('popup')) {
      category = 'modal';
      interactiveComplexity = 'High';
      suggestedAction = "Render animated lightbox backdrop sheets managed via state workspace flags.";
    } else if (hint.includes('workflow') || hint.includes('booking_flow') || hint.includes('stage')) {
      category = 'workflow_section';
      interactiveComplexity = 'High';
      suggestedAction = "Establish multi-step workflow container coordinating visual checkpoints and validation states.";
    } else if (hint.includes('mobile_nav') || hint.includes('tab_bar')) {
      category = 'mobile_navigation';
      suggestedAction = "Render sticky bottom primary action bar on narrow screen widths.";
    } else if (hint.includes('dashboard') || hint.includes('portal')) {
      category = 'dashboard';
      interactiveComplexity = 'High';
      suggestedAction = "Coalesce grid cells into responsive telemetry workspace hubs.";
    }

    return {
      id,
      category,
      accuracy,
      interactiveComplexity,
      suggestedAction
    };
  }
}
