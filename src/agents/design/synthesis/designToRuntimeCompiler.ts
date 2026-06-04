import { DesignSchema } from "../../../types/design";
import { ComponentGenerationEngine, GeneratedComponent } from "./componentGenerationEngine";
import { RoutingGenerationEngine } from "./routingGenerationEngine";

export interface CompiledProjectPayload {
  projectId: string;
  name: string;
  themeStyle: string;
  components: GeneratedComponent[];
  routesCode: string;
  timestamp: number;
}

export class DesignToRuntimeCompiler {
  /**
   * Compiles abstract design representations into clean React + Tailwind source code.
   */
  static compile(schema: DesignSchema): CompiledProjectPayload {
    const projectId = schema.project.toLowerCase().replace(/[^a-z0-9]/g, '-');
    console.log(`[DesignToRuntimeCompiler] Beginning compilation for project: ${schema.project} (${projectId})`);

    const tokens = schema.designTokens;
    const fontSans = tokens.fontSans || 'var(--font-sans, "Inter")';
    const primaryColor = tokens.primaryColor || '#a855f7';
    const radius = tokens.radius || '12px';

    // 1. Compile Theme Style definitions
    const themeStyle = `
      :root {
        --theme-font-sans: ${fontSans};
        --theme-primary-color: ${primaryColor};
        --theme-border-radius: ${radius};
        --theme-shadow: ${tokens.shadows || 'none'};
      }
    `.trim();

    // 2. Compile Individual Components
    const components: GeneratedComponent[] = [];
    for (const screen of schema.screens) {
      for (const component of screen.components) {
        const compiledComp = ComponentGenerationEngine.generateComponent(component, tokens);
        components.push(compiledComp);
      }
    }

    // 3. Compile Navigation & Routing Engine
    const routesCode = RoutingGenerationEngine.generateRouting(schema.screens);

    console.log(`[DesignToRuntimeCompiler] Compiled ${components.length} components & routing for ${schema.project}`);

    return {
      projectId,
      name: schema.project,
      themeStyle,
      components,
      routesCode,
      timestamp: Date.now()
    };
  }
}
