/**
 * EXPERIENCE BLUEPRINT RUNTIME SERVICE
 * Handles persistent storage, project-based inheritance, and prompt generation context.
 */

export interface EngineeringBlueprint {
  productVision: string;
  uxDirection: string;
  runtimeBehaviour: string;
  architectureConstraints: string;
  aiDevelopmentGoals: string;
  componentContracts: string;
  designReferences: string;
  runtimeNotes: string;
}

export interface BlueprintSnapshot {
  id: string;
  version: number;
  createdAt: number;
  createdBy: string;
  blueprint: EngineeringBlueprint;
  changeSummary: string;
  isAiGenerated?: boolean;
}

export interface BlueprintComment {
  id: string;
  authorEmail: string;
  authorName: string;
  text: string;
  createdAt: number;
  resolved: boolean;
  section: keyof EngineeringBlueprint | "general";
}

import { authService } from "./authService";

export interface BlueprintRuntimeLink {
  id: string;
  section: keyof EngineeringBlueprint;
  targetType: 'preview' | 'component' | 'workflow' | 'task' | 'module';
  targetLabel: string;
  targetValue: string;
}

export const BLUEPRINT_SECTION_RBAC: Record<keyof EngineeringBlueprint, string[]> = {
  productVision: ["super_admin", "admin", "developer", "reviewer", "public_user"],
  uxDirection: ["super_admin", "admin", "developer", "reviewer", "public_user"],
  runtimeBehaviour: ["super_admin", "admin", "developer", "reviewer"],
  architectureConstraints: ["super_admin", "admin", "developer", "reviewer"],
  aiDevelopmentGoals: ["super_admin", "admin", "developer", "reviewer"],
  componentContracts: ["super_admin", "admin", "developer"],
  designReferences: ["super_admin", "admin", "developer", "reviewer", "public_user"],
  runtimeNotes: ["super_admin", "admin", "developer"]
};

export interface BlueprintReviewState {
  status: "draft" | "under_review" | "approved";
  submittedBy?: string;
  submittedAt?: number;
  reviewers: string[]; // signed-off emails
  approverComments?: string;
}

export const DEFAULT_BLUEPRINT = `[INTERFACE MEMORY BLUEPRINT]
# Platform-wide UX Layout constraints

[LAYOUT]
- Mobile Device Viewport: Single mobile top bar structure ONLY. No split-pane or multi-column layout on viewport widths < 768px.
- Component Wrapper: Enforce rounded-2xl margins for cards and lists (rounded-2xl).
- Navigation Design: Bottom floating quick action bar or single top-bar navigation.
- Input Containers: Sticky floating bottom inputs for chat and text boxes on mobile screen widths.

[THEME & VISUAL]
- Palette Strategy: Hardened operational-dark mode.
- Color Variables: Deep slate background (var(--color-bg-primary)) with high contrast borders.
- Typography Pairings: Space Grotesk headings, JetBrains Mono numbers/logs, Inter body.
- Negative Space Density: Compact negative space with precise padding bounds.

[BEHAVIOURS]
- Action Indicators: Interactive tooltips and inline hover transitions.
- Component Density: No excessive margins; target 12px padding for sub-items, 16px for cards.
- Viewport Responsiveness: Strict vertical stacks on small screens.`;

export const PRESETS: Record<string, string> = {
  mobile_compact: `[INTERFACE MEMORY BLUEPRINT]
# Mobile layout & rounding constraints

[LAYOUT]
- Mobile Device Viewport: Single mobile top bar structure ONLY. No split-pane or multi-column layout on viewport widths < 768px.
- Component Wrapper: Enforce rounded-2xl margins for cards and lists (rounded-2xl).
- Sticky Elements: Floating bottom-sticky text inputs for chat or action panes.

[THEME & VISUAL]
- Negative Space Density: Compact negative space with precise padding bounds.`,

  operational_dark: `[INTERFACE MEMORY BLUEPRINT]
# Hardened dark aesthetic constraints

[THEME & VISUAL]
- Palette Strategy: Hardened operational-dark mode default.
- Color Variables: Deep slate background (var(--color-bg-primary)) with high-contrast borders (1px border-dim).
- Typography Pairings: Space Grotesk headings, JetBrains Mono numbers, Inter body UI.`,

  compact_inputs: `[INTERFACE MEMORY BLUEPRINT]
# Compact text input & sticky controls

[LAYOUT]
- Input Containers: Sticky floating bottom inputs for action queues on mobile.
- Component Density: No excessive negative space; maximum 12px padding for inline components.
- Typography: Tiny, high-density font rendering (text-xs) with uppercase trackings.`
};

