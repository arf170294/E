import { DesignSchema, DesignComponent, DesignScreen } from "../../../types/design";

export class DesignMergeResolver {
  /**
   * Safe combination of multiple design structures.
   * Merges screens, styling systems and prevents duplicate design component IDs.
   */
  static mergeSchemas(primary: DesignSchema, secondary: DesignSchema): DesignSchema {
    console.log(`[DesignMergeResolver] Safely merging schemas: Primary: ${primary.project} <- Secondary: ${secondary.project}`);
    
    const mergedScreens: DesignScreen[] = [...primary.screens];
    
    secondary.screens.forEach(secScreen => {
      const exists = mergedScreens.find(ps => ps.id === secScreen.id || ps.name === secScreen.name);
      
      if (exists) {
        // Resolve conflicting components within screens by prefixing IDs and merging
        secScreen.components.forEach(secComp => {
          const compExists = exists.components.find(c => c.id === secComp.id);
          if (compExists) {
            const uniqueComp: DesignComponent = {
              ...secComp,
              id: `${secComp.id}-merged-${Math.floor(Math.random() * 900 + 100)}`,
              title: `${secComp.title || secComp.type} (Imported)`
            };
            exists.components.push(uniqueComp);
          } else {
            exists.components.push(secComp);
          }
        });
      } else {
        // Safe screen addition
        mergedScreens.push(secScreen);
      }
    });

    return {
      ...primary,
      screens: mergedScreens,
      project: `${primary.project} + ${secondary.project} Merged Layout`
    };
  }
}
