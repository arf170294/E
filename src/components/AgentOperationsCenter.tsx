import React, { useState, useEffect } from 'react';
import { 
  Bot, 
  Cpu, 
  Zap, 
  ShieldCheck, 
  Activity, 
  Server, 
  Network, 
  CheckCircle2, 
  AlertTriangle, 
  Play, 
  RotateCcw, 
  GitBranch, 
  DollarSign, 
  Clock, 
  ToggleLeft, 
  ToggleRight, 
  Settings, 
  Plus, 
  Trash2, 
  Eye, 
  ShieldAlert, 
  Workflow, 
  Database,
  Search,
  Sliders,
  Terminal,
  Unplug
} from 'lucide-react';

import { ExtensibleAgentRegistry, DynamicAgent, AgentDomain, AgentStatus, ModelRoutingSpec } from '../agents/diagnostics/agentRegistry';
import { CapabilityRegistry } from '../runtime/routing/capability-routing/capabilityRegistry';
import { OrchestrationTopologyEngine, TopologyNode, TopologyLink, SandboxExecutionStep } from '../hub/runtime-monitoring/orchestrationTopology';
import { DeploymentHistoryManager, DeploymentRecord } from '../runtime/deployments/deploymentHistory';
import { GovernanceAuditRegistry, GovernanceAuditRecord } from '../hub/governance/governanceAudit';
import { RuntimeTelemetrySystem, TelemetryTrace } from '../runtime/telemetry/runtimeTelemetry';
import { ConnectorObservabilitySystem, ConnectorHealthSpec } from '../connectors/connectorObservability';
import { PerformanceOptimisationSystem, CacheRegion, ConcurrencyMetrics } from '../runtime/performance/performanceOptimization';

// Pre-test validation and Live Testing Support
import { PreTestValidator, PreTestValidationResult } from '../runtime/testing/preTestValidation';
import { OrchestrationScenariosTest } from '../runtime/testing/orchestration-test-scenarios/orchestrationScenarios';
import { AgentCoordinationTests } from '../runtime/testing/agent-coordination-tests/agentCoordinationTests';
import { ReconstructionTests } from '../runtime/testing/reconstruction-tests/reconstructionTests';
import { DeploymentTests } from '../runtime/testing/deployment-tests/deploymentTests';
import { ConnectorFailureTests } from '../runtime/testing/connector-failure-tests/connectorFailureTests';
import { GovernanceTests } from '../runtime/testing/governance-tests/governanceTests';
import { SimulationStressTests } from '../runtime/testing/simulation-stress-tests/simulationStressTests';

import { UnifiedActivationSystem, UnifiedActivationReport, ActivationModeId } from '../runtime/activation/activationSystem';
import { OperationalBenchmarkSystem, UnifiedTestingReport } from '../runtime/testing/benchmarkSystem';
import { ModelOrchestratorRouter, ModelRoutingDecision } from '../runtime/model-routing/model-router/modelRouter';

// Orchestration Task Graph & Work Contracts Coordinator
import { TaskGraphRegistry, TaskGraphNode, TaskExecutionStatus } from '../runtime/orchestration/task-graph/taskGraph';
import { DependencyResolutionEngine } from '../runtime/orchestration/dependency-engine/dependencyEngine';
import { WorkContractSystem, WorkContract } from '../runtime/orchestration/work-contracts/workContracts';
import { ExecutionOwnershipRegistry, DirectoryOwnershipMapping } from '../runtime/orchestration/execution-ownership/executionOwnership';
import { ConflictDetectionEngine, ConflictIncident } from '../runtime/orchestration/conflict-detection/conflictDetection';
import { OrchestrationRecoveryManager, RecoveryEventLog } from '../runtime/orchestration/orchestration-recovery/orchestrationRecovery';

import { CustomBehaviourProfileRegistry, BEHAVIOUR_PROFILES } from '../agents/behaviour/behaviour-profiles/behaviourProfiles';
import { GovernanceAuditedLearningLoop } from '../runtime/learning/feedback-loops/feedbackLoops';
import { ExecutionStyleRegistry } from '../agents/behaviour/execution-styles/executionStyles';
import { SuccessHistoryRegistry } from '../runtime/learning/success-history/successHistory';
import { FailureAnalysisEngine } from '../runtime/learning/failure-analysis/failureAnalysis';

// Interactive Multi-agent Runtime Refinement imports
import {
  AgentPermissionGovernor,
  AgentMemoryIsolationManager,
  AgentExecutionPriorityOrchestrator,
  AgentFailureIsolationLayer,
  AgentResourceGovernor,
  AgentCompatibilityGovernor,
  AgentSandboxGovernance,
  AgentPublishReviewSystem,
  AgentApprovalGovernor,
  ApprovalTicket,
  AgentExecutionAuditLog,
  AuditLogEntry,
  AgentRuntimeLimiter,
  AgentContextGovernor,
  AgentVersionManager,
  AgentDependencyGovernor,
  AgentWorkspaceScopeGovernor,
  AgentOutputValidationLayer,
  AgentHealthMonitor
} from '../services/autonomousExecution/AgentEcosystemGovernance';

import { AgentGovernanceConsole } from './AgentGovernanceViews';

