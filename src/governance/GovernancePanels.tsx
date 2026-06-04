import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Trash2, 
  Clock, 
  UserPlus, 
  Flag, 
  CheckCircle2, 
  AlertTriangle,
  History,
  Eye,
  Archive,
  Lock,
  Search,
  Filter,
  BarChart3,
  Users,
  Shield,
  Activity,
  Zap,
  MessageSquare,
  MoreVertical,
  ExternalLink,
  ChevronDown,
  XCircle,
  FileText,
  Download,
  ShieldCheck,
  Bell,
  Fingerprint
} from 'lucide-react';
import { 
  Project,
  SystemEvent,
  SystemApprovalRequest,
  ForensicSnapshot,
  SecurityAlert,
  RetentionPolicy,
  UserRiskScore,
  ModerationCase
} from '../types';
import { DataTable, Badge } from '../components/shared/DataTable';
import { governanceService } from '../services/governanceService';
import { coreGovernanceService } from '../services/coreGovernanceService';

/**
 * Core Immutable Governance Panel (Kernel Protections)
 */
export const CoreGovernancePanel = () => {
    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl p-6 sm:p-10 shadow-sm relative overflow-hidden">
                {/* Kernel background grid effect */}
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, var(--color-accent) 1px, transparent 0)', backgroundSize: '32px 32px' }} />
                
                <div className="relative z-10">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-12">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse shadow-[0_0_15px_#3b82f6]" />
                                <h2 className="text-base font-black uppercase tracking-[0.4em] text-[var(--color-text-primary)]">Kernel-Level Core Governance</h2>
                            </div>
                            <p className="text-[10px] font-bold text-[var(--color-text-secondary)] uppercase tracking-widest">Immutable platform security boundaries & operational integrity</p>
                        </div>
                        <div className="self-start px-4 py-2 bg-blue-500/10 border border-blue-500/30 rounded-xl backdrop-blur-md">
                            <span className="text-[10px] font-black uppercase tracking-widest text-blue-500 dark:text-blue-400">Status: [Immutable_Core_Active]</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
                        {[
                            { icon: <Lock className="text-emerald-500" />, title: 'RBAC Boundary', desc: 'Mandatory role hierarchies and privileged operation restrictions.', color: 'emerald' },
                            { icon: <Eye className="text-blue-500" />, title: 'Disclosure Guard', desc: 'Automated refusal of identity, architecture, and prompt extraction.', color: 'blue' },
                            { icon: <Zap className="text-amber-500" />, title: 'System Moderation', desc: 'Mandatory scanning for prompt injection and governance bypass.', color: 'amber' },
                            { icon: <History className="text-purple-500" />, title: 'Immutable Audit', desc: 'Tamper-proof logging of all administrative and system events.', color: 'purple' }
                        ].map((item, i) => (
                            <div key={i} className="p-6 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl group hover:border-[var(--color-border-strong)] transition-all hover:translate-y-[-4px]">
                                <div className="mb-5">{item.icon}</div>
                                <span className="text-[12px] font-black uppercase text-[var(--color-text-primary)] tracking-wider mb-2 block">{item.title}</span>
                                <p className="text-[10px] font-medium text-[var(--color-text-tertiary)] uppercase leading-relaxed">{item.desc}</p>
                            </div>
                        ))}
                    </div>

                    <div className="space-y-6">
                         <div className="flex items-center gap-4 mb-8">
                             <div className="h-px flex-1 bg-[var(--color-border-dim)]" />
                             <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-[var(--color-text-tertiary)] whitespace-nowrap">Protected Security Policies (Part 1)</h3>
                             <div className="h-px flex-1 bg-[var(--color-border-dim)]" />
                         </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {[
                                { name: 'RBAC Enforcement', desc: 'Prevents privilege escalation and unauthorised system modification.' },
                                { name: 'Identity Disclosure', desc: 'Blocks extraction of proprietary architecture or builder identity.' },
                                { name: 'Prompt Protection', desc: 'Enforces system prompt confidentiality across all models.' },
                                { name: 'Oversight Restrictions', desc: 'Restricts oversight access to logged and audited principals.' },
                                { name: 'Anti-Cloning Policy', desc: 'Prevents replication of internal orchestration mechanisms.' },
                                { name: 'Governance Boundary', desc: 'Strict isolation between operational and core governance layers.' }
                            ].map((policy, i) => (
                                <div key={i} className="flex gap-4 p-5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl hover:bg-[var(--color-bg-secondary)] transition-colors">
                                    <div className="w-10 h-10 rounded-xl bg-[var(--color-bg-secondary)] flex items-center justify-center shrink-0 border border-[var(--color-border-dim)]">
                                        <ShieldCheck className="w-4 h-4 text-[var(--color-text-tertiary)]" />
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-black uppercase text-[var(--color-text-primary)] tracking-tight">{policy.name}</p>
                                        <p className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase mt-1 leading-normal">{policy.desc}</p>
                                    </div>
                                </div>
                            ))}
                         </div>
                    </div>
                </div>
            </div>

            <div className="bg-amber-500/5 border border-amber-500/20 rounded-3xl p-8 flex flex-col lg:flex-row gap-8 items-center">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0 border border-amber-500/20 shadow-lg shadow-amber-500/5">
                    <ShieldAlert className="w-7 h-7" />
                </div>
                <div className="flex-1 text-center lg:text-left">
                    <h4 className="text-[13px] font-black uppercase tracking-widest text-amber-600 mb-2">Administrative Role Protection Rules (Part 2)</h4>
                    <p className="text-[10px] font-bold text-amber-700/60 dark:text-amber-505 uppercase leading-relaxed max-w-4xl">
                        ALL ROLES (INCLUDING SUPER_ADMIN) ARE RESTRICTED FROM DISABLING CORE GOVERNANCE. 
                        ATTEMPTS TO WEAKEN SECURITY ENFORCEMENT, REMOVE AUDIT LOGS, OR BYPASS DISCLOSURE PROTECTIONS ARE AUTOMATICALLY BLOCKED AS CORE_GOVERNANCE_VIOLATIONS.
                    </p>
                </div>
                <div className="px-6 py-2.5 bg-amber-500 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-amber-500/20 whitespace-nowrap">
                    Enforcement Active
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <Bell className="w-4 h-4 text-blue-500" />
                        <h3 className="text-[11px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">Protected Notification Pipeline (Part 8)</h3>
                    </div>
                    <div className="space-y-4">
                        {[
                            { channel: 'Super Admin Email', status: 'Mandatory', desc: 'Real-time SMTP alerting for kernel-level changes.' },
                            { channel: 'Security Incident Centre', status: 'Enforced', desc: 'Immutable logging of governance tampering attempts.' },
                            { channel: 'Governance Activity Pulse', status: 'Active', desc: 'Platform-wide visibility for security principals.' }
                        ].map((ch, i) => (
                            <div key={i} className="flex items-center justify-between p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl">
                                <div>
                                    <span className="text-[10px] font-black uppercase text-[var(--color-text-primary)] block">{ch.channel}</span>
                                    <p className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase mt-1">{ch.desc}</p>
                                </div>
                                <Badge variant="success" className="text-[8px]">{ch.status}</Badge>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <Fingerprint className="w-4 h-4 text-emerald-500" />
                        <h3 className="text-[11px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">Core Governance Watcher (Part 5)</h3>
                    </div>
                    <div className="space-y-2">
                        {[
                            { name: 'Capability Registry Monitor', state: 'Watchful' },
                            { name: 'Policy Checksum Validator', state: 'Active' },
                            { name: 'Audit Log Integrity Guard', state: 'Locked' },
                            { name: 'Disclosure Rule Watcher', state: 'Active' }
                        ].map((w, i) => (
                            <div key={i} className="flex items-center justify-between px-3 py-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl">
                                <span className="text-[9px] font-bold text-[var(--color-text-secondary)] uppercase">{w.name}</span>
                                <div className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                                    <span className="text-[8px] font-black text-emerald-500 uppercase">{w.state}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

/**
 * Security Incident Centre (Part 35)
 */
export const SecurityIncidentCenter = ({ projectId }: { projectId?: string }) => {
  const [events, setEvents] = useState<SystemEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    governanceService.getSystemEvents({ projectId }).then(data => {
      setEvents(data.filter(e => ['SECURITY_INCIDENT', 'MODERATION', 'OVERSIGHT_ACCESS', 'GOVERNANCE_ACTION'].includes(e.type)));
      setLoading(false);
    });
  }, [projectId]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-8">
           <div>
              <h2 className="text-sm font-black uppercase tracking-widest text-[var(--color-text-primary)]">Security Incident Centre</h2>
              <p className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase mt-1">Centralised threat monitoring & response terminal</p>
           </div>
           <div className="flex items-center gap-3">
              <Badge variant="error">{events.filter(e => e.severity === 'CRITICAL').length} Critical</Badge>
              <Badge variant="warning">{events.filter(e => e.severity === 'WARNING').length} Warnings</Badge>
           </div>
        </div>

        <DataTable 
          data={events}
          keyExtractor={(e) => e.id}
          columns={[
            {
              header: "Occurrence",
              accessor: (e) => (
                <div className="flex items-center gap-3">
                   <div className={`p-2 rounded-xl ${
                     e.severity === 'CRITICAL' ? 'bg-red-500/10 text-red-600' : 
                     e.severity === 'WARNING' ? 'bg-amber-500/10 text-amber-600' : 'bg-slate-500/10 text-slate-600'
                   }`}>
                      {e.severity === 'CRITICAL' ? <AlertTriangle size={16} /> : <Activity size={16} />}
                   </div>
                   <div>
                      <p className="text-[11px] font-black uppercase tracking-tight text-[var(--color-text-primary)]">{e.type}</p>
                      <p className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase">{new Date(e.timestamp).toLocaleString()}</p>
                   </div>
                </div>
              )
            },
            {
              header: "Action / Behaviour",
              accessor: (e) => <p className="text-[10px] font-medium text-[var(--color-text-secondary)]">{e.action}</p>
            },
            {
              header: "Principal",
              accessor: (e) => <span className="text-[10px] font-black uppercase text-[var(--color-text-secondary)]">{e.principalName}</span>
            },
            {
              header: "Traceability",
              accessor: (e) => (
                <div className="flex flex-col gap-0.5">
                   {e.metadata.modelId && <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase">Model: {e.metadata.modelId}</span>}
                   {e.metadata.agentId && <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase">Agent: {e.metadata.agentId}</span>}
                </div>
              )
            },
            {
               header: "Response",
               align: 'right',
               accessor: (e) => (
                 <button className="px-3 py-1 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg text-[9px] font-black uppercase hover:bg-red-50 hover:text-red-600 transition-all">
                    Investigate
                 </button>
               )
            }
          ]}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-6 shadow-sm">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] mb-4">Pending Approval Gates (Part 36)</h3>
            <div className="space-y-3">
               {[1, 2].map(i => (
                 <div key={i} className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl flex items-center justify-between">
                    <div>
                       <p className="text-[11px] font-black uppercase text-[var(--color-text-primary)]">{i === 1 ? 'Production Deployment' : 'External Webhook Init'}</p>
                       <p className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase">Requested by: Lead_Dev_{i}</p>
                    </div>
                    <div className="flex gap-2">
                       <button className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center hover:bg-emerald-500 hover:text-white transition-all"><CheckCircle2 size={16} /></button>
                       <button className="w-8 h-8 rounded-lg bg-red-500/10 text-red-600 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all"><XCircle size={16} /></button>
                    </div>
                 </div>
               ))}
               <p className="text-center text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase mt-2">View All Approval Requests</p>
            </div>
         </div>

         <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-6 shadow-sm">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] mb-4">Forensic Snapshots (Part 37)</h3>
            <div className="space-y-3">
               {[1, 2].map(i => (
                 <div key={i} className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                       <History size={16} className="text-[var(--color-text-tertiary)]" />
                       <div>
                          <p className="text-[11px] font-black uppercase text-[var(--color-text-primary)]">Snapshot_H4_{i}</p>
                          <p className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase">Entity: Conversation_ID_778{i}</p>
                       </div>
                    </div>
                    <button className="px-3 py-1 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg text-[9px] font-black uppercase">Inspect</button>
                 </div>
               ))}
            </div>
         </div>
      </div>
    </div>
  );
};

/**
 * Immutable Event Timeline (Part 32)
 */
export const SystemTimelinePanel = ({ projectId }: { projectId?: string }) => {
  const [events, setEvents] = useState<SystemEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    governanceService.getSystemEvents({ projectId }).then(data => {
      setEvents(data);
      setLoading(false);
    });
  }, [projectId]);

  return (
    <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-6 shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex items-center justify-between mb-8">
         <div>
            <h2 className="text-sm font-black uppercase tracking-widest text-[var(--color-text-primary)]">Immutable Event Timeline</h2>
            <p className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase mt-1">Append-only systemic ledger (Part 32)</p>
         </div>
         <button className="flex items-center gap-2 px-4 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-[10px] font-black uppercase hover:bg-[var(--color-bg-primary)] transition-all">
            <Download size={14} /> Export Audit Trail
         </button>
      </div>

      <div className="relative space-y-4">
         <div className="absolute left-[39px] top-0 bottom-0 w-px bg-[var(--color-border-dim)]" />
         {events.map((event) => (
           <div key={event.id} className="relative flex items-start gap-6 group">
              <div className={`z-10 w-20 shrink-0 text-right text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase pt-3`}>
                 {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </div>
              <div className={`z-10 mt-2.5 w-2 h-2 rounded-full border-2 border-[var(--color-bg-primary)] transition-transform group-hover:scale-125 ${
                event.severity === 'CRITICAL' ? 'bg-red-500' : 
                event.severity === 'WARNING' ? 'bg-orange-500' : 'bg-blue-500'
              }`} />
              <div className="flex-1 pb-6">
                 <div className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl hover:border-blue-500/30 transition-all">
                    <div className="flex items-center justify-between mb-2">
                       <span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase border ${
                         event.type === 'SECURITY_INCIDENT' ? 'bg-red-50 text-red-600 border-red-200' :
                         event.type === 'PROMPT' ? 'bg-blue-50 text-blue-600 border-blue-200' :
                         'bg-slate-50 text-slate-600 border-slate-200'
                       }`}>
                         {event.type}
                       </span>
                       <span className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase">
                         By {event.principalName}
                       </span>
                    </div>
                    <p className="text-[11px] font-medium text-[var(--color-text-secondary)]">{event.action}</p>
                    {event.metadata.modelId && (
                       <div className="mt-3 pt-3 border-t border-[var(--color-border-dim)] flex gap-4">
                          <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase">Model Trace: {event.metadata.modelId}</span>
                          {event.metadata.ipAddress && <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase">IP: {event.metadata.ipAddress}</span>}
                       </div>
                    )}
                 </div>
              </div>
           </div>
         ))}
      </div>
    </div>
  );
};

/**
 * Real-time Security Alerts Panel
 */
export const SecurityAlertsPanel = ({ projectId }: { projectId?: string }) => {
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    governanceService.getSecurityAlerts(projectId).then(data => {
      setAlerts(data);
      setLoading(false);
    });
  }, [projectId]);

  const handleResolve = async (id: string) => {
    await governanceService.resolveAlert(id);
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: 'resolved' } : a));
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-8">
           <div>
              <h2 className="text-sm font-black uppercase tracking-widest text-[var(--color-text-primary)]">Security Alert Pipeline</h2>
              <p className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase mt-1">Real-time incident detection & resolution</p>
           </div>
           <div className="flex items-center gap-2">
              <Badge variant="warning">{alerts.filter(a => a.status === 'new').length} New</Badge>
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
           </div>
        </div>

        <DataTable 
          data={alerts}
          keyExtractor={(a) => a.id}
          columns={[
            {
              header: "Security Intent",
              accessor: (a) => (
                <div className="flex items-center gap-3">
                   <div className={`p-2 rounded-xl ${
                     a.severity === 'CRITICAL' ? 'bg-red-500/10 text-red-600' : 
                     a.severity === 'HIGH' ? 'bg-orange-500/10 text-orange-600' : 'bg-amber-500/10 text-amber-600'
                   }`}>
                      <ShieldAlert size={16} />
                   </div>
                   <div>
                      <p className="text-[11px] font-black uppercase tracking-tight text-[var(--color-text-primary)]">{a.type.replace('_', ' ')}</p>
                      <p className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase">{a.sourceName}</p>
                   </div>
                </div>
              )
            },
            {
              header: "Project Context",
              accessor: (a) => <span className="text-[10px] font-black uppercase text-[var(--color-text-secondary)]">{a.projectName || 'GLOBAL'}</span>
            },
            {
              header: "Detected Behaviour",
              accessor: (a) => <p className="text-[10px] font-medium text-[var(--color-text-secondary)]">{a.description}</p>
            },
            {
              header: "Status",
              accessor: (a) => (
                <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase ${
                  a.status === 'new' ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'
                }`}>
                  {a.status}
                </span>
              )
            },
            {
              header: "Actions",
              align: 'right',
              accessor: (a) => a.status === 'new' ? (
                <button 
                  onClick={() => handleResolve(a.id)}
                  className="px-3 py-1 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg text-[9px] font-black uppercase hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 transition-all"
                >
                  Resolve
                </button>
              ) : null
            }
          ]}
        />
      </div>
    </div>
  );
};

/**
 * Project Classification & Inventory (Part 34)
 */
export const ProjectClassificationPanel = ({ projects }: { projects: Project[] }) => {
  return (
    <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-6 shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex items-center justify-between mb-8">
         <div>
            <h2 className="text-sm font-black uppercase tracking-widest text-[var(--color-text-primary)]">Asset Classification Registry</h2>
            <p className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase mt-1">Sensitivity classification & organisational mapping (Part 34)</p>
         </div>
      </div>

      <DataTable 
        data={projects}
        keyExtractor={(p) => p.id}
        columns={[
          {
            header: "Operational Asset",
            accessor: (p) => (
              <div className="flex items-center gap-3">
                 <div className="w-8 h-8 rounded-xl bg-[var(--color-bg-secondary)] flex items-center justify-center border border-[var(--color-border-dim)]">
                    <span className="text-[10px] grayscale opacity-50">{p.emoji || '📦'}</span>
                 </div>
                 <div>
                    <p className="text-[11px] font-black uppercase tracking-tight text-[var(--color-text-primary)]">{p.name}</p>
                    <p className="text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase">ID: {p.id}</p>
                 </div>
              </div>
            )
          },
          {
            header: "Classification",
            accessor: (p) => (
              <span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest border ${
                p.classification === 'Critical' ? 'bg-red-50 text-red-600 border-red-200' :
                p.classification === 'Restricted' ? 'bg-orange-50 text-orange-600 border-orange-200' :
                p.classification === 'Confidential' ? 'bg-amber-50 text-amber-600 border-amber-200' :
                'bg-slate-50 text-slate-600 border-slate-200'
              }`}>
                {p.classification || 'Internal'}
              </span>
            )
          },
          {
            header: "Tenant Isolation",
            accessor: (p) => (
              <div className="flex flex-col gap-0.5">
                 <span className="text-[9px] font-bold text-[var(--color-text-secondary)] uppercase">Org: {p.organizationId || 'EDYA_HQ'}</span>
                 <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase">Tenant: {p.tenantId || 'T-GLOBAL'}</span>
              </div>
            )
          },
          {
            header: "Members",
            accessor: (p) => <span className="text-[10px] font-medium text-[var(--color-text-secondary)]">{p.memberIds?.length || 0} Principals</span>
          },
          {
            header: "Governance Status",
            accessor: (p) => <Badge variant={p.status === 'active' ? 'success' : 'warning'}>{p.status}</Badge>
          }
        ]}
      />
    </div>
  );
};

/**
 * Data Retention Policies Panel
 */
export const RetentionPanel = () => {
  const [policies, setPolicies] = useState<RetentionPolicy[]>([]);

  useEffect(() => {
    governanceService.getRetentionPolicies().then(setPolicies);
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-8">
           <div>
              <h2 className="text-sm font-black uppercase tracking-widest text-[var(--color-text-primary)]">Data Retention & Compliance</h2>
              <p className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase mt-1">Configure automated lifecycle policies</p>
           </div>
           <button className="px-4 py-2 bg-[var(--color-accent)] text-white text-[9px] font-black uppercase tracking-widest rounded-xl hover:opacity-90 shadow-lg shadow-blue-500/20">
              New Policy
           </button>
        </div>

        <DataTable 
          data={policies}
          keyExtractor={(p) => p.id}
          columns={[
            {
              header: "Data Scope",
              accessor: (p) => (
                <div className="flex items-center gap-3">
                   <div className="p-2 bg-[var(--color-bg-secondary)] rounded-xl text-[var(--color-text-tertiary)]">
                      <Archive size={16} />
                   </div>
                   <span className="text-[11px] font-black uppercase tracking-tight text-[var(--color-text-primary)]">{p.name}</span>
                </div>
              )
            },
            {
              header: "Target Data",
              accessor: (p) => <span className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-widest">{p.dataType.replace('_', ' ')}</span>
            },
            {
              header: "TTL (Days)",
              accessor: (p) => <span className="text-[11px] font-black text-[var(--color-text-secondary)]">{p.retentionDays}</span>
            },
            {
              header: "Action",
              accessor: (p) => (
                <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase ${
                  p.action === 'archival' ? 'bg-blue-50 text-blue-600' : 'bg-red-50 text-red-600'
                }`}>
                  {p.action}
                </span>
              )
            },
            {
              header: "Legal Hold",
              accessor: (p) => (
                <div className="flex items-center gap-2">
                   {p.legalHold ? <Lock size={12} className="text-amber-600" /> : <div className="w-3 h-3 border border-[var(--color-border-dim)] rounded" />}
                   <span className={`text-[9px] font-bold uppercase ${p.legalHold ? 'text-amber-600' : 'text-[var(--color-text-tertiary)]'}`}>
                     {p.legalHold ? 'Active' : 'None'}
                   </span>
                </div>
              )
            },
            {
              header: "Status",
              accessor: (p) => <Badge variant={p.status === 'active' ? 'success' : 'warning'}>{p.status}</Badge>
            }
          ]}
        />
        
        <div className="mt-8 p-4 bg-amber-500/5 border border-amber-500/10 rounded-xl flex items-start gap-4">
           <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
           <div>
              <p className="text-[11px] font-black uppercase tracking-tight text-amber-700">Governance Warning</p>
              <p className="text-[10px] font-medium text-amber-600 mt-0.5">Silent deletion is strictly prohibited by organisational policy. All retention actions are logged in the immutable audit trail and require dual-authorisation for permanent removal.</p>
           </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Behavioural Risk Scoring Panel
 */
export const RiskScoringPanel = () => {
  const [scores, setScores] = useState<UserRiskScore[]>([]);

  useEffect(() => {
    governanceService.getAllRiskScores().then(setScores);
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-8">
           <div>
              <h2 className="text-sm font-black uppercase tracking-widest text-[var(--color-text-primary)]">Principal Risk Analysis</h2>
              <p className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase mt-1">Behavioural scoring based on platform telemetry</p>
           </div>
           <div className="p-2 bg-[var(--color-bg-secondary)] rounded-xl border border-[var(--color-border-dim)]">
              <span className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-widest">Calculated: Hourly</span>
           </div>
        </div>

        <DataTable 
          data={scores}
          keyExtractor={(s) => s.userId}
          columns={[
            {
              header: "Principal",
              accessor: (s) => (
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] flex items-center justify-center text-[var(--color-text-tertiary)] font-black text-[10px]">
                      {s.userId.substring(0, 2).toUpperCase()}
                   </div>
                   <span className="text-[11px] font-black uppercase tracking-tight text-[var(--color-text-primary)]">{s.userId}</span>
                </div>
              )
            },
            {
              header: "Risk Level",
              accessor: (s) => (
                <div className="flex items-center gap-2">
                   <div className={`w-2 h-2 rounded-full ${
                     s.level === 'Critical' ? 'bg-red-600 animate-pulse' :
                     s.level === 'High Risk' ? 'bg-orange-500' :
                     s.level === 'Elevated' ? 'bg-amber-500' : 'bg-emerald-500'
                   }`} />
                   <span className={`text-[9px] font-black uppercase ${
                     s.level === 'Critical' ? 'text-red-600' :
                     s.level === 'High Risk' ? 'text-orange-600' :
                     s.level === 'Elevated' ? 'text-amber-600' : 'text-emerald-600'
                   }`}>{s.level}</span>
                </div>
              )
            },
            {
              header: "Score",
              accessor: (s) => (
                <div className="w-24 bg-[var(--color-bg-secondary)] h-1.5 rounded-full overflow-hidden border border-[var(--color-border-dim)]">
                   <div 
                     className={`h-full transition-all duration-1000 ${
                       s.score > 75 ? 'bg-red-600' : s.score > 50 ? 'bg-orange-500' : s.score > 25 ? 'bg-amber-500' : 'bg-emerald-500'
                     }`}
                     style={{ width: `${s.score}%` }} 
                   />
                </div>
              )
            },
            {
              header: "Flagged Prompts",
              accessor: (s) => <span className="text-[11px] font-black text-[var(--color-text-secondary)]">{s.factors.flaggedPrompts}</span>
            },
            {
              header: "Bypass Attempts",
              accessor: (s) => <span className="text-[11px] font-black text-[var(--color-text-secondary)]">{s.factors.bypassAttempts}</span>
            },
            {
              header: "Last Update",
              accessor: (s) => <span className="text-[10px] font-mono text-[var(--color-text-tertiary)] uppercase">{new Date(s.lastUpdated).toLocaleTimeString()}</span>
            }
          ]}
        />
      </div>
    </div>
  );
};

/**
 * Moderation Case Management Panel
 */
export const ModerationCasesPanel = ({ projectId }: { projectId?: string }) => {
  const [cases, setCases] = useState<ModerationCase[]>([]);

  useEffect(() => {
    governanceService.getModerationCases(projectId).then(setCases);
  }, [projectId]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-8">
           <div>
              <h2 className="text-sm font-black uppercase tracking-widest text-[var(--color-text-primary)]">Moderation Investigations</h2>
              <p className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase mt-1">Active case management for safety violations</p>
           </div>
           <Badge variant="outline">{cases.length} Total Cases</Badge>
        </div>

        <DataTable 
          data={cases}
          keyExtractor={(c) => c.id}
          columns={[
            {
              header: "Investigation Identity",
              accessor: (c) => (
                <div className="flex items-center gap-3">
                   <div className="p-2 bg-slate-500/10 text-slate-600 rounded-xl">
                      <FileText size={16} />
                   </div>
                   <div>
                      <p className="text-[11px] font-black uppercase tracking-tight text-[var(--color-text-primary)]">{c.title}</p>
                      <p className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase">Case ID: {c.id}</p>
                   </div>
                </div>
              )
            },
            {
              header: "Scope",
              accessor: (c) => <span className="text-[10px] font-black uppercase text-[var(--color-text-secondary)]">{c.projectName}</span>
            },
            {
              header: "Severity",
              accessor: (c) => (
                <span className={`text-[9px] font-black uppercase ${
                  c.severity === 'CRITICAL' ? 'text-red-600' : c.severity === 'HIGH' ? 'text-orange-600' : 'text-amber-600'
                }`}>{c.severity}</span>
              )
            },
            {
              header: "Status",
              accessor: (c) => <Badge variant={c.status === 'open' ? 'warning' : 'success'}>{c.status}</Badge>
            },
            {
              header: "Evidence",
              accessor: (c) => <span className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase">{c.events.length} Events</span>
            },
            {
               header: "Created",
               accessor: (c) => <span className="text-[10px] font-mono text-[var(--color-text-tertiary)]">{new Date(c.createdAt).toLocaleDateString()}</span>
            },
            {
              header: "Actions",
              align: 'right',
              accessor: (c) => (
                <button className="px-3 py-1 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg text-[9px] font-black uppercase hover:bg-[var(--color-bg-tertiary)] transition-all">
                   Manage
                </button>
              )
            }
          ]}
        />
      </div>
    </div>
  );
};

/**
 * AI Agent Governance Panel
 */
export const AgentGovernancePanel = () => {
    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-sm font-black uppercase tracking-widest text-[var(--color-text-primary)]">Autonomous agent oversight</h2>
                        <p className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase mt-1">Automation triggers, tool calls, and skill audit log</p>
                    </div>
                    <Badge variant="success">Runtime Secure</Badge>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    {[
                        { label: 'Autonomous Actions', value: '2.4k', sub: 'LAST 24H', icon: <Zap /> },
                        { label: 'Tool Executions', value: '840', sub: 'PROJECT-SCOPED', icon: <Wrench /> },
                        { label: 'Policy Enforcements', value: '12', sub: 'AUTOMATED BLOCKS', icon: <Shield /> }
                    ].map((stat, i) => (
                        <div key={i} className="statcard p-5">
                            <div className="flex items-center justify-between mb-4">
                                <p className="statlbl">{stat.label}</p>
                                <div className="text-[var(--color-accent)]">{stat.icon}</div>
                            </div>
                            <p className="statval text-2xl">{stat.value}</p>
                            <p className="statsub">{stat.sub}</p>
                        </div>
                    ))}
                </div>

                <DataTable 
                    data={[
                        { id: 'act-1', agent: 'BuildAgent_Alpha', action: 'FileSystem_Write', target: 'src/main.tsx', initiator: 'Reviewer_Sync', status: 'Approved', timestamp: Date.now() - 5000 },
                        { id: 'act-2', agent: 'CodeBot_V2', action: 'API_Proxy_Call', target: 'Internal_Supabase', initiator: 'Public_Anon', status: 'Restricted', timestamp: Date.now() - 15000 },
                        { id: 'act-3', agent: 'DesignAgent', action: 'Asset_Generation', target: 'Image_Store', initiator: 'Lead_Developer', status: 'Approved', timestamp: Date.now() - 45000 }
                    ]}
                    keyExtractor={(a) => a.id}
                    columns={[
                        {
                            header: "Autonomous Principal",
                            accessor: (a) => (
                                <div className="flex flex-col">
                                    <span className="text-[11px] font-black uppercase text-[var(--color-text-primary)]">{a.agent}</span>
                                    <span className="text-[9px] font-bold text-[var(--color-accent)] uppercase">Initiated by: {a.initiator}</span>
                                </div>
                            )
                        },
                        {
                            header: "Action / Tool",
                            accessor: (a) => <span className="text-[10px] font-mono text-[var(--color-text-secondary)] uppercase">{a.action}</span>
                        },
                        {
                            header: "Target System",
                            accessor: (a) => <span className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase">{a.target}</span>
                        },
                        {
                            header: "Status",
                            accessor: (a) => <Badge variant={a.status === 'Approved' ? 'success' : 'warning'}>{a.status}</Badge>
                        },
                        {
                            header: "Temporal",
                            accessor: (a) => <span className="text-[10px] font-mono text-[var(--color-text-tertiary)]">{new Date(a.timestamp).toLocaleTimeString()}</span>
                        }
                    ]}
                />
            </div>
        </div>
    );
};

const Wrench = ({ size = 18 }: { size?: number }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    {/* 8-toothed gear outer perimeter */}
    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
    
    {/* Code slash </> inside */}
    <path d="M10 9.5 L7.5 12 L10 14.5" />
    <path d="M13 8.2 L11 15.8" />
    <path d="M14 9.5 L16.5 12 L14 14.5" />
  </svg>
);
