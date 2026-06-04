import { DesignComponent, DesignTokenSet } from "../../../types/design";

export interface GeneratedComponent {
  componentId: string;
  name: string;
  filename: string;
  code: string;
}

export class ComponentGenerationEngine {
  /**
   * Translates an abstract design components definition into clean, high-fidelity React code.
   */
  static generateComponent(comp: DesignComponent, tokens: DesignTokenSet): GeneratedComponent {
    const rawName = comp.title || comp.id || comp.type;
    const compName = this.toPascalCase(rawName);
    const radius = tokens.radius || "12px";

    let body = "";
    if (comp.type === 'stats_card') {
      body = `
      <div className="p-5 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] shadow-sm hover:border-purple-500/20 transition-all">
        <div className="flex justify-between items-start">
          <div>
            <span className="text-xs uppercase tracking-widest text-[var(--color-text-tertiary)] font-bold">${comp.title || 'Metric Indicator'}</span>
            <div className="text-2xl font-black mt-2 text-[var(--color-text-primary)]">$45,231.89</div>
            <div className="text-[10px] font-bold text-green-500 mt-1 flex items-center gap-1">
              <span>+14.2%</span> <span className="text-[var(--color-text-tertiary)]">vs last epoch</span>
            </div>
          </div>
          <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl">
             <span className="text-xs font-bold font-mono">KPI</span>
          </div>
        </div>
      </div>`;
    } else if (comp.type === 'chart') {
      body = `
      <div className="p-6 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)]">${comp.title || 'Operational Analytics'}</h4>
            <p className="text-[10px] text-[var(--color-text-tertiary)]">Streaming live transaction telemetry metrics</p>
          </div>
          <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-tighter bg-purple-500/10 text-purple-400 border border-purple-500/15">Live Feed</span>
        </div>
        <div className="h-48 flex items-end gap-3 justify-between pt-4 border-b border-[var(--color-border-dim)]">
           <div className="bg-purple-500/20 hover:bg-purple-500/50 w-full rounded-t-lg transition-all" style={{ height: '35%' }} title="Epoch 1" />
           <div className="bg-purple-500/30 hover:bg-purple-500/50 w-full rounded-t-lg transition-all" style={{ height: '60%' }} title="Epoch 2" />
           <div className="bg-gradient-to-t from-purple-500/40 to-indigo-500/50 hover:bg-purple-500/50 w-full rounded-t-lg transition-all" style={{ height: '85%' }} title="Epoch 3" />
           <div className="bg-purple-500/20 hover:bg-purple-500/50 w-full rounded-t-lg transition-all" style={{ height: '40%' }} title="Epoch 4" />
           <div className="bg-purple-500/30 hover:bg-purple-500/50 w-full rounded-t-lg transition-all" style={{ height: '70%' }} title="Epoch 5" />
           <div className="bg-purple-500/45 hover:bg-purple-500/50 w-full rounded-t-lg transition-all" style={{ height: '95%' }} title="Epoch 6" />
        </div>
        <div className="flex justify-between text-[8px] font-black tracking-widest text-[var(--color-text-tertiary)] uppercase mt-2 font-mono">
           <span>Epoch Alpha</span>
           <span>Epoch Beta</span>
           <span>Epoch Omega</span>
        </div>
      </div>`;
    } else if (comp.type === 'data_table' || (comp.type as string) === 'table') {
      body = `
      <div className="rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)]/30 overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/50 flex justify-between items-center">
          <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">${comp.title || 'Ledger Records'}</h4>
          <span className="text-[10px] text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full font-bold">100% Sync</span>
        </div>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[var(--color-border-dim)] bg-[var(--color-bg-primary)]/50 text-[10px] text-[var(--color-text-tertiary)] font-black uppercase tracking-wider">
              <th className="p-3">Reference ID</th>
              <th className="p-3">Status</th>
              <th className="p-3">Access Level</th>
              <th className="p-3">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border-dim)]">
            <tr className="hover:bg-purple-500/[0.02] transition-colors">
              <td className="p-3 font-mono text-purple-400">#ED-9042</td>
              <td className="p-3"><span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-green-500/10 text-green-500 uppercase">Active</span></td>
              <td className="p-3 text-[var(--color-text-secondary)] font-semibold">Developer</td>
              <td className="p-3 text-[var(--color-text-tertiary)] font-mono">13:42:01 UTC</td>
            </tr>
            <tr className="hover:bg-purple-500/[0.02] transition-colors">
              <td className="p-3 font-mono text-purple-400">#ED-4177</td>
              <td className="p-3"><span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/10 text-amber-500 uppercase">Pending</span></td>
              <td className="p-3 text-[var(--color-text-secondary)] font-semibold">Reviewer</td>
              <td className="p-3 text-[var(--color-text-tertiary)] font-mono">12:15:30 UTC</td>
            </tr>
          </tbody>
        </table>
      </div>`;
    } else {
      body = `
      <div className="p-6 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] flex flex-col justify-center items-center text-center">
        <div className="text-xl font-bold mb-2 text-[var(--color-text-primary)]">${comp.title || 'Dynamic Module'}</div>
        <p className="text-xs text-[var(--color-text-tertiary)] max-w-sm mb-4 leading-relaxed">
          This system represents a sandboxed visual node classified as "${comp.type}". We have mapped standard interactive hooks and security checks.
        </p>
        <button className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 active:scale-95 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-lg transition-all" style={{ borderRadius: '${radius}' }}>
          Acknowledge Connection
        </button>
      </div>`;
    }

    const code = `/**
 * GENERATED BUSINESS COMPONENT: ${compName}
 * Visual Blueprint: "${comp.title || 'Component Workspace'}"
 * Class Identification: "${comp.type}"
 * Powered by EDYA Web/App Synthesis Engine
 */

import React from 'react';

export default function ${compName}() {
  return (
    <div className="w-full h-full flex flex-col" style={{ borderRadius: '${radius}' }}>
      ${body.trim()}
    </div>
  );
}
`;

    return {
      componentId: comp.id,
      name: compName,
      filename: `${compName}.tsx`,
      code
    };
  }

  private static toPascalCase(str: string): string {
    return str
      .replace(/[^a-zA-Z0-9_]/g, ' ')
      .split(' ')
      .filter(Boolean)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join('');
  }
}
