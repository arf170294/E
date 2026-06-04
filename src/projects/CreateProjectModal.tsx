/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  X, 
  Globe, 
  Upload, 
  Search, 
  Plus, 
  Folder, 
  Users, 
  Cloud,
  ChevronRight,
  FileCode,
  FileText,
  ImageIcon,
  Terminal,
  FileJson,
  Archive,
  Github,
  Check,
  Loader2,
  Trash2,
  Cpu,
  Flame,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Settings,
  HelpCircle,
  Blocks,
  Network,
  Mail,
  Calendar,
  Compass,
  Briefcase
} from 'lucide-react';
import { CodeworkGearIcon as Wrench } from '../components/CodeworkGearIcon';
import { motion, AnimatePresence } from 'motion/react';
import { Project, User, Attachment, Connector, Skill } from '../types';
import Modal from '../components/Modal';
import { EdyaLogo } from '../components/EdyaLogo';
import { BrainGearsIcon as Sparkles } from '../components/BrainGearsIcon';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (project: Partial<Project>, invitedEmails: string[]) => void;
  currentUser: User;
  users: User[];
  repositories: any[];
  connectors: Connector[];
  skills: Skill[];
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  onClose,
  onCreate,
  currentUser,
  users,
  repositories,
  connectors,
  skills
}) => {
  // Determine if the user has internal system roles or is a public user
  const isInternalUser = 
    currentUser.role === 'super_admin' || 
    currentUser.role === 'admin' || 
    currentUser.role === 'developer' || 
    currentUser.role === 'reviewer';

  const adminUsers = (users || []).filter(u => u.role === 'admin' || u.role === 'super_admin');
  const defaultAdmins = [
    { email: 'super@edya.ai', name: 'Super Admin', role: 'super_admin' },
    { email: 'admin@edya.ai', name: 'Governance & Compliance Admin', role: 'admin' },
    { email: 'compliance@edya.ai', name: 'Compliance Core Officer', role: 'admin' },
    { email: 'security@edya.ai', name: 'Security & Integrity Admin', role: 'super_admin' }
  ];
  const combinedAdmins = [...adminUsers.map(u => ({ email: u.email, name: u.name, role: u.role }))];
  defaultAdmins.forEach(da => {
    if (!combinedAdmins.some(a => a.email.toLowerCase() === da.email.toLowerCase())) {
      combinedAdmins.push({ email: da.email, name: da.name, role: da.role as any });
    }
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showBetaModal, setShowBetaModal] = useState(false);
  
  // Tag / Chip system for Invited Users by Email
  const [emailQuery, setEmailQuery] = useState('');
  const [invitedList, setInvitedList] = useState<{ 
    email: string; 
    name?: string; 
    role: string; 
    isRegistered: boolean; 
    id?: string;
    workspaceAccessLevel: 'Full Workspace' | 'Limited Workspace' | 'Read Only' | 'Review Only';
    modulePermissions: string[];
    runtimeVisibility: 'All' | 'Scoped' | 'None';
    reviewAuthority: boolean;
  }[]>([]);
  const [emailError, setEmailError] = useState('');
  const [expandedCollaborator, setExpandedCollaborator] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const developerModulesList = [
    'Monaco Workspace', 'Preview Runtime', 'AI Assist', 'Debug Panel', 
    'Project Chat', 'Workflow Engine', 'UI Components', 'Runtime Diagnostics', 'Notifications'
  ];

  const restrictedInfrastructureModulesList = [
    'Runtime Providers', 'SMTP', 'Infrastructure', 'Runtime Control', 
    'Provider Credentials', 'Secrets', 'Governance', 'Operational Policies'
  ];

  // Form State
  const [newProject, setNewProject] = useState({ 
    name: '', 
    description: '', 
    deadline: '',
    notes: [] as string[],
    source: null as 'upload' | 'git' | null,
    files: [] as Attachment[],
    isSandbox: false,
    responsibleAdmin: '',
    blueprintTemplate: 'none' as 'none' | 'minimal_web' | 'ai_assistant' | 'realtime_operations',
    
    // Default workspace building types
    type: isInternalUser ? 'AI Agent System' : 'SaaS App', 
    bootstrapOption: 'blank' as 'blank' | 'import' | 'git' | 'template' | 'clone' | 'ai_goal',
    bootstrapGoal: '',
    templateName: '',
    runtimePreferences: ['guided', 'autonomous'] as string[],

    // Development Permission Layer
    developmentAccessScope: 'Limited Workspace' as 'Full Workspace' | 'Limited Workspace' | 'Read Only' | 'Review Only',
    developmentModules: [
      'Monaco Workspace', 'Preview Runtime', 'AI Assist', 'Debug Panel', 
      'Project Chat', 'Workflow Engine', 'UI Components', 'Runtime Diagnostics', 'Notifications'
    ] as string[]
  });

  const [publicAccessMode, setPublicAccessMode] = useState<'Private' | 'Team' | 'Public Collaboration'>('Team');
  const [publicFeatures, setPublicFeatures] = useState<string[]>([
    'Code Editing', 'Design Collaboration', 'AI Assistance', 'Workflow Access', 'Deployment Access'
  ]);

  // Workspace types used internally
  const workspaceTypes = [
    { id: 'AI Agent System', label: 'AI Agent System', icon: Cpu, desc: 'Decentralised auto-healing engine' },
    { id: 'AI Platform', label: 'AI Platform', icon: Sparkles, desc: 'Large language orchestration workspace' },
    { id: 'Banking App', label: 'Banking App', icon: ShieldCheck, desc: 'Financial security & ledgers space' },
    { id: 'Operations Workspace', label: 'Operations Workspace', icon: Network, desc: 'Consensus and infrastructure cluster' },
    { id: 'Dashboard System', label: 'Dashboard System', icon: Blocks, desc: 'D3/Recharts telemetry and visualisation' },
    { id: 'CRM Platform', label: 'CRM Platform', icon: Users, desc: 'AI-assisted consumer registry' },
    { id: 'Internal Tool', label: 'Internal Tool', icon: Terminal, desc: 'High-speed script runner & cron' },
    { id: 'Analytics Platform', label: 'Analytics Platform', icon: Archive, desc: 'Big data vector pipeline' },
    { id: 'Sandbox Experiment', label: 'Sandbox Experiment', icon: Flame, desc: 'Unmonitored light testing node' }
  ];

  // Bootstrap Options for System/Admin orchestration
  const internalBootstrapOptions = [
    { id: 'blank', label: 'Blank Workspace', desc: 'Initialise fresh configuration schema and consensus rules', icon: Folder },
    { id: 'ai_goal', label: 'AI Goal-Driven', desc: 'Describe goals; EDYA configures template and recommended agents', icon: Sparkles, highlights: true },
    { id: 'template', label: 'EDYA Blueprint Template', desc: 'Deploy pre-packaged enterprise orchestration block', icon: Blocks },
    { id: 'import', label: 'Import Existing Code', desc: 'Upload direct codebase folder or compressed project bundle', icon: Upload },
    { id: 'git', label: 'Track Git Repository', desc: 'Connect to an active GitHub, GitLab, or Bitbucket repository', icon: Github },
    { id: 'clone', label: 'Clone Existing Workspace', desc: 'Fork assets, configurations, and ledger from another workspace', icon: ChevronRight }
  ];

  // Bootstrap Options for Public Users
  const publicBootstrapOptions = [
    { id: 'blank', label: 'Start from Scratch', desc: 'Start with a clean canvas and initial standard project templates', icon: Folder },
    { id: 'template', label: 'Use Template', desc: 'Deploy pre-packaged product templates and layouts', icon: Blocks },
    { id: 'import', label: 'Import Existing App', desc: 'Upload a compressed ZIP or folder of your application codebase', icon: Upload },
    { id: 'git', label: 'Connect Git Repository', desc: 'Link to your active GitHub or GitLab codebase repository', icon: Github }
  ];

  // Template options list
  const templateBlueprints = [
    { id: 'banking_platform', name: 'Banking Platform', desc: 'Symmetric transaction validation frameworks' },
    { id: 'ai_crm', name: 'AI CRM Workspace', desc: 'Auto-responders paired with vector semantic search' },
    { id: 'analytics_dashboard', name: 'Analytics Dashboard', desc: 'Pre-linked Recharts telemetry grids' },
    { id: 'ops_workspace', name: 'Operations Cluster', desc: 'Self-healing Cron integrations and SRE playbooks' },
    { id: 'agent_runtime', name: 'Consensus Agent Stack', desc: 'Pre-assembled supervisor & compliance agents' },
    { id: 'governance_space', name: 'Governance Tracker', desc: 'Continuous compliance audit logging' }
  ];

  // Building options for public users (what are you building?)
  const buildingPills = [
    { label: 'SaaS Platform', value: 'SaaS App' },
    { label: 'Mobile Application', value: 'Mobile App' },
    { label: 'Marketing Website', value: 'Marketing Website' },
    { label: 'AI Chat Agent', value: 'AI Chat Agent' },
    { label: 'E-commerce Hub', value: 'E-commerce Hub' },
    { label: 'Admin Dashboard', value: 'Admin Dashboard' }
  ];

  const toggleRuntimePreference = (pref: string) => {
    setNewProject(prev => {
      const exists = prev.runtimePreferences.includes(pref);
      const updated = exists 
        ? prev.runtimePreferences.filter(p => p !== pref) 
        : [...prev.runtimePreferences, pref];
      return { ...prev, runtimePreferences: updated };
    });
  };

  const handleFileUpload = (files: FileList | null) => {
    if (!files) return;
    const newAttachments: Attachment[] = Array.from(files).map(file => ({
      id: Math.random().toString(36).substring(2, 9),
      name: file.name,
      size: file.size,
      type: file.type,
      progress: 100,
      status: 'completed',
      securityStatus: 'approved',
      category: 'doc',
      uploadedAt: new Date().toISOString(),
      metadata: { extension: file.name.split('.').pop() }
    }));

    setNewProject(prev => ({
      ...prev,
      files: [...prev.files, ...newAttachments]
    }));
  };

  const decodeUserRoleLabel = (role: string) => {
    switch(role) {
      case 'super_admin': return 'Super Administrator';
      case 'admin': return 'Compliance Admin';
      case 'developer': return 'Lead/Architect';
      case 'reviewer': return 'Quality Reviewer';
      default: return 'Project Contributor';
    }
  };

  // Adding invited email with validation and lookup
  const handleAddEmail = (emailStr: string, matchedUser?: User) => {
    const email = emailStr.trim().toLowerCase();
    if (!email) return;

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setEmailError('Please enter a valid email address');
      return;
    }

    // Restriction boundaries for public users
    if (!isInternalUser) {
      const blockedDomains = ['edya.ai', 'wozeq.com'];
      const domain = email.split('@')[1];
      if (domain && blockedDomains.includes(domain.toLowerCase())) {
        setEmailError(`Invitations to @${domain} are restricted for public environments.`);
        return;
      }
    }

    // Avoid self invite
    if (email === currentUser.email.toLowerCase()) {
      setEmailError('You are already the project creator');
      return;
    }

    // Check if already in invited index
    if (invitedList.some(item => item.email.toLowerCase() === email)) {
      setEmailError('This email has already been added');
      return;
    }

    setEmailError('');
    const newItem = {
      email,
      name: matchedUser ? matchedUser.name : email.split('@')[0],
      role: isInternalUser ? 'Frontend Developer' : 'Developer',
      isRegistered: !!matchedUser,
      id: matchedUser ? matchedUser.id : undefined,
      workspaceAccessLevel: 'Limited Workspace' as const,
      modulePermissions: isInternalUser 
        ? [
            'Monaco Workspace', 'Preview Runtime', 'AI Assist', 'Debug Panel', 
            'Project Chat', 'Workflow Engine', 'UI Components', 'Runtime Diagnostics', 'Notifications'
          ]
        : mapPublicFeaturesToModules([
            'Code Editing', 'Design Collaboration', 'AI Assistance', 'Workflow Access', 'Deployment Access'
          ]),
      runtimeVisibility: 'Scoped' as const,
      reviewAuthority: false
    };

    setInvitedList(prev => [...prev, newItem]);
    setEmailQuery('');
  };

  const handleRemoveInvited = (emailToRemove: string) => {
    setInvitedList(prev => prev.filter(item => item.email.toLowerCase() !== emailToRemove.toLowerCase()));
  };

  const handleUpdateCollaborator = (email: string, fields: Partial<(typeof invitedList)[0]>) => {
    setInvitedList(prev => prev.map(item => item.email.toLowerCase() === email.toLowerCase() ? { ...item, ...fields } : item));
  };

  const handleUpdateRole = (email: string, role: string) => {
    setInvitedList(prev => prev.map(item => item.email.toLowerCase() === email.toLowerCase() ? { ...item, role } : item));
  };

  const mapPublicFeaturesToModules = (features: string[]): string[] => {
    const modules: string[] = [];
    if (features.includes('Code Editing')) {
      modules.push('Monaco Workspace', 'Debug Panel');
    }
    if (features.includes('Design Collaboration')) {
      modules.push('UI Components');
    }
    if (features.includes('AI Assistance')) {
      modules.push('AI Assist', 'Project Chat', 'Notifications');
    }
    if (features.includes('Workflow Access')) {
      modules.push('Workflow Engine');
    }
    if (features.includes('Deployment Access')) {
      modules.push('Preview Runtime', 'Runtime Diagnostics');
    }
    return modules;
  };

  const handlePublicRoleSelect = (email: string, roleName: string) => {
    let level: 'Full Workspace' | 'Limited Workspace' | 'Read Only' | 'Review Only' = 'Limited Workspace';
    let defaultFeats: string[] = [];

    switch (roleName) {
      case 'Owner':
        level = 'Full Workspace';
        defaultFeats = ['Code Editing', 'Design Collaboration', 'AI Assistance', 'Workflow Access', 'Deployment Access'];
        break;
      case 'Editor':
        level = 'Full Workspace';
        defaultFeats = ['Code Editing', 'Design Collaboration', 'AI Assistance', 'Workflow Access', 'Deployment Access'];
        break;
      case 'Developer':
        level = 'Limited Workspace';
        defaultFeats = ['Code Editing', 'AI Assistance', 'Deployment Access'];
        break;
      case 'Designer':
        level = 'Limited Workspace';
        defaultFeats = ['Design Collaboration', 'AI Assistance'];
        break;
      case 'QA':
        level = 'Limited Workspace';
        defaultFeats = ['Deployment Access', 'AI Assistance', 'Workflow Access'];
        break;
      case 'Viewer':
        level = 'Read Only';
        defaultFeats = [];
        break;
      default:
        level = 'Limited Workspace';
        defaultFeats = ['Code Editing', 'AI Assistance'];
        break;
    }

    handleUpdateCollaborator(email, {
      role: roleName,
      workspaceAccessLevel: level,
      modulePermissions: mapPublicFeaturesToModules(defaultFeats)
    });
  };

  const handleTogglePublicCollaboratorFeature = (item: any, featureName: string) => {
    const currentFeats: string[] = [];
    if (item.modulePermissions.includes('Monaco Workspace')) currentFeats.push('Code Editing');
    if (item.modulePermissions.includes('UI Components')) currentFeats.push('Design Collaboration');
    if (item.modulePermissions.includes('AI Assist')) currentFeats.push('AI Assistance');
    if (item.modulePermissions.includes('Workflow Engine')) currentFeats.push('Workflow Access');
    if (item.modulePermissions.includes('Preview Runtime')) currentFeats.push('Deployment Access');

    let nextFeats: string[] = [];
    if (currentFeats.includes(featureName)) {
      nextFeats = currentFeats.filter(f => f !== featureName);
    } else {
      nextFeats = [...currentFeats, featureName];
    }

    const nextModules = mapPublicFeaturesToModules(nextFeats);
    handleUpdateCollaborator(item.email, {
      modulePermissions: nextModules
    });
  };

  // Autocomplete matching list
  const filteredSearchUsers = emailQuery.trim() ? users.filter(u => {
    const term = emailQuery.toLowerCase();
    return (
      (u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term)) &&
      !invitedList.some(item => item.email.toLowerCase() === u.email.toLowerCase()) &&
      u.id !== currentUser.id
    )
  }) : [];

  const handleSubmit = async () => {
    const errors: Record<string, string> = {};
    
    if (!newProject.name.trim()) {
      errors.name = isInternalUser 
        ? 'Orchestration workspace name is required' 
        : 'Project name is required';
    }
    if (!newProject.description.trim()) {
      errors.description = isInternalUser 
        ? 'Workspace core description is required' 
        : 'Project short description is required';
    }
    if (!newProject.deadline) {
      errors.deadline = 'Target deadline date is required';
    }
    
    // Strict internal compliance checks
    if (isInternalUser) {
      if (!newProject.isSandbox && !newProject.responsibleAdmin) {
        errors.responsibleAdmin = 'Responsible Admin assignment is mandatory for official orchestration workspaces';
      }
    }

    // Invite users validation check
    if (invitedList.length === 0 && !isInternalUser) {
      // Show light compliance visual check or guide
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    setIsSubmitting(true);

    try {
      // Map registered users in the chip tags to assignedTeam
      const registeredIds = invitedList.filter(item => item.isRegistered && item.id).map(item => item.id!);
      const assignedTeam = Array.from(new Set([currentUser.id, ...registeredIds]));
      const invitedEmails = invitedList.map(item => item.email);

      // Create project payload
      const payload: any = {
        name: newProject.name,
        description: newProject.description,
        deadline: newProject.deadline,
        type: newProject.type,
        assignedTeam: assignedTeam,
        isSandbox: isInternalUser ? newProject.isSandbox : false,
        responsibleAdmin: (isInternalUser && !newProject.isSandbox) ? newProject.responsibleAdmin : '',
        attachments: newProject.files,
        developmentAccessScope: isInternalUser 
          ? newProject.developmentAccessScope 
          : (publicAccessMode === 'Private' ? 'Review Only' : (publicAccessMode === 'Team' ? 'Limited Workspace' : 'Full Workspace')),
        developmentModules: isInternalUser 
          ? newProject.developmentModules 
          : mapPublicFeaturesToModules(publicFeatures),
        blueprintTemplate: newProject.blueprintTemplate,
        collaboratorConfigs: invitedList.map(item => ({
          email: item.email,
          role: item.role,
          workspaceAccessLevel: item.workspaceAccessLevel,
          modulePermissions: item.modulePermissions,
          runtimeVisibility: item.runtimeVisibility,
          reviewAuthority: item.reviewAuthority
        })),
        // Saved variables for orchestration audit trail
        notes: [
          `Workspace Initialised on: ${new Date().toISOString()}`,
          `Role Flow Context: ${isInternalUser ? 'INTERNAL_ORCHESTRATOR' : 'PUBLIC_PRODUCT_BUILDER'}`,
          `Origin Method Selected: ${newProject.bootstrapOption.toUpperCase()}`,
          `Target Ecosystem Profile: ${newProject.type}`,
          // Preparation meta for Role-Based Invitations (Future Specs Part 11 & 13)
          `Meta_Invitation_Roles: ${JSON.stringify(invitedList.map(i => ({ email: i.email, role: i.role, workspaceAccessLevel: i.workspaceAccessLevel, modulePermissions: i.modulePermissions, runtimeVisibility: i.runtimeVisibility, reviewAuthority: i.reviewAuthority })))}`
        ],
        emoji: newProject.type.toLowerCase().includes('bank') ? '🏦' : '⚙️'
      };

      await new Promise(resolve => setTimeout(resolve, 800));
      onCreate(payload, invitedEmails);
    } catch (e: any) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderDefaultAccessScopeSection = () => {
    return (
      <div className="p-4 rounded-2xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] space-y-4 text-left">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Settings className="w-4 h-4 text-indigo-500 animate-spin" style={{ animationDuration: '6s' }} />
            <span className="text-[9.5px] font-black uppercase tracking-widest text-indigo-500 font-mono block">Workspace Access Scope & Module Control</span>
          </div>
          <span className="text-[8px] tracking-wider text-[var(--color-text-tertiary)] bg-[var(--color-bg-secondary)] px-2 py-0.5 rounded font-mono uppercase">Platform Guard</span>
        </div>

        <div className="p-3 bg-[var(--color-bg-secondary)]/30 rounded-xl border border-[var(--color-border-dim)] space-y-3">
          <div className="space-y-1">
            <span className="text-[9px] font-black uppercase tracking-wider text-[var(--color-text-secondary)] font-mono block">Default Project Access Preset</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 font-sans">
              {[
                { id: 'Full Workspace', label: 'Full Access' },
                { id: 'Limited Workspace', label: 'Limited Dev' },
                { id: 'Read Only', label: 'Audit Only' },
                { id: 'Review Only', label: 'Review Gate' }
              ].map(opt => {
                const isSel = newProject.developmentAccessScope === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      let m = [...newProject.developmentModules];
                      if (opt.id === 'Review Only') {
                        m = ['Project Chat', 'Workflow Engine'];
                      } else if (opt.id === 'Read Only') {
                        m = ['Monaco Workspace', 'Debug Panel', 'Notifications'];
                      } else if (opt.id === 'Full Workspace' || opt.id === 'Limited Workspace') {
                        m = [...developerModulesList];
                      }
                      setNewProject(prev => ({ 
                        ...prev, 
                        developmentAccessScope: opt.id as any,
                        developmentModules: m
                      }));
                    }}
                    className={`py-1.5 rounded-lg border text-[9px] font-bold transition-all ${
                      isSel 
                        ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5 font-black shadow-sm' 
                        : 'border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] bg-transparent hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <p className="text-[8px] text-[var(--color-text-tertiary)] italic mt-1 leading-normal font-medium justify-between flex">Sets public or internal collaborators' initial workspace level.</p>
          </div>

          <div className="space-y-1.5 border-t border-[var(--color-border-dim)] pt-3">
            <span className="text-[9px] font-black uppercase tracking-wider text-[var(--color-text-secondary)] font-mono block">Accessible Modules Selector (Engineering Isolation)</span>
            
            <div className="space-y-2.5">
              <div>
                <span className="text-[7.5px] font-black uppercase text-blue-400 font-mono tracking-widest block mb-1">Developer Workspace Modules</span>
                <div className="flex flex-wrap gap-1.5">
                  {developerModulesList.map(modName => {
                    const enabled = newProject.developmentModules.includes(modName);
                    return (
                      <button
                        key={modName}
                        type="button"
                        onClick={() => {
                          const nextMs = enabled 
                            ? newProject.developmentModules.filter(m => m !== modName)
                            : [...newProject.developmentModules, modName];
                          setNewProject(prev => ({ ...prev, developmentModules: nextMs }));
                        }}
                        className={`px-2 py-0.5 rounded-lg border text-[8.5px] font-semibold transition-all ${
                          enabled 
                            ? 'bg-blue-500/10 border-blue-500 text-blue-400' 
                            : 'border-[var(--color-border-dim)] text-gray-500 bg-transparent hover:border-[var(--color-border-strong)]'
                        }`}
                      >
                        {enabled ? '✓ ' : '+ '}{modName}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="text-[7.5px] font-black uppercase text-red-500 font-mono tracking-widest block mb-1">Restricted Infrastructure (Defaults Blocked)</span>
                <div className="flex flex-wrap gap-1.5">
                  {restrictedInfrastructureModulesList.map(modName => {
                    const enabled = newProject.developmentModules.includes(modName);
                    return (
                      <button
                        key={modName}
                        type="button"
                        onClick={() => {
                          const nextMs = enabled 
                            ? newProject.developmentModules.filter(m => m !== modName)
                            : [...newProject.developmentModules, modName];
                          setNewProject(prev => ({ ...prev, developmentModules: nextMs }));
                        }}
                        className={`px-2 py-0.5 rounded-lg border text-[8.5px] font-semibold transition-all ${
                          enabled 
                            ? 'bg-red-500/10 border-red-500 text-red-400 font-black' 
                            : 'border-[var(--color-border-dim)] text-gray-500 bg-transparent hover:border-[var(--color-border-strong)]'
                        }`}
                      >
                        {enabled ? '🔒 ✓ ' : '+ '}{modName}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderPublicCollaborationAccessSection = () => {
    const accessModes = [
      { id: 'Private', label: 'Private Workspace', desc: 'Only explicitly invited collaborators can view or edit this project.' },
      { id: 'Team', label: 'Team Shared Space', desc: 'Pre-invited team members can edit, preview, and contribute directly.' },
      { id: 'Public Collaboration', label: 'Public Collaboration', desc: 'Open workspace. Anyone on the platform can join code sessions.' }
    ];

    const featuresList = [
      { name: 'Code Editing', desc: 'Authorize files editing, Monaco workspace, and custom coding.' },
      { name: 'Design Collaboration', desc: 'Enable UI components editing, styled grids, and screen builders.' },
      { name: 'AI Assistance', desc: 'Access smart AI suggestions, chat assistance, and notifications.' },
      { name: 'Workflow Access', desc: 'Design steps, integrate crons, and setup pipeline automation.' },
      { name: 'Deployment Access', desc: 'Compile codes, build live previews, and coordinate deployments.' }
    ];

    return (
      <div className="p-4 rounded-2xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] space-y-4 text-left">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 w-full">
            <Users className="w-4 h-4 text-emerald-500 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500 font-mono block">Workspace Access Scope & Collaboration</span>
          </div>
          <span className="text-[8px] tracking-wider text-[var(--color-text-tertiary)] bg-[var(--color-bg-secondary)] px-2 py-0.5 rounded font-mono uppercase shrink-0">Beginner Safe</span>
        </div>

        <div className="space-y-4">
          {/* Access Modes Choice */}
          <div className="space-y-1.5">
            <span className="text-[9px] font-black uppercase tracking-wider text-[var(--color-text-secondary)] font-mono block">Workspace Access Level</span>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 font-sans">
              {accessModes.map(mode => {
                const isSel = publicAccessMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setPublicAccessMode(mode.id as any)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      isSel 
                        ? 'border-emerald-500 text-emerald-500 bg-emerald-500/5 font-black shadow-sm ring-1 ring-emerald-500/10' 
                        : 'border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] bg-[var(--color-bg-secondary)]/35 hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    <span className="block font-extrabold uppercase text-[8.5px] tracking-wider text-[var(--color-text-primary)]">{mode.label}</span>
                    <p className="text-[8.5px] text-[var(--color-text-tertiary)] font-medium leading-relaxed mt-1">{mode.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Collaborative Features Select */}
          <div className="space-y-2 border-t border-[var(--color-border-dim)] pt-3">
            <span className="text-[9px] font-black uppercase tracking-wider text-[var(--color-text-secondary)] font-mono block">Project-Level Feature Collaboration Access</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-sans">
              {featuresList.map(feat => {
                const active = publicFeatures.includes(feat.name);
                return (
                  <button
                    key={feat.name}
                    type="button"
                    onClick={() => {
                      const next = active 
                        ? publicFeatures.filter(f => f !== feat.name)
                        : [...publicFeatures, feat.name];
                      setPublicFeatures(next);
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      active 
                        ? 'border-blue-500 text-blue-500 bg-blue-500/5 font-black shadow-sm'
                        : 'border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] bg-transparent hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-blue-500' : 'bg-gray-300'}`} />
                      <span className="font-extrabold uppercase text-[8.5px] tracking-wider text-[var(--color-text-primary)]">{feat.name}</span>
                    </div>
                    <p className="text-[8.5px] text-[var(--color-text-tertiary)] font-medium leading-normal pl-3">{feat.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderPublicCollaboratorExpandedConfig = (item: any) => {
    const roles = ['Owner', 'Editor', 'Developer', 'Designer', 'QA', 'Viewer'];
    const featuresList = [
      { name: 'Code Editing', desc: 'Edits workspace files & runs debugging builds.' },
      { name: 'Design Collaboration', desc: 'Modifies UI screens, draft layouts, and styles.' },
      { name: 'AI Assistance', desc: 'Enables AI-assisted chats and automated smart alerts.' },
      { name: 'Workflow Access', desc: 'Assembles pipelines, tasks, integrations, and crons.' },
      { name: 'Deployment Access', desc: 'Deploys previews, compiles builds, and coordinates releases.' }
    ];

    return (
      <div className="pt-2.5 border-t border-[var(--color-border-dim)] space-y-3 text-left animate-in fade-in slide-in-from-top-1 duration-200">
        {/* Teammate Role Select */}
        <div className="space-y-1">
          <span className="text-[8px] font-black uppercase text-indigo-500 tracking-wider block font-mono">Teammate Role</span>
          <div className="flex flex-wrap gap-1 font-sans">
            {roles.map(r => (
              <button
                key={r}
                type="button"
                onClick={() => handlePublicRoleSelect(item.email, r)}
                className={`px-2 py-0.5 rounded text-[8px] font-bold transition-all border ${
                  item.role === r 
                    ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5 font-extrabold shadow-sm' 
                    : 'border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] hover:border-[var(--color-border-strong)] bg-transparent'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Designation field */}
        <div className="space-y-1">
          <span className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)] tracking-wider block font-mono">Designation / Title</span>
          <input
            type="text"
            className="minput h-7 text-[10px] font-semibold px-2"
            value={item.role ?? ''}
            placeholder="e.g. Lead Designer"
            onChange={e => handleUpdateCollaborator(item.email, { role: e.target.value })}
          />
        </div>

        {/* Features Checklist */}
        <div className="space-y-1.5 border-t border-[var(--color-border-dim)] pt-2">
          <span className="text-[8px] font-black uppercase text-indigo-500 tracking-wider block font-mono">Feature Collaboration Rights</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 font-sans">
            {featuresList.map(feat => {
              let active = false;
              if (feat.name === 'Code Editing') active = item.modulePermissions.includes('Monaco Workspace');
              if (feat.name === 'Design Collaboration') active = item.modulePermissions.includes('UI Components');
              if (feat.name === 'AI Assistance') active = item.modulePermissions.includes('AI Assist');
              if (feat.name === 'Workflow Access') active = item.modulePermissions.includes('Workflow Engine');
              if (feat.name === 'Deployment Access') active = item.modulePermissions.includes('Preview Runtime');

              return (
                <button
                  key={feat.name}
                  type="button"
                  onClick={() => handleTogglePublicCollaboratorFeature(item, feat.name)}
                  className={`p-1.5 rounded border text-left transition-all ${
                    active 
                      ? 'bg-indigo-500/5 border-indigo-500 text-indigo-400 font-extrabold shadow-sm' 
                      : 'border-[var(--color-border-dim)] text-zinc-400 bg-transparent hover:border-[var(--color-border-strong)]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className={`w-1 h-1 rounded-full ${active ? 'bg-indigo-500' : 'bg-gray-300'}`} />
                    <span className="font-extrabold uppercase text-[7.5px] tracking-wider text-[var(--color-text-primary)]">{feat.name}</span>
                  </div>
                  <p className="text-[7.5px] text-[var(--color-text-tertiary)] font-medium leading-normal pl-2">{feat.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // Reusable unified invite tag chip element controller (Parts 4 & 9)
  const renderInviteUsersController = () => {
    const isPublicUser = currentUser.role === 'public_user';

    const handleInviteClick = (e: React.MouseEvent) => {
      if (isPublicUser) {
        e.preventDefault();
        e.stopPropagation();
        setShowBetaModal(true);
      }
    };

    return (
      <div 
        onClick={handleInviteClick}
        className={`p-4 rounded-2xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] space-y-4 text-left ${isPublicUser ? 'cursor-pointer hover:border-indigo-500/30' : ''}`}
      >
        <label className="text-[10px] uppercase font-black text-indigo-500 tracking-wider font-mono flex items-center justify-between">
          <span>Invite Users by Email</span>
          <span className="text-[7.5px] font-bold text-indigo-400 capitalize bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20">Collaborators</span>
        </label>

        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-3.5 w-4 h-4 text-[var(--color-text-tertiary)]" />
            <input
              className={`minput font-semibold text-xs !pl-9 h-11 ${emailError ? 'border-red-500 focus:border-red-600' : 'focus:border-black'}`}
              placeholder={isPublicUser ? "Team collaboration restricted in public beta" : "Search existing users, or type mail address..."}
              type="text"
              value={emailQuery}
              readOnly={isPublicUser}
              onChange={e => {
                if (isPublicUser) return;
                setEmailQuery(e.target.value);
                if (emailError) setEmailError('');
              }}
              onKeyDown={e => {
                if (isPublicUser) return;
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (emailQuery.includes('@')) {
                    handleAddEmail(emailQuery);
                  } else {
                    setEmailError('Please enter a valid email representation');
                  }
                }
              }}
              disabled={isSubmitting}
            />
            {isPublicUser ? (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowBetaModal(true);
                }}
                className="absolute right-2 top-2 h-7 px-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-[9px] font-mono uppercase tracking-widest font-black"
              >
                Invite Users
              </button>
            ) : (
              emailQuery && (
                <button
                  type="button"
                  onClick={() => {
                    if (emailQuery.includes('@')) {
                      handleAddEmail(emailQuery);
                    } else {
                      setEmailError('Valid email format required');
                    }
                  }}
                  className="absolute right-2 top-2 h-7 px-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-[9px] font-mono uppercase tracking-widest font-black"
                >
                  Add invite
                </button>
              )
            )}
          </div>

          {emailError && (
            <p className="text-[9.5px] text-red-500 font-bold leading-normal pl-0.5">{emailError}</p>
          )}

          {/* Autocomplete suggestion dropdown lists */}
          {filteredSearchUsers.length > 0 && (
            <div className="bg-[var(--color-bg-primary)] border border-blue-500/30 rounded-xl shadow-xl max-h-40 overflow-auto divide-y divide-[var(--color-border-dim)] animate-fade-in relative z-20">
              <div className="p-1.5 bg-blue-500/5 text-blue-400 font-bold text-[8px] uppercase tracking-widest pl-3">Registered Users Directory</div>
              {filteredSearchUsers.map(u => (
                <button
                  key={u.id}
                  type="button"
                  className="w-full px-3 py-2 text-left text-xs hover:bg-[var(--color-bg-secondary)] transition-colors flex items-center justify-between"
                  onClick={() => handleAddEmail(u.email, u)}
                >
                  <div className="min-w-0 pr-2">
                    <p className="font-bold text-[11px] text-[var(--color-text-primary)] truncate">{u.name}</p>
                    <p className="text-[9px] text-[var(--color-text-tertiary)] font-mono truncate">{u.email} • {decodeUserRoleLabel(u.role)}</p>
                  </div>
                  <Plus className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                </button>
              ))}
            </div>
          )}

          {/* Lightweight list of Invited Email Chips / Tags */}
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {invitedList.length === 0 ? (
              <p className="text-[9.5px] text-[var(--color-text-tertiary)] italic pl-0.5 leading-normal font-medium">
                No collaborators invited yet. Enter colleagues' emails above to send automatic invitations.
              </p>
            ) : (
              invitedList.map(item => {
                const isExpanded = expandedCollaborator === item.email;
                return (
                  <div 
                    key={item.email} 
                    className="p-3 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] transition-colors hover:border-[var(--color-border-strong)] space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-[9px] font-mono shrink-0 ${
                          item.isRegistered 
                            ? 'bg-emerald-500/10 text-emerald-500' 
                            : 'bg-blue-500/10 text-blue-400'
                        }`}>
                          {item.isRegistered ? 'REG' : 'EXT'}
                        </div>
                        <div className="min-w-0 cursor-pointer" onClick={() => setExpandedCollaborator(isExpanded ? null : item.email)}>
                          <div className="flex items-center gap-1.5">
                            <p className="text-[10px] font-black text-[var(--color-text-primary)] truncate">{item.name || item.email}</p>
                            <span className="text-[7.5px] font-bold text-gray-400 bg-gray-500/10 px-1 py-0.2 rounded font-mono truncate max-w-[80px]">{item.role}</span>
                          </div>
                          <p className="text-[8.5px] text-[var(--color-text-tertiary)] font-mono truncate">
                            {item.email} • <span className="text-indigo-400 font-extrabold">{item.workspaceAccessLevel}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setExpandedCollaborator(isExpanded ? null : item.email)}
                          className={`flex items-center justify-center p-1.5 rounded-lg border text-[9px] font-bold ${
                            isExpanded 
                              ? 'text-indigo-400 bg-indigo-500/5 border-indigo-500/40' 
                              : 'text-[var(--color-text-tertiary)] border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)]'
                          }`}
                          title="Workspace Permissions"
                        >
                          <Settings className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveInvited(item.email)}
                          className="hover:bg-red-500/10 p-1.5 rounded-lg text-red-400 transition-all shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      isInternalUser ? (
                        <div className="pt-2.5 border-t border-[var(--color-border-dim)] space-y-3 text-left animate-in fade-in slide-in-from-top-1 duration-200">
                          {/* Role Presets */}
                          <div className="space-y-1">
                            <span className="text-[8px] font-black uppercase text-indigo-500 tracking-wider block font-mono">Role Presets</span>
                            <div className="flex flex-wrap gap-1 font-sans">
                              {[
                                { label: 'Frontend Developer', level: 'Limited Workspace' as const, m: developerModulesList, vis: 'Scoped' as const, auth: false },
                                { label: 'Runtime Engineer', level: 'Limited Workspace' as const, m: [...developerModulesList, 'Runtime Providers'], vis: 'All' as const, auth: false },
                                { label: 'Debug Reviewer', level: 'Read Only' as const, m: ['Monaco Workspace', 'Debug Panel'], vis: 'Scoped' as const, auth: false },
                                { label: 'AI Workflow Reviewer', level: 'Review Only' as const, m: ['Project Chat', 'Workflow Engine'], vis: 'None' as const, auth: true }
                              ].map(preset => (
                                <button
                                  key={preset.label}
                                  type="button"
                                  onClick={() => {
                                    handleUpdateCollaborator(item.email, {
                                      role: preset.label,
                                      workspaceAccessLevel: preset.level,
                                      modulePermissions: preset.m,
                                      runtimeVisibility: preset.vis,
                                      reviewAuthority: preset.auth
                                    });
                                  }}
                                  className={`px-2 py-0.5 rounded text-[8px] font-bold transition-all ${
                                    item.role === preset.label 
                                      ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5 font-extrabold border' 
                                      : 'border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] hover:border-[var(--color-border-strong)] border bg-transparent'
                                  }`}
                                >
                                  {preset.label.replace(' Developer', '').replace(' Engineer', '').replace(' Reviewer', '')}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Custom Role Input */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <span className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)] tracking-wider block font-mono">Designation</span>
                              <input
                                type="text"
                                className="minput h-7 text-[10px] font-semibold px-2"
                                value={item.role ?? ''}
                                onChange={e => handleUpdateCollaborator(item.email, { role: e.target.value })}
                              />
                            </div>

                            <div className="space-y-1">
                              <span className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)] tracking-wider block font-mono">Access Level</span>
                              <select
                                className="minput h-7 text-[10px] font-bold px-1.5"
                                value={item.workspaceAccessLevel}
                                onChange={e => {
                                  const level = e.target.value as any;
                                  let m = [...item.modulePermissions];
                                  if (level === 'Review Only') {
                                    m = ['Project Chat', 'Workflow Engine'];
                                  } else if (level === 'Read Only') {
                                    m = ['Monaco Workspace', 'Debug Panel', 'Notifications'];
                                  } else if (level === 'Full Workspace' || level === 'Limited Workspace') {
                                    m = [...developerModulesList];
                                  }
                                  handleUpdateCollaborator(item.email, { 
                                    workspaceAccessLevel: level,
                                    modulePermissions: m
                                  });
                                }}
                              >
                                <option value="Full Workspace">Full</option>
                                <option value="Limited Workspace">Limited</option>
                                <option value="Read Only">Read Only</option>
                                <option value="Review Only">Review Only</option>
                              </select>
                            </div>
                          </div>

                          {/* Grouped Modules */}
                          <div className="space-y-1.5">
                            <span className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)] tracking-wider block font-mono">Module Permissions</span>
                            
                            <div className="p-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg space-y-2">
                              {/* Group A: Developer tools */}
                              <div className="space-y-1">
                                <span className="text-[7.5px] font-black uppercase text-blue-400 font-mono tracking-widest block font-bold">Developer Workspace</span>
                                <div className="flex flex-wrap gap-1 font-sans">
                                  {developerModulesList.map(modName => {
                                    const enabled = item.modulePermissions.includes(modName);
                                    return (
                                      <button
                                        key={modName}
                                        type="button"
                                        onClick={() => {
                                          const nextPerms = enabled 
                                            ? item.modulePermissions.filter(m => m !== modName)
                                            : [...item.modulePermissions, modName];
                                          handleUpdateCollaborator(item.email, { modulePermissions: nextPerms });
                                        }}
                                        className={`px-1.5 py-0.2 rounded border text-[8px] font-semibold transition-all ${
                                          enabled 
                                            ? 'bg-blue-500/10 border-blue-500 text-blue-400 shadow-sm' 
                                            : 'border-[var(--color-border-dim)] text-gray-500 bg-transparent hover:border-[var(--color-border-strong)]'
                                        }`}
                                      >
                                        {enabled ? '✓ ' : '+ '}{modName}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Group B: Restricted infrastructure */}
                              <div className="space-y-1">
                                <span className="text-[7.5px] font-black uppercase text-red-400 font-mono tracking-widest block font-bold">Restricted Infrastructure</span>
                                <div className="flex flex-wrap gap-1 font-sans">
                                  {restrictedInfrastructureModulesList.map(modName => {
                                    const enabled = item.modulePermissions.includes(modName);
                                    return (
                                      <button
                                        key={modName}
                                        type="button"
                                        onClick={() => {
                                          const nextPerms = enabled 
                                            ? item.modulePermissions.filter(m => m !== modName)
                                            : [...item.modulePermissions, modName];
                                          handleUpdateCollaborator(item.email, { modulePermissions: nextPerms });
                                        }}
                                        className={`px-1.5 py-0.2 rounded border text-[8px] font-semibold transition-all ${
                                          enabled 
                                            ? 'bg-red-500/10 border-red-500 text-red-400 font-extrabold shadow-sm' 
                                            : 'border-[var(--color-border-dim)] text-gray-500 bg-transparent hover:border-[var(--color-border-strong)]'
                                        }`}
                                      >
                                        {enabled ? '🔒 ✓ ' : '+ '}{modName}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Core features columns */}
                          <div className="grid grid-cols-2 gap-2 border-t border-[var(--color-border-dim)] pt-2">
                            <div className="space-y-1">
                              <span className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)] tracking-wider block font-mono">Runtime Visibility</span>
                              <div className="flex gap-1 font-sans">
                                {['All', 'Scoped', 'None'].map(opt => (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() => handleUpdateCollaborator(item.email, { runtimeVisibility: opt as any })}
                                    className={`flex-1 py-0.5 rounded border text-[8px] font-extrabold uppercase transition-all ${
                                      item.runtimeVisibility === opt 
                                        ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5 font-black shadow-sm'
                                        : 'border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] bg-transparent hover:border-[var(--color-border-strong)]'
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="space-y-1">
                              <span className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)] tracking-wider block font-mono">Review Authority</span>
                              <div className="flex items-center justify-between p-1 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg">
                                <span className="text-[7.5px] text-[var(--color-text-tertiary)] font-bold">Code review check</span>
                                <label className="relative inline-flex items-center cursor-pointer select-none shrink-0">
                                  <input 
                                    type="checkbox" 
                                    checked={!!item.reviewAuthority}
                                    onChange={e => handleUpdateCollaborator(item.email, { reviewAuthority: e.target.checked })}
                                    className="sr-only peer"
                                  />
                                  <div className="w-6 h-3 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[1px] after:left-[1px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-2.5 after:w-2.5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-500"></div>
                                </label>
                              </div>
                            </div>
                          </div>

                          {/* Scoped Access Summary Card */}
                          <div className="mt-2.5 p-2 bg-amber-500/[0.02] border border-dashed border-[var(--color-border-dim)] rounded-lg grid grid-cols-2 gap-3 text-[9px] font-sans">
                            <div>
                              <span className="text-[8px] font-black uppercase text-emerald-400 font-mono tracking-wider block mb-1">✓ Accessible Systems ({item.modulePermissions.filter(p => developerModulesList.includes(p)).length})</span>
                              <ul className="space-y-0.5 text-[var(--color-text-secondary)] font-medium">
                                {developerModulesList.map(modName => {
                                  const hasAccess = item.modulePermissions.includes(modName);
                                  if (!hasAccess) return null;
                                  return (
                                    <li key={modName} className="flex items-center gap-1">
                                      <span className="w-1 h-1 bg-emerald-400 rounded-full shrink-0" />
                                      <span>{modName}</span>
                                    </li>
                                  );
                                })}
                                {item.modulePermissions.filter(p => !developerModulesList.includes(p) && !restrictedInfrastructureModulesList.includes(p)).map(modName => (
                                  <li key={modName} className="flex items-center gap-1">
                                    <span className="w-1 h-1 bg-emerald-400 rounded-full shrink-0" />
                                    <span>{modName}</span>
                                  </li>
                                ))}
                                {item.modulePermissions.filter(p => developerModulesList.includes(p)).length === 0 && (
                                  <li className="text-[var(--color-text-tertiary)] italic">No developer assets assigned</li>
                                )}
                              </ul>
                            </div>
                            <div>
                              <span className="text-[8px] font-black uppercase text-rose-400 font-mono tracking-wider block mb-1">✗ Restricted Systems ({restrictedInfrastructureModulesList.filter(p => !item.modulePermissions.includes(p)).length + developerModulesList.filter(p => !item.modulePermissions.includes(p)).length})</span>
                              <ul className="space-y-0.5 text-[var(--color-text-tertiary)] font-medium">
                                {restrictedInfrastructureModulesList.map(modName => {
                                  const hasAccess = item.modulePermissions.includes(modName);
                                  if (hasAccess) return null;
                                  return (
                                    <li key={modName} className="flex items-center gap-1 opacity-75">
                                      <span className="w-1 h-1 bg-rose-400 rounded-full shrink-0" />
                                      <span>{modName}</span>
                                    </li>
                                  );
                                })}
                                {developerModulesList.map(modName => {
                                  const hasAccess = item.modulePermissions.includes(modName);
                                  if (hasAccess) return null;
                                  return (
                                    <li key={modName} className="flex items-center gap-1 opacity-60">
                                      <span className="w-1 h-1 bg-zinc-500 rounded-full shrink-0" />
                                      <span>{modName}</span>
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          </div>
                        </div>
                      ) : (
                        renderPublicCollaboratorExpandedConfig(item)
                      )
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    );
  };

  // Render Section sub-panels for Bootstrapping (Clean UI helper)
  const renderBootstrapSubpanel = () => {
    return (
      <AnimatePresence mode="wait">
        {newProject.bootstrapOption === 'ai_goal' && isInternalUser && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-3.5 rounded-xl bg-blue-500/5 border border-blue-500/10 space-y-2 text-left"
          >
            <label className="text-[8.5px] font-black text-blue-400 uppercase tracking-widest block font-mono">Explain Goals & System Targets</label>
            <div className="relative">
              <Sparkles className="absolute left-2.5 top-3 w-4 h-4 text-blue-400 animate-pulse" />
              <textarea
                className="minput !pl-9 h-16 text-xs text-blue-400 !bg-[var(--color-bg-primary)] border-blue-500/20 placeholder:text-blue-500/40"
                placeholder="Describe what you want to construct, and the system automatically pre-configures connectors..."
                value={newProject.bootstrapGoal}
                onChange={e => setNewProject(prev => ({ ...prev, bootstrapGoal: e.target.value }))}
              />
            </div>
            <p className="text-[9px] text-[var(--color-text-tertiary)] font-medium">
              ⚡ <strong>Model-Injected:</strong> System maps required skills and hooks dynamically inside your workspace configuration ledger.
            </p>
          </motion.div>
        )}

        {newProject.bootstrapOption === 'template' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-3.5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-2 text-left"
          >
            <label className="text-[8.5px] font-black text-[var(--color-text-tertiary)] uppercase tracking-widest block font-mono">Select Blueprint Template</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {templateBlueprints.map(tmp => {
                const selected = newProject.templateName === tmp.id;
                return (
                  <button
                    key={tmp.id}
                    type="button"
                    onClick={() => setNewProject(prev => ({ ...prev, templateName: tmp.id }))}
                    className={`p-2.5 text-left rounded-lg text-xs border transition-colors ${selected ? 'bg-blue-500/10 border-blue-500 text-blue-400' : 'bg-[var(--color-bg-primary)] hover:border-[var(--color-border-strong)]'}`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="font-bold text-[10px] text-[var(--color-text-primary)] uppercase tracking-wide">{tmp.name}</span>
                      {selected && <Check className="w-3 h-3 text-blue-400" />}
                    </div>
                    <span className="text-[8.5px] text-[var(--color-text-tertiary)] leading-tight">{tmp.desc}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}

        {newProject.bootstrapOption === 'import' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-3.5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-left space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-black uppercase tracking-wider text-[var(--color-text-secondary)] font-mono">Local Source Code Bundle Upload</span>
              <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1.5 bg-blue-500 hover:bg-blue-600 text-white font-bold text-[9px] uppercase tracking-widest rounded-lg flex items-center gap-1.5"
              >
                <Upload className="w-3 h-3" /> Drag & Drop or Browse
              </button>
            </div>

            <input 
              type="file" 
              className="hidden" 
              ref={fileInputRef} 
              multiple 
              onChange={(e) => handleFileUpload(e.target.files)} 
            />

            {newProject.files.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-1.5 border-t border-[var(--color-border-dim)]">
                {newProject.files.map(file => (
                  <div key={file.id} className="flex items-center gap-1.5 px-2 py-0.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg text-[9px] font-mono hover:border-red-500/20">
                    <FileCode className="w-3 h-3 text-blue-500 shrink-0" />
                    <span className="truncate max-w-[120px] font-medium">{file.name}</span>
                    <button 
                      type="button" 
                      onClick={() => setNewProject(prev => ({ ...prev, files: prev.files.filter(f => f.id !== file.id) }))}
                      className="text-red-500 hover:bg-red-50 p-0.5 rounded transition-colors ml-1"
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[8.5px] text-[var(--color-text-tertiary)] italic leading-normal">
                No workspace files attached. Drag zip bundles or configuration files in here directly.
              </p>
            )}
          </motion.div>
        )}

        {newProject.bootstrapOption === 'git' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-3.5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-left space-y-2.5"
          >
            <label className="text-[8.5px] font-black text-[var(--color-text-tertiary)] uppercase tracking-widest block font-mono">Connect Core Git Target Repository</label>
            <div className="flex gap-2">
              <input 
                type="text" 
                className="minput text-xs !bg-[var(--color-bg-primary)] font-semibold" 
                placeholder="e.g. https://github.com/myorg/application-hub.git" 
              />
              <button type="button" className="mbtn pri px-4 text-[9px] font-black uppercase shrink-0">Connect</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  };

  const renderBlueprintSelection = () => {
    return (
      <div className="p-4 rounded-2xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] space-y-4 text-left">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
            <span className="text-[9.5px] font-black uppercase tracking-widest text-indigo-500 font-mono block">Engineering Blueprint (Optional)</span>
          </div>
          <span className="text-[7.5px] font-bold text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-1.5 py-0.2 rounded border border-indigo-500/20">AI Context</span>
        </div>
        <p className="text-[8.5px] text-[var(--color-text-tertiary)] leading-relaxed font-semibold">
          Pre-load a persistent AI-readable framework of system vision, interactive requirements, and component blueprints. This continuously aligns AI coding assist actions.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {[
            { id: 'none', title: 'Start Fresh / Blank', desc: 'No predetermined guidelines. Work from a clean canvas structure.', icon: Folder },
            { id: 'minimal_web', title: 'Minimal Responsive Web', desc: 'Pre-load guidelines for high-density tables, grids, and Tailwind views.', icon: Blocks },
            { id: 'ai_assistant', title: 'AI Chat Workflows', desc: 'Pre-load guidelines for chats, terminal logs, and live agent pipelines.', icon: Cpu },
            { id: 'realtime_operations', title: 'High-Frequency Realtime', desc: 'Pre-load guidelines for custom charts, ticks, and WebSocket sync state.', icon: Network }
          ].map(opt => {
            const IconComp = opt.icon;
            const isSelected = newProject.blueprintTemplate === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setNewProject(prev => ({ ...prev, blueprintTemplate: opt.id as any }))}
                className={`p-3 text-left rounded-xl border text-xs transition-all relative ${
                  isSelected 
                    ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400 font-black ring-1 ring-indigo-500/10' 
                    : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)]'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <IconComp className={`w-3.5 h-3.5 ${isSelected ? 'text-indigo-400' : 'text-[var(--color-text-tertiary)]'}`} />
                  <span className="font-extrabold uppercase text-[8.5px] tracking-wider text-[var(--color-text-primary)]">{opt.title}</span>
                </div>
                <p className="text-[8.5px] text-[var(--color-text-tertiary)] font-medium leading-normal mt-0.5">{opt.desc}</p>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  //=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+
  // INTERNAL / SYSTEM USER PROJECT WORKSPACE BUILDER
  //=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+
  const renderInternalForm = () => {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-1">
        
        {/* LEFT COLUMN: Workspace Identity & Blueprint (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* Section: Basic Identity */}
          <div className="p-4 rounded-2xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] space-y-4 text-left">
            <span className="text-[9px] font-black uppercase tracking-widest text-blue-500 font-mono block">Step 1 — Core Workspace Identity</span>
            
            <div className="mfield">
              <label className="mlabel text-[9.5px]">Workspace / Project Name <span className="text-red-500">*</span></label>
              <input
                className={`minput ${formErrors.name ? 'border-red-500 focus:border-red-600' : 'focus:border-black'}`}
                placeholder="e.g. EDYA Corporate Banking Engine"
                type="text"
                required
                value={newProject.name}
                onChange={e => {
                  setNewProject({ ...newProject, name: e.target.value });
                  if (formErrors.name) setFormErrors(prev => ({ ...prev, name: '' }));
                }}
                disabled={isSubmitting}
              />
              {formErrors.name && <p className="text-[10px] text-red-500 mt-1 font-bold">{formErrors.name}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="mfield">
                <label className="mlabel text-[9.5px]">Target Milestone Deadline <span className="text-red-500">*</span></label>
                <input
                  className={`minput ${formErrors.deadline ? 'border-red-500 focus:border-red-600' : 'focus:border-black'}`}
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={newProject.deadline}
                  onChange={e => {
                    setNewProject({ ...newProject, deadline: e.target.value });
                    if (formErrors.deadline) setFormErrors(prev => ({ ...prev, deadline: '' }));
                  }}
                  disabled={isSubmitting}
                />
                {formErrors.deadline && <p className="text-[10px] text-red-500 mt-1 font-bold">{formErrors.deadline}</p>}
              </div>

              <div className="mfield">
                <label className="mlabel text-[9.5px]">Primary Workspace Ecosystem</label>
                <input
                  type="text"
                  className="minput font-bold text-xs"
                  placeholder="e.g. AI Agent System, Banking App, Compliance Hub"
                  value={newProject.type}
                  onChange={e => setNewProject({ ...newProject, type: e.target.value })}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="mfield">
              <label className="mlabel text-[9.5px]">Core Operational Goal & Scope <span className="text-red-500">*</span></label>
              <textarea
                className={`mtarea h-20 ${formErrors.description ? 'border-red-500 focus:border-red-600' : 'focus:border-black'}`}
                placeholder="Describe the high-level business goals, workflow objectives, and compliance context of this space..."
                required
                value={newProject.description}
                onChange={e => {
                  setNewProject({ ...newProject, description: e.target.value });
                  if (formErrors.description) setFormErrors(prev => ({ ...prev, description: '' }));
                }}
                disabled={isSubmitting}
              ></textarea>
              {formErrors.description && <p className="text-[10px] text-red-500 mt-1 font-bold">{formErrors.description}</p>}
            </div>
          </div>

          {/* Engineering Blueprint Optional Template */}
          {renderBlueprintSelection()}

          {/* Section: Project Bootstrap Origin Choice */}
          <div className="p-4 rounded-2xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-black uppercase tracking-widest text-[#be123c] font-mono block">Step 2 — Project Origin Bootstrap</span>
              <span className="text-[8px] tracking-wider text-[var(--color-text-tertiary)] bg-[var(--color-bg-secondary)] px-2 py-0.5 rounded font-mono">Advanced systems enabled</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {internalBootstrapOptions.map(opt => {
                const IconComp = opt.icon;
                const isSelected = newProject.bootstrapOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setNewProject(prev => ({ 
                        ...prev, 
                        bootstrapOption: opt.id as any,
                        source: opt.id === 'import' ? 'upload' : (opt.id === 'git' ? 'git' : null)
                      }));
                    }}
                    className={`p-3 text-left rounded-xl border text-xs transition-all relative ${
                      isSelected 
                        ? 'bg-blue-500/10 border-blue-500 text-blue-400' 
                        : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    {opt.highlights && (
                      <span className="absolute top-2 right-2 flex h-1.5 w-1.5 pointer-events-none">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-blue-500"></span>
                      </span>
                    )}
                    <div className="flex items-center gap-2 mb-1">
                      <IconComp className={`w-3.5 h-3.5 ${isSelected ? 'text-blue-400 animate-pulse' : 'text-[var(--color-text-tertiary)]'}`} />
                      <span className="font-extrabold uppercase text-[9.5px] text-[var(--color-text-primary)] tracking-wider">{opt.label}</span>
                    </div>
                    <p className="text-[9px] text-[var(--color-text-tertiary)] font-medium leading-relaxed mt-0.5">{opt.desc}</p>
                  </button>
                );
              })}
            </div>

            {/* Sub-panels based on dynamic bootstrap choice */}
            {renderBootstrapSubpanel()}
          </div>
        </div>

        {/* RIGHT COLUMN: Governance, Accountability, Team and Presets (5 cols) */}
        <div className="lg:col-span-12 xl:col-span-5 space-y-5 lg:col-start-1 lg:row-start-2 xl:col-start-8 xl:col-span-12 xl:row-start-1">
          
          {/* Section: Sandbox toggles & responsible admin assignment */}
          <div className="p-4 rounded-2xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] space-y-4 text-left">
            <span className="text-[9px] font-black uppercase tracking-widest text-[#10b981] font-mono block">Step 3 — Actionable Accountability</span>

            <div className="flex items-center justify-between p-3 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/50">
              <div className="space-y-0.5 max-w-[70%]">
                <span className="text-[9.5px] font-black uppercase tracking-wider text-[var(--color-text-primary)] font-mono block">Sandbox Prototype Exception</span>
                <p className="text-[8.5px] text-[var(--color-text-tertiary)] leading-relaxed font-semibold">Enable temporary isolated testing environments with zero mandatory admin oversight.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer select-none shrink-0">
                <input 
                  type="checkbox" 
                  checked={!!newProject.isSandbox}
                  onChange={e => {
                    const val = e.target.checked;
                    setNewProject(prev => ({
                      ...prev,
                      isSandbox: val,
                      responsibleAdmin: val ? '' : prev.responsibleAdmin
                    }));
                    if (formErrors.responsibleAdmin) setFormErrors(prev => ({ ...prev, responsibleAdmin: '' }));
                  }}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-gray-600 peer-checked:bg-blue-500"></div>
              </label>
            </div>

            {!newProject.isSandbox ? (
              <div className="space-y-2 border-t border-[var(--color-border-dim)] pt-3.5">
                <label className="text-[9.5px] uppercase font-black text-[var(--color-text-tertiary)] tracking-wider font-mono flex items-center justify-between">
                  <span>Responsible Org Admin <span className="text-red-500">*</span></span>
                  <span className="text-[7.5px] font-bold text-blue-400 uppercase tracking-widest bg-blue-500/10 px-1.5 py-0.2 rounded border border-blue-500/20">Operational Oversight</span>
                </label>
                <select
                  className={`minput font-bold text-xs pr-10 cursor-pointer ${formErrors.responsibleAdmin ? 'border-red-500 focus:border-red-600' : 'focus:border-black'}`}
                  value={newProject.responsibleAdmin || ''}
                  onChange={e => {
                    setNewProject(prev => ({ ...prev, responsibleAdmin: e.target.value }));
                    if (formErrors.responsibleAdmin) setFormErrors(prev => ({ ...prev, responsibleAdmin: '' }));
                  }}
                  disabled={isSubmitting}
                >
                  <option value="">-- Assign Senior Corporate Admin --</option>
                  {combinedAdmins.map(adm => (
                    <option key={adm.email} value={adm.email}>
                      {adm.name} ({adm.email}) [{adm.role}]
                    </option>
                  ))}
                </select>
                {formErrors.responsibleAdmin && (
                  <p className="text-[10px] text-red-500 mt-1 font-bold">{formErrors.responsibleAdmin}</p>
                )}
                <div className="p-2.5 rounded-lg border border-blue-500/15 bg-blue-500/5 text-blue-400 font-medium text-[8.5px] leading-relaxed">
                  💡 <strong>Responsible Admin Scope:</strong> Admin owns operational policy, receives reports, coordinates skill studio publishes, and serves as contact.
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-lg border border-dashed border-orange-500/30 bg-orange-500/5 text-[8.5px] text-orange-400 leading-normal">
                ⚠️ Sandbox limits applied: Advanced audit logs, governance validation gates, and organisational sharing options are disabled on unmonitored experiments.
              </div>
            )}
          </div>

          {/* Section: Invite Users by Email workflow replacement */}
          {renderInviteUsersController()}

          {/* Section: Default Workspace Access Scope */}
          {renderDefaultAccessScopeSection()}

          {/* Section: Optional Runtime Preferences */}
          <div className="p-4 rounded-2xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] space-y-4 text-left">
            <span className="text-[9px] font-black uppercase tracking-widest text-amber-500 font-mono block">Step 5 — Runtime Orchestration Prefs</span>

            <div className="space-y-3">
              <div 
                onClick={() => toggleRuntimePreference('guided')}
                className={`p-3 rounded-xl border cursor-pointer select-none text-left transition-colors ${
                  newProject.runtimePreferences.includes('guided') 
                    ? 'bg-blue-500/5 border-blue-500/20 text-[var(--color-text-primary)]' 
                    : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)]'
                }`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider font-mono">Guided-First Workflows</span>
                  <input type="checkbox" checked={newProject.runtimePreferences.includes('guided')} readOnly className="h-3 w-3 rounded text-blue-500" />
                </div>
                <p className="text-[8.5px] text-[var(--color-text-tertiary)] font-medium leading-relaxed">
                  Inject interactive checkpoint step validation gates for security and engineering integrity checks before commits.
                </p>
              </div>

              <div 
                onClick={() => toggleRuntimePreference('autonomous')}
                className={`p-3 rounded-xl border cursor-pointer select-none text-left transition-colors ${
                  newProject.runtimePreferences.includes('autonomous') 
                    ? 'bg-blue-500/5 border-blue-500/20 text-[var(--color-text-primary)]' 
                    : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)]'
                }`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider font-mono">Autonomous Orchestration</span>
                  <input type="checkbox" checked={newProject.runtimePreferences.includes('autonomous')} readOnly className="h-3 w-3 rounded text-blue-500" />
                </div>
                <p className="text-[8.5px] text-[var(--color-text-tertiary)] font-medium leading-relaxed">
                  Authorise autonomous backend loop executions, dynamic consensus triggers, and auto-triage workflows natively.
                </p>
              </div>

              <div className="p-3 bg-[var(--color-bg-secondary)]/40 border border-[var(--color-border-dim)] rounded-xl space-y-2">
                <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono block">Future Architectural Scope (v2.0)</span>
                <p className="text-[8px] text-[var(--color-text-tertiary)] leading-tight">
                  This workspace structure supports workspace cloning, orchestration graph inheritance, deployment presets, and shared AI assistants out of the box.
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>
    );
  };

  //=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+
  // PUBLIC USER PRODUCT BUILDING BOARD EXPERIENCE
  //=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+
  const renderPublicForm = () => {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-1">
        
        {/* LEFT COLUMN: Approachable Product Details & Bootstrap (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* Section: Simple App definition */}
          <div className="p-5 rounded-2xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] space-y-4 text-left">
            <div className="flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-blue-500 animate-pulse" />
              <span className="text-[9.5px] font-black uppercase tracking-widest text-blue-500 font-mono block">Step 1 — Product Idea & Scope</span>
            </div>

            <div className="mfield">
              <label className="mlabel text-[10px] font-bold text-[var(--color-text-secondary)]">What is your project's name? <span className="text-red-500">*</span></label>
              <input
                className={`minput h-11 text-xs font-semibold ${formErrors.name ? 'border-red-500 focus:border-red-600' : 'focus:border-black'}`}
                placeholder="e.g. My SaaS Product, E-commerce Store, Mobile Fitness"
                type="text"
                required
                value={newProject.name}
                onChange={e => {
                  setNewProject({ ...newProject, name: e.target.value });
                  if (formErrors.name) setFormErrors(prev => ({ ...prev, name: '' }));
                }}
                disabled={isSubmitting}
              />
              {formErrors.name && <p className="text-[10px] text-red-500 mt-1 font-bold">{formErrors.name}</p>}
            </div>

            {/* Pill layout selector for "What are you building?" */}
            <div className="mfield space-y-1.5">
              <label className="mlabel text-[10px] font-bold text-[var(--color-text-secondary)]">What are you building?</label>
              <div className="flex flex-wrap gap-2">
                {buildingPills.map(pill => {
                  const active = newProject.type === pill.value;
                  return (
                    <button
                      key={pill.value}
                      type="button"
                      onClick={() => setNewProject(prev => ({ ...prev, type: pill.value }))}
                      className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-all ${
                        active 
                          ? 'bg-blue-500 border-blue-600 text-white shadow-md shadow-blue-500/10'
                          : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)]'
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mfield">
              <label className="mlabel text-[10px] font-bold text-[var(--color-text-secondary)]">Operational Goal & Description <span className="text-red-500">*</span></label>
              <textarea
                className={`mtarea h-24 text-xs font-semibold leading-relaxed ${formErrors.description ? 'border-red-500 focus:border-red-600' : 'focus:border-black'}`}
                placeholder="Briefly explain what this application does, its features, and goals. Our platform will configure necessary assets automatically."
                required
                value={newProject.description}
                onChange={e => {
                  setNewProject({ ...newProject, description: e.target.value });
                  if (formErrors.description) setFormErrors(prev => ({ ...prev, description: '' }));
                }}
                disabled={isSubmitting}
              ></textarea>
              {formErrors.description && <p className="text-[10px] text-red-500 mt-1 font-bold">{formErrors.description}</p>}
            </div>
          </div>

          {/* Engineering Blueprint Optional Template */}
          {renderBlueprintSelection()}

          {/* Section: Simple bootstrap options (Part 7) */}
          <div className="p-5 rounded-2xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-[#be123c]" />
                <span className="text-[9.5px] font-black uppercase tracking-widest text-[#be123c] font-mono block">Step 2 — How would you like to build?</span>
              </div>
              <span className="text-[8px] tracking-wider text-[var(--color-text-tertiary)] bg-[var(--color-bg-secondary)] px-2 py-0.5 rounded font-mono">Select Start Path</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {publicBootstrapOptions.map(opt => {
                const IconComp = opt.icon;
                const isSelected = newProject.bootstrapOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setNewProject(prev => ({ 
                        ...prev, 
                        bootstrapOption: opt.id as any,
                        source: opt.id === 'import' ? 'upload' : (opt.id === 'git' ? 'git' : null)
                      }));
                    }}
                    className={`p-3.5 text-left rounded-xl border text-xs transition-all relative ${
                      isSelected 
                        ? 'bg-blue-500/10 border-blue-500 text-blue-400' 
                        : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <IconComp className={`w-3.5 h-3.5 ${isSelected ? 'text-blue-400' : 'text-[var(--color-text-tertiary)]'}`} />
                      <span className="font-extrabold uppercase text-[9px] text-[var(--color-text-primary)] tracking-wider">{opt.label}</span>
                    </div>
                    <p className="text-[9px] text-[var(--color-text-tertiary)] font-medium leading-relaxed mt-0.5">{opt.desc}</p>
                  </button>
                );
              })}
            </div>

            {/* Conditional Upload / Template panels */}
            {renderBootstrapSubpanel()}
          </div>
        </div>

        {/* RIGHT COLUMN: Team Invites & Milestone Deadline (5 cols) */}
        <div className="lg:col-span-12 xl:col-span-5 space-y-5 lg:col-start-1 lg:row-start-2 xl:col-start-8 xl:col-span-12 xl:row-start-1">
          
          {/* Section: Email chip tag system */}
          {renderInviteUsersController()}

          {/* Section: Feature Access Scope & Collaboration */}
          {renderPublicCollaborationAccessSection()}

          {/* Section: Milestones & Calendar deadline picker */}
          <div className="p-5 rounded-2xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] space-y-3.5 text-left">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-emerald-500 animate-pulse" />
              <span className="text-[9.5px] font-black uppercase tracking-widest text-emerald-500 font-mono block">Step 4 — Target Deadline Target</span>
            </div>

            <div className="mfield">
              <label className="mlabel text-[10px] font-bold text-[var(--color-text-secondary)]">Milestone Delivery Date <span className="text-red-500">*</span></label>
              <input
                className={`minput h-11 text-xs font-semibold cursor-pointer ${formErrors.deadline ? 'border-red-500 focus:border-red-600' : 'focus:border-black'}`}
                type="date"
                required
                min={new Date().toISOString().split('T')[0]}
                value={newProject.deadline}
                onChange={e => {
                  setNewProject({ ...newProject, deadline: e.target.value });
                  if (formErrors.deadline) setFormErrors(prev => ({ ...prev, deadline: '' }));
                }}
                disabled={isSubmitting}
              />
              {formErrors.deadline && <p className="text-[10px] text-red-500 mt-1 font-bold">{formErrors.deadline}</p>}
            </div>

            <div className="p-3 rounded-xl border border-blue-500/10 bg-blue-500/5 text-blue-400 font-bold text-[8.5px] leading-relaxed">
              💡 <strong>Consensus Rule:</strong> Assigning a target milestone deadline helps build timeline timelines, automated daily crons, and tracks teammate tasks.
            </div>
          </div>
        </div>

      </div>
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2.5">
          <EdyaLogo size={18} animateState={isSubmitting ? "thinking" : "static"} variant="currentColor" />
          <div className="text-left">
            <h2 className="text-xs uppercase font-black tracking-[var(--tracking-platform)] text-[var(--color-text-primary)] font-platform-heading">
              {isInternalUser ? "Orchestration Workspace Engine" : "Create Your Product"}
            </h2>
            <p className="text-[9px] text-[var(--color-text-tertiary)] uppercase tracking-[var(--tracking-system)] font-semibold mt-0.5 font-system-label">
              {isInternalUser 
                ? "Define your decentralised AI sandbox environment, pipelines, and audit controls" 
                : "Initialise your project, map collaborate scopes, and boot-up developer workspace"}
            </p>
          </div>
        </div>
      }
      maxWidth="max-w-4xl"
      zIndex={120}
      footer={
        <div className="flex justify-end gap-3 w-full border-t border-[var(--color-border-dim)] pt-4 px-1">
          <button 
            className="mbtn ghost h-10 px-6 text-xs font-bold uppercase tracking-wider" 
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button 
            className="mbtn pri h-10 px-8 text-xs font-black uppercase tracking-widest bg-[#007AFF] hover:bg-[#0062CC] border-[#007AFF] text-white rounded-xl shadow-lg transition-all" 
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <div className="flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Creating...</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-200" />
                <span>{isInternalUser ? "Initialise Workspace" : "Launch Product Space"}</span>
              </div>
            )}
          </button>
        </div>
      }
    >
      {isInternalUser ? renderInternalForm() : renderPublicForm()}
      {showBetaModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[500] animate-in fade-in duration-150">
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl max-w-sm w-full p-6 shadow-2xl mx-4 text-center space-y-4">
            <h3 className="text-sm font-black uppercase tracking-wider text-red-500">Not Allowed in Beta Version</h3>
            <p className="text-[11px] text-[var(--color-text-secondary)] font-semibold leading-relaxed">
              Team collaboration is not available during the public beta.
            </p>
            <button
              type="button"
              onClick={() => setShowBetaModal(false)}
              className="w-full py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-xs font-bold transition-all uppercase tracking-wider"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};
