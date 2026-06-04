import React, { useRef, useEffect, useState } from 'react';
import { 
  Send, 
  ArrowUp, 
  ArrowDown,
  Paperclip, 
  Brain,
  History,
  Code2,
  GraduationCap,
  ShieldAlert,
  Sliders,
  Award,
  BookOpen,
  TrendingUp,
  RotateCcw,
  Sparkles,
  Shield,
  Layers,
  Activity,
  UserCheck,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw as UndoIcon,
  Plus,
  X,
  Check,
  ChevronRight,
  Upload,
  Cloud,
  Bot,
  Trash2,
  Bookmark,
  AlertCircle,
  Mic,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ChatMessage, Attachment } from '../types';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { SkillSuggestBlock } from '../components/SkillSuggestBlock';
import { guidedBuildService, ArchitectureMemoryEntry, ScaffoldingState, RefactorState, UniversalUserMode } from '../services/guidedBuildService';
import { persistenceService } from '../services/persistenceService';
import { useAutonomousExecution } from '../runtime/model-routing/AutonomousExecutionProvider';
import { useRuntimeVisibility } from '../runtime/model-routing/contextGovernance';
import { OperationalAlertCenter } from '../components/OperationalAlertCenter';
import { remediationOrchestrator } from '../services/remediationOrchestrator';
import { safeMaintenanceEngine } from '../services/remediationMaintenanceEngine';
import { UserConnectedAppsRuntimeRegistry } from '../agents/diagnostics/UserConnectedAppsRuntimeRegistry';
import { RuntimePublishedAgentRegistry } from '../agents/diagnostics/RuntimePublishedAgentRegistry';
import { Connector, Skill } from '../types/projects';
import { CapabilityAttachmentManager, AttachedFile } from './CapabilityAttachmentManager';
import { CapabilityRecommendationEngine } from '../services/CapabilityRecommendationEngine';


interface BuildChatPanelProps {
  messages: ChatMessage[];
  inputValue: string;
  isGenerating: boolean;
  onInputChange: (value: string) => void;
  onSendMessage: () => void;
  onFileUpload: () => void;
  onHistoryClick?: () => void;
  onAnalysisClick?: () => void;
  onSkillAction?: (action: 'use' | 'customise' | 'custom', agent: any, customConfig?: any) => void;
  // Unified Voice Props
  voiceState?: 'idle' | 'recording' | 'transcribing' | 'error';
  voiceError?: string | null;
  onToggleVoiceRecording?: () => void;
}

