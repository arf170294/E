import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Bot, 
  GitBranch, 
  Phone, 
  BookOpen, 
  Plug, 
  Folder, 
  MessageSquare, 
  BarChart3, 
  Cpu, 
  ShieldCheck, 
  Settings,
  Plus,
  Trash2,
  Check,
  X,
  Play,
  PlayCircle,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Clock,
  Volume2,
  Lock,
  Key,
  Globe,
  Database,
  Search,
  ChevronRight,
  Maximize2,
  RotateCw,
  Send,
  MoreVertical,
  Activity,
  FileText,
  Mail,
  Sliders,
  Sparkles,
  UserCheck,
  Upload,
  Laptop,
  Tablet,
  Smartphone,
  SlidersHorizontal,
  ArrowRight,
  CornerDownRight,
  Layers,
  Eye,
  Code,
  Shield
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Project, User, UserRole } from '../types';

interface HelloEdyaPanelProps {
  currentUser: User;
  projects?: Project[];
  users?: User[];
  onUpdateProject?: (id: string, updates: Partial<Project>) => void;
}

// Data structures for central operational state
interface Assistant {
  id: string;
  name: string;
  type: 'personal' | 'business';
  status: 'active' | 'inactive';
  persona: string;
  runtimeConfig: {
    temperature: number;
    maxTokens: number;
    model: string;
  };
  attachedAgents: string[];
  attachedIntegrations: string[];
  projectId?: string; // Bound project ID
}

interface Workflow {
  id: string;
  name: string;
  trigger: string;
  action: string;
  status: 'active' | 'inactive';
  description: string;
}

interface CallLog {
  id: string;
  telephoneNo: string;
  assistantName: string;
  duration: string;
  status: 'completed' | 'failed' | 'active';
  timestamp: string;
  orchestrationEvents: string[];
}

interface KnowledgeDoc {
  id: string;
  name: string;
  type: string;
  size: string;
  status: 'indexed' | 'processing' | 'failed';
  uploadedAt: string;
}

interface Integration {
  id: string;
  name: string;
  category: string;
  status: 'connected' | 'disconnected' | 'degraded';
  icon: any;
  health: string;
  authType: string;
}

