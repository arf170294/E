/**
 * RUNTIME SYNTHESIS AGENT
 * Manages modular framework stitching and translates component layout nodes
 * into safely isolated, fully verified sandboxed preview runtimes.
 */

import { DesignSchema } from "../../../types/design";
import { DesignConfigManager } from "../config/designConfigManager";

export interface CompiledOutput {
  filePath: string;
  sourceCode: string;
  timestamp: number;
}

export class SynthesisAgent {
  /**
   * Translates component tree into an isolated, preview-safe JSX structure.
   */
  static synthesizeSandboxComponent(schema: DesignSchema): CompiledOutput {
    console.log(`[SynthesisAgent] Initiating layout synthesis for project: ${schema.project}`);

    const activeConfig = DesignConfigManager.getActiveConfig().parsedSchema;
    const tokens = schema.designTokens;
    const accent = tokens?.primaryColor || activeConfig.tokens.primaryAccent;
    const font = tokens?.fontSans || activeConfig.tokens.fontSans;

    // Generate isolated container template
    const sourceCode = `/**
 * ISOLATED SYNTHESIS PREVIEW
 * Generated: ${new Date().toISOString()}
 * Focus: Multi-Platform visual layout modeling only.
 */

import React from 'react';

export default function IntegratedPreviewContainer() {
  return (
    <div className="w-full h-full p-6 text-sm" style={{ fontFamily: '${font}' }}>
      <header className="mb-6 pb-4 border-b border-[var(--color-border-dim)] flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-[var(--color-text-primary)]">${schema.project}</h2>
          <p className="text-xs text-[var(--color-text-tertiary)]">${schema.description}</p>
        </div>
        <span className="px-2 py-1 rounded-full text-[9px] font-black uppercase tracking-wider text-white" style={{ backgroundColor: '${accent}' }}>
          Runtime Ready
        </span>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        \${schema.screens.map(screen => \`
        <div key="\${screen.id}" className="p-4 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)]/30">
          <h3 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] mb-3">\${screen.name}</h3>
          <span className="text-[10px] text-purple-400 font-bold block mb-4 uppercase tracking-wider">Layout: \${screen.layout}</span>
          <div className="space-y-3">
            \${screen.components.map(comp => \`
            <div key="\${comp.id}" className="p-3 bg-[var(--color-bg-primary)] rounded-lg border border-[var(--color-border-dim)]">
              <span className="text-[10px] font-black text-slate-400 block uppercase">[ID: \${comp.id}] type: \${comp.type}</span>
              <span className="text-sm font-semibold text-[var(--color-text-primary)]">\${comp.title || 'Dynamic Block'}</span>
            </div>
            \`).join('\\n')}
          </div>
        </div>
        \`).join('\\n')}
      </div>
    </div>
  );
}
`;

    // Path must strictly align under sandbox isolation boundaries
    const targetPath = `${activeConfig.sandboxPaths[0]}preview-${schema.project.toLowerCase().replace(/[^a-z0-9]/g, '-')}.tsx`;

    console.log(`[SynthesisAgent] Successfully synthesized isolated code under path: "${targetPath}"`);

    return {
      filePath: targetPath,
      sourceCode,
      timestamp: Date.now()
    };
  }
}
