import { 
  Activity, 
  History, 
  Brain, 
  Cpu, 
  Settings2, 
  Box, 
  Database, 
  Terminal, 
  FileCode, 
  Layers, 
  Unplug, 
  Scale, 
  ShieldCheck, 
  Server as ServerIcon, 
  Square, 
  ListTodo, 
  HardDrive, 
  Lock, 
  Key, 
  Globe, 
  Link2, 
  FileText, 
  Play, 
  RefreshCcw,
  Eye,
  Bot,
  Zap,
  UserCheck,
  BarChart3,
  SlidersHorizontal,
  Presentation
} from 'lucide-react';
import { CodeworkGearIcon as Wrench } from '../components/CodeworkGearIcon';
import { UserRole } from '../types';

export const WORKFORCE_RUNTIME_MAP: Record<string, { label: string, icon: any, tabs: { id: any, label: string, icon: any, roles?: UserRole[] }[] }> = {
  overview: {
    label: 'Overview',
    icon: Activity,
    tabs: [
      { id: 'overview', label: 'Workforce Monitoring', icon: Eye, roles: ['developer', 'admin', 'super_admin'] },
      { id: 'workforce-analytics', label: 'Workforce Analytics', icon: BarChart3, roles: ['developer', 'admin', 'super_admin'] },
      { id: 'agents', label: 'Agent Profiles', icon: Bot, roles: ['developer', 'admin', 'super_admin'] }
    ]
  },
  assignments: {
    label: 'Workforce Assignments',
    icon: Terminal,
    tabs: [
      { id: 'coding', label: 'Coding Workforce', icon: FileCode, roles: ['developer', 'admin', 'super_admin'] },
      { id: 'agent-assignments', label: 'Agent Assignments', icon: UserCheck, roles: ['developer', 'admin', 'super_admin'] },
      { id: 'communication', label: 'Execution Teams', icon: Layers, roles: ['developer', 'admin', 'super_admin'] },
      { id: 'triggers', label: 'Workforce Triggers', icon: Zap, roles: ['developer', 'admin', 'super_admin'] }
    ]
  }
};

export const INFRA_CONTROL_MAP: Record<string, { label: string, icon: any, tabs: { id: any, label: string, icon: any, roles?: UserRole[] }[] }> = {
  credentials: {
    label: 'Secrets & Keys',
    icon: Key,
    tabs: [
      { id: 'secrets', label: 'Infrastructure & Keys', icon: Key, roles: ['super_admin', 'admin', 'developer'] },
    ]
  },
  integrations: {
    label: 'Integrations',
    icon: Link2,
    tabs: [
      { id: 'external-workspace', label: 'External Workspace', icon: Globe, roles: ['admin', 'super_admin'] },
      { id: 'artifact-intelligence', label: 'Artifact Intelligence', icon: Presentation, roles: ['developer', 'admin', 'super_admin'] }
    ]
  }
};

export const EDYA_CORE_MAP: Record<string, { label: string, icon: any, tabs: { id: any, label: string, icon: any, roles?: UserRole[] }[] }> = {
  compute: {
    label: 'Compute Pools',
    icon: Box,
    tabs: [
      { id: 'runtime-providers', label: 'Provider Credentials', icon: Box, roles: ['admin', 'super_admin'] },
      { id: 'model-registry', label: 'Model Capabilities', icon: Database, roles: ['developer', 'admin', 'super_admin'] }
    ]
  },
  pipelines: {
    label: 'Execution Blueprints',
    icon: FileCode,
    tabs: [
      { id: 'workflow-templates', label: 'Workflow Blueprints', icon: FileCode, roles: ['developer', 'admin', 'super_admin'] },
      { id: 'config-versions', label: 'Operational History', icon: History, roles: ['admin', 'super_admin'] }
    ]
  },
  intelligence: {
    label: 'Core Assets',
    icon: Database,
    tabs: [
      { id: 'datasets', label: 'Datasets', icon: FileText, roles: ['developer', 'admin', 'super_admin'] },
      { id: 'training', label: 'Training Jobs', icon: Activity, roles: ['developer', 'admin', 'super_admin'] }
    ]
  }
};

