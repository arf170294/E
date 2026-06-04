import React, { useState } from 'react';
import { Shield, Key, Smartphone, History, LogOut, ChevronRight, AlertCircle, ShieldCheck } from 'lucide-react';
import { User } from '../../types';
import { authService } from '../../services/auth/authService';
import { TwoFactorPanel } from './TwoFactorPanel';
import { motion, AnimatePresence } from 'motion/react';

export const SecuritySettingsPanel = ({ user }: { user: User }) => {
  const [activeSection, setActiveSection] = useState<'overview' | 'password' | '2fa' | 'sessions'>('overview');

  const sections = [
    { id: 'password', label: 'Password Management', icon: <Key className="w-4 h-4" />, desc: 'Change or reset your security credentials' },
    { id: '2fa', label: 'Two-Factor Auth', icon: <Smartphone className="w-4 h-4" />, desc: 'Manage your authenticator app & recovery codes' },
    { id: 'sessions', label: 'Active Sessions', icon: <History className="w-4 h-4" />, desc: 'Review devices & locations currently logged in' }
  ];

  return (
    <div className="max-w-2xl space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
      {activeSection === 'overview' ? (
        <div className="space-y-6">
           <div className="grid grid-cols-1 gap-4">
              {sections.map(section => (
                <button 
                  key={section.id}
                  onClick={() => setActiveSection(section.id as any)}
                  className="flex items-center justify-between p-6 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] hover:border-[var(--color-accent)]/30 hover:bg-[var(--color-bg-primary)] transition-all group group"
                >
                  <div className="flex items-center gap-4 text-left">
                    <div className="w-10 h-10 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] flex items-center justify-center text-[var(--color-text-tertiary)] group-hover:text-[var(--color-accent)] transition-colors">
                      {section.icon}
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-wider">{section.label}</h4>
                      <p className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-widest mt-1 opacity-70">{section.desc}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--color-text-tertiary)] group-hover:translate-x-1 transition-all" />
                </button>
              ))}
           </div>

           <section className="p-6 rounded-2xl bg-red-500/5 border border-red-500/10 space-y-4">
              <div className="flex items-center gap-3 text-red-500">
                 <AlertCircle className="w-5 h-5" />
                 <h4 className="text-xs font-black uppercase tracking-wider">Account Destruction</h4>
              </div>
              <p className="text-[11px] text-[var(--color-text-secondary)] leading-relaxed">
                Permanently delete your profile and all associated engineering data. This action is irreversible and requires multi-factor authorisation.
              </p>
              <button className="mbtn ghost w-full text-red-500 border-red-500/20 hover:bg-red-500 hover:text-white hover:border-red-500">
                Delete Account
              </button>
           </section>
        </div>
      ) : (
        <div className="space-y-6">
           <button 
             onClick={() => setActiveSection('overview')}
             className="flex items-center gap-2 text-[10px] font-black text-[var(--color-accent)] uppercase tracking-widest hover:translate-x-[-4px] transition-all"
           >
             ← Back to security overview
           </button>

           <div className="seccard p-8 space-y-8">
              <div className="flex items-center gap-4 border-b border-[var(--color-border-dim)] pb-6">
                 <div className="w-12 h-12 rounded-2xl bg-[var(--color-accent-dim)] flex items-center justify-center text-[var(--color-accent)]">
                    {sections.find(s => s.id === activeSection)?.icon}
                 </div>
                 <h3 className="text-lg font-black text-[var(--color-text-primary)] uppercase tracking-tight">
                   {sections.find(s => s.id === activeSection)?.label}
                 </h3>
              </div>

              {activeSection === 'password' && (
                <div className="space-y-6 max-w-md mx-auto py-4">
                   <div className="space-y-4">
                      <div className="flex flex-col gap-2">
                         <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] ml-1">Current Password</label>
                         <input type="password" placeholder="••••••••" className="minput" />
                      </div>
                      <div className="flex flex-col gap-2">
                         <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] ml-1">New Password</label>
                         <input type="password" placeholder="••••••••" className="minput" />
                         <p className="text-[9px] text-[var(--color-text-tertiary)] font-bold italic ml-1">Min. 12 characters, including special syms</p>
                      </div>
                      <div className="flex flex-col gap-2">
                         <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] ml-1">Confirm Identity</label>
                         <input type="password" placeholder="••••••••" className="minput" />
                      </div>
                   </div>
                   <button className="mbtn pri w-full">Update Password</button>
                </div>
              )}

              {activeSection === '2fa' && (
                <TwoFactorPanel user={user} />
              )}

              {activeSection === 'sessions' && (
                <div className="space-y-6">
                   <div className="space-y-4">
                      {[1, 2].map(i => (
                        <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
                           <div className="flex items-center gap-4">
                              <Smartphone className="w-5 h-5 text-[var(--color-text-tertiary)]" />
                              <div>
                                 <p className="text-[11px] font-black text-[var(--color-text-primary)]">macOS • Chrome Web Browser {i === 1 && '(Current)'}</p>
                                 <p className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-widest">London, UK • 192.168.1.1</p>
                              </div>
                           </div>
                           {i !== 1 && (
                             <button className="p-2 rounded-lg hover:bg-red-500/10 text-red-500 transition-colors">
                                <LogOut className="w-4 h-4" />
                             </button>
                           )}
                        </div>
                      ))}
                   </div>
                   <button className="mbtn ghost w-full text-red-500 border-red-500/20">Sign out of all other sessions</button>
                </div>
              )}
           </div>
        </div>
      )}
    </div>
  );
};
