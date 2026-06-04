import { CompiledProjectPayload } from "./designToRuntimeCompiler";

export interface AssembledFile {
  path: string;
  content: string;
}

export interface AssembledProject {
  projectId: string;
  name: string;
  files: AssembledFile[];
  manifest: Record<string, any>;
  timestamp: number;
}

export class RuntimeProjectAssembler {
  /**
   * Assembles the compiled assets into a cohesive workspace tree structure.
   */
  static assemble(compiled: CompiledProjectPayload): AssembledProject {
    console.log(`[RuntimeProjectAssembler] Assembling project package: ${compiled.name}`);

    const files: AssembledFile[] = [];
    const rootPath = `sandbox/generated/${compiled.projectId}`;

    // 1. Add theme file
    files.push({
      path: `${rootPath}/theme.css`,
      content: compiled.themeStyle
    });

    // 2. Add individual components
    compiled.components.forEach(comp => {
      files.push({
        path: `${rootPath}/components/${comp.filename}`,
        content: comp.code
      });
    });

    // 3. Add routing table
    files.push({
      path: `${rootPath}/routes.tsx`,
      content: compiled.routesCode
    });

    // 4. Generate State Architecture
    const stateCode = `/**
 * GENERATED STATE MANAGEMENT LAYER
 * Coordinates visual states, active view routing, and caching.
 */

import React, { useState, useEffect } from 'react';

export interface AppState {
  currentUser: { id: string; role: string; email: string };
  isOnline: boolean;
  selectedScreenId: string;
  logs: string[];
}

export function useAppState(initialScreen: string = 'dashboard') {
  const [state, setState] = useState<AppState>({
    currentUser: { id: 'usr-402', role: 'developer', email: 'architect@edya.io' },
    isOnline: true,
    selectedScreenId: initialScreen,
    logs: []
  });

  const addLog = (msg: string) => {
    setState(prev => ({
      ...prev,
      logs: [\`[\${new Date().toLocaleTimeString()}] \${msg}\`, ...prev.logs]
    }));
  };

  return {
    state,
    setSelectedScreen: (screenId: string) => {
      addLog(\`Screen focus swapped: \${screenId}\`);
      setState(prev => ({ ...prev, selectedScreenId: screenId }));
    },
    addLog
  };
}
`;
    files.push({
      path: `${rootPath}/state.ts`,
      content: stateCode
    });

    // 5. Generate APIs & Service layer
    const apiCode = `/**
 * GENERATED MOCK SERVICE & API CLIENT
 * Encapsulates backend-ready data ingestion paths and simulation behaviors.
 */

export interface TransactionRecord {
  id: string;
  amount: number;
  type: string;
  status: string;
}

export class MockApiService {
  static async fetchRecentTransactions(): Promise<TransactionRecord[]> {
    return [
      { id: "TX-9042", amount: 1540.00, type: "Credit", status: "Completed" },
      { id: "TX-4177", amount: -420.25, type: "Debit", status: "Pending" },
      { id: "TX-1055", amount: 8900.50, type: "Credit", status: "Completed" }
    ];
  }

  static async triggerWebhook(payload: Record<string, any>): Promise<boolean> {
    console.log("[MockApiService] Relaying telemetry event stream:", payload);
    return true;
  }
}
`;
    files.push({
      path: `${rootPath}/api.ts`,
      content: apiCode
    });

    // 6. Generate Main App component
    const componentsImports = compiled.components
      .map(c => `import ${c.name} from './components/${c.name}';`)
      .join('\n');

    const appCode = `/**
 * GENERATED MAIN BOOTSTRAP LAYER
 * Project: "${compiled.name}"
 * Synthesized: ${new Date().toISOString()}
 * Wires State, APIS, Routing, and Components together inside isolation sandbox boundaries.
 */

import React from 'react';
import { useAppState } from './state';
import { ROUTE_MANIFEST } from './routes';
${componentsImports}

export default function App() {
  const { state, setSelectedScreen } = useAppState();

  return (
    <div className="w-full min-h-screen bg-[#0F1115] text-[#E9ECEF] font-sans flex flex-col p-6">
      <header className="mb-8 pb-4 border-b border-[#222630] flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#E9ECEF]">${compiled.name}</h1>
          <p className="text-xs text-[#A0AEC0]">Unified Visual Sandbox Release</p>
        </div>
        <div className="flex gap-2">
          {ROUTE_MANIFEST.map(rt => (
            <button
              key={rt.id}
              onClick={() => setSelectedScreen(rt.id)}
              className={\`px-3 py-1.5 rounded-xl text-xs font-bold uppercase transition-all \${
                state.selectedScreenId === rt.id 
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20' 
                  : 'bg-[#161920] border border-[#222630] text-[#A0AEC0] hover:text-[#E9ECEF]'
              }\`}
            >
              {rt.name}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-grow grid grid-cols-1 gap-6">
        {/* Render Active Component based on State */}
        <div className="animate-in fade-in duration-300">
          {state.selectedScreenId === 'dashboard' || state.selectedScreenId === ROUTE_MANIFEST[0]?.id ? (
            <div className="space-y-6">
              ${compiled.components.map(c => `<div className="mb-6"><${c.name} /></div>`).join('\n              ')}
            </div>
          ) : (
            <div className="p-8 text-center bg-[#161920] rounded-2xl border border-[#222630]">
              <p className="text-sm text-[#A0AEC0]">Screen viewport loaded successfully.</p>
            </div>
          )}
        </div>
      </main>

      <footer className="mt-8 pt-4 border-t border-[#222630] flex justify-between items-center text-[10px] text-[#718096]">
        <span>Tenant: edya-synthesis-network</span>
        <span>Secure Sandboxed Environment Ready</span>
      </footer>
    </div>
  );
}
`;
    files.push({
      path: `${rootPath}/App.tsx`,
      content: appCode
    });

    // 7. Add visual manifest
    const manifest = {
      projectId: compiled.projectId,
      name: compiled.name,
      componentsCount: compiled.components.length,
      screensCount: compiled.components.length, // simple mapping ratio
      timestamp: Date.now(),
      isolationStatus: 'certified_secure',
      pathsRegistered: [rootPath, `runtime/generated/${compiled.projectId}/`]
    };

    files.push({
      path: `${rootPath}/manifest.json`,
      content: JSON.stringify(manifest, null, 2)
    });

    return {
      projectId: compiled.projectId,
      name: compiled.name,
      files,
      manifest,
      timestamp: Date.now()
    };
  }
}
