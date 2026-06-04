import { generateVisualRuntime } from "../../services/visual-runtime/generators/visualRuntimeGenerator";
import { DesignSchema } from "../../types/design";
import { RuntimeProvider, Model } from "../../types";
import { DesignConfig } from "./config/designMDConfig";
import { DesignPolicyValidator } from "./validators/designPolicyValidator";
import { DesignOrchestrator } from "./orchestration/designOrchestrator";
import { DesignConfigManager } from "./config/designConfigManager";

// Internal Visual capability modules
import { ImageGenerationModule, GenerationOptions, GeneratedVisualResult } from "./visuals/ImageGenerationModule";
import { ImageEditingModule, ImageEditOptions, EditedVisualResult } from "./visuals/ImageEditingModule";
import { VisualConsistencyModule, ConsistencyAuditResult } from "./visuals/VisualConsistencyModule";
import { SandboxImageRenderer, RenderStats } from "./visuals/SandboxImageRenderer";

export class DesignAgent {
  // Bind capability modules as accessible namespaces
  public static readonly ImageGeneration = ImageGenerationModule;
  public static readonly ImageEditing = ImageEditingModule;
  public static readonly VisualConsistency = VisualConsistencyModule;
  public static readonly SandboxRenderer = SandboxImageRenderer;

  /**
   * Orchestrates high-level visual generation directly under DesignAgent control
   */
  public static async synthesizeVisualAsset(
    prompt: string,
    category: 'dashboard_bg' | 'presentation_hero' | 'branding_logo' | 'conceptual_art' | 'ui_render',
    aspectRatio?: '1:1' | '16:9' | '4:3' | '9:16' | '3:4',
    theme?: 'dark' | 'light' | 'cosmic' | 'minimal' | 'neon'
  ): Promise<{ visual: GeneratedVisualResult; renderStats: RenderStats }> {
    console.log(`[DesignAgent] Orchestrating internal visual generation for prompt: "${prompt}"`);
    
    // Step 1: Check Consistency of proposed styles
    const audit = this.VisualConsistency.auditBranding(
      theme === 'light' ? '#000000' : '#3b82f6',
      'Space Grotesk',
      theme === 'light' ? 'light' : 'dark'
    );
    console.log(`[DesignAgent] Preflight consistency score: ${audit.coherenceScore}/100`);

    // Step 2: Generate visual via high quality pipelines
    const needsGpu = prompt.toLowerCase().includes('flux') || prompt.toLowerCase().includes('advanced');
    const visual = await this.ImageGeneration.generateVisual(prompt, {
      category,
      aspectRatio,
      theme,
      gpuEscalationRequired: needsGpu
    });

    // Step 3: Render via secure sandbox layer
    const renderStats = this.SandboxRenderer.simulateRender(visual.url, needsGpu);
    
    return { visual, renderStats };
  }

  /**
   * Loads the active markdown configuration dynamically
   */
  static getConfigurationMD(): string {
    return DesignConfigManager.getActiveConfig().rawMarkdown;
  }

  /**
   * Loads the compiled active configuration schema
   */
  static getConfigurationSchema(): DesignConfig {
    return DesignConfigManager.getActiveConfig().parsedSchema;
  }

  /**
   * Enforces layout extraction and component alignment policies
   */
  static validateAgainstPolicy(design: DesignSchema): { valid: boolean; logs: string[] } {
    return DesignPolicyValidator.validate(design);
  }

  static async planDesign(
    prompt: string,
    runtime: RuntimeProvider,
    model: Model
  ): Promise<DesignSchema> {
    console.log("[DesignAgent] Planning design under responsibility-based architecture guidelines:", prompt);
    const design = await generateVisualRuntime(prompt, runtime, model);
    console.log("[DesignAgent] Layout design generated successfully via platform visual-runtime generator.");
    
    // Core structural preflight run
    const preflight = DesignOrchestrator.orchestratePreflight(design);
    preflight.auditResult.logs.forEach(log => console.log(log));
    
    return design;
  }

  static async refineDesign(
    existingDesign: DesignSchema,
    feedback: string,
    runtime: RuntimeProvider,
    model: Model
  ): Promise<DesignSchema> {
    const prompt = `Refine the current design for project "${existingDesign.project}" based on this feedback: ${feedback}\n\nCurrent Design: ${JSON.stringify(existingDesign)}`;
    return await generateVisualRuntime(prompt, runtime, model);
  }
}
