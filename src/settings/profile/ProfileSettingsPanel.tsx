import React, { useState } from 'react';
import { User as UserIcon, Camera, Mail, ShieldCheck, Check, AlertCircle } from 'lucide-react';
import { User, UserRole } from '../../types';
import { profileService } from '../../services/auth/profileService';
import { motion } from 'motion/react';

export const ProfileSettingsPanel = ({ user, onUpdate }: { user: User, onUpdate: (u: User) => void }) => {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [avatar, setAvatar] = useState(user.avatar || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const isRestricted = user.role === 'developer' || user.role === 'reviewer';
  const roleNames: Record<UserRole, string> = {
    'public_user': 'Public User',
    'developer': 'Developer',
    'reviewer': 'Reviewer',
    'admin': 'Administrator',
    'infra_admin': 'Infrastructure Administrator',
    'qa': 'Quality Assurance',
    'designer': 'Designer',
    'client': 'Client',
    'super_admin': 'System Owner',
    'system_agent': 'System Agent'
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const updates: any = {};
      if (!isRestricted) {
        updates.name = name;
        updates.email = email;
      }
      updates.avatar = avatar;

      const { error: updateError } = await profileService.updateProfile(user.id, updates);
      if (updateError) throw updateError;

      onUpdate({ ...user, ...updates });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
      <section className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="relative group">
            <div className="w-24 h-24 rounded-2xl bg-[var(--color-bg-secondary)] border-2 border-[var(--color-border-dim)] flex items-center justify-center overflow-hidden">
              {avatar ? (
                <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <UserIcon className="w-10 h-10 text-[var(--color-text-tertiary)]" />
              )}
            </div>
            <button className="absolute -bottom-2 -right-2 p-2 rounded-xl bg-[var(--color-accent)] text-white shadow-lg hover:scale-110 transition-all">
              <Camera className="w-4 h-4" />
            </button>
          </div>
          <div>
            <h3 className="text-lg font-black text-[var(--color-text-primary)]">{user.name}</h3>
            <div className="flex items-center gap-2 mt-1">
              <span className="px-2 py-0.5 rounded-full bg-[var(--color-accent-dim)] text-[var(--color-accent)] text-[10px] font-black uppercase tracking-widest">
                {roleNames[user.role]}
              </span>
              {user.twofa && (
                <span className="flex items-center gap-1 text-emerald-500 text-[10px] font-bold">
                  <ShieldCheck className="w-3 h-3" />
                  MFA PROTECTED
                </span>
              )}
            </div>
          </div>
        </div>

        <form onSubmit={handleUpdate} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] ml-1">Full Name</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isRestricted}
                placeholder="Electronic Data User"
                className={`minput ${isRestricted ? 'opacity-50 cursor-not-allowed' : ''}`}
              />
              {isRestricted && (
                <p className="text-[9px] text-[var(--color-text-tertiary)] font-bold italic ml-1">
                  * Name changes restricted for enterprise roles
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-tertiary)]" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isRestricted}
                  placeholder="user@edya.ai"
                  className={`minput pl-11 ${isRestricted ? 'opacity-50 cursor-not-allowed' : ''}`}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] ml-1">Avatar URL</label>
            <input 
              type="text" 
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="minput"
            />
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 text-red-500 text-xs font-bold animate-in fade-in zoom-in duration-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-4">
             <button 
                type="submit" 
                disabled={loading}
                className="mbtn pri flex items-center gap-2 px-6"
             >
                {loading ? (
                   <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : success ? (
                   <Check className="w-4 h-4" />
                ) : null}
                <span>{success ? 'Success' : loading ? 'Saving...' : 'Update Profile'}</span>
             </button>
          </div>
        </form>
      </section>

      {isRestricted && (
        <section className="p-6 rounded-2xl bg-[var(--color-accent-dim)] border border-[var(--color-accent)]/10">
           <div className="flex items-start gap-4">
              <ShieldCheck className="w-5 h-5 text-[var(--color-accent)] mt-1" />
              <div>
                 <h4 className="text-xs font-black text-[var(--color-accent)] uppercase tracking-wider">Enterprise Identity Lock</h4>
                 <p className="text-[11px] text-[var(--color-text-secondary)] mt-1 leading-relaxed">
                   Your profile details are governed by the enterprise RBAC system. 
                   Only security administrators can modify core identity fields (Name/Email) for {user.role} accounts.
                 </p>
              </div>
           </div>
        </section>
      )}
    </div>
  );
};