export const RUNTIME_INTEL_MAP: Record<string, { label: string, icon: any, tabs: { id: any, label: string, icon: any, roles?: UserRole[] }[] }> = {
  runtime: {
    label: 'Cluster Environment',
    icon: Brain,
    tabs: [
      { id: 'infrastructure', label: 'Operational Nodes', icon: ServerIcon, roles: ['developer', 'admin', 'super_admin'] },
      { id: 'internal-services', label: 'Service Inventory', icon: Cpu, roles: ['developer', 'admin', 'super_admin'] },
      { id: 'runtime', label: 'Project Intelligence', icon: Settings2, roles: ['developer', 'admin', 'super_admin'] },
      { id: 'tool-registry', label: 'Action Inventory', icon: Wrench, roles: ['developer', 'admin', 'super_admin'] },
      { id: 'chat-diagnostics', label: 'Chat Diagnostics', icon: Terminal, roles: ['developer', 'admin', 'super_admin', 'reviewer', 'system_user'] }
    ]
  },
  orchestration: {
    label: 'Active Flows',
    icon: Layers,
    tabs: [
      { id: 'orchestration', label: 'Project Logic', icon: Layers, roles: ['developer', 'admin', 'super_admin'] },
      { id: 'runtime-assignments', label: 'Runtime Mapping', icon: Unplug, roles: ['developer', 'admin', 'super_admin'] },
      { id: 'workspaces', label: 'Operational Sandboxes', icon: Square, roles: ['developer', 'admin', 'super_admin'] },
      { id: 'memory-systems', label: 'Operational Context', icon: HardDrive, roles: ['developer', 'admin', 'super_admin'] },
      { id: 'execution-queues', label: 'Task Flows', icon: ListTodo, roles: ['developer', 'admin', 'super_admin'] }
    ]
  }
};

export const OPERATIONS_MAP: Record<string, { label: string, icon: any, tabs: { id: any, label: string, icon: any, roles?: UserRole[] }[] }> = {
  operations: {
    label: 'Operational Control',
    icon: Play,
    tabs: [
      { id: 'simulations', label: 'Simulated Workflows', icon: Play, roles: ['developer', 'admin', 'super_admin'] },
      { id: 'refinements', label: 'Operational Refinement', icon: RefreshCcw, roles: ['developer', 'admin', 'super_admin'] }
    ]
  }
};

export const GOVERNANCE_MAP: Record<string, { label: string, icon: any, tabs: { id: any, label: string, icon: any, roles?: UserRole[] }[] }> = {
  governance: {
    label: 'Platform Rules',
    icon: ShieldCheck,
    tabs: [
      { id: 'policies', label: 'Operational Policies', icon: Scale, roles: ['admin', 'super_admin'] },
      { id: 'remediation', label: 'Remediation Governance', icon: SlidersHorizontal, roles: ['developer', 'admin', 'super_admin'] },
      { id: 'safeguards', label: 'Behavioural Shadows / Shields', icon: Lock, roles: ['admin', 'super_admin'] },
      { id: 'repo-policies', label: 'Project Governance', icon: Scale, roles: ['admin', 'super_admin'] },
      { id: 'sandbox-rules', label: 'Sandbox Environment', icon: ShieldCheck, roles: ['developer', 'admin', 'super_admin'] }
    ]
  }
};

export const VIEW_LABELS: Record<string, string> = {
  builder: 'Engine',
  chats: 'Conversations',
  projects: 'Projects',
  users: 'Workspace Users',
  log: 'System Logs',
  teamchat: 'Team Communication',
  history: 'Execution History',
  activity: 'Activity',
  settings: 'Settings',
  edya_chat: 'Chat',
  operations: 'Operations',
  onboarding: 'Onboarding',
  notifications_full: 'Workspace Centre',
  feedback_management: 'Feedback Triage',
  admin_panel: 'Hello EDYA Panel',
  edya_core: 'EDYA Core'
};
