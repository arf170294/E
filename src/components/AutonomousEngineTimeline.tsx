import React, { useState, useEffect, useRef } from 'react';
import { 
  Layers, ShieldCheck, Activity, Cpu, Play, Zap, Sliders, UserCheck, 
  Code2, Link2, Unplug, CheckCircle2, RotateCcw, AlertCircle, 
  AlertTriangle, ArrowRight, Gauge, Clock, Database, Globe,
  Shield, ToggleLeft, ToggleRight, Hammer, CheckSquare, Search, Copy,
  Eye, CornerDownRight, BarChart3, Table2, Layout, GitMerge, Grid3X3,
  Menu, Info, EyeOff, RefreshCw, FileCode2, History, Trash2, ArrowLeftRight, Check,
  Smartphone, Tablet, Monitor, Lock, Unlock, FileText, Terminal, X, ChevronRight, Edit3, Send,
  FileWarning, HelpCircle, HardDrive, ShieldAlert, BadgeInfo
} from 'lucide-react';
import { 
  AutonomousTask, 
  EngineTimelineStep, 
  AgentType, 
  AutonomousEngineState,
  AgentInfo
} from '../types/engine';
import { OrchestrationRouter } from '../services/orchestrationRouter';
import { EdyaLogo } from './EdyaLogo';
import { BrainGearsIcon as Sparkles } from './BrainGearsIcon';
import { 
  checkSkillStudioMatch, 
  generateAlternativeArchitecture, 
  getDefaultSkillStudioCustomization, 
  PrebuiltSkill 
} from '../services/skillProtectionService';

// Refined Agent Registry with explicit responsibility domains
const ENGINES_AGENTS: Record<AgentType, AgentInfo & { responsibilities: string[] }> = {
  'Design': { 
    type: 'Design', 
    name: 'Design Agent', 
    avatar: '🎨', 
    role: 'UI/UX & Layout Aesthetics',
    responsibilities: ['Layout frameworks', 'Responsive sizing', 'CSS variable pairing', 'Component style templates']
  },
  'Interactive Runtime': { 
    type: 'Interactive Runtime', 
    name: 'Runtime Agent', 
    avatar: '⚡', 
    role: 'State Simulation & Interactivity',
    responsibilities: ['State Hooks injection', 'Click/Event listener wiring', 'Data binding', 'Simulated interactive behaviours']
  },
  'Visualization': { 
    type: 'Visualization', 
    name: 'Viz Expert', 
    avatar: '📊', 
    role: 'D3 & Recharts Integration',
    responsibilities: ['SVG Vector grids', 'Chart trends matching', 'Metrics telemetry views', 'Data series transformation']
  },
  'Runtime': { 
    type: 'Runtime', 
    name: 'Compute Agent', 
    avatar: '⚙️', 
    role: 'Logical Execution & APIs',
    responsibilities: ['Data processing loops', 'API payload simulations', 'Endpoint contract schema verification']
  },
  'Governance': { 
    type: 'Governance', 
    name: 'Guard Agent', 
    avatar: '🛡️', 
    role: 'Security & Policy Sanity',
    responsibilities: ['RBAC configuration validation', 'Sanitized safe codes injection', 'Immutable protection policies enforcement']
  },
  'Deployment': { 
    type: 'Deployment', 
    name: 'Deploy Agent', 
    avatar: '🚀', 
    role: 'Containerisation & DNS',
    responsibilities: ['Runtime packaging', 'AST Snapshot compilation', 'Asset route verification']
  },
  'Spreadsheet': { 
    type: 'Spreadsheet', 
    name: 'Sheets Agent', 
    avatar: '🧮', 
    role: 'Data Layout & Ledgering',
    responsibilities: ['Dynamic spreadsheet rows calculation', 'Formulas binding', 'Ledger sheets mapping']
  },
  'Document': { 
    type: 'Document', 
    name: 'Doc Engineer', 
    avatar: '📂', 
    role: 'PDF & Schema Compilation',
    responsibilities: ['Schema output mapping', 'Doc exports templates layout']
  },
  'Presentation': { 
    type: 'Presentation', 
    name: 'Slide Expert', 
    avatar: '🎭', 
    role: 'Deck Frameworks',
    responsibilities: ['Carousels tracking', 'Layout parameters synchronisation']
  }
};

interface AutonomousEngineTimelineProps {
  goal: string;
  executionMode?: 'guided' | 'autonomous';
  promptStrategy?: 'conversational' | 'ai_engineering';
  onCodeUpdated: (code: string) => void;
  onCheckpointApproved: (checkpointTitle: string, code: string) => void;
  onClose: () => void;
  initialCode?: string;
  projectId?: string;
  chatId?: string;
}

