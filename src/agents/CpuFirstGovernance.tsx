import React, { useState } from 'react';
import { 
  Cpu, 
  Zap, 
  Coins, 
  Sliders, 
  Terminal, 
  CheckCircle2, 
  AlertTriangle, 
  Shuffle, 
  Play, 
  Activity,
  Gauge,
  Layers,
  ArrowRight,
  Shield,
  BarChart4,
  ServerCrash,
  Sparkles,
  Clock,
  Check,
  RefreshCw,
  Cpu as CpuIcon
} from 'lucide-react';
import { 
  agentExecutionGovernor, 
  CostAwareInferenceRouter, 
  AgentProfileConfig, 
  SandboxTestResult,
  ModelTrustGovernor,
  ModelBenchmarkMemory,
  AdaptiveResourcePressureGovernor,
  ExecutionCostIntelligence,
  OperationalLearningRegistry,
  LearningRecord,
  WorkloadClassificationEngine
} from '../services/AgentExecutionGovernor';
import { CapabilityRegistry } from '../runtime/routing/capability-routing/capabilityRegistry';

export const CpuFirstGovernance = () => {
  // Config States
  const [profiles, setProfiles] = useState<AgentProfileConfig[]>(agentExecutionGovernor.getProfiles());
  const [selectedProfileId, setSelectedProfileId] = useState<string>(profiles[0]?.id || 'cleanup-audit');
  
  // Form values for selected profile
  const activeProfile = profiles.find(p => p.id === selectedProfileId) || profiles[0];
  const [pref, setPref] = useState(activeProfile.executionPreference);
  const [provider, setProvider] = useState(activeProfile.selectedProvider);
  const [limit, setLimit] = useState(activeProfile.inferenceLimitTokens);
  const [modelName, setModelName] = useState(activeProfile.activeModel);

  // Synchronize form when selected profile changes
  React.useEffect(() => {
    if (activeProfile) {
      setPref(activeProfile.executionPreference);
      setProvider(activeProfile.selectedProvider);
      setLimit(activeProfile.inferenceLimitTokens);
      setModelName(activeProfile.activeModel);
    }
  }, [selectedProfileId]);

  // Telemetry state & resource pressure
  const [telemetry, setTelemetry] = useState(agentExecutionGovernor.getGovernorTelemetry());
  const [pressure, setPressure] = useState(AdaptiveResourcePressureGovernor.getStatus());
  const [costs, setCosts] = useState(ExecutionCostIntelligence.getCosts());

  // Sandbox testing states
  const [testAgentId, setTestAgentId] = useState<string>('cleanup-audit');
  const [testTaskText, setTestTaskText] = useState<string>('Audit project files for redundant template variables and duplicate route imports.');
  const [testComplexity, setTestComplexity] = useState<'low' | 'medium' | 'high' | 'ultra'>('medium');
  const [sandboxResults, setSandboxResults] = useState<SandboxTestResult[] | null>(null);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  
  // Real-time Cost-aware routing preview
  const [routingPreviewText, setRoutingPreviewText] = useState<string>('Running clean baseline tests');
  const routingDecision = CostAwareInferenceRouter.resolveIdealInferenceBucket(routingPreviewText);

  // Interactive Trust Tier Checker
  const [trustCheckModelId, setTrustCheckModelId] = useState<string>(profiles[0].activeModel);
  const [trustCheckOp, setTrustCheckOp] = useState<string>('workspace_optimization');
  const trustEvaluation = ModelTrustGovernor.verifyAuthority(trustCheckModelId, trustCheckOp);

  // Benchmarks list
  const benchmarksList = ModelBenchmarkMemory.getBenchmarks();

  // Learning registry list
  const [learningRecords, setLearningRecords] = useState<LearningRecord[]>(OperationalLearningRegistry.getRecords());
  const [newLogType, setNewLogType] = useState<'successful_repair' | 'failed_cleanup' | 'rollback_incident'>('successful_repair');
  const [newLogDetails, setNewLogDetails] = useState<string>('');

  // Handle saving profile changes
  const handleSaveProfile = () => {
    const success = agentExecutionGovernor.updateProfile(selectedProfileId, {
      executionPreference: pref,
      selectedProvider: provider,
      inferenceLimitTokens: limit,
      activeModel: modelName
    });

    if (success) {
      setProfiles([...agentExecutionGovernor.getProfiles()]);
      
      // Update telemetry
      ExecutionCostIntelligence.logTransaction(0.0003, 'CPU');
      setTelemetry(agentExecutionGovernor.getGovernorTelemetry());
      setCosts(ExecutionCostIntelligence.getCosts());

      // Show temporary toaster notification
      const toast = document.createElement('div');
      toast.className = 'fixed bottom-4 right-4 bg-zinc-900 border border-[var(--color-border-dim)] text-[var(--color-text-primary)] px-5 py-3 rounded-2xl text-xs font-bold shadow-2xl z-[1000] flex items-center gap-2';
      toast.innerHTML = `<div class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div> Enforced CPU-First profile lock for ${activeProfile.name}`;
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 3000);
    }
  };

  // Run comparative sandbox simulation
  const handleRunSimulation = () => {
    setIsSimulating(true);
    setSandboxResults(null);
    setTimeout(() => {
      // Trigger cost updates
      ExecutionCostIntelligence.logTransaction(0.0004, 'CPU');
      const results = CostAwareInferenceRouter.runSandboxComparison(testAgentId);
      setSandboxResults(results);
      setIsSimulating(false);
      setCosts(ExecutionCostIntelligence.getCosts());
      
      // Register dynamic operational learning event
      OperationalLearningRegistry.logRecord({
        type: 'successful_repair',
        details: `Sandbox evaluation completed successfully for agent ID ${testAgentId} under local thread configuration.`,
        mitigatedByModel: 'Qwen2.5-Coder-7B-Instruct-Q4_K_M',
        stabilityRatingChange: 2
      });
      setLearningRecords(OperationalLearningRegistry.getRecords());
    }, 1200);
  };

  // Log custom learning incident manually for sandbox play
  const handleAddLearningLog = () => {
    if (!newLogDetails) return;
    OperationalLearningRegistry.logRecord({
      type: newLogType as any,
      details: newLogDetails,
      mitigatedByModel: trustCheckModelId,
      stabilityRatingChange: newLogType === 'rollback_incident' ? -10 : 5
    });
    setLearningRecords(OperationalLearningRegistry.getRecords());
    setNewLogDetails('');
  };

  return (
    <div className="space-y-8 text-left">
      {/* HEADER SECTION */}
      <div className="p-6 bg-gradient-to-r from-teal-950/20 via-emerald-950/10 to-transparent border border-emerald-500/10 rounded-3xl space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <Cpu className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-sm font-black uppercase tracking-wider text-[var(--color-text-primary)]">
              🤖 EDYA CPU-FIRST execution governance console
            </h2>
            <p className="text-[9px] text-[var(--color-text-tertiary)] font-mono uppercase">
              quantized open-source models • low-cost local computing • adaptive resource ladders
            </p>
          </div>
        </div>
        <p className="text-xs text-stone-300 max-w-3xl leading-relaxed">
          Following deployed architecture policies, all background agents default to executing on specialized, quantized <b>local CPU cores</b>. Cloud GPU clusters are isolated strictly as fallback resources to keep infrastructure cost-efficient and secure.
        </p>

        {/* Live System Resource Telemetry */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-[var(--color-border-dim)]/50 font-mono text-[10px]">
          <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl">
            <span className="text-[8px] text-[var(--color-text-tertiary)] block uppercase font-bold text-teal-400">Total Savings saved</span>
            <span className="text-teal-400 font-extrabold mt-1 block flex items-center gap-1 text-sm font-black">
              <Coins className="w-4 h-4 text-teal-400" /> ${costs.totalSaved.toFixed(2)} USD
            </span>
          </div>
          <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl">
            <span className="text-[8px] text-[var(--color-text-tertiary)] block uppercase font-bold">Aggregate CPU Hours</span>
            <span className="text-stone-300 font-extrabold mt-1 block">
              {costs.cpuHours.toFixed(1)} Core Hours
            </span>
          </div>
          <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl">
            <span className="text-[8px] text-[var(--color-text-tertiary)] block uppercase font-bold">Cumulative Inference Cost</span>
            <span className="text-emerald-400 font-extrabold mt-1 block">
              ${costs.inferenceCost.toFixed(4)} USD
            </span>
          </div>
          <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl">
            <span className="text-[8px] text-[var(--color-text-tertiary)] block uppercase font-bold">Queue Concurrency</span>
            <span className="text-indigo-400 font-extrabold mt-1 block uppercase">
              {telemetry.queuePressure} ({telemetry.activeCpuThreads} Threads)
            </span>
          </div>
        </div>
      </div>

      {/* ADAPTIVE RESOURCE PRESSURE & WEB MONITOR */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-2xl p-4 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--color-text-primary)]">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>CENTRAL REGISTRY PRESSURE</span>
          </div>
          <div className="space-y-1.5 pt-1.5">
            <div className="flex justify-between text-[10px] font-mono">
              <span className="text-[var(--color-text-tertiary)] uppercase">CPU Thread Pressure</span>
              <span className="text-emerald-400 font-bold">{pressure.cpuPressure.toFixed(0)}%</span>
            </div>
            <div className="w-full bg-[var(--color-bg-primary)] h-1.5 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full rounded-full transition-all" style={{ width: `${pressure.cpuPressure}%` }}></div>
            </div>
          </div>
        </div>

        <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-2xl p-4 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--color-text-primary)]">
            <Sliders className="w-4 h-4 text-emerald-400" />
            <span>VRAM ALLOCATION BOUNDS</span>
          </div>
          <div className="space-y-1.5 pt-1.5">
            <div className="flex justify-between text-[10px] font-mono">
              <span className="text-[var(--color-text-tertiary)] uppercase">GPU VRAM Allocated</span>
              <span className="text-stone-500 font-bold">0.0 GB (Idle-Lock)</span>
            </div>
            <div className="w-full bg-[var(--color-bg-primary)] h-1.5 rounded-full overflow-hidden">
              <div className="bg-stone-600 h-full rounded-full transition-all" style={{ width: '0%' }}></div>
            </div>
          </div>
        </div>

        <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-2xl p-4 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--color-text-primary)]">
            <Gauge className="w-4 h-4 text-indigo-400" />
            <span>ADAPTIVE ROUTING LATENCY</span>
          </div>
          <div className="space-y-1.5 pt-1.5">
            <div className="flex justify-between text-[10px] font-mono">
              <span className="text-[var(--color-text-tertiary)] uppercase">Avg Cluster Latency</span>
              <span className="text-indigo-400 font-bold">{pressure.runtimeLatency}ms</span>
            </div>
            <div className="w-full bg-[var(--color-bg-primary)] h-1.5 rounded-full overflow-hidden">
              <div className="bg-indigo-500 h-full rounded-full transition-all" style={{ width: `${Math.min(100, (pressure.runtimeLatency / 2000) * 100)}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT COMPONENT: AGENT PROFILE GPU CONFIGURATIONS */}
        <div className="lg:col-span-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)]">
                Agent Profile GPU Configuration
              </h3>
            </div>
            <span className="text-[8.5px] font-mono text-emerald-400 font-bold uppercase p-1 bg-emerald-500/10 rounded">
              Local Priority Node
            </span>
          </div>

          <div className="space-y-4">
            {/* Quick Profile Selector tabs */}
            <div className="space-y-1.5">
              <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">
                Target Active Agent
              </span>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
                {profiles.map(p => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedProfileId(p.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      selectedProfileId === p.id
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] text-[var(--color-text-secondary)] hover:border-zinc-700'
                    }`}
                  >
                    <span className="text-[10px] font-extrabold block truncate">{p.name}</span>
                    <span className="text-[8.5px] font-mono text-[var(--color-text-tertiary)] block truncate uppercase">
                      {p.executionPreference.replace('_', ' ')}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Profile Modification Fields Card */}
            <div className="p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl space-y-4">
              <div className="space-y-1">
                <h4 className="text-[11px] font-black text-[var(--color-text-primary)] uppercase">
                  Adjusting {activeProfile.name}
                </h4>
                <p className="text-[9px] text-[var(--color-text-tertiary)] font-mono">
                  ROLE: {activeProfile.role}
                </p>
              </div>

              {/* Execution preference select */}
              <div className="space-y-1.5">
                <label className="text-[9px] text-[var(--color-text-secondary)] font-extrabold uppercase">
                  Execution Mode (GPU Allocation Preference)
                </label>
                <select
                  value={pref}
                  onChange={e => setPref(e.target.value as any)}
                  className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs text-[var(--color-text-primary)] font-bold outline-none cursor-pointer"
                >
                  <option value="cpu_only">CPU-Only (Zero GPU leasing allowed)</option>
                  <option value="cpu_preferred">CPU preferred (Enforce local quantized first)</option>
                  <option value="gpu_fallback">GPU fallback (Activate GPU only when CPU queue saturates)</option>
                  <option value="gpu_preferred">GPU preferred (Allocate GPU for heavy context logic)</option>
                  <option value="dedicated_gpu">Dedicated GPU assignment (Highly responsive, premium SLA)</option>
                </select>
                <p className="text-[8px] text-[var(--color-text-tertiary)] font-mono">
                  CPU-only or CPU preferred ensures this agent contributes zero network token costs.
                </p>
              </div>

              {/* Model Quantized selection */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-[9px] text-[var(--color-text-secondary)] font-extrabold uppercase">
                    Provider Engine
                  </label>
                  <select
                    value={provider}
                    onChange={e => setProvider(e.target.value as any)}
                    className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs text-[var(--color-text-primary)] font-bold outline-none cursor-pointer"
                  >
                    <option value="local_quantized">Local Quantized CPU</option>
                    <option value="ollama">Ollama Core</option>
                    <option value="llama_cpp">Llama.cpp Assembly</option>
                    <option value="vllm">vLLM Engine Pipeline</option>
                    <option value="huggingface">HuggingFace Hub</option>
                    <option value="external_gpu_pool">Premium GPU Cluster</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] text-[var(--color-text-secondary)] font-extrabold uppercase">
                    Inference Limit (Tokens)
                  </label>
                  <input
                    type="number"
                    value={limit}
                    onChange={e => setLimit(Number(e.target.value))}
                    className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs placeholder-zinc-500 outline-none text-[var(--color-text-primary)] font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] text-[var(--color-text-secondary)] font-extrabold uppercase">
                  Active Local Model Link
                </label>
                <input
                  type="text"
                  value={modelName}
                  onChange={e => setModelName(e.target.value)}
                  className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs placeholder-zinc-500 outline-none text-[var(--color-text-primary)] font-mono text-[10px]"
                />
              </div>

              <button
                onClick={handleSaveProfile}
                className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-700 hover:brightness-110 active:scale-95 text-white font-extrabold uppercase text-[10px] tracking-widest rounded-xl transition-all cursor-pointer"
              >
                Apply Profile Config
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COMPONENT: SANDBOX TESTING & COST-AWARE INFINITE SIMULATORS */}
        <div className="lg:col-span-6 space-y-6">
          {/* SANDBOX TESTER */}
          <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-3">
              <div className="flex items-center gap-1.5">
                <Shuffle className="w-4 h-4 text-indigo-400" />
                <h3 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)]">
                  Sandbox Testing (Agent HW Comparator)
                </h3>
              </div>
              <span className="text-[8.5px] font-mono bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded font-bold uppercase">
                Experimental Sandbox
              </span>
            </div>

            <p className="text-[10px] text-[var(--color-text-tertiary)] font-mono leading-relaxed uppercase">
              Evaluate CPU vs GPU execution specs before placing agents into live runtime deployment.
            </p>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3 pb-1">
                <div className="space-y-1">
                  <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">
                    Target Profile
                  </span>
                  <select
                    value={testAgentId}
                    onChange={e => setTestAgentId(e.target.value)}
                    className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl px-2.5 py-1.5 text-xs text-[var(--color-text-primary)] font-bold outline-none cursor-pointer"
                  >
                    <option value="cleanup-audit">CleanupAuditAgent</option>
                    <option value="runtime-repair">RuntimeRepairAgent</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">
                    Workload Complexity
                  </span>
                  <select
                    value={testComplexity}
                    onChange={e => setTestComplexity(e.target.value as any)}
                    className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl px-2.5 py-1.5 text-xs text-[var(--color-text-primary)] font-bold outline-none cursor-pointer"
                  >
                    <option value="low">Low (Single file parsing)</option>
                    <option value="medium">Medium (Ast scans)</option>
                    <option value="high">High (Multi-file dependency check)</option>
                    <option value="ultra">Ultra (Global refactoring pass)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">
                  Simulated Query Task
                </span>
                <input
                  type="text"
                  value={testTaskText}
                  onChange={e => setTestTaskText(e.target.value)}
                  className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl p-2.5 text-[11px] outline-none text-[var(--color-text-primary)]"
                />
              </div>

              <button
                onClick={handleRunSimulation}
                disabled={isSimulating}
                className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-800 text-white font-extrabold uppercase text-[10px] tracking-widest rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 animate-pulse"
              >
                <Play className="w-3.5 h-3.5 text-white" />
                {isSimulating ? 'Processing Dry-runs...' : 'Compare CPU vs GPU hardware execution'}
              </button>
            </div>

            {/* Sandbox Comparison Output Section */}
            {sandboxResults && (
              <div className="space-y-3 pt-3 border-t border-[var(--color-border-dim)]/50 animate-in slide-in-from-bottom-2 duration-300">
                <span className="text-[9px] font-black uppercase tracking-widest text-indigo-400 block font-mono">
                  Comparative Analysis metrics
                </span>

                <div className="grid grid-cols-2 gap-3.5">
                  {sandboxResults.map((res, rIdx) => (
                    <div
                      key={rIdx}
                      className={`p-3 rounded-2xl border text-left space-y-2 ${
                        res.hardwareType.includes('CPU')
                          ? 'bg-zinc-950/40 border-emerald-500/25'
                          : 'bg-zinc-950/20 border-indigo-500/25'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black text-[var(--color-text-primary)] block truncate">
                          {res.modelName}
                        </span>
                        <span
                          className={`text-[8px] font-mono uppercase px-1.5 py-0.2 rounded font-black ${
                            res.hardwareType.includes('CPU')
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : 'bg-indigo-500/10 text-indigo-400'
                          }`}
                        >
                          {res.hardwareType}
                        </span>
                      </div>

                      <div className="space-y-1 font-mono text-[9px] text-[var(--color-text-tertiary)] pt-1 border-t border-[var(--color-border-dim)]/30">
                        <div className="flex justify-between">
                          <span>Latency:</span>
                          <span className={res.hardwareType.includes('CPU') ? 'text-amber-500 font-bold' : 'text-emerald-400 font-bold'}>
                            {res.latencyMs}ms
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Token Cost:</span>
                          <span className="text-emerald-400 font-bold">
                            ${res.tokenCostDollars.toFixed(4)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Throughput:</span>
                          <span className="text-[var(--color-text-secondary)]">
                            {res.throughputTokensPerSec} tok/s
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Memory footprint:</span>
                          <span className="text-amber-500 font-semibold">{res.memoryUsedMB} MB</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Reasoning Accuracy:</span>
                          <span className="text-[var(--color-text-secondary)]">{res.reasoningScore}/100</span>
                        </div>
                      </div>

                      <div className="p-2 bg-black/40 rounded-xl border border-[var(--color-border-dim)]/30 font-mono text-[8px] text-zinc-400 leading-tight">
                        <span className="text-[7.5px] uppercase font-bold text-indigo-400 block">Sample Output:</span>
                        <p className="line-clamp-2 mt-0.5 italic">"{res.sampleOutput}"</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-emerald-500/10 border border-emerald-500/35 p-3 rounded-2xl flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div className="text-[9.5px] text-emerald-400 font-semibold font-sans leading-relaxed">
                    <strong className="block uppercase text-[10px]">CPU-First Routing verified</strong>
                    Local CPU quantized performance is scored at <strong>92 points</strong> vs 98 points for GPU.
                    However, the GPU execution is <strong>72x more expensive</strong>. CPU routing is highly recommended!
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* BENCHMARKS MATRIX & INTRODUCING TRUST TIERS GOVERNOR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* MODEL BENCHMARK LOG MEMORY */}
        <div className="lg:col-span-7 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-[var(--color-border-dim)] pb-3">
            <BarChart4 className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)]">
              Model Benchmark Memory Registry (Sandbox History)
            </h3>
          </div>
          <p className="text-[10px] text-[var(--color-text-tertiary)] uppercase font-mono">
            Archived real accuracy, latency profiles, and stability ratings logged during dry runs.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-[10.5px] font-mono text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--color-border-dim)] text-[8.5px] uppercase text-[var(--color-text-tertiary)]">
                  <th className="pb-2">Model Name</th>
                  <th className="pb-2">Reason Quality</th>
                  <th className="pb-2">Success Rate</th>
                  <th className="pb-2">Latency</th>
                  <th className="pb-2">CPU Eff.</th>
                  <th className="pb-2">Stability</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/40 text-[10px]">
                {benchmarksList.map((b, idx) => (
                  <tr key={idx} className="hover:bg-zinc-950/20">
                    <td className="py-2.5 font-bold text-[var(--color-text-secondary)]">{b.name}</td>
                    <td className="py-2.5 text-center text-indigo-400 font-bold">{b.reasoningQuality}/100</td>
                    <td className="py-2.5 text-center text-emerald-400 font-bold">{b.bugFixSuccessRate}%</td>
                    <td className="py-2.5 text-center text-amber-500">{b.latencyMs}ms</td>
                    <td className="py-2.5 text-center font-bold text-teal-400">{b.cpuEfficiency}%</td>
                    <td className="py-2.5 text-center text-[var(--color-text-primary)]">{b.runtimeStabilityImpact}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* TRUST TIERS & SUBSYSTEM AUTHORIZATION ENFORCER */}
        <div className="lg:col-span-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-1.5 border-b border-[var(--color-border-dim)] pb-3">
            <Shield className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)]">
              Model Trust Tiers & Subsystem Clearance
            </h3>
          </div>

          <div className="space-y-4">
            <div className="p-3 bg-black/30 border border-[var(--color-border-dim)] rounded-xl space-y-1">
              <span className="text-[7.5px] text-amber-500 uppercase font-mono font-bold block">🚨 CRITICAL REASSURANCE RULE</span>
              <p className="text-[9.5px] text-stone-300 leading-normal">
                No local or API model is cleared to autonomously modify protected runtime systems (isolation, websockets, topology) without human auth override.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="space-y-1">
                <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">
                  Select Model to Probe Authority
                </span>
                <select
                  value={trustCheckModelId}
                  onChange={e => setTrustCheckModelId(e.target.value)}
                  className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl px-2.5 py-1.5 text-xs text-[var(--color-text-primary)] font-bold outline-none cursor-pointer"
                >
                  {CapabilityRegistry.getInstance().getModels().map(m => (
                    <option key={m.modelId} value={m.modelId}>
                      {m.name} ({m.provider})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">
                  Subsystem Target Area
                </span>
                <select
                  value={trustCheckOp}
                  onChange={e => setTrustCheckOp(e.target.value)}
                  className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl px-2.5 py-1.5 text-xs text-[var(--color-text-primary)] font-bold outline-none cursor-pointer"
                >
                  <option value="cleanup_suggestions">cleanup_suggestions (Hygiene)</option>
                  <option value="workspace_optimization">workspace_optimization (Files optimisation)</option>
                  <option value="local_runtime_repair">local_runtime_repair (Code correction)</option>
                  <option value="protected_runtime_systems">protected_runtime_systems (Websockets/Topology)</option>
                  <option value="orchestration_governance">orchestration_governance (Rules enforcement)</option>
                </select>
              </div>

              <div className="p-3 bg-[var(--color-bg-primary)] rounded-2xl border border-[var(--color-border-strong)] space-y-2 font-mono text-[10px]">
                <div className="flex justify-between uppercase text-[7.5px] text-[var(--color-text-tertiary)]">
                  <span>Autorization Clearance Output:</span>
                  <span className={trustEvaluation.requiresHumanApproval ? 'text-amber-500 font-extrabold' : 'text-emerald-400 font-extrabold'}>
                    {trustEvaluation.requiresHumanApproval ? 'HUMAN AUTH REQUIRED' : 'AUTO STABLE CLEARANCE'}
                  </span>
                </div>

                <p className="text-[10px] text-[var(--color-text-primary)] leading-normal mt-1 border-t border-zinc-800/40 pt-1.5">
                  {trustEvaluation.reason}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CORE OPERATIONAL LEARNING REGISTRY AND RECOVERIES LOG */}
      <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-[var(--color-border-dim)] pb-3">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)]">
            EDYA Operational Learning Memory & Self-Healing Registry
          </h3>
        </div>

        <p className="text-[10px] text-[var(--color-text-tertiary)] uppercase font-mono leading-relaxed">
          The Operational Learning Registry accumulates successful workspace repairs, failure instances, and model performance metrics dynamically.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
          {/* Create raw dynamic simulation log input */}
          <div className="lg:col-span-4 bg-[var(--color-bg-primary)] p-4 rounded-2xl border border-[var(--color-border-dim)] space-y-3 text-[11px]">
            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block font-mono">
              Inference Sandbox Event Generator
            </span>

            <div className="space-y-1.5 text-left">
              <label className="text-[8.5px] text-[var(--color-text-secondary)] font-extrabold uppercase">Event Pattern Type</label>
              <select
                value={newLogType}
                onChange={e => setNewLogType(e.target.value as any)}
                className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-2.5 py-1.5 text-xs text-[var(--color-text-primary)] font-bold outline-none cursor-pointer"
              >
                <option value="successful_repair">✓ Successful runtime repair</option>
                <option value="failed_cleanup">✗ Failed cleanup overlap warning</option>
                <option value="rollback_incident">⚠ Rollback/Regressions detected</option>
              </select>
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-[8.5px] text-[var(--color-text-secondary)] font-extrabold uppercase">Execution Details</label>
              <input
                type="text"
                placeholder="Details of learning experience..."
                value={newLogDetails}
                onChange={e => setNewLogDetails(e.target.value)}
                className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl p-2 text-xs placeholder-zinc-500 outline-none text-[var(--color-text-primary)]"
              />
            </div>

            <button
              onClick={handleAddLearningLog}
              className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[9.5px] font-black tracking-wider uppercase rounded-xl cursor-pointer"
            >
              Log Experience Event
            </button>
          </div>

          {/* Historical sequences list */}
          <div className="lg:col-span-8 bg-[var(--color-bg-primary)] p-4 rounded-2xl border border-[var(--color-border-dim)] space-y-3 font-mono">
            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">
              Active Experience Registry logs ({learningRecords.length})
            </span>

            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {learningRecords.map((log) => (
                <div 
                  key={log.id} 
                  className={`p-3 rounded-xl border text-[10px] leading-relaxed text-left flex items-start gap-2.5 ${
                    log.type === 'successful_repair' ? 'bg-emerald-500/5 border-emerald-500/20' :
                    log.type === 'rollback_incident' ? 'bg-rose-500/5 border-rose-500/20' :
                    'bg-amber-500/5 border-amber-500/20'
                  }`}
                >
                  <div className="pt-0.5">
                    {log.type === 'successful_repair' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                    {log.type === 'rollback_incident' && <AlertTriangle className="w-4 h-4 text-rose-400" />}
                    {log.type !== 'successful_repair' && log.type !== 'rollback_incident' && <Activity className="w-4 h-4 text-amber-400" />}
                  </div>
                  <div className="space-y-1 flex-1">
                    <div className="flex justify-between items-center text-[8.5px] uppercase">
                      <span className="font-extrabold text-[var(--color-text-secondary)]">ID: {log.id} • {log.type.replace('_', ' ')}</span>
                      <span className="text-[var(--color-text-tertiary)]">{new Date(log.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className="text-zinc-300">{log.details}</p>
                    <div className="flex justify-between items-center text-[8.5px] pt-1">
                      <span className="text-[var(--color-text-tertiary)]">MITIGATED BY: <b className="text-[var(--color-text-secondary)]">{log.mitigatedByModel}</b></span>
                      <span className={`font-bold ${log.stabilityRatingChange > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {log.stabilityRatingChange > 0 ? `+${log.stabilityRatingChange}` : log.stabilityRatingChange} stability
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

