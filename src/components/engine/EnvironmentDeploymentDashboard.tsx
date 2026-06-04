import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  Cpu, 
  FileCheck, 
  ShieldAlert, 
  Terminal, 
  Send, 
  Database, 
  FileText, 
  RotateCcw, 
  Compass, 
  CpuIcon, 
  Layers, 
  Lock, 
  Plus, 
  AlertTriangle, 
  Sparkles,
  Award
} from 'lucide-react';
import { EnvironmentIntelligenceRegistry, EnvironmentSpec, EnvironmentType } from '../../runtime/environment-intelligence/environmentIntelligence';
import { RuntimeCapabilitiesAnalyzer, CapabilityMatrix } from '../../runtime/runtime-capabilities/runtimeCapabilities';
import { DeploymentStrategyEngine, DeploymentStrategyRecommendation } from '../../runtime/deployment-strategy/deploymentStrategy';
import { EnvironmentRiskAnalyzer, EnvironmentalRisk } from '../../runtime/environment-risk-analysis/riskAnalysis';
import { DeploymentMemoryFabric, DeploymentHistorySpec } from '../../runtime/deployment-memory/deploymentMemory';

export const EnvironmentDeploymentDashboard: React.FC = () => {
  const registry = EnvironmentIntelligenceRegistry.getInstance();
  const historyFabric = DeploymentMemoryFabric.getInstance();

  // Load state parameters
  const [environments, setEnvironments] = useState<EnvironmentSpec[]>([]);
  const [activeEnv, setActiveEnv] = useState<EnvironmentSpec>(registry.getActiveEnvironment());
  const [history, setHistory] = useState<DeploymentHistorySpec[]>([]);

  // Simulation parameters for risk analyzer
  const [hasDualSignoff, setHasDualSignoff] = useState<boolean>(true);
  const [missingSecretsInput, setMissingSecretsInput] = useState<string>('STRIPE_SECRET_KEY, GCAL_CLIENT_SECRET');

  // Load & trigger refresh on update
  const triggerReload = () => {
    setEnvironments(registry.getEnvironments());
    setActiveEnv(registry.getActiveEnvironment());
    setHistory([...historyFabric.getHistory()]);
  };

  useEffect(() => {
    triggerReload();
  }, []);

  const handleEnvChange = (envId: string) => {
    registry.setActiveEnvironment(envId);
    triggerReload();
  };

  // Dynamically analyze parameters based on selected target
  const activeCapabilities: CapabilityMatrix = RuntimeCapabilitiesAnalyzer.evaluateCapability(activeEnv.type);
  const activeRecommendation: DeploymentStrategyRecommendation = DeploymentStrategyEngine.getRecommendation(activeEnv.type);
  
  const secretsArray = missingSecretsInput
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  const activeRisks: EnvironmentalRisk[] = EnvironmentRiskAnalyzer.evaluateRisks(
    activeEnv.type,
    secretsArray,
    hasDualSignoff
  );

  // Gated sandbox deployment simulation trigger
  const handleSimulatePromotion = () => {
    const isPassing = activeRisks.filter(r => r.severity === 'critical' || r.severity === 'high').length === 0;
    
    // Add to persistent deployment history archive
    historyFabric.addDeploymentRecord({
      version: `v3.0.0-rc${Math.round(Math.random() * 9 + 1)}`,
      targetEnv: activeEnv.type,
      passedRiskCompliance: isPassing,
      rollbackTriggered: !isPassing,
      notes: isPassing 
        ? "Consensus approved. Passed regulatory validation criteria effortlessly."
        : `Deployment simulation failed: Active risk blockages [${activeRisks.map(r => r.title).join(', ')}]`
    });

    triggerReload();
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* 1. Header & Title banner */}
      <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-slate-900 text-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Globe className="w-4 h-4 text-indigo-400 animate-pulse" /> Environment Intelligence & Sovereign Placement Platform
          </h3>
          <p className="text-xs text-slate-400 max-w-3xl">
            EDYA Infrastructure Intelligence Panel. Assess local development constraints, preview systems staging topologies, globally distributed production instances, or private air-gapped runtimes under strict compliance.
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button 
            onClick={() => {
              historyFabric.clear();
              triggerReload();
            }}
            className="text-[9.5px] font-black uppercase tracking-wider px-3.5 py-1.5 border border-red-500/25 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-lg transition-all"
          >
            Clear Release History
          </button>
        </div>
      </div>

      {/* 2. Primary Layout: Environments Navigator & Placement Optimizer */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Left Side: Environment Selector + Capabilities Audit Matrix (7 cols) */}
        <div className="xl:col-span-7 space-y-6">
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2">
              🌐 Active Hosting Environment Navigator
            </h4>

            {/* Grid of Environments */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {environments.map(env => {
                const isActive = activeEnv.id === env.id;
                return (
                  <div 
                    key={env.id}
                    onClick={() => handleEnvChange(env.id)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between space-y-3 relative overflow-hidden ${
                      isActive 
                        ? 'border-indigo-500 bg-indigo-500/5 shadow-md shadow-indigo-500/5 ring-1 ring-indigo-500/30' 
                        : 'border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex justify-between items-start">
                        <span className="text-[7.5px] uppercase tracking-wider font-extrabold px-1.5 py-0.2 rounded bg-slate-900 border border-slate-700 text-slate-300">
                          {env.type.replace(/_/g, ' ')}
                        </span>
                        <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-indigo-400 animate-pulse' : 'bg-slate-600'}`} />
                      </div>
                      <span className="text-[11.5px] font-black tracking-tight text-white uppercase block leading-snug">
                        {env.title}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-[8px] text-[var(--color-text-tertiary)] uppercase font-bold border-t border-[var(--color-border-dim)] pt-2 mt-1">
                      <span>VPC: {env.isolationLevel}</span>
                      <span className="text-indigo-400">{env.regionCode}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Capability matrix checklist based on active choice */}
            <div className="p-4 rounded-xl bg-[var(--color-bg-primary)] border border-indigo-500/20 space-y-4">
              <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-2">
                <div className="flex items-center gap-1.5 text-xs font-black uppercase text-white">
                  <CpuIcon className="w-4 h-4 text-indigo-400" /> Pre-Flight Capability Matrix Audit
                </div>
                <span className="text-[8px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold uppercase">
                  ACTIVE ENVIRONMENT ASSIGNED
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
                  <span className="text-[7.5px] text-slate-500 uppercase font-bold block">API Capability</span>
                  <span className="text-[10px] font-black uppercase text-indigo-400 mt-1 block">
                    {activeCapabilities.apiAvailability.replace(/_/g, ' ')}
                  </span>
                </div>
                <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
                  <span className="text-[7.5px] text-slate-500 uppercase font-bold block">Node Memory SLA</span>
                  <span className="text-[10px] font-black text-white mt-1 block">
                    {activeCapabilities.memoryLimitMb}MB / limits
                  </span>
                </div>
                <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
                  <span className="text-[7.5px] text-slate-500 uppercase font-bold block">Network Uptime</span>
                  <span className="text-[10px] font-black text-emerald-400 mt-1 block">
                    {activeCapabilities.connectorUptimeSLA}% SLA
                  </span>
                </div>
                <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
                  <span className="text-[7.5px] text-slate-500 uppercase font-bold block">GPU Acceleration</span>
                  <span className="text-[10px] font-black text-white mt-1 block">
                    {activeCapabilities.gpuAccelerated ? 'ENABLED' : 'RESTRICTED'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[9.5px]">
                <div>
                  <strong className="text-slate-300 block uppercase tracking-tight mb-1">Scaling Capabilities & Limits:</strong>
                  <span className="px-2 py-1 bg-slate-900 rounded border border-slate-800 text-slate-400 uppercase font-semibold">
                    {activeCapabilities.scalabilityScaleLimit.replace(/_/g, ' ')}
                  </span>
                </div>

                <div>
                  <strong className="text-slate-300 block uppercase tracking-tight mb-1">Sovereign Compliance Required:</strong>
                  <div className="flex flex-wrap gap-1">
                    {activeCapabilities.complianceStandards.length === 0 ? (
                      <span className="text-[8.5px] uppercase text-slate-500 italic">None required</span>
                    ) : (
                      activeCapabilities.complianceStandards.map(std => (
                        <span key={std} className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-[8px] font-black font-mono border border-indigo-500/20">
                          {std}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Placement Strategy recommendations panel (Optimal Topology Configuration) */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" /> Optimal Placement Strategy & Hosting Profile
            </h4>

            <p className="text-[10.5px] text-[var(--color-text-secondary)] uppercase leading-relaxed">
              Based on environmental specs and capabilities audit, EDYA has generated the following placement suggestions. Configure these parameters on your cloud orchestration clusters before promotion:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[10.5px]">
              <div className="p-3 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] space-y-1">
                <span className="text-[7.5px] uppercase font-black text-slate-500 block">Hosting Placement Topology</span>
                <strong className="text-slate-100 uppercase">{activeRecommendation.hostingTopology}</strong>
              </div>
              <div className="p-3 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] space-y-1">
                <span className="text-[7.5px] uppercase font-black text-slate-500 block">Scaling Configuration Target</span>
                <strong className="text-slate-100 uppercase">{activeRecommendation.scalingPolicy}</strong>
              </div>
              <div className="p-3 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] space-y-1">
                <span className="text-[7.5px] uppercase font-black text-slate-500 block">Connector Caching Strategy</span>
                <strong className="text-indigo-400 uppercase">{activeRecommendation.recommendedCacheStrategy}</strong>
              </div>
              <div className="p-3 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] space-y-1">
                <span className="text-[7.5px] uppercase font-black text-slate-500 block">Database Network Gateway</span>
                <strong className="text-slate-100 uppercase">{activeRecommendation.connectorArchitecture}</strong>
              </div>
            </div>

            <div className="p-3 bg-indigo-950/20 border border-indigo-500/20 text-[10px] uppercase rounded-xl leading-relaxed flex items-center justify-between text-indigo-300">
              <div>
                <strong>OPTIMISATION SUMMARY:</strong>
                <p className="text-[9.5px] text-slate-400 mt-1 uppercase">{activeRecommendation.optimisationSummary}</p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[8px] uppercase text-slate-500 font-bold block">Estimated Host Cost</span>
                <span className="text-[11.5px] font-black text-indigo-400">{activeRecommendation.estimatedMonthlyCostRangeDollars}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Risk Analyzers & Deployment Memory logs (5 cols) */}
        <div className="xl:col-span-5 space-y-6">
          
          {/* Active Risks Control Center */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-red-400 flex items-center gap-1.5 border-b border-[var(--color-border-dim)] pb-2">
              <ShieldAlert className="w-4 h-4" /> Live Deployment Risk Evaluator
            </h4>

            <p className="text-[10px] text-[var(--color-text-secondary)] uppercase">
              Evaluate configuration gaps, check dual validation approvals, and identify scaling conflicts dynamically before pushing container updates.
            </p>

            <div className="space-y-3.5">
              
              {/* Simulator Options controls */}
              <div className="p-3 rounded-lg border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] space-y-3">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-slate-300 uppercase font-black font-mono">1. Missing Secrets Simulated</span>
                  <input 
                    type="text" 
                    value={missingSecretsInput}
                    onChange={(e) => setMissingSecretsInput(e.target.value)}
                    className="p-1 px-2 border border-[var(--color-border-dim)] bg-slate-900 rounded outline-none text-[9.5px] text-white focus:border-indigo-500/30 w-3/5"
                  />
                </div>

                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-slate-300 uppercase font-black font-mono">2. Governance Validator Approval Granted?</span>
                  <button 
                    onClick={() => setHasDualSignoff(!hasDualSignoff)}
                    className={`px-3 py-1 font-black uppercase rounded text-[9px] border transition-all ${
                      hasDualSignoff 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                        : 'bg-red-500/10 text-red-500 border-red-500/20'
                    }`}
                  >
                    {hasDualSignoff ? 'YES (Consensus reached)' : 'NO (Approval missing)'}
                  </button>
                </div>
              </div>

              {/* Displaying Live Risks */}
              {activeRisks.length === 0 ? (
                <div className="p-4 rounded-xl border border-dashed border-emerald-500/20 bg-emerald-500/5 text-[9.5px] text-emerald-400 font-bold uppercase text-center flex items-center justify-center gap-1">
                  ✓ Pre-flight clearances passed: No deployment blockages found for active configuration.
                </div>
              ) : (
                <div className="space-y-2 max-h-[220px] overflow-y-auto no-scrollbar">
                  {activeRisks.map(risk => (
                    <div key={risk.id} className="p-3 rounded-xl bg-red-500/5 border border-red-500/25 text-[10px] leading-relaxed space-y-1">
                      <div className="flex justify-between uppercase font-extrabold text-[8px] text-red-400">
                        <span>Risk level: {risk.severity.toUpperCase()}</span>
                        <span>Aspect: {risk.affectedAspect}</span>
                      </div>
                      <strong className="text-slate-100 font-black uppercase tracking-tight block">{risk.title}</strong>
                      <p className="uppercase text-[9px] text-slate-400">{risk.rejectionMessage}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Simulation Push Trigger */}
              <button 
                onClick={handleSimulatePromotion}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[10.5px] uppercase tracking-wider font-extrabold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-indigo-600/5"
              >
                <Send className="w-3.5 h-3.5" /> Force Gated Sandbox Promotion Simulation
              </button>

            </div>
          </div>

          {/* Deployment Memory Archive history log */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2 flex items-center gap-1.5">
              <Database className="w-4 h-4 text-indigo-400" /> Persistent Deployment Records & rollback history
            </h4>

            {history.length === 0 ? (
              <div className="p-5 text-center text-[10px] uppercase text-slate-600 border border-dashed border-[var(--color-border-dim)] rounded-xl">
                Zero historic deployment records in archive. Trigger a release to deploy revisions.
              </div>
            ) : (
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 no-scrollbar">
                {history.map(h => (
                  <div key={h.id} className="p-3 rounded border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] text-[10px] leading-relaxed space-y-1.5">
                    <div className="flex justify-between items-center text-[8.5px] uppercase font-bold border-b border-[var(--color-border-dim)] pb-1 mb-1">
                      <div className="flex items-center gap-1 text-[var(--color-text-primary)]">
                        <span className="text-indigo-400 font-extrabold">{h.version}</span>
                        <span>|</span>
                        <span>Target: {h.targetEnv.replace(/_/g, ' ')}</span>
                      </div>
                      <span className="text-[7.5px] text-slate-500">{new Date(h.timestamp).toLocaleTimeString()}</span>
                    </div>

                    <p className="uppercase text-slate-300">
                      {h.notes}
                    </p>

                    <div className="flex justify-between items-center text-[8px] font-black uppercase pt-1">
                      <span className={`px-1.5 py-0.2 rounded border ${
                        h.passedRiskCompliance 
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                          : 'bg-red-500/10 text-red-500 border-red-500/20'
                      }`}>
                        {h.passedRiskCompliance ? 'Passed Compliance checks' : 'Audit Rejected'}
                      </span>

                      {h.rollbackTriggered && (
                        <span className="text-[7.5px] bg-red-600/25 border border-red-500/20 text-red-400 px-1 py-0.2 rounded font-black font-mono">
                          🚨 AUTO-ROLLBACK TRIGGERED
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
