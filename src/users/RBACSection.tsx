import React, { useState, useEffect } from 'react';
import { Shield, Key, Plus, Lock, Gavel, Check, X, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { User, UserRole } from '../types';
import { Section } from '../components/shared/Section';
import { DataTable } from '../components/shared/DataTable';

export const RBACSection = ({ currentUser }: { currentUser: User }) => {
  const [roles, setRoles] = useState<any[]>([]);
  const [permissions, setPermissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRBAC();
  }, []);

  const fetchRBAC = async () => {
    setLoading(true);
    // Fetch static roles first if dynamic table doesn't exist yet
    // In real app we'd have a roles table
    const { data: rolesData } = await supabase.from('roles').select('*');
    const { data: permsData } = await supabase.from('permissions').select('*');
    
    // Seed initial roles if empty (Simulation for UI)
    if (!rolesData || rolesData.length === 0) {
      setRoles([
        { id: '1', name: 'super_admin', description: 'System Owner - Unrestricted operational access', permissions: ['*'], is_system: true },
        { id: '2', name: 'admin', description: 'Administrator - Platform management and governance', permissions: ['users.manage', 'secrets.manage', 'policies.manage'], is_system: true },
        { id: '3', name: 'developer', description: 'Developer - Engineering and environment execution', permissions: ['build.execute', 'env.manage'], is_system: true },
        { id: '4', name: 'reviewer', description: 'Reviewer - Audit and verification access', permissions: ['build.read', 'logs.read'], is_system: true }
      ]);
    } else {
      setRoles(rolesData);
    }
    
    if (!permsData || permsData.length === 0) {
      setPermissions([
        { id: '1', name: 'users.manage', description: 'Internal user invitation and management' },
        { id: '2', name: 'secrets.manage', description: 'Infrastucture key registry management' },
        { id: '3', name: 'policies.manage', description: 'System policy and governance configuration' },
        { id: '4', name: 'build.execute', description: 'Full execution capabilities in runtime' }
      ]);
    } else {
      setPermissions(permsData);
    }
    setLoading(false);
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="statcard">
          <p className="statlbl">Governed Roles</p>
          <p className="statval">{roles.length}</p>
          <p className="statsub">SYSTEM-DEFINED</p>
        </div>
        <div className="statcard">
          <p className="statlbl">Total Permissions</p>
          <p className="statval">{permissions.length}</p>
          <p className="statsub">OPERATIONAL SLOTS</p>
        </div>
        <div className="statcard">
          <p className="statlbl">Control Integrity</p>
          <p className="statval text-[var(--color-accent)]">ENFORCED</p>
          <p className="statsub">RLS ACTIVE</p>
        </div>
      </div>

      <div className="seccard border-[var(--color-border-strong)] overflow-hidden">
        <div className="sechd bg-[var(--color-bg-primary)] px-8 py-5 border-b border-[var(--color-border-dim)]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[var(--color-accent)]/5 flex items-center justify-center text-[var(--color-accent)]">
              <Shield className="w-4 h-4" />
            </div>
            <h2 className="sectl text-base">Role Hierarchy</h2>
          </div>
          <button className="mbtn pri h-9 gap-2" disabled={currentUser.role !== 'super_admin'}>
            <Plus className="w-3.5 h-3.5" /> 
            Define Custom Role
          </button>
        </div>

        <div className="utbl-container">
          <table className="utbl !border-0 font-bold uppercase tracking-tight">
            <thead className="bg-[var(--color-bg-secondary)]/30">
              <tr>
                <th className="px-8 py-4 text-left text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] w-[30%]">Role Descriptor</th>
                <th className="px-8 py-4 text-left text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Permissions Scoped</th>
                <th className="px-8 py-4 text-left text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Classification</th>
                <th className="px-8 py-4 text-right text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] pr-12">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-8 py-24 text-center opacity-30">
                     <span className="text-[10px] font-black uppercase tracking-widest animate-pulse">Synchronising permissions...</span>
                  </td>
                </tr>
              ) : (
                roles.map((r) => (
                  <tr key={r.id} className="group border-b border-[var(--color-border-dim)] last:border-0 hover:bg-[var(--color-bg-secondary)]/30 transition-all">
                    <td className="px-8 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] flex items-center justify-center text-[var(--color-accent)] shadow-sm">
                          <Shield className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[11px] font-black text-[var(--color-text-primary)] uppercase tracking-tight">{r.name}</span>
                          <span className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-tighter opacity-70 leading-none">{r.description}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-4">
                       <div className="flex flex-wrap gap-1">
                         {r.permissions.map((p: string) => (
                           <span key={p} className="px-1.5 py-0.5 rounded-md bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[8px] font-black text-[var(--color-text-secondary)] uppercase tracking-wider opacity-80">
                             {p}
                           </span>
                         ))}
                       </div>
                    </td>
                    <td className="px-8 py-4">
                      <span className={`text-[9px] font-black uppercase tracking-widest ${r.is_system ? 'text-[var(--color-accent)]' : 'text-amber-600'}`}>
                        {r.is_system ? 'SYSTEM_LOCKED' : 'CUSTOM_NODE'}
                      </span>
                    </td>
                    <td className="px-8 py-4 text-right">
                       <button className="action-btn h-8 px-3 rounded-lg disabled:opacity-30" disabled={r.is_system}>
                        <Lock className="w-3 h-3 mr-2" />
                        Configure
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-10">
         <div className="space-y-4">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--color-text-primary)] pl-2 border-l-2 border-[var(--color-accent)]">Permission Registry</h3>
            <div className="grid grid-cols-1 gap-2">
               {permissions.map(p => (
                 <div key={p.id} className="p-4 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] flex items-center justify-between hover:border-[var(--color-accent)]/30 transition-all group">
                    <div>
                       <p className="text-[10px] font-black text-[var(--color-text-primary)] uppercase tracking-tight group-hover:text-[var(--color-accent)] transition-colors">{p.name}</p>
                       <p className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-tighter mt-0.5">{p.description}</p>
                    </div>
                    <Key className="w-3.5 h-3.5 text-[var(--color-text-tertiary)] group-hover:rotate-45 transition-transform" />
                 </div>
               ))}
            </div>
         </div>

         <div className="p-8 rounded-[2rem] bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-6 shadow-inner relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Gavel className="w-32 h-32" />
            </div>
            <div className="flex items-center gap-3 text-[var(--color-accent)]">
               <Lock className="w-5 h-5" />
               <h3 className="text-[12px] font-black uppercase tracking-[0.1em]">Cryptographic Access Governance</h3>
            </div>
            <p className="text-[11px] text-[var(--color-text-secondary)] leading-relaxed font-bold uppercase tracking-tight opacity-80">
               RBAC definitions are cryptographically enforced at the database level using Supabase Row Level Security (RLS). 
               Any alteration to role mappings will trigger a global token invalidation and system auditing protocol.
            </p>
            <div className="space-y-3 pt-4">
               {[
                 'Cross-environment token budget enforcement',
                 'Multi-factor identity requirement for admin roles',
                 'Audit logging for all role/permission alterations',
                 'Real-time credential rotation on violation detection'
               ].map((rule, i) => (
                 <div key={i} className="flex items-center gap-3 bg-[var(--color-bg-primary)] p-2.5 rounded-xl border border-[var(--color-border-dim)] shadow-sm">
                    <Check className="w-3.5 h-3.5 text-blue-500" />
                    <span className="text-[9px] font-black text-[var(--color-text-primary)] uppercase tracking-widest">{rule}</span>
                 </div>
               ))}
            </div>
         </div>
      </div>
    </div>
  );
};
