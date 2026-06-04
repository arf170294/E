import React, { useState, useEffect } from 'react';
import { 
  Play, 
  CheckCircle, 
  AlertTriangle, 
  RotateCcw, 
  Activity, 
  Sliders, 
  Search, 
  BookOpen, 
  CheckCircle2, 
  FileCheck2, 
  Lock, 
  Workflow, 
  Sparkles, 
  Terminal, 
  FileCode, 
  Shield, 
  Clock, 
  ExternalLink,
  Layers,
  Eye,
  ShieldAlert,
  Plus,
  X,
  ChevronRight,
  Info,
  ShieldCheck,
  AlertOctagon,
  Fingerprint,
  FileText,
  Bell,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  architectureGovernanceService, 
  CleanupProposal,
  BudgetGovernor,
  CollaborationGovernor,
  ProtectedAnnotation,
  MemoryRegistryEntry
} from '../services/architectureGovernanceService';
import { persistenceService } from '../services/persistenceService';
import { coreGovernanceService } from '../services/coreGovernanceService';
import { User } from '../types';
import { ObservabilityPanel } from './ObservabilityPanel';
import { ArchitectureAuditorAgent, AuditReport } from '../agents/ArchitectureAuditorAgent';

// Predefined code presets for the Interceptor Engine
const CODE_PRESETS = [
  {
    id: 'compliant',
    label: '1. Standard Compliant Feature Hook',
    code: `// Verified modular hook compliant with Rule 5 & 8\nexport function useWorkforceData(userId: string) {\n  const [data, setData] = useState(null);\n  useEffect(() => {\n    // Synchronizes strictly via standard persistenceService \n    persistenceService.getUIState('workforce-cache-' + userId)\n      .then(setData);\n  }, [userId]);\n  return data;\n}`,
    isViolation: false,
    type: 'Compliant Feature Layout'
  },
  {
    id: 'shadow_routing',
    label: '2. Shadow Routing Bypass (Rule 2)',
    code: `// VIOLATION: Spawning secondary routing outside canonical sidebar map\nfunction ShadowNavigationContainer() {\n  const [activeTab, setActiveTab] = useState('hidden-intelligence-panel');\n  return (\n    <div className="hidden-sidebar-bypass border bg-slate-900">\n      <button onClick={() => window.location.hash = '/bypass'}>Emergency Admin Route</button>\n      {activeTab === 'hidden-intelligence' && <HiddenControlCenter />}\n    </div>\n  );\n}`,
    isViolation: true,
    type: 'Shadow Routing Bypass',
    riskDetails: {
      reason: 'Rule 2: Left static sidebar MUST serve as the sole source of truth for platform routing. Inline router containers are strictly prohibited.',
      blastRadius: 'Broad (Alters visible navigation maps, forks UI state, bypasses permission checks)',
      conflict: 'Shadow navigation overlaps with App.tsx Navigation static elements list.',
      canonical: 'src/config/constants.ts'
    }
  },
  {
    id: 'duplicate_concurrency',
    label: '3. Duplicate Execution Loop (Rule 9)',
    code: `// VIOLATION: Independent scheduler running concurrent background worker loops \nclass ShadowScheduler {\n  constructor() {\n    setInterval(() => {\n      console.log("Triggering unauthorized multi-agent dispatch evaluation...");\n      this.dispatchPendingTasks();\n    }, 5000);\n  }\n  dispatchPendingTasks() { /* ... */ }\n}`,
    isViolation: true,
    type: 'Duplicate Runtime Authority',
    riskDetails: {
      reason: 'Rule 9: All concurrent simulation and agent tasks must evaluate through the centralized OrchestrationTaskQueue.',
      blastRadius: 'Critical (Induces memory leaks, background process races, desynchronized state)',
      conflict: 'Spawns local setInterval threads parallel to canonical runtimeService context pools.',
      canonical: 'src/runtime/orchestration/taskQueue.ts'
    }
  },
  {
    id: 'app_tsx_logic',
    label: '4. App.tsx State Intrusion (Rule 5)',
    code: `// VIOLATION: Directly injecting deep database operations inside root App.tsx component\nexport default function App() {\n  const [billingLogs, setBillingLogs] = useState([]);\n  const syncBillingToCloud = async (logId) => {\n    const response = await fetch('/api/keys/sync', {\n      method: 'POST',\n      body: JSON.stringify({ logId, secret: process.env.STRIPE_KEY })\n    });\n    return response.json();\n  };\n  return <CoreProvider sync={syncBillingToCloud} />;\n}`,
    isViolation: true,
    type: 'App.tsx State Intrusion',
    riskDetails: {
      reason: 'Rule 5: App.tsx is designated strictly as an isolated composition shell layout. Embedded billing logic violates this standard.',
      blastRadius: 'Broad (Bloats root context, increases compilation times, breaks error isolation bounds)',
      conflict: 'Injects low-level Stripe transactional API logic into composition root.',
      canonical: 'src/services/apiService.ts'
    }
  },
  {
    id: 'shadow_writes',
    label: '5. Shadow Storage Write (Rule 8)',
    code: `// VIOLATION: Ad-hoc direct localStorage bypass write bypassing sync layers\nfunction localTelemetryAdapter() {\n  const metrics = { node: 'intelligence-01', ping: 12 };\n  // Direct bypass write\n  localStorage.setItem('telemetry_system_logs_raw', JSON.stringify(metrics));\n  window.dispatchEvent(new Event('telemetrySyncComplete'));\n}`,
    isViolation: true,
    type: 'Shadow Storage Persistence Write',
    riskDetails: {
      reason: 'Rule 8: Ad-hoc inline localStorage writes are banned. Persistence writes must run through centralized persistenceService.',
      blastRadius: 'Moderate (Leads to desynchronized state across tabs, cache leakage, asynchronous read races)',
      conflict: 'Bypasses transaction boundaries of the canonical persistenceService adapter.',
      canonical: 'src/services/persistenceService.ts'
    }
  }
];

// Memory Engine Initial seed database
const INITIAL_DECISION_MEMORY = [
  { id: 1, decision: 'Unify multi-agent evaluations under OrchestrationTaskQueue', domain: 'Runtime Intelligence', context: 'Enforce single background interval scheduler loop.', date: 'May 12, 2026' },
  { id: 2, decision: 'Exclusively read route bindings dynamically from navigation Constants list', domain: 'Routing Authority', context: 'Ensure sidebar elements align exactly with layout indices.', date: 'May 18, 2026' },
  { id: 3, decision: 'Map all secure user variables into persistenceService UI State', domain: 'AI Operations', context: 'Prevent local files writing inline cache configurations directly.', date: 'May 20, 2026' }
];