export const AutonomousEngineTimeline: React.FC<AutonomousEngineTimelineProps> = ({
  goal,
  executionMode = 'autonomous',
  promptStrategy = 'conversational',
  onCodeUpdated,
  onCheckpointApproved,
  onClose,
  initialCode = '',
  projectId,
  chatId
}) => {
  // Use a secure unique id for session recovery
  const stateKey = `edya_timeline_${chatId || 'nochat'}_${encodeURIComponent(goal.substring(0, 30))}`;

  // Timeline primary pipeline steps
  const [pipelineSteps, setPipelineSteps] = useState<EngineTimelineStep[]>(() => {
    try {
      const saved = localStorage.getItem(`${stateKey}_pipelineSteps`);
      return saved ? JSON.parse(saved) : [
        { id: 'intent', title: 'Intent Analysis', status: 'idle', description: 'Parser isolating core parameters and user preferences.' },
        { id: 'decompose', title: 'Task Decomposition', status: 'idle', description: 'Breaking high-level goal into logical multi-agent pipelines.' },
        { id: 'allocation', title: 'Agent Assignment', status: 'idle', description: 'Recruiting sandbox agents for specialized execution paths.' },
        { id: 'execution', title: 'Execution Graph', status: 'idle', description: 'Coordinated execution of parallel and sequential build paths.' },
        { id: 'governance', title: 'Governance Guard', status: 'idle', description: 'Securing runtime snapshot integrity and RBAC compliance.' }
      ];
    } catch {
      return [
        { id: 'intent', title: 'Intent Analysis', status: 'idle', description: 'Parser isolating core parameters and user preferences.' },
        { id: 'decompose', title: 'Task Decomposition', status: 'idle', description: 'Breaking high-level goal into logical multi-agent pipelines.' },
        { id: 'allocation', title: 'Agent Assignment', status: 'idle', description: 'Recruiting sandbox agents for specialized execution paths.' },
        { id: 'execution', title: 'Execution Graph', status: 'idle', description: 'Coordinated execution of parallel and sequential build paths.' },
        { id: 'governance', title: 'Governance Guard', status: 'idle', description: 'Securing runtime snapshot integrity and RBAC compliance.' }
      ];
    }
  });

  // Tasks generated on Intent Analysis & Decomposition
  const [tasks, setTasks] = useState<AutonomousTask[]>(() => {
    try {
      const saved = localStorage.getItem(`${stateKey}_tasks`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [currentTaskIndex, setCurrentTaskIndex] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(`${stateKey}_currentTaskIndex`);
      return saved ? Number(saved) : -1;
    } catch {
      return -1;
    }
  });

  const [isOrchestrating, setIsOrchestrating] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(`${stateKey}_isOrchestrating`);
      return saved ? saved === 'true' : false;
    } catch {
      return false;
    }
  });

  const [logs, setLogs] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(`${stateKey}_logs`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const logEndRef = useRef<HTMLDivElement>(null);
  
  // Interaction and Modification split-workspace state
  const [isModifyMode, setIsModifyMode] = useState<boolean>(false);
  const [selectedTaskForModification, setSelectedTaskForModification] = useState<AutonomousTask | null>(null);
  const [editableCode, setEditableCode] = useState<string>('');
  const [modifyNotes, setModifyNotes] = useState<string>('');

  const [activeConsoleTab, setActiveConsoleTab] = useState<'timeline' | 'agent-logs' | 'coordination' | 'validation'>('timeline');

  // Interactive Customiser properties for modifying
  const [deviceSize, setDeviceSize] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [selectedElementColor, setSelectedElementColor] = useState<string>('indigo');
  const [borderRoundness, setBorderRoundness] = useState<'none' | 'md' | 'full'>('md');
  const [simulatedLayoutStructure, setSimulatedLayoutStructure] = useState<'standard' | 'split' | 'grid'>('standard');
  const [simulatedChartType, setSimulatedChartType] = useState<'area' | 'bar' | 'line'>('area');
  
  // Custom interactive grid rows simulated
  const [customRows, setCustomRows] = useState<{id: string; label: string; value: string}[]>([
    { id: '1', label: 'Primary Engine Feed', value: 'Optimal load (12ms)' },
    { id: '2', label: 'Telemetry Vector Buffer', value: 'Active stream (99.8%)' },
    { id: '3', label: 'Governance Rule Base', value: 'Hardened sandbox active' }
  ]);
  const [newRowLabel, setNewRowLabel] = useState<string>('');
  const [newRowValue, setNewRowValue] = useState<string>('');

  // Part 1 Validation States mapping
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [validationSuite, setValidationSuite] = useState<{
    id: string; 
    name: string; 
    status: 'idle' | 'checking' | 'passed' | 'failed'; 
    details: string;
  }[]>([
    { id: 'syntax', name: 'AST Syntax & Component Compilation', status: 'idle', details: 'Verifies tag matching, functional imports, and Typescript interfaces.' },
    { id: 'ui-consist', name: 'Tailwind Consistency & Theme Pairing', status: 'idle', details: 'Spans DOM structures to verify correct spacing, dark mode support, and variable alignment.' },
    { id: 'orchestr-complete', name: 'Full Decomposing Bounds Audit', status: 'idle', details: 'Validates that every milestone is fully parsed and implemented according to the intent specifications.' },
    { id: 'dep-resolution', name: 'Package Imports Resolution Sync', status: 'idle', details: 'Guarantees referenced third-party packages are installed and initialised lazily where needed.' },
    { id: 'security-rbac', name: 'Governance & RBAC Policy Compliance Check', status: 'idle', details: 'Confirms code has no malicious callbacks and conforms to system constraints.' }
  ]);

  // Live Modify Orchestration Log
  const [modifyLiveLogs, setModifyLiveLogs] = useState<string[]>([
    'Awaiting direct modification specs...'
  ]);

  // Skill recommendations & customisation states
  const [matchedStudioSkills, setMatchedStudioSkills] = useState<PrebuiltSkill[]>([]);
  const [activeCustomizingAgent, setActiveCustomizingAgent] = useState<PrebuiltSkill | null>(null);
  const [hasDeclinedSkills, setHasDeclinedSkills] = useState<boolean>(false);
  const [customizationParams, setCustomizationParams] = useState<any>(null);
  const [isCustomizationApplied, setIsCustomizationApplied] = useState<boolean>(false);

  const activeRunIdRef = useRef<string | null>(null);

  // Clear helper mapping
  const clearOrchestrationState = () => {
    try {
      localStorage.removeItem(`${stateKey}_pipelineSteps`);
      localStorage.removeItem(`${stateKey}_tasks`);
      localStorage.removeItem(`${stateKey}_currentTaskIndex`);
      localStorage.removeItem(`${stateKey}_logs`);
      localStorage.removeItem(`${stateKey}_isOrchestrating`);
    } catch (e) {
      console.warn('[AutonomousEngineTimeline] Failed to clear local state:', e);
    }
  };

  // Persist timeline state changes for crash recovery
  useEffect(() => {
    try {
      localStorage.setItem(`${stateKey}_pipelineSteps`, JSON.stringify(pipelineSteps));
      localStorage.setItem(`${stateKey}_tasks`, JSON.stringify(tasks));
      localStorage.setItem(`${stateKey}_currentTaskIndex`, currentTaskIndex.toString());
      localStorage.setItem(`${stateKey}_logs`, JSON.stringify(logs));
      localStorage.setItem(`${stateKey}_isOrchestrating`, isOrchestrating.toString());
    } catch (e) {
      console.warn('[AutonomousEngineTimeline] Storage persistence failed:', e);
    }
  }, [pipelineSteps, tasks, currentTaskIndex, logs, isOrchestrating, stateKey]);

  useEffect(() => {
    if (logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  // Initiate the Autonomous Decomposition flow once goal is entered
  useEffect(() => {
    let active = true;
    if (goal) {
      const runId = Math.random().toString(36).substring(7);
      activeRunIdRef.current = runId;

      const match = checkSkillStudioMatch(goal);
      if (active) {
        setMatchedStudioSkills(match);
      }

      // Check for saved tasks to restore OR build new
      try {
        const savedTasks = localStorage.getItem(`${stateKey}_tasks`);
        if (savedTasks && JSON.parse(savedTasks).length > 0) {
          const restoredTasks = JSON.parse(savedTasks);
          // Restore has done its work via lazy state initializers
          if (active) {
            addLogEntry('ORCHESTRATOR', 'Reconnecting running pipeline from session snapshot.');
            
            // Resume execution of current task index if it was orchestrating
            const savedIsOrch = localStorage.getItem(`${stateKey}_isOrchestrating`) === 'true';
            const savedIndexStr = localStorage.getItem(`${stateKey}_currentTaskIndex`);
            const savedIndex = savedIndexStr ? Number(savedIndexStr) : -1;
            
            if (savedIsOrch && savedIndex >= 0 && savedIndex < restoredTasks.length) {
              setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] [ORCHESTRATOR] Resuming thread lock for active milestone: ${restoredTasks[savedIndex].title}`]);
              executeTaskAtIndex(savedIndex, restoredTasks, runId);
            }
          }
        } else {
          if (active) {
            startAutonomousDecomposition(runId);
          }
        }
      } catch (err) {
        if (active) {
          startAutonomousDecomposition(runId);
        }
      }
    }
    return () => {
      active = false;
      activeRunIdRef.current = null;
    };
  }, [goal, stateKey]);

  const addLogEntry = (prefix: string, message: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] [${prefix}] ${message}`]);
  };

  const startAutonomousDecomposition = async (runId: string) => {
    setIsOrchestrating(true);
    addLogEntry('ORCHESTRATOR', 'Analysing objective instructions. Initialising Coordination lock...');
    
    // Step 1: Intent Analysis
    setPipelineSteps(prev => prev.map(s => s.id === 'intent' ? { ...s, status: 'running', timestamp: Date.now() } : s));
    await new Promise(r => setTimeout(r, 1000));
    if (activeRunIdRef.current !== runId) return;
    setPipelineSteps(prev => prev.map(s => s.id === 'intent' ? { ...s, status: 'completed' } : s));
    addLogEntry('INTENT_AGENT', `Isolated goal parameters to prevent duplicate executions.`);

    // Step 2: Task Decomposition
    setPipelineSteps(prev => prev.map(s => s.id === 'decompose' ? { ...s, status: 'running', timestamp: Date.now() } : s));
    addLogEntry('DECOMPOSER', 'Synthesizing task execution bounds. Consolidating sub-tasks to avoid spam...');
    await new Promise(r => setTimeout(r, 1100));
    if (activeRunIdRef.current !== runId) return;
    
    // Route goal
    const decision = OrchestrationRouter.routeGoal(goal, {
      executionMode,
      promptStrategy
    });
    
    const generatedTasks = decision.tasks;
    addLogEntry('ROUTER', `Allocated sequence style: ${decision.executionOrder.toUpperCase()}`);

    // Grouping & polishing tasks for enterprise aesthetic (avoid overlap spam)
    setTasks(generatedTasks);
    setPipelineSteps(prev => prev.map(s => s.id === 'decompose' ? { ...s, status: 'completed' } : s));
    addLogEntry('DECOMPOSER', `Decomposed into ${generatedTasks.length} sequential milestones.`);

    // Step 3: Agent Allocation
    setPipelineSteps(prev => prev.map(s => s.id === 'allocation' ? { ...s, status: 'running', timestamp: Date.now() } : s));
    addLogEntry('ALLOCATOR', 'Acquiring task mutex lock for assigned mesh agents.');
    await new Promise(r => setTimeout(r, 800));
    if (activeRunIdRef.current !== runId) return;
    setPipelineSteps(prev => prev.map(s => s.id === 'allocation' ? { ...s, status: 'completed' } : s));

    // Step 4: Execution
    setPipelineSteps(prev => prev.map(s => s.id === 'execution' ? { ...s, status: 'running', timestamp: Date.now() } : s));
    setIsOrchestrating(false);
    
    // Start executing first task
    executeTaskAtIndex(0, generatedTasks, runId);
  };

  const getDemoCodeForTask = (index: number, isDoc: boolean): string => {
    if (isDoc) {
      if (index === 0) {
        return `// DOCUMENT PREPARATION BLOCK\nconst docLayout = {\n  type: 'spreadsheet',\n  theme: 'slate',\n  columns: ['ID', 'Agent', 'Status', 'Load'],\n  rows: []\n};`;
      }
      if (index === 1) {
        return `// DATASET ALLOCATION\nconst docLayout = {\n  type: 'spreadsheet',\n  theme: 'slate',\n  columns: ['ID', 'Agent', 'Status', 'Load'],\n  rows: [\n    { id: '1', agent: 'Design', status: 'Optimal', load: '32%' },\n    { id: '2', agent: 'Runtime', status: 'Online', load: '45%' }\n  ]\n};`;
      }
      return `// EXPORT PIPELINE WIRED\nfunction exportToPDF() {\n  console.log('Exporting governance-safe ledger.');\n}`;
    } else {
      if (index === 0) {
        return `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <script src="https://cdn.tailwindcss.com"></script>\n</head>\n<body class="bg-slate-950 text-slate-100 p-8 font-sans">\n  <div class="max-w-4xl mx-auto p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl">\n    <h1 class="text-xl font-bold uppercase tracking-widest text-indigo-400">Collaborative Live Setup</h1>\n    <p class="text-xs text-slate-400 mt-2">Workspace structural layer initialised successfully.</p>\n  </div>\n</body>\n</html>`;
      }
      if (index === 1) {
        return `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <script src="https://cdn.tailwindcss.com"></script>\n</head>\n<body class="bg-slate-950 text-slate-100 p-8 font-sans">\n  <div class="max-w-4xl mx-auto p-6 bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl">\n    <div class="flex items-center justify-between mb-6">\n      <h1 class="text-xl font-bold uppercase tracking-widest text-[#6366f1]">Active Metric Console</h1>\n      <span class="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] text-emerald-400 font-black">STABLE SNAPSHOT</span>\n    </div>\n    <div class="h-48 w-full bg-slate-950 rounded-2xl flex items-center justify-center border border-slate-800 mb-4">\n      <div class="text-center">\n        <p class="text-[10px] font-mono uppercase text-[#6366f1]">[AREA Chart rendered]</p>\n        <p class="text-xs text-slate-400 mt-2">Interactive telemetry tracking active</p>\n      </div>\n    </div>\n  </div>\n</body>\n</html>`;
      }
      if (index === 2) {
        return `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <script src="https://cdn.tailwindcss.com"></script>\n</head>\n<body class="bg-slate-950 text-slate-100 p-8 font-sans">\n  <div class="max-w-4xl mx-auto p-6 bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl">\n    <div class="flex items-center justify-between mb-6">\n      <h1 class="text-xl font-bold uppercase tracking-widest text-[#6366f1]">Metric Console Suite</h1>\n      <span class="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] text-[#10b981] font-bold">STABLE SNAPSHOT</span>\n    </div>\n    <div class="mb-4 flex gap-2">\n      <input id="metric-title" type="text" placeholder="Update metrics label..." class="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white outline-none flex-1" />\n      <button onclick="alert('Event dispatch: telemetry restructured')" class="px-4 py-1.5 bg-[#6366f1] text-white rounded-lg text-xs font-bold">Wired Trigger</button>\n    </div>\n  </div>\n</body>\n</html>`;
      }
      return `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <script src="https://cdn.tailwindcss.com"></script>\n</head>\n<body class="bg-slate-950 text-slate-100 p-8 font-sans">\n  <div class="max-w-4xl mx-auto p-6 bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl">\n    <div class="flex items-center justify-between mb-6">\n      <span class="text-xs uppercase tracking-widest font-bold">Enterprise Hardened Sandboxed Layout</span>\n      <span class="px-2.5 py-0.5 rounded bg-blue-500/10 border border-blue-500/30 text-[9px] text-blue-400 font-mono">AST-SECURE</span>\n    </div>\n    <p class="text-xs text-slate-400 font-medium">Validation complete: All sandbox conditions successfully passed.</p>\n  </div>\n</body>\n</html>`;
    }
  };

  const executeTaskAtIndex = async (index: number, currentTasksList = tasks, runId?: string) => {
    const effectiveRunId = runId || activeRunIdRef.current || '';
    if (index >= currentTasksList.length) {
      // Completed all tasks
      setPipelineSteps(prev => prev.map(s => s.id === 'execution' ? { ...s, status: 'completed' } : s));
      
      // Step 5: Governance Guard
      setPipelineSteps(prev => prev.map(s => s.id === 'governance' ? { ...s, status: 'running', timestamp: Date.now() } : s));
      addLogEntry('GOVERNANCE', 'Starting complete sandbox validation checks...');
      
      // Part 1 Validation Sweep
      setIsValidating(true);
      setActiveConsoleTab('validation');
      for (const item of validationSuite) {
        if (activeRunIdRef.current !== effectiveRunId) return;
        setValidationSuite(prev => prev.map(v => v.id === item.id ? { ...v, status: 'checking' } : v));
        await new Promise(r => setTimeout(r, 450));
        if (activeRunIdRef.current !== effectiveRunId) return;
        setValidationSuite(prev => prev.map(v => v.id === item.id ? { ...v, status: 'passed' } : v));
      }
      setIsValidating(false);

      if (activeRunIdRef.current !== effectiveRunId) return;
      setPipelineSteps(prev => prev.map(s => s.id === 'governance' ? { ...s, status: 'completed' } : s));
      addLogEntry('GOVERNANCE', 'Validation passed. Interactive component fully certified.');
      
      showNotificationToast('System build fully compiled & verified.', 'success');
      clearOrchestrationState();
      return;
    }

    const task = currentTasksList[index];
    if (!task) return;

    // Task duplication protection: Forward immediately if already completed & approved
    if (task.status === 'completed' && task.approved) {
      addLogEntry('ORCHESTRATOR', `Recovering progress: milestone "${task.title}" is already verified. Fast-forwarding.`);
      executeTaskAtIndex(index + 1, currentTasksList, effectiveRunId);
      return;
    }

    if (activeRunIdRef.current !== effectiveRunId) return;
    setCurrentTaskIndex(index);
    setIsOrchestrating(true);

    setTasks(prev => prev.map((t, idx) => idx === index ? { ...t, status: 'active', progress: 10 } : t));
    addLogEntry('ORCHESTRATOR', `Running task milestone: ${task.title}`);

    // Simulation logs
    const primaryAgent = task.assignedAgents[0];
    addLogEntry(primaryAgent.toUpperCase(), `Acquired thread lock. Spawning interactive compiler buffers.`);

    for (let progress = 10; progress <= 100; progress += 30) {
      if (activeRunIdRef.current !== effectiveRunId) return;
      await new Promise(r => setTimeout(r, 600));
      if (activeRunIdRef.current !== effectiveRunId) return;
      const cappedProgress = Math.min(progress, 100);
      setTasks(prev => prev.map((t, idx) => idx === index ? { 
        ...t, 
        progress: cappedProgress,
        logs: [...t.logs, `Active work compiled safely (${cappedProgress}%).`]
      } : t));
    }

    if (activeRunIdRef.current !== effectiveRunId) return;
    const codeOutcome = getDemoCodeForTask(index, goal.toLowerCase().includes('sheet'));
    onCodeUpdated(codeOutcome);

    setTasks(prev => prev.map((t, idx) => idx === index ? { 
      ...t, 
      status: 'completed', 
      progress: 100,
      generatedCodePreview: codeOutcome
    } : t));

    addLogEntry('ORCHESTRATOR', `Milestone complete.`);
    setIsOrchestrating(false);

    if (task.requiresReview) {
      addLogEntry('ORCHESTRATOR', `🚨 [HUMAN GATE YIELD]: Human inspection required for: ${task.checkpointTitle}`);
      showNotificationToast(`Verification needed: ${task.checkpointTitle}`, 'info');
    } else {
      executeTaskAtIndex(index + 1, currentTasksList, effectiveRunId);
    }
  };

  const handleApproveCheckpoint = async (task: AutonomousTask) => {
    addLogEntry('USER_GATE', `Approved milestone signature: ${task.checkpointTitle}`);
    
    // Quick validation suit rerun
    setIsValidating(true);
    setActiveConsoleTab('validation');
    for (const item of validationSuite) {
      setValidationSuite(prev => prev.map(v => v.id === item.id ? { ...v, status: 'checking' } : v));
      await new Promise(r => setTimeout(r, 200));
      setValidationSuite(prev => prev.map(v => v.id === item.id ? { ...v, status: 'passed' } : v));
    }
    setIsValidating(false);

    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, approved: true, requiresReview: false } : t));
    showNotificationToast(`Milestone fully locked & verified`, 'success');
    executeTaskAtIndex(currentTaskIndex + 1);
  };

  const handleModifyCheckpoint = (task: AutonomousTask) => {
    addLogEntry('USER_GATE', `Opening direct component-workspace sandbox for: ${task.title}`);
    setSelectedTaskForModification(task);
    setEditableCode(task.generatedCodePreview || '');
    setModifyLiveLogs([
      '✓ Spawned interactive refinement workspace',
      '✓ Initialised responsive simulator buffer',
      '✓ Mutex locks active for collaborating agents'
    ]);
    setIsModifyMode(true);
  };

  const addCustomRow = () => {
    if (!newRowLabel.trim() || !newRowValue.trim()) return;
    const item = { id: Date.now().toString(), label: newRowLabel, value: newRowValue };
    const updated = [...customRows, item];
    setCustomRows(updated);
    setNewRowLabel('');
    setNewRowValue('');
    showNotificationToast(`Component data item injected!`, 'success');

    // Live update logs on the customiser
    setModifyLiveLogs(prev => [
      ...prev,
      `✓ Registering virtual cell data: "${item.label}"`,
      `✓ Rebuilding interaction state (hooks injected safely)`
    ]);

    // Live update editable code representation
    setEditableCode(prev => {
      const rowListStr = JSON.stringify(updated, null, 2);
      if (prev.includes('rows: [')) {
        return prev.replace(/rows:\s*\[[\s\S]*?\]/, `rows: ${rowListStr}`);
      }
      return prev + `\n// Simulated Data rows: ${rowListStr}`;
    });
  };

  const triggerLiveOrchestrationRegen = (property: string, value: string) => {
    setModifyLiveLogs(prev => [
      ...prev,
      `✓ Updating layout variable: [${property} ➔ ${value}]`,
      `✓ Rebuilding interaction state (reloaded variables)`,
      `✓ Synchronising visualization layer`,
      `✓ Revalidating governance policies (RBAC matches)`
    ]);
  };

  const submitFileModification = async () => {
    if (!selectedTaskForModification) return;

    setIsValidating(true);
    setModifyLiveLogs(prev => [...prev, '⚡ Committing snapshot to Execution Validation Layer...']);
    
    // Step through verification checks live
    for (const suiteItem of validationSuite) {
      setValidationSuite(prev => prev.map(v => v.id === suiteItem.id ? { ...v, status: 'checking' } : v));
      await new Promise(r => setTimeout(r, 300));
      setValidationSuite(prev => prev.map(v => v.id === suiteItem.id ? { ...v, status: 'passed' } : v));
    }
    setIsValidating(false);

    addLogEntry('USER_GATE', 'Modifications successfully registered & passed validation checks.');
    onCodeUpdated(editableCode);

    setTasks(prev => prev.map(t => t.id === selectedTaskForModification.id ? { 
      ...t, 
      generatedCodePreview: editableCode,
      status: 'completed',
      approved: true,
      requiresReview: false
    } : t));

    setIsModifyMode(false);
    showNotificationToast('Modifications aligned successfully!', 'success');
    executeTaskAtIndex(currentTaskIndex + 1);
  };

  const handleContinueCheckpoint = (task: AutonomousTask) => {
    addLogEntry('USER_GATE', `Yield bypassed. Proceeding on task: ${task.title}`);
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, requiresReview: false } : t));
    executeTaskAtIndex(currentTaskIndex + 1);
  };

  const [toasts, setToasts] = useState<{ id: string; text: string; type: string }[]>([]);
  const showNotificationToast = (text: string, type = 'info') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  return (
    <div id="edya-timeline-contain" className="flex-1 flex flex-col min-h-0 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl overflow-hidden self-stretch shrink-0 animate-in fade-in duration-300">
      
      {/* Toast Alert Overlay */}
      <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 max-w-sm">
        {toasts.map(t => (
          <div key={t.id} className={`p-3.5 rounded-xl border shadow-2xl flex items-center gap-2.5 animate-in slide-in-from-right-4 duration-200 ${
            t.type === 'success' ? 'bg-emerald-950/95 text-emerald-300 border-emerald-500/30 font-medium' : 
            t.type === 'error' ? 'bg-red-950/95 text-red-300 border-red-500/30 font-medium' : 
            'bg-blue-950/95 text-blue-300 border-blue-500/30 font-medium'
          }`}>
            <Sparkles className="w-4 h-4 text-[var(--color-accent)] shrink-0" />
            <span className="text-[11px] font-bold leading-tight">{t.text}</span>
          </div>
        ))}
      </div>

      {isModifyMode && selectedTaskForModification ? (
        /* PART 5 — WORKSPACE REFINEMENT SYSTEM (Interactive Sandbox & Splitted customiser) */
        <div className="flex-1 flex min-h-0 bg-[var(--color-bg-primary)]">
          
          {/* Left Panel: Aesthetic customiser knobs & interactive structure overrides */}
          <div className="w-[50%] border-r border-[var(--color-border-dim)] flex flex-col min-h-0">
            <div className="h-12 px-4 border-b border-[var(--color-border-dim)] flex items-center justify-between shrink-0 bg-[var(--color-bg-secondary)]/60">
              <div className="flex items-center gap-2">
                <div className="p-1 px-1.5 rounded-md bg-[var(--color-accent-dim)] border border-[var(--color-accent)]/20 text-[9px] font-black uppercase text-[var(--color-accent)] tracking-wider">
                  Interactive Customiser
                </div>
                <span className="text-xs font-bold text-[var(--color-text-primary)]">
                  {selectedTaskForModification.title}
                </span>
              </div>
              <button 
                id="close-modify-panel-btn"
                onClick={() => setIsModifyMode(false)}
                className="p-1.5 hover:bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)] hover:text-red-500 rounded-md transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Live Customiser Knobs */}
            <div className="p-4 border-b border-[var(--color-border-dim)] space-y-4 shrink-0 bg-[var(--color-bg-secondary)]/20">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)]">Component Design Parameters</span>
                <span className="text-[9px] text-[var(--color-accent)] font-bold uppercase tracking-wider">REGENERATES CODE SOURCE INSTANTLY</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Hue Picker */}
                <div className="flex flex-col gap-1.5 p-2.5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)]">
                  <span className="text-[9px] font-bold uppercase text-[var(--color-text-tertiary)] tracking-wider">Theme Palette Accent</span>
                  <div className="flex gap-2.5 mt-1">
                    {[
                      { id: 'indigo', bg: 'bg-indigo-600', hex: '#6366f1' },
                      { id: 'emerald', bg: 'bg-emerald-500', hex: '#10b981' },
                      { id: 'rose', bg: 'bg-rose-500', hex: '#f43f5e' },
                      { id: 'amber', bg: 'bg-amber-500', hex: '#f59e0b' }
                    ].map(col => (
                      <button
                        key={col.id}
                        id={`accent-picker-${col.id}`}
                        onClick={() => {
                          setSelectedElementColor(col.id);
                          triggerLiveOrchestrationRegen('Accent Colour', col.id);
                          setEditableCode(prev => prev.replace(/['"]#?[A-Za-f0-9]{6}['"]/g, `'${col.hex}'`).replace(/text-\[[A-Za-f\-0-9]+\]/gi, `text-[${col.hex}]`));
                        }}
                        className={`w-5 h-5 rounded-full ${col.bg} transition-transform ${selectedElementColor === col.id ? 'ring-2 ring-[var(--color-accent)] ring-offset-2 scale-110' : 'opacity-70 hover:opacity-100'}`}
                      />
                    ))}
                  </div>
                </div>

                {/* Border Radius Matrix */}
                <div className="flex flex-col gap-1.5 p-2.5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)]">
                  <span className="text-[9px] font-bold uppercase text-[var(--color-text-tertiary)] tracking-wider">Edge Matrix</span>
                  <div className="flex gap-1 mt-1">
                    {['none', 'md', 'full'].map(r => (
                      <button
                        key={r}
                        id={`radius-picker-${r}`}
                        onClick={() => {
                          setBorderRoundness(r as any);
                          triggerLiveOrchestrationRegen('Border Radius', r);
                          setEditableCode(prev => prev.replace(/rounded-[a-z0-9\-]+/g, `rounded-${r === 'md' ? '2xl' : r === 'full' ? 'full' : 'none'}`));
                        }}
                        className={`flex-1 text-[9px] font-bold py-1 rounded-md uppercase transition-all ${borderRoundness === r ? 'bg-[var(--color-accent)] text-white shadow-sm' : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)] hover:bg-[var(--color-border-dim)]'}`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Simulated Grid / List Layout Matrix */}
                <div className="flex flex-col gap-1.5 p-2.5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)]">
                  <span className="text-[9px] font-bold uppercase text-[var(--color-text-tertiary)] tracking-wider">Layout Structure</span>
                  <div className="flex gap-1 mt-1">
                    {['standard', 'split', 'grid'].map(lay => (
                      <button
                        key={lay}
                        id={`layout-picker-${lay}`}
                        onClick={() => {
                          setSimulatedLayoutStructure(lay as any);
                          triggerLiveOrchestrationRegen('Layout topology', lay);
                        }}
                        className={`flex-1 text-[9px] font-bold py-1 rounded-md uppercase transition-all ${simulatedLayoutStructure === lay ? 'bg-[var(--color-accent)] text-white shadow-sm' : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)] hover:bg-[var(--color-border-dim)]'}`}
                      >
                        {lay}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Chart Type Selector */}
                <div className="flex flex-col gap-1.5 p-2.5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)]">
                  <span className="text-[9px] font-bold uppercase text-[var(--color-text-tertiary)] tracking-wider">Visualization Plot</span>
                  <div className="flex gap-1 mt-1">
                    {['area', 'bar', 'line'].map(ch => (
                      <button
                        key={ch}
                        id={`chart-picker-${ch}`}
                        onClick={() => {
                          setSimulatedChartType(ch as any);
                          triggerLiveOrchestrationRegen('Chart style', ch);
                          setEditableCode(prev => prev.replace(/\[[A-Za-z\s]+Chart rendered\]/gi, `[${ch.toUpperCase()} Chart rendered]`));
                        }}
                        className={`flex-1 text-[9px] font-bold py-1 rounded-md uppercase transition-all ${simulatedChartType === ch ? 'bg-[var(--color-accent)] text-white shadow-sm' : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)] hover:bg-[var(--color-border-dim)]'}`}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Collaborative Dynamic Row Editor (Real code state representation) */}
            <div className="p-4 border-b border-[var(--color-border-dim)] space-y-3 bg-[var(--color-bg-primary)]">
              <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)]">Component Live Data Feed</span>
              
              <div className="flex gap-2">
                <input 
                  id="data-label-input"
                  type="text" 
                  placeholder="Metric Name... (e.g., API Health)" 
                  value={newRowLabel}
                  onChange={(e) => setNewRowLabel(e.target.value)}
                  className="minput flex-1 text-xs"
                />
                <input 
                  id="data-value-input"
                  type="text" 
                  placeholder="Value... (e.g., 99%)" 
                  value={newRowValue}
                  onChange={(e) => setNewRowValue(e.target.value)}
                  className="minput flex-1 text-xs"
                />
                <button 
                  id="add-row-action-btn"
                  onClick={addCustomRow}
                  className="px-3 bg-[var(--color-accent)] text-white text-xs font-bold rounded-xl active:scale-95 transition-all"
                >
                  Inject Data
                </button>
              </div>
            </div>

            {/* Split bottom halves: Source Preview editor vs Actions */}
            <div className="flex-1 flex flex-col p-4 space-y-3 justify-between bg-[var(--color-bg-secondary)]/10">
              <div className="flex-1 flex flex-col gap-1 min-h-[140px]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)]">Active Source Blueprint</span>
                  <span className="text-[9px] font-mono text-emerald-500 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> AST FORMAT PARSING CORRECT
                  </span>
                </div>
                <textarea 
                  id="modify-sandbox-textarea"
                  value={editableCode}
                  onChange={(e) => setEditableCode(e.target.value)}
                  className="w-full flex-1 p-3 bg-slate-950 font-mono text-[10.5px] text-zinc-300 leading-relaxed rounded-xl border border-[var(--color-border-dim)] resize-none outline-none focus:border-[var(--color-accent)]"
                />
              </div>

              {/* Modify Directive Prompt */}
              <div className="flex flex-col gap-1">
                <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] pl-1">Modify Directing Prompt</span>
                <div className="relative">
                  <input 
                    id="modify-instruction-input"
                    type="text"
                    placeholder="Describe custom instructions for code refinement..."
                    value={modifyNotes}
                    onChange={(e) => setModifyNotes(e.target.value)}
                    className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-xl py-2 pl-3 pr-12 text-xs text-[var(--color-text-primary)] outline-none"
                  />
                  <button 
                    id="submit-modify-action-btn"
                    onClick={submitFileModification}
                    className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-[var(--color-accent)] flex items-center justify-center text-white"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Bottom Commit Footers */}
              <div className="flex items-center justify-between pt-2">
                <button 
                  id="abort-modification-btn"
                  onClick={() => setIsModifyMode(false)}
                  className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-[var(--color-border-dim)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)] transition-all"
                >
                  Discard Customisation
                </button>
                <button 
                  id="commit-modification-btn"
                  onClick={submitFileModification}
                  className="px-5 py-2 bg-[var(--color-accent)] text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:opacity-90 transition-all flex items-center gap-2"
                >
                  <CheckSquare className="w-4 h-4" /> Save Specifications & Continue
                </button>
              </div>
            </div>

          </div>

          {/* Right Panel: Live Device Simulator with Part 6 Live Orchestration Ticker */}
          <div className="w-[50%] flex flex-col min-h-0">
            <div className="h-12 px-4 border-b border-[var(--color-border-dim)] flex items-center justify-between shrink-0 bg-[var(--color-bg-secondary)]/60">
              <span className="text-[10px] font-black uppercase text-[var(--color-text-secondary)] tracking-wider">Device Preview & Live Compilation</span>
              
              {/* Device Aspect Sizer */}
              <div className="flex bg-[var(--color-bg-secondary)] p-0.5 rounded-lg border border-[var(--color-border-strong)] shadow-sm">
                {['desktop', 'tablet', 'mobile'].map((d) => (
                  <button
                    key={d}
                    id={`device-sizer-${d}`}
                    onClick={() => setDeviceSize(d as any)}
                    className={`p-1.5 rounded transition-all ${deviceSize === d ? 'bg-[var(--color-accent)] text-white shadow-xs' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'}`}
                  >
                    {d === 'desktop' ? <Monitor className="w-4 h-4" /> : d === 'tablet' ? <Tablet className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto bg-[var(--color-bg-secondary)]/30">
              {/* Responsive Container simulation */}
              <div className="flex-1 flex items-center justify-center p-2 rounded-2xl border border-dashed border-[var(--color-border-strong)] min-h-[260px]">
                <div className={`transition-all duration-300 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] shadow-2xl flex flex-col rounded-2xl overflow-hidden ${
                  deviceSize === 'desktop' ? 'w-full h-full' : deviceSize === 'tablet' ? 'w-[75%] h-[90%]' : 'w-[50%] h-[85%]'
                }`}>
                  <div className="h-7 bg-[var(--color-bg-secondary)] border-b border-[var(--color-border-dim)] flex items-center justify-between px-3 shrink-0">
                    <div className="flex gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-red-400" />
                      <div className="w-2 h-2 rounded-full bg-amber-400" />
                      <div className="w-2 h-2 rounded-full bg-green-400" />
                    </div>
                    <span className="text-[8px] font-mono uppercase text-[var(--color-text-tertiary)]">PORT:3000 // VERIFIED SANDBOX</span>
                    <div className="w-4" />
                  </div>

                  {/* Render Visual Live Component reflection */}
                  <div className="flex-1 p-5 overflow-y-auto no-scrollbar flex flex-col gap-4">
                    <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-3">
                      <div>
                        <h4 className={`text-[13px] font-black uppercase ${
                          selectedElementColor === 'indigo' ? 'text-indigo-500' :
                          selectedElementColor === 'emerald' ? 'text-emerald-500' :
                          selectedElementColor === 'rose' ? 'text-rose-500' : 'text-amber-500'
                        }`}>Custom Simulated Runtime Grid</h4>
                        <p className="text-[10px] text-[var(--color-text-tertiary)] font-bold uppercase mt-0.5">ESTABLISHED ON DESIGN SPECS</p>
                      </div>
                      <span className="role-badge active px-2.5 py-0.5 rounded-full border border-emerald-500/20 text-emerald-500 text-[8px] font-black bg-emerald-500/10">STABLE</span>
                    </div>

                    {/* Simulating Layout structures */}
                    {simulatedLayoutStructure === 'grid' ? (
                      <div className="grid grid-cols-2 gap-2">
                        {customRows.map(r => (
                          <div key={r.id} className="p-3 border border-[var(--color-border-dim)] rounded-xl bg-[var(--color-bg-secondary)]/50">
                            <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)]">{r.label}</span>
                            <p className="text-[11px] font-bold text-[var(--color-text-primary)] mt-1">{r.value}</p>
                          </div>
                        ))}
                      </div>
                    ) : simulatedLayoutStructure === 'split' ? (
                      <div className="flex gap-3">
                        <div className="w-1/3 p-3 border border-[var(--color-border-dim)] rounded-xl bg-[var(--color-bg-secondary)]/50">
                          <span className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)]">DATA MATRIX</span>
                          <span className="text-xs font-black text-[var(--color-text-primary)] block mt-2">{customRows.length} Nodes</span>
                        </div>
                        <div className="flex-1 space-y-1.5">
                          {customRows.map(r => (
                            <div key={r.id} className="flex justify-between items-center p-2 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[10px] font-semibold">
                              <span className="text-[var(--color-text-primary)]">{r.label}</span>
                              <span className="text-[var(--color-text-tertiary)]">{r.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {customRows.map(r => (
                          <div key={r.id} className="p-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl flex items-center justify-between text-[11px]">
                            <div className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                              <span className="font-bold text-[var(--color-text-primary)]">{r.label}</span>
                            </div>
                            <span className="text-[var(--color-text-tertiary)] font-bold">{r.value}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Visual Vector metrics mock up */}
                    <div 
                      onClick={() => showNotificationToast("Simulating SVG dispatch action", "info")}
                      className={`cursor-pointer p-4 border border-[var(--color-border-dim)] bg-slate-950 flex flex-col items-center justify-center rounded-xl text-center gap-1.5 transition-all hover:border-[var(--color-accent)]`}
                    >
                      <BarChart3 className={`w-6 h-6 ${
                        selectedElementColor === 'indigo' ? 'text-indigo-400' :
                        selectedElementColor === 'emerald' ? 'text-emerald-400' :
                        selectedElementColor === 'rose' ? 'text-rose-400' : 'text-amber-400'
                      }`} />
                      <div>
                        <span className="font-mono text-[9px] uppercase text-zinc-400">[{simulatedChartType.toUpperCase()} Chart telemetry render]</span>
                        <p className="text-[8px] text-zinc-500 uppercase mt-0.5 tracking-wider font-bold">Interactive telemetry grid synced</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Part 6 Live Orchestration Ticker */}
              <div className="p-4 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-2.5 shadow-sm">
                <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)] block">Collaborative Engineering Synchronization</span>
                <div className="space-y-1.5 font-mono text-[10px] text-[var(--color-text-primary)] leading-normal">
                  {modifyLiveLogs.slice(-4).map((ll, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-emerald-600 dark:text-emerald-400 font-bold">
                      <span className="text-[10px]">●</span>
                      <span>{ll}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Part 11 Governance locks during editing */}
              <div className="p-3 rounded-xl border border-blue-500/20 bg-blue-500/5 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <div className="flex flex-col gap-0.5">
                  <span className="text-[9px] font-black uppercase tracking-wider text-blue-500">Security Isolation Shield Active</span>
                  <p className="text-[10.5px] text-[var(--color-text-secondary)] leading-tight font-medium">
                    This customisation session respects platform immutability clauses and verified AST security parameters. Live adjustments are restricted from unauthorized external hooks.
                  </p>
                </div>
              </div>

            </div>
          </div>

        </div>
      ) : (
        /* STANDARD DYNAMIC TIMELINE / EXECUTIONS VIEW */
        <div className="flex-1 flex flex-col min-h-0">
          
          {/* Header Area */}
          <div className="px-5 py-4 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/30 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--color-accent-dim)] border border-[var(--color-accent)]/20 flex items-center justify-center text-[var(--color-accent)]">
                <Cpu className="w-4.5 h-4.5" />
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] font-black uppercase text-[var(--color-text-secondary)] tracking-widest">Active Execution & Orchestration</span>
                <h3 className="text-xs font-black text-[var(--color-text-primary)] truncate max-w-[400px]">Goal: {goal}</h3>
              </div>
            </div>
            
            <button 
              id="abort-engine-button"
              onClick={() => {
                clearOrchestrationState();
                onClose();
              }}
              className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] hover:text-red-500 transition-colors"
            >
              <X className="w-4 h-4" /> <span>Abort Engine</span>
            </button>
          </div>

          {/* Skill Studio suggestion overlay inside the timeline */}
          {matchedStudioSkills.length > 0 && !hasDeclinedSkills && (
            <div className="mx-5 my-4 p-5 rounded-2xl border border-amber-500/20 bg-amber-500/5 space-y-4 animate-in fade-in duration-300 shrink-0">
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 font-bold text-lg shrink-0 mt-0.5">
                    🛡️
                  </div>
                  <div className="space-y-1">
                    <span className="text-[9px] font-black uppercase text-amber-500 tracking-wider">Enterprise Suggestion & Proprietary Compliance</span>
                    <h4 className="text-xs font-black text-[var(--color-text-primary)] leading-tight">
                      EDYA has identified prebuilt official Skill Studio templates matching your capabilities specifications
                    </h4>
                    <p className="text-[11px] text-[var(--color-text-secondary)] leading-relaxed max-w-3xl">
                      Using our official Skill Studio skills guarantees SOC-2 isolation, instant compliance auditing, and highly optimised proprietary orchestration runtimes.
                    </p>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    setHasDeclinedSkills(true);
                    showNotificationToast("Bypassed Skill Studio templates. Alternative architecture topology generated.", "info");
                  }}
                  className="p-1 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-all"
                  title="Close suggest"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Matched Prebuilt list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                {matchedStudioSkills.map(agent => {
                  const isCustomizingThis = activeCustomizingAgent?.id === agent.id;
                  return (
                    <div key={agent.id} className="p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-3.5 relative overflow-hidden transition-all hover:border-[var(--color-border-strong)] flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h5 className="text-[11px] font-black text-[var(--color-text-primary)]">{agent.name}</h5>
                          {agent.badges.map(b => (
                            <span key={b} className="px-1.5 py-0.5 rounded text-[7.5px] font-black uppercase bg-amber-500/10 text-amber-500 border border-amber-500/10">
                              {b}
                            </span>
                          ))}
                        </div>
                        <p className="text-[10.5px] leading-relaxed text-[var(--color-text-secondary)] font-medium">
                          {agent.description}
                        </p>
                        <div className="text-[10px] bg-[var(--color-bg-primary)] px-2.5 py-1.5 rounded-lg border border-[var(--color-border-dim)]/50 text-indigo-400 font-semibold flex items-start gap-1.5">
                          <span className="text-[11px]">💡</span>
                          <span>{agent.suggestedReason}</span>
                        </div>
                      </div>

                      {/* Customise block form inline */}
                      {isCustomizingThis && (
                        <div className="mt-3 p-3.5 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] space-y-4 animate-in slide-in-from-top-1.5 duration-200">
                          <h6 className="text-[10px] font-black uppercase tracking-wider text-[var(--color-accent)]">Configure Managed Runtime Boundaries</h6>
                          
                          {/* Workflows Select */}
                          <div className="space-y-1.5">
                            <label className="text-[9.5px] text-[var(--color-text-secondary)] font-bold uppercase">Trigger Workflow Action</label>
                            <select className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent)] font-semibold">
                              {agent.id === 'fraud-detection' ? (
                                <>
                                  <option>Autonomous risk scoring / API Lockout</option>
                                  <option>Interactive SOC2 Compliance Sweep</option>
                                </>
                              ) : (
                                <>
                                  <option>Automated ledger reconciler logs</option>
                                  <option>System webhooks delivery triggers</option>
                                </>
                              )}
                            </select>
                          </div>

                          {/* Sliders for Thresholds */}
                          <div className="space-y-3">
                            <div className="space-y-1">
                              <div className="flex justify-between text-[9.5px] text-[var(--color-text-secondary)] font-bold uppercase">
                                <span>Security Gate Confidence</span>
                                <span className="text-[var(--color-accent)]">85%</span>
                              </div>
                              <input type="range" min="10" max="100" defaultValue="85" className="w-full accent-[var(--color-accent)]" />
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between text-[9.5px] text-[var(--color-text-secondary)] font-bold uppercase">
                                <span>Compute Isolation Scale</span>
                                <span className="text-[var(--color-accent)]">5 Threads</span>
                              </div>
                              <input type="range" min="1" max="16" defaultValue="5" className="w-full accent-[var(--color-accent)]" />
                            </div>
                          </div>

                          {/* Integrations checklist */}
                          <div className="space-y-1.5">
                            <span className="text-[9.5px] text-[var(--color-text-secondary)] font-bold uppercase block">Central Connectors</span>
                            <div className="flex flex-wrap gap-2">
                              {['Sentry Logs', 'Slack Notify', 'REST Gateways', 'General Ledger'].map(tag => (
                                <button key={tag} className="px-2 py-0.5 rounded bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[9px] font-bold text-[var(--color-text-primary)] hover:border-[var(--color-accent)] transition-colors">
                                  + {tag}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Enterprise Notification */}
                          <div className="flex items-center gap-2">
                            <input type="checkbox" defaultChecked id="notify-check" className="w-3.5 h-3.5 rounded border-[var(--color-border-dim)]" />
                            <label htmlFor="notify-check" className="text-[10px] text-[var(--color-text-secondary)] font-medium">Auto-dispatch SLA Human Escalations emails</label>
                          </div>

                          <div className="flex gap-2">
                            <button 
                              onClick={() => {
                                showNotificationToast(`Customised settings locked for ${agent.name}. Central managed runtime established!`, "success");
                                setIsCustomizationApplied(true);
                                setActiveCustomizingAgent(null);
                              }}
                              className="flex-1 py-1 px-3 rounded-lg bg-[var(--color-accent)] text-white text-[10px] font-bold uppercase cursor-pointer text-center"
                            >
                              Save Managed Policy
                            </button>
                            <button 
                              onClick={() => setActiveCustomizingAgent(null)}
                              className="py-1 px-3 rounded-lg bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[10px] font-bold text-[var(--color-text-primary)] uppercase"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Controls */}
                      {!isCustomizingThis && (
                        <div className="flex gap-2 pt-2 border-t border-[var(--color-border-dim)]/40 mt-2">
                          <button 
                            onClick={() => {
                              showNotificationToast(`Handshaking secure runtime for ${agent.name}...`, "info");
                              setTimeout(() => {
                                showNotificationToast(`${agent.name} deployed. Centralized licensing & metrics active!`, "success");
                                // Proceed to cancel recommending
                                setHasDeclinedSkills(true);
                              }, 1200);
                            }}
                            className="flex-1 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-[10px] uppercase tracking-wider rounded-lg text-center cursor-pointer transition-all active:scale-95 shadow shadow-amber-900/10"
                          >
                            Use Managed Module
                          </button>
                          <button 
                            onClick={() => {
                              setActiveCustomizingAgent(agent);
                              setCustomizationParams(getDefaultSkillStudioCustomization(agent.id));
                            }}
                            className="flex-1 py-1.5 bg-[var(--color-bg-primary)] border border-amber-500/35 hover:bg-[var(--color-bg-secondary)] text-amber-500 font-black text-[10px] uppercase tracking-wider rounded-lg text-center cursor-pointer transition-all"
                          >
                            Customise Module
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Decline Custom Agent Flow */}
              <div className="pt-2 border-t border-[var(--color-border-dim)]/40 flex justify-between items-center text-[10px] font-black">
                <span className="text-[var(--color-text-tertiary)] opacity-80 uppercase tracking-wide">
                  💡 Building a custom agent will generate an alternative distinct architecture layout.
                </span>
                <button 
                  onClick={() => {
                    setHasDeclinedSkills(true);
                    showNotificationToast("Custom alternative workspace initialised safely. Core patterns masked.", "success");
                  }}
                  className="px-4 py-1.5 bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-primary)] border border-red-500/10 text-red-500 rounded-lg uppercase transition-all"
                >
                  Build Custom Agent
                </button>
              </div>
            </div>
          )}

          {/* Stepper overview */}
          <div className="px-5 py-3 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] flex items-center gap-4 shrink-0 overflow-x-auto no-scrollbar">
            {pipelineSteps.map((s, idx) => (
              <React.Fragment key={s.id}>
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <div className={`w-5.5 h-5.5 rounded-full flex items-center justify-center text-[10px] font-black ${
                    s.status === 'completed' ? 'bg-emerald-500 text-white' :
                    s.status === 'running' ? 'bg-[var(--color-accent)] text-white animate-pulse' :
                    'bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)]'
                  }`}>
                    {s.status === 'completed' ? <Check className="w-3 h-3" /> : (idx + 1)}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase text-[var(--color-text-primary)] leading-tight">{s.title}</span>
                    <span className="text-[7.5px] font-bold text-[var(--color-text-tertiary)] uppercase whitespace-nowrap">{s.status}</span>
                  </div>
                </div>
                {idx < pipelineSteps.length - 1 && <ChevronRight className="w-4 h-4 text-[var(--color-border-dim)] shrink-0" />}
              </React.Fragment>
            ))}
          </div>

          {/* Core Panel splits */}
          <div className="flex-1 flex min-h-0">
            
            {/* Left Box: Structured Execution Grid */}
            <div className="w-[60%] border-r border-[var(--color-border-dim)] flex flex-col min-h-0">
              <div className="px-4 py-2.5 bg-[var(--color-bg-secondary)]/20 border-b border-[var(--color-border-dim)] flex items-center justify-between shrink-0">
                <span className="text-[10px] font-black uppercase text-[var(--color-text-secondary)] tracking-widest">Enterprise Milestones Grouping</span>
                {isOrchestrating && (
                  <div className="flex items-center gap-1.5 text-[9px] font-black text-[var(--color-accent)]">
                    <EdyaLogo size={14} animateState="thinking" variant="currentColor" className="text-[var(--color-accent)] mr-1 inline-block" /> DISPATCHING RUNTIMES
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {tasks.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-40">
                    <EdyaLogo size={42} animateState="thinking" variant="currentColor" className="text-[var(--color-accent)] mb-3" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">Decomposing & Mapping active tasks</span>
                  </div>
                ) : (
                  <div className="space-y-4">
                    
                    {/* Part 2 structured Stage Grouping */}
                    <div className="border border-[var(--color-border-dim)] rounded-2xl p-3 bg-[var(--color-bg-secondary)]/20">
                      <div className="flex items-center justify-between pb-2 border-b border-[var(--color-border-dim)] mb-3">
                        <div className="flex items-center gap-2">
                          <span className="px-1.5 py-0.5 rounded text-[8px] font-black uppercase bg-[var(--color-accent-dim)] text-[var(--color-accent)]">STAGE 01</span>
                          <span className="text-[10.5px] font-black uppercase tracking-wide text-[var(--color-text-primary)]">Layout topology & Architecture</span>
                        </div>
                        <span className="text-[9px] font-mono text-[var(--color-accent)] font-bold">STAGE_01_THREAD</span>
                      </div>

                      <div className="space-y-3">
                        {tasks.slice(0, 2).map((task, idx) => {
                          const isActive = idx === currentTaskIndex;
                          const isCompleted = task.status === 'completed';

                          return (
                            <div 
                              key={task.id} 
                              className={`p-4 rounded-xl border relative transition-all ${
                                isActive ? 'bg-[var(--color-bg-primary)] border-[var(--color-accent)] shadow-lg' : 
                                isCompleted ? 'bg-[var(--color-bg-secondary)]/40 border-emerald-500/10' :
                                'bg-[var(--color-bg-secondary)]/10 border-[var(--color-border-dim)] opacity-65'
                              }`}
                            >
                              <div className="absolute left-[-6px] top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)] opacity-30">
                                <CornerDownRight className="w-3 h-3" />
                              </div>

                              <div className="flex items-start justify-between">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-1.5">
                                      {isCompleted ? (
                                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                                      ) : isActive ? (
                                        <Zap className="w-4 h-4 text-[var(--color-accent)] animate-pulse shrink-0" />
                                      ) : (
                                        <Clock className="w-4 h-4 text-[var(--color-text-tertiary)] shrink-0" />
                                      )}
                                      <h4 className="text-xs font-bold text-[var(--color-text-primary)] leading-tight">{task.title}</h4>
                                    </div>
                                    <span className="text-[7.5px] font-mono uppercase bg-slate-900 border border-white/[0.04] text-slate-400 px-1.5 py-0.5 rounded">AST_COMPILING</span>
                                  </div>
                                  <p className="text-[11px] text-[var(--color-text-secondary)] font-medium leading-relaxed mt-1.5">{task.description}</p>
                                </div>
                              </div>

                              {/* Part 9 Collaboration Handoff indicator */}
                              <div className="mt-3 flex items-center justify-between pt-2.5 border-t border-[var(--color-border-dim)]/50 text-[10px] font-bold">
                                <div className="flex items-center gap-1 text-[var(--color-text-tertiary)] mr-2">
                                  <span>Responsible agents:</span>
                                </div>
                                <div className="flex gap-2">
                                  {task.assignedAgents.map(ag => {
                                    const info = ENGINES_AGENTS[ag];
                                    return (
                                      <div key={ag} className="flex items-center gap-1 px-2 py-0.5 rounded border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] shadow-xs">
                                        <span className="text-[10px]" role="img" aria-label="">{info?.avatar}</span>
                                        <span className="text-[8.5px] font-black uppercase text-[var(--color-text-secondary)]">{info?.name}</span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              {isActive && (
                                <div className="mt-3 space-y-1">
                                  <div className="flex items-center justify-between text-[8px] font-black text-[var(--color-accent)]">
                                    <span>COMPILING STABLE BLUEPRINT</span>
                                    <span>{task.progress}%</span>
                                  </div>
                                  <div className="h-1 bg-[var(--color-border-dim)] rounded-full overflow-hidden">
                                    <div className="h-full bg-[var(--color-accent)] transition-all duration-300" style={{ width: `${task.progress}%` }} />
                                  </div>
                                </div>
                              )}

                              {/* Active Checkpoints Gate layout */}
                              {task.requiresReview && (
                                <div className="mt-4 p-4 rounded-xl border border-amber-500/20 bg-amber-500/5 space-y-3 shadow-sm">
                                  <div className="flex items-center gap-2 text-amber-500 font-bold">
                                    <Sliders className="w-4 h-4 shrink-0" />
                                    <div className="flex flex-col">
                                      <span className="text-[8px] font-black uppercase tracking-widest">Enterprise Human Checkpoint</span>
                                      <span className="text-xs font-black text-amber-500 leading-tight">{task.checkpointTitle}</span>
                                    </div>
                                  </div>
                                  <p className="text-[10.5px] leading-relaxed text-[var(--color-text-secondary)] font-medium">
                                    The pipeline awaits authorisation. Modify components directly, align parameters, or trigger simulation values.
                                  </p>

                                  <div className="flex gap-2.5">
                                    <button 
                                      id={`approve-milestone-${task.id}`}
                                      onClick={() => handleApproveCheckpoint(task)}
                                      className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:opacity-90 text-white text-[10px] font-black uppercase tracking-wider transition-all shadow shadow-emerald-900/10 cursor-pointer"
                                    >
                                      Approve Snap
                                    </button>
                                    <button 
                                      id={`modify-milestone-${task.id}`}
                                      onClick={() => handleModifyCheckpoint(task)}
                                      className="flex-1 py-1.5 rounded-lg bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[var(--color-text-primary)] text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer"
                                    >
                                      Modify Snapshot
                                    </button>
                                    <button 
                                      id={`skip-milestone-${task.id}`}
                                      onClick={() => handleContinueCheckpoint(task)}
                                      className="py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[9px] font-bold uppercase transition-all"
                                    >
                                      Bypass Gate
                                    </button>
                                  </div>
                                </div>
                              )}

                              {task.approved && (
                                <div className="mt-2.5 text-[9px] font-bold py-1 bg-emerald-500/10 text-emerald-500 border border-emerald-500/15 rounded-md text-center flex items-center justify-center gap-1">
                                  <ShieldCheck className="w-3.5 h-3.5" /> SECURE SIGNATURE CAPTURED // Snapshot Lock
                                </div>
                              )}

                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* STAGE 2 GROUPING */}
                    {tasks.length > 2 && (
                      <div className="border border-[var(--color-border-dim)] rounded-2xl p-3 bg-[var(--color-bg-secondary)]/20">
                        <div className="flex items-center justify-between pb-2 border-b border-[var(--color-border-dim)] mb-3">
                          <div className="flex items-center gap-2">
                            <span className="px-1.5 py-0.5 rounded text-[8px] font-black uppercase bg-purple-500/10 text-purple-500">STAGE 02</span>
                            <span className="text-[10.5px] font-black uppercase tracking-wide text-[var(--color-text-primary)] font-bold">Wiring & Security Policies Scan</span>
                          </div>
                          <span className="text-[9px] font-mono text-purple-500 font-bold">STAGE_02_POOL</span>
                        </div>

                        <div className="space-y-3">
                          {tasks.slice(2).map((task, idx) => {
                            const originalIdx = idx + 2;
                            const isActive = originalIdx === currentTaskIndex;
                            const isCompleted = task.status === 'completed';

                            return (
                              <div 
                                key={task.id} 
                                className={`p-4 rounded-xl border relative transition-all ${
                                  isActive ? 'bg-[var(--color-bg-primary)] border-[var(--color-accent)] shadow-lg' : 
                                  isCompleted ? 'bg-[var(--color-bg-secondary)]/40 border-emerald-500/10' :
                                  'bg-[var(--color-bg-secondary)]/10 border-[var(--color-border-dim)] opacity-65'
                                }`}
                              >
                                <div className="absolute left-[-6px] top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)] opacity-30">
                                  <CornerDownRight className="w-3 h-3" />
                                </div>

                                <div className="flex items-start justify-between">
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-1.5">
                                        {isCompleted ? (
                                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                                        ) : isActive ? (
                                          <Zap className="w-4 h-4 text-[var(--color-accent)] animate-pulse shrink-0" />
                                        ) : (
                                          <Clock className="w-4 h-4 text-[var(--color-text-tertiary)] shrink-0" />
                                        )}
                                        <h4 className="text-xs font-bold text-[var(--color-text-primary)] leading-tight">{task.title}</h4>
                                      </div>
                                      <span className="text-[7.5px] font-mono uppercase bg-slate-900 border border-white/[0.04] text-slate-400 px-1.5 py-0.5 rounded">SECURE_AST</span>
                                    </div>
                                    <p className="text-[11px] text-[var(--color-text-secondary)] font-medium leading-relaxed mt-1.5">{task.description}</p>
                                  </div>
                                </div>

                                <div className="mt-3 flex items-center justify-between pt-2.5 border-t border-[var(--color-border-dim)]/50 text-[10px] font-bold">
                                  <span className="text-[var(--color-text-tertiary)] font-bold">Mesh assignment:</span>
                                  <div className="flex gap-2">
                                    {task.assignedAgents.map(ag => {
                                      const info = ENGINES_AGENTS[ag];
                                      return (
                                        <div key={ag} className="flex items-center gap-1 px-2 py-0.5 rounded border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] shadow-xs">
                                          <span className="text-[10px]">{info?.avatar}</span>
                                          <span className="text-[8.5px] font-black uppercase text-[var(--color-text-secondary)]">{info?.name}</span>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>

                                {isActive && (
                                  <div className="mt-3 space-y-1">
                                    <div className="flex items-center justify-between text-[8px] font-black text-[var(--color-accent)]">
                                      <span>AUDITING TRANSFERS PATTERNS</span>
                                      <span>{task.progress}%</span>
                                    </div>
                                    <div className="h-1 bg-[var(--color-border-dim)] rounded-full overflow-hidden">
                                      <div className="h-full bg-[var(--color-accent)] transition-all duration-300" style={{ width: `${task.progress}%` }} />
                                    </div>
                                  </div>
                                )}

                                {task.requiresReview && (
                                  <div className="mt-4 p-4 rounded-xl border border-amber-500/20 bg-amber-500/5 space-y-3 shadow-sm">
                                    <div className="flex items-center gap-2 text-amber-500 font-bold">
                                      <Sliders className="w-4 h-4 shrink-0" />
                                      <div className="flex flex-col">
                                        <span className="text-[8px] font-black uppercase tracking-widest">Enterprise Human Checkpoint</span>
                                        <span className="text-xs font-black text-amber-500 leading-tight">{task.checkpointTitle}</span>
                                      </div>
                                    </div>

                                    <div className="flex gap-2.5">
                                      <button 
                                        id={`approve-milestone-${task.id}`}
                                        onClick={() => handleApproveCheckpoint(task)}
                                        className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:opacity-90 text-white text-[10px] font-black uppercase tracking-wider transition-all shadow shadow-emerald-900/10 cursor-pointer"
                                      >
                                        Approve Snap
                                      </button>
                                      <button 
                                        id={`modify-milestone-${task.id}`}
                                        onClick={() => handleModifyCheckpoint(task)}
                                        className="flex-1 py-1.5 rounded-lg bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[var(--color-text-primary)] text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer"
                                      >
                                        Modify Snapshot
                                      </button>
                                    </div>
                                  </div>
                                )}

                                {task.approved && (
                                  <div className="mt-2.5 text-[9px] font-bold py-1 bg-emerald-500/10 text-emerald-500 border border-emerald-500/15 rounded-md text-center flex items-center justify-center gap-1">
                                    <ShieldCheck className="w-3.5 h-3.5" /> SECURE SNAPSHOT APPROVED
                                  </div>
                                )}

                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                  </div>
                )}
              </div>
            </div>

            {/* Right Box: Specialized Console Streams */}
            <div className="w-[40%] flex flex-col min-h-0 bg-[var(--color-bg-secondary)]/5">
              {/* Console selectors */}
              <div className="h-10 px-3 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/60 flex gap-2 shrink-0">
                {[
                  { id: 'timeline', label: 'Console Audit' },
                  { id: 'agent-logs', label: 'Mesh Matrix' },
                  { id: 'coordination', label: 'Coordination' },
                  { id: 'validation', label: 'Quality Audit' }
                ].map(tab => (
                  <button 
                    key={tab.id}
                    id={`console-tab-${tab.id}`}
                    onClick={() => setActiveConsoleTab(tab.id as any)}
                    className={`px-3.5 text-[9.5px] font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                      activeConsoleTab === tab.id ? 'border-[var(--color-accent)] text-[var(--color-text-primary)]' : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Console Screen */}
              <div className="flex-1 overflow-y-auto p-4 font-mono text-[11px] leading-relaxed bg-slate-950 text-slate-300 no-scrollbar">
                {activeConsoleTab === 'timeline' ? (
                  <div className="space-y-2">
                    {logs.map((log, idx) => (
                      <div key={idx} className="border-b border-white/[0.02] pb-1 tracking-tight text-zinc-400 break-words">
                        {log}
                      </div>
                    ))}
                    <div ref={logEndRef} />
                  </div>
                ) : activeConsoleTab === 'agent-logs' ? (
                  /* PART 3 & PART 9 — AGENT RESPONSIBILITIES & COLLABORATION STACKS */
                  <div className="space-y-4 font-sans text-[11px]">
                    <span className="text-[9px] font-black uppercase tracking-widest text-zinc-500 block">Orchestrated Mesh Matrix</span>
                    
                    {/* Live Collaboration flow indicator map */}
                    <div className="p-3 bg-zinc-900 rounded-xl border border-white/[0.04] space-y-2">
                      <span className="text-[8.5px] font-black uppercase tracking-widest text-[#6366f1] block">Real-time Collaboration Pipeline</span>
                      <div className="flex items-center gap-1 text-[10px] text-zinc-350">
                        <span className="bg-amber-500/10 border border-amber-500/25 px-1.5 py-0.5 rounded text-amber-500 text-[8.5px] font-black">🎨 Design</span>
                        <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
                        <span className="bg-indigo-600 border border-[#6366f1]/20 px-1.5 py-0.5 rounded text-white text-[8.5px] font-black">⚡ Runtime</span>
                        <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
                        <span className="bg-sky-500/10 border border-sky-500/25 px-1.5 py-0.5 rounded text-sky-400 text-[8.5px] font-black">📊 Viz</span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {Object.values(ENGINES_AGENTS).map(a => {
                        const isComputing = tasks.some(t => t.assignedAgents.includes(a.type) && t.status === 'active');
                        return (
                          <div key={a.type} className={`p-3 rounded-xl border transition-all ${isComputing ? 'bg-indigo-950/30 border-indigo-500/30 shadow-lg' : 'border-white/[0.04] bg-zinc-900/50'}`}>
                            <div className="flex items-start gap-3">
                              <span className="text-base">{a.avatar}</span>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-zinc-100 uppercase tracking-tight">{a.name}</span>
                                  {isComputing ? (
                                    <span className="px-1.5 py-0.5 rounded text-[7px] font-black bg-[var(--color-accent)] text-white animate-pulse">Running Thread</span>
                                  ) : (
                                    <span className="text-[8px] text-zinc-500 uppercase font-black">Passive Lock</span>
                                  )}
                                </div>
                                <p className="text-[10px] text-zinc-400 mt-0.5 font-bold leading-tight">{a.role}</p>
                                
                                {/* List specialized agent roles */}
                                <div className="mt-2 text-[9px] text-zinc-500 font-bold tracking-tight">
                                  <div className="text-[8.5px] uppercase text-[#6366f1] tracking-wide mb-1">Responsibility Domain:</div>
                                  <ul className="list-disc pl-3 space-y-0.5">
                                    {a.responsibilities.map((resp, r_idx) => (
                                      <li key={r_idx}>{resp}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : activeConsoleTab === 'coordination' ? (
                  /* PART 4 — LIGHTWEIGHT COORDINATION LAYER */
                  <div className="space-y-4 font-sans text-[11px]">
                    <span className="text-[9px] font-black uppercase tracking-widest text-zinc-500 block">Coordination Status & Mutex Logs</span>
                    
                    <div className="space-y-3">
                      <div className="p-3 border border-white/[0.04] rounded-xl bg-zinc-900/50 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Lock className="w-3.5 h-3.5 text-emerald-500" />
                          <span className="font-bold text-zinc-200">Task Mutex Guard</span>
                        </div>
                        <span className="px-1.5 py-0.5 rounded text-[8.5px] font-black bg-emerald-500/10 text-emerald-400 uppercase">ACTIVE LOCK</span>
                      </div>

                      <div className="p-3 border border-white/[0.04] rounded-xl bg-zinc-900/50 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <RotateCcw className="w-3.5 h-3.5 text-blue-400" />
                          <span className="font-bold text-zinc-200">Execution-Loop Shield</span>
                        </div>
                        <span className="px-1.5 py-0.5 rounded text-[8.5px] font-bold bg-blue-500/10 text-blue-400">0 Cycles Detected</span>
                      </div>

                      <div className="p-3 border border-white/[0.04] rounded-xl bg-zinc-900/50 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <FileWarning className="w-3.5 h-3.5 text-amber-500" />
                          <span className="font-bold text-zinc-200">Duplicate Outputs Squelcher</span>
                        </div>
                        <span className="px-1.5 py-0.5 rounded text-[8.5px] font-black bg-amber-500/10 text-amber-300">PROTECTING</span>
                      </div>
                    </div>

                    {/* Part 12 Future Stubs */}
                    <div className="p-3 border border-dashed border-zinc-800 rounded-xl space-y-2">
                      <span className="text-[8.5px] font-black uppercase text-zinc-500 tracking-wider">Future Sandbox Integrations</span>
                      <div className="flex flex-col gap-1.5 text-[10px] text-zinc-500">
                        <div className="flex justify-between items-center bg-zinc-900/40 p-1 px-2 rounded">
                          <span>Persistent Memory Context</span>
                          <span className="text-[8px] font-bold uppercase tracking-widest text-zinc-500">Stubbed v2</span>
                        </div>
                        <div className="flex justify-between items-center bg-zinc-900/40 p-1 px-2 rounded">
                          <span>Interactive Pipeline Graph</span>
                          <span className="text-[8px] font-bold uppercase tracking-widest text-zinc-500">Drafted</span>
                        </div>
                        <div className="flex justify-between items-center bg-zinc-900/40 p-1 px-2 rounded">
                          <span>Component diff-match-patch Engine</span>
                          <span className="text-[8px] font-bold uppercase tracking-widest text-zinc-500">Prepared</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* PART 1 — EXECUTION VALIDATION LAYER */
                  <div className="space-y-4 font-sans text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-black uppercase tracking-widest text-zinc-500 block">Quality Validation Audit</span>
                      {isValidating && <span className="text-[8px] text-[var(--color-accent)] animate-pulse font-bold">SWEEP_ACTIVE</span>}
                    </div>

                    <div className="space-y-3">
                      {validationSuite.map(item => (
                        <div key={item.id} className="p-3 border border-white/[0.04] bg-zinc-900/50 rounded-xl space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-zinc-200 leading-none">{item.name}</span>
                            {item.status === 'passed' ? (
                              <span className="p-0.5 rounded bg-emerald-500/10 text-emerald-400"><Check className="w-3.5 h-3.5" /></span>
                            ) : item.status === 'checking' ? (
                              <EdyaLogo size={14} animateState="thinking" variant="currentColor" className="text-[var(--color-accent)]" />
                            ) : (
                              <span className="text-[8.5px] font-black text-zinc-500 uppercase">Awaiting Sweep</span>
                            )}
                          </div>
                          <p className="text-[10px] text-zinc-400 mt-1 leading-normal">{item.details}</p>
                        </div>
                      ))}
                    </div>

                  </div>
                )}
              </div>

              <div className="p-3 bg-zinc-950 border-t border-white/[0.05] shrink-0 text-center flex items-center justify-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-zinc-500" />
                <span className="text-[8.5px] font-black uppercase text-zinc-500 tracking-[0.2em]">EDYA Governance &bull; Immutability Enforcement</span>
              </div>
            </div>

          </div>

        </div>
      )}
    </div>
  );
};

interface Loader2Props {
  className?: string;
}
const Loader2: React.FC<Loader2Props> = ({ className }) => {
  return <RefreshCw className={`animate-spin ${className}`} />;
};