export const BLUEPRINT_TEMPLATES: Record<string, EngineeringBlueprint> = {
  minimal_web: {
    productVision: "A responsive admin panel or compact web portal that focuses on simple tables, forms, and statistics dashboards to coordinate core microservices.",
    uxDirection: "Desktop-first clean grid spacing. Tabbed sub-views to manage resource states. Touch targets ≥ 44px on mobile width with single top-bar navigation.",
    runtimeBehaviour: "Client-side rendering. Fluid responsive CSS grid layouts using Tailwind utility classes. Strict React state management with debounced inputs.",
    architectureConstraints: "Adhere to Inter font variables, max-w-7xl body container layout. No dynamic inline script execution or direct DOM overrides.",
    aiDevelopmentGoals: "Generate clean, scannable list displays with custom badges, inline review popovers, and automatic verification status indicator icons.",
    componentContracts: "Standard workspace state, search query action listeners, list and modal popup components.",
    designReferences: "Figma wireframe: https://figma.com/file/edya-minimal-web-spec",
    runtimeNotes: "Check port bindings. All web client paths default to isolated subfolders."
  },
  ai_assistant: {
    productVision: "An interface centering conversational workflow streams, agent collaboration panels, and execution step pipelines.",
    uxDirection: "Left layout containing thread histories, middle panel housing message bubble queues with auto-scroll features, and right action rail.",
    runtimeBehaviour: "Stream chat payloads in chunk increments. Fallback error handling when websocket or server channels timeout.",
    architectureConstraints: "Use React-Markdown, JetBrains Mono font details in log bubbles. Prevent unnecessary text component re-renders.",
    aiDevelopmentGoals: "Assist in generating code blocks with Copy buttons, rendering smart prompt templates, and styling agent status tags.",
    componentContracts: "Chat logs mesh context, single prompt input with file attaching anchors, and task list components.",
    designReferences: "UML Workflow: https://branding.edya.internal/ai-orchestration-flow",
    runtimeNotes: "Check NIM API key binding. Keep local storage message history limited to 100 entries."
  },
  realtime_operations: {
    productVision: "A dense telemetry control deck mapping server loads, model latencies, queue loads, and active agent statuses.",
    uxDirection: "Visual dashboard grids. Active red/green visual indicator lights. Popovers showing telemetry logs on metric card clicks.",
    runtimeBehaviour: "Asynchronous telemetry events updater, high-frequency tick scheduler, and canvas rendering loops.",
    architectureConstraints: "Strict d3 graph bounds, 60fps telemetry state. Debounce resizing callbacks using ResizeObserver.",
    aiDevelopmentGoals: "Integrate model performance metrics visualization widgets, load balance triggers, and incident alert panels.",
    componentContracts: "Operations state manager, dynamic charts, and server indicator cards.",
    designReferences: "Operations spec deck: https://branding.edya.internal/realtime-ops-deck",
    runtimeNotes: "Restrict canvas rendering load inside inactive window tabs to avoid CPU usage peaks."
  }
};

