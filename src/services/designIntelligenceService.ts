import { DesignTokenSet, DesignSource, MultimodalReference } from "../types/designIntelligence";
import { experienceBlueprintService, EngineeringBlueprint } from "./experienceBlueprintService";
import { runtimeService } from "./runtimeService";

// Helper to keep types unified even if we import/export them
export interface DesignIntelligenceSource {
  id: string;
  name: string;
  category: "industry" | "layout" | "motion" | "component_library";
  description: string;
  rules: string[];
  tokens: DesignTokenSet;
  componentsText: string;
  isPreset: boolean;
  score?: number; // contextual match scoring
}

export class DesignIntelligenceService {
  private static instance: DesignIntelligenceService;

  private defaultProfiles = [
    {
      id: "minimal-saas",
      name: "Minimal SaaS",
      description: "Optimised for sleek SaaS portals and light workspaces with generous whitespace, rounded edges, and high-fidelity layouts.",
      sourceIds: ["SaaS-layouts", "motion-library"],
      globalRules: [
        "Maintain elegant, high-contrast layouts favoring off-white backgrounds with subtle gray border structures.",
        "Include soft layout entries and stagger motion transitions gracefully."
      ]
    },
    {
      id: "enterprise-control-plane",
      name: "Enterprise Control Plane",
      description: "Engineered for complex multi-view grids, side sub-navigation columns, audit triggers, and secure validation gates.",
      sourceIds: ["enterprise-ui", "SaaS-layouts"],
      globalRules: [
        "Prioritize dense content displays with clear filter groups and table headings.",
        "Add diagnostic info badges, inline warnings, and comprehensive debug status rails."
      ]
    },
    {
      id: "ai-native-workspace",
      name: "AI-native Workspace",
      description: "Designed for prompt-driven workflows, command panes, instant preview layouts, and collaborative streams.",
      sourceIds: ["motion-library", "SaaS-layouts"],
      globalRules: [
        "Highlight prompt entry centers dynamically using subtle background colors.",
        "Ensure fast feedback with skeleton tables and responsive chat panel widgets."
      ]
    },
    {
      id: "mobile-first-consumer",
      name: "Mobile-first Consumer",
      description: "Handheld-optimised layouts featuring gestural action sheets, large touch buttons, and stacked grids.",
      sourceIds: ["mobile-dashboard-kit", "motion-library"],
      globalRules: [
        "Enforce absolute single-column structures for compact screens.",
        "Place touch targets close to lower view boundaries with quick-action bottom panels."
      ]
    },
    {
      id: "fintech-secure-ui",
      name: "Fintech Secure UI",
      description: "High-contrast visual patterns optimised for secure transactions, audit-ready tables, and ledger grids.",
      sourceIds: ["fintech-ui", "motion-library"],
      globalRules: [
        "Utilize high data-density lists paired with Mono typography for transactional entries.",
        "Color-code balance changes and verified transactions strictly for cognitive safety."
      ]
    }
  ];

