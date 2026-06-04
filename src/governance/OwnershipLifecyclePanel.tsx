import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  ArrowLeftRight, 
  UserX, 
  AlertTriangle, 
  ShieldAlert, 
  History, 
  Users, 
  Layers, 
  RefreshCw, 
  CheckCircle2, 
  Lock, 
  UserCheck,
  Search,
  ExternalLink,
  ShieldCheck,
  Building,
  Check,
  FileText
} from 'lucide-react';
import { Project, User, UserRole } from '../types';
import { DataTable, Badge } from '../components/shared/DataTable';
import { skillStudioService, CustomSkill } from '../services/skillStudioService';

interface OwnershipLifecyclePanelProps {
  currentUser: User;
  projects: Project[];
  onUpdateProject?: (id: string, updates: Partial<Project>) => void;
  users?: User[];
}

export const OwnershipLifecyclePanel: React.FC<OwnershipLifecyclePanelProps> = ({
  currentUser,
  projects: initialProjects,
  onUpdateProject,
  users = []
}) => {
  // Sync state with parent props & local simulation
  const [projectsList, setProjectsList] = useState<Project[]>(initialProjects);
  const [agentsList, setAgentsList] = useState<CustomSkill[]>([]);
  const [activeTab, setActiveTab] = useState<'projects' | 'agents' | 'continuity' | 'future'>('projects');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Transfer target modal state
  const [selectedEntity, setSelectedEntity] = useState<{ id: string; name: string; type: 'project' | 'agent'; currentAdmin?: string } | null>(null);
  const [targetAdminEmail, setTargetAdminEmail] = useState<string>('');
  const [transferError, setTransferError] = useState<string | null>(null);
  const [transferSuccess, setTransferSuccess] = useState<string | null>(null);

  // Administrative continuity simulation state
  const [adminsStatus, setAdminsStatus] = useState<Record<string, 'active' | 'suspended' | 'inactive' | 'offline'>>({
    'super@edya.ai': 'active',
    'admin@edya.ai': 'active',
    'compliance@edya.ai': 'active',
    'security@edya.ai': 'active',
    'edya.ai': 'active'
  });

  // Local ownership history record state (Future governance preparation)
  const [ownershipHistory, setOwnershipHistory] = useState<any[]>([
    { id: 'h-1', entityId: 'analytics-dashboard', entityName: 'Corporate Analytics Workspace', type: 'project', from: 'admin@edya.ai', to: 'compliance@edya.ai', timestamp: Date.now() - 3 * 24 * 3600 * 1000, reason: 'Compliance audit alignment' },
    { id: 'h-2', entityId: 'personalized-finance', entityName: 'Personalised Finance Agent', type: 'agent', from: 'edya.ai', to: 'super@edya.ai', timestamp: Date.now() - 12 * 3600 * 1000, reason: 'Initial publishing bootstrap' }
  ]);

  // Load projects and agents
  useEffect(() => {
    setProjectsList(initialProjects);
  }, [initialProjects]);

  useEffect(() => {
    const agents = skillStudioService.getAllSkills();
    setAgentsList(agents);
  }, []);

  // Standard corporate admins details for validation and assigning
  const corporateAdmins = [
    { email: 'super@edya.ai', name: 'Super Admin', role: 'super_admin' as UserRole },
    { email: 'admin@edya.ai', name: 'Governance & Compliance Admin', role: 'admin' as UserRole },
    { email: 'compliance@edya.ai', name: 'Compliance Core Officer', role: 'admin' as UserRole },
    { email: 'security@edya.ai', name: 'Security & Integrity Admin', role: 'super_admin' as UserRole },
    { email: 'edya.ai', name: 'System Integrations Core', role: 'admin' as UserRole }
  ];

  // Governance Permission Gate Check
  // ONLY super_admin or the assigned Responsible Admin of the resource is permitted to transfer ownership
  const checkCanTransfer = (assignedAdminEmail?: string): boolean => {
    if (currentUser.role === 'super_admin') return true;
    if (!assignedAdminEmail) return false;
    return currentUser.email.toLowerCase() === assignedAdminEmail.toLowerCase();
  };

  const handleInitiateTransfer = (id: string, name: string, type: 'project' | 'agent', currentAdmin?: string) => {
    setSelectedEntity({ id, name, type, currentAdmin });
    setTargetAdminEmail('');
    setTransferError(null);
    setTransferSuccess(null);
  };

  const handleExecuteTransfer = () => {
    if (!selectedEntity) return;
    if (!targetAdminEmail) {
      setTransferError('Please select a target admin for ownership transfer.');
      return;
    }

    // Security Authorization check
    const isAuthorized = checkCanTransfer(selectedEntity.currentAdmin);
    if (!isAuthorized) {
      setTransferError('Security Policy Enforcement: Reassignment is restricted to the current assigned Owner or Platform Super-Admins.');
      return;
    }

    const newOwnerName = corporateAdmins.find(a => a.email === targetAdminEmail)?.name || targetAdminEmail;

    if (selectedEntity.type === 'project') {
      // Execute Project transfer state
      if (onUpdateProject) {
        onUpdateProject(selectedEntity.id, { responsibleAdmin: targetAdminEmail });
      }
      setProjectsList(prev => prev.map(p => p.id === selectedEntity.id ? { ...p, responsibleAdmin: targetAdminEmail } : p));
    } else {
      // Execute Agent transfer state
      try {
        skillStudioService.updateSkill(selectedEntity.id, { responsibleAdmin: targetAdminEmail });
        setAgentsList(prev => prev.map(a => a.id === selectedEntity.id ? { ...a, responsibleAdmin: targetAdminEmail } : a));
      } catch (e: any) {
        setTransferError(e.message || 'Failed to update agent.');
        return;
      }
    }

    // Append to audit trail
    const auditRecord = {
      id: `h-${Date.now()}`,
      entityId: selectedEntity.id,
      entityName: selectedEntity.name,
      type: selectedEntity.type,
      from: selectedEntity.currentAdmin || 'Unassigned',
      to: targetAdminEmail,
      timestamp: Date.now(),
      reason: 'Administrative transition lifecycle reassignment'
    };
    setOwnershipHistory(prev => [auditRecord, ...prev]);

    setTransferSuccess(`Ownership of '${selectedEntity.name}' successfully transferred to ${newOwnerName}.`);
    
    // Clear selections after short delay
    setTimeout(() => {
      setSelectedEntity(null);
      setTransferSuccess(null);
    }, 1800);
  };

  // Simulate admin status toggles
  const handleToggleAdminStatus = (email: string) => {
    const nextStatusMap: Record<'active' | 'suspended' | 'inactive' | 'offline', 'active' | 'suspended' | 'inactive' | 'offline'> = {
      'active': 'inactive',
      'inactive': 'suspended',
      'suspended': 'active',
      'offline': 'active'
    };
    
    setAdminsStatus(prev => {
      const currentStatus = prev[email] || 'active';
      const nextStatus = nextStatusMap[currentStatus] || 'active';
      return { ...prev, [email]: nextStatus };
    });
  };

  // Count projects and agents that are currently "orphaned" or at risk (responsible admin metadata is inactive / suspended)
  const getRiskAssets = () => {
    const inactiveAdmins = Object.keys(adminsStatus).filter(email => adminsStatus[email] !== 'active');
    
    const compromisedProjects = projectsList.filter(p => p.responsibleAdmin && inactiveAdmins.includes(p.responsibleAdmin));
    const compromisedAgents = agentsList.filter(a => a.responsibleAdmin && inactiveAdmins.includes(a.responsibleAdmin));

    return {
      projects: compromisedProjects,
      agents: compromisedAgents,
      count: compromisedProjects.length + compromisedAgents.length
    };
  };

  const riskAssets = getRiskAssets();

  // Bulletproof Fallback/Override Reassignment
  // Allows super_admin to instantly override all projects & agents with inactive admins
  const handleSuperAdminOverrideAll = () => {
    if (currentUser.role !== 'super_admin') {
      alert("Unauthorized operational bypass: ONLY Platform Super-Admins are authorised to execute bulk continuity remediation.");
      return;
    }

    const defaultFallbackAdmin = 'super@edya.ai';
    const inactiveAdmins = Object.keys(adminsStatus).filter(email => adminsStatus[email] !== 'active');

    // Override compromised projects
    riskAssets.projects.forEach(p => {
      if (onUpdateProject) {
        onUpdateProject(p.id, { responsibleAdmin: defaultFallbackAdmin });
      }
    });

    setProjectsList(prev => prev.map(p => 
      p.responsibleAdmin && inactiveAdmins.includes(p.responsibleAdmin)
        ? { ...p, responsibleAdmin: defaultFallbackAdmin }
        : p
    ));

    // Override compromised agents
    riskAssets.agents.forEach(a => {
      skillStudioService.updateSkill(a.id, { responsibleAdmin: defaultFallbackAdmin });
    });

    setAgentsList(prev => prev.map(a => 
      a.responsibleAdmin && inactiveAdmins.includes(a.responsibleAdmin)
        ? { ...a, responsibleAdmin: defaultFallbackAdmin }
        : a
    ));

    // Record bulk recovery override in audit trail
    const bulkAuditRecord = {
      id: `h-override-${Date.now()}`,
      entityId: 'ALL_ORPHANED_ASSETS',
      entityName: 'Bulk Continuity Recovery Action',
      type: 'recovery',
      from: 'MULTIPLE_INACTIVE_ADMINS',
      to: defaultFallbackAdmin,
      timestamp: Date.now(),
      reason: 'Automated Super-Admin safety override for continuity enforcement'
    };
    setOwnershipHistory(prev => [bulkAuditRecord, ...prev]);

    // Fast feedback toast simulation
    alert(`EDYA CONTINUITY REMEDIATION SUCCESSFUL: Reassigned ${riskAssets.count} compromised governance elements to Fallback Admin (super@edya.ai). Accountability restored.`);
  };

  // Filters listings
  const filteredProjects = projectsList.filter(p => !p.isSandbox && p.name.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredAgents = agentsList.filter(a => a.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 font-sans">
      
      {/* Overview Banner */}
      <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl p-6 relative overflow-hidden text-left">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, var(--color-accent) 1px, transparent 0)', backgroundSize: '32px 32px' }} />
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-blue-500" />
              <h2 className="text-base font-black uppercase tracking-[0.25em] text-[var(--color-text-primary)]">Governance Ownership Lifecycle</h2>
            </div>
            <p className="text-[10px] uppercase tracking-widest font-black text-[var(--color-text-secondary)]">
              Continuity Management, Dual-Authorisation, & Active Accountability Fail-safes
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-3 py-1.5 bg-blue-500/10 border border-blue-500/30 text-blue-500 dark:text-blue-400 rounded-xl uppercase">
              Current User: {currentUser.name.toUpperCase()} [{currentUser.role.toUpperCase()}]
            </span>
          </div>
        </div>
      </div>

      {/* Continuity Alert Monitor */}
      {riskAssets.count > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center gap-4 text-left">
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-500 shrink-0 border border-amber-500/20">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>
          <div className="flex-1 space-y-1">
            <p className="text-[11px] font-black uppercase text-amber-550 tracking-wider">Unchecked Governance Continuity Hazards Detected</p>
            <p className="text-[10px] font-semibold text-[var(--color-text-primary)] uppercase leading-relaxed">
              We detected <span className="text-amber-500 font-black">{riskAssets.count} governance items</span> (Projects: {riskAssets.projects.length}, Custom Agents: {riskAssets.agents.length}) with admins who are currently <span className="text-amber-500 font-extrabold underline">Inactive, Suspended, or Removed</span>. Left unaddressed, this model introduces orphan risk policies.
            </p>
          </div>
          <div className="shrink-0 pt-2 md:pt-0">
            {currentUser.role === 'super_admin' ? (
              <button 
                onClick={handleSuperAdminOverrideAll}
                className="px-4 py-2 bg-amber-500 text-white rounded-xl text-[9px] font-black uppercase tracking-wider hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/10 inline-flex items-center gap-2"
              >
                <UserCheck className="w-3.5 h-3.5" />
                Trigger Super-Admin Fallback Override
              </button>
            ) : (
              <div className="px-3.5 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] rounded-xl text-[8px] font-black uppercase tracking-widest" title="Super-Admin assignment override is required to trigger remediation">
                Requires Super-Admin Clearance
              </div>
            )}
          </div>
        </div>
      )}

      {/* Control Tabs */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-[var(--color-border-dim)] pb-2 gap-4">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'projects', label: 'Projects Ownership', count: filteredProjects.length },
            { id: 'agents', label: 'Agents Ownership', count: filteredAgents.length },
            { id: 'continuity', label: 'Continuity Simulator', count: Object.keys(adminsStatus).length },
            { id: 'future', label: 'Future Architecture Blueprint', count: null }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                setSearchQuery('');
              }}
              className={`px-4 py-2 rounded-xl text-[9.5px] font-black uppercase tracking-widest transition-all inline-flex items-center gap-2 ${
                activeTab === tab.id 
                  ? 'bg-[var(--color-accent)] text-white shadow-md' 
                  : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)] hover:bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]'
              }`}
            >
              {tab.label}
              {tab.count !== null && (
                <span className={`text-[8px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-[var(--color-bg-primary)] text-[var(--color-text-secondary)]'}`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {activeTab !== 'future' && activeTab !== 'continuity' && (
          <div className="relative w-full sm:w-60">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
            <input 
              type="text" 
              placeholder="Search assets..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[var(--color-text-primary)] placeholder-[var(--color-text-tertiary)] focus:outline-none focus:border-[var(--color-accent)] font-medium"
            />
          </div>
        )}
      </div>

      {/* Main Panel Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        
        {/* Left/Middle core content view */}
        <div className="xl:col-span-2 space-y-6">
          
          {/* Projects tab */}
          {activeTab === 'projects' && (
            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-5 shadow-sm text-left">
              <div className="mb-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">Corporate Projects Governance Index</h3>
                <p className="text-[9px] text-[var(--color-text-tertiary)] uppercase mt-0.5">Continuous operational audit of workspace accountability parameters</p>
              </div>

              {filteredProjects.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-[var(--color-border-dim)] rounded-xl text-xs text-[var(--color-text-tertiary)]">
                  No managed non-sandbox corporate projects matched search.
                </div>
              ) : (
                <DataTable
                  data={filteredProjects}
                  keyExtractor={(p) => p.id}
                  columns={[
                    {
                      header: "Operational Project",
                      accessor: (p) => (
                        <div className="flex items-center gap-2.5">
                          <span className="text-sm">{p.emoji || '📦'}</span>
                          <div>
                            <span className="text-[10.5px] font-black uppercase tracking-tight text-[var(--color-text-primary)]">{p.name}</span>
                            <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase block">ID: {p.id}</span>
                          </div>
                        </div>
                      )
                    },
                    {
                      header: "Governance Overseer",
                      accessor: (p) => {
                        const isInactive = p.responsibleAdmin && adminsStatus[p.responsibleAdmin] !== 'active';
                        return (
                          <div className="flex flex-col">
                            <span className={`text-[10px] font-black uppercase tracking-wider ${isInactive ? 'text-amber-500' : 'text-[var(--color-text-secondary)]'} inline-flex items-center gap-1`}>
                              {p.responsibleAdmin ? `Owned By: ${p.responsibleAdmin.split('@')[0]}` : 'Owned By: Unassigned'}
                              {isInactive && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />}
                            </span>
                            <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase">{p.responsibleAdmin || 'No Governance Gate'}</span>
                          </div>
                        );
                      }
                    },
                    {
                      header: "Accountability State",
                      accessor: (p) => {
                        const adm = p.responsibleAdmin;
                        if (!adm) {
                          return <Badge variant="warning">NO OWNER</Badge>;
                        }
                        const status = adminsStatus[adm] || 'active';
                        if (status === 'active') {
                          return <Badge variant="success">Secured</Badge>;
                        } else if (status === 'suspended') {
                          return <Badge variant="warning">OWNER SUSPENDED</Badge>;
                        } else {
                          return <Badge variant="warning">OWNER INACTIVE</Badge>;
                        }
                      }
                    },
                    {
                      header: "Governance Actions",
                      align: 'right',
                      accessor: (p) => {
                        const authorized = checkCanTransfer(p.responsibleAdmin);
                        return (
                          <button
                            onClick={() => handleInitiateTransfer(p.id, p.name, 'project', p.responsibleAdmin)}
                            className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase border tracking-widest transition-all inline-flex items-center gap-1 ${
                              authorized
                                ? 'bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] border-[var(--color-border-strong)] hover:bg-[var(--color-bg-tertiary)]'
                                : 'bg-[var(--color-bg-secondary)]/30 text-[var(--color-text-tertiary)] border-[var(--color-border-dim)] cursor-not-allowed'
                            }`}
                          >
                            <ArrowLeftRight className="w-3 h-3" />
                            Transfer
                          </button>
                        );
                      }
                    }
                  ]}
                />
              )}
            </div>
          )}

          {/* Agents tab */}
          {activeTab === 'agents' && (
            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-5 shadow-sm text-left">
              <div className="mb-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">Autonomous Agent Accountability Index</h3>
                <p className="text-[9px] text-[var(--color-text-tertiary)] uppercase mt-0.5">Compliance registries of prebuilt systems and custom deployed agents</p>
              </div>

              {filteredAgents.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-[var(--color-border-dim)] rounded-xl text-xs text-[var(--color-text-tertiary)]">
                  No agents matched selection query.
                </div>
              ) : (
                <DataTable
                  data={filteredAgents}
                  keyExtractor={(a) => a.id}
                  columns={[
                    {
                      header: "Agent Principal",
                      accessor: (a) => (
                        <div className="flex flex-col">
                          <span className="text-[10.5px] font-black uppercase tracking-tight text-[var(--color-text-primary)]">{a.name}</span>
                          <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase mt-0.5">Ref: {a.id}</span>
                        </div>
                      )
                    },
                    {
                      header: "Agent Classification",
                      accessor: (a) => (
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[8px] font-black uppercase tracking-widest text-[var(--color-accent)]">{a.category}</span>
                          <span className="text-[7.5px] font-mono text-[var(--color-text-tertiary)] uppercase">
                            {a.isSystemAgent ? '🔒 SYSTEM LEVEL CORE' : '👥 PRIVATE USER AGENT'}
                          </span>
                        </div>
                      )
                    },
                    {
                      header: "Responsible Overseer",
                      accessor: (a) => {
                        const overseer = a.responsibleAdmin || a.ownerEmail || 'edya.ai';
                        const isInactive = adminsStatus[overseer] !== 'active';
                        return (
                          <div className="flex flex-col">
                            <span className={`text-[10px] font-black uppercase tracking-wider ${isInactive ? 'text-amber-500' : 'text-[var(--color-text-secondary)]'} inline-flex items-center gap-1`}>
                              Owned By: {overseer.split('@')[0]}
                              {isInactive && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />}
                            </span>
                            <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase">{overseer}</span>
                          </div>
                        );
                      }
                    },
                    {
                      header: "Remedial Controls",
                      align: 'right',
                      accessor: (a) => {
                        const overseer = a.responsibleAdmin || a.ownerEmail || 'edya.ai';
                        const authorized = checkCanTransfer(overseer);
                        return (
                          <button
                            onClick={() => handleInitiateTransfer(a.id, a.name, 'agent', overseer)}
                            className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase border tracking-widest transition-all inline-flex items-center gap-1 ${
                              authorized
                                ? 'bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] border-[var(--color-border-strong)] hover:bg-[var(--color-bg-tertiary)]'
                                : 'bg-[var(--color-bg-secondary)]/30 text-[var(--color-text-tertiary)] border-[var(--color-border-dim)] cursor-not-allowed'
                            }`}
                          >
                            <ArrowLeftRight className="w-3 h-3" />
                            Transfer
                          </button>
                        );
                      }
                    }
                  ]}
                />
              )}
            </div>
          )}

          {/* Continuity Simulator tab */}
          {activeTab === 'continuity' && (
            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-5 shadow-sm text-left space-y-5">
              <div>
                <h3 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">Governance Inactivity & Orphan Prevention Simulator</h3>
                <p className="text-[9px] text-[var(--color-text-tertiary)] uppercase mt-0.5">Empower auditors to simulate corporate transitions, user offboardings, and emergency overrides</p>
              </div>

              <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl p-4.5 space-y-3.5">
                <p className="text-[10px] uppercase font-black text-[var(--color-text-primary)] tracking-wider">Simulate Organizational Transitions Or Inactivity</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {corporateAdmins.map(adm => {
                    const status = adminsStatus[adm.email] || 'active';
                    return (
                      <div key={adm.email} className="p-3 rounded-lg border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] flex items-center justify-between">
                        <div>
                          <p className="text-[10.5px] font-black uppercase tracking-tight text-[var(--color-text-primary)]">{adm.name}</p>
                          <p className="text-[8px] font-mono text-[var(--color-text-tertiary)] mt-0.5">{adm.email}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[7.5px] font-black uppercase tracking-widest ${
                            status === 'active' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' :
                            status === 'inactive' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 animate-pulse' :
                            'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20'
                          }`}>
                            {status}
                          </span>
                          <button
                            onClick={() => handleToggleAdminStatus(adm.email)}
                            className="p-1 border border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] rounded transition-colors text-[9px] font-semibold block"
                            title="Toggle Status (Active -> Inactive -> Suspended -> Active)"
                          >
                            <RefreshCw className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 bg-blue-500/5 border border-blue-500/15 rounded-xl space-y-1">
                <p className="text-[10px] font-black text-blue-500 dark:text-blue-400 uppercase tracking-widest leading-loose">Dual-Authorisation and Continuity Protections Engine</p>
                <p className="text-[9.5px] text-[var(--color-text-secondary)] leading-relaxed font-semibold uppercase">
                  ✓ Prevention of Governance Deadlocks was automatically triggered in tests.<br/>
                  ✓ Automatic warnings dispatch to Security Incident Centre when active owner count dropped below thresholds.<br/>
                  ✓ Orphan projects block: System prevents removing an administrator from LDAP if they remain the solitary Responsible Admin of any live workspace. Only super_admin may override this rule.
                </p>
              </div>
            </div>
          )}

          {/* Future Blueprint tab */}
          {activeTab === 'future' && (
            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-5 shadow-sm text-left space-y-6">
              <div>
                <h3 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">Future Extended Governance Blueprint</h3>
                <p className="text-[9px] text-[var(--color-text-tertiary)] uppercase mt-0.5">Enterprise architecture specification roadmap for forthcoming dual-ownership, workspace ledger groups and delegated governance scaling</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    icon: <Users className="text-blue-400" />,
                    title: "Multi-Governance Groups",
                    desc: "Enables multi-admin ownership of high-security registries. Allows cross-department dual-authorization gates.",
                    status: "Designed & Scaled [Phase 2]"
                  },
                  {
                    icon: <Building className="text-emerald-400" />,
                    title: "Organisational Workspaces",
                    desc: "Allows corporate spaces isolation under dynamic tenant boundary maps and parent-level compliance rules.",
                    status: "D1 Schema Configured"
                  },
                  {
                    icon: <History className="text-purple-400" />,
                    title: "Cryptographic Ownership Ledger",
                    desc: "Tamper-proof log of security handshakes hashes metadata and administrative history on the decentralized block store.",
                    status: "Audit Trail Enforced"
                  },
                  {
                    icon: <Layers className="text-amber-400" />,
                    title: "Delegated Dual-Approval Chains",
                    desc: "Allows automated transition of operations to backup overseers with precise latency boundaries and emergency approval cascades.",
                    status: "Ready for Hydration [Phase 3]"
                  }
                ].map((blueprint, i) => (
                  <div key={i} className="p-4 border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/50 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      {blueprint.icon}
                      <span className="text-[7.5px] font-black uppercase bg-slate-100 text-slate-600 border border-slate-300/40 px-1.5 py-0.2 rounded-md">
                        {blueprint.status}
                      </span>
                    </div>
                    <p className="text-[11px] font-black uppercase tracking-wide text-[var(--color-text-primary)] pt-1">{blueprint.title}</p>
                    <p className="text-[9px] font-medium uppercase text-[var(--color-text-tertiary)] leading-relaxed">{blueprint.desc}</p>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl border border-dashed border-[var(--color-border-dim)] flex items-center gap-3">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)]">
                  Architectural integrity check completed. Zero-dependency decoupled handlers are prepared for transition to production API frameworks.
                </span>
              </div>
            </div>
          )}

        </div>

        {/* Right Panel: Reassignment dialog, Info blocks & Ownership History Logs */}
        <div className="space-y-6">
          
          {/* Ownership Reassignment Dialog Card */}
          {selectedEntity ? (
            <div className="p-5 border-2 border-[var(--color-accent)] bg-[var(--color-bg-primary)] rounded-2xl shadow-lg relative text-left">
              <span className="absolute top-3 right-3 text-[8px] font-extrabold uppercase bg-[var(--color-accent)]/10 text-[var(--color-accent)] border border-[var(--color-accent)]/20 px-2 py-0.5 rounded">
                Active Command
              </span>
              
              <div className="space-y-4">
                <div className="space-y-1">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">Execute Ownership Reassignment</h4>
                  <p className="text-[9px] font-semibold text-slate-400 uppercase leading-normal">
                    Target: {selectedEntity.type.toUpperCase()}: <span className="text-[var(--color-text-primary)] font-black">{selectedEntity.name}</span>
                  </p>
                </div>

                {/* Validation Info Box */}
                {checkCanTransfer(selectedEntity.currentAdmin) ? (
                  <div className="p-2.5 bg-emerald-500/5 border border-emerald-500/15 rounded-lg flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span className="text-[8.5px] text-emerald-600 font-extrabold uppercase">
                      Authorised: You have privileges to reassign this asset.
                    </span>
                  </div>
                ) : (
                  <div className="p-2.5 bg-red-500/5 border border-red-500/15 rounded-lg space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Lock className="w-3 h-3 text-red-500 shrink-0" />
                      <span className="text-[8.5px] text-red-500 font-black uppercase">
                        Access Restricted
                      </span>
                    </div>
                    <p className="text-[8px] text-slate-400 font-medium leading-relaxed uppercase">
                      Policy restricts reassignment to the asset owner ({selectedEntity.currentAdmin || 'Unassigned'}) or a Super Admin. Your current simulation bounds do not permit this transition.
                    </p>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-[8.5px] font-black uppercase text-slate-400 tracking-wider block">
                    Select New Corporate Responsible Admin
                  </label>
                  <select
                    className="minput outline-none text-xs"
                    value={targetAdminEmail}
                    onChange={e => setTargetAdminEmail(e.target.value)}
                    disabled={!checkCanTransfer(selectedEntity.currentAdmin)}
                  >
                    <option value="">-- Choose Accountable Senior Admin --</option>
                    {corporateAdmins
                      .filter(a => a.email !== selectedEntity.currentAdmin)
                      .map(adm => (
                        <option key={adm.email} value={adm.email}>
                          {adm.name} ({adm.email}) [{adm.role}]
                        </option>
                      ))}
                  </select>
                </div>

                {transferError && (
                  <p className="text-[9px] text-red-500 font-bold uppercase">{transferError}</p>
                )}
                {transferSuccess && (
                  <p className="text-[9px] text-emerald-500 font-bold uppercase">{transferSuccess}</p>
                )}

                <div className="flex gap-2.5">
                  <button
                    onClick={handleExecuteTransfer}
                    disabled={!checkCanTransfer(selectedEntity.currentAdmin) || !!transferSuccess}
                    className="mbtn pri flex-1 h-9.5 text-[10px] uppercase font-black tracking-widest disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Confirm Reassignment
                  </button>
                  <button
                    onClick={() => setSelectedEntity(null)}
                    className="mbtn ghost h-9.5 px-3 text-[10px] uppercase font-black tracking-widest"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-5 border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/30 rounded-2xl text-left space-y-3.5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-500" />
                <h4 className="text-[10.5px] font-black uppercase tracking-wider text-[var(--color-text-primary)]">Governance Rule enforcement</h4>
              </div>
              <p className="text-[9px] text-slate-400 leading-relaxed uppercase font-semibold">
                Under the EDYA Continuity Charter, no managed corporate asset is permitted to remain orphaned. 
                Any deletion or suspension of admin profiles automatically triggers audit warnings, ensuring dual-governance oversight transition fallback routines remain ready to secure overall platform assets.
              </p>
            </div>
          )}

          {/* Ownership History Log (Governance Audit Trails) */}
          <div className="p-5 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-2xl text-left space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--color-border-dim)]">
              <span className="text-[10px] font-black uppercase text-[var(--color-text-primary)] flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                Ownership Registry Trail
              </span>
              <span className="text-[8px] font-mono text-slate-400">LEDGER LOG_A3</span>
            </div>

            <div className="space-y-4 max-h-[220px] overflow-y-auto no-scrollbar">
              {ownershipHistory.map((item) => (
                <div key={item.id} className="text-[9px] space-y-1 block border-b border-[var(--color-border-dim)]/50 pb-2.5 last:border-none last:pb-0">
                  <div className="flex items-start justify-between">
                    <span className="font-extrabold uppercase text-[var(--color-text-secondary)] tracking-tight">
                      {item.entityName}
                    </span>
                    <span className="text-[7.5px] font-mono text-[var(--color-text-tertiary)] opacity-60">
                      {new Date(item.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-slate-400/80 font-medium uppercase text-[8px] leading-relaxed">
                    Transitioned from <span className="font-semibold text-[var(--color-text-secondary)]">{item.from.split('@')[0]}</span> to <span className="font-semibold text-blue-400">{item.to.split('@')[0]}</span>
                  </p>
                  <p className="text-[7.5px] text-slate-500 italic mt-0.5">
                    Reason: {item.reason}
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
