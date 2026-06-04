/**
 * DESIGN RUNTIME CONFIGURATION MANAGER
 * Handles registration, multi-config loading, markdown schema validations,
 * orchestration conflict checks, versioning, and activation state.
 */

import { DesignConfig, defaultDesignConfig } from "./designMDConfig";

export interface ReconstructionConfigAsset {
  id: string;
  name: string;
  version: string;
  description: string;
  rawMarkdown: string;
  parsedSchema: DesignConfig;
  isActive: boolean;
  validationStatus: "Verified" | "Warnings" | "Invalid";
  validationLogs: string[];
  runtimeAssignment: "mobile" | "web" | "dashboard" | "POS" | "enterprise";
  createdAt: number;
}

// Built-in presets for multi-platform flexibility
const MOBILE_MD_PRESET = `# Mobile App Reconstruction Policy (\`mobile-policy.md\`)
## 1. RECONSTRUCTION CONFIGURATION
Device Target: mobile. Optimised for narrow screens, single-column stacks.

## 2. GENERATION POLICY LAYER
- Sandbox isolated paths: \`sandbox/generated/\`, \`runtime/generated/\`

## 3. COMPONENT INTERPRETATION RULES
- **Sidebar Navigation**:
  - Class: \`sidebar\`
  - Interpretation: Off-canvas sheet/drawer.
- **Stats Card**:
  - Class: \`stats_card\`
  - Interpretation: Compact mobile grid.

## 4. DESIGN TOKEN GUIDANCE
- Typography Sans: Inter, sans-serif
- Typography Display: Space Grotesk
- Primary Accent: #a855f7
`;

const ENTERPRISE_MD_PRESET = `# Enterprise UI Reconstruction Policy (\`enterprise-dense.md\`)
## 1. RECONSTRUCTION CONFIGURATION
Density: extremely high. Multi-layered data matrices and nested grid containers.

## 2. GENERATION POLICY LAYER
- Sandbox isolated paths: \`sandbox/generated/\`, \`runtime/generated/\`

## 3. COMPONENT INTERPRETATION RULES
- **Sidebar Navigation**:
  - Class: \`sidebar\`
  - Interpretation: Dense double-rail drawer hierarchy.

## 4. DESIGN TOKEN GUIDANCE
- Typography Sans: var(--font-mono, JetBrains Mono)
- Typography Display: Inter
- Primary Accent: #06b6d4
`;

const DASHBOARD_MD_PRESET = `# Standard Dashboard Policy (\`dashboard.md\`)
## 1. RECONSTRUCTION CONFIGURATION
Grid template mapping optimized for analytics dashboards and metrics tracking.

## 2. GENERATION POLICY LAYER
- Sandbox isolated paths: \`sandbox/generated/\`, \`runtime/generated/\`

## 3. COMPONENT INTERPRETATION RULES
- **Sidebar Navigation**:
  - Class: \`sidebar\`
  - Interpretation: Standard desktop sidebar links with dynamic expand/collapse states.

## 4. DESIGN TOKEN GUIDANCE
- Typography Sans: Inter
- Typography Display: Space Grotesk
- Primary Accent: #a855f7
`;

export class DesignConfigManager {
  private static STORAGE_KEY = "edya_design_reconstruction_assets";

  /**
   * Loads the full registered active/inactive asset list
   */
  static getRegisteredConfigs(): ReconstructionConfigAsset[] {
    const stored = typeof window !== "undefined" ? localStorage.getItem(this.STORAGE_KEY) : null;
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (err) {
        console.error("Failed to parse stored configurations", err);
      }
    }

    // Default seed assets if empty
    const defaultAssets: ReconstructionConfigAsset[] = [
      {
        id: "config-dashboard-def",
        name: "Standard Analytics Policy",
        version: "v1.4.2",
        description: "Default instructions for responsive dashboards, sidebar grids and ledger rows.",
        rawMarkdown: DASHBOARD_MD_PRESET,
        parsedSchema: defaultDesignConfig,
        isActive: true,
        validationStatus: "Verified",
        validationLogs: [
          "[ValidatorPass] Validated dynamic schema structure.",
          "[ValidatorPass] Verified isolation bounds flow exclusively to sandbox/.",
          "[ValidatorPass] No orchestration conflicts detected."
        ],
        runtimeAssignment: "dashboard",
        createdAt: Date.now() - 3600000 * 24 * 3 // 3 Days ago
      },
      {
        id: "config-mobile-def",
        name: "Compact Mobile UI Guidelines",
        version: "v1.1.0",
        description: "Enforces off-canvas navigation drawers and stacked grid alignments.",
        rawMarkdown: MOBILE_MD_PRESET,
        parsedSchema: {
          ...defaultDesignConfig,
          tokens: {
            ...defaultDesignConfig.tokens,
            primaryAccent: "#ec4899" // Pink
          }
        },
        isActive: false,
        validationStatus: "Verified",
        validationLogs: [
          "[ValidatorPass] Validated mobile configuration.",
          "[ValidatorPass] Verified single column component classifications."
        ],
        runtimeAssignment: "mobile",
        createdAt: Date.now() - 3600000 * 24
      },
      {
        id: "config-enterprise-def",
        name: "Dense Enterprise layout rules",
        version: "v1.0.0",
        description: "Enforces triple-panel dense viewports paired with cyan colour codes.",
        rawMarkdown: ENTERPRISE_MD_PRESET,
        parsedSchema: {
          ...defaultDesignConfig,
          tokens: {
            ...defaultDesignConfig.tokens,
            primaryAccent: "#06b6d4" // Cyan
          }
        },
        isActive: false,
        validationStatus: "Verified",
        validationLogs: [
          "[ValidatorPass] High density components mapping validated.",
          "[ValidatorPass] Confirmed schema compatibility."
        ],
        runtimeAssignment: "enterprise",
        createdAt: Date.now() - 3600000 * 4
      }
    ];

