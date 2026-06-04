import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  MoreVertical, 
  Mail, 
  Clock, 
  ShieldCheck, 
  ShieldAlert,
  Edit2,
  Trash2,
  Eye,
  Settings,
  UserCheck,
  UserX,
  History,
  Activity,
  Layers,
  Zap,
  Cpu,
  Key,
  HelpCircle,
  UserPlus,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Play,
  RefreshCw,
  BarChart2,
  Shield,
  ArrowRight,
  Check,
  Send,
  Globe,
  Database,
  Terminal,
  FileText,
  Fingerprint,
  Lock,
  Copy
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { User, UserRole } from '../types';
import Modal from '../components/Modal';
import { EdyaLogo } from '../components/EdyaLogo';
import { motion, AnimatePresence } from 'motion/react';

// Interfaces for Public onboarding metadata, requests, and limits
interface PublicAccessRequest {
  id: string;
  name: string;
  email: string;
  company: string;
  useCase: string;
  intendedWorkload: string;
  region: string;
  betaInterest: 'Free Public' | 'Beta Tester' | 'Infrastructure Tester' | 'Enterprise Beta';
  referralCode?: string;
  notes?: string;
  status: 'Pending' | 'Approved' | 'Waitlisted' | 'Rejected';
  requestedAt: string;
  avatarSeed?: string;
}

interface BetaCohort {
  id: string;
  name: string;
  description: string;
  rolloutGroup: string;
  status: 'Active' | 'Staged' | 'Scheduled' | 'Open Enrollment';
  usersCount: number;
  wavePriority: number;
}

interface TierQuota {
  tierName: string;
  concurrentTaskLimit: number;
  dailyTokenQuota: number;
  gpuWorkersPercent: number;
  allowedModels: string[];
  egressRestriction: string;
}

