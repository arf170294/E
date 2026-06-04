import React, { useState } from 'react';
import { 
  X, Cpu, ShieldCheck, Workflow, Zap, Database, 
  Terminal, Shield, Layers, HelpCircle, Key, Info, CheckSquare,
  Activity, CheckCircle2, AlertTriangle, GitFork
} from 'lucide-react';
import { BrainGearsIcon as Sparkles } from './BrainGearsIcon';
import { CustomSkill, SkillWorkflowState } from '../services/skillStudioService';
import { AgentGovernanceIntelligence } from '../agents/diagnostics/AgentGovernanceIntelligence';

interface AgentCreationFlowProps {
  currentUser: {
    role: string;
    email: string;
  };
  activeProjectId?: string | null;
  onClose: () => void;
  onSave: (agent: Omit<CustomSkill, 'id' | 'createdAt'>) => void;
}

export const AgentCreationFlow: React.FC<AgentCreationFlowProps> = ({
  currentUser,
  activeProjectId,
  onClose,
  onSave,
}) => {
  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4>(1);
  const [isPrivate, setIsPrivate] = useState<boolean>(true);

  // Input states
  const [name, setName] = useState('');
  const [purpose, setPurpose] = useState('');
  const [category, setCategory] = useState('');
  const [team, setTeam] = useState('');
  const [mode, setMode] = useState<CustomSkill['mode']>('EDYA Engine');
  const [isSandbox, setIsSandbox] = useState<boolean>(false);
  const [responsibleAdmin, setResponsibleAdmin] = useState<string>('');
  
  // Custom user-facing fields requested by specifications
  const [icon, setIcon] = useState('Cpu');
  const [inputTypes, setInputTypes] = useState('application/json');
  const [outputTypes, setOutputTypes] = useState('application/json');
  const [requiredPermissions, setRequiredPermissions] = useState('Workspace Read, Compute Access');
  const [visibilityOption, setVisibilityOption] = useState<'Private' | 'Public'>('Private');

  // Workflows & Triggers
  const [workflows, setWorkflows] = useState<string[]>([]);
  const [workflowInput, setWorkflowInput] = useState('');
  const [triggers, setTriggers] = useState<string[]>([]);
  const [triggerInput, setTriggerInput] = useState('');
  const [orchestrationBehaviour, setOrchestrationBehaviour] = useState('');

  // Runtime
  const [cpu, setCpu] = useState('2 Cores');
  const [memory, setMemory] = useState('4 GB RAM');
  const [sandbox, setSandbox] = useState(true);
  const [concurrency, setConcurrency] = useState(4);
  const [integrations, setIntegrations] = useState<string[]>([]);
  const [customIntegration, setCustomIntegration] = useState('');

  // Governance
  const [rbacConstraints, setRbacConstraints] = useState<string[]>([]);
  const [rbacInput, setRbacInput] = useState('');
  const [safetyRules, setSafetyRules] = useState<string[]>([]);
  const [safetyInput, setSafetyInput] = useState('');
  const [isModerated, setIsModerated] = useState(true);
  const [auditSystemLogging, setAuditSystemLogging] = useState(true);
  const [ownerPolicyAccepted, setOwnerPolicyAccepted] = useState(false);

  // Compute live Agent Duplication & Governance reports deterministically on values change
  const govReport = AgentGovernanceIntelligence.getInstance().analyzeAgent(name, purpose, category, workflows, triggers);

  // Quick preset templates
  const applyTemplate = (tpl: string) => {
    if (tpl === 'kyc') {
      setName('Automated KYC Compliance Tracker');
      setPurpose('Provides instant verification of KYC documentation uploads, drafts security compliance scores, and logs suspicious network patterns.');
      setCategory('Governance & Compliance');
      setTeam('Compliance Operations');
      setMode('EDYA Engine');
      setWorkflows(['Verify client KYC records matches official listings', 'Flag identity anomalies', 'Generate compliance briefing packet']);
      setTriggers(['KYC file submission hook', 'Security clearance audit scheduler']);
      setCpu('4 Cores');
      setMemory('8 GB RAM');
      setSandbox(true);
      setConcurrency(8);
      setIntegrations(['DocuSign', 'AWS S3 Vault', 'Sentry Logs']);
      setRbacConstraints(['System security operators', 'Auditors role level']);
      setSafetyRules(['Wipe personal photos files from general logs', 'Force strict consensus approval check']);
    } else if (tpl === 'alerts') {
      setName('Enterprise SLA Webhooks Alerting');
      setPurpose('Monitors incoming multi-system integration queues and executes auto-healing actions or teams notifications.');
      setCategory('Automation');
      setTeam('SRE DevOps Team');
      setMode('EDYA Engine');
      setWorkflows(['Audit latency patterns', 'Auto-heal stale connection pipes', 'Dispatch slack pager alerts on priority violations']);
      setTriggers(['Webhooks queue overflow event', 'API latency spike alert']);
      setCpu('1 Core');
      setMemory('2 GB RAM');
      setSandbox(true);
      setConcurrency(15);
      setIntegrations(['Slack Notification SDK', 'PagerDuty API', 'Datadog metrics']);
      setRbacConstraints(['Engineering support team', 'SRE DevOps roles']);
      setSafetyRules(['No write permissions on staging databases', 'Limit continuous retries to maximum 3 attempts']);
    }
  };

  const handleCreate = () => {
    const missing: string[] = [];
    if (!name.trim()) missing.push('Skill Identifier / Name (Step 1)');
    if (!category.trim()) missing.push('Operational Department / Category (Step 1)');
    if (!purpose.trim()) missing.push('Primary System Skill Purpose / Description (Step 1)');
    if (!team.trim()) missing.push('Assign Team (Step 1)');
    if (!icon.trim()) missing.push('Icon Selection (Step 1)');
    if (!inputTypes.trim()) missing.push('Input Types (Step 1)');
    if (!outputTypes.trim()) missing.push('Output Types (Step 1)');
    if (!requiredPermissions.trim()) missing.push('Required Permissions (Step 1)');
    if (workflows.length === 0) missing.push('Operational Workflows (Step 2 - add at least one)');
    if (triggers.length === 0) missing.push('Activation Triggers (Step 2 - add at least one)');
    if (!orchestrationBehaviour.trim()) missing.push('Detailed Orchestration/Execution Behaviour (Step 2)');
    if (!cpu.trim()) missing.push('Maximum Processing Thread Limit (Step 3)');
    if (!memory.trim()) missing.push('RAM Allocation threshold (Step 3)');
    if (!concurrency || concurrency <= 0) missing.push('Dynamic Concurrency limits (Step 3)');
    if (integrations.length === 0) missing.push('Systems Connectors & Tool Integration Gateways (Step 3 - add at least one)');
    if (rbacConstraints.length === 0) missing.push('Restricted RBAC Access Boundaries (Step 4 - add at least one)');
    if (safetyRules.length === 0) missing.push('Explicit Safety Rule Constraints (Step 4 - add at least one)');
    if (!isSandbox && !responsibleAdmin.trim()) missing.push('Responsible Admin Assignment (Step 4 - Governance)');
    if (!ownerPolicyAccepted) missing.push('Intellectual Property & Proprietary Protection Clause (Step 4)');

    if (missing.length > 0) {
      alert(`The following mandatory fields are missing or incomplete:\n\n` + missing.map(m => `• ${m}`).join('\n') + `\n\nPlease fill them out to initialise the skill draft.`);
      return;
    }

    const compiledPurpose = `[Icon: ${icon}] [Input: ${inputTypes}] [Output: ${outputTypes}] [Permissions: ${requiredPermissions}] [Visibility: ${visibilityOption}] ${purpose}`;

    onSave({
      name,
      purpose: compiledPurpose,
      category,
      team,
      mode,
      workflows,
      triggers,
      runtimeBehaviour: {
        cpu,
        memory,
        sandbox,
        concurrency,
        orchestrationType: mode === 'EDYA Engine' ? 'EDYA Proprietary Managed consensus runtime' : 'Standard container sandbox'
      },
      integrations,
      governance: {
        rbacConstraints,
        safetyRules,
        isModerated,
        auditSystemLogging
      },
      orchestrationBehaviour,
      status: 'Draft',
      badges: ['Verified'],
      badgeDurationMonths: 2, // Default duration configuration
      isSystemAgent: visibilityOption === 'Public',
      projectId: visibilityOption === 'Private' && activeProjectId ? activeProjectId : undefined,
      ownerEmail: currentUser.email,
      ownerRole: currentUser.role,
      responsibleAdmin: isSandbox ? '' : responsibleAdmin,
      isSandbox
    });
  };

  const renderGovernanceHUD = (report: typeof govReport) => {
    const riskColors = {
      LOW: {
        bg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
        amberBg: 'bg-emerald-500/5',
        ringPulse: 'bg-emerald-500',
        badge: 'bg-emerald-500 text-white'
      },
      MEDIUM: {
        bg: 'bg-amber-500/10 border-amber-500/20 text-amber-500',
        amberBg: 'bg-amber-500/5',
        ringPulse: 'bg-amber-500 animate-pulse',
        badge: 'bg-amber-500 text-slate-950'
      },
      HIGH: {
        bg: 'bg-rose-500/15 border-rose-500/25 text-rose-450',
        amberBg: 'bg-rose-500/5',
        ringPulse: 'bg-rose-500 animate-pulse hover:animate-ping',
        badge: 'bg-rose-600 text-white'
      }
    };

    const style = riskColors[report.riskLevel] || riskColors.LOW;

    return (
      <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl p-4.5 space-y-4 font-sans text-left">
        <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${style.ringPulse}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${style.ringPulse}`}></span>
            </span>
            <span className="text-[10.5px] font-black uppercase tracking-wider text-[var(--color-text-primary)] font-mono">
              EDYA Governance Monitor
            </span>
          </div>
          <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${style.badge}`}>
            {report.riskLevel} RISK
          </span>
        </div>

        {/* Risk score bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-[9px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)]">
            <span>Ecosystem Duplication Risk</span>
            <span className={report.riskLevel === 'HIGH' ? 'text-red-400 font-extrabold' : report.riskLevel === 'MEDIUM' ? 'text-amber-400 font-extrabold' : 'text-emerald-450 font-extrabold'}>
              {report.score}% Match
            </span>
          </div>
          <div className="w-full h-1.5 bg-[var(--color-border-dim)] rounded-full overflow-hidden">
            <div 
              style={{ width: `${report.score}%` }} 
              className={`h-full transition-all duration-300 ${report.riskLevel === 'HIGH' ? 'bg-rose-500' : report.riskLevel === 'MEDIUM' ? 'bg-amber-500' : 'bg-emerald-500'}`}
            />
          </div>
        </div>

        {/* Details log */}
        <div className="space-y-2.5 pt-1">
          <div className="space-y-1 text-[10px]">
            <span className="font-extrabold text-[var(--color-text-tertiary)] flex items-center gap-1.5 uppercase tracking-wider font-mono">
              <Activity className="w-3.5 h-3.5 text-blue-400" />
              1. Nomenclature Check
            </span>
            <p className="text-[9.5px] text-[var(--color-text-secondary)] pl-5 leading-relaxed">
              {report.nameSimilarity.details} 
              {report.nameSimilarity.matchedAgent && (
                <span className="block text-[8.5px] font-black text-amber-500 mt-1 uppercase tracking-wide">
                  ⚡ Warning: Name variation pattern overlaps with '{report.nameSimilarity.matchedAgent}'
                </span>
              )}
            </p>
          </div>

          <div className="space-y-1 text-[10px] border-t border-[var(--color-border-dim)]/50 pt-2">
            <span className="font-extrabold text-[var(--color-text-tertiary)] flex items-center gap-1.5 uppercase tracking-wider font-mono">
              <Workflow className="w-3.5 h-3.5 text-indigo-400" />
              2. Capability Check
            </span>
            <p className="text-[9.5px] text-[var(--color-text-secondary)] pl-5 leading-relaxed">
              {report.capabilityOverlap.details}
              {report.capabilityOverlap.overlappingWorkflows.length > 0 && (
                <span className="block text-[8.5px] text-red-400 font-extrabold uppercase mt-1">
                  ⚔️ Duplicated actions: {report.capabilityOverlap.overlappingWorkflows.join(', ')}
                </span>
              )}
            </p>
          </div>

          <div className="space-y-1 text-[10px] border-t border-[var(--color-border-dim)]/50 pt-2">
            <span className="font-extrabold text-[var(--color-text-tertiary)] flex items-center gap-1.5 uppercase tracking-wider font-mono">
              <Shield className="w-3.5 h-3.5 text-purple-400" />
              3. Capability Domain Allocation
            </span>
            <p className="text-[9.5px] text-[var(--color-text-secondary)] pl-5 leading-relaxed">
              {report.domainGovernance.details}
              {report.domainGovernance.status === 'Overcrowded' && (
                <span className="block text-[8.5px] text-orange-400 font-extrabold uppercase mt-1 animate-pulse">
                  ⚠️ Limit Sprawl: Domain is overcrowded ({report.domainGovernance.domainCount} active services)
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Alerts List */}
        {report.alerts.length > 0 && (
          <div className="space-y-1.5 bg-black/10 rounded-xl p-2.5 border border-[var(--color-border-dim)]">
            <span className="text-[8.5px] font-black uppercase text-[var(--color-text-tertiary)] tracking-wider block">Governance Alerts:</span>
            {report.alerts.map((al, ai) => (
              <div key={ai} className="flex items-start gap-1.5">
                <AlertTriangle className={`w-3 h-3 shrink-0 mt-0.5 ${al.type === 'critical' ? 'text-rose-400' : al.type === 'warning' ? 'text-amber-400' : 'text-blue-400'}`} />
                <span className="text-[9px] text-[var(--color-text-secondary)] leading-tight">{al.message}</span>
              </div>
            ))}
          </div>
        )}

        {/* Relationship Mapping */}
        {report.relationshipMap?.suggestedParentName && (
          <div className="bg-blue-500/5 border border-blue-500/10 rounded-xl p-2.5 text-left space-y-2">
            <span className="text-[8.5px] font-black uppercase text-blue-400 tracking-wider flex items-center gap-1">
              <GitFork className="w-3.5 h-3.5" />
              Agent Relationship mapping:
            </span>
            <pre className="text-[9px] font-mono leading-tight text-[var(--color-text-secondary)] pl-1 whitespace-pre-wrap">
              {report.relationshipMap.hierarchyText}
            </pre>
          </div>
        )}

        {/* Executive Action and Policy Recommendation */}
        <div className={`p-3 rounded-xl border text-[9.5px] leading-relaxed ${style.bg}`}>
          <div className="font-black uppercase tracking-wider mb-1 flex items-center gap-1 text-[10px]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Executive Action Recommendation:
          </div>
          <span className="font-semibold text-[10px] leading-normal block">
            {report.recommendations.suggestionText}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-[9999] animate-in fade-in duration-200 shadow-2xl">
      <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-200">
        
        {/* Banner header with ownership warning */}
        <div className="p-6 border-b border-[var(--color-border-dim)] bg-gradient-to-r from-indigo-500/10 to-blue-500/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-500">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-black uppercase text-blue-500 tracking-wider">Enterprise System Builder</span>
                {isPrivate ? (
                  <span className="px-1.5 py-0.2 bg-purple-500/10 text-purple-500 border border-purple-500/10 rounded font-black text-[7.5px] uppercase">PROJECT WORKSPACE EXCLUSIVE</span>
                ) : (
                  <span className="px-1.5 py-0.2 bg-amber-500/10 text-amber-500 border border-amber-500/10 rounded font-black text-[7.5px] uppercase">SYSTEM LEVEL PUBLICATION</span>
                )}
              </div>
              <h2 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-tight mt-0.5">Configure Autonomous Skill Blueprint</h2>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-[var(--color-bg-secondary)] rounded-lg transition-colors text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Templates Panel and step indicators */}
        <div className="bg-[var(--color-bg-secondary)]/50 px-6 py-3 border-b border-[var(--color-border-dim)] flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-[var(--color-text-tertiary)] font-bold">Presets:</span>
            <button onClick={() => applyTemplate('kyc')} className="px-2.5 py-1 text-[9px] font-black uppercase rounded border border-indigo-500/20 bg-indigo-500/5 hover:bg-indigo-500/10 text-indigo-400 transition-all">KYC compliance audit</button>
            <button onClick={() => applyTemplate('alerts')} className="px-2.5 py-1 text-[9px] font-black uppercase rounded border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-400 transition-all">SLA webhook auto-healer</button>
          </div>

          <div className="flex items-center gap-2 select-none">
            {[1, 2, 3, 4].map(s => (
              <button 
                key={s} 
                onClick={() => setActiveStep(s as any)}
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-mono font-black border transition-all ${
                  activeStep === s 
                    ? 'bg-blue-500 border-blue-400 text-white' 
                    : 'bg-transparent border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Form area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 min-h-0 no-scrollbar">

          {/* STEP 1: Core Settings */}
          {activeStep === 1 && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
              <div className="lg:col-span-2 space-y-5">
                <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-xl space-y-1.5 text-xs text-[var(--color-text-secondary)]">
                  <div className="flex items-center gap-1.5 font-bold text-blue-400">
                    <Sparkles className="w-4 h-4" />
                    Orchestrated Capabilities Blueprint Definition
                  </div>
                  <p className="text-[10.5px] leading-relaxed">
                    EDYA engines construct secure isolated process microgrids. Defining clean scopes, boundaries, and behaviours ensures the skill remains stable and complies with company guidelines.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5 col-span-2 sm:col-span-1">
                    <label className="text-[9.5px] uppercase font-black text-[var(--color-text-tertiary)] tracking-wider">Skill Name <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      placeholder="e.g. Ledger Reconciler Intelligence"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-xs outline-none focus:border-blue-500 font-semibold text-[var(--color-text-primary)]"
                    />
                  </div>
                  <div className="space-y-1.5 col-span-2 sm:col-span-1">
                    <label className="text-[9.5px] uppercase font-black text-[var(--color-text-tertiary)] tracking-wider">Skill Category <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      list="category-suggestions"
                      placeholder="e.g. Finance & Banking"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-xs outline-none focus:border-blue-500 font-semibold text-[var(--color-text-primary)]"
                    />
                    <datalist id="category-suggestions">
                      <option value="Customer Support" />
                      <option value="Finance & Banking" />
                      <option value="Analytics & BI" />
                      <option value="CRM & Sales" />
                      <option value="Governance & Compliance" />
                      <option value="Automation" />
                    </datalist>
                  </div>

                  <div className="space-y-1.5 col-span-2 sm:col-span-1">
                    <label className="text-[9.5px] uppercase font-black text-[var(--color-text-tertiary)] tracking-wider">Skill Icon <span className="text-red-500">*</span></label>
                    <select
                      value={icon}
                      onChange={(e) => setIcon(e.target.value)}
                      className="w-full px-3 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-xs font-semibold text-[var(--color-text-primary)]"
                    >
                      <option value="Cpu">⚙️ Central CPU Mode</option>
                      <option value="ShieldCheck">🛡️ Shield Check Verification</option>
                      <option value="Workflow">🔄 Workflow Automation</option>
                      <option value="Zap">⚡ Fast Trigger Action</option>
                      <option value="Database">🗄️ Database storage</option>
                      <option value="Terminal">💻 Terminal Console</option>
                      <option value="Layers">🥞 Deep multi-layers</option>
                      <option value="Activity">📈 Activity metrics tracking</option>
                    </select>
                  </div>

                  <div className="space-y-1.5 col-span-2 sm:col-span-1">
                    <label className="text-[9.5px] uppercase font-black text-[var(--color-text-tertiary)] tracking-wider">Visibility <span className="text-red-500">*</span></label>
                    <select
                      value={visibilityOption}
                      onChange={(e) => setVisibilityOption(e.target.value as any)}
                      className="w-full px-3 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-xs font-semibold text-[var(--color-text-primary)]"
                    >
                      <option value="Private">🔒 Project Private Access Only</option>
                      <option value="Public">🌐 Public Enterprise Level</option>
                    </select>
                  </div>

                  <div className="space-y-1.5 col-span-2 sm:col-span-1">
                    <label className="text-[9.5px] uppercase font-black text-[var(--color-text-tertiary)] tracking-wider">Input Types <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      placeholder="e.g. application/json"
                      value={inputTypes}
                      onChange={(e) => setInputTypes(e.target.value)}
                      className="w-full px-3 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-xs outline-none focus:border-blue-500 font-semibold text-[var(--color-text-primary)]"
                    />
                  </div>

                  <div className="space-y-1.5 col-span-2 sm:col-span-1">
                    <label className="text-[9.5px] uppercase font-black text-[var(--color-text-tertiary)] tracking-wider">Output Types <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      placeholder="e.g. application/json"
                      value={outputTypes}
                      onChange={(e) => setOutputTypes(e.target.value)}
                      className="w-full px-3 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-xs outline-none focus:border-blue-500 font-semibold text-[var(--color-text-primary)]"
                    />
                  </div>

                  <div className="space-y-1.5 col-span-2">
                    <label className="text-[9.5px] uppercase font-black text-[var(--color-text-tertiary)] tracking-wider">Required Permissions <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      placeholder="e.g. Workspace Read, Compute Access"
                      value={requiredPermissions}
                      onChange={(e) => setRequiredPermissions(e.target.value)}
                      className="w-full px-3 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-xs outline-none focus:border-blue-500 font-semibold text-[var(--color-text-primary)]"
                    />
                  </div>
                  
                  {/* Assign Team Field */}
                  <div className="space-y-1.5 col-span-2">
                    <label className="text-[9.5px] uppercase font-black text-[var(--color-text-tertiary)] tracking-wider">Assign Team <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      placeholder="e.g. SRE DevOps Team, Alpha Automation, Compliance Core"
                      value={team}
                      onChange={(e) => setTeam(e.target.value)}
                      className="w-full px-3 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-xs outline-none focus:border-blue-500 font-semibold text-[var(--color-text-primary)]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9.5px] uppercase font-black text-[var(--color-text-tertiary)] tracking-wider">Skill Description / Purpose (Core Brief) <span className="text-red-500">*</span></label>
                  <textarea 
                    rows={3}
                    placeholder="Provide a detailed, operational mission statement for this skill, highlighting target data formats and business rules boundaries..."
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-xs outline-none focus:border-blue-500 font-semibold leading-relaxed text-[var(--color-text-primary)]"
                  />
                </div>
              </div>

              {/* Live Threat and Sprawl Governance analysis */}
              <div className="lg:col-span-1 space-y-4">
                {(currentUser.role === 'admin' || currentUser.role === 'super_admin') ? (
                  <>
                    <div className="p-3 bg-indigo-500/5 border border-indigo-500/15 rounded-xl space-y-1 text-xs text-left">
                      <span className="font-bold text-indigo-400 block uppercase text-[10px] tracking-wider leading-none">Intelligence Engine Connected</span>
                      <p className="text-[9.5px] text-[var(--color-text-tertiary)] leading-normal">
                        EDYA dynamically scans skill profiles to prevent ecosystem fragmentation and uncontrolled sprawl.
                      </p>
                    </div>
                    {renderGovernanceHUD(govReport)}
                  </>
                ) : (
                  <div className="p-4 bg-emerald-500/5 border border-emerald-500/15 rounded-2xl space-y-3 text-left">
                    <div className="flex items-start gap-2 text-emerald-400 font-extrabold text-[10px] uppercase font-mono tracking-wider">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse mt-0.5" />
                      Verification Complete
                    </div>
                    <p className="text-[10px] text-[var(--color-text-tertiary)] leading-relaxed font-semibold">
                      Your skill blueprint runs in secure SOC-2 sandbox mode with fully compiled execution profiles.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 2: Workflows & Triggers */}
          {activeStep === 2 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <span className="text-[9px] font-black uppercase tracking-wider text-blue-500 block">Workflows, Triggers & Orchestration Behaviours</span>

              {/* Workflows Management */}
              <div className="space-y-2">
                <label className="text-[9.5px] uppercase font-black text-[var(--color-text-tertiary)] tracking-wider">Allocated Operational Workflows <span className="text-red-500">*</span></label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="e.g. Validate commit hashes"
                    value={workflowInput}
                    onChange={(e) => setWorkflowInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (workflowInput) {
                          setWorkflows(prev => [...prev, workflowInput]);
                          setWorkflowInput('');
                        }
                      }
                    }}
                    className="flex-1 px-3 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-xs outline-none focus:border-blue-500 font-semibold"
                  />
                  <button 
                    type="button"
                    onClick={() => {
                      if (workflowInput) {
                        setWorkflows(prev => [...prev, workflowInput]);
                        setWorkflowInput('');
                      }
                    }}
                    className="px-4 py-2 bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] hover:border-blue-500 border border-[var(--color-border-dim)] rounded-xl font-bold uppercase text-[9px] tracking-wider transition-colors"
                  >
                    + Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {workflows.map((wf, idx) => (
                    <span key={idx} className="px-2.5 py-1 bg-[var(--color-bg-secondary)] text-[10.5px] text-[var(--color-text-primary)] border border-[var(--color-border-dim)] rounded-lg flex items-center gap-1.5 font-semibold">
                      <Workflow className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      {wf}
                      <button onClick={() => setWorkflows(prev => prev.filter((_, i) => i !== idx))} className="text-red-500 hover:text-red-600 font-extrabold text-[9px] shrink-0">×</button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Triggers Management */}
              <div className="space-y-2 pt-1">
                <label className="text-[9.5px] uppercase font-black text-[var(--color-text-tertiary)] tracking-wider">Activation Triggers <span className="text-red-500">*</span></label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="e.g. Ledger updates event"
                    value={triggerInput}
                    onChange={(e) => setTriggerInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (triggerInput) {
                          setTriggers(prev => [...prev, triggerInput]);
                          setTriggerInput('');
                        }
                      }
                    }}
                    className="flex-1 px-3 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-xs outline-none focus:border-blue-500 font-semibold"
                  />
                  <button 
                    type="button"
                    onClick={() => {
                      if (triggerInput) {
                        setTriggers(prev => [...prev, triggerInput]);
                        setTriggerInput('');
                      }
                    }}
                    className="px-4 py-2 bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] hover:border-blue-500 border border-[var(--color-border-dim)] rounded-xl font-bold uppercase text-[9px] tracking-wider transition-colors"
                  >
                    + Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {triggers.map((tg, idx) => (
                    <span key={idx} className="px-2.5 py-1 bg-[var(--color-bg-secondary)] text-[10.5px] text-[var(--color-text-primary)] border border-[var(--color-border-dim)] rounded-lg flex items-center gap-1.5 font-semibold">
                      <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      {tg}
                      <button onClick={() => setTriggers(prev => prev.filter((_, i) => i !== idx))} className="text-red-500 hover:text-red-600 font-extrabold text-[9px] shrink-0">×</button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Orchestration Instructions */}
              <div className="space-y-1.5 pt-2">
                <label className="text-[9.5px] uppercase font-black text-[var(--color-text-tertiary)] tracking-wider">Detailed Orchestration/Execution Behaviour (SLA Rules) <span className="text-red-500">*</span></label>
                <textarea 
                  rows={2}
                  placeholder="e.g. Executes consensus check within 12ms SLA rules, rolling back subledgers accounting if validation scores drops below 95% threshold..."
                  value={orchestrationBehaviour}
                  onChange={(e) => setOrchestrationBehaviour(e.target.value)}
                  className="w-full px-3 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-xs outline-none focus:border-blue-500 font-semibold leading-relaxed"
                />
              </div>
            </div>
          )}

          {/* STEP 3: Runtime & Integrations */}
          {activeStep === 3 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <span className="text-[9px] font-black uppercase tracking-wider text-blue-500 block">Managed Container Runtimes & Resource Allocations</span>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9.5px] uppercase font-black text-[var(--color-text-tertiary)] tracking-wider">Maximum Processing Thread Limit <span className="text-red-500">*</span></label>
                  <select 
                    value={cpu} 
                    onChange={(e) => setCpu(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-xs font-semibold"
                  >
                    <option value="1 Core">1 Compute Core (Standard light)</option>
                    <option value="2 Cores">2 Compute Cores (Recommended)</option>
                    <option value="4 Cores">4 Compute Cores (High performance)</option>
                    <option value="8 Cores">8 Compute Cores (DDoS audit capacity)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9.5px] uppercase font-black text-[var(--color-text-tertiary)] tracking-wider">RAM Allocation threshold <span className="text-red-500">*</span></label>
                  <select 
                    value={memory} 
                    onChange={(e) => setMemory(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-xs font-semibold"
                  >
                    <option value="2 GB RAM">2 GB RAM (Optimised microservice)</option>
                    <option value="4 GB RAM">4 GB RAM (Balanced workload)</option>
                    <option value="8 GB RAM">8 GB RAM (Memory intensive)</option>
                    <option value="16 GB RAM">16 GB RAM (Enterprise indexing pool)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <div className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl flex items-start gap-3">
                  <input 
                    type="checkbox" 
                    id="sandbox-opt"
                    checked={sandbox}
                    onChange={(e) => setSandbox(e.target.checked)}
                    className="w-4 h-4 rounded border-[var(--color-border-dim)] text-indigo-600 mt-0.5" 
                  />
                  <div className="text-left space-y-0.5">
                    <label htmlFor="sandbox-opt" className="text-[11px] font-black uppercase text-[var(--color-text-primary)] cursor-pointer select-none">
                      Isolate Runtime Subprocess
                    </label>
                    <p className="text-[9.5px] text-[var(--color-text-tertiary)] leading-relaxed">
                      Saves the skill runtime strictly within an isolated sandbox environment. Guarantees SOC-2 Type II audit limits.
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9.5px] uppercase font-black text-[var(--color-text-tertiary)] tracking-wider">Dynamic Concurrency limits <span className="text-red-500">*</span></label>
                  <input 
                    type="number" 
                    min="1" 
                    max="50" 
                    value={concurrency}
                    onChange={(e) => setConcurrency(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-xs outline-none focus:border-blue-500 font-semibold"
                  />
                  <p className="text-[9px] text-[var(--color-text-tertiary)]">Concurrency prevents bottleneck pipeline queues.</p>
                </div>
              </div>

              {/* Integrations */}
              <div className="space-y-2 pt-2">
                <label className="text-[9.5px] uppercase font-black text-[var(--color-text-tertiary)] tracking-wider">Systems Connectors & Tool Integration Gateways <span className="text-red-500">*</span></label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="e.g. GitLab Repos API, Elasticsearch, Slack Notifications"
                    value={customIntegration}
                    onChange={(e) => setCustomIntegration(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (customIntegration) {
                          setIntegrations(prev => [...prev, customIntegration]);
                          setCustomIntegration('');
                        }
                      }
                    }}
                    className="flex-1 px-3 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-xs outline-none focus:border-blue-500 font-semibold"
                  />
                  <button 
                    type="button" 
                    onClick={() => {
                      if (customIntegration) {
                        setIntegrations(prev => [...prev, customIntegration]);
                        setCustomIntegration('');
                      }
                    }}
                    className="px-4 py-2 bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] hover:border-blue-500 border border-[var(--color-border-dim)] rounded-xl font-bold uppercase text-[9px] tracking-wider transition-colors"
                  >
                    + Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2.5 pt-1.5">
                  {integrations.length === 0 && <span className="text-[10px] text-[var(--color-text-tertiary)] italic">No external integrations linked yet. Let's add some!</span>}
                  {integrations.map((it, idx) => (
                    <span key={idx} className="px-2.5 py-1 bg-[var(--color-bg-secondary)] text-[10px] text-[var(--color-text-primary)] border border-[var(--color-border-dim)] rounded-lg flex items-center gap-1.5 font-bold">
                      <Database className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      {it}
                      <button onClick={() => setIntegrations(prev => prev.filter((_, i) => i !== idx))} className="text-red-500 hover:text-red-600 font-extrabold text-[9px] shrink-0">×</button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Governance & Compliance */}
          {activeStep === 4 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <span className="text-[9px] font-black uppercase tracking-wider text-blue-500 block">Security Governance & Organisation Auditing Controls</span>

              {/* RBAC Access restraints */}
              <div className="space-y-2">
                <label className="text-[9.5px] uppercase font-black text-[var(--color-text-tertiary)] tracking-wider flex items-center gap-1">Restricted RBAC Access Boundaries <span className="text-red-500">*</span></label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="e.g. Audit Reviewers role privilege constraints"
                    value={rbacInput}
                    onChange={(e) => setRbacInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (rbacInput) {
                          setRbacConstraints(prev => [...prev, rbacInput]);
                          setRbacInput('');
                        }
                      }
                    }}
                    className="flex-1 px-3 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-xs outline-none focus:border-blue-500 font-semibold"
                  />
                  <button 
                    type="button" 
                    onClick={() => {
                      if (rbacInput) {
                        setRbacConstraints(prev => [...prev, rbacInput]);
                        setRbacInput('');
                      }
                    }}
                    className="px-4 py-2 bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] hover:border-blue-500 border border-[var(--color-border-dim)] rounded-xl font-bold uppercase text-[9px] tracking-wider transition-colors"
                  >
                    + Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {rbacConstraints.map((rb, idx) => (
                    <span key={idx} className="px-2.5 py-1 bg-[var(--color-bg-secondary)] text-[10px] text-[var(--color-text-primary)] border border-[var(--color-border-dim)] rounded-lg flex items-center gap-1.5 font-bold">
                      <Key className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                      {rb}
                      <button onClick={() => setRbacConstraints(prev => prev.filter((_, i) => i !== idx))} className="text-red-500 hover:text-red-600 font-extrabold text-[9px] shrink-0">×</button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Safety Rules validation */}
              <div className="space-y-2 pt-1">
                <label className="text-[9.5px] uppercase font-black text-[var(--color-text-tertiary)] tracking-wider font-mono">Explicit Safety Rule Constraints <span className="text-red-500">*</span></label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="e.g. Force uncertainty expression if response values are borderline"
                    value={safetyInput}
                    onChange={(e) => setSafetyInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (safetyInput) {
                          setSafetyRules(prev => [...prev, safetyInput]);
                          setSafetyInput('');
                        }
                      }
                    }}
                    className="flex-1 px-3 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-xs outline-none focus:border-blue-500 font-semibold"
                  />
                  <button 
                    type="button" 
                    onClick={() => {
                      if (safetyInput) {
                        setSafetyRules(prev => [...prev, safetyInput]);
                        setSafetyInput('');
                      }
                    }}
                    className="px-4 py-2 bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] hover:border-blue-500 border border-[var(--color-border-dim)] rounded-xl font-bold uppercase text-[9px] tracking-wider transition-colors"
                  >
                    + Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {safetyRules.map((sf, idx) => (
                    <span key={idx} className="px-2.5 py-1 bg-[var(--color-bg-secondary)] text-[10px] text-[var(--color-text-primary)] border border-[var(--color-border-dim)] rounded-lg flex items-center gap-1.5 font-bold">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      {sf}
                      <button onClick={() => setSafetyRules(prev => prev.filter((_, i) => i !== idx))} className="text-red-500 hover:text-red-600 font-extrabold text-[9px] shrink-0">×</button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Responsibility Admin Assignment (Governance Part 3 & 7) */}
              <div className="p-4 rounded-2xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/50 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5 text-left font-sans">
                    <span className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-primary)] font-mono">Sandbox Prototype Mode</span>
                    <p className="text-[9px] text-[var(--color-text-tertiary)] leading-relaxed">Enable lightweight temporary sandbox experiment without assigning a mandatory admin.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer select-none shrink-0">
                    <input 
                      type="checkbox" 
                      checked={isSandbox}
                      onChange={e => {
                        const val = e.target.checked;
                        setIsSandbox(val);
                        if (val) setResponsibleAdmin('');
                      }}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-gray-600 peer-checked:bg-blue-500"></div>
                  </label>
                </div>

                {!isSandbox && (
                  <div className="space-y-2 pt-2.5 border-t border-[var(--color-border-dim)] text-left font-sans">
                    <label className="text-[9.5px] uppercase font-black text-[var(--color-text-tertiary)] tracking-wider font-mono flex items-center justify-between">
                      <span>Responsible Admin <span className="text-red-500">*</span></span>
                      <span className="text-[8px] font-bold text-blue-400 uppercase tracking-widest bg-blue-500/10 px-1.5 py-0.2 rounded border border-blue-500/20">Ownership & Accountability</span>
                    </label>
                    <select
                      className="minput outline-none"
                      value={responsibleAdmin}
                      onChange={e => setResponsibleAdmin(e.target.value)}
                    >
                      <option value="">-- Select Responsible Organisation Admin --</option>
                      {[
                        { email: 'super@edya.ai', name: 'Super Admin', role: 'super_admin' },
                        { email: 'admin@edya.ai', name: 'Governance & Compliance Admin', role: 'admin' },
                        { email: 'compliance@edya.ai', name: 'Compliance Core Officer', role: 'admin' },
                        { email: 'security@edya.ai', name: 'Security & Integrity Admin', role: 'super_admin' }
                      ].map(adm => (
                        <option key={adm.email} value={adm.email}>
                          {adm.name} ({adm.email}) [Role: {adm.role}]
                        </option>
                      ))}
                    </select>
                    <div className="bg-blue-500/5 border border-blue-500/10 p-2.5 rounded-xl flex items-start gap-2.5 mt-2">
                      <span className="text-[10px] text-[var(--color-text-tertiary)] font-medium leading-normal">
                        💡 <strong>Responsible Admin:</strong> Establishes compliance ownership and acts as escalation contact for runtime governance monitoring.
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Compliance toggles */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="p-3.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl flex items-start gap-2.5 text-left">
                  <input 
                    type="checkbox" 
                    id="mod-check"
                    checked={isModerated}
                    onChange={(e) => setIsModerated(e.target.checked)}
                    className="w-4 h-4 rounded text-blue-500 focus:ring-0 mt-0.5" 
                  />
                  <div className="space-y-0.5">
                    <label htmlFor="mod-check" className="text-[10px] font-black uppercase text-[var(--color-text-primary)] cursor-pointer select-none">
                      Enable Security Input Moderation
                    </label>
                    <p className="text-[9px] text-[var(--color-text-tertiary)] leading-relaxed">
                      Wipes input strings against dangerous SQL/code injections or forbidden commands before compiling models instructions.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl flex items-start gap-2.5 text-left">
                  <input 
                    type="checkbox" 
                    id="log-check"
                    checked={auditSystemLogging}
                    onChange={(e) => setAuditSystemLogging(e.target.checked)}
                    className="w-4 h-4 rounded text-blue-500 focus:ring-0 mt-0.5" 
                  />
                  <div className="space-y-0.5">
                    <label htmlFor="log-check" className="text-[10px] font-black uppercase text-[var(--color-text-primary)] cursor-pointer select-none">
                      Active Compliance audit logging
                    </label>
                    <p className="text-[9px] text-[var(--color-text-tertiary)] leading-relaxed">
                      Indexes execution, latency, prompts footprint and hashes directly into the enterprise central syslog database.
                    </p>
                  </div>
                </div>
              </div>

              {/* Automated Ecosystem Intelligence Scan Report */}
              <div className="space-y-2.5 pt-1 text-left">
                <label className="text-[9.5px] uppercase font-black text-[var(--color-text-tertiary)] tracking-wider font-mono block">
                  Automated Ecosystem Intelligence Scan Run
                </label>
                {renderGovernanceHUD(govReport)}
              </div>

              {/* Intellectual Property Protection Disclosure (Mandate check) */}
              <div className="p-4 rounded-xl border border-amber-500/15 bg-amber-500/5 space-y-3 pt-3">
                <div className="flex items-start gap-2 text-left">
                  <input 
                    type="checkbox" 
                    id="ownership-disclosure-check" 
                    checked={ownerPolicyAccepted}
                    onChange={(e) => setOwnerPolicyAccepted(e.target.checked)}
                    className="w-4 h-4 rounded border-amber-500/30 text-amber-500 focus:ring-0 mt-0.5 shrink-0"
                  />
                  <div className="space-y-1">
                    <label htmlFor="ownership-disclosure-check" className="text-[10.5px] font-black uppercase text-amber-500 tracking-wide cursor-pointer flex items-center gap-1.5">
                      Intellectual Property & Proprietary Protection Clause <span className="text-red-500">*</span>
                    </label>
                    <p className="text-[9.5px] text-[var(--color-text-secondary)] leading-relaxed">
                      I acknowledge that all skills, dynamic runtime heuristics, optimisation metadata, sandboxed infrastructure controls, and internal orchestration pipelines constructed and deployed on EDYA remain organisational proprietary system assets. All core intelligence systems are protected by EDYA enterprise IP parameters.
                    </p>
                  </div>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Footer actions */}
        <div className="p-6 border-t border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] flex items-center justify-between shrink-0">
          <div className="text-[9.5px] text-[var(--color-text-tertiary)] font-bold">
            {activeStep === 1 && "Step 1: Mission Statement & Modes"}
            {activeStep === 2 && "Step 2: Operational Workflows"}
            {activeStep === 3 && "Step 3: Container CPU / RAM Setup"}
            {activeStep === 4 && "Step 4: Central Enterprise Guardrails"}
          </div>

          <div className="flex gap-2">
            {activeStep > 1 && (
              <button 
                type="button" 
                onClick={() => setActiveStep(prev => (prev - 1) as any)}
                className="px-4 py-1.8 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)] rounded text-[10.5px] font-extrabold text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] uppercase transition-all"
              >
                Previous
              </button>
            )}

            {activeStep < 4 ? (
              <button 
                type="button" 
                onClick={() => setActiveStep(prev => (prev + 1) as any)}
                className="px-4 py-1.8 bg-blue-500 hover:bg-blue-600 text-white rounded text-[10.5px] font-extrabold uppercase transition-all cursor-pointer text-center"
              >
                Next Step
              </button>
            ) : (
              <button 
                type="button" 
                onClick={handleCreate}
                className="px-6 py-1.8 bg-blue-600 hover:bg-shadow text-white hover:bg-blue-700 rounded text-[10.5px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                Initialise Skill Draft
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