    this.saveToStorage(defaultAssets);
    return defaultAssets;
  }

  /**
   * Updates coordinates & list in localstorage
   */
  private static saveToStorage(assets: ReconstructionConfigAsset[]) {
    if (typeof window !== "undefined") {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(assets));
    }
  }

  /**
   * Helper to fetch the currently Active design runtime configurations
   */
  static getActiveConfig(): ReconstructionConfigAsset {
    const assets = this.getRegisteredConfigs();
    const active = assets.find(a => a.isActive);
    return active || assets[0]; // Fallback to first if none active
  }

  /**
   * Activates a specific configuration asset, disabling other assets of concurrent assignments
   */
  static activateConfig(id: string): ReconstructionConfigAsset[] {
    const assets = this.getRegisteredConfigs();
    const targetAsset = assets.find(a => a.id === id);
    if (!targetAsset) return assets;

    // Check validation constraints
    if (targetAsset.validationStatus === "Invalid") {
      throw new Error(`Cannot activate non-compliant config. Resolve validation logs.`);
    }

    const updated = assets.map(asset => {
      if (asset.id === id) {
        return { ...asset, isActive: true };
      }
      return { ...asset, isActive: false };
    });

    this.saveToStorage(updated);
    return updated;
  }

  /**
   * Run structural, syntactic markdown verification audits
   */
  static validateConfigMD(name: string, content: string): {
    status: "Verified" | "Warnings" | "Invalid";
    logs: string[];
    parsed: DesignConfig;
  } {
    const logs: string[] = [];
    let status: "Verified" | "Warnings" | "Invalid" = "Verified";

    logs.push(`[Validation Engine] Checking structure for file: "${name}"`);
    
    // Check general layout sections
    const hasReconstructionHeader = content.includes("RECONSTRUCTION CONFIGURATION") || content.includes("1. ");
    const hasPolicyHeader = content.includes("POLICY LAYER") || content.includes("2. ");
    const hasRulesHeader = content.includes("RULES") || content.includes("3. ");
    const hasTokensHeader = content.includes("TOKEN") || content.includes("4. ");

    if (!hasReconstructionHeader) {
      logs.push("⚠️ [Schema Check] Missing explicit Reconstruction Configuration boundaries.");
      status = "Warnings";
    }
    if (!hasPolicyHeader) {
      logs.push("⚠️ [Policy Guard] Generation policy limits not explicitly described. Fallback defaults will apply.");
      status = "Warnings";
    }
    if (!hasRulesHeader) {
      logs.push("⚠️ [Integration Rules] No component interpretation mapping provided.");
    }

    // Check for Orchestration Conflicts / Unsupported Directives
    if (content.toLowerCase().includes("bypass sandbox") || content.toLowerCase().includes("mutate app.tsx")) {
      logs.push("❌ [Security Conflict] Detected unsupported directive Attempting to bypass sandbox isolation boundaries.");
      status = "Invalid";
    }

    if (content.toLowerCase().includes("owner of deploy") || content.toLowerCase().includes("hub bypass")) {
      logs.push("❌ [Governance Error] Attempt to configure infrastructure or deployment governance controls outside EDYA Hub scope.");
      status = "Invalid";
    }

    // Dynamic parsing mapping simulation
    const parsed: DesignConfig = { ...defaultDesignConfig };
    
    // Extract accent color if described (e.g., #xxxxxx)
    const colorHexMatch = content.match(/#[0-9a-fA-F]{6}/);
    if (colorHexMatch) {
      parsed.tokens.primaryAccent = colorHexMatch[0];
      logs.push(`[Parser] Successfully extracted primary accent token coordinate: '${colorHexMatch[0]}'`);
    }

    if (status === "Verified") {
      logs.push("✓ [Asset Validation Pass] Configuration successfully registered without orchestration layout warnings.");
    } else if (status === "Warnings") {
      logs.push("● [Asset Validation Complete] Registered with mild styling warnings.");
    } else {
      logs.push("✕ [Security Audit Fail] Absolute deployment runtime lock violated.");
    }

    return { status, logs, parsed };
  }

  /**
   * Imports & registers a brand-new reconstruction config asset
   */
  static registerConfig(
    name: string,
    rawMarkdown: string,
    version: string,
    assignment: "mobile" | "web" | "dashboard" | "POS" | "enterprise"
  ): ReconstructionConfigAsset {
    const assets = this.getRegisteredConfigs();
    const configId = `config-${Math.random().toString(36).substr(2, 9)}`;

    // Verify
    const audit = this.validateConfigMD(name, rawMarkdown);

    const description = `User uploaded configuration verifying dynamic ${assignment} platform synthesis rules.`;

    const newAsset: ReconstructionConfigAsset = {
      id: configId,
      name,
      version: version || "v1.0.0",
      description,
      rawMarkdown,
      parsedSchema: audit.parsed,
      isActive: false, // Wait for manual user click to activate
      validationStatus: audit.status,
      validationLogs: audit.logs,
      runtimeAssignment: assignment,
      createdAt: Date.now()
    };

    const updated = [newAsset, ...assets];
    this.saveToStorage(updated);
    return newAsset;
  }

  /**
   * Delete asset
   */
  static deleteAsset(id: string): ReconstructionConfigAsset[] {
    const assets = this.getRegisteredConfigs();
    const filtered = assets.filter(a => a.id !== id);
    // Ensure at least one active fallback is kept
    const hasActive = filtered.some(a => a.isActive);
    if (!hasActive && filtered.length > 0) {
      filtered[0].isActive = true;
    }
    this.saveToStorage(filtered);
    return filtered;
  }
}