export function compileBlueprint(blueprint: EngineeringBlueprint): string {
  return `[PROJECT ENGINEERING BLUEPRINT]

[PRODUCT VISION]
${blueprint.productVision || ""}

[UX DIRECTION]
${blueprint.uxDirection || ""}

[RUNTIME BEHAVIOUR]
${blueprint.runtimeBehaviour || ""}

[ARCHITECTURE CONSTRAINTS]
${blueprint.architectureConstraints || ""}

[AI DEVELOPMENT GOALS]
${blueprint.aiDevelopmentGoals || ""}

[COMPONENT CONTRACTS]
${blueprint.componentContracts || ""}

[DESIGN REFERENCES]
${blueprint.designReferences || ""}

[RUNTIME NOTES]
${blueprint.runtimeNotes || ""}`;
}

export function parseBlueprint(text: string): EngineeringBlueprint {
  const sections: EngineeringBlueprint = {
    productVision: "",
    uxDirection: "",
    runtimeBehaviour: "",
    architectureConstraints: "",
    aiDevelopmentGoals: "",
    componentContracts: "",
    designReferences: "",
    runtimeNotes: "",
  };

  if (!text) return sections;

  const tags: Array<{ key: keyof EngineeringBlueprint; label: string }> = [
    { key: "productVision", label: "PRODUCT VISION" },
    { key: "uxDirection", label: "UX DIRECTION" },
    { key: "runtimeBehaviour", label: "RUNTIME BEHAVIOUR" },
    { key: "architectureConstraints", label: "ARCHITECTURE CONSTRAINTS" },
    { key: "aiDevelopmentGoals", label: "AI DEVELOPMENT GOALS" },
    { key: "componentContracts", label: "COMPONENT CONTRACTS" },
    { key: "designReferences", label: "DESIGN REFERENCES" },
    { key: "runtimeNotes", label: "RUNTIME NOTES" },
  ];

  let hasTags = false;
  for (const item of tags) {
    if (text.includes(`[${item.label}]`)) {
      hasTags = true;
    }
  }

  if (hasTags) {
    for (let i = 0; i < tags.length; i++) {
      const current = tags[i];
      const startTag = `[${current.label}]`;
      const startIdx = text.indexOf(startTag);
      if (startIdx !== -1) {
        const afterStart = startIdx + startTag.length;
        // Find next tag start
        let endIdx = text.length;
        for (const nextItem of tags) {
          const nextTag = `[${nextItem.label}]`;
          const nextIdx = text.indexOf(nextTag, afterStart);
          if (nextIdx !== -1 && nextIdx < endIdx) {
            endIdx = nextIdx;
          }
        }
        sections[current.key] = text.slice(afterStart, endIdx).trim();
      }
    }
  } else {
    // Treat as legacy / layout flat text
    sections.productVision = "General Project Blueprint Context";
    sections.architectureConstraints = text;
  }

  return sections;
}

class ExperienceBlueprintService {
  private static instance: ExperienceBlueprintService;

  public static getInstance(): ExperienceBlueprintService {
    if (!ExperienceBlueprintService.instance) {
      ExperienceBlueprintService.instance = new ExperienceBlueprintService();
    }
    return ExperienceBlueprintService.instance;
  }

  private getStorageKey(projectId: string | null): string {
    if (!projectId || projectId === "global") {
      return "edya_experience_blueprint_global";
    }
    return `edya_experience_blueprint_proj_${projectId}`;
  }

  /**
   * Retrieves the current blueprint text for a project or falls back to global
   */
  public getBlueprint(projectId: string | null): string {
    if (typeof window === "undefined" || typeof localStorage === "undefined") {
      return DEFAULT_BLUEPRINT;
    }

    if (projectId && projectId !== "global") {
      const projVal = localStorage.getItem(this.getStorageKey(projectId));
      if (projVal) return projVal;
    }

    const globalVal = localStorage.getItem(this.getStorageKey("global"));
    if (globalVal) return globalVal;

    return DEFAULT_BLUEPRINT;
  }

  /**
   * Saves the blueprint text for a project/global
   */
  public saveBlueprint(projectId: string | null, text: string): void {
    if (typeof window === "undefined" || typeof localStorage === "undefined") {
      return;
    }
    localStorage.setItem(this.getStorageKey(projectId), text);
  }

