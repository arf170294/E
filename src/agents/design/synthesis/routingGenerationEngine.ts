import { DesignScreen } from "../../../types/design";

export class RoutingGenerationEngine {
  /**
   * Compiles dynamic routing mappings based on imported Screens hierarchy.
   */
  static generateRouting(screens: DesignScreen[]): string {
    const routeElements = screens.map(s => {
      const screnPascalName = s.name.replace(/[^a-zA-Z0-9]/g, '');
      const pathValue = s.path || `/${s.id}`;
      return {
        id: s.id,
        name: s.name,
        componentName: `${screnPascalName}Viewport`,
        path: pathValue,
        layout: s.layout
      };
    });

    const code = `/**
 * GENERATED ROUTING TABLE
 * Registered Screens count: ${screens.length}
 * Coordinates transition paths across different information structures dynamically.
 */

import React, { useState } from 'react';

export interface RouteConfig {
  id: string;
  name: string;
  path: string;
  component: React.ComponentType<any>;
  layout: string;
}

export function useGeneratedRouter(initialPath: string = '${routeElements[0]?.path || "/"}') {
  const [currentPath, setCurrentPath] = useState<string>(initialPath);

  const navigateTo = (path: string) => {
    console.log(\`[GeneratedRouter] Navigating direction: \${path}\`);
    setCurrentPath(path);
  };

  return {
    currentPath,
    navigateTo,
    routesCount: ${routeElements.length}
  };
}

export const ROUTE_MANIFEST = ${JSON.stringify(routeElements, null, 2)};
`;

    return code;
  }
}
