/**
 * FUTURE-PROOF DESIGN CONFIGURATION LAYER
 * Coordinates and parses dynamic reconstruction tokens, interpretation policies,
 * and sandbox directory constraints from the Design Engine.
 */

export const RUNTIME_DESIGN_MD_CONTENT = `# EDYA Design Engine Configuration System (\`design.md\`)

This markdown functions as the modular configuration, generation policy, and validation layer for the **Design Agent** in AI Workforce, extending its visual reconstruction abilities.

---

## 1. RECONSTRUCTION CONFIGURATION
The Design Agent visual reconstruction and full-application synthesis pipeline works in sequential, highly orchestrated phases:

- **Phase 1: Upload (Ingress)**
  - Source multi-asset files (PNG, JPG, PDF, SVG schemas).
  - Track asset metadata (dimensions, density, device target matching).
- **Phase 2: Analyse (UI & Spatial Layout)**
  - Calculate design grid dimensions and negative space ratios.
  - Establish boundary boxes and general visual structure.
- **Phase 3: Detect Components (Classification)**
  - Scan bounding boxes against component libraries.
  - Classify components (e.g., Stats, Tables, Charts, Navigation).
- **Phase 4: Generate Runtime Tree**
  - Convert classified components to standard runtime nodes (\`DesignComponent\`).
  - Synthesize parent-child structures into a logical layout mapping.
- **Phase 5: Generate DesignSchema**
  - Compile design token variables, custom color constraints, and layouts into standard schemas.
- **Phase 6: Generate Application Blueprint**
  - Synthesize comprehensive physical file structures and behavioral mock boundaries.
- **Phase 7: Orchestrate Workforce Agents**
  - Delegate code generation tasks to specialist Frontend, Backend, Database, Workflow, QA, Governance, and DevOps agents.
- **Phase 8: Generate Components**
  - Create react-based high-fidelity TSX files for individual UI layouts under Tailwind guidelines.
- **Phase 9: Generate Routing**
  - Create standard path-router definitions connecting all screens and sidebars.
- **Phase 10: Generate Services**
  - Create helper service layers to fetch, filter, or process layout statistics.
- **Phase 11: Generate State Architecture**
  - Create robust state stores managing current views and data tables.
- **Phase 12: Generate APIs**
  - Scaffold client-side API connectors with mock backend hooks.
- **Phase 13: Generate Runtime Config**
  - Emit dynamic runtime specifications matching provider policies and isolated paths.
- **Phase 14: Sandbox Compile**
  - Perform compilation test checks inside isolated folders to verify error-free execution.
- **Phase 15: Runtime Validation**
  - Verify routes compile, dependencies resolve, isolation guards hold, and forbidden imports are blocked.
- **Phase 16: Human Approval**
  - Lock deployment pipeline pending explicit permission, role checking, and user confirmation.
- **Phase 17: Workspace Deployment**
  - Release compiled visual application packages into the active workspace, register into the runtime registry, and send audits.

---

## 2. GENERATION POLICY LAYER
- **Isolation Boundaries**: Under no circumstances should runtime code generation directly alter code outside designated paths. All generated outputs live within:
  - \`sandbox/generated/\`
  - \`runtime/generated/\`
- **Dependency Guardrails**: No direct imports of unvalidated external frameworks or absolute file pathways.
- **Precedence**: Primary **EDYA Hub** oversight takes precedence. This policy layer is a modular sub-agent to aid visual creation only.

---

## 3. COMPONENT INTERPRETATION RULES
- **Sidebar Navigation**:
  - Class: \`sidebar\`
  - Interpretation: Root path router container. Must parse child navigation items.
- **Stats Card**:
  - Class: \`stats_card\`
  - Interpretation: Isolated metric indicators, bound to asynchronously cached numerical feeds.
- **Data Table**:
  - Class: \`data_table\` | \`table\`
  - Interpretation: Tabular rows representing structured audit logs or transaction queries.
- **Hero Banner**:
  - Class: \`hero\`
  - Interpretation: Display headings, styled using high-contrast branding, custom CTA buttons.
- **Chart Visualiser**:
  - Class: \`chart\`
  - Interpretation: Modular canvas rendering responsive SVG graphs (Fidelity: high).

---

## 4. DESIGN TOKEN GUIDANCE
Our visual guidelines align with these token presets:
- **Typography Pairing**:
  - **Sans/UI**: \`var(--font-sans, "Inter")\` for rich grid controls and text readability.
  - **Display**: \`var(--font-display, "Space Grotesk")\` for headers and tech accents.
  - **Mono**: \`var(--font-mono, "JetBrains Mono")\` for logging logs, coordinates, and codes.
- **Styling Tokens**:
  - **Primary Accent**: \`#a855f7\` (Purple / Velvet Indigo)
  - **Margins & Spacing**: \`var(--spacing-md, 1rem)\`, \`var(--spacing-lg, 1.5rem)\`
  - **Rounded Corners**: \`var(--radius-xl, 12px)\`, \`var(--radius-2xl, 16px)\`
  - **Borders**: Thin, high-density line margins (\`border-[var(--color-border-dim)]\`).

---

## 5. RUNTIME SYNTHESIS CONFIGURATION
- **Stitching Logic**: Assemble code modules incrementally while matching defined target states in design tokens.
- **Governance Hook**: Code emission triggers event handlers to submit structural logs to the **Runtime Governance Controller** in EDYA Hub.
`;

export interface DesignConfig {
  phases: string[];
  tokens: {
    fontSans: string;
    fontDisplay: string;
    fontMono: string;
    primaryAccent: string;
    spacingMd: string;
    spacingLg: string;
    radiusXl: string;
    radius2xl: string;
    borderColor: string;
  };
  componentMapping: Record<string, string>;
  sandboxPaths: string[];
}

export const defaultDesignConfig: DesignConfig = {
  phases: [
    'Upload',
    'Analyse',
    'Detect Components',
    'Generate Runtime Tree',
    'Generate DesignSchema',
    'Generate Application Blueprint',
    'Orchestrate Workforce Agents',
    'Generate Components',
    'Generate Routing',
    'Generate Services',
    'Generate State Architecture',
    'Generate APIs',
    'Generate Runtime Config',
    'Sandbox Compile',
    'Runtime Validation',
    'Human Approval',
    'Workspace Deployment'
  ],
  tokens: {
    fontSans: 'var(--font-sans, "Inter")',
    fontDisplay: 'var(--font-display, "Space Grotesk")',
    fontMono: 'var(--font-mono, "JetBrains Mono")',
    primaryAccent: '#a855f7',
    spacingMd: 'var(--spacing-md, 1rem)',
    spacingLg: 'var(--spacing-lg, 1.5rem)',
    radiusXl: 'var(--radius-xl, 12px)',
    radius2xl: 'var(--radius-2xl, 16px)',
    borderColor: 'border-[var(--color-border-dim)]'
  },
  componentMapping: {
    'sidebar': 'Root router path container. Supports sidebar links & layout toggle panels.',
    'stats_card': 'Metrics layout cards showing asynchronous numbers and small charts.',
    'data_table': 'Tabular grid displaying logs or transaction schemas.',
    'form': 'Form inputs for interactive data query schemas.',
    'hero': 'Introductory main segment banner with displays.',
    'chart': 'Responsive graphical chart displaying metric logs.'
  },
  sandboxPaths: [
    'sandbox/generated/',
    'runtime/generated/'
  ]
};

export function getRawDesignConfiguration(): string {
  return RUNTIME_DESIGN_MD_CONTENT;
}
