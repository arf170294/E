import React, { useState, useEffect } from 'react';
import { skillStudioService, CustomSkill, SkillWorkflowState } from '../services/skillStudioService';
import { PublishedSkillRegistry } from '../services/PublishedSkillRegistry';
import { AgentGovernanceIntelligence } from '../agents/diagnostics/AgentGovernanceIntelligence';
import { AgentCreationFlow } from './AgentCreationFlow';
import { SandboxVerificationConsole } from './SandboxVerificationConsole';
import { 
  Search, Cpu, ShieldCheck, Check, CheckCircle2, 
  Sliders, X, ChevronRight, Info, Globe, SlidersHorizontal, 
  Terminal, Settings2, Folder, Workflow, Zap, BarChart2, 
  PoundSterling, FileText, ChevronLeft, ArrowUpRight, HelpCircle,
  Clock, Shield, Layers, Users, Key, AlertTriangle, Eye,
  Code, Link, Laptop, Server, Activity, FileCode, Database,
  Smartphone, ExternalLink, Clipboard, ClipboardCheck, Play, ArrowRight,
  User, CheckCircle, Lock, MessageSquare, AlertCircle
} from 'lucide-react';
import { BrainGearsIcon as Sparkles } from './BrainGearsIcon';
import { useGlobalSearch } from '../search/useGlobalSearch';
import { SearchRegistry } from '../search/SearchRegistry';
import { GlobalSearchBar } from '../search/GlobalSearchBar';

interface PrebuiltAgent {
  id: string;
  name: string;
  category: string;
  publicCategory: 'Banking' | 'Support' | 'Analytics' | 'Productivity' | 'CRM' | 'Automation' | 'Finance' | 'Compliance';
  badge: 'Official EDYA Skill' | 'Enterprise Ready' | 'Governance Compatible' | 'Runtime Optimised';
  publicBadge: 'Official EDYA Skill' | 'Verified' | 'Popular' | 'New';
  icon: React.ComponentType<{ className?: string }>;
  shortDesc: string;
  fullOverview: string;
  capabilities: string[];
  orchestrationBehaviour: string;
  runtimeRequirements: {
    cpu: string;
    memory: string;
    sandbox: boolean;
    concurrency: number;
  };
  integrations: string[];
  workflows: string[];
  governanceCompliance: string;
}

interface InstalledAgentConfig {
  id: string;
  isEnabled: boolean;
  threshold: number;
  triggerType: string;
  concurrencyLimit: number;
  notificationOption: 'all_alerts' | 'critical_only' | 'silent';
  logToAuditSystem: boolean;
  webhookEndpoint?: string;
  // Public user configure fields
  accuracyFocus?: string;
  monthlyBudgetCap?: string;
  notificationChannel?: string;
  connectedAppUrl?: string;
  targetPlatform?: string;
}

// Initial Skill Studio Prebuilt Skills Catalog
const STUDIO_SKILLS: PrebuiltAgent[] = [
  {
    id: 'personalized-finance',
    name: 'Personalised Finance Skill',
    category: 'Finance & Banking',
    publicCategory: 'Finance',
    badge: 'Official EDYA Skill',
    publicBadge: 'Official EDYA Skill',
    icon: PoundSterling,
    shortDesc: 'Monitors corporate assets, detects trend anomalies, and delivers automated banking reconciliation proposals.',
    fullOverview: 'The Personalised Finance Skill integrates with treasury management loops and live banking feeds. It continuously cross-checks active transactions, processes ledger items, and utilises autonomous auditing triggers to output ledger-to-bank discrepancies directly into the billing supervisor console.',
    capabilities: [
      'Automatic ledger synchronisation and reconciliation workflows',
      'Real-time anomaly detection inside corporate asset channels',
      'Predictive cash-flow modelling matching enterprise seasonal trendlines',
      'Drafts professional reconciliation updates for administrative reviews'
    ],
    orchestrationBehaviour: 'Operates as an event-driven background skill. Spawns sandboxed subprocesses during end-of-day bank statement imports and evaluates auditing criteria under deterministic safety rails.',
    runtimeRequirements: {
      cpu: '2 Cores (Burstable)',
      memory: '4 GB RAM',
      sandbox: true,
      concurrency: 2
    },
    integrations: ['Plaid API', 'Strata Billing Portal', 'Stripe Billing System', 'Xero Connect'],
    workflows: ['Daily reconciliation audit', 'High-value transfer escalation', 'Monthly ledger compliance review'],
    governanceCompliance: 'SOC-2 compliant. Full audit trail logs for all evaluated bank statements. Complies with banking isolation mandates.'
  },
  {
    id: 'smart-transactions',
    name: 'Smart Transactions Skill',
    category: 'Finance & Banking',
    publicCategory: 'Banking',
    badge: 'Enterprise Ready',
    publicBadge: 'Verified',
    icon: BarChart2,
    shortDesc: 'Decomposes multi-currency corporate payments, tracks invoice latency, and automates ledger bookkeeping.',
    fullOverview: 'This orchestration utility targets sophisticated multi-subsidiary billing. By examining incoming currency conversions and tracking payment pipeline performance, it mitigates transfer risk and keeps financial metadata structured.',
    capabilities: [
      'Multi-currency exchange rate calculation & automated hedging alerts',
      'Latency metrics tracking for international cross-border transactions',
      'Subledger accounting splits mapping transactions to appropriate cost centers',
      'Automated invoice generation matching custom CRM order states'
    ],
    orchestrationBehaviour: 'On-demand orchestration triggered by enterprise billing hooks. Executes transactional consensus checks before publishing updates to general ledgers.',
    runtimeRequirements: {
      cpu: '1 Core',
      memory: '2 GB RAM',
      sandbox: true,
      concurrency: 5
    },
    integrations: ['TransferWise API', 'QuickBooks Cloud', 'HubSpot Payments', 'Salesforce Financials'],
    workflows: ['Cross-border route optimisation', 'Subledger splitting pipeline', 'Pending transaction aging tracker'],
    governanceCompliance: 'FCA & GDPR aligned. PII data masking on client statements. Read-only ledger writing permissions constraint.'
  },
  {
    id: 'fraud-detection',
    name: 'Fraud Detection Skill',
    category: 'Governance & Compliance',
    publicCategory: 'Compliance',
    badge: 'Runtime Optimised',
    publicBadge: 'Popular',
    icon: Shield,
    shortDesc: 'Real-time auditing of incoming operations, flags compliance violations and flags anomalous behavioural patterns.',
    fullOverview: 'A rapid, lightweight defense skill operating directly at runtime pipelines. It analyses incoming payload features and request metadata (IP networks, originations, API tokens) and feeds predictive risks into security incident databases.',
    capabilities: [
      'Real-time risk scoring using contextual analysis on API calls',
      'Instant lockouts and security isolation on high-risk transaction peaks',
      'Automated defense brief creation including network telemetry hashes',
      'Correlates request frequency with blacklisted corporate entities'
    ],
    orchestrationBehaviour: 'Operates via high-priority filter hooks, executing micro-checks within 18ms SLA boundaries. Features automatic fallback to Human-in-the-Loop review if confidence ranges are borderline.',
    runtimeRequirements: {
      cpu: '4 Cores (Dedicated GPU optional)',
      memory: '8 GB RAM',
      sandbox: true,
      concurrency: 12
    },
    integrations: ['MaxMind GeoIP', 'Sentry Logs', 'PagerDuty', 'Cloudflare WAF'],
    workflows: ['Live API payload vetting', 'IP-intelligence geo-blocking policy', 'Incident report creation & team alerting'],
    governanceCompliance: 'Complies with PCI-DSS Level 1 specifications. Direct secure integration with the core SIEM infrastructure.'
  },
  {
    id: 'customer-support',
    name: 'Customer Support Skill',
    category: 'Customer Support',
    publicCategory: 'Support',
    badge: 'Official EDYA Skill',
    publicBadge: 'Official EDYA Skill',
    icon: Users,
    shortDesc: 'Resolves frontend inquiries, processes customer billing disputes, and escalates edge cases to humans.',
    fullOverview: 'Designed to manage corporate customer queues, this skill matches client requests with internal documentation and files. If an issue requires manual adjustment or involves a contract dispute, the skill packages a full situational brief for the support engineer.',
    capabilities: [
      'Conversational query resolution using secure workspace files and repositories',
      'Automatic categorization and tagging based on customer tension scores',
      'Processes micro-refund requests underneath pre-allocated client budgets',
      'Coordinates live escalations using priorities established in SLA tables'
    ],
    orchestrationBehaviour: 'Continuous listener. Integrates with user-facing support panels. Interacts securely with workspace repositories only in read-only formats.',
    runtimeRequirements: {
      cpu: '2 Cores',
      memory: '4 GB RAM',
      sandbox: false,
      concurrency: 10
    },
    integrations: ['Zendesk Suite', 'Intercom API', 'Slack Webhooks', 'Salesforce CRM'],
    workflows: ['Ticket classification and initial reply', 'Micro-refund validation', 'Advanced SLA ticket sorting'],
    governanceCompliance: 'HIPAA and GDPR compliant. Automatic PII filters wipe customer credit numbers and addresses from support databases.'
  },
  {
    id: 'compliance-assistant',
    name: 'Compliance Assistant',
    category: 'Governance & Compliance',
    publicCategory: 'Compliance',
    badge: 'Governance Compatible',
    publicBadge: 'New',
    icon: ShieldCheck,
    shortDesc: 'Audits repository commits, verifies dependency compliance, and delivers automated compliance review logs.',
    fullOverview: 'An developer-focused security partner that operates behind team version controllers. It scans package.json modifications for deprecated licenses, checks system images for vulnerabilities, and outputs compliance grades for release branches.',
    capabilities: [
      'Continuous license validation (flags AGPL or non-compliant libraries)',
      'Security patch verification in active workspace nodes',
      'Drafts compliance statements for SOC-2 Type II system audits',
      'Direct structural reviews on proposed architecture modifications'
    ],
    orchestrationBehaviour: 'Triggered automatically upon code commits or continuous integration events. Reviews commit logs with high-fidelity semantic models and commits regulatory findings.',
    runtimeRequirements: {
      cpu: '1 Core',
      memory: '2 GB RAM',
      sandbox: true,
      concurrency: 3
    },
    integrations: ['GitHub API', 'GitLab Webhooks', 'Snyk Developer Engine', 'Jira Software'],
    workflows: ['Pre-merge licensing audit', 'Daily runtime vulnerability review', 'Automated system SBOM generation'],
    governanceCompliance: 'Meets ISO 27001 auditing benchmarks. Integrates securely with platform level access-control registers.'
  },
  {
    id: 'sales-intelligence',
    name: 'Sales Intelligence Skill',
    category: 'CRM & Sales',
    publicCategory: 'CRM',
    badge: 'Enterprise Ready',
    publicBadge: 'Popular',
    icon: Zap,
    shortDesc: 'Enriches raw business leads with corporate telemetry, maps sales loops, and proposes custom communication drafts.',
    fullOverview: 'The Sales Intelligence Skill automates critical research processes. It fetches domain metrics, consolidates organisational signals, and structures a perfect icebreaker deck for corporate enterprise executives.',
    capabilities: [
      'Lead qualification based on corporate tech stacks & headcount telemetry',
      'Custom response drafting mimicking verified high-converting structures',
      'Pipeline velocity forecasting using historically successful deal markers',
      'Maintains clean lead files by cleansing stale contact elements'
    ],
    orchestrationBehaviour: 'Daily job execution and on-demand CRM synchronization. Runs asynchronously under low priority to conserve resource quotas.',
    runtimeRequirements: {
      cpu: '1 Core',
      memory: '2 GB RAM',
      sandbox: false,
      concurrency: 4
    },
    integrations: ['LinkedIn Sales Navigator', 'HubSpot', 'Salesforce', 'Apollo.io'],
    workflows: ['Inbound lead enrichment process', 'Outbound draft proposal generator', 'Monthly performance telemetry sync'],
    governanceCompliance: 'Strictly respects CAN-SPAM, CASL, and CCPA regulations. Does not compile non-public corporate phone numbers.'
  },
  {
    id: 'analytics-agent',
    name: 'Analytics Skill',
    category: 'Analytics & BI',
    publicCategory: 'Analytics',
    badge: 'Official EDYA Skill',
    publicBadge: 'Verified',
    icon: Layers,
    shortDesc: 'Generates structured analytical queries against semantic layers and publishes descriptive metric insights.',
    fullOverview: 'Empowers product managers to ask direct conceptual questions about enterprise databases. By parsing underlying metadata tables, this skill drafts highly accurate SQL models and serves corresponding charts into dashboards.',
    capabilities: [
      'Advanced SQL model and database view generation',
      'Explains underlying statistical variances in everyday business terminology',
      'Identifies multi-variable correlations in user retention datasets',
      'Automated distribution of localized PDF analytics emails to team leads font'
    ],
    orchestrationBehaviour: 'Submits isolated read-only queries against secondary database replicas. Runs intensive compiler evaluations prior to code delivery.',
    runtimeRequirements: {
      cpu: '2 Cores',
      memory: '8 GB RAM',
      sandbox: true,
      concurrency: 2
    },
    integrations: ['External BigQuery', 'Snowflake DW', 'Looker API', 'Postgres Database'],
    workflows: ['Ad-hoc database question answering', 'Weekly KPI change diagnostics', 'Automated data modeling runs'],
    governanceCompliance: 'Requires isolated schema read privileges. Keeps high-risk databases restricted via standard OAuth controls.'
  },
  {
    id: 'workflow-automation',
    name: 'Workflow Automation Skill',
    category: 'Automation',
    publicCategory: 'Automation',
    badge: 'Runtime Optimised',
    publicBadge: 'Official EDYA Skill',
    icon: Workflow,
    shortDesc: 'Coordinates state-to-state automation workflows, maps triggers to active scripts, and checks execution paths.',
    fullOverview: 'The ultimate glue for microservices. This utility links multiple disconnected software items via conditional pathways. Its internal runtime checks execution pathways to verify loops will not trigger downstream crashes.',
    capabilities: [
      'Dynamic event routing based on arbitrary incoming webhook payloads',
      'Intelligent loops detection preventing infinite message ping structures',
      'Auto-heals connection dropouts through smart payload caches',
      'Packages API fields mapping complex data variables across formats'
    ],
    orchestrationBehaviour: 'Fully event-driven. Keeps tiny footprints while maintaining high-concurrency event pipelines. Automatically flags and stops looping pathways.',
    runtimeRequirements: {
      cpu: '2 Cores',
      memory: '4 GB RAM',
      sandbox: true,
      concurrency: 15
    },
    integrations: ['Zapier Connect', 'Make API', 'Core Webhooks Engine', 'ScyllaDB Event Logs'],
    workflows: ['Cross-platform synchronization', 'Cascade notification router', 'Anomalous event flow auto-retry'],
    governanceCompliance: 'Secure payload storage with symmetric key encryption. Full compliance with data localization rules.'
  },
  {
    id: 'runtime-monitoring',
    name: 'Runtime Monitoring Skill',
    category: 'Runtime Intelligence',
    publicCategory: 'Productivity',
    badge: 'Official EDYA Skill',
    publicBadge: 'New',
    icon: Terminal,
    shortDesc: 'Actively monitors sandbox and compiler outputs, detects bottlenecks, and deploys code patches.',
    fullOverview: 'This performance utility watches compilation logs, bundle sizes, and memory parameters in sandboxed runtimes. When HMR anomalies or memory spikes occur, it evaluates the code diff to draft compiler adjustments.',
    capabilities: [
      'Continuous build log evaluation with predictive crash warning systems',
      'Optimises asset compiling pipelines under custom sandbox controls',
      'Diagnoses HMR websocket drops and identifies network configuration blockages',
      'Recommends dynamic memory tuning values during runtime scaling events'
    ],
    orchestrationBehaviour: 'Deep system hooks inside VM nodes. Executes with administrative system capabilities inside isolated dev sandboxes.',
    runtimeRequirements: {
      cpu: '2 Cores (Fast I/O)',
      memory: '4 GB RAM',
      sandbox: false,
      concurrency: 1
    },
    integrations: ['Vite Bundler Engine', 'Docker Registry', 'Webpack', 'Kubernetes Metrics API'],
    workflows: ['HMR websocket health monitoring', 'Dynamic asset optimisation run', 'Fatal build error root-cause diagnostics'],
    governanceCompliance: 'Exclusively limited to sandbox development namespaces. Blocked from write privileges inside public production branches.'
  }
];

