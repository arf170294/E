import React, { useState } from 'react';
import { ShieldCheck, ShieldAlert, Cpu, ToggleLeft, ToggleRight, Radio } from 'lucide-react';
import { User, UserRole } from '../types';
import { DevelopmentRoleSimulator } from '../security/DevelopmentRoleSimulator';
import { RoleAuthorityProvider } from '../security/RoleAuthorityProvider';

interface DevelopmentRoleSimulatorUiProps {
  currentUser: User;
  onRoleChanged: () => void;
}

export const DevelopmentRoleSimulatorUi: React.FC<DevelopmentRoleSimulatorUiProps> = ({
  currentUser,
  onRoleChanged
}) => {
  const provider = RoleAuthorityProvider.getInstance();
  const simulator = DevelopmentRoleSimulator.getInstance();
  
  // Guard 1: Authentic role MUST be super_admin to access simulation dashboard
  const authenticRole = provider.getAuthenticRole(currentUser);
  if (authenticRole !== 'super_admin') {
    return null;
  }

  // Guard 2: Must be local development mode
  const isDevEnv = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV;
  if (!isDevEnv) {
    return null;
  }

  const [govModeActive, setGovModeActive] = useState(() => simulator.isIsolatedGovMode());
  const [simulationActive, setSimulationActive] = useState(() => simulator.isSimulationActive());
  const [simulatedRole, setSimulatedRole] = useState<UserRole>(() => simulator.getSimulatedRole() || 'super_admin');

  const handleToggleGovMode = () => {
    try {
      const targetState = !govModeActive;
      simulator.setIsolatedGovMode(targetState, authenticRole);
      setGovModeActive(targetState);
      
      // If turning off gov mode, stop simulation automatically
      if (!targetState) {
        simulator.stopSimulation();
        setSimulationActive(false);
      }
      onRoleChanged();
    } catch (err: any) {
      console.error(err.message);
    }
  };

  const handleToggleSimulation = () => {
    try {
      if (!simulationActive) {
        simulator.startSimulation(simulatedRole, authenticRole);
        setSimulationActive(true);
      } else {
        simulator.stopSimulation();
        setSimulationActive(false);
      }
      onRoleChanged();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleRoleSelection = (role: UserRole) => {
    setSimulatedRole(role);
    if (simulationActive) {
      simulator.startSimulation(role, authenticRole);
      onRoleChanged();
    }
  };

  const roles: { value: UserRole; label: string }[] = [
    { value: 'super_admin', label: 'Super Admin' },
    { value: 'admin', label: 'Admin' },
    { value: 'infra_admin', label: 'Infra Admin' },
    { value: 'developer', label: 'Developer' },
    { value: 'reviewer', label: 'Reviewer' },
    { value: 'designer', label: 'Designer' },
    { value: 'qa', label: 'QA' },
    { value: 'client', label: 'Client' },
    { value: 'public_user', label: 'Public User' }
  ];

  return (
    <div id="role-simulator-panel" className="rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)]/30 backdrop-blur-md p-6 flex flex-col gap-5 text-[var(--color-text-primary)] transition-all">
      <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold tracking-tight">Development Role Authority Simulator</h4>
            <p className="text-[10px] text-[var(--color-text-tertiary)] font-medium mt-0.5">Test role isolation policies securely inside isolated development runtime</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-500">
          <ShieldAlert className="w-3.5 h-3.5" /> SECURE ROOT GUARD
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Step 1: Governance Mode */}
        <div className="rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)]/50 p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="text-[11px] font-black uppercase text-indigo-400 tracking-wider">Step 1: Isolated Environment</div>
            <h5 className="text-xs font-bold text-[var(--color-text-primary)] mt-1">Isolated Dev Governance Mode</h5>
            <p className="text-[10px] text-[var(--color-text-tertiary)] mt-1 leading-relaxed border-none bg-transparent">
              Enables deterministic sandbox isolation testing. Must be active for role simulation.
            </p>
          </div>
          <button
            onClick={handleToggleGovMode}
            className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              govModeActive
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/10 border-none outline-none'
                : 'bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-tertiary)] text-[var(--color-text-secondary)] border border-[var(--color-border-strong)]'
            }`}
          >
            <span>{govModeActive ? 'Governance Active' : 'Governance Inactive'}</span>
            {govModeActive ? <ToggleRight className="w-5 h-5 text-white" /> : <ToggleLeft className="w-5 h-5 font-bold" />}
          </button>
        </div>

        {/* Step 2: Simulation Active */}
        <div className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-all ${
          govModeActive 
            ? 'border-[var(--color-border-dim)] bg-[var(--color-bg-primary)]/50' 
            : 'border-[var(--color-border-dim)]/45 bg-[var(--color-bg-primary)]/10 opacity-50 select-none'
        }`}>
          <div>
            <div className="text-[11px] font-black uppercase text-teal-400 tracking-wider">Step 2: Simulation Override</div>
            <h5 className="text-xs font-bold text-[var(--color-text-primary)] mt-1">Active Impersonation Switch</h5>
            <p className="text-[10px] text-[var(--color-text-tertiary)] mt-1 leading-relaxed border-none bg-transparent">
              Toggle role spoofing in runtime. The active role will change seamlessly across all interfaces.
            </p>
          </div>
          <button
            onClick={govModeActive ? handleToggleSimulation : undefined}
            disabled={!govModeActive}
            className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              !govModeActive 
                ? 'bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)] border border-[var(--color-border-strong)] cursor-not-allowed'
                : simulationActive 
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/10 border-none outline-none'
                  : 'bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-tertiary)] text-[var(--color-text-secondary)] border border-[var(--color-border-strong)]'
            }`}
          >
            <span>{simulationActive ? 'Impersonation Active' : 'Impersonation Inactive'}</span>
            {simulationActive ? <Radio className="w-4 h-4 animate-pulse text-emerald-300" /> : <Radio className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Role Picker */}
      {govModeActive && (
        <div className="flex flex-col gap-3 border-t border-[var(--color-border-dim)] pt-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)]">Select Simulation Target</span>
            {simulationActive && (
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-bold animate-pulse uppercase">
                SPOOFING AS: {simulatedRole.replace('_', ' ')}
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2">
            {roles.map((r) => {
              const selected = simulatedRole === r.value;
              return (
                <button
                  key={r.value}
                  onClick={() => handleRoleSelection(r.value)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold text-center border transition-all ${
                    selected
                      ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/40 shadow-sm shadow-indigo-500/5 scale-[1.02]'
                      : 'bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)]'
                  }`}
                >
                  {r.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
