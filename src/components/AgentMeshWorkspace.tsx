import React, { useState, useEffect } from 'react';
import { 
  Layers, ShieldCheck, Activity, Cpu, Play, Zap, Sliders, UserCheck, 
  Code2, Link2, Unplug, CheckCircle2, RotateCcw, AlertCircle, 
  AlertTriangle, ArrowRight, Gauge, Clock, Database, Globe,
  Shield, ToggleLeft, ToggleRight, Hammer, CheckSquare, Search, Copy,
  Eye, CornerDownRight, BarChart3, Table2, Layout, GitMerge, Grid3X3,
  Menu, Info, EyeOff, RefreshCw, FileCode2, History, Trash2, ArrowLeftRight, Check,
  Smartphone, Tablet, Monitor, Lock, Unlock, FileText, Terminal
} from 'lucide-react';
import { Section, StatCard } from './shared/Section';
import { BrainGearsIcon as Sparkles } from './BrainGearsIcon';
import { WorkforceProject } from '../types/governance';
import { Agent } from '../types/agents';

interface AgentMeshWorkspaceProps {
  activeProject: WorkforceProject;
  currentUser: { id: string; name: string; role: string };
}

interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

// Blueprint structure for Part 1 (Component Registry)
interface ComponentBlueprint {
  id: string;
  name: string;
  type: 'card' | 'chart' | 'table' | 'form' | 'panel' | 'workflow' | 'widget' | 'navigation';
  description: string;
  structure: string;
  isCompliant: boolean;
}

// Token structure for Part 8 (Snapshots)
interface RuntimeSnapshot {
  id: string;
  version: string;
  timestamp: number;
  description: string;
  author: string;
  sizeBytes: number;
  hash: string;
  stateSnapshot: any;
}

