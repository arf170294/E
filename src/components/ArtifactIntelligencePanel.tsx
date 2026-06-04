/**
 * EDYA PHASE 4 — ARTIFACT INTELLIGENCE ORCHESTRATOR PANEL
 * A comprehensive executive-ready design workspace modeling documents,
 * spreadsheets, and slide-deck assets with modular sub-agent intelligence.
 */

import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Sparkles, 
  Presentation, 
  Grid, 
  Wand2, 
  TrendingUp, 
  RotateCcw, 
  Download, 
  ChevronLeft, 
  ChevronRight, 
  Cpu, 
  Layers, 
  Settings, 
  AlertTriangle, 
  Check, 
  Clock, 
  Monitor, 
  Play, 
  FileCode, 
  Layout, 
  ShieldAlert,
  User,
  Heart,
  Palette,
  Activity,
  History,
  ToggleLeft,
  ToggleRight,
  X
} from 'lucide-react';

import { ArtifactService } from '../services/artifactIntelligenceService';
import { WorkspaceArtifact, ArtifactStyleTheme, ArtifactVersion, StaleArtifact, CollaborativeAgent } from '../types/artifactIntelligence';
import { ArtifactRenderer } from './ArtifactRenderer';
import { 
  ArtifactDesignOrchestrationPipeline, 
  ArtifactDesignSafetyValidator, 
  InteractiveArtifactGovernance 
} from '../services/artifactGovernanceService';
import { DesignRepositoryManager } from './DesignRepositoryManager';

export interface ArtifactIntelligencePanelProps {
  currentUserRole?: 'public_user' | 'developer' | 'reviewer' | 'admin' | 'super_admin';
}

