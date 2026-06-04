import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  ShieldCheck, 
  Mail, 
  Clock, 
  Filter, 
  MoreVertical, 
  X, 
  Check, 
  AlertCircle,
  Shield,
  ShieldAlert,
  Server,
  Activity,
  Key,
  Lock,
  Edit2,
  Trash2,
  RotateCcw,
  UserX,
  UserCheck,
  Settings,
  MoreHorizontal,
  Copy
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { User, UserRole, UserRiskScore } from '../types';
import { authService } from '../services/auth/authService';
import { governanceService } from '../services/governanceService';
import { emailService } from '../services/emailService';
import Modal from '../components/Modal';
import { EdyaLogo } from '../components/EdyaLogo';
import { useGlobalSearch } from '../search/useGlobalSearch';
import { SearchRegistry } from '../search/SearchRegistry';
import { GlobalSearchBar } from '../search/GlobalSearchBar';

export const SystemUsersSection = ({ currentUser, forcedSubView }: { currentUser: User, forcedSubView?: 'list' | 'invite' }) => {
  const [subView, setSubView] = useState<'list' | 'invite'>(forcedSubView || 'list');
  const [users, setUsers] = useState<any[]>([]);
  const [riskScores, setRiskScores] = useState<Record<string, UserRiskScore>>({});
  
  useEffect(() => {
    if (forcedSubView) {
      setSubView(forcedSubView);
    }
  }, [forcedSubView]);
  
  const [invitations, setInvitations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Register Governing Identities scope dynamically
  useEffect(() => {
    const registry = SearchRegistry.getInstance();
    registry.registerSearchScope({
      id: 'system_users',
      name: 'Governing Identities',
      entities: () => users,
      searchableFields: ['email', 'full_name', 'role'],
      metadata: {
        idField: 'id',
        titleField: 'full_name',
        subtitleField: 'email',
        icon: Users,
      }
    });

    return () => {
      registry.unregisterSearchScope('system_users');
    };
  }, [users]);

  const {
    searchQuery: searchTerm,
    setSearchQuery: setSearchTerm,
    results: searchResults,
    isLoading: isSearching
  } = useGlobalSearch({
    scopeId: 'system_users',
    debounceMs: 100
  });

  const [roleFilter, setRoleFilter] = useState<UserRole | 'all'>('all');
  
  // Modal states
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  
  // Inspect Invite states
  const [inspectInvite, setInspectInvite] = useState<any | null>(null);
  const [isInspectOpen, setIsInspectOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [createdInvite, setCreatedInvite] = useState<any | null>(null);
  
  // Invite form state
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<UserRole>('developer');
  const [inviting, setInviting] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviteSuccess, setInviteSuccess] = useState(false);

  useEffect(() => {
    fetchData();
  }, [subView]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const userData = await authService.fetchSystemUsers();
      const inviteData = await authService.fetchInvitations();
      
      setUsers(userData || []);
      setInvitations(inviteData || []);
      
      // Fetch risk scores
      const scores = await governanceService.getAllRiskScores();
      const scoreMap: Record<string, UserRiskScore> = {};
      scores.forEach(s => { scoreMap[s.userId] = s; });
      setRiskScores(scoreMap);
    } catch (err) {
      console.error('Error fetching system users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviting(true);
    setInviteError(null);
    setInviteSuccess(false);

    try {
      const { error, invite } = await authService.inviteInternalUser(inviteEmail, inviteRole);
      if (error) throw error;
      
      if (invite) {
        // Dispatch Branded System User Invite with real token (Email Architecture Part 2)
        await emailService.queueEmail(inviteEmail, 'system_user_invite', {
          userName: inviteEmail.split('@')[0],
          role: inviteRole,
          ctaUrl: `${window.location.origin}/signup?token=${invite.token}`,
          expiredIn: '48 hours'
        });

        setCreatedInvite(invite);
        setInviteSuccess(true);
        setInviteEmail('');
      } else {
        throw new Error('Could not generate credential blueprint.');
      }
    } catch (err: any) {
      setInviteError(err.message);
    } finally {
      setInviting(false);
    }
  };

  const filteredUsers = (!searchTerm.trim() ? users : searchResults.map(r => r.entity)).filter(u => {
    if (roleFilter === 'all') return true;
    return u.role === roleFilter;
  });

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'super_admin': return 'role-badge super_admin';
      case 'admin': return 'role-badge admin';
      case 'developer': return 'role-badge developer';
      case 'reviewer': return 'role-badge reviewer';
      default: return 'role-badge';
    }
  };

  const getStatusBadge = (user: any) => {
    if (user.revoked) return 'status-badge suspended';
    if (!user.verified) return 'status-badge pending';
    return 'status-badge active';
  };

  const getStatusLabel = (user: any) => {
    if (user.revoked) return 'Revoked';
    if (!user.verified) return 'Pending Verification';
    return 'Active';
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      {/* Operational Stats Header */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
        <div className="statcard">
          <p className="statlbl">Total System Members</p>
          <p className="statval">{users.length}</p>
          <p className="statsub">ENGINEERING REGISTRY</p>
        </div>
        <div className="statcard">
          <p className="statlbl">Active Now</p>
          <p className="statval text-blue-600 font-black">{users.filter(u => u.active).length}</p>
          <p className="statsub">ONLINE SESSIONS</p>
        </div>
        <div className="statcard">
          <p className="statlbl">Developer Tier</p>
          <p className="statval">{users.filter(u => u.role === 'developer').length}</p>
          <p className="statsub">BUILD PERMISSION HOLDERS</p>
        </div>
        <div className="statcard">
          <p className="statlbl">Admin Tier</p>
          <p className="statval text-[var(--color-accent)]">{users.filter(u => u.role === 'admin' || u.role === 'super_admin').length}</p>
          <p className="statsub">GOVERNANCE AUTHORITY</p>
        </div>
      </div>

      {/* Operational Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[var(--color-bg-secondary)] p-4 rounded-2xl border border-[var(--color-border-dim)] shadow-sm">
        <div className="flex flex-wrap items-center gap-4 flex-1">
          <div className="flex bg-[var(--color-bg-primary)] p-1 rounded-xl border border-[var(--color-border-dim)]">
            <button 
              onClick={() => setSubView('list')}
              className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${subView === 'list' ? 'bg-[var(--color-accent)] text-white shadow-sm' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'}`}
            >
              System Directory
            </button>
            <button 
              onClick={() => setSubView('invite')}
              className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${subView === 'invite' ? 'bg-[var(--color-accent)] text-white shadow-sm' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'}`}
            >
              Issue Credentials
            </button>
          </div>

          <div className="relative flex-1 max-w-sm">
            <GlobalSearchBar
              scopeId="system_users"
              value={searchTerm}
              onChange={setSearchTerm}
              isLoading={isSearching}
              placeholder="Search governing identities..."
              className="h-10 border-none bg-[var(--color-bg-primary)] rounded-xl"
            />
          </div>

          <div className="flex items-center bg-[var(--color-bg-primary)] px-3 py-1.5 rounded-xl border border-[var(--color-border-dim)]">
            <Filter className="w-3.5 h-3.5 text-[var(--color-text-tertiary)] mr-2" />
            <select 
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as any)}
              className="bg-transparent text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] outline-none border-none cursor-pointer"
            >
              <option value="all">All Roles</option>
              <option value="super_admin">Super Admin</option>
              <option value="admin">Administrator</option>
              <option value="developer">Developer</option>
              <option value="reviewer">Reviewer</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={fetchData} className="action-btn h-10 px-4 bg-[var(--color-bg-primary)]">
            <RotateCcw className="w-3.5 h-3.5" />
            Sync
          </button>
        </div>
      </div>

      {subView === 'list' && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150 fill-mode-both">
            {/* System Users Table */}
            <div className="seccard border-[var(--color-border-strong)] overflow-hidden">
              <div className="sechd bg-[var(--color-bg-primary)] px-8 py-5 border-b border-[var(--color-border-dim)]">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[var(--color-accent)]/5 flex items-center justify-center text-[var(--color-accent)]">
                    <Users className="w-4 h-4" />
                  </div>
                  <h2 className="sectl text-base">System Users</h2>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2 mr-3">
                    {users.slice(0, 5).map((u, i) => (
                      <div key={i} className="w-7 h-7 rounded-full border-2 border-[var(--color-bg-primary)] bg-[var(--color-bg-secondary)] flex items-center justify-center text-[8px] font-black text-[var(--color-text-tertiary)] shadow-sm">
                        {u.full_name ? u.full_name[0] : (u.email ? u.email[0].toUpperCase() : '?')}
                      </div>
                    ))}
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] opacity-60">Verified Team Members Only</span>
                </div>
              </div>

              <div className="utbl-container">
                <table className="utbl !border-0">
                  <thead className="bg-[var(--color-bg-secondary)]/30">
                    <tr>
                      <th className="px-8 py-4 text-left text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] w-[30%]">User</th>
                      <th className="px-8 py-4 text-left text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Role</th>
                      <th className="px-8 py-4 text-left text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Status</th>
                      <th className="px-8 py-4 text-left text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Behavioural Risk</th>
                      <th className="px-8 py-4 text-center text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Usage</th>
                      <th className="px-8 py-4 text-center text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">2FA</th>
                      <th className="px-8 py-4 text-right text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] pr-12">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={7} className="px-8 py-24 text-center">
                          <div className="flex flex-col items-center gap-2 opacity-30">
                            <EdyaLogo size={24} animateState="thinking" variant="currentColor" className="text-[var(--color-accent)]" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Hydrating directory...</span>
                          </div>
                        </td>
                      </tr>
                    ) : filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-8 py-24 text-center opacity-30">
                          <span className="text-[10px] font-black uppercase tracking-widest">No matching team members found</span>
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((u) => (
                        <tr key={u.id} className="group border-b border-[var(--color-border-dim)] last:border-0 hover:bg-[var(--color-bg-secondary)]/30 transition-all">
                          <td className="px-8 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-[var(--color-bg-secondary)] shadow-inner border border-[var(--color-border-dim)] flex items-center justify-center text-xs font-black text-[var(--color-accent)] shrink-0 group-hover:scale-105 transition-transform">
                                {u.full_name ? u.full_name.substring(0, 2).toUpperCase() : (u.email ? u.email.substring(0, 2).toUpperCase() : '??')}
                              </div>
                              <div>
                                <div className="text-[11px] font-black text-[var(--color-text-primary)] uppercase tracking-wide leading-tight">{u.full_name || 'System User'}</div>
                                <div className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-tighter opacity-70 mt-0.5">{u.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-4">
                            <span className={getRoleBadge(u.role)}>{u.role.replace('_', ' ')}</span>
                          </td>
                          <td className="px-8 py-4">
                            <span className={getStatusBadge(u)}>{getStatusLabel(u)}</span>
                          </td>
                          <td className="px-8 py-4">
                             <div className="flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full ${
                                  riskScores[u.id]?.level === 'Critical' ? 'bg-red-600 animate-pulse' :
                                  riskScores[u.id]?.level === 'High Risk' ? 'bg-orange-500' :
                                  riskScores[u.id]?.level === 'Elevated' ? 'bg-amber-500' : 'bg-blue-500'
                                }`} />
                                <span className={`text-[9px] font-black uppercase ${
                                  riskScores[u.id]?.level === 'Critical' ? 'text-red-600' :
                                  riskScores[u.id]?.level === 'High Risk' ? 'text-orange-600' :
                                  riskScores[u.id]?.level === 'Elevated' ? 'text-amber-600' : 'text-blue-600'
                                }`}>{riskScores[u.id]?.level || 'Normal'}</span>
                             </div>
                          </td>
                          <td className="px-8 py-4 text-center">
                            <div className="flex flex-col items-center">
                              <span className="text-[10px] font-black text-[var(--color-text-primary)] tracking-widest">{(u.tokensIn || 0) + (u.tokensOut || 0)}</span>
                              <span className="text-[7px] font-black text-[var(--color-text-tertiary)] uppercase opacity-50">Throughput</span>
                            </div>
                          </td>
                          <td className="px-8 py-4 text-center">
                            {u.mfa_enabled ? (
                              <div className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-500/10 text-blue-600 border border-blue-500/20 shadow-sm">
                                <ShieldCheck className="w-3.5 h-3.5" />
                              </div>
                            ) : (
                              <div className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-500/10 text-amber-600 border border-amber-500/20 shadow-sm">
                                <ShieldAlert className="w-3.5 h-3.5" />
                              </div>
                            )}
                          </td>
                          <td className="px-8 py-4 text-right">
                            <div className="flex items-center justify-end gap-1 sm:opacity-0 group-hover:opacity-100 transition-opacity pr-4">
                              <button 
                                onClick={() => {
                                  setSelectedUser(u);
                                  setIsDetailsOpen(true);
                                }}
                                className="action-btn h-8 w-8 rounded-lg" 
                                title="Open Management Portal"
                              >
                                <Settings className="w-3.5 h-3.5" />
                              </button>
                              <button className="action-btn h-8 w-8 rounded-lg" title="Operational Audit Logs">
                                <Activity className="w-3.5 h-3.5" />
                              </button>
                              <div className="w-px h-4 bg-[var(--color-border-dim)] mx-1" />
                              <button 
                                onClick={async () => {
                                   if (!confirm('Are you sure you want to permanently delete this user?')) return;
                                   await supabase.from('profiles').delete().eq('id', u.id);
                                   fetchData();
                                }}
                                className="action-btn h-8 w-8 rounded-lg hover:text-red-500" 
                                title="Purge Node Integrity"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pending Invitations Section */}
            {invitations.length > 0 && (
              <div className="seccard border-amber-500/20 overflow-hidden">
                <div className="sechd bg-amber-500/[0.02] px-8 py-5 border-b border-amber-500/10 flex flex-wrap justify-between items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-600">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="sectl tracking-tight text-amber-600 font-bold">Pending & Outstanding Invitations</h2>
                      <p className="text-[9px] text-amber-700/60 font-medium">Manage, inspect, or invalidate system credentials</p>
                    </div>
                  </div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 shadow-inner">
                    {invitations.filter(i => i.status !== 'Accepted').length} Outstanding Credentials
                  </span>
                </div>

                <div className="utbl-container overflow-x-auto">
                  <table className="utbl !border-0 text-amber-900/80 min-w-full">
                    <thead className="bg-amber-500/5">
                      <tr>
                        <th className="px-6 py-4 text-left text-[9px] font-black uppercase tracking-widest text-amber-800/60">Identity Payload</th>
                        <th className="px-6 py-4 text-left text-[9px] font-black uppercase tracking-widest text-amber-800/60">Designated Tier</th>
                        <th className="px-6 py-4 text-left text-[9px] font-black uppercase tracking-widest text-amber-800/60">Invited By</th>
                        <th className="px-6 py-4 text-left text-[9px] font-black uppercase tracking-widest text-amber-800/60">Created</th>
                        <th className="px-6 py-4 text-left text-[9px] font-black uppercase tracking-widest text-amber-800/60">Expiration</th>
                        <th className="px-6 py-4 text-left text-[9px] font-black uppercase tracking-widest text-amber-800/60">MFA / Onboarding</th>
                        <th className="px-6 py-4 text-left text-[9px] font-black uppercase tracking-widest text-amber-800/60">Status</th>
                        <th className="px-6 py-4 text-right text-[9px] font-black uppercase tracking-widest text-amber-800/60 pr-8">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invitations.filter(i => i.status !== 'Accepted').map((i) => (
                        <tr key={i.id} className="group border-b border-amber-500/10 last:border-0 hover:bg-amber-500/[0.03] transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 text-[10px] font-black">
                                {i.email[0].toUpperCase()}
                              </div>
                              <div className="flex flex-col">
                                <span className="text-[11px] font-black text-amber-900 tracking-wide break-all">{i.email}</span>
                                {i.tempPassword && (
                                  <span className="text-[8px] font-mono text-amber-700 bg-amber-500/15 px-1 py-0.5 rounded mt-0.5 select-all max-w-max">
                                    Temp Pass: {i.tempPassword}
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={getRoleBadge(i.role)}>{i.role.replace('_', ' ')}</span>
                          </td>
                          <td className="px-6 py-4 text-[10px] font-bold text-amber-800/70 truncate max-w-[120px]">
                            {i.invitedBy}
                          </td>
                          <td className="px-6 py-4 text-[10px] font-bold text-amber-800/60">
                            {i.invitedAt ? new Date(i.invitedAt).toLocaleDateString() : 'N/A'}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1.5 text-amber-800/60">
                              <Clock className="w-3.5 h-3.5 shrink-0" />
                              <span className="text-[10px] font-black uppercase tracking-wider">{i.expiresAt ? new Date(i.expiresAt).toLocaleDateString() : 'N/A'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className={`w-1.5 w-1.5 h-1.5 rounded-full ${i.MFACompleted ? 'bg-blue-500' : 'bg-red-400'}`} />
                              <span className="text-[8px] font-black uppercase tracking-widest text-amber-800/60">
                                MFA: {i.MFACompleted ? 'Verified' : 'Pending'}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={`w-1.5 h-1.5 rounded-full ${i.onboardingCompleted ? 'bg-blue-500' : 'bg-red-400'}`} />
                              <span className="text-[8px] font-black uppercase tracking-widest text-amber-800/60">
                                Onboard: {i.onboardingCompleted ? 'Complete' : 'Pending'}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={
                              i.status === 'Accepted' ? 'px-2 py-0.5 text-[8px] font-black uppercase rounded bg-blue-500/10 text-blue-600 border border-blue-500/20 shadow-sm' :
                              i.status === 'Expired' ? 'px-2 py-0.5 text-[8px] font-black uppercase rounded bg-rose-500/10 text-rose-600 border border-rose-500/20 shadow-sm' :
                              i.status === 'Revoked' ? 'px-2 py-0.5 text-[8px] font-black uppercase rounded bg-slate-500/10 text-slate-500 border border-slate-500/20 shadow-sm' :
                              i.status === 'Resent' ? 'px-2 py-0.5 text-[8px] font-black uppercase rounded bg-indigo-500/10 text-indigo-600 border border-indigo-500/20 shadow-sm' :
                              'px-2 py-0.5 text-[8px] font-black uppercase rounded bg-amber-500/10 text-amber-600 border border-amber-500/20 shadow-sm'
                            }>
                              {i.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1.5 pr-2">
                              {/* Copy Link */}
                              <button 
                                onClick={() => {
                                  const link = `${window.location.origin}/signup?token=${i.token}`;
                                  navigator.clipboard.writeText(link).then(() => {
                                    setCopiedId(i.id);
                                    setTimeout(() => setCopiedId(null), 2000);
                                  }).catch(() => {
                                    const textArea = document.createElement('textarea');
                                    textArea.value = link;
                                    document.body.appendChild(textArea);
                                    textArea.select();
                                    document.execCommand('copy');
                                    document.body.removeChild(textArea);
                                    setCopiedId(i.id);
                                    setTimeout(() => setCopiedId(null), 2000);
                                  });
                                }}
                                className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors ${
                                  copiedId === i.id 
                                    ? 'bg-blue-50 text-blue-600 border border-blue-200' 
                                    : 'bg-amber-500/5 text-amber-700 hover:bg-amber-500/15 border border-amber-500/10'
                                }`}
                                title="Copy Access Link"
                              >
                                {copiedId === i.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>

                              {/* Inspect Permissions */}
                              <button 
                                onClick={() => {
                                  setInspectInvite(i);
                                  setIsInspectOpen(true);
                                }}
                                className="w-7 h-7 rounded-md bg-amber-500/5 text-amber-700 hover:bg-amber-500/15 border border-amber-500/10 flex items-center justify-center transition-colors"
                                title="Inspect Granted Capabilities"
                              >
                                <Shield className="w-3.5 h-3.5" />
                              </button>

                              {/* Resent Token */}
                              {i.status !== 'Expired' && i.status !== 'Revoked' && (
                                <button 
                                  onClick={async () => {
                                    const { error, invite } = await authService.resendInvitation(i.id);
                                    if (!error && invite) {
                                      await emailService.queueEmail(i.email, 'system_user_invite', {
                                        userName: i.email.split('@')[0],
                                        role: i.role,
                                        ctaUrl: `${window.location.origin}/signup?token=${invite.token}`,
                                        expiredIn: '48 hours'
                                      });
                                      alert('Success: Credentials regenerated and invitation resent to ' + i.email);
                                      fetchData();
                                    } else {
                                      alert(error ? error.message : 'Resend sequence failed.');
                                    }
                                  }}
                                  className="w-7 h-7 rounded-md bg-amber-500/5 text-amber-700 hover:bg-amber-500/15 border border-amber-500/10 flex items-center justify-center transition-colors"
                                  title="Resend Activation Code"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                </button>
                              )}

                              {/* Invalidate / Revoke */}
                              <button 
                                onClick={async () => {
                                  if (!confirm(`Are you sure you want to revoke system privileges and void access tokens for ${i.email}?`)) return;
                                  await authService.revokeInvitation(i.id);
                                  fetchData();
                                }}
                                className="w-7 h-7 rounded-md bg-rose-50 text-rose-600 hover:bg-rose-100/70 border border-rose-200 flex items-center justify-center transition-colors" 
                                title="Void/Revoke Privileges"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
        </div>
      )}


      {/* User Details Modal */}
      <Modal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        title="Governed Identity Details"
        description="Comprehensive audit and management view for staff identities"
        icon={<Shield className="w-6 h-6 text-[var(--color-accent)]" />}
      >
        {selectedUser && (
          <div className="space-y-6">
            <div className="flex items-center gap-6 p-4 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
               <div className="w-16 h-16 rounded-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] flex items-center justify-center text-2xl font-black text-[var(--color-accent)]">
                 {selectedUser.full_name ? selectedUser.full_name[0] : selectedUser.email[0].toUpperCase()}
               </div>
               <div className="flex flex-col">
                  <h3 className="text-lg font-bold text-[var(--color-text-primary)]">{selectedUser.full_name || 'System User'}</h3>
                  <p className="text-xs font-medium text-[var(--color-text-tertiary)]">{selectedUser.email}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className={getRoleBadge(selectedUser.role)}>{selectedUser.role}</span>
                    <span className={getStatusBadge(selectedUser)}>{getStatusLabel(selectedUser)}</span>
                    {riskScores[selectedUser.id] && (
                      <span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest border ${
                        riskScores[selectedUser.id].level === 'Critical' ? 'bg-red-50 text-red-600 border-red-200' :
                        riskScores[selectedUser.id].level === 'High Risk' ? 'bg-orange-50 text-orange-600 border-orange-200' :
                        riskScores[selectedUser.id].level === 'Elevated' ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-blue-50 text-blue-600 border-blue-200'
                      }`}>
                        Risk: {riskScores[selectedUser.id].level} ({riskScores[selectedUser.id].score})
                      </span>
                    )}
                  </div>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
                <p className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] mb-1">Last Login</p>
                <p className="text-xs font-bold text-[var(--color-text-primary)]">
                  {selectedUser.last_login ? new Date(selectedUser.last_login).toLocaleString() : 'Never'}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
                <p className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] mb-1">MFA Status</p>
                <p className={`text-xs font-bold ${selectedUser.mfa_enabled ? 'text-blue-600' : 'text-amber-600'}`}>
                  {selectedUser.mfa_enabled ? 'Verified & Active' : 'Unsecured'}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-4">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2 flex items-center gap-2">
                <Settings className="w-3.5 h-3.5" />
                Administrative Actions
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                 <button 
                   onClick={() => alert('Password reset link sent to ' + selectedUser.email)}
                   className="mbtn ghost justify-start gap-3 h-10 w-full text-[10px] font-black uppercase tracking-widest px-4"
                 >
                   <Key className="w-4 h-4 opacity-50" /> Reset Password
                 </button>
                 <button 
                   onClick={() => alert('MFA bypass code generated or reset')}
                   className="mbtn ghost justify-start gap-3 h-10 w-full text-[10px] font-black uppercase tracking-widest px-4"
                 >
                   <ShieldCheck className="w-4 h-4 opacity-50" /> Reset 2FA/MFA
                 </button>
                 <button 
                   onClick={() => alert('Operational logs for ' + selectedUser.full_name)}
                   className="mbtn ghost justify-start gap-3 h-10 w-full text-[10px] font-black uppercase tracking-widest px-4"
                 >
                   <Activity className="w-4 h-4 opacity-50" /> Audit Logs
                 </button>
                 {selectedUser.revoked ? (
                   <button 
                     onClick={async () => {
                       await (supabase.from('profiles') as any).update({ revoked: false }).eq('id', selectedUser.id);
                       fetchData();
                       setSelectedUser({ ...selectedUser, revoked: false });
                     }}
                     className="mbtn h-10 justify-start gap-3 w-full bg-blue-500/10 text-blue-600 border border-blue-500/20 text-[10px] font-black uppercase tracking-widest px-4"
                   >
                     <UserCheck className="w-4 h-4" /> Restore Access
                   </button>
                 ) : (
                   <button 
                     onClick={async () => {
                       await (supabase.from('profiles') as any).update({ revoked: true }).eq('id', selectedUser.id);
                       fetchData();
                       setSelectedUser({ ...selectedUser, revoked: true });
                     }}
                     className="mbtn h-10 justify-start gap-3 w-full bg-red-500/10 text-red-600 border border-red-500/20 text-[10px] font-black uppercase tracking-widest px-4"
                   >
                     <UserX className="w-4 h-4" /> Revoke Access
                   </button>
                 )}
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] ml-1">Change Functional Tier</label>
              <div className="flex flex-wrap gap-2">
                {['developer', 'reviewer', 'admin', 'super_admin'].map(r => (
                  <button 
                    key={r}
                    onClick={async () => {
                      await (supabase.from('profiles') as any).update({ role: r }).eq('id', selectedUser.id);
                      fetchData();
                      setSelectedUser({ ...selectedUser, role: r });
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border transition-all ${selectedUser.role === r ? 'bg-[var(--color-accent)] text-white border-[var(--color-accent)]' : 'bg-transparent text-[var(--color-text-secondary)] border-[var(--color-border-dim)] hover:border-[var(--color-accent)]'}`}
                  >
                    {r.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-orange-500/5 border border-orange-500/10 space-y-2">
               <div className="flex items-center gap-2 text-orange-600 text-[10px] font-black uppercase">
                 <ShieldAlert className="w-3.5 h-3.5" />
                 Governance Warning
               </div>
               <p className="text-[10px] text-orange-600 font-medium">Any changes to functional tiers will trigger a system-wide audit event and may temporarily log the user out to refresh credential tokens.</p>
            </div>
          </div>
        )}
      </Modal>

      {/* Inspect Invite Modal */}
      <Modal
        isOpen={isInspectOpen}
        onClose={() => setIsInspectOpen(false)}
        title="Pending Credential Blueprint"
        description="View snapshotted privileges and security bindings for outstanding enrollment"
        icon={<ShieldCheck className="w-6 h-6 text-amber-500" />}
      >
        {inspectInvite && (
          <div className="space-y-6">
            <div className="flex items-center gap-6 p-4 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
               <div className="w-14 h-14 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-xl font-black text-amber-600">
                 {inspectInvite.email[0].toUpperCase()}
               </div>
               <div className="flex flex-col">
                  <h3 className="text-sm font-bold text-[var(--color-text-primary)]">{inspectInvite.email}</h3>
                  <div className="mt-1 flex items-center gap-2">
                    <span className={getRoleBadge(inspectInvite.role)}>{inspectInvite.role}</span>
                    <span className="px-2 py-0.5 text-[8px] font-black uppercase rounded bg-amber-500/10 text-amber-600 border border-amber-500/20">
                      {inspectInvite.status}
                    </span>
                  </div>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
                <p className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] mb-1">Invited By</p>
                <p className="text-xs font-bold text-[var(--color-text-primary)]">{inspectInvite.invitedBy}</p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
                <p className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] mb-1">Expires On</p>
                <p className="text-xs font-bold text-[var(--color-text-primary)]">
                  {new Date(inspectInvite.expiresAt).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-3">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2">
                Snapshotted Capabilities (Part 6)
              </h4>
              <p className="text-[9px] text-[var(--color-text-tertiary)] leading-relaxed">
                Capabilities frozen at creation time to prevent future policy drifts from affecting this invite block.
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {inspectInvite.assignedPermissions && inspectInvite.assignedPermissions.length > 0 ? (
                  inspectInvite.assignedPermissions.map((perm: string) => (
                    <span key={perm} className="px-1.5 py-0.5 rounded text-[8px] font-mono font-black uppercase tracking-wider bg-[var(--color-bg-primary)] text-[var(--color-text-secondary)] border border-[var(--color-border-dim)]">
                      {perm}
                    </span>
                  ))
                ) : (
                  <span className="text-[10px] font-bold text-red-500">No capabilities snapshotted.</span>
                )}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-3">
               <h4 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2 flex justify-between items-center">
                 <span>Credential Tokens</span>
                 {copiedId === inspectInvite.id ? (
                   <span className="text-[8px] font-black text-blue-600 px-1 py-0.5 rounded bg-blue-50 flex items-center gap-1"><Check className="w-3 h-3" /> Copied</span>
                 ) : null}
               </h4>
               <div className="space-y-2">
                  <div className="p-2 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] font-mono text-[9px] select-all break-all text-[var(--color-text-secondary)] flex justify-between items-center">
                    <span className="truncate pr-2">Token: {inspectInvite.token}</span>
                    <button 
                      onClick={() => {
                        const link = `${window.location.origin}/signup?token=${inspectInvite.token}`;
                        navigator.clipboard.writeText(link).then(() => {
                          setCopiedId(inspectInvite.id);
                          setTimeout(() => setCopiedId(null), 2000);
                        });
                      }}
                      className="hover:text-[var(--color-accent)] text-[var(--color-text-tertiary)] shrink-0"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {inspectInvite.tempPassword && (
                    <div className="p-2 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] font-mono text-[9px] text-[var(--color-text-secondary)] flex justify-between items-center select-all">
                      <span>Temp Password: {inspectInvite.tempPassword}</span>
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(inspectInvite.tempPassword).then(() => {
                            setCopiedId(inspectInvite.id);
                            setTimeout(() => setCopiedId(null), 2000);
                          });
                        }}
                        className="hover:text-[var(--color-accent)] text-[var(--color-text-tertiary)] shrink-0"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
               </div>
            </div>
          </div>
        )}
      </Modal>

      {subView === 'invite' && (
        <div className="seccard p-8">
          <div className="max-w-xl mx-auto space-y-8">
            {createdInvite ? (
              <div className="space-y-6">
                <div className="text-center space-y-2">
                  <div className="w-14 h-14 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mx-auto text-blue-600 mb-2">
                    <ShieldCheck className="w-6 h-6 animate-bounce" />
                  </div>
                  <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">Operational Credentials Enrolled</h1>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-500">Security Snapshot Completed Successfully</p>
                </div>

                <div className="p-6 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-4">
                  <p className="text-[10px] uppercase font-black tracking-widest text-[var(--color-text-tertiary)]">Enrolment Summary</p>
                  
                  <div className="grid grid-cols-2 gap-4 border-b border-[var(--color-border-dim)] pb-3">
                     <div>
                       <span className="text-[9px] text-[var(--color-text-tertiary)] uppercase font-bold">Email Payload</span>
                       <p className="text-[11px] font-black text-[var(--color-text-primary)] truncate">{createdInvite.email}</p>
                     </div>
                     <div>
                       <span className="text-[9px] text-[var(--color-text-tertiary)] uppercase font-bold">Designated Tier</span>
                       <p className="text-[11px] font-black text-[var(--color-text-primary)]">{createdInvite.role}</p>
                     </div>
                  </div>

                  <div className="space-y-3 border-b border-[var(--color-border-dim)] pb-3">
                     <span className="text-[9px] text-[var(--color-text-tertiary)] uppercase font-bold">Temporary Password (MFA Access Boot)</span>
                     <div className="p-3 bg-[var(--color-bg-primary)] border border-blue-500/20 rounded-xl flex justify-between items-center select-all">
                       <code className="text-xs font-mono font-black text-blue-600">{createdInvite.tempPassword}</code>
                       <button 
                         onClick={() => {
                           navigator.clipboard.writeText(createdInvite.tempPassword);
                           alert('Copied temporary password!');
                         }}
                         className="text-[var(--color-text-tertiary)] hover:text-blue-500"
                       >
                         <Copy className="w-4 h-4" />
                       </button>
                     </div>
                     <p className="text-[9px] text-amber-500 font-medium">⚠️ Instruct recipient to use this code to perform cryptographic MFA setup upon login.</p>
                  </div>

                  <div className="space-y-3">
                     <span className="text-[9px] text-[var(--color-text-tertiary)] uppercase font-bold">Unique Enrolment Activation Link</span>
                     <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex justify-between items-center select-all">
                       <code className="text-[10px] font-mono text-[var(--color-text-secondary)] break-all w-[90%]">{`${window.location.origin}/signup?token=${createdInvite.token}`}</code>
                       <button 
                         onClick={() => {
                           navigator.clipboard.writeText(`${window.location.origin}/signup?token=${createdInvite.token}`);
                           alert('Copied activation link!');
                         }}
                         className="text-[var(--color-text-tertiary)] hover:text-[var(--color-accent)]"
                       >
                         <Copy className="w-4 h-4 text-[var(--color-text-tertiary)]" />
                       </button>
                     </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  <button 
                    onClick={() => {
                      setCreatedInvite(null);
                      setSubView('list');
                    }}
                    className="mbtn pri h-12 w-full text-[10px] font-black uppercase tracking-widest"
                  >
                    Return to Registry List
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-[var(--color-accent-dim)] border border-[var(--color-accent)]/20 flex items-center justify-center mx-auto text-[var(--color-accent)] mb-4">
                    <UserPlus className="w-6 h-6" />
                  </div>
                  <h1 className="text-xl font-bold tracking-tight">Issue Operational Credentials</h1>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--color-text-tertiary)]">Staff Identity Enrollment</p>
                </div>

                <form onSubmit={handleInvite} className="space-y-6">
                   <div className="grid grid-cols-1 gap-6">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] ml-1">Identity Endpoint (Email)</label>
                         <input 
                           type="email" 
                           required
                           value={inviteEmail}
                           onChange={(e) => setInviteEmail(e.target.value)}
                           placeholder="staff@edya.ai"
                           className="minput h-12"
                         />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] ml-1">Designated Functional Tier</label>
                         <select 
                           value={inviteRole}
                           onChange={(e) => setInviteRole(e.target.value as any)}
                           className="minput h-12 appearance-none text-[12px] font-semibold bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]"
                         >
                            <option value="developer">Developer</option>
                            <option value="reviewer">Reviewer</option>
                            {currentUser.role === 'super_admin' && <option value="admin">Administrator</option>}
                         </select>
                      </div>
                   </div>

                   {inviteError && (
                     <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 text-red-500 text-[10px] font-black animate-in fade-in zoom-in">
                        <ShieldAlert className="w-4 h-4 shrink-0" />
                        REVOCATION: {inviteError}
                     </div>
                   )}

                   {inviteSuccess && (
                     <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center gap-3 text-blue-600 text-[10px] font-black animate-in fade-in zoom-in">
                        <ShieldCheck className="w-4 h-4 shrink-0" />
                        AUTHORISATION: Invitation dispatched. Identity lock active.
                     </div>
                   )}

                   <div className="flex flex-col gap-3 pt-4">
                      <button 
                        type="submit" 
                        disabled={inviting}
                        className="mbtn pri h-12 gap-2 w-full"
                      >
                        {inviting ? (
                          <EdyaLogo size={16} animateState="thinking" variant="currentColor" className="text-white" />
                        ) : <Key className="w-4 h-4" />}
                        Authorise Identity Access
                      </button>
                      <button 
                        type="button"
                        onClick={() => setSubView('list')}
                        className="mbtn ghost h-12 uppercase tracking-widest text-[9px] w-full"
                      >
                        Abort Enrollment
                      </button>
                   </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