export const AgentMeshWorkspace: React.FC<AgentMeshWorkspaceProps> = ({ activeProject, currentUser }) => {
  // Navigation tabs addressing the core Parts requested
  const [activeTab, setActiveTab] = useState<'overview' | 'registry' | 'state' | 'streaming' | 'boundaries' | 'sandbox' | 'snapshots'>('overview');
  
  // Custom Toast state
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (text: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  // ==========================================
  // PART 1: COMPONENT REGISTRY DATA & STATE
  // ==========================================
  const [componentBlueprints] = useState<ComponentBlueprint[]>([
    {
      id: 'registry-card',
      name: 'Dynamic Compliance Container',
      type: 'card',
      description: 'Adaptable container frame incorporating auto-evaluating visual contrast monitors and role guards.',
      structure: '{\n  "role": "container",\n  "padding": "spacious",\n  "borderRadius": "3xl",\n  "theme": "unified-dark",\n  "contrastRatio": "4.5:1"\n}',
      isCompliant: true
    },
    {
      id: 'registry-chart',
      name: 'Scalable Area Vector Renderer',
      type: 'chart',
      description: 'Fluid SVG chart container that listens on parent resize limits and matches project tint scales.',
      structure: '{\n  "role": "chart",\n  "type": "area",\n  "responsive": true,\n  "gridColor": "var(--color-border-dim)",\n  "aspectRatio": 1.6\n}',
      isCompliant: true
    },
    {
      id: 'registry-table',
      name: 'Adaptive Grid Ledger Table',
      type: 'table',
      description: 'Scroll-optimised data grid displaying structural security markers and metadata tags.',
      structure: '{\n  "role": "data-grid",\n  "virtualized": true,\n  "density": "comfortable",\n  "maxHeight": "400px"\n}',
      isCompliant: true
    },
    {
      id: 'registry-form',
      name: 'Step-Locked Onboarding Inputs',
      type: 'form',
      description: 'A multistage input state controller equipped with AST validation bounds and live sandbox validation.',
      structure: '{\n  "role": "form",\n  "validation": "strict-regex",\n  "errorTracking": "sandbox-only",\n  "preventApiInvention": true\n}',
      isCompliant: true
    },
    {
      id: 'registry-panel',
      name: 'Collapsible Parameter Sidebar',
      type: 'panel',
      description: 'Side-docking controller interface to modulate operational state and coordinate agent thresholds.',
      structure: '{\n  "role": "parameter-panel",\n  "width": "320px",\n  "collapsible": true,\n  "animationSpeed": "200ms"\n}',
      isCompliant: true
    },
    {
      id: 'registry-workflow',
      name: 'Secured Co-ordinating Bridge',
      type: 'workflow',
      description: 'Inter-agent transfer template mapping input properties directly to downstream security review blocks.',
      structure: '{\n  "role": "coordination-bridge",\n  "allowedSignoffs": ["developer", "admin"],\n  "failureState": "block-branch"\n}',
      isCompliant: true
    },
    {
      id: 'registry-widget',
      name: 'Bento Stats Tile Frame',
      type: 'widget',
      description: 'Highly scannable telemetry widget featuring macro trend variables and custom visual markers.',
      structure: '{\n  "role": "telemetry-widget",\n  "gridSpan": "col-span-1",\n  "animation": "micro-pop"\n}',
      isCompliant: true
    },
    {
      id: 'registry-nav',
      name: 'Horizontal Hub Command bar',
      type: 'navigation',
      description: 'Adaptive application control bar housing contextual workshop filters and sandbox toggle paths.',
      structure: '{\n  "role": "command-bar",\n  "fluid": true,\n  "touchTargetMin": "44px"\n}',
      isCompliant: true
    }
  ]);

  const [selectedBlueprintId, setSelectedBlueprintId] = useState<string>('registry-card');
  const activeBlueprint = componentBlueprints.find(b => b.id === selectedBlueprintId) || componentBlueprints[0];

  const handleCopyBlueprintJson = () => {
    navigator.clipboard.writeText(activeBlueprint.structure);
    addToast(`${activeBlueprint.name} blueprint spec copied to clipboard.`, 'success');
  };

  // ==========================================
  // PART 2: SHARED RUNTIME STATE SYSTEM
  // ==========================================
  const [runtimeState, setRuntimeState] = useState({
    componentState: {
      selectedComponentId: 'registry-card',
      themeMode: 'dark',
      contrastLevel: 'AA',
      paddingScale: 'comfortable' as 'compact' | 'comfortable' | 'spacious'
    },
    workspaceState: {
      activeProjectId: activeProject.id,
      branchName: 'refactor-stabilise-canvas-v1',
      sandboxPath: '/sandboxes/compiled_canvas_stream/',
      fileLockApplied: true
    },
    previewState: {
      activeViewport: 'desktop' as 'desktop' | 'tablet' | 'mobile',
      reloadCount: 42,
      lastReloadedAt: Date.now() - 50000,
      errorState: ''
    },
    orchestrationState: {
      activePipelineId: 'pipeline-ira-40502',
      currentStage: 'Idle',
      progressPercentage: 100,
      queueDepth: 0
    },
    coordinationState: {
      lastSenderId: 'ira-01',
      lastReceiverId: 'reviewer-01',
      messagePayloadDigest: 'AST_CLEAN_COMPLIANT_HASH_7729',
      activityStatus: 'idle' as 'idle' | 'transmitting' | 'negotiating' | 'locked'
    }
  });

  const toggleWorkspaceLock = () => {
    setRuntimeState(prev => {
      const nextLock = !prev.workspaceState.fileLockApplied;
      addToast(nextLock ? "Workspace file integrity locks applied successfully." : "Workspace integrity locks bypassed temporarily.", nextLock ? "success" : "warning");
      return {
        ...prev,
        workspaceState: {
          ...prev.workspaceState,
          fileLockApplied: nextLock
        }
      };
    });
  };

  const cycleContrastLevel = () => {
    setRuntimeState(prev => {
      const nextContrast = prev.componentState.contrastLevel === 'AA' ? 'AAA' : 'AA';
      addToast(`Visual Contrast standard adjusted to Triple-A (${nextContrast}) guidelines.`, 'info');
      return {
        ...prev,
        componentState: {
          ...prev.componentState,
          contrastLevel: nextContrast
        }
      };
    });
  };

  const handleManualStatePatch = (path: string, value: any) => {
    setRuntimeState(prev => {
      const keys = path.split('.');
      if (keys.length === 2) {
        const [outer, inner] = keys;
        addToast(`Dispatched state update: ${path} = ${value}`, 'success');
        return {
          ...prev,
          [outer]: {
            ...prev[outer as keyof typeof prev],
            [inner]: value
          }
        };
      }
      return prev;
    });
  };

  // ==========================================
  // PART 3: STREAMING RUNTIME UPDATES
  // ==========================================
  const [pipelineState, setPipelineState] = useState<'idle' | 'generating' | 'completed'>('idle');
  const [pipelineProgress, setPipelineProgress] = useState(0);
  const [pipelineCompletedSteps, setPipelineCompletedSteps] = useState<string[]>([]);
  const [pipelineLogs, setPipelineLogs] = useState<string[]>([]);

  const runSimulatedStreamingPipeline = () => {
    if (pipelineState === 'generating') return;
    
    setPipelineState('generating');
    setPipelineProgress(5);
    setPipelineCompletedSteps([]);
    setPipelineLogs([`[PIPELINE] [BOOT] Initialised sandbox builder container on port 3000...`]);
    addToast("Initiating live compiler pipeline streaming code generation...", "info");

    const pipelineSteps = [
      { progress: 25, label: 'Generating dashboard layout', log: '[TEMPLATE] Design Agent output visual layouts injected. Checked padding margins.' },
      { progress: 50, label: 'Building chart system', log: '[COMPILED] Visualization Agent generated SVG coordinate line charts and Recharts arrays.' },
      { progress: 75, label: 'Wiring interaction states', log: '[INTERACTIVE] Interactive Runtime Agent mapped click handlers and state listeners.' },
      { progress: 100, label: 'Rendering runtime preview', log: '[SANDBOX] Security Guard Auditor signed AST verification. Live preview available.' }
    ];

    pipelineSteps.forEach((step, idx) => {
      setTimeout(() => {
        setPipelineProgress(step.progress);
        setPipelineCompletedSteps(prev => [...prev, step.label]);
        setPipelineLogs(prev => [...prev, step.log]);
        
        if (step.progress === 100) {
          setPipelineState('completed');
          addToast("Foundational code generation pipeline completely compiled!", "success");
        }
      }, (idx + 1) * 1200);
    });
  };

  // ==========================================
  // PART 4: AGENT OWNERSHIP BOUNDARIES
  // ==========================================
  const [ownershipEntries, setOwnershipEntries] = useState([
    { id: 'bound-1', path: '/src/layout/AdaptiveCards.tsx', owner: 'Design Agent', scope: 'Visual layout patterns and contrast compliance (WCAG)', locked: true, color: 'emerald-500' },
    { id: 'bound-2', path: '/src/hooks/useSandboxStates.ts', owner: 'Interactive Runtime Agent', scope: 'State binding, client-side actions and callbacks', locked: true, color: 'sky-500' },
    { id: 'bound-3', path: '/src/components/charts/DynamicArea.tsx', owner: 'Visualization Agent', scope: 'Interactive charting shapes, rendering and colours', locked: false, color: 'amber-500' },
    { id: 'bound-4', path: '/src/governance/PolicyShield.ts', owner: 'Governance Agent', scope: 'Immutable policy guard checking and API sandbox safety', locked: true, color: 'purple-500' }
  ]);

  const toggleOwnershipLock = (id: string, path: string) => {
    setOwnershipEntries(prev => prev.map(entry => {
      if (entry.id === id) {
        const nextLock = !entry.locked;
        addToast(`Ownership Lock for ${path} is now ${nextLock ? 'Enforced' : 'Unlocked'}`, nextLock ? 'success' : 'warning');
        return { ...entry, locked: nextLock };
      }
      return entry;
    }));
  };

  // ==========================================
  // PART 5 & 6 & 7: LIVE ADAPTIVE SANDBOX & CUSTOMIZER
  // ==========================================
  // Client-Customiser interface values which alter the rendered isolated workspace
  const [customizerMetricTitle, setCustomizerMetricTitle] = useState('Net Capital Ratio');
  const [customizerMetricValue, setCustomizerMetricValue] = useState('84.2%');
  const [customizerChartType, setCustomizerChartType] = useState<'line' | 'bar' | 'area'>('area');
  const [customizerAccentColor, setCustomizerAccentColor] = useState<'emerald' | 'indigo' | 'violet'>('emerald');
  const [customizerPadding, setCustomizerPadding] = useState<'compact' | 'comfortable' | 'spacious'>('comfortable');
  const [customizerIsCompliant, setCustomizerIsCompliant] = useState(true);

  // Sync state scales
  const getPaddingClass = () => {
    if (customizerPadding === 'compact') return 'p-3 gap-2';
    if (customizerPadding === 'spacious') return 'p-8 gap-6';
    return 'p-5 gap-4';
  };

  const getAccentClass = () => {
    if (customizerAccentColor === 'indigo') return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30';
    if (customizerAccentColor === 'violet') return 'text-violet-400 bg-violet-500/10 border-violet-500/30';
    return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
  };

  const getAccentBarClass = () => {
    if (customizerAccentColor === 'indigo') return 'bg-indigo-500 shadow-indigo-500/20';
    if (customizerAccentColor === 'violet') return 'bg-violet-500 shadow-violet-500/20';
    return 'bg-emerald-500 shadow-emerald-500/20';
  };

  // Render mock vector points for charts (adaptive size sizing)
  const renderMockChartBody = () => {
    const points = [15, 30, 22, 45, 38, 55, 48, 70, 62, 85];
    const width = 360;
    const height = 90;
    const paddingX = 10;
    const paddingY = 10;

    const stepX = (width - paddingX * 2) / (points.length - 1);
    const maxVal = Math.max(...points);
    const scaleY = (height - paddingY * 2) / maxVal;

    const computedPoints = points.map((p, i) => ({
      x: paddingX + i * stepX,
      y: height - (p * scaleY)
    }));

    if (customizerChartType === 'line') {
      const d = computedPoints.reduce((acc, p, i) => i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`, '');
      return (
        <svg className="w-full h-24 stroke-2" style={{ overflow: 'visible' }}>
          <path d={d} fill="none" className={customizerAccentColor === 'indigo' ? 'stroke-indigo-400' : customizerAccentColor === 'violet' ? 'stroke-violet-400' : 'stroke-emerald-400'} />
          {computedPoints.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={3} className={customizerAccentColor === 'indigo' ? 'fill-indigo-400' : customizerAccentColor === 'violet' ? 'fill-violet-400' : 'fill-emerald-400'} />
          ))}
        </svg>
      );
    }

    if (customizerChartType === 'bar') {
      const barWidth = 14;
      return (
        <div className="w-full h-24 flex items-end justify-between px-2 pt-4">
          {points.map((p, i) => (
            <div 
              key={i} 
              className={`rounded-t-sm w-3 sm:w-4 ${getAccentBarClass()} transition-all`} 
              style={{ height: `${(p / maxVal) * 100}%` }}
              title={`Val: ${p}`}
            />
          ))}
        </div>
      );
    }

    // Default 'area'
    const pathLine = computedPoints.reduce((acc, p, i) => i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`, '');
    const pathArea = `${pathLine} L ${computedPoints[computedPoints.length - 1].x} ${height} L ${computedPoints[0].x} ${height} Z`;

    return (
      <svg className="w-full h-24" style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id="gradient-accent" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" className={customizerAccentColor === 'indigo' ? 'text-indigo-500/40' : customizerAccentColor === 'violet' ? 'text-violet-500/40' : 'text-emerald-500/40'} style={{ stopColor: 'currentColor' }} />
            <stop offset="100%" className={customizerAccentColor === 'indigo' ? 'text-indigo-500/0' : customizerAccentColor === 'violet' ? 'text-violet-500/0' : 'text-emerald-500/0'} style={{ stopColor: 'currentColor' }} />
          </linearGradient>
        </defs>
        <path d={pathArea} fill="url(#gradient-accent)" />
        <path d={pathLine} fill="none" className={`${customizerAccentColor === 'indigo' ? 'stroke-indigo-400' : customizerAccentColor === 'violet' ? 'stroke-violet-400' : 'stroke-emerald-400'} stroke-2`} />
      </svg>
    );
  };

  // ==========================================
  // PART 8: RUNTIME SNAPSHOT LEDGER STATE
  // ==========================================
  const [snapshots, setSnapshots] = useState<RuntimeSnapshot[]>([
    {
      id: 'snap-01',
      version: 'v1.0.0-stable',
      timestamp: Date.now() - 3600000 * 24,
      description: 'Golden baseline snapshot compiled in pure container sandbox check.',
      author: 'Security Guard Auditor',
      sizeBytes: 142080,
      hash: 'SHA256_9c2a8f8d9f1e',
      stateSnapshot: { componentCount: 8, errors: 0 }
    },
    {
      id: 'snap-02',
      version: 'v1.0.1-contrast-patch',
      timestamp: Date.now() - 3600000 * 4,
      description: 'Stabilised dashboard layout components to enforce high safety WCAG score.',
      author: 'Lead System Architect',
      sizeBytes: 145920,
      hash: 'SHA256_cf29188d22e0',
      stateSnapshot: { componentCount: 8, errors: 0 }
    }
  ]);

  const [snapshotCompareId, setSnapshotCompareId] = useState<string | null>(null);

  const captureCurrentSnapshot = () => {
    const nextVerId = snapshots.length + 1;
    const nextVersion = `v1.0.${nextVerId}-manual`;
    const newSnap: RuntimeSnapshot = {
      id: `snap-0${nextVerId}`,
      version: nextVersion,
      timestamp: Date.now(),
      description: `User-triggered snapshot recording current Customiser layout parameters securely.`,
      author: currentUser.name,
      sizeBytes: 146100 + Math.floor(Math.random() * 200),
      hash: `SHA256_${Math.random().toString(36).substr(2, 12)}`,
      stateSnapshot: {
        customizerMetricTitle,
        customizerMetricValue,
        customizerChartType,
        customizerAccentColor,
        customizerPadding,
        customizerIsCompliant
      }
    };

    setSnapshots(prev => [newSnap, ...prev]);
    addToast(`Saved state snapshot ${nextVersion} compiled and registered in rollback history list successfully.`, 'success');
  };

  const executeRollback = (snap: RuntimeSnapshot) => {
    if (snap.stateSnapshot.customizerMetricTitle) {
      setCustomizerMetricTitle(snap.stateSnapshot.customizerMetricTitle);
      setCustomizerMetricValue(snap.stateSnapshot.customizerMetricValue);
      setCustomizerChartType(snap.stateSnapshot.customizerChartType);
      setCustomizerAccentColor(snap.stateSnapshot.customizerAccentColor);
      setCustomizerPadding(snap.stateSnapshot.customizerPadding);
      setCustomizerIsCompliant(snap.stateSnapshot.customizerIsCompliant);
    }
    addToast(`Rolled back active workspace states to ${snap.version} structures successfully.`, 'success');
  };

  return (
    <div className="space-y-6 relative select-none">
      
      {/* Toast Alert overlay */}
      <div className="fixed bottom-4 right-4 flex flex-col gap-2 z-[9999] max-w-sm">
        {toasts.map(toast => (
          <div 
            key={toast.id} 
            className={`px-4 py-3 rounded-xl border text-xs font-bold shadow-2xl flex items-center gap-3 animate-in slide-in-from-bottom-2 duration-200 ${
              toast.type === 'success' ? 'bg-emerald-950/90 border-emerald-900/40 text-emerald-300' :
              toast.type === 'info' ? 'bg-indigo-950/90 border-indigo-900/40 text-indigo-300' :
              toast.type === 'warning' ? 'bg-amber-950/90 border-amber-900/40 text-amber-300' :
              'bg-red-950/90 border-red-900/40 text-red-300'
            }`}
          >
            {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            {toast.type === 'info' && <Zap className="w-4 h-4 text-indigo-400 shrink-0" />}
            {toast.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />}
            {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />}
            <span>{toast.text}</span>
          </div>
        ))}
      </div>

      {/* Header Container */}
      <Section
        title="EDYA Stable Runtime Mapping Workspace"
        subtitle={`Orchestrate sandboxed compilations, verify agent boundaries, and manage adaptive components for ${activeProject.name}`}
        stats={
          <>
            <StatCard label="Component Blueprints" value={componentBlueprints.length} subValue="INDEXED & TESTED" icon={<Grid3X3 className="w-4 h-4 text-indigo-500" />} />
            <StatCard label="Sandbox Target" value="sandbox-server-3000" subValue="PORT RE-ROUTE" icon={<Unplug className="w-4 h-4 text-amber-500" />} />
            <StatCard label="Integrity Sign-off" value={runtimeState.workspaceState.fileLockApplied ? "Active Gate" : "Warn Bypass"} subValue="BOUNDARY LOCKS" icon={<ShieldCheck className="w-4 h-4 text-emerald-500" />} />
            <StatCard label="Rollback Ledger" value={`${snapshots.length} Snapshots`} subValue="STABLE HISTORY" icon={<History className="w-4 h-4 text-purple-500" />} />
          </>
        }
      >
        {/* Navigation Tabs (Addressing Parts 1-8 Modularly) */}
        <div className="flex flex-wrap border-b border-[var(--color-border-dim)] mb-6 gap-y-1">
          <button 
            onClick={() => setActiveTab('overview')} 
            className={`px-4 py-2 text-xs font-black uppercase tracking-widest border-b-2 transition-all ${
              activeTab === 'overview' 
                ? 'border-[var(--color-accent)] text-[var(--color-text-primary)]' 
                : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
            }`}
          >
            Runtime Summary
          </button>
          <button 
            onClick={() => setActiveTab('registry')} 
            className={`px-4 py-2 text-xs font-black uppercase tracking-widest border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'registry' 
                ? 'border-[var(--color-accent)] text-[var(--color-text-primary)]' 
                : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
            }`}
          >
            <Database className="w-3.5 h-3.5" /> Component Registry (P1)
          </button>
          <button 
            onClick={() => setActiveTab('state')} 
            className={`px-4 py-2 text-xs font-black uppercase tracking-widest border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'state' 
                ? 'border-[var(--color-accent)] text-[var(--color-text-primary)]' 
                : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
            }`}
          >
            <Activity className="w-3.5 h-3.5" /> Runtime State (P2)
          </button>
          <button 
            onClick={() => setActiveTab('streaming')} 
            className={`px-4 py-2 text-xs font-black uppercase tracking-widest border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'streaming' 
                ? 'border-[var(--color-accent)] text-[var(--color-text-primary)]' 
                : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
            }`}
          >
            <Zap className="w-3.5 h-3.5" /> Live Pipelines (P3)
          </button>
          <button 
            onClick={() => setActiveTab('boundaries')} 
            className={`px-4 py-2 text-xs font-black uppercase tracking-widest border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'boundaries' 
                ? 'border-[var(--color-accent)] text-[var(--color-text-primary)]' 
                : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
            }`}
          >
            <Shield className="w-3.5 h-3.5" /> Ownership Gates (P4)
          </button>
          <button 
            onClick={() => setActiveTab('sandbox')} 
            className={`px-4 py-2 text-xs font-black uppercase tracking-widest border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'sandbox' 
                ? 'border-[var(--color-accent)] text-[var(--color-text-primary)]' 
                : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
            }`}
          >
            <Monitor className="w-3.5 h-3.5 animate-pulse text-[var(--color-accent)]" /> Interactive Sandbox (P5-7)
          </button>
          <button 
            onClick={() => setActiveTab('snapshots')} 
            className={`px-4 py-2 text-xs font-black uppercase tracking-widest border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'snapshots' 
                ? 'border-[var(--color-accent)] text-[var(--color-text-primary)]' 
                : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
            }`}
          >
            <History className="w-3.5 h-3.5" /> Snapshot Ledger (P8)
          </button>
        </div>

        {/* ==========================================
            TAB: OVERVIEW
           ========================================== */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
            <div className="lg:col-span-2 space-y-6">
              
              {/* Core stability indicator card */}
              <div className="p-6 rounded-3xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-accent)]/5 rounded-full blur-3xl -mr-6 -mt-6" />
                
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[var(--color-accent-dim)]/20 border border-[var(--color-accent)]/30 flex items-center justify-center shrink-0">
                      <Cpu className="w-5 h-5 text-[var(--color-accent)]" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-widest">Stability Integration Engine</h3>
                      <p className="text-[11px] text-[var(--color-text-secondary)]">Automating canvas component protection, state synchronisation, and rollbacks on sandbox threads</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-black uppercase tracking-widest text-emerald-400">NOMINAL STATE</span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-[var(--color-border-dim)]">
                  <div className="p-3.5 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]">
                    <span className="text-[9px] font-black text-[var(--color-text-tertiary)] uppercase tracking-wider block">Contrast Standard</span>
                    <span className="text-xs font-bold text-[var(--color-text-primary)] mt-1 block flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> WCAG AA Compliant
                    </span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]">
                    <span className="text-[9px] font-black text-[var(--color-text-tertiary)] uppercase tracking-wider block">Isolated Host</span>
                    <span className="text-xs font-bold text-[var(--color-text-primary)] mt-1 block flex items-center gap-1">
                      <Unplug className="w-3.5 h-3.5 text-indigo-400" /> Isolate Port 3000
                    </span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]">
                    <span className="text-[9px] font-black text-[var(--color-text-tertiary)] uppercase tracking-wider block">Write Protections</span>
                    <span className="text-xs font-bold text-[var(--color-text-primary)] mt-1 block flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5 text-amber-500" /> Active Domain Gates
                    </span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]">
                    <span className="text-[9px] font-black text-[var(--color-text-tertiary)] uppercase tracking-wider block">State Sync Latency</span>
                    <span className="text-xs font-bold text-[var(--color-text-primary)] mt-1 block flex items-center gap-1">
                      <Activity className="w-3.5 h-3.5 text-emerald-500" /> Stable (0.1ms)
                    </span>
                  </div>
                </div>

                <div className="mt-5 text-[11px] text-[var(--color-text-secondary)] bg-[var(--color-bg-primary)] p-3.5 rounded-2xl border border-[var(--color-border-dim)]">
                  <span className="font-extrabold uppercase font-mono tracking-wider text-[var(--color-accent)] mr-2">Architectural Memo:</span>
                  To shield compiling features from unexpected runtime clashes during concurrent workflows, we map layout scopes cleanly to Design Agents and compile scripts strictly under sandbox constraints. State caches are recorded per checkpoint, keeping previews resilient.
                </div>
              </div>

              {/* Multi-Agent Co-operation Flow visualizer */}
              <div className="p-6 rounded-3xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)] mb-4 flex items-center gap-2">
                  <GitMerge className="w-4 h-4 text-indigo-500" /> Cooperative Integrity Handshakes
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center relative">
                  
                  {/* Step 1 */}
                  <div className="p-4 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-center relative">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-2.5">
                      <Layout className="w-4 h-4" />
                    </div>
                    <span className="text-[8px] font-extrabold text-emerald-500 tracking-widest block uppercase">STEP 1</span>
                    <h5 className="text-xs font-bold text-[var(--color-text-primary)] mt-1">Design Spec</h5>
                    <p className="text-[9.5px] text-[var(--color-text-tertiary)] mt-1 leading-normal">Layout bounds and contrast vectors mapped.</p>
                  </div>

                  {/* Flow arrow */}
                  <div className="hidden md:flex justify-center text-[var(--color-text-tertiary)]">
                    <ArrowRight className="w-5 h-5 text-indigo-500 animate-pulse" />
                  </div>

                  {/* Step 2 */}
                  <div className="p-4 rounded-2xl bg-[var(--color-bg-primary)] border-2 border-[var(--color-accent)] text-center relative">
                    <div className="w-9 h-9 rounded-xl bg-[var(--color-accent-dim)]/20 text-[var(--color-accent)] flex items-center justify-center mx-auto mb-2.5">
                      <Code2 className="w-4 h-4" />
                    </div>
                    <span className="text-[8px] font-extrabold text-[var(--color-accent)] tracking-widest block uppercase">STEP 2</span>
                    <h5 className="text-xs font-bold text-[var(--color-text-primary)] mt-1">Runtime Sync</h5>
                    <p className="text-[9.5px] text-[var(--color-text-tertiary)] mt-1 leading-normal">Interactive scripts and charts registered.</p>
                  </div>

                  {/* Flow arrow */}
                  <div className="hidden md:flex justify-center text-[var(--color-text-tertiary)]">
                    <ArrowRight className="w-5 h-5 text-indigo-500 animate-pulse" />
                  </div>

                  {/* Step 3 */}
                  <div className="p-4 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-center relative">
                    <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center mx-auto mb-2.5">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <span className="text-[8px] font-extrabold text-purple-500 tracking-widest block uppercase">STEP 3</span>
                    <h5 className="text-xs font-bold text-[var(--color-text-primary)] mt-1">Secure Signoff</h5>
                    <p className="text-[9.5px] text-[var(--color-text-tertiary)] mt-1 leading-normal">Compliance swept, static sandbox locked.</p>
                  </div>
                </div>
              </div>

            </div>

            {/* Sidebar quick metadata parameters */}
            <div className="space-y-6">
              <div className="p-5 rounded-3xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[var(--color-accent)]" /> Active Directives
                </h4>

                <div className="space-y-3 font-mono text-[10.5px]">
                  <div className="p-3 bg-[var(--color-bg-primary)] rounded-xl border border-[var(--color-border-dim)] flex items-center justify-between">
                    <span className="text-[var(--color-text-secondary)] font-bold">Safe Sandbox Port</span>
                    <span className="text-emerald-400 font-black">TCP 3000 Only</span>
                  </div>
                  <div className="p-3 bg-[var(--color-bg-primary)] rounded-xl border border-[var(--color-border-dim)] flex items-center justify-between">
                    <span className="text-[var(--color-text-secondary)] font-bold">Contrast Safeguard</span>
                    <span className="text-indigo-400 font-extrabold">WCAG Double-A</span>
                  </div>
                  <div className="p-3 bg-[var(--color-bg-primary)] rounded-xl border border-[var(--color-border-dim)] flex items-center justify-between">
                    <span className="text-[var(--color-text-secondary)] font-bold">Sandbox Isolation</span>
                    <span className="text-[var(--color-accent)] font-extrabold">Active VM Layer</span>
                  </div>
                </div>
                
                <button 
                  onClick={() => {
                    toggleWorkspaceLock();
                  }}
                  className={`w-full py-2.5 rounded-xl text-center text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 border transition-all ${
                    runtimeState.workspaceState.fileLockApplied 
                      ? 'bg-emerald-950/20 text-emerald-400 border-emerald-900/30 hover:bg-emerald-950/40' 
                      : 'bg-amber-950/20 text-amber-400 border-amber-900/30 hover:bg-amber-950/40'
                  }`}
                >
                  {runtimeState.workspaceState.fileLockApplied ? (
                    <>
                      <Lock className="w-3.5 h-3.5" /> Enforcing Directory Locks
                    </>
                  ) : (
                    <>
                      <Unlock className="w-3.5 h-3.5" /> Directory Gate Exposed
                    </>
                  )}
                </button>
              </div>

              {/* State brief summaries */}
              <div className="p-5 rounded-3xl bg-indigo-950/10 border border-indigo-900/20 space-y-2">
                <h5 className="text-[10px] font-black uppercase tracking-wider text-indigo-400 flex items-center gap-1">
                  <Info className="w-3 h-3" /> Core Alignment Rule
                </h5>
                <p className="text-[10px] text-indigo-300 leading-normal">
                  The Interactive Runtime Agent compiles component frameworks securely under isolated thread limits. Feel free to navigate across tabs to configure component blueprints, rollback snapshots, and test live layouts in the viewport simulator.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ==========================================
            TAB: PART 1 — COMPONENT REGISTRY FOUNDATION
           ========================================== */}
        {activeTab === 'registry' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
            {/* Component Blueprint Directory Sidebar */}
            <div className="p-5 rounded-3xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-4">
              <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-2">
                <Grid3X3 className="w-4 h-4 text-indigo-400" /> Blueprints Inventory
              </h4>
              <p className="text-xs text-[var(--color-text-secondary)] leading-tight">
                Inspect approved, reusable modular specifications mapped to block design friction.
              </p>

              <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                {componentBlueprints.map(blueprint => (
                  <button
                    key={blueprint.id}
                    onClick={() => {
                      setSelectedBlueprintId(blueprint.id);
                      addToast(`Selected component Blueprint: ${blueprint.name}`, 'info');
                    }}
                    className={`w-full text-left p-3 rounded-2xl border transition-all flex items-start gap-3 ${
                      selectedBlueprintId === blueprint.id
                        ? 'bg-[var(--color-accent-dim)]/25 border-[var(--color-accent)]'
                        : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] hover:border-[var(--color-text-tertiary)]'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] flex items-center justify-center shrink-0">
                      {blueprint.type === 'card' && <Layout className="w-4 h-4 text-emerald-400" />}
                      {blueprint.type === 'chart' && <BarChart3 className="w-4 h-4 text-amber-400" />}
                      {blueprint.type === 'table' && <Table2 className="w-4 h-4 text-sky-400" />}
                      {blueprint.type === 'form' && <CheckSquare className="w-4 h-4 text-pink-400" />}
                      {blueprint.type === 'panel' && <Sliders className="w-4 h-4 text-violet-400" />}
                      {blueprint.type === 'workflow' && <GitMerge className="w-4 h-4 text-purple-400" />}
                      {blueprint.type === 'widget' && <Grid3X3 className="w-4 h-4 text-indigo-400" />}
                      {blueprint.type === 'navigation' && <Menu className="w-4 h-4 text-gray-400" />}
                    </div>
                    <div className="truncate">
                      <span className="text-xs font-bold text-[var(--color-text-primary)] block truncate">{blueprint.name}</span>
                      <span className="text-[9px] font-bold uppercase text-[var(--color-text-tertiary)] bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] px-1.5 py-0.5 rounded-md mt-1 inline-block">
                        {blueprint.type}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Blueprint Canvas Viewer (Center/Right) */}
            <div className="lg:col-span-2 space-y-6">
              
              <div className="p-6 rounded-3xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--color-border-dim)] pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-wider">{activeBlueprint.name}</h4>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[8.5px] font-black uppercase text-emerald-400 flex items-center gap-1">
                        <Check className="w-3 h-3" /> Validated Spec
                      </span>
                    </div>
                    <p className="text-xs text-[var(--color-text-secondary)] mt-1">{activeBlueprint.description}</p>
                  </div>

                  <button
                    onClick={handleCopyBlueprintJson}
                    className="px-3.5 py-2 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] hover:border-[var(--color-accent)] text-xs font-black uppercase text-[var(--color-text-secondary)] flex items-center justify-center gap-2 active:scale-95 transition-all"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy Schema
                  </button>
                </div>

                {/* Sub-grid: Live Component Rendering vs Structural Spec String */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Real interactive rendering block */}
                  <div className="space-y-3">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" /> Isolated Blueprint Sandbox Preview
                    </span>
                    
                    <div className="p-5 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] min-h-[220px] flex items-center justify-center">
                      
                      {activeBlueprint.type === 'card' && (
                        <div className="w-full max-w-sm p-5 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] shadow-md text-center space-y-3">
                          <Layout className="w-8 h-8 text-[var(--color-accent)] mx-auto" />
                          <h5 className="font-bold text-xs text-[var(--color-text-primary)]">Compliance Frame Base</h5>
                          <p className="text-[11px] text-[var(--color-text-secondary)] leading-normal">
                            Strict double-A contrast layout wrapper. Scales dynamically to accommodate widget items.
                          </p>
                        </div>
                      )}

                      {activeBlueprint.type === 'chart' && (
                        <div className="w-full p-4 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-3 font-mono text-center">
                          <span className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase">{`<Chart Canvas Grid />`}</span>
                          {renderMockChartBody()}
                          <span className="text-[10px] text-[var(--color-text-secondary)] font-bold">Fluid Line coordinates responsive mapping</span>
                        </div>
                      )}

                      {activeBlueprint.type === 'table' && (
                        <div className="w-full space-y-2">
                          <div className="flex items-center justify-between text-[10px] font-mono font-bold text-[var(--color-text-tertiary)] uppercase px-1 border-b border-[var(--color-border-dim)] pb-1.5">
                            <span>Reference</span>
                            <span>Operation</span>
                            <span>Sign</span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] font-mono px-1 py-1 bg-[var(--color-bg-secondary)] rounded border border-[var(--color-border-dim)]">
                            <span className="text-indigo-400 font-bold">#IRA-8809</span>
                            <span className="text-[var(--color-text-secondary)]">AST_COMPILING_THREAD</span>
                            <span className="text-emerald-400 font-bold">CLEAN</span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] font-mono px-1 py-1 bg-[var(--color-bg-secondary)] rounded border border-[var(--color-border-dim)]">
                            <span className="text-indigo-400 font-bold">#IRA-8812</span>
                            <span className="text-[var(--color-text-secondary)]">WCAG_CONTRAST_EVAL</span>
                            <span className="text-emerald-400 font-bold">AA_PASS</span>
                          </div>
                        </div>
                      )}

                      {activeBlueprint.type === 'form' && (
                        <div className="w-full max-w-xs space-y-3">
                          <div className="space-y-1">
                            <label className="text-[10px] uppercase font-black text-[var(--color-text-tertiary)]">Interactive Parameter Key</label>
                            <input type="text" placeholder="e.g. strict-boundaries=true" className="w-full px-3 py-2 bg-[var(--color-bg-secondary)] rounded-xl border border-[var(--color-border-dim)] text-xs font-bold text-[var(--color-text-primary)]" readOnly />
                          </div>
                          <button className="w-full py-2 bg-[var(--color-accent)] text-white text-[10px] font-black uppercase tracking-wider rounded-xl shadow-md">
                            Run Sandbox Test Signoff
                          </button>
                        </div>
                      )}

                      {activeBlueprint.type === 'panel' && (
                        <div className="w-full max-w-xs p-4 rounded-xl border border-dashed border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] flex items-center justify-between">
                          <div className="space-y-1">
                            <span className="text-xs font-bold text-[var(--color-text-primary)]">Slide-out controls</span>
                            <span className="text-[10px] block text-[var(--color-text-tertiary)]">Width: 320px responsive</span>
                          </div>
                          <Sliders className="w-6 h-6 text-[var(--color-accent)]" />
                        </div>
                      )}

                      {activeBlueprint.type === 'workflow' && (
                        <div className="w-full space-y-2.5 max-w-xs">
                          <div className="p-3 bg-[var(--color-bg-secondary)] rounded-xl border border-[var(--color-border-dim)] flex items-center justify-between text-xs">
                            <span className="text-[var(--color-text-secondary)]">Signoff signatory</span>
                            <span className="text-emerald-400 font-bold font-mono">AUTHORISED</span>
                          </div>
                          <div className="flex justify-center">
                            <CornerDownRight className="w-4 h-4 text-indigo-400" />
                          </div>
                          <div className="p-3 bg-[var(--color-bg-secondary)] rounded-xl border border-[var(--color-border-dim)] flex items-center justify-between text-xs">
                            <span className="text-[var(--color-text-secondary)]">Governance audit gate</span>
                            <span className="text-purple-400 font-bold font-mono">COMPLIANT</span>
                          </div>
                        </div>
                      )}

                      {activeBlueprint.type === 'widget' && (
                        <div className="w-full max-w-xs p-4 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                            <Grid3X3 className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block">Active Thread Pool</span>
                            <span className="text-base font-black text-[var(--color-text-primary)] mt-0.5 block">12 Cores</span>
                          </div>
                        </div>
                      )}

                      {activeBlueprint.type === 'navigation' && (
                        <div className="w-full p-2.5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] flex items-center justify-between text-[11px] text-[var(--color-text-secondary)] font-bold">
                          <span>Home View</span>
                          <span>|</span>
                          <span className="text-[var(--color-accent)]">Sandbox Preview</span>
                          <span>|</span>
                          <span>Metrics Hub</span>
                        </div>
                      )}

                    </div>
                  </div>

                  {/* Schema specifications text view */}
                  <div className="space-y-3">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] flex items-center gap-1">
                      <FileCode2 className="w-3.5 h-3.5" /> Component Structure Schema (JSON)
                    </span>
                    <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 font-mono text-[11px] text-neutral-300 min-h-[220px] overflow-x-auto">
                      <pre className="whitespace-pre-wrap leading-relaxed">{activeBlueprint.structure}</pre>
                    </div>
                  </div>

                </div>

                <div className="p-3 bg-indigo-950/20 border border-indigo-900/30 rounded-2xl text-[11px] text-indigo-300">
                  <span className="font-extrabold uppercase mr-1">Extensible Architecture Note:</span> 
                  Approved custom parameters parsed inside this registry are referenced exclusively by compile-time handlers inside `edyaServices.ts` to block the generation of erratic or styled components that violate core product tokens.
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ==========================================
            TAB: PART 2 — SHARED RUNTIME STATE
           ========================================== */}
        {activeTab === 'state' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
            {/* Interactive State Tree Variable Editor */}
            <div className="p-5 rounded-3xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-4">
              <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-400" /> Dispatch State Actions
              </h4>
              <p className="text-xs text-[var(--color-text-secondary)] leading-tight">
                Simulate state updates inside the shared memory structure. Interacting with inputs immediately modifies bound parameters on the workspace.
              </p>

              <div className="space-y-4 pt-2">
                {/* Component State Parameters */}
                <div className="space-y-2.5 p-3 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]">
                  <span className="text-[9.5px] font-black uppercase tracking-widest text-[var(--color-text-secondary)] block">componentState</span>
                  
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-[var(--color-text-tertiary)]">Selected Blueprint</label>
                    <select
                      value={runtimeState.componentState.selectedComponentId}
                      onChange={(e) => handleManualStatePatch('componentState.selectedComponentId', e.target.value)}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-xs text-[var(--color-text-primary)] rounded-xl py-1.5 px-2 font-bold focus:border-[var(--color-accent)]"
                    >
                      {componentBlueprints.map(b => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-[var(--color-text-tertiary)]">Contrast Level</label>
                    <div className="flex gap-2">
                      {['AA', 'AAA'].map(level => (
                        <button
                          key={level}
                          onClick={() => handleManualStatePatch('componentState.contrastLevel', level)}
                          className={`flex-1 py-1.5 text-[10px] font-black rounded-lg border uppercase transition-all ${
                            runtimeState.componentState.contrastLevel === level
                              ? 'bg-[var(--color-accent)] border-[var(--color-accent)] text-white'
                              : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] hover:border-[var(--color-text-secondary)]'
                          }`}
                        >
                          Contrast: {level}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Workspace State Parameters */}
                <div className="space-y-2.5 p-3 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]">
                  <span className="text-[9.5px] font-black uppercase tracking-widest text-[var(--color-text-secondary)] block">workspaceState</span>
                  
                  <div className="flex items-center justify-between text-xs font-bold text-[var(--color-text-secondary)]">
                    <span>Directory Lockdown</span>
                    <button
                      onClick={() => handleManualStatePatch('workspaceState.fileLockApplied', !runtimeState.workspaceState.fileLockApplied)}
                      className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${
                        runtimeState.workspaceState.fileLockApplied
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                          : 'bg-red-500/10 border-red-500/30 text-red-400'
                      }`}
                    >
                      {runtimeState.workspaceState.fileLockApplied ? 'LOCKS ENFORCED' : 'BYPASS ACTIVE'}
                    </button>
                  </div>
                </div>

                {/* Preview Viewport State Parameters */}
                <div className="space-y-2.5 p-3 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]">
                  <span className="text-[9.5px] font-black uppercase tracking-widest text-[var(--color-text-secondary)] block">previewState</span>
                  
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-[var(--color-text-tertiary)]">Simulator Viewport Mode</label>
                    <div className="flex gap-1.5">
                      {(['desktop', 'tablet', 'mobile'] as const).map(mode => (
                        <button
                          key={mode}
                          onClick={() => handleManualStatePatch('previewState.activeViewport', mode)}
                          className={`flex-1 py-1.5 text-[9px] font-black rounded-lg border uppercase transition-all ${
                            runtimeState.previewState.activeViewport === mode
                              ? 'bg-[var(--color-accent)] border-[var(--color-accent)] text-white'
                              : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] hover:border-[var(--color-text-secondary)]'
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Coordination State parameters */}
                <div className="space-y-2.5 p-3 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]">
                  <span className="text-[9.5px] font-black uppercase tracking-widest text-[var(--color-text-secondary)] block">coordinationState</span>
                  
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-[var(--color-text-tertiary)]">Inter-Agent Signal Priority</label>
                    <div className="flex gap-1.5">
                      {(['idle', 'transmitting', 'locked'] as const).map(status => (
                        <button
                          key={status}
                          onClick={() => handleManualStatePatch('coordinationState.activityStatus', status)}
                          className={`flex-1 py-1 text-[9px] font-black rounded-lg border uppercase transition-all ${
                            runtimeState.coordinationState.activityStatus === status
                              ? 'bg-indigo-500 border-indigo-500 text-white'
                              : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)] text-[var(--color-text-tertiary)]'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* State Debugger Tree Representation */}
            <div className="lg:col-span-2 space-y-6">
              <div className="p-6 rounded-3xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-4">
                <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-4">
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">Shared Runtime State Store</h4>
                    <p className="text-xs text-[var(--color-text-secondary)] mt-1">Lightweight state dictionary synchronised across isolated workspace nodes.</p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                    <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase">SYS_STORE_OK</span>
                  </div>
                </div>

                {/* JSON State Output representation */}
                <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 font-mono text-[11px] text-neutral-300 min-h-[360px] relative overflow-x-auto">
                  <div className="absolute top-4 right-4 text-[9px] font-black uppercase tracking-wider bg-neutral-900 border border-neutral-800 px-2 py-1 rounded text-neutral-400 flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-indigo-400" /> State Debug Readout
                  </div>
                  <pre className="whitespace-pre-wrap leading-relaxed">{JSON.stringify(runtimeState, null, 2)}</pre>
                </div>

                <div className="p-4 bg-[var(--color-bg-primary)] rounded-2xl border border-[var(--color-border-dim)] flex items-center gap-3">
                  <Info className="w-4 h-4 text-[var(--color-accent)]" />
                  <p className="text-[11px] text-[var(--color-text-secondary)]">
                    Updating state variables using the panel controls immediately updates the compiled context parameters, demonstrating live preview-sync properties.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==========================================
            TAB: PART 3 — LIVE ORCHESTRATION UPDATES
           ========================================== */}
        {activeTab === 'streaming' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
            {/* Control panel and steps status */}
            <div className="p-5 rounded-3xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-5">
              <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">Streaming Task Controller</h4>
              <p className="text-xs text-[var(--color-text-secondary)] leading-tight">
                Simulate the real-time compilation workspace loading logs. Avoid massive delays by observing direct execution step flags.
              </p>

              <button
                onClick={runSimulatedStreamingPipeline}
                disabled={pipelineState === 'generating'}
                className="w-full py-3 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent)]/80 disabled:opacity-50 text-white text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all"
              >
                {pipelineState === 'generating' ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Stream Compiling...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" /> Launch Pipeline In Port 3000
                  </>
                )}
              </button>

              {/* Progress Checklist */}
              <div className="space-y-3.5 pt-3 border-t border-[var(--color-border-dim)]">
                <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">Active Pipeline checklist</span>

                {/* Step 1 */}
                <div className="flex items-center justify-between text-xs font-bold text-[var(--color-text-secondary)]">
                  <span className="flex items-center gap-2">
                    {pipelineCompletedSteps.includes('Generating dashboard layout') ? (
                      <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                    ) : pipelineState === 'generating' && pipelineProgress <= 25 ? (
                      <RefreshCw className="w-4.5 h-4.5 text-indigo-400 animate-spin shrink-0" />
                    ) : (
                      <div className="w-4.5 h-4.5 rounded-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] shrink-0" />
                    )}
                    <span className={pipelineCompletedSteps.includes('Generating dashboard layout') ? 'line-through text-[var(--color-text-tertiary)]' : ''}>Generating dashboard layout</span>
                  </span>
                  {pipelineCompletedSteps.includes('Generating dashboard layout') && <span className="text-[10px] font-mono font-black text-emerald-400 font-bold">✓ DONE</span>}
                </div>

                {/* Step 2 */}
                <div className="flex items-center justify-between text-xs font-bold text-[var(--color-text-secondary)]">
                  <span className="flex items-center gap-2">
                    {pipelineCompletedSteps.includes('Building chart system') ? (
                      <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                    ) : pipelineState === 'generating' && pipelineProgress > 25 && pipelineProgress <= 50 ? (
                      <RefreshCw className="w-4.5 h-4.5 text-indigo-400 animate-spin shrink-0" />
                    ) : (
                      <div className="w-4.5 h-4.5 rounded-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] shrink-0" />
                    )}
                    <span className={pipelineCompletedSteps.includes('Building chart system') ? 'line-through text-[var(--color-text-tertiary)]' : ''}>Building chart system</span>
                  </span>
                  {pipelineCompletedSteps.includes('Building chart system') && <span className="text-[10px] font-mono font-black text-emerald-400 font-bold">✓ DONE</span>}
                </div>

                {/* Step 3 */}
                <div className="flex items-center justify-between text-xs font-bold text-[var(--color-text-secondary)]">
                  <span className="flex items-center gap-2">
                    {pipelineCompletedSteps.includes('Wiring interaction states') ? (
                      <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                    ) : pipelineState === 'generating' && pipelineProgress > 50 && pipelineProgress <= 75 ? (
                      <RefreshCw className="w-4.5 h-4.5 text-indigo-400 animate-spin shrink-0" />
                    ) : (
                      <div className="w-4.5 h-4.5 rounded-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] shrink-0" />
                    )}
                    <span className={pipelineCompletedSteps.includes('Wiring interaction states') ? 'line-through text-[var(--color-text-tertiary)]' : ''}>Wiring interaction states</span>
                  </span>
                  {pipelineCompletedSteps.includes('Wiring interaction states') && <span className="text-[10px] font-mono font-black text-emerald-400 font-bold">✓ DONE</span>}
                </div>

                {/* Step 4 */}
                <div className="flex items-center justify-between text-xs font-bold text-[var(--color-text-secondary)]">
                  <span className="flex items-center gap-2">
                    {pipelineCompletedSteps.includes('Rendering runtime preview') ? (
                      <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                    ) : pipelineState === 'generating' && pipelineProgress > 75 ? (
                      <RefreshCw className="w-4.5 h-4.5 text-indigo-400 animate-spin shrink-0" />
                    ) : (
                      <div className="w-4.5 h-4.5 rounded-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] shrink-0" />
                    )}
                    <span className={pipelineCompletedSteps.includes('Rendering runtime preview') ? 'line-through text-[var(--color-text-tertiary)]' : ''}>Rendering runtime preview</span>
                  </span>
                  {pipelineCompletedSteps.includes('Rendering runtime preview') && <span className="text-[10px] font-mono font-black text-emerald-400 font-bold">✓ RENDERED</span>}
                </div>

              </div>
            </div>

            {/* Interactive Streaming Logger & Output Stream Console */}
            <div className="lg:col-span-2 space-y-6">
              <div className="p-6 rounded-3xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-4">
                <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-4">
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">Isolated Terminal Logger Output</h4>
                    <p className="text-xs text-[var(--color-text-secondary)] mt-1">Real-time compilation logs generated during live sandbox transpilation.</p>
                  </div>

                  <span className="text-[10px] font-mono font-bold text-[var(--color-text-tertiary)]">PORT: 3000</span>
                </div>

                {/* Logger Display Block */}
                <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 font-mono text-[11px] text-neutral-300 min-h-[280px] overflow-y-auto space-y-2 max-h-[340px]">
                  {pipelineLogs.length === 0 ? (
                    <div className="h-48 flex flex-col items-center justify-center text-neutral-600 space-y-2">
                      <Terminal className="w-8 h-8 opacity-50" />
                      <span className="text-[10px] uppercase font-black tracking-widest">Awaiting compilation stream trigger...</span>
                    </div>
                  ) : (
                    pipelineLogs.map((log, i) => (
                      <div 
                        key={i} 
                        className={`border-l-2 pl-3 py-0.5 leading-relaxed shrink-0 animate-in fade-in duration-200 ${
                          log.includes('[TEMPLATE]') ? 'text-emerald-400 border-emerald-500' :
                          log.includes('[COMPILED]') ? 'text-amber-400 border-amber-500' :
                          log.includes('[INTERACTIVE]') ? 'text-sky-400 border-sky-500' :
                          log.includes('[SANDBOX]') ? 'text-purple-400 border-purple-500' :
                          'text-neutral-400 border-neutral-700'
                        }`}
                      >
                        {log}
                      </div>
                    ))
                  )}

                  {pipelineState === 'generating' && (
                    <div className="flex items-center gap-2 text-indigo-400 animate-pulse border-l-2 pl-3 border-indigo-500">
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping" />
                      <span>Writing token blocks. Checking contrast margins...</span>
                    </div>
                  )}
                </div>

                {pipelineState === 'completed' && (
                  <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-900/40 flex items-center gap-3 text-xs text-emerald-300">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    <div>
                      <span className="font-black uppercase tracking-wider block">Foundational Pipeline Finished Loop</span>
                      <p className="text-[11px] text-emerald-400/80 mt-0.5">All layout structures, SVG graphs, coordinate scales, and interactivity triggers are now bound on the customiser canvas. Select the 'Sandbox' tab to view results.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==========================================
            TAB: PART 4 — AGENT OWNERSHIP BOUNDARIES
           ========================================== */}
        {activeTab === 'boundaries' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="p-6 rounded-3xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-4">
              <div className="border-b border-[var(--color-border-dim)] pb-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">Agent Ownership Boundaries Matrix</h4>
                <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                  Enforcing file-level locks to block concurrent Agents (Design, Interactive, Visualization, Governance) from overwriting and corrupting each other's compiled output scripts.
                </p>
              </div>

              {/* Grid table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[var(--color-border-dim)] text-[10px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)]">
                      <th className="py-3 px-2">Assigned Target Path</th>
                      <th className="py-3 px-2">Primary Agent Owner</th>
                      <th className="py-3 px-2">Functional Protection Scope</th>
                      <th className="py-3 px-2 text-center">Integrity Locks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border-dim)] font-medium">
                    {ownershipEntries.map(entry => (
                      <tr key={entry.id} className="hover:bg-[var(--color-bg-primary)]/40 transition-all">
                        <td className="py-4 px-2 font-mono text-[var(--color-text-primary)] font-bold">{entry.path}</td>
                        <td className="py-4 px-2">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wide border bg-${entry.color}/10 border-${entry.color}/30 text-${entry.color}`}>
                            {entry.owner}
                          </span>
                        </td>
                        <td className="py-4 px-2 text-[var(--color-text-secondary)] leading-normal max-w-xs">{entry.scope}</td>
                        <td className="py-4 px-2 text-center">
                          <button
                            onClick={() => toggleOwnershipLock(entry.id, entry.path)}
                            className={`p-2 rounded-xl border transition-all inline-flex items-center justify-center ${
                              entry.locked
                                ? 'bg-emerald-950/20 text-emerald-400 border-emerald-900/40 hover:bg-emerald-950/40 shadow'
                                : 'bg-red-950/20 text-red-400 border-red-900/40 hover:bg-red-950/40 shadow'
                            }`}
                            title={entry.locked ? "Enforced Lock: Code secure" : "Unlocked: Exposed to overrides"}
                          >
                            {entry.locked ? <Lock className="w-4 h-4 shrink-0" /> : <Unlock className="w-4 h-4 shrink-0" />}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-4 bg-[var(--color-bg-primary)] rounded-2xl border border-[var(--color-border-dim)] flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-indigo-400" />
                <p className="text-[11px] text-[var(--color-text-secondary)] leading-normal">
                  <span className="font-extrabold uppercase mr-1">Compliance Rule SGA-LOCK:</span> When visual elements or state handlers compile, the Workspace Controller cross-references this matrix to deny overwrite permissions to non-owning agents, preventing accidental component destruction.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ==========================================
            TAB: PART 5, 6, 7 — RECONFIGURABLE RUNTIME VIEWPORT SANDBOX
           ========================================== */}
        {activeTab === 'sandbox' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in duration-200">
            
            {/* Customiser Control Panel (cols-4) */}
            <div className="lg:col-span-4 p-5 rounded-3xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-5">
              <div className="border-b border-[var(--color-border-dim)] pb-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">Sandbox Layout Customiser</h4>
                <p className="text-xs text-[var(--color-text-secondary)] mt-1">Adjust metric frames, change charts, and toggle responsive attributes to modify the local preview immediately.</p>
              </div>

              <div className="space-y-4">
                {/* Metric configuration */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-black text-[var(--color-text-tertiary)]">Card Title Name</label>
                  <input
                    type="text"
                    value={customizerMetricTitle}
                    onChange={(e) => {
                      setCustomizerMetricTitle(e.target.value);
                      addToast("Adjusted sandbox card title.", "info");
                    }}
                    className="w-full px-3 py-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs font-bold text-[var(--color-text-primary)] rounded-xl focus:border-[var(--color-accent)] focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-black text-[var(--color-text-tertiary)]">Metric Score Indicator</label>
                  <input
                    type="text"
                    value={customizerMetricValue}
                    onChange={(e) => {
                      setCustomizerMetricValue(e.target.value);
                      addToast("Adjusted metric value.", "info");
                    }}
                    className="w-full px-3 py-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs font-bold text-[var(--color-text-primary)] rounded-xl focus:border-[var(--color-accent)] focus:outline-none"
                  />
                </div>

                {/* Chart type selections */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-black text-[var(--color-text-tertiary)]">Chart Display Type</label>
                  <div className="flex gap-2">
                    {(['line', 'bar', 'area'] as const).map(type => (
                      <button
                        key={type}
                        onClick={() => {
                          setCustomizerChartType(type);
                          addToast(`Chart format adjusted to ${type.toUpperCase()}`, "success");
                        }}
                        className={`flex-1 py-2 text-[10px] font-black uppercase rounded-lg border transition-all ${
                          customizerChartType === type
                            ? 'bg-[var(--color-accent)] border-[var(--color-accent)] text-white shadow-md'
                            : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] hover:border-[var(--color-text-secondary)]'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Accent selector */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-black text-[var(--color-text-tertiary)]">Accent Highlight Colour</label>
                  <div className="flex gap-2">
                    {(['emerald', 'indigo', 'violet'] as const).map(colour => (
                      <button
                        key={color}
                        onClick={() => {
                          setCustomizerAccentColor(color);
                          addToast(`Theme accent customised to ${colour.toUpperCase()}`, "success");
                        }}
                        className={`flex-1 py-1 px-1.5 text-[10px] font-bold uppercase rounded-lg border capitalize transition-all ${
                          customizerAccentColor === color
                            ? 'bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] font-extrabold border-[var(--color-text-tertiary)] shadow-inner'
                            : 'bg-[var(--color-bg-primary)] border-transparent text-[var(--color-text-tertiary)] hover:bg-[var(--color-bg-primary)]/80'
                        }`}
                      >
                        <span className={`inline-block w-2.5 h-2.5 rounded-full mr-1.5 align-middle ${
                          color === 'indigo' ? 'bg-indigo-500' : color === 'violet' ? 'bg-violet-500' : 'bg-emerald-500'
                        }`} />
                        {color}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Padding density adjustments */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-black text-[var(--color-text-tertiary)]">Padding density</label>
                  <div className="flex gap-1.5">
                    {(['compact', 'comfortable', 'spacious'] as const).map(pad => (
                      <button
                        key={pad}
                        onClick={() => {
                          setCustomizerPadding(pad);
                          addToast(`Responsive Padding: ${pad}`, "info");
                        }}
                        className={`flex-1 py-1.5 text-[9px] font-black uppercase rounded-lg border transition-all ${
                          customizerPadding === pad
                            ? 'bg-indigo-500 border-indigo-500 text-white shadow'
                            : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] hover:border-[var(--color-text-secondary)]'
                        }`}
                      >
                        {pad}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Contrast check toggle */}
                <div className="flex items-center justify-between p-3.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl">
                  <div className="space-y-1 pr-2">
                    <span className="text-[11px] font-black uppercase text-[var(--color-text-primary)] block">Monitor AA Contrast</span>
                    <span className="text-[10px] block text-[var(--color-text-tertiary)]">Enforce compliance signoff overlays inside sandboxed frames views.</span>
                  </div>
                  <button
                    onClick={() => {
                      setCustomizerIsCompliant(!customizerIsCompliant);
                      addToast(customizerIsCompliant ? "Disabled live contrast compliance overlays." : "Enabled live contrast compliance overlays.", customizerIsCompliant ? "warning" : "success");
                    }}
                  >
                    {customizerIsCompliant ? (
                      <ToggleRight className="w-8 h-8 text-[var(--color-accent)] shrink-0" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-[var(--color-text-tertiary)] shrink-0" />
                    )}
                  </button>
                </div>

              </div>
            </div>

            {/* Sandbox Simulation Address bar Panel (cols-8) */}
            <div className="lg:col-span-8 space-y-4">
              
              {/* Device and navigation tools */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl">
                
                {/* Simulated address browser tools */}
                <div className="flex items-center gap-2 flex-grow max-w-md">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-neutral-600" />
                    <span className="w-2.5 h-2.5 rounded-full bg-neutral-600" />
                    <span className="w-2.5 h-2.5 rounded-full bg-neutral-600" />
                  </div>
                  
                  {/* Address bar input */}
                  <div className="flex-grow flex items-center bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl py-1 px-3 text-[10.5px] font-mono text-[var(--color-text-tertiary)]">
                    <Database className="w-3.5 h-3.5 text-indigo-400 mr-2 shrink-0" />
                    <span className="select-all overflow-hidden truncate">https://sandbox.edya.io/isolate-preview/port-3000</span>
                  </div>
                </div>

                {/* Device switches */}
                <div className="flex items-center gap-1.5 self-end sm:self-auto">
                  <button
                    onClick={() => {
                      setRuntimeState(prev => ({ ...prev, previewState: { ...prev.previewState, activeViewport: 'desktop' } }));
                      addToast("Adaptive Workspace viewport: Desktop scaled", "info");
                    }}
                    className={`p-2 rounded-xl border transition-all ${
                      runtimeState.previewState.activeViewport === 'desktop'
                        ? 'bg-[var(--color-accent-dim)]/20 border-[var(--color-accent)] text-[var(--color-accent)]'
                        : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] hover:border-[var(--color-text-secondary)]'
                    }`}
                    title="Simulate desktop viewport (width: 100%)"
                  >
                    <Monitor className="w-4 h-4 shrink-0" />
                  </button>
                  <button
                    onClick={() => {
                      setRuntimeState(prev => ({ ...prev, previewState: { ...prev.previewState, activeViewport: 'tablet' } }));
                      addToast("Adaptive Workspace viewport: Tablet 768px bounds", "info");
                    }}
                    className={`p-2 rounded-xl border transition-all ${
                      runtimeState.previewState.activeViewport === 'tablet'
                        ? 'bg-[var(--color-accent-dim)]/20 border-[var(--color-accent)] text-[var(--color-accent)]'
                        : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] hover:border-[var(--color-text-secondary)]'
                    }`}
                    title="Simulate tablet viewport (width: 768px)"
                  >
                    <Tablet className="w-4 h-4 shrink-0" />
                  </button>
                  <button
                    onClick={() => {
                      setRuntimeState(prev => ({ ...prev, previewState: { ...prev.previewState, activeViewport: 'mobile' } }));
                      addToast("Adaptive Workspace viewport: Mobile compact 390px bounds", "info");
                    }}
                    className={`p-2 rounded-xl border transition-all ${
                      runtimeState.previewState.activeViewport === 'mobile'
                        ? 'bg-[var(--color-accent-dim)]/20 border-[var(--color-accent)] text-[var(--color-accent)]'
                        : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] hover:border-[var(--color-text-secondary)]'
                    }`}
                    title="Simulate mobile touch target (width: 390px)"
                  >
                    <Smartphone className="w-4 h-4 shrink-0" />
                  </button>
                </div>

              </div>

              {/* Viewport Frame Box */}
              <div className="p-4 rounded-3xl bg-neutral-900 border border-neutral-800 min-h-[400px] flex items-center justify-center relative overflow-hidden">
                <div className="absolute top-3 left-3 text-[8.5px] font-mono font-black text-neutral-600 uppercase tracking-widest">
                  Live Adaptive Preview Window
                </div>

                {/* Animated width boundaries */}
                <div 
                  className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl shadow-2xl transition-all duration-300 relative overflow-hidden"
                  style={{
                    width: runtimeState.previewState.activeViewport === 'mobile' ? '375px' : runtimeState.previewState.activeViewport === 'tablet' ? '680px' : '100%',
                    minHeight: '340px'
                  }}
                >
                  
                  {/* Outer container grid reacting to active variables */}
                  <div className={`flex flex-col h-full bg-[var(--color-bg-primary)] ${getPaddingClass()}`}>
                    
                    {/* Inner header widget block */}
                    <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-3 font-bold">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${customizerAccentColor === 'indigo' ? 'bg-indigo-500' : customizerAccentColor === 'violet' ? 'bg-violet-500' : 'bg-emerald-500'} animate-pulse`} />
                        <span className="text-xs text-[var(--color-text-primary)] uppercase tracking-wider">{customizerMetricTitle} Dashboard</span>
                      </div>
                      
                      <span className="text-[10px] font-mono text-[var(--color-text-tertiary)]">PORT_3000_ISOLATED</span>
                    </div>

                    {/* Metric Card element in viewport */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-2">
                        <span className="text-[10px] font-extrabold uppercase tracking-wide text-[var(--color-text-tertiary)]">{customizerMetricTitle}</span>
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-black text-[var(--color-text-primary)] tracking-tight">{customizerMetricValue}</span>
                          <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${getAccentClass()}`}>+4.2% Trend</span>
                        </div>
                        <p className="text-[10px] text-[var(--color-text-tertiary)] leading-normal mt-1">Live synchronised metric compiled securely under strict AA rules.</p>
                      </div>

                      {/* Small inline input item */}
                      <div className="p-4 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] flex flex-col justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wide text-[var(--color-text-tertiary)]">Interactive Callback Signoff</span>
                        
                        <div className="flex items-center justify-between text-xs mt-2">
                          <span className="text-[var(--color-text-secondary)] font-bold">Contrast AA Compliant</span>
                          {customizerIsCompliant ? (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[8.5px] font-black text-emerald-400">PASSED</span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/25 text-[8.5px] font-black text-red-400">FAILED</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Fluid Responsive Chart Wrapper */}
                    <div className="p-4 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase">
                        <span>Live Vector Area Stream</span>
                        <span>Interval: 120ms</span>
                      </div>
                      <div className="pt-2">
                        {renderMockChartBody()}
                      </div>
                    </div>

                  </div>

                </div>

              </div>

            </div>

          </div>
        )}

        {/* ==========================================
            TAB: PART 8 — COMPILING RUNTIME SNAPSHOTS
           ========================================== */}
        {activeTab === 'snapshots' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
            
            {/* Left controller: Snapshot triggers */}
            <div className="p-5 rounded-3xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-4">
              <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-2">
                <History className="w-4 h-4 text-purple-400" /> Snapshot Controls
              </h4>
              <p className="text-xs text-[var(--color-text-secondary)] leading-tight">
                Capture the current configuration variables to establish an immediate roll-back pipeline blueprint before testing modification blocks.
              </p>

              <button
                onClick={captureCurrentSnapshot}
                className="w-full py-3 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent)]/80 text-white text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all"
              >
                <Sparkles className="w-4 h-4" /> Capture State Snapshot
              </button>

              <div className="p-3 bg-purple-500/5 border border-purple-500/10 rounded-2xl text-[10.5px] text-purple-300">
                <span className="font-extrabold uppercase tracking-wider block mb-1">LIGHTWEIGHT BLUEPRINTING:</span>
                Snapshots digest current layouts, metric parameters and compile rules, maintaining quick roll-back preparations locally without slow database synchronisation stalls.
              </div>
            </div>

            {/* Right: Snapshots ledger history */}
            <div className="lg:col-span-2 p-6 rounded-3xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-4">
              <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">Checkpoint Ledger Directory</h4>

              <div className="space-y-3">
                {snapshots.map(snap => (
                  <div 
                    key={snap.id} 
                    className="p-4 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] hover:border-[var(--color-accent)] transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-black text-[var(--color-text-primary)]">{snap.version}</span>
                        <span className="text-[10px] font-mono text-[var(--color-text-tertiary)]">{snap.hash}</span>
                      </div>
                      <p className="text-[11px] text-[var(--color-text-secondary)] leading-relaxed max-w-md">{snap.description}</p>
                      
                      <div className="flex items-center gap-3 text-[10px] font-mono text-[var(--color-text-tertiary)] pt-1">
                        <span>Author: {snap.author}</span>
                        <span>•</span>
                        <span>{new Date(snap.timestamp).toLocaleTimeString()} ago</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start md:self-auto">
                      <button
                        onClick={() => executeRollback(snap)}
                        className="px-3 py-1.5 rounded-xl bg-[var(--color-bg-secondary)] hover:border-emerald-500 hover:bg-emerald-500/10 hover:text-emerald-400 border border-[var(--color-border-dim)] text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 transition-all"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Rollback State
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </Section>
    </div>
  );
};