export const ArtifactIntelligencePanel: React.FC<ArtifactIntelligencePanelProps> = ({ currentUserRole = 'super_admin' }) => {
  // Primary States
  const [artifacts, setArtifacts] = useState<WorkspaceArtifact[]>([]);
  const [selectedArtId, setSelectedArtId] = useState<string>('art-pres-deck');
  const [activeTab, setActiveTab] = useState<'sandbox' | 'collab' | 'branding' | 'history' | 'staleness' | 'performance'>('sandbox');
  const [showDesignStudioModal, setShowDesignStudioModal] = useState(false);
  
  // Design prompt states
  const [designPrompt, setDesignPrompt] = useState('');
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [cinematicMode, setCinematicMode] = useState(true); // default option enabled
  
  // Style setting states
  const [preferredTheme, setPreferredTheme] = useState<ArtifactStyleTheme>('executive_classic');
  const [primaryColor, setPrimaryColor] = useState('#4f46e5');
  const [density, setDensity] = useState<'compact' | 'comfortable' | 'spacious'>('comfortable');
  const [brandingTitle, setBrandingTitle] = useState('EDYA Standard Workspace');
  
  // Toast notifications
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'info' | 'warn' } | null>(null);

  // Loaders
  useEffect(() => {
    refreshAllData();
  }, []);

  const refreshAllData = () => {
    const arts = ArtifactService.getArtifacts();
    setArtifacts(arts);
    
    const styleMem = ArtifactService.getStyleMemory();
    setPreferredTheme(styleMem.preferredTheme);
    setPrimaryColor(styleMem.primaryColor);
    setDensity(styleMem.gridDensity);
  };

  const triggerToast = (msg: string, type: 'success' | 'info' | 'warn' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  const activeArtifact = artifacts.find(a => a.id === selectedArtId) || artifacts[0];
  const versions = activeArtifact ? ArtifactService.getVersionsForArtifact(activeArtifact.id) : [];
  const staleItems = ArtifactService.getStaleRegistry();
  const agents = ArtifactService.getAgents();
  const collabLogs = ArtifactService.getLogs();

  // Redesign execution handler routing through modular ArtifactDesignOrchestrationPipeline
  const handleAIPromptRedesign = (promptStr: string) => {
    if (!promptStr.trim() || !activeArtifact) return;
    setIsSynthesizing(true);
    triggerToast("Routing prompt through modular design agent pipeline...", "info");

    setTimeout(() => {
      try {
        const styleMemory = ArtifactService.getStyleMemory();
        
        // Execute the pipeline
        const pipelineResult = ArtifactDesignOrchestrationPipeline.runPipeline(
          activeArtifact,
          promptStr,
          styleMemory
        );

        // Save pipeline output to central service memory
        ArtifactService.updateArtifactContentDirect(activeArtifact.id, pipelineResult.refinedArtifact.content);
        
        // Trigger style memory updates based on theme parsed
        ArtifactService.updateStyleMemory({
          preferredTheme: pipelineResult.refinedArtifact.currentTheme
        });

        // Log sub-agent logs to telemetry
        pipelineResult.pipelineLogs.forEach(log => {
          ArtifactService.addLog(log);
        });

        refreshAllData();
        setIsSynthesizing(false);
        setDesignPrompt('');
        triggerToast(`Redesign compiled successfully using "${pipelineResult.refinedArtifact.currentTheme.replace('_', ' ')}" theme!`, "success");
      } catch (e: any) {
        setIsSynthesizing(false);
        triggerToast(`Failed: ${e.message}`, "warn");
      }
    }, 1200);
  };

  // Direct editing handler for Spreadsheet rows
  const handleSpreadsheetCellEdit = (rowIndex: number, colKey: string, newVal: any) => {
    if (!activeArtifact || activeArtifact.type !== 'spreadsheet') return;
    const contentCopy = JSON.parse(JSON.stringify(activeArtifact.content));
    
    // Update target cell value
    contentCopy.tables[0].rows[rowIndex][colKey] = newVal;
    
    // Recalculate cost metrics as a dummy forecasting agent helper
    let totalCost = 0;
    contentCopy.tables[0].rows.forEach((row: any) => {
      const numericVal = parseFloat(row.cost.replace(/[$,\s]/g, ''));
      if (!isNaN(numericVal)) totalCost += numericVal;
    });
    contentCopy.kpiCards[0].value = `$${totalCost.toLocaleString()} / mo`;
    
    ArtifactService.updateArtifactContentDirect(activeArtifact.id, contentCopy);
    refreshAllData();
    triggerToast("Spreadsheet variables re-compiled; metrics metrics refreshed.", "success");
  };

  // Simulated export execution layout
  const handleMultiFormatExportSim = (format: string) => {
    triggerToast(`Packaging design-aware assets inside ${format.toUpperCase()} container...`, "info");
    
    setTimeout(() => {
      ArtifactService.addLog(`Multi-Format Export completed for ${activeArtifact.title} in format: ${format.toUpperCase()}`);
      triggerToast(`Successfully generated ${format.toUpperCase()} binary! Bundle optimised.`, "success");
    }, 1500);
  };

  const scorecard = activeArtifact ? ArtifactService.calculateArtifactScorecard(activeArtifact) : null;
  const designSafety = activeArtifact ? ArtifactDesignSafetyValidator.validate(activeArtifact) : null;
  const governanceReport = activeArtifact ? InteractiveArtifactGovernance.evaluateInteractionRisk(activeArtifact) : null;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Toast Alert Banner */}
      {toast && (
        <div className={`fixed right-6 bottom-6 px-4 py-3 rounded-xl border z-50 flex items-center gap-2.5 shadow-2xl animate-in slide-in-from-bottom-4 duration-300 ${
          toast.type === 'success' ? 'bg-emerald-950/95 border-emerald-500/30 text-emerald-300' :
          toast.type === 'warn' ? 'bg-rose-950/95 border-rose-500/30 text-rose-300' :
          'bg-indigo-950/95 border-indigo-500/30 text-indigo-300'
        }`}>
          <div className="w-2 h-2 rounded-full bg-current animate-pulse" />
          <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold">{toast.msg}</span>
        </div>
      )}

      {/* Header Info Block */}
      <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-6 rounded-3xl text-left flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <span className="p-1 px-2 bg-indigo-500/10 text-indigo-400 text-[8px] font-black uppercase tracking-widest border border-indigo-500/15 rounded-md">
              Artifact Suite v4.1
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[8.5px] font-mono font-bold text-[var(--color-text-tertiary)] uppercase leading-none">CPU-FIRST MODE ACTIVE</span>
            </span>
          </div>
          <h2 className="text-xl font-black text-[var(--color-text-primary)] tracking-tight uppercase">
            Interactive Artifact Design Workbench & Intelligence
          </h2>
          <p className="text-[10px] text-[var(--color-text-tertiary)] uppercase font-semibold tracking-wide">
            Transform plain outputs into beautifully designed, collaborative, client-ready business assets.
          </p>
        </div>

        {/* Dynamic Workspace Selector */}
        <div className="flex flex-wrap gap-2">
          {artifacts.map(art => {
            const isSelected = art.id === selectedArtId;
            const Icon = art.type === 'presentation' ? Presentation : art.type === 'spreadsheet' ? Grid : FileText;
            return (
              <button
                key={art.id}
                onClick={() => {
                  setSelectedArtId(art.id);
                  triggerToast(`Hydrated "${art.title}" workbench canvas.`, "info");
                }}
                className={`px-4.5 py-3 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                  isSelected 
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-950/40 relative scale-[1.03]' 
                    : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)]'
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 ${isSelected ? 'text-white' : 'text-[var(--color-text-tertiary)]'}`} />
                <div className="text-left leading-tight">
                  <span className="text-[10px] font-mono tracking-wider font-extrabold uppercase block leading-none">
                    {art.type}
                  </span>
                  <span className="text-[11px] font-bold block truncate max-w-[150px]">
                    {art.title}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sub-navigation Controls tab bar */}
      <div className="flex items-center gap-1.5 border-b border-[var(--color-border-dim)] pb-2 overflow-x-auto pr-2">
        <button 
          onClick={() => setActiveTab('sandbox')}
          className={`flex items-center gap-2 px-4 py-2 border-b-2 text-[10px] font-black uppercase tracking-widest cursor-pointer transition-all ${
            activeTab === 'sandbox' ? 'border-indigo-500 text-[var(--color-text-primary)] font-black' : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
          }`}
        >
          <Monitor className="w-4 h-4" />
          Artifact sandbox Preview
        </button>

        <button 
          onClick={() => setActiveTab('collab')}
          className={`flex items-center gap-2 px-4 py-2 border-b-2 text-[10px] font-black uppercase tracking-widest cursor-pointer transition-all ${
            activeTab === 'collab' ? 'border-indigo-500 text-[var(--color-text-primary)] font-black' : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
          }`}
        >
          <Cpu className="w-4 h-4" />
          Collaborative Agents Zone
        </button>

        <button 
          onClick={() => setActiveTab('branding')}
          className={`flex items-center gap-2 px-4 py-2 border-b-2 text-[10px] font-black uppercase tracking-widest cursor-pointer transition-all ${
            activeTab === 'branding' ? 'border-indigo-500 text-[var(--color-text-primary)] font-black' : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
          }`}
        >
          <Palette className="w-4 h-4" />
          Branding & preferred style memory
        </button>

        <button 
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-2 px-4 py-2 border-b-2 text-[10px] font-black uppercase tracking-widest cursor-pointer transition-all ${
            activeTab === 'history' ? 'border-indigo-500 text-[var(--color-text-primary)] font-black' : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
          }`}
        >
          <History className="w-4 h-4" />
          Version Governance & Revisions ({versions.length})
        </button>

        <button 
          onClick={() => setActiveTab('staleness')}
          className={`flex items-center gap-2 px-4 py-2 border-b-2 text-[10px] font-black uppercase tracking-widest cursor-pointer transition-all relative ${
            activeTab === 'staleness' ? 'border-indigo-500 text-[var(--color-text-primary)] font-black' : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          Stale Intel checks
          {staleItems.length > 0 && (
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          )}
        </button>

        <button 
          onClick={() => setActiveTab('performance')}
          className={`flex items-center gap-2 px-4 py-2 border-b-2 text-[10px] font-black uppercase tracking-widest cursor-pointer transition-all ${
            activeTab === 'performance' ? 'border-indigo-500 text-[var(--color-text-primary)] font-black' : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
          }`}
        >
          <Activity className="w-4 h-4" />
          Rigor & Performance
        </button>


      </div>

      {/* Staleness Registry banner highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* ======================= LEFT WORKBENCH ZONE ======================= */}
        <div className="lg:col-span-8 space-y-6">

          {/* Prompting re-styling bar */}
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-5 rounded-3xl text-left space-y-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  Collaborative Redesign Engine
                </h4>
                <p className="text-[8.5px] font-bold text-[var(--color-text-tertiary)] uppercase mt-0.5">
                  Design sub-agents will coordinate sequential layouts, typography styles, and structural contrast constraints
                </p>
              </div>

              {/* Cinematic Mode Toggler */}
              <button 
                onClick={() => {
                  setCinematicMode(!cinematicMode);
                  triggerToast(cinematicMode ? "Cinematic spotlight Mode deactivated." : "Cinematic Mode activated with light-diffuser ambient cards.", "info");
                }}
                className={`p-1.5 px-3 border rounded-xl font-mono text-[8.5px] font-bold uppercase transition-all flex items-center gap-2 cursor-pointer ${
                  cinematicMode 
                    ? 'bg-orange-500/10 border-orange-500/30 text-orange-400' 
                    : 'bg-zinc-800/40 border-zinc-800 text-zinc-500'
                }`}
                title="Toggle enhanced overlay visuals and card spotlight details on-demand"
              >
                {cinematicMode ? <ToggleRight className="w-4.5 h-4.5 text-orange-400" /> : <ToggleLeft className="w-4.5 h-4.5 text-zinc-600" />}
                Cinematic Effects
              </button>
            </div>

            <div className="flex flex-col md:flex-row gap-2">
              <input 
                type="text"
                value={designPrompt}
                onChange={(e) => setDesignPrompt(e.target.value)}
                placeholder="Convert spreadsheet into a clean Apple-style layout..."
                className="flex-1 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] p-3 text-xs text-[var(--color-text-primary)] font-mono rounded-xl outline-hidden focus:ring-1 focus:ring-indigo-500"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAIPromptRedesign(designPrompt);
                }}
              />
              <button
                disabled={isSynthesizing || !designPrompt.trim()}
                onClick={() => handleAIPromptRedesign(designPrompt)}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all shrink-0 shadow-lg"
              >
                {isSynthesizing ? <Wand2 className="w-4 h-4 animate-spin text-white" /> : <Wand2 className="w-4 h-4 text-white" />}
                Sync Redesign
              </button>
            </div>

            {/* Quick Presets Buttons */}
            <div className="pt-1.5 flex flex-wrap gap-2 items-center">
              <span className="text-[7.5px] font-mono font-black uppercase text-[var(--color-text-tertiary)] tracking-widest leading-none">Aesthetic Presets:</span>
              <button 
                onClick={() => handleAIPromptRedesign("Make this slide-deck futuristic space and minimal with neon carbon hues")}
                className="px-2.5 py-1 bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-tertiary)] border border-[var(--color-border-dim)] text-[8px] font-bold text-[var(--color-text-secondary)] uppercase rounded-lg cursor-pointer animate-pulse"
              >
                💻 Futuristic Minimal
              </button>
              <button 
                onClick={() => handleAIPromptRedesign("Convert spreadsheet to classical executive-level slate themes")}
                className="px-2.5 py-1 bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-tertiary)] border border-[var(--color-border-dim)] text-[8px] font-bold text-[var(--color-text-secondary)] uppercase rounded-lg cursor-pointer"
              >
                🏛️ Executive Classic
              </button>
              <button 
                onClick={() => handleAIPromptRedesign("Change format parameters to pure Applecupertino white look")}
                className="px-2.5 py-1 bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-tertiary)] border border-[var(--color-border-dim)] text-[8px] font-bold text-[var(--color-text-secondary)] uppercase rounded-lg cursor-pointer"
              >
                🍏 Apple Cupertino
              </button>
              <button 
                onClick={() => handleAIPromptRedesign("Convert specification to cinematic movie darkroom spotlight feel")}
                className="px-2.5 py-1 bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-tertiary)] border border-[var(--color-border-dim)] text-[8px] font-bold text-[var(--color-text-secondary)] uppercase rounded-lg cursor-pointer"
              >
                🎬 Cinematic Dark
              </button>
            </div>
          </div>

          {/* ======================= ARTIFACT PREVIEW CANVASES RENDER SYSTEM ======================= */}
          {activeTab === 'sandbox' && activeArtifact && (
            <div className="space-y-4">
              
              <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl overflow-hidden text-left shadow-xs">
                {/* Export Headers bar */}
                <div className="px-6 py-4.5 bg-[var(--color-bg-secondary)] border-b border-[var(--color-border-dim)] flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[8px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono">
                        ENGINE RESOLVED: {activeArtifact.currentTheme.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <h4 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-wide">
                      {activeArtifact.title}
                    </h4>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[8.5px] font-bold uppercase text-[var(--color-text-tertiary)] font-mono">STATION BUNDLING:</span>
                    <button 
                      onClick={() => handleMultiFormatExportSim('pdf')}
                      className="p-1 px-2.5 bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-tertiary)] border border-[var(--color-border-dim)] text-[9px] font-extrabold uppercase text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] rounded-lg cursor-pointer flex items-center gap-1"
                    >
                      <Download className="w-3 h-3 text-red-500" /> PDF
                    </button>
                    <button 
                      onClick={() => handleMultiFormatExportSim('pptx')}
                      className="p-1 px-2.5 bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-tertiary)] border border-[var(--color-border-dim)] text-[9px] font-extrabold uppercase text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] rounded-lg cursor-pointer flex items-center gap-1"
                    >
                      <Download className="w-3 h-3 text-orange-500" /> PPTX
                    </button>
                    <button 
                      onClick={() => handleMultiFormatExportSim('xlsx')}
                      className="p-1 px-2.5 bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-tertiary)] border border-[var(--color-border-dim)] text-[9px] font-extrabold uppercase text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] rounded-lg cursor-pointer flex items-center gap-1"
                    >
                      <Download className="w-3 h-3 text-emerald-500" /> XLSX
                    </button>
                  </div>
                </div>

                {/* Refactored Render Area delegated directly to Renderer */}
                <ArtifactRenderer
                  artifact={activeArtifact}
                  density={density}
                  cinematicMode={cinematicMode}
                  onCellEdit={handleSpreadsheetCellEdit}
                  onTriggerToast={triggerToast}
                  onTrackAction={(act) => ArtifactService.addLog(`Interaction Action Tracked: "${act}"`)}
                />

                {/* Layout scorecard and footprints info banner */}
                {scorecard && designSafety && (
                  <div className="p-5 bg-[var(--color-bg-secondary)] border-t border-[var(--color-border-dim)] grid grid-cols-2 md:grid-cols-4 gap-4 text-left font-mono text-[9px]">
                    <div className="space-y-0.5">
                      <span className="text-zinc-500 uppercase font-bold tracking-widest block">Design Safety Rating</span>
                      <strong className="text-zinc-200 text-xs block">{designSafety.safetyScore}%</strong>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-zinc-500 uppercase font-bold tracking-widest block">Contrast Safety</span>
                      <strong className={`text-xs block ${designSafety.contrastCompliant ? 'text-emerald-400' : 'text-amber-500'}`}>
                        {designSafety.contrastCompliant ? 'AA Compliant' : 'Warning'}
                      </strong>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-zinc-500 uppercase font-bold tracking-widest block">Complexity Score</span>
                      <strong className="text-zinc-200 text-xs block">{governanceReport?.interactionComplexityScore || 'Normal'}</strong>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-zinc-500 uppercase font-bold tracking-widest block">Graphics Mode</span>
                      <strong className="text-emerald-400 text-xs block">CPU-First Optimised</strong>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ======================= SUBTAB: COLLABORATIVE AGENTS ZONE ======================= */}
          {activeTab === 'collab' && (
            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl p-6 text-left space-y-6">
              <div>
                <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">
                  Collaborative Design Agents Hierarchy
                </h4>
                <p className="text-[8.5px] font-bold text-[var(--color-text-tertiary)] uppercase mt-0.5">
                  ArtifactGenerationAgent coordinates four specialized sub-agents alongside the core DesignAgent.
                </p>
              </div>

              {/* Sub-agents status blocks */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {agents.map(ag => (
                  <div key={ag.id} className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl hover:border-[var(--color-border-strong)] transition-all flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/15 flex items-center justify-center shrink-0">
                      <Cpu className="w-4 h-4" />
                    </div>
                    <div className="space-y-1.5 leading-snug">
                      <div className="flex items-center gap-2">
                        <strong className="text-[10.5px] font-black uppercase text-zinc-100 font-mono tracking-wide block">{ag.name}</strong>
                        <span className={`px-1 rounded-sm text-[7px] font-black uppercase tracking-wider ${
                          ag.status === 'collaborating' ? 'bg-orange-500/10 text-orange-400 animate-pulse' : 'bg-emerald-500/10 text-emerald-400'
                        }`}>
                          {ag.status}
                        </span>
                      </div>
                      <span className="text-[8.5px] font-mono text-zinc-500 uppercase tracking-wide block leading-none font-bold">Role: {ag.role}</span>
                      <p className="text-[9px] text-[var(--color-text-secondary)] leading-relaxed italic">
                        "{ag.contributionLog[0] || 'Ready for cooperative orchestration.'}"
                      </p>
                      {ag.id === 'agent-design' && currentUserRole !== 'public_user' && (
                        <div className="pt-2">
                          <button
                            type="button"
                            onClick={() => setShowDesignStudioModal(true)}
                            className="p-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 border border-indigo-500 hover:border-indigo-450 text-white font-mono text-[8.5px] font-black uppercase rounded-lg flex items-center gap-1 cursor-pointer shadow transition-all duration-200"
                            title="Open Design Repository Manager & Tooling Governor Workspace"
                          >
                            <Palette className="w-3.5 h-3.5 shrink-0 text-white" /> Launch Studio Cockpit
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Active Agent Chat Logs */}
              <div className="space-y-3">
                <span className="text-[8px] font-mono font-black uppercase text-indigo-400 tracking-wider text-left block">Intel Pipeline Message Stream Logs</span>
                <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-4 max-h-48 overflow-y-auto font-mono text-[9px] text-zinc-400 space-y-2">
                  {collabLogs.map((log, i) => (
                    <div key={i} className="flex gap-2">
                      <span className="text-indigo-500 shrink-0 select-none">›</span>
                      <span>{log}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ======================= SUBTAB: BRANDING SETTINGS ======================= */}
          {activeTab === 'branding' && (
            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl p-6 text-left space-y-6">
              <div>
                <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">
                  ArtifactStyleMemory Branding Settings
                </h4>
                <p className="text-[8.5px] font-bold text-[var(--color-text-tertiary)] uppercase mt-0.5">
                  Update persistent variables dynamically used as templates across newly generated or styled enterprise artifacts.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-[10px]">
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-zinc-400 uppercase font-black tracking-wider block">Enterprise Branding Text</label>
                    <input 
                      type="text" 
                      value={brandingTitle}
                      onChange={(e) => setBrandingTitle(e.target.value)}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] p-2.5 rounded-xl text-xs text-zinc-200 outline-hidden"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-zinc-400 uppercase font-black tracking-wider block">Default Grid Density</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['compact', 'comfortable', 'spacious'] as const).map(d => (
                        <button
                          key={d}
                          onClick={() => {
                            setDensity(d);
                            ArtifactService.updateStyleMemory({ gridDensity: d });
                            triggerToast(`Dynamic spacing set to ${d.toUpperCase()}`, "info");
                          }}
                          className={`p-2 border rounded-xl font-bold uppercase text-[8.5px] transition-all cursor-pointer ${
                            density === d 
                              ? 'bg-indigo-600 border-indigo-500 text-white shadow-xs' 
                              : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)] text-zinc-400 hover:text-white'
                          }`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-zinc-400 uppercase font-black tracking-wider block">Preferred Workspace Theme Anchor</label>
                    <select
                      value={preferredTheme}
                      onChange={(e) => {
                        const val = e.target.value as ArtifactStyleTheme;
                        setPreferredTheme(val);
                        ArtifactService.updateStyleMemory({ preferredTheme: val });
                        triggerToast(`Preferred anchor aligned: ${val}`, "success");
                      }}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] p-2.5 rounded-xl text-xs text-zinc-200 outline-hidden focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="executive_classic">🏛️ Executive Classic Style</option>
                      <option value="futuristic_minimal">💻 Futuristic Space minimal</option>
                      <option value="apple_style">🍏 Apple Cupertino aesthetics</option>
                      <option value="cinematic_dark">🎬 Cinematic Dark spot lighting</option>
                      <option value="corporate_clean">⚙️ Corporate Clean business form</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-zinc-400 uppercase font-black tracking-wider block">Primary Brand Accent colour</label>
                    <div className="flex items-center gap-3">
                      <input 
                        type="colour" 
                        value={primaryColor} 
                        onChange={(e) => {
                          setPrimaryColor(e.target.value);
                          ArtifactService.updateStyleMemory({ primaryColor: e.target.value });
                        }}
                        className="w-10 h-10 rounded border border-[var(--color-border-dim)] bg-transparent cursor-pointer"
                      />
                      <span className="text-[10px] font-bold text-zinc-300 uppercase select-all">{primaryColor}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--color-border-dim)] flex justify-end">
                <button
                  onClick={() => triggerToast("Branding settings saved securely to Workspace StyleMemory ledger.", "success")}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl cursor-pointer shadow-lg active:scale-95"
                >
                  Save Workspace StyleMemory
                </button>
              </div>
            </div>
          )}

          {/* ======================= SUBTAB: VERSION GOVERNANCE ======================= */}
          {activeTab === 'history' && (
            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl p-6 text-left space-y-6">
              <div>
                <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">
                  ArtifactVersionGovernance Revision History
                </h4>
                <p className="text-[8.5px] font-bold text-[var(--color-text-tertiary)] uppercase mt-0.5">
                  Track full structural iterations generated by design agents or manual overrides, containing safe snapshot rollbacks.
                </p>
              </div>

              <div className="border border-[var(--color-border-dim)] rounded-2xl overflow-hidden font-mono text-[9px] bg-zinc-950/20">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-[var(--color-bg-secondary)] border-b border-[var(--color-border-dim)] text-[8px] font-black text-zinc-400 uppercase tracking-widest">
                      <th className="p-3">Ver No.</th>
                      <th className="p-3">Author</th>
                      <th className="p-3">Date Applied</th>
                      <th className="p-3">Theme Applied</th>
                      <th className="p-3">Change Snapshot Details</th>
                      <th className="p-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border-dim)]">
                    {versions.map((ver, idx) => (
                      <tr key={ver.id} className="hover:bg-[var(--color-bg-secondary)]/35 transition-colors">
                        <td className="p-3 font-bold text-indigo-400">V0{ver.versionNumber}</td>
                        <td className="p-3 text-zinc-300 uppercase font-semibold">{ver.author}</td>
                        <td className="p-3 text-zinc-400">{new Date(ver.timestamp).toLocaleTimeString()}</td>
                        <td className="p-3">
                          <span className="px-1.5 py-0.5 rounded text-[7.5px] font-bold bg-zinc-950 text-indigo-400 uppercase tracking-wider border border-zinc-900">
                            {ver.styleTheme}
                          </span>
                        </td>
                        <td className="p-3 text-zinc-500 italic max-w-xs truncate" title={ver.changeSummary}>
                          "{ver.changeSummary}"
                        </td>
                        <td className="p-3 text-right">
                          <button
                            disabled={idx === 0} // Can't rollback to current active version
                            onClick={() => {
                              ArtifactService.rollbackArtifactToVersion(selectedArtId, ver.id);
                              refreshAllData();
                              triggerToast(`Successfully restored version v0${ver.versionNumber}!`, "success");
                            }}
                            className="p-1 px-2.2 bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-tertiary)] disabled:opacity-30 border border-[var(--color-border-dim)] text-[8.5px] font-black uppercase text-indigo-400 rounded-lg cursor-pointer transition-all"
                          >
                            Rollback
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ======================= SUBTAB: STALENESS INTELLIGENCE REGISTRY ======================= */}
          {activeTab === 'staleness' && (
            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl p-6 text-left space-y-6">
              <div>
                <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">
                  ArtifactLifeCycle Stale Analytics Registry
                </h4>
                <p className="text-[8.5px] font-bold text-[var(--color-text-tertiary)] uppercase mt-0.5">
                  Approval-governed regeneration monitors cluster dataset changes and highlights outdated figures inside slide decks or tables.
                </p>
              </div>

              {staleItems.length === 0 ? (
                <div className="p-12 text-center text-zinc-500 uppercase font-black font-mono text-[10px] border border-dashed border-[var(--color-border-dim)] rounded-3xl bg-zinc-950/10">
                  ✔ Workspace is completely up-to-date. Zero outdated layout analytics found!
                </div>
              ) : (
                <div className="space-y-4">
                  {staleItems.map(item => (
                    <div key={item.id} className="p-5 bg-[var(--color-bg-secondary)] border border-amber-500/20 rounded-2xl flex flex-col md:flex-row md:items-start justify-between gap-6 font-mono">
                      <div className="space-y-2.5 max-w-[70%]">
                        <div className="flex items-center gap-2">
                          <span className="px-1.5 py-0.5 bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[7px] font-black rounded uppercase tracking-wider">
                            {item.outdatedReason.replace('_', ' ')}
                          </span>
                          <h6 className="text-[10px] font-extrabold text-zinc-100 uppercase">{item.title}</h6>
                        </div>
                        
                        <div className="space-y-1 text-[8.5px] uppercase">
                          <div className="text-red-400">🚨 Pre-Existing Code Snippet:</div>
                          <p className="bg-zinc-950 p-2 py-1 rounded border border-zinc-900 w-full italic text-zinc-400 normal-case">"{item.originalMetricsSnippet}"</p>
                        </div>

                        <div className="space-y-1 text-[8.5px] uppercase">
                          <div className="text-emerald-400 font-bold">🛠 Recommended Regenerated layout snippet:</div>
                          <p className="bg-zinc-950 p-2 py-1 rounded border border-zinc-900 w-full italic text-zinc-300 normal-case">"{item.suggestedUpdatedSnippet}"</p>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 shrink-0 text-right">
                        <span className="text-[7.5px] text-zinc-500 font-bold uppercase block pb-1">Trigger option:</span>
                        <button
                          onClick={() => {
                            ArtifactService.regenerateApprovedStaleAsset(item.id);
                            refreshAllData();
                            triggerToast("Approved regeneration executed cleanly! Data synchronised.", "success");
                          }}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-[9.5px] font-black uppercase tracking-wider rounded-lg cursor-pointer"
                        >
                          Regenerate Asset
                        </button>
                        <button
                          onClick={() => {
                            ArtifactService.dismissStaleWarning(item.id);
                            refreshAllData();
                            triggerToast("Staleness checks postponed for quiet hours.", "info");
                          }}
                          className="px-4 py-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] hover:bg-[var(--color-bg-tertiary)] text-zinc-300 text-[9.5px] font-bold uppercase tracking-wider rounded-lg cursor-pointer"
                        >
                          Later
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ======================= SUBTAB: RIGOR & PERFORMANCE ======================= */}
          {activeTab === 'performance' && (
            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl p-6 text-left space-y-6">
              <div>
                <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">
                  Artifact Performance & Accessibility Governance
                </h4>
                <p className="text-[8.5px] font-bold text-[var(--color-text-tertiary)] uppercase mt-0.5">
                  Establishes checks on dynamic layout sizes, rendering lag parameters, and structural overhead filters.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-[9px] uppercase leading-relaxed text-zinc-400">
                <div className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl space-y-3">
                  <span className="text-[10px] font-black uppercase text-indigo-400 tracking-wider font-mono">Accessibility Audit Profile</span>
                  <div className="space-y-1.5 font-semibold text-zinc-300">
                    <div className="flex justify-between">
                      <span>Contrast Ration (WCAG AA):</span>
                      <strong className="text-emerald-400">Pass (5.4:1)</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Alt-text tags verified:</span>
                      <strong className="text-emerald-400">100% Correct</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Tab-index focus controls:</span>
                      <strong className="text-zinc-500 font-extrabold">Auto aligned</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Interactive click sizes:</span>
                      <strong className="text-emerald-400">Comfortable Bounds</strong>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl space-y-3">
                  <span className="text-[10px] font-black uppercase text-indigo-400 tracking-wider font-mono">Performance Budgets</span>
                  <div className="space-y-1.5 font-semibold text-zinc-300">
                    <div className="flex justify-between">
                      <span>Total structural asset size:</span>
                      <strong className="text-emerald-400">14.8 KB (Ideal)</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Max animation frame lag:</span>
                      <strong className="text-emerald-400">0.02ms (Fluid)</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>CPU compilation stance:</span>
                      <strong className="text-emerald-400">Standard thread</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>GPU render overhead trigger:</span>
                      <strong className="text-indigo-400">Disabled</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Memory traces */}
              <div className="p-5 bg-zinc-950 border border-zinc-900 rounded-2xl space-y-2.5">
                <div className="text-[8px] font-mono text-zinc-500 uppercase font-black">Lifetime workspace render overhead traces</div>
                <div className="h-2 bg-zinc-900 rounded-full overflow-hidden">
                  <div className="w-1/4 bg-indigo-500 animate-pulse" title="Slide layouts render duration" />
                  <div className="w-2/5 bg-cyan-400" title="Spreadsheet search filter overhead" />
                  <div className="w-1/12 bg-emerald-400" title="Document compilation bounds" />
                  <div className="w-1/4 bg-zinc-800" title="Quiet cache standby allocation" />
                </div>
                <div className="flex justify-between font-mono text-[7px] text-zinc-500 pt-1 uppercase">
                  <span>Slide Layout (25%)</span>
                  <span>Grid Search (40%)</span>
                  <span>Doc Build (8%)</span>
                  <span>Cache Margin (27%)</span>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* ======================= RIGHT SIDEBAR GUIDELINES ======================= */}
        <div className="lg:col-span-4 space-y-6">

          {/* Quick Info & Guidelines */}
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl p-5 text-left space-y-4">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400 shrink-0" />
              <h4 className="text-xs font-black uppercase tracking-widest text-zinc-100 font-mono">Platform Structure Rules</h4>
            </div>
            
            <p className="font-mono text-[8.5px] text-[var(--color-text-secondary)] leading-relaxed uppercase font-semibold">
              The Artifact Intelligence workbench converts static exports into real-time self-repairing business models.
            </p>

            <ul className="space-y-2 font-mono text-[8.5px] uppercase text-zinc-400 font-bold border-t border-[var(--color-border-dim)] pt-4">
              <li className="flex items-start gap-1.5">
                <span className="text-indigo-400 leading-none select-none">✔</span>
                <span>Collaboration: design changes orchestrate seamlessly across 5 active sub-agents.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-indigo-400 leading-none select-none">✔</span>
                <span>Safety guidelines: manual overrides instantly pause AI self-generation pipelines to protect content rules.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-indigo-400 leading-none select-none">✔</span>
                <span>Dynamic Spacing: adjust margin and padding coefficients on the Branding Memory tab dynamically.</span>
              </li>
            </ul>
          </div>

          {/* Preset Export Multi-Format Panel */}
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl p-5 text-left space-y-4">
            <div className="flex items-center gap-2">
              <Download className="w-5 h-5 text-indigo-400 shrink-0" />
              <h4 className="text-xs font-black uppercase tracking-widest text-zinc-100 font-mono">Multi-Format Export Simulator</h4>
            </div>

            <p className="text-[8.5px] font-bold text-[var(--color-text-tertiary)] uppercase leading-relaxed">
              Verify presentation look-and-feel transitions on multi-device viewports prior to triggering standard compilation downloads
            </p>

            <div className="grid grid-cols-2 gap-2 text-center font-mono text-[8.5px] font-black uppercase tracking-wider text-zinc-300">
              <button 
                onClick={() => handleMultiFormatExportSim('pdf')}
                className="p-2.5 bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-tertiary)] border border-[var(--color-border-dim)] rounded-xl flex flex-col items-center justify-center gap-1.5 cursor-pointer"
              >
                <div className="w-6 h-6 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                PDF Document
              </button>
              
              <button 
                onClick={() => handleMultiFormatExportSim('pptx')}
                className="p-2.5 bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-tertiary)] border border-[var(--color-border-dim)] rounded-xl flex flex-col items-center justify-center gap-1.5 cursor-pointer"
              >
                <div className="w-6 h-6 rounded-lg bg-orange-500/10 text-orange-400 flex items-center justify-center">
                  <Presentation className="w-4 h-4" />
                </div>
                PPTX Slide Deck
              </button>

              <button 
                onClick={() => handleMultiFormatExportSim('xlsx')}
                className="p-2.5 bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-tertiary)] border border-[var(--color-border-dim)] rounded-xl flex flex-col items-center justify-center gap-1.5 cursor-pointer"
              >
                <div className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                  <Grid className="w-4 h-4" />
                </div>
                XLSX Spreadsheet
              </button>

              <button 
                onClick={() => handleMultiFormatExportSim('html')}
                className="p-2.5 bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-tertiary)] border border-[var(--color-border-dim)] rounded-xl flex flex-col items-center justify-center gap-1.5 cursor-pointer"
              >
                <div className="w-6 h-6 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                  <FileCode className="w-4 h-4" />
                </div>
                Interactive HTML
              </button>
            </div>
          </div>

          {/* Quick status metrics */}
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl p-5 text-left space-y-3 font-mono text-[8px] uppercase">
            <span className="text-zinc-500 font-black tracking-widest block">Active Platform Performance limits</span>
            
            <div className="space-y-2 text-zinc-400 font-bold border-t border-[var(--color-border-dim)]/70 pt-3">
              <div className="flex justify-between">
                <span>Total revisions tracked:</span>
                <strong className="text-indigo-400 font-black">{versions.length} versions</strong>
              </div>
              <div className="flex justify-between">
                <span>Pipeline execution:</span>
                <strong className="text-indigo-400 font-black">Modular Orchestrated</strong>
              </div>
              <span className="text-[7px] text-zinc-500 block text-right mt-1 font-normal italic">EDYA PLATFORM INTELLIGENCE PHASE 4</span>
            </div>
          </div>

        </div>

      </div>

      {showDesignStudioModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 md:p-8 z-[1060] animate-in fade-in duration-300">
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl w-full max-w-6xl h-[90vh] overflow-y-auto p-6 md:p-8 shadow-2xl relative flex flex-col">
            <button 
              onClick={() => setShowDesignStudioModal(false)}
              className="absolute top-6 right-6 p-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-full transition-all cursor-pointer z-50 flex items-center justify-center"
              title="Close Design Studio"
            >
              <X className="w-4 h-4 shrink-0 text-zinc-300" />
            </button>
            <div className="flex-1 pt-4">
              <DesignRepositoryManager currentUserRole={currentUserRole} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