export const HelloEdyaPanel: React.FC<HelloEdyaPanelProps> = ({
  currentUser,
  projects = [],
  users = [],
  onUpdateProject
}) => {
  // Global View Permission Gate: public guests blocked at entry
  const [isAccessAllowed, setIsAccessAllowed] = useState<boolean>(true);

  useEffect(() => {
    if (currentUser.role === 'public_user') {
      setIsAccessAllowed(false);
    } else {
      setIsAccessAllowed(true);
    }
  }, [currentUser.role]);

  // Operational State Managers
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  
  // Assistants state
  const [assistants, setAssistants] = useState<Assistant[]>([
    {
      id: 'ast-1',
      name: 'Personal EDYA Executive',
      type: 'personal',
      status: 'active',
      persona: 'Elite Personal Multi-Tasking Chief of Staff',
      runtimeConfig: { temperature: 0.2, maxTokens: 1024, model: 'edya-core-v2' },
      attachedAgents: ['sales-agent', 'email-auditor'],
      attachedIntegrations: ['external-cal', 'stripe-banking'],
      projectId: 'all'
    },
    {
      id: 'ast-2',
      name: 'Business Operations Intelligence',
      type: 'business',
      status: 'active',
      persona: 'Corporate Productivity & Compliance Optimiser',
      runtimeConfig: { temperature: 0.1, maxTokens: 2048, model: 'edya-pro-enterprise' },
      attachedAgents: ['billing-anomaly', 'compliance-sentinel'],
      attachedIntegrations: ['slack-notif', 'salesforce-crm'],
      projectId: projects[0]?.id || 'all'
    }
  ]);

  // Workflow operational rules state
  const [workflows, setWorkflows] = useState<Workflow[]>([
    {
      id: 'wf-1',
      name: 'Inbound Anomaly Automation Escalation',
      trigger: 'On Billing Anomaly Detected',
      action: 'Escalate to Super-Admin & Dispatch Team Message',
      status: 'active',
      description: 'Triggers instant telemetry isolation whenever concurrency limits are exceeded or transactional risk index peaks.'
    },
    {
      id: 'wf-2',
      name: 'Compliance Drift Self-Healing Routing',
      trigger: 'On Security Rule Flaw Warning',
      action: 'Auto-Reassign to Fallback Admin',
      status: 'active',
      description: 'Forces dynamic dual-approval transition if the designated auditor accounts change state.'
    }
  ]);

  // Telephony state
  const [callLogs, setCallLogs] = useState<CallLog[]>([
    {
      id: 'call-1',
      telephoneNo: '+44 (0) 20 7946 0192',
      assistantName: 'Business Operations Intelligence',
      duration: '4m 32s',
      status: 'completed',
      timestamp: '2026-05-20 12:45',
      orchestrationEvents: [
        'Voice prompt pipeline matching...',
        'Retrieved business context FAQ chunks',
        'Synthesising natural dialect audio stream',
        'Dual-transfer handshake completed securely'
      ]
    },
    {
      id: 'call-2',
      telephoneNo: '+44 (0) 7700 900077',
      assistantName: 'Personal EDYA Executive',
      duration: '1m 15s',
      status: 'active',
      timestamp: 'Just now',
      orchestrationEvents: [
        'Dialect synthesis model linked',
        'Streaming responsive transcription loop',
        'Context matching: Banking API pipeline'
      ]
    }
  ]);

  // Knowledge bases reference state
  const [knowledgeDocs, setKnowledgeDocs] = useState<KnowledgeDoc[]>([
    { id: 'doc-1', name: 'corporate_retention_policy_v4.pdf', type: 'PDF Document', size: '1.2 MB', status: 'indexed', uploadedAt: '13 May 2026' },
    { id: 'doc-2', name: 'faq_customer_onboarding_uk.csv', type: 'Structure CSV Sheet', size: '420 KB', status: 'indexed', uploadedAt: '18 May 2026' },
    { id: 'doc-3', name: 'branding_specifications_edya.docx', type: 'Word Document', size: '2.5 MB', status: 'indexed', uploadedAt: 'Yesterday' }
  ]);

  // External APIs integrations state
  const [integrations, setIntegrations] = useState<Integration[]>([
    { id: 'int-1', name: 'Stripe Global Banking API', category: 'Finance', status: 'connected', icon: CreditCardIcon, health: '99.98% uptime', authType: 'OAuth 2.0 Client Handshake' },
    { id: 'int-2', name: 'Salesforce Core Enterprise CRM', category: 'Customer', status: 'connected', icon: Users, health: '100% stable', authType: 'Corporate API Key Pair' },
    { id: 'int-3', name: 'Slack Messaging Webhooks', category: 'Communications', status: 'connected', icon: MessageSquare, health: 'Operational', authType: 'Secure Webhook Token' },
    { id: 'int-4', name: 'Twilio Cloud Telephony Gateway', category: 'Voice Integration', status: 'connected', icon: Phone, health: '99.85% latency threshold', authType: 'Bearer Webhook Header' }
  ]);

  // Interactive state variables
  const [assistantModalOpen, setAssistantModalOpen] = useState(false);
  const [editingAssistant, setEditingAssistant] = useState<Assistant | null>(null);
  const [newAssistantForm, setNewAssistantForm] = useState<Partial<Assistant>>({
    name: '',
    type: 'business',
    persona: '',
    status: 'active',
    runtimeConfig: { temperature: 0.1, maxTokens: 1024, model: 'edya-pro-enterprise' },
    attachedAgents: [],
    attachedIntegrations: []
  });

  // Sandbox Live Testing Simulator
  const [selectedSandboxAssistant, setSelectedSandboxAssistant] = useState<string>('ast-1');
  const [sandboxMessages, setSandboxMessages] = useState<any[]>([
    { role: 'system', text: '[SYSTEM] Initialised isolated sandbox container. Hot-module reload active.' },
    { role: 'assistant', text: '[Personal EDYA Executive] System ready. Run runtime simulation queries or test workflow rulesets.' }
  ]);
  const [sandboxInput, setSandboxInput] = useState<string>('');
  const [isSandboxProcessing, setIsSandboxProcessing] = useState<boolean>(false);
  const sandboxBottomRef = useRef<HTMLDivElement>(null);

  // Workflow adding state
  const [workflowModalOpen, setWorkflowModalOpen] = useState(false);
  const [newWorkflowForm, setNewWorkflowForm] = useState<Partial<Workflow>>({
    name: '',
    trigger: 'On Custom Action',
    action: 'Dispatch Alert',
    description: '',
    status: 'active'
  });

  // Voice simulator active state
  const [isVoiceCallActive, setIsVoiceCallActive] = useState<boolean>(false);
  const [voiceWaveforms, setVoiceWaveforms] = useState<number[]>([]);

  // Telephony logs tracking
  useEffect(() => {
    let interval: any;
    if (isVoiceCallActive) {
      interval = setInterval(() => {
        setVoiceWaveforms(Array.from({ length: 16 }, () => Math.floor(Math.random() * 80) + 12));
      }, 150);
    } else {
      setVoiceWaveforms([]);
    }
    return () => clearInterval(interval);
  }, [isVoiceCallActive]);

  // Settings State Panel
  const [settingsVars, setSettingsVars] = useState({
    defaultModel: 'edya-pro-enterprise',
    temperatureLimit: 0.8,
    orgBrandingName: 'EDYA Global Core',
    billingIsolation: true,
    smtpServer: 'smtp.mail.edya.internal',
    smtpPort: '587',
    dualAuthRequired: true
  });

  // Sandbox chat auto scroll
  useEffect(() => {
    sandboxBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [sandboxMessages]);

  const handleCreateAssistant = () => {
    if (!newAssistantForm.name || !newAssistantForm.persona) {
      alert('Please fill out Assistant Name and Custom Persona rulesets.');
      return;
    }

    const ast: Assistant = {
      id: editingAssistant ? editingAssistant.id : `ast-${Date.now()}`,
      name: newAssistantForm.name,
      type: newAssistantForm.type || 'business',
      status: newAssistantForm.status || 'active',
      persona: newAssistantForm.persona,
      runtimeConfig: newAssistantForm.runtimeConfig || { temperature: 0.1, maxTokens: 1024, model: 'edya-pro-enterprise' },
      attachedAgents: newAssistantForm.attachedAgents || [],
      attachedIntegrations: newAssistantForm.attachedIntegrations || [],
      projectId: newAssistantForm.projectId || 'all'
    };

    if (editingAssistant) {
      setAssistants(prev => prev.map(a => a.id === editingAssistant.id ? ast : a));
    } else {
      setAssistants(prev => [...prev, ast]);
    }

    setAssistantModalOpen(false);
    setEditingAssistant(null);
    setNewAssistantForm({
      name: '',
      type: 'business',
      persona: '',
      status: 'active',
      runtimeConfig: { temperature: 0.1, maxTokens: 1024, model: 'edya-pro-enterprise' },
      attachedAgents: [],
      attachedIntegrations: []
    });
  };

  const handleEditAssistant = (ast: Assistant) => {
    setEditingAssistant(ast);
    setNewAssistantForm(ast);
    setAssistantModalOpen(true);
  };

  const handleDeleteAssistant = (id: string) => {
    if (confirm('Are you sure you want to permanently scale down and delete this assistant runtime?')) {
      setAssistants(prev => prev.filter(a => a.id !== id));
    }
  };

  const handleCreateWorkflow = () => {
    if (!newWorkflowForm.name || !newWorkflowForm.description) {
      alert('Please provide the workflow identification parameters.');
      return;
    }
    const wf: Workflow = {
      id: `wf-${Date.now()}`,
      name: newWorkflowForm.name,
      trigger: newWorkflowForm.trigger || 'On Action',
      action: newWorkflowForm.action || 'Trigger Escalation',
      status: newWorkflowForm.status || 'active',
      description: newWorkflowForm.description
    };
    setWorkflows(prev => [...prev, wf]);
    setWorkflowModalOpen(false);
    setNewWorkflowForm({
      name: '',
      trigger: 'On Custom Action',
      action: 'Dispatch Alert',
      description: '',
      status: 'active'
    });
  };

  // Run simulated prompt query in the sandbox
  const handleSendSandboxQuery = () => {
    if (!sandboxInput.trim()) return;
    const query = sandboxInput;
    setSandboxInput('');
    
    setSandboxMessages(prev => [...prev, { role: 'user', text: query }]);
    setIsSandboxProcessing(true);

    const activeAst = assistants.find(a => a.id === selectedSandboxAssistant) || assistants[0];

    setTimeout(() => {
      // Logic for evaluating triggers
      let responseText = `[ORCHESTRATOR] Evaluated '${query}' using standard LLM pipeline properties of [${activeAst.name}]. Temperature context linked at: ${activeAst.runtimeConfig.temperature}. `;
      const logsToAppend: any[] = [];

      // Check for billing triggers in query
      if (query.toLowerCase().includes('bill') || query.toLowerCase().includes('invoice') || query.toLowerCase().includes('anomaly')) {
        logsToAppend.push({ role: 'rule', text: '⚠️ [TRIGGER MATCHED] Event matches rule: Inbound Anomaly Automation Escalation (wf-1)' });
        logsToAppend.push({ role: 'system', text: '⚡ Calling action: Escalate to Super-Admin & Dispatch Team Message. Isolated security channel successfully notified.' });
      }

      // Check for document queries in query
      if (query.toLowerCase().includes('policy') || query.toLowerCase().includes('document') || query.toLowerCase().includes('faq')) {
        logsToAppend.push({ role: 'rule', text: '🔍 [RAG INDEX HIT] Scanning local knowledge chunks. Found matching content in: corporate_retention_policy_v4.pdf' });
        responseText += `Extracted Context: Paragraph 34(b) enforces immutable governance record logs across isolated spaces.`;
      } else {
        responseText += `The routing layout conforms to standard customer intents. No compliance exceptions detected.`;
      }

      setSandboxMessages(prev => [
        ...prev,
        ...logsToAppend,
        { role: 'assistant', text: `[${activeAst.name}] ${responseText}` }
      ]);
      setIsSandboxProcessing(false);
    }, 1200);
  };

  const handleSimulateCallToggle = () => {
    if (isVoiceCallActive) {
      // End call
      setIsVoiceCallActive(false);
      setCallLogs(prev => [
        {
          id: `call-${Date.now()}`,
          telephoneNo: '+44 (0) 20 7946 0885',
          assistantName: 'Business Operations Intelligence',
          duration: '1m 45s',
          status: 'completed',
          timestamp: 'Just now',
          orchestrationEvents: [
            'Simulated synthetic voice pipeline shut down',
            'Commited conversation recording transcript to review vault'
          ]
        },
        ...prev.map(c => c.id === 'call-2' ? { ...c, status: 'completed' as const } : c)
      ]);
    } else {
      // Start call
      setIsVoiceCallActive(true);
      setCallLogs(prev => [
        {
          id: 'call-active-sim',
          telephoneNo: '+44 (0) 20 7946 0885',
          assistantName: 'Business Operations Intelligence',
          duration: 'Active',
          status: 'active',
          timestamp: 'Just now',
          orchestrationEvents: [
            'Handshake linking telephony system with EDYA microgrid container ID: 3000',
            'Voice streaming active. Listening for intent signals'
          ]
        },
        ...prev
      ]);
    }
  };

  // Mock index knowledge document simulation
  const handleSimulateDocumentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    
    const newDoc: KnowledgeDoc = {
      id: `doc-${Date.now()}`,
      name: file.name.toLowerCase().replace(/[^a-z0-9_.-]/g, '_'),
      type: file.type || 'Custom Reference File',
      size: `${(file.size / 1024).toFixed(1)} KB`,
      status: 'processing',
      uploadedAt: 'Just now'
    };

    setKnowledgeDocs(prev => [newDoc, ...prev]);

    // Simulate standard chunk tokenising
    setTimeout(() => {
      setKnowledgeDocs(prev => prev.map(d => d.id === newDoc.id ? { ...d, status: 'indexed' } : d));
    }, 2500);
  };

  // Security Role visibility rule filter: Block reviewers from editing assistants or settings, developers can test, etc.
  const isWritable = currentUser.role === 'super_admin' || currentUser.role === 'admin' || currentUser.role === 'developer';

  if (!isAccessAllowed) {
    return (
      <div className="min-h-[400px] flex items-center justify-center p-8 bg-[var(--color-bg-primary)] text-center font-sans">
        <div className="max-w-md p-8 bg-[var(--color-bg-secondary)] border border-red-500/10 rounded-3xl space-y-4">
          <div className="w-14 h-14 bg-red-500/10 text-red-500 rounded-2xl flex items-center justify-center mx-auto border border-red-500/20">
            <Lock className="w-6 h-6" />
          </div>
          <p className="text-xs font-black tracking-[0.2em] text-red-500 uppercase">Access Restrained</p>
          <h3 className="text-base font-black uppercase text-[var(--color-text-primary)]">Security Policy Lockout</h3>
          <p className="text-[10px] uppercase font-semibold text-[var(--color-text-tertiary)] leading-loose">
            The operational EDYA AI Service Control Console is limited exclusively to authorised organisational admins, developers, and compliance auditors. Under EDYA governance protocols, guest accounts are restricted from telemetry layers.
          </p>
        </div>
      </div>
    );
  }

  // Sidebar sections configurations
  const subNavigation = [
    { id: 'dashboard', label: 'Operational Dashboard', icon: LayoutDashboard },
    { id: 'assistants', label: 'Assistants Core', icon: Users },
    { id: 'agents', label: 'Runtime Agents', icon: Bot },
    { id: 'workflows', label: 'Workflow Rules', icon: GitBranch },
    { id: 'voice', label: 'Voice & Calls', icon: Phone },
    { id: 'knowledge', label: 'Knowledge Base', icon: BookOpen },
    { id: 'integrations', label: 'Integrations Hub', icon: Plug },
    { id: 'conversations', label: 'Security Traces', icon: MessageSquare },
    { id: 'analytics', label: 'Usage Analytics', icon: BarChart3 },
    { id: 'runtime', label: 'Runtime Console', icon: Cpu },
    { id: 'governance', label: 'Policy Governance', icon: ShieldCheck },
    { id: 'settings', label: 'Console Settings', icon: Settings },
  ];

  return (
    <div className="flex flex-col lg:flex-row h-full min-h-0 bg-[var(--color-bg-secondary)] text-left font-sans">
      
      {/* Secondary Inner Left Sidebar for Admin sub-sections */}
      <div className="w-full lg:w-64 bg-[var(--color-bg-primary)] border-r border-[var(--color-border-dim)] flex flex-col shrink-0 min-h-0">
        
        {/* Console Header */}
        <div className="p-4.5 border-b border-[var(--color-border-dim)]">
          <p className="text-[11px] font-black uppercase tracking-[0.15em] text-[var(--color-text-primary)] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block shrink-0 animate-pulse bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
            AI RUNTIME CONSOLE ACTIVE
          </p>
        </div>

        {/* Sub-navigation Items */}
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5 no-scrollbar">
          {subNavigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full h-9 px-3 rounded-lg text-[9.5px] uppercase font-black tracking-wider transition-all inline-flex items-center gap-2.5 ${
                  activeTab === item.id 
                    ? 'bg-[var(--color-accent)] text-white shadow-sm' 
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${activeTab === item.id ? 'text-white' : 'text-[var(--color-text-tertiary)]'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Role identification capsule */}
        <div className="p-4 bg-[var(--color-bg-secondary)] border-t border-[var(--color-border-dim)] space-y-1.5 text-[8.5px] font-semibold text-[var(--color-text-tertiary)] uppercase block">
          <div className="flex items-center justify-between">
            <span>Identity:</span>
            <span className="font-extrabold text-[var(--color-text-primary)]">{currentUser.name.split(' ')[0]}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Security Ring:</span>
            <span className="px-1.5 py-0.2 rounded bg-[var(--color-accent)]/10 text-[var(--color-accent)] font-extrabold">
              {currentUser.role.replace('_', ' ')}
            </span>
          </div>
        </div>
      </div>

      {/* Main Inner Content Body */}
      <div className="flex-1 flex flex-col min-h-0 overflow-y-auto p-6 lg:p-8 space-y-6 relative bg-[var(--color-bg-secondary)]">


        {/* ========================================================================= */}
        {/* TAB 1: OPERATIONAL DASHBOARD SUMMARY                                      */}
        {/* ========================================================================= */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-fade-in text-left">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-base font-black uppercase tracking-[0.2em] text-[var(--color-text-primary)]">Operational Control Dashboard</h2>
                <p className="text-[9.5px] uppercase tracking-widest text-[var(--color-text-tertiary)] font-bold mt-0.5">
                  Real-time overview of active assistant runtimes, voice conduits, and secure compliance metrics
                </p>
              </div>
              <div className="flex items-center gap-2 text-[8px] font-mono font-black uppercase bg-[var(--color-bg-primary)] px-3 py-1.5 rounded-lg border border-[var(--color-border-dim)] text-[var(--color-text-secondary)]">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                SLA: 99.98% OK
              </div>
            </div>

            {/* Quick stats cards row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { title: 'Instantiated assistants', value: `${assistants.length} Active`, sub: 'All models green', desc: 'Secure local memory', icon: Users, color: 'text-blue-500' },
                { title: 'Live Voice Gateway', value: isVoiceCallActive ? 'Line active' : 'Idle standby', sub: isVoiceCallActive ? 'Wave stream active' : 'Trunks online', desc: 'Symmetric latency <150ms', icon: Phone, color: isVoiceCallActive ? 'text-red-500 animate-pulse' : 'text-slate-400' },
                { title: 'Context Knowledge Docs', value: `${knowledgeDocs.length} Indexed`, sub: `${knowledgeDocs.filter(d => d.status === 'indexed').length} fully semantic`, desc: 'RAG context storage', icon: BookOpen, color: 'text-purple-500' },
                { title: 'Integrations Hub', value: `${integrations.filter(i => i.status === 'connected').length} Active`, sub: 'No API anomalies', desc: 'SOC-2 secured tokens', icon: Plug, color: 'text-emerald-500' }
              ].map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <div key={idx} className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-4.5 rounded-2xl flex flex-col justify-between space-y-3">
                    <div className="flex justify-between items-start">
                      <span className="text-[8px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">{stat.title}</span>
                      <Icon className={`w-4 h-4 ${stat.color} shrink-0`} />
                    </div>
                    <div>
                      <span className="text-sm font-black uppercase tracking-tight text-[var(--color-text-primary)] block">{stat.value}</span>
                      <span className="text-[8.5px] font-bold text-[var(--color-text-secondary)] uppercase block mt-0.5">{stat.sub}</span>
                    </div>
                    <span className="text-[7.5px] font-mono text-[var(--color-text-tertiary)] uppercase border-t border-[var(--color-border-dim)] pt-2 block">{stat.desc}</span>
                  </div>
                );
              })}
            </div>

            {/* Sub-grid columns */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left major side: active entities list */}
              <div className="lg:col-span-9 space-y-6">
                
                {/* Active Assistants table view summary */}
                <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-[var(--color-border-dim)]">
                    <span className="text-[10px] uppercase font-black text-[var(--color-text-primary)]">Targeted Runtimes Overview</span>
                    <button onClick={() => setActiveTab('assistants')} className="text-[8.5px] font-black uppercase text-[var(--color-accent)] hover:underline">Manage All &gt;&gt;</button>
                  </div>
 
                  <div className="space-y-3">
                    {assistants.map((ast) => (
                      <div key={ast.id} className="p-3.5 bg-[var(--color-bg-secondary)]/60 border border-[var(--color-border-dim)] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            <h4 className="text-[11px] font-black uppercase text-[var(--color-text-primary)]">{ast.name}</h4>
                          </div>
                          <p className="text-[9.5px] font-medium text-[var(--color-text-tertiary)] uppercase truncate max-w-sm sm:max-w-md">
                            {ast.persona}
                          </p>
                        </div>
 
                        <div className="flex items-center items-stretch sm:justify-end gap-3 shrink-0">
                          <div className="text-[8px] font-mono text-right flex flex-col justify-center uppercase">
                            <span className="text-[var(--color-text-secondary)]">Model: {ast.runtimeConfig.model}</span>
                            <span className="text-[var(--color-text-tertiary)]">Temp: {ast.runtimeConfig.temperature}</span>
                          </div>
                          <button
                            onClick={() => {
                              setSelectedSandboxAssistant(ast.id);
                              setActiveTab('sandbox');
                            }}
                            className="bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-tertiary)] text-[8px] font-black uppercase tracking-wider px-3.5 py-1 text-[var(--color-text-primary)] rounded-lg border border-[var(--color-border-strong)]"
                          >
                            Launch Sandbox
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Gateways overview */}
                <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-[var(--color-border-dim)] border-dashed">
                    <span className="text-[10px] uppercase font-black text-[var(--color-text-primary)]">Integration Endpoints Health</span>
                    <button onClick={() => setActiveTab('integrations')} className="text-[8.5px] font-black uppercase text-[var(--color-accent)] hover:underline">Monitor All &gt;&gt;</button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {integrations.slice(0, 2).map((int) => {
                      const Icon = int.icon;
                      return (
                        <div key={int.id} className="p-3 bg-[var(--color-bg-secondary)]/50 border border-[var(--color-border-dim)] rounded-xl flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <div className="p-1.5 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[var(--color-accent)] shrink-0">
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="text-left">
                              <p className="text-[10px] font-black uppercase text-[var(--color-text-primary)]">{int.name.split(' API')[0]}</p>
                              <p className="text-[8.5px] font-mono text-[var(--color-text-tertiary)] uppercase mt-0.5">Uptime: {int.health}</p>
                            </div>
                          </div>
                          <span className="text-[7.5px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-400">ON</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>

              {/* Right column sidebar */}
              <div className="lg:col-span-3 space-y-6">
                
                {/* Voice telemetry recent activities */}
                <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-3.5 text-left">
                  <span className="text-[10px] uppercase font-black text-[var(--color-text-primary)] block pb-2 border-b border-[var(--color-border-dim)]">
                    Voice Gateway Handshakes
                  </span>

                  <div className="space-y-3 max-h-[190px] overflow-y-auto no-scrollbar">
                    {callLogs.slice(0, 2).map((log) => (
                      <div key={log.id} className="p-2.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg space-y-1.5 text-[8.5px] font-mono">
                        <div className="flex justify-between uppercase">
                          <span className="font-extrabold text-[var(--color-text-secondary)]">{log.telephoneNo}</span>
                          <span className="text-[var(--color-text-tertiary)]">{log.timestamp}</span>
                        </div>
                        <p className="text-[7.5px] uppercase font-bold text-slate-500 truncate">{log.assistantName}</p>
                        <div className="pt-1.5 border-t border-[var(--color-border-dim)]/50 space-y-1 text-slate-400">
                          {log.orchestrationEvents.slice(0, 2).map((evt, idx) => (
                            <div key={idx} className="flex gap-1 items-start text-[7.5px]">
                              <span className="text-blue-500 shrink-0">✓</span>
                              <span className="truncate">{evt}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <button onClick={() => setActiveTab('voice')} className="w-full text-center text-[8.5px] font-black uppercase text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] block pt-1.5 border-t border-[var(--color-border-dim)] mt-1.5">Configure Telephony Trunks</button>
                </div>

                {/* Secure safeguards policies checklist */}
                <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-3">
                  <span className="text-[10px] uppercase font-black text-[var(--color-text-primary)] block pb-1 border-b border-[var(--color-border-dim)]">
                    Access Safeguards
                  </span>
                  
                  <div className="space-y-2 text-[8.5px] font-black uppercase text-[var(--color-text-secondary)]">
                    <div className="flex justify-between py-1 border-b border-[var(--color-border-dim)]">
                      <span>RBAC Access Enforcement:</span>
                      <span className="text-emerald-500">Active</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[var(--color-border-dim)]">
                      <span>Isolation Level:</span>
                      <span className="text-emerald-500">SOC-2 Isolated</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span>Workflow Actions:</span>
                      <span className="text-blue-500">Auto-Escalate</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}


        {/* ========================================================================= */}
        {/* TAB 2: ASSISTANTS MANAGEMENT                                              */}
        {/* ========================================================================= */}
        {activeTab === 'assistants' && (
          <div className="space-y-6">
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-base font-black uppercase tracking-[0.2em] text-[var(--color-text-primary)]">Assistants Orchestration Core</h2>
                <p className="text-[9.5px] uppercase tracking-widest text-[var(--color-text-tertiary)] font-bold mt-0.5">
                  Configure active personas, attach webhooks, and scale business reasoning engines
                </p>
              </div>
              
              {isWritable && (
                <button
                  onClick={() => {
                    setEditingAssistant(null);
                    setNewAssistantForm({
                      name: '',
                      type: 'business',
                      persona: '',
                      status: 'active',
                      runtimeConfig: { temperature: 0.1, maxTokens: 1024, model: 'edya-pro-enterprise' },
                      attachedAgents: [],
                      attachedIntegrations: []
                    });
                    setAssistantModalOpen(true);
                  }}
                  className="px-4 py-2 bg-[var(--color-accent)] text-white rounded-xl text-[9px] font-black uppercase tracking-wider hover:bg-[var(--color-accent-dim)] hover:text-[var(--color-accent)] transition-all inline-flex items-center gap-2"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Instantiate Assistant
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {assistants.map((ast) => (
                <div key={ast.id} className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-5 text-left flex flex-col justify-between space-y-4">
                  
                  <div className="space-y-3.5">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${ast.status === 'active' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                          <h3 className="text-[12.5px] font-black uppercase tracking-tight text-[var(--color-text-primary)]">{ast.name}</h3>
                        </div>
                        <span className="text-[8px] font-mono px-2 py-0.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] rounded-md uppercase">
                          Ref: {ast.id} / TYPE: {ast.type}
                        </span>
                      </div>
                      <span className={`text-[7px] font-mono font-black uppercase tracking-widest px-2 py-0.5 rounded border ${
                        ast.type === 'personal' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                      }`}>
                        {ast.type === 'personal' ? 'Personal EDYA' : 'Business EDYA'}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest block">System Persona Definition</span>
                      <p className="text-[9.5px] font-medium text-[var(--color-text-secondary)] uppercase bg-[var(--color-bg-secondary)] p-2.5 rounded-lg border border-[var(--color-border-dim)]">
                        {ast.persona}
                      </p>
                    </div>

                    {/* Linked operational integrations parameters */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {ast.attachedAgents.map(ag => (
                        <span key={ag} className="text-[7.5px] font-mono uppercase bg-purple-500/5 text-purple-400 border border-purple-500/10 px-2 py-0.5 rounded-md">
                          🤖 {ag}
                        </span>
                      ))}
                      {ast.attachedIntegrations.map(int => (
                        <span key={int} className="text-[7.5px] font-mono uppercase bg-emerald-500/5 text-emerald-400 border border-emerald-500/10 px-2 py-0.5 rounded-md">
                          🔌 {int}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[var(--color-border-dim)]">
                    <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase">
                      MODEL: {ast.runtimeConfig.model.toUpperCase()} (T={ast.runtimeConfig.temperature})
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setSelectedSandboxAssistant(ast.id);
                          setSandboxMessages(prev => [
                            ...prev,
                            { role: 'system', text: `🔄 Sandbox focus switched to ${ast.name}.` }
                          ]);
                          setActiveTab('sandbox');
                        }}
                        className="p-1 px-2.5 rounded-lg border border-[var(--color-border-strong)] text-[8px] font-black uppercase text-[var(--color-text-primary)] hover:bg-[var(--color-bg-secondary)] tracking-wider block"
                      >
                        Sandbox Test
                      </button>
                      
                      {isWritable && (
                        <>
                          <button
                            onClick={() => handleEditAssistant(ast)}
                            className="p-1 px-2.5 rounded-lg border border-[var(--color-border-strong)] text-[8px] font-black uppercase text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)] tracking-wider block"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteAssistant(ast.id)}
                            className="p-1 text-red-500 hover:bg-red-500/5 rounded transition-colors block"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                </div>
              ))}
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: RUNTIME AGENTS                                                     */}
        {/* ========================================================================= */}
        {activeTab === 'agents' && (
          <div className="space-y-6">
            
            <div>
              <h2 className="text-base font-black uppercase tracking-[0.2em] text-[var(--color-text-primary)]">Autonomous Multi-Agent Coordinator</h2>
              <p className="text-[9.5px] uppercase tracking-widest text-[var(--color-text-tertiary)] font-bold mt-0.5">
                Declare, authorise, and deploy operational agents into assistant execution loops
              </p>
            </div>

            <div className="p-5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl text-left space-y-4">
              <span className="text-[10px] font-black uppercase text-[var(--color-text-primary)] block pb-2 border-b border-[var(--color-border-dim)]">
                Authorised Operational Agents
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { id: 'sales-agent', name: "Sales Intelligence Intelligence Partner", status: "Enabled", type: "Skill Studio Core", desc: "Automates prospect domain checks and builds lead profiles under SOC-2 bounds.", color: "border-blue-500/30 text-blue-400" },
                  { id: 'compliance-sentinel', name: "Oversight Governance Sentinel", status: "System Level", type: "Enterprise Layer", desc: "Monitors transaction context boundaries and logs dual-approval transitions.", color: "border-purple-500/30 text-purple-400" },
                  { id: 'email-auditor', name: "Integrity Communications Audit Agent", status: "Enabled", type: "Email Assistant Extension", desc: "Inspects outbound templates to prevent intellectual property leaks on public domains.", color: "border-emerald-500/30 text-emerald-400" },
                  { id: 'billing-anomaly', name: "Dynamic Billing Congestion Optimiser", status: "System Level", type: "Financial Core Agent", desc: "Tackles latency bursts on payment gateways and manages fallback ledgers.", color: "border-amber-500/30 text-amber-400" }
                ].map((ag, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/50 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10.5px] font-black uppercase text-[var(--color-text-primary)] truncate">{ag.name}</span>
                      <span className="text-[7.5px] px-1.5 py-0.2 rounded font-black uppercase bg-slate-100/10 text-slate-400 border border-slate-700/20">{ag.status}</span>
                    </div>
                    <span className="text-[8px] font-mono text-[var(--color-accent)] uppercase block">Type: {ag.type}</span>
                    <p className="text-[9.5px] font-medium text-[var(--color-text-tertiary)] uppercase leading-relaxed">{ag.desc}</p>
                    
                    <div className="pt-2 flex items-center gap-2 justify-end text-[8.5px] font-black uppercase">
                      <span className="text-slate-500">State: Authorised in Sandbox</span>
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: WORKFLOW RULES                                                     */}
        {/* ========================================================================= */}
        {activeTab === 'workflows' && (
          <div className="space-y-6">
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-base font-black uppercase tracking-[0.2em] text-[var(--color-text-primary)]">Workflow Automation Core</h2>
                <p className="text-[9.5px] uppercase tracking-widest text-[var(--color-text-tertiary)] font-bold mt-0.5">
                  Establish event-driven triggers, secure escalation actions, and direct intent routing
                </p>
              </div>
              
              {isWritable && (
                <button
                  onClick={() => setWorkflowModalOpen(true)}
                  className="px-4 py-2 bg-[var(--color-accent)] text-white rounded-xl text-[9px] font-black uppercase tracking-wider hover:bg-[var(--color-accent-dim)] hover:text-[var(--color-accent)] transition-all inline-flex items-center gap-2"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Define Workflow Rule
                </button>
              )}
            </div>

            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-5 text-left space-y-4">
              <span className="text-[10px] font-black uppercase text-[var(--color-text-primary)] block pb-2 border-b border-[var(--color-border-dim)]">
                Active System Automation Workflows
              </span>

              <div className="space-y-4">
                {workflows.map(wf => (
                  <div key={wf.id} className="p-4 border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/50 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="space-y-1.5 max-w-xl">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <h4 className="text-[11px] font-black uppercase text-[var(--color-text-primary)]">{wf.name}</h4>
                      </div>
                      <p className="text-[9.5px] font-medium text-[var(--color-text-tertiary)] uppercase leading-relaxed">{wf.description}</p>
                      
                      <div className="flex flex-wrap gap-2 pt-1">
                        <span className="text-[8px] font-mono px-2 py-0.5 bg-amber-500/10 text-amber-500 rounded border border-amber-500/15 uppercase">
                          ⚡ Trigger: {wf.trigger}
                        </span>
                        <span className="text-[8px] font-mono px-2 py-0.5 bg-blue-500/10 text-blue-500 rounded border border-blue-500/15 uppercase">
                          🎯 Action: {wf.action}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setWorkflows(prev => prev.map(w => w.id === wf.id ? { ...w, status: w.status === 'active' ? 'inactive' : 'active' } : w));
                        }}
                        className={`p-1.5 px-3 rounded-lg border text-[8.5px] font-black uppercase tracking-wider transition-all block ${
                          wf.status === 'active' 
                            ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/20' 
                            : 'bg-slate-500/10 text-slate-500 border-slate-700/20 hover:bg-slate-500/20'
                        }`}
                      >
                        {wf.status === 'active' ? 'Active' : 'Disabled'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: VOICE & CALLS                                                      */}
        {/* ========================================================================= */}
        {activeTab === 'voice' && (
          <div className="space-y-6">
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-base font-black uppercase tracking-[0.2em] text-[var(--color-text-primary)]">Voice & Outbound Telephony Centre</h2>
                <p className="text-[9.5px] uppercase tracking-widest text-[var(--color-text-tertiary)] font-bold mt-0.5">
                  Direct voice assistants, configure telephony trunks, and track call orchestration traces
                </p>
              </div>

              <button
                onClick={handleSimulateCallToggle}
                className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all inline-flex items-center gap-2 ${
                  isVoiceCallActive 
                    ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg' 
                    : 'bg-blue-500 hover:bg-blue-600 text-white shadow-lg'
                }`}
              >
                <Phone className="w-3.5 h-3.5 animate-pulse" />
                {isVoiceCallActive ? 'Hang Up Call (Scale Down)' : 'Simulate Incoming Operational Call'}
              </button>
            </div>

            {/* Voice Waveform Live Visualizer if call is active */}
            {isVoiceCallActive && (
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 text-center space-y-4">
                <p className="text-[10px] font-black uppercase text-blue-400 tracking-wider">Voice Dial Line Active: Streaming Telephony Transcription Logs</p>
                <div className="flex items-center justify-center gap-1.5 h-16">
                  {voiceWaveforms.map((h, i) => (
                    <div 
                      key={i} 
                      className="w-1.5 bg-blue-500 rounded-full transition-all duration-150"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
                <div className="text-[8px] font-mono text-slate-500 uppercase">
                  Connected Assistant runtime: {callLogs.find(c => c.status === 'active')?.assistantName || 'Business EDYA'}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              
              {/* Calls Logs */}
              <div className="xl:col-span-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-5 text-left space-y-4">
                <span className="text-[10px] font-black uppercase text-[var(--color-text-primary)] block pb-2 border-b border-[var(--color-border-dim)]">
                  Voice Orchestration Logging History
                </span>

                <div className="space-y-4 max-h-[350px] overflow-y-auto no-scrollbar">
                  {callLogs.map(log => (
                    <div key={log.id} className="p-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[11px] font-black text-[var(--color-text-primary)] uppercase">{log.telephoneNo}</p>
                          <p className="text-[8px] font-semibold text-[var(--color-text-tertiary)] uppercase">{log.assistantName} • {log.timestamp}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[7.5px] font-black uppercase ${
                          log.status === 'active' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-slate-800 text-slate-400'
                        }`}>
                          {log.status === 'active' ? 'ACTIVE CHAT' : `Duration: ${log.duration}`}
                        </span>
                      </div>

                      <div className="p-2.5 bg-slate-950/40 rounded-lg text-[8.5px] font-mono text-slate-400 space-y-1">
                        <span className="text-[7.5px] text-slate-500 block">HANDSHAKE PIPELINE STEPS</span>
                        {log.orchestrationEvents.map((evt, idx) => (
                          <div key={idx} className="flex items-start gap-1">
                            <span className="text-blue-500">✓</span>
                            <span>{evt}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Twilio Carrier Telephony Integration Capsule */}
              <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-5 text-left space-y-4 h-fit">
                <span className="text-[10px] uppercase font-black text-[var(--color-text-primary)] block pb-2 border-b border-[var(--color-border-dim)]">
                  Twilio Gateway Health
                </span>
                <p className="text-[9.5px] font-medium uppercase text-[var(--color-text-tertiary)] leading-relaxed">
                  EDYA provides native SIP trunks and phone credentials. Webhooks match calls to corresponding assistant ID routes.
                </p>
                <div className="space-y-3.5 text-[8.5px] font-black uppercase text-[var(--color-text-secondary)]">
                  <div className="flex justify-between items-center py-1.5 border-b border-[var(--color-border-dim)]">
                    <span>Telephony Trunk Status:</span>
                    <span className="text-emerald-500">Operational</span>
                  </div>
                  <div className="flex justify-between items-center py-1.5 border-b border-[var(--color-border-dim)]">
                    <span>Voice Audio Delay Rate:</span>
                    <span className="text-emerald-500">&lt;150ms latency</span>
                  </div>
                  <div className="flex justify-between items-center py-1.5">
                    <span>Active Phone Numbers:</span>
                    <span>2 Line Ports</span>
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 6: KNOWLEDGE BASE                                                     */}
        {/* ========================================================================= */}
        {activeTab === 'knowledge' && (
          <div className="space-y-6">
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-base font-black uppercase tracking-[0.2em] text-[var(--color-text-primary)]">Corporate Knowledge Management</h2>
                <p className="text-[9.5px] uppercase tracking-widest text-[var(--color-text-tertiary)] font-bold mt-0.5">
                  Index training context, business spreadsheets, and reference rulesets without full vector limits
                </p>
              </div>

              {isWritable && (
                <div className="relative">
                  <input
                    type="file"
                    id="knowledge-file-upload"
                    className="hidden"
                    onChange={handleSimulateDocumentUpload}
                  />
                  <label
                    htmlFor="knowledge-file-upload"
                    className="px-4 py-2 bg-[var(--color-accent)] text-white rounded-xl text-[9px] font-black uppercase tracking-wider hover:bg-[var(--color-accent-dim)] hover:text-[var(--color-accent)] transition-all inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Upload Context Files
                  </label>
                </div>
              )}
            </div>

            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-5 text-left space-y-4">
              <span className="text-[10px] font-black uppercase text-[var(--color-text-primary)] block pb-2 border-b border-[var(--color-border-dim)]">
                Authorised Information Sources Indexed
              </span>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {knowledgeDocs.map(doc => (
                  <div key={doc.id} className="p-4 border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/50 rounded-xl flex flex-col justify-between h-40">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <FileText className="w-6 h-6 text-blue-500" />
                        <span className={`px-2 py-0.5 rounded text-[7px] font-mono font-black uppercase tracking-wider ${
                          doc.status === 'indexed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                        }`}>
                          {doc.status}
                        </span>
                      </div>
                      <p className="text-[10px] font-black uppercase tracking-tight text-[var(--color-text-primary)] truncate mt-1">{doc.name}</p>
                      <p className="text-[8px] text-[var(--color-text-tertiary)] uppercase font-semibold">{doc.type} • {doc.size}</p>
                    </div>

                    <div className="flex justify-between items-center text-[8px] font-mono text-[var(--color-text-tertiary)] pt-2 border-t border-[var(--color-border-dim)] uppercase">
                      <span>Indexed On: {doc.uploadedAt}</span>
                      {isWritable && (
                        <button
                          onClick={() => setKnowledgeDocs(prev => prev.filter(d => d.id !== doc.id))}
                          className="text-red-500 hover:text-red-600 block"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 7: INTEGRATIONS HUB                                                   */}
        {/* ========================================================================= */}
        {activeTab === 'integrations' && (
          <div className="space-y-6">
            
            <div>
              <h2 className="text-base font-black uppercase tracking-[0.2em] text-[var(--color-text-primary)]">External Services Integrations</h2>
              <p className="text-[9.5px] uppercase tracking-widest text-[var(--color-text-tertiary)] font-bold mt-0.5">
                Check credentials status, monitor API health metrics, and authorise webhook ports
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {integrations.map(int => {
                const Icon = int.icon;
                return (
                  <div key={int.id} className="p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl text-left flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] shrink-0">
                        <Icon className="w-5 h-5 text-blue-500" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[11px] font-black uppercase text-[var(--color-text-primary)]">{int.name}</p>
                        <p className="text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase">
                          GEN: {int.category} • AUTH: {int.authType}
                        </p>
                        <p className="text-[9px] font-semibold text-[var(--color-text-tertiary)] uppercase mt-1">Uptime SLA health rate: <span className="text-emerald-500 font-extrabold">{int.health}</span></p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className="px-2 py-0.5 text-[7px] font-mono font-black uppercase rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {int.status}
                      </span>
                      {isWritable && (
                        <button
                          onClick={() => {
                            setIntegrations(prev => prev.map(i => i.id === int.id ? { ...i, status: i.status === 'connected' ? 'disconnected' as const : 'connected' as const } : i));
                          }}
                          className="text-[8px] font-black uppercase tracking-wider border border-[var(--color-border-strong)] px-2 py-1 rounded-lg block hover:bg-[var(--color-bg-secondary)]"
                        >
                          Toggle Auth
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 8: BOUND PROJECTS                                                     */}
        {/* ========================================================================= */}
        {activeTab === 'projects' && (
          <div className="space-y-6 text-left">
            <div>
              <h2 className="text-base font-black uppercase tracking-[0.2em] text-[var(--color-text-primary)]">Corporate Projects Map</h2>
              <p className="text-[9.5px] uppercase tracking-widest text-[var(--color-text-tertiary)] font-bold mt-0.5">
                Delegate custom assistants specifically inside matching projects and verify isolation bounds
              </p>
            </div>

            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-4">
              <span className="text-[10px] font-black uppercase text-[var(--color-text-primary)] block pb-2 border-b border-[var(--color-border-dim)]">
                Assigned Assistants In Active Workspaces
              </span>

              {projects.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-[var(--color-border-dim)] rounded-xl text-xs text-[var(--color-text-tertiary)]">
                  No managed active corporate projects found to bind.
                </div>
              ) : (
                <div className="space-y-4">
                  {projects.filter(p => !p.isSandbox).map(proj => {
                    const boundAssistants = assistants.filter(a => a.projectId === proj.id || a.projectId === 'all');
                    return (
                      <div key={proj.id} className="p-4 bg-[var(--color-bg-secondary)]/50 border border-[var(--color-border-dim)] rounded-xl space-y-3">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <span className="text-base">{proj.emoji || '📦'}</span>
                            <span className="text-[11px] font-black uppercase text-[var(--color-text-primary)]">{proj.name}</span>
                          </div>
                          <span className="text-[8px] font-mono font-black uppercase text-[var(--color-text-tertiary)]">
                            ID: {proj.id}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest block">Linked Assistants (Access authorised)</span>
                          {boundAssistants.length === 0 ? (
                            <p className="text-[9px] text-[var(--color-text-tertiary)] uppercase font-semibold italic">No assistants specifically restricted to this project view.</p>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              {boundAssistants.map(ast => (
                                <span key={ast.id} className="text-[8.5px] font-black uppercase px-2 py-1 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[var(--color-text-secondary)] rounded-lg">
                                  👤 {ast.name}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 9: SECURITY TRACES (CONVERSATIONS)                                    */}
        {/* ========================================================================= */}
        {activeTab === 'conversations' && (
          <div className="space-y-6 text-left">
            <div>
              <h2 className="text-base font-black uppercase tracking-[0.2em] text-[var(--color-text-primary)]">Security Orchestration Traces</h2>
              <p className="text-[9.5px] uppercase tracking-widest text-[var(--color-text-tertiary)] font-bold mt-0.5">
                Audit interactive communication traces, flagged content anomalies, and escalation states
              </p>
            </div>

            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-4">
              <span className="text-[10px] font-black uppercase text-[var(--color-text-primary)] block pb-2 border-b border-[var(--color-border-dim)]">
                Recent Assistant Conversations Logs
              </span>

              <div className="space-y-3 text-[9.5px] uppercase font-semibold">
                {[
                  { user: "Finance Lead", Assistant: "Business Operations Intelligence", text: "Can you list the total outbound transactions of UK Accounts?", flag: false, trace: "RAG scan approved by admin@edya.ai" },
                  { user: "Developer User", Assistant: "Personal EDYA Executive", text: "Export API token variables for local terminal logging.", flag: true, trace: "🔴 BLOCKED: Threat of sensitive environment export detected" },
                  { user: "HR Team", Assistant: "Business Operations Intelligence", text: "Synthesise outbound onboarding sequence flow drafts.", flag: false, trace: "Matched trigger rule 'Compliance Healing': default schema activated" }
                ].map((item, index) => (
                  <div key={index} className={`p-3 rounded-xl border ${item.flag ? 'bg-red-500/5 border-red-500/20 text-red-400' : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)] text-[var(--color-text-primary)]'}`}>
                    <div className="flex justify-between items-center pb-1 border-b border-[var(--color-border-dim)]/50 mb-1.5">
                      <span className="text-[8px] font-mono tracking-wider text-[var(--color-text-tertiary)]">USER: {item.user} • ROUTED TO: {item.Assistant.toUpperCase()}</span>
                      {item.flag && <span className="px-1.5 py-0.2 rounded bg-red-500/10 text-red-500 text-[6.5px] font-black font-mono">FLAGGED ANOMALY</span>}
                    </div>
                    <p className="font-semibold">{item.text}</p>
                    <p className="text-[8px] font-mono text-slate-500 mt-1.5">✓ SECURITY TRACE: {item.trace}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 10: USAGE ANALYTICS                                                    */}
        {/* ========================================================================= */}
        {activeTab === 'analytics' && (
          <div className="space-y-6 text-left">
            <div>
              <h2 className="text-base font-black uppercase tracking-[0.2em] text-[var(--color-text-primary)]">Operational Usage Analytics</h2>
              <p className="text-[9.5px] uppercase tracking-widest text-[var(--color-text-tertiary)] font-bold mt-0.5">
                SLA compliance charts, concurrency rates, conversation counts, and workflow triggers engagement indices
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: "Assistant Usage Rates", value: "1,240 chats", trend: "+12.4% vs yesterday", items: ["Personal EDYA: 742 calls", "Business EDYA: 498 calls"] },
                { title: "SLA Response Latency", value: "240ms median", trend: "0.01% drift in latency", items: ["LLM API Call: 195ms", "RAG Vector retrieval: 45ms"] },
                { title: "Workflow Rules Matched", value: "14 triggers", trend: "No anomalies flag blocked", items: ["Billing Escalation: 8 matches", "MFA Alerts: 6 overrides"] }
              ].map((c, idx) => (
                <div key={idx} className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-5 flex flex-col justify-between h-48">
                  <div className="space-y-2">
                    <span className="text-[8.5px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest block">{c.title}</span>
                    <span className="text-base font-black text-[var(--color-text-primary)] tracking-tight block">{c.value}</span>
                    <span className="text-[8px] text-emerald-500 font-bold uppercase">{c.trend}</span>
                  </div>

                  <div className="pt-2 border-t border-[var(--color-border-dim)] text-[8px] font-mono uppercase text-[var(--color-text-secondary)] space-y-1">
                    {c.items.map((item, i) => (
                      <div key={i} className="flex justify-between">
                        <span>{item.split(":")[0]}</span>
                        <span className="font-bold text-blue-500">{item.split(":")[1]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 11: RUNTIME CONSOLE                                                   */}
        {/* ========================================================================= */}
        {activeTab === 'runtime' && (
          <div className="space-y-6 text-left font-sans">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-base font-black uppercase tracking-[0.2em] text-[var(--color-text-primary)]">System Runtime Controller</h2>
                <p className="text-[9.5px] uppercase tracking-widest text-[var(--color-text-tertiary)] font-bold mt-0.5">
                  View isolated containers mapping, check host telemetry diagnostics, and trigger health validation sweeps
                </p>
              </div>

              <button
                onClick={() => alert("EDYA TELEMETRY DIAGNOSTICS: All host isolated process routes on reverse proxy port 3000 are stable. Complies with SOC-2 policies.")} 
                className="px-4 py-2 bg-[var(--color-accent)] text-white rounded-xl text-[9px] font-black uppercase tracking-wider hover:bg-[var(--color-accent-dim)] hover:text-[var(--color-accent)] transition-all inline-flex items-center gap-2"
              >
                <RotateCw className="w-3.5 h-3.5" />
                Trigger Health Diagnostics Sweep
              </button>
            </div>

            <div className="bg-slate-950 border border-slate-900 rounded-2xl p-6 space-y-4">
              <span className="text-[10px] font-black uppercase text-blue-400 tracking-wider block">Operational Console Terminal</span>
              
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl max-h-[250px] overflow-y-auto no-scrollbar text-[9px] font-mono text-zinc-300 space-y-1.5 leading-relaxed">
                <p className="text-blue-400">[SYSTEM] Starting diagnostic sweep on sandbox telemetry mapping...</p>
                <p className="text-zinc-500">[DEBUG] Scanning container filesystem... found 12 core configuration keys.</p>
                <p className="text-zinc-500">[DEBUG] Loading LDAP security configurations for user validation.</p>
                <p className="text-emerald-400">[SUCCESS] Reverse nginx proxy port 3000 health check successfully verified: HTTP 200 OK.</p>
                <p className="text-blue-400">[SYSTEM] Syncing active assistants: Personal EDYA [ast-1] and Business EDYA [ast-2] connected and operational.</p>
                <p className="text-zinc-400">[SYSTEM] Multi-Tenant boundaries successfully secured and isolated.</p>
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 12: POLICY GOVERNANCE                                                 */}
        {/* ========================================================================= */}
        {activeTab === 'governance' && (
          <div className="space-y-6 text-left">
            <div>
              <h2 className="text-base font-black uppercase tracking-[0.2em] text-[var(--color-text-primary)]">Protected Policy Governance</h2>
              <p className="text-[9.5px] uppercase tracking-widest text-[var(--color-text-tertiary)] font-bold mt-0.5">
                Audit rbac rule definitions, check moderation filters, and enforce compliance guidelines
              </p>
            </div>

            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-4">
              <span className="text-[10px] font-black uppercase text-[var(--color-text-primary)] block pb-2 border-b border-[var(--color-border-dim)]">
                Authorised Governance Ring Permissions (RBAC)
              </span>

              <div className="space-y-3.5">
                {[
                  { role: "Super Admin", access: "Full platform control across all spaces, bypass validation overrides", color: "text-red-500 bg-red-500/10 border-red-500/20" },
                  { role: "Governance Admin", access: "Manage custom assistants, assign personas, adjust workflow logic", color: "text-purple-500 bg-purple-500/10 border-purple-500/20" },
                  { role: "Developer Auditor", access: "Sandbox testing simulation access, read log telemetry indices", color: "text-blue-500 bg-blue-500/10 border-blue-500/20" },
                  { role: "Compliance Reviewer", access: "Audit trail logging view, trace conversation anomalies", color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" }
                ].map((r, i) => (
                  <div key={i} className="p-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl flex items-center justify-between gap-4">
                    <div>
                      <p className="text-[10.5px] font-black uppercase text-[var(--color-text-primary)]">{r.role}</p>
                      <p className="text-[9px] font-medium text-[var(--color-text-tertiary)] uppercase mt-0.5">{r.access}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[7.5px] font-black uppercase tracking-widest border shrink-0 ${r.color}`}>
                      Enforced
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 13: CONSOLE SETTINGS                                                  */}
        {/* ========================================================================= */}
        {activeTab === 'settings' && (
          <div className="space-y-6 text-left">
            <div>
              <h2 className="text-base font-black uppercase tracking-[0.2em] text-[var(--color-text-primary)]">AI Operations Console Settings</h2>
              <p className="text-[9.5px] uppercase tracking-widest text-[var(--color-text-tertiary)] font-bold mt-0.5">
                SMTP server preferences, default models, dual-approval controls and branding overrides
              </p>
            </div>

            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-6 text-left space-y-4">
              <span className="text-[10px] font-black uppercase text-[var(--color-text-primary)] block pb-2 border-b border-[var(--color-border-dim)]">
                AI Operations Security Preferences
              </span>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-semibold">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase text-slate-400 block">Organisation Core Title Overshoot</label>
                    <input 
                      type="text" 
                      className="minput py-2" 
                      value={settingsVars.orgBrandingName}
                      onChange={(e) => setSettingsVars(prev => ({ ...prev, orgBrandingName: e.target.value }))}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase text-slate-400 block font-mono">Default Reason Engine Model</label>
                    <select
                      className="minput py-2"
                      value={settingsVars.defaultModel}
                      onChange={(e) => setSettingsVars(prev => ({ ...prev, defaultModel: e.target.value }))}
                    >
                      <option value="edya-core-v2">EDYA Core Version 2.2</option>
                      <option value="edya-pro-enterprise">EDYA Pro Enterprise Gen</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase text-slate-400 block font-mono">Strict SMTP Outbound Gateway</label>
                    <input 
                      type="text" 
                      className="minput py-2" 
                      value={settingsVars.smtpServer}
                      onChange={(e) => setSettingsVars(prev => ({ ...prev, smtpServer: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="space-y-4 text-[10px]">
                  <div className="flex items-center justify-between p-3.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl">
                    <div>
                      <p className="font-extrabold text-[var(--color-text-primary)] uppercase">Strict Billing Isolation Protection</p>
                      <p className="text-[8.5px] text-[var(--color-text-tertiary)] uppercase mt-0.5">Block cross-organisation billing leaks</p>
                    </div>
                    <button 
                      onClick={() => setSettingsVars(p => ({ ...p, billingIsolation: !p.billingIsolation }))}
                      className={`w-9 h-5 rounded-full p-0.5 transition-all outline-none ${settingsVars.billingIsolation ? 'bg-[var(--color-accent)]' : 'bg-slate-700'}`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-white transition-all ${settingsVars.billingIsolation ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-3.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl">
                    <div>
                      <p className="font-extrabold text-[var(--color-text-primary)] uppercase">Force Guardrails Dual-Approval</p>
                      <p className="text-[8.5px] text-[var(--color-text-tertiary)] uppercase mt-0.5">Enforce Super-Admin approval limits</p>
                    </div>
                    <button 
                      onClick={() => setSettingsVars(p => ({ ...p, dualAuthRequired: !p.dualAuthRequired }))}
                      className={`w-9 h-5 rounded-full p-0.5 transition-all outline-none ${settingsVars.dualAuthRequired ? 'bg-[var(--color-accent)]' : 'bg-slate-700'}`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-white transition-all ${settingsVars.dualAuthRequired ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--color-border-dim)] flex justify-end">
                <button
                  onClick={() => alert("SETTINGS PERSISTED: AI Operations config credentials successfully written to isolated database.")}
                  className="px-4 py-2 bg-[var(--color-accent)] text-white rounded-xl text-[9.5px] font-black uppercase tracking-wider hover:opacity-90 shadow-lg shadow-[var(--color-accent)]/10"
                >
                  Persist Core Configurations
                </button>
              </div>
            </div>

          </div>
        )}


        {/* ========================================================================= */}
        {/* TAB 14: SANDBOX TESTING PLATOPRM                                          */}
        {/* ========================================================================= */}
        {activeTab === 'sandbox' && (
          <div className="flex-1 flex flex-col min-h-0 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl overflow-hidden h-[540px]">
            
            {/* Sandbox Area Header */}
            <div className="p-4 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] flex flex-wrap gap-4 items-center justify-between">
              <div className="flex items-center gap-2">
                <PlayCircle className="w-4 h-4 text-[var(--color-accent)] animate-pulse" />
                <span className="text-[10px] uppercase font-black text-[var(--color-text-primary)]">Interactive Runtime Sandbox Shell</span>
              </div>

              {/* Selector focusing active assistant */}
              <div className="flex items-center gap-2">
                <span className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)] font-mono">Focus Model:</span>
                <select 
                  value={selectedSandboxAssistant}
                  onChange={(e) => setSelectedSandboxAssistant(e.target.value)}
                  className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[9px] px-2.5 py-1.5 rounded-lg text-[var(--color-text-primary)] font-mono font-bold"
                >
                  {assistants.map(a => (
                    <option key={a.id} value={a.id}>{a.name.toUpperCase()}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Simulated Live Chat Messaging Canvas */}
            <div className="flex-1 p-5 overflow-y-auto space-y-4 font-mono text-[9.5px] text-slate-300">
              {sandboxMessages.map((msg, idx) => (
                <div 
                  key={idx} 
                  className={`flex gap-3 text-left ${
                    msg.role === 'system' ? 'text-blue-400 p-2 bg-blue-500/5 rounded-xl border border-blue-500/10' :
                    msg.role === 'rule' ? 'text-amber-500 p-2 bg-amber-500/5 rounded-xl border border-amber-500/10 text-[9px] uppercase font-black' :
                    msg.role === 'user' ? 'text-indigo-300 pl-8 font-bold justify-end' : 'text-zinc-200 pr-8'
                  }`}
                >
                  <span className="shrink-0 text-[var(--color-accent)] font-bold">
                    {msg.role === 'user' ? '👤 USER >>' : msg.role === 'system' ? '💻 SYSTEM >>' : msg.role === 'rule' ? '⚡ RULE >>' : '🤖 ASSISTANT >>'}
                  </span>
                  <div className="flex-1 whitespace-pre-wrap leading-relaxed">
                    {msg.text}
                  </div>
                </div>
              ))}
              {isSandboxProcessing && (
                <div className="text-left text-slate-500 animate-pulse">
                  &gt;&gt; [PROCESSING] Assistant executing sandbox workspace handshakes...
                </div>
              )}
              <div ref={sandboxBottomRef} />
            </div>

            {/* Input Bar */}
            <div className="p-3.5 border-t border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] flex gap-2">
              <input 
                type="text" 
                placeholder="Simulate prompt payload (e.g. Audit anomaly, list retenion policy)..."
                className="flex-1 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-2.5 rounded-xl text-[10px] focus:outline-none placeholder-slate-600 font-mono text-zinc-200 font-bold"
                value={sandboxInput}
                onChange={(e) => setSandboxInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendSandboxQuery()}
                disabled={isSandboxProcessing}
              />
              <button 
                onClick={handleSendSandboxQuery}
                disabled={isSandboxProcessing}
                className="px-5 bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-dim)] hover:text-[var(--color-accent)] font-black text-[9.5px] uppercase tracking-widest rounded-xl transition-all"
              >
                Dispatch Prompt
              </button>
            </div>

          </div>
        )}

      </div>

      {/* MODAL 1: CREATE OR UPDATE ASSISTANT PERSONA */}
      {assistantModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in font-sans">
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl p-6 w-full max-w-lg text-left space-y-4 shadow-2xl">
            <div className="flex justify-between items-center pb-2 border-b border-[var(--color-border-dim)]">
              <h3 className="text-xs font-black uppercase text-[var(--color-text-primary)]">
                {editingAssistant ? 'Modify Authorised Runtime Assistant' : 'Instantiate New Assistant Core'}
              </h3>
              <button onClick={() => setAssistantModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs font-semibold">
              <div className="space-y-1.5">
                <label className="text-[9px] font-black uppercase text-slate-400 block">Assistant Identification Label</label>
                <input 
                  type="text" 
                  placeholder="e.g. Executive Prime General Counsel" 
                  className="minput py-2"
                  value={newAssistantForm.name || ''}
                  onChange={(e) => setNewAssistantForm(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase text-slate-400 block">Scope Access Tier</label>
                  <select 
                    className="minput py-2"
                    value={newAssistantForm.type || 'business'}
                    onChange={(e) => setNewAssistantForm(prev => ({ ...prev, type: e.target.value as any }))}
                  >
                    <option value="personal">Personal EDYA Shell</option>
                    <option value="business">Business Corporate Gateway</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase text-slate-400 block">Target Reason Engine Model</label>
                  <select 
                    className="minput py-2"
                    value={newAssistantForm.runtimeConfig?.model || 'edya-pro-enterprise'}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewAssistantForm(prev => ({ 
                        ...prev, 
                        runtimeConfig: { ...(prev.runtimeConfig || { temperature: 0.1, maxTokens: 1024, model: 'edya-pro-enterprise' }), model: val } 
                      }));
                    }}
                  >
                    <option value="edya-core-v2">EDYA Core Version 2.2</option>
                    <option value="edya-pro-enterprise">EDYA Pro Enterprise Gen</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] font-black uppercase text-slate-400 block">Limit to Ecosystem Project Workspace</label>
                <select 
                  className="minput py-2"
                  value={newAssistantForm.projectId || 'all'}
                  onChange={(e) => setNewAssistantForm(prev => ({ ...prev, projectId: e.target.value }))}
                >
                  <option value="all">Access across all non-isolated scopes</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name.toUpperCase()}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] font-black uppercase text-slate-400 block">System Persona Definition Instructions</label>
                <textarea 
                  placeholder="Insert markdown prompt directives to enforce immutable behavioural constraints..." 
                  className="minput py-2 font-mono text-[9px]"
                  rows={4}
                  value={newAssistantForm.persona || ''}
                  onChange={(e) => setNewAssistantForm(prev => ({ ...prev, persona: e.target.value }))}
                />
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--color-border-dim)] flex gap-2 justify-end">
              <button 
                onClick={() => setAssistantModalOpen(false)} 
                className="px-4 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[9px] font-black uppercase tracking-wider text-[var(--color-text-secondary)] rounded-xl hover:bg-[var(--color-bg-tertiary)]"
              >
                Cancel
              </button>
              <button 
                onClick={handleCreateAssistant} 
                className="px-4 py-2 bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-dim)] hover:text-[var(--color-accent)] text-[9px] font-black uppercase tracking-wider rounded-xl transition-all"
              >
                {editingAssistant ? 'Update Runtime' : 'Instantiate Bot'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: DEFINE SYSTEM AUTOMATION WORKFLOWS */}
      {workflowModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in font-sans">
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl p-6 w-full max-w-lg text-left space-y-4 shadow-2xl">
            <div className="flex justify-between items-center pb-2 border-b border-[var(--color-border-dim)]">
              <h3 className="text-xs font-black uppercase text-[var(--color-text-primary)]">
                Create System Automation Rule
              </h3>
              <button onClick={() => setWorkflowModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs font-semibold">
              <div className="space-y-1.5">
                <label className="text-[9px] font-black uppercase text-slate-400 block">Rule Identification Title</label>
                <input 
                  type="text" 
                  placeholder="e.g. Outbound SFTP Queue Compliance Lock" 
                  className="minput py-2"
                  value={newWorkflowForm.name || ''}
                  onChange={(e) => setNewWorkflowForm(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase text-slate-400 block font-mono">Trigger Event Handshake</label>
                  <select 
                    className="minput py-2"
                    value={newWorkflowForm.trigger || 'On Billing Anomaly Detected'}
                    onChange={(e) => setNewWorkflowForm(prev => ({ ...prev, trigger: e.target.value }))}
                  >
                    <option value="On Billing Anomaly Detected">On Billing Anomaly Detected</option>
                    <option value="On Security Rule Flaw Warning">On Security Rule Flaw Warning</option>
                    <option value="On Outbound Email Dispatch Initiative">On Outbound Email Dispatch Initiative</option>
                    <option value="On Inbound Synthetic Telephony Pulse">On Inbound Synthetic Telephony Pulse</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase text-slate-400 block font-mono">Enforced Action Pipeline</label>
                  <select 
                    className="minput py-2"
                    value={newWorkflowForm.action || 'Trigger Escalation'}
                    onChange={(e) => setNewWorkflowForm(prev => ({ ...prev, action: e.target.value }))}
                  >
                    <option value="Escalate to Super-Admin & Dispatch Team Message">Escalate & Notify Administrators</option>
                    <option value="Auto-Reassign to Fallback Admin">Auto-Reassign Fallback Audits</option>
                    <option value="Log to compliance vault and mute thread">Mute & Commit to review vault</option>
                    <option value="Shut down sandbox and isolates DevPort 3000">Lock DEVPORT 3000 Interface</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] font-black uppercase text-slate-400 block">Rule Explanation & Rationale</label>
                <textarea 
                  placeholder="Under SOC-2 boundaries, describe why this rule is active..." 
                  className="minput py-2"
                  rows={3}
                  value={newWorkflowForm.description || ''}
                  onChange={(e) => setNewWorkflowForm(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--color-border-dim)] flex gap-2 justify-end">
              <button 
                onClick={() => setWorkflowModalOpen(false)} 
                className="px-4 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[9px] font-black uppercase tracking-wider text-[var(--color-text-secondary)] rounded-xl hover:bg-[var(--color-bg-tertiary)]"
              >
                Cancel
              </button>
              <button 
                onClick={handleCreateWorkflow} 
                className="px-4 py-2 bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-dim)] hover:text-[var(--color-accent)] text-[9px] font-black uppercase tracking-wider rounded-xl transition-all"
              >
                Store Rule Handshake
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

// Simulated SVG Components to fulfill clean typing mapping references
const CreditCardIcon = (props: any) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={props.className || "w-5 h-5"}
  >
    <rect width="20" height="14" x="2" y="5" rx="2" />
    <line x1="2" x2="22" y1="10" y2="10" />
  </svg>
);