const SKILL_CATEGORIES = [
  'All Categorised',
  'Customer Support',
  'Finance & Banking',
  'Analytics & BI',
  'CRM & Sales',
  'Governance & Compliance',
  'Automation',
  'Operations',
  'Productivity',
  'AI Assistants',
  'Runtime Intelligence',
  'Testing',
  'Creative',
  'Maintenance',
  'Document',
  'Data'
];



const PUBLIC_CATEGORIES = [
  'All Capabilities',
  'Banking',
  'Support',
  'Analytics',
  'Productivity',
  'CRM',
  'Automation',
  'Finance',
  'Compliance'
];

const getAgentHumanHelp = (agentId: string) => {
  const mapping: { [key: string]: { purpose: string; useCases: string[]; platforms: string[]; expectation: string } } = {
    'personalized-finance': {
      purpose: 'Drive active financial wellness by analysing personal portfolios, highlighting growth options, and modeling low-risk compound yields.',
      useCases: ['Automated savings goals recommendations', 'Real-time portfolio rebalancing models', 'Tax-loss harvesting checks'],
      platforms: ['React Web UI', 'Flutter Native Mobile', 'Salesforce CRM'],
      expectation: 'Ready to connect in 2 minutes. Requires standard transaction hooks and reads.'
    },
    'smart-transactions': {
      purpose: 'Automatically classify, audit, and clean business ledger entries by matching cross-border invoices with bank settlement streams.',
      useCases: ['SaaS subscription micro-audits', 'Automated tax-category ledger tagging', 'Cross-border currency fee reconciliation'],
      platforms: ['QuickBooks Ledger', 'HubSpot Sales', 'Direct HTTP API'],
      expectation: 'Setup completed in under 1 minute. Direct read-only API database integration.'
    },
    'fraud-detection': {
      purpose: 'Guard high-volume transactions against anomalies and cyber hazards using live heuristic scoring rules that flag risks before settlement.',
      useCases: ['Checkout card velocity checks', 'IP geolocation discrepancy alerting', 'High value wire withdrawal holds'],
      platforms: ['Direct HTTP API', 'Mobile Native Integrator', 'Slack Webhooks'],
      expectation: 'Setup takes approx 3 minutes. Generates high priority alerts on high-precision decision flows.'
    },
    'customer-support': {
      purpose: 'Deflect incoming help-desk volume by instantly compiling accurate answers leveraging your workspace documentation and previous chat history.',
      useCases: ['Dynamic checkout help-widget', 'Instant email triage auto-replies', 'Refund request automated eligibility validation'],
      platforms: ['React Embedding Widget', 'Zendesk Desk Handler', 'Static Webflow Site'],
      expectation: 'Instant Web Widget integration. 2-click embed setup.'
    },
    'compliance-assistant': {
      purpose: 'Enforce real-time corporate governance policies on document uploads, drafting audit structures and verifying KYC credentials.',
      useCases: ['KYC passport OCR verification', 'Contract legal clauses analysis', 'Compliance policy gap assessments'],
      platforms: ['Direct React SDK', 'Salesforce CRM', 'HubSpot Integrator'],
      expectation: 'Setup requires 3 minutes. Provides formal structured logical inspection files.'
    },
    'sales-intelligence': {
      purpose: 'Create context-aware sales pitches by analysing public company financial records and draft relevant introductory emails automatically.',
      useCases: ['Client email icebreaker drafts', 'Lead qualification and scoring', 'Enterprise account pitch decks summarization'],
      platforms: ['HubSpot Integrator', 'Salesforce CRM', 'Any Custom Website'],
      expectation: 'Fully connected in under 2 minutes. Links directly with target CRM pipelines.'
    },
    'analytics-agent': {
      purpose: 'Discover optimisation trends in high-volume database collections, generating clear visual charts the business can use to act fast.',
      useCases: ['Monthly revenue run-rate forecasting', 'Churn risk predictive list generation', 'System resource utilization profiling'],
      platforms: ['Direct SQL DB Sync', 'Salesforce CRM', 'React Web UI'],
      expectation: 'Setup completed in 4 minutes. Seamlessly queries read-replica data stores safely.'
    },
    'workflow-automation': {
      purpose: 'Orchestrate continuous background task pipelines, automatically dispatching webhooks and updating records when key triggers fire.',
      useCases: ['Multi-system sync tasks', 'Onboarding document trigger sequences', 'Periodic cleanup schedule dispatching'],
      platforms: ['Direct HTTP REST API', 'QuickBooks Ledger', 'Zendesk Desk Handler'],
      expectation: 'Requires 2 minutes. Configured safely with event-driven web triggers.'
    },
    'runtime-monitoring': {
      purpose: 'Scan active service metrics and latency patterns, compiling instant status summary alerts when outages are detected.',
      useCases: ['System uptime alert triggers', 'Slow API endpoint analytics', 'Infrastructure capacity forecasts'],
      platforms: ['REST Webhook Logs', 'React Web UI', 'Slack Webhooks'],
      expectation: 'Set up in 1 minute. Connects with rest notifications.'
    }
  };

  const defaultItem = {
    purpose: 'Enhance your workplace operations by adding contextual, high-precision automated AI reasoning models.',
    useCases: ['Continuous background auditing', 'Decision flow enrichment', 'Rapid workflow execution triggers'],
    platforms: ['React SDK', 'Web Widgets', 'SaaS integrations'],
    expectation: 'Ready in under 2 minutes. Safe and fully sandboxed.'
  };

  return mapping[agentId] || defaultItem;
};

interface SkillStudioProps {
  currentUser: {
    role: string;
    email: string;
    name?: string;
  };
}