export const PublicUsersSection = ({ currentUser }: { currentUser: User }) => {
  // Navigation
  const [activeSubTab, setActiveSubTab] = useState<'directory' | 'queue' | 'cohorts' | 'limits' | 'sandbox' | 'onboarding_preview'>('directory');

  // Directory state
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'suspended'>('all');

  // Stateful lists with localStorage persistent fallback
  const [accessRequests, setAccessRequests] = useState<PublicAccessRequest[]>([]);
  const [cohorts, setCohorts] = useState<BetaCohort[]>([]);
  const [quotas, setQuotas] = useState<TierQuota[]>([]);
  const [simAuditLogs, setSimAuditLogs] = useState<string[]>([]);

  // Modal / Detail States
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<PublicAccessRequest | null>(null);
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false);
  
  // Simulated Onboarding Preview State
  const [previewUserContext, setPreviewUserContext] = useState<any>({
    name: 'Elena Rostova',
    email: 'elena.r@novasystems.io',
    company: 'Nova Systems',
    status: 'Waitlisted',
    betaTier: 'Beta Tester',
    mfaStep: 1,
    mfaCompleted: false,
    referredBy: 'BETA-NOVA-99',
    position: 242,
    inviteExpired: false
  });

  // Load Seed / Persistent Data on Mount
  useEffect(() => {
    fetchUsers();
    initializeEnterpriseData();
  }, []);

  const initializeEnterpriseData = () => {
    // 1. Load or Set Public Sign-up Requests
    const savedRequests = localStorage.getItem('edya_public_requests');
    if (savedRequests) {
      setAccessRequests(JSON.parse(savedRequests));
    } else {
      const seedRequests: PublicAccessRequest[] = [
        {
          id: 'req-01',
          name: 'Elena Rostova',
          email: 'elena.r@novasystems.io',
          company: 'Nova Systems',
          useCase: 'Microservices & Workflow Automation',
          intendedWorkload: 'Up to 250 requests daily',
          region: 'EU-West (Frankfurt)',
          betaInterest: 'Beta Tester',
          referralCode: 'BETA-NOVA-99',
          notes: 'Looking to move standard LLM scripts into secure sandboxed local agents.',
          status: 'Waitlisted',
          requestedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          avatarSeed: 'ER'
        },
        {
          id: 'req-02',
          name: 'Marcus Chen',
          email: 'marcus.chen@gpugrid.net',
          company: 'GPU Grid Operations',
          useCase: 'Distributed AI Compute Schedulers',
          intendedWorkload: 'High throughput pipeline orchestration',
          region: 'US-West (Oregon)',
          betaInterest: 'Infrastructure Tester',
          referralCode: 'INFRA-GRID-72',
          notes: 'Testing hybrid local GPU scheduling and container isolation profiles.',
          status: 'Pending',
          requestedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
          avatarSeed: 'MC'
        },
        {
          id: 'req-03',
          name: 'Aisha Mwangi',
          email: 'aisha@devstack.africa',
          company: 'DevStack Labs',
          useCase: 'Educational agent development sandbox',
          intendedWorkload: 'Light experimental workspaces',
          region: 'AF-South (Cape Town)',
          betaInterest: 'Free Public',
          referralCode: '',
          notes: 'Hoping to test UI generation capabilities in local African dev hubs.',
          status: 'Pending',
          requestedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          avatarSeed: 'AM'
        },
        {
          id: 'req-04',
          name: 'Gavin Sterling',
          email: 'gavin.s@northcapital.ca',
          company: 'North Capital',
          useCase: 'SLA Compliant Audits',
          intendedWorkload: 'Enterprise database analysis and workspace mapping',
          region: 'US-East (N. Virginia)',
          betaInterest: 'Enterprise Beta',
          referralCode: 'VIP-NORTH-CA',
          notes: 'Evaluating compliance and dual-signoff policies.',
          status: 'Approved',
          requestedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          avatarSeed: 'GS'
        }
      ];
      setAccessRequests(seedRequests);
      localStorage.setItem('edya_public_requests', JSON.stringify(seedRequests));
    }

    // 2. Load or Set Beta Rollout Cohorts
    const savedCohorts = localStorage.getItem('edya_public_cohorts');
    if (savedCohorts) {
      setCohorts(JSON.parse(savedCohorts));
    } else {
      const seedCohorts: BetaCohort[] = [
        { id: 'co-01', name: 'Early Access Wave A', description: 'Early signups and selected corporate testers', rolloutGroup: 'Early Access', status: 'Active', usersCount: 14, wavePriority: 10 },
        { id: 'co-02', name: 'Infrastructure Testers', description: 'Self-hosted testing, GPU performance benchmarking', rolloutGroup: 'Infrastructure Testers', status: 'Active', usersCount: 8, wavePriority: 8 },
        { id: 'co-03', name: 'Self-Hosted Beta', description: 'On-premise deployment nodes and Docker isolation', rolloutGroup: 'Self-Hosted Beta', status: 'Staged', usersCount: 0, wavePriority: 5 },
        { id: 'co-04', name: 'Enterprise Beta Waitlist', description: 'Organisations evaluating high volume SLA lanes', rolloutGroup: 'Enterprise Beta', status: 'Scheduled', usersCount: 0, wavePriority: 9 },
        { id: 'co-05', name: 'Public Sandbox Pool', description: 'Open enrollment for students and individual developers', rolloutGroup: 'Public Sandbox', status: 'Open Enrollment', usersCount: 32, wavePriority: 2 }
      ];
      setCohorts(seedCohorts);
      localStorage.setItem('edya_public_cohorts', JSON.stringify(seedCohorts));
    }

    // 3. Load or Set Tier Quotas
    const savedQuotas = localStorage.getItem('edya_public_quotas_v2');
    if (savedQuotas) {
      setQuotas(JSON.parse(savedQuotas));
    } else {
      const seedQuotas: TierQuota[] = [
        { tierName: 'Free Public', concurrentTaskLimit: 2, dailyTokenQuota: 150000, gpuWorkersPercent: 5, allowedModels: ['Llama-3.1 8B'], egressRestriction: 'Read-only Fetch URLs' },
        { tierName: 'Beta Tester', concurrentTaskLimit: 5, dailyTokenQuota: 500000, gpuWorkersPercent: 15, allowedModels: ['Llama-3.1 8B', 'Llama-3.1 70B'], egressRestriction: 'Secured Code Sandbox API' },
        { tierName: 'Infrastructure Tester', concurrentTaskLimit: 12, dailyTokenQuota: 1500000, gpuWorkersPercent: 30, allowedModels: ['Llama-3.1 8B', 'Llama-3.1 70B', 'DeepSeek-V3'], egressRestriction: 'Fully Isolated Hybrid Node Tunnel' },
        { tierName: 'Enterprise Beta', concurrentTaskLimit: 30, dailyTokenQuota: 5000000, gpuWorkersPercent: 50, allowedModels: ['Full Suite (Llama, Mistral, Qwen, DeepSeek)'], egressRestriction: 'Dual Sign-off TLS Vault Egress' }
      ];
      setQuotas(seedQuotas);
      localStorage.setItem('edya_public_quotas_v2', JSON.stringify(seedQuotas));
    }

    // 4. Initialize Sandbox Isolation Telemetry Logs
    setSimAuditLogs([
      `[${new Date().toLocaleTimeString()}] ✓ Sandbox Boundary Enforced on Public-Lane-Alpha`,
      `[${new Date().toLocaleTimeString()}] System restricted user email_verifier_hook to standard sandboxed API boundaries`,
      `[${new Date().toLocaleTimeString()}] ✓ Auto-Rate limit scan: 0 active users exceeding concurrency bounds`,
      `[${new Date().toLocaleTimeString()}] Blocked attempted secret_vault reads from public authentication token #pub_8172`
    ]);
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      // Fetch public users from Profiles
      const { data: profiles, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'public_user')
        .order('created_at', { ascending: false });

      if (profileError) throw profileError;

      // Fetch projects to list asset count
      const { data: projects, error: projectError } = await supabase
        .from('projects')
        .select('ownerId');

      if (projectError) throw projectError;

      const projectCounts = (projects || []).reduce((acc: any, p: any) => {
        acc[p.ownerId] = (acc[p.ownerId] || 0) + 1;
        return acc;
      }, {});

      // Enrich profiles with metadata
      const enrichedUsers = (profiles || []).map((u, index) => {
        const metadataSeed = [
          { company: 'Acme Space', useCase: 'Web Scraper Testing', betaTier: 'Free Public', region: 'us-east-1', infrastructureType: 'Cloud Staged', selfHostedOrCloudUsage: 'Cloud', mfaCompleted: true, invitedAt: u.created_at, approvedAt: u.created_at },
          { company: 'Altis Bio', useCase: 'Research Query Bot', betaTier: 'Beta Tester', region: 'us-west-2', infrastructureType: 'Cloud Staged', selfHostedOrCloudUsage: 'Cloud', mfaCompleted: false, invitedAt: u.created_at, approvedAt: u.created_at },
          { company: 'Nirvana Tech', useCase: 'GPU Automation Engine', betaTier: 'Infrastructure Tester', region: 'eu-west-1', infrastructureType: 'Hybrid Testbed', selfHostedOrCloudUsage: 'Self-Hosted Hybrid', mfaCompleted: true, invitedAt: u.created_at, approvedAt: u.created_at }
        ];
        const meta = metadataSeed[index % metadataSeed.length];
        return {
          ...u,
          project_count: projectCounts[u.id] || 0,
          company: u.company || meta.company,
          useCase: u.useCase || meta.useCase,
          betaTier: u.betaTier || meta.betaTier,
          region: u.region || meta.region,
          infrastructureType: u.infrastructureType || meta.infrastructureType,
          selfHostedOrCloudUsage: u.selfHostedOrCloudUsage || meta.selfHostedOrCloudUsage,
          mfaCompleted: u.mfaCompleted !== undefined ? u.mfaCompleted : meta.mfaCompleted,
          invitedAt: u.invitedAt || meta.invitedAt,
          approvedAt: u.approvedAt || meta.approvedAt,
          onboardingCompleted: true
        };
      });

      setUsers(enrichedUsers);
    } catch (err) {
      console.error('Error fetching public users:', err);
      // Fallback in case Profiles sync issue
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (userId: string, isRevoked: boolean) => {
    try {
      const { error } = await (supabase.from('profiles') as any).update({ revoked: isRevoked }).eq('id', userId);
      if (error) throw error;
      fetchUsers();
    } catch (err) {
      console.error('Error changing user privilege state:', err);
    }
  };

  // Process access requests
  const updateRequestStatus = (requestId: string, nextStatus: 'Pending' | 'Approved' | 'Waitlisted' | 'Rejected') => {
    const updated = accessRequests.map(r => r.id === requestId ? { ...r, status: nextStatus } : r);
    setAccessRequests(updated);
    localStorage.setItem('edya_public_requests', JSON.stringify(updated));

    // Append to telemetry logs for action trace
    const req = accessRequests.find(r => r.id === requestId);
    if (req) {
      setSimAuditLogs(prev => [
        `[${new Date().toLocaleTimeString()}] Administrative status update: Request "${req.name}" set to ${nextStatus}`,
        ...prev
      ]);
    }
  };

  // Convert a Waitlisted/Pending request into an Active User (Mocked or Supabase Profile)
  const approveRequestAndProvision = async (request: PublicAccessRequest, assignedTier: string, assignedLane: string) => {
    // 1. Mark request as Approved
    updateRequestStatus(request.id, 'Approved');

    // 2. Provision new Public User and append to standard profiles
    const newProviderUser = {
      id: `usr_${Math.floor(Math.random() * 10000)}`,
      email: request.email,
      full_name: request.name,
      company: request.company,
      useCase: request.useCase,
      betaTier: assignedTier,
      region: request.region,
      infrastructureType: assignedLane,
      selfHostedOrCloudUsage: assignedTier === 'Infrastructure Tester' ? 'Self-Hosted Hybrid' : 'Cloud Staged',
      mfaCompleted: false,
      revoked: false,
      created_at: new Date().toISOString(),
      project_count: 0,
      onboardingCompleted: false
    };

    setUsers(prev => [newProviderUser, ...prev]);

    setSimAuditLogs(prev => [
      `[${new Date().toLocaleTimeString()}] Access Approved: Handshake token dispatched via webhook for ${request.email}`,
      `[${new Date().toLocaleTimeString()}] Provisioned sandboxed worker lane "${assignedLane}" for client ${request.company}`,
      ...prev
    ]);

    setIsApproveModalOpen(false);
    setSelectedRequest(null);
  };

  // Trigger Wave Promotion
  const triggerStagedWavePromotion = (cohortId: string) => {
    const targetCohort = cohorts.find(c => c.id === cohortId);
    if (!targetCohort) return;

    // Promote all Pending/Waitlisted requests associated with this betaInterest type
    const promotedEmails: string[] = [];
    const updatedRequests = accessRequests.map(req => {
      const matchesCohort = 
        (targetCohort.rolloutGroup === 'Early Access' && req.betaInterest === 'Free Public') ||
        (targetCohort.rolloutGroup === 'Infrastructure Testers' && req.betaInterest === 'Infrastructure Tester') ||
        (targetCohort.rolloutGroup === 'Enterprise Beta' && req.betaInterest === 'Enterprise Beta') ||
        (targetCohort.rolloutGroup === 'Beta Tester' && req.betaInterest === 'Beta Tester');

      if (matchesCohort && (req.status === 'Pending' || req.status === 'Waitlisted')) {
        promotedEmails.push(req.email);
        return { ...req, status: 'Approved' as const };
      }
      return req;
    });

    setAccessRequests(updatedRequests);
    localStorage.setItem('edya_public_requests', JSON.stringify(updatedRequests));

    // Update Cohort active accounts
    const updatedCohorts = cohorts.map(c => 
      c.id === cohortId ? { ...c, status: 'Active' as const, usersCount: c.usersCount + promotedEmails.length } : c
    );
    setCohorts(updatedCohorts);
    localStorage.setItem('edya_public_cohorts', JSON.stringify(updatedCohorts));

    setSimAuditLogs(prev => [
      `[${new Date().toLocaleTimeString()}] 🚀 Cohort wave trigger executed successfully: ${targetCohort.name}`,
      `[${new Date().toLocaleTimeString()}] Staged auto-approval dispatch: Promoted ${promotedEmails.length} waitlisted applications (${promotedEmails.join(', ')})`,
      ...prev
    ]);
  };

  // Handle rate limit updates
  const handleQuotaChange = (index: number, key: keyof TierQuota, value: any) => {
    const updated = [...quotas];
    updated[index] = { ...updated[index], [key]: value };
    setQuotas(updated);
    localStorage.setItem('edya_public_quotas', JSON.stringify(updated));
  };

  // Filter existing users
  const filteredUsers = users.filter(u => {
    const matchesSearch = 
      (u.email || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
      (u.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.company || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === 'all') return matchesSearch;
    if (filterStatus === 'active') return matchesSearch && !u.revoked;
    if (filterStatus === 'suspended') return matchesSearch && u.revoked;
    return matchesSearch;
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      {/* Platform Level Operational Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="statcard">
          <p className="statlbl">Waitlisted Queue</p>
          <p className="statval text-amber-500">{accessRequests.filter(r => r.status === 'Waitlisted' || r.status === 'Pending').length}</p>
          <p className="statsub">PENDING REVIEW</p>
        </div>
        <div className="statcard">
          <p className="statlbl">Active Public Nodes</p>
          <p className="statval text-blue-600">{users.filter(u => !u.revoked).length}</p>
          <p className="statsub">VERIFIED RUNTIMES</p>
        </div>
        <div className="statcard">
          <p className="statlbl">Beta Cohorts</p>
          <p className="statval">{cohorts.length}</p>
          <p className="statsub font-mono">STAGED ROLLOUT GROUPS</p>
        </div>
        <div className="statcard">
          <p className="statlbl">MFA Setup Ratio</p>
          <p className="statval text-blue-500">
            {users.length > 0 
              ? `${Math.round((users.filter(u => u.mfaCompleted).length / users.length) * 100)}%` 
              : '100%'}
          </p>
          <p className="statsub">IDENTITY COMPLIANCE</p>
        </div>
      </div>

      {/* Internal Sub Navigation for Public Governance */}
      <div className="flex border-b border-[var(--color-border-dim)] gap-6 overflow-x-auto no-scrollbar">
        {[
          { id: 'directory', label: 'Nodes Directory', icon: Users },
          { id: 'queue', label: 'Approval Queue', icon: UserPlus, badge: accessRequests.filter(r => r.status === 'Pending').length },
          { id: 'cohorts', label: 'Beta Cohorts', icon: Layers },
          { id: 'limits', label: 'Quota Governance', icon: Cpu },
          { id: 'sandbox', label: 'Runtime Isolation Logs', icon: Terminal },
          { id: 'onboarding_preview', label: 'Onboarding Playground', icon: Sparkles }
        ].map(subTab => {
          const Icon = subTab.icon;
          return (
            <button
              key={subTab.id}
              onClick={() => setActiveSubTab(subTab.id as any)}
              className={`flex items-center gap-2 pb-3.5 text-xs font-black uppercase tracking-wider border-b-2 transition-all relative ${activeSubTab === subTab.id ? 'border-[var(--color-accent)] text-[var(--color-text-primary)]' : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'}`}
            >
              <Icon className="w-4 h-4" />
              {subTab.label}
              {subTab.badge && subTab.badge > 0 ? (
                <span className="ml-1.5 px-2 py-0.5 bg-amber-500 text-white rounded-full text-[9px] font-black tracking-normal leading-none">
                  {subTab.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* RENDER ACTIVE TAB VIEW */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSubTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          
          {/* 1. DIRECTORY SUB-TAB */}
          {activeSubTab === 'directory' && (
            <div className="space-y-6">
              {/* Toolbar */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[var(--color-bg-secondary)] p-4 rounded-xl border border-[var(--color-border-dim)] shadow-sm">
                <div className="flex items-center gap-4 flex-1">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-tertiary)]" />
                    <input 
                      placeholder="Search public directory by name, email or company..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="minput pl-10 h-10 border-none bg-[var(--color-bg-primary)] shadow-sm text-xs"
                    />
                  </div>
                  
                  <div className="flex items-center bg-[var(--color-bg-primary)] p-0.5 rounded-lg border border-[var(--color-border-dim)]">
                    <button 
                      onClick={() => setFilterStatus('all')}
                      className={`px-3 py-1.5 rounded text-[9px] font-black uppercase tracking-widest transition-all ${filterStatus === 'all' ? 'bg-[var(--color-accent)] text-white' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'}`}
                    >
                      All
                    </button>
                    <button 
                      onClick={() => setFilterStatus('active')}
                      className={`px-3 py-1.5 rounded text-[9px] font-black uppercase tracking-widest transition-all ${filterStatus === 'active' ? 'bg-[var(--color-accent)] text-white' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'}`}
                    >
                      Active
                    </button>
                    <button 
                      onClick={() => setFilterStatus('suspended')}
                      className={`px-3 py-1.5 rounded text-[9px] font-black uppercase tracking-widest transition-all ${filterStatus === 'suspended' ? 'bg-[var(--color-accent)] text-white' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'}`}
                    >
                      Suspended
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button onClick={fetchUsers} className="action-btn h-10 px-4 bg-[var(--color-bg-primary)] text-xs font-bold uppercase">
                    <RefreshCw className="w-3.5 h-3.5" />
                    Refresh Node State
                  </button>
                </div>
              </div>

              {/* Node Table */}
              <div className="seccard border-[var(--color-border-strong)]">
                <div className="sechd bg-[var(--color-bg-primary)] py-4">
                  <div className="flex items-center gap-3">
                    <Users className="w-4 h-4 text-[var(--color-accent)]" />
                    <h2 className="sectl uppercase tracking-wider text-[11px] font-black text-[var(--color-text-primary)]">Public Identity Registry</h2>
                  </div>
                  <span className="text-[10px] font-mono opacity-50 text-[var(--color-text-tertiary)] bg-[var(--color-bg-secondary)] px-2 py-1 rounded">
                    ENV: SECURED_SANDBOX_ISOLATION_ZONE
                  </span>
                </div>

                <div className="utbl-container max-h-[500px] overflow-y-auto">
                  <table className="utbl">
                    <thead>
                      <tr>
                        <th>Identity Node</th>
                        <th>Beta Tier</th>
                        <th>Enterprise Workload</th>
                        <th>Host Zone</th>
                        <th>Authentication Status</th>
                        <th className="text-right">Governance Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan={6} className="py-24 text-center">
                            <div className="flex flex-col items-center gap-2 opacity-50">
                              <EdyaLogo size={32} animateState="thinking" variant="currentColor" className="text-[var(--color-accent)]" />
                              <span className="text-[10px] font-black uppercase tracking-widest mt-2 text-[var(--color-text-secondary)]">Syncing Identity Directory...</span>
                            </div>
                          </td>
                        </tr>
                      ) : filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-24 text-center opacity-40">
                            <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">No matching accounts found in local sandbox nodes</span>
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map((u) => (
                          <tr key={u.id} className="group hover:bg-[var(--color-bg-secondary)] transition-colors">
                            <td>
                              <div className="flex items-center gap-3">
                                <div className="uav shadow-inner ring-offset-2 flex font-black justify-center items-center bg-slate-200 text-slate-700">
                                  {u.full_name ? u.full_name[0] : (u.email ? u.email[0].toUpperCase() : 'P')}
                                </div>
                                <div className="flex flex-col">
                                  <span className="text-[11px] font-black text-[var(--color-text-primary)] uppercase tracking-wide">{u.full_name || 'Public User'}</span>
                                  <span className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-tighter opacity-70">{u.email}</span>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span className={`role-badge text-[9px] uppercase font-black px-2 py-0.5 rounded border ${u.betaTier === 'Enterprise Beta' ? 'bg-purple-500/10 text-purple-500 border-purple-500/20' : u.betaTier === 'Infrastructure Tester' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' : 'bg-slate-500/10 text-slate-600 border-slate-500/20'}`}>
                                {u.betaTier || 'Free Public'}
                              </span>
                            </td>
                            <td>
                              <div className="flex flex-col text-[10px]">
                                <span className="font-extrabold text-[var(--color-text-secondary)]">{u.company || 'Individual Sandbox'}</span>
                                <span className="text-[8.5px] font-bold text-[var(--color-text-tertiary)] truncate max-w-[160px]">{u.useCase || 'General Exploration'}</span>
                              </div>
                            </td>
                            <td>
                              <div className="flex items-center gap-1.5 font-mono text-[9px] text-[var(--color-text-tertiary)]">
                                <Globe className="w-3.5 h-3.5 opacity-60" />
                                <span className="uppercase">{u.region || 'us-east-1'}</span>
                              </div>
                            </td>
                            <td>
                              <div className="flex flex-col gap-1">
                                <span className={`status-badge text-[9px] font-black fit duration-150 ${u.revoked ? 'suspended bg-red-500/10 text-red-500 border border-red-500/20' : 'active bg-blue-500/10 text-blue-600 border border-blue-500/20'}`}>
                                  {u.revoked ? 'Suspended' : 'Active'}
                                </span>
                                <span className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-tighter">
                                  {u.mfaCompleted ? '✓ MFA Compliant' : '⚠ MFA Pending'}
                                </span>
                              </div>
                            </td>
                            <td className="text-right">
                              <div className="flex items-center justify-end gap-1 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                  onClick={() => {
                                    setSelectedUser(u);
                                    setIsDetailsOpen(true);
                                  }}
                                  className="action-btn text-[9px] font-black uppercase" 
                                  title="View Details"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  Audit Node
                                </button>
                                
                                <button 
                                  onClick={() => {
                                    // Prefill playground with this user's context
                                    setPreviewUserContext({
                                      name: u.full_name || 'Public User',
                                      email: u.email,
                                      company: u.company || 'Individual Sandbox',
                                      status: u.revoked ? 'Suspended' : 'Approved',
                                      betaTier: u.betaTier || 'Free Public',
                                      mfaStep: u.mfaCompleted ? 4 : 2,
                                      mfaCompleted: u.mfaCompleted || false,
                                      referredBy: 'N/A',
                                      position: 0,
                                      inviteExpired: false
                                    });
                                    setActiveSubTab('onboarding_preview');
                                  }}
                                  className="action-btn text-[9px] font-black uppercase text-[var(--color-accent)]" 
                                  title="Simulate Client View"
                                >
                                  <Sparkles className="w-3.5 h-3.5" />
                                  Simulate UX
                                </button>

                                <div className="w-px h-4 bg-[var(--color-border-dim)] mx-1" />
                                
                                {u.revoked ? (
                                  <button 
                                    onClick={() => handleUpdateStatus(u.id, false)}
                                    className="mbtn h-7 px-3 bg-blue-500/10 text-blue-600 border border-blue-500/25 text-[9px] font-black uppercase hover:bg-blue-500/20" 
                                  >
                                    Re-Active
                                  </button>
                                ) : (
                                  <button 
                                    onClick={() => handleUpdateStatus(u.id, true)}
                                    className="mbtn h-7 px-3 bg-red-500/10 text-red-600 border border-red-500/25 text-[9px] font-black uppercase hover:bg-red-500/20" 
                                  >
                                    Lock Pass
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 2. ACCESS REQUESTS & WAITLIST QUEUE */}
          {activeSubTab === 'queue' && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
                <h3 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] mb-1">
                  Controlled Beta Access approvals queue
                </h3>
                <p className="text-[11px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-tight leading-relaxed">
                  Below are the automated public signups and self-registration requests. Admins can approve access, assign them to waitlist waves, reject invalid workloads, or configure explicit sandbox rate limits before provisioning credentials.
                </p>
              </div>

              <div className="seccard border-[var(--color-border-strong)]">
                <div className="sechd bg-[var(--color-bg-primary)] py-4">
                  <div className="flex items-center gap-2">
                    <UserPlus className="w-4 h-4 text-amber-500" />
                    <span className="text-[11px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">Pending Signup Applications</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-black bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded uppercase">
                      Waitlist Queue Active
                    </span>
                  </div>
                </div>

                <div className="utbl-container max-h-[500px] overflow-y-auto">
                  <table className="utbl">
                    <thead>
                      <tr>
                        <th>Applicant</th>
                        <th>Organisation Context</th>
                        <th>Beta Tier Pick</th>
                        <th>Host Region</th>
                        <th>Requested Date</th>
                        <th>Review State</th>
                        <th className="text-right">Resolve Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {accessRequests.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-24 text-center opacity-40">
                            <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Queue is empty</span>
                          </td>
                        </tr>
                      ) : (
                        accessRequests.map((req) => (
                          <tr key={req.id} className="group hover:bg-[var(--color-bg-secondary)] transition-colors">
                            <td>
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-full bg-amber-500/10 text-[10px] font-black text-amber-500 flex items-center justify-center">
                                  {req.avatarSeed || req.name[0]}
                                </div>
                                <div className="flex flex-col">
                                  <span className="text-[10px] font-black text-[var(--color-text-primary)] uppercase tracking-wide">{req.name}</span>
                                  <span className="text-[8.5px] font-bold text-[var(--color-text-tertiary)] uppercase">{req.email}</span>
                                </div>
                              </div>
                            </td>
                            <td>
                              <div className="flex flex-col text-[10px]">
                                <span className="font-extrabold text-[var(--color-text-secondary)]">{req.company}</span>
                                <span className="text-[8px] font-bold text-[var(--color-text-tertiary)] truncate max-w-[150px]">{req.useCase}</span>
                              </div>
                            </td>
                            <td>
                              <span className="role-badge public_user text-[9px] font-black uppercase">
                                {req.betaInterest}
                              </span>
                            </td>
                            <td>
                              <span className="text-[9px] font-mono uppercase text-[var(--color-text-tertiary)]">{req.region}</span>
                            </td>
                            <td>
                              <div className="flex items-center gap-1.5 text-[9px] font-bold text-[var(--color-text-tertiary)]">
                                <Clock className="w-3.5 h-3.5 opacity-60" />
                                <span>{new Date(req.requestedAt).toLocaleDateString()}</span>
                              </div>
                            </td>
                            <td>
                              <span className={`status-badge text-[9px] font-black uppercase ${
                                req.status === 'Approved' ? 'bg-blue-500/10 text-blue-600 border border-blue-500/20' :
                                req.status === 'Waitlisted' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                                req.status === 'Rejected' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                                'bg-slate-500/10 text-slate-500 border border-slate-500/20'
                              }`}>
                                {req.status}
                              </span>
                            </td>
                            <td className="text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => {
                                    // Launch client onboarding simulation loaded with this request
                                    setPreviewUserContext({
                                      name: req.name,
                                      email: req.email,
                                      company: req.company,
                                      status: req.status,
                                      betaTier: req.betaInterest,
                                      mfaStep: req.status === 'Approved' ? 2 : 1,
                                      mfaCompleted: false,
                                      referredBy: req.referralCode || 'None',
                                      position: req.status === 'Waitlisted' ? 242 : 0,
                                      inviteExpired: false
                                    });
                                    setActiveSubTab('onboarding_preview');
                                  }}
                                  className="action-btn text-[9px] font-black uppercase hover:bg-slate-200"
                                  title="Play Onboarding UX"
                                >
                                  <Sparkles className="w-3.5 h-3.5" />
                                  Simulate
                                </button>

                                {req.status !== 'Approved' && (
                                  <button
                                    onClick={() => {
                                      setSelectedRequest(req);
                                      setIsApproveModalOpen(true);
                                    }}
                                    className="mbtn h-7.5 px-3 bg-blue-500/10 text-blue-600 border border-blue-500/25 text-[9px] font-black uppercase hover:bg-blue-500/15"
                                  >
                                    Accept Invite
                                  </button>
                                )}

                                {req.status === 'Pending' && (
                                  <>
                                    <button
                                      onClick={() => updateRequestStatus(req.id, 'Waitlisted')}
                                      className="mbtn h-7.5 px-2 bg-amber-500/5 text-amber-500 border border-amber-500/20 text-[9px] font-black uppercase hover:bg-amber-500/10"
                                    >
                                      Waitlist
                                    </button>
                                    <button
                                      onClick={() => updateRequestStatus(req.id, 'Rejected')}
                                      className="mbtn h-7.5 px-2 bg-red-500/5 text-red-500 border border-red-500/20 text-[9px] font-black uppercase hover:bg-red-500/10"
                                    >
                                      Reject
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 3. BETA COHORTS & ROLLOUT WAVES */}
          {activeSubTab === 'cohorts' && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
                <h3 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] mb-1">
                  Staged Enrollment Waves & Beta Cohorts
                </h3>
                <p className="text-[11px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-tight leading-relaxed">
                  Avoid overloading core computing cluster GPU threads by rolling out access sequentially in staged cohort groups. Admins can trigger onboarding waves to auto-approve eligible requests in bulk or toggle scheduled start dates.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Cohorts Directory */}
                <div className="seccard border-[var(--color-border-strong)]">
                  <div className="sechd bg-[var(--color-bg-primary)]">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">Registered Cohorts List</span>
                    <span className="text-[9px] font-mono text-[var(--color-text-tertiary)] uppercase">SIMULATED POOLS</span>
                  </div>
                  <div className="p-4 space-y-4">
                    {cohorts.map((cohort, idx) => (
                      <div key={cohort.id} className="p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[11px] font-black uppercase text-[var(--color-text-primary)] block tracking-wide">{cohort.name}</span>
                            <span className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-tighter block">{cohort.rolloutGroup}</span>
                          </div>
                          
                          <span className={`status-badge text-[9px] font-black uppercase ${
                            cohort.status === 'Active' ? 'bg-blue-500/10 text-blue-600 border border-blue-500/20' :
                            cohort.status === 'Staged' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                            'bg-slate-500/10 text-slate-500 border border-slate-500/20'
                          }`}>
                            {cohort.status}
                          </span>
                        </div>

                        <p className="text-[10px] text-[var(--color-text-secondary)] opacity-80 leading-relaxed">
                          {cohort.description}
                        </p>

                        <div className="flex justify-between items-center pt-2 border-t border-[var(--color-border-dim)] text-[10px]">
                          <div className="flex items-center gap-1 text-[var(--color-text-tertiary)]">
                            <Users className="w-3.5 h-3.5 opacity-60" />
                            <span className="font-extrabold">{cohort.usersCount} Assigned Users</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[var(--color-text-tertiary)] uppercase tracking-tighter">Priority: {cohort.wavePriority}/10</span>
                            {cohort.status !== 'Active' && (
                              <button
                                onClick={() => triggerStagedWavePromotion(cohort.id)}
                                className="mbtn px-2.5 py-1 text-[8.5px] font-black bg-[var(--color-accent)] text-white gap-1"
                              >
                                <Play className="w-2.5 h-2.5" />
                                Trigger Promo
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Cohorts Scheduler Policy */}
                <div className="seccard border-[var(--color-border-strong)] p-6 space-y-6">
                  <div className="space-y-2">
                    <h4 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)]">
                      Enrollment Governance Policy
                    </h4>
                    <p className="text-[10px] text-[var(--color-text-tertiary)] leading-relaxed">
                      Custom policies dictate how the public queue converts during staged promotion triggers. Change parameters to fit infrastructure load requirements.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-4">
                    <h5 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2">
                      Promotion Triggers
                    </h5>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-[var(--color-text-secondary)]">Auto-promote from waitlist wave</span>
                        <input type="checkbox" defaultChecked className="rounded shadow border-slate-300 text-[var(--color-accent)] focus:ring-[var(--color-accent)]" />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-[var(--color-text-secondary)]">Strict referral code override validation</span>
                        <input type="checkbox" defaultChecked className="rounded shadow border-slate-300 text-[var(--color-accent)] focus:ring-[var(--color-accent)]" />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-[var(--color-text-secondary)]">Enforce MFA block checklist during first 24h</span>
                        <input type="checkbox" defaultChecked className="rounded shadow border-slate-300 text-[var(--color-accent)] focus:ring-[var(--color-accent)]" />
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-4">
                    <h5 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2">
                      Beta Sandbox Restrictions
                    </h5>
                    <div className="space-y-2 text-[10px] text-[var(--color-text-secondary)]">
                      <div className="flex justify-between">
                        <span>External API egress restriction:</span>
                        <span className="font-extrabold text-red-500">MANDATORY BOUNDARY ACTIVE</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Telemetry scope reporting level:</span>
                        <span className="font-extrabold text-indigo-500">ISOLATED PUBLIC-SAFE FEEDBACK</span>
                      </div>
                      <p className="text-[8.5px] italic text-[var(--color-text-tertiary)] pt-2 border-t border-[var(--color-border-dim)]">
                        * Infrastructure and secret management components are hidden entirely from public users to enforce full threat isolation boundaries *
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4. RATE LIMITS & QUOTA GOVERNANCE */}
          {activeSubTab === 'limits' && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
                <h3 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] mb-1">
                  Tiered Quota & Resource limits config
                </h3>
                <p className="text-[11px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-tight leading-relaxed">
                  Customise GPU allocation ratios, maximum concurrently active tasks, and daily token limits for each signup tier. These quotas apply to both custom user accounts and regional developer nodes.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {quotas.map((quota, idx) => (
                  <div key={quota.tierName} className="seccard border-[var(--color-border-strong)] p-6 space-y-4">
                    <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-3">
                      <span className="text-sm font-black uppercase tracking-wide text-[var(--color-text-primary)]">{quota.tierName} Limit Block</span>
                      <span className="role-badge public_user text-[9px] px-2 py-0.5 rounded border">TIER CONFIG</span>
                    </div>

                    {/* Concurrency Limit */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="font-bold text-[var(--color-text-secondary)] uppercase tracking-tight">Max Concurrent Task Execution Threads</span>
                        <span className="font-black font-mono text-[var(--color-accent)]">{quota.concurrentTaskLimit} threads</span>
                      </div>
                      <input 
                        type="range" 
                        min="1" 
                        max="50" 
                        value={quota.concurrentTaskLimit}
                        onChange={(e) => handleQuotaChange(idx, 'concurrentTaskLimit', parseInt(e.target.value))}
                        className="w-full accent-[var(--color-accent)]"
                      />
                    </div>

                    {/* Daily Token Limit */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="font-bold text-[var(--color-text-secondary)] uppercase tracking-tight">Daily LLM Token Quota</span>
                        <span className="font-black font-mono text-[var(--color-accent)]">{(quota.dailyTokenQuota / 1000).toLocaleString()}K tokens</span>
                      </div>
                      <input 
                        type="range" 
                        min="10000" 
                        max="10000000" 
                        step="10000"
                        value={quota.dailyTokenQuota}
                        onChange={(e) => handleQuotaChange(idx, 'dailyTokenQuota', parseInt(e.target.value))}
                        className="w-full accent-[var(--color-accent)]"
                      />
                    </div>

                    {/* GPU Workers allocation */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="font-bold text-[var(--color-text-secondary)] uppercase tracking-tight">Allocated GPU Worker Cluster Shares</span>
                        <span className="font-black font-mono text-[var(--color-accent)]">{quota.gpuWorkersPercent}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="1" 
                        max="100" 
                        value={quota.gpuWorkersPercent}
                        onChange={(e) => handleQuotaChange(idx, 'gpuWorkersPercent', parseInt(e.target.value))}
                        className="w-full accent-[var(--color-accent)]"
                      />
                    </div>

                    <div className="p-3 bg-[var(--color-bg-secondary)] rounded-xl border border-[var(--color-border-dim)] space-y-2 text-[10px]">
                      <div className="flex justify-between pt-1">
                        <span className="font-bold text-[var(--color-text-tertiary)] uppercase">Allowed Model Registry:</span>
                        <span className="font-extrabold text-[var(--color-text-secondary)]">{quota.allowedModels.join(', ')}</span>
                      </div>
                      <div className="flex justify-between pt-1 border-t border-[var(--color-border-dim)]">
                        <span className="font-bold text-[var(--color-text-tertiary)] uppercase font-mono">Dynamic LAN Egress Policy:</span>
                        <span className="font-extrabold text-[var(--color-accent)]">{quota.egressRestriction}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. SANDBOX ISOLATION TELEMETRY */}
          {activeSubTab === 'sandbox' && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
                <h3 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] mb-1">
                  Dynamic Public Sandbox Isolation Zone Tracker
                </h3>
                <p className="text-[11px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-tight leading-relaxed">
                  To prevent unauthorized mutations on production clusters, public users are assigned to isolated execution lanes. Monitor performance limits, egress sweeps, and sandboxed activity in real-time.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Lane alpha */}
                <div className="seccard border-[var(--color-border-strong)] p-5 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-black uppercase tracking-wide text-[var(--color-text-primary)]">PUBLIC-LANE-ALPHA-WEST</span>
                    <span className="status-badge bg-blue-500/10 text-blue-600 border border-blue-500/20 text-[9px]">HEALTHY</span>
                  </div>
                  <div className="space-y-2 font-mono text-[10px]">
                    <div className="flex justify-between">
                      <span className="opacity-60">Active Users:</span>
                      <span className="font-bold text-[var(--color-text-primary)]">12 connected</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="opacity-60">Allocated GPU:</span>
                      <span className="font-bold text-[var(--color-text-primary)]">15% Max Capacity</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="opacity-60">Throughput Limit:</span>
                      <span className="font-bold text-blue-600">✓ 85.2 Tokens/S</span>
                    </div>
                  </div>
                </div>

                {/* Lane beta */}
                <div className="seccard border-[var(--color-border-strong)] p-5 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-black uppercase tracking-wide text-[var(--color-text-primary)]">PUBLIC-LANE-BETA-EAST</span>
                    <span className="status-badge bg-blue-500/10 text-blue-600 border border-blue-500/20 text-[9px]">HEALTHY</span>
                  </div>
                  <div className="space-y-2 font-mono text-[10px]">
                    <div className="flex justify-between">
                      <span className="opacity-60">Active Users:</span>
                      <span className="font-bold text-[var(--color-text-primary)]">24 connected</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="opacity-60">Allocated GPU:</span>
                      <span className="font-bold text-[var(--color-text-primary)]">10% Max Capacity</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="opacity-60">Throughput Limit:</span>
                      <span className="font-bold text-blue-600">✓ 342.1 Tokens/S</span>
                    </div>
                  </div>
                </div>

                {/* Lane isolated testers */}
                <div className="seccard border-[var(--color-border-strong)] p-5 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-black uppercase tracking-wide text-[var(--color-text-primary)]">GPU-TESTER-HYPER</span>
                    <span className="status-badge bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[9px]">STAGED LOAD</span>
                  </div>
                  <div className="space-y-2 font-mono text-[10px]">
                    <div className="flex justify-between">
                      <span className="opacity-60">Active Users:</span>
                      <span className="font-bold text-[var(--color-text-primary)]">3 connected</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="opacity-60">Allocated GPU:</span>
                      <span className="font-bold text-amber-500">45% High Burst</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="opacity-60">Throughput Limit:</span>
                      <span className="font-bold text-amber-500">! 1120.4 Tokens/S</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Live Terminal Output */}
              <div className="seccard border-[var(--color-border-strong)]">
                <div className="sechd bg-[var(--color-bg-primary)] flex justify-between items-center py-4">
                  <span className="text-[11px] font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-[var(--color-accent)] animate-pulse" />
                    Security Sandbox boundary telemetry logging
                  </span>
                  <button 
                    onClick={() => {
                      setSimAuditLogs(prev => [
                        `[${new Date().toLocaleTimeString()}] Dynamic boundary audit scan triggered. Status: NORMAL`,
                        ...prev
                      ]);
                    }}
                    className="mbtn bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-primary)] px-3 text-[9px] font-black uppercase"
                  >
                    Run Sweep
                  </button>
                </div>
                <div className="p-4 bg-slate-950 font-mono text-[11px] text-slate-300 min-h-[220px] rounded-b-2xl overflow-y-auto space-y-1">
                  {simAuditLogs.map((log, i) => (
                    <div key={i} className="flex gap-2">
                      <span className="text-slate-500 select-none">&gt;&gt;</span>
                      <span className={log.includes('✓') || log.includes('NORMAL') ? 'text-blue-400' : log.includes('Approved') ? 'text-blue-400' : 'text-slate-300'}>
                        {log}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 6. INTERACTIVE ONBOARDING UX PREVIEW PLAYGROUND */}
          {activeSubTab === 'onboarding_preview' && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)]">
                    External Client Onboarding UX Simulator
                  </h3>
                  <p className="text-[11px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-tight leading-relaxed">
                    Test the exact visual interface that a public user sees depending on their access authorisation state. Click to swap and audit waitlist, MFA, expired, or approved workspace layouts!
                  </p>
                </div>

                {/* State selector widgets */}
                <div className="flex flex-wrap items-center bg-[var(--color-bg-primary)] p-1 rounded-xl border border-[var(--color-border-dim)] gap-1">
                  {[
                    { id: 'Waitlisted', label: 'Waitlist View' },
                    { id: 'Pending', label: 'MFA Flow' },
                    { id: 'Expired', label: 'Expired Invite' },
                    { id: 'Rejected', label: 'Rejected View' },
                    { id: 'Approved', label: 'Active Sandbox' }
                  ].map(stateOpt => (
                    <button
                      key={stateOpt.id}
                      onClick={() => {
                        setPreviewUserContext(prev => ({
                          ...prev,
                          status: stateOpt.id === 'Expired' ? 'Approved' : stateOpt.id,
                          inviteExpired: stateOpt.id === 'Expired',
                          mfaStep: stateOpt.id === 'Approved' ? 4 : 1,
                          mfaCompleted: stateOpt.id === 'Approved'
                        }));
                      }}
                      className={`px-3 py-1.5 rounded text-[9px] font-black uppercase tracking-wider transition-all leading-none ${
                        (previewUserContext.status === stateOpt.id && !previewUserContext.inviteExpired) || (stateOpt.id === 'Expired' && previewUserContext.inviteExpired)
                          ? 'bg-[var(--color-accent)] text-white shadow-sm'
                          : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
                      }`}
                    >
                      {stateOpt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* STYLED RENDER PREVIEW OF GUEST OR CLIENT SIDE PANEL */}
              <div className="p-8 bg-slate-100 rounded-2xl border border-slate-300 shadow-inner flex justify-center items-center">
                <div className="w-full max-w-lg bg-white rounded-3xl shadow-xl border border-slate-200/60 overflow-hidden relative min-h-[420px] flex flex-col">
                  {/* Top Bar simulating a real app container */}
                  <div className="bg-slate-900 px-5 py-3.5 flex justify-between items-center text-white">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                      <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                      <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
                      <span className="text-[10px] font-mono font-bold uppercase opacity-40 ml-2">https://portal.edya.ai/onboarding</span>
                    </div>
                    <EdyaLogo size={16} variant="currentColor" className="text-white opacity-80" />
                  </div>

                  {/* Onboarding States switch */}
                  <div className="flex-1 p-8 flex flex-col justify-center items-center text-center space-y-6">

                    {/* A. WAITLIST STATUS VIEW */}
                    {previewUserContext.status === 'Waitlisted' && !previewUserContext.inviteExpired && (
                      <div className="space-y-4 max-w-sm animate-in fade-in zoom-in-95 duration-250">
                        <div className="w-16 h-16 rounded-3xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto shadow-md">
                          <Clock className="w-8 h-8" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-lg font-black text-slate-800 uppercase tracking-wide">You're on the waitlist!</h4>
                          <p className="text-xs text-slate-500 font-bold uppercase tracking-tight">
                            Hi, {previewUserContext.name}. Your access request for <strong>{previewUserContext.company}</strong> is queued in priority.
                          </p>
                        </div>

                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2 text-[11px] font-medium text-slate-600">
                          <div className="flex justify-between">
                            <span>Current Position:</span>
                            <span className="font-extrabold text-slate-800">#{previewUserContext.position || 242}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Assigned Wave:</span>
                            <span className="font-extrabold text-[var(--color-accent)]">Early Access Cohort</span>
                          </div>
                        </div>

                        <p className="text-[10px] text-slate-400 font-bold leading-relaxed">
                          We will dispatch a secure cryptographic activation link to <strong className="text-slate-600">{previewUserContext.email}</strong> as soon as waitlist spots become active. Thank you for your interest!
                        </p>
                      </div>
                    )}

                    {/* B. MFA FLOW STAGES */}
                    {previewUserContext.status === 'Pending' && !previewUserContext.inviteExpired && (
                      <div className="w-full max-w-sm space-y-5 animate-in fade-in zoom-in-95 duration-250">
                        <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-200 mb-2 text-left">
                          <div className="flex items-center gap-2">
                            <span className="bg-[var(--color-accent)] text-white w-5 h-5 rounded-full text-[10px] font-black flex justify-center items-center">
                              {previewUserContext.mfaStep}
                            </span>
                            <span className="text-[10px] font-black uppercase text-slate-700 tracking-wide">
                              {previewUserContext.mfaStep === 1 ? 'Credential Activate' : previewUserContext.mfaStep === 2 ? 'Assign MFA Key' : 'Confirm Set-up'}
                            </span>
                          </div>
                          <span className="text-[9px] font-black uppercase tracking-widest text-[#3b82f6]">Beta Rollout</span>
                        </div>

                        {previewUserContext.mfaStep === 1 && (
                          <div className="space-y-4">
                            <div className="w-12 h-12 bg-[#3b82f6]/10 text-[#3b82f6] rounded-full mx-auto flex items-center justify-center">
                              <UserCheck className="w-6 h-6" />
                            </div>
                            <div className="space-y-1">
                              <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider">Configure client-safe password</h4>
                              <p className="text-[10px] text-slate-400 font-bold uppercase">HI {previewUserContext.name.toUpperCase()}, INITIALISE YOUR LOGIN KEYWORDS</p>
                            </div>
                            
                            <div className="space-y-2 text-left">
                              <label className="text-[9px] font-black text-slate-500 uppercase">Set account password</label>
                              <input 
                                type="password" 
                                value="password123!" 
                                readOnly
                                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-slate-100 font-mono shadow-inner outline-none"
                              />
                            </div>

                            <button
                              onClick={() => setPreviewUserContext(prev => ({ ...prev, mfaStep: 2 }))}
                              className="w-full h-10 bg-[var(--color-accent)] text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-opacity-90 flex justify-center items-center gap-2"
                            >
                              Activate Credentials <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}

                        {previewUserContext.mfaStep === 2 && (
                          <div className="space-y-4">
                            <div className="w-12 h-12 bg-purple-500/10 text-purple-600 rounded-full mx-auto flex items-center justify-center">
                              <Fingerprint className="w-6 h-6" />
                            </div>
                            <div className="space-y-1">
                              <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider">Setup Cryptographic MFA</h4>
                              <p className="text-[10px] text-slate-400 font-bold uppercase">PUBLIC ISOLATION ACCOUNT SECURITY POLICIES REQUIRE MFA</p>
                            </div>
                            
                            <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl flex items-center gap-3 text-left">
                              <div className="w-16 h-16 bg-white border border-slate-300 rounded p-1 flex items-center justify-center select-none shadow-sm">
                                {/* Simulated QR */}
                                <div className="grid grid-cols-4 gap-1 w-full h-full opacity-60">
                                  {Array.from({ length: 16 }).map((_, i) => (
                                    <div key={i} className={`rounded-[1px] ${i % 3 === 0 ? 'bg-black' : 'bg-slate-200'}`} />
                                  ))}
                                </div>
                              </div>
                              <div className="space-y-0.5">
                                <span className="text-[10px] font-extrabold text-slate-700 block uppercase">Authenticator Setup Key:</span>
                                <code className="text-[9px] font-mono text-purple-600 select-all font-black">EDYA-BETA-OAUTH-MFA-KEY-99</code>
                                <span className="text-[8.5px] font-bold text-slate-400 block uppercase leading-none">Scan or input manually</span>
                              </div>
                            </div>

                            <button
                              onClick={() => setPreviewUserContext(prev => ({ ...prev, mfaStep: 3 }))}
                              className="w-full h-10 bg-[var(--color-accent)] text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-opacity-90 flex justify-center items-center gap-2"
                            >
                              Verify Auth Token <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}

                        {previewUserContext.mfaStep === 3 && (
                          <div className="space-y-4">
                            <div className="w-12 h-12 bg-blue-500/10 text-blue-600 rounded-full mx-auto flex items-center justify-center">
                              <CheckCircle2 className="w-6 h-6 animate-bounce" />
                            </div>
                            <div className="space-y-1">
                              <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider">Account Active & Secure</h4>
                              <p className="text-[10px] text-slate-400 font-bold uppercase">MFA INITIATION COMPLETE. YOUR SANDBOX IS ARMED.</p>
                            </div>

                            <div className="p-4 bg-blue-50/30 border border-blue-100 rounded-2xl text-[10px] text-slate-600 font-semibold space-y-1 text-left">
                              <div className="flex justify-between">
                                <span>✔ Username Identity:</span>
                                <span className="text-slate-700 font-extrabold">{previewUserContext.email}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>✔ Workspace Lane Status:</span>
                                <span className="text-slate-700 font-extrabold">Active isolation queue</span>
                              </div>
                            </div>

                            <button
                              onClick={() => {
                                // Transition to simulated Active status
                                setPreviewUserContext(prev => ({
                                  ...prev,
                                  status: 'Approved',
                                  mfaCompleted: true,
                                  mfaStep: 4
                                }));
                              }}
                              className="w-full h-10 bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-blue-700 flex justify-center items-center gap-2"
                            >
                              Launch Sandbox Workspace <Check className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}

                      </div>
                    )}

                    {/* C. EXPIRED INVITE CONTAINER */}
                    {previewUserContext.inviteExpired && (
                      <div className="space-y-4 max-w-sm animate-in fade-in zoom-in-95 duration-250">
                        <div className="w-16 h-16 rounded-3xl bg-red-500/10 text-red-500 flex items-center justify-center mx-auto shadow-md">
                          <AlertTriangle className="w-8 h-8" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-lg font-black text-slate-800 uppercase tracking-wide">Invite Token Expired</h4>
                          <p className="text-xs text-slate-500 font-bold uppercase tracking-tight leading-relaxed">
                            Hi, {previewUserContext.name}. Your cryptographic registration link expired according to the 48-hour security sweep policy.
                          </p>
                        </div>

                        <div className="p-4 bg-red-50/30 border border-red-100 rounded-2xl text-[10px] text-slate-600 leading-normal font-semibold">
                          To protect client databases from lingering open invites, EDYA implements auto-expirations on unverified credentials.
                        </div>

                        <button
                          onClick={() => {
                            setPreviewUserContext(prev => ({ ...prev, inviteExpired: false }));
                            setSimAuditLogs(l => [`[${new Date().toLocaleTimeString()}] Dispatched invitation token renewal link to ${previewUserContext.email}`, ...l]);
                            alert(`Simulated renewal email has been dispatch to ${previewUserContext.email}!`);
                          }}
                          className="px-6 h-10 bg-red-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-red-700 inline-flex items-center gap-2"
                        >
                          Request Renewal Link <Send className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {/* D. REJECTED STATUS VIEW */}
                    {previewUserContext.status === 'Rejected' && !previewUserContext.inviteExpired && (
                      <div className="space-y-4 max-w-sm animate-in fade-in zoom-in-95 duration-250">
                        <div className="w-16 h-16 rounded-3xl bg-slate-900/10 text-slate-700 flex items-center justify-center mx-auto shadow-md">
                          <UserX className="w-8 h-8" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-lg font-black text-slate-800 uppercase tracking-wide">Application Declined</h4>
                          <p className="text-xs text-slate-500 font-bold uppercase tracking-tight">
                            Your registration workload was reviewed under current regional resource allocations.
                          </p>
                        </div>

                        <div className="p-4 bg-slate-100 border border-slate-200 rounded-2xl text-[10px] text-slate-500 leading-normal font-mono">
                          STATUS: REJECTED_CLUSTER_SATURATION_ZONE_LIMIT
                        </div>

                        <p className="text-[9px] text-slate-400 font-bold leading-normal">
                          We cannot approve additional public identities in your region at this time due to high GPU scheduler load. Please reach out to your account admin if this corresponds to a corporate tenant validation mistake.
                        </p>
                      </div>
                    )}

                    {/* E. APPROVED & READY ACTIVE SANDBOX PLAYGROUND */}
                    {previewUserContext.status === 'Approved' && !previewUserContext.inviteExpired && (
                      <div className="w-full text-left space-y-4 animate-in fade-in zoom-in-95 duration-250">
                        
                        {/* Header banner */}
                        <div className="bg-[#3b82f6]/10 border border-[#3b82f6]/20 p-4 rounded-2xl flex items-center justify-between">
                          <div className="space-y-0.5">
                            <span className="text-[11px] font-black text-[#3b82f6] uppercase tracking-wide">EDYA Client Sandbox Console</span>
                            <span className="text-[8.5px] font-bold text-slate-500 block uppercase leading-none">Logged in: {previewUserContext.email}</span>
                          </div>
                          
                          <span className="bg-blue-600 text-white rounded-full px-2 py-0.5 text-[8px] font-black uppercase tracking-widest animate-pulse leading-none">
                            ONLINE / SECURED
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-3 text-slate-700 text-[10px] font-semibold">
                          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                            <span className="text-slate-400 text-[9px] block uppercase">Daily Token Allocation</span>
                            <div className="flex justify-between items-end">
                              <span className="text-xs font-black text-slate-800">12,402 / 500,000</span>
                              <span className="text-[8.5px] opacity-65">2.4% consumed</span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                              <div className="h-full bg-[#3b82f6] rounded-full" style={{ width: '2.4%' }} />
                            </div>
                          </div>

                          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                            <span className="text-slate-400 text-[9px] block uppercase">Cluster GPU Threads Allocation</span>
                            <div className="flex justify-between items-end">
                              <span className="text-xs font-black text-slate-800">Isolated Lane Beta</span>
                              <span className="text-[8.5px] text-blue-600 font-extrabold">15% SHARE</span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                              <div className="h-full bg-blue-600 rounded-full" style={{ width: '15%' }} />
                            </div>
                          </div>
                        </div>

                        {/* Public-Safe restricted operational mode view representation */}
                        <div className="p-4 rounded-xl bg-slate-900 text-white space-y-3">
                          <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block border-b border-slate-800 pb-1.5 flex items-center gap-1.5">
                            <Shield className="w-3.5 h-3.5 text-blue-400" />
                            Client workspace restriction policies: public-safe operational mode active
                          </span>
                          
                          <div className="grid grid-cols-3 gap-2 text-center text-[9px] font-bold uppercase tracking-wider">
                            <div className="p-2 rounded bg-slate-800 border border-slate-700/60 opacity-100 flex flex-col justify-center items-center gap-1">
                              <CheckCircle2 className="w-4 h-4 text-blue-400" />
                              <span>Standard Chat</span>
                            </div>
                            <div className="p-2 rounded bg-slate-800 border border-slate-700/60 opacity-100 flex flex-col justify-center items-center gap-1">
                              <CheckCircle2 className="w-4 h-4 text-blue-400" />
                              <span>URL Fetching</span>
                            </div>
                            <div className="p-2 rounded bg-slate-800 border-red-500/20 opacity-50 flex flex-col justify-center items-center gap-1" title="Security restricted from public account">
                              <XCircle className="w-4 h-4 text-red-500" />
                              <span>Secrets Vault</span>
                            </div>
                          </div>
                          
                          <div className="text-[8.5px] italic text-slate-400 leading-normal border-t border-slate-800 pt-1.5">
                            * Platform governance blocks secret edits, cloud deployments, and pipeline console views to restrict external credentials fully to public playgrounds *
                          </div>
                        </div>

                      </div>
                    )}

                  </div>
                </div>
              </div>
            </div>
          )}

        </motion.div>
      </AnimatePresence>

      {/* MODAL 1: SYSTEM PUBLIC IDENTITY DETAILS / AUDIT GENERAL */}
      <Modal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        title="Public Identity Governance Audit"
        description="Comprehensive compliance, metadata, and isolated limits trace for external profiles"
        icon={<Users className="w-6 h-6 text-[var(--color-accent)]" />}
      >
        {selectedUser && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
              <div className="uav w-16 h-16 text-2xl flex font-black justify-center items-center bg-slate-200 text-slate-700 uppercase">
                {selectedUser.full_name ? selectedUser.full_name[0] : (selectedUser.email ? selectedUser.email[0].toUpperCase() : 'P')}
              </div>
              <div className="flex flex-col">
                <h3 className="text-md font-black text-[var(--color-text-primary)] uppercase tracking-wide">{selectedUser.full_name || 'Public User'}</h3>
                <p className="text-xs font-bold text-[var(--color-text-tertiary)] uppercase">{selectedUser.email}</p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="role-badge public_user text-[9px] font-black uppercase">{selectedUser.betaTier || 'Free Public'}</span>
                  <span className={`status-badge text-[9px] font-black uppercase ${selectedUser.revoked ? 'suspended' : 'active'}`}>
                    {selectedUser.revoked ? 'Suspended' : 'Active'}
                  </span>
                </div>
              </div>
            </div>

            {/* Profile Metadata Sections */}
            <div className="grid grid-cols-2 gap-3.5">
              <div className="p-3 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-1">
                <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest block">Company / Organisation</span>
                <span className="text-xs font-black text-[var(--color-text-primary)] uppercase block">{selectedUser.company || 'Individual Developer'}</span>
              </div>
              
              <div className="p-3 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-1">
                <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest block">Intended Workload</span>
                <span className="text-xs font-black text-[var(--color-text-primary)] uppercase block">{selectedUser.useCase || 'General Exploration'}</span>
              </div>

              <div className="p-3 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-1">
                <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest block">Isolated Tenant Area</span>
                <span className="text-xs font-black text-indigo-500 uppercase block">{selectedUser.infrastructureType || 'Staged Cloud Pool'}</span>
              </div>

              <div className="p-3 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-1">
                <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest block">Region Zone</span>
                <span className="text-xs font-mono font-black text-[var(--color-text-primary)] uppercase block">{selectedUser.region || 'US-EAST-1 (N. VIRGINIA)'}</span>
              </div>
            </div>

            {/* Verification State Blocks */}
            <div className="p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-3">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2 flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                Compliance status log
              </h4>
              <div className="space-y-2 text-[10px] font-semibold text-[var(--color-text-secondary)]">
                <div className="flex justify-between">
                  <span>MFA enrollment compliance:</span>
                  <span className={selectedUser.mfaCompleted ? 'text-blue-600' : 'text-amber-500'}>
                    {selectedUser.mfaCompleted ? '✓ OK - SECURE CRYPTO ACCESS' : '⚠ PENDING MULTI-FACTOR SETUP'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Authorised Lane Group:</span>
                  <span className="font-mono text-purple-500 uppercase">{selectedUser.betaTier === 'Enterprise Beta' ? 'SLA-LANE-09' : 'PUBLIC-POOL-LAN'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Self-Registration Source:</span>
                  <span className="text-[var(--color-text-primary)] font-extrabold">{selectedUser.mfaCompleted ? 'Administrative Invitation Direct' : 'Public Signup Hook'}</span>
                </div>
              </div>
            </div>

            {/* Administrate Actions */}
            <div className="p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-3">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2 flex items-center gap-2">
                <Settings className="w-3.5 h-3.5" />
                Administrative quick controls
              </h4>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => {
                    const renewalUrl = `https://portal.edya.ai/onboarding?token=tkn_${Math.floor(Math.random() * 9999999)}`;
                    setSimAuditLogs(prev => [`[${new Date().toLocaleTimeString()}] Resent credential activation token link to ${selectedUser.email}`, ...prev]);
                    navigator.clipboard.writeText(renewalUrl);
                    alert(`Simulated renewal link copy to clipboard!\n\nLink: ${renewalUrl}`);
                  }}
                  className="mbtn ghost justify-start gap-3 h-10 w-full text-xs font-bold uppercase text-[var(--color-text-primary)]"
                >
                  <Mail className="w-4 h-4" /> Copy activation token link
                </button>
                <button 
                  onClick={() => {
                    setSimAuditLogs(prev => [`[${new Date().toLocaleTimeString()}] Forced security credential audit reset sequence for ${selectedUser.email}`, ...prev]);
                    alert(`Triggered cryptographic auth keys renewal sweep for user ${selectedUser.email}. Device tokens deleted.`);
                  }}
                  className="mbtn ghost justify-start gap-3 h-10 w-full text-xs font-bold uppercase text-[var(--color-text-primary)]"
                >
                  <Key className="w-4 h-4" /> Force Auth Keys Recycle
                </button>
                
                {selectedUser.revoked ? (
                  <button
                    onClick={() => {
                      handleUpdateStatus(selectedUser.id, false);
                      setIsDetailsOpen(false);
                    }}
                    className="mbtn justify-start gap-3 h-10 w-full text-xs font-black uppercase bg-blue-500/10 text-blue-600 border border-blue-500/20 hover:bg-blue-500/20"
                  >
                    <ShieldCheck className="w-4 h-4" /> Un-suspend Node and Restore Access
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      handleUpdateStatus(selectedUser.id, true);
                      setIsDetailsOpen(false);
                    }}
                    className="mbtn justify-start gap-3 h-10 w-full text-xs font-black uppercase bg-red-500/10 text-red-600 border border-red-500/20 hover:bg-red-500/20"
                  >
                    <ShieldAlert className="w-4 h-4" /> Terminate Node sessions & Suspend
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* MODAL 2: RESOLVE APPROVALS MODIVAL WITH EXPLICIT LIMIT & TIER WRITER */}
      <Modal
        isOpen={isApproveModalOpen}
        onClose={() => setIsApproveModalOpen(false)}
        title="Approve public signup admission"
        description="Verify public identity metadata, allocate rate quarters and provision secure sandbox lane access"
        icon={<UserCheck className="w-6 h-6 text-blue-600" />}
      >
        {selectedRequest && (
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              const dat = new FormData(e.currentTarget);
              const tier = dat.get('quotaTier') as string;
              const lane = dat.get('workerLane') as string;
              approveRequestAndProvision(selectedRequest, tier, lane);
            }}
            className="space-y-6"
          >
            <div className="p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-2">
              <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">Applicant Application Info</span>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between"><span className="text-slate-400">Name:</span> <strong className="text-[var(--color-text-primary)] uppercase font-black">{selectedRequest.name}</strong></div>
                <div className="flex justify-between"><span className="text-slate-400">Email:</span> <strong className="text-[var(--color-text-primary)]">{selectedRequest.email}</strong></div>
                <div className="flex justify-between"><span className="text-slate-400">Organisation:</span> <strong className="text-[var(--color-text-primary)] uppercase font-black">{selectedRequest.company}</strong></div>
              </div>
            </div>

            {/* Tier Select */}
            <div className="space-y-2">
              <label className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] tracking-wider block">Allocate Onboarding Quota Tier</label>
              <select 
                name="quotaTier" 
                defaultValue={selectedRequest.betaInterest}
                className="w-full px-3 py-2.5 text-xs text-[var(--color-text-primary)] bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl outline-none"
              >
                <option value="Free Public">Free Public (Lowest priority CPU scheduler)</option>
                <option value="Beta Tester">Beta Tester (Standard developer lane access)</option>
                <option value="Infrastructure Tester">Infrastructure Tester (Custom fine-tunes sandbox)</option>
                <option value="Enterprise Beta">Enterprise Beta (SLA compliant, dual-signoff enabled)</option>
              </select>
            </div>

            {/* Lane assignment */}
            <div className="space-y-2">
              <label className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)] tracking-wider block">Assign Isolated Worker Lane</label>
              <select 
                name="workerLane" 
                defaultValue={selectedRequest.betaInterest === 'Infrastructure Tester' ? 'GPU-TESTER-HYPER' : 'PUBLIC-LANE-BETA-EAST'}
                className="w-full px-3 py-2.5 text-xs text-[var(--color-text-primary)] bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl outline-none"
              >
                <option value="PUBLIC-LANE-ALPHA-WEST">PUBLIC-LANE-ALPHA-WEST (Low load, EU hubs)</option>
                <option value="PUBLIC-LANE-BETA-EAST">PUBLIC-LANE-BETA-EAST (High load fallback)</option>
                <option value="GPU-TESTER-HYPER">GPU-TESTER-HYPER (Reserved for Hybrid testing)</option>
              </select>
            </div>

            <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl">
              <p className="text-[9.5px] font-bold text-amber-500 uppercase tracking-tight leading-normal">
                ✔ Approving this admission triggers an automated SMTP/TLS webhook handshake containing a single-use onboarding URL token to activate the client profile and enforce MFA.
              </p>
            </div>

            <div className="flex justify-end gap-3.5 border-t border-[var(--color-border-dim)] pt-4">
              <button 
                type="button" 
                onClick={() => {
                  setIsApproveModalOpen(false);
                  setSelectedRequest(null);
                }}
                className="mbtn bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[9.5px] font-black uppercase h-10 px-4"
              >
                Cancel Review
              </button>
              <button 
                type="submit" 
                className="mbtn pri text-[9.5px] font-black uppercase h-10 px-5 bg-blue-600 hover:bg-blue-700 text-white"
              >
                Approve and Generate Link
              </button>
            </div>
          </form>
        )}
      </Modal>

    </div>
  );
};