  /**
   * Resets the blueprint text to default
   */
  public resetBlueprint(projectId: string | null): string {
    if (typeof window === "undefined" || typeof localStorage === "undefined") {
      return DEFAULT_BLUEPRINT;
    }
    localStorage.removeItem(this.getStorageKey(projectId));
    return this.getBlueprint(projectId);
  }

  /**
   * Compiles the blueprint guidelines to be injected into LLM orchestration prompts
   */
  public getActiveBlueprintText(projectId?: string | null): string {
    let currentProjectId: string | null = projectId || null;
    if (!currentProjectId && typeof window !== "undefined" && typeof localStorage !== "undefined") {
       try {
         const savedProjId = localStorage.getItem("selectedWorkforceProjectId") || localStorage.getItem("edya_ui_selectedWorkforceProjectId");
         if (savedProjId) {
           currentProjectId = savedProjId.replace(/"/g, "");
         }
       } catch (e) {}
    }

    const blueprint = this.getBlueprint(currentProjectId);
    return blueprint.trim();
  }

  // ==========================================
  // STRUCTURED & COLLABORITY FEATURES FUNCTIONS
  // ==========================================

  public getBlueprintDetails(projectId: string | null): EngineeringBlueprint {
    const raw = this.getBlueprint(projectId);
    return parseBlueprint(raw);
  }

  public saveBlueprintDetails(projectId: string | null, details: EngineeringBlueprint): void {
    const rawText = compileBlueprint(details);
    this.saveBlueprint(projectId, rawText);
  }

  // Snapshots List
  public getSnapshots(projectId: string | null): BlueprintSnapshot[] {
    const key = `edya_engineering_blueprint_snapshots_${projectId || "global"}`;
    if (typeof window === "undefined" || typeof localStorage === "undefined") return [];
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  public saveSnapshot(
    projectId: string | null,
    blueprint: EngineeringBlueprint,
    createdBy: string,
    summary: string,
    isAi?: boolean
  ): BlueprintSnapshot {
    const key = `edya_engineering_blueprint_snapshots_${projectId || "global"}`;
    const snapshots = this.getSnapshots(projectId);
    const ver = snapshots.length + 1;
    const newSnap: BlueprintSnapshot = {
      id: `bp-snap-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      version: ver,
      createdAt: Date.now(),
      createdBy,
      blueprint,
      changeSummary: summary,
      isAiGenerated: isAi
    };

    snapshots.unshift(newSnap);
    if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
      localStorage.setItem(key, JSON.stringify(snapshots));
    }
    return newSnap;
  }

  public restoreSnapshot(projectId: string | null, snapshotId: string): EngineeringBlueprint | null {
    const snapshots = this.getSnapshots(projectId);
    const match = snapshots.find(s => s.id === snapshotId);
    if (match) {
      this.saveBlueprintDetails(projectId, match.blueprint);
      return match.blueprint;
    }
    return null;
  }

  // Comments List
  public getComments(projectId: string | null): BlueprintComment[] {
    const key = `edya_engineering_blueprint_comments_${projectId || "global"}`;
    if (typeof window === "undefined" || typeof localStorage === "undefined") return [];
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  public addComment(
    projectId: string | null,
    commentPayload: Omit<BlueprintComment, "id" | "createdAt" | "resolved">
  ): BlueprintComment {
    const key = `edya_engineering_blueprint_comments_${projectId || "global"}`;
    const comments = this.getComments(projectId);
    const newComment: BlueprintComment = {
      ...commentPayload,
      id: `bp-comm-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: Date.now(),
      resolved: false
    };

    comments.push(newComment);
    if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
      localStorage.setItem(key, JSON.stringify(comments));
    }
    return newComment;
  }

  public resolveComment(projectId: string | null, commentId: string): void {
    const key = `edya_engineering_blueprint_comments_${projectId || "global"}`;
    const comments = this.getComments(projectId);
    const index = comments.findIndex(c => c.id === commentId);
    if (index !== -1) {
      comments[index].resolved = true;
      if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
        localStorage.setItem(key, JSON.stringify(comments));
      }
    }
  }