  private defaultPresets: DesignIntelligenceSource[] = [
    {
      id: "fintech-ui",
      name: "Fintech Core Visual Patterns",
      category: "industry",
      description: "Highly responsive ledger tables, zero-baseline area charts, transactional lists, and premium balance cards. Optimised for dense, secure financial experiences.",
      isPreset: true,
      rules: [
        "Use space-conscious typography pairings (JetBrains Mono for digits, Inter for categories).",
        "Enforce zero-baseline area charts with soft dual-tone fill colors.",
        "Implement explicit positive/negative state indicator badges (emerald-500 vs rose-500).",
        "Maintain absolute financial ledger density with high contrast tabular borders."
      ],
      tokens: {
        primaryColor: "#4f46e5",
        secondaryColor: "#0f172a",
        accentColor: "#10b981",
        fontSans: "Inter",
        radius: "0.75rem",
        spacing: "1rem",
        shadows: "0 10px 15px -3px rgba(0, 0, 0, 0.1)"
      },
      componentsText: "StatsCard, BalanceGrid, AreaChart, TransactionsTable, SecurityVerificationForm"
    },
    {
      id: "mobile-dashboard-kit",
      name: "Mobile Compact Dashboard Kit",
      category: "layout",
      description: "Designed for compact vertical viewports with floating actions, gesture-inspired bottom drawers, micro-list headers, and touch-target padding structures.",
      isPreset: true,
      rules: [
        "Strictly collapse multi-column split layout patterns on mobile browser widths < 768px.",
        "Maintain touch targets of at least 44px with comfortable padding bounds.",
        "Provide sticky actions at the bottom margin of the screen rather than absolute headers.",
        "Incorporate quick-access navigation tabs aligned closely for easy thumb-triggering."
      ],
      tokens: {
        primaryColor: "#06b6d4",
        secondaryColor: "#171717",
        accentColor: "#f43f5e",
        fontSans: "Inter",
        radius: "1rem",
        spacing: "0.75rem",
        shadows: "0 4px 6px -1px rgba(0, 0, 0, 0.05)"
      },
      componentsText: "BottomNavBar, SlidingDrawer, TouchActionList, SparklineHeader, FloatingCompactAlert"
    },
    {
      id: "SaaS-layouts",
      name: "SaaS Enterprise Layout Patterns",
      category: "layout",
      description: "Clean modern corporate layouts featuring bento grids, sticky side sub-navigations, complex feature rows, and dynamic onboarding forms.",
      isPreset: true,
      rules: [
        "Incorporate generous negative space to minimize layout clutter and balance long-form instructions.",
        "Enforce clean side rails with folding icon steps to manage visual sections gracefully.",
        "Separate system actions from visual exploration grids using borders or distinct background elevations.",
        "Group related metric indicators in cohesive bento-style cards."
      ],
      tokens: {
        primaryColor: "#2563eb",
        secondaryColor: "#1e293b",
        accentColor: "#f59e0b",
        fontSans: "Inter",
        radius: "0.5rem",
        spacing: "1.25rem",
        shadows: "0 1px 3px 0 rgba(0, 0, 0, 0.1)"
      },
      componentsText: "SaaSHeader, BentoGridPattern, SidebarNavigationList, ModernCustomerForm, FeatureHighlightList"
    },
    {
      id: "enterprise-ui",
      name: "Enterprise Data & Grid Systems",
      category: "component_library",
      description: "Heavy-duty visualization modules featuring complex nested folders, multi-facet filtering sidebars, action logging systems, and deep-tree controls.",
      isPreset: true,
      rules: [
        "Group filters in collapsible side components with quick clear indicators.",
        "Add inline warnings near complex operational controls.",
        "Utilize a primary status column in large tables to provide immediate state feedback.",
        "Log secondary operations in a quiet sidebar trace history."
      ],
      tokens: {
        primaryColor: "#0f766e",
        secondaryColor: "#111827",
        accentColor: "#6b7280",
        fontSans: "Inter",
        radius: "0.375rem",
        spacing: "1.5rem",
        shadows: "0 1px 2px 0 rgba(0, 0, 0, 0.05)"
      },
      componentsText: "NestedFolderTree, MultiFilterSidebar, SystemAuditLog, EnterpriseDataTable, ParameterGroupPanel"
    },
    {
      id: "motion-library",
      name: "Micro-Interaction & Motion Rails",
      category: "motion",
      description: "Orchestrated layout transitions, hover state scales, loading skeletons, staggered page entrances, and soft component pulse animation states.",
      isPreset: true,
      rules: [
        "Wrap all standard transition states in motion animations using motion/react helper curves.",
        "Animate new item insertions using standard exit/entry fade scale templates.",
        "Provide direct scale feedback on buttons on hover and press events (e.g. scale-98).",
        "Add dynamic shimmer layout panels as loading state skeletons during runtime fetch operations."
      ],
      tokens: {
        primaryColor: "#ec4899",
        secondaryColor: "#1e1b4b",
        accentColor: "#8b5cf6",
        fontSans: "Inter",
        radius: "1.125rem",
        spacing: "1.1rem",
        shadows: "0 20px 25px -5px rgba(0, 0, 0, 0.1)"
      },
      componentsText: "StaggeredEntranceList, ShimmerSkeleton, AnimatedDialog, PullDownRefreshIndicator, PulseBadge"
    }
  ];

  public static getInstance(): DesignIntelligenceService {
    if (!this.instance) {
      this.instance = new DesignIntelligenceService();
    }
    return this.instance;
  }