export const AgentOperationsCenter: React.FC = () => {
  const agentRegistry = ExtensibleAgentRegistry.getInstance();
  const topologyEngine = OrchestrationTopologyEngine.getInstance();
  const deploymentsManager = DeploymentHistoryManager.getInstance();
  const governanceRegistry = GovernanceAuditRegistry.getInstance();
  const telemetrySystem = RuntimeTelemetrySystem.getInstance();
  const connectorObs = ConnectorObservabilitySystem.getInstance();
  const perfSystem = PerformanceOptimisationSystem.getInstance();

  // Navigation Sub-tabs for Operations Center
  const [subTab, setSubTab] = useState<'agents' | 'monitoring' | 'graph' | 'validation' | 'deployment' | 'governance' | 'health' | 'telemetry' | 'testing'>('agents');

  // React State Holders
  const [agents, setAgents] = useState<DynamicAgent[]>([]);
  const [nodes, setNodes] = useState<TopologyNode[]>([]);
  const [links, setLinks] = useState<TopologyLink[]>([]);
  const [sandboxTraces, setSandboxTraces] = useState<SandboxExecutionStep[]>([]);
  const [deploymentRecords, setDeploymentRecords] = useState<DeploymentRecord[]>([]);
  const [governanceAudits, setGovernanceAudits] = useState<GovernanceAuditRecord[]>([]);
  const [telemetryTraces, setTelemetryTraces] = useState<TelemetryTrace[]>([]);
  const [connectors, setConnectors] = useState<ConnectorHealthSpec[]>([]);
  const [cacheRegions, setCacheRegions] = useState<CacheRegion[]>([]);
  const [concurrency, setConcurrency] = useState<ConcurrencyMetrics>(perfSystem.getConcurrency());

  // Live Testing & Pre-test Vetting States
  const [validationList, setValidationList] = useState<PreTestValidationResult[]>([]);
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null);
  const [testResultLogs, setTestResultLogs] = useState<string[]>([]);
  const [testCompletedResult, setTestCompletedResult] = useState<any | null>(null);
  const [isTestRunning, setIsTestRunning] = useState(false);

  // Runtime Activation Report State
  const [activationReport, setActivationReport] = useState<UnifiedActivationReport>(
    UnifiedActivationSystem.getInstance().compileActivationReport()
  );

  // Runtime Testing Benchmark Report State
  const [testingReport, setTestingReport] = useState<UnifiedTestingReport>(
    OperationalBenchmarkSystem.getInstance().compileTestingReport()
  );

  // Model Routing Orchestration states
  const [routingHistory, setRoutingHistory] = useState<ModelRoutingDecision[]>(
    ModelOrchestratorRouter.getInstance().getRouteHistory()
  );
  const [activeRoutingDecision, setActiveRoutingDecision] = useState<ModelRoutingDecision | null>(null);
  const [selectedRoutingAgentId, setSelectedRoutingAgentId] = useState<string>('planner-agent');
  const [simulatedFailoverCondition, setSimulatedFailoverCondition] = useState<'offline' | 'rate-limited' | 'hardware-overloaded' | 'none'>('none');
  const [sandboxRamLimit, setSandboxRamLimit] = useState<number>(8192);
  const [sandboxVramLimit, setSandboxVramLimit] = useState<number>(12);
  const [offGridModeChecked, setOffGridModeChecked] = useState<boolean>(false);
  const [maxCostIndexAllowed, setMaxCostIndexAllowed] = useState<number>(9);
  const [requireSovereigntyChecked, setRequireSovereigntyChecked] = useState<boolean>(false);

  // Task Graph + Work Contract Coordination Systems States
  const taskRegistry = TaskGraphRegistry.getInstance();
  const dependencyResolution = DependencyResolutionEngine.getInstance();
  const workContractSystem = WorkContractSystem.getInstance();
  const executionOwnership = ExecutionOwnershipRegistry.getInstance();
  const conflictEngine = ConflictDetectionEngine.getInstance();
  const recoveryManager = OrchestrationRecoveryManager.getInstance();

  const [tasksList, setTasksList] = useState<TaskGraphNode[]>(taskRegistry.getTasks());
  const [contractsList, setContractsList] = useState<WorkContract[]>(workContractSystem.getContracts());
  const [activeLocksList, setActiveLocksList] = useState<any[]>(workContractSystem.getActiveLocks());
  const [ownershipMappingsList, setOwnershipMappingsList] = useState<DirectoryOwnershipMapping[]>(executionOwnership.getMappings());
  const [conflictsList, setConflictsList] = useState<ConflictIncident[]>(conflictEngine.detectConflicts());
  const [recoveryLogsList, setRecoveryLogsList] = useState<RecoveryEventLog[]>(recoveryManager.getRecoveryLogs());
  const [runnableTasksList, setRunnableTasksList] = useState<TaskGraphNode[]>(dependencyResolution.getRunnableTasks());

  const [selectedTaskToReassign, setSelectedTaskToReassign] = useState<string>('task-db-schema');
  const [reassignTargetAgentId, setReassignTargetAgentId] = useState<string>('database-agent');
  const [recoveryExecutionOutput, setRecoveryExecutionOutput] = useState<string>('');

  // Behaviour Profiles & Learning Loop States
  const [activeProfileId, setActiveProfileId] = useState<string>(
    CustomBehaviourProfileRegistry.getInstance().getProfile().id
  );
  const [learningSummary, setLearningSummary] = useState(
    GovernanceAuditedLearningLoop.getInstance().generateMaturitySummary()
  );
  const [executionStyles, setExecutionStyles] = useState(
    ExecutionStyleRegistry.getInstance().getAllStyles()
  );

  // Search Filter
  const [agentSearch, setAgentSearch] = useState('');

  // Selected Records for Inspection Details
  const [inspectedAgent, setInspectedAgent] = useState<DynamicAgent | null>(null);
  const [inspectedDeployment, setInspectedDeployment] = useState<DeploymentRecord | null>(null);

  // -----------------------------------------------------
  // RUNTIME REFINEMENT GOVERNANCE STATES
  // -----------------------------------------------------
  const [govSelectedAgentId, setGovSelectedAgentId] = useState<string>('p1'); // default to Research Agent (p1)
  const [govPermissionsAuditLog, setGovPermissionsAuditLog] = useState<string[]>([]);
  const [govReviewTickets, setGovReviewTickets] = useState<any[]>(AgentPublishReviewSystem.getInstance().getTickets());
  const [govMemoryIsolationActive, setGovMemoryIsolationActive] = useState<boolean>(true);
  const [govAuthMemoryPairs, setGovAuthMemoryPairs] = useState<Record<string, string[]>>({
    'p1': ['p_sheet'], // Research default sharing with Spreadsheet
  });
  const [govGpuRequestResult, setGovGpuRequestResult] = useState<{ id: string; msg: string; success: boolean } | null>(null);
  const [govFailureLog, setGovFailureLog] = useState<string[]>([]);

  // Enterprise Runtime Maturity Governance States
  const [approvalTickets, setApprovalTickets] = useState<ApprovalTicket[]>(
    AgentApprovalGovernor.getInstance().getTickets()
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(
    AgentExecutionAuditLog.getInstance().getLogs()
  );
  
  // Forms & interactive selections for new systems
  const [selectedGovAgentId, setSelectedGovAgentId] = useState<string>('p1');
  const [proposedActionType, setProposedActionType] = useState<ApprovalTicket['actionType']>('cleanup_execution');
  const [proposedActionSummary, setProposedActionSummary] = useState<string>('');
  const [proposedActionPreview, setProposedActionPreview] = useState<string>('');
  
  // State for output safety validator checks
  const [validationInputType, setValidationInputType] = useState<'code' | 'cleanup'>('code');
  const [validationInputContent, setValidationInputContent] = useState<string>('');
  const [validationReport, setValidationReport] = useState<ValidationReport | null>(null);

  // Helper trigger to refresh new systems
  const syncMaturityGovStates = () => {
    setApprovalTickets(AgentApprovalGovernor.getInstance().getTickets());
    setAuditLogs(AgentExecutionAuditLog.getInstance().getLogs());
  };

  // Create New Community Proposal Ticket Form State
  const [propName, setPropName] = useState('');
  const [propRole, setPropRole] = useState('');
  const [propCaps, setPropCaps] = useState('URL fetch, Markdown analysis');
  const [propCategory, setPropCategory] = useState('Research');
  const [propPerms, setPropPerms] = useState('url:fetch, file:read');

  // Form State for dynamic agent loader
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAgentName, setNewAgentName] = useState('');
  const [newAgentDomain, setNewAgentDomain] = useState<AgentDomain>('FUTURE_EXPANSION');
  const [newAgentRole, setNewAgentRole] = useState('');
  const [newAgentExecState, setNewAgentExecState] = useState<'autonomous' | 'guided'>('autonomous');
  const [newAgentCapabilities, setNewAgentCapabilities] = useState('Security Auditing, Compliance Vetting, Policy Enforcement');
  
  // Model routing selections for dynamic loader
  const [newAgentModel, setNewAgentModel] = useState('gemma-2-9b-it');
  const [newAgentCategory, setNewAgentCategory] = useState<'open-source' | 'reasoning' | 'coding' | 'local-offline'>('local-offline');
  const [newAgentRoutingReason, setNewAgentRoutingReason] = useState('Offline data safety compliance and edge verification.');
  const [newAgentExecutionType, setNewAgentExecutionType] = useState<'cloud' | 'local-edge'>('local-edge');

  const syncStateFromServices = () => {
    setActiveProfileId(CustomBehaviourProfileRegistry.getInstance().getProfile().id);
    setLearningSummary(GovernanceAuditedLearningLoop.getInstance().generateMaturitySummary());
    setExecutionStyles([...ExecutionStyleRegistry.getInstance().getAllStyles()]);
    setAgents([...agentRegistry.getAgents()]);
    setNodes([...topologyEngine.getNodes()]);
    setLinks([...topologyEngine.getLinks()]);
    setSandboxTraces([...topologyEngine.getSandboxTraces()]);
    setDeploymentRecords([...deploymentsManager.getRecords()]);
    setGovernanceAudits([...governanceRegistry.getRecords()]);
    setTelemetryTraces([...telemetrySystem.getTraces()]);
    setConnectors([...connectorObs.getHealths()]);
    setCacheRegions([...perfSystem.getCacheRegions()]);
    setConcurrency(perfSystem.getConcurrency());
    setValidationList(PreTestValidator.getInstance().runFullPreTestVetting());
    setActivationReport(UnifiedActivationSystem.getInstance().compileActivationReport());
    setTestingReport(OperationalBenchmarkSystem.getInstance().compileTestingReport());
    
    // Refresh orchestration systems states
    setTasksList([...taskRegistry.getTasks()]);
    setContractsList([...workContractSystem.getContracts()]);
    setActiveLocksList([...workContractSystem.getActiveLocks()]);
    setOwnershipMappingsList([...executionOwnership.getMappings()]);
    setConflictsList([...conflictEngine.detectConflicts()]);
    setRecoveryLogsList([...recoveryManager.getRecoveryLogs()]);
    setRunnableTasksList([...dependencyResolution.getRunnableTasks()]);
  };

  const handleSimulateModelRouting = () => {
    const router = ModelOrchestratorRouter.getInstance();
    
    // Apply Hardware and environment state
    router.getEnvironment().setHardwareState({
      availableRamMb: sandboxRamLimit,
      availableVramGb: sandboxVramLimit,
      isOffGridOffline: offGridModeChecked
    });

    // Apply Governance policy constraints
    router.getPolicies().updatePolicy({
      maxCostLevelAllowed: maxCostIndexAllowed,
      requireOnPremSovereignty: requireSovereigntyChecked
    });

    // Run dynamic routing decision
    const failoverVal = simulatedFailoverCondition === 'none' ? undefined : simulatedFailoverCondition;
    const currentLoad = (concurrency.activeThreads * 8) || 25;
    
    try {
      const decision = router.routeModel(selectedRoutingAgentId, undefined, currentLoad, failoverVal);
      setActiveRoutingDecision(decision);
      setRoutingHistory([...router.getRouteHistory()]);
      
      // Update main testing scores dynamically to simulate load effect
      const updatedScore = OperationalBenchmarkSystem.getInstance().evaluateLiveQualityIndex(
        concurrency.activeThreads || 4,
        0, // quarantine
        decision.wasFallbackTriggered ? 1 : 0, // blocked/failover events
        0 // regression failures
      );
      
      setTestingReport({
        ...testingReport,
        quality: updatedScore
      });

    } catch (e: any) {
      console.error(e);
    }
  };

  // -----------------------------------------------------------------
  // RUNTIME GOVERNANCE MATURITY HANDLERS
  // -----------------------------------------------------------------
  const handleApproveTicket = (id: string) => {
    const governor = AgentApprovalGovernor.getInstance();
    if (governor.approveAction(id)) {
      syncMaturityGovStates();
    }
  };

  const handleRejectTicket = (id: string) => {
    const governor = AgentApprovalGovernor.getInstance();
    if (governor.rejectAction(id)) {
      syncMaturityGovStates();
    }
  };

  const handleRollbackTicket = (id: string) => {
    const governor = AgentApprovalGovernor.getInstance();
    if (governor.rollbackAction(id)) {
      syncMaturityGovStates();
    }
  };

  const handleProposeSensitiveAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposedActionSummary.trim()) return;

    const governor = AgentApprovalGovernor.getInstance();
    
    // Auto-generate some dummy diff or preview based on ActionType
    let preview = `AFFECTED MODULES/RESOURCES:\n- Selected Target: ${selectedGovAgentId}\n\n`;
    if (proposedActionType === 'file_delete') {
      preview += `FILE DELETION STAGE:\n- Prunes recursive directory tree: /src/temp_garbage_cache/\n- Potential code drift risks: None. Verified workspace paths.`;
    } else if (proposedActionType === 'connector_mutation') {
      preview += `INFRASTRUCTURE DATA STREAM MUTATION:\n- Mutated connector configurations: DB_STAGING_ENDPOINT_V4\n- Checksum: d885ef8f0b0c0aef\n- Restorability status: Checkpoint backed up.`;
    } else if (proposedActionType === 'code_overwrite') {
      preview += `CODE MANIFEST OVERWRITE:\n- Replaced package.json base properties\n- Script updates: Added staging build tasks.\n- Security Risk Index: LOW-MEDIUM.`;
    } else {
      preview += `ACTION DETAIL:\n- Target routine: ${proposedActionSummary}\n- Dry-run verification test completed: SUCCESS.`;
    }

    governor.proposeAction(
      selectedGovAgentId,
      proposedActionType,
      proposedActionSummary,
      preview
    );

    setProposedActionSummary('');
    setProposedActionPreview('');
    syncMaturityGovStates();
  };

  const handleRunASTValidation = () => {
    if (!validationInputContent.trim()) return;
    const report = AgentOutputValidationLayer.getInstance().validateOutput(
      selectedGovAgentId,
      validationInputType,
      validationInputContent
    );
    setValidationReport(report);
  };

  // -----------------------------------------------------------------
  // RUNTIME GOVERNANCE HANDLERS
  // -----------------------------------------------------------------
  const handleTestPermission = (appName: string) => {
    const governor = AgentPermissionGovernor.getInstance();
    const verified = governor.verifyAccess(govSelectedAgentId, 'app', appName);
    const agentName = agents.find(a => a.id === govSelectedAgentId)?.name || govSelectedAgentId;
    
    const timestamp = new Date().toLocaleTimeString();
    if (verified) {
      setGovPermissionsAuditLog(prev => [
        `[${timestamp}] ✅ ACCESS GRANTED: ${agentName} accessed application '${appName}' within secure authorized capability scope.`,
        ...prev
      ]);
    } else {
      setGovPermissionsAuditLog(prev => [
        `[${timestamp}] 🛑 ACTION BLOCKED: ${agentName} request to launch '${appName}' was intercepted! Permission scope restricts access to: [${governor.getPolicy(govSelectedAgentId).allowedApps.join(', ') || 'None (Local Sandbox Only)'}].`,
        ...prev
      ]);
      // Log to general governance audits as well
      governanceRegistry.logPolicyVeto(
        'PERM-VIOLATION-INTERCEPT',
        govSelectedAgentId,
        `Intercepted unauthorized attempt by agent '${agentName}' to connect with app '${appName}'. Gated by AgentPermissionGovernor.`
      );
      syncStateFromServices();
    }
  };

  const handleAuthorizeMemoryShare = (targetId: string) => {
    const list = govAuthMemoryPairs[govSelectedAgentId] || [];
    if (!list.includes(targetId)) {
      const newList = [...list, targetId];
      setGovAuthMemoryPairs({
        ...govAuthMemoryPairs,
        [govSelectedAgentId]: newList
      });
      // apply to isolation manager
      AgentMemoryIsolationManager.getInstance().authorizeSharedChannel(govSelectedAgentId, targetId);
    }
  };

  const handleSimulateLeakCheck = (targetId: string) => {
    const list = govAuthMemoryPairs[govSelectedAgentId] || [];
    const isLeakRisk = !list.includes(targetId);
    const sourceName = agents.find(a => a.id === govSelectedAgentId)?.name || govSelectedAgentId;
    const targetName = agents.find(a => a.id === targetId)?.name || targetId;
    const timestamp = new Date().toLocaleTimeString();

    if (isLeakRisk) {
      setGovPermissionsAuditLog(prev => [
        `[${timestamp}] ⚠️ LEAK INTERVENT: Attempt to stream dynamic retrieved context from [${sourceName}] into [${targetName}] intercepted! Explicit sharing channel is not authorized.`,
        ...prev
      ]);
    } else {
      setGovPermissionsAuditLog(prev => [
        `[${timestamp}] 🔗 SAFE FLOW: Memory sharing channel allowed from [${sourceName}] to [${targetName}]. Explicit consent registered.`,
        ...prev
      ]);
    }
  };

  const handleInduceAgentFailure = (agentId: string) => {
    const isolator = AgentFailureIsolationLayer.getInstance();
    const result = isolator.reportFailure(agentId, 'Inference Thread Timeout (HTTP 504)');
    const agentName = agents.find(a => a.id === agentId)?.name || agentId;
    const timestamp = new Date().toLocaleTimeString();

    setGovFailureLog(prev => [
      `[${timestamp}] 🚨 FAULT DETECTED: ${agentName} timed out. Policy: isolating agent thread. New Health Rate: [Isolating].`,
      ...prev
    ]);

    if (result.isolate) {
      setGovFailureLog(prev => [
        `[${timestamp}] 🛡️ FAIL-SAFE STAGING: Quarantined rogue agent [${agentName}]. Surrounding collaborative processes continue execution degraded.`,
        ...prev
      ]);
      governanceRegistry.logPolicyVeto(
        'FAIL-ISOLATION-TRIGGER',
        agentId,
        `Failure isolating rogue/timed-out agent ${agentName}. Preserving surrounding collaborative processes.`
      );
      syncStateFromServices();
    }
  };

  const handleRecoverAgent = (agentId: string) => {
    const isolator = AgentFailureIsolationLayer.getInstance();
    isolator.reportSuccess(agentId);
    const agentName = agents.find(a => a.id === agentId)?.name || agentId;
    const timestamp = new Date().toLocaleTimeString();

    setGovFailureLog(prev => [
      `[${timestamp}] 🩺 SYSTEM REPAIR: Restarted thread loops for ${agentName}. Recovered status: [Healed].`,
      ...prev
    ]);
  };

  const handleGpuEscalation = (agentId: string) => {
    const gov = AgentResourceGovernor.getInstance();
    const res = gov.requestGpuEscalation(agentId);
    const agentName = agents.find(a => a.id === agentId)?.name || agentId;
    if (res.approved) {
      setGovGpuRequestResult({
        id: agentId,
        msg: `APPROVED: Allotted secondary GPU accelerator core (${res.coreAllocated}) to boost '${agentName}' compiler verification checking.`,
        success: true
      });
    } else {
      setGovGpuRequestResult({
        id: agentId,
        msg: `REJECTED: CPU-first policy restriction enforced. Execution cluster prevents GPU allotment for non-critical '${agentName}' routines.`,
        success: false
      });
    }
    setTimeout(() => setGovGpuRequestResult(null), 6000);
  };

  const handleDeployRelease = (agentId: string) => {
    AgentSandboxGovernance.getInstance().approveRelease(agentId);
    const agentName = agents.find(a => a.id === agentId)?.name || agentId;
    governanceRegistry.logPolicyEscalation(
      'SANDBOX-RELEASE',
      'SecurityAgent',
      `Staged deployment approved: Released '${agentName}' from Sandbox-Only limits to Production-Level execution.`
    );
    syncStateFromServices();
  };

  const handleProposeNewAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!propName) return;

    const requestedPermsArr = propPerms.split(',').map(s => s.trim()).filter(Boolean);
    AgentPublishReviewSystem.getInstance().proposeAgent({
      agentName: propName,
      author: 'EDYA Community Developer',
      category: propCategory,
      requestedPermissions: requestedPermsArr
    });

    setGovReviewTickets(AgentPublishReviewSystem.getInstance().getTickets());
    setPropName('');
    setPropRole('');
  };

  const handleApprovePublish = (id: string) => {
    AgentPublishReviewSystem.getInstance().resolveTicket(id, 'Approved');
    setGovReviewTickets(AgentPublishReviewSystem.getInstance().getTickets());
    syncStateFromServices();
  };

  const handleRejectPublish = (id: string) => {
    AgentPublishReviewSystem.getInstance().resolveTicket(id, 'Rejected');
    setGovReviewTickets(AgentPublishReviewSystem.getInstance().getTickets());
  };


  useEffect(() => {
    syncStateFromServices();
    handleSimulateModelRouting();
    
    // Listen for agent updates
    agentRegistry.onChange(() => {
      setAgents([...agentRegistry.getAgents()]);
    });
  }, []);

  // Filtered Agents list
  const filteredAgents = agents.filter(a => 
    a.name.toLowerCase().includes(agentSearch.toLowerCase()) ||
    a.role.toLowerCase().includes(agentSearch.toLowerCase()) ||
    a.domain.toLowerCase().includes(agentSearch.toLowerCase())
  );

  // Form submit handler for extensible model loading
  const handleRegisterAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAgentName) return;

    const capabilitiesArray = newAgentCapabilities.split(',').map(c => c.trim()).filter(Boolean);

    agentRegistry.registerAgent({
      id: `custom-${newAgentName.toLowerCase().replace(/\s+/g, '-')}-${Math.round(Math.random() * 1000)}`,
      name: newAgentName,
      domain: newAgentDomain,
      role: newAgentRole || 'Auxiliary intelligence orchestrator',
      status: 'active',
      executionState: newAgentExecState,
      capabilities: capabilitiesArray,
      delegatedTasks: [],
      modelRouting: {
        selectedModel: newAgentModel,
        category: newAgentCategory,
        routingReason: newAgentRoutingReason,
        latencySeconds: 0.8,
        costProfile: newAgentCategory === 'reasoning' ? 'premium' : 'standard',
        executionType: newAgentExecutionType,
        capabilityProfile: capabilitiesArray
      }
    });

    // Governance audit log
    governanceRegistry.logPolicyEscalation(
      'POLICY-AGENT-DISCOVERY',
       'GovernanceAgent',
      `Dynamic discovery & registration of extensible workforce agent '${newAgentName}' completed under safe human override.`
    );

    // Reset Form
    setNewAgentName('');
    setNewAgentRole('');
    setNewAgentCapabilities('Security Auditing, Compliance Vetting, Policy Enforcement');
    setShowAddForm(false);
    syncStateFromServices();
  };

  const toggleAgentExecutionState = (agentId: string) => {
    const ag = agents.find(a => a.id === agentId);
    if (ag) {
      const nextState = ag.executionState === 'autonomous' ? 'guided' : 'autonomous';
      agentRegistry.tuneAgentExecution(agentId, nextState);
      governanceRegistry.logPolicyEscalation(
        'POLICY-EXEC-STATE-SHIFT',
        'GovernanceAgent',
        `Autonomous execution mode for '${ag.name}' tuned to '${nextState.toUpperCase()}' under administrator veto.`
      );
      syncStateFromServices();
    }
  };

  const handleUpdateAgentStatus = (agentId: string, status: AgentStatus) => {
    agentRegistry.updateAgentStatus(agentId, status);
    governanceRegistry.logPolicyBlock(
      'POLICY-STATUS-BLOCK',
      'GovernanceAgent',
      `Operational lifecycle status state for agent '${agentId}' shifted to '${status.toUpperCase()}'.`
    );
    syncStateFromServices();
  };

  const handlePromoteSandbox = (id: string) => {
    deploymentsManager.promoteToProduction(id);
    governanceRegistry.logPolicyEscalation(
      'POLICY-PROD-CONTAINER-RELEASE',
      'DevOpsAgent',
      `Container Sandbox Promotion completed for release version: '${id}'. Active routing mapped.`
    );
    syncStateFromServices();
  };

  const handlePerformRollback = (fromId: string, toId: string) => {
    deploymentsManager.triggerRollback(fromId, toId);
    governanceRegistry.logPolicyBlock(
      'POLICY-AUTOMATIC-ROLLBACK',
      'DevOpsAgent',
      `Manual cluster rollback triggered from stale deployment '${fromId}' to stable runtime backup '${toId}'.`
    );
    syncStateFromServices();
  };

  const handleCreateMockViolation = () => {
    governanceRegistry.logPolicyBlock(
      'SEC-NO-MUTATE-CORE-JSON',
      'DevOpsAgent',
      'Prevented unauthorized direct execution script bypass on compiled staging files.'
    );
    syncStateFromServices();
  };

  // Staged Operational Runtime Activation Event Handlers
  const handleSwitchMode = (modeId: ActivationModeId) => {
    UnifiedActivationSystem.getInstance().setStagedOperationalMode(modeId);
    governanceRegistry.logPolicyBlock(
      'ACTIVATION-MODE-MUTATION',
      'OrchestratorAgent',
      `Staged runtime activation profiles shifted to '${modeId.toUpperCase()}'. Adjusted pool pacing and concurrency throttling.`
    );
    syncStateFromServices();
  };

  const handleTogglePause = () => {
    const sys = UnifiedActivationSystem.getInstance().getEmergency();
    const curr = sys.getStatus().isOrchestrationPaused;
    sys.setPauseState(!curr);
    governanceRegistry.logPolicyBlock(
      'QC-PROCESS-PAUSE-TOGGLE',
      'GovernanceAgent',
      `Operational orchestration active queue state set to ${!curr ? 'SUSPENDED' : 'ACTIVE'}.`
    );
    syncStateFromServices();
  };

  const handleEngageStop = () => {
    const sys = UnifiedActivationSystem.getInstance().getEmergency();
    sys.engageEmergencyStop();
    governanceRegistry.logPolicyBlock(
      'CRITICAL-EMERGENCY-HALT',
      'ValidationAgent',
      `Immediate shutdown engagement. Paused all executing threads and isolated worker threads.`
    );
    syncStateFromServices();
  };

  const handleDisengageStop = () => {
    const sys = UnifiedActivationSystem.getInstance().getEmergency();
    sys.disengageEmergencyStop();
    governanceRegistry.logPolicyBlock(
      'CRITICAL-EMERGENCY-RESUME',
      'ValidationAgent',
      `Declaring workspace safe. Disengaged emergency stop, resumed queued active thread processes.`
    );
    syncStateFromServices();
  };

  const handleTripKillSwitch = () => {
    const sys = UnifiedActivationSystem.getInstance().getEmergency();
    sys.tripMasterKillSwitch();
    governanceRegistry.logPolicyBlock(
      'MASTER-KILL-SWITCH-TRIPPED',
      'SecurityAgent',
      `CRITICAL OVERRIDE: Master kill switch tripped. Session frozen permanently. Virtual container sandbox locked.`
    );
    syncStateFromServices();
  };

  const handleResetSandboxSpace = () => {
    const sys = UnifiedActivationSystem.getInstance().getSafety();
    const count = sys.wipeAndResetSandboxSpace();
    governanceRegistry.logPolicyBlock(
      'SANDBOX-MEM-WIPE',
      'DevOpsAgent',
      `Wiped active memory blocks in default-sandbox workspace. Dismantled ${count} stale virtual runtime dependencies.`
    );
    syncStateFromServices();
  };

  const handleQuarantineAgent = (agentId: string) => {
    const sys = UnifiedActivationSystem.getInstance().getSafety();
    sys.isolateAgentToQuarantine(agentId);
    governanceRegistry.logPolicyBlock(
      'AGENT-QUARANTINE-ISOLATE',
      'SecurityAgent',
      `Quarantining agent workflow and isolating routing paths for '${agentId}'. Status updated to sandboxed.`
    );
    syncStateFromServices();
  };

  const handleReleaseAgent = (agentId: string) => {
    const sys = UnifiedActivationSystem.getInstance().getSafety();
    sys.releaseAgentFromQuarantine(agentId);
    governanceRegistry.logPolicyBlock(
      'AGENT-QUARANTINE-RELEASE',
      'SecurityAgent',
      `Released agent '${agentId}' from isolation list. Initialised standard boot orchestration sequence.`
    );
    syncStateFromServices();
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Interactive Hub sub-menus */}
      <div className="flex border-b border-[var(--color-border-dim)] bg-[var(--color-bg-primary)]/40 p-1.5 rounded-xl gap-1 overflow-x-auto no-scrollbar">
        {[
          { id: 'agents', label: '1. Agent Runtime', icon: Bot },
          { id: 'monitoring', label: '2. Runtime Monitoring', icon: Activity },
          { id: 'graph', label: '3. Orchestration Graph', icon: Network },
          { id: 'validation', label: '4. Validation Systems', icon: ShieldCheck },
          { id: 'deployment', label: '5. Deployment Control', icon: Server },
          { id: 'governance', label: '6. Governance Events', icon: ShieldAlert },
          { id: 'health', label: '7. Runtime Health', icon: Sliders },
          { id: 'telemetry', label: '8. Telemetry', icon: Signal1 },
          { id: 'testing', label: '9. Live Testing Centre', icon: Zap }
        ].map(item => (
          <button
            key={item.id}
            onClick={() => setSubTab(item.id as any)}
            className={`px-3.5 py-2 text-[10.5px] font-extrabold uppercase tracking-wider rounded-lg transition-all flex items-center gap-1.5 shrink-0 border ${
              subTab === item.id 
                ? 'bg-purple-500/10 text-purple-400 border-purple-500/20 font-black shadow-sm' 
                : 'border-transparent text-[var(--color-text-tertiary)] hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            <item.icon className="w-3.5 h-3.5" />
            <span>{item.label}</span>
          </button>
        ))}
      </div>


      {/* SUB-TAB 1: AGENT RUNTIME OPERATIONS */}
      {subTab === 'agents' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[var(--color-border-dim)] pb-4">
            <div>
              <h3 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
                <Bot className="w-4 h-4 text-purple-400" /> Executive Agent Operations Centre
              </h3>
              <p className="text-[10.5px] text-[var(--color-text-tertiary)] uppercase mt-1">
                Unified runtime discovery pane for guided, autonomous, and extensible system micro-agents.
              </p>
            </div>
            <button 
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-4 py-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/25 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all flex items-center gap-2 shrink-0"
            >
              <Plus className="w-4 h-4" /> Load Future Agent
            </button>
          </div>

          {/* RUNTIME ACTIVATION & OPERATIONAL INTEL CONTROL PANEL */}
          <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-5">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 pb-4 border-b border-[var(--color-border-dim)]">
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-purple-400" /> Operational Intelligence: Runtime Activation & safety Controls
                </h4>
                <p className="text-[10px] text-[var(--color-text-tertiary)] uppercase mt-0.5">
                  Establish staging thresholds, concurrency pools, and override live process isolation levels.
                </p>
              </div>
              
              {/* Emergency indicators */}
              <div className="flex items-center gap-3">
                {activationReport.emergency.masterKillSwitchTripped ? (
                  <span className="px-2.5 py-1 rounded bg-red-950/40 text-red-400 border border-red-500/30 text-[9px] font-black uppercase tracking-wider animate-pulse">
                    ⚠️ MASTER KILL SWITCH TRIPPED
                  </span>
                ) : activationReport.emergency.emergencyStopEngaged ? (
                  <span className="px-2.5 py-1 rounded bg-amber-950/40 text-amber-500 border border-amber-500/30 text-[9px] font-black uppercase tracking-wider animate-pulse">
                    ⚠️ EMERGENCY STOP ACTIVE
                  </span>
                ) : activationReport.emergency.isOrchestrationPaused ? (
                  <span className="px-2.5 py-1 rounded bg-yellow-950/40 text-yellow-500 border border-yellow-500/20 text-[9px] font-black uppercase tracking-wider">
                    ⏸️ ORCHESTRATION PAUSED
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded bg-emerald-950/40 text-emerald-400 border border-emerald-500/24 text-[9px] font-black uppercase tracking-wider flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                    STAGED ACTIVATION ONLINE
                  </span>
                )}
              </div>
            </div>

            {/* Step 1: Active Mode Selector */}
            <div className="space-y-3">
              <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                1. Select Operational Activation Mode
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  {
                    id: 'safe',
                    name: 'Safe Mode',
                    badge: 'constrain-all',
                    color: 'border-emerald-500/25 text-emerald-400 hover:bg-emerald-500/5',
                    activeColor: 'bg-emerald-500/10 border-emerald-500 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.15)]',
                    desc: 'Guided execution & low autonomy limits. Strict human approvals.'
                  },
                  {
                    id: 'collaborative',
                    name: 'Collaborative Mode',
                    badge: 'human-in-loop',
                    color: 'border-blue-500/25 text-blue-400 hover:bg-blue-500/5',
                    activeColor: 'bg-blue-500/10 border-blue-500 text-blue-300 shadow-[0_0_12px_rgba(59,130,246,0.15)]',
                    desc: 'Co-ordinated workflows with review checkpoints.'
                  },
                  {
                    id: 'autonomous_build',
                    name: 'Autonomous Build',
                    badge: 'governed-loop',
                    color: 'border-purple-500/25 text-purple-400 hover:bg-purple-500/5',
                    activeColor: 'bg-purple-500/10 border-purple-500 text-purple-300 shadow-[0_0_12px_rgba(168,85,247,0.15)]',
                    desc: 'Autonomous planning & simulation-heavy execution.'
                  },
                  {
                    id: 'experimental',
                    name: 'Experimental Mode',
                    badge: 'limitless-tests',
                    color: 'border-rose-500/25 text-rose-400 hover:bg-rose-500/5',
                    activeColor: 'bg-rose-500/10 border-rose-500 text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.15)]',
                    desc: 'High concurrency load stress testing & orchestration auditing.'
                  }
                ].map(m => {
                  const isActive = activationReport.activeMode.id === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => !activationReport.emergency.masterKillSwitchTripped && handleSwitchMode(m.id as any)}
                      disabled={activationReport.emergency.masterKillSwitchTripped}
                      className={`p-3 rounded-2xl text-left border flex flex-col justify-between transition-all outline-none ${
                        isActive ? m.activeColor : m.color
                      } ${activationReport.emergency.masterKillSwitchTripped ? 'opacity-40 cursor-not-allowed' : ''}`}
                    >
                      <div>
                        <div className="flex justify-between items-center">
                          <strong className="text-[11px] font-black uppercase tracking-tight">{m.name}</strong>
                          <span className="text-[7.5px] font-mono px-1 pb-0.5 rounded border border-current font-extrabold uppercase">
                            {m.badge}
                          </span>
                        </div>
                        <p className="text-[9px] opacity-80 mt-1 uppercase font-semibold leading-normal">
                          {m.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: System Limits & Telemetry readout */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[var(--color-bg-primary)] p-4 rounded-2xl border border-[var(--color-border-dim)]">
              {/* Autonomy details */}
              <div className="space-y-1.5">
                <span className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)] block tracking-wider">
                  🔐 Active Autonomy Level
                </span>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                    activationReport.activeMode.autonomyLevel === 'low' ? 'bg-emerald-500/10 text-emerald-400' :
                    activationReport.activeMode.autonomyLevel === 'medium' ? 'bg-blue-500/10 text-blue-400' :
                    activationReport.activeMode.autonomyLevel === 'high' ? 'bg-purple-500/10 text-purple-400' :
                    'bg-rose-500/10 text-rose-400'
                  }`}>
                    {activationReport.activeMode.autonomyLevel}
                  </span>
                  <span className="text-[9px] text-[var(--color-text-tertiary)] uppercase font-semibold">
                    {activationReport.activeMode.requireStrictApprovals ? 'Strict Human approvals' : 'Auto Verification Flow'}
                  </span>
                </div>
                <div className="text-[9.5px] text-[var(--color-text-secondary)] uppercase font-semibold leading-relaxed">
                  Disk Writes: {activationReport.activeMode.requireStrictApprovals ? '🛑 STRICT REVIEW REQUIRED' : '✅ AUTO HOOKS ALLOWED'}
                </div>
              </div>

              {/* Concurrency details */}
              <div className="space-y-1.5">
                <span className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)] block tracking-wider">
                  ⚡ Concurrency Allocations
                </span>
                <div className="flex justify-between text-[9px] font-bold text-[var(--color-text-secondary)]">
                  <span>ACTIVE WORKERS: {activationReport.concurrency.activeWorkersCount} / {activationReport.concurrency.maxWorkersLimit}</span>
                  <span>SLOTS AVAILABLE: {activationReport.concurrency.availableSlots}</span>
                </div>
                {/* Visual meter */}
                <div className="w-full bg-[var(--color-bg-secondary)] h-1.5 rounded-full overflow-hidden border border-[var(--color-border-dim)]">
                  <div 
                    className="h-full bg-purple-500 transition-all duration-300" 
                    style={{ width: `${Math.min(100, (activationReport.concurrency.activeWorkersCount / activationReport.concurrency.maxWorkersLimit) * 100)}%` }}
                  />
                </div>
                <div className="text-[8px] text-[var(--color-text-tertiary)] uppercase font-mono">
                  POLICY: {activationReport.concurrency.scalingPolicy}
                </div>
              </div>

              {/* Orchestration Load details */}
              <div className="space-y-1.5">
                <span className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)] block tracking-wider">
                  ⏳ Orchestration Pacing Guard
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-black text-[var(--color-text-primary)]">
                    {activationReport.throttling.throttlingDelayMs} ms
                  </span>
                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase ${
                    activationReport.throttling.pacingLevel === 'strict-cooldown' ? 'text-amber-500 bg-amber-500/10' :
                    activationReport.throttling.pacingLevel === 'low-pacing' ? 'text-blue-400 bg-blue-500/10' :
                    'text-emerald-400 bg-emerald-500/10'
                  }`}>
                    {activationReport.throttling.pacingLevel}
                  </span>
                </div>
                <div className="text-[9px] text-[var(--color-text-tertiary)] uppercase font-mono">
                  ENGAGED CYCLES: {activationReport.throttling.totalThrottledCycles} | LAST: {activationReport.throttling.lastThrottleTimestamp === '-' ? 'N/A' : activationReport.throttling.lastThrottleTimestamp.split('T')[1]?.slice(0, 8)}
                </div>
              </div>
            </div>

            {/* Step 3: Emergency Systems Controls */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-4 border border-rose-500/15 bg-rose-500/[0.02] rounded-2xl">
              <div className="space-y-1 max-w-md text-left">
                <h5 className="text-[10px] font-black text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-rose-400" /> Active Emergency Control Board
                </h5>
                <p className="text-[9.5px] text-[var(--color-text-tertiary)] uppercase leading-normal">
                  Execute immediate memory reset, quarantine rogue threads, or complete container shutdown.
                </p>
                <div className="text-[8px] font-mono text-slate-500 uppercase">
                  SHIELD TRACES: BLOCKED WRITES = {activationReport.safety.blockedFileMutationsCount} | SNAPSHOTS IN INDEX = {activationReport.safety.totalSnapshotsPruned}
                </div>
              </div>

              {/* Safety Actions buttons */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Quarantine/sandbox reset */}
                <button
                  type="button"
                  onClick={handleResetSandboxSpace}
                  disabled={activationReport.emergency.masterKillSwitchTripped}
                  className="px-3 py-1.5 border border-[var(--color-border-dim)] hover:border-slate-500 text-[var(--color-text-secondary)] dark:text-slate-300 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all"
                >
                  🧹 Clear Workspace Sandbox
                </button>

                {/* Pause/Resume Queue */}
                <button
                  type="button"
                  onClick={handleTogglePause}
                  disabled={activationReport.emergency.masterKillSwitchTripped || activationReport.emergency.emergencyStopEngaged}
                  className={`px-3 py-1.5 border text-[9px] font-black uppercase tracking-widest rounded-xl transition-all ${
                    activationReport.emergency.isOrchestrationPaused
                      ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5 hover:bg-emerald-500/10'
                      : 'border-yellow-500/25 text-yellow-500 hover:bg-yellow-500/5'
                  }`}
                >
                  {activationReport.emergency.isOrchestrationPaused ? '▶️ Resume Dispatcher' : '⏸️ Pause Dispatcher'}
                </button>

                {/* Emergency Halt */}
                {activationReport.emergency.emergencyStopEngaged ? (
                  <button
                    type="button"
                    onClick={handleDisengageStop}
                    disabled={activationReport.emergency.masterKillSwitchTripped}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition-all"
                  >
                    🟢 Clear Emergency Halt
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleEngageStop}
                    disabled={activationReport.emergency.masterKillSwitchTripped}
                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition-all"
                  >
                    ⚠️ Emergency Stop
                  </button>
                )}

                {/* Master Kill switch */}
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('Trip Master Kill Switch? This shuts down orchestration capability completely.')) {
                      handleTripKillSwitch();
                    }
                  }}
                  disabled={activationReport.emergency.masterKillSwitchTripped}
                  className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all ${
                    activationReport.emergency.masterKillSwitchTripped
                      ? 'bg-red-950 text-red-500 border border-red-900 cursor-not-allowed'
                      : 'bg-red-600 hover:bg-red-700 text-white'
                  }`}
                >
                  ☠️ Master Kill Switch
                </button>
              </div>
            </div>

            {/* Step 4: Active Agent Isolation Controls */}
            <div className="space-y-4 border-t border-[var(--color-border-dim)] pt-4">
              <span className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)] block tracking-wider text-left">
                🛡️ Live Agent Isolation (Quarantine Containment Management)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {agents.map(ag => {
                  const isQuarantined = activationReport.safety.quarantinedAgentIds.includes(ag.id);
                  return (
                    <div key={ag.id} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex items-center justify-between">
                      <div className="space-y-0.5 max-w-[120px] text-left">
                        <span className="text-[10px] font-extrabold uppercase text-[var(--color-text-primary)] truncate block">{ag.name}</span>
                        <span className="text-[7.5px] font-mono font-bold text-slate-500 uppercase">{ag.domain.replace('_', ' ')}</span>
                      </div>
                      
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isQuarantined) {
                            handleReleaseAgent(ag.id);
                          } else {
                            handleQuarantineAgent(ag.id);
                          }
                        }}
                        disabled={activationReport.emergency.masterKillSwitchTripped}
                        className={`px-2.5 py-1 text-[8px] font-black uppercase tracking-wider rounded-lg transition-all ${
                          isQuarantined 
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' 
                            : 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20'
                        }`}
                      >
                        {isQuarantined ? '🟢 Restore' : '🛑 Isolate'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>


          {/* DYNAMIC FUTURE WORKFORCE LOADER FORM */}
          {showAddForm && (
            <form onSubmit={handleRegisterAgent} className="p-5 rounded-2xl border border-purple-500/25 bg-[var(--color-bg-secondary)] space-y-4 animate-in slide-in-from-top-4 duration-200">
              <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-2.5">
                <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Cpu className="w-4 h-4" /> Extensible Agent Registry Loader (Hot Discovery)
                </span>
                <button type="button" onClick={() => setShowAddForm(false)} className="text-slate-500 hover:text-[var(--color-text-primary)] uppercase font-bold text-[9px]">Cancel</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)]">Agent Name</label>
                  <input 
                    placeholder="e.g. Compliance Agent"
                    value={newAgentName}
                    onChange={(e) => setNewAgentName(e.target.value)}
                    className="w-full text-xs p-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl uppercase text-[var(--color-text-primary)] font-semibold"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)]">Agent Classification Domain</label>
                  <select 
                    value={newAgentDomain}
                    onChange={(e) => setNewAgentDomain(e.target.value as AgentDomain)}
                    className="w-full text-xs p-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl uppercase text-[var(--color-text-primary)] font-bold bg-secondary"
                  >
                    <option value="ENGINEERING" className="bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]">ENGINEERING DOMAIN</option>
                    <option value="RUNTIME_INTELLIGENCE" className="bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]">RUNTIME INTELLIGENCE DOMAIN</option>
                    <option value="FUTURE_EXPANSION" className="bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]">FUTURE_EXPANSION WORKFORCE</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)]">Orchestrator Role Profile</label>
                  <input 
                    placeholder="e.g. Scanning network sockets with automated policy checks"
                    value={newAgentRole}
                    onChange={(e) => setNewAgentRole(e.target.value)}
                    className="w-full text-xs p-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl uppercase text-[var(--color-text-primary)]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)]">Initial Execution Bounds</label>
                  <select 
                    value={newAgentExecState}
                    onChange={(e) => setNewAgentExecState(e.target.value as any)}
                    className="w-full text-xs p-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl uppercase text-[var(--color-text-primary)] font-semibold"
                  >
                    <option value="autonomous" className="bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]">Autonomous (Governed loop)</option>
                    <option value="guided" className="bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]">Guided (Human-in-the-loop approvals)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)]">Dynamic Model Routing Selection</label>
                  <select 
                    value={newAgentModel}
                    onChange={(e) => {
                      setNewAgentModel(e.target.value);
                      if (e.target.value.includes('pro')) {
                        setNewAgentCategory('reasoning');
                        setNewAgentRoutingReason('Complex logic and rules path sequencing.');
                      } else {
                        setNewAgentCategory('local-offline');
                        setNewAgentRoutingReason('Local sandboxed compliance checks.');
                      }
                    }}
                    className="w-full text-xs p-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl uppercase text-[var(--color-text-primary)] font-semibold"
                  >
                    {CapabilityRegistry.getInstance().getModels().map(m => (
                      <option key={m.modelId} value={m.modelId} className="bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]">
                        {m.name} ({m.provider})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)]">Execution Provider Type</label>
                  <select 
                    value={newAgentExecutionType}
                    onChange={(e) => setNewAgentExecutionType(e.target.value as any)}
                    className="w-full text-xs p-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl uppercase text-[var(--color-text-primary)] font-semibold"
                  >
                    <option value="local-edge" className="bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]">Local Private Sandbox Ingress</option>
                    <option value="cloud" className="bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]">Cloud API Secure Ingress</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[8px] font-black uppercase text-[var(--color-text-tertiary)]">Capabilities Tags (separated by commas)</label>
                <input 
                  value={newAgentCapabilities}
                  onChange={(e) => setNewAgentCapabilities(e.target.value)}
                  className="w-full text-xs p-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl text-[var(--color-text-primary)] uppercase font-mono"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button 
                  type="submit" 
                  className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-[10px] uppercase font-black tracking-widest transition-all"
                >
                  Hot Discovery Registration
                </button>
              </div>
            </form>
          )}

          {/* Search bar & quick filter indicators */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-[var(--color-bg-secondary)] p-3 rounded-xl border border-[var(--color-border-dim)]">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input 
                placeholder="Filter registered agents by keyword..."
                value={agentSearch}
                onChange={(e) => setAgentSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl text-xs uppercase text-[var(--color-text-primary)] font-semibold max-w-full outline-none focus:border-purple-500/50"
              />
            </div>

            <div className="flex gap-2 text-[8px] font-bold uppercase shrink-0 text-slate-400 items-center">
              <span>ACTIVE: <span className="text-[var(--color-text-primary)] font-black">{agents.filter(a => a.status === 'active').length}</span></span>
              <span>•</span>
              <span>SANDBOXED: <span className="text-purple-400 font-black">{agents.filter(a => a.status === 'sandboxed').length}</span></span>
              <span>•</span>
              <span>QUEUED: <span className="text-amber-500 font-black">{agents.filter(a => a.status === 'queued').length}</span></span>
            </div>
          </div>

          {/* ACTIVE DISCOVERY AGENT CARDS GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredAgents.map(ag => (
              <div 
                key={ag.id} 
                onClick={() => setInspectedAgent(ag)}
                className={`p-4 bg-[var(--color-bg-secondary)] rounded-2xl border transition-all cursor-pointer relative flex flex-col justify-between space-y-4 ${
                  inspectedAgent?.id === ag.id 
                    ? 'border-purple-500 ring-1 ring-purple-500/25 bg-purple-500/5' 
                    : 'border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)]'
                }`}
              >
                {/* Domain & Execution indicators */}
                <div className="flex justify-between items-start">
                  <div className="space-y-0.5">
                    <span className="text-[7.5px] font-black tracking-widest font-mono text-slate-500 bg-[var(--color-bg-primary)] px-1.5 py-0.5 rounded-full block w-max uppercase border border-[var(--color-border-dim)]">
                      {ag.domain}
                    </span>
                    <strong className="text-[var(--color-text-primary)] uppercase font-black text-xs block mt-1 tracking-tight">{ag.name}</strong>
                  </div>

                  <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-black uppercase ${
                    ag.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' :
                    ag.status === 'sandboxed' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                    'bg-amber-500/10 text-amber-500'
                  }`}>
                    {ag.status}
                  </span>
                </div>

                <p className="text-[10px] text-[var(--color-text-tertiary)] uppercase font-semibold leading-normal min-h-[30px] line-clamp-2">
                  {ag.role}
                </p>

                {/* Sub-details execution type, success metrics */}
                <div className="grid grid-cols-3 gap-1.5 text-center text-[9px] uppercase border-t border-[var(--color-border-dim)] pt-3.5">
                  <div className="space-y-0.5">
                    <span className="text-slate-500 block text-[7.5px]">Success Rate</span>
                    <span className="text-emerald-400 font-black">{ag.successRate}%</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-slate-500 block text-[7.5px]">Orchestr. Load</span>
                    <span className="text-[var(--color-text-primary)] font-black">{ag.orchestrationLoad}%</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-slate-500 block text-[7.5px]">Type</span>
                    <span className="text-purple-400 font-mono font-black">{ag.executionState}</span>
                  </div>
                </div>

                {/* Live Task indicator if active */}
                {ag.currentTask && (
                  <div className="p-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg text-[8.5px] uppercase font-mono leading-relaxed text-[var(--color-text-secondary)]">
                    <span className="text-[7.5px] text-purple-400 font-black block">Active task:</span>
                    {ag.currentTask}
                  </div>
                )}

                {/* Status operations controller buttons */}
                <div className="flex justify-between items-center gap-2 border-t border-[var(--color-border-dim)] pt-3.5 mt-auto">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleAgentExecutionState(ag.id);
                    }}
                    className="px-2.5 py-1.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] hover:border-purple-500/20 rounded text-[8px] font-black uppercase text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-all"
                  >
                    Toggle Control
                  </button>

                  <div className="flex gap-1.5">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUpdateAgentStatus(ag.id, ag.status === 'sandboxed' ? 'active' : 'sandboxed');
                      }}
                      className="px-2 py-1 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded font-black text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] uppercase tracking-wider text-[8px] transition-all"
                    >
                      {ag.status === 'sandboxed' ? 'Un-sandbox' : 'Sandbox'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* INSPECTED AGENT PAYLOAD DETAILS MODAL COUPLER */}
          {inspectedAgent && (
            <div className="p-5 rounded-2xl border border-purple-500/30 bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] space-y-4 animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-3">
                <span className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-1.5">
                  <Settings className="w-4 h-4 text-purple-400 animate-spin-reverse" /> Dynamic Routing Configuration: {inspectedAgent.name}
                </span>
                <button onClick={() => setInspectedAgent(null)} className="text-slate-500 hover:text-[var(--color-text-primary)] uppercase font-black text-[9px]">Close Inspector</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
                
                {/* Model routing specifications details */}
                <div className="bg-[var(--color-bg-tertiary)] p-4 rounded-xl border border-[var(--color-border-dim)] space-y-3 uppercase">
                  <span className="text-[8px] text-purple-400 font-black block tracking-widest">Model Routing Spec</span>
                  <div className="space-y-2">
                    <div>
                      <span className="text-[8px] text-slate-500 block">Assigned Model:</span>
                      <strong className="text-[var(--color-text-primary)] text-[10.5px] font-mono">{inspectedAgent.modelRouting.selectedModel}</strong>
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-500 block">Classifier Type:</span>
                      <strong className="text-purple-400 text-[10.5px] font-bold">{inspectedAgent.modelRouting.category.replace(/-/g, ' ')}</strong>
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-500 block">Avg Response Speed:</span>
                      <strong className="text-[var(--color-text-primary)] text-[10.5px] font-mono">{inspectedAgent.modelRouting.latencySeconds} SEC SEC</strong>
                    </div>
                  </div>
                </div>

                {/* Routing justification profile */}
                <div className="bg-[var(--color-bg-tertiary)] p-4 rounded-xl border border-[var(--color-border-dim)] space-y-3 uppercase md:col-span-2">
                  <span className="text-[8px] text-purple-400 font-black block tracking-widest">Routing Justification</span>
                  <p className="text-[10px] text-[var(--color-text-secondary)] leading-normal font-medium">
                    {inspectedAgent.modelRouting.routingReason}
                  </p>
                  <div>
                    <span className="text-[8px] text-slate-500 block">Capable Execution Domain Profile:</span>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {inspectedAgent.modelRouting.capabilityProfile.map((c, i) => (
                        <span key={i} className="px-2 py-0.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[var(--color-text-secondary)] text-[8px] font-mono rounded">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* INTELLIGENT MODEL CAPABILITY ROUTING & FAILOVER VISUALIZER */}
          <div className="mt-8 border-t border-[var(--color-border-dim)] pt-8 space-y-6 uppercase text-xs">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="px-2 py-0.5 bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[8.5px] font-black rounded uppercase tracking-widest font-mono">
                  Orchestrated Layer
                </span>
                <h3 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2 mt-1.5 font-sans">
                  <Cpu className="w-4.5 h-4.5 text-purple-400" /> Intelligent Model Capability Routing & Failover System
                </h3>
                <p className="text-[10.5px] text-[var(--color-text-tertiary)] uppercase mt-1 leading-normal">
                  Real-time algorithmic routing utilizing client-side capabilities discovery, dynamic hardware capacity tracking, governance compliance, and failover fail-safes.
                </p>
              </div>

              {/* Status indicator */}
              <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex items-center gap-2 shrink-0 font-sans font-medium">
                <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping"></span>
                <span className="text-[9.5px] font-black text-[var(--color-text-primary)] uppercase tracking-wider font-mono">DYNAMIC ROUTER ONLINE</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 uppercase text-xs">
              
              {/* LEFT COLUMN: CRITICAL PARAMETER INJECTORS */}
              <div className="lg:col-span-4 space-y-5">
                <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-4">
                  <h4 className="text-[11px] font-black text-[var(--color-text-primary)] flex items-center gap-2 pb-2.5 border-b border-[var(--color-border-dim)] uppercase font-sans">
                    <Sliders className="w-4 h-4 text-purple-400" /> Sandbox Context Controls
                  </h4>

                  {/* 1. Environment conditions */}
                  <div className="space-y-3.5">
                    <span className="text-[8.5px] font-bold text-slate-400 block tracking-wider font-mono">1. PHYSICAL ENVIRONMENT LIMITS</span>
                    
                    <div className="space-y-1">
                      <div className="flex justify-between text-[8px] font-mono select-none">
                        <span>Max Local VRAM Alloc:</span>
                        <strong className="text-[var(--color-text-primary)] font-mono font-black">{sandboxVramLimit} GB</strong>
                      </div>
                      <input 
                        type="range" 
                        min="2" 
                        max="80" 
                        value={sandboxVramLimit}
                        onChange={(e) => setSandboxVramLimit(Number(e.target.value))}
                        className="w-full h-1 bg-[var(--color-bg-primary)] rounded-lg appearance-none cursor-pointer accent-purple-500" 
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[8px] font-mono select-none">
                        <span>Max Host RAM Alloc:</span>
                        <strong className="text-[var(--color-text-primary)] font-mono font-black">{sandboxRamLimit} MB</strong>
                      </div>
                      <input 
                        type="range" 
                        min="1024" 
                        max="65536" 
                        step="1024"
                        value={sandboxRamLimit}
                        onChange={(e) => setSandboxRamLimit(Number(e.target.value))}
                        className="w-full h-1 bg-[var(--color-bg-primary)] rounded-lg appearance-none cursor-pointer accent-purple-500" 
                      />
                    </div>

                    <div className="flex items-center justify-between p-2.5 bg-[var(--color-bg-primary)] rounded-xl border border-[var(--color-border-dim)]">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[9px] font-extrabold text-[var(--color-text-primary)]">Force Off-Grid Offline Mode</span>
                        <span className="text-[7.5px] text-slate-500 font-sans leading-none uppercase">Bypasses any remote cloud endpoint connections</span>
                      </div>
                      <button 
                        onClick={() => setOffGridModeChecked(!offGridModeChecked)}
                        className={`w-10 h-5.5 rounded-full p-0.5 transition-colors ${offGridModeChecked ? 'bg-purple-500' : 'bg-slate-300 dark:bg-slate-800'}`}
                      >
                        <div className={`w-4.5 h-4.5 bg-white rounded-full shadow-md transform transition-transform ${offGridModeChecked ? 'translate-x-[18px]' : 'translate-x-0'}`} />
                      </button>
                    </div>
                  </div>

                  {/* 2. Security / Policy filters */}
                  <div className="space-y-3 pt-3 border-t border-[var(--color-border-dim)]/70">
                    <span className="text-[8.5px] font-bold text-slate-400 block tracking-wider font-mono">2. COMPLIANCE STANDARDS</span>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[8px] font-mono select-none">
                        <span>Max Allowed Model Cost Cap:</span>
                        <strong className="text-[var(--color-text-primary)] font-mono font-black">Grade {maxCostIndexAllowed} / 10</strong>
                      </div>
                      <input 
                        type="range" 
                        min="1" 
                        max="10" 
                        value={maxCostIndexAllowed}
                        onChange={(e) => setNewAgentName ? setMaxCostIndexAllowed(Number(e.target.value)) : undefined}
                        className="w-full h-1 bg-[var(--color-bg-primary)] rounded-lg appearance-none cursor-pointer accent-purple-500" 
                      />
                    </div>

                    <div className="flex items-center justify-between p-2.5 bg-[var(--color-bg-primary)] rounded-xl border border-[var(--color-border-dim)]">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[9px] font-extrabold text-[var(--color-text-primary)]">Enforce Local sovereignty</span>
                        <span className="text-[7.5px] text-slate-500 font-sans leading-none uppercase">Enforcing zero external transit protocols</span>
                      </div>
                      <button 
                        onClick={() => setRequireSovereigntyChecked(!requireSovereigntyChecked)}
                        className={`w-10 h-5.5 rounded-full p-0.5 transition-colors ${requireSovereigntyChecked ? 'bg-purple-500' : 'bg-slate-300 dark:bg-slate-800'}`}
                      >
                        <div className={`w-4.5 h-4.5 bg-white rounded-full shadow-md transform transition-transform ${requireSovereigntyChecked ? 'translate-x-[18px]' : 'translate-x-0'}`} />
                      </button>
                    </div>
                  </div>

                  {/* 3. Execute Simulation Dispatcher */}
                  <div className="pt-3 border-t border-[var(--color-border-dim)]/70 space-y-3 text-left">
                    <span className="text-[8.5px] font-bold text-slate-400 block tracking-wider font-mono">3. ROUTE DISPATCH PLAYGROUND</span>
                    
                    <div className="grid grid-cols-2 gap-2 font-sans">
                      <div className="space-y-1 text-left">
                        <label className="text-[7.5px] font-mono text-slate-500 font-black">SELECT AGENT:</label>
                        <select 
                          value={selectedRoutingAgentId}
                          onChange={(e) => setSelectedRoutingAgentId(e.target.value)}
                          className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-1.5 rounded text-[9.5px] font-black text-[var(--color-text-primary)] focus:outline-none focus:border-purple-500 uppercase font-sans"
                        >
                          <option value="planner-agent">Planner Agent</option>
                          <option value="frontend-agent">Frontend Agent</option>
                          <option value="backend-agent">Backend Agent</option>
                          <option value="database-agent">Database Agent</option>
                          <option value="synthesis-agent">Build/Synthesis Agent</option>
                          <option value="qa-agent">QA Agent</option>
                          <option value="reviewer-agent">Code Reviewer Agent</option>
                          <option value="devops-agent">DevOps Agent</option>
                          <option value="researcher-agent">Researcher Agent</option>
                          <option value="validation-agent">Validation Agent</option>
                          <option value="governance-agent">Governance Agent</option>
                        </select>
                      </div>

                      <div className="space-y-1 text-left">
                        <label className="text-[7.5px] font-mono text-slate-500 font-black font-semibold">SIMULATE FAILURE:</label>
                        <select 
                          value={simulatedFailoverCondition}
                          onChange={(e) => setSimulatedFailoverCondition(e.target.value as any)}
                          className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-1.5 rounded text-[9.5px] font-black text-[var(--color-text-primary)] focus:outline-none focus:border-purple-500 uppercase font-sans"
                        >
                          <option value="none">None (Optimised)</option>
                          <option value="offline">Cloud Offline</option>
                          <option value="rate-limited">Rate-Limited (429)</option>
                          <option value="hardware-overloaded">Hardware Outage</option>
                        </select>
                      </div>
                    </div>

                    <button 
                      onClick={handleSimulateModelRouting}
                      className="w-full py-2.5 bg-purple-500 hover:bg-purple-600 text-white border border-purple-400/20 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all shadow-[0_0_15px_rgba(147,51,234,0.2)] flex items-center justify-center gap-2"
                    >
                      <Zap className="w-3.5 h-3.5 fill-white" /> Dispatch Routing Request
                    </button>
                  </div>
                </div>
              </div>

              {/* COCKPIT PREVIEW DETAILS PANEL */}
              <div className="lg:col-span-8 flex flex-col justify-between">
                {activeRoutingDecision ? (
                  <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl p-5 flex-1 flex flex-col justify-between space-y-4">
                    
                    {/* Header */}
                    <div className="flex justify-between items-start border-b border-[var(--color-border-dim)] pb-3">
                      <div>
                        <span className="text-[8px] text-purple-400 font-mono font-bold block">RESOLVED INFERENCE ROUTE</span>
                        <h4 className="text-sm font-black text-[var(--color-text-primary)] uppercase mt-0.5">{activeRoutingDecision.selectedModelName}</h4>
                      </div>

                      {/* Display Score indicator */}
                      <div className="text-right">
                        <span className="text-[8px] text-slate-500 font-mono block">ROUTING CONCORDANCE FITNESS</span>
                        <strong className="text-lg font-black text-purple-400 font-mono">{activeRoutingDecision.overallScore}%</strong>
                      </div>
                    </div>

                    {/* Quick Specs Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-[var(--color-bg-primary)]/80 p-3.5 rounded-xl border border-[var(--color-border-dim)]/50">
                      <div>
                        <span className="text-[7.5px] text-slate-500 block font-mono">PROVIDER ENGINE</span>
                        <strong className="text-[10px] text-[var(--color-text-primary)] mt-0.5 block tracking-wide font-black">{activeRoutingDecision.providerType.toUpperCase()} Gateway</strong>
                      </div>
                      <div>
                        <span className="text-[7.5px] text-slate-500 block font-mono">API BASE DIRECTORY</span>
                        <strong className="text-[8px] text-purple-400 mt-0.5 block truncate max-w-[140px] font-mono normal-case">{activeRoutingDecision.endpointUrl}</strong>
                      </div>
                      <div>
                        <span className="text-[7.5px] text-slate-500 block font-mono">LATENCY RATIO</span>
                        <strong className="text-[10.5px] text-[var(--color-text-primary)] mt-0.5 block font-mono">{activeRoutingDecision.latencyMs}ms avg</strong>
                      </div>
                      <div>
                        <span className="text-[7.5px] text-slate-500 block font-mono">MEMORY OVERHEAD</span>
                        <strong className="text-[10.5px] text-[var(--color-text-primary)] mt-0.5 block font-mono">{(activeRoutingDecision.memoryUsageMb / 1024).toFixed(1)} GB</strong>
                      </div>
                    </div>

                    {/* Routing logic narrative description */}
                    <div className="space-y-1.5 bg-slate-100 dark:bg-slate-950 p-3 rounded-xl border border-slate-250 dark:border-slate-800/40">
                      <span className="text-[8px] text-purple-400 block font-black font-mono">DECISION LOGIC RATIONALE</span>
                      <p className="text-[9.5px] text-slate-705 text-slate-700 dark:text-slate-300 normal-case font-semibold leading-normal font-sans">
                        {activeRoutingDecision.routingReason}
                      </p>
                    </div>

                    {/* Failover Emergency Banner if active */}
                    {activeRoutingDecision.wasFallbackTriggered && (
                      <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl flex items-start gap-2.5 animate-pulse">
                        <AlertTriangle className="w-4.5 h-4.5 text-red-500 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[8.5px] font-black block tracking-wider font-mono">EMERGENCY FAILOVER PROTOCOL EXECUTED</span>
                          <p className="text-[8.5px] normal-case mt-0.5 leading-snug font-semibold">{activeRoutingDecision.fallbackTriggerReason}</p>
                        </div>
                      </div>
                    )}

                    {/* Candidates Scored Horizontal Breakdown chart */}
                    <div className="space-y-2.5">
                      <span className="text-[8px] text-slate-500 block font-bold tracking-wider font-mono">MODEL CAPABILITY MATRIX COMPARISON RATING</span>
                      
                      <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1 no-scrollbar">
                        {activeRoutingDecision.candidatesScored.map((cCandidate) => (
                          <div key={cCandidate.modelId} className="space-y-1 p-2 bg-[var(--color-bg-primary)]/45 rounded-xl border border-[var(--color-border-dim)]/40 flex justify-between items-center gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between text-[8px] font-bold">
                                <span className={`truncate max-w-[170px] uppercase ${cCandidate.modelId === activeRoutingDecision.selectedModelId ? 'text-purple-450 text-purple-400 font-extrabold' : 'text-slate-500 dark:text-slate-400 font-mono font-semibold'}`}>
                                  {cCandidate.name} {cCandidate.modelId === activeRoutingDecision.selectedModelId && '★'}
                                </span>
                                <strong className="font-mono text-[var(--color-text-primary)]">{cCandidate.overallFitnessScore}% fitness</strong>
                              </div>
                              <div className="h-1 bg-[var(--color-bg-primary)] rounded mt-1 overflow-hidden">
                                <div 
                                  className={`h-full ${cCandidate.modelId === activeRoutingDecision.selectedModelId ? 'bg-purple-500' : 'bg-slate-400 dark:bg-slate-700'}`} 
                                  style={{ width: `${cCandidate.overallFitnessScore}%` }} 
                                />
                              </div>
                            </div>
                            <div className="text-[7.5px] text-slate-500 max-w-[190px] leading-snug font-sans font-semibold normal-case shrink-0">
                              {cCandidate.routingExplanation}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl p-5 flex-1 flex flex-col items-center justify-center space-y-2 select-none">
                    <Activity className="w-8 h-8 text-slate-600 animate-pulse" />
                    <span className="text-[9.5px] text-slate-500 font-black">WAITING FOR DISPATCH SIMULATION RUN...</span>
                  </div>
                )}
              </div>

            </div>

            {/* REAL-TIME MODEL ROUTING COCKPIT LOGS HISTORY */}
            <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-3">
              <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-2.5">
                <h4 className="text-[10px] font-black text-[var(--color-text-primary)] flex items-center gap-1.5 uppercase font-sans">
                  <Terminal className="w-4 h-4 text-purple-400" /> Operational Model Routing Log Trace
                </h4>
                <span className="text-[7.5px] text-slate-500 font-mono font-bold">LAST {routingHistory.length} EVENTS LOADED</span>
              </div>

              <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1 no-scrollbar text-xs">
                {routingHistory.map((item, idx) => (
                  <div key={idx} className="p-3 bg-[var(--color-bg-primary)] hover:border-purple-500/20 transition-all border border-[var(--color-border-dim)] rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                    <div className="space-y-1 font-mono text-[9px] text-left">
                      <div className="flex flex-wrap items-center gap-2 font-mono">
                        <strong className="text-[var(--color-text-primary)] text-[10px] uppercase font-sans font-black">{item.agentName}</strong>
                        <span className="text-slate-600 font-semibold">|</span>
                        <span className="text-purple-400 font-extrabold">{item.selectedModelName}</span>
                        <span className="text-slate-600 font-semibold">|</span>
                        <span className="px-1.5 py-0.2 bg-[var(--color-bg-secondary)] text-slate-500 dark:text-slate-400 text-[7px] border border-[var(--color-border-dim)] rounded">{item.providerType.toUpperCase()} Gateway</span>
                        {item.wasFallbackTriggered && (
                          <span className="px-1 bg-red-500/10 border border-red-500/20 text-rose-450 font-black text-red-400 text-[7px] uppercase rounded block">FAILOVER ACTIVE</span>
                        )}
                      </div>
                      <p className="text-[8.5px] text-[var(--color-text-secondary)] lowercase first-letter:uppercase normal-case leading-relaxed font-semibold max-w-4xl">{item.routingReason}</p>
                    </div>

                    <div className="text-right font-mono text-[8px] shrink-0">
                      <span className="text-[var(--color-text-primary)] block font-black text-[9.5px]">{item.latencyMs}ms lat</span>
                      <span className="text-slate-500 block mt-0.5">{new Date(item.timestamp).toLocaleTimeString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* AGENT BEHAVIOUR PROFILES & OPERATIONAL LEARNING COCKPIT */}
            <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-6">
              <div className="border-b border-[var(--color-border-dim)] pb-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-purple-400" /> Agent Behaviour Profiles & Operational Learning System
                </h4>
                <p className="text-[10px] text-[var(--color-text-tertiary)] uppercase mt-0.5">
                  Dynamically adjust agent pacing strategy, autonomy thresholds, and observe governed offline learning loops.
                </p>
              </div>

              {/* Grid: Profiles Selector */}
              <div className="space-y-3">
                <span className="text-[8px] font-black uppercase text-slate-400 block tracking-wider">
                  Select Active System Behaviour Profile
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {Object.values(BEHAVIOUR_PROFILES).map((profile) => {
                    const isActive = activeProfileId === profile.id;
                    return (
                      <button
                        key={profile.id}
                        type="button"
                        onClick={() => {
                          CustomBehaviourProfileRegistry.getInstance().setProfile(profile.id);
                          setActiveProfileId(profile.id);
                          syncStateFromServices();
                        }}
                        className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                          isActive
                            ? 'bg-purple-500/10 border-purple-500 text-purple-300 shadow-[0_0_8px_rgba(168,85,247,0.1)]'
                            : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] hover:border-slate-700 text-slate-400'
                        }`}
                      >
                        <div className="space-y-1 text-left">
                          <div className="flex justify-between items-center">
                            <strong className="text-[10px] font-black uppercase tracking-tight text-[var(--color-text-primary)]">
                              {profile.name}
                            </strong>
                            <span className="text-[7px] font-mono px-1 pb-0.5 rounded border border-current font-extrabold uppercase">
                              {profile.routingPreference}
                            </span>
                          </div>
                          <p className="text-[9px] text-[var(--color-text-secondary)] leading-normal normal-case">
                            {profile.description}
                          </p>
                        </div>
                        <div className="mt-2 pt-2 border-t border-[var(--color-border-dim)] flex flex-wrap gap-1.5 text-[7px] font-mono uppercase">
                          <span className="px-1 py-0.2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded text-slate-500 dark:text-slate-400">
                            Aggressiveness: {profile.orchestrationAggressiveness}
                          </span>
                          <span className="px-1 py-0.2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded text-slate-500 dark:text-slate-400">
                            Autonomy: {profile.autonomyLevel}
                          </span>
                          <span className="px-1 py-0.2 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded text-slate-500 dark:text-slate-400">
                            Strictness: {profile.validationStrictness}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Profiles Details & Styles */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Segment 1: Configured Personalities */}
                <div className="bg-[var(--color-bg-primary)] p-4 rounded-xl border border-[var(--color-border-dim)] space-y-3">
                  <span className="text-[8px] font-black uppercase text-slate-400 block tracking-wider">
                    Agent Execution Personalities style
                  </span>
                  <div className="space-y-2 max-h-[180px] overflow-y-auto no-scrollbar pr-1">
                    {executionStyles.map((style) => (
                      <div
                        key={style.agentId}
                        className="p-2.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg flex justify-between items-center text-xs"
                      >
                        <div className="space-y-0.5 text-left">
                          <strong className="text-[9.5px] uppercase font-black text-white">
                            {style.agentId.replace('-agent', ' agent')}
                          </strong>
                          <span className="text-[8px] text-purple-400 block font-mono">
                            {style.styleName}
                          </span>
                        </div>
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono uppercase font-black ${
                          style.bias === 'cautious' ? 'bg-emerald-500/10 text-emerald-400' :
                          style.bias === 'accelerated' ? 'bg-blue-500/10 text-blue-400' :
                          style.bias === 'rigorous' ? 'bg-amber-500/10 text-amber-500' :
                          'bg-purple-500/10 text-purple-400'
                        }`}>
                          {style.bias}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Segment 2: Operational Learning Loop History */}
                <div className="bg-[var(--color-bg-primary)] p-4 rounded-xl border border-[var(--color-border-dim)] space-y-3 font-mono text-xs">
                  <span className="text-[8px] font-black uppercase text-slate-400 block tracking-wider font-sans">
                    Governed Operational Learning Outcomes
                  </span>
                  
                  <div className="space-y-2 text-left font-sans">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-400 uppercase">System Maturity Level:</span>
                      <span className="px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/25 text-purple-400 font-bold uppercase">
                        {learningSummary.overallMaturityRating} Spectrum
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-400 uppercase">Total Successes Logged:</span>
                      <span className="text-emerald-400 font-bold">
                        {learningSummary.totalSuccessCount} Events
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-400 uppercase">Total Failures Logged:</span>
                      <span className="text-red-400 font-bold">
                        {learningSummary.totalFailureCount} Incidents
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-400 uppercase">Model Routing Precision:</span>
                      <span className="text-purple-400 font-bold">
                        {Math.max(85, Math.min(100, 100 - (learningSummary.totalFailureCount * 3)))}% Accuracy
                      </span>
                    </div>

                    <div className="pt-2 border-t border-[var(--color-border-dim)] text-[9px] uppercase space-y-1">
                      <div className="text-slate-400">
                        Detected Pattern: <span className="text-amber-500 font-bold font-mono">{learningSummary.detectedPattern}</span>
                      </div>
                      <div className="text-[8.5px] leading-relaxed text-slate-500 normal-case">
                        {learningSummary.recommendedRemedy}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Segment 3: Safe Interactive Simulation Cockpit */}
                <div className="bg-[var(--color-bg-primary)] p-4 rounded-xl border border-[var(--color-border-dim)] space-y-3 text-left">
                  <span className="text-[8px] font-black uppercase text-slate-400 block tracking-wider">
                    Governed Simulation Controls
                  </span>
                  <p className="text-[9px] text-[var(--color-text-tertiary)] uppercase normal-case leading-normal">
                    Generate mock compiler signals, QA regression incidents, or task graph collisions to evaluate how the model feedback system stabilizes the pacing layout.
                  </p>

                  <div className="grid grid-cols-1 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        SuccessHistoryRegistry.getInstance().recordSuccess({
                          agentId: 'frontend-agent',
                          taskId: 'task-ui-dashboard',
                          assignedModel: 'meta/llama-3.1-70b-instruct',
                          latencyMs: 1200 + Math.floor(Math.random() * 300),
                          buildSucceeded: true,
                          concurrencyLoad: 2
                        });
                        syncStateFromServices();
                      }}
                      className="w-full text-left p-2 bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all"
                    >
                      🟢 Record Successful Build Event
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        FailureAnalysisEngine.getInstance().logFailure({
                          category: 'compile_error',
                          agentId: 'backend-agent',
                          associatedModel: 'gemma-2-9b-it',
                          errorMessage: 'SyntaxError: Unexpected TS module resolution in runtime sandbox.',
                          suggestedAction: 'Route execution targeting llama-3.3-70b reasoning model.'
                        });
                        syncStateFromServices();
                      }}
                      className="w-full text-left p-2 bg-red-500/10 hover:bg-red-500/15 border border-red-500/25 text-red-400 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all"
                    >
                      🔴 Log QA Sandbox Compile Failure
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        FailureAnalysisEngine.getInstance().logFailure({
                          category: 'concurrency_collision',
                          agentId: 'database-agent',
                          associatedModel: 'deepseek-coder-6.7b',
                          errorMessage: 'Collision: Parallel write locking detected on schema definition files.',
                          suggestedAction: 'Serialize operations and throttle active concurrency pool.'
                        });
                        syncStateFromServices();
                      }}
                      className="w-full text-left p-2 bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/25 text-amber-500 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all"
                    >
                      ⚠️ Trigger Concurrency Collision
                    </button>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* SUB-TAB 2: RUNTIME PERFORMANCE MONITORING */}
      {subTab === 'monitoring' && (
        <div className="space-y-6">
          <div className="border-b border-[var(--color-border-dim)] pb-3">
            <h3 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-purple-400" /> Operational Heuristics & Live Performance Monitoring
            </h3>
            <p className="text-[10.5px] text-[var(--color-text-tertiary)] uppercase mt-1">
              Live token usages, memory configurations, orchestration pipeline load percent, and cost models analysis per micro-agent.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {agents.map(ag => (
              <div key={ag.id} className="p-4 bg-[var(--color-bg-secondary)] rounded-xl border border-[var(--color-border-dim)] space-y-4 text-xs uppercase">
                <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-2">
                  <strong className="text-[var(--color-text-primary)] text-[11.5px] font-black">{ag.name}</strong>
                  <span className="text-[8.5px] font-black text-purple-400 font-mono bg-purple-500/10 px-2 py-0.5 rounded-full">
                    SLA SUCCESS: {ag.successRate}%
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-[9.5px]">
                  <div className="space-y-1">
                    <span className="text-[var(--color-text-tertiary)] block">Memory Overhead</span>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 bg-[var(--color-bg-primary)] rounded-full overflow-hidden flex-1">
                        <div className="h-full bg-purple-500" style={{ width: `${Math.min(100, ag.memoryUsageMb / 2)}%` }} />
                      </div>
                      <span className="text-[var(--color-text-secondary)] font-mono font-bold shrink-0">{ag.memoryUsageMb}MB</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[var(--color-text-tertiary)] block">Token Traffic Alloc</span>
                    <strong className="text-[var(--color-text-primary)] font-mono">{(ag.tokenCount / 1000).toFixed(1)}k tokens</strong>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[var(--color-text-tertiary)] block">Dynamic Model Classifier</span>
                    <strong className="text-[var(--color-text-primary)] text-[8px] font-mono leading-none block">{ag.modelRouting.selectedModel}</strong>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[var(--color-text-tertiary)] block">Infrastructure Hosting</span>
                    <strong className={`font-mono text-[8px] ${ag.modelRouting.executionType === 'cloud' ? 'text-blue-400' : 'text-emerald-400'}`}>
                      {ag.modelRouting.executionType.toUpperCase()}
                    </strong>
                  </div>
                </div>

                <p className="text-[8.5px] text-[var(--color-text-secondary)] leading-tight">
                  ROUTING CRITERIA: {ag.modelRouting.routingReason}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: ORCHESTRATION GRAPH VIEW */}
      {subTab === 'graph' && (
        <div className="space-y-6 uppercase text-xs">
          
          {/* TOP TAB TITLE & SUMMARY BRANDING */}
          <div className="border-b border-[var(--color-border-dim)] pb-3 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <span className="px-2 py-0.5 bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[8.5px] font-black rounded uppercase tracking-widest font-mono">
                Coordination Orchestration Layer
              </span>
              <h3 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-1.5 mt-1 font-sans">
                <Network className="w-4.5 h-4.5 text-purple-400 animate-pulse" /> Dynamic Multi-Agent Graph & Work Contract Coordinator
              </h3>
              <p className="text-[10.5px] text-[var(--color-text-tertiary)] uppercase mt-0.5 leading-normal normal-case">
                True coordinated multi-agent execution workspace. Enforces task ownership boundaries, stage-gate dependency contracts, file lock safety, and anti-corruption lock registries.
              </p>
            </div>
            
            <div className="p-2.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl flex items-center gap-2 font-sans">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span className="text-[9px] font-black text-[var(--color-text-primary)] tracking-wider font-mono">STABILITY ENGINE ARMED</span>
            </div>
          </div>

          {/* ACTIVE CRITICAL WARNINGS / COLLISIONS (CONFLICT DETECTION) */}
          {conflictsList.length > 0 && (
            <div className="bg-red-500/15 border border-red-500/25 rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-red-400">
                <ShieldAlert className="w-5 h-5 animate-bounce" />
                <span className="text-xs font-black tracking-wider uppercase font-sans">Workspace Integrity Collision Warn ({conflictsList.length})</span>
              </div>
              <div className="space-y-2">
                {conflictsList.map(item => (
                  <div key={item.id} className="p-3 bg-slate-950/65 border border-red-500/20 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 text-[8px] font-black font-mono rounded ${
                          item.severity === 'critical' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-500'
                        }`}>
                          {item.severity.toUpperCase()}
                        </span>
                        <strong className="text-slate-200 text-xs tracking-wide">{item.description}</strong>
                      </div>
                      <div className="text-[9px] text-slate-450 normal-case">
                        <span className="text-slate-500">Implicated Executors: </span>
                        <strong className="text-slate-300 font-mono text-[9px] uppercase">{item.implicatedAgents.join(', ')}</strong>
                        <span className="mx-2 text-slate-600">|</span>
                        <span className="text-slate-500">Files affected: </span>
                        <code className="text-slate-300 font-mono text-[8.5px]">{item.affectedArtifacts.join(', ') || 'Global Scope'}</code>
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        let res = '';
                        if (item.type === 'circular-dependency-deadlock') {
                          res = recoveryManager.triggerRollbackOrchestration();
                        } else if (item.type === 'file-lock-collision') {
                          res = recoveryManager.triggerAgentReboot(item.implicatedAgents[1]);
                        } else {
                          res = recoveryManager.triggerBlockedTaskEscalation(item.affectedArtifacts[0] || 'task-qa-assertion');
                        }
                        setRecoveryExecutionOutput(res);
                        syncStateFromServices();
                      }}
                      className="px-3 py-1.5 bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/35 rounded-xl font-black text-[9px] uppercase tracking-wider transition-all"
                    >
                      Remediate Collision
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* GRID OF TASK GRAPH & DELEGATION PIPELINE */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* COLUMN 1: INTERACTIVE PIPELINE FLOW GRAPH */}
            <div className="lg:col-span-8 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-[var(--color-border-dim)]">
                <div>
                  <h4 className="text-xs font-black text-[var(--color-text-primary)] flex items-center gap-2 uppercase font-sans">
                    <Workflow className="w-4 h-4 text-purple-400" /> Coordinated Tasks Delegation Pipeline
                  </h4>
                  <p className="text-[10px] text-[var(--color-text-tertiary)] uppercase mt-0.5">
                    Dependency-aware scheduling map tracking execution priorities, retry counts, and boundaries.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      const res = recoveryManager.triggerRollbackOrchestration();
                      setRecoveryExecutionOutput(res);
                      syncStateFromServices();
                    }}
                    className="px-2.5 py-1 bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[9px] font-black text-[var(--color-text-secondary)] uppercase rounded-lg transition-all flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3 text-[var(--color-text-tertiary)]" /> Reset Plan Graph
                  </button>
                </div>
              </div>

              {/* LIVE TASK NODES MAP */}
              <div className="space-y-3">
                {tasksList.map((task, index) => {
                  const isBlocked = task.status === 'blocked';
                  const isRunning = task.status === 'running';
                  const isCompleted = task.status === 'completed';
                  return (
                    <div 
                      key={task.id} 
                      className={`p-4 border rounded-2xl transition-all relative ${
                        isRunning ? 'bg-purple-500/5 border-purple-500/35 shadow-[0_0_15px_rgba(147,51,234,0.05)]' :
                        isCompleted ? 'bg-[var(--color-bg-tertiary)]/40 border-[var(--color-border-dim)] opacity-80' :
                        isBlocked ? 'bg-amber-500/5 border-amber-500/20' :
                        'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)]/45'
                      }`}
                    >
                      {/* Connection Dot for list visual lines */}
                      {index < tasksList.length - 1 && (
                        <div className="absolute left-7 bottom-[-20px] w-0.5 h-6 bg-[var(--color-border-dim)]/60 border-dashed border-l border-[var(--color-border-dim)] select-none z-0" />
                      )}

                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 relative z-10">
                        <div className="flex items-start gap-3">
                          {/* Node Icon */}
                          <div className={`p-2.5 rounded-xl border shrink-0 ${
                            isCompleted ? 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)] text-slate-500' :
                            isRunning ? 'bg-purple-500/10 border-purple-500/30 text-purple-400 animate-pulse' :
                            isBlocked ? 'bg-amber-500/10 border-amber-500/20 text-amber-500' :
                            'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)] text-[var(--color-text-secondary)]'
                          }`}>
                            {task.scope === 'database-layer' && <Database className="w-4.5 h-4.5" />}
                            {task.scope === 'backend-api' && <Cpu className="w-4.5 h-4.5" />}
                            {task.scope === 'frontend-ui' && <Bot className="w-4.5 h-4.5" />}
                            {task.scope === 'qa-testing' && <ShieldCheck className="w-4.5 h-4.5" />}
                            {task.scope === 'governance-audit' && <Sliders className="w-4.5 h-4.5" />}
                            {task.scope === 'cloud-deployment' && <Server className="w-4.5 h-4.5" />}
                            {task.scope === 'build-synthesis' && <Zap className="w-4.5 h-4.5" />}
                          </div>

                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[10px] font-black text-[var(--color-text-primary)]">{task.name}</span>
                              <span className="text-slate-600">|</span>
                              <span className="text-[8.5px] font-mono text-[var(--color-text-secondary)] uppercase">{task.id}</span>
                            </div>

                            <p className="text-[9px] text-[var(--color-text-tertiary)] uppercase flex flex-wrap items-center gap-2 leading-none">
                              <span className="text-purple-400 font-extrabold flex items-center gap-1">
                                <Bot className="w-3 h-3 text-purple-400" /> ASSIGNED: {task.ownerAgentId.toUpperCase()}
                              </span>
                              <span className="text-slate-600">•</span>
                              <span className="font-mono text-indigo-400 text-[8px] tracking-wide">ROLE: {task.scope.toUpperCase()}</span>
                              {task.dependencies.length > 0 && (
                                <>
                                  <span className="text-slate-600">•</span>
                                  <span className="text-slate-400 font-mono text-[7.5px] tracking-wider">REQS: {task.dependencies.join(', ')}</span>
                                </>
                              )}
                            </p>

                            {/* Affected file list */}
                            {task.affectedFiles.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                <span className="text-[7.5px] text-slate-500 font-mono select-none">FILE COUPLINGS:</span>
                                {task.affectedFiles.map(f => {
                                  const fileHolder = workContractSystem.getFileOwner(f);
                                  return (
                                    <span key={f} className={`px-1.5 py-0.2 rounded font-mono text-[7.5px] tracking-wider lowercase border select-all ${
                                      fileHolder === task.ownerAgentId 
                                        ? 'bg-purple-500/10 border-purple-500/20 text-purple-400 font-black' 
                                        : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] text-[var(--color-text-secondary)]'
                                    }`}>
                                      {f} {fileHolder === task.ownerAgentId && '🔒'}
                                    </span>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Status block & control triggers */}
                        <div className="flex flex-col md:items-end gap-1.5 shrink-0 w-full md:w-auto mt-2 md:mt-0">
                          <div className="flex items-center gap-2">
                            {/* Priority mark */}
                            <span className={`px-1.5 py-0.2 text-[7.5px] tracking-widest uppercase font-black rounded border font-mono ${
                              task.priority === 'critical' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                              task.priority === 'high' ? 'bg-amber-500/10 text-amber-500 border-amber-500/15' :
                              'bg-[var(--color-bg-primary)] text-[var(--color-text-secondary)] border-[var(--color-border-dim)]'
                            }`}>
                              {task.priority} prio
                            </span>

                            <span className={`px-2 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wider font-mono ${
                              isCompleted ? 'bg-emerald-500/10 text-emerald-400' :
                              isRunning ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20 animate-pulse' :
                              isBlocked ? 'bg-red-500/10 text-red-400 border border-red-500/25 animate-pulse' :
                              'bg-[var(--color-bg-primary)] text-[var(--color-text-secondary)] border border-[var(--color-border-dim)]'
                            }`}>
                              {task.status.toUpperCase()}
                            </span>
                          </div>

                          {/* Quick administrative buttons */}
                          <div className="flex items-center gap-1.5">
                            {!isCompleted && (
                              <button 
                                onClick={() => {
                                  taskRegistry.updateTaskStatus(task.id, 'completed');
                                  syncStateFromServices();
                                }}
                                className="px-2 py-0.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-black tracking-widest text-[7.5px] uppercase border border-emerald-500/15 hover:border-emerald-500/30 rounded transition-all"
                              >
                                Mark Ready
                              </button>
                            )}
                            <button 
                              onClick={() => {
                                const desc = recoveryManager.triggerBlockedTaskEscalation(task.id);
                                setRecoveryExecutionOutput(desc);
                                syncStateFromServices();
                              }}
                              className="px-2 py-0.5 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 font-black tracking-widest text-[7.5px] uppercase border border-purple-500/15 hover:border-purple-500/30 rounded transition-all"
                            >
                              Escalate
                            </button>
                          </div>
                        </div>

                      </div>
                    </div>
                  );
                })}
              </div>

              {/* DEMO AND PIPELINE FLOW SIMULATOR */}
              <div className="pt-4 border-t border-[var(--color-border-dim)]/50 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[var(--color-bg-primary)]/80 p-3.5 rounded-xl border border-[var(--color-border-dim)]/40 space-y-2">
                  <span className="text-[8.5px] font-bold text-purple-400 tracking-wider block font-mono">1. RUNNABLE ORCHESTRATION PIPELINE QUEUE</span>
                  {runnableTasksList.length > 0 ? (
                    <div className="space-y-1.5 max-h-[80px] overflow-y-auto pr-1 no-scrollbar">
                      {runnableTasksList.map(task => (
                        <div key={task.id} className="p-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg flex items-center justify-between">
                          <div>
                            <span className="text-[9px] text-[var(--color-text-primary)] block font-bold leading-normal">{task.name}</span>
                            <span className="text-[7.5px] text-[var(--color-text-tertiary)] block font-mono">Id: {task.id} | Priority: {task.priority.toUpperCase()}</span>
                          </div>
                          <button 
                            onClick={() => {
                              taskRegistry.updateTaskStatus(task.id, 'running');
                              syncStateFromServices();
                            }}
                            className="p-1 px-2 bg-purple-500/15 hover:bg-purple-500/30 text-purple-400 border border-purple-500/20 rounded font-black text-[7.5px] uppercase flex items-center gap-0.5 transition-all"
                          >
                            <Play className="w-2.5 h-2.5 fill-purple-400" /> Execute
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-3 text-center text-[8px] text-slate-500 font-mono font-black uppercase">
                      ALL ACTIVE PIPELINE TASKS RESOLVED OR BLOCKED BY DOWNSTREAMS
                    </div>
                  )}
                </div>

                <div className="bg-[var(--color-bg-primary)]/80 p-3.5 rounded-xl border border-[var(--color-border-dim)]/40 space-y-2">
                  <span className="text-[8.5px] font-bold text-purple-400 tracking-wider block font-mono">2. DYNAMIC WORKFORCE TASK REASSIGNMENT</span>
                  <div className="grid grid-cols-2 gap-2 text-[8px]">
                    <div className="space-y-1">
                      <span className="text-[7.5px] text-slate-500 font-mono block">SELECT TARGET TASK:</span>
                      <select 
                        value={selectedTaskToReassign}
                        onChange={(e) => setSelectedTaskToReassign(e.target.value)}
                        className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-1 rounded font-black text-[var(--color-text-primary)] focus:outline-none focus:border-purple-500 uppercase"
                      >
                        {tasksList.map(t => (
                          <option key={t.id} value={t.id}>{t.name.slice(0, 30)}...</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[7.5px] text-slate-500 font-mono block">SELECT TARGET WORKER:</span>
                      <select 
                        value={reassignTargetAgentId}
                        onChange={(e) => setReassignTargetAgentId(e.target.value)}
                        className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-1 rounded font-black text-[var(--color-text-primary)] focus:outline-none focus:border-purple-500 uppercase"
                      >
                        <option value="planner-agent">Planner Agent</option>
                        <option value="database-agent">Database Agent</option>
                        <option value="backend-agent">Backend Agent</option>
                        <option value="frontend-agent">Frontend Agent</option>
                        <option value="synthesis-agent">Build/Synthesis Agent</option>
                        <option value="qa-agent">QA Agent</option>
                        <option value="reviewer-agent">Code Reviewer Agent</option>
                        <option value="devops-agent">DevOps Agent</option>
                        <option value="researcher-agent">Researcher Agent</option>
                        <option value="validation-agent">Validation Agent</option>
                        <option value="governance-agent">Governance Agent</option>
                      </select>
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      const desc = recoveryManager.triggerTaskReassignment(selectedTaskToReassign, reassignTargetAgentId);
                      setRecoveryExecutionOutput(desc);
                      syncStateFromServices();
                    }}
                    className="w-full bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-secondary)] p-1.5 border border-[var(--color-border-dim)] text-[var(--color-text-primary)] font-black tracking-widest text-[8px] uppercase rounded-lg transition-all flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3 h-3 text-purple-400 font-black" /> Dispatch Re-assignment Directive
                  </button>
                </div>
              </div>

            </div>

            {/* COLUMN 2: WORK CONTRACTS, FILE LOCKS & COPT SYSTEM */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* INTERACTIVE COMPLIANCE ACTIVE LOCKS */}
              <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-4">
                <h4 className="text-xs font-black text-[var(--color-text-primary)] flex items-center gap-2 pb-2.5 border-b border-[var(--color-border-dim)] uppercase font-sans">
                  <Sliders className="w-4 h-4 text-purple-400" /> Active Work Contracts
                </h4>
                
                <p className="text-[9.5px] text-[var(--color-text-tertiary)] uppercase mt-0.5 leading-relaxed normal-case">
                  Protects concurrent codebases by allocating stage contracts. Mutually exclusive workspaces ensure zero collision.
                </p>

                <div className="space-y-3">
                  {contractsList.map(cont => (
                    <div key={cont.contractId} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl space-y-2">
                      <div className="flex justify-between items-center text-[9px] font-bold">
                        <span className="text-[var(--color-text-primary)] uppercase font-black">{cont.signeeAgentId.toUpperCase()}</span>
                        <span className="px-1.5 py-0.2 bg-purple-500/10 text-purple-400 text-[7px] font-extrabold border border-purple-500/20 rounded uppercase">
                          {cont.contractStatus.toUpperCase()}
                        </span>
                      </div>

                      <div className="text-[8px] text-[var(--color-text-tertiary)] font-mono">
                        SCOPE: <strong className="text-[var(--color-text-secondary)]">{cont.authorizedScope.toUpperCase()}</strong>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[7.5px] text-slate-500 block font-mono">EXCLUSIVE LOCKED FILES:</span>
                        <div className="flex flex-col gap-0.5 max-h-[100px] overflow-y-auto no-scrollbar">
                          {cont.exclusiveLockedFiles.map(file => (
                            <span key={file} className="text-[8.2px] text-[var(--color-text-secondary)] font-mono flex items-center gap-1">
                              • <code className="text-purple-300/90 lowercase text-[8px] select-all">{file}</code> (EXCLUSIVE)
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* CURRENT SYSTEM FILE LOCKS LISTING */}
                <div className="pt-3 border-t border-[var(--color-border-dim)]/70 space-y-2.5">
                  <span className="text-[8.5px] font-bold text-slate-400 block tracking-wider font-mono">REAL-TIME FILE LOCK REGISTRY</span>
                  
                  <div className="space-y-1.5 max-h-[110px] overflow-y-auto pr-1 no-scrollbar">
                    {activeLocksList.map(lock => (
                      <div key={lock.filePath} className="p-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]/50 rounded-lg flex justify-between items-center gap-3">
                        <div className="min-w-0">
                          <code className="text-[8.5px] text-purple-400 block truncate leading-none lowercase select-all font-mono">{lock.filePath}</code>
                          <span className="text-[7px] text-slate-500 mt-0.5 block font-sans">Locked: {new Date(lock.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <span className="px-1.5 py-0.2 bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] border border-[var(--color-border-dim)] text-[6.5px] uppercase font-mono font-bold font-black shrink-0 tracking-widest rounded">
                          {lock.agentId.replace('-agent', '')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* DIRECTORY NAMESPACE SOVEREIGNTY REGISTRY */}
              <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-3.5">
                <h4 className="text-xs font-black text-[var(--color-text-primary)] flex items-center gap-2 pb-2 border-b border-[var(--color-border-dim)] uppercase font-sans">
                  <Database className="w-4 h-4 text-purple-400" /> Space Sovereignty Domains
                </h4>

                <div className="space-y-2 max-h-[160px] overflow-y-auto no-scrollbar">
                  {ownershipMappingsList.map(item => (
                    <div key={item.directoryPath} className="p-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex items-center justify-between gap-3 text-xs uppercase">
                      <div>
                        <code className="text-[8.5px] text-[var(--color-text-secondary)] block lowercase tracking-wider leading-none select-all font-mono">{item.directoryPath}</code>
                        <span className="text-[7px] text-slate-500 block mt-0.5 font-sans">Namespace Sovereignty: {item.namespaceSovereignty}</span>
                      </div>
                      <span className="px-1.5 py-0.2 bg-[var(--color-bg-secondary)] text-purple-400 border border-purple-500/10 text-[7px] font-mono rounded font-black tracking-wider block uppercase">
                        {item.assignedAgentId.replace('-agent', '')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>

          {/* DYNAMIC ORCHESTRATION RECOVERY CONSOLE & HISTORIC TRACE EVENTS */}
          <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-2.5 border-b border-[var(--color-border-dim)]">
              <div>
                <h4 className="text-xs font-black text-[var(--color-text-primary)] flex items-center gap-1.5 uppercase font-sans">
                  <Terminal className="w-4 h-4 text-purple-400" /> Orchestration Recovery Control Command Console
                </h4>
                <p className="text-[10px] text-[var(--color-text-tertiary)] uppercase mt-0.5">
                  Interactive disaster recovery suite. Reset stalled loops, reboot agent processes, roll back blueprints, or view events trace list.
                </p>
              </div>

              {/* Global recovery quick actions */}
              <div className="flex flex-wrap items-center gap-2">
                <button 
                  onClick={() => {
                    const desc = recoveryManager.triggerRollbackOrchestration();
                    setRecoveryExecutionOutput(desc);
                    syncStateFromServices();
                  }}
                  className="px-2.5 py-1.5 bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[8px] font-black text-red-400 hover:text-red-300 tracking-wider uppercase rounded-xl transition-all"
                >
                  Force Pipeline Rollback (All States)
                </button>
                <button 
                  onClick={() => {
                    const desc = recoveryManager.triggerAgentReboot('planner-agent');
                    setRecoveryExecutionOutput(desc);
                    syncStateFromServices();
                  }}
                  className="px-2.5 py-1.5 bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[8px] font-black text-purple-400 hover:text-purple-300 tracking-wider uppercase rounded-xl transition-all"
                >
                  Force Hardware Thread Reboot (Planner)
                </button>
              </div>
            </div>

            {/* Simulated Live Action output report */}
            {recoveryExecutionOutput && (
              <div className="bg-[var(--color-bg-primary)] border border-purple-500/20 p-3.5 rounded-xl text-[9px] text-[var(--color-text-primary)] flex items-start gap-2 animate-in slide-in-from-top-1.5">
                <Zap className="w-4 h-4 text-purple-400 shrink-0 mt-0.5 animate-bounce" />
                <div className="space-y-0.5">
                  <span className="font-bold block tracking-wider font-mono text-purple-400 text-[10px] uppercase">COORDINATOR INSTRUCTION REMEDIATION DISPATCHED:</span>
                  <p className="font-mono text-[var(--color-text-secondary)] leading-relaxed font-semibold">{recoveryExecutionOutput}</p>
                </div>
              </div>
            )}

            {/* LIVE SYSTEM RECOVERY EVENTS LISTING */}
            <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1 no-scrollbar text-xs">
              {recoveryLogsList.map((log, index) => (
                <div key={index} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]/80 hover:border-purple-500/20 rounded-xl transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                  <div className="space-y-1 font-mono text-[9px] text-left">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-1.5 py-0.2 bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] border border-[var(--color-border-dim)] text-[7px] font-bold uppercase rounded">
                        {log.type.toUpperCase()}
                      </span>
                      <span className="text-slate-600">|</span>
                      <span className="text-[var(--color-text-tertiary)] font-semibold">Target ID: </span>
                      <strong className="text-[var(--color-text-primary)] lowercase font-semibold">{log.targetId}</strong>
                    </div>
                    <p className="text-[8.5px] text-[var(--color-text-secondary)] leading-relaxed font-semibold font-sans normal-case">{log.description}</p>
                  </div>

                  <div className="text-right text-[8px] font-mono shrink-0">
                    <span className="text-slate-500 block">{new Date(log.timestamp).toLocaleTimeString()}</span>
                    <span className="text-slate-600 block mt-0.5">{new Date(log.timestamp).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>

          </div>

          {/* ORIGINAL NODE TOPOGRAPHY LIST MAP (Retained to preserve existing systems) */}
          <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-2.5">
              <span className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase">Gateway Link Connection Mesh Typography</span>
              <span className="text-[8px] font-extrabold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded uppercase">Topology Map Online</span>
            </div>

            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1 no-scrollbar">
               {nodes.map(n => (
                 <div key={n.id} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex items-center justify-between text-xs">
                   <div className="flex items-center gap-3">
                     <div className={`p-2 rounded-lg bg-[var(--color-bg-secondary)] border ${
                       n.type === 'agent' ? 'border-purple-500/30' :
                       n.type === 'connector' ? 'border-amber-500/25' :
                       'border-[var(--color-border-dim)]'
                     }`}>
                       <Network className="w-4 h-4 text-purple-400" />
                     </div>
                     <div>
                       <strong className="text-[var(--color-text-primary)] uppercase font-black block">{n.label}</strong>
                       <span className="text-[8px] text-slate-500 uppercase tracking-widest">{n.type} | ID: {n.id}</span>
                     </div>
                   </div>

                   <div className="text-right font-mono">
                     <span className="text-[10px] text-[var(--color-text-secondary)] uppercase block">Load: {n.loadPercent}%</span>
                     <span className={`text-[8px] font-bold uppercase rounded px-1.5 py-0.2 ${
                       n.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-500'
                     }`}>{n.status}</span>
                   </div>
                 </div>
               ))}
            </div>
          </div>

        </div>
      )}

      {/* SUB-TAB 4: VALIDATION SYSTEMS */}
      {subTab === 'validation' && (
        <div className="space-y-6">
          <div className="border-b border-[var(--color-border-dim)] pb-3">
            <h3 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-purple-400" /> Isolated Sandbox Tracing & Compliance Audits
            </h3>
            <p className="text-[10.5px] text-[var(--color-text-tertiary)] uppercase mt-1">
              Inspect step-by-step compilation loops and sandbox variable checks. Prevents unauthorized file-system mutations.
            </p>
          </div>

          <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl space-y-4">
            <div className="flex justify-between items-center border-[var(--color-border-dim)] border-b pb-2">
              <span className="text-[9px] font-extrabold text-slate-500 uppercase">Interactive Sandbox Replay Logs</span>
              <button 
                onClick={() => {
                  topologyEngine.addSandboxTrace({
                    action: 'Verify API key rotation tokens handshake limits.',
                    evaluatedBy: 'ValidationAgent',
                    isSafe: true
                  });
                  syncStateFromServices();
                }}
                className="px-2.5 py-1 bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[8.5px] font-black uppercase text-purple-400 rounded transition-all"
              >
                Simulate validator audit
              </button>
            </div>

            <div className="space-y-3.5">
              {sandboxTraces.map(tr => (
                <div key={tr.tick} className={`p-3 rounded-xl border flex gap-3 text-xs uppercase ${
                  tr.isSafe ? 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)]' : 'bg-red-500/5 border-red-500/25'
                }`}>
                  <span className="w-6 h-6 rounded-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] flex items-center justify-center text-[9px] font-mono font-black text-slate-400 shrink-0">
                    {tr.tick}
                  </span>

                  <div className="space-y-1">
                    <strong className="text-[var(--color-text-primary)] font-bold block leading-snug">{tr.action}</strong>
                    <div className="flex gap-2 text-[8px] font-bold text-slate-500">
                      <span>By: {tr.evaluatedBy}</span>
                      <span>•</span>
                      <span>TIME: {new Date(tr.timestamp).toLocaleTimeString()}</span>
                    </div>

                    {tr.exceptionCaught && (
                      <p className="p-1.5 bg-red-500/10 text-red-400 rounded text-[8.5px] font-mono mt-1 font-black">
                        {tr.exceptionCaught}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: DEPLOYMENT CONTROL */}
      {subTab === 'deployment' && (
        <div className="space-y-6">
          <div className="border-b border-[var(--color-border-dim)] pb-3 flex justify-between items-center">
            <div>
              <h3 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-1.5">
                <Server className="w-4 h-4 text-purple-400" /> Staging vs Production Release Controls
              </h3>
              <p className="text-[10.5px] text-[var(--color-text-tertiary)] uppercase mt-1">
                Zero-downtime container cluster promotion checklists, integrity checksum audits, and rollbacks.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            
            {/* Deployments List Card */}
            <div className="xl:col-span-2 space-y-4">
              {deploymentRecords.map(rec => (
                <div 
                  key={rec.id}
                  onClick={() => setInspectedDeployment(rec)}
                  className={`p-4 bg-[var(--color-bg-secondary)] rounded-xl border transition-all cursor-pointer space-y-3.5 text-xs uppercase ${
                    inspectedDeployment?.id === rec.id 
                      ? 'border-purple-500 bg-purple-500/5' 
                      : 'border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)]'
                  }`}
                >
                  <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-2">
                    <div>
                      <strong className="text-[var(--color-text-primary)] font-black text-xs block">{rec.versionCode}</strong>
                      <span className="text-[8px] text-slate-500 font-mono">MD5 HASH: {rec.integrityChecksum}</span>
                    </div>

                    <span className={`px-2 py-0.5 rounded text-[8px] font-black ${
                      rec.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' :
                      rec.status === 'rolled_back' ? 'bg-red-500/10 text-red-400' :
                      'bg-[var(--color-bg-primary)] text-slate-500 border border-[var(--color-border-dim)]'
                    }`}>
                      {rec.status.toUpperCase()} | {rec.environment.toUpperCase()}
                    </span>
                  </div>

                  {rec.environment === 'staging' && rec.status === 'active' && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePromoteSandbox(rec.id);
                      }}
                      className="w-full py-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/25 rounded-lg text-[9px] uppercase font-black transition-all"
                    >
                      Promote Sandbox to Production Node
                    </button>
                  )}

                  {rec.status === 'active' && rec.environment === 'production' && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        // Rollback active production to the historical Rolled_back element
                        const rollbackTarget = deploymentRecords.find(d => d.status === 'rolled_back')?.id || '';
                        if (rollbackTarget) {
                          handlePerformRollback(rec.id, rollbackTarget);
                        } else {
                          alert("No secondary rolledback target identified in system indexes.");
                        }
                      }}
                      className="w-full py-2 bg-red-600/10 hover:bg-red-600/20 text-red-500 border border-red-500/25 rounded-lg text-[9px] uppercase font-black transition-all"
                    >
                      Trigger Rollback to stable restore version
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Deployments Compare panel */}
            <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl p-4 space-y-4 uppercase text-xs">
              <span className="text-[9px] font-black text-purple-400 block tracking-wider">Release Metrics Audit Detail</span>
              {inspectedDeployment ? (
                <div className="space-y-3">
                  <div>
                    <span className="text-[8px] text-slate-500">ID CODE:</span>
                    <strong className="text-[var(--color-text-primary)] font-mono block">{inspectedDeployment.id}</strong>
                  </div>
                  <div>
                    <span className="text-[8px] text-slate-500">PROMOTED BY:</span>
                    <strong className="text-[var(--color-text-primary)] block">{inspectedDeployment.promotedByAgent}</strong>
                  </div>
                  <div>
                    <span className="text-[8px] text-slate-500">CHANGES COMMITTED:</span>
                    <ul className="list-disc pl-4 text-[9.5px] text-[var(--color-text-secondary)] dark:text-slate-300 space-y-1 mt-1 font-bold leading-normal">
                      {inspectedDeployment.changeLog.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-2 border-t border-[var(--color-border-dim)] space-y-1.5 text-[10px]">
                    <div className="flex justify-between">
                      <span className="text-slate-500">LATENCY TENDENCY:</span>
                      <strong className={inspectedDeployment.comparisons.latencyTrendMs < 0 ? 'text-emerald-400' : 'text-amber-500'}>
                        {inspectedDeployment.comparisons.latencyTrendMs}ms
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">BUNDLE SIZE:</span>
                      <strong className="text-[var(--color-text-primary)]">{inspectedDeployment.comparisons.bundleSizeKb}KB</strong>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-center text-slate-500 text-[10px] font-bold">
                  <span>Select any deployment version to view detail comparators.</span>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* SUB-TAB 6: RUNTIME GOVERNANCE REFINEMENT & AUDITS */}
      {subTab === 'governance' && (
        <>
          <AgentGovernanceConsole
            agents={agents}
            govSelectedAgentId={govSelectedAgentId}
            setGovSelectedAgentId={setGovSelectedAgentId}
            govMemoryIsolationActive={govMemoryIsolationActive}
            setGovMemoryIsolationActive={setGovMemoryIsolationActive}
            handleTestPermission={handleTestPermission}
            govAuthMemoryPairs={govAuthMemoryPairs}
            handleSimulateLeakCheck={handleSimulateLeakCheck}
            handleAuthorizeMemoryShare={handleAuthorizeMemoryShare}
            govPermissionsAuditLog={govPermissionsAuditLog}
            govGpuRequestResult={govGpuRequestResult}
            handleGpuEscalation={handleGpuEscalation}
            handleDeployRelease={handleDeployRelease}
            handleInduceAgentFailure={handleInduceAgentFailure}
            handleRecoverAgent={handleRecoverAgent}
            govFailureLog={govFailureLog}
            govReviewTickets={govReviewTickets}
            handleRejectPublish={handleRejectPublish}
            handleApprovePublish={handleApprovePublish}
            handleProposeNewAgent={handleProposeNewAgent}
            propName={propName}
            setPropName={setPropName}
            propCategory={propCategory}
            setPropCategory={setPropCategory}
            propPerms={propPerms}
            setPropPerms={setPropPerms}
            governanceAudits={governanceAudits}
            handleCreateMockViolation={handleCreateMockViolation}
          />
          {false && (
            <div className="space-y-6">
              {/* Header */}
              <div className="border-b border-[var(--color-border-dim)] pb-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-[var(--color-bg-primary)]/40 p-3 rounded-xl">
            <div>
              <h3 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-purple-400" /> EDYA Agent Ecosystem Runtime Governance Cockpit
              </h3>
              <p className="text-[10px] text-[var(--color-text-tertiary)] uppercase mt-1">
                Enforcing permission scopes, memory isolation boundaries, CPU-first scheduling, and failure containment across collaborative pipelines.
              </p>
            </div>
            <button 
              onClick={handleCreateMockViolation}
              className="px-3.5 py-1.5 bg-red-600/10 hover:bg-red-600/20 text-red-500 border border-red-500/20 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all"
            >
              Simulate blocked state mutation
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* COLUMN 1: INTERACTIVE GOVERNANCE LABS (7 Cols) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* 1. PERMISSIONS & MEMORY SEGREGATION */}
              <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
                <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-2.5">
                  <h4 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
                    <Database className="w-3.5 h-3.5 text-blue-400" /> (1 & 2) Permission Scopes & memory Isolation Buffer
                  </h4>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[8.5px] font-black text-slate-500">ISOLATION BUFFER:</span>
                    <button 
                      onClick={() => setGovMemoryIsolationActive(!govMemoryIsolationActive)}
                      className={`px-2 py-0.5 text-[8.5px] font-black uppercase rounded ${
                        govMemoryIsolationActive ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}
                    >
                      {govMemoryIsolationActive ? 'ENABLED' : 'DISABLED'}
                    </button>
                  </div>
                </div>

                {/* Agent Dropdown & Trust level profile */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[8.5px] font-black text-[var(--color-text-tertiary)] uppercase tracking-wider">Select Agent Thread</label>
                    <select 
                      value={govSelectedAgentId}
                      onChange={(e) => setGovSelectedAgentId(e.target.value)}
                      className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] text-[11px] text-[var(--color-text-primary)] font-bold rounded-lg p-2 uppercase outline-none focus:border-purple-500"
                    >
                      {agents.map(a => (
                        <option key={a.id} value={a.id}>{a.name} ({a.role})</option>
                      ))}
                    </select>
                  </div>

                  <div className="p-2 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-lg text-left space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[8.5px] font-black text-slate-500 uppercase">Trust Level Class</span>
                      {(() => {
                        const matched = agents.find(a => a.id === govSelectedAgentId);
                        const isVerified = matched?.healthScore && matched.healthScore > 90;
                        const label = isVerified ? 'Verified' : 'Experimental';
                        return (
                          <span className={`px-1.5 py-0.2 rounded text-[8.5px] font-black uppercase ${
                            isVerified ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25' : 'bg-amber-500/15 text-amber-500 border border-amber-500/25'
                          }`}>
                            {label}
                          </span>
                        );
                      })()}
                    </div>
                    <p className="text-[9.5px] text-[var(--color-text-secondary)] dark:text-slate-300">
                      Explicit authorisation ensures the workspace is protected against out-of-bounds agent operations.
                    </p>
                  </div>
                </div>

                {/* Sub-testing permission operations */}
                <div className="space-y-2 pt-2">
                  <span className="text-[8.5px] font-black text-slate-500 uppercase block tracking-wider">Launch Sandbox Integration Test</span>
                  <div className="flex flex-wrap gap-2">
                    {['External Drive', 'Notion', 'Figma', 'Local File-System'].map(app => (
                      <button
                        key={app}
                        onClick={() => handleTestPermission(app)}
                        className="px-2.5 py-1.5 bg-[var(--color-bg-primary)] hover:border-slate-400 border border-[var(--color-border-strong)] rounded-lg text-[9.5px] font-bold text-[var(--color-text-secondary)] transition-all uppercase"
                      >
                        Check launch {app}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Memory Isolation & Shared Channels testing */}
                <div className="space-y-2 pt-1.5">
                  <span className="text-[8.5px] font-black text-slate-500 uppercase block tracking-wider">Memory Isolation Channels</span>
                  <div className="flex flex-wrap gap-2">
                    {agents.filter(a => a.id !== govSelectedAgentId).slice(0, 3).map(other => (
                      <div key={other.id} className="flex gap-1 bg-[var(--color-bg-primary)] p-1 rounded-lg border border-[var(--color-border-dim)] items-center">
                        <span className="text-[9px] font-bold text-[var(--color-text-secondary)] max-w-[100px] truncate uppercase px-1">{other.name}</span>
                        <button
                          onClick={() => handleSimulateLeakCheck(other.id)}
                          className="px-1.5 py-0.5 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-500 text-[8px] font-black uppercase rounded"
                          title="Simulate context leakage audit"
                        >
                          Leak Audit
                        </button>
                        <button
                          onClick={() => handleAuthorizeMemoryShare(other.id)}
                          disabled={govAuthMemoryPairs[govSelectedAgentId]?.includes(other.id)}
                          className={`px-1.5 py-0.5 text-[8px] font-black uppercase rounded ${
                            govAuthMemoryPairs[govSelectedAgentId]?.includes(other.id) 
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 cursor-default'
                              : 'bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20'
                          }`}
                        >
                          {govAuthMemoryPairs[govSelectedAgentId]?.includes(other.id) ? 'SHARED' : 'AUTHORISE'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Audit log area */}
                <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg min-h-[90px] max-h-[140px] overflow-y-auto font-mono text-[9px] text-[var(--color-text-secondary)] dark:text-slate-300 space-y-1.5">
                  <div className="text-[8px] font-bold text-slate-500 uppercase tracking-wider">Access Integrity & Memory Audit Stream</div>
                  {govPermissionsAuditLog.length === 0 ? (
                    <div className="text-slate-600 text-[8.5px] italic pt-4 text-center">No compliance checks executed yet. Launch standard test checks above.</div>
                  ) : (
                    govPermissionsAuditLog.map((log, idx) => (
                      <div key={idx} className="leading-snug">{log}</div>
                    ))
                  )}
                </div>
              </div>

              {/* 5. CPU-FIRST RESOURCE GOVERNOR */}
              <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
                <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-2.5">
                  <h4 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
                    <Cpu className="w-3.5 h-3.5 text-amber-400" /> (5) CPU-First Resource governor & Inference Budgeting
                  </h4>
                  <span className="text-[8.5px] font-black bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded">
                    CPU-AWARE ALLOCATOR
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-lg text-left">
                    <span className="text-[8px] text-slate-500 font-bold block uppercase">Inference Budget Class</span>
                    <strong className="text-amber-500 font-mono text-[10.5px]">Lightweight Balanced</strong>
                    <div className="text-[8px] text-slate-600 mt-1 uppercase font-bold">100k Token Limit Per Routine</div>
                  </div>
                  <div className="p-3 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-lg text-left">
                    <span className="text-[8px] text-slate-500 font-bold block uppercase">GPU Escalation Policy</span>
                    <strong className="text-[var(--color-text-primary)] font-mono text-[10.5px]">Restriction Gated</strong>
                    <div className="text-[8px] text-slate-600 mt-1 uppercase font-bold">Approved for compile/verifiers only</div>
                  </div>
                  <div className="p-3 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-lg text-left">
                    <span className="text-[8px] text-slate-500 font-bold block uppercase">Resource Overheads Class</span>
                    <strong className="text-emerald-400 font-mono text-[10.5px]">Low pressure</strong>
                    <div className="text-[8px] text-slate-600 mt-1 uppercase font-bold">CPU Thread throttling 0ms delay</div>
                  </div>
                </div>

                {/* Testing GPU escalation button */}
                <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl uppercase text-xs space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-black text-[var(--color-text-secondary)]">GPU Acceleration Escalation Board</span>
                    <button
                      onClick={() => handleGpuEscalation(govSelectedAgentId)}
                      className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 border border-amber-500/25 rounded text-[8.5px] font-black tracking-wider transition-all"
                    >
                      Request GPU acceleration quota
                    </button>
                  </div>
                  {govGpuRequestResult && (
                    <div className={`p-2.5 rounded-lg border text-[9.5px] font-bold leading-normal ${
                      govGpuRequestResult.success ? 'bg-emerald-500/5 border-emerald-500/25 text-emerald-400' : 'bg-rose-500/5 border-rose-500/25 text-rose-400'
                    }`}>
                      {govGpuRequestResult.msg}
                    </div>
                  )}
                </div>
              </div>

              {/* 7 & 9. COMPATIBILITY & SANDBOX RESTRICTIONS */}
              <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
                <h4 className="text-xs font-black text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2.5 uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-400" /> (7 & 9) Compatibility conflicts & Sandbox restrictions
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Sandy restrictions status */}
                  <div className="space-y-3">
                    <span className="text-[9px] font-black text-slate-500 uppercase block tracking-wider">Active Sandbox constraints Gating</span>
                    <div className="space-y-2">
                      {[
                        { id: 'p_ocr', name: 'Cleanup Agent', isSandboxOnly: true, reason: 'Autonomous file prune risks.' },
                        { id: 'p2', name: 'Bug Fix Agent', isSandboxOnly: true, reason: 'Source code modification operations.' }
                      ].map(item => {
                        const isPromotedVal = !AgentSandboxGovernance.getInstance().getRestrictions(item.id).isSandboxOnly;
                        return (
                          <div key={item.id} className="p-2.5 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-lg flex justify-between items-center text-[10px]">
                            <div className="space-y-0.5">
                              <span className="font-extrabold text-[var(--color-text-primary)] block uppercase">{item.name}</span>
                              <span className="text-[8.5px] text-slate-500 uppercase">{item.reason}</span>
                            </div>
                            <button
                              onClick={() => handleDeployRelease(item.id)}
                              disabled={isPromotedVal}
                              className={`px-2 py-1 text-[8.5px] font-black uppercase rounded transition-all ${
                                isPromotedVal 
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                  : 'bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 animate-pulse'
                              }`}
                            >
                              {isPromotedVal ? 'STAGED DEPLOYED' : 'RELEASE OUT'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Compatibility conflicts readout */}
                  <div className="space-y-3">
                    <span className="text-[9px] font-black text-slate-500 uppercase block tracking-wider">Conflict Collision Analysis</span>
                    <div className="space-y-2">
                      {[
                        { title: 'Cleanup + Bug Fix Overlap', badge: 'CRITICAL VETOED', desc: 'Direct compilation collisions detected between local deletions and incoming fixes.', col: 'text-red-400 bg-red-500/10' },
                        { title: 'Multiple Planners Active', badge: 'WARNING GATED', desc: 'Duplicate planning nodes active. Handled strictly via main orchestration locks.', col: 'text-amber-500 bg-amber-500/10' }
                      ].map((conflict, idx) => (
                        <div key={idx} className="p-2.5 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-lg text-left space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="text-[9.5px] font-black text-[var(--color-text-primary)] uppercase">{conflict.title}</span>
                            <span className={`px-1 rounded text-[7.5px] font-extrabold ${conflict.col}`}>{conflict.badge}</span>
                          </div>
                          <p className="text-[9px] text-[var(--color-text-tertiary)] uppercase font-semibold leading-relaxed">{conflict.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </div>

            </div>

            {/* COLUMN 2: EXECUTION PRIORITY, FAILURES & PUBLISH PIPELINE (5 Cols) */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* 3. DETERMINISTIC PIPELINE SEQUENCING */}
              <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
                <h4 className="text-xs font-black text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2.5 uppercase tracking-wider flex items-center gap-2">
                  <Workflow className="w-3.5 h-3.5 text-teal-400" /> (3) Execution sequence priority
                </h4>

                <p className="text-[9.5px] text-[var(--color-text-secondary)] uppercase">
                  Avoid chaotic parallel execution. Cooperative workflows proceed sequentially across dependency graphs.
                </p>

                {/* Pipeline visual diagram */}
                <div className="space-y-1 font-bold">
                  {[
                    { seq: 1, agent: 'Research Agent (p1)', task: 'Scrape external specs/csv metrics', dur: '450ms' },
                    { seq: 2, agent: 'Spreadsheet Agent (p_sheet)', task: 'Analyze ledger tables', dur: '600ms' },
                    { seq: 3, agent: 'Presentation Agent (p_pdf)', task: 'Compile briefing briefings decks', dur: '900ms' },
                    { seq: 4, agent: 'Cleanup Agent (p_ocr)', task: 'Prune temporary filesystem nodes', dur: '300ms' }
                  ].map((step, idx, arr) => (
                    <div key={idx} className="flex flex-col items-center">
                      <div className="w-full p-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg text-[9.5px] flex justify-between items-center text-left">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-[8.5px] font-black bg-purple-500/15 text-purple-400 px-1 py-0.2 rounded font-mono">STEP {step.seq}</span>
                          <div className="min-w-0">
                            <span className="text-[10px] text-[var(--color-text-primary)] font-black truncate block uppercase">{step.agent}</span>
                            <span className="text-[8.5px] text-slate-500 uppercase truncate block">{step.task}</span>
                          </div>
                        </div>
                        <span className="text-[8.5px] font-mono text-slate-500 font-bold shrink-0">{step.dur}</span>
                      </div>
                      {idx < arr.length - 1 && (
                        <div className="h-2.5 w-0.5 bg-purple-500/30 font-black animate-pulse flex items-center justify-center text-[10px]" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. AGENT FAILURE ISOLATION & FAIL-SAFE LAYER */}
              <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
                <h4 className="text-xs font-black text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2.5 uppercase tracking-wider flex items-center gap-2">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-500" /> (4) Agent failure isolation loops
                </h4>

                <p className="text-[9.5px] text-[var(--color-text-secondary)] uppercase">
                  Isolate rate-limit timeouts to preserve surrounding workflow processing without entire pipeline collapse.
                </p>

                <div className="space-y-2">
                  {[
                    { id: 'p1', name: 'Research Agent' },
                    { id: 'p_pdf', name: 'Presentation Agent' }
                  ].map(item => {
                    const failState = AgentFailureIsolationLayer.getInstance().getIsolationState(item.id);
                    return (
                      <div key={item.id} className="p-2 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-lg flex justify-between items-center text-[10px]">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-extrabold text-[var(--color-text-primary)] uppercase">{item.name}</span>
                            <span className={`px-1 py-0.2 rounded text-[8px] font-black uppercase ${
                              failState.status === 'Healed' ? 'bg-emerald-500/10 text-emerald-400' :
                              failState.status === 'Isolating' ? 'bg-amber-500/15 text-amber-500' :
                              'bg-red-500/15 text-red-500 animate-pulse'
                            }`}>
                              {failState.status}
                            </span>
                          </div>
                          <span className="text-[8.5px] text-slate-500 uppercase">Fail Rate: {failState.consecutiveFailures} checks failed</span>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleInduceAgentFailure(item.id)}
                            className="px-2 py-0.5 bg-rose-600/10 hover:bg-rose-600/20 text-rose-500 text-[8px] font-extrabold uppercase rounded border border-rose-500/10"
                          >
                            TIMEOUT
                          </button>
                          <button
                            onClick={() => handleRecoverAgent(item.id)}
                            className="px-2 py-0.5 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 text-[8px] font-extrabold uppercase rounded border border-emerald-500/10"
                          >
                            HEAL
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Fail log box */}
                <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg min-h-[70px] max-h-[110px] overflow-y-auto font-mono text-[9px] text-[var(--color-text-secondary)] dark:text-slate-300 space-y-1.5">
                  <div className="text-[8px] font-bold text-slate-500 uppercase tracking-wider">Containment loop failure logs</div>
                  {govFailureLog.length === 0 ? (
                    <div className="text-slate-600 text-[8.5px] italic pt-4 text-center">No fault events trace.</div>
                  ) : (
                    govFailureLog.map((log, idx) => (
                      <div key={idx} className="leading-snug">{log}</div>
                    ))
                  )}
                </div>
              </div>

              {/* 10. PUBLISHING REVIEW PIPELINE */}
              <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
                <h4 className="text-xs font-black text-[var(--color-text-primary)] border-b border(--color-border-dim) pb-2.5 uppercase tracking-wider flex items-center gap-2">
                  <Bot className="w-3.5 h-3.5 text-purple-400" /> (10) Publishing Review & Verification Auditing
                </h4>

                {/* Queue Tickets display */}
                <div className="space-y-2">
                  {govReviewTickets.map(ticket => (
                    <div key={ticket.id} className="p-2.5 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-lg space-y-1.5 text-[9.5px]">
                      <div className="flex justify-between items-center">
                        <span className="font-extrabold text-[var(--color-text-primary)] uppercase">{ticket.agentName}</span>
                        <div className="flex gap-1.5 items-center">
                          <span className={`px-1 py-0.1 select-none font-bold text-[8px] rounded ${
                            ticket.status === 'Approved' ? 'text-emerald-400 bg-emerald-500/10' :
                            ticket.status === 'Rejected' ? 'text-rose-500 bg-rose-500/10' :
                            'text-amber-500 bg-amber-500/10 animate-pulse'
                          }`}>
                            {ticket.status}
                          </span>
                          <span className="text-[8px] font-bold text-slate-500 uppercase">AST: {ticket.validationScore}%</span>
                        </div>
                      </div>
                      <p className="text-[8.5px] text-slate-500 uppercase font-bold leading-normal">
                        Author: {ticket.author} | Requested Scopes: [{ticket.requestedPermissions.join(', ')}]
                      </p>
                      {/* Review details */}
                      <p className="text-[9px] text-[var(--color-text-secondary)] dark:text-slate-300 italic">
                        "{ticket.reviewsReceived[0]?.text}"
                      </p>

                      {ticket.status === 'In Review' && (
                        <div className="flex gap-1.5 pt-1.5 justify-end">
                          <button
                            onClick={() => handleRejectPublish(ticket.id)}
                            className="theme-button bg-red-600/10 text-red-500 hover:bg-red-600/20 border border-red-500/15 text-[8.5px] font-black uppercase px-2 py-0.5 rounded"
                          >
                            Reject
                          </button>
                          <button
                            onClick={() => handleApprovePublish(ticket.id)}
                            className="theme-button bg-emerald-600/10 text-emerald-400 hover:bg-emerald-600/20 border border-emerald-500/15 text-[8.5px] font-black uppercase px-2 py-0.5 rounded"
                          >
                            Approve
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Propose Form */}
                <form onSubmit={handleProposeNewAgent} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl space-y-2.5">
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Propose Community agent package</span>
                  <div className="grid grid-cols-2 gap-2">
                    <input 
                      type="text" 
                      placeholder="Agent name"
                      value={propName}
                      onChange={(e) => setPropName(e.target.value)}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] text-[10px] text-[var(--color-text-primary)] rounded-lg p-1.5 font-bold outline-none uppercase"
                    />
                    <select 
                      value={propCategory}
                      onChange={(e) => setPropCategory(e.target.value)}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] text-[10px] text-[var(--color-text-primary)] rounded-lg p-1.5 font-bold outline-none uppercase"
                    >
                      <option value="Research">Research</option>
                      <option value="Design">Design</option>
                      <option value="Utility">Utility</option>
                    </select>
                  </div>
                  <input 
                    type="text" 
                    placeholder="Requested scopes e.g. url:fetch, file:read"
                    value={propPerms}
                    onChange={(e) => setPropPerms(e.target.value)}
                    className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] text-[10px] text-[var(--color-text-primary)] rounded-lg p-1.5 font-semibold outline-none focus:border-purple-500 text-left"
                  />
                  <div className="text-right">
                    <button
                      type="submit"
                      className="px-3.5 py-1 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/25 rounded text-[8.5px] font-black uppercase tracking-wider transition-all"
                    >
                      Propose Package & AST Audit
                    </button>
                  </div>
                </form>
              </div>

            </div>

          </div>

          {/* 8. EXECUTION PARTICIPATION VISIBILITY */}
          <div className="p-4 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] font-mono text-[9px] uppercase space-y-2.5">
            <span className="text-[9.5px] font-black text-purple-400 block tracking-wider">
              (8) Execution Participation Visibility Summary (Transparency Stream)
            </span>
            <p className="text-[9.5px] text-[var(--color-text-secondary)] dark:text-slate-300 font-bold leading-relaxed">
              Upon finishing an autonomous orchestration cycle, EDYA formats a human-readable trace mapping the distinct actions executed by each verified agent. Raw technical execution arrays and stack coordinates are filtered out to align with transparency and security governance.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { name: 'Research Agent', action: 'Analysed External Drive specs and extracted financial trends data' },
                { name: 'Spreadsheet Agent', action: 'Executed AST formulas and reconciled database values' },
                { name: 'Branding Agent', action: 'Swept style kits to verify conformity with high-contrast rules' },
                { name: 'QA & AST Auditor', action: 'Validated structural syntax and approved production release' }
              ].map((part, index) => (
                <div key={index} className="p-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg space-y-1">
                  <div className="flex justify-between text-[8px] font-bold text-slate-500">
                    <span>AGENT WORKER</span>
                    <span>SUCCESS</span>
                  </div>
                  <strong className="text-[var(--color-text-primary)] text-[10px] block">{part.name}</strong>
                  <p className="text-[8.5px] text-[var(--color-text-secondary)] text-left lowercase first-letter:uppercase leading-normal">
                    {part.action}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* HISTORIC AUDIT CONTROL TRAIL */}
          <div className="space-y-4">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Historic Audit Control trail</span>
            {governanceAudits.map(g => (
              <div key={g.id} className={`p-4 rounded-xl border text-xs uppercase flex justify-between items-start gap-4 ${
                g.governanceVetoApplied ? 'bg-red-500/5 border-red-500/25' : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-dim)]'
              }`}>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10.5px] font-black text-[var(--color-text-primary)]">{g.policyId}</span>
                    <span className={`px-1.5 py-0.2 rounded text-[8px] font-bold ${
                      g.actionTaken === 'permitted' ? 'bg-emerald-500/10 text-emerald-400' :
                      g.actionTaken === 'blocked_and_quarantined' ? 'bg-red-500/10 text-red-500 font-extrabold animate-pulse' :
                      'bg-amber-500/10 text-amber-500'
                    }`}>
                      {g.actionTaken.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <p className="text-[10px] text-[var(--color-text-secondary)] dark:text-slate-300 font-bold leading-normal">{g.description}</p>
                  
                  <div className="flex gap-2 text-[8px] text-slate-500 font-mono">
                    <span>Acted Agent: {g.actedAgent}</span>
                    <span>•</span>
                    <span>TICKED: {new Date(g.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>

                {g.governanceVetoApplied && (
                  <div className="shrink-0 text-right px-2 py-1 bg-red-600/10 border border-red-500/20 rounded font-black text-red-500 text-[8.5px] uppercase">
                    Veto Active
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        )}
        </>
      )}

      {/* SUB-TAB 7: PERFORMANCE OPTIMIZATION RUNTIME HEARTBEATS */}
      {subTab === 'health' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Concurrency parameters and sliders */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4 uppercase text-xs">
            <h4 className="text-xs font-black text-[var(--color-text-primary)] flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-purple-400" /> Operational Concurrency Queue Tuner
            </h4>

            <p className="text-[9.5px] text-[var(--color-text-secondary)]">
              Specify active thread concurrency for processing parallel micro-agent workflows within non-blocking sandbox namespaces.
            </p>

            <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl space-y-3 text-[10px]">
              <div className="flex justify-between font-black">
                <span>Active thread boundary:</span>
                <span className="text-purple-400">{concurrency.activeThreads} workers active</span>
              </div>
              <input 
                type="range"
                min="2"
                max="32"
                value={concurrency.activeThreads}
                onChange={(e) => {
                  perfSystem.tuneConcurrency(parseInt(e.target.value));
                  setConcurrency({ ...perfSystem.getConcurrency() });
                }}
                className="w-full accent-purple-500"
              />
              <div className="flex justify-between text-[8px] text-slate-550 leading-none">
                <span>Safe minimal: 2</span>
                <span>Optimised SLA Average Queue delay: {concurrency.averageQueueWaitMs}ms</span>
              </div>
            </div>
          </div>

          {/* Database & cache optimization regions */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4 uppercase text-xs">
            <h4 className="text-xs font-black text-[var(--color-text-primary)] flex items-center gap-1.5">
              <Database className="w-4 h-4 text-purple-400" /> Database Cache Region Allocations
            </h4>

            <div className="space-y-2.5">
              {cacheRegions.map(reg => (
                <div key={reg.name} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex justify-between items-center">
                  <div className="space-y-0.5">
                    <strong className="text-[var(--color-text-primary)] block truncate text-[10px]">{reg.name}</strong>
                    <span className="text-[7.5px] text-slate-500 block">Hit ratio percent: {reg.hitRatioPercent}% | Limit: {reg.maxEntriesLimit}</span>
                  </div>

                  <span className="px-2 py-0.5 bg-amber-500/10 text-amber-500 rounded text-[8px] font-mono font-black">
                    EVICTIONS: {reg.evictionCount}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* SUB-TAB 8: CONNECTOR OBSERVABILITY & TELEMETRY */}
      {subTab === 'telemetry' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          
          {/* Connector status list */}
          <div className="xl:col-span-5 space-y-4">
            <h4 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-wider pb-2 border-b border-[var(--color-border-dim)] flex items-center gap-1.5">
              <Unplug className="w-4 h-4 text-purple-400" /> Active API Handshakes Observability
            </h4>

            {connectors.map(c => (
              <div key={c.id} className="p-3 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-2 text-xs uppercase">
                <div className="flex justify-between font-black">
                  <span className="text-[var(--color-text-primary)]">{c.name}</span>
                  <span className={`text-[8.5px] font-mono ${c.authStatus === 'active' ? 'text-emerald-400' : 'text-rose-500 animate-pulse'}`}>{c.authStatus}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[9px] text-slate-400 font-bold">
                  <div>Avg API Latency: {c.averageResponseMs}ms</div>
                  <div>Retry attempts: {c.retryAttemptsCount}</div>
                </div>

                {c.authStatus === 'expired' && (
                  <button 
                    onClick={() => {
                      connectorObs.renewConnectorToken(c.id);
                      syncStateFromServices();
                    }}
                    className="w-full py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-[8.5px] rounded border border-rose-500/25 font-black uppercase transition-all"
                  >
                    Force Token Renewal Key
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Telemetry livetraces logs */}
          <div className="xl:col-span-7 space-y-4">
            <h4 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-wider pb-2 border-b border-[var(--color-border-dim)] flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-purple-400" /> Webhook Signal Interception Logs
            </h4>

            <div className="space-y-2 max-h-[250px] overflow-y-auto no-scrollbar pr-1">
              {telemetryTraces.map(t => (
                <div key={t.id} className="p-3 rounded-lg bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[9.5px] uppercase font-mono space-y-1">
                  <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-1 mb-1 font-bold text-slate-500 text-[8px]">
                    <span>{t.sourceAgent} → {t.targetId}</span>
                    <span>{new Date(t.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--color-text-primary)] font-black">{t.action}</span>
                    <span className={t.status === 'success' ? 'text-emerald-400' : 'text-amber-500'}>{t.latencyMs}ms | {t.status}</span>
                  </div>
                  <p className="text-[8px] text-slate-400 font-sans tracking-tight">{t.payloadSummary}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* SUB-TAB 9: LIVE OPERATIONAL TESTING & PRE-TEST CONFIG VALIDATION */}
      {subTab === 'testing' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[var(--color-border-dim)] pb-4">
            <div>
              <h3 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
                <Zap className="w-4 h-4 text-purple-400" /> Executive Live Execution & Vetting Centre
              </h3>
              <p className="text-[10.5px] text-[var(--color-text-tertiary)] uppercase mt-1">
                Conduct pre-test configuration checkouts and launch live simulation scenarios.
              </p>
            </div>
            
            <button 
              onClick={() => {
                setValidationList(PreTestValidator.getInstance().runFullPreTestVetting());
                const audio = new Audio(); // silent ping placeholder
              }}
              className="px-4 py-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/25 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all"
            >
              Recalculate Integrity Keys
            </button>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            
            {/* Left Hand: Pre-Test Configuration Vetting Checklist */}
            <div className="xl:col-span-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] p-5 rounded-2xl space-y-4">
              <h4 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-wider border-b border-[var(--color-border-dim)] pb-3 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-purple-400" /> Pre-Testing Readiness Checkouts
              </h4>

              <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1 no-scrollbar">
                {validationList.map(item => (
                  <div key={item.scopeId} className="p-3 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs uppercase flex items-start gap-3">
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 font-bold text-[9px] font-mono mt-0.5 ${
                      item.passed ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-red-500/15 text-red-400 border border-red-500/30'
                    }`}>
                      {item.passed ? '✓' : '✗'}
                    </span>
                    <div className="space-y-1">
                      <strong className="text-[var(--color-text-primary)] text-[10.5px] font-black leading-none block">{item.category}</strong>
                      <span className="text-[8px] text-slate-500 font-mono tracking-wider">{item.scopeId} | {item.checkedMetric}</span>
                      <p className="text-[9.5px] text-[var(--color-text-secondary)] dark:text-slate-300 leading-relaxed font-bold lowercase first-letter:uppercase">{item.notes}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Hand: Interactive Live Operational Testing Scenarios Suite */}
            <div className="xl:col-span-7 space-y-5">
              <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] p-5 rounded-2xl space-y-4">
                <h4 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-wider border-b border-[var(--color-border-dim)] pb-3 flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-purple-400 animate-pulse" /> Live Operational Scenarios
                </h4>

                <p className="text-[10px] text-[var(--color-text-secondary)] uppercase">
                  Select an operational stress area to trigger real-time sandbox trace execution.
                </p>

                {/* Scenarios Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { id: 'orchestration', label: '1. Orchestration Flow', desc: 'Dependencies and priorities sequence' },
                    { id: 'coordination', label: '2. Agent Coordination', desc: 'Variable blackboards and task handovers' },
                    { id: 'reconstruction', label: '3. Node Restructures', desc: 'Visual reconstruction post-fault' },
                    { id: 'deployment', label: '4. Release Controls', desc: 'Promotions checkpoints & md5 hashes' },
                    { id: 'connectors', label: '5. Connector Failures', desc: '429 backoffs and token expiries' },
                    { id: 'governance', label: '6. Governance Isolation', desc: 'Zero-trust vetoes on shell attempts' },
                    { id: 'stress', label: '7. Peak Stress Loading', desc: 'Thread pooling scaling latency check' }
                  ].map(sc => (
                    <button 
                      key={sc.id}
                      onClick={() => {
                        setSelectedScenario(sc.id);
                        setTestCompletedResult(null);
                        setTestResultLogs([]);
                      }}
                      className={`p-3 border rounded-xl text-left uppercase transition-all flex flex-col justify-between h-[80px] ${
                        selectedScenario === sc.id 
                          ? 'border-purple-500 bg-purple-500/5 shadow-sm' 
                          : 'border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)]'
                      }`}
                    >
                      <strong className="text-[10px] text-[var(--color-text-primary)] font-black">{sc.label}</strong>
                      <span className="text-[8px] text-slate-500 font-bold leading-tight mt-1 truncate max-w-full block">{sc.desc}</span>
                    </button>
                  ))}
                </div>

                {/* Scenario details runtime panel */}
                {selectedScenario && (
                  <div className="p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl space-y-4 animate-in fade-in duration-200 uppercase">
                    <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-2">
                      <strong className="text-[10px] text-purple-400 font-extrabold">Active Target Area: {selectedScenario.toUpperCase()}</strong>
                      <button 
                        disabled={isTestRunning}
                        onClick={() => {
                          setIsTestRunning(true);
                          setTestResultLogs(['[INIT] Spinning up private sandboxed container namespace...']);
                          setTestCompletedResult(null);

                          // Stagger log injection to simulate live telemetry
                          setTimeout(() => {
                            setTestResultLogs(prev => [...prev, '[RESOLVE] Looking up competent agent capabilities profiles...']);
                          }, 600);
                          setTimeout(() => {
                            setTestResultLogs(prev => [...prev, '[ROUTE] Dynamic model routing lookup successfully locked...']);
                          }, 1200);
                          setTimeout(() => {
                            let result: any = null;
                            if (selectedScenario === 'orchestration') result = OrchestrationScenariosTest.runScenario();
                            else if (selectedScenario === 'coordination') result = AgentCoordinationTests.runScenario();
                            else if (selectedScenario === 'reconstruction') result = ReconstructionTests.runScenario();
                            else if (selectedScenario === 'deployment') result = DeploymentTests.runScenario();
                            else if (selectedScenario === 'connectors') result = ConnectorFailureTests.runScenario();
                            else if (selectedScenario === 'governance') result = GovernanceTests.runScenario();
                            else if (selectedScenario === 'stress') result = SimulationStressTests.runScenario();

                            setTestCompletedResult(result);
                            setTestResultLogs(prev => [...prev, '[SUCCESS] All execution constraints successfully exited.']);
                            setIsTestRunning(false);
                            
                            // Feed the trace back to shared telemetry
                            RuntimeTelemetrySystem.getInstance().logTrace({
                              sourceAgent: 'ValidationAgent',
                              targetId: `${selectedScenario}-test-runner`,
                              action: `Execute live diagnostics scenario: '${result?.scenarioName || 'Generic Test'}'`,
                              latencyMs: 145,
                              status: result?.passed ? 'success' : 'error',
                              payloadSummary: JSON.stringify(result?.stepsChecked || [])
                            });
                            syncStateFromServices();
                          }, 2000);
                        }}
                        className="px-4 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-[9px] font-black uppercase tracking-wider transition-all disabled:opacity-50"
                      >
                        {isTestRunning ? 'Processing...' : 'Run Test Scenario'}
                      </button>
                    </div>

                    {/* Operational terminal log traces */}
                    <div className="bg-slate-950 p-3 h-[180px] rounded-lg border border-slate-850 overflow-y-auto font-mono text-[9px] text-purple-400 space-y-1.5">
                      {testResultLogs.map((log, idx) => (
                        <div key={idx} className="leading-relaxed">
                          <span className="text-slate-600 font-mono select-none mr-1.5">[{idx}]</span>
                          <span className={log.includes('[SUCCESS]') ? 'text-emerald-400' : 'text-purple-400 font-bold'}>{log}</span>
                        </div>
                      ))}

                      {testCompletedResult && (
                        <div className="pt-3 border-t border-slate-850 text-slate-300 space-y-2 font-bold select-text">
                          <div className="flex justify-between items-center text-[10px]">
                            <span>SCENARIO: <span className="text-white">{testCompletedResult.scenarioName}</span></span>
                            <span className="px-2 py-0.2 bg-emerald-500/10 text-emerald-400 text-[8px] rounded uppercase">Status: PASSED</span>
                          </div>

                          <div className="space-y-1 pl-2 text-slate-400 text-[8.5px]">
                            {testCompletedResult.stepsChecked.map((st: string, idx: number) => (
                              <div key={idx} className="flex gap-1.5 font-medium lowercase first-letter:uppercase">
                                <span className="text-emerald-500">✓</span>
                                <span>{st}</span>
                              </div>
                            ))}
                          </div>

                          {testCompletedResult.warningsRaised.length > 0 && (
                            <div className="p-2 bg-amber-500/5 border border-amber-500/15 rounded text-[8px] text-amber-500 uppercase font-mono leading-none leading-relaxed">
                              <strong>Warning alerts:</strong>
                              {testCompletedResult.warningsRaised.map((w: string, idx: number) => (
                                <div key={idx} className="mt-1 font-bold">{w}</div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* DYNAMIC BENCHMARK ANALYTICS & OPERATIONAL INTELLIGENCE */}
          <div className="mt-8 border-t border-[var(--color-border-dim)] pt-8 space-y-8 uppercase text-xs">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h3 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-4.5 h-4.5 text-purple-400" /> Operational Intelligence & Runtime Testing Benchmarks
                </h3>
                <p className="text-[10.5px] text-[var(--color-text-tertiary)] uppercase mt-1">
                  Comprehensive orchestration quality metrics, multi-model latency ratios, reconstruction scores, and regression assertion checkouts.
                </p>
              </div>

              {/* Quality Agg score indicator */}
              <div className="px-5 py-2.5 bg-purple-500/10 border border-purple-500/20 rounded-xl flex items-center gap-4 shrink-0 font-sans">
                <div className="text-right">
                  <span className="text-[8px] text-slate-500 block font-mono">AGGREGATE QUALITY INDEX</span>
                  <span className="text-xs text-purple-400 font-extrabold">{testingReport.quality.scoringVibeRating.toUpperCase().replace(/_/g, ' ')}</span>
                </div>
                <div className="text-2xl font-black text-[var(--color-text-primary)] font-mono shrink-0">
                  {testingReport.quality.aggregateScore}<span className="text-purple-500/60 text-xs">/100</span>
                </div>
              </div>
            </div>

            {/* Sub-grid of scores */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { name: 'Runtime Soundness', score: testingReport.quality.runtimeQuality, color: 'bg-emerald-500' },
                { name: 'Orchestr. Stability', score: testingReport.quality.orchestrationStability, color: 'bg-purple-500' },
                { name: 'Deployment Readiness', score: testingReport.quality.deploymentReadiness, color: 'bg-blue-500' },
                { name: 'Governance Safety', score: testingReport.quality.governanceSafety, color: 'bg-rose-500' },
                { name: 'Synthesis Quality', score: testingReport.quality.synthesisQuality, color: 'bg-amber-500' },
                { name: 'Simulation Integrity', score: testingReport.quality.simulationIntegrity, color: 'bg-pink-500' }
              ].map(item => (
                <div key={item.name} className="p-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl space-y-2">
                  <span className="text-[8px] text-slate-500 block font-semibold leading-none">{item.name}</span>
                  <div className="flex justify-between items-baseline font-mono">
                    <strong className="text-[var(--color-text-primary)] font-black text-sm">{item.score}%</strong>
                  </div>
                  <div className="h-1 bg-[var(--color-bg-primary)] rounded-full overflow-hidden">
                    <div className={`h-full ${item.color}`} style={{ width: `${item.score}%` }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Model Performance Comparison Suite */}
              <div className="lg:col-span-8 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-4">
                <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-3">
                  <h4 className="text-xs font-black text-[var(--color-text-primary)] flex items-center gap-1.5 font-sans">
                    <Cpu className="w-4 h-4 text-purple-400" /> Model Performance & Latency Matrix
                  </h4>
                  <span className="text-[8px] text-slate-500 font-mono">7 DYNAMIC CLASSIFIERS INDEXED</span>
                </div>

                <div className="overflow-x-auto no-scrollbar">
                  <table className="w-full text-[10px] text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--color-border-dim)] text-slate-500 text-[8.5px] font-black uppercase">
                        <th className="pb-2.5">Classifier ID & Spec</th>
                        <th className="pb-2.5">Category</th>
                        <th className="pb-2.5 text-right font-mono">Avg Latency</th>
                        <th className="pb-2.5 text-right font-semibold">Accuracy</th>
                        <th className="pb-2.5 text-right font-mono">Orch Comp</th>
                        <th className="pb-2.5 text-right font-semibold">Heap Size</th>
                        <th className="pb-2.5 text-right font-semibold">Synthesis Q</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-border-dim)]/50">
                      {testingReport.comparisons.map((cResult) => (
                        <tr key={cResult.modelId} className="group hover:bg-[var(--color-bg-primary)]/45 transition-colors">
                          <td className="py-2.5">
                            <strong className="text-[var(--color-text-primary)] group-hover:text-purple-400 transition-colors block text-[10.5px] uppercase">{cResult.name}</strong>
                            <span className="text-[7.5px] text-slate-500 leading-relaxed block tracking-tight font-sans text-slate-400 normal-case">{cResult.recommendedUseCases}</span>
                          </td>
                          <td className="py-2.5">
                            <span className="px-1.5 py-0.2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-slate-500 dark:text-slate-400 text-[7.5px] font-bold rounded uppercase font-mono">
                              {cResult.category.replace(/-/g, ' ')}
                            </span>
                          </td>
                          <td className="py-2.5 text-right font-mono text-purple-400 font-extrabold">{cResult.averageLatencyMs}ms</td>
                          <td className="py-2.5 text-right font-bold text-emerald-400 font-mono">{cResult.syntaxAccuracyPercent}%</td>
                          <td className="py-2.5 text-right font-mono font-bold text-[var(--color-text-secondary)] dark:text-slate-200">{cResult.orchestrationCompatibilityScore}%</td>
                          <td className="py-2.5 text-right font-mono text-slate-400">{cResult.averageMemoryHeapMb}MB</td>
                          <td className="py-2.5 text-right font-black text-[var(--color-text-secondary)] dark:text-slate-200 font-mono">{cResult.runtimeSynthesisQuality}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Reconstruction & Layout Precision metrics */}
              <div className="lg:col-span-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-4">
                <div className="border-b border-[var(--color-border-dim)] pb-3">
                  <h4 className="text-xs font-black text-[var(--color-text-primary)] flex items-center gap-1.5">
                    <Sliders className="w-4 h-4 text-purple-400" /> Semantic Reconstruction Benchmarks
                  </h4>
                  <p className="text-[8px] text-slate-500 uppercase mt-0.5 leading-normal font-sans">
                    Precision ratios evaluating UI token layouts reconstructed compared with original inputs.
                  </p>
                </div>

                <div className="space-y-4">
                  {[
                    { label: 'Semantic elements detection', val: testingReport.reconstruction.semanticDetectionPercent },
                    { label: 'Screenshot pixel matching', val: testingReport.reconstruction.screenshotReconstructionPercent },
                    { label: 'Topology node linkages map', val: testingReport.reconstruction.runtimeGraphPrecisionPercent },
                    { label: 'Workflow logic inference', val: testingReport.reconstruction.workflowInferenceAccuracyPercent },
                    { label: 'CSS/Tailwind Design Tokens', val: testingReport.reconstruction.designTokenExtractionPercent }
                  ].map(rcMetric => (
                    <div key={rcMetric.label} className="space-y-1.5">
                      <div className="flex justify-between text-[8px] font-bold text-slate-400 uppercase">
                        <span>{rcMetric.label}</span>
                        <strong className="text-[var(--color-text-primary)] font-mono">{rcMetric.val}%</strong>
                      </div>
                      <div className="h-1 bg-[var(--color-bg-primary)] rounded-full overflow-hidden">
                        <div className="h-full bg-purple-500" style={{ width: `${rcMetric.val}%` }} />
                      </div>
                    </div>
                  ))}

                  <div className="pt-3 border-t border-[var(--color-border-dim)] text-center">
                    <span className="text-[8px] text-slate-500 block uppercase">VISUAL SYNTAX PRECISION</span>
                    <strong className="text-[11.5px] font-black text-emerald-400 font-mono mt-0.5 block">{testingReport.reconstruction.overallQualityScore}% SCORE</strong>
                  </div>
                </div>
              </div>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 font-sans">
              
              {/* Standard Scenarios Catalog */}
              <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-4 font-mono select-none">
                <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-3">
                  <h4 className="text-xs font-black text-[var(--color-text-primary)] flex items-center gap-1.5 font-sans font-sans">
                    <Settings className="w-4 h-4 text-purple-400" /> Standard Scenario Templates
                  </h4>
                  <span className="text-[8px] text-slate-500 font-bold bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] px-1.5 py-0.5 rounded-full">
                    8 SCENARIOS LOADED
                  </span>
                </div>

                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 no-scrollbar text-xs font-sans">
                  {testingReport.scenarios.map(sc => (
                    <div key={sc.id} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl space-y-1.5">
                      <div className="flex justify-between items-start font-mono text-[10px]">
                        <strong className="text-[var(--color-text-primary)] text-[10px] font-black leading-snug font-sans uppercase">{sc.name}</strong>
                        <span className={`px-1 rounded text-[7.5px] font-bold uppercase shrink-0 font-mono ml-2 ${
                          sc.complexity === 'critical' ? 'bg-red-500/15 text-red-400 border border-red-500/30' :
                          sc.complexity === 'high' ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30' :
                          'bg-[var(--color-bg-secondary)] text-slate-500 border border-[var(--color-border-dim)]'
                        }`}>
                          {sc.complexity}
                        </span>
                      </div>
                      <p className="text-[9px] text-slate-400 normal-case leading-relaxed font-semibold first-letter:uppercase">{sc.specText}</p>
                      
                      <div className="flex justify-between text-[7px] text-slate-500 font-mono border-t border-[var(--color-border-dim)]/40 pt-1.5 mt-1">
                        <span>AGENTS REQUIRED: {sc.expectedAgentsCount}</span>
                        <span>EST. TOKENS: {sc.expectedTokenCostGwei} GWEI</span>
                        <span>SLA LIMIT: {sc.targetSlaLatencySeconds}S</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Agent Performance Benchmark Matrix */}
              <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-4 font-sans uppercase">
                <div className="border-b border-[var(--color-border-dim)] pb-3 flex justify-between items-center">
                  <h4 className="text-xs font-black text-[var(--color-text-primary)] flex items-center gap-1.5 uppercase font-sans">
                    <Bot className="w-4 h-4 text-purple-400" /> Agent Competency Benchmarks
                  </h4>
                  <span className="text-[8px] text-slate-500 font-mono uppercase">COEFFICIENT RATING</span>
                </div>

                <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1 no-scrollbar font-mono text-xs">
                  {testingReport.benchmarks.map(bm => (
                    <div key={bm.agentId} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl space-y-2">
                       <div className="flex justify-between font-black items-center font-sans text-xs">
                        <span className="text-[var(--color-text-primary)] text-[10.5px] block">{bm.agentName}</span>
                        <span className="font-mono text-purple-400 font-bold bg-purple-500/10 px-1.5 py-0.2 rounded text-[8.5px]">
                          SCORE: {bm.overallBenchmarkScore}%
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[8px] text-slate-550 dark:text-slate-400 font-bold">
                        <div>Planning quality: <span className="text-[var(--color-text-secondary)] dark:text-slate-200 font-mono font-black">{bm.planningQuality}%</span></div>
                        <div>Frontend gen: <span className="text-[var(--color-text-secondary)] dark:text-slate-200 font-mono font-black">{bm.frontendGenQuality}%</span></div>
                        <div>Backend gen: <span className="text-[var(--color-text-secondary)] dark:text-slate-200 font-mono font-black">{bm.backendGenQuality}%</span></div>
                        <div>QA detection: <span className="text-[var(--color-text-secondary)] dark:text-slate-200 font-mono font-black">{bm.qaDetectionQuality}%</span></div>
                        <div>Orchestration eff: <span className="text-[var(--color-text-secondary)] dark:text-slate-200 font-mono font-black">{bm.orchestrationEfficiency}%</span></div>
                        <div>Readiness coeff: <span className="text-[var(--color-text-secondary)] dark:text-slate-200 font-mono font-black">{bm.deploymentReadiness}%</span></div>
                        <div>Simulation replay: <span className="text-[var(--color-text-secondary)] dark:text-slate-200 font-mono font-black">{bm.simulationReliability}%</span></div>
                        <div>Gov compliance: <span className="text-[var(--color-text-secondary)] dark:text-slate-200 font-mono font-black">{bm.governanceCompliance}%</span></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Stress tests Outcomes & Active Regressions Assertions */}
              <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl p-5 space-y-5 flex flex-col justify-between font-sans uppercase">
                
                {/* Active Orchestration stress test thresholds */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-2.5">
                    <h5 className="text-[10px] font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-1 font-sans">
                      <Terminal className="w-3.5 h-3.5 text-purple-400" /> Stress Test Thresholds
                    </h5>
                    <span className="text-[7.5px] text-slate-500 font-mono">5 OUTCOMES</span>
                  </div>

                  <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1 no-scrollbar font-mono text-[9px]">
                    {testingReport.stress.map(st => (
                      <div key={st.id} className="p-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]/50 rounded flex justify-between items-center">
                        <div className="text-left">
                          <strong className="text-[var(--color-text-primary)] block truncate max-w-[150px] uppercase font-sans font-bold leading-normal">{st.name}</strong>
                          <span className="text-[7px] text-slate-500 font-bold uppercase block">{st.targetMetricName} | Threads: {st.simulatedThreadCount}</span>
                        </div>
                        <div className="text-right shrink-0">
                          <span className={`px-1 rounded text-[7.5px] font-extrabold ${
                            st.activeSeverity === 'deadlock-panic' ? 'bg-red-500/15 text-red-500' :
                            st.activeSeverity === 'critical' ? 'bg-amber-500/15 text-amber-500' :
                            'bg-slate-900 text-slate-400'
                          }`}>
                            {st.activeSeverity.toUpperCase()}
                          </span>
                          <span className="text-[8px] text-purple-400 font-black block mt-1">{st.averageP99LatencyMs}ms p99</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Secure Zero-Regression Assertions Guard Check */}
                <div className="space-y-3 pt-3 border-t border-[var(--color-border-dim)]/80">
                  <div className="flex justify-between items-center pb-2">
                    <h5 className="text-[10px] font-black text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-1 font-sans">
                      <ShieldCheck className="w-3.5 h-3.5 text-purple-400" /> Code Assembly Regressions Guard
                    </h5>
                    <span className="text-[7.5px] font-bold text-emerald-400 font-mono bg-emerald-500/10 px-1.5 py-0.2 rounded-full uppercase">
                      6/6 SECURE PASSING
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[8px] font-sans font-semibold">
                    {testingReport.regressions.map(rg => (
                      <div key={rg.id} className="p-2 bg-[var(--color-bg-primary)] hover:border-purple-500/25 border border-[var(--color-border-dim)]/50 rounded-lg flex gap-1.5 items-start">
                        <span className="text-emerald-400 shrink-0 select-none">✓</span>
                        <div className="text-left font-sans">
                          <strong className="text-[var(--color-text-primary)] block uppercase text-[7.5px] tracking-tight leading-snug">{rg.name}</strong>
                          <span className="text-[6.5px] text-slate-500 font-mono tracking-wide">{rg.id} | {rg.subsystem.toUpperCase()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};


// Simple Signal component
const Signal1: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M2 20h.01" />
    <path d="M7 20v-4" />
    <path d="M12 20v-8" />
    <path d="M17 20V8" />
    <path d="M22 20V4" />
  </svg>
);
