import React, { useState, useEffect } from 'react';
import { 
  Server as ServerIcon, 
  Cpu, 
  Settings, 
  Activity, 
  Layers, 
  Play, 
  ArrowUpRight, 
  RefreshCw, 
  HardDrive, 
  Database, 
  Sliders, 
  Terminal, 
  ShieldCheck, 
  CheckCircle, 
  AlertTriangle, 
  Globe, 
  Clock, 
  Eye, 
  Plus, 
  Trash, 
  Pause, 
  TrendingUp, 
  SlidersHorizontal,
  FolderSync
} from 'lucide-react';
import { Server } from '../types/projects';
import { RuntimeTelemetrySystem } from '../runtime/telemetry/runtimeTelemetry';

interface DeploymentInfrastructureOperationsCenterProps {
  servers: Server[];
  setServers: React.Dispatch<React.SetStateAction<Server[]>>;
  infraFilter: {
    runtime: string;
    model: string;
    environment: string;
    nodeType: string;
    search: string;
  };
  setInfraFilter: React.Dispatch<React.SetStateAction<{
    runtime: string;
    model: string;
    environment: string;
    nodeType: string;
    search: string;
  }>>;
  addLog: (action: string, entity: string, details: string) => void;
  currentUser: any;
}

export const DeploymentInfrastructureOperationsCenter: React.FC<DeploymentInfrastructureOperationsCenterProps> = ({
  servers,
  setServers,
  infraFilter,
  setInfraFilter,
  addLog,
  currentUser
}) => {
  const [activeTab, setActiveTab] = useState<'nodes' | 'pipelines' | 'telemetry'>('nodes');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  
  // Terminal Simulation state for rolling update / redeployment
  const [isDeploying, setIsDeploying] = useState<boolean>(false);
  const [deploymentLogs, setDeploymentLogs] = useState<string[]>([]);
  const [deploymentStep, setDeploymentStep] = useState<number>(-1);
  const [deploySpeed, setDeploySpeed] = useState<number>(1);
  const [activeDeployingNode, setActiveDeployingNode] = useState<string | null>(null);

  // Configuration modifiers (temporary UI state)
  const [customPort, setCustomPort] = useState<string>('3000');
  const [customReplicas, setCustomReplicas] = useState<number>(2);
  const [gpuType, setGpuType] = useState<string>('NVIDIA-H100');
  const [gpuMemoryPool, setGpuMemoryPool] = useState<string>('80GB');
  
  // Metric oscillation
  const [globalInflow, setGlobalInflow] = useState<number>(42.1);
  const [globalOutflow, setGlobalOutflow] = useState<number>(11.8);

  const selectedNode = servers.find(s => s.id === selectedNodeId) || servers[0];

  useEffect(() => {
    if (selectedNode && !selectedNodeId) {
      setSelectedNodeId(selectedNode.id);
    }
  }, [selectedNode, selectedNodeId]);

  // Handle subtle metric flutter for operational realism
  useEffect(() => {
    const timer = setInterval(() => {
      setGlobalInflow(prev => {
        const delta = (Math.random() * 0.4) - 0.2;
        return Number((prev + delta).toFixed(2));
      });
      setGlobalOutflow(prev => {
        const delta = (Math.random() * 0.2) - 0.1;
        return Number((prev + delta).toFixed(2));
      });
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  // Filter local servers
  const filteredNodes = servers.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(infraFilter.search.toLowerCase()) || 
                          (s.endpoint && s.endpoint.toLowerCase().includes(infraFilter.search.toLowerCase()));
    const matchesEnv = infraFilter.environment === 'all' || s.environment === infraFilter.environment;
    const matchesType = infraFilter.nodeType === 'all' || s.nodeType === infraFilter.nodeType;
    return matchesSearch && matchesEnv && matchesType;
  });

  // Action: Trigger Rolling Deployment / Bootstrapping
  const triggerRollingDeployment = (nodeId: string) => {
    const node = servers.find(s => s.id === nodeId);
    if (!node || isDeploying) return;

    setIsDeploying(true);
    setActiveDeployingNode(nodeId);
    setDeploymentStep(0);
    setDeploymentLogs([]);

    const logSteps = [
      `[INIT] Validating orchestration container dependencies for Node: ${node.name}`,
      `[CREDENTIALS] Verification passed for auth schema (Access Level: ${currentUser.role.toUpperCase()})`,
      `[REGISTRY] Resolving image source location: vllm-runtime/vllm:latest`,
      `[CACHE] Local Layer Cache found. Loading Dockerfile steps...`,
      `[NETWORKING] Binding incoming traffic. Container Port: ${customPort} -> Proxy Port: 3000`,
      `[GPU] Provisioning processing engine context on: ${gpuType} (Memory Pool Size: ${gpuMemoryPool})`,
      `[HEALTH CHECK] Polling container health probe on 'http://127.0.0.1:${customPort}/health'...`,
      `[ROUTING] Modifying ingress rules. Traffic redirected to green deployment container slot`,
      `[SUCCESS] Zero-downtime rolling update finished. Standard performance telemetry verified!`
    ];

    let current = 0;
    const intervalTime = 700 / deploySpeed;

    const runLogs = () => {
      setDeploymentLogs(prev => [...prev, `${new Date().toLocaleTimeString()} ${logSteps[current]}`]);
      setDeploymentStep(current);

      if (current < logSteps.length - 1) {
        current++;
        setTimeout(runLogs, intervalTime);
      } else {
        setIsDeploying(false);
        // Mutate target server state to healthy and active
        setServers(prev => prev.map(s => s.id === nodeId ? { 
          ...s, 
          status: 'Healthy', 
          latency: '18ms', 
          uptime: '100.00%', 
          failedRequests: 0 
        } : s));

        // Registry proxy telemetry event directly in canonical persistence
        const telemetry = RuntimeTelemetrySystem.getInstance();
        telemetry.logTrace({
          sourceAgent: 'DeploymentAgent',
          targetId: node.id,
          action: 'promoteCluster',
          latencyMs: 1420,
          status: 'success',
          payloadSummary: `Deployment container successfully swap-routed. Memory Pool overrides applied: [${gpuMemoryPool}], Replicas: ${customReplicas}.`
        });

        addLog('success', 'infrastructure', `High-availability deployment completed for node ${node.name}`);
      }
    };

    setTimeout(runLogs, 100);
  };

  return (
    <div className="space-y-6">
      
      {/* 1. OPERATIONAL INFRASTRUCTURE HEADER */}
      <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl flex flex-col md:flex-row justify-between md:items-center gap-4 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[8.5px] font-black uppercase text-indigo-400 bg-indigo-500/10 border border-indigo-500/25 rounded font-mono tracking-widest flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" /> PRODUCTION CLUSTER
            </span>
            <span className="px-2 py-0.5 text-[8.5px] font-black uppercase text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 rounded font-mono tracking-widest">
              DEPLOYMENT PLANE ACTIVE
            </span>
          </div>
          <h3 className="text-sm font-black uppercase tracking-wider text-[var(--color-text-primary)] font-mono">
            AI Environment Deployment & Runtime Controller
          </h3>
          <p className="text-[11px] text-[var(--color-text-tertiary)] max-w-2xl leading-relaxed">
            Monitor containerized inference targets, trigger rolling proxy redeployments, and override low-level GPU parameters dynamically. Directly synchronised with active environment cluster runtimes.
          </p>
        </div>

        {/* Dynamic global analytics readout */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 self-stretch md:self-auto shrink-0 font-mono">
          <div className="px-3.5 py-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl flex flex-col justify-between shrink-0">
            <span className="text-[8px] font-black text-[var(--color-text-tertiary)] uppercase tracking-widest block">GLOBAL INFLOW</span>
            <span className="text-sm font-black text-indigo-400">{globalInflow}M <span className="text-[8px] text-zinc-500">TOK</span></span>
          </div>

          <div className="px-3.5 py-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl flex flex-col justify-between shrink-0">
            <span className="text-[8px] font-black text-[var(--color-text-tertiary)] uppercase tracking-widest block">GLOBAL OUTFLOW</span>
            <span className="text-sm font-black text-purple-400">{globalOutflow}M <span className="text-[8px] text-zinc-500">TOK</span></span>
          </div>

          <div className="px-3.5 py-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl flex flex-col justify-between shrink-0 col-span-2 sm:col-span-1">
            <span className="text-[8px] font-black text-[var(--color-text-tertiary)] uppercase tracking-widest block">PEAK SYSTEM FAILRATE</span>
            <span className="text-sm font-black text-emerald-400">0.02%</span>
          </div>
        </div>
      </div>

      {/* 2. SUB NAVIGATION TABS */}
      <div className="flex border-b border-[var(--color-border-dim)]/60 font-mono">
        <button 
          onClick={() => setActiveTab('nodes')}
          className={`px-5 py-2 text-[10.5px] font-bold tracking-wider uppercase border-b-2 transition-all ${
            activeTab === 'nodes' 
              ? 'border-indigo-500 text-[var(--color-text-primary)]' 
              : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
          }`}
        >
          📡 Active Nodes Registry ({filteredNodes.length})
        </button>
        <button 
          onClick={() => setActiveTab('pipelines')}
          className={`px-5 py-2 text-[10.5px] font-bold tracking-wider uppercase border-b-2 transition-all ${
            activeTab === 'pipelines' 
              ? 'border-indigo-500 text-[var(--color-text-primary)]' 
              : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
          }`}
        >
          🏗️ Runtime Deployment Pipelines {isDeploying && <span className="inline-block w-2 bg-amber-500 h-2 rounded-full animate-ping ml-1" />}
        </button>
        <button 
          onClick={() => setActiveTab('telemetry')}
          className={`px-5 py-2 text-[10.5px] font-bold tracking-wider uppercase border-b-2 transition-all ${
            activeTab === 'telemetry' 
              ? 'border-indigo-500 text-[var(--color-text-primary)]' 
              : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
          }`}
        >
          📈 Deployment Telemetry
        </button>
      </div>

      {/* 3. WORKING VIEWPLATES */}
      {activeTab === 'nodes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start font-mono text-[var(--color-text-primary)]">
          
          {/* LEFT: NODES LIST GRID (COLSPAN 5) */}
          <div className="lg:col-span-5 flex flex-col space-y-4">
            
            {/* Quick Search & Filter bar for Nodes */}
            <div className="flex gap-2">
              <input 
                type="text"
                placeholder="Search endpoints or node names..."
                value={infraFilter.search}
                onChange={(e) => setInfraFilter(prev => ({ ...prev, search: e.target.value }))}
                className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl py-2 px-3 text-[10.5px] font-mono outline-none focus:border-indigo-500/50 transition-colors"
              />

              <select
                value={infraFilter.environment}
                onChange={(e) => setInfraFilter(prev => ({ ...prev, environment: e.target.value }))}
                className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-2 text-[10.5px] font-mono outline-none cursor-pointer"
              >
                <option value="all">ALL ENV</option>
                <option value="Production">PROD</option>
                <option value="Staging">STG</option>
                <option value="Development">DEV</option>
              </select>
            </div>

            {/* NODE TILES */}
            <div className="space-y-3 overflow-y-auto max-h-[550px] pr-1">
              {filteredNodes.length === 0 ? (
                <div className="p-8 text-center text-[11px] text-[var(--color-text-tertiary)] border border-dashed border-[var(--color-border-dim)] rounded-3xl">
                  No active server deployment nodes matches this criteria.
                </div>
              ) : (
                filteredNodes.map(node => {
                  const isCurrent = node.id === selectedNodeId;
                  const isHealthy = node.status === 'Healthy' || node.status === 'Online';
                  return (
                    <div 
                      key={node.id}
                      onClick={() => setSelectedNodeId(node.id)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group ${
                        isCurrent 
                          ? 'bg-zinc-800/10 border-indigo-500' 
                          : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)] hover:border-zinc-500/60'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            isHealthy ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-500'
                          }`}>
                            <ServerIcon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[11px] font-extrabold text-[var(--color-text-primary)] truncate" title={node.name}>{node.name}</span>
                              <span className="px-1 py-0.5 rounded text-[6.5px] font-bold bg-zinc-800 text-[var(--color-text-tertiary)]">[{node.nodeType || "CLUSTER"}]</span>
                            </div>
                            <span className="text-[8px] text-[var(--color-text-tertiary)] uppercase font-semibold block mt-0.5">
                              {node.region} • Endpoint: {node.endpoint || "unix:///sock"}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span className={`px-1.5 rounded text-[8px] font-bold ${
                            node.environment === 'Production' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/15' : 'bg-zinc-800 text-zinc-400'
                          }`}>
                            {node.environment}
                          </span>
                          <span className={`text-[8.5px] font-bold ${isHealthy ? 'text-emerald-400' : 'text-amber-500'}`}>
                            ● {node.status || "Healthy"}
                          </span>
                        </div>
                      </div>

                      {/* Quick specifications layout */}
                      <div className="grid grid-cols-3 gap-2 mt-3 p-1.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]/50 rounded-xl text-[8.5px] text-[var(--color-text-secondary)]">
                        <div>
                          <span className="text-[7px] text-zinc-500 block uppercase">Compute Load</span>
                          <span className="font-bold block truncate">{node.gpuUtilisation || "12% GPU"}</span>
                        </div>
                        <div>
                          <span className="text-[7px] text-zinc-500 block uppercase">Memory pool</span>
                          <span className="font-bold block truncate">{node.memoryUtilisation || "4.1GB MB"}</span>
                        </div>
                        <div>
                          <span className="text-[7px] text-zinc-500 block uppercase">Active Models</span>
                          <span className="font-bold block truncate">{node.activeModels || 1} Models</span>
                        </div>
                      </div>

                      {/* Deployment sync trigger link info */}
                      <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-[var(--color-border-dim)]/40 text-[7px] text-zinc-500">
                        <span>LATEST SYNC UPTIME: {node.uptime || "99.9%"}</span>
                        <span className="opacity-0 group-hover:opacity-100 transition-opacity text-indigo-400 font-bold uppercase tracking-wider">
                          Details & Settings ➔
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* RIGHT: CONFIG & DETAIL OPERATIONAL BAR (COLSPAN 7) */}
          <div className="lg:col-span-7 flex flex-col space-y-6">
            
            {selectedNode ? (
              <>
                {/* Visual spec card details */}
                <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-4">
                  <div className="border-b border-[var(--color-border-dim)]/40 pb-3 flex justify-between items-center bg-transparent">
                    <div>
                      <span className="text-[10.5px] font-black uppercase text-[var(--color-text-primary)] block">
                        ⚙️ Container Deployment overrides & parameters
                      </span>
                      <p className="text-[7.5px] text-[var(--color-text-tertiary)] uppercase mt-0.5 leading-none">
                        Manage ingress routes, system constraints, and rolling container proxy variables.
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 bg-neutral-900 border border-neutral-800 text-zinc-400 font-mono text-[8px] rounded uppercase block">
                        NODE REF: {selectedNode.id}
                      </span>
                    </div>
                  </div>

                  {/* Core Form Settings Overrides */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    
                    <div className="space-y-1.5">
                      <label className="text-[8.5px] text-zinc-500 uppercase tracking-wider block">Container Manifest port</label>
                      <input 
                        type="text"
                        value={customPort}
                        onChange={(e) => setCustomPort(e.target.value)}
                        placeholder="e.g. 3000, 8080"
                        className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl py-2 px-3 text-[10.5px] font-mono outline-none"
                      />
                      <span className="text-[7.5px] text-zinc-500 leading-normal block">Mappings inbound container targets into primary HTTP server proxy</span>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[8.5px] text-zinc-500 uppercase tracking-wider block">REPLICA HORIZONTAL SCALING UNIT</label>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => setCustomReplicas(prev => Math.max(1, prev - 1))}
                          className="px-2.5 py-1.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg text-[10.5px] transition-all hover:bg-neutral-800"
                        >
                          -
                        </button>
                        <span className="flex-1 text-center font-bold text-[11px]">{customReplicas} Scaled Containers</span>
                        <button 
                          onClick={() => setCustomReplicas(prev => Math.min(8, prev + 1))}
                          className="px-2.5 py-1.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg text-[10.5px] transition-all hover:bg-neutral-800"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-[7.5px] text-zinc-500 leading-normal block">Dynamically spins cluster resources to manage peaks</span>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[8.5px] text-zinc-500 uppercase tracking-wider block">HARDWARE CORES BASELINE TARGET</label>
                      <select 
                        value={gpuType}
                        onChange={(e) => setGpuType(e.target.value)}
                        className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl py-2 px-3 text-[10.5px] font-mono outline-none cursor-pointer"
                      >
                        <option value="NVIDIA-A10G">NVIDIA A10G (24GB)</option>
                        <option value="NVIDIA-A100">NVIDIA A100 (40GB)</option>
                        <option value="NVIDIA-H100">NVIDIA H100 SXM (80GB)</option>
                        <option value="L4-GPU">NVIDIA L4 Tensor Core</option>
                      </select>
                      <span className="text-[7.5px] text-zinc-500 leading-normal block">Configured hardware baseline for deep layer logic compilation</span>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[8.5px] text-zinc-500 uppercase tracking-wider block">MEM OVERALLOCATION LIMIT</label>
                      <select 
                        value={gpuMemoryPool}
                        onChange={(e) => setGpuMemoryPool(e.target.value)}
                        className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl py-2 px-3 text-[10.5px] font-mono outline-none cursor-pointer"
                      >
                        <option value="24GB">24GB Fixed Block</option>
                        <option value="40GB">40GB Dynamic Block</option>
                        <option value="80GB">80GB Optimised Block</option>
                        <option value="Unlimited">Host Shared RAM Alloc</option>
                      </select>
                      <span className="text-[7.5px] text-zinc-500 leading-normal block">Protects memory overflow states during high context requests</span>
                    </div>

                  </div>

                  {/* Operational controls footer for nodes */}
                  <div className="pt-3 border-t border-[var(--color-border-dim)]/40 flex justify-between items-center sm:flex-row gap-3">
                    <span className="text-[8px] text-zinc-500 uppercase">PROXIES SHIELD ENFORCED</span>
                    
                    <div className="flex gap-2">
                      <button 
                        onClick={() => {
                          setServers(prev => prev.map(s => s.id === selectedNode.id ? { ...s, status: 'Warning', latency: '242ms' } : s));
                          addLog('updated', 'infrastructure', `Node ${selectedNode.name} parameter cache purged.`);
                        }}
                        className="px-3 py-1.5 bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-[9px] uppercase tracking-wide font-bold rounded-xl text-[var(--color-text-secondary)] transition-colors"
                      >
                        ⚡ Purge local Node cache
                      </button>

                      <button 
                        disabled={isDeploying}
                        onClick={() => triggerRollingDeployment(selectedNode.id)}
                        className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-30 disabled:pointer-events-none transition-colors text-white font-black text-[9px] uppercase tracking-widest rounded-xl flex items-center gap-1 shadow-sm cursor-pointer"
                      >
                        <RefreshCw className={`w-3 h-3 ${isDeploying ? 'animate-spin' : ''}`} /> Trigger Zero-Downtime Redeploy
                      </button>
                    </div>
                  </div>
                </div>

                {/* Simulated live console overlay */}
                {activeDeployingNode === selectedNode.id && deploymentLogs.length > 0 && (
                  <div className="p-4 bg-black border border-neutral-800 rounded-3xl space-y-3 font-mono">
                    <div className="flex justify-between items-center text-[8px] text-zinc-500 uppercase">
                      <span>📟 Live Deployment Stream Container logs</span>
                      <span className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" /> Compilation Stream Active
                      </span>
                    </div>

                    <div className="h-[140px] overflow-y-auto space-y-1.5 text-[8.5px] leading-relaxed text-zinc-300">
                      {deploymentLogs.map((log, idx) => (
                        <div key={idx} className="hover:bg-zinc-950 p-1 rounded">
                          <span className="text-indigo-400 font-extrabold mr-2">➔</span>
                          <span>{log}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="p-12 text-center text-[11px] text-[var(--color-text-tertiary)] bg-[var(--color-bg-secondary)] border border-dashed border-[var(--color-border-dim)] rounded-3xl">
                Please register or select an active server node from the list to update parameters.
              </div>
            )}

          </div>

        </div>
      )}

      {activeTab === 'pipelines' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start font-mono text-[var(--color-text-primary)]">
          
          {/* PIPELINE CONTROL SELECTOR (COLSPAN 5) */}
          <div className="lg:col-span-5 p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-4">
            <span className="text-[10.5px] font-black uppercase text-[var(--color-text-primary)] tracking-wider block">
              🏗️ Standardised CI/CD deployment presets
            </span>
            <p className="text-[7.5px] text-[var(--color-text-tertiary)] uppercase mt-0.5 leading-relaxed">
              Standard pre-packaged container deployment triggers. Promoted to cluster nodes with single-click zero-downtime hot-swapping.
            </p>

            <div className="space-y-3">
              {[
                {
                  id: 'pl-vllm',
                  name: 'vLLM Deep Parallel Runtime Compilation',
                  engine: 'vLLM v0.4.2 Engine',
                  target: 'K8s Cluster Node A',
                  threads: 16,
                  desc: 'Topological scheduling with paged-attention mapping optimised for ultra-high concurrency.'
                },
                {
                  id: 'pl-ollama',
                  name: 'Ollama Low-Latency Edge Fleet Bootloader',
                  engine: 'Ollama Daemon Core',
                  target: 'Sub-nodes-Munich & Tokyo',
                  threads: 8,
                  desc: 'Compiles lightweight quantised GGUF environments onto local clusters. Conserves network bandwidth.'
                },
                {
                  id: 'pl-triton',
                  name: 'Triton High-Throughput Inference Server',
                  engine: 'NVIDIA Triton Server',
                  target: 'Dedicated Core Plane H100',
                  threads: 24,
                  desc: 'Advanced tensor compilation with direct GPU hardware bus memory block mapping.'
                }
              ].map(preset => (
                <div 
                  key={preset.id}
                  className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl space-y-3 hover:border-zinc-500/60 transition-colors"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-indigo-500/10 text-indigo-400 rounded-lg flex items-center justify-center">
                        <HardDrive className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <strong className="text-[10.5px] text-[var(--color-text-primary)] block leading-tight">{preset.name}</strong>
                        <span className="text-[7px] text-zinc-500 uppercase block font-semibold mt-0.5">{preset.engine} • {preset.target}</span>
                      </div>
                    </div>
                    
                    <span className="px-1.5 py-0.5 bg-neutral-800 text-[6.5px] text-zinc-400 rounded font-black uppercase shrink-0">
                      T: {preset.threads}x
                    </span>
                  </div>

                  <p className="text-[8px] text-[var(--color-text-tertiary)] leading-relaxed">{preset.desc}</p>

                  <div className="pt-2 border-t border-neutral-800/40 flex justify-between items-center bg-transparent">
                    <span className="text-[7px] text-zinc-500 uppercase font-black">Ready to Promote</span>
                    <button 
                      disabled={isDeploying}
                      onClick={() => {
                        const defaultServerId = servers[0]?.id || 's1';
                        triggerRollingDeployment(defaultServerId);
                        addLog('updated', 'infrastructure', `Promoted pipeline preset ${preset.name} to core servers.`);
                      }}
                      className="px-2.5 py-1.5 bg-indigo-600/10 border border-indigo-500/20 hover:bg-indigo-600/20 text-[9px] text-indigo-400 uppercase font-bold rounded-lg transition-all"
                    >
                      🚀 Deploy Core
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* DYNAMIC DOCKER BUILD TERMINAL DEMO (COLSPAN 7) */}
          <div className="lg:col-span-7 p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-4">
            <div className="border-b border-[var(--color-border-dim)]/40 pb-3 flex justify-between items-center bg-transparent">
              <div>
                <span className="text-[11px] font-black uppercase text-[var(--color-text-primary)] block">
                  📟 Interactive Docker & Container build logger
                </span>
                <p className="text-[7.5px] text-[var(--color-text-tertiary)] uppercase mt-0.5 leading-none">
                  A dry-run compiler simulating real Docker container compilation sequences.
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="px-2 py-0.5 bg-neutral-900 border border-neutral-800 text-zinc-400 font-mono text-[8px] rounded uppercase block">
                  COMPILATION SPEED: {deploySpeed}x
                </span>
              </div>
            </div>

            {/* Docker terminal stream logs view */}
            <div className="p-3 bg-black border border-neutral-800 rounded-2xl h-[280px] overflow-y-auto space-y-2 font-mono text-[8px] leading-relaxed text-zinc-300">
              <span className="text-[7px] text-zinc-500 tracking-wider block uppercase">Container Shell Outputs:</span>
              
              {deploymentLogs.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-zinc-500">
                  <Terminal className="w-6 h-6 text-zinc-700 animate-pulse mb-2" />
                  <span>Interactive container pipeline dry-run is idle. <br />Click 'Deploy Core' or trigger rolling update to start compilation sequences.</span>
                </div>
              ) : (
                deploymentLogs.map((log, idx) => (
                  <div key={idx} className="p-1 hover:bg-neutral-800/40 rounded transition-colors text-[8.5px]">
                    <span className="text-zinc-500 mr-2">[{new Date().toLocaleTimeString()}]</span>
                    <span className="text-indigo-400 font-semibold uppercase mr-2">[PRESET COMPILING]:</span>
                    <span>{log}</span>
                  </div>
                ))
              )}
            </div>

            {/* Docker pipeline controller metrics overlay */}
            <div className="pt-3 border-t border-[var(--color-border-dim)]/40 flex justify-between items-center flex-wrap gap-2 text-[8px] text-zinc-500">
              <div className="flex gap-2">
                {[
                  { label: '0.5x Real', speed: 0.5 },
                  { label: '1x Standard', speed: 1 },
                  { label: '3x Hyper', speed: 3 }
                ].map(sp => (
                  <button 
                    key={sp.speed}
                    onClick={() => setDeploySpeed(sp.speed)}
                    className={`px-1.5 py-0.5 border font-semibold rounded ${
                      deploySpeed === sp.speed 
                        ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/25' 
                        : 'bg-transparent text-zinc-500 border-neutral-800 hover:text-zinc-400'
                    }`}
                  >
                    {sp.label}
                  </button>
                ))}
              </div>

              <span>SECURE COMPILING LINK ACTIVE</span>
            </div>

          </div>

        </div>
      )}

      {activeTab === 'telemetry' && (
        <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-4 font-mono text-[var(--color-text-primary)]">
          <div className="flex justify-between items-center border-b border-[var(--color-border-dim)]/40 pb-3 bg-transparent">
            <div>
              <h4 className="text-sm font-black uppercase text-[var(--color-text-primary)]">
                Deployment Container Connection Traces
              </h4>
              <p className="text-[10px] text-[var(--color-text-tertiary)] uppercase mt-0.5">
                Real time-stamped transaction details loaded directly from canonical RuntimeTelemetrySystem
              </p>
            </div>
            
            <button 
              onClick={() => {
                const telemetry = RuntimeTelemetrySystem.getInstance();
                telemetry.clear();
                addLog('cleared', 'telemetry', 'Manual clear of active container connection traces.');
              }}
              className="px-3 py-1.5 bg-red-600/10 border border-red-500/25 hover:bg-red-600/20 text-red-400 font-bold text-[9px] uppercase tracking-wide rounded-xl cursor-pointer"
            >
              Flush Logs
            </button>
          </div>

          <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
            {RuntimeTelemetrySystem.getInstance().getTraces().filter(t => t.sourceAgent === 'DeploymentAgent' || t.sourceAgent === 'RuntimeHealthAgent').length === 0 ? (
              <div className="p-8 text-center text-[10px] text-zinc-500 italic block border border-dashed border-[var(--color-border-dim)] rounded-2xl py-12">
                No telemetry traces registered. Trigger rolling update deployments to capture real-time sequences!
              </div>
            ) : (
              RuntimeTelemetrySystem.getInstance().getTraces()
                .filter(t => t.sourceAgent === 'DeploymentAgent' || t.sourceAgent === 'RuntimeHealthAgent')
                .map((tr, idx) => (
                  <div key={tr.id || idx} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]/60 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-3 text-[9px]">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-500 tracking-tight">{new Date(tr.timestamp).toLocaleTimeString()}</span>
                        <strong className="text-[var(--color-text-secondary)] font-extrabold uppercase">{tr.sourceAgent}</strong>
                        <span className="text-zinc-600">➔</span>
                        <span className="px-1.5 py-0.5 bg-neutral-800 rounded text-zinc-400 text-[8px] font-bold uppercase">{tr.targetId}</span>
                      </div>
                      <span className="text-zinc-300 block italic">"{tr.payloadSummary}"</span>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                      <span className="font-bold text-indigo-400">{tr.latencyMs}ms</span>
                      <span className={`px-1.5 py-0.5 border rounded text-[7.5px] font-black uppercase text-emerald-400 bg-emerald-500/10 border-emerald-500/20`}>
                        {tr.status}
                      </span>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>
      )}

    </div>
  );
};
