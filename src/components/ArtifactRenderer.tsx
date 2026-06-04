import React, { useState, useEffect } from 'react';
import { 
  Download, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  Check, 
  AlertTriangle,
  FileText,
  Activity,
  Layers
} from 'lucide-react';
import { WorkspaceArtifact, ArtifactStyleTheme } from '../types/artifactIntelligence';
import { InteractiveArtifactDesignEngine, LayoutThemeStyleConfig } from '../services/artifactDesignEngine';
import { ArtifactRenderingPerformanceGovernor } from '../services/artifactGovernanceService';

interface ArtifactRendererProps {
  artifact: WorkspaceArtifact;
  density?: 'compact' | 'comfortable' | 'spacious';
  cinematicMode?: boolean;
  onCellEdit?: (rowIndex: number, colKey: string, newVal: string) => void;
  onTrackAction?: (actionName: string) => void;
  onTriggerToast?: (msg: string, type: 'success' | 'info' | 'warn') => void;
}

export const ArtifactRenderer: React.FC<ArtifactRendererProps> = ({
  artifact,
  density = 'comfortable',
  cinematicMode = false,
  onCellEdit,
  onTrackAction,
  onTriggerToast
}) => {
  // Spreadsheet specific local state
  const [sheetSearch, setSheetSearch] = useState('');
  const [editableRowIndex, setEditableRowIndex] = useState<number | null>(null);

  // Slideshow specific local state
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [slideTransitioning, setSlideTransitioning] = useState(false);

  // Performance telemetry (monitored render latency simulation)
  const [renderLatencyMs, setRenderLatencyMs] = useState(25);
  const [isLowQualityOverride, setIsLowQualityOverride] = useState(false);

  // Whenever artifact changes, reset slide to start index
  useEffect(() => {
    setCurrentSlideIndex(0);
  }, [artifact.id]);

  // Simulate rendering latency tracking safely under CPU-first guidelines
  useEffect(() => {
    const t0 = performance.now();
    // Simulate minor work tracing to test rendering responsiveness
    const testArr = Array.from({ length: 50 }, (_, i) => i * i);
    const sum = testArr.reduce((acc, v) => acc + v, 0);
    const latency = Math.round(performance.now() - t0) + 12; // simulated baseline engine overhead
    setRenderLatencyMs(latency);

    // Dynamic quality levels degradation
    const directive = ArtifactRenderingPerformanceGovernor.getGovernanceDirectives(latency);
    if (directive.qualityLevel !== 'optimum') {
      setIsLowQualityOverride(true);
    } else {
      setIsLowQualityOverride(false);
    }
  }, [artifact, density, cinematicMode]);

  // Handle slide progressive transitions
  const triggerSlideTransition = (nextIndex: number) => {
    if (!artifact.content.slides) return;
    if (nextIndex < 0 || nextIndex >= artifact.content.slides.length) return;

    if (onTrackAction) onTrackAction(`Navigate to Slide ${nextIndex + 1}`);

    setSlideTransitioning(true);
    setTimeout(() => {
      setCurrentSlideIndex(nextIndex);
      setSlideTransitioning(false);
    }, isLowQualityOverride ? 50 : 250); // fast transition under resource/latency throttles
  };

  const currentThemeConfig = InteractiveArtifactDesignEngine.getThemeConfig(artifact.currentTheme);
  const densityPaddingClass = InteractiveArtifactDesignEngine.getDensitySpacingClass(density);

  return (
    <div 
      id={`renderer-${artifact.id}`} 
      className={`relative w-full rounded-2xl overflow-hidden shadow-md transition-all duration-300 ${currentThemeConfig.bg}`}
    >
      {/* Dynamic Performance Warning Banner */}
      {isLowQualityOverride && (
        <div className="absolute top-0 inset-x-0 bg-rose-500/20 text-rose-300 border-b border-rose-500/40 px-3 py-1 font-mono text-[9px] uppercase tracking-wide flex items-center justify-between z-40">
          <span className="flex items-center gap-1.5 font-bold">
            <AlertTriangle className="w-3 h-3 text-rose-400 animate-pulse" />
            Performance Governor: Adaptive quality mode active. Reduced transition effects.
          </span>
          <span className="font-extrabold">{renderLatencyMs}ms Delay limit</span>
        </div>
      )}

      {/* Cinematic Spotlight effect overlay (Optional Mode Flourishes) */}
      {cinematicMode && !isLowQualityOverride && (
        <div 
          className="absolute inset-0 pointer-events-none mix-blend-screen opacity-15 z-10 transition-opacity duration-500"
          style={{
            background: `radial-gradient(110% 110% at 50% -10%, ${currentThemeConfig.accentColor} 0%, transparent 65%)`
          }}
        />
      )}

      {/* Frame boundary wrapper */}
      <div className={`relative z-20 overflow-y-auto ${densityPaddingClass}`}>
        
        {/* ==========================================
            1. DOCUMENT WORKSPACE
            ========================================== */}
        {artifact.type === 'document' && artifact.content.sections && (
          <div className="space-y-6 max-w-3xl mx-auto py-4">
            <div className="text-center space-y-2 pb-6 border-b border-zinc-700/20">
              <h1 className="text-2xl font-black uppercase tracking-tight leading-snug">
                {artifact.content.documentTitle || artifact.title}
              </h1>
              <div className="text-[9px] uppercase tracking-widest font-mono opacity-60">
                EDYA Enterprise Strategic Spec | CPU-First Modular Render
              </div>
            </div>

            <div className="space-y-6 text-sm leading-relaxed text-zinc-300">
              {artifact.content.sections.map((sec) => (
                <div key={sec.id} className="space-y-2.5">
                  <h3 className="text-xs font-black uppercase tracking-wider text-zinc-100 flex items-center gap-2">
                    {sec.heading}
                  </h3>
                  <p className="text-[12.5px] leading-relaxed text-zinc-300 font-sans">
                    {sec.content}
                  </p>

                  {sec.callout && (
                    <div className="p-3.5 bg-rose-500/5 border-l-2 border-rose-500 rounded-r-lg text-[10px] font-mono text-rose-300 uppercase leading-normal">
                      <strong>COMPLIANCE NOTICE:</strong> {sec.callout}
                    </div>
                  )}

                  {/* Flowchart Diagram */}
                  {sec.diagramType === 'flow' && (
                    <div className="p-4 bg-zinc-950/90 border border-zinc-900 rounded-xl flex flex-wrap items-center justify-center gap-4 text-center font-mono text-[8px] uppercase tracking-wide text-cyan-400 mt-3 shadow-inner">
                      <div className="p-2 border border-cyan-500/30 rounded bg-zinc-900">WORKSPACE INTENT</div>
                      <span className="text-zinc-600">➔</span>
                      <div className="p-2 border border-cyan-500/30 rounded bg-zinc-900">SANDBOX COMPILE</div>
                      <span className="text-zinc-600">➔</span>
                      <div className="p-2 border border-cyan-500/30 rounded bg-zinc-900">OVERSIGHT TRIBUNAL</div>
                      <span className="text-zinc-600">➔</span>
                      <div className="p-2 bg-emerald-500/10 border border-emerald-500/40 rounded text-emerald-300">DEPLOY</div>
                    </div>
                  )}

                  {/* Bento Specifications Grid */}
                  {sec.diagramType === 'bento' && (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 font-mono text-[8.5px] uppercase text-indigo-400 mt-3">
                      <div className="p-3 bg-zinc-950/80 border border-zinc-900 rounded-xl space-y-1 shadow-inner">
                        <span className="text-zinc-500 block">CPU cores:</span>
                        <strong className="text-cyan-400 font-extrabold block text-[10px]">16 Cores (Optimised)</strong>
                      </div>
                      <div className="p-3 bg-zinc-950/80 border border-zinc-900 rounded-xl space-y-1 shadow-inner">
                        <span className="text-zinc-500 block">Memory bounds:</span>
                        <strong className="text-cyan-400 font-extrabold block text-[10px]">400 Megabytes Cap</strong>
                      </div>
                      <div className="p-3 bg-zinc-950/80 border border-zinc-900 rounded-xl space-y-1 col-span-2 md:col-span-1 shadow-inner">
                        <span className="text-zinc-500 block">Oversight stance:</span>
                        <strong className="text-emerald-400 font-extrabold block text-[10px]">Autonomous Rule Approved</strong>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==========================================
            2. SPREADSHEET WORKSPACE (EDITABLE CELLS)
            ========================================== */}
        {artifact.type === 'spreadsheet' && artifact.content.tables && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-700/20 pb-4">
              <div>
                <h1 className="text-base font-black uppercase tracking-wide">
                  {artifact.content.sheetTitle || artifact.title}
                </h1>
                <span className="text-[8px] opacity-60 uppercase font-mono tracking-wider">Operational KPI Dashboard & Variable Forecaster</span>
              </div>
              
              {/* Filter */}
              <input 
                type="text"
                value={sheetSearch}
                onChange={(e) => setSheetSearch(e.target.value)}
                placeholder="Search spreadsheet grid data..."
                className="p-1 px-3 bg-zinc-950 text-zinc-100 placeholder-zinc-500 border border-zinc-900 text-[10px] font-mono rounded-lg outline-hidden focus:border-cyan-500"
              />
            </div>

            {/* Top Stat Cards (KPIs) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {artifact.content.kpiCards?.map((card, i) => (
                <div key={i} className="p-4 bg-zinc-950/60 border border-zinc-900 rounded-2xl flex flex-col justify-between shadow-xs">
                  <span className="text-[7.5px] text-zinc-500 font-black uppercase tracking-wider">{card.heading}</span>
                  <span className="text-lg font-black font-mono tracking-tight text-emerald-400 block mt-1.5">{card.value}</span>
                  <span className="text-[7.5px] text-zinc-400 uppercase font-medium mt-1 block mt-1">{card.trend}</span>
                </div>
              ))}
            </div>

            {/* Table layout */}
            <div className="border border-zinc-800 rounded-xl overflow-hidden text-[10px] bg-zinc-950/40">
              <table className="w-full text-left font-mono">
                <thead>
                  <tr className="bg-zinc-950/90 border-b border-zinc-800 text-[8.5px] text-zinc-400 uppercase tracking-widest font-black">
                    {artifact.content.tables[0].headers.map((h, i) => (
                      <th key={i} className="p-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900">
                  {artifact.content.tables[0].rows
                    .filter((row: any) => !sheetSearch || Object.values(row).some(v => String(v).toLowerCase().includes(sheetSearch.toLowerCase())))
                    .map((row: any, rIdx: number) => (
                      <tr key={rIdx} className="hover:bg-zinc-950/30 transition-colors">
                        <td className="p-3 text-zinc-200 uppercase font-bold">{row.cluster}</td>
                        <td className="p-3 text-zinc-400 uppercase">{row.coreLimit}</td>
                        <td className="p-3 text-zinc-400 uppercase">{row.heapCap}</td>
                        
                        {/* Interactive cell editor */}
                        <td className="p-3">
                          {editableRowIndex === rIdx ? (
                            <input 
                              type="text" 
                              defaultValue={row.cost}
                              onBlur={(e) => {
                                if (onCellEdit) {
                                  onCellEdit(rIdx, 'cost', e.target.value);
                                }
                                setEditableRowIndex(null);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  if (onCellEdit) {
                                    onCellEdit(rIdx, 'cost', (e.target as HTMLInputElement).value);
                                  }
                                  setEditableRowIndex(null);
                                }
                              }}
                              className="bg-black text-[10px] w-20 p-0.5 px-1 border border-indigo-500 rounded text-emerald-400 font-mono focus:outline-hidden"
                              autoFocus
                            />
                          ) : (
                            <button 
                              onClick={() => setEditableRowIndex(rIdx)}
                              className="text-emerald-400 font-bold hover:underline font-mono"
                              title="Click cell to modify variable cost parameters"
                            >
                              {row.cost} ✏️
                            </button>
                          )}
                        </td>
                        
                        <td className="p-3 text-rose-400 font-bold">{row.failProb}</td>
                      </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Graphics bar projection layout (CPU-First rendered SVG element) */}
            <div className="p-4 bg-zinc-950/80 border border-zinc-900 rounded-xl space-y-3">
              <div className="flex justify-between text-[8px] font-mono text-zinc-500 uppercase font-bold">
                <span>Calculated Cost Projections Forecast Graph</span>
                <span>Active Core allocation weights matrix</span>
              </div>
              
              <div className="h-16 flex items-end justify-around gap-4 font-mono text-[7px] text-zinc-400 pt-2 grayscale hover:grayscale-0 transition-all duration-300">
                {artifact.content.tables[0].rows.map((r: any, idx: number) => {
                  const cleanedVal = parseFloat(r.cost.replace(/[$,\s]/g, '')) || 1000;
                  const percentOfLimit = Math.min(100, (cleanedVal / 6000) * 100);
                  return (
                    <div key={idx} className="flex flex-col items-center flex-1 space-y-1">
                      <div className="w-full bg-zinc-900/60 rounded-t h-12 relative flex items-end overflow-hidden shadow-inner">
                        <div 
                          style={{ height: `${percentOfLimit}%` }}
                          className="w-full bg-gradient-to-t from-cyan-600/35 to-emerald-400/50 border-t border-emerald-400 rounded-t transition-all duration-300"
                        />
                      </div>
                      <span className="truncate max-w-[80px] text-center uppercase text-[7px] font-medium block leading-none">{r.cluster.split(' ')[0]}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ==========================================
            3. PRESENTATION WORKSPACE
            ========================================== */}
        {artifact.type === 'presentation' && artifact.content.slides && (
          <div className="space-y-6 max-w-2xl mx-auto flex flex-col justify-between min-h-[350px] py-2">
            
            {/* Slide block rendered with custom fading transition */}
            <div className={`space-y-4 transition-all duration-300 transform ${slideTransitioning && !isLowQualityOverride ? 'opacity-0 scale-[0.99] translate-x-2' : 'opacity-100 scale-100'}`}>
              {(() => {
                const slide = artifact.content.slides[currentSlideIndex];
                if (!slide) return null;

                return (
                  <div className="space-y-4">
                    {/* Header line info */}
                    <div className="flex justify-between items-center text-[8px] font-mono uppercase tracking-widest text-indigo-400">
                      <span>EDYA SLIDEDECK ORCHESTRATION</span>
                      <span>PAGE {currentSlideIndex + 1} OF {artifact.content.slides.length}</span>
                    </div>

                    {/* Slides main titles */}
                    <h1 className="text-xl md:text-2xl font-black tracking-tight leading-snug uppercase">
                      {slide.title}
                    </h1>

                    {slide.subtitle && (
                      <p className="text-[10px] text-zinc-400 leading-normal uppercase italic pb-4 border-b border-dashed border-zinc-800">
                        {slide.subtitle}
                      </p>
                    )}

                    {/* Layout variant 1: STANDARD/HERO GRID */}
                    {slide.layout === 'hero' && (
                      <div className="py-2.5 space-y-3">
                        {slide.points?.map((pt, idx) => (
                          <div key={idx} className="flex items-start gap-2.5 text-[11.5px] leading-relaxed text-zinc-300">
                            <span className="text-cyan-400 shrink-0 select-none font-bold">■</span>
                            <span>{pt}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Layout variant 2: BIG METRIC STAT CARD */}
                    {slide.layout === 'big-stat' && (
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 py-2.5">
                        <div className="md:col-span-4 p-5 bg-zinc-950 border border-zinc-900 rounded-2xl text-center flex flex-col justify-center">
                          <span className="text-2.5xl font-black text-cyan-400 font-mono tracking-tight block">{slide.statValue}</span>
                          <span className="text-[7.5px] text-zinc-500 uppercase tracking-widest font-mono font-black mt-1 block">{slide.statLabel}</span>
                        </div>
                        <div className="md:col-span-8 space-y-3">
                          {slide.points?.map((pt, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-[11px] leading-relaxed text-zinc-300">
                              <span className="text-emerald-400 shrink-0 select-none font-extrabold">›</span>
                              <span>{pt}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Layout variant 3: SPLIT TOPOLOGY CARD */}
                    {slide.layout === 'split' && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {slide.points?.map((pt, idx) => (
                            <div key={idx} className="p-3.5 bg-zinc-950/80 border border-zinc-900 rounded-xl font-mono text-[9px] text-zinc-300 leading-relaxed shadow-sm">
                              <span className="text-cyan-400 font-black block mb-1">STRATEGIC ANCHOR 0{idx+1}</span>
                              {pt}
                            </div>
                          ))}
                        </div>

                        {slide.workflowAction && (
                          <button 
                            onClick={() => {
                              if (onTriggerToast) {
                                onTriggerToast("Contacting Sandbox Orchestrator: initiating compiled validation routine.", "info");
                              }
                            }}
                            className="p-3 bg-gradient-to-r from-zinc-900 to-zinc-900/60 hover:from-cyan-950/40 text-[9px] font-mono text-cyan-300 uppercase tracking-widest font-black rounded-xl border border-cyan-500/25 w-full cursor-pointer transition-all active:scale-[0.99]"
                          >
                            🛠️ ACTION TRIGGER: {slide.workflowAction}
                          </button>
                        )}
                      </div>
                    )}

                    {/* Fallback presentation grid default layout */}
                    {!['hero', 'big-stat', 'split'].includes(slide.layout || '') && (
                      <div className="p-4 border border-dashed border-zinc-800 rounded-xl font-mono text-[10px] text-center text-zinc-500">
                        Blank slide canvas template. Add bullet points.
                      </div>
                    )}

                  </div>
                );
              })()}
            </div>

            {/* Navigation Dots and Arrow controllers */}
            <div className="flex items-center justify-between border-t border-zinc-800 pt-4 mt-6">
              <button
                disabled={currentSlideIndex === 0}
                onClick={() => triggerSlideTransition(currentSlideIndex - 1)}
                className="p-1 px-3.5 bg-zinc-950/80 hover:bg-zinc-900 disabled:opacity-25 border border-zinc-900 text-[9px] font-mono uppercase text-zinc-400 rounded-lg cursor-pointer transition-all"
              >
                ‹ Slide Back
              </button>

              <div className="flex gap-1.5">
                {artifact.content.slides.map((_, dotIdx) => (
                  <button
                    key={dotIdx}
                    onClick={() => triggerSlideTransition(dotIdx)}
                    className={`w-2.5 h-1 px-3 py-1 bg-zinc-700/60 rounded-full transition-all duration-200 cursor-pointer ${dotIdx === currentSlideIndex ? 'bg-cyan-400' : 'hover:bg-zinc-500'}`}
                    title={`Go to page ${dotIdx + 1}`}
                  />
                ))}
              </div>

              <button
                disabled={currentSlideIndex === artifact.content.slides.length - 1}
                onClick={() => triggerSlideTransition(currentSlideIndex + 1)}
                className="p-1 px-3.5 bg-zinc-950/80 hover:bg-zinc-900 disabled:opacity-25 border border-zinc-900 text-[9px] font-mono uppercase text-zinc-400 rounded-lg cursor-pointer transition-all"
              >
                Next Slide ›
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