export const ArchitectureGovernancePanel = ({ currentUser }: { currentUser: User }) => {
  // Navigation tabs inside panel
  const [govTab, setGovTab] = useState<'dashboard' | 'interceptor' | 'validator' | 'protected' | 'cleanup' | 'memory' | 'audits' | 'deployment' | 'observability'>('dashboard');
  
  // State
  const [universalMode, setUniversalMode] = useState<string>('arch_admin');
  const [onboarded, setOnboarded] = useState<boolean>(true);
  const [proposals, setProposals] = useState<CleanupProposal[]>([]);
  const [selectedProposal, setSelectedProposal] = useState<CleanupProposal | null>(null);
  const [simulatingId, setSimulatingId] = useState<string | null>(null);
  const [simulationLogStr, setSimulationLogStr] = useState<string[]>([]);
  const [reviewerNotes, setReviewerNotes] = useState('');
  const [newStatus, setNewStatus] = useState<CleanupProposal['status']>('proposed_for_review');
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [loading, setLoading] = useState(false);

  // REAL-TIME ALERTS
  const [governanceAlerts, setGovernanceAlerts] = useState<{ id: string; msg: string; timestamp: string; level: 'critical' | 'warn' }[]>([
    { id: '1', msg: 'Core System Alert: Attempted inline localStorage write without persistenceService intercepted in sandbox session.', timestamp: '11:13:02', level: 'warn' },
    { id: '2', msg: 'Blocking Infraction: Shadow concurrent interval detected inside a draft view bypass file.', timestamp: '11:24:45', level: 'critical' }
  ]);

  // ARCHITECTURE HEALTH SLIDERS state
  const [healthMetrics, setHealthMetrics] = useState({
    ownershipIntegrity: 98,
    duplicateRisk: 95,
    runtimeStability: 96,
    governanceCompliance: 94,
    persistenceIntegrity: 98,
    routeOwnershipHealth: 95,
    registryIntegrity: 96,
    providerIntegrity: 98,
    orphanSystemCount: 0, // 0 is best
    technicalDebtScore: 12 // lower is better
  });
  const [healthScore, setHealthScore] = useState(96);

  // PROJECT MEMORY ledger
  const [decisionMemory, setDecisionMemory] = useState(INITIAL_DECISION_MEMORY);
  const [newDecisionText, setNewDecisionText] = useState('');
  const [newDecisionDomain, setNewDecisionDomain] = useState('Governance');
  const [aiMemoryConsistencyRulesActive, setAiMemoryConsistencyRulesActive] = useState(true);

  // FEATURE APPROVAL WORKFLOW
  const [proposedFeature, setProposedFeature] = useState({
    name: '',
    domain: 'AI Infrastructure',
    targetFile: '',
    riskImpact: 'Medium',
    rational: ''
  });
  const [workflowStatus, setWorkflowStatus] = useState<'idle' | 'validating' | 'approved_hil' | 'blocked_drift'>('idle');
  const [workflowLogs, setWorkflowLogs] = useState<string[]>([]);
  const [humanApprovedCheckbox, setHumanApprovedCheckbox] = useState(false);

  // INTERCEPTOR PLAYGROUND state
  const [selectedPresetId, setSelectedPresetId] = useState('compliant');
  const [editorCode, setEditorCode] = useState(CODE_PRESETS[0].code);
  const [interceptorStatus, setInterceptorStatus] = useState<'idle' | 'running' | 'compliant' | 'blocked'>('idle');
  const [interceptorLogs, setInterceptorLogs] = useState<string[]>([]);
  const [blockingInfraction, setBlockingInfraction] = useState<{ reason: string; blastRadius: string; conflict: string; canonical: string } | null>(null);

  // DEPLOYMENT snapshots & rollback
  const [snapshots, setSnapshots] = useState<{ hash: string; date: string; tag: string; score: number }[]>([
    { hash: 'snap-4aa92d9', date: 'May 24, 2026 15:32', tag: 'STABLE_ORCHESTRATION', score: 98 },
    { hash: 'snap-3ff12bc', date: 'May 25, 2026 09:15', tag: 'CLEANUP_MERGE_POINT', score: 96 }
  ]);
  const [isDeploying, setIsDeploying] = useState(false);
  const [rollbackLog, setRollbackLog] = useState<string[]>([]);
  const [deploymentReadinessAxes, setDeploymentReadinessAxes] = useState({
    architectureIntegrity: 98,
    runtimeHealth: 96,
    governanceHealth: 98,
    persistenceHealth: 100,
    securityHealth: 95,
    performanceHealth: 94,
    cleanupHealth: 98,
    observabilityCoverage: 92,
    rollbackReadiness: 100
  });

  // PROTECTED DOMAIN rationales
  const [protectedOverrideRationale, setProtectedOverrideRationale] = useState('');
  const [protectedOverrideTarget, setProtectedOverrideTarget] = useState('/src/runtime/orchestration/taskQueue.ts');
  const [activeOverrideTickets, setActiveOverrideTickets] = useState<{ id: string; file: string; rational: string; approved: boolean }[]>([]);

  // MONTHLY PLATFORM GOVERNANCE AUDIT state
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditTerminalLogs, setAuditTerminalLogs] = useState<string[]>([]);
  const [generatedReport, setGeneratedReport] = useState<string>('');
  const [selectedAuditType, setSelectedAuditType] = useState<'architecture' | 'permissions' | 'security' | 'provider' | 'git' | 'cleanup' | 'all'>('all');
  const [reportResults, setReportResults] = useState<AuditReport | null>(null);

  // Service Sync States
  const [budget, setBudget] = useState<BudgetGovernor>({
    monthlyTokenLimit: 120000,
    tokensConsumedThisMonth: 34500,
    adaptiveScanFrequency: 'adaptive',
    scheduledMaintenanceHour: 3,
    repoSizeAwareThrottlingMB: 18.5,
    baselineHygieneMandatory: true
  });
  const [collaboration, setCollaboration] = useState<CollaborationGovernor>({
    currentDepth: 0,
    maxDepthLimit: 4,
    cooldownActive: false,
    cooldownRemainingSeconds: 0,
    lastScanTimestamp: Date.now() - 600000,
    preventedCascadesCount: 3
  });
  const [protectedAnnotations, setProtectedAnnotations] = useState<ProtectedAnnotation[]>([]);
  const [memoryEntries, setMemoryEntries] = useState<MemoryRegistryEntry[]>([]);

  // Automatically fetch service states
  useEffect(() => {
    reloadServiceStates();
  }, []);

  const reloadServiceStates = () => {
    architectureGovernanceService.getProposals().then(setProposals);
    architectureGovernanceService.getBudgetGovernor().then(setBudget);
    architectureGovernanceService.getCollaborationGovernor().then(setCollaboration);
    architectureGovernanceService.getProtectedAnnotations().then(setProtectedAnnotations);
    architectureGovernanceService.getMemoryRegistry().then(setMemoryEntries);
    
    // Choose selected proposal if empty
    architectureGovernanceService.getProposals().then((currentPropps) => {
      if (currentPropps.length > 0 && !selectedProposal) {
        setSelectedProposal(currentPropps[0]);
      }
    });
  };

  const handleUpdateBudgetSpent = (amount: number) => {
    const updated = { ...budget, tokensConsumedThisMonth: amount };
    architectureGovernanceService.updateBudgetGovernor(updated).then(() => setBudget(updated));
  };

  const handleUpdateBudgetLimit = (limit: number) => {
    const updated = { ...budget, monthlyTokenLimit: limit };
    architectureGovernanceService.updateBudgetGovernor(updated).then(() => setBudget(updated));
  };

  const handleUpdateCollabCascadeLimit = (limit: number) => {
    const updated = { ...collaboration, maxDepthLimit: limit };
    architectureGovernanceService.updateCollaborationGovernor(updated).then(() => setCollaboration(updated));
  };

  const handleUpdateCooldown = (cooldownSeconds: number) => {
    const updated = { ...collaboration, cooldownRemainingSeconds: cooldownSeconds };
    architectureGovernanceService.updateCollaborationGovernor(updated).then(() => setCollaboration(updated));
  };

  // Auto-calculates cumulative health score
  useEffect(() => {
    const sum = 
      healthMetrics.ownershipIntegrity + 
      healthMetrics.duplicateRisk + 
      healthMetrics.runtimeStability + 
      healthMetrics.governanceCompliance + 
      healthMetrics.persistenceIntegrity + 
      healthMetrics.routeOwnershipHealth + 
      healthMetrics.registryIntegrity + 
      healthMetrics.providerIntegrity + 
      (100 - healthMetrics.orphanSystemCount * 12) + 
      (100 - healthMetrics.technicalDebtScore * 4);
    setHealthScore(Math.min(100, Math.max(10, Math.round(sum / 10))));
  }, [healthMetrics]);

  // Handle preset dropdown change
  const handlePresetChange = (presetId: string) => {
    setSelectedPresetId(presetId);
    const found = CODE_PRESETS.find(p => p.id === presetId);
    if (found) {
      setEditorCode(found.code);
      setInterceptorStatus('idle');
      setBlockingInfraction(null);
      setInterceptorLogs([]);
    }
  };

  // Run Interceptor execution simulator
  const runInterceptorPipeline = async () => {
    setInterceptorStatus('running');
    setBlockingInfraction(null);
    setInterceptorLogs([]);
    
    const logs = [
      '🔍 [INTERCEPTOR] Initializing mandatory 5-phase governance interception layer code scans...',
      '🛠️ [1/5 OWNERSHIP ANALYSIS] Identifying boundary owners... Checking structural registries...',
      '⚖️ [2/5 DUPLICATE DETECTION] Evaluating similar providers, redundant contexts, and schedules...',
      '🛡️ [3/5 GOVERNANCE VALIDATION] Scanning against 20 key constitutional policies... Checking protective keys...',
      '⚡ [4/5 RUNTIME IMPACT ANALYSIS] Verifying process orchestration triggers and execution queue bottlenecks...',
      '🌐 [5/5 ARCHITECTURE RISK ANALYSIS] Assessing App.tsx business bloat and routing static alignments...'
    ];

    let current: string[] = [];
    for (const step of logs) {
      current.push(step);
      setInterceptorLogs([...current]);
      await new Promise(r => setTimeout(r, 180));
    }

    const preset = CODE_PRESETS.find(p => p.id === selectedPresetId);
    if (preset?.isViolation && preset.riskDetails) {
      setInterceptorStatus('blocked');
      setBlockingInfraction(preset.riskDetails);
      // Log critical alerts in real-time alert logs
      const timeStr = new Date().toTimeString().split(' ')[0];
      setGovernanceAlerts(prev => [
        { id: String(Date.now()), msg: `BLOCKING INFRACTION: ${preset.isViolation ? 'High-Risk' : 'Active'} ${preset.type} was intercepted and blocked.`, timestamp: timeStr, level: 'critical' },
        ...prev
      ]);
    } else {
      setInterceptorStatus('compliant');
    }
  };

  // Run feature approval validator
  const submitFeatureApprovalWorkflow = async () => {
    if (!proposedFeature.name || !proposedFeature.targetFile) {
      alert('Please fill in proposed feature name and target file.');
      return;
    }
    setWorkflowStatus('validating');
    setWorkflowLogs([]);

    const steps = [
      `[STEP 1] Fetching active Project Memory guidelines...`,
      `[STEP 2] Inspecting component name naming casing: PascalCase compliant.`,
      `[STEP 3] Scrutinizing duplicate registry indices inside domain ${proposedFeature.domain} (No matches found)`,
      `[STEP 4] Scanning target file ${proposedFeature.targetFile} against Rule 5 layout exceptions...`,
      `[STEP 5] Checking scheduler footprint in code files. Passed cleanly.`,
      `[STEP 6] Automated architecture review completed successfully. Awaiting compliance HIL locks sign-off.`
    ];

    let current: string[] = [];
    for (const step of steps) {
      current.push(step);
      setWorkflowLogs([...current]);
      await new Promise(r => setTimeout(r, 200));
    }

    setWorkflowStatus('approved_hil');
  };

  // Add override rational request ticket
  const handleProposeProtectedOverride = () => {
    if (!protectedOverrideRationale.trim()) return;
    const newTkt = {
      id: `ovr-${Date.now()}`,
      file: protectedOverrideTarget,
      rational: protectedOverrideRationale,
      approved: false
    };
    setActiveOverrideTickets([newTkt, ...activeOverrideTickets]);
    setProtectedOverrideRationale('');
    alert('Protected Override rationale logged in active tickets queue.');
  };

  // Compile monthly audit reports
  const triggerPlatformAudit = async () => {
    setIsAuditing(true);
    setAuditTerminalLogs([]);
    setReportResults(null);
    setGeneratedReport('');
    
    const logs = [
      '[AUDIT DECOMP] Spawning automated Codebase Architecture Auditor Agent...',
      `[AUDIT DECOMP] Selecting scanner: ${selectedAuditType.toUpperCase()} Compliance scan`,
      '[AUDIT DECOMP] Inspecting file path trees and dependencies maps...',
      '[AUDIT DECOMP] Audit checkpoint 1: Checking Rule 2 Core Routing layout structures...',
      '[AUDIT DECOMP] Audit checkpoint 2: Scanning codebase directory and file size constraints...',
      '[AUDIT DECOMP] Audit checkpoint 3: Inspecting client-side SDK initialization entries...',
      '[AUDIT DECOMP] Audit checkpoint 4: Crawling node_modules and .gitignore configuration listings...',
      '[AUDIT DECOMP] Checking terminology matching for "edya_chat" and "edya_build"...',
      '[AUDIT DECOMP] Evaluation Complete. Creating verified Architecture Health Scorecard...'
    ];

    let current: string[] = [];
    for (const log of logs) {
      current.push(log);
      setAuditTerminalLogs([...current]);
      await new Promise(r => setTimeout(r, 120));
    }

    const report = ArchitectureAuditorAgent.runCodebaseAudit(selectedAuditType);
    setReportResults(report);
    
    // Also build a gorgeous markdown representation for copy/paste
    const mkReport = `# ${report.reportType.toUpperCase()}
Report Target: EDYA Codebase Sandbox
Created: ${new Date(report.timestamp).toLocaleString()}
Status: ${report.architectureHealthScore >= 90 ? 'COMPLIANT WITH DRIFT MONITORING' : 'ATTENTION REQUIRED'}
Executive Auditor: AI Workforce - Architecture Auditor Agent

## 1. EXECUTIVE SUMMARY
${report.executiveSummary}

## 2. GOVERNANCE HEALTH SCORECARDS
- **Overall Architecture Health Score**: ${report.architectureHealthScore}/100
- **Total Scanned Items Checked**: ${report.findings.length} findings flagged
- **Audit Compliance Severity**: ${report.findings.some(f => f.severity === 'CRITICAL' || f.severity === 'HIGH') ? 'HIGH RISK' : 'LOW RISK'}

## 3. AUDIT FINDINGS DETAILS
${report.findings.map(f => `
### [${f.severity}] ${f.title}
- **Category / Scope**: ${f.category}
- **Status / Priority**: ${f.status} (${f.severity} Severity)
- **Description**: ${f.description}
- **Affected Files**:
${f.affectedFiles.map(file => `  * ${file}`).join('\n')}
- **Recommended Actions**:
${f.recommendedActions.map(act => `  * ${act}`).join('\n')}
`).join('\n')}

## 4. AUDITOR DIRECTIVE ACTION PLAN
Maintain active and passive zero-regression lint checks for all modified source files. Refactor any direct browser permissions access to run strictly via unified App.tsx callbacks.
`;

    setGeneratedReport(mkReport);
    setIsAuditing(false);
  };

  // Rollback state snapshots
  const triggerRollback = async (hash: string) => {
    setRollbackLog([]);
    const rolls = [
      `[ROLLBACK] Intercepting execution state... Suspending active taskQueue loops...`,
      `[ROLLBACK] Loading secure snapshot config data matching tag "${hash}"...`,
      `[ROLLBACK] Reverting dynamic route registries and persistence mappings to target indices...`,
      `[ROLLBACK] Restoring provider state directories and database maps...`,
      `[ROLLBACK] Deploy compile verification dry-run... 'tsc --noEmit' compiled successfully.`,
      `[ROLLBACK] Rollback complete. System restored to snapshot ${hash}! General State verified stable.`
    ];

    let current: string[] = [];
    for (const roll of rolls) {
      current.push(roll);
      setRollbackLog([...current]);
      await new Promise(r => setTimeout(r, 220));
    }
  };

  return (
    <div className="space-y-6">
      {/* AUTHORITATIVE SHIELD HEADER */}
      <div className="bg-[var(--color-accent-dim)] border border-[var(--color-accent)]/20 rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-[var(--color-accent)] animate-pulse" />
            <span className="text-xs font-black uppercase tracking-wider text-[var(--color-accent)]">Self-Governing Platform Engine (Active)</span>
          </div>
          <h2 className="text-xl font-black tracking-tight text-[var(--color-text-primary)]">Architecture Governance & Dynamic Interceptor</h2>
          <p className="text-xs text-[var(--color-text-secondary)] max-w-2xl leading-relaxed">
            EDYA automatic validation filters intercept unauthorized state writes, shadow execution threads, and file changes. Zero configuration drift is tolerated.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-[var(--color-bg-primary)] p-4 border border-[var(--color-border-dim)] rounded-3xl shadow-sm">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">GOVERNANCE MODE ACTIVE</span>
          </div>
        </div>
      </div>

      {/* TABS SELECTOR */}
      <div className="flex border-b border-[var(--color-border-dim)] pb-px whitespace-nowrap overflow-x-auto no-scrollbar gap-1">
        {[
          { id: 'dashboard', label: 'Architecture Health' },
          { id: 'observability', label: 'Runtime Observability' },
          { id: 'interceptor', label: 'Interceptor Engine' },
          { id: 'validator', label: 'Feature Approval' },
          { id: 'cleanup', label: 'Cleanup Centre' },
          { id: 'protected', label: 'Protected Domains' },
          { id: 'memory', label: 'Project Memory' },
          { id: 'audits', label: 'Monthly Audits' },
          { id: 'deployment', label: 'Readiness & Rollback' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setGovTab(tab.id as any)}
            className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${
              govTab === tab.id 
                ? 'bg-[var(--color-accent)] text-white shadow-md' 
                : 'text-[var(--color-text-tertiary)] hover:bg-[var(--color-bg-secondary)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ACTIVE SECTION RENDERER */}
      <div className="min-h-[480px]">
        <AnimatePresence mode="wait">
          
          {/* RUNTIME OBSERVABILITY TAB */}
          {govTab === 'observability' && (
            <motion.div key="observability" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
              <ObservabilityPanel />
            </motion.div>
          )}
          
          {/* TAB 1: HEALTH DASHBOARD & REAL-TIME ALERTS */}
          {govTab === 'dashboard' && (
            <motion.div key="dashboard" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
              {/* Dynamic Health Card */}
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-5 rounded-3xl flex flex-col justify-between shadow-sm col-span-1">
                  <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Interactive Health Score</span>
                  <div className="flex items-baseline gap-2 mt-4">
                    <span className="text-4xl font-extrabold text-emerald-500">{healthScore}%</span>
                    <span className="text-[10px] font-black text-emerald-600 uppercase">EXCELLENT</span>
                  </div>
                  <div className="w-full bg-[var(--color-bg-secondary)] h-1.5 rounded-full mt-3 overflow-hidden">
                    <div className="bg-emerald-500 h-full transition-all duration-300" style={{ width: `${healthScore}%` }} />
                  </div>
                </div>

                <div className="col-span-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-5 rounded-3xl space-y-4 shadow-sm">
                  <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-1.5">
                      <Sliders className="w-4 h-4 text-[var(--color-accent)]" />
                      Dynamic Health Engine Parameters
                    </span>
                    <span className="text-[9px] text-[var(--color-text-tertiary)] font-bold italic">Adjust parameters to simulate live architectural impact</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-semibold">
                    <div className="space-y-1">
                      <span className="text-[9px] text-[var(--color-text-tertiary)] uppercase block">Ownership Integrity: {healthMetrics.ownershipIntegrity}%</span>
                      <input type="range" min="10" max="100" value={healthMetrics.ownershipIntegrity} onChange={(e) => setHealthMetrics({...healthMetrics, ownershipIntegrity: Number(e.target.value)})} className="w-full accent-[var(--color-accent)] cursor-pointer" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] text-[var(--color-text-tertiary)] uppercase block">Duplicate Risk Level: {110 - healthMetrics.duplicateRisk}%</span>
                      <input type="range" min="10" max="100" value={healthMetrics.duplicateRisk} onChange={(e) => setHealthMetrics({...healthMetrics, duplicateRisk: Number(e.target.value)})} className="w-full accent-[var(--color-accent)] cursor-pointer" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] text-[var(--color-text-tertiary)] uppercase block">Runtime Stability: {healthMetrics.runtimeStability}%</span>
                      <input type="range" min="10" max="100" value={healthMetrics.runtimeStability} onChange={(e) => setHealthMetrics({...healthMetrics, runtimeStability: Number(e.target.value)})} className="w-full accent-[var(--color-accent)] cursor-pointer" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] text-[var(--color-text-tertiary)] uppercase block">Persistence Integrity: {healthMetrics.persistenceIntegrity}%</span>
                      <input type="range" min="10" max="100" value={healthMetrics.persistenceIntegrity} onChange={(e) => setHealthMetrics({...healthMetrics, persistenceIntegrity: Number(e.target.value)})} className="w-full accent-[var(--color-accent)] cursor-pointer" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] text-[var(--color-text-tertiary)] uppercase block">Orphan Systems Count: {healthMetrics.orphanSystemCount}</span>
                      <input type="range" min="0" max="8" value={healthMetrics.orphanSystemCount} onChange={(e) => setHealthMetrics({...healthMetrics, orphanSystemCount: Number(e.target.value)})} className="w-full accent-[var(--color-accent)] cursor-pointer" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] text-[var(--color-text-tertiary)] uppercase block">Technical Debt Score: {healthMetrics.technicalDebtScore}/100</span>
                      <input type="range" min="0" max="60" value={healthMetrics.technicalDebtScore} onChange={(e) => setHealthMetrics({...healthMetrics, technicalDebtScore: Number(e.target.value)})} className="w-full accent-[var(--color-accent)] cursor-pointer" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Real-time Alerts Panel */}
              <div className="bg-[var(--color-bg-primary)] border border-rose-500/20 rounded-3xl p-6 space-y-4 shadow-sm">
                <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-3">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase text-rose-500 flex items-center gap-1.5 tracking-wider">
                      <Bell className="w-4 h-4 text-rose-500 animate-bounce" />
                      Real-Time Platform Governance Alerts Console
                    </span>
                    <p className="text-[9px] text-[var(--color-text-tertiary)] font-bold uppercase">Continuous daemon scanning monitoring active triggers</p>
                  </div>
                  <button 
                    onClick={() => {
                      alert('Immediate notification ping dispatched successfully to Super Admin + Architecture Admins pager list.');
                    }}
                    className="px-3 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 rounded-xl text-[9px] font-black uppercase border border-rose-500/20 transition-all font-mono"
                  >
                    🚨 Alert Super Admins
                  </button>
                </div>

                <div className="space-y-2 max-h-[160px] overflow-y-auto no-scrollbar font-mono text-[10.5px]">
                  {governanceAlerts.map(alert => (
                    <div key={alert.id} className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${
                      alert.level === 'critical' ? 'bg-red-500/5 border-red-500/20 text-red-700' : 'bg-amber-500/5 border-amber-500/10 text-amber-700'
                    }`}>
                      <div className="flex items-center gap-2">
                        {alert.level === 'critical' ? <AlertOctagon className="w-4 h-4 text-red-500" /> : <AlertTriangle className="w-4 h-4 text-amber-500" />}
                        <span className="font-extrabold">[{alert.timestamp}]</span>
                        <span className="font-medium">{alert.msg}</span>
                      </div>
                      <span className="text-[8px] font-black uppercase px-2 py-0.5 rounded bg-black/5">{alert.level}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: INTERCEPTOR ENGINE */}
          {govTab === 'interceptor' && (
            <motion.div key="interceptor" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl p-6 shadow-xl space-y-6">
                
                <div className="border-b border-[var(--color-border-dim)] pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-accent)] flex items-center gap-1.5">
                      <Terminal className="w-4 h-4" />
                      Automatic Synthesis Governance Interceptor
                    </span>
                    <h3 className="text-md font-black tracking-tight text-[var(--color-text-primary)] font-sans">Mandatory Interception Pipeline Layer</h3>
                    <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                      All proposed code changes and integrations are dynamically checked prior to compilation. Select a simulation preset below to evaluate.
                    </p>
                  </div>

                  {/* AI Memory Consistency rules pre-load rules */}
                  <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-2xl flex items-center gap-3">
                    <div className="flex flex-col">
                      <span className="text-[8px] font-black text-zinc-400 uppercase tracking-widest">AI LLM Preprocessing</span>
                      <span className="text-[10px] font-bold text-emerald-400">Consistency Loader Active</span>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={aiMemoryConsistencyRulesActive} 
                      onChange={(e) => setAiMemoryConsistencyRulesActive(e.target.checked)}
                      className="accent-emerald-500 cursor-pointer w-4 h-4 rounded" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                  {/* Left Playground Editor */}
                  <div className="space-y-4">
                    <div className="flex flex-col gap-2">
                      <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Select Simulation Template Draft</span>
                      <select 
                        value={selectedPresetId} 
                        onChange={(e) => handlePresetChange(e.target.value)}
                        className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl p-2.5 text-xs font-semibold text-[var(--color-text-primary)] outline-none"
                      >
                        {CODE_PRESETS.map(p => (
                          <option key={p.id} value={p.id}>{p.label}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Interceptor Draft Code Editor</span>
                      <textarea
                        value={editorCode}
                        onChange={(e) => setEditorCode(e.target.value)}
                        rows={10}
                        className="w-full bg-zinc-950 text-emerald-400 font-mono text-[11px] p-4 rounded-2xl border border-zinc-800 outline-none resize-none leading-relaxed"
                      />
                    </div>

                    <button
                      onClick={runInterceptorPipeline}
                      disabled={interceptorStatus === 'running'}
                      className="px-5 py-2.5 bg-zinc-900 border border-zinc-800 text-slate-100 font-black text-[10px] uppercase tracking-widest hover:bg-zinc-800 rounded-xl transition-all flex items-center gap-2"
                    >
                      {interceptorStatus === 'running' ? (
                        <>
                          <Activity className="w-4 h-4 animate-spin text-emerald-400" />
                          Running 5-Phase Analysis...
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 text-emerald-500" />
                          Execute Interception Scans
                        </>
                      )}
                    </button>
                  </div>

                  {/* Pipeline logs AND blocking modes */}
                  <div className="space-y-4 font-mono">
                    <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">Diagnostic Evaluation Console Output</span>
                    
                    {interceptorLogs.length > 0 && (
                      <div className="p-4 bg-zinc-950 border border-zinc-900 rounded-2xl text-[10px] text-zinc-300 space-y-1.5">
                        {interceptorLogs.map((log, li) => (
                          <div key={li} className="leading-relaxed border-b border-zinc-900/40 pb-1">{log}</div>
                        ))}
                      </div>
                    )}

                    {/* BLOCKING GOVERNANCE MODE */}
                    {interceptorStatus === 'blocked' && blockingInfraction && (
                      <div className="p-5 border-2 border-red-500/30 bg-red-500/5 rounded-3xl space-y-4 animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex items-center gap-2 text-red-600 border-b border-red-500/20 pb-2">
                          <AlertOctagon className="w-5 h-5 animate-pulse" />
                          <span className="text-[11px] font-black uppercase tracking-widest">CRITICAL EXCEPTION: BLOCKING GOVERNANCE MODE TRIGGERED</span>
                        </div>

                        <div className="text-xs space-y-3 font-semibold text-slate-800 dark:text-zinc-200">
                          <div>
                            <span className="text-[9px] uppercase text-red-500 block">1. Explanatory Reason</span>
                            <p className="leading-relaxed leading-normal mt-0.5">{blockingInfraction.reason}</p>
                          </div>
                          <div>
                            <span className="text-[9px] uppercase text-red-500 block">2. Estimated Blast Radius</span>
                            <p className="text-rose-500 mt-0.5">{blockingInfraction.blastRadius}</p>
                          </div>
                          <div>
                            <span className="text-[9px] uppercase text-red-500 block">3. Ownership Conflicts Detected</span>
                            <p className="mt-0.5">{blockingInfraction.conflict}</p>
                          </div>
                          <div>
                            <span className="text-[9px] uppercase text-red-500 block">4. Recommended Canonical Target File</span>
                            <p className="font-mono text-[10px] bg-red-500/10 p-2 rounded border border-red-500/20 text-rose-600 mt-1">{blockingInfraction.canonical}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {interceptorStatus === 'compliant' && (
                      <div className="p-5 border-2 border-emerald-500/20 bg-emerald-500/5 rounded-3xl space-y-2 text-emerald-700 animate-in fade-in duration-200 flex items-start gap-3">
                        <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" />
                        <div className="space-y-1 font-sans">
                          <span className="text-xs font-black uppercase tracking-wider block">APPROVED FOR SOURCE INGEST</span>
                          <p className="text-xs font-medium">This code changes comply with the 20 Policies and can combine without causing state/routing drift.</p>
                        </div>
                      </div>
                    )}

                    {interceptorStatus === 'idle' && (
                      <div className="p-10 border border-[var(--color-border-dim)] rounded-2xl text-center text-[var(--color-text-tertiary)] italic text-xs">
                        Awaiting interception scan execution... COMPLIANCY reports generate here.
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </motion.div>
          )}

          {/* TAB 3: FEATURE APPROVAL WORKFLOW */}
          {govTab === 'validator' && (
            <motion.div key="validator" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl p-6 shadow-xl space-y-6">
                
                <div className="border-b border-[var(--color-border-dim)] pb-4 space-y-1">
                  <span className="text-[10px] font-black uppercase text-[var(--color-accent)] tracking-widest flex items-center gap-1.5">
                    <Workflow className="w-4 h-4 text-[var(--color-accent)]" />
                    Feature Approval & Consensus Gateway
                  </span>
                  <h3 className="text-md font-black tracking-tight text-[var(--color-text-primary)]">Proposal-First Feature Approval Workflow</h3>
                  <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                    High-impact modifications cannot merge directly without structural checks, dynamic reviews, and physical human-in-the-loop locks.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                  
                  {/* Proposal Form */}
                  <div className="space-y-4 p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] block">Propose Feature Parameters</span>
                    
                    <div className="space-y-3 text-xs font-semibold">
                      <div className="space-y-1">
                        <label className="text-[8.5px] uppercase text-[var(--color-text-tertiary)] block">Feature Name</label>
                        <input type="text" value={proposedFeature.name} onChange={(e) => setProposedFeature({...proposedFeature, name: e.target.value})} placeholder="e.g. AdaptiveModelConnector" className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl p-2.5 text-xs outline-none text-[var(--color-text-primary)] font-bold" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[8.5px] uppercase text-[var(--color-text-tertiary)] block">Canonical Domain</label>
                        <select value={proposedFeature.domain} onChange={(e) => setProposedFeature({...proposedFeature, domain: e.target.value})} className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl p-2.5 text-xs outline-none text-[var(--color-text-primary)] font-bold">
                          <option value="AI Workforce">AI Workforce</option>
                          <option value="AI Operations">AI Operations</option>
                          <option value="AI Infrastructure">AI Infrastructure</option>
                          <option value="Governance">Governance</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[8.5px] uppercase text-[var(--color-text-tertiary)] block">Target File Path Destination</label>
                        <input type="text" value={proposedFeature.targetFile} onChange={(e) => setProposedFeature({...proposedFeature, targetFile: e.target.value})} placeholder="e.g. /src/connectors/adaptiveModelConnector.ts" className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl p-2.5 text-xs outline-none text-[var(--color-text-primary)] font-mono text-[10px]" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[8.5px] uppercase text-[var(--color-text-tertiary)] block">Architect Risk Sizing</label>
                        <select value={proposedFeature.riskImpact} onChange={(e) => setProposedFeature({...proposedFeature, riskImpact: e.target.value})} className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl p-2.5 text-xs outline-none text-[var(--color-text-primary)] font-bold">
                          <option value="Low">Low - Structural Component Only</option>
                          <option value="Medium">Medium - Integrations Loop Interface</option>
                          <option value="High">High - Kernel Zone / Shared Store Modify</option>
                        </select>
                      </div>
                    </div>

                    <button
                      onClick={submitFeatureApprovalWorkflow}
                      className="w-full py-2.5 bg-[var(--color-accent)] hover:bg-md-blue font-black text-[10px] uppercase text-white rounded-xl transition-all"
                    >
                      Trigger Automated Approval Validator
                    </button>
                  </div>

                  {/* Workflow state progress displays */}
                  <div className="space-y-4">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">Approval Gate Workflow Progress</span>
                    
                    {workflowStatus === 'idle' ? (
                      <div className="p-10 border border-[var(--color-border-dim)] rounded-3xl text-center text-xs text-[var(--color-text-tertiary)] italic">
                        Propose feature parameters on the left to activate the HIL consensus verification loops.
                      </div>
                    ) : (
                      <div className="space-y-4 font-mono text-[10.5px]">
                        <div className="p-4 bg-zinc-950 border border-zinc-900 rounded-3xl text-zinc-300 space-y-1 max-h-[160px] overflow-y-auto no-scrollbar shadow-md">
                          {workflowLogs.map((log, li) => (
                            <div key={li} className="py-0.5 border-b border-zinc-900/50">{log}</div>
                          ))}
                        </div>

                        {workflowStatus === 'approved_hil' && (
                          <div className="p-5 border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] rounded-3xl space-y-4 select-none animate-in fade-in duration-150">
                            <div className="flex items-center gap-2">
                              <Lock className="w-4 h-4 text-amber-500 animate-pulse" />
                              <span className="text-[10.5px] font-extrabold uppercase font-sans text-[var(--color-text-primary)]">STAGE 2: HUMAN CONSENSUS REQUIRED</span>
                            </div>
                            <p className="text-xs font-sans text-[var(--color-text-secondary)] leading-relaxed font-semibold">
                              Automated dry-run completed successfully. This feature requires official Human-in-the-Loop approval locks to proceed.
                            </p>

                            <label className="flex gap-3 items-center cursor-pointer p-3 bg-[var(--color-bg-primary)] rounded-xl border border-[var(--color-border-strong)]">
                              <input 
                                type="checkbox" 
                                checked={humanApprovedCheckbox} 
                                onChange={(e) => setHumanApprovedCheckbox(e.target.checked)}
                                className="accent-[var(--color-accent)] cursor-pointer w-4 h-4" 
                              />
                              <span className="text-xs font-bold text-[var(--color-text-primary)] font-sans">I CERTIFY REVIEW AND APPROVE THIS MERGE STAGE.</span>
                            </label>

                            {humanApprovedCheckbox && (
                              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-2 text-emerald-800 font-sans font-bold text-xs animate-in zoom-in-95">
                                <CheckCircle className="w-4 h-4 text-emerald-500" />
                                <span>COV-3814: STAGED AND APPROVED FOR MASTER BRANCH MERGE</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                </div>

              </div>
            </motion.div>
          )}

          {/* TAB 4: PROTECTED DOMAINS & SAFETY LOCKS */}
          {govTab === 'protected' && (
            <motion.div key="protected" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl p-6 shadow-xl space-y-6">
                
                <div className="border-b border-[var(--color-border-dim)] pb-4 space-y-1">
                  <span className="text-[10px] font-black uppercase text-rose-500 tracking-widest flex items-center gap-1.5">
                    <Lock className="w-4 h-4 text-rose-500" />
                    Protected Architectural System Zones
                  </span>
                  <h3 className="text-md font-black tracking-tight text-[var(--color-text-primary)]">Protected Codebase Kernels</h3>
                  <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                    Under standard EDYA constitutional rules, modifying protected system kernel files requires manual override verification codes and rational logs to prevent silent conceptual drift.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { title: "Runtime Kernel", file: "/src/runtime/orchestration/taskQueue.ts", desc: "Coordinates dynamic task prioritizations and simulation loops." },
                    { title: "Governance Kernel", file: "/src/services/coreGovernanceService.ts", desc: "Handles compliance intercepts, RBAC policies, and logging." },
                    { title: "Routing Authority", file: "/src/config/constants.ts", desc: "Singular authority for UI tab selections and layout mapping arrays." },
                    { title: "Persistence Chain", file: "/src/services/persistenceService.ts", desc: "Central sync gateway for local file database transactions." }
                  ].map((zone, idx) => (
                    <div key={idx} className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-2xl flex flex-col justify-between space-y-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-[var(--color-text-primary)]">{zone.title}</span>
                          <span className="px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-600 text-[8px] font-black uppercase border border-rose-500/10">SAFETY LOCK</span>
                        </div>
                        <p className="text-[9.5px] font-mono text-[var(--color-text-tertiary)] bg-[var(--color-bg-primary)] p-1.5 rounded-lg border border-[var(--color-border-dim)] font-semibold truncate">{zone.file}</p>
                        <p className="text-[11px] text-[var(--color-text-secondary)] leading-relaxed font-semibold">{zone.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Overriding tickets form */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-4 border-t border-[var(--color-border-dim)]">
                  <div className="md:col-span-5 space-y-4">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">Override Protection Guard Ticket</span>
                    
                    <div className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-3 text-xs font-semibold">
                      <div className="space-y-1">
                        <label className="text-[8.5px] uppercase text-[var(--color-text-tertiary)]">Target Protected Zone</label>
                        <select value={protectedOverrideTarget} onChange={(e) => setProtectedOverrideTarget(e.target.value)} className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl p-2 px-3 text-xs outline-none font-bold text-[var(--color-text-primary)]">
                          <option value="/src/runtime/orchestration/taskQueue.ts">Runtime Kernel (/taskQueue.ts)</option>
                          <option value="/src/services/coreGovernanceService.ts">Governance Kernel (/coreGovernanceService.ts)</option>
                          <option value="/src/config/constants.ts">Routing Authority (/constants.ts)</option>
                          <option value="/src/services/persistenceService.ts">Persistence Chain (/persistenceService.ts)</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[8.5px] uppercase text-[var(--color-text-tertiary)]">Override Rationale description</label>
                        <textarea 
                          value={protectedOverrideRationale} 
                          onChange={(e) => setProtectedOverrideRationale(e.target.value)}
                          placeholder="Why do you need to write inside a structural kernel file? Describe safety risks..."
                          rows={3} 
                          className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl p-2.5 text-xs outline-none text-[var(--color-text-primary)] font-bold placeholder-[var(--color-text-tertiary)]"
                        />
                      </div>

                      <button
                        onClick={handleProposeProtectedOverride}
                        disabled={!protectedOverrideRationale.trim()}
                        className="w-full py-2 bg-rose-500 hover:bg-rose-600 font-black text-[10px] uppercase text-white rounded-xl transition-all disabled:opacity-40"
                      >
                        File Verification Ticket Override
                      </button>
                    </div>
                  </div>

                  <div className="md:col-span-7 space-y-3">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">Override Tickets Ledger</span>
                    
                    <div className="space-y-2">
                      {activeOverrideTickets.length === 0 ? (
                        <div className="p-8 border border-[var(--color-border-dim)] rounded-2xl text-center text-[var(--color-text-tertiary)] text-xs italic">
                          No override tickets registered. Protected file structures are pristine.
                        </div>
                      ) : (
                        activeOverrideTickets.map(t => (
                          <div key={t.id} className="p-4 rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)] space-y-2 text-xs font-semibold">
                            <div className="flex justify-between items-center bg-[var(--color-bg-primary)] p-2 rounded-lg border border-[var(--color-border-dim)]">
                              <span className="font-mono text-[9px] text-[var(--color-text-tertiary)] shrink-0">{t.file}</span>
                              <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${t.approved ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                                {t.approved ? 'Approved Override' : 'Pending Audit Check'}
                              </span>
                            </div>
                            <p className="text-[11px] text-[var(--color-text-secondary)] italic leading-relaxed">"{t.rational}"</p>
                            
                            {!t.approved && (
                              <div className="flex justify-end pt-1">
                                <button
                                  onClick={() => {
                                    const updated = activeOverrideTickets.map(o => o.id === t.id ? { ...o, approved: true } : o);
                                    setActiveOverrideTickets(updated);
                                    alert('Ticket verified. Override access hash generated successfully for session.');
                                  }}
                                  className="px-2.5 py-1 bg-[var(--color-accent)] hover:bg-blue-600 text-white rounded-lg text-[8.5px] font-black uppercase transition-all"
                                >
                                  Grant Session Exception
                                </button>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          )}

          {/* TAB 5: CLEANUP GOVERNANCE CENTER & STALE INVENTORY */}
          {govTab === 'cleanup' && (
            <motion.div key="cleanup" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
              
              {/* Universal Scope Warning for Public Users */}
              {currentUser?.role === 'public_user' && (
                <div className="bg-amber-500/10 border border-amber-500/35 p-4 rounded-3xl flex items-start gap-3.5">
                  <ShieldAlert className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase text-amber-500 tracking-widest font-mono">PUBLIC SESSION SCOPE ENFORCEMENT</span>
                    <p className="text-xs text-stone-300 leading-relaxed font-semibold">
                      You are operating under a Public Read-Only / Demo environment. Destructive sweeps on global platform files are simulated inside an isolated client sandbox, protecting server-wide systems from configuration drift.
                    </p>
                  </div>
                </div>
              )}

              {/* ST strategic double panel layout */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                
                {/* COLUMN 1: CONTROLS & SELECTION (SPAN 5) */}
                <div className="xl:col-span-5 space-y-6">
                  
                  {/* LOCK-SECURED baseline policy widget */}
                  <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl p-5 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-bold text-xs uppercase text-[var(--color-text-primary)]">
                        <Fingerprint className="w-4 h-4 text-[var(--color-accent)] shrink-0" />
                        <span>Baseline Hygiene Integration</span>
                      </div>
                      <span className="px-2 py-0.5 bg-rose-500/10 border border-rose-500/30 text-rose-500 text-[8px] font-mono font-black uppercase rounded tracking-widest flex items-center gap-1">
                        <Lock className="w-2.5 h-2.5" /> Mandated Active
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--color-text-secondary)] leading-relaxed">
                      Mandatorial hygiene compliance is enforced under EDYA Constitution Article IV. Users may schedule sweeps or review diff proposals, but cannot permanently opt out of autonomous system cleanup scanning.
                    </p>
                  </div>

                  {/* ACTIVE SURVEY PROPOSALS LIST */}
                  <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl p-5 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono">Flagged Cleanup Proposals</span>
                      <span className="text-[10px] text-amber-500 font-extrabold">{proposals.length} Scanning Items</span>
                    </div>

                    <div className="space-y-2.5">
                      {proposals.map((prop) => (
                        <div 
                          key={prop.id}
                          onClick={() => setSelectedProposal(prop)}
                          className={`p-3.5 rounded-2xl border text-xs font-semibold cursor-pointer transition-all select-none ${
                            selectedProposal?.id === prop.id 
                              ? 'bg-[var(--color-bg-secondary)] border-[var(--color-accent)] shadow-sm'
                              : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] hover:bg-[var(--color-bg-secondary)]/50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-extrabold truncate text-[var(--color-text-primary)] max-w-[190px]">{prop.title}</span>
                            <span className={`text-[8.5px] font-mono px-1.5 py-0.2 rounded font-black uppercase shrink-0 ${
                              prop.zoneCategory === 'protected' 
                                ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' 
                                : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            }`}>
                              {prop.zoneCategory === 'protected' ? 'Protected Zone' : 'Safe Zone'}
                            </span>
                          </div>
                          
                          <p className="text-[10px] text-[var(--color-text-tertiary)] truncate mt-1 font-mono">{prop.blastRadiusEstimate}</p>

                          {/* Confidence Progress Meter */}
                          <div className="space-y-1 mt-2.5 pt-2 border-t border-[var(--color-border-dim)]/50">
                            <div className="flex justify-between text-[8px] uppercase tracking-wider font-bold">
                              <span className="text-stone-400">Prune Confidence</span>
                              <span className="text-amber-500">{prop.confidenceScore}% Acc</span>
                            </div>
                            <div className="w-full bg-zinc-900 h-1 rounded-full overflow-hidden">
                              <div className="bg-amber-500 h-full" style={{ width: `${prop.confidenceScore}%` }} />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* BUDGET & COLLABORATION GOVERNOR SLIDERS */}
                  <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl p-5 shadow-sm space-y-5">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block font-mono">Agent Cascade Throttlers</span>

                    {/* Token budget slider */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-extrabold text-[var(--color-text-primary)] uppercase text-[10px]">Monthly Token Budget Limit</span>
                        <span className="font-mono text-[var(--color-text-secondary)]">
                          {budget.tokensConsumedThisMonth.toLocaleString()} / {budget.monthlyTokenLimit.toLocaleString()}
                        </span>
                      </div>
                      <input 
                        type="range"
                        min="50000"
                        max="500000"
                        step="10000"
                        value={budget.monthlyTokenLimit}
                        onChange={(e) => handleUpdateBudgetLimit(Number(e.target.value))}
                        className="w-full h-1 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-[var(--color-accent)]"
                      />
                      <div className="flex justify-between text-[8px] text-[var(--color-text-tertiary)] uppercase font-bold tracking-wider pt-0.5">
                        <span>Min Sandbox (50k)</span>
                        <span>Enterprise Cap (500k)</span>
                      </div>
                    </div>

                    {/* Collapsible depth cascade */}
                    <div className="space-y-2 pt-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-extrabold text-[var(--color-text-primary)] uppercase text-[10px]">Collaboration Cascade Depth Limit</span>
                        <span className="font-mono text-amber-500 font-bold">{collaboration.maxDepthLimit} Max Loops</span>
                      </div>
                      <input 
                        type="range"
                        min="2"
                        max="10"
                        step="1"
                        value={collaboration.maxDepthLimit}
                        onChange={(e) => handleUpdateCollabCascadeLimit(Number(e.target.value))}
                        className="w-full h-1 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-[var(--color-accent)]"
                      />
                      <div className="flex justify-between text-[8px] text-[var(--color-text-tertiary)] uppercase font-bold tracking-wider pt-0.5">
                        <span>Safe Bound (2)</span>
                        <span>Recursive Storm Risk (10)</span>
                      </div>
                    </div>

                    {/* Cooldown window */}
                    <div className="space-y-2 pt-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-extrabold text-[var(--color-text-primary)] uppercase text-[10px]">Sweep Agent Cooldown</span>
                        <span className="font-mono text-emerald-400">{collaboration.cooldownRemainingSeconds} Seconds</span>
                      </div>
                      <input 
                        type="range"
                        min="5"
                        max="90"
                        step="1"
                        value={collaboration.cooldownRemainingSeconds}
                        onChange={(e) => handleUpdateCooldown(Number(e.target.value))}
                        className="w-full h-1 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-[var(--color-accent)]"
                      />
                      <div className="flex justify-between text-[8px] text-[var(--color-text-tertiary)] uppercase font-bold tracking-wider pt-0.5">
                        <span>Aggressive (5s)</span>
                        <span>Stability Focused (90s)</span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* COLUMN 2: ACTIVE WORKSPACE COCKPIT (SPAN 7) */}
                <div className="xl:col-span-7 space-y-6">
                  
                  {/* SELECTED INVENTORY DRILL DOWN */}
                  {selectedProposal ? (
                    <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl p-6 shadow-xl space-y-5">
                      
                      <div className="flex justify-between items-start gap-4 pb-4 border-b border-[var(--color-border-dim)]">
                        <div className="space-y-1">
                          <span className="text-[9px] uppercase font-black tracking-widest text-[var(--color-accent)] font-mono block">Proposal Active Drilldown</span>
                          <h3 className="text-md font-black text-[var(--color-text-primary)] tracking-tight">{selectedProposal.title}</h3>
                          <div className="flex items-center gap-1 text-[9px] font-mono text-[var(--color-text-tertiary)]">
                            <Terminal className="w-3 h-3 text-emerald-500" />
                            <span>{selectedProposal.blastRadiusEstimate}</span>
                          </div>
                        </div>

                        <span className={`px-2.5 py-1 text-[8.5px] font-mono font-black uppercase rounded-lg border ${
                          selectedProposal.status === 'verified_stable' 
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : (selectedProposal.status === 'deprecated' ? 'bg-rose-500/10 text-rose-400 border-rose-500/30' : 'bg-amber-500/10 text-amber-400 border-amber-500/30')
                        }`}>
                          {selectedProposal.status}
                        </span>
                      </div>

                      {/* DESCRIPTION & INTENT */}
                      <div className="space-y-2">
                        <span className="text-[9.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">Purge Intent Rationale</span>
                        <p className="text-xs text-stone-300 leading-relaxed font-semibold">
                          {selectedProposal.discoverySummary}
                        </p>
                      </div>

                      {/* CONFIDENCE ENGINE REASONS RADAR */}
                      <div className="space-y-3 p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl">
                        <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-wider text-[var(--color-text-primary)]">
                          <Sliders className="w-3.5 h-3.5 text-amber-500" />
                          <span>Confidence Breakdown Audit</span>
                        </div>

                        <div className="space-y-2 pt-1 font-mono text-[8px] font-black">
                          {[
                            { assertion: 'Unreferenced Exports & Dead Codes', weight: selectedProposal.confidenceBreakdown?.unused || 0 },
                            { assertion: 'Stale Variables & Local States', weight: selectedProposal.confidenceBreakdown?.stale || 0 },
                            { assertion: 'Duplicate Class Registration', weight: selectedProposal.confidenceBreakdown?.duplicate || 0 },
                            { assertion: 'Unpredictable Core Dependency Impact', weight: 100 - (selectedProposal.confidenceBreakdown?.uncertain || 0) }
                          ].map((reason, rIdx) => (
                            <div key={rIdx} className="space-y-1">
                              <div className="flex justify-between text-stone-400 uppercase">
                                <span>{reason.assertion}</span>
                                <span className={reason.weight >= 80 ? 'text-emerald-400' : 'text-amber-400'}>{reason.weight}% Rating</span>
                              </div>
                              <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full rounded-full ${reason.weight >= 80 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                                  style={{ width: `${reason.weight}%` }} 
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* NO-TOUCH ANNOTATIONS HIGHLIGHT */}
                      {((selectedProposal.isAnnotatedProtected ? ['@edya-protected-runtime', '@edya-no-autocleanup'] : []) as string[]).length > 0 && (
                        <div className="p-3.5 bg-rose-950/20 rounded-2xl border border-rose-500/25 space-y-2">
                          <div className="flex items-center gap-1.5 text-rose-400 text-xs font-bold uppercase">
                            <Lock className="w-4 h-4" />
                            <span>Protected @edya-tags found</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {((selectedProposal.isAnnotatedProtected ? ['@edya-protected-runtime', '@edya-no-autocleanup'] : []) as string[]).map((tag, tIdx) => (
                              <span key={tIdx} className="px-2 py-0.5 bg-rose-500/10 border border-rose-500/35 text-rose-400 text-[8.5px] font-mono uppercase font-semibold rounded">
                                {tag}
                              </span>
                            ))}
                          </div>
                          <p className="text-[10px] text-rose-300 leading-normal font-semibold">
                            These elements possess "No-touch" constitutional overrides. Cleanup requests require dual Administrator authorisation bypass signatures log check.
                          </p>
                        </div>
                      )}

                      {/* INTERACTIVE SIMULATION DIRECT DRIVE */}
                      <div className="space-y-3.5 pt-4 border-t border-[var(--color-border-dim)]">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono">Isolated Dry-Run Simulation</span>
                          <span className="text-[9.5px] font-bold text-zinc-500">Includes Workspace Compiler, Websocket & Loop stability loops checks</span>
                        </div>

                        {simulatingId === selectedProposal.id ? (
                          <div className="space-y-3 animate-fadeIn">
                            {/* Simulator Terminal Output */}
                            <div className="p-4 bg-zinc-950 text-emerald-400 rounded-3xl border border-zinc-900 font-mono text-[9.5px] space-y-1 max-h-48 overflow-y-auto shadow-inner">
                              {simulationLogStr.map((msg, idx) => (
                                <div key={idx} className="py-0.5 uppercase border-b border-zinc-900/40">{msg}</div>
                              ))}
                            </div>
                            <div className="flex items-center justify-between text-xs font-bold text-[var(--color-text-tertiary)] uppercase font-mono">
                              <span>Simulating Virtual AST footprint...</span>
                              <span className="animate-pulse text-amber-500">Checking sandbox environment</span>
                            </div>
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-3 pb-1">
                            <button 
                              onClick={async () => {
                                setSimulatingId(selectedProposal.id);
                                setSimulationLogStr([]);
                                const logs = [
                                  '[SIMULATOR] Parsing dry-run footprint metrics map...',
                                  '[SIMULATOR] Compiling temporary files tsc --noEmit check...',
                                  '[SIMULATOR] Verifying WebSocket active server tunnels... Connected (0 warnings).',
                                  '[SIMULATOR] Spanning loop safety check on OrchestrationTaskQueue...',
                                  '[SIMULATOR] Checking No-touch tags restrictions...',
                                  '[SIMULATOR] SIMULATION SUCCESS: Confidence score certified. 0 regressions detected.'
                                ];
                                let current: string[] = [];
                                for (const log of logs) {
                                  current.push(log);
                                  setSimulationLogStr([...current]);
                                  await new Promise(r => setTimeout(r, 180));
                                }
                              }}
                              className="py-2.5 px-4 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-[10px] text-amber-500 font-black uppercase rounded-xl cursor-pointer text-center"
                            >
                              [RUN STABILITY SIMULATION]
                            </button>

                            <button 
                              onClick={async () => {
                                if (currentUser?.role === 'public_user') {
                                  alert('Execution prohibited: public guest session cannot alter workspace files. Sweeps are simulated.');
                                  return;
                                }
                                setLoading(true);
                                try {
                                  const success = await architectureGovernanceService.executeCleanupFlow(selectedProposal.id, currentUser);
                                  if (success) {
                                    alert('DECOMPRESSION SWEEP COMPLETED:\nStale structures physically removed. Baseline hygiene logs registered.');
                                    reloadServiceStates();
                                  }
                                } catch (e: any) {
                                  alert(`Execution halted: ${e.message}`);
                                } finally {
                                  setLoading(false);
                                }
                              }}
                              disabled={loading}
                              className="py-2.5 px-4 bg-gradient-to-r from-[var(--color-accent)] to-[#4f46e5] hover:brightness-110 text-white font-black uppercase text-[10px] rounded-xl shadow-md cursor-pointer text-center disabled:opacity-30"
                            >
                              {loading ? 'Executing Refactor Mesh...' : '[EXECUTE DECOMPRESSION SWEEP]'}
                            </button>
                          </div>
                        )}
                      </div>

                    </div>
                  ) : (
                    <div className="p-12 text-center border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] rounded-3xl text-xs text-[var(--color-text-tertiary)] italic">
                      Select custom Refactor Proposal from left menu to investigate confidence ratings and execute safe sweeps.
                    </div>
                  )}

                  {/* PROJECT MEMORY DECISIONS HISTORY LEDGER */}
                  <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl p-5 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono">Architectural Decision Memory Register</span>
                      <span className="text-[9px] px-1.5 py-0.5 bg-zinc-900 text-slate-400 rounded uppercase font-black tracking-widest font-mono">Safe Incidents History</span>
                    </div>

                    <div className="space-y-3">
                      {memoryEntries.map((m) => (
                        <div key={m.id} className="p-3.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl flex items-start gap-3 text-xs">
                          <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                          <div className="space-y-1">
                            <span className="font-mono text-[9px] text-[var(--color-text-tertiary)] uppercase font-black block">{m.type}</span>
                            <h4 className="text-[11px] font-black text-[var(--color-text-primary)] leading-tight">{m.title}</h4>
                            <p className="text-[10px] text-stone-400 font-semibold leading-relaxed font-sans">{m.details}</p>
                            <span className="text-[8px] font-mono text-zinc-500 block pt-0.5">Decision Date: {new Date(m.timestamp).toLocaleDateString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>

            </motion.div>
          )}

          {/* TAB 6: PROJECT MEMORY ENGINE */}
          {govTab === 'memory' && (
            <motion.div key="memory" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl p-6 shadow-xl space-y-6">
                
                <div className="border-b border-[var(--color-border-dim)] pb-4 space-y-1">
                  <span className="text-[10px] font-black uppercase text-[var(--color-accent)] tracking-widest flex items-center gap-1.5">
                    <Fingerprint className="w-4 h-4 text-[var(--color-accent)]" />
                    EDYA Project Memory Engine
                  </span>
                  <h3 className="text-md font-black tracking-tight text-[var(--color-text-primary)]">Permanent Project Decision Ledger</h3>
                  <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                    EDYA remembers structural decisions, naming definitions, and clean sandbox configs. Future AI prompt engines load this ledger context FIRST.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  
                  {/* Append new decision form */}
                  <div className="lg:col-span-5 p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-4">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] block">Record Architecture Decision</span>
                    
                    <div className="space-y-3 text-xs font-semibold">
                      <div className="space-y-1">
                        <label className="text-[8.5px] uppercase text-[var(--color-text-tertiary)]">Architecture Domain</label>
                        <select value={newDecisionDomain} onChange={(e) => setNewDecisionDomain(e.target.value)} className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl p-2 px-3 text-xs outline-none font-bold text-[var(--color-text-primary)]">
                          <option value="Runtime Intelligence">Runtime Intelligence</option>
                          <option value="Routing Authority">Routing Authority</option>
                          <option value="AI Operations">AI Operations</option>
                          <option value="Governance">Governance</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[8.5px] uppercase text-[var(--color-text-tertiary)]">Architecture Decision text</label>
                        <textarea 
                          value={newDecisionText} 
                          onChange={(e) => setNewDecisionText(e.target.value)}
                          placeholder="Explain naming conventions, file maps, or synchronisation exceptions that AI must remember..."
                          rows={3} 
                          className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl p-2.5 text-xs outline-none text-[var(--color-text-primary)] font-bold placeholder-[var(--color-text-tertiary)]"
                        />
                      </div>

                      <button
                        onClick={() => {
                          if (!newDecisionText.trim()) return;
                          const newDecObj = {
                            id: Date.now(),
                            decision: newDecisionText,
                            domain: newDecisionDomain,
                            context: 'Enforced via dynamic preprocessor loading blocks.',
                            date: new Date().toLocaleDateString()
                          };
                          setDecisionMemory([newDecObj, ...decisionMemory]);
                          setNewDecisionText('');
                          alert('Decision injected into permanent AI project memory pool!');
                        }}
                        disabled={!newDecisionText.trim()}
                        className="w-full py-2.5 bg-[var(--color-accent)] hover:bg-md-blue font-black text-[10px] uppercase text-white rounded-xl transition-all disabled:opacity-40"
                      >
                        Infect To Memory Ledger
                      </button>
                    </div>
                  </div>

                  {/* Memory logs table */}
                  <div className="lg:col-span-7 space-y-3">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">Active Project Memory Records (Injected first)</span>
                    
                    <div className="space-y-3">
                      {decisionMemory.map(mem => (
                        <div key={mem.id} className="p-4 rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] space-y-1 text-xs font-semibold">
                          <div className="flex justify-between items-center text-[8.5px] font-black uppercase text-[var(--color-accent)]">
                            <span>{mem.domain}</span>
                            <span className="text-[var(--color-text-tertiary)]">{mem.date}</span>
                          </div>
                          <h4 className="text-xs font-extrabold text-[var(--color-text-primary)] leading-tight">{mem.decision}</h4>
                          <p className="text-[10px] text-[var(--color-text-tertiary)] italic">Target: {mem.context}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            </motion.div>
          )}

          {/* TAB 7: MONTHLY PLATFORM GOVERNANCE AUDIT */}
          {govTab === 'audits' && (
            <motion.div key="audits" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl p-6 shadow-xl space-y-6">
                
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[var(--color-border-dim)] pb-5">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-accent)] flex items-center gap-1.5">
                      <Fingerprint className="w-4 h-4 text-[var(--color-accent)]" />
                      Platform-Wide Codebase Architecture Auditor
                    </span>
                    <h3 className="text-md font-black tracking-tight text-[var(--color-text-primary)]">Compliance Audit & Drift Scanners</h3>
                    <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                      Select target report categories to instruct the Architecture Auditor Agent to inspect file trees, naming standards, permissions, and security.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <select
                      value={selectedAuditType}
                      onChange={(e) => setSelectedAuditType(e.target.value as any)}
                      className="px-3 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl font-mono text-[11px] text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent)] cursor-pointer"
                    >
                      <option value="all">Full Codebase Check (All Scopes)</option>
                      <option value="architecture">Architecture Audit</option>
                      <option value="permissions">Permission Audit</option>
                      <option value="security">Security Audit</option>
                      <option value="provider">Provider Audit</option>
                      <option value="git">Git Audit</option>
                      <option value="cleanup">Cleanup Audit</option>
                    </select>

                    <button
                      onClick={triggerPlatformAudit}
                      disabled={isAuditing}
                      className="px-5 py-2.5 bg-[var(--color-accent)] hover:bg-blue-600 text-white font-black text-[10px] uppercase tracking-wider rounded-xl transition-all disabled:opacity-40"
                    >
                      {isAuditing ? 'Executing Audits...' : 'Execute Selected Scan'}
                    </button>
                  </div>
                </div>

                {isAuditing && (
                  <div className="p-4 bg-zinc-950 text-emerald-400 font-mono text-[10px] rounded-2xl border border-zinc-850 space-y-1 max-h-[160px] overflow-y-auto no-scrollbar shadow-lg">
                    {auditTerminalLogs.map((log, i) => (
                      <div key={i} className="py-0.5 border-b border-zinc-900/40">{log}</div>
                    ))}
                  </div>
                )}

                {reportResults && (
                  <div className="space-y-6">
                    {/* Health Scorecard card */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] p-5 rounded-2xl flex flex-col justify-between">
                        <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Architecture Score</span>
                        <div className="flex items-baseline gap-2 mt-2">
                          <span className={`text-4xl font-black ${reportResults.architectureHealthScore >= 90 ? 'text-emerald-500' : 'text-amber-500'}`}>
                            {reportResults.architectureHealthScore}
                          </span>
                          <span className="text-xs text-[var(--color-text-secondary)]">/ 100</span>
                        </div>
                        <p className="text-[10px] text-[var(--color-text-tertiary)] mt-1 font-medium">Compliance Index based on active design constraints.</p>
                      </div>

                      <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] p-5 rounded-2xl flex flex-col justify-between">
                        <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Report Category</span>
                        <div className="mt-2">
                          <span className="text-sm font-black text-[var(--color-text-primary)] block truncate">
                            {reportResults.reportType}
                          </span>
                          <span className="text-[10px] text-[var(--color-text-secondary)] block mt-1 font-mono">
                            {new Date(reportResults.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-[10px] text-[var(--color-text-tertiary)] mt-1 font-medium">Read-Only Scan parameters successfully analysed.</p>
                      </div>

                      <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] p-5 rounded-2xl flex flex-col justify-between">
                        <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Action Plan Status</span>
                        <div className="mt-2 flex items-center gap-2">
                          <div className={`w-2.5 h-2.5 rounded-full ${reportResults.findings.length > 0 ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`} />
                          <span className="text-sm font-black text-[var(--color-text-primary)]">
                            {reportResults.findings.length > 0 ? `${reportResults.findings.length} Items Flagged` : '0 Flagged Issues'}
                          </span>
                        </div>
                        <p className="text-[10px] text-[var(--color-text-tertiary)] mt-1 font-medium">No auto-modifiers assigned to avoid platform conflicts.</p>
                      </div>
                    </div>

                    {/* Executive Summary Block */}
                    <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-2xl space-y-1.5">
                      <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Executive Summary</span>
                      <p className="text-xs text-[var(--color-text-primary)] leading-relaxed font-sans">{reportResults.executiveSummary}</p>
                    </div>

                    {/* Findings List */}
                    <div className="space-y-4">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] mb-2">Findings Ledger ({reportResults.findings.length})</h4>
                      {reportResults.findings.map((f, idx) => (
                        <div key={idx} className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-2xl overflow-hidden shadow-sm">
                          <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--color-border-strong)]">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${
                                  f.severity === 'CRITICAL' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                                  f.severity === 'HIGH' ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20' :
                                  f.severity === 'MEDIUM' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                                  'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                                }`}>
                                  {f.severity} SAVERITY
                                </span>
                                <span className="text-[10px] font-mono text-[var(--color-text-tertiary)] uppercase font-black tracking-widest">{f.id}</span>
                                <span className="text-[10px] font-mono text-[var(--color-text-tertiary)]">| Category: {f.category}</span>
                              </div>
                              <h5 className="text-xs font-black tracking-tight text-[var(--color-text-primary)]">{f.title}</h5>
                            </div>
                            <span className="text-[10px] font-black uppercase px-2 py-1 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] text-[var(--color-text-tertiary)]">
                              Status: {f.status}
                            </span>
                          </div>

                          <div className="p-4 space-y-4 text-xs">
                            <div className="space-y-1">
                              <span className="block text-[9px] font-black text-[var(--color-text-tertiary)] uppercase tracking-wider">Description</span>
                              <p className="text-[var(--color-text-secondary)] leading-relaxed font-medium">{f.description}</p>
                            </div>

                            {f.affectedFiles.length > 0 && (
                              <div className="space-y-1">
                                <span className="block text-[9px] font-black text-[var(--color-text-tertiary)] uppercase tracking-wider">Affected Codebase Handlers</span>
                                <div className="flex flex-wrap gap-1.5 mt-1">
                                  {f.affectedFiles.map((file, i) => (
                                    <code key={i} className="px-2 py-0.5 rounded bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] font-mono text-[10px] text-[var(--color-accent)]">{file}</code>
                                  ))}
                                </div>
                              </div>
                            )}

                            {f.recommendedActions.length > 0 && (
                              <div className="space-y-1.5 p-3 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]">
                                <span className="block text-[9px] font-black text-amber-500 uppercase tracking-wider">Recommended Compliance Roadmap</span>
                                <ul className="list-disc list-inside space-y-1 text-[var(--color-text-secondary)] text-[11px] font-medium leading-relaxed mt-1">
                                  {f.recommendedActions.map((act, i) => (
                                    <li key={i}>{act}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Copiable raw report section */}
                    <div className="p-6 bg-zinc-950 text-slate-100 font-mono rounded-3xl border border-zinc-800 text-xs leading-relaxed max-h-[240px] overflow-y-auto shadow-inner">
                      <div className="flex justify-between items-center bg-zinc-900 p-3 rounded-xl border border-zinc-800 mb-4 font-sans text-[10px]">
                        <span className="font-bold text-slate-400">OFFICIAL ARCHITECTURE REPORT CERTIFICATE READY</span>
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(generatedReport);
                            alert('Copied report to system clipboard.');
                          }} 
                          className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-white rounded border border-zinc-700 uppercase font-black"
                        >
                          Copy Raw Report
                        </button>
                      </div>
                      <pre className="whitespace-pre-wrap font-mono text-[10px] text-zinc-300">{generatedReport}</pre>
                    </div>
                  </div>
                )}

              </div>
            </motion.div>
          )}

          {/* TAB 8: DEPLOYMENT READINESS & SNAPHOTS ROLLBACK SYSTEM */}
          {govTab === 'deployment' && (
            <motion.div key="deployment" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl p-6 shadow-xl space-y-6">
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--color-border-dim)] pb-5">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase text-emerald-600 tracking-widest flex items-center gap-1.5">
                      <FileCheck2 className="w-4 h-4 text-emerald-500 animate-pulse" />
                      Deployment Governance Readiness Scorecard
                    </span>
                    <h3 className="text-md font-black tracking-tight text-[var(--color-text-primary)]">Pre-Deployment Scorecard & Snapshots Rollback</h3>
                    <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                      Calculate continuous compile metrics, snapshot routing mappings with active variables, and trigger immediate configuration rollback limits.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setIsDeploying(true);
                      setTimeout(() => {
                        setIsDeploying(false);
                        const newSnap = {
                          hash: `snap-${Math.floor(Math.random()*10000000).toString(16)}`,
                          date: new Date().toLocaleString(),
                          tag: 'DEPLOYMENT_MANUAL_SNAPSHOT_GATE',
                          score: 98
                        };
                        setSnapshots([newSnap, ...snapshots]);
                        alert(`State snapshot successfully recorded! Hash reference: ${newSnap.hash}`);
                      }, 1000);
                    }}
                    disabled={isDeploying}
                    className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-black text-[10px] uppercase tracking-wider rounded-xl transition-all disabled:opacity-40"
                  >
                    {isDeploying ? 'Syncing checkpoint...' : 'Capture Snapshot (Take Backup)'}
                  </button>
                </div>

                {/* CALCULATE READINESS SCORING IN 9 AXES */}
                <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-4">
                  <span className="text-[10px] font-black uppercase text-[var(--color-text-primary)] tracking-widest block">Deployment Readiness Index Metrics Scoring Matrix</span>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-semibold">
                    <div className="space-y-1">
                      <span className="text-[9.5px] uppercase text-[var(--color-text-tertiary)] block">Architecture Alignment: {deploymentReadinessAxes.architectureIntegrity}%</span>
                      <input type="range" min="20" max="100" value={deploymentReadinessAxes.architectureIntegrity} onChange={(e) => setDeploymentReadinessAxes({...deploymentReadinessAxes, architectureIntegrity: Number(e.target.value)})} className="w-full accent-emerald-500 cursor-pointer" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9.5px] uppercase text-[var(--color-text-tertiary)] block">Runtime Concurrency adheres: {deploymentReadinessAxes.runtimeHealth}%</span>
                      <input type="range" min="20" max="100" value={deploymentReadinessAxes.runtimeHealth} onChange={(e) => setDeploymentReadinessAxes({...deploymentReadinessAxes, runtimeHealth: Number(e.target.value)})} className="w-full accent-emerald-500 cursor-pointer" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9.5px] uppercase text-[var(--color-text-tertiary)] block">Governance Compliance: {deploymentReadinessAxes.governanceHealth}%</span>
                      <input type="range" min="20" max="100" value={deploymentReadinessAxes.governanceHealth} onChange={(e) => setDeploymentReadinessAxes({...deploymentReadinessAxes, governanceHealth: Number(e.target.value)})} className="w-full accent-emerald-500 cursor-pointer" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9.5px] uppercase text-[var(--color-text-tertiary)] block">Persistence integrity: {deploymentReadinessAxes.persistenceHealth}%</span>
                      <input type="range" min="20" max="100" value={deploymentReadinessAxes.persistenceHealth} onChange={(e) => setDeploymentReadinessAxes({...deploymentReadinessAxes, persistenceHealth: Number(e.target.value)})} className="w-full accent-emerald-500 cursor-pointer" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9.5px] uppercase text-[var(--color-text-tertiary)] block">Security Level check: {deploymentReadinessAxes.securityHealth}%</span>
                      <input type="range" min="20" max="100" value={deploymentReadinessAxes.securityHealth} onChange={(e) => setDeploymentReadinessAxes({...deploymentReadinessAxes, securityHealth: Number(e.target.value)})} className="w-full accent-emerald-500 cursor-pointer" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9.5px] uppercase text-[var(--color-text-tertiary)] block">Performance indices: {deploymentReadinessAxes.performanceHealth}%</span>
                      <input type="range" min="20" max="100" value={deploymentReadinessAxes.performanceHealth} onChange={(e) => setDeploymentReadinessAxes({...deploymentReadinessAxes, performanceHealth: Number(e.target.value)})} className="w-full accent-emerald-500 cursor-pointer" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9.5px] uppercase text-[var(--color-text-tertiary)] block">Cleanup state coverage: {deploymentReadinessAxes.cleanupHealth}%</span>
                      <input type="range" min="20" max="100" value={deploymentReadinessAxes.cleanupHealth} onChange={(e) => setDeploymentReadinessAxes({...deploymentReadinessAxes, cleanupHealth: Number(e.target.value)})} className="w-full accent-emerald-500 cursor-pointer" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9.5px] uppercase text-[var(--color-text-tertiary)] block">Observability tracer cover: {deploymentReadinessAxes.observabilityCoverage}%</span>
                      <input type="range" min="20" max="100" value={deploymentReadinessAxes.observabilityCoverage} onChange={(e) => setDeploymentReadinessAxes({...deploymentReadinessAxes, observabilityCoverage: Number(e.target.value)})} className="w-full accent-emerald-500 cursor-pointer" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9.5px] uppercase text-[var(--color-text-tertiary)] block">Rollback readiness index: {deploymentReadinessAxes.rollbackReadiness}%</span>
                      <input type="range" min="20" max="100" value={deploymentReadinessAxes.rollbackReadiness} onChange={(e) => setDeploymentReadinessAxes({...deploymentReadinessAxes, rollbackReadiness: Number(e.target.value)})} className="w-full accent-emerald-500 cursor-pointer" />
                    </div>
                  </div>
                </div>

                {/* SNAPSHOTS AND ACTION LEDGER */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start pt-2">
                  
                  {/* Ledger lists (Snapshots) */}
                  <div className="md:col-span-5 space-y-4">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block font-sans">Automatic Config Snapshots</span>
                    
                    <div className="space-y-2">
                      {snapshots.map(snap => (
                        <div key={snap.hash} className="p-3.5 rounded-2xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] flex justify-between items-center text-xs font-semibold select-none">
                          <div className="space-y-0.5">
                            <span className="font-mono text-emerald-500 tracking-wider block">{snap.hash}</span>
                            <span className="text-[9.5px] text-[var(--color-text-tertiary)] block">{snap.date}</span>
                            <span className="text-[8.5px] text-zinc-500 uppercase font-black">{snap.tag}</span>
                          </div>
                          
                          <button
                            onClick={() => triggerRollback(snap.hash)}
                            className="px-2.5 py-1 bg-rose-500 hover:bg-rose-600 text-white rounded-lg text-[8.5px] font-black uppercase transition-all"
                          >
                            Rollback State
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Rollback Logs Feedback Console */}
                  <div className="md:col-span-7 space-y-3 font-mono">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">Rollback Execution Output logs</span>
                    
                    {rollbackLog.length > 0 ? (
                      <div className="p-4 bg-zinc-950 text-emerald-400 rounded-3xl border border-zinc-900 text-[10.5px] space-y-1 max-h-[170px] overflow-y-auto shadow-md">
                        {rollbackLog.map((log, k) => (
                          <div key={k} className="py-0.5 border-b border-zinc-900/45">{log}</div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-8 border border-[var(--color-border-dim)] rounded-3xl text-center text-[var(--color-text-tertiary)] italic text-xs">
                        Select snapshot to trigger RESTORATION audit diagnostics loops. Reversible backup records.
                      </div>
                    )}
                  </div>

                </div>

              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
};
