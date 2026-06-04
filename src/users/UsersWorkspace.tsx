import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  Shield, 
  Lock, 
  Activity, 
  Globe,
  Plus,
  RotateCcw,
  Search,
  Fingerprint,
  Clock,
  MoreHorizontal
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User } from '../types';
import { SystemUsersSection } from './SystemUsersSection';
import { PublicUsersSection } from './PublicUsersSection';
import { RBACSection } from './RBACSection';
import { AccessControlView } from './AccessControlView';
import { ActivityFeedView } from '../notifications/ActivityFeedView';

export const UsersWorkspace = ({
  currentUser,
  users = [],
  auditLogs = [],
  onInvite,
  onUpdateUser,
  onDeleteUser,
  onToggleRevoke,
  onChangeRole
}: {
  currentUser: User,
  users: User[],
  auditLogs?: any[],
  onInvite?: (tab: 'system' | 'public') => void,
  onUpdateUser?: (user: User) => void,
  onDeleteUser?: (id: string) => void,
  onToggleRevoke?: (user: User) => void,
  onChangeRole?: (id: string, role: any) => void
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'system' | 'public' | 'invite' | 'rbac' | 'access' | 'audit'>('system');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  
  const filteredUsers = users.filter(u => {
    const isSystem = u.role !== 'public_user';
    const matchesTab = activeTab === 'system' ? isSystem : activeTab === 'public' ? !isSystem : true;
    const matchesSearch = 
      u.email?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      u.name?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const stats = [
    { label: 'TOTAL USERS', value: users.length, sub: 'system accounts', active: activeTab === 'system' },
    { label: 'ONLINE', value: users.filter(u => u.online).length, sub: 'active recently' },
    { label: 'ADMINS', value: users.filter(u => u.role === 'admin' || u.role === 'super_admin').length, sub: 'elevated access' },
    { label: 'REVOKED', value: users.filter(u => u.revoked).length, sub: 'access removed', color: 'text-red-500' },
  ];

  return (
    <div className="pview pt-4" style={{ flex: 1, overflowY: 'auto' }}>
      <header className="shrink-0 mb-8">
        <div className="flex justify-center mb-8">
           <div className="flex bg-[var(--color-bg-secondary)] p-0.5 rounded-xl border border-[var(--color-border-dim)] overflow-x-auto no-scrollbar max-w-full">
             {[
               { id: 'system', label: 'System Users' },
               { id: 'public', label: 'Public Users' },
               { id: 'invite', label: 'Invite Users' },
               { id: 'rbac', label: 'Roles & Permissions' },
               { id: 'access', label: 'Access Control' },
               { id: 'audit', label: 'Audit Logs' }
             ].map(tab => (
               <button 
                 key={tab.id}
                 onClick={() => setActiveTab(tab.id as any)}
                 className={`px-6 py-2 text-[9px] font-black uppercase tracking-[0.2em] rounded-lg transition-all whitespace-nowrap ${activeTab === tab.id ? 'bg-[var(--color-accent)] text-white shadow-md' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'}`}
               >
                 {tab.label}
               </button>
             ))}
           </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="ptitle text-4xl sm:text-5xl font-black mb-1">
              {activeTab === 'system' ? 'System users' : 
               activeTab === 'public' ? 'Public users' :
               activeTab === 'invite' ? 'Invite Users' :
               activeTab === 'rbac' ? 'Roles & Permissions' :
               activeTab === 'access' ? 'Access Governance' :
               'Security Audit'}
            </h1>
            <p className="text-[var(--color-text-tertiary)] font-bold text-xs uppercase tracking-tight">
              {activeTab === 'system' ? 'Manage team members, roles and permissions' : 
               activeTab === 'public' ? 'Monitoring external user accounts' :
               activeTab === 'invite' ? 'Provision new credentials and system access' :
               activeTab === 'rbac' ? 'Cryptographic role-based access definitions' :
               activeTab === 'access' ? 'Infrastructure and module access policies' :
               'Global operational trace of user activity'}
            </p>
          </div>
          {(activeTab === 'system' || activeTab === 'public') && (
            <button 
              onClick={() => onInvite?.(activeTab as 'system' | 'public')}
              className="mbtn pri h-11 px-6 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2"
            >
              <Plus className="w-4 h-4 stroke-[3px]" /> Invite user
            </button>
          )}
        </div>
      </header>

      <div className="flex-1 pb-10">
        <div className="pview !p-0">
          {activeTab === 'system' ? (
            <SystemUsersSection currentUser={currentUser} />
          ) : activeTab === 'public' ? (
            <PublicUsersSection currentUser={currentUser} />
          ) : activeTab === 'invite' ? (
            <SystemUsersSection currentUser={currentUser} forcedSubView="invite" />
          ) : activeTab === 'rbac' ? (
            <RBACSection currentUser={currentUser} />
          ) : activeTab === 'access' ? (
            <AccessControlView currentUser={currentUser} />
          ) : (
            <ActivityFeedView logs={auditLogs} currentUser={currentUser} />
          )}
        </div>
      </div>
    </div>
  );
};