export const SkillStudio: React.FC<SkillStudioProps> = ({ currentUser }) => {
  // Access check for editing setup & advanced mode visibility
  const isInternalUser = currentUser.role === 'admin' || 
                         currentUser.role === 'super_admin' || 
                         currentUser.role === 'developer' || 
                         currentUser.role === 'reviewer';

  // Toggle state between beautiful, clean Public Capability Library and internal/advanced DevOps Registry
  const [isAdvancedMode, setIsAdvancedMode] = useState<boolean>(isInternalUser);
  const [publicTab, setPublicTab] = useState<'browse' | 'installed'>('browse');

  // Dynamic custom-created and seeded agents state
  const [agentsList, setAgentsList] = useState<CustomSkill[]>(() => skillStudioService.getAllSkills());
  const [showCreationWizard, setShowCreationWizard] = useState<boolean>(false);
  const [testingAgent, setTestingAgent] = useState<CustomSkill | null>(null);

  // States for search and categories
  const [selectedCategory, setSelectedCategory] = useState<string>('All Categorised');
  const [selectedPublicCategory, setSelectedPublicCategory] = useState<string>('All Capabilities');
  const [isCategoriesMenuOpen, setIsCategoriesMenuOpen] = useState<boolean>(false);
  
  // Selected agent for details viewer or action workflow
  const [selectedAgent, setSelectedAgent] = useState<PrebuiltAgent | null>(null);

  // Guided wizard flow state (Step-by-step installation for public)
  const [installingAgent, setInstallingAgent] = useState<PrebuiltAgent | null>(null);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4>(1);
  const [wizardConfig, setWizardConfig] = useState<{
    accuracyFocus: string;
    monthlyBudgetCap: string;
    notificationChannel: string;
    targetPlatform: string;
    connectedAppUrl: string;
    saasApiKey?: string;
  }>({
    accuracyFocus: 'high_accuracy',
    monthlyBudgetCap: '£100 limit (approx 5M tokens)',
    notificationChannel: 'slack_webhook',
    targetPlatform: 'react_web',
    connectedAppUrl: 'https://app.mycompany.io',
    saasApiKey: ''
  });

  // Sandbox simulation inside connection wizard flow
  const [sandboxQuery, setSandboxQuery] = useState<string>('Process latest transaction updates and flags outlier behaviours');
  const [sandboxLogs, setSandboxLogs] = useState<Array<{ text: string; type: 'info' | 'success' | 'warning' }>>([]);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);

  // Copy-related helper state
  const [copiedText, setCopiedText] = useState<string>('');

  // Track installation status of each agent via state persisted in localStorage
  const [installedAgentIds, setInstalledAgentIds] = useState<string[]>(() => {
    const stored = localStorage.getItem('edya_installed_skills');
    return stored ? JSON.parse(stored) : ['personalized-finance', 'fraud-detection', 'customer-support'];
  });

  // Keep track of individualized configurations for agents
  const [agentConfigs, setAgentConfigs] = useState<Record<string, InstalledAgentConfig>>(() => {
    const stored = localStorage.getItem('edya_skill_configs');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        // Fallback
      }
    }
    
    const defaults: Record<string, InstalledAgentConfig> = {};
    const all = skillStudioService.getAllSkills();
    all.forEach(agent => {
      defaults[agent.id] = {
        id: agent.id,
        isEnabled: true,
        threshold: 75,
        triggerType: 'Rule-based',
        concurrencyLimit: agent.runtimeBehaviour.concurrency,
        notificationOption: 'all_alerts',
        logToAuditSystem: true,
        webhookEndpoint: `https://api.edya.internal/v1/webhooks/agent-${agent.id}`,
        accuracyFocus: 'high_accuracy',
        monthlyBudgetCap: '£100 limit (approx 5M tokens)',
        notificationChannel: 'slack_webhook',
        targetPlatform: 'react_web',
        connectedAppUrl: 'https://app.mycompany.io'
      };
    });
    return defaults;
  });

  // Track active tabs on details pages
  const [activeDetailTab, setActiveDetailTab] = useState<'overview' | 'runtime' | 'config'>('overview');
  
  // Temporarily edit current configs (for Internal/admin panel)
  const [editingConfig, setEditingConfig] = useState<InstalledAgentConfig | null>(null);

  // Future integration architecture showcase active tab (Part 9 & Part 10 previewer)
  const [activeArchitectureShowcaseTab, setActiveArchitectureShowcaseTab] = useState<'sdk' | 'embed' | 'webhooks' | 'saas'>('sdk');

  useEffect(() => {
    localStorage.setItem('edya_installed_skills', JSON.stringify(installedAgentIds));
  }, [installedAgentIds]);

  useEffect(() => {
    localStorage.setItem('edya_skill_configs', JSON.stringify(agentConfigs));
  }, [agentConfigs]);

  const handleInstallAgent = (agentId: string) => {
    if (installedAgentIds.includes(agentId)) return;
    setInstalledAgentIds(prev => [...prev, agentId]);
  };

  const handleUninstallAgent = (agentId: string) => {
    setInstalledAgentIds(prev => prev.filter(id => id !== agentId));
  };

  const isInstalled = (agentId: string) => installedAgentIds.includes(agentId);

  // Combine prebuilt and custom live skills to form the complete list
  const getAllUnifiedSkills = (): PrebuiltAgent[] => {
    const combined = [...STUDIO_SKILLS];
    agentsList.forEach(ca => {
      const existingIdx = combined.findIndex(c => c.id === ca.id);
      if (existingIdx === -1 && ca.status === 'Published') { 
        combined.push(mapCustomToPrebuilt(ca));
      }
    });
    return combined;
  };

  // Connected Skills represents Pinned, Configured, Favourite, or Recently Used Skills
  const getConnectedUnifiedSkills = (): PrebuiltAgent[] => {
    const allUnified = getAllUnifiedSkills();
    
    // Load recently used
    let recentIds: string[] = [];
    try {
      const saved = localStorage.getItem('edya_recently_used_agents_list');
      if (saved) recentIds = JSON.parse(saved);
    } catch {}

    // Load favourites
    const registrySkills = PublishedSkillRegistry.getInstance().getPublishedSkills(currentUser?.role || 'public_user');
    
    return allUnified.filter(agent => {
      const isPinned = installedAgentIds.includes(agent.id);
      
      const registrySkill = registrySkills.find(s => s.id === agent.id);
      const isFavourite = registrySkill ? !!registrySkill.isFavourite : false;
      const isConfiguredFromRegistry = registrySkill ? (!!registrySkill.linkedEmail || registrySkill.isEnabled === false) : false;
      
      const hasCustomConfig = !!agentConfigs[agent.id];
      const isRecent = recentIds.includes(agent.id);

      return isPinned || isFavourite || isConfiguredFromRegistry || hasCustomConfig || isRecent;
    });
  };

  const handleSaveConfig = () => {
    if (editingConfig && selectedAgent) {
      setAgentConfigs(prev => ({
        ...prev,
        [selectedAgent.id]: { ...editingConfig }
      }));
      setEditingConfig(null);
      showToast(`Configuration updated for ${selectedAgent.name}`, 'success');
    }
  };

  // Helper to map and unify CustomSkill to PrebuiltAgent interface for direct backwards compatibility
  const mapCustomToPrebuilt = (ca: CustomSkill): PrebuiltAgent => {
    let IconComponent = Cpu;
    if (ca.id === 'personalized-finance') IconComponent = PoundSterling;
    else if (ca.id === 'smart-transactions') IconComponent = BarChart2;
    else if (ca.id === 'fraud-detection') IconComponent = Shield;
    else if (ca.category.includes('Compliance') || ca.category.includes('Governance')) IconComponent = ShieldCheck;
    else if (ca.category.includes('Support')) IconComponent = Users;
    else if (ca.category.includes('Sales') || ca.category.includes('CRM')) IconComponent = Zap;
    else if (ca.category.includes('Analytics')) IconComponent = Layers;
    else if (ca.category.includes('Automation')) IconComponent = Workflow;

    // Check if dynamic "NEW" badge is active (published within badgeDurationMonths)
    // Minimium 2 months requirement, dynamic and configurable!
    const isNew = ca.status === 'Published' && ca.publishedAt && 
      (Date.now() - ca.publishedAt < ca.badgeDurationMonths * 30 * 24 * 60 * 60 * 1000);

    const primaryBadge = ca.status === 'Published' ? (ca.badges[0] || 'Official EDYA Agent') : `${ca.status}`;

    return {
      id: ca.id,
      name: ca.name,
      category: ca.category,
      publicCategory: (ca.category.toLowerCase().includes('finance') ? 'Finance' : 
                       ca.category.toLowerCase().includes('banking') ? 'Banking' : 
                       ca.category.toLowerCase().includes('compliance') || ca.category.toLowerCase().includes('governance') || ca.category.toLowerCase().includes('legal') ? 'Compliance' : 
                       ca.category.toLowerCase().includes('support') ? 'Support' : 
                       ca.category.toLowerCase().includes('automation') || ca.category.toLowerCase().includes('testing') || ca.category.toLowerCase().includes('maintenance') ? 'Automation' : 
                       ca.category.toLowerCase().includes('analytics') || ca.category.toLowerCase().includes('dashboard') ? 'Analytics' : 
                       ca.category.toLowerCase().includes('sales') || ca.category.toLowerCase().includes('crm') ? 'CRM' : 'Productivity') as any,
      badge: primaryBadge as any,
      publicBadge: (isNew ? 'New' : ca.badges[1] || 'Verified') as any,
      icon: IconComponent,
      shortDesc: ca.purpose,
      fullOverview: ca.purpose + '\n\n' + ca.orchestrationBehaviour,
      capabilities: ca.workflows,
      orchestrationBehaviour: ca.orchestrationBehaviour,
      runtimeRequirements: {
        cpu: ca.runtimeBehaviour.cpu,
        memory: ca.runtimeBehaviour.memory,
        sandbox: ca.runtimeBehaviour.sandbox,
        concurrency: ca.runtimeBehaviour.concurrency
      },
      integrations: ca.integrations,
      workflows: ca.workflows,
      governanceCompliance: ca.governance.safetyRules.join('; ') + '. Restricted to: ' + ca.governance.rbacConstraints.join(', ')
    };
  };

  // Register Skills in search registry
  useEffect(() => {
    const registry = SearchRegistry.getInstance();
    registry.registerSearchScope({
      id: 'studio_skills',
      name: 'Skill Studio Skills',
      entities: () => agentsList.map(mapCustomToPrebuilt),
      searchableFields: ['name', 'shortDesc', 'category', 'publicCategory', 'capabilities'],
      metadata: {
        idField: 'id',
        titleField: 'name',
        subtitleField: 'shortDesc',
        tagsField: 'capabilities',
        icon: Globe,
      }
    });

    return () => {
      registry.unregisterSearchScope('studio_skills');
    };
  }, [agentsList]);

  const {
    searchQuery,
    setSearchQuery,
    results: searchResults,
    isLoading: isSearching
  } = useGlobalSearch({
    scopeId: 'studio_skills',
    debounceMs: 100
  });

  // Filter list based on view mode (Advanced and Public use different fields)
  const baseFilteredList = !searchQuery.trim()
    ? agentsList.map(mapCustomToPrebuilt)
    : searchResults.map(r => r.entity as PrebuiltAgent);

  const filteredAgents = baseFilteredList.filter(agent => {
    // Lookup raw agent for status filtering
    const raw = agentsList.find(a => a.id === agent.id);
    const status = raw ? raw.status : 'Draft';

    if (isAdvancedMode) {
      return selectedCategory === 'All Categorised' || agent.category === selectedCategory;
    } else {
      // Public Capability Library can ONLY see successfully Published skills
      if (status !== 'Published') return false;
      return selectedPublicCategory === 'All Capabilities' || agent.publicCategory === selectedPublicCategory;
    }
  });

  const canModifyConfig = currentUser.role === 'admin' || currentUser.role === 'super_admin';

  // Copy handler with feedback UI
  const triggerCopyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    showToast(`Copied integration configuration block: ${label}`, 'success');
    setTimeout(() => setCopiedText(''), 2500);
  };

  // Launch simulated sandbox check
  const startSimulationRun = () => {
    if (isSimulating || !installingAgent) return;
    setIsSimulating(true);
    setSandboxLogs([
      { text: `[SYSTEM] Spawning execution connection loop for agent: ${installingAgent.id}...`, type: 'info' },
    ]);

    setTimeout(() => {
      setSandboxLogs(prev => [
        ...prev,
        { text: `[AUTH] Handshake authorised with target platform connection key (edya_token_live_${installingAgent.id}_...)`, type: 'success' },
        { text: `[CONFIG] Injecting telemetry profile matching focus boundary: ${wizardConfig.accuracyFocus}`, type: 'info' }
      ]);
    }, 700);

    setTimeout(() => {
      setSandboxLogs(prev => [
        ...prev,
        { text: `[PAYLOAD] Transmitting standard mock client query: "${sandboxQuery}"`, type: 'info' },
        { text: `[PIPELINE] Processing anomaly matrices on secondary read replicas. No-latency evaluation initialised...`, type: 'info' }
      ]);
    }, 1600);

    setTimeout(() => {
      setSandboxLogs(prev => [
        ...prev,
        { text: `[SUCCESS] Run Evaluated Successful! All systems healthy. Context consumption: 1.4k Tokens. Active SLA limit: 12ms under target limits.`, type: 'success' },
        { text: `[DISPATCH] Streamed JSON webhook logs payload successfully to target system configuration boundary. Status: 200 OK`, type: 'success' }
      ]);
      setIsSimulating(false);
    }, 3000);
  };

  // Completely finalize setup and save parameters
  const finalizePublicSetup = () => {
    if (!installingAgent) return;
    
    // Auto install / append to installed list
    handleInstallAgent(installingAgent.id);

    // Persist custom configuration setup securely inside the same local object
    setAgentConfigs(prev => ({
      ...prev,
      [installingAgent.id]: {
        ...prev[installingAgent.id],
        isEnabled: true,
        accuracyFocus: wizardConfig.accuracyFocus,
        monthlyBudgetCap: wizardConfig.monthlyBudgetCap,
        notificationChannel: wizardConfig.notificationChannel,
        targetPlatform: wizardConfig.targetPlatform,
        connectedAppUrl: wizardConfig.connectedAppUrl,
        triggerType: 'Event-driven',
        notificationOption: 'all_alerts'
      }
    }));

    showToast(`Successfully connected and activated ${installingAgent.name}!`, 'success');
    setInstallingAgent(null);
    setWizardStep(1);
    setPublicTab('installed');
  };

  return (
    <div className="flex flex-col min-h-0 h-full w-full bg-[var(--color-bg-primary)] p-0 font-sans text-[var(--color-text-primary)]" id="skill-studio-workspace-viewport">
      
      {/* RBAC Header Switch - Highly developer/admin-friendly toggler to test both public & advanced states */}
      {isInternalUser && (
        <div className="px-8 py-2 border-b border-[var(--color-border-dim)] bg-blue-500/5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Settings2 className="w-4 h-4 text-blue-500" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
              Developer RBAC Control Console
            </span>
            <span className="text-[10px] text-[var(--color-text-tertiary)]">•</span>
            <span className="text-[10.5px] text-blue-500 font-semibold">
              Currently Logged in as: <strong className="uppercase font-bold">{currentUser.role}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-[var(--color-text-secondary)] font-medium">Switch Experience Mode:</span>
            <div className="flex bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-lg p-0.5 select-none">
              <button 
                onClick={() => {
                  setIsAdvancedMode(false);
                  showToast('Switched to simplified Skills View', 'info');
                }}
                className={`px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-wider cursor-pointer transition-all ${
                  !isAdvancedMode 
                    ? 'bg-blue-600 text-white shadow-xs' 
                    : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                Skills View
              </button>
              <button 
                onClick={() => {
                  setIsAdvancedMode(true);
                  showToast('Switched to Studio View blueprint console', 'info');
                }}
                className={`px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-wider cursor-pointer transition-all ${
                  isAdvancedMode 
                    ? 'bg-blue-600 text-white shadow-xs' 
                    : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                Studio View
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 1: SIMPLIFIED PUBLIC VIEW HEADER */}
      {!isAdvancedMode ? (
        <div className="px-8 py-7 border-b border-[var(--color-border-dim)] bg-gradient-to-r from-[var(--color-bg-primary)] to-[var(--color-bg-secondary)]/10 shrink-0">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black text-[var(--color-text-primary)] uppercase tracking-[var(--tracking-platform)] font-platform-heading flex items-center gap-2.5">
                EDYA Skills
                <Sparkles className="w-5 h-5 text-blue-500 shrink-0" />
              </h1>
              <p className="text-xs text-[var(--color-text-secondary)] font-medium mt-1">
                Add intelligent capabilities to your apps and workflows.
              </p>
            </div>
            
            {/* Simple status indicating how many skills have been connected + Tab selector */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 shrink-0 self-start md:self-auto">
              <div className="flex bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] p-1 rounded-xl shadow-xs select-none">
                <button
                  onClick={() => setPublicTab('browse')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    publicTab === 'browse'
                      ? 'bg-blue-500 text-white shadow-xs'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  <Search className="w-3.5 h-3.5" />
                  Capability Library
                </button>
                <button
                  onClick={() => setPublicTab('installed')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    publicTab === 'installed'
                      ? 'bg-blue-500 text-white shadow-xs'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Connected ({getConnectedUnifiedSkills().length})
                </button>
              </div>

              <div className="flex items-center gap-2.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] px-4 py-2.5 rounded-xl shadow-xs shrink-0 select-none">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                <div className="text-left">
                  <p className="text-[9px] text-[var(--color-text-tertiary)] font-bold uppercase tracking-wider">Operational Status</p>
                  <p className="text-xs font-bold text-[var(--color-text-primary)] mt-0.5"><span className="font-mono text-blue-500 font-extrabold">{getConnectedUnifiedSkills().length}</span> active</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* VIEW 2: ADVANCED ORCHESTRATION DEV HEADER (Docker, Infrastructure, Telemetry) */
        <div className="px-8 py-6 border-b border-[var(--color-border-dim)] bg-gradient-to-r from-[var(--color-bg-primary)] to-[var(--color-bg-secondary)]/30 shrink-0">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <span className="px-2 py-0.5 bg-blue-500/10 text-blue-500 rounded text-[9px] font-black uppercase tracking-[var(--tracking-system)] border border-blue-500/20 font-system-label">EDYA Registry</span>
                <span className="text-[10px] text-[var(--color-text-tertiary)] font-bold uppercase tracking-wider">•</span>
                <span className="text-[10px] text-[var(--color-text-tertiary)] font-bold uppercase tracking-wider font-system-label">Skill Studio Workspace</span>
              </div>
              <h1 className="text-2xl font-black text-[var(--color-text-primary)] uppercase tracking-[var(--tracking-platform)] font-platform-heading flex items-center gap-2">
                Skill Studio
                <Sparkles className="w-5 h-5 text-blue-500 animate-pulse shrink-0" />
              </h1>
              <p className="text-xs text-[var(--color-text-secondary)] font-medium mt-1 font-mono max-w-2xl">
                The authoritative systems workspace for design, integration, and lifecycle orchestration of enterprise-ready dynamic skills.
              </p>

              {/* 8 Core Responsibilities Badges */}
              <div className="flex flex-wrap gap-1.5 mt-3.5">
                {[
                  { label: "Create Skill", color: "bg-blue-500/10 text-blue-500 border-blue-500/15" },
                  { label: "Import Skill", color: "bg-indigo-500/10 text-indigo-500 border-indigo-500/15" },
                  { label: "Edit Skill", color: "bg-amber-500/10 text-amber-500 border-amber-500/15" },
                  { label: "Clone Skill", color: "bg-teal-500/10 text-teal-500 border-teal-500/15" },
                  { label: "Sandbox Skill", color: "bg-orange-500/10 text-orange-500 border-orange-500/15" },
                  { label: "Publish Skill", color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/15" },
                  { label: "Version Skill", color: "bg-purple-500/10 text-purple-500 border-purple-500/15" },
                  { label: "Govern Skill", color: "bg-rose-500/10 text-rose-500 border-rose-500/15" }
                ].map((resp, i) => (
                  <span key={i} className={`px-2 py-0.5 rounded-md text-[8.5px] font-extrabold uppercase border tracking-wider font-sans ${resp.color}`}>
                    {resp.label}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0 self-start lg:self-auto">
              <div className="flex items-center gap-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] p-3 rounded-xl shadow-xs">
                <div className="px-3 border-r border-[var(--color-border-dim)] flex flex-col items-center">
                  <span className="text-xs text-[var(--color-text-tertiary)] font-bold uppercase tracking-wider">Active</span>
                  <span className="text-xl font-mono font-black text-blue-500 mt-1">{getConnectedUnifiedSkills().length}</span>
                </div>
                <div className="px-3 border-r border-[var(--color-border-dim)] flex flex-col items-center">
                  <span className="text-xs text-[var(--color-text-tertiary)] font-bold uppercase tracking-wider">Studio</span>
                  <span className="text-xl font-mono font-black text-[var(--color-text-primary)] mt-1">{agentsList.length}</span>
                </div>
                <div className="px-3 flex flex-col items-center">
                  <span className="text-xs text-[var(--color-text-tertiary)] font-bold uppercase tracking-wider">Status</span>
                  <span className="text-[9px] font-black uppercase text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 mt-1.5 animate-pulse">Ready</span>
                </div>
              </div>
              
              <button
                onClick={() => setShowCreationWizard(true)}
                className="px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-md select-none active:scale-95 duration-150"
              >
                <span>+ Create Skill</span>
              </button>
            </div>
          </div>

          <div className="mt-4 p-2 px-3 bg-amber-500/5 border border-amber-500/10 rounded-lg flex items-center gap-2 text-[10px] text-amber-500/80 font-mono">
            <Info className="w-4 h-4 text-amber-500 shrink-0" />
            <span><strong>Skill Studio Heuristics:</strong> Skills run as isolated, certified integration microgrids. Sandboxing, continuous governance compliance, and version controls enforce system integrity before publishing.</span>
          </div>
        </div>
      )}

      {/* MAIN LAYOUT split pane */}
      <div className="flex-1 flex overflow-hidden min-h-0" id="skill-studio-layout-split">
        
        {/* Left Scroll Core Workspace */}
        <div className="flex-1 flex flex-col overflow-y-auto px-8 py-6 min-h-0 pb-24 space-y-8">
          
          {/* INSTALLED SKILLS VIEW (PUBLIC MODE ONLY) */}
          {!isAdvancedMode && publicTab === 'installed' && (
            <div className="max-w-7xl mx-auto w-full space-y-6">
              <div className="border-b border-[var(--color-border-dim)] pb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-black uppercase tracking-wider text-[var(--color-text-primary)]">Your Installed & Connected Capabilities</h2>
                  <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">Manage business rules, alerts, and connections for activated skills.</p>
                </div>
                <div className="text-[10px] text-emerald-500 font-mono font-bold bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 animate-pulse">
                  All Systems Fully Active
                </div>
              </div>

              {getConnectedUnifiedSkills().length === 0 ? (
                <div className="p-16 text-center border border-[var(--color-border-dim)] border-dashed rounded-2xl bg-[var(--color-bg-secondary)]/10">
                  <CheckCircle className="w-9 h-9 mx-auto text-[var(--color-text-tertiary)] opacity-60 mb-3" />
                  <h4 className="text-xs font-bold uppercase text-[var(--color-text-primary)] tracking-wider">No active connected capabilities</h4>
                  <p className="text-[10px] text-[var(--color-text-tertiary)] mt-1">Visit the Capability Library to connect your first automated AI skill.</p>
                  <button 
                    onClick={() => {
                      setPublicTab('browse');
                    }}
                    className="mt-4 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    Browse Capability Library
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {getConnectedUnifiedSkills().map(agent => {
                    const Icon = agent.icon;
                    const config = agentConfigs[agent.id] || {
                      isEnabled: true,
                      concurrencyLimit: agent.runtimeRequirements.concurrency,
                      accuracyFocus: 'high_accuracy',
                      monthlyBudgetCap: '£100 limit (approx 5M tokens)',
                      notificationChannel: 'slack_webhook',
                      targetPlatform: 'react_web',
                      connectedAppUrl: `https://${agent.id}.companyapp.io`
                    };

                    return (
                      <div key={agent.id} className="p-6 bg-[var(--color-bg-secondary)] border border-blue-500/20 rounded-2xl shadow-xs space-y-6">
                        
                        {/* Upper row header */}
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[var(--color-border-dim)]">
                          <div className="flex items-start gap-4">
                            <div className="p-3 bg-blue-500/15 text-blue-500 rounded-2xl border border-blue-500/10">
                              <Icon className="w-6 h-6" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-bold text-sm uppercase text-[var(--color-text-primary)]">{agent.name}</h3>
                                <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500 text-[8px] font-bold uppercase tracking-wider flex items-center gap-1 border border-emerald-500/20">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  Connected & Active
                                </span>
                              </div>
                              <p className="text-[11px] text-[var(--color-text-secondary)] mt-1.5 leading-relaxed">{agent.shortDesc}</p>
                            </div>
                          </div>
                          
                          {/* Top-right quick disconnect actions */}
                          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                            <button
                              onClick={() => {
                                setInstallingAgent(agent);
                                setWizardStep(1);
                                setWizardConfig({
                                  accuracyFocus: config.accuracyFocus || 'high_accuracy',
                                  monthlyBudgetCap: config.monthlyBudgetCap || '£100 limit (approx 5M tokens)',
                                  notificationChannel: config.notificationChannel || 'slack_webhook',
                                  targetPlatform: config.targetPlatform || 'react_web',
                                  connectedAppUrl: config.connectedAppUrl || `https://${agent.id}.companyapp.io`
                                });
                              }}
                              className="px-3.5 py-1.5 border border-[var(--color-border-strong)] hover:bg-[var(--color-bg-primary)] rounded-lg text-[10px] font-extrabold uppercase tracking-wider text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-all cursor-pointer flex items-center gap-1 shadow-xs"
                            >
                              <Settings2 className="w-3.5 h-3.5" />
                              Edit Rules
                            </button>
                            
                            <button
                              onClick={() => {
                                handleUninstallAgent(agent.id);
                                showToast(`Removed skill ${agent.name}`, 'info');
                              }}
                              className="px-3.5 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-all cursor-pointer"
                            >
                              Remove Skill
                            </button>
                          </div>
                        </div>

                        {/* Connection configuration readout */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                          
                          {/* Connection Details card */}
                          <div className="space-y-2 p-4 bg-[var(--color-bg-primary)] rounded-xl border border-[var(--color-border-dim)]">
                            <h4 className="text-[10px] uppercase font-black text-[var(--color-text-secondary)] flex items-center gap-1">
                              <Link className="w-3.5 h-3.5 text-blue-500" />
                              Connection Host
                            </h4>
                            <div className="text-xs font-semibold text-[var(--color-text-primary)] break-all mt-1">
                              {config.connectedAppUrl || 'Selected SaaS Interface'}
                            </div>
                            <div className="text-[9.5px] font-mono text-[var(--color-text-tertiary)] bg-[var(--color-bg-secondary)] p-2 rounded border border-[var(--color-border-dim)] flex items-center justify-between gap-1 select-all mt-1.5">
                              <span className="truncate">edya_live_tok_{agent.id}_82af...</span>
                              <button 
                                onClick={() => triggerCopyText(`edya_live_tok_${agent.id}_82af9d9a1`, 'Direct Integration Token')}
                                className="text-[8px] uppercase tracking-wider text-blue-500 font-bold font-sans hover:underline shrink-0"
                              >
                                Copy Token
                              </button>
                            </div>
                          </div>

                          {/* Business Configuration State */}
                          <div className="space-y-2 p-4 bg-[var(--color-bg-primary)] rounded-xl border border-[var(--color-border-dim)]">
                            <h4 className="text-[10px] uppercase font-black text-[var(--color-text-secondary)] flex items-center gap-1">
                              <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                              Business Config Profile
                            </h4>
                            <div className="space-y-1 mt-1 text-xs">
                              <div className="flex justify-between items-center text-[10.5px]">
                                <span className="text-[var(--color-text-secondary)]">Decision Flow:</span>
                                <span className="font-semibold text-[var(--color-text-primary)] uppercase">
                                  {config.accuracyFocus === 'high_accuracy' ? 'High Precision' : 'Low Latency'}
                                </span>
                              </div>
                              <div className="flex justify-between items-center text-[10.5px]">
                                <span className="text-[var(--color-text-secondary)]">Budget Threshold:</span>
                                <span className="font-semibold text-[var(--color-text-primary)] truncate max-w-[130px]" title={config.monthlyBudgetCap}>
                                  {config.monthlyBudgetCap}
                                </span>
                              </div>
                              <div className="flex justify-between items-center text-[10.5px]">
                                <span className="text-[var(--color-text-secondary)]">Notifications:</span>
                                <span className="font-semibold text-[var(--color-text-primary)] uppercase">
                                  {config.notificationChannel ? config.notificationChannel.replace('_', ' ') : 'Slack webhooks'}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Safe operational metrics details */}
                          <div className="space-y-2 p-4 bg-[var(--color-bg-primary)] rounded-xl border border-[var(--color-border-dim)]">
                            <h4 className="text-[10px] uppercase font-black text-[var(--color-text-secondary)] flex items-center gap-1">
                              <Activity className="w-3.5 h-3.5 text-blue-500" />
                              Platform Operational Status
                            </h4>
                            <div className="space-y-1 mt-1 text-xs">
                              <div className="flex justify-between items-center text-[10.5px]">
                                <span className="text-[var(--color-text-secondary)]">Active Status:</span>
                                <span className="text-emerald-500 font-bold uppercase">Healthy & Ready</span>
                              </div>
                              <div className="flex justify-between items-center text-[10.5px]">
                                <span className="text-[var(--color-text-secondary)]">Usage Volume Today:</span>
                                <span className="font-semibold text-[var(--color-text-primary)]">38 active triggers</span>
                              </div>
                              <div className="flex justify-between items-center text-[10.5px]">
                                <span className="text-[var(--color-text-secondary)]">Average Speed:</span>
                                <span className="font-semibold text-[var(--color-text-primary)] font-mono">15ms SLA validation</span>
                              </div>
                            </div>
                          </div>

                        </div>

                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {(isAdvancedMode || publicTab === 'browse') && (
            <>
              {/* SEARCH & FILTERS CATEGORIES */}
              <div className="w-full max-w-7xl mx-auto mb-6">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                  
                  {/* Categories Filter Popup (on the Left) */}
                  <div className="relative shrink-0">
                    <button
                      onClick={() => setIsCategoriesMenuOpen(!isCategoriesMenuOpen)}
                      className="px-3.5 py-2.5 rounded-lg text-[10px] uppercase tracking-wider font-extrabold border cursor-pointer bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)] flex items-center gap-1.5 transition-all duration-150 font-mono"
                    >
                      <span>
                        Categories: <span className="text-[var(--color-accent)] font-semibold normal-case ml-1 font-sans">{isAdvancedMode ? selectedCategory : selectedPublicCategory}</span>
                      </span>
                      <ChevronRight className={`w-3.5 h-3.5 transition-transform duration-150 ${isCategoriesMenuOpen ? 'rotate-90' : ''}`} />
                    </button>

                    {isCategoriesMenuOpen && (
                      <>
                        {/* Backdrop to close the popup when clicking off page */}
                        <div 
                          className="fixed inset-0 z-40 cursor-default" 
                          style={{ zIndex: 9998 }}
                          onClick={() => setIsCategoriesMenuOpen(false)} 
                        />
                        <div 
                          className="absolute left-0 mt-1.5 w-60 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] shadow-xl py-1 flex flex-col max-h-80 overflow-y-auto"
                          style={{ zIndex: 9999 }}
                        >
                          <div className="px-3 py-1.5 border-b border-[var(--color-border-dim)] text-[9px] uppercase font-black tracking-widest text-[var(--color-text-tertiary)] bg-[var(--color-bg-secondary)]/30">
                            Select Category
                          </div>
                          {(isAdvancedMode ? SKILL_CATEGORIES : PUBLIC_CATEGORIES).map((cat) => {
                            const isSelected = isAdvancedMode ? selectedCategory === cat : selectedPublicCategory === cat;
                            return (
                              <button
                                key={cat}
                                onClick={() => {
                                  if (isAdvancedMode) {
                                    setSelectedCategory(cat);
                                  } else {
                                    setSelectedPublicCategory(cat);
                                  }
                                  setIsCategoriesMenuOpen(false);
                                }}
                                className={`px-4 py-2 text-left text-[11px] font-semibold transition-colors duration-100 flex items-center justify-between cursor-pointer ${
                                  isSelected 
                                    ? 'bg-blue-500/10 text-blue-400 font-bold' 
                                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-text-primary)]'
                                }`}
                              >
                                <span>{cat}</span>
                                {isSelected && <Check className="w-3.5 h-3.5 text-blue-500" />}
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Search Box (on the Right) */}
                  <div className="w-full sm:max-w-md">
                    <GlobalSearchBar
                      scopeId="studio_skills"
                      value={searchQuery}
                      onChange={setSearchQuery}
                      isLoading={isSearching}
                      placeholder={!isAdvancedMode ? "Search skills..." : "Search prebuilt workflow skills or categories..."}
                      className={!isAdvancedMode ? 'py-0 text-sm' : ''}
                    />
                  </div>

                </div>
              </div>

          {/* SKILLS LISTING GRID FRAME */}
          <div className="max-w-7xl mx-auto w-full space-y-4">
            
            {/* List Heading description */}
            <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-2.5">
              <h2 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">
                {isAdvancedMode ? `${selectedCategory} (${filteredAgents.length})` : `AVAILABLE SKILLS (${filteredAgents.length})`}
              </h2>
              {isAdvancedMode && (
                <div className="flex items-center gap-4 text-[10px] text-[var(--color-text-tertiary)] font-mono">
                  <span>Enterprise Grade ISO-27001 Ready</span>
                  <span>•</span>
                  <span>Auto-scalable Docker nodes</span>
                </div>
              )}
            </div>

            {/* Empty view state layout */}
            {filteredAgents.length === 0 ? (
              <div className="p-16 text-center border border-[var(--color-border-dim)] border-dashed rounded-2xl bg-[var(--color-bg-secondary)]/10">
                <AlertTriangle className="w-9 h-9 mx-auto text-[var(--color-text-tertiary)] opacity-60 mb-3" />
                <h4 className="text-xs font-bold uppercase text-[var(--color-text-primary)] tracking-wider">No matching skills found</h4>
                <p className="text-[10px] text-[var(--color-text-tertiary)] mt-1">Try refining your search text or selecting a different category.</p>
                <button 
                  onClick={() => {
                    setSelectedCategory('All Categorised');
                    setSelectedPublicCategory('All Capabilities');
                    setSearchQuery('');
                  }}
                  className="mt-4 px-3.5 py-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-500 text-[10px] font-black uppercase rounded-lg border border-blue-500/20 cursor-pointer transition-all"
                >
                  Clear search filters
                </button>
              </div>
            ) : (
              /* GRID OF CARDS */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAgents.map((agent) => {
                  const Icon = agent.icon;
                  const installed = isInstalled(agent.id);
                  const config = agentConfigs[agent.id];
                  const raw = agentsList.find(a => a.id === agent.id);
                  const status = raw ? raw.status : 'Published';
                  const isNew = raw?.status === 'Published' && raw.publishedAt && 
                    (Date.now() - raw.publishedAt < raw.badgeDurationMonths * 30 * 24 * 60 * 60 * 1000);
                  return (
                    <div 
                      key={agent.id}
                      className={`group p-5 bg-[var(--color-bg-secondary)] border ${
                        installed 
                          ? 'border-blue-500/20 bg-blue-500/5 shadow-xs' 
                          : 'border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)]'
                      } rounded-2xl transition-all duration-300 flex flex-col justify-between`}
                    >
                      <div className="space-y-4">
                        
                        {/* Upper row display */}
                        <div className="flex items-start justify-between">
                          <div className={`p-2.5 rounded-xl ${installed ? 'bg-blue-500/15 text-blue-500' : 'bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[var(--color-text-secondary)]'} transition-colors`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          
                          <div className="flex flex-col items-end gap-1">
                            {/* Category Badge */}
                            <span className="text-[7.5px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] bg-[var(--color-bg-primary)] px-2 py-0.5 rounded border border-[var(--color-border-dim)]">
                              {isAdvancedMode ? agent.category : agent.publicCategory}
                            </span>
                            
                            {raw?.team && (
                              <span className="text-[7.5px] font-black uppercase tracking-wider text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                                Team: {raw.team}
                              </span>
                            )}
                            
                            {/* Active connection light */}
                            {installed && (
                              <div className="flex items-center gap-1 text-[7.5px] font-black text-emerald-500 uppercase tracking-widest mt-0.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse animate-duration-1000" />
                                Active
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Middle Text layout */}
                        <div className="space-y-1.5">
                          <h4 className="font-bold text-xs uppercase tracking-wide text-[var(--color-text-primary)] group-hover:text-blue-500 transition-colors">
                            {agent.name}
                          </h4>
                          <p className="text-[10px] text-[var(--color-text-secondary)] leading-relaxed line-clamp-2 h-[32px]">
                            {agent.shortDesc}
                          </p>
                        </div>

                        {/* Status Badges */}
                        <div className="flex flex-wrap gap-1">
                          {/* Rich dynamic status indicators specifically styled for Sandbox, Review and drafts */}
                          {isAdvancedMode ? (
                            <>
                              {status === 'Draft' && (
                                <span className="px-1.5 py-0.5 rounded bg-zinc-500/10 text-zinc-400 text-[7px] font-extrabold border border-zinc-500/20 uppercase tracking-widest font-mono">
                                  Draft Template
                                </span>
                              )}
                              {status === 'Sandbox Testing' && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 text-[7px] font-extrabold border border-amber-500/20 uppercase tracking-widest font-mono">
                                  Sandbox Testing
                                </span>
                              )}
                              {status === 'Pending Review' && (
                                <span className="px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400 text-[7px] font-extrabold border border-purple-500/20 uppercase tracking-widest font-mono">
                                  Pending Review
                                </span>
                              )}
                              {status === 'Approved' && (
                                <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[7px] font-extrabold border border-emerald-500/20 uppercase tracking-widest font-mono">
                                  Approved
                                </span>
                              )}
                              {status === 'Rejected' && (
                                <span className="px-1.5 py-0.5 rounded bg-red-500/10 text-red-500 text-[7px] font-extrabold border border-red-500/20 uppercase tracking-widest font-mono">
                                  Rejected
                                </span>
                              )}
                              {status === 'Published' && (
                                <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-500 text-[7px] font-extrabold border border-blue-500/20 uppercase tracking-widest font-mono">
                                  Published
                                </span>
                              )}
                              {status === 'Archived' && (
                                <span className="px-1.5 py-0.5 rounded bg-gray-500/10 text-gray-400 text-[7px] font-extrabold border border-gray-500/20 uppercase tracking-widest font-mono">
                                  Archived
                                </span>
                              )}
                              {isNew && (
                                <span className="px-1.5 py-0.5 rounded bg-red-500 text-white text-[7px] font-black uppercase tracking-widest font-mono animate-pulse">
                                  NEW
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded bg-[var(--color-bg-primary)] text-[7px] font-extrabold text-[var(--color-text-tertiary)] border border-[var(--color-border-dim)] uppercase tracking-widest">
                              {agent.publicBadge}
                            </span>
                          )}
                          
                          {/* ONLY ADVANCED USERS SEE CORES OR RUNTIME DATA */}
                          {isAdvancedMode ? (
                            <>
                              <span className="px-1.5 py-0.5 rounded bg-[var(--color-bg-primary)] text-[7px] font-extrabold text-[var(--color-text-tertiary)] border border-[var(--color-border-dim)] uppercase tracking-widest">
                                {agent.runtimeRequirements.cpu}
                              </span>
                              {agent.runtimeRequirements.sandbox && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 text-[7px] font-extrabold border border-amber-500/20 uppercase tracking-widest font-mono">
                                  Sandboxed
                                </span>
                              )}
                              {raw?.isSandbox ? (
                                <span className="px-1.5 py-0.5 rounded bg-orange-500/10 text-orange-500 text-[7px] font-extrabold border border-orange-500/20 uppercase tracking-widest font-mono">
                                  Sandbox Exception
                                </span>
                              ) : raw?.responsibleAdmin ? (
                                <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-500 text-[7px] font-extrabold border border-blue-500/20 uppercase tracking-widest font-mono" title={`Governance Overseer: ${raw.responsibleAdmin}`}>
                                  Admin: {raw.responsibleAdmin.split('@')[0]}
                                </span>
                              ) : null}
                            </>
                          ) : (
                            /* Simplified status badges for public users */
                            <>
                              <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-500 text-[7px] font-extrabold border border-emerald-500/10 uppercase tracking-widest">
                                Zero Infrastructure Config
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-500 text-[7px] font-extrabold border border-blue-500/10 uppercase tracking-widest">
                                Instant Connection
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* CARD FOOTER BUTTON ACTIONS */}
                      <div className="mt-5 pt-4 border-t border-[var(--color-border-dim)] flex items-center gap-2">
                        
                        {/* Public Mode Buttons (Use Skill & details) */}
                        {!isAdvancedMode ? (
                          <>
                            <button 
                              onClick={() => {
                                setSelectedAgent(agent);
                                setActiveDetailTab('overview');
                              }}
                              className="flex-1 px-3 py-1.5 border border-[var(--color-border-strong)] hover:bg-[var(--color-bg-primary)] rounded-lg text-[10px] font-extrabold uppercase tracking-wider text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer transition-all text-center flex items-center justify-center gap-1.5 active:scale-95"
                            >
                              <Eye className="w-3 h-3" />
                              View Overview
                            </button>
                            
                            <button 
                              onClick={() => {
                                setInstallingAgent(agent);
                                setWizardStep(1);
                                setWizardConfig(prev => ({
                                  ...prev,
                                  connectedAppUrl: `https://${agent.id}.companyapp.io`,
                                  targetPlatform: 'react_web'
                                }));
                              }}
                              className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider cursor-pointer transition-all active:scale-95 whitespace-nowrap flex items-center gap-1 shadow-xs ${
                                installed 
                                  ? 'bg-blue-500/10 border border-blue-500/20 text-blue-500 hover:bg-blue-500/20' 
                                  : 'bg-blue-500 text-white hover:bg-blue-600 shadow-sm'
                              }`}
                            >
                              {installed ? 'Configure App' : 'Use Skill'}
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </>
                        ) : (
                          /* Advanced DevOps Mode & Lifecycle State Action Handlers */
                          <div className="flex flex-wrap w-full gap-2 items-center">
                            {/* DRAFT OR SANDBOX TESTING */}
                            {(status === 'Draft' || status === 'Sandbox Testing') && (
                              <>
                                <button 
                                  onClick={() => {
                                    if (raw) setTestingAgent(raw);
                                  }}
                                  className="flex-1 px-2.5 py-1.5 bg-zinc-950 text-white rounded-lg text-[9px] font-black uppercase tracking-wider transition-all select-none hover:bg-zinc-800 cursor-pointer active:scale-95 text-center flex items-center justify-center gap-1 font-mono"
                                >
                                  <Terminal className="w-3 h-3 text-blue-400 shrink-0" />
                                  Run Sandbox Tests
                                </button>

                                <button 
                                  onClick={() => {
                                    if (!raw) return;
                                    if (!raw.testSuiteResults) {
                                      showToast("Sandbox certification required. You must execute sandbox testing first.", "info");
                                      return;
                                    }
                                    const updated = skillStudioService.updateSkill(raw.id, { status: 'Pending Review' });
                                    setAgentsList(skillStudioService.getAllSkills());
                                    showToast(`Submitted skill ${raw.name} for compliance review.`, 'success');
                                  }}
                                  disabled={raw && !raw.testSuiteResults}
                                  className={`px-2 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all select-none text-center font-mono ${
                                    raw?.testSuiteResults 
                                      ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer active:scale-95' 
                                      : 'bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] cursor-not-allowed opacity-60'
                                  }`}
                                >
                                  Submit Review
                                </button>
                              </>
                            )}

                            {/* PENDING REVIEW BLOCK */}
                            {status === 'Pending Review' && (
                              <>
                                {(currentUser.role === 'admin' || currentUser.role === 'super_admin') ? (
                                  <>
                                    <button 
                                      onClick={() => {
                                        if (raw) {
                                          const updated = skillStudioService.updateSkill(raw.id, { status: 'Approved' });
                                          setAgentsList(skillStudioService.getAllSkills());
                                          showToast(`Approved compliance status for ${raw.name}. Ready to publish.`, 'success');
                                        }
                                      }}
                                      className="flex-1 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[9px] font-black uppercase tracking-wider transition-all select-none cursor-pointer active:scale-95 text-center font-mono"
                                    >
                                      Approve
                                    </button>
                                    <button 
                                      onClick={() => {
                                        if (raw) {
                                          const updated = skillStudioService.updateSkill(raw.id, { status: 'Rejected' });
                                          setAgentsList(skillStudioService.getAllSkills());
                                          showToast(`Rejected custom skill ${raw.name}. Status set to Rejected.`, 'info');
                                        }
                                      }}
                                      className="px-2.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-[9px] font-black uppercase tracking-wider transition-all select-none cursor-pointer active:scale-95 text-center font-mono"
                                    >
                                      Reject
                                    </button>
                                  </>
                                ) : (
                                  <div className="flex-1 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg p-2 text-center text-[9px] font-black uppercase text-purple-400 font-mono flex items-center justify-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
                                    ⏳ Locked in Review
                                  </div>
                                )}
                              </>
                            )}

                            {/* APPROVED BLOCK */}
                            {status === 'Approved' && (
                              <>
                                {(currentUser.role === 'admin' || currentUser.role === 'super_admin') ? (
                                  <button 
                                    onClick={() => {
                                      if (raw) {
                                        PublishedSkillRegistry.getInstance().publishSkill(raw.id);
                                        setAgentsList(skillStudioService.getAllSkills());
                                        showToast(`Successfully published ${raw.name} through the authoritative PublishedSkillRegistry!`, 'success');
                                      }
                                    }}
                                    className="flex-1 px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[9px] font-black uppercase tracking-widest transition-all select-none cursor-pointer active:scale-95 text-center font-mono"
                                  >
                                    Publish to Skill Studio
                                  </button>
                                ) : (
                                  <div className="flex-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-2 text-center text-[9px] font-black uppercase text-emerald-500 font-mono flex items-center justify-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    Approved • Ready to Publish
                                  </div>
                                )}
                              </>
                            )}

                            {/* REJECTED BLOCK */}
                            {status === 'Rejected' && (
                              <button 
                                onClick={() => {
                                  if (raw) {
                                    const updated = skillStudioService.updateSkill(raw.id, { status: 'Draft' });
                                    setAgentsList(skillStudioService.getAllSkills());
                                    showToast(`Draft restored for ${raw.name}. You may configure and test again.`, 'info');
                                  }
                                }}
                                className="flex-1 px-2.5 py-1.5 bg-zinc-950 text-white hover:bg-zinc-800 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all select-none cursor-pointer active:scale-95 text-center font-mono"
                              >
                                Re-Draft / Edit Rules
                              </button>
                            )}

                            {/* PUBLISHED ARCHIVE ARCHITECTURE FLOWS */}
                            {(status === 'Published' || status === 'Archived') && (
                              <>
                                <button 
                                  onClick={() => {
                                    setSelectedAgent(agent);
                                    setEditingConfig({ ...agentConfigs[agent.id] });
                                    setActiveDetailTab('overview');
                                  }}
                                  className="flex-1 px-2.5 py-1.5 border border-[var(--color-border-strong)] hover:bg-[var(--color-bg-primary)] rounded-lg text-[9px] font-extrabold uppercase tracking-wider text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer transition-all text-center flex items-center justify-center gap-1 active:scale-95 font-mono"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  Blueprint
                                </button>
                                <button 
                                  onClick={() => {
                                    if (installed) {
                                      handleUninstallAgent(agent.id);
                                      showToast(`De-provisioned skill ${agent.name}`, 'info');
                                    } else {
                                      handleInstallAgent(agent.id);
                                      showToast(`Provisioned skill ${agent.name} on workspace clusters.`, 'success');
                                    }
                                  }}
                                  className={`px-3 py-1.5 rounded-lg text-[9px] font-extrabold uppercase tracking-widest cursor-pointer transition-all active:scale-95 font-mono whitespace-nowrap ${
                                    installed 
                                      ? 'bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500/20' 
                                      : 'bg-blue-500 text-white hover:bg-blue-600 shadow-sm'
                                  }`}
                                >
                                  {installed ? 'De-provision' : 'Provision'}
                                </button>
                                {(currentUser.role === 'admin' || currentUser.role === 'super_admin') && status === 'Published' && (
                                  <button 
                                    onClick={() => {
                                      if (raw) {
                                        PublishedSkillRegistry.getInstance().retireSkill(raw.id);
                                        setAgentsList(skillStudioService.getAllSkills());
                                        showToast(`Archived/Retired skills from registry: ${raw.name}.`, 'info');
                                      }
                                    }}
                                    className="px-2 py-1.5 bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500/20 rounded-lg text-[9px] font-extrabold uppercase tracking-wider transition-all cursor-pointer font-mono"
                                    title="Archive Skill"
                                  >
                                    Archive
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* VIEW: ARCHITECTURAL SECTION FOR EXTERNAL APP SUPPORT AND FUTURE CONNECTIONS */}
          {!isAdvancedMode && (
            <div className="max-w-7xl mx-auto w-full space-y-6 pt-4 border-t border-[var(--color-border-dim)]">
              <div>
                <h3 className="text-sm font-black uppercase text-[var(--color-text-primary)] tracking-wide">
                  Cross-Platform Deployment & Connectors
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)] mt-1 font-medium">
                  Add EDYA skills seamlessly into codebases, websites, or external applications built outside of our network.
                </p>
              </div>

              {/* Showcase selector tabs */}
              <div className="flex bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] p-1 rounded-xl w-fit">
                <button
                  onClick={() => setActiveArchitectureShowcaseTab('sdk')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeArchitectureShowcaseTab === 'sdk'
                      ? 'bg-blue-500 text-white shadow-xs'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  <Code className="w-4 h-4" />
                  React & Flutter SDKs
                </button>
                <button
                  onClick={() => setActiveArchitectureShowcaseTab('embed')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeArchitectureShowcaseTab === 'embed'
                      ? 'bg-blue-500 text-white shadow-xs'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  <Laptop className="w-4 h-4" />
                  Website Embed Widgets
                </button>
                <button
                  onClick={() => setActiveArchitectureShowcaseTab('webhooks')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeArchitectureShowcaseTab === 'webhooks'
                      ? 'bg-blue-500 text-white shadow-xs'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  <Server className="w-4 h-4" />
                  API endpoints & Webhooks
                </button>
                <button
                  onClick={() => setActiveArchitectureShowcaseTab('saas')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeArchitectureShowcaseTab === 'saas'
                      ? 'bg-blue-500 text-white shadow-xs'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  <Database className="w-4 h-4" />
                  SaaS Platforms (HubSpot/CRM)
                </button>
              </div>

              {/* Active Showcase Tab Code/Diagram mock Panel */}
              <div className="p-6 rounded-2xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/30 space-y-4">
                
                {activeArchitectureShowcaseTab === 'sdk' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-extrabold uppercase text-blue-500 tracking-wider">Client-Side NPM Component Integration</h4>
                      <span className="text-[9px] uppercase font-bold text-emerald-500 px-2 py-0.5 rounded-md bg-emerald-500/10">Architecture Prepared</span>
                    </div>
                    <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                      Embed advanced capability nodes inside any standard React dashboard or Flutter mobile app. Render active dialogues or telemetry analysers with absolute privacy bounds.
                    </p>
                    <div className="bg-[var(--color-bg-primary)] p-4 rounded-xl border border-[var(--color-border-dim)] space-y-2 relative group">
                      <button 
                        onClick={() => triggerCopyText(`import { EdyaAgentContainer } from '@edya/react-sdk';\n\nconst App = () => {\n  return (\n    <EdyaAgentContainer\n      agentId="customer-support"\n      workspaceToken="edya_live_7f8a9a8d9"\n      onTrigger={(data) => console.log("Insight updated", data)}\n    />\n  );\n};`, 'React SDK Example')}
                        className="absolute top-3 right-3 p-1.5 bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg text-[10px] text-[var(--color-text-secondary)] flex items-center gap-1 transition-all cursor-pointer"
                      >
                        <Clipboard className="w-3.5 h-3.5" />
                        Copy Component Code
                      </button>
                      <pre className="text-[11px] font-mono text-[var(--color-text-secondary)] overflow-x-auto leading-normal whitespace-pre">
{`import { EdyaAgentContainer } from '@edya/react-sdk';

const App = () => {
  return (
    <EdyaAgentContainer
      agentId="customer-support"
      workspaceToken="edya_live_7f8a9a8d9"
      onTrigger={(data) => console.log("Insight updated", data)}
    />
  );
};`}
                      </pre>
                    </div>
                  </div>
                )}

                {activeArchitectureShowcaseTab === 'embed' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-extrabold uppercase text-blue-500 tracking-wider">Zero-Code Embeddable Javascript Widgets</h4>
                      <span className="text-[9px] uppercase font-bold text-emerald-500 px-2 py-0.5 rounded-md bg-emerald-500/10 font-sans">Deployment Ready</span>
                    </div>
                    <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed font-sans">
                      Add a floating support helper or live analytics checker on any Shopify store, custom HTML index page, Webflow, or corporate site. Paste the auto-generated tag inside headers.
                    </p>
                    <div className="bg-[var(--color-bg-primary)] p-4 rounded-xl border border-[var(--color-border-dim)] relative">
                      <button 
                        onClick={() => triggerCopyText(`<script \n  src="https://cdn.edya.io/v1/sdk.js" \n  data-agent-id="customer-support" \n  data-token="edya_widget_71ab89d9"\n  async>\n</script>`, 'Embeddable Script')}
                        className="absolute top-3 right-3 p-1.5 bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg text-[10px] text-[var(--color-text-secondary)] flex items-center gap-1 transition-all cursor-pointer"
                      >
                        <Clipboard className="w-3.5 h-3.5" />
                        Copy Script Tag
                      </button>
                      <pre className="text-[11px] font-mono text-[var(--color-text-secondary)] overflow-x-auto whitespace-pre">
{`<script 
  src="https://cdn.edya.io/v1/sdk.js" 
  data-agent-id="customer-support" 
  data-token="edya_widget_71ab89d9"
  async>
</script>`}
                      </pre>
                    </div>
                  </div>
                )}

                {activeArchitectureShowcaseTab === 'webhooks' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-extrabold uppercase text-blue-500 tracking-wider">Autonomous REST Endpoints & Webhooks Mesh</h4>
                      <span className="text-[9px] uppercase font-bold text-emerald-500 px-2 py-0.5 rounded-md bg-emerald-500/10">Architecture Prepared</span>
                    </div>
                    <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                      Invoke processing tasks via curl or POST operations from Node.js, Go, or Python microservices. Receive instantaneous JSON callbacks when analysis loops conclude.
                    </p>
                    <div className="bg-[var(--color-bg-primary)] p-4 rounded-xl border border-[var(--color-border-dim)] relative">
                      <button 
                        onClick={() => triggerCopyText(`curl -X POST "https://api.edya.io/v1/agents/invoke/personalized-finance" \\\n  -H "Authorisation: Bearer edya_live_78ab91d" \\\n  -H "Content-Type: application/json" \\\n  -d '{"query": "Analyse ledger state discrepancies", "limit": 100}'`, 'Curl Endpoint Command')}
                        className="absolute top-3 right-3 p-1.5 bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg text-[10px] text-[var(--color-text-secondary)] flex items-center gap-1 transition-all cursor-pointer"
                      >
                        <Clipboard className="w-3.5 h-3.5" />
                        Copy CURL Command
                      </button>
                      <pre className="text-[11px] font-mono text-[var(--color-text-secondary)] overflow-x-auto whitespace-pre">
{`curl -X POST "https://api.edya.io/v1/agents/invoke/personalized-finance" \\
  -H "Authorisation: Bearer edya_live_78ab91d" \\
  -H "Content-Type: application/json" \\
  -d '{"query": "Analyse ledger state discrepancies", "limit": 100}'`}
                      </pre>
                    </div>
                  </div>
                )}

                {activeArchitectureShowcaseTab === 'saas' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-extrabold uppercase text-blue-500 tracking-wider">Enterprise CRM & SaaS Connectors</h4>
                      <span className="text-[9px] uppercase font-bold text-emerald-500 px-2 py-0.5 rounded-md bg-emerald-500/10">OAuth Configured</span>
                    </div>
                    <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                      Keep your existing databases intact. Connect HubSpot leads pipeline, QuickBooks ledgers, or Zendesk dispute queries through a guided authorisation loop. No custom scripts required.
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1">
                      {['HubSpot Integrator', 'Quickbooks Ledger Sync', 'Zendesk Desk Handler', 'Salesforce CRM'].map((saasItem, idx) => (
                        <div key={idx} className="p-3 bg-[var(--color-bg-primary)] rounded-xl border border-[var(--color-border-dim)] flex items-center justify-between gap-2">
                          <span className="text-[10.5px] font-semibold text-[var(--color-text-primary)]">{saasItem}</span>
                          <span className="w-2 h-2 rounded-full bg-blue-500 flex shrink-0" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            </div>
          )}
          </>)}

          {/* INTERNAL VIEW EXCLUSIVE SUB-MODULE: RECENTLY TRENDING ORCHESTRATION LIST */}
          {isAdvancedMode && searchQuery === '' && (
            <div className="space-y-4 max-w-7xl mx-auto w-full">
              <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-2">
                <h3 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono">Recently Trending Orchestration Services</h3>
                <span className="text-[8px] font-black uppercase text-blue-500 tracking-wider font-mono">Metrics recalculated hourly</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {STUDIO_SKILLS.slice(0, 3).map(agent => (
                  <div 
                    key={agent.id + '-trending'} 
                    className="p-4 bg-[var(--color-bg-secondary)]/40 border border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)] rounded-xl flex items-center justify-between gap-4 transition-all group"
                  >
                    <div className="flex items-center gap-3 truncate">
                      <div className="p-2 rounded-lg bg-[var(--color-bg-primary)] text-blue-500 border border-[var(--color-border-dim)]">
                        {React.createElement(agent.icon, { className: 'w-4 h-4' })}
                      </div>
                      <div className="truncate">
                        <h5 className="font-bold text-[10px] uppercase text-[var(--color-text-primary)] truncate font-mono">{agent.name}</h5>
                        <p className="text-[9px] text-[var(--color-text-tertiary)] truncate font-mono">{agent.category}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        setSelectedAgent(agent);
                        setEditingConfig({ ...agentConfigs[agent.id] });
                        setActiveDetailTab('overview');
                      }}
                      className="p-1 px-2 hover:bg-blue-500/10 hover:text-blue-500 rounded text-[9px] font-black uppercase text-[var(--color-text-tertiary)] flex items-center gap-0.5 shrink-0 transition-colors font-mono"
                    >
                      Launch
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ADVANCED VIEW EXCLUSIVE SUB-MODULE: RESERVED ARCHITECTURAL BLOCKS */}
          {isAdvancedMode && (
            <div className="space-y-4 bg-blue-500/5 p-6 rounded-2xl border border-blue-500/10 max-w-7xl mx-auto w-full">
              <div>
                <h4 className="text-xs font-black uppercase tracking-widest text-blue-500 mt-0.5 font-mono">Distribution Architecture & Future Capabilities</h4>
                <p className="text-[10px] text-[var(--color-text-secondary)] mt-1 max-w-2xl leading-relaxed font-mono">
                  We are preparing additional enterprise layers. These future components are listed below registry-side to guarantee smooth platform migrations as licensing or billing engines become active.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                <div className="p-3 bg-[var(--color-bg-secondary)]/50 rounded-xl border border-[var(--color-border-dim)] space-y-1">
                  <span className="text-[7.5px] font-black uppercase text-blue-400 bg-blue-500/10 px-1 rounded font-mono">Enterprise</span>
                  <h5 className="font-bold text-[9px] uppercase text-[var(--color-text-primary)] tracking-wide font-mono">Licence Key Syncing</h5>
                  <p className="text-[8.5px] text-[var(--color-text-tertiary)] font-mono">Validate subscription levels through private billing endpoints.</p>
                </div>
                <div className="p-3 bg-[var(--color-bg-secondary)]/50 rounded-xl border border-[var(--color-border-dim)] space-y-1">
                  <span className="text-[7.5px] font-black uppercase text-blue-400 bg-blue-500/10 px-1 rounded font-mono">Metrics</span>
                  <h5 className="font-bold text-[9px] uppercase text-[var(--color-text-primary)] tracking-wide font-mono">Orchestration Metering</h5>
                  <p className="text-[8.5px] text-[var(--color-text-tertiary)] font-mono">Track deep token cycles, background pings, and cluster latency.</p>
                </div>
                <div className="p-3 bg-[var(--color-bg-secondary)]/50 rounded-xl border border-[var(--color-border-dim)] space-y-1">
                  <span className="text-[7.5px] font-black uppercase text-blue-400 bg-blue-500/10 px-1 rounded font-mono font-bold">Developer</span>
                  <h5 className="font-bold text-[9px] uppercase text-[var(--color-text-primary)] tracking-wide font-mono">Private Skill Uploads</h5>
                  <p className="text-[8.5px] text-[var(--color-text-tertiary)] font-mono">Compile and deploy proprietary workflow microservices directly.</p>
                </div>
                <div className="p-3 bg-[var(--color-bg-secondary)]/50 rounded-xl border border-[var(--color-border-dim)] space-y-1">
                  <span className="text-[7.5px] font-black uppercase text-blue-400 bg-blue-500/10 px-1 rounded font-mono">Collaboration</span>
                  <h5 className="font-bold text-[9px] uppercase text-[var(--color-text-primary)] tracking-wide font-mono">Skill-to-Skill Mesh</h5>
                  <p className="text-[8.5px] text-[var(--color-text-tertiary)] font-mono font-medium">Automated team execution handoffs between active instances.</p>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* DETAILS SIDE DRAWER / PANEL */}
        {selectedAgent && (
          <div className="w-[450px] border-l border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)] flex flex-col justify-between shrink-0 h-full overflow-hidden transition-all shadow-xl">
            
            {/* Drawer Top Header */}
            <div className="p-6 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500/10 text-blue-500 rounded-xl">
                  {React.createElement(selectedAgent.icon, { className: 'w-5 h-5' })}
                </div>
                <div>
                  <h3 className="font-black text-xs uppercase tracking-wider text-[var(--color-text-primary)]">{selectedAgent.name}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <p className="text-[9px] text-[var(--color-text-tertiary)] uppercase font-semibold">{isAdvancedMode ? selectedAgent.category : selectedAgent.publicCategory}</p>
                    {(() => {
                      const raw = agentsList.find(a => a.id === selectedAgent.id);
                      return raw?.team ? (
                        <p className="text-[9px] text-blue-400 bg-blue-500/10 px-1.5 py-0.2 border border-blue-500/20 rounded font-black uppercase">
                          Team: {raw.team}
                        </p>
                      ) : null;
                    })()}
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setSelectedAgent(null)}
                className="p-1 px-1.5 hover:bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* If In Public View Mode, Details panel is simple and user-focused */}
            {!isAdvancedMode ? (
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* Summary Section */}
                <div className="space-y-2">
                  <span className="px-2 py-0.5 bg-blue-500/10 text-blue-500 rounded text-[9px] font-extrabold uppercase tracking-widest border border-blue-500/20">
                    {selectedAgent.publicBadge}
                  </span>
                  <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                    {selectedAgent.fullOverview}
                  </p>
                </div>

                {/* Capabilities list */}
                <div className="space-y-2">
                  <h4 className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-primary)]">Core AI Capabilities</h4>
                  <div className="space-y-2">
                    {selectedAgent.capabilities.map((cap, i) => (
                      <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]">
                        <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                        <span className="text-[11px] text-[var(--color-text-secondary)] leading-relaxed">{cap}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Integration Connectors list */}
                <div className="space-y-2">
                  <h4 className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-primary)]">Compatible Systems</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedAgent.integrations.map((item, i) => (
                      <span key={i} className="px-2.5 py-1 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[9.5px] text-[var(--color-text-secondary)] font-semibold rounded-lg">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Helpful prompt snippet on details */}
                <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-2xl space-y-2.5">
                  <div className="flex items-center gap-2 text-blue-500">
                    <Zap className="w-4 h-4" />
                    <h5 className="text-[10.5px] font-bold uppercase">Ready to Connect?</h5>
                  </div>
                  <p className="text-[10px] text-[var(--color-text-secondary)] leading-relaxed">
                    Connecting this skill publishes independent reasoning logic directly. Use our guided configuration steps to secure a private integration credentials path!
                  </p>
                  <button
                    onClick={() => {
                      setInstallingAgent(selectedAgent);
                      setSelectedAgent(null);
                      setWizardStep(1);
                    }}
                    className="w-full py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-[10px] font-extrabold uppercase tracking-wider text-center cursor-pointer transition-all"
                  >
                    Set Up Connection Flow
                  </button>
                </div>

              </div>
            ) : (
              /* ADVANCED MODE ONLY: Full VM stats, memory parameters, and diagnostics tabs */
              <>
                {/* Navigation tabs within Detail Drawers */}
                <div className="px-6 bg-[var(--color-bg-primary)] border-b border-[var(--color-border-dim)] flex items-center gap-1">
                  <button
                    onClick={() => setActiveDetailTab('overview')}
                    className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-wider text-center transition-colors border-b-2 ${
                      activeDetailTab === 'overview' 
                        ? 'border-blue-500 text-blue-500 font-extrabold font-mono' 
                        : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] font-mono'
                    }`}
                  >
                    Overview
                  </button>
                  <button
                    onClick={() => setActiveDetailTab('runtime')}
                    className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-wider text-center transition-colors border-b-2 ${
                      activeDetailTab === 'runtime' 
                        ? 'border-blue-500 text-blue-500 font-extrabold font-mono' 
                        : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] font-mono'
                    }`}
                  >
                    Runtime & Safety
                  </button>
                  <button
                    onClick={() => {
                      setActiveDetailTab('config');
                      setEditingConfig({ ...agentConfigs[selectedAgent.id] });
                    }}
                    className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-wider text-center transition-colors border-b-2 ${
                      activeDetailTab === 'config' 
                        ? 'border-blue-500 text-blue-500 font-extrabold font-mono' 
                        : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] font-mono'
                    }`}
                  >
                    Setup Params
                  </button>
                </div>

                {/* Drawer Body Area (Scrollable content) */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  
                  {activeDetailTab === 'overview' && (
                    <div className="space-y-6">
                      {/* Summary card */}
                      <div className="space-y-2">
                        <span className="px-1.5 py-0.5 bg-blue-500/10 text-blue-500 rounded text-[8px] font-extrabold uppercase tracking-widest font-mono border border-blue-500/10">
                          {selectedAgent.badge}
                        </span>
                        <p className="text-xs text-[var(--color-text-secondary)] leading-normal font-mono">
                          {selectedAgent.fullOverview}
                        </p>
                      </div>

                      {/* Capabilities List */}
                      <div className="space-y-2 font-mono">
                        <h4 className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-primary)] font-bold">Core Capabilities</h4>
                        <div className="space-y-2">
                          {selectedAgent.capabilities.map((cap, i) => (
                            <div key={i} className="flex items-start gap-2 p-2.5 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]">
                              <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                              <span className="text-[10.5px] text-[var(--color-text-secondary)] leading-normal">{cap}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Integrations */}
                      <div className="space-y-2">
                        <h4 className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-primary)] font-bold font-mono">Supported Connector Registries</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedAgent.integrations.map((item, i) => (
                            <span key={i} className="px-2.5 py-1 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[9px] font-semibold text-[var(--color-text-secondary)] rounded-lg font-mono">
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* API Endpoint and Docker parameters info */}
                      <div className="p-4 bg-blue-500/5 rounded-xl border border-blue-500/10 space-y-2 font-mono">
                        <div className="flex items-center gap-2">
                          <Terminal className="w-4 h-4 text-blue-500" />
                          <h5 className="text-[10px] font-black uppercase tracking-wide text-[var(--color-text-primary)]">Developer API Endpoint</h5>
                        </div>
                        <p className="text-[9.5px] text-[var(--color-text-tertiary)] leading-normal">
                          Connect and invoke this containerised helper via our background execution API.
                        </p>
                        <div className="bg-[var(--color-bg-primary)] p-2 rounded-lg border border-[var(--color-border-dim)] text-[8.5px] text-[var(--color-text-primary)] overflow-x-auto select-all">
                          POST /api/v1/orchestration/dispatch/{selectedAgent.id}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeDetailTab === 'runtime' && (
                    <div className="space-y-6 font-mono">
                      {/* Runtime Limits Constraints Grid */}
                      <div className="grid grid-cols-2 gap-3 font-mono">
                        <div className="p-3 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] space-y-1">
                          <span className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase">COMPILER CPU LIMIT</span>
                          <p className="font-mono text-xs font-bold text-[var(--color-text-primary)]">{selectedAgent.runtimeRequirements.cpu}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] space-y-1">
                          <span className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase">MEMORY THROTTLE</span>
                          <p className="font-mono text-xs font-bold text-[var(--color-text-primary)]">{selectedAgent.runtimeRequirements.memory}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] space-y-1">
                          <span className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase">SANDBOX ISOLATION</span>
                          <p className="font-mono text-xs font-bold text-blue-500">
                            {selectedAgent.runtimeRequirements.sandbox ? 'ENABLED (SECURE)' : 'BYPASS PERMITTED'}
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] space-y-1">
                          <span className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase">CONCURRENCY BOUNDARY</span>
                          <p className="font-mono text-xs font-bold text-[var(--color-text-primary)]">{selectedAgent.runtimeRequirements.concurrency} processes</p>
                        </div>
                      </div>

                      {/* Orchestration flow explanation */}
                      <div className="space-y-2">
                        <h4 className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-primary)] font-bold">Decomposition Mechanics</h4>
                        <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                          {selectedAgent.orchestrationBehaviour}
                        </p>
                      </div>

                      {/* Governance compliance detail section */}
                      <div className="space-y-2">
                        <h4 className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-primary)] font-bold">Compliance Audit Parameters</h4>
                        <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                          {selectedAgent.governanceCompliance}
                        </p>
                      </div>

                      {/* Live Ecosystem Coherence Analysis */}
                      {(() => {
                        const selectedGovReport = AgentGovernanceIntelligence.getInstance().analyzeAgent(
                          selectedAgent.name,
                          selectedAgent.fullOverview || selectedAgent.shortDesc || '',
                          selectedAgent.category || 'Intelligence',
                          selectedAgent.workflows || [],
                          []
                        );
                        return (
                          <div className="p-3.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl space-y-2.5 font-sans text-left">
                            <div className="flex items-center justify-between">
                              <span className="text-[9.5px] font-black uppercase tracking-wider text-[var(--color-text-primary)] font-mono flex items-center gap-1.5">
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-450" />
                                Ecosystem Coherence Report
                              </span>
                              <span className={`px-1.5 py-0.2 rounded text-[7px] font-mono font-black uppercase ${
                                selectedGovReport.riskLevel === 'HIGH' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                                selectedGovReport.riskLevel === 'MEDIUM' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                                'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              }`}>
                                {selectedGovReport.riskLevel} RISK
                              </span>
                            </div>
                            <p className="text-[10px] text-[var(--color-text-secondary)] leading-relaxed">
                              {selectedGovReport.recommendations.suggestionText}
                            </p>
                            
                            {selectedGovReport.alerts.length > 0 && (
                              <div className="pt-2 border-t border-[var(--color-border-dim)]/50 space-y-1">
                                {selectedGovReport.alerts.map((al, idx) => (
                                  <div key={idx} className="flex items-start gap-1 text-[9px] text-[var(--color-text-tertiary)]">
                                    <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0 mt-0.5" />
                                    <span>{al.message}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })()}

                      {/* Workflows execution grid */}
                      <div className="space-y-2">
                        <h4 className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-primary)] font-bold">Standard Thread Workflows</h4>
                        <div className="flex flex-col gap-1.5">
                          {selectedAgent.workflows.map((wf, i) => (
                            <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[10px] font-mono text-[var(--color-text-secondary)]">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                              <span className="flex-1 truncate">{wf}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeDetailTab === 'config' && editingConfig && (
                    <div className="space-y-6">
                      {/* Warning if read-only role */}
                      {!canModifyConfig && (
                        <div className="p-3 bg-amber-500/5 border border-amber-500/10 rounded-lg flex items-start gap-2 text-[10px] text-amber-500">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span><strong>Read-Only Visibility:</strong> Your current system role limits config changes of live microservice processes. Obtain administrative privileges to save configuration.</span>
                        </div>
                      )}

                      {/* Form fields for settings configuration */}
                      <div className="space-y-4 font-mono">
                        
                        {/* Switch Toggle for state enabling */}
                        <div className="flex items-center justify-between p-3.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl">
                          <div>
                            <h5 className="font-extrabold text-[10px] uppercase text-[var(--color-text-primary)]">Decomposition Status</h5>
                            <p className="text-[9px] text-[var(--color-text-tertiary)]">Permit skill workspace scheduler trigger</p>
                          </div>
                          <button 
                            disabled={!canModifyConfig}
                            onClick={() => setEditingConfig(prev => prev ? { ...prev, isEnabled: !prev.isEnabled } : null)}
                            className={`w-10 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                              editingConfig.isEnabled ? 'bg-blue-500' : 'bg-[var(--color-border-strong)]'
                            } ${!canModifyConfig ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                            <div className={`w-4 h-4 rounded-full bg-white transition-all transform ${editingConfig.isEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                          </button>
                        </div>

                        {/* Numerical Threshold Settings Slider */}
                        <div className="p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl space-y-3">
                          <div className="flex justify-between items-center">
                            <div>
                              <h5 className="font-extrabold text-[10px] uppercase text-[var(--color-text-primary)]">Anomalous Scoring Cutoff</h5>
                              <p className="text-[9px] text-[var(--color-text-tertiary)]">Risk score triggering automatic alert logs</p>
                            </div>
                            <span className="font-mono text-xs font-black text-blue-500">{editingConfig.threshold}%</span>
                          </div>
                          <input 
                            type="range" 
                            min="10" 
                            max="100" 
                            disabled={!canModifyConfig}
                            value={editingConfig.threshold}
                            onChange={(e) => {
                              const val = parseInt(e.target.value);
                              setEditingConfig(prev => prev ? { ...prev, threshold: val } : null);
                            }}
                            className={`w-full accent-blue-500 h-1 rounded-lg bg-[var(--color-border-dim)] ${!canModifyConfig ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                          />
                        </div>

                        {/* Dropdown: Trigger Type */}
                        <div className="p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl space-y-2">
                          <h5 className="font-extrabold text-[10px] uppercase text-[var(--color-text-primary)]">Trigger Pattern</h5>
                          <p className="text-[9px] text-[var(--color-text-tertiary)] font-sans">Criteria to spin up a dynamic container</p>
                          <select
                            disabled={!canModifyConfig}
                            value={editingConfig.triggerType}
                            onChange={(e) => setEditingConfig(prev => prev ? { ...prev, triggerType: e.target.value } : null)}
                            className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[var(--color-text-primary)] p-2 rounded-lg text-xs outline-hidden cursor-pointer"
                          >
                            <option value="Rule-based">Rule-based triggers</option>
                            <option value="Event-driven">Event-driven webhooks</option>
                            <option value="Scheduled-cron">Hourly scheduled cron jobs</option>
                            <option value="Manual-admin">Manual admin verification only</option>
                          </select>
                        </div>

                        {/* Concurrency Settings */}
                        <div className="p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl space-y-2">
                          <h5 className="font-extrabold text-[10px] uppercase text-[var(--color-text-primary)]">Workspace Concurrency Limit</h5>
                          <p className="text-[9px] text-[var(--color-text-tertiary)]">Max parallel active processes in workspace namespaces</p>
                          <input 
                            type="number"
                            min="1"
                            max="20"
                            disabled={!canModifyConfig}
                            value={editingConfig.concurrencyLimit}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 1;
                              setEditingConfig(prev => prev ? { ...prev, concurrencyLimit: val } : null);
                            }}
                            className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[var(--color-text-primary)] p-2 rounded-lg text-xs font-mono outline-hidden"
                          />
                        </div>

                        {/* Alerting Priority */}
                        <div className="p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl space-y-2">
                          <h5 className="font-extrabold text-[10px] uppercase text-[var(--color-text-primary)]">Alerting Priority</h5>
                          <p className="text-[9px] text-[var(--color-text-tertiary)]">How logs are pushed to slack or email registers</p>
                          <select
                            disabled={!canModifyConfig}
                            value={editingConfig.notificationOption}
                            onChange={(e) => setEditingConfig(prev => prev ? { ...prev, notificationOption: e.target.value as any } : null)}
                            className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[var(--color-text-primary)] p-2 rounded-lg text-xs outline-hidden cursor-pointer"
                          >
                            <option value="all_alerts">All system logs & updates</option>
                            <option value="critical_only">Critical warnings & failure flags</option>
                            <option value="silent">No active notifications (Audit only)</option>
                          </select>
                        </div>

                        {/* Webhook endpoint URL */}
                        <div className="p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl space-y-2">
                          <h5 className="font-extrabold text-[10px] uppercase text-[var(--color-text-primary)] font-bold">Audit Notification Webhook</h5>
                          <p className="text-[9px] text-[var(--color-text-tertiary)]">Where transaction events are pushed in JSON format</p>
                          <input 
                            type="text"
                            disabled={!canModifyConfig}
                            value={editingConfig.webhookEndpoint || ''}
                            onChange={(e) => setEditingConfig(prev => prev ? { ...prev, webhookEndpoint: e.target.value } : null)}
                            className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[var(--color-text-primary)] p-2 rounded-lg text-xs font-mono outline-hidden"
                          />
                        </div>

                        {/* Log to central SIEM checkbox */}
                        <div className="flex items-center gap-2.5 p-3.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl">
                          <input 
                            type="checkbox"
                            id="logToAudit"
                            disabled={!canModifyConfig}
                            checked={editingConfig.logToAuditSystem}
                            onChange={(e) => setEditingConfig(prev => prev ? { ...prev, logToAuditSystem: e.target.checked } : null)}
                            className="w-4 h-4 text-blue-500 border-[var(--color-border-strong)] rounded-sm focus:ring-blue-500 accent-blue-500 bg-[var(--color-bg-secondary)]"
                          />
                          <label htmlFor="logToAudit" className="select-none">
                            <h5 className="font-extrabold text-[10px] uppercase text-[var(--color-text-primary)]">Append Logs to Core SIEM Registry</h5>
                            <span className="text-[8.5px] text-[var(--color-text-tertiary)] block mt-0.5">Encrypts logs and streams them to platform security registers</span>
                          </label>
                        </div>

                      </div>
                    </div>
                  )}

                </div>

                {/* Drawer Bottom Actions Area */}
                <div className="p-6 bg-[var(--color-bg-primary)] border-t border-[var(--color-border-dim)] flex items-center gap-3">
                  {activeDetailTab === 'config' ? (
                    <>
                      <button 
                        onClick={() => {
                          setEditingConfig({ ...agentConfigs[selectedAgent.id] });
                          showToast("Configuration changes discarded", "info");
                        }}
                        disabled={!canModifyConfig}
                        className="flex-1 py-2.5 border border-[var(--color-border-strong)] hover:bg-[var(--color-bg-secondary)] rounded-xl text-xs font-bold transition-all disabled:opacity-50 cursor-pointer text-center font-mono"
                      >
                        Reset Config
                      </button>
                      <button 
                        onClick={handleSaveConfig}
                        disabled={!canModifyConfig}
                        className="flex-1 py-2.5 bg-blue-500 text-white hover:bg-blue-600 rounded-xl text-xs font-bold transition-all shadow-sm disabled:opacity-50 cursor-pointer text-center font-mono"
                      >
                        Save Config
                      </button>
                    </>
                  ) : (
                    <>
                      <button 
                        onClick={() => setSelectedAgent(null)}
                        className="flex-1 py-2.5 border border-[var(--color-border-strong)] hover:bg-[var(--color-bg-secondary)] rounded-xl text-xs font-bold transition-all cursor-pointer text-center font-mono"
                      >
                        Close Blueprint
                      </button>
                      <button 
                        onClick={() => {
                          if (isInstalled(selectedAgent.id)) {
                            handleUninstallAgent(selectedAgent.id);
                            showToast(`De-provisioned skill ${selectedAgent.name}`, 'info');
                          } else {
                            handleInstallAgent(selectedAgent.id);
                            showToast(`Provisioned ${selectedAgent.name} successfully on microservice nodes.`, 'success');
                          }
                        }}
                        className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer text-center font-mono ${
                          isInstalled(selectedAgent.id) 
                            ? 'bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500/20' 
                            : 'bg-blue-500 text-white hover:bg-blue-600 shadow-sm'
                        }`}
                      >
                        {isInstalled(selectedAgent.id) ? 'De-provision Skill' : 'Connect Skill'}
                      </button>
                    </>
                  )}
                </div>
              </>
            )}

          </div>
        )}

      </div>

      {/* GUIDED PUBLIC ADD AGENT CONNECTION WIZARD (MODAL OVERLAY) */}
      {installingAgent && (() => {
        const humanHelp = getAgentHumanHelp(installingAgent.id);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            
            {/* Main Wizard Frame */}
            <div className="w-full max-w-2xl bg-[var(--color-bg-secondary)] rounded-3xl border border-[var(--color-border-strong)] overflow-hidden flex flex-col shadow-2xl max-h-[90vh]">
              
              {/* Modal Header Progress */}
              <div className="p-6 bg-[var(--color-bg-primary)] border-b border-[var(--color-border-dim)] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/10 text-blue-500 rounded-xl">
                    {React.createElement(installingAgent.icon, { className: 'w-5 h-5' })}
                  </div>
                  <div>
                    <span className="text-[9px] uppercase font-bold text-blue-500 font-sans tracking-wider">Guided Connection Wizard</span>
                    <h3 className="font-black text-sm uppercase text-[var(--color-text-primary)]">{installingAgent.name}</h3>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    setInstallingAgent(null);
                    setWizardStep(1);
                    setSandboxLogs([]);
                  }}
                  className="p-1 px-1.5 hover:bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Steps Progress Header Indicator */}
              <div className="bg-[var(--color-bg-primary)] px-8 py-3.5 border-b border-[var(--color-border-dim)] flex items-center justify-between select-none overflow-x-auto gap-2">
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                    wizardStep >= 1 ? 'bg-blue-500 text-white' : 'bg-[var(--color-border-strong)] text-[var(--color-text-tertiary)]'
                  }`}>1</span>
                  <span className={`text-[11px] font-bold ${wizardStep >= 1 ? 'text-[var(--color-text-primary)] font-semibold' : 'text-[var(--color-text-tertiary)]'}`}>Overview</span>
                </div>
                
                <div className="h-0.5 flex-1 bg-[var(--color-border-dim)] min-w-[15px]" />
                
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                    wizardStep >= 2 ? 'bg-blue-500 text-white' : 'bg-[var(--color-border-strong)] text-[var(--color-text-tertiary)]'
                  }`}>2</span>
                  <span className={`text-[11px] font-bold ${wizardStep >= 2 ? 'text-[var(--color-text-primary)] font-semibold' : 'text-[var(--color-text-tertiary)]'}`}>Configure</span>
                </div>

                <div className="h-0.5 flex-1 bg-[var(--color-border-dim)] min-w-[15px]" />

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                    wizardStep >= 3 ? 'bg-blue-500 text-white' : 'bg-[var(--color-border-strong)] text-[var(--color-text-tertiary)]'
                  }`}>3</span>
                  <span className={`text-[11px] font-bold ${wizardStep >= 3 ? 'text-[var(--color-text-primary)] font-semibold' : 'text-[var(--color-text-tertiary)]'}`}>Connect App</span>
                </div>

                <div className="h-0.5 flex-1 bg-[var(--color-border-dim)] min-w-[15px]" />

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                    wizardStep >= 4 ? 'bg-blue-500 text-white' : 'bg-[var(--color-border-strong)] text-[var(--color-text-tertiary)]'
                  }`}>4</span>
                  <span className={`text-[11px] font-bold ${wizardStep >= 4 ? 'text-[var(--color-text-primary)] font-semibold' : 'text-[var(--color-text-tertiary)]'}`}>Activate</span>
                </div>
              </div>

              {/* Modal Body scroll area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">

                {/* STEP 1: AGENT OVERVIEW */}
                {wizardStep === 1 && (
                  <div className="space-y-5">
                    <div className="p-4 bg-blue-500/5 rounded-2xl border border-blue-500/10 space-y-1.5">
                      <span className="text-[8px] uppercase font-bold tracking-widest text-blue-500">Business Purpose</span>
                      <h4 className="text-[12px] font-bold text-[var(--color-text-primary)] leading-relaxed">
                        {humanHelp.purpose}
                      </h4>
                    </div>

                    <div className="space-y-4">
                      {/* Supported Use-cases */}
                      <div className="space-y-2">
                        <span className="text-[10px] uppercase font-black text-[var(--color-text-secondary)] block">Supported Use Cases</span>
                        <div className="grid grid-cols-1 gap-2">
                          {humanHelp.useCases.map((usecase, idx) => (
                            <div key={idx} className="p-3 bg-[var(--color-bg-primary)] rounded-xl border border-[var(--color-border-dim)] flex items-center gap-2.5">
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                              <span className="text-[11px] text-[var(--color-text-secondary)] font-medium">{usecase}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Capabilities summary list */}
                      <div className="space-y-2">
                        <span className="text-[10px] uppercase font-black text-[var(--color-text-secondary)] block">Core Capabilities & Benefits</span>
                        <ul className="space-y-1.5 pl-1">
                          {installingAgent.capabilities.map((cap, idx) => (
                            <li key={idx} className="text-xs text-[var(--color-text-secondary)] flex items-start gap-2 leading-relaxed">
                              <span className="text-blue-500 font-bold shrink-0 mt-0.5">•</span>
                              <span>{cap}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Compatibilities & Setup expectations */}
                      <div className="grid grid-cols-2 gap-4 pt-2">
                        <div className="p-3.5 bg-[var(--color-bg-primary)] rounded-xl border border-[var(--color-border-dim)] space-y-1">
                          <span className="text-[9px] uppercase font-bold text-[var(--color-text-tertiary)] block">Compatible Platforms</span>
                          <div className="text-[10.5px] font-bold text-[var(--color-text-primary)]">
                            {humanHelp.platforms.join(', ')}
                          </div>
                        </div>
                        <div className="p-3.5 bg-[var(--color-bg-primary)] rounded-xl border border-[var(--color-border-dim)] space-y-1">
                          <span className="text-[9px] uppercase font-bold text-[var(--color-text-tertiary)] block">Setup Expectation</span>
                          <div className="text-[10.5px] font-bold text-blue-500">
                            {humanHelp.expectation}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 2: BASIC CONFIGURATION */}
                {wizardStep === 2 && (
                  <div className="space-y-5">
                    <div className="p-4 bg-blue-500/5 rounded-2xl border border-blue-500/10 space-y-1">
                      <h4 className="text-[11px] font-bold uppercase text-[var(--color-text-primary)] flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-blue-500" />
                        Configure Business Decision Rules
                      </h4>
                      <p className="text-[10px] text-[var(--color-text-secondary)] leading-relaxed">
                        Specify business preferences. Infrastructure orchestration boundaries are handled automatically.
                      </p>
                    </div>

                    <div className="space-y-4 pt-1">
                      {/* Control priority / sensitivity */}
                      <div className="p-4 bg-[var(--color-bg-primary)] rounded-2xl border border-[var(--color-border-dim)] space-y-3">
                        <div className="flex justify-between items-center">
                          <div>
                            <h5 className="font-bold text-[11px] uppercase text-[var(--color-text-primary)]">Cognitive Adoption Threshold</h5>
                            <p className="text-[9.5px] text-[var(--color-text-tertiary)]">Set accuracy confidence level matching your compliance threshold</p>
                          </div>
                          <span className="font-mono text-xs font-black text-blue-500">85% precision focus</span>
                        </div>
                        <input 
                          type="range" 
                          min="50" 
                          max="100" 
                          defaultValue="85"
                          className="w-full h-1 rounded-lg bg-[var(--color-border-dim)] cursor-pointer"
                        />
                      </div>

                      {/* Decision priority style */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] uppercase font-black text-[var(--color-text-secondary)] block">Decision Response Style</label>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            onClick={() => setWizardConfig(prev => ({ ...prev, accuracyFocus: 'high_accuracy' }))}
                            className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                              wizardConfig.accuracyFocus === 'high_accuracy'
                                ? 'border-blue-500 bg-blue-500/5'
                                : 'border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] hover:border-[var(--color-border-strong)]'
                            }`}
                          >
                            <h5 className="text-[11px] font-bold text-[var(--color-text-primary)]">High Precision Focus</h5>
                            <span className="text-[9.5px] text-[var(--color-text-tertiary)] block mt-0.5 leading-relaxed">Comprehensive logical inspection. Ideal for compliance and high consequence operations.</span>
                          </button>
                          <button
                            onClick={() => setWizardConfig(prev => ({ ...prev, accuracyFocus: 'low_latency' }))}
                            className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                              wizardConfig.accuracyFocus === 'low_latency'
                                ? 'border-blue-500 bg-blue-500/5'
                                : 'border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] hover:border-[var(--color-border-strong)]'
                            }`}
                          >
                            <h5 className="text-[11px] font-bold text-[var(--color-text-primary)]">Fast Response Priority</h5>
                            <span className="text-[9.5px] text-[var(--color-text-tertiary)] block mt-0.5 leading-relaxed">Rapid sub-second responses. Perfect for real-time engagement and active chat channels.</span>
                          </button>
                        </div>
                      </div>

                      {/* Simple Token Cap Limit Slider/Picklist */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] uppercase font-black text-[var(--color-text-secondary)] block">Monthly Budget Cap Limit</label>
                        <select
                          value={wizardConfig.monthlyBudgetCap}
                          onChange={(e) => setWizardConfig(prev => ({ ...prev, monthlyBudgetCap: e.target.value }))}
                          className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[var(--color-text-primary)] p-2.5 rounded-xl text-xs outline-hidden cursor-pointer shadow-xs font-medium"
                        >
                          <option value="£20 limit (approx 1M tokens)">Starter Protection (£20/month limit, approx 1M active tokens)</option>
                          <option value="£100 limit (approx 5M tokens)">Standard Protected (£100/month limit, approx 5M active tokens)</option>
                          <option value="£500 limit (approx 25M tokens)">Scalable Business (£500/month limit, approx 25M active tokens)</option>
                          <option value="unlimited">Fully Continuous (No token cap bounds)</option>
                        </select>
                      </div>

                      {/* Alerting channel */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] uppercase font-black text-[var(--color-text-secondary)] block">Target Alert & Notification Dest</label>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { id: 'slack_webhook', label: 'Slack Alerts Channel' },
                            { id: 'email_digest', label: 'Daily Email Digest' },
                            { id: 'webhook_dispatch', label: 'REST Webhook Logs' }
                          ].map((choice) => (
                            <button
                              key={choice.id}
                              onClick={() => setWizardConfig(prev => ({ ...prev, notificationChannel: choice.id }))}
                              className={`p-2 py-2.5 rounded-xl text-center text-xs border font-bold cursor-pointer transition-all truncate ${
                                wizardConfig.notificationChannel === choice.id
                                  ? 'border-blue-500 bg-blue-500/5 text-blue-500 shadow-xs'
                                  : 'border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] hover:border-[var(--color-border-strong)] text-[var(--color-text-secondary)]'
                              }`}
                            >
                              {choice.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 3: CONNECT EXISTING APP */}
                {wizardStep === 3 && (
                  <div className="space-y-5">
                    <div className="p-4 bg-blue-500/5 rounded-2xl border border-blue-500/10 space-y-1">
                      <h4 className="text-[11px] font-bold uppercase text-[var(--color-text-primary)] flex items-center gap-1.5 font-sans">
                        <Link className="w-4 h-4 text-blue-500" />
                        Connect Target External Workspace
                      </h4>
                      <p className="text-[10px] text-[var(--color-text-secondary)] leading-relaxed font-sans">
                        Where will this skill fetch or publish its data queries? Specify details.
                      </p>
                    </div>

                    {/* Target Framework selection */}
                    <div className="space-y-2">
                      <span className="text-[10px] uppercase font-black text-[var(--color-text-secondary)] block">Select Connection Target</span>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {[
                          { id: 'react_web', label: 'React Web App', icon: Code },
                          { id: 'website', label: 'HTML Custom Website', icon: Laptop },
                          { id: 'flutter_native', label: 'Mobile Native App', icon: Smartphone },
                          { id: 'saas_platform', label: 'SaaS / Integrations', icon: Database }
                        ].map((platform) => (
                          <button
                            key={platform.id}
                            onClick={() => setWizardConfig(prev => ({ ...prev, targetPlatform: platform.id }))}
                            className={`p-3 rounded-2xl border text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                              wizardConfig.targetPlatform === platform.id
                                ? 'border-blue-500 bg-blue-500/5 text-blue-500 shadow-xs'
                                : 'border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] hover:border-[var(--color-border-strong)] text-[var(--color-text-secondary)]'
                            }`}
                          >
                            {React.createElement(platform.icon, { className: 'w-5 h-5' })}
                            <span className="text-[10px] font-bold uppercase tracking-wide truncate max-w-full">{platform.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Connection Methods Foundation visual selectors */}
                    <div className="space-y-2.5">
                      <span className="text-[10px] uppercase font-black text-[var(--color-text-secondary)] block">Preferred Connection Method</span>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="p-3 bg-[var(--color-bg-primary)] border border-blue-500/20 rounded-xl space-y-1">
                          <h5 className="text-[10.5px] font-bold text-[var(--color-text-primary)] flex items-center gap-1">
                            <Code className="w-3.5 h-3.5 text-blue-500" /> Connect via SDK
                          </h5>
                          <p className="text-[9px] text-[var(--color-text-tertiary)] font-medium">Import simple components in your codebase index.</p>
                        </div>
                        <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl space-y-1">
                          <h5 className="text-[10.5px] font-bold text-[var(--color-text-primary)] flex items-center gap-1">
                            <Key className="w-3.5 h-3.5 text-blue-500" /> Connect via API
                          </h5>
                          <p className="text-[9px] text-[var(--color-text-tertiary)] font-medium">Use standard POST requests to transmit raw information.</p>
                        </div>
                        <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl space-y-1">
                          <h5 className="text-[10.5px] font-bold text-[var(--color-text-primary)] flex items-center gap-1">
                            <Laptop className="w-3.5 h-3.5 text-blue-500" /> Embed Widget
                          </h5>
                          <p className="text-[9px] text-[var(--color-text-tertiary)] font-medium">Add a floating assistant box using simple copy-paste script tags.</p>
                        </div>
                        <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl space-y-1">
                          <h5 className="text-[10.5px] font-bold text-[var(--color-text-primary)] flex items-center gap-1">
                            <Server className="w-3.5 h-3.5 text-blue-500" /> SaaS Connect Integrator
                          </h5>
                          <p className="text-[9px] text-[var(--color-text-tertiary)] font-medium">Authorize automated lead streams from CRM products.</p>
                        </div>
                      </div>
                    </div>

                    {/* Form inputs detailing custom paths */}
                    <div className="space-y-3.5 pt-2">
                      {wizardConfig.targetPlatform === 'saas_platform' ? (
                        <>
                          <div className="space-y-1.5">
                            <label className="text-[10px] uppercase font-black text-[var(--color-text-secondary)] block">Target Integrator System</label>
                            <select className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[var(--color-text-primary)] p-2 rounded-lg text-xs outline-hidden cursor-pointer font-semibold">
                              <option value="quickbooks">Connect QuickBooks Ledger (Direct Financial reconciliator)</option>
                              <option value="hubspot">Authorise HubSpot leads stream (Sales icebreaker generation)</option>
                              <option value="zendesk">Route Zendesk Customer Service disputes</option>
                              <option value="salesforce">Link Salesforce client CRM files</option>
                            </select>
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] uppercase font-black text-[var(--color-text-secondary)] block">Workspace Host or Client Domain</label>
                            <input 
                              type="text" 
                              placeholder="e.g. companyname.quickbooks.com"
                              className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[var(--color-text-primary)] p-2 rounded-lg text-xs outline-hidden font-mono"
                            />
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="space-y-1.5">
                            <label className="text-[10px] uppercase font-black text-[var(--color-text-secondary)] block">Your Application URL / Website Host</label>
                            <input 
                              type="text" 
                              value={wizardConfig.connectedAppUrl}
                              onChange={(e) => setWizardConfig(prev => ({ ...prev, connectedAppUrl: e.target.value }))}
                              placeholder="e.g. https://dashboard.mycompany.io"
                              className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[var(--color-text-primary)] p-2.5 rounded-xl text-xs outline-hidden font-mono"
                            />
                            <p className="text-[9px] text-[var(--color-text-tertiary)]">Secures communications: Only requests dispatched from this root domain will be authorized by EDYA APIs.</p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* STEP 4: ACTIVATE SKILL */}
                {wizardStep === 4 && (
                  <div className="space-y-4">
                    <div className="p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/10 flex items-start gap-3 animate-fade-in">
                      <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-[11px] font-bold uppercase text-[var(--color-text-primary)]">
                          EDYA Connections Authorised & Ready
                        </h4>
                        <p className="text-[10.5px] text-[var(--color-text-secondary)] leading-relaxed">
                          Credentials compiled for <strong className="font-semibold text-blue-500">{wizardConfig.connectedAppUrl || 'Selected SaaS Interface'}</strong>. Run simulation to verify.
                        </p>
                      </div>
                    </div>

                    {/* Credentials / Copy block and SDK parameters */}
                    <div className="space-y-2">
                      <span className="text-[10px] uppercase font-black text-[var(--color-text-secondary)] block">Direct Integration Token Key</span>
                      <div className="p-3 bg-[var(--color-bg-primary)] rounded-xl border border-[var(--color-border-dim)] flex items-center justify-between gap-4 font-mono select-none">
                        <div className="truncate text-xs">
                          <span className="text-blue-400">AUTHORIZATION_KEY = </span>
                          <span className="text-[var(--color-text-secondary)] select-all">{`edya_live_tok_${installingAgent.id}_82af9d9a1`}</span>
                        </div>
                        <button 
                          onClick={() => triggerCopyText(`edya_live_tok_${installingAgent.id}_82af9d9a1`, 'Direct Integration Token')}
                          className="p-1 px-2.5 bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg text-[9px] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-all cursor-pointer inline-flex items-center gap-1"
                        >
                          <Clipboard className="w-3.5 h-3.5" />
                          Copy Token
                        </button>
                      </div>
                    </div>

                    {/* Interactive sandbox playground simulator */}
                    <div className="p-5 p-y-4 bg-[var(--color-bg-primary)] rounded-2xl border border-[var(--color-border-strong)] space-y-3.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-blue-500">
                          <Activity className="w-4 h-4" />
                          <h5 className="text-[10.5px] font-bold uppercase tracking-wider">Interactive Target Sandbox Simulator</h5>
                        </div>
                        <span className="text-[8px] font-mono uppercase bg-blue-500/10 text-blue-500 px-1.5 rounded">Mock Environment</span>
                      </div>

                      <p className="text-[9.5px] text-[var(--color-text-secondary)] leading-normal font-sans">
                        Submit a test query below to verify active capability reasoning responses:
                      </p>

                      <div className="flex gap-2">
                        <input 
                          type="text"
                          value={sandboxQuery}
                          onChange={(e) => setSandboxQuery(e.target.value)}
                          placeholder="Type simulated transaction or query payload details..."
                          className="flex-1 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[var(--color-text-primary)] p-2 rounded-lg text-xs outline-hidden font-sans"
                        />
                        <button
                          onClick={startSimulationRun}
                          disabled={isSimulating}
                          className="px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white font-extrabold uppercase text-[10px] tracking-wider rounded-lg flex items-center gap-1 cursor-pointer transition-all active:scale-95 disabled:opacity-50"
                        >
                          {isSimulating ? 'Processing...' : 'Simulate API Call'}
                          <Play className="w-3 h-3 text-white" />
                        </button>
                      </div>

                      {/* Console simulation boxes */}
                      {sandboxLogs.length > 0 && (
                        <div className="bg-black/95 p-3.5 rounded-xl border border-neutral-850 font-mono text-[9px] space-y-1.5 max-h-[160px] overflow-y-auto">
                          {sandboxLogs.map((log, idx) => (
                            <div 
                              key={idx} 
                              className={`${
                                log.type === 'success' ? 'text-emerald-400' :
                                log.type === 'warning' ? 'text-amber-400' : 'text-neutral-400'
                              }`}
                            >
                              {log.text}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

              </div>

              {/* Modal Footer control triggers */}
              <div className="p-6 bg-[var(--color-bg-primary)] border-t border-[var(--color-border-dim)] flex items-center justify-between gap-3 select-none">
                
                <button 
                  onClick={() => {
                    if (wizardStep === 1) {
                      setInstallingAgent(null);
                    } else {
                      setWizardStep(prev => (prev - 1) as any);
                    }
                  }}
                  className="px-4 py-2 border border-[var(--color-border-strong)] hover:bg-[var(--color-bg-secondary)] rounded-xl text-xs font-bold text-[var(--color-text-secondary)] transition-all cursor-pointer"
                >
                  {wizardStep === 1 ? 'Cancel setup' : 'Previous Step'}
                </button>

                <div className="flex items-center gap-2">
                  {wizardStep < 4 ? (
                    <button 
                      onClick={() => setWizardStep(prev => (prev + 1) as any)}
                      className="px-5 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer flex items-center gap-1 font-semibold"
                    >
                      Continue
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button 
                      onClick={finalizePublicSetup}
                      className="px-5 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer flex items-center gap-1.5 uppercase tracking-wide"
                    >
                      <Check className="w-4 h-4" />
                      Activate Skill
                    </button>
                  )}
                </div>

              </div>

            </div>
          </div>
        );
      })()}

      {showCreationWizard && (
        <AgentCreationFlow
          currentUser={currentUser}
          onClose={() => setShowCreationWizard(false)}
          onSave={(newAgentData) => {
            const added = skillStudioService.createSkill(newAgentData);
            setAgentsList(skillStudioService.getAllSkills());
            setShowCreationWizard(false);
            showToast(`Created draft skill ${added.name}. Ready for sandbox testing.`, 'success');
          }}
        />
      )}

      {testingAgent && (
        <SandboxVerificationConsole
          agent={testingAgent}
          onClose={() => setTestingAgent(null)}
          onUpdate={(updated) => {
            setAgentsList(skillStudioService.getAllSkills());
          }}
        />
      )}

    </div>
  );
};

const showToast = (message: string, type: 'info' | 'error' | 'success') => {
  const event = new CustomEvent('edya-toast', { detail: { message, type } });
  window.dispatchEvent(event);
};
