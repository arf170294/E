import { DesignSchema, DesignComponent } from "../../types/design";

export class DesignMapper {
  /**
   * Maps a Design Schema into context for the Code Generation Agent.
   * This ensures the Code Agent respects the Visual Runtime layout and tokens.
   */
  static generateComponentMappingContext(schema: DesignSchema): string {
    const screensDesc = schema.screens.map(s => {
      const componentTypes = s.components.map(c => c.type).join(', ');
      return `- Screen: ${s.name} (${s.layout} layout). Components: ${componentTypes}`;
    }).join('\n');

    return `
DESIGN ENGINE CONSTRAINTS:
The following design system MUST be implemented:
- Project: ${schema.project}
- Description: ${schema.description}
- Primary Color: ${schema.designTokens.primaryColor}
- Font Sans: ${schema.designTokens.fontSans}
- Radius: ${schema.designTokens.radius}
- Spacing: ${schema.designTokens.spacing}

LAYOUT ARCHITECTURE:
${screensDesc}

NAVIGATION:
- Type: ${schema.navigation.type}
- Items: ${schema.navigation.items.map(i => i.label).join(', ')}

Strictly adhere to these tokens and architectural patterns using Tailwind and Shadcn.
`;
  }

  static getComponentImplementationHint(component: DesignComponent): string {
    // Map abstract design components to actual implementation strategies
    switch (component.type) {
      case 'stats_card':
        return "Use a Card with a Lucide icon, large numeric value, and percentage change indicator.";
      case 'chart':
        return `Use Recharts to render a ${component.props?.chartType || 'Area'} chart with zero-baseline and smoothed lines.`;
      case 'data_table':
        return "Use Shadcn Table with sorting, filtering, and professional typography.";
      default:
        return "Standard clean component implementation.";
    }
  }
}