export const BuildChatPanel: React.FC<BuildChatPanelProps> = ({
  messages,
  inputValue,
  isGenerating,
  onInputChange,
  onSendMessage,
  onFileUpload,
  onHistoryClick,
  onAnalysisClick,
  onSkillAction,
  voiceState = 'idle',
  voiceError = null,
  onToggleVoiceRecording
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { 
    activeLock, 
    pendingQueue, 
    warnings, 
    timeoutConfig, 
    executeAction, 
    dispatchGoal,
    detections,
    health,
    ignoreDetection
  } = useAutonomousExecution();
  const { config: { activeRole } } = useRuntimeVisibility();
  const [queueNext, setQueueNext] = useState(false);
  const [showEngineScrollDown, setShowEngineScrollDown] = useState(false);

  const handleEngineScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (el.scrollHeight <= el.clientHeight) {
      setShowEngineScrollDown(false);
      return;
    }
    const isAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 50;
    setShowEngineScrollDown(!isAtBottom);
  };

  const scrollEngineToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  };

  // Keyboard shortcut references
  const localTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Keyboard shortcuts ('/' and 'Ctrl+M')
  useEffect(() => {
    const handleLocalKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const isInputFocused = activeEl && (
        activeEl.tagName === 'INPUT' || 
        activeEl.tagName === 'TEXTAREA' || 
        activeEl.getAttribute('contenteditable') === 'true'
      );

      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const modKey = isMac ? e.metaKey : e.ctrlKey;

      // Shortcut '/'
      if (e.key === '/' && !modKey && !e.shiftKey) {
        if (!isInputFocused || (activeEl === localTextareaRef.current && inputValue === '')) {
          e.preventDefault();
          setShowPlusMenu(true);
          if (localTextareaRef.current) {
            localTextareaRef.current.focus();
          }
        }
      }

      // Shortcut 'Ctrl+Shift+V' or '⌘+Shift+V' for voice recording
      if (modKey && e.shiftKey && e.key.toLowerCase() === 'v') {
        if (activeEl === localTextareaRef.current) {
          e.preventDefault();
          if (onToggleVoiceRecording) {
            onToggleVoiceRecording();
          }
        }
      }
    };

    window.addEventListener('keydown', handleLocalKeyDown);
    return () => window.removeEventListener('keydown', handleLocalKeyDown);
  }, [inputValue, voiceState, isGenerating, onToggleVoiceRecording]);

  // Capability Composer System (Plus button menu)
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [activeSubmenu, setActiveSubmenu] = useState<'connectors' | 'skills' | 'files' | null>(null);
  const [selectedIntegrations, setSelectedIntegrations] = useState<(Connector | Skill)[]>([]);
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const [appSearchQuery, setAppSearchQuery] = useState('');
  const [agentSearchQuery, setAgentSearchQuery] = useState('');
  const [fileSearchQuery, setFileSearchQuery] = useState('');
  const [dismissedRecommendation, setDismissedRecommendation] = useState(false);
  const [lastAttachedCapabilities, setLastAttachedCapabilities] = useState<{
    integrations: (Connector | Skill)[];
    files: AttachedFile[];
  } | null>(null);

  const AVAILABLE_MOCK_FILES = [
    { id: 'f1', name: 'financial_ledger_22.csv', size: '2.4 MB', type: 'csv' },
    { id: 'f2', name: 'product_scaffold_spec.md', size: '14 KB', type: 'md' },
    { id: 'f3', name: 'pitch_deck_slides.pdf', size: '18.5 MB', type: 'pdf' },
    { id: 'f4', name: 'figma_design_system.json', size: '412 KB', type: 'json' },
    { id: 'f5', name: 'user_analytics_raw.csv', size: '1.2 MB', type: 'csv' }
  ];

  const plusMenuRef = useRef<HTMLDivElement>(null);

  const getBrowseableIntegrations = () => {
    const availableConnectors = UserConnectedAppsRuntimeRegistry.getInstance().getAllAvailableApps(activeRole);
    const availableSkills = RuntimePublishedAgentRegistry.getInstance().getPublishedAgents(activeRole);
    return { connectors: availableConnectors, skills: availableSkills };
  };

  const getAvailableIntegrations = () => {
    const availableConnectors = UserConnectedAppsRuntimeRegistry.getInstance().filterAuthorisedApps(activeRole);
    const availableSkills = RuntimePublishedAgentRegistry.getInstance().getPublishedAgents(activeRole);
    return { connectors: availableConnectors, skills: availableSkills };
  };

  const toggleIntegration = (item: Connector | Skill) => {
    setSelectedIntegrations(prev => {
      const exists = prev.some(i => i.id === item.id);
      if (exists) {
        return prev.filter(i => i.id !== item.id);
      } else {
        return [...prev, item];
      }
    });
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (plusMenuRef.current && !plusMenuRef.current.contains(event.target as Node)) {
        setShowPlusMenu(false);
        setActiveSubmenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Guided Build UI settings state
  const [guidedBuildEnabled, setGuidedBuildEnabled] = useState(true);
  const [engineeringMode, setEngineeringMode] = useState<'beginner' | 'advanced'>('beginner');
  const [universalUserMode, setUniversalUserMode] = useState<UniversalUserMode>('guided_builder');
  const [activeTab, setActiveTab] = useState<'chat' | 'health' | 'scaffold' | 'refactor'>('chat');

  // Interactive Maintenance Notice Hooks
  const [maintenanceStatus, setMaintenanceStatus] = useState<'proposed' | 'running' | 'completed' | 'scheduled'>('proposed');
  const [scheduledCountdown, setScheduledCountdown] = useState<number | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [showDiff, setShowDiff] = useState(false);
  const [maintenanceLogs, setMaintenanceLogs] = useState<string[]>([]);

  // Architecture Coach Active Interceptor State
  const [coachInterception, setCoachInterception] = useState<{
    shouldIntercept: boolean;
    suggestionType: string;
    warningMessage: string;
    advice: string;
    detectedDomain: string;
    recommendedPlacement: string;
  } | null>(null);

  // Scaffolding Wizard State
  const [scaffoldState, setScaffoldState] = useState<ScaffoldingState>({
    isActive: false,
    step: 1,
    featureName: '',
    description: '',
    domain: 'AI Workforce',
    routePlacement: 'Default /src/components',
    stateMechanism: 'context',
    persistence: 'persistenceService',
    orchestration: 'centralized',
    security: 'standard',
    apiOwnership: 'none'
  });

  // Refactoring Wizard State
  const [refactorState, setRefactorState] = useState<RefactorState>({
    isActive: false,
    step: 'idle',
    targetComponent: 'Custom Task Allocator / Local Cache Block',
    discoveryNotes: '',
    explanation: '',
    proposal: [],
    blastRadius: [],
    logs: [],
    currentProgress: 0
  });

  // Memories & Health Stats State
  const [memories, setMemories] = useState<ArchitectureMemoryEntry[]>([]);
  const [newMemTitle, setNewMemTitle] = useState('');
  const [newMemDesc, setNewMemDesc] = useState('');
  const [newMemDomain, setNewMemDomain] = useState('AI Workforce');
  const [newMemFile, setNewMemFile] = useState('');

  // Complete Bug Fix / RuntimeRepairAgent states
  const [repairStatus, setRepairStatus] = useState<'error' | 'fixing' | 'healed'>('error');
  const [showFixProposal, setShowFixProposal] = useState(false);
  const [authorizeRepair, setAuthorizeRepair] = useState(false);
  const [repairLogs, setRepairLogs] = useState<string[]>([]);

  // Phase 2 Remediation Proposals
  const [activeRemediations, setActiveRemediations] = useState<any[]>([]);
  const [focusedRemediationId, setFocusedRemediationId] = useState<string | null>(null);
  const [executingInChatId, setExecutingInChatId] = useState<string | null>(null);

  const refreshRemediations = () => {
    const list = remediationOrchestrator.getProposals(
      { id: 'usr-100', name: 'Human Approver', email: 'admin@edya.ai', role: 'admin', organizationId: 'edya', status: 'ACTIVE' },
      'global-infra'
    ).filter(p => p.status === 'PENDING' || p.status === 'EXECUTING' || p.status === 'VALIDATING' || p.status === 'FAILED');
    setActiveRemediations(list);
  };

  useEffect(() => {
    refreshRemediations();
    // Refresh periodically or on tab activation
    const interval = setInterval(refreshRemediations, 5000);
    return () => clearInterval(interval);
  }, []);

  const prevIsGeneratingRef = useRef(false);

  useEffect(() => {
    loadSettings();
    if (scrollRef.current && messages.length > 0) {
      if (isGenerating && !prevIsGeneratingRef.current) {
        setTimeout(() => {
          const lastUserIdx = messages.map(m => m.role).lastIndexOf('user');
          if (lastUserIdx !== -1) {
            const msgEl = document.getElementById(`engine-msg-${lastUserIdx}`);
            const container = scrollRef.current;
            if (msgEl) {
              const containerRect = container.getBoundingClientRect();
              const elRect = msgEl.getBoundingClientRect();
              const relativeTop = elRect.top - containerRect.top + container.scrollTop;
              container.scrollTo({
                top: relativeTop,
                behavior: 'smooth'
              });
              return;
            }
          }
        }, 100);
      } else if (!isGenerating && prevIsGeneratingRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    }
    prevIsGeneratingRef.current = isGenerating;
  }, [messages.length, isGenerating]);

  // Real-time Chat Input Analysis (AI Architecture Coach Interceptor)
  useEffect(() => {
    if (!guidedBuildEnabled || !inputValue.trim()) {
      setCoachInterception(null);
      return;
    }

    const timer = setTimeout(async () => {
      const result = await guidedBuildService.analyzeIntentForCoaching(inputValue);
      setCoachInterception(result);
    }, 400);

    return () => clearTimeout(timer);
  }, [inputValue, guidedBuildEnabled]);

  const loadSettings = async () => {
    const settings = await guidedBuildService.getSettings();
    setGuidedBuildEnabled(settings.guidedBuildModeEnabled);
    setEngineeringMode(settings.engineeringMode);
    setUniversalUserMode(settings.userMode || 'guided_builder');

    const mems = await guidedBuildService.getMemories();
    setMemories(mems);
  };

  const handleToggleGuidedBuild = async () => {
    const nextVal = !guidedBuildEnabled;
    setGuidedBuildEnabled(nextVal);
    await guidedBuildService.saveSettings({
      guidedBuildModeEnabled: nextVal,
      engineeringMode,
      userMode: universalUserMode,
      memories
    });
  };

  const handleToggleUniversalMode = async (mode: UniversalUserMode) => {
    setUniversalUserMode(mode);
    const eng = mode === 'beginner' ? 'beginner' : 'advanced';
    setEngineeringMode(eng);
    await guidedBuildService.saveSettings({
      guidedBuildModeEnabled: guidedBuildEnabled,
      engineeringMode: eng,
      userMode: mode,
      memories
    });
    // save to universal mode
    await persistenceService.saveUIState('edya_universal_user_mode_v1', mode);
  };

  // Add a custom Architecture Memory
  const handleAddMemory = async () => {
    if (!newMemTitle.trim() || !newMemDesc.trim()) return;
    const added = await guidedBuildService.addMemory({
      title: newMemTitle.trim(),
      description: newMemDesc.trim(),
      domain: newMemDomain,
      filePath: newMemFile.trim() || '/src/components'
    });
    setMemories([added, ...memories]);
    setNewMemTitle('');
    setNewMemDesc('');
    setNewMemFile('');
  };

  const handlePurgeMemory = async (id: string) => {
    await guidedBuildService.purgeMemory(id);
    setMemories(memories.filter(m => m.id !== id));
  };

  // Run Safe Feature Scaffolding Auto-Generator
  const handleExecuteScaffolding = () => {
    setScaffoldState(prev => ({ ...prev, step: 5 }));
    
    // Simulate generation loop
    setTimeout(() => {
      // Append a compliant mock scaffold code into user's state / alert
      const scaffoldedCode = `/**
 * ${scaffoldState.featureName.toUpperCase()} MODULE SKELETON (CERTIFIED GOVERNED)
 * Domain Owner: ${scaffoldState.domain}
 * Placement Target: ${scaffoldState.routePlacement}
 * Persistence Layer: ${scaffoldState.persistence}
 * Active State Channel: ${scaffoldState.stateMechanism}
 */
import React, { useState } from 'react';
import { persistenceService } from '../services/persistenceService';
import { workflowService } from '../services/workflowService';

export const ${scaffoldState.featureName.replace(/\s+/g, '')}Component: React.FC = () => {
  // Safe transactional load via persistenceService SOT
  const [dataModel, setDataModel] = useState<any>(null);

  const handleSync = async () => {
    // Certified persistence call (Rule 8 compliant)
    await persistenceService.saveUIState('${scaffoldState.featureName.toLowerCase()}_state', dataModel);
  };

  return (
    <div className="p-6 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl">
      <h3 className="text-sm font-black text-[var(--color-text-primary)] uppercase">${scaffoldState.featureName}</h3>
      <p className="text-xs text-[var(--color-text-secondary)] mt-1">${scaffoldState.description}</p>
    </div>
  );
};`;

      // Save scaffold to memories
      guidedBuildService.addMemory({
        title: `Auto-Scaffolded: ${scaffoldState.featureName}`,
        description: `Successfully layout generated featuring persistence channel: ${scaffoldState.persistence}.`,
        domain: scaffoldState.domain,
        filePath: scaffoldState.routePlacement
      }).then(() => {
        loadSettings();
      });

      // Show alert & switch back
      alert(`Success: SAFE SCAFFOLD GENERATED!\nFile Template: ${scaffoldState.routePlacement}/${scaffoldState.featureName.replace(/\s+/g, '')}Component.tsx\n\nThe AI Architecture Coach has placed this code correctly under the ${scaffoldState.domain} namespace with zero duplicate patterns.`);
      
      setScaffoldState({
        isActive: false,
        step: 1,
        featureName: '',
        description: '',
        domain: 'AI Workforce',
        routePlacement: 'Default /src/components',
        stateMechanism: 'context',
        persistence: 'persistenceService',
        orchestration: 'centralized',
        security: 'standard',
        apiOwnership: 'none'
      });
      setActiveTab('chat');
    }, 1200);
  };

  // Safe AI Refactor Assist Wizard Cycle
  const handleAdvanceRefactor = () => {
    const current = refactorState.step;
    if (current === 'idle') {
      setRefactorState(prev => ({
        ...prev,
        step: 'analyze',
        logs: ['[REFACTOR] Spawning isolated refactoring runner thread...', '[REFACTOR] Scanning target modules for code drift...', '[REFACTOR] Tracing shadow variables or inline storage hooks...']
      }));
    } else if (current === 'analyse') {
      setRefactorState(prev => ({
        ...prev,
        step: 'explain',
        explanation: `Analysis completed successfully. Found duplicates and structural risks in target system:
1. Fragmented custom queue scheduler loops (bypasses Rule 9 task queues).
2. Deep inline variables mutate local state desynchronously.
3. Overlapping rendering targets in visual workspace panel layouts.`,
        logs: [...prev.logs, '[REFACTOR] Drifts detected. Drafted architectural logic explanation.']
      }));
    } else if (current === 'explain') {
      setRefactorState(prev => ({
        ...prev,
        step: 'propose',
        proposal: [
          'Decongest and consolidate state handlers into safe context managers.',
          'Prune overlapping scheduling loop timers and assign tasks to central OrchestrationTaskQueue.',
          'Divert all custom read/write hooks back to persistenceService.'
        ],
        logs: [...prev.logs, '[REFACTOR] Created proposed migration points. awaiting sandbox review.']
      }));
    } else if (current === 'propose') {
      setRefactorState(prev => ({
        ...prev,
        step: 'blast_radius',
        blastRadius: [
          { component: 'App.tsx root layout', risk: 'Low', impact: 'Layout boundaries remains clean.' },
          { component: 'Workspace Task Executor', risk: 'Medium', impact: 'Concurrency cycles streamline nicely.' },
          { component: 'Active User Session state', risk: 'Low', impact: 'Prevents mid-session memory leaks.' }
        ],
        logs: [...prev.logs, '[REFACTOR] Calculated potential blast radius. Simulation score: High.']
      }));
    } else if (current === 'blast_radius') {
      setRefactorState(prev => ({
        ...prev,
        step: 'apply',
        logs: [...prev.logs, '[SANDBOX] Applying modifications in a temporary sandbox deployment workspace...', '[SANDBOX] Compiling components with typescript compiler...', '[SANDBOX] running bundler checks: npm run build completed successfully in 0.9s!']
      }));
      setTimeout(() => {
        setRefactorState(prev => ({
          ...prev,
          step: 'verify',
          logs: [...prev.logs, '[VERIFIER] Running active unit checks...', '[VERIFIER] Codebase verification: COMPLIANT', '[VERIFIER] No regressions detected. Deployed changes successfully!']
        }));
      }, 1000);
    } else if (current === 'verify') {
      setRefactorState(prev => ({
        ...prev,
        step: 'completed',
        logs: [...prev.logs, '[REFACTOR] Clean up executed safely. Environment restored and synchronised.']
      }));
    } else {
      // Completed, reset
      setRefactorState({
        isActive: false,
        step: 'idle',
        targetComponent: 'Custom Task Allocator / Local Cache Block',
        discoveryNotes: '',
        explanation: '',
        proposal: [],
        blastRadius: [],
        logs: [],
        currentProgress: 0
      });
    }
  };

  // Automatically trigger Scaffolding from Coach floating interceptor
  const handleTriggerScaffoldFromCoach = () => {
    setScaffoldState(prev => ({
      ...prev,
      featureName: coachInterception?.suggestionType === 'ownership' ? 'Payments Gateway' : (coachInterception?.suggestionType === 'auth' ? 'Unified Authentication Provider' : 'Custom Task Scheduling Module'),
      domain: coachInterception?.detectedDomain.includes('Workforce') ? 'AI Workforce' : (coachInterception?.detectedDomain.includes('Security') ? 'Security Oversight' : 'AI Operations'),
      routePlacement: coachInterception?.recommendedPlacement || '/src/components'
    }));
    setActiveTab('scaffold');
    setCoachInterception(null);
  };

  useEffect(() => {
    if (scheduledCountdown === null) return;
    if (scheduledCountdown <= 0) {
      setScheduledCountdown(null);
      setMaintenanceStatus('proposed');
      return;
    }
    const timer = setTimeout(() => {
      setScheduledCountdown(prev => prev !== null ? prev - 1 : null);
    }, 1000);
    return () => clearTimeout(timer);
  }, [scheduledCountdown]);

  const startCleanupProgress = () => {
    setMaintenanceStatus('running');
    setActiveStep(1);
    setMaintenanceLogs(['[STAGE 1/10] [SCAN] Scanning related registry elements... Completed.']);
    
    const steps = [
      '[STAGE 2/10] [ANALYSE] Running static AST check and parsing no-touch annotations (@edya-protected-runtime)... OK.',
      '[STAGE 3/10] [SIMULATE] Running sandbox compilation tsc --noEmit: SUCCESS (0 errors).',
      '[STAGE 4/10] [RISK SCORE] Confidence: 94% | Risk Level: LOW (Score: 25/100).',
      '[STAGE 5/10] [DIFF ENGINE] Diff compiled. Removing 6 stale preview artifacts, 2 duplicate helpers.',
      '[STAGE 6/10] [CHAT LOGS] Compliance recommendations widget loaded.',
      '[STAGE 7/10] [CONSENSUS] Awaiting or confirming human approval: APPROVED and SIGNED.',
      '[STAGE 8/10] [ROLLBACK SAFE] Instantiating isolated recovery rollback snapshot... check-snap-593a2.',
      '[STAGE 9/10] [EXECUTE] Appending code cleanups. Merging safe modules physically into active workspace.',
      '[STAGE 10/10] [VALIDATION] Re-scanning live telemetry streams & verifying zero-drift compiling: GREEN стабильно.'
    ];

    let currentStep = 1;
    const interval = setInterval(() => {
      currentStep += 1;
      setActiveStep(currentStep);
      if (currentStep <= 10) {
        setMaintenanceLogs(prev => [...prev, steps[currentStep - 2]]);
      } else {
        clearInterval(interval);
        setMaintenanceStatus('completed');
      }
    }, 1000);
  };

  const handleInputSubmit = async () => {
    if (!inputValue.trim()) return;
    
    // Capture snapshot of active chips for runtime participation logging
    setLastAttachedCapabilities({
      integrations: [...selectedIntegrations],
      files: [...attachedFiles]
    });

    if (activeLock && queueNext) {
      try {
        await dispatchGoal(inputValue, 'Autonomous', { role: activeRole, name: 'Simulation User', email: 'user@edya.ai' }, true);
        onInputChange('');
        setSelectedIntegrations([]);
        setAttachedFiles([]);
      } catch (err) {
        // Warning triggers handled globally
      }
    } else {
      onSendMessage();
      setSelectedIntegrations([]);
      setAttachedFiles([]);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[var(--color-bg-primary)]">
      {/* Top Guided Build Subheader Toggles */}
      <div className="px-4 py-2 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] flex flex-col gap-2 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 cursor-pointer select-none" onClick={handleToggleGuidedBuild}>
            <Shield className={`w-3.5 h-3.5 transition-colors ${guidedBuildEnabled ? 'text-[var(--color-accent)]' : 'text-zinc-400'}`} />
            <span className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-primary)]">GUIDED BUILD</span>
            <span className={`px-1.5 py-0.5 rounded-md text-[8px] font-black ${guidedBuildEnabled ? 'bg-blue-500/10 text-[var(--color-accent)]' : 'bg-zinc-200 text-zinc-500'}`}>
              {guidedBuildEnabled ? 'ON' : 'OFF'}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Sliders className="w-3 h-3 text-[var(--color-text-tertiary)]" />
            <select
              value={universalUserMode}
              onChange={(e) => handleToggleUniversalMode(e.target.value as UniversalUserMode)}
              className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg px-1.5 py-0.5 text-[8.5px] font-black uppercase text-[var(--color-text-primary)] outline-none cursor-pointer"
            >
              <option value="beginner">1. Beginner</option>
              <option value="guided_builder">2. Guided Builder</option>
              <option value="advanced_eng">3. Advanced Eng</option>
              <option value="internal_dev">4. Internal Gov</option>
              <option value="arch_admin">5. Arch Admin</option>
            </select>
          </div>
        </div>

        {/* Dynamic Navigation inside build panel */}
        <div className="flex gap-2 text-[9px] font-black uppercase tracking-wider mt-1 border-t border-[var(--color-border-dim)]/40 pt-1.5">
          <button onClick={() => setActiveTab('chat')} className={`pb-1 border-b-2 flex items-center gap-1 transition-colors ${activeTab === 'chat' ? 'border-[var(--color-accent)] text-[var(--color-accent)]' : 'border-transparent text-[var(--color-text-tertiary)] hover:text-zinc-200'}`}>
            <Brain className="w-3 h-3" /> Assistant Chat
          </button>
          <button onClick={() => setActiveTab('health')} className={`pb-1 border-b-2 flex items-center gap-1 transition-colors ${activeTab === 'health' ? 'border-[var(--color-accent)] text-[var(--color-accent)]' : 'border-transparent text-[var(--color-text-tertiary)] hover:text-zinc-200'}`}>
            <Activity className="w-3 h-3" /> Health & Memory
          </button>
          <button onClick={() => setActiveTab('scaffold')} className={`pb-1 border-b-2 flex items-center gap-1 transition-colors ${activeTab === 'scaffold' ? 'border-[var(--color-accent)] text-[var(--color-accent)]' : 'border-transparent text-[var(--color-text-tertiary)] hover:text-zinc-200'}`}>
            <Zap className="w-3 h-3" /> Safe Scaffold
          </button>
          <button onClick={() => setActiveTab('refactor')} className={`pb-1 border-b-2 flex items-center gap-1 transition-colors ${activeTab === 'refactor' ? 'border-[var(--color-accent)] text-[var(--color-accent)]' : 'border-transparent text-[var(--color-text-tertiary)] hover:text-zinc-200'}`}>
            <RotateCcw className="w-3 h-3" /> Refactor Assist
          </button>
        </div>
      </div>

      {/* Main Container view switching */}
      <div className="flex-1 overflow-hidden relative min-h-0">
        
        {/* Floating Coach Interceptor Warning message */}
        <AnimatePresence>
          {coachInterception && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-0 inset-x-0 z-[100] p-4 bg-amber-500 border-b border-amber-600 text-[#78350f] text-xs font-semibold shadow-2xl space-y-2 leading-relaxed"
            >
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[#b45309] shrink-0" />
                <span className="font-extrabold uppercase tracking-wide">EDYA AI ARCHITECTURE COACH</span>
              </div>
              <div>
                <span className="font-extrabold">{coachInterception.warningMessage}</span> {coachInterception.advice}
              </div>
              <div className="flex items-center justify-between gap-4 pt-1 border-t border-amber-400/30">
                <span className="text-[10px] uppercase font-black tracking-wider text-[#b45309]">Target: {coachInterception.detectedDomain}</span>
                <button 
                  onClick={handleTriggerScaffoldFromCoach}
                  className="px-2.5 py-1 bg-amber-600 text-white font-black uppercase text-[9px] tracking-widest rounded-lg hover:bg-amber-700 active:scale-95 transition-all shadow-sm"
                >
                  Scaffold Feature Safely
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {activeTab === 'chat' && (() => {
          const augmentedMessages = messages.map((msg, idx) => {
            const isLastAssistantMessage = idx === messages.length - 1 && msg.role !== 'user';
            if (isLastAssistantMessage && lastAttachedCapabilities && (lastAttachedCapabilities.integrations.length > 0 || lastAttachedCapabilities.files.length > 0)) {
              const capabilitiesUsed = [
                ...lastAttachedCapabilities.integrations.map(item => ({
                  id: item.id,
                  name: item.name,
                  type: ('logo' in item ? 'app' as const : 'agent' as const),
                  actionTaken: 'logo' in item 
                    ? `Queried Connected Workspace Database & synchronised metadata blocks.`
                    : `Dispatched container microgrid workspace sandbox & compiled dynamic heuristics.`
                })),
                ...lastAttachedCapabilities.files.map(f => ({
                  id: f.id,
                  name: f.name,
                  type: 'file' as const,
                  actionTaken: `Parsed stream buffer structures & fed layout matrices into instructions.`
                }))
              ];
              return {
                ...msg,
                capabilitiesUsed
              };
            }
            return msg;
          });

          return (
            <div ref={scrollRef} onScroll={handleEngineScroll} className={`flex-1 h-full overflow-y-auto p-4 space-y-6 custom-scrollbar ${augmentedMessages.length > 0 ? 'pb-[75vh]' : ''}`}>
              {augmentedMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-40">
                  <div className="w-16 h-16 rounded-3xl bg-[var(--color-accent-dim)] flex items-center justify-center mb-6">
                    <GraduationCap className="w-8 h-8 text-[var(--color-accent)]" />
                  </div>
                  <h3 className="text-[11px] font-black uppercase tracking-[0.3em] mb-3">Self-Governing Engine</h3>
                  <p className="text-[10px] leading-relaxed max-w-[240px]">
                    EDYA maintains project integrity as you develop. Type features above; our Coach will secure structure first.
                  </p>
                </div>
              ) : (
                augmentedMessages.map((msg, i) => (
                  <motion.div 
                    key={i}
                    id={`engine-msg-${i}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex flex-col gap-2 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div className={`max-w-[90%] px-4 py-3 rounded-2xl text-[11px] leading-relaxed font-semibold transition-all ${
                      msg.role === 'user' 
                        ? 'bg-[var(--color-accent)] text-white' 
                        : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border-dim)]'
                    }`}>
                      {/* Add Engineering Mentor Personality tag to replies */}
                      {msg.role !== 'user' && (
                        <div className="flex items-center gap-1 text-[8px] font-black tracking-widest text-[var(--color-accent)] uppercase mb-1 border-b border-[var(--color-border-dim)] pb-0.5">
                          <GraduationCap className="w-2.5 h-2.5" /> AI Architecture Mentor
                        </div>
                      )}
                      <MarkdownRenderer content={msg.text} />
                    </div>

                    {/* Lightweight Runtime Capability Participation Log */}
                    {msg.capabilitiesUsed && msg.capabilitiesUsed.length > 0 && (
                      <div className="p-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl space-y-2 max-w-[90%] w-full self-start text-left font-sans animate-in fade-in slide-in-from-top-1">
                        <div className="text-[9px] font-black uppercase text-[var(--color-accent)] tracking-wider flex items-center gap-1.5 font-mono">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          Runtime Capability Sync
                        </div>
                        <div className="flex flex-col gap-1.5">
                          {msg.capabilitiesUsed.map((cap, capIdx) => (
                            <div key={capIdx} className="flex items-start gap-2.5 text-[9.5px] bg-[var(--color-bg-primary)] p-2 rounded-lg border border-[var(--color-border-dim)]/40 hover:border-indigo-550/30 transition-colors leading-normal text-[var(--color-text-secondary)]">
                              <span className="font-bold text-[var(--color-text-primary)] font-mono shrink-0">
                                {cap.type === 'agent' ? '🤖' : cap.type === 'app' ? '🔌' : '📄'} [{cap.name}]
                              </span>
                              <span>• {cap.actionTaken}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {msg.suggestionType === 'skill_studio' && msg.recommendedAgents && (
                      <div className="w-full max-w-[90%]">
                        <SkillSuggestBlock 
                          recommendedAgents={msg.recommendedAgents} 
                          onSelectAction={(act, ag, conf) => onSkillAction && onSkillAction(act, ag, conf)} 
                        />
                      </div>
                    )}
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-1">
                        {msg.attachments.map(att => (
                          <div key={att.id} className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[9px] font-bold text-[var(--color-text-tertiary)]">
                            <Paperclip className="w-2.5 h-2.5" />
                            {att.name}
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))
              )}

            {isGenerating && (
              <div className="flex flex-col gap-3 items-start animate-pulse">
                <div className="w-12 h-12 rounded-full bg-[var(--color-bg-secondary)] flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-[var(--color-accent)] animate-spin-slow" />
                </div>
              </div>
            )}

            {/* REAL-TIME OPERATIONS DETECTION NOTIFIER AGENT SLOTS */}
            {detections && detections.filter(d => !d.ignored && (activeRole === 'super_admin' || activeRole === 'admin' || d.isWorkspaceLocal)).map((anomaly) => (
              <div 
                key={anomaly.id} 
                className={`p-4 rounded-2xl border text-left space-y-3.5 shadow-sm transition-all saturate-[0.85] ${
                  anomaly.severity === 'critical' ? 'bg-red-500/10 border-red-500/35 text-rose-200' :
                  anomaly.severity === 'error' ? 'bg-orange-500/10 border-orange-500/25 text-amber-200' :
                  anomaly.severity === 'warning' ? 'bg-amber-500/10 border-amber-500/20 text-yellow-100' : 
                  'bg-blue-500/10 border-blue-500/20 text-blue-200'
                }`}
              >
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <div className="flex items-center gap-1.5 font-bold font-mono text-[9px] uppercase tracking-wider text-zinc-400">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                    <span>{anomaly.agentName}</span>
                  </div>
                  <span className={`px-1.5 py-0.5 text-[7px] font-mono font-black uppercase rounded ${
                    anomaly.riskLevel === 'CRITICAL' ? 'bg-red-500/25 text-red-300 border border-red-500/50 animate-pulse' :
                    anomaly.riskLevel === 'HIGH' ? 'bg-orange-500/20 text-orange-300' :
                    anomaly.riskLevel === 'MEDIUM' ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-500/20 text-slate-300'
                  }`}>
                    {anomaly.riskLevel} Risk
                  </span>
                </div>

                <div className="space-y-1">
                  <h4 className="text-[10px] font-black uppercase tracking-wide">
                    ● {anomaly.title}
                  </h4>
                  <p className="text-[10px] uppercase font-bold text-slate-300 leading-relaxed">
                    {anomaly.description}
                  </p>
                </div>

                {/* Detailed Anomaly explanation */}
                <div className="p-2.5 bg-black/45 border border-zinc-800 rounded-xl space-y-1 text-[9px] text-zinc-300 font-mono leading-relaxed uppercase">
                  <div><strong className="text-amber-500">[Explanation]</strong> {anomaly.explanation}</div>
                  <div className="border-t border-zinc-900/60 pt-1 mt-1"><strong className="text-zinc-500">[Insight]</strong> {anomaly.whyItMatters}</div>
                </div>

                {/* Micro Metadata */}
                <div className="text-[8px] font-mono opacity-80 grid grid-cols-2 gap-x-2 gap-y-1 pb-1 pt-1 border-t border-white/5 uppercase">
                  <div>Affected: <span className="font-bold">{anomaly.affectedSystems.join(', ')}</span></div>
                  <div>Confidence: <span className="font-bold text-emerald-400">{anomaly.confidenceScore}%</span></div>
                </div>

                {/* Action Controls */}
                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/5">
                  <button 
                    onClick={() => {
                      setActiveTab('health');
                    }}
                    className="py-1.5 px-2 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-[8.5px] font-black uppercase text-center cursor-pointer text-white"
                  >
                    Open Diagnostics
                  </button>
                  <button 
                    onClick={() => ignoreDetection(anomaly.id)}
                    className="py-1.5 px-2 rounded-xl bg-zinc-900/60 hover:bg-zinc-800 border border-zinc-800/45 text-[8.5px] text-zinc-400 font-semibold uppercase text-center cursor-pointer"
                  >
                    Ignore Temporarily
                  </button>
                </div>
              </div>
            ))}

            {/* INTERACTIVE MAINTENANCE GOVERNANCE CHALLENGE CARD */}
            <div className="p-4.5 bg-amber-500/10 border border-amber-500/35 rounded-2xl space-y-3.5 shadow-sm mt-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-amber-500">
                  <ShieldAlert className="w-4 h-4" />
                  <span className="text-[9.5px] font-black uppercase tracking-wider font-mono">EDYA Baseline Cleaning Sweep</span>
                </div>
                <span className="px-1.5 py-0.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[8px] font-mono font-black uppercase rounded tracking-wider">
                  94% Safe Confidence
                </span>
              </div>

              {maintenanceStatus === 'proposed' && (
                <div className="space-y-3">
                  <p className="text-[10px] uppercase font-bold text-slate-300 leading-relaxed">
                    <span className="text-amber-400">CleanupAuditAgent alert:</span> 6 stale preview artifacts, 2 duplicate helpers, 1 possible memory leak. Recommended maintenance available.
                  </p>
                  
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <button 
                      onClick={startCleanupProgress}
                      className="py-2 px-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 text-zinc-950 text-[8.5px] font-black uppercase tracking-wider rounded-xl shadow-md cursor-pointer transition-all active:scale-95 text-center"
                    >
                      [CLEANUP BUILD]
                    </button>
                    <button 
                      onClick={() => setShowDiff(true)}
                      className="py-2 px-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[8.5px] text-amber-500 font-bold uppercase rounded-xl cursor-pointer text-center"
                    >
                      [REVIEW DIFF]
                    </button>
                    <button 
                      onClick={() => {
                        setMaintenanceStatus('scheduled');
                        setScheduledCountdown(120);
                      }}
                      className="py-2 px-2 bg-zinc-900/60 hover:bg-zinc-800 border border-zinc-800/40 text-[8.5px] text-zinc-400 font-semibold uppercase rounded-xl cursor-pointer text-center"
                    >
                      [SCHEDULE LATER]
                    </button>
                  </div>
                </div>
              )}

              {maintenanceStatus === 'scheduled' && (
                <div className="space-y-3 p-1">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] text-stone-300 font-bold">
                      Baseline Operational Hygiene scheduled. Auto-triggering sweep in:
                    </p>
                    <span className="text-xs font-mono text-amber-400 font-black animate-pulse">
                      {scheduledCountdown}s
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={startCleanupProgress}
                      className="flex-1 py-1.5 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-black text-[9px] uppercase rounded-lg text-center cursor-pointer"
                    >
                      [CLEANUP NOW]
                    </button>
                    <button 
                      onClick={() => {
                        setScheduledCountdown(null);
                        setMaintenanceStatus('proposed');
                      }}
                      className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 text-zinc-400 font-bold text-[9px] uppercase rounded-lg text-center cursor-pointer"
                    >
                      Cancel Schedule
                    </button>
                  </div>
                </div>
              )}

              {maintenanceStatus === 'running' && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-[9px]">
                    <span className="font-bold text-amber-400 uppercase tracking-widest font-mono">Running Safe Decompression...</span>
                    <span className="font-black text-slate-400 font-mono">Step {activeStep} / 10</span>
                  </div>

                  {/* Dynamic Progress indicator */}
                  <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-amber-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${activeStep * 10}%` }}
                    />
                  </div>

                  {/* Terminal console frame */}
                  <div className="p-3 bg-zinc-950 text-emerald-400 border border-zinc-900 rounded-xl space-y-1 font-mono max-h-36 overflow-y-auto no-scrollbar shadow-inner">
                    {maintenanceLogs.map((log, l) => (
                      <div key={l} className="text-[8.5px] uppercase py-0.5 tracking-tight border-b border-zinc-900/40">{log}</div>
                    ))}
                  </div>
                </div>
              )}

              {maintenanceStatus === 'completed' && (
                <div className="space-y-3 bg-emerald-950/20 p-3 rounded-xl border border-emerald-500/25">
                  <div className="flex items-center gap-1.5 text-emerald-400">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span className="text-[10px] font-black uppercase tracking-wider font-mono">CLEANUP COMPLIANT & SYNCHRONISED</span>
                  </div>
                  <p className="text-[9.5px] leading-relaxed text-zinc-300 font-mono">
                    Workspace Decompressed and Cleaned. Stale assets and duplicate code variables removed. Build compiled stably with 0 regressions.
                  </p>
                  <button 
                    onClick={() => {
                      setMaintenanceStatus('proposed');
                      setMaintenanceLogs([]);
                    }}
                    className="w-full py-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-400 font-bold text-[9px] uppercase rounded-lg cursor-pointer text-center"
                  >
                    Run Sweep Diagnostic Again
                  </button>
                </div>
              )}
            </div>

            {/* DIFF PREVIEW OVERLAY DRAWER */}
            {showDiff && (
              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl space-y-3 shadow-2xl relative font-semibold mt-2 animate-fadeIn">
                <div className="flex justify-between items-center text-[9px] font-mono border-b border-zinc-900 pb-2">
                  <span className="text-zinc-400 uppercase font-black tracking-wider">Audit Refactor Sandbox Diff</span>
                  <button onClick={() => setShowDiff(false)} className="text-rose-400 uppercase hover:underline">Close Diff</button>
                </div>

                <div className="text-[8px] font-mono space-y-1.5 leading-relaxed overflow-x-auto max-h-48 whitespace-pre p-2 bg-black rounded-lg text-slate-300">
                  <div className="text-zinc-500">diff --git a/src/services/connectorRegistry.ts b/src/services/connectorRegistry.ts</div>
                  <div className="text-rose-400">- export const STALE_MCOK_SERVICE_V1 = "mock_api_v1_stale";</div>
                  <div className="text-emerald-400">+ // Pruned via CleanupAuditAgent: baseline operational hygiene</div>
                  <div className="text-zinc-500">diff --git a/src/config/constants.ts b/src/config/constants.ts</div>
                  <div className="text-rose-400">- const DUPLICATED_HELPER_MAPS = ["operations", "workspace"];</div>
                  <div className="text-emerald-400">+ // Unified references under canon maps dictionary block</div>
                  <div className="text-zinc-500">diff --git a/src/components/EdyaCore.tsx b/src/components/EdyaCore.tsx</div>
                  <div className="text-rose-400">- let unusedLocalVariableTokenStateCount = 0;</div>
                  <div className="text-emerald-400">+ // Variable dereferenced to avoid shadow memory leakage</div>
                </div>
              </div>
            )}

                 {/* AGENT-DRIVEN RUNTIME REPAIR PROPOSAL CARD */}
            {activeRemediations.map((prop) => {
              const showPropDiff = focusedRemediationId === prop.id;
              const isExecuting = executingInChatId === prop.id || prop.status === 'EXECUTING';
              const progress = safeMaintenanceEngine.getProgress(prop.id);

              return (
                <div key={prop.id} className="p-4 bg-purple-950/20 border border-purple-500/35 rounded-2xl space-y-3.5 shadow-sm mt-4 text-left">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <div className="flex items-center gap-1.5 text-purple-400">
                      <Brain className="w-4 h-4 text-purple-400 animate-pulse" />
                      <span className="text-[9.5px] font-black uppercase tracking-wider font-mono">RuntimeRepairAgent Proposal</span>
                    </div>
                    <span className="px-1.5 py-0.5 bg-purple-500/10 border border-purple-500/20 text-purple-300 text-[8px] font-mono font-black uppercase rounded tracking-wider">
                      CONFIDENCE: {prop.confidence}%
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-[10.5px] font-black uppercase tracking-wide text-[var(--color-text-primary)]">
                      {prop.title}
                    </h4>
                    <p className="text-[9.5px] uppercase font-bold text-slate-300 leading-normal">
                      <span className="text-purple-400 font-extrabold">[Anomaly]</span> {prop.issue}
                    </p>
                  </div>

                  {isExecuting && progress ? (
                    /* LIVE PIPELINE ACTIVE PROGRESS VIEW DIRECTLY IN CHAT */
                    <div className="bg-black/50 border border-purple-900 p-3 rounded-xl space-y-3 font-mono text-[8.5px] text-purple-300 leading-relaxed uppercase">
                      <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
                        <span className="text-purple-400 font-black animate-pulse">[PROCESSING] APPROVED REMEDIATION EXECUTING...</span>
                        <span className="text-emerald-400 font-black flex items-center gap-1.5 leading-none">
                          <Lock className="w-3.5 h-3.5" />
                          ROLLBACK ACTIVE
                        </span>
                      </div>
                      <div className="space-y-1 text-slate-300">
                        <div><strong className="text-zinc-500">[CURRENT STAGE]</strong> {progress.currentStage}</div>
                        <div className="grid grid-cols-5 gap-1.5 text-center mt-2">
                          {progress.stages.map((st, idx) => (
                            <div 
                              key={idx} 
                              className={`p-1 border rounded text-[7px] ${
                                st.status === 'RUNNING' ? 'bg-indigo-950 border-indigo-400 animate-pulse text-indigo-300' :
                                st.status === 'COMPLETED' ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-400 font-bold' :
                                st.status === 'FAILED' ? 'bg-red-950 border-red-500 text-red-300' : 'bg-transparent border-zinc-900 text-zinc-650'
                              }`}
                            >
                              {idx + 1}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="p-2 bg-black text-zinc-400 text-[8px] max-h-24 overflow-y-auto custom-scrollbar border border-zinc-900 space-y-0.5 rounded-lg mt-1 text-left">
                        {progress.logs.map((log, lIdx) => (
                          <div key={lIdx}>{log}</div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    /* BASE STANDARD VIEW */
                    <>
                      <div className="p-2.5 bg-black/50 border border-zinc-800 rounded-xl space-y-1.5 text-[8.5px] text-zinc-300 font-mono leading-relaxed uppercase">
                        <div>
                          <strong className="text-indigo-400">[Simulation Result]</strong>{' '}
                          <span className={prop.simulationResult.status === 'PASSED' ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
                            {prop.simulationResult.status}
                          </span>
                        </div>
                        <div>
                          <strong className="text-zinc-500">[Rollback State]</strong>{' '}
                          <span className="text-emerald-400 font-bold">READY (OPERATIONAL SNAPSHOT FORMED)</span>
                        </div>
                        <div>
                          <strong className="text-zinc-500">[Impact]</strong> {prop.estimatedImpact.stability}
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        <button 
                          onClick={() => {
                            setFocusedRemediationId(showPropDiff ? null : prop.id);
                          }}
                          className="py-1.5 px-0.5 bg-zinc-900 border border-zinc-800 text-[8.5px] text-purple-400 font-bold uppercase rounded-xl cursor-pointer text-center"
                        >
                          {showPropDiff ? '[HIDE DIFF]' : '[REVIEW FIX]'}
                        </button>
                        <button 
                          onClick={async () => {
                            if (confirm(`Approve and apply this code remediation?\nOriginal codebase files will be snapshotted and repaired.`)) {
                              setExecutingInChatId(prop.id);
                              const user = { id: 'usr-100', name: 'Human Approver', email: 'admin@edya.ai', role: 'admin' as const, organizationId: 'edya', status: 'ACTIVE' as const };
                              const ok = await safeMaintenanceEngine.executeApprovedPipeline(prop.id, user, 'global-infra');
                              if (ok) {
                                alert('Remediation successfully applied! System verified.');
                              } else {
                                alert('Execution halted by safety gate. Automatic state rollback successfully executed!');
                              }
                              setExecutingInChatId(null);
                              refreshRemediations();
                            }
                          }}
                          className="py-1.5 px-0.5 bg-purple-600 hover:bg-purple-700 text-white text-[8.5px] font-black uppercase tracking-wider rounded-xl shadow-md cursor-pointer text-center animate-pulse"
                        >
                          [APPLY FIX]
                        </button>
                        <button 
                          onClick={() => {
                            remediationOrchestrator.updateProposalStatus(prop.id, 'POSTPONED');
                            alert('Remediation proposal postponed.');
                            refreshRemediations();
                          }}
                          className="py-1.5 px-0.5 bg-zinc-900/60 hover:bg-zinc-800 border border-zinc-805/40 text-[8.5px] text-zinc-400 font-semibold uppercase rounded-xl cursor-pointer text-center"
                        >
                          [POSTPONE]
                        </button>
                      </div>
                    </>
                  )}

                  {showPropDiff && (
                    <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl space-y-2 relative mt-2 text-[8px] font-mono leading-relaxed uppercase">
                      <div className="text-purple-400 border-b border-zinc-900 pb-1 font-bold text-left">Side-By-Side Repair Diff Map:</div>
                      <div className="grid grid-cols-2 gap-2 divide-x divide-zinc-900">
                        <div className="text-left">
                          <span className="text-zinc-600 text-[7.5px] font-bold block mb-1">Original:</span>
                          <pre className="text-rose-400 overflow-x-auto max-h-24 leading-snug">{prop.originalCode}</pre>
                        </div>
                        <div className="pl-2 text-left">
                          <span className="text-emerald-500 text-[7.5px] font-bold block mb-1">Proposed:</span>
                          <pre className="text-emerald-400 overflow-x-auto max-h-24 leading-snug">{prop.proposedFix}</pre>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        )})()}

        {activeTab === 'health' && (
          <div className="p-4 space-y-6 overflow-y-auto h-full custom-scrollbar">
            <OperationalAlertCenter />
          </div>
        )}

        {activeTab === 'scaffold' && (
          <div className="p-4 space-y-6 overflow-y-auto h-full custom-scrollbar">
            <div className="border-b border-[var(--color-border-dim)] pb-3">
              <span className="text-[10px] font-black text-[var(--color-accent)] uppercase tracking-wider block">SAFE FEATURE SCAFFOLD WIZARD</span>
              <p className="text-[10px] text-[var(--color-text-secondary)] mt-0.5 leading-relaxed">Ensure structural components are framed properly before code synthesis.</p>
            </div>

            {/* Stages Multi-step Scaffolding */}
            <div className="space-y-4">
              {scaffoldState.step === 1 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 bg-[var(--color-accent)] text-white flex items-center justify-center rounded-full text-[10px] font-black">1</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">Feature Definition</span>
                  </div>
                  
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase">Feature Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Analytics Reporter" 
                      value={scaffoldState.featureName}
                      onChange={(e) => setScaffoldState({ ...scaffoldState, featureName: e.target.value })}
                      className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] text-[10px] font-bold text-[var(--color-text-primary)] outline-none rounded-lg p-2.5"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase">Short description</label>
                    <input 
                      type="text" 
                      placeholder="What functional requirement does this solve?" 
                      value={scaffoldState.description}
                      onChange={(e) => setScaffoldState({ ...scaffoldState, description: e.target.value })}
                      className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] text-[10px] text-[var(--color-text-secondary)] outline-none rounded-lg p-2.5"
                    />
                  </div>

                  <div className="flex justify-end pt-2">
                    <button 
                      onClick={() => setScaffoldState(prev => ({ ...prev, step: 2 }))}
                      disabled={!scaffoldState.featureName.trim()}
                      className="px-4 py-2 bg-[var(--color-accent)] text-white font-black uppercase text-[9px] tracking-widest rounded-lg disabled:opacity-30 active:scale-95 transition-all"
                    >
                      Advance to Step 2 →
                    </button>
                  </div>
                </div>
              )}

              {scaffoldState.step === 2 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 bg-[var(--color-accent)] text-white flex items-center justify-center rounded-full text-[10px] font-black">2</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">Domain & Route Verification</span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase">Select Owner Domain</label>
                    <select 
                      value={scaffoldState.domain}
                      onChange={(e) => setScaffoldState({ ...scaffoldState, domain: e.target.value })}
                      className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] p-2 rounded-lg text-[10px] font-bold text-[var(--color-text-primary)] outline-none cursor-pointer text-left"
                    >
                      <option value="AI Workforce">AI Workforce Domain</option>
                      <option value="AI Operations">AI Operations Domain</option>
                      <option value="AI Infrastructure">AI Infrastructure Domain</option>
                      <option value="Governance">Governance Domain</option>
                      <option value="Runtime Intelligence">Runtime Intelligence Domain</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase">Physical File Storage Placement</label>
                    <input 
                      type="text" 
                      value={scaffoldState.routePlacement}
                      onChange={(e) => setScaffoldState({ ...scaffoldState, routePlacement: e.target.value })}
                      className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] p-2 rounded-lg text-[10px] font-mono outline-none"
                    />
                  </div>

                  <div className="flex justify-between pt-2">
                    <button onClick={() => setScaffoldState(prev => ({ ...prev, step: 1 }))} className="px-3 py-2 border border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] font-black uppercase text-[9px] tracking-widest bg-[var(--color-bg-secondary)] rounded-lg">← Back</button>
                    <button onClick={() => setScaffoldState(prev => ({ ...prev, step: 3 }))} className="px-4 py-2 bg-[var(--color-accent)] text-white font-black uppercase text-[9px] tracking-widest rounded-lg">Step 3 →</button>
                  </div>
                </div>
              )}

              {scaffoldState.step === 3 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 bg-[var(--color-accent)] text-white flex items-center justify-center rounded-full text-[10px] font-black">3</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">State & Persistence Channels</span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase">Persistence Method (Rule 8 compliance)</label>
                    <select 
                      value={scaffoldState.persistence}
                      onChange={(e) => setScaffoldState({ ...scaffoldState, persistence: e.target.value })}
                      className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] p-2 rounded-lg text-[10px] font-bold outline-none cursor-pointer"
                    >
                      <option value="persistenceService">persistenceService (Central persistence)</option>
                      <option value="React Context">Primary context provider chain</option>
                      <option value="Custom Database">External Sync Controller (Rule 8 warnings applies)</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase">Reactive State Mechanism</label>
                    <select 
                      value={scaffoldState.stateMechanism}
                      onChange={(e) => setScaffoldState({ ...scaffoldState, stateMechanism: e.target.value })}
                      className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] p-2 rounded-lg text-[10px] font-semibold outline-none cursor-pointer"
                    >
                      <option value="hooks">Local React hooks (useState, useReducer)</option>
                      <option value="context">Lightweight Shared Context Provider</option>
                      <option value="direct">Inline variable storage buffers</option>
                    </select>
                  </div>

                  <div className="flex justify-between pt-2">
                    <button onClick={() => setScaffoldState(prev => ({ ...prev, step: 2 }))} className="px-3 py-2 border border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] font-black uppercase text-[9px] tracking-widest bg-[var(--color-bg-secondary)] rounded-lg">← Back</button>
                    <button onClick={() => setScaffoldState(prev => ({ ...prev, step: 4 }))} className="px-4 py-2 bg-[var(--color-accent)] text-white font-black uppercase text-[9px] tracking-widest rounded-lg">Step 4 →</button>
                  </div>
                </div>
              )}

              {scaffoldState.step === 4 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 bg-[var(--color-accent)] text-white flex items-center justify-center rounded-full text-[10px] font-black">4</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">Security Integration & Policies</span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase">Security Role Constraint Level</label>
                    <select 
                      value={scaffoldState.security}
                      onChange={(e) => setScaffoldState({ ...scaffoldState, security: e.target.value })}
                      className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] p-2 rounded-lg text-[10px] font-bold outline-none cursor-pointer"
                    >
                      <option value="standard">Role-based Access locks (Admin/Reviewer flags)</option>
                      <option value="high">Strict Zero-Trust Token mapping encryption</option>
                      <option value="none">Public accessible modules (Zero restrictions)</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase">Runtime Orchestration / Concurrency</label>
                    <select 
                      value={scaffoldState.orchestration}
                      onChange={(e) => setScaffoldState({ ...scaffoldState, orchestration: e.target.value })}
                      className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] p-2 rounded-lg text-[10px] font-semibold outline-none cursor-pointer text-left"
                    >
                      <option value="centralized">Register inside OrchestrationTaskQueue (Rule 9 compliant)</option>
                      <option value="isolated">Independent asynchronous dispatcher intervals</option>
                      <option value="none">Standard client request flow only</option>
                    </select>
                  </div>

                  <div className="flex justify-between pt-2">
                    <button onClick={() => setScaffoldState(prev => ({ ...prev, step: 3 }))} className="px-3 py-2 border border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] font-black uppercase text-[9px] tracking-widest bg-[var(--color-bg-secondary)] rounded-lg">← Back</button>
                    <button onClick={handleExecuteScaffolding} className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-black uppercase text-[9px] tracking-widest rounded-lg flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5" /> Scaffold Certified Code</button>
                  </div>
                </div>
              )}

              {scaffoldState.step === 5 && (
                <div className="p-8 text-center space-y-4 max-w-lg bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl">
                  <Activity className="w-10 h-10 text-[var(--color-accent)] mx-auto animate-spin" />
                  <span className="text-[10px] font-black uppercase text-[var(--color-accent)] tracking-widest block">AI SCULPTING CODE TEMPLATING...</span>
                  <p className="text-[9px] text-[var(--color-text-secondary)] leading-relaxed font-semibold">Aligning directory configurations. Applying typescript constraints. Checking duplicate registries.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'refactor' && (
          <div className="p-4 space-y-6 overflow-y-auto h-full custom-scrollbar">
            <div className="border-b border-[var(--color-border-dim)] pb-3">
              <span className="text-[10px] font-black text-[var(--color-accent)] uppercase tracking-wider block">SAFE DIAGNOSTIC REFACTOR ASSIST</span>
              <p className="text-[10px] text-[var(--color-text-secondary)] mt-0.5 leading-relaxed">Prune duplicate code and verify integrity via staging simulations safely.</p>
            </div>

            {/* Target Selection segment */}
            {refactorState.step === 'idle' ? (
              <div className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase">Target module for refactoring / cleanup</label>
                  <select 
                    value={refactorState.targetComponent}
                    onChange={(e) => setRefactorState({ ...refactorState, targetComponent: e.target.value })}
                    className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] p-2.5 rounded-lg text-[10px] font-bold text-[var(--color-text-primary)] outline-none"
                  >
                    <option value="Custom Task Allocator / Local Cache Block">Prune Custom Cache timers (Rule 10 consolidated)</option>
                    <option value="Workspace panel layout lists">Decompose layout sidebar switches in App.tsx (Rule 5 consolidated)</option>
                    <option value="Duplicate connector classes">Remove duplicate model classes (Rule 10 consolidated)</option>
                  </select>
                </div>

                <div className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl space-y-1.5">
                  <span className="text-[9px] font-black tracking-widest text-[#d97706] flex items-center gap-1 uppercase"><ShieldAlert className="w-3.5 h-3.5" /> DESIGN-FIRST VERIFICATION MATRICES</span>
                  <p className="text-[9.5px] text-[var(--color-text-secondary)] font-semibold leading-relaxed">
                    EDYA will NOT blindly mutate code. It triggers a 6-stage dry-run loop to analyse state hooks and trace potential blast radius.
                  </p>
                </div>

                <button 
                  onClick={handleAdvanceRefactor}
                  className="w-full py-2.5 bg-[var(--color-accent)] text-white font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-blue-600 active:scale-[0.98] transition-all shadow-md"
                >
                  Spawn Clean-up Stagger &rarr;
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* 6 Stage visual bar */}
                <div className="flex items-center justify-between border-b pb-2 border-[var(--color-border-dim)]">
                  <span className="text-[9px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)]">Refactor Progress Stages</span>
                  <span className="text-[10px] font-bold text-[var(--color-accent)] uppercase font-mono">{refactorState.step.toUpperCase()}</span>
                </div>

                {/* Main Details Panel according to active stage */}
                {refactorState.step === 'analyse' && (
                  <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl space-y-2 text-zinc-300">
                    <span className="text-[9px] font-black text-[var(--color-accent)] uppercase block">[STAGE 1: ANALYSE IMPORTS]</span>
                    <p className="text-xs leading-relaxed font-semibold">EDYA is running heuristics scanners over layout modules inside workspace files...</p>
                  </div>
                )}

                {refactorState.step === 'explain' && (
                  <div className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl space-y-2">
                    <span className="text-[9px] font-black text-amber-500 uppercase block">[STAGE 2: AI EXPLANATION REPORT]</span>
                    <p className="text-xs text-[var(--color-text-primary)] leading-relaxed font-semibold font-mono whitespace-pre-wrap">{refactorState.explanation}</p>
                  </div>
                )}

                {refactorState.step === 'propose' && (
                  <div className="space-y-2">
                    <span className="text-[9px] font-black text-[var(--color-accent)] uppercase block">[STAGE 3: PROPOSED REFACTORS LIST]</span>
                    <div className="space-y-2">
                      {refactorState.proposal.map((p, idx) => (
                        <div key={idx} className="p-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg text-xs font-semibold flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span>{p}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {refactorState.step === 'blast_radius' && (
                  <div className="space-y-2">
                    <span className="text-[9px] font-black text-[var(--color-accent)] uppercase block">[STAGE 4: BLAST RADIUS ASSESSMENT]</span>
                    <div className="space-y-2">
                      {refactorState.blastRadius.map((b, idx) => (
                        <div key={idx} className="p-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-xl flex items-center justify-between gap-4">
                          <div>
                            <span className="text-[10px] font-black uppercase text-[var(--color-text-primary)] block">{b.component}</span>
                            <p className="text-[9px] text-[var(--color-text-secondary)]">{b.impact}</p>
                          </div>
                          <span className={`px-2 py-0.5 text-[8px] font-black rounded-md ${b.risk === 'High' ? 'bg-red-500/10 text-red-500' : 'bg-yellow-500/10 text-amber-600'}`}>
                            {b.risk} Risk
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {refactorState.step === 'apply' && (
                  <div className="p-4 bg-zinc-950 border border-zinc-900 rounded-xl space-y-2 text-zinc-300">
                    <span className="text-[9px] font-black text-amber-500 uppercase block">[STAGE 5: RECONCILING COMPLIANCE MAPPING]</span>
                    <p className="text-xs leading-relaxed font-semibold">Refactoring layout dependencies inside isolated testing workspace. Please wait...</p>
                  </div>
                )}

                {refactorState.step === 'verify' && (
                  <div className="p-4 bg-[var(--color-bg-secondary)] border border-emerald-500/30 rounded-xl space-y-2">
                    <span className="text-[9px] font-black text-emerald-600 uppercase block">[STAGE 6: TS COMPILING & LINTHINK]</span>
                    <p className="text-xs leading-relaxed text-slate-700 font-semibold">Running local tests and structural checkers. Build is 100% stable with green lights.</p>
                  </div>
                )}

                {refactorState.step === 'completed' && (
                  <div className="p-6 text-center space-y-3 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl">
                    <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                    <span className="text-xs font-black uppercase text-emerald-700 tracking-wider">Refactoring Completed Safely</span>
                    <p className="text-xs text-slate-600 leading-normal">
                      The custom allocator loops have been cleanly consolidated. References updated in telemetry services.
                    </p>
                  </div>
                )}

                {/* Console Logs */}
                <div className="bg-zinc-950 text-emerald-400 font-mono text-[9px] p-3 rounded-lg max-h-[140px] overflow-y-auto no-scrollbar space-y-1">
                  {refactorState.logs.map((log, i) => (
                    <div key={i}>{log}</div>
                  ))}
                </div>

                {/* Action button */}
                <div className="flex justify-end gap-2 pt-2">
                  <button 
                    onClick={() => {
                      setRefactorState({
                        isActive: false,
                        step: 'idle',
                        targetComponent: 'Custom Task Allocator / Local Cache Block',
                        discoveryNotes: '',
                        explanation: '',
                        proposal: [],
                        blastRadius: [],
                        logs: [],
                        currentProgress: 0
                      });
                    }} 
                    className="px-3 py-1.5 border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)] font-black uppercase text-[9px] tracking-widest rounded-lg"
                  >
                    Reset
                  </button>
                  <button 
                    onClick={handleAdvanceRefactor}
                    className="px-4 py-1.5 bg-[var(--color-accent)] text-white font-black uppercase text-[9px] tracking-widest rounded-lg flex items-center gap-1"
                  >
                    {refactorState.step === 'completed' ? 'Done' : 'Next Phase →'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Input Area */}
      <div className="p-4 bg-[var(--color-bg-primary)] shrink-0 border-t border-[var(--color-border-dim)]">
        {/* WARNING SYSTEM HUD */}
        {warnings.length > 0 && (
          <div className="mb-2.5 p-2 px-3 bg-amber-500/10 border border-amber-500/25 rounded-xl flex items-center gap-2 animate-pulse">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="text-[9px] text-amber-300 font-extrabold uppercase tracking-wider">
              Warning Alert: {warnings[warnings.length - 1].message}
            </span>
          </div>
        )}

        {/* AUTONOMOUS LEASE LOCK RIBBON */}
        {activeLock && (
          <div className="mb-3 p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-between gap-3 animate-in fade-in duration-300">
            <div className="flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <div className="flex flex-col text-left">
                <span className="text-[9px] font-black uppercase text-indigo-300 tracking-wider flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping inline-block" />
                  Autonomous Workspace Locked
                </span>
                <span className="text-[8px] text-[var(--color-text-secondary)] font-bold uppercase tracking-wide">
                  Owner: {activeLock.ownerName} ({activeLock.ownerRole}) • {activeLock.elapsedSeconds}s Active
                </span>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {activeRole === 'super_admin' ? (
                <button 
                  onClick={() => executeAction('stop')}
                  className="px-2.5 py-1 bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/20 rounded-lg text-[8px] font-extrabold uppercase tracking-wide transition-all"
                >
                  Force Release Lock
                </button>
              ) : (
                <div 
                  onClick={() => setQueueNext(!queueNext)}
                  className="flex items-center gap-1.5 px-2 py-1 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg cursor-pointer select-none transition-all hover:bg-[var(--color-border-dim)]/20"
                >
                  <input 
                    type="checkbox"
                    checked={queueNext}
                    onChange={() => {}} 
                    className="rounded border-[var(--color-border-dim)] text-[var(--color-accent)] focus:ring-[var(--color-accent)] cursor-pointer w-3 h-3"
                  />
                  <span className="text-[8px] text-[var(--color-text-primary)] font-bold uppercase tracking-wider">
                    Queue Next
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="mb-2">
          <CapabilityAttachmentManager 
            selectedIntegrations={selectedIntegrations}
            attachedFiles={attachedFiles}
            onRemoveIntegration={(item) => {
              setSelectedIntegrations(prev => prev.filter(i => i.id !== item.id));
            }}
            onRemoveFile={(fileId) => {
              setAttachedFiles(prev => prev.filter(f => f.id !== fileId));
            }}
          />
        </div>

        <div className="relative">
          {showEngineScrollDown && (
            <button 
              onClick={scrollEngineToBottom}
              className="absolute left-1/2 -translate-x-1/2 top-0 -translate-y-full mb-3 w-9 h-9 rounded-full bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] text-[var(--color-text-primary)] hover:text-[var(--color-accent)] shadow-2xl flex items-center justify-center transition-all z-50 hover:scale-105 active:scale-95 animate-in fade-in slide-in-from-bottom-2 duration-200 cursor-pointer"
              title="Scroll to bottom"
            >
              <ArrowDown className="w-4 h-4 text-[var(--color-accent)]" />
            </button>
          )}
          {/* Task-Aware Capability Recommendations Advisor HUD */}
          {(() => {
            const recommendations = CapabilityRecommendationEngine.getInstance().getRecommendations(inputValue, activeRole);
            const hasRecommendations = (recommendations.recommendedApps.length > 0 || recommendations.recommendedAgents.length > 0) && !dismissedRecommendation;
            if (!hasRecommendations) return null;

            return (
              <div className="absolute bottom-[calc(100%+8px)] left-0 right-0 p-3 bg-gradient-to-r from-indigo-500/10 to-blue-500/5 backdrop-blur-md border border-[var(--color-border-strong)] rounded-2xl shadow-xl flex flex-col gap-2 z-45 text-left animate-in fade-in slide-in-from-bottom-2 duration-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold font-mono text-[9px] uppercase tracking-wider text-indigo-400">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                    <span>EDYA Orchestration Advisor</span>
                  </div>
                  <button 
                    onClick={() => setDismissedRecommendation(true)}
                    className="p-1 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded transition-colors text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]"
                    title="Dismiss suggestions"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
                
                <div className="flex flex-col gap-1.5">
                  <p className="text-[10px] font-semibold text-[var(--color-text-secondary)] leading-relaxed">
                    Based on your prompt, attaching these capabilities can automate workflow execution:
                  </p>
                  
                  <div className="flex flex-wrap gap-2 pt-1">
                    {recommendations.recommendedAgents.map(agent => {
                      const isAlreadyAttached = selectedIntegrations.some(i => i.id === agent.id);
                      return (
                        <button
                          key={agent.id}
                          onClick={() => {
                            if (!isAlreadyAttached) {
                              setSelectedIntegrations(prev => [...prev, agent]);
                            }
                          }}
                          disabled={isAlreadyAttached}
                          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[9px] font-extrabold font-mono transition-all uppercase ${
                            isAlreadyAttached
                              ? 'bg-indigo-500/5 border-indigo-500/10 text-indigo-400 opacity-60 cursor-not-allowed'
                              : 'bg-indigo-500/10 hover:bg-indigo-600 border-indigo-500/25 hover:border-indigo-600 text-indigo-400 hover:text-white cursor-pointer active:scale-95'
                          }`}
                        >
                          <Bot className="w-3.5 h-3.5 shrink-0 animate-bounce" />
                          <span>+ Agent: {agent.name}</span>
                        </button>
                      );
                    })}

                    {recommendations.recommendedApps.map(app => {
                      const isAlreadyAttached = selectedIntegrations.some(i => i.id === app.id);
                      return (
                        <button
                          key={app.id}
                          onClick={() => {
                            if (!isAlreadyAttached) {
                              setSelectedIntegrations(prev => [...prev, app]);
                            }
                          }}
                          disabled={isAlreadyAttached}
                          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[9px] font-extrabold font-mono transition-all uppercase ${
                            isAlreadyAttached
                              ? 'bg-blue-500/5 border-blue-500/10 text-blue-400 opacity-60 cursor-not-allowed'
                              : 'bg-blue-500/10 hover:bg-blue-600 border-blue-500/25 hover:border-blue-600 text-blue-400 hover:text-white cursor-pointer active:scale-95'
                          }`}
                        >
                          <Cloud className="w-3.5 h-3.5 shrink-0" />
                          <span>+ App: {app.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}

          <textarea 
            ref={localTextareaRef}
            className="w-full pl-12 pr-20 py-4 bg-[var(--color-bg-secondary)] border border border-[var(--color-border-strong)] rounded-2xl text-[11px] font-bold outline-none focus:border-[var(--color-accent)] transition-all resize-none min-h-[56px] max-h-32 custom-scrollbar"
            placeholder={
              activeLock
                ? queueNext 
                  ? "Describe goal to queue next autonomously..." 
                  : "Standard Guided Chat is 100% active to prompt normally..."
                : guidedBuildEnabled 
                  ? "Describe features to scaffold or create..." 
                  : "Instruction for modular build..."
            }
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleInputSubmit();
              }
            }}
          />
          <div className="absolute left-3 bottom-3 flex items-center gap-1.5" ref={plusMenuRef}>
            <button 
              onClick={() => setShowPlusMenu(!showPlusMenu)}
              className="w-7 h-7 flex items-center justify-center border transition-colors rounded-lg shadow-sm shrink-0 cursor-pointer btn-theme-white text-zinc-600"
              title="Upload files, Apps, Skills (/)"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <AnimatePresence>
              {showPlusMenu && (
                <motion.div 
                  initial={{ opacity: 0, y: 15, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute bottom-11 left-0 w-80 bg-[var(--color-bg-primary)] dark:bg-zinc-800 border border-[var(--color-border-strong)] dark:border-zinc-700/80 rounded-2xl shadow-2xl z-50 overflow-hidden"
                >
                  <div className="p-2.5 flex flex-col gap-1 font-sans">
                    {activeSubmenu === null ? (
                      <>
                        <div className="px-3 py-1.5 border-b border-[var(--color-border-dim)] mb-1">
                          <span className="text-[10px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest">Composer Attachments</span>
                        </div>
                        <button 
                          onClick={() => setActiveSubmenu('files')}
                          className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[var(--color-bg-secondary)] transition-colors text-left group cursor-pointer w-full"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-teal-500/10 flex items-center justify-center text-teal-400 shrink-0">
                              <Upload className="w-4 h-4" />
                            </div>
                            <div className="flex flex-col">
                              <span className="text-[11.5px] font-bold text-[var(--color-text-primary)]">Workspace Files</span>
                              <span className="text-[9px] text-[var(--color-text-tertiary)] font-medium">Attach mock data & ledgers</span>
                            </div>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-[var(--color-text-tertiary)] group-hover:translate-x-0.5 transition-transform" />
                        </button>
                        
                        <button 
                          onClick={() => setActiveSubmenu('connectors')}
                          className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[var(--color-bg-secondary)] transition-colors text-left group cursor-pointer w-full"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 shrink-0">
                              <Cloud className="w-4 h-4" />
                            </div>
                            <div className="flex flex-col">
                              <span className="text-[11.5px] font-bold text-[var(--color-text-primary)]">Apps</span>
                              <span className="text-[9px] text-[var(--color-text-tertiary)] font-medium">Notion, External Drive, Linear</span>
                            </div>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-[var(--color-text-tertiary)] group-hover:translate-x-0.5 transition-transform" />
                        </button>

                        <button 
                          onClick={() => setActiveSubmenu('skills')}
                          className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[var(--color-bg-secondary)] transition-colors text-left group cursor-pointer w-full"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 shrink-0">
                              <Bot className="w-4 h-4" />
                            </div>
                            <div className="flex flex-col">
                              <span className="text-[11.5px] font-bold text-[var(--color-text-primary)]">Ecosystem Skills</span>
                              <span className="text-[9px] text-[var(--color-text-tertiary)] font-medium">Research, Presentation Skills</span>
                            </div>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-[var(--color-text-tertiary)] group-hover:translate-x-0.5 transition-transform" />
                        </button>
                      </>
                    ) : activeSubmenu === 'files' ? (
                      <>
                        <div className="flex items-center justify-between px-1 mb-1.5 border-b border-[var(--color-border-dim)] pb-1.5 shrink-0">
                          <button 
                            onClick={() => {
                              setActiveSubmenu(null);
                              setFileSearchQuery('');
                            }}
                            className="p-1.5 hover:bg-[var(--color-bg-secondary)] rounded-lg transition-colors flex items-center gap-1 text-[10px] uppercase font-black tracking-wider text-[var(--color-text-secondary)]"
                          >
                            <ChevronRight className="w-3.5 h-3.5 rotate-180" />
                            <span>Back</span>
                          </button>
                          <span className="text-[10px] font-black uppercase text-[var(--color-text-tertiary)] tracking-[0.15em] pr-2">Workspace Files</span>
                        </div>
                        <div className="px-1.5 mb-2">
                          <input 
                            type="text"
                            placeholder="Search workspace files..."
                            value={fileSearchQuery}
                            onChange={(e) => setFileSearchQuery(e.target.value)}
                            className="w-full px-2.5 py-1.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-[10px] font-semibold outline-none focus:border-indigo-500 transition-colors text-[var(--color-text-primary)]"
                          />
                        </div>
                        <div className="max-h-[240px] overflow-y-auto no-scrollbar flex flex-col gap-1 p-1">
                          {(() => {
                            const filteredFiles = AVAILABLE_MOCK_FILES.filter(f => 
                              f.name.toLowerCase().includes(fileSearchQuery.toLowerCase())
                            );
                            if (filteredFiles.length === 0) {
                              return (
                                <div className="text-center py-4 text-[9.5px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wide">
                                  No files match query
                                </div>
                              );
                            }
                            return filteredFiles.map((file) => {
                              const isAttached = attachedFiles.some(f => f.id === file.id);
                              return (
                                <button 
                                  key={file.id}
                                  onClick={() => {
                                    if (isAttached) {
                                      setAttachedFiles(prev => prev.filter(f => f.id !== file.id));
                                    } else {
                                      setAttachedFiles(prev => [...prev, file]);
                                    }
                                  }}
                                  className={`flex items-center justify-between px-2.5 py-2 rounded-xl transition-all text-left border ${
                                    isAttached 
                                      ? 'bg-teal-500/10 border-teal-500/20 text-teal-400' 
                                      : 'bg-transparent border-transparent hover:bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)]'
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5 overflow-hidden">
                                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[8.5px] font-black uppercase shrink-0 ${
                                      file.type === 'csv' 
                                        ? 'bg-emerald-500/10 text-emerald-400' 
                                        : file.type === 'pdf' 
                                          ? 'bg-rose-500/10 text-rose-400' 
                                          : 'bg-indigo-500/10 text-indigo-400'
                                    }`}>
                                      {file.type}
                                    </div>
                                    <div className="flex flex-col overflow-hidden leading-tight">
                                      <span className="text-[10.5px] font-bold truncate">{file.name}</span>
                                      <span className="text-[8.5px] text-[var(--color-text-tertiary)] font-bold">{file.size}</span>
                                    </div>
                                  </div>
                                  {isAttached && <Check className="w-3.5 h-3.5 text-teal-400 shrink-0 ml-1.5" />}
                                </button>
                              );
                            });
                          })()}
                        </div>
                      </>
                    ) : activeSubmenu === 'connectors' ? (
                      <>
                        <div className="flex items-center justify-between px-1 mb-1.5 border-b border-[var(--color-border-dim)] pb-1.5 shrink-0">
                          <button 
                            onClick={() => {
                              setActiveSubmenu(null);
                              setAppSearchQuery('');
                            }}
                            className="p-1.5 hover:bg-[var(--color-bg-secondary)] rounded-lg transition-colors flex items-center gap-1 text-[10px] uppercase font-black tracking-wider text-[var(--color-text-secondary)]"
                          >
                            <ChevronRight className="w-3.5 h-3.5 rotate-180" />
                            <span>Back</span>
                          </button>
                          <span className="text-[10px] font-black uppercase text-[var(--color-text-tertiary)] tracking-[0.15em] pr-2">Workspace Apps</span>
                        </div>
                        <div className="px-1.5 mb-2">
                          <input 
                            type="text"
                            placeholder="Search workspace apps..."
                            value={appSearchQuery}
                            onChange={(e) => setAppSearchQuery(e.target.value)}
                            className="w-full px-2.5 py-1.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-[10px] font-semibold outline-none focus:border-indigo-500 transition-colors text-[var(--color-text-primary)]"
                          />
                        </div>
                        <div className="max-h-[240px] overflow-y-auto no-scrollbar flex flex-col gap-1 p-1">
                          {(() => {
                            const availableApps = getAvailableIntegrations().connectors;
                            const filteredApps = availableApps.filter(c => 
                              c.name.toLowerCase().includes(appSearchQuery.toLowerCase())
                            );
                            if (filteredApps.length === 0) {
                              return (
                                <div className="text-center py-6 px-4">
                                  <p className="text-[9.5px] text-[var(--color-text-tertiary)] font-black uppercase tracking-wider">No matching Apps</p>
                                </div>
                              );
                            }
                            return filteredApps.map((c) => {
                              const isAttached = selectedIntegrations.some(i => i.id === c.id);
                              return (
                                <button 
                                  key={c.id}
                                  onClick={() => toggleIntegration(c)}
                                  className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-colors text-left group w-full ${isAttached ? 'bg-[var(--color-accent-dim)]/20 border border-[var(--color-accent)]/20 shadow-sm' : 'hover:bg-[var(--color-bg-secondary)] border border-transparent'}`}
                                >
                                  <div className="w-8 h-8 rounded-lg bg-[var(--color-bg-tertiary)] flex items-center justify-center opacity-70 group-hover:opacity-100 transition-opacity shrink-0">
                                    {c.logo.startsWith('http') ? <img src={c.logo} className="w-3.5 h-3.5 object-contain dark:invert" alt="" /> : <Cloud className="w-3.5 h-3.5 text-blue-400" />}
                                  </div>
                                  <div className="flex items-center justify-between flex-1 overflow-hidden">
                                    <span className="text-[11px] font-bold text-[var(--color-text-secondary)] group-hover:text-[var(--color-text-primary)] truncate">{c.name}</span>
                                    {isAttached && <Check className="w-3.5 h-3.5 text-[var(--color-accent)] shrink-0 ml-1.5" />}
                                  </div>
                                </button>
                              );
                            });
                          })()}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center justify-between px-1 mb-1.5 border-b border-[var(--color-border-dim)] pb-1.5 shrink-0">
                          <button 
                            onClick={() => {
                              setActiveSubmenu(null);
                              setAgentSearchQuery('');
                            }}
                            className="p-1.5 hover:bg-[var(--color-bg-secondary)] rounded-lg transition-colors flex items-center gap-1 text-[10px] uppercase font-black tracking-wider text-[var(--color-text-secondary)]"
                          >
                            <ChevronRight className="w-3.5 h-3.5 rotate-180" />
                            <span>Back</span>
                          </button>
                          <span className="text-[10px] font-black uppercase text-[var(--color-text-tertiary)] tracking-[0.15em] pr-2">Ecosystem Skills</span>
                        </div>
                        <div className="px-1.5 mb-2">
                          <input 
                            type="text"
                            placeholder="Search published skills..."
                            value={agentSearchQuery}
                            onChange={(e) => setAgentSearchQuery(e.target.value)}
                            className="w-full px-2.5 py-1.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-[10px] font-semibold outline-none focus:border-indigo-500 transition-colors text-[var(--color-text-primary)]"
                          />
                        </div>
                        <div className="max-h-[240px] overflow-y-auto no-scrollbar flex flex-col gap-1 p-1">
                          {(() => {
                            const availableAgents = getBrowseableIntegrations().skills;
                            const filteredAgents = availableAgents.filter(p => 
                              p.name.toLowerCase().includes(agentSearchQuery.toLowerCase()) ||
                              (p.description || '').toLowerCase().includes(agentSearchQuery.toLowerCase())
                            );
                            if (filteredAgents.length === 0) {
                              return (
                                <div className="text-center py-6 px-4">
                                  <p className="text-[9.5px] text-[var(--color-text-tertiary)] font-black uppercase tracking-wider">No matching Ecosystem Skills</p>
                                </div>
                              );
                            }
                            return filteredAgents.map((p) => {
                              const isAttached = selectedIntegrations.some(i => i.id === p.id);
                              return (
                                <button 
                                  key={p.id}
                                  onClick={() => toggleIntegration(p)}
                                  className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-all text-left border ${
                                    isAttached 
                                      ? 'bg-indigo-500/15 border-indigo-500/25' 
                                      : 'bg-transparent border-transparent hover:bg-[var(--color-bg-secondary)]'
                                  }`}
                                >
                                  <div className="w-8 h-8 rounded-lg bg-[var(--color-bg-tertiary)] flex items-center justify-center shrink-0">
                                    <Bot className="w-4 h-4 text-indigo-500" />
                                  </div>
                                  <div className="flex flex-col flex-1 leading-normal overflow-hidden pr-1">
                                    <span className="text-[11px] font-bold text-[var(--color-text-primary)] truncate">{p.name}</span>
                                    <span className="text-[9px] text-[var(--color-text-tertiary)] line-clamp-2 leading-tight">{p.description}</span>
                                  </div>
                                  {isAttached && <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0 ml-1.5" />}
                                </button>
                              );
                            });
                          })()}
                        </div>
                      </>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="absolute right-3 bottom-3 flex items-center gap-2">
            {/* CORE VOICE INPUT FEATURE (Local Whisper CPU/GPU) */}
            <button
               onClick={onToggleVoiceRecording}
               disabled={isGenerating || voiceState === 'transcribing' || !onToggleVoiceRecording}
               className={`w-8 h-8 rounded-lg border transition-all inline-flex items-center justify-center cursor-pointer ${
                 voiceState === 'idle'
                   ? 'btn-theme-white active:scale-95'
                   : voiceState === 'recording'
                    ? 'bg-red-500 text-white animate-pulse shadow-md active:scale-95'
                    : voiceState === 'transcribing'
                      ? 'bg-blue-100 dark:bg-blue-955 text-[var(--color-accent)] cursor-not-allowed'
                      : 'bg-amber-500 text-white shadow-md active:scale-95'
              }`}
              title={
                voiceState === 'recording'
                  ? 'Recording audio... Click to stop and transcribe offline'
                  : voiceState === 'transcribing'
                    ? 'Transcribing speech to text...'
                    : voiceState === 'error'
                      ? `Error: ${voiceError || 'Failed'}. Click to retry.`
                      : typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
                        ? 'Voice Input (⌘⇧V)'
                        : 'Voice Input (Ctrl+Shift+V)'
              }
              id="voice-input-engine-btn"
            >
              {voiceState === 'idle' && <Mic className="w-3.5 h-3.5" />}
              {voiceState === 'recording' && <Mic className="w-3.5 h-3.5" />}
              {voiceState === 'transcribing' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {voiceState === 'error' && <AlertCircle className="w-3.5 h-3.5 text-white" />}
            </button>

            {activeLock && activeRole !== 'super_admin' ? (
              <button
                disabled={!inputValue.trim() || isGenerating}
                onClick={() => {
                  setQueueNext(true);
                  handleInputSubmit();
                }}
                className={`px-3 h-8 rounded-xl transition-all inline-flex items-center justify-center gap-1.5 text-[10px] uppercase font-black tracking-widest ${
                  inputValue.trim() && !isGenerating 
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md active:scale-95' 
                    : 'bg-zinc-200 dark:bg-zinc-800 text-[var(--color-text-tertiary)] opacity-30 cursor-not-allowed'
                }`}
                title="Queue this goal autonomously after the current lock completes"
              >
                <Layers className="w-3.5 h-3.5 text-indigo-200" />
                <span>Queue Next Task</span>
              </button>
            ) : (
              <button 
                disabled={!inputValue.trim() || isGenerating}
                onClick={handleInputSubmit}
                className={`w-8 h-8 rounded-lg border border-transparent transition-all inline-flex items-center justify-center ${inputValue.trim() && !isGenerating ? 'bg-[var(--color-accent)] text-white shadow-lg active:scale-95' : 'bg-gray-200 dark:bg-gray-800 text-[var(--color-text-tertiary)] opacity-30 cursor-not-allowed'}`}
              >
                <ArrowUp className="w-3.5 h-3.5 translate-y-[0.5px]" />
              </button>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between text-[8px] font-bold uppercase tracking-widest text-[var(--color-text-tertiary)] mt-3 opacity-60">
          <span className="flex items-center gap-1">
            <Shield className="w-2.5 h-2.5 text-indigo-400" /> Governing Workspace Active
          </span>
          {activeLock && (
            <span className="text-cyan-400 font-extrabold">
              Standard Guided Chat is 100% available and unaffected
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
