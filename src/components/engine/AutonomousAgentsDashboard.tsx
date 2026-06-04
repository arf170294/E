import React, { useState, useEffect } from 'react';
import { 
  Bot, 
  Cpu, 
  History, 
  Activity, 
  CheckCircle, 
  AlertTriangle, 
  ShieldCheck, 
  Layers, 
  Terminal, 
  Settings2, 
  ArrowRight, 
  Clock, 
  Compass, 
  Brain,
  Zap,
  RefreshCw,
  Eye,
  Lock,
  FileCode,
  Check
} from 'lucide-react';
import { RuntimeComponentNode } from '../../services/visual-runtime/runtime-graph/runtimeGraph';
import { PersistentAgentMemory, MemoryEntry, TaskDelegationContract, SharedRuntimeContext } from '../../agents/sharedContext';

// Specialized Orchestration Agent Imports
import { ValidationAgent } from '../../agents/ValidationAgent';
import { RuntimeOptimisationAgent } from '../../agents/RuntimeOptimisationAgent';
import { WorkflowAgent } from '../../agents/WorkflowAgent';
import { ConnectorReliabilityAgent } from '../../agents/ConnectorReliabilityAgent';
import { GovernanceAgent } from '../../agents/GovernanceAgent';
import { RuntimeHealthAgent } from '../../agents/RuntimeHealthAgent';
import { DeploymentAgent } from '../../agents/DeploymentAgent';
import { UIRegenerationAgent } from '../../agents/UIRegenerationAgent';

interface AutonomousAgentsDashboardProps {
  selectedSemanticIntent: 'crm' | 'pos' | 'booking' | 'analytics' | 'admin';
  semanticGraph: RuntimeComponentNode | null;
  forceSimFailureMode: 'none' | 'timeout' | 'auth_expired' | 'rate_limited' | 'permission_error';
}

