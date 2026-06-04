import React, { useState } from 'react';
import { Shield, Lock, Wifi, Smartphone, UserCheck, AlertTriangle, Plus, X, RotateCcw, Check, Clock, Key, HelpCircle } from 'lucide-react';
import { User } from '../types';

export const AccessControlView = ({ currentUser }: { currentUser: User }) => {
  // Global Security Settings States
  const [ipFilterActive, setIpFilterActive] = useState<boolean>(false);
  const [ipList, setIpList] = useState<string[]>(['192.168.1.1/24', '10.0.0.0/16', '122.164.20.1']);
  const [newIp, setNewIp] = useState<string>('');

  const [mfaActive, setMfaActive] = useState<boolean>(true);
  const [mfaMethod, setMfaMethod] = useState<'totp' | 'sms' | 'hardware'>('totp');
  const [mfaRoles, setMfaRoles] = useState({
     dev: true,
     rev: true,
     adm: true,
     sup: true
  });

  const [timeoutActive, setTimeoutActive] = useState<boolean>(true);
  const [timeoutDuration, setTimeoutDuration] = useState<string>('1h');
  const [timeoutRoles, setTimeoutRoles] = useState({
     dev: true,
     rev: true,
     adm: true,
     sup: false // System Super Admins bypassed by default
  });

  // Access Matrix State
  const [matrix, setMatrix] = useState([
    { name: 'EDYA BUILD', dev: true, rev: true, adm: true, sup: true },
    { name: 'EDYA CHAT', dev: true, rev: true, adm: true, sup: true },
    { name: 'EDYA GOVERNANCE', dev: false, rev: true, adm: true, sup: true },
    { name: 'HELLO EDYA PANEL', dev: false, rev: false, adm: true, sup: true },
    { name: 'SYSTEM SETTINGS', dev: false, rev: false, adm: false, sup: true },
    { name: 'IDENTITY ARCHIVE', dev: false, rev: true, adm: true, sup: true }
  ]);

  const [newModuleName, setNewModuleName] = useState('');
  const [showAddModule, setShowAddModule] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Actions
  const handleAddIp = () => {
    const trimmed = newIp.trim();
    if (trimmed && !ipList.includes(trimmed)) {
       setIpList([...ipList, trimmed]);
       setNewIp('');
       showToast(`IP range '${trimmed}' added to network restriction list.`);
    }
  };

  const handleRemoveIp = (ip: string) => {
    setIpList(ipList.filter(item => item !== ip));
    showToast(`IP range '${ip}' removed.`);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleToggleMfaRole = (role: 'dev' | 'rev' | 'adm' | 'sup') => {
    setMfaRoles(prev => ({ ...prev, [role]: !prev[role] }));
  };

  const handleToggleTimeoutRole = (role: 'dev' | 'rev' | 'adm' | 'sup') => {
    setTimeoutRoles(prev => ({ ...prev, [role]: !prev[role] }));
  };

  const handleTogglePermission = (rowIndex: number, roleKey: 'dev' | 'rev' | 'adm' | 'sup') => {
    setMatrix(prev => prev.map((row, idx) => {
       if (idx === rowIndex) {
          return { ...row, [roleKey]: !row[roleKey] };
       }
       return row;
    }));
  };

  const handleAddCustomModule = () => {
    const trimmedName = newModuleName.trim().toUpperCase();
    if (!trimmedName) return;
    if (matrix.some(m => m.name === trimmedName)) {
       showToast(`Module '${trimmedName}' already exists.`);
       return;
    }
    setMatrix([...matrix, { name: trimmedName, dev: false, rev: false, adm: true, sup: true }]);
    setNewModuleName('');
    setShowAddModule(false);
    showToast(`Custom module '${trimmedName}' provisioned to Access Matrix.`);
  };

  const handleResetMatrix = () => {
    setMatrix([
      { name: 'EDYA BUILD', dev: true, rev: true, adm: true, sup: true },
      { name: 'EDYA CHAT', dev: true, rev: true, adm: true, sup: true },
      { name: 'EDYA GOVERNANCE', dev: false, rev: true, adm: true, sup: true },
      { name: 'HELLO EDYA PANEL', dev: false, rev: false, adm: true, sup: true },
      { name: 'SYSTEM SETTINGS', dev: false, rev: false, adm: false, sup: true },
      { name: 'IDENTITY ARCHIVE', dev: false, rev: true, adm: true, sup: true }
    ]);
    showToast('Access matrix reset to framework defaults.');
  };

  const handleSaveAll = () => {
    showToast('Security rules and Access Matrix saved and compiled in local registry.');
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      {/* Dynamic Toast System */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-4 bg-blue-600 border border-blue-500 rounded-xl shadow-2xl flex items-center gap-3 text-white text-[11px] font-black tracking-wide uppercase animate-in slide-in-from-bottom-5 duration-300">
          <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="ml-2 hover:opacity-80">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Global Control Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* NETWORK RESTRICTION CARD */}
        <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-2xl overflow-hidden shadow-sm p-6 flex flex-col justify-between h-full gap-6 md:flex md:flex-col">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-[var(--color-accent)]">
                <Wifi className="w-5 h-5" />
                <h3 className="text-sm font-black uppercase tracking-widest">Network Restriction</h3>
              </div>
              <button 
                onClick={() => setIpFilterActive(!ipFilterActive)}
                className={`w-10 h-5.5 rounded-full relative transition-colors duration-200 cursor-pointer ${ipFilterActive ? 'bg-[var(--color-accent)]' : 'bg-[var(--color-border-strong)]'}`}
              >
                <div className={`absolute top-0.75 w-4 h-4 rounded-full bg-white shadow-sm transition-all duration-200 ${ipFilterActive ? 'right-0.75' : 'left-0.75'}`} />
              </button>
            </div>
            
            <p className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-tight leading-relaxed">
              Limit system access to specific IP ranges or verified corporate networks.
            </p>

            {/* IP RANGE CONFIG / LIST CONTAINER - EXPANDS IN REAL TIME */}
            {ipFilterActive ? (
              <div className="space-y-3 pt-2 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="space-y-1.5">
                  <span className="text-[8px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">Allowed Ranges</span>
                  <div className="flex flex-col gap-1.5 max-h-[140px] overflow-y-auto pr-1">
                    {ipList.map(ip => (
                      <div key={ip} className="flex items-center justify-between text-[10px] bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] px-2.5 py-1.5 rounded-lg font-mono">
                        <span className="font-extrabold text-[var(--color-text-primary)]">{ip}</span>
                        <button onClick={() => handleRemoveIp(ip)} className="text-[var(--color-text-tertiary)] hover:text-red-500 transition-colors">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="e.g. 192.168.1.1/24" 
                    value={newIp} 
                    onChange={(e) => setNewIp(e.target.value)}
                    className="minput !py-1.5 text-[10px] flex-1 font-bold"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddIp()}
                  />
                  <button onClick={handleAddIp} className="mbtn pri !py-1.5 !px-3 h-auto text-[10px] font-black uppercase tracking-wider">Add</button>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl flex items-center justify-center">
                <span className="text-[9px] font-black text-[var(--color-text-tertiary)] uppercase tracking-widest">Global IP Filtering Inactive</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] mt-auto">
             <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">Global IP Filter</span>
             <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${ipFilterActive ? 'bg-blue-500/15 text-blue-600 border border-blue-500/20' : 'bg-[var(--color-border-strong)] text-[var(--color-text-tertiary)]'}`}>
               {ipFilterActive ? 'ACTIVE' : 'OFF'}
             </span>
          </div>
        </div>

        {/* ENROLLMENT POLICY CARD */}
        <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-2xl overflow-hidden shadow-sm p-6 flex flex-col justify-between h-full gap-6 md:flex md:flex-col">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-purple-600">
                <Smartphone className="w-5 h-5" />
                <h3 className="text-sm font-black uppercase tracking-widest">Enrollment Policy</h3>
              </div>
              <button 
                onClick={() => setMfaActive(!mfaActive)}
                className={`w-10 h-5.5 rounded-full relative transition-colors duration-200 cursor-pointer ${mfaActive ? 'bg-blue-500' : 'bg-[var(--color-border-strong)]'}`}
              >
                <div className={`absolute top-0.75 w-4 h-4 rounded-full bg-white shadow-sm transition-all duration-200 ${mfaActive ? 'right-0.75' : 'left-0.75'}`} />
              </button>
            </div>
            
            <p className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-tight leading-relaxed">
              Configure how new users enter the system and required verification layers.
            </p>

            {/* EXPANDED INTERACTIVE SETTINGS SECTION */}
            {mfaActive ? (
              <div className="space-y-3.5 pt-2 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="space-y-1.5">
                  <span className="text-[8px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">Verification Method</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'totp', label: 'Auth App' },
                      { id: 'sms', label: 'SMS OTP' },
                      { id: 'hardware', label: 'FIDO2 Key' }
                    ].map(method => (
                      <button 
                        key={method.id}
                        onClick={() => {
                          setMfaMethod(method.id as any);
                          showToast(`Verification channel changed to ${method.label}.`);
                        }}
                        className={`px-1.5 py-1.5 text-[8.5px] font-black uppercase rounded-lg border transition-all text-center ${mfaMethod === method.id ? 'bg-blue-500/15 text-blue-600 border-blue-500/30' : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)] border-[var(--color-border-dim)] hover:text-[var(--color-text-secondary)]'}`}
                      >
                        {method.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[8px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">Enforced Roles</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: 'dev', label: 'Developers' },
                      { id: 'rev', label: 'Reviewers' },
                      { id: 'adm', label: 'Admins' },
                      { id: 'sup', label: 'Super Users' }
                    ].map(role => {
                      const isActive = mfaRoles[role.id as keyof typeof mfaRoles];
                      return (
                        <button
                          key={role.id}
                          onClick={() => handleToggleMfaRole(role.id as any)}
                          className={`flex items-center gap-1.5 px-2 py-1.5 text-[8.5px] font-black uppercase tracking-wider rounded-lg border transition-all text-left ${isActive ? 'bg-blue-500/10 text-blue-600 border-blue-500/25' : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)] border-[var(--color-border-dim)]'}`}
                        >
                          <div className={`w-2.5 h-2.5 rounded-full border flex items-center justify-center ${isActive ? 'bg-blue-500 border-blue-600' : 'border-gray-300 bg-white'}`}>
                            {isActive && <Check className="w-1.5 h-1.5 text-white stroke-[4px]" />}
                          </div>
                          <span>{role.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl flex items-center justify-center">
                <span className="text-[9px] font-black text-[var(--color-text-tertiary)] uppercase tracking-widest">Multi-factor Shield Disabled</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] mt-auto">
             <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">Mandatory 2FA</span>
             <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${mfaActive ? 'bg-blue-500/15 text-blue-600 border border-blue-500/20' : 'bg-[var(--color-border-strong)] text-[var(--color-text-tertiary)]'}`}>
               {mfaActive ? 'ENFORCED' : 'OFF'}
             </span>
          </div>
        </div>

        {/* SESSION GOVERNANCE CARD - PERFECTLY ALIGNED IN GRID WITH PHONE CARD */}
        <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-2xl overflow-hidden shadow-sm p-6 flex flex-col justify-between h-full gap-6 md:flex md:flex-col">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-amber-600">
                <Lock className="w-5 h-5" />
                <h3 className="text-sm font-black uppercase tracking-widest">Session Governance</h3>
              </div>
              <button 
                onClick={() => setTimeoutActive(!timeoutActive)}
                className={`w-10 h-5.5 rounded-full relative transition-colors duration-200 cursor-pointer ${timeoutActive ? 'bg-blue-500' : 'bg-[var(--color-border-strong)]'}`}
              >
                <div className={`absolute top-0.75 w-4 h-4 rounded-full bg-white shadow-sm transition-all duration-200 ${timeoutActive ? 'right-0.75' : 'left-0.75'}`} />
              </button>
            </div>
            
            <p className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-tight leading-relaxed">
              Control session duration and automatic termination protocols.
            </p>

            {/* EXPANDED ALIGNED CONFIG SECTION */}
            {timeoutActive ? (
              <div className="space-y-3.5 pt-2 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="space-y-1.5">
                  <span className="text-[8px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">Inactivity Expiration</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: '15m', label: '15 Mins' },
                      { id: '1h', label: '1 Hour' },
                      { id: '8h', label: '8 Hours' }
                    ].map(duration => (
                      <button 
                        key={duration.id}
                        onClick={() => {
                          setTimeoutDuration(duration.id);
                          showToast(`System session timeout adjusted to ${duration.label}.`);
                        }}
                        className={`px-1.5 py-1.5 text-[8.5px] font-black uppercase rounded-lg border transition-all text-center ${timeoutDuration === duration.id ? 'bg-blue-500/15 text-blue-600 border-blue-500/30' : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)] border-[var(--color-border-dim)] hover:text-[var(--color-text-secondary)]'}`}
                      >
                        {duration.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[8px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">Required Users</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: 'dev', label: 'Developers' },
                      { id: 'rev', label: 'Reviewers' },
                      { id: 'adm', label: 'Admins' },
                      { id: 'sup', label: 'Super Users' }
                    ].map(role => {
                      const isActive = timeoutRoles[role.id as keyof typeof timeoutRoles];
                      return (
                        <button
                          key={role.id}
                          onClick={() => handleToggleTimeoutRole(role.id as any)}
                          className={`flex items-center gap-1.5 px-2 py-1.5 text-[8.5px] font-black uppercase tracking-wider rounded-lg border transition-all text-left ${isActive ? 'bg-blue-500/10 text-blue-600 border-blue-500/25' : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)] border-[var(--color-border-dim)]'}`}
                        >
                          <div className={`w-2.5 h-2.5 rounded-full border flex items-center justify-center ${isActive ? 'bg-blue-500 border-blue-600' : 'border-gray-300 bg-white'}`}>
                            {isActive && <Check className="w-1.5 h-1.5 text-white stroke-[4px]" />}
                          </div>
                          <span>{role.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl flex items-center justify-center">
                <span className="text-[9px] font-black text-[var(--color-text-tertiary)] uppercase tracking-widest">Inactivity Locks Disarmed</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] mt-auto">
             <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">Timeout (1 hr)</span>
             <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${timeoutActive ? 'bg-blue-500/15 text-blue-600 border border-blue-500/20' : 'bg-[var(--color-border-strong)] text-[var(--color-text-tertiary)]'}`}>
               {timeoutActive ? `TIMEOUT (${timeoutDuration.toUpperCase()})` : 'OFF'}
             </span>
          </div>
        </div>

      </div>

      {/* MODULE ACCESS MATRIX */}
      <div className="seccard border-[var(--color-border-strong)] overflow-hidden">
        <div className="sechd bg-[var(--color-bg-primary)] px-8 py-5 border-b border-[var(--color-border-dim)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-[var(--color-accent)]/5 flex items-center justify-center text-[var(--color-accent)]">
                <Shield className="w-4 h-4" />
             </div>
             <div>
                <h2 className="sectl text-base">Module Access Matrix</h2>
                <p className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-tight mt-0.5">Toggle row-by-row module authorizations across system roles.</p>
             </div>
          </div>
          
          <div className="flex items-center gap-3.5">
             <button 
               onClick={handleResetMatrix}
               className="mbtn ghost !h-9 !px-4 text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5"
             >
                <RotateCcw className="w-3.5 h-3.5 stroke-[2.5px]" /> Reset Defaults
             </button>
             <button 
               onClick={() => setShowAddModule(true)}
               className="mbtn ghost !h-9 !px-4 text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 !border-[var(--color-accent)]/30 !text-[var(--color-accent)] !bg-[var(--color-accent-dim)]"
             >
                <Plus className="w-3.5 h-3.5 stroke-[2.5px]" /> Custom Module
             </button>
             <button 
               onClick={handleSaveAll}
               className="mbtn pri !h-9 !px-4.5 text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 bg-blue-500 hover:bg-blue-600 border-0 text-white"
             >
                <Check className="w-3.5 h-3.5 stroke-[3.5px]" /> Save Security Rules
             </button>
          </div>
        </div>

        {/* Dynamic Modal / Inline Insert Custom Module */}
        {showAddModule && (
          <div className="bg-[var(--color-bg-secondary)] border-b border-[var(--color-border-dim)] p-6 space-y-3.5 animate-in slide-in-from-top-4 duration-300">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">Add Custom Platform Module</h4>
            <div className="flex flex-col sm:flex-row gap-3">
              <input 
                type="text" 
                placeholder="PROVISION NEW MODULE (E.G. INTELLIGENCE PIPELINE)" 
                value={newModuleName}
                onChange={(e) => setNewModuleName(e.target.value)}
                className="minput text-sm flex-1 font-bold uppercase placeholder:normal-case"
                onKeyDown={(e) => e.key === 'Enter' && handleAddCustomModule()}
              />
              <div className="flex gap-2">
                <button 
                  onClick={handleAddCustomModule}
                  className="mbtn pri h-11 px-6 rounded-xl text-[10px] font-black uppercase tracking-wider bg-blue-500 hover:bg-blue-600 text-white"
                >
                  Confirm Provision
                </button>
                <button 
                  onClick={() => setShowAddModule(false)}
                  className="mbtn ghost h-11 px-6 rounded-xl text-[10px] font-black uppercase tracking-wider"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="utbl-container">
           <table className="utbl !border-0 text-[var(--color-text-primary)]">
             <thead className="bg-[var(--color-bg-secondary)]/30">
               <tr>
                 <th className="px-8 py-4 text-left text-[11px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">System Module</th>
                 <th className="px-8 py-4 text-center text-[11px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Developer</th>
                 <th className="px-8 py-4 text-center text-[11px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Reviewer</th>
                 <th className="px-8 py-4 text-center text-[11px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Admin</th>
                 <th className="px-8 py-4 text-center text-[11px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Super Admin</th>
               </tr>
             </thead>
             <tbody>
               {matrix.map((m, i) => (
                 <tr key={i} className="border-b border-[var(--color-border-dim)] last:border-0 hover:bg-[var(--color-bg-secondary)]/25 transition-colors">
                    <td className="px-8 py-4">
                       <span className="text-[11px] font-black text-[var(--color-text-primary)] uppercase tracking-widest">{m.name}</span>
                    </td>
                    <td className="px-8 py-4 text-center">
                       <button
                         onClick={() => handleTogglePermission(i, 'dev')}
                         className={`w-6 h-6 mx-auto rounded-lg border flex items-center justify-center transition-all cursor-pointer ${m.dev ? 'bg-blue-500 text-white border-blue-600' : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-strong)] text-transparent hover:border-blue-300 hover:text-blue-200'}`}
                       >
                          <UserCheck className="w-3.5 h-3.5" />
                       </button>
                    </td>
                    <td className="px-8 py-4 text-center">
                       <button
                         onClick={() => handleTogglePermission(i, 'rev')}
                         className={`w-6 h-6 mx-auto rounded-lg border flex items-center justify-center transition-all cursor-pointer ${m.rev ? 'bg-blue-500 text-white border-blue-600' : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-strong)] text-transparent hover:border-blue-300 hover:text-blue-200'}`}
                       >
                          <UserCheck className="w-3.5 h-3.5" />
                       </button>
                    </td>
                    <td className="px-8 py-4 text-center">
                       <button
                         onClick={() => handleTogglePermission(i, 'adm')}
                         className={`w-6 h-6 mx-auto rounded-lg border flex items-center justify-center transition-all cursor-pointer ${m.adm ? 'bg-blue-500 text-white border-blue-600' : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-strong)] text-transparent hover:border-blue-300 hover:text-blue-200'}`}
                       >
                          <UserCheck className="w-3.5 h-3.5" />
                       </button>
                    </td>
                    <td className="px-8 py-4 text-center">
                       <button
                         onClick={() => handleTogglePermission(i, 'sup')}
                         className={`w-6 h-6 mx-auto rounded-lg border flex items-center justify-center transition-all cursor-pointer ${m.sup ? 'bg-blue-500 text-white border-blue-600' : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-strong)] text-transparent hover:border-blue-300 hover:text-blue-200'}`}
                       >
                          <UserCheck className="w-3.5 h-3.5" />
                       </button>
                    </td>
                 </tr>
               ))}
             </tbody>
           </table>
        </div>
      </div>
    </div>
  );
};
