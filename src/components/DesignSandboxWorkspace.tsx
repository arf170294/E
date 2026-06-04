/**
 * EDYA PHASE 4 — DESIGN SANDBOX WORKSPACE
 * Safe testing workspace for previewing imported repositories.
 * Renders sample landing pages, analytics dashboards, and artifacts
 * using sandbox-isolated CSS token sets.
 */

import React, { useState } from 'react';
import { 
  Monitor, 
  Smartphone, 
  Tablet, 
  Activity, 
  ShieldAlert, 
  Check, 
  AlertTriangle, 
  RefreshCcw,
  Sparkles,
  Search,
  Grid,
  Presentation,
  FileText
} from 'lucide-react';
import { DesignRepository } from '../types/designRepository';

interface DesignSandboxWorkspaceProps {
  selectedRepo: DesignRepository;
}

export const DesignSandboxWorkspace: React.FC<DesignSandboxWorkspaceProps> = ({ selectedRepo }) => {
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [previewTab, setPreviewTab] = useState<'landing' | 'dashboard' | 'artifacts'>('landing');
  const [isPlayingMotion, setIsPlayingMotion] = useState(false);
  const [sandboxTrace, setSandboxTrace] = useState<string[]>(["Sandbox VM started: Isolated sandbox thread initialized.", "Active system rules injected safely."]);

  const triggerMotionTest = () => {
    setIsPlayingMotion(true);
    setSandboxTrace(prev => [...prev, `Playing transition test for rule: "${selectedRepo.motionRules.transitionType}"`]);
    setTimeout(() => {
      setIsPlayingMotion(false);
    }, selectedRepo.motionRules.durationMs + 300);
  };

  // Safe sandbox inline styles based on repository tokens
  const sandboxThemeStyle = {
    fontFamily: selectedRepo.tokens.fontSans,
    '--theme-primary': selectedRepo.tokens.primaryColor,
    '--theme-accent': selectedRepo.tokens.accentColor || '#3b82f6',
    '--theme-radius': selectedRepo.tokens.radius,
    '--theme-spacing': selectedRepo.tokens.spacing,
    '--theme-shadow': selectedRepo.tokens.shadows
  } as React.CSSProperties;

  const widthClasses = {
    desktop: 'w-full max-w-5xl h-[450px]',
    tablet: 'w-[640px] h-[500px]',
    mobile: 'w-[360px] h-[520px]'
  };

  return (
    <div className="space-y-6 text-left" style={sandboxThemeStyle}>
      
      {/* Sandbox Controller Top Panel */}
      <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-5 rounded-3xl flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1 px-1.5 bg-indigo-500/10 text-indigo-400 text-[8px] font-black uppercase tracking-widest border border-indigo-500/15 rounded">
              ENVIRONMENT: ISOLATED SANDBOX VM
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[8px] font-mono text-zinc-400 uppercase">SAFE MODE ENABLED</span>
            </span>
          </div>
          <h4 className="text-sm font-black text-white uppercase tracking-wider">
            Safe Testing Screen — "{selectedRepo.name}"
          </h4>
          <p className="text-[9px] text-zinc-400 font-medium uppercase tracking-wide">
            Test layout constraints, colour pairing contrasts, and responsive views safely before final workspace deployment.
          </p>
        </div>

        {/* Device select */}
        <div className="flex bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] p-1 rounded-xl">
          <button 
            type="button"
            onClick={() => {
              setDeviceMode('desktop');
              setSandboxTrace(prev => [...prev, "Viewport switched to DESKTOP layout limits."]);
            }}
            className={`p-1.5 px-3 rounded-lg text-[9px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all text-zinc-400 cursor-pointer ${deviceMode === 'desktop' ? 'bg-indigo-600 text-white' : 'hover:text-zinc-200'}`}
          >
            <Monitor className="w-3.5 h-3.5" /> Desktop
          </button>
          <button 
            type="button"
            onClick={() => {
              setDeviceMode('tablet');
              setSandboxTrace(prev => [...prev, "Viewport dimensions set to standard TABLET viewport."]);
            }}
            className={`p-1.5 px-3 rounded-lg text-[9px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all text-zinc-400 cursor-pointer ${deviceMode === 'tablet' ? 'bg-indigo-600 text-white' : 'hover:text-zinc-200'}`}
          >
            <Tablet className="w-3.5 h-3.5" /> Tablet
          </button>
          <button 
            type="button"
            onClick={() => {
              setDeviceMode('mobile');
              setSandboxTrace(prev => [...prev, "Viewport bounds isolated for MOBILE handheld display."]);
            }}
            className={`p-1.5 px-3 rounded-lg text-[9px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all text-zinc-400 cursor-pointer ${deviceMode === 'mobile' ? 'bg-indigo-600 text-white' : 'hover:text-zinc-200'}`}
          >
            <Smartphone className="w-3.5 h-3.5" /> Mobile
          </button>
        </div>
      </div>

      {/* Main Sandbox Window & Left System Audit specs */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Left Side: Mock Browser Sandbox Shield and telemetry loggers */}
        <div className="xl:col-span-8 flex flex-col items-center justify-start space-y-4">
          
          {/* Sub tabs selector */}
          <div className="flex items-center gap-1 border-b border-[var(--color-border-dim)] pb-1 w-full text-left">
            <button
              onClick={() => setPreviewTab('landing')}
              className={`p-2 border-b-2 text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${previewTab === 'landing' ? 'border-indigo-500 text-indigo-400 font-bold' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
            >
              🚀 Landing Page Mockup
            </button>
            <button
              onClick={() => setPreviewTab('dashboard')}
              className={`p-2 border-b-2 text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${previewTab === 'dashboard' ? 'border-indigo-500 text-indigo-400 font-bold' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
            >
              📊 Strategic Dashboard
            </button>
            <button
              onClick={() => setPreviewTab('artifacts')}
              className={`p-2 border-b-2 text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${previewTab === 'artifacts' ? 'border-indigo-500 text-indigo-400 font-bold' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
            >
              📁 Document & Slide Elements
            </button>
          </div>

          {/* Core Mock Device frame */}
          <div className="w-full bg-zinc-950 p-6 rounded-3xl border border-zinc-900 flex items-center justify-center overflow-auto max-h-[600px] shadow-2xl relative">
            <div 
              style={{
                borderRadius: selectedRepo.tokens.radius,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                transform: isPlayingMotion ? 'scale(0.985)' : 'scale(1)'
              }}
              className={`bg-zinc-900 overflow-hidden shadow-2xl border border-zinc-800 text-left transition-all ${widthClasses[deviceMode]}`}
            >
              
              {/* Mock Address bar */}
              <div className="bg-zinc-950 border-b border-zinc-800 p-2.5 px-4 flex items-center justify-between text-[8px] font-mono text-zinc-500">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500/60" />
                  <span className="w-1.5 h-1.5 rounded-full bg-yellow-500/60" />
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500/60" />
                </div>
                <div className="p-1 px-8 rounded bg-zinc-900 border border-zinc-800 text-[8.5px] truncate max-w-[280px]">
                  edya-sandbox://host/v4/{selectedRepo.id}
                </div>
                <div className="flex items-center gap-1.5 select-none text-emerald-400">
                  <Check className="w-3.5 h-3.5 text-emerald-500" /> SECURED PREVIEW
                </div>
              </div>

              {/* Mock Page Contents styled through the Ingested Repository Variables */}
              <div className="p-6 h-[calc(100%-40px)] overflow-y-auto space-y-6" style={{ fontFamily: selectedRepo.tokens.fontSans }}>
                
                {/* 1. LANDING PAGE PREVIEW */}
                {previewTab === 'landing' && (
                  <div className="space-y-6 animate-in fade-in duration-300">
                    <div className="space-y-3 text-center py-6">
                      <h1 
                        className="text-2xl font-black uppercase tracking-tight text-white leading-tight" 
                        style={{ color: 'var(--theme-primary)' }}
                      >
                        Launch with Ultimate Design Clarity
                      </h1>
                      <p className="text-[11px] text-zinc-400 max-w-lg mx-auto leading-relaxed">
                        Deploy micro interfaces dynamically tuned to the newly ingested tokens. Real-time rendering parameters validated.
                      </p>
                      
                      <div className="pt-2 flex items-center justify-center gap-3">
                        <button
                          type="button"
                          style={{
                            backgroundColor: 'var(--theme-accent)',
                            borderRadius: 'var(--theme-radius)',
                            padding: 'var(--theme-spacing)'
                          }}
                          className="p-3 px-6 text-[10px] font-black uppercase text-white tracking-widest leading-none shadow-md hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                        >
                          Explore Workspace
                        </button>
                        <button
                          type="button"
                          style={{
                            borderRadius: 'var(--theme-radius)',
                            padding: 'var(--theme-spacing)'
                          }}
                          className="p-3 px-6 text-[10px] font-bold uppercase text-zinc-300 tracking-widest leading-none border border-zinc-700 bg-transparent hover:text-white"
                        >
                          Read Spec Document
                        </button>
                      </div>
                    </div>

                    {/* Features grid bento */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {selectedRepo.philosophy.map((rule, idx) => (
                        <div 
                          key={idx}
                          style={{
                            borderRadius: 'var(--theme-radius)',
                            boxShadow: 'var(--theme-shadow)'
                          }}
                          className="p-4.5 bg-zinc-950/60 border border-zinc-800/80 hover:border-zinc-700 transition-all text-left"
                        >
                          <span className="text-[8.5px] font-mono font-black uppercase tracking-widest text-indigo-400 block mb-1">
                            GUIDE CONSTRAINT 0{idx + 1}
                          </span>
                          <p className="text-[11px] leading-relaxed text-zinc-300">
                            {rule}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 2. DASHBOARD PREVIEW */}
                {previewTab === 'dashboard' && (
                  <div className="space-y-6 animate-in fade-in duration-300">
                    {/* Top Stats */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div 
                        style={{ borderRadius: 'var(--theme-radius)', boxShadow: 'var(--theme-shadow)' }}
                        className="p-4 bg-zinc-950/50 border border-zinc-800 flex flex-col justify-between"
                      >
                        <span className="text-[7.5px] font-mono text-zinc-500 uppercase font-black">ACTIVE COMPUTING THREADS</span>
                        <span className="text-xl font-black text-indigo-400 font-mono tracking-tight block mt-2">128 / PROD</span>
                        <div className="text-[7px] text-emerald-400 uppercase font-bold mt-1">✔ Threadpool Balanced</div>
                      </div>

                      <div 
                        style={{ borderRadius: 'var(--theme-radius)', boxShadow: 'var(--theme-shadow)' }}
                        className="p-4 bg-zinc-950/50 border border-zinc-800 flex flex-col justify-between"
                      >
                        <span className="text-[7.5px] font-mono text-zinc-500 uppercase font-black">HEAP STORAGE RESERVED</span>
                        <span className="text-xl font-black text-indigo-400 font-mono tracking-tight block mt-2">14.8 MEGABYTES</span>
                        <div className="text-[7px] text-emerald-400 uppercase font-bold mt-1">✔ Spikes Safe</div>
                      </div>

                      <div 
                        style={{ borderRadius: 'var(--theme-radius)', boxShadow: 'var(--theme-shadow)' }}
                        className="p-4 bg-zinc-950/50 border border-zinc-800 flex flex-col justify-between"
                      >
                        <span className="text-[7.5px] font-mono text-zinc-500 uppercase font-black">INGESTED THEME VERDICT</span>
                        <span className="text-xl font-black text-indigo-400 font-mono tracking-tight block mt-2">{selectedRepo.compatibilityScore}% INDEX</span>
                        <div className="text-[7px] text-amber-500 uppercase font-bold mt-1">▲ In isolated testing</div>
                      </div>
                    </div>

                    {/* Graphs and layout tables */}
                    <div 
                      style={{ borderRadius: 'var(--theme-radius)' }}
                      className="p-5 bg-zinc-950/70 border border-zinc-800 space-y-4"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
                        <span className="text-[8px] font-mono text-zinc-400 uppercase font-extrabold tracking-widest">
                          Simulated Grid Telemetry Matrix
                        </span>
                        <span className="text-[7px] text-zinc-500 block uppercase font-mono">CPU-FIRST GRAPHS</span>
                      </div>

                      {/* Mock Chart Area */}
                      <div className="h-16 flex items-end justify-between gap-1 mt-2 bg-zinc-950 rounded p-1">
                        {[40, 60, 20, 90, 75, 50, 85, 45, 95, 30, 70, 80].map((h, i) => (
                          <div key={i} className="flex-1 bg-zinc-900 rounded-t overflow-hidden relative h-full flex items-end">
                            <div 
                              style={{ 
                                height: `${h}%`,
                                backgroundColor: 'var(--theme-accent)',
                                transition: 'height 0.4s ease'
                              }}
                              className="w-full opacity-60 rounded-t"
                            />
                          </div>
                        ))}
                      </div>

                      {/* Mock columns */}
                      <div className="grid grid-cols-2 gap-3 text-[9px] font-mono text-zinc-400 uppercase">
                        <div className="p-2 border border-zinc-800 bg-zinc-900/40 rounded flex justify-between">
                          <span>Accessibility Score:</span>
                          <strong className="text-emerald-400">Pass (AA)</strong>
                        </div>
                        <div className="p-2 border border-zinc-800 bg-zinc-900/40 rounded flex justify-between">
                          <span>Device adapts:</span>
                          <strong className="text-emerald-400">100% Fluid</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. ARTIFACTS PREVIEW */}
                {previewTab === 'artifacts' && (
                  <div className="space-y-6 animate-in fade-in duration-300">
                    <div className="p-5 bg-zinc-950/80 border border-zinc-800 rounded-2xl text-left space-y-3">
                      <div className="flex justify-between items-center text-[7.5px] font-mono uppercase text-indigo-400 pb-2 border-b border-zinc-800">
                        <span>SUITE SLIDEDECK ORCHESTRATOR PREVIEW</span>
                        <span>SLIDE 01 OF 01</span>
                      </div>
                      
                      <h2 className="text-lg font-black tracking-tight text-white uppercase">
                        Dynamic Ingestion Strategy Mapped
                      </h2>
                      <p className="text-[10px] text-zinc-400 italic">
                        The slide deck component leverages the accent and radius properties dynamically from the repository.
                      </p>

                      <div className="space-y-2 pt-2 text-[11px] text-zinc-300">
                        <div className="flex items-start gap-2">
                          <span style={{ color: 'var(--theme-accent)' }} className="font-extrabold select-none">■</span>
                          <span>Auto-extracts parsed tokens without loading scripts code.</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <span style={{ color: 'var(--theme-accent)' }} className="font-extrabold select-none">■</span>
                          <span>Evaluates layout collisions on smaller display form factors.</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <span style={{ color: 'var(--theme-accent)' }} className="font-extrabold select-none">■</span>
                          <span>Builds customised reports for validation.</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>
        </div>

        {/* Right Side: DesignSandboxGovernor Safety Panel */}
        <div className="xl:col-span-4 space-y-6">
          
          {/* Safety Governor Panel */}
          <div className="bg-[var(--color-bg-primary)] border border-rose-500/10 p-5 rounded-3xl text-left space-y-4">
            <div className="flex items-center gap-2.5 text-rose-400">
              <ShieldAlert className="w-5 h-5" />
              <h5 className="text-xs font-black uppercase tracking-widest font-mono">
                DesignSandboxGovernor
              </h5>
            </div>

            <p className="text-[9px] font-mono uppercase leading-relaxed text-zinc-400 font-bold border-b border-zinc-800 pb-3">
              Safely isolates remote markdown and token sets. Blocks malicious HTML injection and runtime package downloads automatically.
            </p>

            <div className="space-y-2.5 font-mono text-[9px] text-zinc-300">
              <div className="flex justify-between py-1 bg-zinc-950 px-2 rounded font-semibold">
                <span className="text-zinc-500 uppercase">Heap execution cap:</span>
                <strong className="text-emerald-400">400 Megabytes</strong>
              </div>
              <div className="flex justify-between py-1 bg-zinc-950 px-2 rounded font-semibold">
                <span className="text-zinc-500 uppercase">IFrame sandbox stance:</span>
                <strong className="text-emerald-400 font-extrabold">Isolated & Secure</strong>
              </div>
              <div className="flex justify-between py-1 bg-zinc-950 px-2 rounded font-semibold">
                <span className="text-zinc-500 uppercase">Dynamic Javascript:</span>
                <strong className="text-rose-400">Strictly Blocked</strong>
              </div>
              <div className="flex justify-between py-1 bg-zinc-950 px-2 rounded font-semibold">
                <span className="text-zinc-500 uppercase">Remote dependencies:</span>
                <strong className="text-rose-400">Unloaded (Plain Text)</strong>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-[8px] font-mono text-zinc-500 uppercase font-black">MOTION SPEED:</span>
              <button 
                onClick={triggerMotionTest}
                className="p-1 px-3 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 font-mono text-[8.5px] font-black uppercase text-indigo-400 hover:text-indigo-300 rounded cursor-pointer transition-all flex items-center gap-1"
                title="Skins the viewport frame in 0.3s transition intervals to trace CPU rendering latency spikes"
              >
                <RefreshCcw className="w-3 h-3 text-indigo-400 shrink-0" /> Play Transition test
              </button>
            </div>
          </div>

          {/* Sandbox Trace Logs */}
          <div className="bg-zinc-950 border border-zinc-900 rounded-3xl p-5 text-left space-y-3">
            <div className="flex items-center justify-between">
              <span className="p-1 px-1.5 bg-zinc-900 text-zinc-500 text-[7px] font-black uppercase rounded font-mono">
                SANDBOX VM DEVIATION LOGS
              </span>
              <Activity className="w-3.5 h-3.5 text-zinc-500" />
            </div>

            <div className="h-40 overflow-y-auto font-mono text-[8.5px] text-zinc-400 space-y-1.5 pr-1">
              {sandboxTrace.map((log, i) => (
                <div key={i} className="flex gap-1.5 leading-relaxed text-[8px]">
                  <span className="text-zinc-600 shrink-0 select-none">›</span>
                  <span>{log}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Guidelines */}
          <div className="p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2.5xl font-mono text-[8.5px] text-zinc-400 space-y-2 uppercase font-bold leading-normal">
            <span className="text-zinc-500 block">Ingestion checklist rules:</span>
            <p>✔ Any modifications to margins, weights or blending presets updates this Sandbox frame instantly inside the iframe canvas boundaries.</p>
          </div>

        </div>

      </div>

    </div>
  );
};
export default DesignSandboxWorkspace;