export const AutonomousAgentsDashboard: React.FC<AutonomousAgentsDashboardProps> = ({
  selectedSemanticIntent,
  semanticGraph,
  forceSimFailureMode
}) => {
  const memory = PersistentAgentMemory.getMemory();

  // State
  const [selectedAgentId, setSelectedAgentId] = useState<string>('RuntimeHealthAgent');
  const [logs, setLogs] = useState<MemoryEntry[]>([]);
  const [delegations, setDelegations] = useState<TaskDelegationContract[]>([]);
  const [isObserving, setIsObserving] = useState(false);
  const [autoObserve, setAutoObserve] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Sandbox Pipeline State
  const [pipelineStep, setPipelineStep] = useState<'idle' | 'detecting' | 'simulating' | 'validating' | 'governing' | 'sandbox' | 'completed' | 'failed'>('idle');
  const [pipelineLogs, setPipelineLogs] = useState<string[]>([]);
  const [pipelineFindings, setPipelineFindings] = useState<{ gaps: string[]; errors: string[] }>({ gaps: [], errors: [] });

  // Load logs and delegations on mount
  useEffect(() => {
    setLogs([...memory.getLogs()]);
    setDelegations([...memory.getDelegations()]);
  }, [agentLogsRefreshTriggerCount()]);

  // Utility to count state refreshes
  function agentLogsRefreshTriggerCount() {
    return memory.getLogs().length + memory.getDelegations().length;
  }

  // Refresh helper
  const triggerRefresh = () => {
    setLogs([...memory.getLogs()]);
    setDelegations([...memory.getDelegations()]);
  };

  // Setup contextual environment reference
  const getContext = (): SharedRuntimeContext => {
    // Provide concrete default component nodes if semanticGraph is offline
    const fallbackNode: RuntimeComponentNode = semanticGraph || {
      id: "root-viewport",
      type: "chart",
      title: "Consolidated Executive Panel",
      children: [
        { id: "lead-intake", type: "form", title: "Inbound Prospect Questionnaire" },
        { id: "unbound-cta", type: "card", title: "Submit Application Form" }
      ]
    };

    return {
      rootNode: fallbackNode,
      activeIntent: selectedSemanticIntent,
      pathIssues: [],
      governanceRisks: [],
      recoveryRules: [],
      lastSimulatedFailureMode: forceSimFailureMode,
      latestSimulation: {
        flowName: `${selectedSemanticIntent.toUpperCase()} Flow Trace`,
        success: forceSimFailureMode === 'none',
        totalSteps: 4,
        steps: [],
        overallSummary: forceSimFailureMode !== 'none' ? `Simulated failure mode: ${forceSimFailureMode}` : "All system pathways successfully verified."
      }
    };
  };

  // Run specialized observations globally
  const runGlobalObservationCycle = () => {
    setIsObserving(true);
    const context = getContext();

    // Staggered trigger modeling multi-agent communication
    setTimeout(() => {
      // 1. Validation Agent
      ValidationAgent.observeAndValidate(context);

      // 2. Connector Reliability Agent
      ConnectorReliabilityAgent.traceConnectionGateway(context);

      // 3. Workflow Agent
      WorkflowAgent.analyzeWorkflowConsistency(context);

      // 4. Runtime Optimisation Agent
      RuntimeOptimisationAgent.observeAndOptimise(context);

      // 5. UI Regeneration Agent
      UIRegenerationAgent.evaluateUIHierarchy(context);

      // 6. Governance Agent
      GovernanceAgent.monitorOperationalRisks(context);

      // 7. Runtime Health Agent (compiles overall score & recovery recommendations)
      RuntimeHealthAgent.evaluateWorkspaceHealth(context);

      setIsObserving(false);
      triggerRefresh();
    }, 600);
  };

  // Toggle Continuous Autopilot Heartbeat
  useEffect(() => {
    if (!autoObserve) return;

    // Simulate passive checks every 8 seconds
    const interval = setInterval(() => {
      const context = getContext();
      // Fast passive heartbeats
      const roll = Math.random();
      if (roll < 0.3) {
        ValidationAgent.observeAndValidate(context);
      } else if (roll < 0.6) {
        ConnectorReliabilityAgent.traceConnectionGateway(context);
      } else {
        RuntimeHealthAgent.evaluateWorkspaceHealth(context);
      }
      triggerRefresh();
    }, 8000);

    return () => clearInterval(interval);
  }, [autoObserve, selectedSemanticIntent, forceSimFailureMode, semanticGraph]);

  // Execute Pre-flight Sandbox Pipeline step-by-step
  const triggerSandboxPromotion = () => {
    setPipelineLogs([]);
    setPipelineStep('detecting');
    setPipelineFindings({ gaps: [], errors: [] });

    const context = getContext();
    
    // First run observation loop to ensure context is populated
    ValidationAgent.observeAndValidate(context);
    ConnectorReliabilityAgent.traceConnectionGateway(context);
    GovernanceAgent.monitorOperationalRisks(context);
    RuntimeHealthAgent.evaluateWorkspaceHealth(context);

    const checkResult = DeploymentAgent.evaluatePreDeploymentPipeline(context);

    // Timeline steps trigger
    const logsStream: string[] = [];
    const addLog = (msg: string) => {
      logsStream.push(`[${new Date().toLocaleTimeString()}] ${msg}`);
      setPipelineLogs([...logsStream]);
    };

    // Step 1: Detection
    addLog("Analysing static metadata declarations...");
    addLog(`Target system scope identified: ${selectedSemanticIntent.toUpperCase()}`);

    setTimeout(() => {
      // Step 2: Simulation
      setPipelineStep('simulating');
      addLog("Initialising visual simulator sandbox loop...");
      if (forceSimFailureMode !== 'none') {
        addLog(`⚠️ SIMULATOR ALARM: Connection exception traced on path - Code: ${forceSimFailureMode.toUpperCase()}`);
      } else {
        addLog("Sandbox simulation checks passing: 100% path coverage successfully reached.");
      }

      setTimeout(() => {
        // Step 3: Validation
        setPipelineStep('validating');
        addLog("Validating component graph mapping dependencies...");
        const orphanCount = context.pathIssues.filter(i => i.category === 'orphan_node').length;
        if (orphanCount > 0) {
          addLog(`❌ INTEGRITY DEFICIT: Found ${orphanCount} unmapped orphaned design nodes.`);
        } else {
          addLog("Zero logical orphans detected in active layout trees.");
        }

        setTimeout(() => {
          // Step 4: Governance Review
          setPipelineStep('governing');
          addLog("Running SLA policy & anti-exploit governance scans...");
          const criticalRisks = context.governanceRisks.filter(r => r.criticality === 'alert');
          if (criticalRisks.length > 0) {
            addLog(`❌ GOVERNANCE GAP: ${criticalRisks.length} policy alerts blocking release (Dual sign-off missing).`);
          } else if (context.governanceRisks.length > 0) {
            addLog(`⚠️ SLA ADVISORY: ${context.governanceRisks.length} warning flags compiled.`);
          } else {
            addLog("Passed regulatory rule verification successfully.");
          }

          setTimeout(() => {
            // Step 5: Sandbox Deploy Checks
            setPipelineStep('sandbox');
            addLog("Synthesizing isolated Sandbox promotion package...");
            
            setTimeout(() => {
              setPipelineFindings({
                gaps: checkResult.gapsChecked,
                errors: checkResult.rejections
              });

              if (checkResult.passed) {
                setPipelineStep('completed');
                addLog("✨ Sandbox deployment successful! Gated consensus review requested.");
              } else {
                setPipelineStep('failed');
                addLog("🚨 PROMOTION DISALLOWED: Sandbox pipeline guardrails rejected deployment compilation. Fix core issues and try again.");
              }
              triggerRefresh();
            }, 800);

          }, 1000);
        }, 1000);
      }, 1000);
    }, 1000);
  };

  // Agent Specifications
  const agentMetadataList = [
    {
      id: "ValidationAgent",
      name: "ValidationAgent",
      role: "Pathway Integrity Auditor",
      scope: "Orphan Nodes, Dead Ends, Broken Transitions",
      provider: "Llama-3.1 8B (NIM)",
      frequency: "Triggered / Staged",
      metric: "99.8% Accuracy",
      desc: "Scans active component schemas to ensure all visual elements trace safely to valid workflow pathways."
    },
    {
      id: "RuntimeOptimisationAgent",
      name: "RuntimeOptimisationAgent",
      role: "Self-Healing Strategy Broker",
      scope: "Backoffs, Buffering, Cache Policies",
      provider: "Llama-3.1 70B (NIM)",
      frequency: "Continuous / Observer",
      metric: "450ms Avg Healing Latency",
      desc: "Implements robust retry logic, sliding caching algorithms, and in-memory fallback queues for client-side resiliency."
    },
    {
      id: "WorkflowAgent",
      name: "WorkflowAgent",
      role: "Journey Orchestration Manager",
      scope: "Sequence Paths, CRM/POS steps",
      provider: "Llama-3.1 8B (NIM)",
      frequency: "Triggered / Active",
      metric: "100% Journey Completeness",
      desc: "Curates and builds sequential layouts, ensuring transitions match logical customer lifecycles perfectly."
    },
    {
      id: "ConnectorReliabilityAgent",
      name: "ConnectorReliabilityAgent",
      role: "External Connector Auditor",
      scope: "Auth Decay, Key Leaks, Latency Checks",
      provider: "Mistral Large 2 (NIM)",
      frequency: "Continuous / Observer",
      metric: "99.9% Uptime SLA",
      desc: "Traces real-time third-party API exceptions, mock authorisation expiries, and guides dynamic token renewals."
    },
    {
      id: "GovernanceAgent",
      name: "GovernanceAgent",
      role: "SLA Policy & Compliance Auditor",
      scope: "RBAC Gaps, Unsafe Actions Protection",
      provider: "DeepSeek-V3 (NIM)",
      frequency: "Critical Guardrail",
      metric: "Zero Bypasses Guaranteed",
      desc: "Evaluates risk patterns, checks dual sign-offs, and enforces safety bounds prior to external deployments."
    },
    {
      id: "RuntimeHealthAgent",
      name: "RuntimeHealthAgent",
      role: "Visual Runtime Quality Assurer",
      scope: "Health Matrices, Healing Rules Compilation",
      provider: "Llama-3.1 8B (NIM)",
      frequency: "Staged / Compilation",
      metric: "Holistic Score Calculation",
      desc: "Collects individual agent metrics to model overall application health metrics and suggests remediation strategies."
    },
    {
      id: "DeploymentAgent",
      name: "DeploymentAgent",
      role: "Enterprise Release Engineer",
      scope: "Sandbox Checks, Stage Promotion Checks",
      provider: "Qwen 2.5 72B (NIM)",
      frequency: "Staged Guardrail",
      metric: "Strict Environment Isolation",
      desc: "Guards environment promotion pathways. Restricts direct production mutations and validates pre-flight triggers."
    },
    {
      id: "UIRegenerationAgent",
      name: "UIRegenerationAgent",
      role: "Component Regeneration Architect",
      scope: "Overlapping Views, Grid Spacing Fits",
      provider: "Llama-3.1 8B (NIM)",
      frequency: "Visual State Change",
      metric: "99.1% Mobile Alignment",
      desc: "Evaluates UI densities, suggests responsive typography alignments, and guides auto-positioning logic."
    }
  ];

  const activeAgent = agentMetadataList.find(a => a.id === selectedAgentId) || agentMetadataList[0];

  const filteredLogs = logs.filter(log => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      log.agentName.toLowerCase().includes(q) ||
      log.eventDescription.toLowerCase().includes(q) ||
      log.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      
      {/* Platform Title Info card */}
      <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-slate-900 text-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Cpu className="w-4 h-4 text-purple-400 animate-spin" /> Autonomous Runtime Orchestration Agent System
          </h3>
          <p className="text-xs text-slate-400 max-w-2xl">
            Upgraded EDYA towards a persistent autonomous operational orchestration platform. Specialized, decentralized micro-agents continuously monitor workflow failures, connector instability, and broken components to formulate governed self-healing recommendations.
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button 
            disabled={isObserving}
            onClick={runGlobalObservationCycle}
            className="px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isObserving ? 'animate-spin' : ''}`} /> 
            {isObserving ? 'Observing...' : 'Trigger Observation Cycle'}
          </button>
          
          <button 
            onClick={() => setAutoObserve(!autoObserve)}
            className={`px-3.5 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all border ${
              autoObserve 
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' 
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
            }`}
          >
            Autopilot: {autoObserve ? "ACTIVE" : "OFFLINE"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Left Side: Specialized Micro-Agents Inventory (7 cols) */}
        <div className="xl:col-span-7 space-y-6">
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <h4 className="text-xs font-extrabold uppercase tracking-wide text-[var(--color-text-primary)]">
              🛡️ Decentralized Orchestration Guild
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {agentMetadataList.map(agent => {
                const isSelected = selectedAgentId === agent.id;
                return (
                  <div 
                    key={agent.id}
                    onClick={() => setSelectedAgentId(agent.id)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between space-y-3 relative overflow-hidden ${
                      isSelected 
                        ? 'border-purple-500 bg-purple-500/5 shadow-md shadow-purple-500/5' 
                        : 'border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-extrabold text-[var(--color-text-primary)] uppercase tracking-tight block max-w-[80%] truncate">
                          {agent.name}
                        </span>
                        <div className="w-4 h-4 rounded-full bg-emerald-500/15 flex items-center justify-center border border-emerald-500/20">
                          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                        </div>
                      </div>
                      <span className="text-[8px] font-bold text-cyan-400 uppercase tracking-wider block">
                        {agent.role}
                      </span>
                      <p className="text-[10px] text-[var(--color-text-secondary)] leading-relaxed uppercase">
                        {agent.desc}
                      </p>
                    </div>

                    <div className="border-t border-[var(--color-border-dim)] pt-2 mt-1.5 flex justify-between items-center text-[7.5px] text-[var(--color-text-tertiary)] uppercase font-bold">
                      <span>SCOPE: <em className="text-purple-400 not-italic font-black">{agent.scope.split(',')[0]}</em></span>
                      <span>{agent.provider}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected Agent Details Console */}
            {activeAgent && (
              <div className="p-4 rounded-xl bg-[var(--color-bg-primary)] border border-purple-500/25 space-y-3">
                <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-2">
                  <div className="flex items-center gap-2">
                    <Brain className="w-4 h-4 text-purple-400" />
                    <span className="text-xs font-black uppercase text-[var(--color-text-primary)]">
                      {activeAgent.name} - Dynamic Core Configuration
                    </span>
                  </div>
                  <span className="text-[8.5px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-mono font-bold uppercase border border-emerald-500/20">
                    State: {activeAgent.frequency}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                  <div className="p-2 rounded bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
                    <span className="text-[7.5px] uppercase text-[var(--color-text-tertiary)] block font-bold">Base Model</span>
                    <span className="text-[9.5px] font-black uppercase text-[var(--color-text-primary)] mt-1 block">{activeAgent.provider}</span>
                  </div>
                  <div className="p-2 rounded bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
                    <span className="text-[7.5px] uppercase text-[var(--color-text-tertiary)] block font-bold">Operational SLA</span>
                    <span className="text-[9.5px] font-black uppercase text-purple-400 mt-1 block">{activeAgent.metric}</span>
                  </div>
                  <div className="p-2 rounded bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
                    <span className="text-[7.5px] uppercase text-[var(--color-text-tertiary)] block font-bold">Memory Mode</span>
                    <span className="text-[9.5px] font-black uppercase text-emerald-400 mt-1 block">Long-Term</span>
                  </div>
                  <div className="p-2 rounded bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
                    <span className="text-[7.5px] uppercase text-[var(--color-text-tertiary)] block font-bold">Boundaries</span>
                    <span className="text-[9.5px] font-black uppercase text-red-400 mt-1 block">Governed</span>
                  </div>
                </div>

                <div className="space-y-1 text-[9.5px]">
                  <strong className="text-[var(--color-text-primary)] block uppercase tracking-tight">Focus Target Directives:</strong>
                  <p className="text-[var(--color-text-secondary)] uppercase leading-relaxed">
                    Monitored loops and auto-healing hooks: <em className="text-cyan-400 not-italic font-black">{activeAgent.scope}</em>. Operating purely within sandbox namespaces; self-mutations absolutely blocked prior to EDYA Hub governance approval.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Persistent operational memory / delegation protocol board */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wide text-[var(--color-text-primary)] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-purple-400" /> Decentralized Task Delegations & Collaboration
              </h4>
              <span className="text-[8px] px-2 py-0.5 text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 font-mono rounded font-black uppercase">
                Collaboration Protocols
              </span>
            </div>

            {delegations.length === 0 ? (
              <div className="p-5 text-center text-[10px] text-[var(--color-text-tertiary)] uppercase font-bold border border-dashed border-[var(--color-border-dim)] rounded-xl bg-[var(--color-bg-primary)]">
                Zero active cross-agent task delegations. Trigger an observation cycle to dispatch tasks automatically.
              </div>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto no-scrollbar">
                {delegations.map(del => (
                  <div key={del.id} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex items-center justify-between gap-4 text-[10px]">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400 font-extrabold text-[8px] font-mono">
                          {del.sourceAgent}
                        </span>
                        <ArrowRight className="w-3 h-3 text-[var(--color-text-tertiary)]" />
                        <span className="px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 font-extrabold text-[8px] font-mono">
                          {del.targetAgent}
                        </span>
                        <span className={`px-1 rounded text-[7.5px] font-black uppercase ${
                          del.priority === 'high' ? 'bg-red-500/15 text-red-500' : 'bg-slate-500/10 text-slate-400'
                        }`}>
                          {del.priority.toUpperCase()}
                        </span>
                      </div>
                      <div className="text-[10px] text-[var(--color-text-primary)] uppercase font-semibold">
                        Instruction: <strong className="text-slate-100">{del.instructionType}</strong>
                      </div>
                      <div className="text-[9px] text-[var(--color-text-secondary)] uppercase">
                        Action Required on trigger: {Object.keys(del.payload).join(', ')} (Status check: {del.status.toUpperCase()})
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => {
                        memory.updateDelegationStatus(del.id, 'completed');
                        triggerRefresh();
                      }}
                      disabled={del.status === 'completed'}
                      className={`px-2.5 py-1 rounded text-[8px] font-black uppercase tracking-wider transition-all border shrink-0 ${
                        del.status === 'completed'
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20'
                          : 'bg-purple-600 hover:bg-purple-700 text-white border-transparent'
                      }`}
                    >
                      {del.status === 'completed' ? '✓ Resolved' : 'Self-Heal'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Continuous Observation Terminal & Gated Sandbox Deployment Pipeline (5 cols) */}
        <div className="xl:col-span-5 space-y-6">
          
          {/* Continuous Observation Terminal */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-slate-950 text-slate-200 font-mono space-y-4 shadow-xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-100 font-bold uppercase tracking-wide">
                <Terminal className="w-3.5 h-3.5 text-purple-400" /> Persistent Operational Memory
              </div>
              <button 
                onClick={() => {
                  memory.clearLogs();
                  triggerRefresh();
                }}
                className="text-[8px] text-red-400 hover:text-red-300 font-bold uppercase"
              >
                Clear History
              </button>
            </div>

            <div className="relative">
              <input 
                placeholder="Search logs/severity/anomalies..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded text-[10px] outline-none text-slate-300 placeholder:text-slate-600 uppercase focus:border-purple-500/50"
              />
            </div>

            <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1 select-none no-scrollbar">
              {filteredLogs.length === 0 ? (
                <div className="p-4 text-center text-[9px] text-slate-600 uppercase">
                  No operational records found. Run observation loops.
                </div>
              ) : (
                filteredLogs.map(log => (
                  <div key={log.id} className="p-3 rounded bg-slate-900 border border-slate-800/80 space-y-2 text-[9px] leading-relaxed">
                    <div className="flex justify-between items-center text-[8px] border-b border-slate-800 pb-1 flex-wrap gap-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-purple-400 font-extrabold uppercase">{log.agentName}</span>
                        <span className="text-slate-600">|</span>
                        <span className="text-cyan-400 uppercase font-bold">{log.category.replace('_', ' ')}</span>
                      </div>
                      <span className="text-slate-500 text-[7px]">{new Date(log.timestamp).toLocaleTimeString()}</span>
                    </div>

                    <p className="text-slate-300uppercase text-[9.5px]">
                      {log.eventDescription}
                    </p>

                    {log.diagnosedAnomalies.length > 0 && (
                      <div className="space-y-0.5 text-red-400 text-[8px]">
                        <strong>DETECTED ANOMALIES:</strong>
                        {log.diagnosedAnomalies.map((anom, idx) => (
                          <div key={idx} className="flex items-center gap-1">
                            <span className="w-1 h-1 bg-red-400 rounded-full" /> {anom}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="bg-slate-950 px-2 py-1 rounded text-purple-300 border border-slate-800 flex items-start gap-1 text-[8.5px]">
                      <span className="text-purple-400 font-black">💡 RECOVERY:</span>
                      <span className="uppercase">{log.suggestedRemedy}</span>
                    </div>

                    <div className="flex justify-end items-center">
                      <span className={`text-[7px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded ${
                        log.outcomeStatus === 'submitted_for_approval' 
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' 
                          : log.outcomeStatus === 'simulated_valid' 
                            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                            : 'bg-slate-800/50 text-slate-400'
                      }`}>
                        {log.outcomeStatus.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Gated Sandbox Environment Promotion Pipeline (Boundary Sandbox Gateway) */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wide text-[var(--color-text-primary)]">
                🚀 Failsafe Sandbox Gateway
              </h4>
              <span className="text-[8px] text-amber-500 font-mono bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded uppercase font-black tracking-wider">
                Gated Pipeline
              </span>
            </div>

            <p className="text-[10px] text-[var(--color-text-secondary)] uppercase leading-relaxed">
              Strict multi-agent deployment promotion checklist. Autonomous self-mutations can never write directly to production state without passing this validation gate.
            </p>

            {/* Stages visualization flow */}
            <div className="space-y-2 pt-2">
              {[
                { key: 'detecting', label: '1. Taxonomy Detection', icon: Eye },
                { key: 'simulating', label: '2. Sandbox Simulation Tracing', icon: Compass },
                { key: 'validating', label: '3. Pathway Integrity Audit', icon: CheckCircle },
                { key: 'governing', label: '4. Regulatory Policy Review', icon: ShieldCheck },
                { key: 'sandbox', label: '5. Isolated Sandbox Deploy', icon: Lock },
              ].map((stage, idx) => {
                let statusColor = 'text-slate-500 border-slate-800 bg-slate-900';
                let barColor = 'bg-slate-800';

                const stageKeys = ['detecting', 'simulating', 'validating', 'governing', 'sandbox'];
                const activeIndex = stageKeys.indexOf(pipelineStep);
                const stageIndex = stageKeys.indexOf(stage.key);

                if (pipelineStep === 'completed') {
                  statusColor = 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
                  barColor = 'bg-emerald-500';
                } else if (pipelineStep === 'failed' && stageIndex >= activeIndex) {
                  statusColor = 'text-red-400 border-red-500/30 bg-red-500/10';
                  barColor = 'bg-red-500';
                } else if (stageIndex < activeIndex) {
                  statusColor = 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
                  barColor = 'bg-emerald-500';
                } else if (stage.key === pipelineStep) {
                  statusColor = 'text-purple-400 border-purple-500 bg-purple-500/10 animate-pulse';
                  barColor = 'bg-purple-500';
                }

                const StageIcon = stage.icon;

                return (
                  <div key={stage.key} className="flex items-center gap-3">
                    <div className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${statusColor}`}>
                      <StageIcon className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 text-[10.5px] font-black uppercase tracking-wide text-slate-100 flex justify-between">
                      <span>{stage.label}</span>
                      <span className="text-[8px] uppercase text-cyan-400">
                        {pipelineStep === 'completed' ? 'PASS' : stageIndex < activeIndex ? 'PASS' : stage.key === pipelineStep ? 'RUNNING' : pipelineStep === 'failed' && stageIndex === activeIndex ? 'BLOCKED' : 'QUEUE'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Simulated Live promotion console */}
            {pipelineLogs.length > 0 && (
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-[9px] font-mono space-y-1 max-h-[140px] overflow-y-auto pr-1 no-scrollbar text-purple-400">
                {pipelineLogs.map((log, idx) => (
                  <div key={idx} className="uppercase leading-normal">
                    {log}
                  </div>
                ))}
              </div>
            )}

            {/* Findings Gaps & Errors */}
            {pipelineStep === 'failed' && pipelineFindings.errors.length > 0 && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl space-y-2 text-[10px]">
                <strong className="uppercase flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Gated Safeguard Interruptions
                </strong>
                <p className="uppercase text-[9px]">
                  Continuous observation agents have flagged active vulnerabilities preventing automatic Sandbox deployment. Correct these limits to preserve reliability:
                </p>
                <div className="space-y-1 font-mono text-[9px] uppercase">
                  {pipelineFindings.errors.map((err, idx) => (
                    <div key={idx} className="flex items-start gap-1">
                      <span className="text-red-500 font-extrabold">•</span> <span>{err}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {pipelineStep === 'completed' && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl space-y-2 text-[10px]">
                <strong className="uppercase flex items-center gap-1">
                  <Check className="w-4 h-4" /> Environment Checks Verified
                </strong>
                <p className="uppercase text-[9px] text-slate-300">
                  Pre-flight checks verified: 100% path safety reached. Sandbox deployment package completed. Submitted for stakeholder validation inside the EDYA Hub.
                </p>
              </div>
            )}

            <button 
              onClick={triggerSandboxPromotion}
              disabled={pipelineStep === 'detecting' || pipelineStep === 'simulating' || pipelineStep === 'validating' || pipelineStep === 'governing' || pipelineStep === 'sandbox'}
              className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all"
            >
              <Zap className="w-3.5 h-3.5" /> 
              {pipelineStep === 'failed' || pipelineStep === 'completed' ? 'Re-Run Failsafe Pipeline' : 'Initiate Sandbox Promotion'}
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