  // Get all sources in the Registry (presets + optional custom created ones)
  public getSources(): DesignIntelligenceSource[] {
    const key = "edya_design_intelligence_sources";
    if (typeof window === "undefined" || typeof localStorage === "undefined") {
      return this.defaultPresets;
    }
    try {
      const stored = localStorage.getItem(key);
      const custom = stored ? JSON.parse(stored) : [];
      return [...this.defaultPresets, ...custom];
    } catch {
      return this.defaultPresets;
    }
  }

  // Add custom design source to the registry
  public addCustomSource(source: Omit<DesignIntelligenceSource, "isPreset">): DesignIntelligenceSource {
    const key = "edya_design_intelligence_sources";
    const sources = this.getSources().filter(s => !s.isPreset);
    const newSource: DesignIntelligenceSource = {
      ...source,
      isPreset: false
    };
    sources.push(newSource);
    if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
      localStorage.setItem(key, JSON.stringify(sources));
    }
    return newSource;
  }

  // Reset custom registry sources
  public clearCustomSources(): void {
    const key = "edya_design_intelligence_sources";
    if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
      localStorage.removeItem(key);
    }
  }

  // Get selected design source IDs for a project
  public getSelectedSourceIds(projectId: string | null): string[] {
    const key = `edya_project_selected_design_sources_${projectId || "global"}`;
    if (typeof window === "undefined" || typeof localStorage === "undefined") {
      return ["fintech-ui", "motion-library"]; // default selection
    }
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : ["fintech-ui", "motion-library"];
    } catch {
      return ["fintech-ui", "motion-library"];
    }
  }

  // Select an array of sources for a project
  public setSelectedSourceIds(projectId: string | null, ids: string[]): void {
    const key = `edya_project_selected_design_sources_${projectId || "global"}`;
    if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
      localStorage.setItem(key, JSON.stringify(ids));
    }
  }

  // Get active selected design source entities
  public getActiveSources(projectId: string | null): DesignIntelligenceSource[] {
    const selectedIds = this.getSelectedSourceIds(projectId);
    const all = this.getSources();
    return all.filter(s => selectedIds.includes(s.id));
  }

  // Unified visual/design references - screenshot links, Figma wireframes assets
  public getMultimodalReferences(projectId: string | null): MultimodalReference[] {
    const key = `edya_project_design_multimodal_refs_${projectId || "global"}`;
    if (typeof window === "undefined" || typeof localStorage === "undefined") {
      return [];
    }
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  public addMultimodalReference(projectId: string | null, ref: Omit<MultimodalReference, "id">): MultimodalReference {
    const key = `edya_project_design_multimodal_refs_${projectId || "global"}`;
    const refs = this.getMultimodalReferences(projectId);
    const newRef: MultimodalReference = {
      ...ref,
      id: `ref-${Date.now()}-${Math.floor(Math.random() * 1000)}`
    };
    refs.push(newRef);
    if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
      localStorage.setItem(key, JSON.stringify(refs));
    }
    return newRef;
  }

  public deleteMultimodalReference(projectId: string | null, refId: string): void {
    const key = `edya_project_design_multimodal_refs_${projectId || "global"}`;
    const refs = this.getMultimodalReferences(projectId);
    const filtered = refs.filter(r => r.id !== refId);
    if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
      localStorage.setItem(key, JSON.stringify(filtered));
    }
  }

  // Get future ready Design Profiles
  public getProfiles() {
    return this.defaultProfiles;
  }

  /**
   * Scans prompt inputs for contextual triggers to dynamically calculate weights and scores
   * for selected sources, sorting them so the most relevant design system acts as the primary authority.
   */
  public computeContextWeights(prompt: string, sources: DesignIntelligenceSource[]): DesignIntelligenceSource[] {
    const query = prompt.toLowerCase();
    return sources.map(src => {
      let score = 1; // baseline score

      if (src.id === "fintech-ui") {
        if (query.includes("fintech") || query.includes("bank") || query.includes("ledger") || query.includes("money") || query.includes("crypto") || query.includes("balance") || query.includes("payment") || query.includes("transaction")) {
          score += 25;
        }
      }
      if (src.id === "mobile-dashboard-kit") {
        if (query.includes("mobile") || query.includes("compact") || query.includes("phone") || query.includes("touch") || query.includes("handheld") || query.includes("app")) {
          score += 25;
        }
      }
      if (src.id === "SaaS-layouts") {
        if (query.includes("saas") || query.includes("bento") || query.includes("onboarding") || query.includes("workflow") || query.includes("crm")) {
          score += 20;
        }
      }
      if (src.id === "enterprise-ui") {
        if (query.includes("enterprise") || query.includes("heavy") || query.includes("analytics") || query.includes("grid") || query.includes("audit") || query.includes("filter") || query.includes("admin")) {
          score += 22;
        }
      }
      if (src.id === "motion-library") {
        if (query.includes("motion") || query.includes("animation") || query.includes("transition") || query.includes("smooth") || query.includes("shimmer") || query.includes("skeleton") || query.includes("fade")) {
          score += 18;
        }
      }

      return {
        ...src,
        score
      };
    }).sort((a, b) => (b.score || 0) - (a.score || 0));
  }

  /**
   * Injects strict style and layout consistency constraints to prevent divergent visual configurations
   */
  public getDesignConsistencyDirectives(activeSources: DesignIntelligenceSource[]): string {
    if (activeSources.length === 0) return "";
    const primary = activeSources[0];

    return `=== CRITICAL DESIGN CONSISTENCY ENFORCEMENT DIRECTIVES ===
1. PRIMARY AUTHORITY: The highest weighted context is [${primary.name}]. Its layout padding/spacing coordinates (${primary.tokens.spacing}), border roundedness (${primary.tokens.radius}), and structural guidelines MUST be strictly respected over other selected layers to prevent design collision.
2. SYSTEM ANTI-CHAOS: Never mix opposing visual principles. Support stable grid definitions using clear separation borders and unified layouts.
3. ABSOLUTE DARK MODE COMPLIANCE: Exclusively use dark-mode CSS variables from src/index.css (e.g. var(--color-bg-primary), var(--color-border-dim)) instead of hardcoded hex values to guarantee workspace uniformity.
4. CONTROLLED ANIMATIONS: Wrap items gracefully using standard motions; avoid excessive or divergent scales.
==========================================================`;
  }

  /**
   * DESIGN INTELLIGENCE PHASE Execution Flow
   * Involves selecting patterns, analyzing requirements, inferring UX rules, layout strategies
   * BEFORE the actual code implementation begins.
   * Generates / Refines the authoritative Engineering Blueprint.
   */
  public async executeDesignIntelligencePhase(
    prompt: string,
    projectId: string | null
  ): Promise<{
    blueprintUpdate: Partial<EngineeringBlueprint>;
    reasoning: string;
  }> {
    const rawActiveSources = this.getActiveSources(projectId);
    // Dynamically prioritize weight matching
    const activeSources = this.computeContextWeights(prompt, rawActiveSources);
    const activeRefs = this.getMultimodalReferences(projectId);

    // Build context blocks from weighted sources
    const selectedSourcesContext = activeSources.map((s, idx) => {
      return `[DESIGN INT_SOURCE (Match Priority #${idx + 1}): ${s.name} (Weight Score: ${s.score || 1})]
Category: ${s.category}
Description: ${s.description}
Design tokens: Font: ${s.tokens.fontSans}, Radius: ${s.tokens.radius}, Spacing: ${s.tokens.spacing}
Recommended Rules:
${s.rules.map(r => ` - ${r}`).join("\n")}
UI Components schema: ${s.componentsText}`;
    }).join("\n\n");

    const visualRefsContext = activeRefs.length > 0
      ? `Active Visual References:\n` + activeRefs.map(rf => `- Type: ${rf.type}, Name: ${rf.name}, Value: ${rf.url || "(Upload/Base64)"}`).join("\n")
      : "No extra physical uploaded mockup assets present yet.";

    const consistencyDirectives = this.getDesignConsistencyDirectives(activeSources);

    const sysInstruct = `You are a Principal AI Product Architect. You perform the authoritative DESIGN INTELLIGENCE PHASE before coding begins.
Your task is to analyse the user's software prompt and combine it with active Design Intelligence Sources and visual inputs.
You must infer:
1. UX Direction & Grid Style
2. Layout Strategy & Viewport alignment
3. Structural component design contracts
4. Interactive behaviors and error thresholds
5. Visual consistency and token overrides.

${consistencyDirectives}

You must output a dual-layered feedback JSON:
1. An "architecturalReasoning" text summarizing your UX design strategy and how you reconciled multiple active design templates consistent with the prioritized source weights.
2. An "engineeringBlueprint" fields matching these exact keys:
   - productVision: Summary of the purpose, capabilities, target workspace modules.
   - uxDirection: Layout properties, bento sizing, floating drawers, spacing coordinates, responsive touch padding.
   - runtimeBehaviour: Interactive dynamics, network debounce guidelines, tab behaviors, skeletal structures.
   - componentContracts: Contract list of UI component types, their props parameters, data flows.
   - architectureConstraints: Strict specifications (no multi-agent splits, relative-only paths, full dark mode variables).
   
Return ONLY a valid JSON object. No Markdown headers outside JSON block, no surrounding conversational text.`;

    const userInstructions = `[USER PROMPT]
${prompt}

[ACTIVE PRIORITIZED DESIGN INT_SOURCES CONTEXT]
${selectedSourcesContext}

[VISUAL AND MOCKUP REFERENCES]
${visualRefsContext}

Please execute design intelligence analysis and return the generated Engineering Blueprint state.`;

    const messages = [
      { role: "sys", text: sysInstruct },
      { role: "user", text: userInstructions }
    ];

    const context = {
      runtime: {
        id: "nvidia-default",
        name: "Enterprise NIM Llama Engine",
        type: "NVIDIA NIM",
        endpointUrl: ""
      } as any,
      model: {
        id: "meta/llama-3.1-70b-instruct",
        name: "Llama 3.1 70B (NIM)",
        type: "NVIDIA NIM"
      } as any
    };

    try {
      const response = await runtimeService.simpleExecute(messages as any, context);
      
      // Clean possible response markdown wrap
      let cleaned = response.trim();
      if (cleaned.startsWith("```json")) {
        cleaned = cleaned.replace(/^```json\n?/, "");
      }
      if (cleaned.endsWith("```")) {
        cleaned = cleaned.replace(/\n?```$/, "");
      }
      
      const parsed = JSON.parse(cleaned);
      
      const blueprintUpdate: Partial<EngineeringBlueprint> = {
        productVision: parsed.engineeringBlueprint?.productVision || parsed.blueprintUpdate?.productVision || "",
        uxDirection: parsed.engineeringBlueprint?.uxDirection || parsed.blueprintUpdate?.uxDirection || "",
        runtimeBehaviour: parsed.engineeringBlueprint?.runtimeBehaviour || parsed.blueprintUpdate?.runtimeBehaviour || "",
        componentContracts: parsed.engineeringBlueprint?.componentContracts || parsed.blueprintUpdate?.componentContracts || "",
        architectureConstraints: parsed.engineeringBlueprint?.architectureConstraints || parsed.blueprintUpdate?.architectureConstraints || ""
      };

      const reasoning = parsed.architecturalReasoning || parsed.reasoning || "Design context orchestrated and active.";

      return { blueprintUpdate, reasoning };
    } catch (e) {
      console.error("[DesignIntelligenceService] Fallback trigger activated:", e);
      // Construct an intelligent fallback response offline
      const layoutChoice = activeSources.some(s => s.id === "mobile-dashboard-kit") ? "Mobile Compact Dashboard Stack" : "Standard Bento Workspace Grid";
      const fontChoice = activeSources[0]?.tokens.fontSans || "Inter";
      
      return {
        blueprintUpdate: {
          productVision: `Optimized implementation of "${prompt}" backed by ${activeSources.map(s => s.name).join(", ")}.`,
          uxDirection: `Layout: ${layoutChoice}. Font: ${fontChoice}. Margin spacing: ${activeSources[0]?.tokens.spacing || "16px"}. Full dark mode supported naturally with theme variables.`,
          runtimeBehaviour: `Optimized animation loading screens, dynamic skeleton arrays, 300ms input debounce systems.`,
          componentContracts: `Main elements to spawn: Header, DashboardGrid, ListPanel, StateDetailDrawer.`,
          architectureConstraints: `Exclusively use utility classes referencing CSS variables in index.css. No individual layout custom styles.`
        },
        reasoning: `AI-native design inferences successfully established offline. Applied rules and design tokens for presets: ${activeSources.map(s => s.id).join(", ")}.`
      };
    }
  }
}

export const designIntelligenceService = DesignIntelligenceService.getInstance();
