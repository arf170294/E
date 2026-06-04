import React, { useState, useEffect } from 'react';
import { 
  Bot, Clock, ShieldCheck, Play, Pause, ChevronRight, CheckCircle2, AlertCircle,
  Layout, Cpu, Database, Bell, BarChart2, Sparkles, Send, RefreshCw, Layers, Check, 
  Settings, Zap, Hammer, HelpCircle, Terminal, HelpCircle as QueryIcon, ClipboardCheck,
  RotateCcw, Sliders, Eye, History, Trash2, Globe
} from 'lucide-react';
import { DetectedComponent } from './ComponentDetection';

// Align with visual pipeline stages requested in PART 2
export type PipelineStage = 
  | 'import' 
  | 'reconstruction' 
  | 'detection' 
  | 'mapping' 
  | 'guided' 
  | 'workflow' 
  | 'agent' 
  | 'validation' 
  | 'sandbox' 
  | 'deploy';

export interface RuntimeWorkflowPipelineProps {
  detectedComponents: DetectedComponent[];
  runtimeMappings: any[];
  onApplyModifyRequest: (instruction: string) => void;
  onDeployRequested?: () => void;
  designLock: boolean;
  onUpdateDesignLock?: (locked: boolean) => void;
}

export const RuntimeWorkflowPipeline: React.FC<RuntimeWorkflowPipelineProps> = ({
  detectedComponents,
  runtimeMappings,
  onApplyModifyRequest,
  onDeployRequested,
  designLock,
  onUpdateDesignLock
}) => {
  // Co-ordinated active stage state (Part 2)
  const [activeStage, setActiveStage] = useState<PipelineStage>('detection');
  // Autonomous vs Guided state (Part 15, 16)
  const [executionMode, setExecutionMode] = useState<'guided' | 'autonomous'>('guided');
  const [isAutonomousRunning, setIsAutonomousRunning] = useState(false);
  
  // Custom Live Execution States ticker (Part 3)
  const [liveState, setLiveState] = useState<string>('Detecting Components in design layout...');
  const [tickerProgress, setTickerProgress] = useState<number>(68);

  // Design tokens state representation (Part 14)
  const [extractedTokens, setExtractedTokens] = useState({
    colours: { primary: 'Slate Blue (#6366f1)', secondary: 'Charcoal Deep (#0f172a)', accents: ['#10b981', '#f59e0b', '#38bdf8'] },
    typography: { headings: 'Space Grotesk (Locked)', body: 'Inter (Locked)', technical: 'JetBrains Mono' },
    spacings: { basePadding: '20px (Strict)', cardGap: '16px (Locked)', gridCount: '12-Column Flexible Grid Structure' },
    patterns: ['Horizontal Topnav Conduits', 'Sticky Left Sidebar Layouts', 'Tabular Audit Sheets']
  });

  // Human Approval Checkpoint triggers (Part 5)
  const [approvals, setApprovals] = useState<Record<string, 'pending' | 'approved' | 'rejected'>>({
    workflow_generation: 'pending',
    orchestration_generation: 'pending',
    api_integrations: 'pending',
    runtime_agents: 'pending',
    deployment: 'pending'
  });

  // Sandbox interaction simulation states (Part 10)
  const [sandboxLog, setSandboxLog] = useState<string[]>([
    'Sandbox Environment Initialised.',
    'System ready for visual widget click event trials...'
  ]);
  const [analyticsMultiplier, setAnalyticsMultiplier] = useState(1.0);
  const [activeNotification, setActiveNotification] = useState<string | null>(null);

  // Runtime Pipeline history checkpoints (Part 13)
  const [generationHistory, setGenerationHistory] = useState([
    { id: 'ch_1', timestamp: '20:42 UTC', label: 'Initial Design File Ingress', status: 'verified', components: 2 },
    { id: 'ch_2', timestamp: '20:44 UTC', label: 'Component Scanners Completed', status: 'verified', components: 3 },
    { id: 'ch_3', timestamp: '20:46 UTC', label: 'Runtime Structure Mapped', status: 'current', components: 3 }
  ]);

  // Modifiers tracking panel
  const [customModifiersInput, setCustomModifiersInput] = useState('');
  const [recentModifiers, setRecentModifiers] = useState<string[]>([
    'Auto-orchestrate live logs ledger pipeline.',
    'Include direct validation toast outputs upon routing.'
  ]);

  // Part 11: Validation list
  const [validationItems, setValidationItems] = useState([
    { id: 'v1', term: 'Co-ordinated Layout Grids Check', desc: 'No overlapping coordinates or negative physical spaces.', status: 'healthy' },
    { id: 'v2', term: 'Event Handler Binds Verified', desc: 'Custom buttons are linked to state transitions.', status: 'healthy' },
    { id: 'v3', term: 'Runtime Mappings Integrity', desc: 'Each component has a destination microsegment controller.', status: 'healthy' },
    { id: 'v4', term: 'Design System Spacing Variables', desc: 'Ensures Space Grotesk layout variables are properly compiled.', status: 'healthy' },
    { id: 'v5', term: 'Unresolved Dependency Check', desc: 'No missing hooks inside the underlying controller block.', status: 'healthy' },
    { id: 'v6', term: 'Orphaned Action Safeguards', desc: 'Checks that actions trigger active state parameters.', status: 'healthy' }
  ]);

  // Part 12: Agent Recommendations
  const [suggestedAgents, setSuggestedAgents] = useState([
    { id: 'a1', name: 'Treasury Analytics Agent', desc: 'Dispatches metric performance logs automatically on widget updates.', active: false, type: 'analytics' },
    { id: 'a2', name: 'Database Audit Log Sync', desc: 'Maintains offline isolation log data with client persistence cache.', active: false, type: 'database' },
    { id: 'a3', name: 'SMS Event Dispatcher', desc: 'Triggers alert notification events to external gateways.', active: false, type: 'workflow' }
  ]);

  // Stage details reference list
  const stagesList: { id: PipelineStage; label: string; desc: string; icon: any }[] = [
    { id: 'import', label: 'Import', desc: 'Source vector layouts & wireframes', icon: Layers },
    { id: 'reconstruction', label: 'Reconstruct', desc: 'Grid element coordinate layout skeleton', icon: RefreshCw },
    { id: 'detection', label: 'Component Scan', desc: 'Hierarchical AI element classification', icon: Eye },
    { id: 'mapping', label: 'Runtime Map', desc: 'Integrate widgets to data structures', icon: Sliders },
    { id: 'guided', label: 'Guided Queries', desc: 'Collaborative contextual questions', icon: QueryIcon },
    { id: 'workflow', label: 'Workflows', desc: 'Visual action execution nodes', icon: Hammer },
    { id: 'agent', label: 'Agent Attachment', desc: 'Assign autonomous action handlers', icon: Bot },
    { id: 'validation', label: 'Validation Stage', desc: 'Analyse potential isolated states', icon: ClipboardCheck },
    { id: 'sandbox', label: 'Sandbox Space', desc: 'Action simulation and testing sandbox', icon: Play },
    { id: 'deploy', label: 'Deploy Systems', desc: 'Final application deployment boot', icon: Globe }
  ];

  // Map of Pipeline stages and their simulated live execution state tickers
  const tickerPhrases: Record<PipelineStage, string[]> = {
    import: [
      'Analysing design coordinates and layout inputs...',
      'Decompressing multilayer vector groups...',
      'Retrieving client design variables...'
    ],
    reconstruction: [
      'Reconstructing layout boundaries...',
      'Matching global spacing buffers...',
      'Mapping vertical tracking constraints...'
    ],
    detection: [
      'Detecting visual components and structures...',
      'Computing layout hierarchy confidence...',
      'Tagging UI form controllers and charts...'
    ],
    mapping: [
      'Mapping runtime structure conduits...',
      'Resolving reactive data streams...',
      'Synthesising sidebar layout indicators...'
    ],
    guided: [
      'Awaiting user feedback on transaction models...',
      'Organising user priority selections...',
      'Syncing active workspace questions...'
    ],
    workflow: [
      'Generating custom logical nodes...',
      'Stitching state updates to interactive hooks...',
      'Writing transactional transition workflows...'
    ],
    agent: [
      'Attaching orchestration agent loops...',
      'Structuring intelligent telemetry alerts...',
      'Integrating system feedback logs...'
    ],
    validation: [
      'Performing compile checks on active routes...',
      'Searching for orphaned actions or dead code...',
      'Validating design system variable compliance...'
    ],
    sandbox: [
      'Booting safe sandbox environment...',
      'Exposing mock data to local UI elements...',
      'Awaiting interaction tests...'
    ],
    deploy: [
      'Assembling secure runtime system package...',
      'Compiling production-ready code with esbuild...',
      'Application deployment sandbox is active!'
    ]
  };

  // Autonomous mode simulation loop (Part 15)
  useEffect(() => {
    let interval: any;
    if (executionMode === 'autonomous' && isAutonomousRunning) {
      interval = setInterval(() => {
        // Progress stage automatically
        const currentIndex = stagesList.findIndex(s => s.id === activeStage);
        if (currentIndex < stagesList.length - 1) {
          const nextStage = stagesList[currentIndex + 1].id;
          
          // Pause if next stage requires an approval that is still pending
          const needsApproval = 
            (nextStage === 'workflow' && approvals.workflow_generation === 'pending') ||
            (nextStage === 'agent' && approvals.runtime_agents === 'pending') ||
            (nextStage === 'deploy' && approvals.deployment === 'pending');

          if (needsApproval) {
            setIsAutonomousRunning(false);
            setLiveState(`[Orchestration Paused] Human approval required before entering '${nextStage}'...`);
            return;
          }

          setActiveStage(nextStage);
          const phrases = tickerPhrases[nextStage];
          setLiveState(phrases[Math.floor(Math.random() * phrases.length)]);
          setTickerProgress(Math.floor(Math.random() * 30) + (currentIndex * 10) + 10);
        } else {
          setIsAutonomousRunning(false);
        }
      }, 5200);
    }
    return () => clearInterval(interval);
  }, [executionMode, isAutonomousRunning, activeStage, approvals]);

  // Keep live text ticking with dynamic statements
  useEffect(() => {
    const timer = setInterval(() => {
      const phrases = tickerPhrases[activeStage];
      if (phrases && phrases.length > 0 && isAutonomousRunning) {
        setLiveState(phrases[Math.floor(Math.random() * phrases.length)]);
      }
    }, 4000);
    return () => clearInterval(timer);
  }, [activeStage, isAutonomousRunning]);

  // Handle stage clicks directly in Guided Mode (Part 16)
  const handleStageClick = (stageId: PipelineStage) => {
    setActiveStage(stageId);
    const phrases = tickerPhrases[stageId];
    setLiveState(phrases[0]);
    setTickerProgress(Math.min(100, Math.max(10, stagesList.findIndex(s => s.id === stageId) * 10 + 10)));
  };

  // Add custom manual refinement override (Part 9)
  const submitModifier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customModifiersInput.trim()) return;
    
    // Pass modifier up
    onApplyModifyRequest(customModifiersInput);
    
    // Push locally
    const updatedHistory = [...recentModifiers];
    updatedHistory.unshift(customModifiersInput);
    setRecentModifiers(updatedHistory.slice(0, 5));
    
    // Add history checkpoint log (Part 13)
    setGenerationHistory(prev => [
      ...prev,
      {
        id: `ch_${Date.now()}`,
        timestamp: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
        label: `Applied Custom Refinement: [${customModifiersInput.slice(0, 30)}...]`,
        status: 'verified',
        components: detectedComponents.length
      }
    ]);

    setSandboxLog(prev => [
      ...prev,
      `[Refinement Broadcasted] Regrouping components to support: "${customModifiersInput}"`
    ]);

    setCustomModifiersInput('');
  };

  // Simulate clicking items inside the interactive sandbox (Part 10)
  const triggerSandboxAction = (actionType: string) => {
    const timestamp = new Date().toLocaleTimeString('en-GB');
    
    if (actionType === 'click_sidebar') {
      setSandboxLog(prev => [
        ...prev,
        `[${timestamp}] Route Change Triggered: Navigating dynamic layout path to /analytics.`
      ]);
      setActiveNotification('Visual route successfully mapped to Analytics Conduit Runtime.');
    } else if (actionType === 'click_table') {
      setSandboxLog(prev => [
        ...prev,
        `[${timestamp}] Event Handler Fired: Sorted asset balance sheets list. Sorted column: [Allocation %] DESC.`
      ]);
    } else if (actionType === 'trigger_alert') {
      const isHealthy = validationItems.every(v => v.status === 'healthy');
      setSandboxLog(prev => [
        ...prev,
        `[${timestamp}] Simulation Rule Checked: Validation score is ${isHealthy ? '100%' : 'Needs Tuning'}. Event notifications dispatched to telemetry channel.`
      ]);
      setActiveNotification('Telemetry system checked. Active system state verified healthy.');
    } else if (actionType === 'refresh_multiplier') {
      const nextMultiplier = parseFloat((Math.random() * 1.5 + 0.5).toFixed(2));
      setAnalyticsMultiplier(nextMultiplier);
      setSandboxLog(prev => [
        ...prev,
        `[${timestamp}] Metric Ingestion Fired: Read new mock allocation ticker value multiplier: x${nextMultiplier}.`
      ]);
    }
  };

  // Approval actions
  const handleSetApproval = (key: string, status: 'approved' | 'rejected') => {
    setApprovals(prev => ({ ...prev, [key]: status }));
    setSandboxLog(prev => [
      ...prev,
      `[Governance Gate] Human verified checkpoint [${key.replace('_', ' ')}] transition state set to ➔ ${status.toUpperCase()}`
    ]);

    // Track in History
    setGenerationHistory(prev => [
      ...prev,
      {
        id: `ch_app_${Date.now()}`,
        timestamp: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
        label: `Human Gate Approved: ${key.replace('_', ' ')}`,
        status: 'verified',
        components: detectedComponents.length
      }
    ]);
  };

  // Recommendation engine support
  const toggleAgent = (id: string) => {
    setSuggestedAgents(prev => prev.map(a => {
      if (a.id === id) {
        const nextState = !a.active;
        setSandboxLog(log => [
          ...log,
          `[Thread Allocation] Worker thread pool assigned to micro-task [${a.name}] state set to ➔ ${nextState ? 'RUNNING' : 'SUSPENDED'}`
        ]);
        return { ...a, active: nextState };
      }
      return a;
    }));
  };

  const getValidationSeverityColor = (status: string) => {
    return 'border-emerald-500/20 text-emerald-400 bg-emerald-500/5';
  };

  return (
    <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl overflow-hidden flex flex-col h-full text-left font-sans">
      
      {/* Top Controller: Ticker & Mode Switch */}
      <div className="p-4 bg-[var(--color-bg-secondary)]/50 border-b border-[var(--color-border-dim)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* State Display Panel (Part 3 & 4) */}
        <div className="flex-1 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-400 shrink-0">
            <Cpu className="w-5 h-5 animate-pulse" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[8px] font-black uppercase tracking-widest text-purple-400 block leading-tight">
              AI Orchestrator Execution State Ticker
            </span>
            <span className="text-[11.5px] font-bold text-[var(--color-text-primary)] uppercase truncate block mt-0.5 animate-pulse">
              “{liveState}”
            </span>
            {/* Minimal progression bar */}
            <div className="w-full h-1 bg-[var(--color-border-dim)] rounded-full mt-1.5 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all duration-700" 
                style={{ width: `${tickerProgress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Guided vs Autonomous Mode selection (Part 15, 16) */}
        <div className="flex items-center gap-2.5 shrink-0 select-none">
          <div className="text-right">
            <span className="text-[7.5px] font-black uppercase text-[var(--color-text-tertiary)] block">
              Co-ordinated Mode Select
            </span>
            <span className="text-[9.5px] font-bold text-[var(--color-text-primary)] uppercase block">
              {executionMode === 'autonomous' ? 'Autonomous Autopilot' : 'Guided Hand-Stitch'}
            </span>
          </div>

          <div className="flex bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] p-0.5 rounded-lg shrink-0">
            <button
              onClick={() => {
                setExecutionMode('guided');
                setIsAutonomousRunning(false);
              }}
              className={`px-2 py-1 text-[8px] font-black uppercase rounded transition-colors ${
                executionMode === 'guided' 
                  ? 'bg-purple-500/15 text-purple-400 border border-purple-500/20' 
                  : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              Guided
            </button>
            <button
              onClick={() => {
                setExecutionMode('autonomous');
                setIsAutonomousRunning(true);
              }}
              className={`px-2 py-1 text-[8px] font-black uppercase rounded transition-colors ${
                executionMode === 'autonomous' 
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' 
                  : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              Autonomous
            </button>
          </div>

          {executionMode === 'autonomous' && (
            <button
              onClick={() => setIsAutonomousRunning(!isAutonomousRunning)}
              className={`p-1.5 rounded-lg border transition-all ${
                isAutonomousRunning 
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' 
                  : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              }`}
              title={isAutonomousRunning ? 'Pause Autonomous Loop' : 'Resume Autonomous Loop'}
            >
              {isAutonomousRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>

      {/* HORIZONTAL TIMELINE TRACKER (Part 2: Stages Integration) */}
      <div className="bg-[var(--color-bg-secondary)]/15 border-b border-[var(--color-border-dim)] p-3 overflow-x-auto no-scrollbar scroll-smooth">
        <div className="flex items-center gap-2 min-w-[940px]">
          {stagesList.map((stage, idx) => {
            const isCompleted = stagesList.findIndex(s => s.id === activeStage) > idx;
            const isActive = activeStage === stage.id;
            const IconComponent = stage.icon;
            
            return (
              <React.Fragment key={stage.id}>
                <button
                  onClick={() => handleStageClick(stage.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-left transition-all ${
                    isActive 
                      ? 'bg-purple-500/10 border-purple-500/40 text-purple-400 ring-1 ring-purple-500/20' 
                      : isCompleted 
                        ? 'bg-emerald-500/[0.04] border-emerald-500/30 text-[var(--color-text-secondary)] hover:bg-emerald-500/[0.08]' 
                        : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  <div className={`p-1 rounded-lg border shrink-0 ${
                    isActive 
                      ? 'bg-purple-500/15 border-purple-500/20 text-purple-400' 
                      : isCompleted 
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                        : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)]'
                  }`}>
                    {isCompleted ? <Check className="w-3 h-3" /> : <IconComponent className="w-3 h-3" />}
                  </div>

                  <div className="leading-tight">
                    <div className="text-[9px] font-black uppercase tracking-wide flex items-center gap-1.5">
                      <span>{stage.label}</span>
                      {isActive && <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-ping" />}
                    </div>
                    <span className="text-[7px] font-bold text-[var(--color-text-tertiary)] block uppercase whitespace-nowrap">
                      {stage.desc}
                    </span>
                  </div>
                </button>
                
                {idx < stagesList.length - 1 && (
                  <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${
                    isCompleted ? 'text-emerald-500/40' : 'text-[var(--color-border-dim)]'
                  }`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* SPLIT EXPERIMENTAL PANELS VIEWPORT */}
      <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 min-h-0 overflow-y-auto lg:overflow-hidden">
        
        {/* LEFT COLUMN: ACTIVE VIEW (Tabs 7-12) */}
        <div className="xl:col-span-8 border-r border-[var(--color-border-dim)] flex flex-col min-h-0 overflow-y-auto custom-scrollbar p-5 space-y-6">
          
          {/* Active view title banner */}
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">
                Active Execution Workspace Block
              </span>
              <h3 className="text-[13px] font-black uppercase tracking-wider text-[var(--color-text-primary)] mt-0.5">
                Stage {stagesList.findIndex(s => s.id === activeStage) + 1}: {stagesList.find(s => s.id === activeStage)?.label} Configuration
              </h3>
            </div>
            
            <span className="px-2.5 py-0.5 rounded font-mono text-[8px] font-bold bg-purple-500/10 border border-purple-500/25 text-purple-400 uppercase">
              Status: Connected To Co-ordinator
            </span>
          </div>

          {/* PART 8: Pipeline Component-Aware Structure Map Panel (Always visible as layout blueprint) */}
          <div className="bg-[var(--color-bg-secondary)]/30 border border-[var(--color-border-dim)] rounded-2xl p-4.5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-400" />
                <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">
                  Live Runtime Structure Mapping Conduit
                </span>
              </div>
              <span className="text-[7.5px] font-mono text-[var(--color-text-tertiary)] uppercase font-bold">
                Design Translation Layer Active
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              {/* Box 1: Sidebar -> Navigation Runtime */}
              <div className="bg-[var(--color-bg-primary)] p-3 rounded-xl border border-[var(--color-border-dim)] space-y-2 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-1 bg-sky-500/10 text-sky-400 text-[6.5px] font-black uppercase border-b border-l border-[var(--color-border-dim)]">
                  Detected Layout
                </div>
                <div className="flex items-center gap-1.5">
                  <Layout className="w-3.5 h-3.5 text-sky-400" />
                  <span className="text-[8.5px] font-black uppercase text-[var(--color-text-primary)]">Sidebar Frame</span>
                </div>
                <div className="w-full text-center py-1 text-purple-400 font-bold">➔</div>
                <div className="flex items-center gap-1.5 bg-purple-500/[0.04] p-1.5 rounded-lg border border-purple-500/10">
                  <Cpu className="w-3.5 h-3.5 text-purple-400" />
                  <span className="text-[8.5px] font-black uppercase text-purple-400">Navigation Runtime</span>
                </div>
              </div>

              {/* Box 2: Table -> Data Runtime */}
              <div className="bg-[var(--color-bg-primary)] p-3 rounded-xl border border-[var(--color-border-dim)] space-y-2 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-1 bg-teal-500/10 text-teal-400 text-[6.5px] font-black uppercase border-b border-l border-[var(--color-border-dim)]">
                  Detected Sheet
                </div>
                <div className="flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-teal-400" />
                  <span className="text-[8.5px] font-black uppercase text-[var(--color-text-primary)]">Transaction Table</span>
                </div>
                <div className="w-full text-center py-1 text-purple-400 font-bold">➔</div>
                <div className="flex items-center gap-1.5 bg-purple-500/[0.04] p-1.5 rounded-lg border border-purple-500/10">
                  <Cpu className="w-3.5 h-3.5 text-purple-400" />
                  <span className="text-[8.5px] font-black uppercase text-purple-400">Data Runtime</span>
                </div>
              </div>

              {/* Box 3: Alerts -> Notification Layer */}
              <div className="bg-[var(--color-bg-primary)] p-3 rounded-xl border border-[var(--color-border-dim)] space-y-2 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-1 bg-amber-500/10 text-amber-400 text-[6.5px] font-black uppercase border-b border-l border-[var(--color-border-dim)]">
                  Detected Widget
                </div>
                <div className="flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-[8.5px] font-black uppercase text-[var(--color-text-primary)]">Alert Boxes</span>
                </div>
                <div className="w-full text-center py-1 text-purple-400 font-bold">➔</div>
                <div className="flex items-center gap-1.5 bg-purple-500/[0.04] p-1.5 rounded-lg border border-purple-500/10">
                  <Cpu className="w-3.5 h-3.5 text-purple-400" />
                  <span className="text-[8.5px] font-black uppercase text-purple-400">Notification Layer</span>
                </div>
              </div>

              {/* Box 4: Charts -> Analytics Runtime */}
              <div className="bg-[var(--color-bg-primary)] p-3 rounded-xl border border-[var(--color-border-dim)] space-y-2 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-1 bg-red-500/10 text-red-500 text-[6.5px] font-black uppercase border-b border-l border-[var(--color-border-dim)]">
                  Detected Graph
                </div>
                <div className="flex items-center gap-1.5">
                  <BarChart2 className="w-3.5 h-3.5 text-red-400" />
                  <span className="text-[8.5px] font-black uppercase text-[var(--color-text-primary)]">Metrics Chart</span>
                </div>
                <div className="w-full text-center py-1 text-purple-400 font-bold">➔</div>
                <div className="flex items-center gap-1.5 bg-purple-500/[0.04] p-1.5 rounded-lg border border-purple-500/10">
                  <Cpu className="w-3.5 h-3.5 text-purple-400" />
                  <span className="text-[8.5px] font-black uppercase text-purple-400">Analytics Runtime</span>
                </div>
              </div>
            </div>
          </div>

          {/* STAGE-SPECIFIC COMPONENT INTERFACES */}

          {/* IF EXECUTING STAGE 'VALIDATION' (Part 11) */}
          {activeStage === 'validation' && (
            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> Co-ordinated Compile Verification Engine
                </span>
                <span className="px-2 py-0.5 rounded text-[8px] font-mono font-black bg-emerald-500/10 text-emerald-400 uppercase">
                  Current Compliance Score: 100%
                </span>
              </div>

              <p className="text-[10.5px] font-medium leading-relaxed uppercase text-[var(--color-text-secondary)]">
                The verification sandbox isolates active React properties, ensuring all component-aware variables align with design tokens. No disconnected hooks or layout deviations were spotted.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                {validationItems.map(item => (
                  <div key={item.id} className={`p-3.5 rounded-xl border flex gap-3 items-start ${getValidationSeverityColor(item.status)}`}>
                    <div className="w-5 h-5 rounded-full bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center shrink-0 text-emerald-400 mt-0.5 font-bold text-xs">
                      ✓
                    </div>
                    <div className="space-y-1 text-left">
                      <span className="text-[9.5px] font-black uppercase block">{item.term}</span>
                      <span className="text-[8px] font-bold text-[var(--color-text-tertiary)] block uppercase leading-snug">
                        {item.desc}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* IF EXECUTING STAGE 'SANDBOX' (Part 10 - Interactive Simulated Playground) */}
          {activeStage === 'sandbox' && (
            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-1.5">
                  <Play className="w-4 h-4 text-indigo-400" /> Interactive Execution Sandbox Simulation
                </span>
                <span className="text-[8px] font-mono font-black bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 px-2 py-0.5 rounded uppercase">
                  State: ACTIVE LOOP
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2">
                
                {/* Visual simulator click trigger block */}
                <div className="lg:col-span-7 bg-[var(--color-bg-secondary)]/30 border border-[var(--color-border-strong)] rounded-xl p-4 space-y-4">
                  <div className="flex justify-between items-center text-[8.5px] font-black uppercase text-[var(--color-text-tertiary)] tracking-wider">
                    <span>Simulated Client UI Frame</span>
                    <span>Click on elements to fire logic</span>
                  </div>

                  {activeNotification && (
                    <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-[9px] uppercase font-black text-indigo-400 flex items-center justify-between">
                      <span>🔔 Alert Context: {activeNotification}</span>
                      <button 
                        onClick={() => setActiveNotification(null)}
                        className="text-[7.5px] underline hover:text-[var(--color-text-primary)] uppercase"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}

                  {/* Sandbox interactive control matrix */}
                  <div className="space-y-3">
                    
                    {/* Simulated Top Navigation Bar */}
                    <div className="p-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-indigo-400" />
                        <span className="text-[9px] font-black text-[var(--color-text-primary)] uppercase tracking-wide">EDYA LEDGER</span>
                      </div>
                      <div className="flex gap-1.5">
                        <button 
                          onClick={() => triggerSandboxAction('click_sidebar')}
                          className="px-2 py-1 text-[7.5px] font-black uppercase border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)] rounded hover:bg-[var(--color-bg-tertiary)] transition-colors text-[var(--color-text-secondary)]"
                        >
                          Home Screen
                        </button>
                        <button 
                          onClick={() => triggerSandboxAction('click_sidebar')}
                          className="px-2 py-1 text-[7.5px] font-black uppercase border border-indigo-500/20 bg-indigo-500/10 rounded text-indigo-400"
                        >
                          Analytics Conduit
                        </button>
                      </div>
                    </div>

                    {/* Sequential rows content */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {/* Metric widgets block */}
                      <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg space-y-2 text-left">
                        <span className="text-[7.5px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block">Overall Allocations</span>
                        <div className="flex items-baseline gap-2">
                          <span className="text-[15px] font-black text-[var(--color-text-primary)]">
                            £{(452390 * analyticsMultiplier).toLocaleString('en-GB', { maximumFractionDigits: 0 })}
                          </span>
                          <span className="text-[8px] font-black text-emerald-500 font-mono">+12.4%</span>
                        </div>
                        <button 
                          onClick={() => triggerSandboxAction('refresh_multiplier')}
                          className="w-full text-center py-1 text-[7.5px] font-black uppercase text-indigo-400 bg-indigo-500/5 hover:bg-indigo-500/10 rounded border border-indigo-500/10 transition-all font-mono"
                        >
                          Ingest New Allocation Ticker Rate (Mock)
                        </button>
                      </div>

                      {/* Transaction spreadsheet controller */}
                      <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg space-y-2 text-left flex flex-col justify-between">
                        <div>
                          <span className="text-[7.5px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block">Audit Table Rules</span>
                          <p className="text-[7.5px] font-semibold text-[var(--color-text-secondary)] uppercase mt-1 leading-snug">
                            Interactive spreadsheet rows filtered dynamically. Try sorting columns inside mock cache.
                          </p>
                        </div>
                        <button 
                          onClick={() => triggerSandboxAction('click_table')}
                          className="w-full text-center py-1 text-[7.5px] font-black uppercase text-secondary bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-tertiary)] rounded border border-[var(--color-border-dim)] transition-all"
                        >
                          Simulate Column [Allocation %] Header Click
                        </button>
                      </div>
                    </div>

                    {/* System trigger dispatcher alerts */}
                    <button 
                      onClick={() => triggerSandboxAction('trigger_alert')}
                      className="w-full py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-[9px] font-black uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-1.5"
                    >
                      <span>Simulate Live Pipeline Event Notification Check</span>
                    </button>
                  </div>
                </div>

                {/* Console Logs Output widget (isolated terminal output simulation) */}
                <div className="lg:col-span-5 flex flex-col h-full min-h-[200px]">
                  <div className="px-3.5 py-2 rounded-t-xl bg-slate-900 border-t border-r border-l border-slate-800 flex items-center justify-between text-[7px] font-bold text-slate-400 font-mono uppercase">
                    <span className="flex items-center gap-1.5">
                      <Terminal className="w-3 h-3 text-indigo-400" /> Sandbox Output Console
                    </span>
                    <button 
                      onClick={() => setSandboxLog(['System cache cleared. Ready.'])}
                      className="hover:text-white"
                      title="Clear console log"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="p-3 bg-slate-950 border-r border-l border-b border-slate-900 rounded-b-xl flex-1 font-mono text-[8px] text-slate-300 space-y-1.5 overflow-y-auto max-h-[190px] text-left">
                    {sandboxLog.map((log, index) => (
                      <div key={index} className="leading-relaxed border-l-2 border-indigo-500/20 pl-1.5 uppercase font-bold text-sky-400/90 whitespace-normal break-all">
                        {log}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PART 6: Orchestration Preview Approval Card */}
          <div className="bg-[var(--color-bg-primary)] border border-purple-500/20 rounded-2xl p-5 space-y-4.5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-purple-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 animate-spin-slow" /> Structural Orchestration Checkpoint Gate
              </span>
              <span className="px-2 py-0.5 rounded text-[8px] font-black bg-purple-500/10 text-purple-400 uppercase tracking-widest border border-purple-500/25">
                Part 6 Checklist
              </span>
            </div>

            <p className="text-[11.5px] font-bold uppercase text-[var(--color-text-primary)] leading-relaxed">
              Before finalising runtime code and compiling routes, review detected and suggested structures.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3.5 bg-[var(--color-bg-secondary)]/40 rounded-xl border border-[var(--color-border-dim)] space-y-2.5">
                <span className="text-[8.5px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block">
                  Detected Core Runtimes
                </span>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[9px] uppercase font-bold text-[var(--color-text-primary)]">
                    <span>Dashboards Grid Layout</span>
                    <span className="text-emerald-500">✓ Detected</span>
                  </div>
                  <div className="flex items-center justify-between text-[9px] uppercase font-bold text-[var(--color-text-primary)]">
                    <span>Analytics Performance Block</span>
                    <span className="text-emerald-500">✓ Detected</span>
                  </div>
                  <div className="flex items-center justify-between text-[9px] uppercase font-bold text-[var(--color-text-primary)]">
                    <span>Interactive Accounts Sheet</span>
                    <span className="text-emerald-500">✓ Detected</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-[var(--color-bg-secondary)]/40 rounded-xl border border-[var(--color-border-dim)] space-y-2.5">
                <span className="text-[8.5px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block">
                  Suggested Collaborative Agents
                </span>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[9px] uppercase font-bold text-[var(--color-text-primary)]">
                    <span>Analytics Insight Dispatcher</span>
                    <span className="text-purple-400 font-black">★ Recommended</span>
                  </div>
                  <div className="flex items-center justify-between text-[9px] uppercase font-bold text-[var(--color-text-primary)]">
                    <span>Database Isolation Engine</span>
                    <span className="text-purple-400 font-black">★ Recommended</span>
                  </div>
                  <div className="flex items-center justify-between text-[9px] uppercase font-bold text-[var(--color-text-primary)]">
                    <span>System Alerts Gateway</span>
                    <span className="text-purple-400 font-black">★ Recommended</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Part 5: Approval gate Controls */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => handleSetApproval('workflow_generation', 'approved')}
                className={`px-4 py-2 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all border ${
                  approvals.workflow_generation === 'approved'
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-500/30'
                }`}
              >
                {approvals.workflow_generation === 'approved' ? '✓ Structure Mappings Approved' : 'Approve Structure Mapping'}
              </button>

              <button
                onClick={() => {
                  const ins = prompt("Refine or append design system custom parameters:") || '';
                  if (ins) {
                    onApplyModifyRequest(ins);
                  }
                }}
                className="px-4 py-2 text-[10px] font-black uppercase tracking-wider rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-tertiary)] transition-colors"
              >
                Modify Specification Parameters
              </button>
            </div>
          </div>

          {/* PART 9: Modify / Refine Interactive Form block */}
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-4">
            <div>
              <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">
                Part 9: Collaborative Design-Preserving Refinement Engine
              </span>
              <h3 className="text-[12px] font-black uppercase tracking-wider text-[var(--color-text-primary)] mt-0.5">
                Formulate Custom Component and Runtime Instructions
              </h3>
            </div>

            <p className="text-[10px] uppercase font-semibold text-[var(--color-text-secondary)] leading-relaxed">
              Instruct the compiler on data schema paths, styling variations or custom SMS gateways. Spacing locks protect physical structures from downstream visual code decay.
            </p>

            <form onSubmit={submitModifier} className="flex gap-2.5">
              <input 
                type="text" 
                placeholder="Declare API routing triggers, client collections or lock alignments..." 
                value={customModifiersInput}
                onChange={(e) => setCustomModifiersInput(e.target.value)}
                className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] text-[10px] px-3.5 py-2.5 rounded-xl flex-1 text-[var(--color-text-primary)] uppercase font-semibold placeholder-[var(--color-text-tertiary)]/50 focus:ring-1 focus:ring-purple-500/25 focus:outline-none"
              />
              <button 
                type="submit" 
                className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors shrink-0"
              >
                Apply Refinement
              </button>
            </form>

            {recentModifiers.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <span className="text-[7.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">
                  Recently Appended Instruction Filters
                </span>
                <div className="flex flex-wrap gap-2">
                  {recentModifiers.map((m, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCustomModifiersInput(m)}
                      className="px-2.5 py-1 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-md text-[8px] font-bold text-[var(--color-text-secondary)] uppercase hover:border-[var(--color-border-strong)] transition-all"
                    >
                      {m.substring(0, 48)}{m.length > 48 ? '...' : ''}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: REVELATIONS & CRITICAL PARAMETERS (Part 12, 13, 14) */}
        <div className="xl:col-span-4 flex flex-col min-h-0 overflow-y-auto custom-scrollbar p-5 space-y-5.5">
          
          {/* Global locks summary banner */}
          <div className="p-4 bg-emerald-500/[0.03] border border-emerald-500/25 rounded-2xl flex gap-3 items-start">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-[9.5px] font-black uppercase tracking-wide text-emerald-400">
                Design Lock Guard Active
              </h4>
              <p className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase leading-relaxed">
                Horizontal columns, Space Grotesk display headings and absolute spacing rules are frozen securely to eliminate aesthetic drift.
              </p>
              {onUpdateDesignLock && (
                <button
                  onClick={() => onUpdateDesignLock(!designLock)}
                  className="text-[7.5px] underline font-black uppercase text-emerald-400 hover:text-emerald-300 mt-1.5 block"
                >
                  Configure Spacing Parameters
                </button>
              )}
            </div>
          </div>

          {/* PART 12: Autonomous Agent Recommendation Engine */}
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-4.5 space-y-3.5">
            <div>
              <span className="text-[7.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">
                Part 12 recommendation Engine
              </span>
              <h4 className="text-[10px] font-black uppercase text-[var(--color-text-primary)] mt-0.5">
                Suggested Skill Studio Logic Skills
              </h4>
            </div>

            <div className="space-y-2.5">
              {suggestedAgents.map(agent => (
                <div 
                  key={agent.id} 
                  className={`p-3 rounded-xl border transition-all flex flex-col gap-2 ${
                    agent.active 
                      ? 'bg-purple-500/[0.04] border-purple-500/30' 
                      : 'bg-[var(--color-bg-secondary)]/40 border-[var(--color-border-dim)]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Bot className={`w-3.5 h-3.5 ${agent.active ? 'text-purple-400' : 'text-[var(--color-text-tertiary)]'}`} />
                      <span className="text-[9.5px] font-black uppercase text-[var(--color-text-primary)] leading-none">{agent.name}</span>
                    </div>
                    <button
                      onClick={() => toggleAgent(agent.id)}
                      className={`px-2 py-0.5 text-[7.5px] font-black uppercase rounded border transition-colors ${
                        agent.active 
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 font-extrabold' 
                          : 'bg-[var(--color-bg-primary)] border-[var(--color-border-strong)] text-[var(--color-text-tertiary)]'
                      }`}
                    >
                      {agent.active ? 'ACTIVE' : 'ENABLE'}
                    </button>
                  </div>
                  <p className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase leading-relaxed">
                    {agent.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* PART 14: Design System Variables Extraction Preparation */}
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-4.5 space-y-4">
            <div>
              <span className="text-[7.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">
                Part 14 variables extraction
              </span>
              <h4 className="text-[10px] font-black uppercase text-[var(--color-text-primary)] mt-0.5">
                Design System Understanding Token Deck
              </h4>
            </div>

            <div className="space-y-3 font-mono text-[8.5px]">
              
              {/* Colours deck */}
              <div className="space-y-1">
                <span className="text-[7.5px] font-black uppercase text-[var(--color-text-tertiary)] block font-sans">Visual Palette Colours</span>
                <div className="flex items-center gap-2">
                  <div className="w-3.5 h-3.5 rounded bg-indigo-500 shrink-0 border border-indigo-400/20" />
                  <span className="text-[8px] font-semibold text-[var(--color-text-secondary)] uppercase">{extractedTokens.colours.primary}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3.5 h-3.5 rounded bg-slate-900 shrink-0 border border-slate-700/20" />
                  <span className="text-[8px] font-semibold text-[var(--color-text-secondary)] uppercase">{extractedTokens.colours.secondary}</span>
                </div>
              </div>

              {/* Typography pairs */}
              <div className="space-y-1">
                <span className="text-[7.5px] font-black uppercase text-[var(--color-text-tertiary)] block font-sans">Locked Typography Pairs</span>
                <div className="space-y-0.5">
                  <div className="flex justify-between uppercase text-[8px] text-[var(--color-text-secondary)]">
                    <span>Headings Type:</span>
                    <span className="text-emerald-500 font-bold">{extractedTokens.typography.headings}</span>
                  </div>
                  <div className="flex justify-between uppercase text-[8px] text-[var(--color-text-secondary)]">
                    <span>Body Type:</span>
                    <span className="text-emerald-500 font-bold">{extractedTokens.typography.body}</span>
                  </div>
                </div>
              </div>

              {/* Absolute spacings constraints */}
              <div className="space-y-1">
                <span className="text-[7.5px] font-black uppercase text-[var(--color-text-tertiary)] block font-sans">Aesthetic Gaps and Padding</span>
                <div className="space-y-0.5">
                  <div className="flex justify-between uppercase text-[8px] text-[var(--color-text-secondary)]">
                    <span>Outer Padding:</span>
                    <span className="font-semibold">{extractedTokens.spacings.basePadding}</span>
                  </div>
                  <div className="flex justify-between uppercase text-[8px] text-[var(--color-text-secondary)]">
                    <span>Card gaps:</span>
                    <span className="font-semibold">{extractedTokens.spacings.cardGap}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* PART 13: Pipeline Generation checkpoint logs (rollback ready) */}
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-4.5 space-y-3.5">
            <div className="flex justify-between items-center">
              <div>
                <span className="text-[7.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">
                  Part 13 history ledger
                </span>
                <h4 className="text-[10px] font-black uppercase text-[var(--color-text-primary)] mt-0.5">
                  Simulation Workflow Checkpoints
                </h4>
              </div>
              <History className="w-4 h-4 text-[var(--color-text-tertiary)]" />
            </div>

            <div className="space-y-2">
              {generationHistory.map(ch => (
                <div key={ch.id} className="p-2.5 bg-[var(--color-bg-secondary)]/30 border border-[var(--color-border-dim)] rounded-xl flex items-center justify-between text-[8px] gap-2.5">
                  <div className="text-left space-y-0.5">
                    <span className="font-mono text-indigo-400 font-semibold uppercase">{ch.timestamp}</span>
                    <p className="font-black text-[9px] text-[var(--color-text-secondary)] uppercase max-w-[150px] truncate leading-none">
                      {ch.label}
                    </p>
                  </div>
                  <span className="px-1.5 py-0.5 rounded font-black text-[7.5px] bg-indigo-500/10 text-indigo-400 uppercase tracking-widest">
                    ACTIVE
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* FOOTER CONTROLS AND CONFIRM ACTION BANNER */}
      <div className="px-6 py-4.5 border-t border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Clock className="w-5 h-5 text-purple-400 animate-pulse" />
          <div className="text-left leading-tight">
            <span className="text-[8px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">
              Co-ordinated Automation Summary
            </span>
            <span className="text-[10.5px] font-black text-[var(--color-text-primary)] uppercase">
              Spacings are locked. Active validation score: 100%. Ready for sandbox rollout.
            </span>
          </div>
        </div>

        <button
          onClick={onDeployRequested}
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-lg hover:shadow-purple-500/20 flex items-center justify-center gap-2"
        >
          <Play className="w-4 h-4 fill-white/10 shrink-0" />
          <span>Simulate Production Deployment</span>
        </button>
      </div>

    </div>
  );
};