  // Review & Sign-Off States
  public getReviewState(projectId: string | null): BlueprintReviewState {
    const key = `edya_engineering_blueprint_review_${projectId || "global"}`;
    if (typeof window === "undefined" || typeof localStorage === "undefined") {
      return { status: "draft", reviewers: [] };
    }
    try {
      const stored = localStorage.getItem(key);
      if (stored) return JSON.parse(stored);
    } catch {}

    return { status: "draft", reviewers: [] };
  }

  public saveReviewState(projectId: string | null, state: BlueprintReviewState): void {
    const key = `edya_engineering_blueprint_review_${projectId || "global"}`;
    if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
      localStorage.setItem(key, JSON.stringify(state));
    }
  }

  public submitForReview(projectId: string | null, submittedBy: string): void {
    const state = this.getReviewState(projectId);
    state.status = "under_review";
    state.submittedBy = submittedBy;
    state.submittedAt = Date.now();
    state.reviewers = [];
    state.approverComments = "";
    this.saveReviewState(projectId, state);
  }

  public signOffReview(projectId: string | null, reviewerEmail: string, approverComments?: string): void {
    const state = this.getReviewState(projectId);
    if (!state.reviewers.includes(reviewerEmail)) {
      state.reviewers.push(reviewerEmail);
    }
    // If we have at least 1 sign-off, let's auto-approve for operational flow, or we can keep it under_review until required number of reviewers, let's say 1 senior or developer signoff approves
    state.status = "approved";
    if (approverComments) {
      state.approverComments = approverComments;
    }
    this.saveReviewState(projectId, state);
  }

  public resetReviewState(projectId: string | null): void {
    const state: BlueprintReviewState = { status: "draft", reviewers: [] };
    this.saveReviewState(projectId, state);
  }

  public isSectionAuthorized(section: keyof EngineeringBlueprint, role: string): boolean {
    const allowed = BLUEPRINT_SECTION_RBAC[section];
    if (!allowed) return true;
    return allowed.includes(role);
  }

  public getAuthorizedBlueprintDetails(projectId: string | null, role: string): Partial<EngineeringBlueprint> {
    const details = this.getBlueprintDetails(projectId);
    const authorized: Partial<EngineeringBlueprint> = {};
    for (const key of Object.keys(details) as Array<keyof EngineeringBlueprint>) {
      if (this.isSectionAuthorized(key, role)) {
        authorized[key] = details[key];
      } else {
        authorised[key] = "🔒 [RESTRICTED] You do not have permissions to access this specific blueprint context. Section is protected as part of existing project-scoped RBAC rules.";
      }
    }
    return authorized;
  }

  public getOptimizedBlueprintText(prompt: string, projectId: string | null, role: string): string {
    const details = this.getBlueprintDetails(projectId);
    const optimizedSections: string[] = [];
    const promptLower = prompt.toLowerCase();

    const keySections: Array<{ key: keyof EngineeringBlueprint; title: string; keywords: string[] }> = [
      { key: "productVision", title: "PRODUCT VISION", keywords: ["vision", "spec", "goal", "business", "target", "purpose", "concept", "feature", "summary"] },
      { key: "uxDirection", title: "UX DIRECTION", keywords: ["ui", "layout", "button", "screen", "mobile", "desktop", "tab", "nav", "spacing", "padding", "rounded", "margin", "align"] },
      { key: "runtimeBehaviour", title: "RUNTIME BEHAVIOUR", keywords: ["behaviour", "render", "hook", "state", "loading", "fetch", "network", "cache", "debounce", "latency", "error"] },
      { key: "architectureConstraints", title: "ARCHITECTURE CONSTRAINTS", keywords: ["constraint", "strict", "limitation", "code", "css", "variable", "tailwind", "import", "enum"] },
      { key: "aiDevelopmentGoals", title: "AI DEVELOPMENT GOALS", keywords: ["ai", "assistant", "generate", "codeblock", "template", "prompt", "rule", "help"] },
      { key: "componentContracts", title: "COMPONENT CONTRACTS", keywords: ["contract", "props", "props.", "interface", "export", "type", "shared", "component"] },
      { key: "designReferences", title: "DESIGN REFERENCES", keywords: ["reference", "figma", "mockup", "image", "asset", "url", "link"] },
      { key: "runtimeNotes", title: "RUNTIME NOTES", keywords: ["port", "host", "backend", "credentials", "route", "server", "cors", "cookie"] }
    ];

    optimizedSections.push(`[INTERFACE MEMORY BLUEPRINT ACTIVE RESOLUTION]`);

    for (const item of keySections) {
      if (!this.isSectionAuthorized(item.key, role)) {
        continue;
      }

      const content = details[item.key] || "";
      if (!content.trim()) continue;

      const hasKeyword = item.keywords.some(kw => promptLower.includes(kw));

      if (hasKeyword || item.key === "productVision" || item.key === "uxDirection") {
        optimizedSections.push(`## [${item.title}]\n${content}`);
      } else {
        const lines = content.split('\n').filter(l => l.trim().startsWith('-') || l.trim().startsWith('*'));
        if (lines.length > 0) {
          optimizedSections.push(`## [${item.title}] (Summarized Intent Reference)\n${lines[0]}\n- (Additional localized specifications omitted for context optimisation)`);
        } else {
          optimizedSections.push(`## [${item.title}] (Summarized Intent Reference)\n- High-level constraints active but omitted for high-signal prompt performance.`);
        }
      }
    }

    return optimizedSections.join("\n\n");
  }

  // Links CRUD
  public getLinks(projectId: string | null): BlueprintRuntimeLink[] {
    const key = `edya_engineering_blueprint_links_${projectId || "global"}`;
    if (typeof window === "undefined" || typeof localStorage === "undefined") return [];
    try {
      const stored = localStorage.getItem(key);
      const links = stored ? JSON.parse(stored) : [];
      if (links.length === 0) {
        const defaultLinks: BlueprintRuntimeLink[] = [
          {
            id: "link-1",
            section: "uxDirection",
            targetType: "preview",
            targetLabel: "Interactive Viewport System Mode",
            targetValue: "fast-runtime"
          },
          {
            id: "link-2",
            section: "componentContracts",
            targetType: "component",
            targetLabel: "Primary App Entry Node",
            targetValue: "src/App.tsx"
          },
          {
            id: "link-3",
            section: "aiDevelopmentGoals",
            targetType: "task",
            targetLabel: "Perform Automatic Generation Build",
            targetValue: "Re-generate dynamic tables based on guidelines"
          }
        ];
        localStorage.setItem(key, JSON.stringify(defaultLinks));
        return defaultLinks;
      }
      return links;
    } catch {
      return [];
    }
  }

  public addLink(projectId: string | null, link: Omit<BlueprintRuntimeLink, "id">): BlueprintRuntimeLink {
    const key = `edya_engineering_blueprint_links_${projectId || "global"}`;
    const links = this.getLinks(projectId);
    const newLink: BlueprintRuntimeLink = {
      ...link,
      id: `bp-link-${Date.now()}-${Math.floor(Math.random() * 1000)}`
    };
    links.push(newLink);
    if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
      localStorage.setItem(key, JSON.stringify(links));
    }
    return newLink;
  }

  public deleteLink(projectId: string | null, linkId: string): void {
    const key = `edya_engineering_blueprint_links_${projectId || "global"}`;
    const links = this.getLinks(projectId);
    const filtered = links.filter(l => l.id !== linkId);
    if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
      localStorage.setItem(key, JSON.stringify(filtered));
    }
  }
}

export const experienceBlueprintService = ExperienceBlueprintService.getInstance();
