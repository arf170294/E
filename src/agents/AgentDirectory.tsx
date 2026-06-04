import React, { useState, useEffect } from 'react';
import { 
  Bot, 
  Cpu, 
  Settings2, 
  Plus, 
  Search, 
  Brain, 
  Zap, 
  ShieldCheck, 
  ShieldAlert,
  History,
  Activity,
  Box,
  MoreHorizontal,
  Power,
  RefreshCw,
  Clock,
  Dna,
  Coins,
  ArrowRight,
  Sparkles,
  Layers,
  Container,
  Database,
  Terminal,
  Unplug,
  X
} from 'lucide-react';
import { Agent, UserRole } from '../types';
import { authService } from '../services/auth/authService';
import { useGlobalSearch } from '../search/useGlobalSearch';
import { SearchRegistry } from '../search/SearchRegistry';
import { GlobalSearchBar } from '../search/GlobalSearchBar';
import { Users } from 'lucide-react';
import { RoleAuthorityProvider } from '../security/RoleAuthorityProvider';
import { RuntimeAuthorityManager } from '../runtime/orchestration/RuntimeAuthorityManager';
import { PermissionGuardMiddleware } from '../runtime/security/PermissionGuardMiddleware';
import { RuntimeMaturityDashboard } from '../components/RuntimeMaturityDashboard';
import { OrchestrationResilienceDashboard } from '../components/OrchestrationResilienceDashboard';
import { ExtensibleAgentRegistry, DynamicAgent } from './diagnostics/agentRegistry';
import { RuntimeRegistrySynchronizer } from './diagnostics/RuntimeRegistrySynchronizer';
import { AgentOrchestratorController } from './services/agentOrchestratorService';
import { AgentLifecycleManager } from './runtime/lifecycle-manager/lifecycleManager';
import { AgentDependencyResolver } from './runtime/dependency-resolution/dependencyResolver';
import { AgentOrchestrationFallback } from './runtime/orchestration-fallback/orchestrationFallback';
import { RuntimeProviderPolicyManager, ProviderPolicyState, ProviderRoutingEngine } from '../runtime/model-routing/provider-routing/providerPolicyManager';
import { 
  LocalModelRegistry, 
  SelfHostedStorageManager, 
  GPUExecutionRouter, 
  ModelArtifactManager, 
  DistributedRuntimeAllocator, 
  RuntimeProviderTopology,
  RuntimeTopologyManager
} from '../runtime/model-routing/distributedTopology';
import { OrchestrationTopologyEngine } from '../hub/runtime-monitoring/orchestrationTopology';
import { RuntimeTelemetrySystem } from '../runtime/telemetry/runtimeTelemetry';
import { RuntimeOrchestrationGraph } from '../runtime/orchestration/task-graph/RuntimeOrchestrationGraph';
import {
  ModelLifecycleManager,
  ArtifactVersionController,
  RuntimeCacheGovernor,
  QuantizationRegistry,
  GPUResourceScheduler,
  VRAMAllocationManager,
  ExecutionPriorityController,
  TokenBudgetManager,
  ProviderCostPolicy,
  SmartRoutingEconomics,
  AgentPermissionMatrix,
  SandboxIsolationManager,
  RuntimeMemoryGraph
} from '../runtime/model-routing/enterpriseGovernance';
import { CpuFirstGovernance } from './CpuFirstGovernance';

export interface AgentDirectoryProps {
  agents: Agent[];
  onConfigureAgent?: (agent: Agent) => void;
  onAddAgent?: () => void;
}

export const AgentDirectory = ({ agents, onConfigureAgent, onAddAgent }: AgentDirectoryProps) => {
  const [activeMode, setActiveMode] = useState<'design' | 'runtime' | 'governance'>('runtime');
  
  // Dynamic state from the Extensible Registry
  const [dynamicAgents, setDynamicAgents] = useState<DynamicAgent[]>([]);
  // Trigger re-renders when registry changes
  const [tick, setTick] = useState(0);

  // Register Workforce and Runtime data scopes in the central SearchRegistry dynamically!
  useEffect(() => {
    const registry = SearchRegistry.getInstance();
    
    registry.registerSearchScope({
      id: 'workforce_design',
      name: 'AI Workforce Profiles',
      entities: () => agents,
      searchableFields: ['name', 'role', 'capabilities', 'assignedSystem', 'modelId', 'status'],
      metadata: {
        idField: 'id',
        titleField: 'name',
        subtitleField: 'role',
        tagsField: 'capabilities',
        icon: Users,
      }
    });

    registry.registerSearchScope({
      id: 'workforce_runtime',
      name: 'Runtime Registry',
      entities: () => dynamicAgents,
      searchableFields: ['id', 'name', 'role', 'status', 'assignedSystem', 'modelId'],
      metadata: {
        idField: 'id',
        titleField: 'name',
        subtitleField: 'role',
        tagsField: 'capabilities',
        icon: Activity,
      }
    });

    return () => {
      registry.unregisterSearchScope('workforce_design');
      registry.unregisterSearchScope('workforce_runtime');
    };
  }, [agents, dynamicAgents]);

  const {
    searchQuery,
    setSearchQuery,
    results: searchResults,
    isLoading: isSearching
  } = useGlobalSearch({
    scopeId: activeMode === 'runtime' ? 'workforce_runtime' : 'workforce_design',
    debounceMs: 100
  });

  // Enterprise Governance States
  const [currentWorkspace, setCurrentWorkspace] = useState<'ws-core' | 'ws-ops' | 'ws-infra'>('ws-core');
  const [lifecycleModels, setLifecycleModels] = useState<any[]>([]);
  const [schedulerQueue, setSchedulerQueue] = useState<any[]>([]);
  const [costCap, setCostCap] = useState<any>({
    monthlyCapUsd: 1500,
    spentThisMonthUsd: 342.12,
    tokenCeilingThousands: 500000,
    tokensConsumedThousands: 124500,
    policyType: 'cloud-escalation'
  });
  const [evaluations, setEvaluations] = useState<string[]>([
    "[SYSTEM_INIT] Governance controller booting... OK",
    "[POLICY] Strict Isolation active. Blocking OSS fallbacks for restricted Anthropic agents.",
    "[COMPLIANCE] Token usage analytics synced."
  ]);
  const [sandboxes, setSandboxes] = useState<any[]>([]);
  const [memNodes, setMemNodes] = useState<any[]>([]);
  const [memLinks, setMemLinks] = useState<any[]>([]);
  const [selectedAuditAgent, setSelectedAuditAgent] = useState<string>('ag-01');
  const [newWorkloadText, setNewWorkloadText] = useState('Running micro-service unit tests');
  const [newWorkloadPriority, setNewWorkloadPriority] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');

  // Runtime Policy Governance State
  const [policyState, setPolicyState] = useState<ProviderPolicyState>({
    primaryProviderId: 'nim-nvidia',
    hybridModeEnabled: false,
    isolationLevel: 'strict',
    autoModelSelection: true,
    onPremSecureOnly: false,
    activeRulesApplied: []
  });

  // Configuration Edit Flow State
  // Split Button States
  const [selectedRuntimeConfigAgent, setSelectedRuntimeConfigAgent] = useState<DynamicAgent | null>(null);
  const [selectedProfileAgent, setSelectedProfileAgent] = useState<DynamicAgent | null>(null);

  // Profile Specific State Fields
  const [editWorkspaceAssignment, setEditWorkspaceAssignment] = useState<'ws-core' | 'ws-ops' | 'ws-infra'>('ws-core');
  const [editVisibilityMode, setEditVisibilityMode] = useState<'public' | 'role-scoped' | 'private'>('public');
  const [editUiAccentColor, setEditUiAccentColor] = useState<'indigo' | 'amber' | 'emerald' | 'rose' | 'cyan'>('indigo');

  // Runtime Specific State Fields
  const [editRoutingStrategyClass, setEditRoutingStrategyClass] = useState<'cloud-first' | 'local-first' | 'hybrid' | 'offline-only'>('cloud-first');
  const [editGpuExecutionPool, setEditGpuExecutionPool] = useState<string>('pool-dgx-h100');
  const [editSandboxIsolationLevel, setEditSandboxIsolationLevel] = useState<'strict' | 'normal' | 'permissive'>('normal');
  const [editOptimizationPriorityClass, setEditOptimizationPriorityClass] = useState<'latency' | 'cost' | 'balanced'>('balanced');
  const [editOrchestrationPriorityScore, setEditOrchestrationPriorityScore] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [editDeploymentPermissionsLevel, setEditDeploymentPermissionsLevel] = useState<'super-admin' | 'standard-sandbox' | 'restricted'>('standard-sandbox');

  // New Runtime Configuration & Orchestration States
  const [editProvider, setEditProvider] = useState<string>('NVIDIA NIM');
  const [showModelRegistryDrawer, setShowModelRegistryDrawer] = useState<boolean>(false);
  const [openSourceRoutingEnabled, setOpenSourceRoutingEnabled] = useState<boolean>(false);
  const [editGPUClusterId, setEditGPUClusterId] = useState<string>('gpu-dgx-01');
  const [editRuntimeAffinity, setEditRuntimeAffinity] = useState<string>('cloud_saas');

  // Unified legacy fields for form binding
  const [selectedConfigAgent, setSelectedConfigAgent] = useState<DynamicAgent | null>(null);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState('');
  const [editStatus, setEditStatus] = useState<any>('active');
  const [editExecutionState, setEditExecutionState] = useState<'autonomous' | 'guided'>('guided');
  const [editModel, setEditModel] = useState('');
  const [editCategory, setEditCategory] = useState<'open-source' | 'reasoning' | 'coding' | 'local-offline'>('reasoning');
  const [editCost, setEditCost] = useState<'budget' | 'standard' | 'premium' | 'high-performance'>('standard');
  const [editLatency, setEditLatency] = useState(1.5);
  const [editType, setEditType] = useState<'cloud' | 'local-edge'>('cloud');
  const [editHealth, setEditHealth] = useState(100);
  const [editSuccessRate, setEditSuccessRate] = useState(100);
  const [editMemoryUsage, setEditMemoryUsage] = useState(50);
  const [editCurrentTask, setEditCurrentTask] = useState('');
  const [editBackupAgentId, setEditBackupAgentId] = useState('');
  const [editFallbackReason, setEditFallbackReason] = useState('TIMEOUT');
  const [editCapabilitiesText, setEditCapabilitiesText] = useState('');

  // Distributed storage & execution settings
  const [editStorageNodeId, setEditStorageNodeId] = useState('store-local-disk');
  const [editGPUExecutionNodeId, setEditGPUExecutionNodeId] = useState('gpu-rtx-4090');
  const [editAutoSelectModel, setEditAutoSelectModel] = useState(true);

  // Validation Warnings computed states
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  // Helper for computing best custom OSS model based on available resources and roles.
  const getAutoModelForNvidiaSelfHosted = (vramMb: number, agentId: string, currentLoad: number): string => {
    const idLower = agentId.toLowerCase();
    if (vramMb >= 16000) {
      if (idLower.includes('developer') || idLower.includes('frontend') || idLower.includes('synthesis') || idLower.includes('coder')) {
        return 'deepseek-coder-33b-instruct';
      }
      if (idLower.includes('planner') || idLower.includes('researcher')) {
        return 'meta-llama/Llama-3-70b-instruct';
      }
      return 'qwen-2.5-72b-instruct';
    } else if (vramMb >= 4000) {
      if (idLower.includes('developer') || idLower.includes('frontend') || idLower.includes('synthesis')) {
        return 'qwen-2.5-coder-7b';
      }
      if (idLower.includes('reviewer') || idLower.includes('qa')) {
        return 'gemma-2-9b-it';
      }
      return 'llama3.1-8b-instruct';
    } else {
      return 'mistral-7b-quantized.gguf';
    }
  };

  // Triggered when editing Provider to dynamically apply policy adjustments
  const handleUpdateProviderPolicy = (provider: string) => {
    setEditProvider(provider);
    const isCloudProvider = provider === 'Anthropic Claude' || provider === 'OpenAI GPT' || provider === 'DeepSeek';

    if (!isCloudProvider) {
      setEditType('local-edge');
      setEditCategory('open-source');
      setEditRoutingStrategyClass('local-first');
      setEditGpuExecutionPool('pool-rtx-4090-local');
      setEditSandboxIsolationLevel('permissive');
      setEditAutoSelectModel(false);
      setOpenSourceRoutingEnabled(true);
      setEditRuntimeAffinity('local_hardware');
      
      const bestModel = getAutoModelForNvidiaSelfHosted(editMemoryUsage, selectedRuntimeConfigAgent?.id || 'default', 40);
      setEditModel(bestModel);

      // Trigger standard advisory or toast
      const toast = document.createElement('div');
      toast.className = 'fixed bottom-4 right-4 bg-gray-905 border border-purple-500 text-white px-5 py-3 rounded-2xl text-xs font-bold shadow-2xl z-[1000] flex items-center gap-2 animate-in slide-in-from-bottom-2';
      toast.innerHTML = `<div class="w-2.5 h-2.5 rounded-full bg-purple-500 animate-pulse"></div> [NVIDIA Edge Match] Auto-selected compatible OSS model: ${bestModel} for ${editMemoryUsage}MB allocation!`;
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 4000);
    } else {
      setEditType('cloud');
      setEditCategory('reasoning');
      setEditRoutingStrategyClass('cloud-first');
      setEditSandboxIsolationLevel('strict');
      setOpenSourceRoutingEnabled(false);
      setEditGpuExecutionPool('pool-dgx-h100');
      setEditRuntimeAffinity('cloud_saas');
      
      if (provider === 'Anthropic Claude') setEditModel('claude-3-5-sonnet');
      else if (provider === 'OpenAI GPT') setEditModel('gpt-4o');
      else if (provider === 'DeepSeek') setEditModel('deepseek-v3');
      else if (provider === 'NVIDIA NIM') {
        setEditModel('nvidia/llama3-70b-instruct-nim');
        setEditCategory('coding');
      }
    }
  };

  const handleOpenConfig = (agent: DynamicAgent) => {
    setSelectedConfigAgent(agent);
    setEditName(agent.name);
    setEditRole(agent.role);
    setEditStatus(agent.status);
    setEditExecutionState(agent.executionState);
    setEditModel(agent.modelRouting.selectedModel);
    setEditCategory(agent.modelRouting.category);
    setEditCost(agent.modelRouting.costProfile);
    setEditLatency(agent.modelRouting.latencySeconds);
    setEditType(agent.modelRouting.executionType);
    setEditHealth(agent.healthScore);
    setEditSuccessRate(agent.successRate);
    setEditMemoryUsage(agent.memoryUsageMb);
    setEditCurrentTask(agent.currentTask || '');
    setEditCapabilitiesText((agent.capabilities || []).join(', '));
    
    const fallbackSystem = AgentOrchestrationFallback.getInstance();
    const fbMap = fallbackSystem.getFallbackAgent(agent.id);
    setEditBackupAgentId(fbMap ? fbMap.backupAgentId : 'Global Queue');
    setEditFallbackReason(fbMap ? fbMap.fallbackTriggerReason : 'offline');

    const allocator = DistributedRuntimeAllocator.getInstance();
    const link = allocator.getLinks().find(l => l.agentId === agent.id);
    if (link) {
      setEditStorageNodeId(link.storageNodeId);
      setEditGPUExecutionNodeId(link.gpuExecutionNodeId);
      setEditAutoSelectModel(!link.isCustomOverride);
    } else {
      setEditStorageNodeId('store-local-disk');
      setEditGPUExecutionNodeId('gpu-rtx-4090');
      setEditAutoSelectModel(true);
    }
  };

  const handleOpenRuntimeConfig = (agentId: string) => {
    const registry = ExtensibleAgentRegistry.getInstance();
    let agent = registry.getAgents().find(a => a.id === agentId);
    
    if (!agent) {
      agent = RuntimeRegistrySynchronizer.getInstance().findAgentFallback(agentId);
    }

    if (!agent) {
      console.error(
        `[EDYA] Runtime registry missing agent: ${agentId}`
      );
      return;
    }

    setSelectedRuntimeConfigAgent(agent);
    setEditStatus(agent.status);
    setEditExecutionState(agent.executionState);
    setEditModel(agent.modelRouting.selectedModel);
    setEditCategory(agent.modelRouting.category);
    setEditCost(agent.modelRouting.costProfile);
    setEditLatency(agent.modelRouting.latencySeconds);
    setEditType(agent.modelRouting.executionType);
    setEditHealth(agent.healthScore);
    setEditSuccessRate(agent.successRate);
    setEditMemoryUsage(agent.memoryUsageMb);
    setEditCurrentTask(agent.currentTask || '');

    // Set dynamic custom fields
    setEditRoutingStrategyClass(agent.routingStrategyClass || 'cloud-first');
    setEditGpuExecutionPool(agent.gpuExecutionPool || 'pool-dgx-h100');
    setEditSandboxIsolationLevel(agent.sandboxIsolationLevel || 'normal');
    setEditOptimizationPriorityClass(agent.optimizationPriorityClass || 'balanced');
    setEditOrchestrationPriorityScore(agent.orchestrationPriorityScore || 'medium');
    setEditDeploymentPermissionsLevel(agent.deploymentPermissionsLevel || 'standard-sandbox');

    const allocator = DistributedRuntimeAllocator.getInstance();
    const link = allocator.getLinks().find(l => l.agentId === agent.id);

    // Setup custom provider, cluster and affinity states
    const mLower = agent.modelRouting.selectedModel.toLowerCase();
    const prov = mLower.includes('claude') ? 'Anthropic Claude' :
                 mLower.includes('gpt') ? 'OpenAI GPT' :
                 mLower.includes('deepseek') ? 'DeepSeek' :
                 mLower.includes('nim') ? 'NVIDIA NIM' :
                 mLower.includes('vllm') ? 'vLLM' :
                 mLower.includes('gguf') ? 'llama.cpp' :
                 mLower.includes('llama') ? 'Ollama' : 'local-pool';
    setEditProvider(prov);
    setOpenSourceRoutingEnabled(agent.modelRouting.category === 'open-source' || mLower.includes('llama') || mLower.includes('deepseek') || mLower.includes('qwen') || mLower.includes('gemma') || mLower.includes('phi') || mLower.includes('mistral'));
    setEditGPUClusterId(link?.gpuExecutionNodeId || 'gpu-dgx-01');
    setEditRuntimeAffinity(agent.modelRouting.executionType === 'cloud' ? 'cloud_saas' : 'local_hardware');
    setShowModelRegistryDrawer(false);
    
    const fallbackSystem = AgentOrchestrationFallback.getInstance();
    const fbMap = fallbackSystem.getFallbackAgent(agent.id);
    setEditBackupAgentId(fbMap ? fbMap.backupAgentId : 'Global Queue');
    setEditFallbackReason(fbMap ? fbMap.fallbackTriggerReason : 'offline');

    if (link) {
      setEditStorageNodeId(link.storageNodeId);
      setEditGPUExecutionNodeId(link.gpuExecutionNodeId);
      setEditAutoSelectModel(!link.isCustomOverride);
    } else {
      setEditStorageNodeId('store-local-disk');
      setEditGPUExecutionNodeId('gpu-rtx-4090');
      setEditAutoSelectModel(true);
    }
  };

  const handleOpenProfileSettings = (agentId: string) => {
    const registry = ExtensibleAgentRegistry.getInstance();
    let agent = registry.getAgents().find(a => a.id === agentId);

    if (!agent) {
      agent = RuntimeRegistrySynchronizer.getInstance().findAgentFallback(agentId);
    }

    if (!agent) {
      console.error(
        `[EDYA] Runtime registry missing agent: ${agentId}`
      );
      return;
    }

    setSelectedProfileAgent(agent);
    setEditName(agent.name);
    setEditRole(agent.role);
    setEditCapabilitiesText((agent.capabilities || []).join(', '));
    setEditWorkspaceAssignment(agent.workspaceAssignment || 'ws-core');
    setEditVisibilityMode(agent.visibilityMode || 'public');
    setEditUiAccentColor(agent.uiAccentColor || 'indigo');
  };

  const openRuntimeConfig = (agentId: string) => {
    handleOpenRuntimeConfig(agentId);
  };

  const openAgentProfileSettings = (agentId: string) => {
    handleOpenProfileSettings(agentId);
  };

  const handleSaveConfig = () => {
    if (!selectedConfigAgent) return;

    AgentOrchestratorController.getInstance().saveAgentConfiguration(selectedConfigAgent.id, {
      name: editName,
      role: editRole,
      status: editStatus,
      executionState: editExecutionState,
      healthScore: Number(editHealth),
      successRate: Number(editSuccessRate),
      memoryUsageMb: Number(editMemoryUsage),
      currentTask: editCurrentTask,
      capabilitiesText: editCapabilitiesText,
      backupAgentId: editBackupAgentId,
      fallbackReason: editFallbackReason as any,
      autoSelectModel: editAutoSelectModel,
      selectedModel: editModel,
      category: editCategory,
      costProfile: editCost,
      latencySeconds: Number(editLatency),
      executionType: editType,
      storageNodeId: editStorageNodeId,
      gpuExecutionNodeId: editGPUExecutionNodeId,
    });

    const toast = document.createElement('div');
    toast.className = 'fixed bottom-4 right-4 bg-gray-900 border border-gray-800 text-white px-5 py-3 rounded-2xl text-xs font-bold shadow-2xl z-[1000] animate-in slide-in-from-bottom-2 flex items-center gap-2';
    toast.innerHTML = `<div class="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div> Thread "${editName}" configuration updated successfully`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);

    setSelectedConfigAgent(null);
  };

  const handleSaveRuntimeConfig = async () => {
    if (!selectedRuntimeConfigAgent) return;

    // A. Role Authorization Check BEFORE saving
    try {
      PermissionGuardMiddleware.getInstance().enforceOperation(userRole, 'save_runtime_configuration');
    } catch (err) {
      return; // Permisson alert handles browser warning
    }

    const errors: string[] = [];
    const isLocalProvider = editModel.toLowerCase().includes('llama') || editModel.toLowerCase().includes('gguf') || editModel.toLowerCase().includes('local') || editModel.toLowerCase().includes('ollama');
    
    if (isLocalProvider && editType === 'cloud') {
      errors.push("Constraint Conflict: Local models (e.g. GGUF/Ollama) must use Local/Edge execution. Self-healed to Local Edge Sandbox.");
    }
    if ((editModel.toLowerCase().includes('claude') || editModel.toLowerCase().includes('gpt') || editModel.toLowerCase().includes('deepseek')) && editRoutingStrategyClass === 'offline-only') {
      errors.push("Security Boundary: Private offline sandbox rules disallow cloud models. Enforce local OSS model or upgrade strategy.");
    }
    if (editGpuExecutionPool === 'pool-dgx-h100' && editType === 'local-edge') {
      errors.push("Performance Limitation: Cloud DGX clusters aren't accessible from offline Edge sandboxes. Auto-re-routed to RTX 4090 edge pool.");
    }

    if (errors.length > 0) {
      setValidationErrors(errors);
      console.warn("[Runtime Validation Warnings Resolved]", errors);
    }

    const calculatedExecutionType: "cloud" | "local-edge" = editType === 'local-edge' || isLocalProvider ? 'local-edge' : 'cloud';

    // B. Build authoritative Payload
    const savePayload = {
      agentId: selectedRuntimeConfigAgent.id,
      modelId: editModel,
      executionType: calculatedExecutionType,
      gpuExecutionPoolId: editGpuExecutionPool,
      gpuExecutionNodeId: editGPUClusterId,
      allocatedMemoryMb: Number(editMemoryUsage),
      routingStrategyClass: editRoutingStrategyClass as any,
      sandboxIsolationLevel: editSandboxIsolationLevel as any,
      optimizationPriorityClass: editOptimizationPriorityClass as any,
      orchestrationPriorityScore: editOrchestrationPriorityScore as any,
      deploymentPermissionsLevel: editDeploymentPermissionsLevel as any,
      fallbackAgentId: editBackupAgentId,
      fallbackReason: editFallbackReason,
      latencySeconds: Number(editLatency),
      storageNodeId: editStorageNodeId
    };

    // C. Invoke unified RuntimeAuthorityManager save chain
    const result = await RuntimeAuthorityManager.getInstance().persistRuntimeConfiguration(userRole, savePayload);

    if (!result.success) {
      const toast = document.createElement('div');
      toast.className = 'fixed bottom-4 right-4 bg-red-950 border border-red-500/50 text-white px-5 py-3 rounded-2xl text-xs font-bold shadow-2xl z-[1000]';
      toast.innerHTML = `<div class="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></div> Mutation Rejected: ${result.message}`;
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 4000);
      return;
    }

    // D. Mirror profile metadata state for design-registry/static profile listings
    try {
      AgentOrchestratorController.getInstance().saveAgentConfiguration(selectedRuntimeConfigAgent.id, {
        name: selectedRuntimeConfigAgent.name,
        role: selectedRuntimeConfigAgent.role,
        status: editStatus,
        executionState: editExecutionState,
        healthScore: Number(editHealth),
        successRate: Number(editSuccessRate),
        memoryUsageMb: Number(editMemoryUsage),
        currentTask: editCurrentTask,
        capabilitiesText: (selectedRuntimeConfigAgent.capabilities || []).join(', '),
        backupAgentId: editBackupAgentId,
        fallbackReason: editFallbackReason as any,
        autoSelectModel: editAutoSelectModel,
        selectedModel: editModel,
        category: editCategory,
        costProfile: editCost,
        latencySeconds: Number(editLatency),
        executionType: calculatedExecutionType,
        storageNodeId: editStorageNodeId,
        gpuExecutionNodeId: editGPUClusterId,
      });

      // E. Sync supplementary UI indicators
      GPUResourceScheduler.getInstance().allocateGPUForAgent(
        selectedRuntimeConfigAgent.id,
        editGpuExecutionPool === 'pool-dgx-h100' && editType === 'local-edge' ? 'pool-rtx-4090-local' : editGpuExecutionPool,
        Number(editMemoryUsage)
      );

      RuntimeMemoryGraph.getInstance().addMemoryNode(
        `Engine Re-routing: ${selectedRuntimeConfigAgent.name}`,
        "AI Infrastructure",
        `Allocated node to execution pool ${editGpuExecutionPool} using ${editModel}. Sandbox level: ${editSandboxIsolationLevel}.`
      );

      const nodeStatus = editStatus === 'inactive' ? 'idle' : editStatus === 'failed' ? 'error' : 'active';
      OrchestrationTopologyEngine.getInstance().updateNodeRuntimeState(selectedRuntimeConfigAgent.id, {
        label: `${selectedRuntimeConfigAgent.name} Runtime`,
        status: nodeStatus,
        loadPercent: editStatus === 'inactive' ? 0 : editStatus === 'failed' ? 100 : Math.round(35 + Math.random() * 25)
      });
    } catch (indicatorsError) {
      console.warn("View indicators out of sync", indicatorsError);
    }

    const toast = document.createElement('div');
    toast.className = 'fixed bottom-4 right-4 bg-gray-950 border border-purple-500/30 text-white px-5 py-3.5 rounded-2xl text-xs font-bold shadow-2xl z-[1000] animate-in slide-in-from-bottom-2 flex items-center gap-2';
    toast.innerHTML = `<div class="w-2.5 h-2.5 rounded-full bg-purple-500 animate-pulse"></div> [RUNTIME TUNED] Assigned kernel routing and topology successfully for ${selectedRuntimeConfigAgent.name}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);

    setSelectedRuntimeConfigAgent(null);
    setValidationErrors([]);
  };

  const handleSaveProfileSettings = () => {
    if (!selectedProfileAgent) return;

    const parsedCaps = editCapabilitiesText
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    const registry = ExtensibleAgentRegistry.getInstance();
    registry.updateAgentDetails(selectedProfileAgent.id, {
      name: editName,
      role: editRole,
      capabilities: parsedCaps,
      workspaceAssignment: editWorkspaceAssignment,
      visibilityMode: editVisibilityMode,
      uiAccentColor: editUiAccentColor
    });

    const toast = document.createElement('div');
    toast.className = 'fixed bottom-4 right-4 bg-gray-900 border border-gray-800 text-white px-5 py-3 rounded-2xl text-xs font-bold shadow-2xl z-[1000] animate-in slide-in-from-bottom-2 flex items-center gap-2';
    toast.innerHTML = `<div class="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div> Metadata settings updated for profile [${editName}]`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);

    setSelectedProfileAgent(null);
  };

  useEffect(() => {
    RuntimeRegistrySynchronizer.getInstance().synchronize(agents);
    setDynamicAgents(ExtensibleAgentRegistry.getInstance().getAgents());
  }, [agents]);

  useEffect(() => {
    const registry = ExtensibleAgentRegistry.getInstance();
    setDynamicAgents(registry.getAgents());

    // Subscribe to registry changes
    registry.onChange(() => {
      setDynamicAgents([...registry.getAgents()]);
      setTick(prev => prev + 1);
    });

    // Subscribe to global runtime provider policy updates
    const policyManager = RuntimeProviderPolicyManager.getInstance();
    setPolicyState(policyManager.getState());
    policyManager.onChange(() => {
      setPolicyState(policyManager.getState());
      setDynamicAgents([...registry.getAgents()]);
    });

    const timer = setInterval(() => {
      const router = GPUExecutionRouter.getInstance();
      router.getExecutionNodes().forEach(node => {
        if (node.status === 'Executing' || node.status === 'High_Load') {
          const deltaTemp = (Math.random() - 0.5) * 2.5;
          const deltaPower = (Math.random() - 0.5) * 45;
          const newTemp = Math.max(55, Math.min(85, node.temperatureCelsius + deltaTemp));
          const newPower = Math.max(200, Math.min(5000, node.powerDrawWatts + deltaPower));
          router.mutateGPUStats(node.id, {
            temperatureCelsius: Math.round(newTemp),
            powerDrawWatts: Math.round(newPower)
          });
        }
      });
      setTick(prev => prev + 1);
    }, 4000);

    return () => {
      clearInterval(timer);
    };
  }, []);

  const handleBoot = (agentId: string) => {
    const manager = AgentLifecycleManager.getInstance();
    manager.bootAgent(agentId);
  };

  const handleShutdown = async (agentId: string) => {
    const manager = AgentLifecycleManager.getInstance();
    await manager.shutdownAgent(agentId);
  };

  const handleQuarantine = (agentId: string) => {
    const manager = AgentLifecycleManager.getInstance();
    manager.quarantineAgent(agentId);
  };

  const filteredDesignAgents = !searchQuery.trim()
    ? agents
    : searchResults.map(r => r.entity as Agent);

  const filteredDynamicAgents = !searchQuery.trim()
    ? dynamicAgents
    : searchResults.map(r => r.entity as DynamicAgent);

  // Compute stats for dynamic view
  const currentUser = authService.getCurrentUser();
  const userRole = RoleAuthorityProvider.getInstance().getRole(currentUser) as any;
  const isInternalUser = currentUser.email?.endsWith('@edya.ai') || currentUser.role === 'admin' || currentUser.role === 'super_admin';
  const telemetry = RuntimeAuthorityManager.getInstance().getTelemetryDashboard();

  const activeCount = telemetry.activeInferenceCount;
  const sandboxedCount = dynamicAgents.filter(a => a.status === 'sandboxed').length;
  const failedCount = dynamicAgents.filter(a => a.status === 'failed').length;
  const totalTokens = telemetry.tokenThroughput * 2500; // estimated active token log
  const totalMemory = telemetry.memoryUsageMb;
  const avgHealth = telemetry.gpuUtilization;

  useEffect(() => {
    if (!isInternalUser && activeMode !== 'runtime') {
      setActiveMode('runtime');
    }
  }, [isInternalUser, activeMode]);

  return (
    <div className="pview flex-1 flex flex-col min-h-0 bg-[var(--color-bg-primary)]">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 shrink-0">
        <div>
          <h1 className="ptitle">Enterprise Agent profiles</h1>
          <p className="psub">Curate, coordinate, and supervise structural design-time profiles and active runtime execution layers.</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Mode Switcher */}
          <div className="flex bg-[var(--color-bg-secondary)] p-1 rounded-xl border border-[var(--color-border-dim)]">
            <button
              onClick={() => setActiveMode('runtime')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                activeMode === 'runtime' 
                  ? 'bg-[var(--color-bg-primary)] text-[var(--color-accent)] shadow-xs' 
                  : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Runtime Registry</span>
            </button>
            {isInternalUser && (
              <>
                <button
                  onClick={() => setActiveMode('design')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                    activeMode === 'design' 
                      ? 'bg-[var(--color-bg-primary)] text-[var(--color-accent)] shadow-xs' 
                      : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
                  }`}
                >
                  <Bot className="w-3.5 h-3.5" />
                  <span>Model Directory</span>
                </button>
                <button
                  onClick={() => setActiveMode('governance')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                    activeMode === 'governance' 
                      ? 'bg-[var(--color-bg-primary)] text-indigo-400 shadow-xs' 
                      : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Enterprise Governance</span>
                </button>
              </>
            )}
          </div>

          {isInternalUser && (
            <button onClick={onAddAgent} className="mbtn pri gap-2 text-[10px] font-bold py-2 px-4 rounded-xl">
              <Plus className="w-4 h-4" /> Deploy AI Agent
            </button>
          )}
        </div>
      </div>

      {/* SEARCH & RUNTIME STATS */}
      <div className="space-y-6 shrink-0 mb-6">
        {/* Search tool */}
        <div className="relative max-w-md">
          <GlobalSearchBar
            scopeId={activeMode === 'runtime' ? 'workforce_runtime' : 'workforce_design'}
            value={searchQuery}
            onChange={setSearchQuery}
            isLoading={isSearching}
            placeholder={activeMode === 'runtime' ? "Filter runtime hosts, roles, or capabilities..." : "Filter static profiles by role or title..."}
          />
        </div>

        {/* Runtime Aggregated Live Stats Dashboard */}
        {activeMode === 'runtime' && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-2xl p-4 text-left">
            <div className="space-y-1 p-1">
              <span className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider font-mono">Inference Load</span>
              <p className="text-lg font-black font-mono text-[var(--color-text-primary)]">{telemetry.runtimeLoad}%</p>
            </div>
            <div className="space-y-1 p-1">
              <span className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider font-mono">Inference Queue</span>
              <div className="flex gap-1.5 items-center">
                <span className="text-[10px] font-mono font-black text-emerald-500">{telemetry.activeInferenceCount} Active</span>
                <span className="text-[10px] font-mono text-[var(--color-text-tertiary)]">/</span>
                <span className="text-[10px] font-mono font-black text-amber-500">{telemetry.queueDepth} Queued</span>
              </div>
            </div>
            <div className="space-y-1 p-1">
              <span className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider font-mono">GPU Allocation</span>
              <div className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                <p className="text-lg font-black font-mono text-emerald-500">{telemetry.gpuUtilization}%</p>
              </div>
            </div>
            <div className="space-y-1 p-1">
              <span className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider font-mono">VRAM Memory</span>
              <p className="text-lg font-black font-mono text-[var(--color-text-primary)]">{(telemetry.memoryUsageMb / 1024).toFixed(1)} GB</p>
            </div>
            <div className="space-y-1 p-1 col-span-2 md:col-span-1">
              <span className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider font-mono">Throughput & Trace</span>
              <p className="text-lg font-black font-mono text-indigo-400">
                {telemetry.tokenThroughput} t/s <span className="text-[9.5px] text-[var(--color-text-tertiary)]">({telemetry.providerLatencyMs}ms)</span>
              </p>
            </div>
          </div>
        )}

        {activeMode === 'runtime' && (
          <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-2xl p-6 space-y-5 animate-in fade-in slide-in-from-top-2 duration-200 mt-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--color-border-dim)] pb-4">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 font-sans">
                  <Layers className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)]">Central Provider policy layer</h3>
                  <p className="text-[9px] text-[var(--color-text-tertiary)] font-mono">GOVERNING INFRASTRUCTURE ISOLATION & ORCHESTRATION REBINDINGS</p>
                </div>
              </div>
              
              <button
                onClick={() => {
                  try {
                    PermissionGuardMiddleware.getInstance().enforceOperation(userRole, 'configure_infra_secrets');
                  } catch (err) {
                    return;
                  }
                  const manager = RuntimeProviderPolicyManager.getInstance();
                  manager.applyActiveRules();
                  // Trigger toast
                  const toast = document.createElement('div');
                  toast.className = 'fixed bottom-4 right-4 bg-gray-900 border border-gray-800 text-white px-5 py-3 rounded-2xl text-xs font-bold shadow-2xl z-[1000] animate-in slide-in-from-bottom-2 flex items-center gap-2';
                  toast.innerHTML = `<div class="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div> Re-evaluating routing matrix topology...`;
                  document.body.appendChild(toast);
                  setTimeout(() => toast.remove(), 2500);
                }}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-[9px] font-black uppercase tracking-widest transition-all shadow-md active:scale-95 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 animate-[spin_5s_linear_infinite]" />
                <span>Trigger Orchestration Refresh</span>
              </button>
            </div>
 
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Controls Column */}
              <div className="lg:col-span-7 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Provider selection */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-sans">Primary Provider Policy</label>
                    <select
                      value={policyState.primaryProviderId}
                      onChange={e => {
                        try {
                          PermissionGuardMiddleware.getInstance().enforceOperation(userRole, 'configure_infra_secrets');
                        } catch (err) {
                          return;
                        }
                        RuntimeProviderPolicyManager.getInstance().updateState({
                          primaryProviderId: e.target.value
                        });
                      }}
                      className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-semibold text-[var(--color-text-primary)] cursor-pointer"
                    >
                      <option value="nim-nvidia">NVIDIA NIM (Default)</option>
                      <option value="p2">OpenAI Enterprise API</option>
                      <option value="p1">Anthropic Claude API</option>
                      <option value="nim-nvidia">NVIDIA NIM (Self-Hosted Model)</option>
                    </select>
                  </div>
 
                  {/* Isolation level */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-sans">Isolation Level (Sandbox Mode)</label>
                    <select
                      value={policyState.isolationLevel}
                      onChange={e => {
                        try {
                          PermissionGuardMiddleware.getInstance().enforceOperation(userRole, 'configure_infra_secrets');
                        } catch (err) {
                          return;
                        }
                        RuntimeProviderPolicyManager.getInstance().updateState({
                          isolationLevel: e.target.value as any
                        });
                      }}
                      className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-semibold text-[var(--color-text-primary)] cursor-pointer"
                    >
                      <option value="strict">Strict (Lockdown dangerous crawler agents)</option>
                      <option value="isolated">Fully Isolated Offline Sandbox (No network)</option>
                      <option value="relaxed">Relaxed Permissive (Promote isolated nodes)</option>
                    </select>
                  </div>
                </div>
 
                {/* Toggles */}
                <div className="flex flex-wrap gap-4 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input 
                      type="checkbox"
                      checked={policyState.hybridModeEnabled}
                      onChange={e => {
                        try {
                          PermissionGuardMiddleware.getInstance().enforceOperation(userRole, 'configure_infra_secrets');
                        } catch (err) {
                          return;
                        }
                        RuntimeProviderPolicyManager.getInstance().updateState({
                          hybridModeEnabled: e.target.checked
                        });
                      }}
                      className="rounded border-[var(--color-border-dim)] text-indigo-500 focus:ring-0 focus:ring-offset-0 bg-[var(--color-bg-primary)] w-4 h-4 cursor-pointer"
                    />
                    <span className="text-[10px] uppercase font-black tracking-wider text-[var(--color-text-secondary)] group-hover:text-[var(--color-text-primary)] transition-colors">
                      Activate Hybrid Mode (Local Nodes Allowed)
                    </span>
                  </label>
 
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input 
                      type="checkbox"
                      checked={policyState.onPremSecureOnly}
                      onChange={e => {
                        try {
                          PermissionGuardMiddleware.getInstance().enforceOperation(userRole, 'configure_infra_secrets');
                        } catch (err) {
                          return;
                        }
                        RuntimeProviderPolicyManager.getInstance().updateState({
                          onPremSecureOnly: e.target.checked
                        });
                      }}
                      className="rounded border-[var(--color-border-dim)] text-indigo-500 focus:ring-0 focus:ring-offset-0 bg-[var(--color-bg-primary)] w-4 h-4 cursor-pointer"
                    />
                    <span className="text-[10px] uppercase font-black tracking-wider text-[var(--color-text-secondary)] group-hover:text-[var(--color-text-primary)] transition-colors">
                      Strict On-Prem Secure Network Only
                    </span>
                  </label>
                </div>
              </div>

              {/* Behavior & Fallbacks Column */}
              <div className="lg:col-span-5 bg-[var(--color-bg-primary)]/40 border border-[var(--color-border-dim)] rounded-xl p-4 space-y-3.5">
                <div>
                  <h4 className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-secondary)] font-sans">Active Provider Behavior Rules Map</h4>
                  <div className="mt-2 space-y-1.5">
                    {policyState.activeRulesApplied && policyState.activeRulesApplied.map((rule, idx) => (
                      <div key={idx} className="flex items-start gap-1.5 text-[9px] font-mono text-[var(--color-text-secondary)]">
                        <span className="text-indigo-400 mt-0.5">&bull;</span>
                        <span>{rule}</span>
                      </div>
                    ))}
                    {(!policyState.activeRulesApplied || policyState.activeRulesApplied.length === 0) && (
                      <p className="text-[9px] font-mono text-[var(--color-text-tertiary)]">Bootstrapping canonical behaviour rules...</p>
                    )}
                  </div>
                </div>

                <div className="border-t border-[var(--color-border-dim)] pt-3.5">
                  <h4 className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-secondary)] font-sans">Provider Fallback Matrix Paths</h4>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[9px] font-mono text-zinc-400">
                    <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-bold uppercase">{policyState.primaryProviderId}</span>
                    <ArrowRight className="w-3 h-3 text-[var(--color-text-tertiary)]" />
                    {RuntimeProviderPolicyManager.getInstance().fallbackMatrix.getFallbackProviders(policyState.primaryProviderId).map((f, i, arr) => (
                      <React.Fragment key={f}>
                        <span className="px-1.5 py-0.5 rounded bg-zinc-800/40 text-zinc-400 uppercase">{f === 'p1' ? 'Anthropic' : f === 'p2' ? 'OpenAI' : f === 'p3' ? 'Ollama' : f}</span>
                        {i < arr.length - 1 && <ArrowRight className="w-3 h-3 text-[var(--color-text-tertiary)] p-0 m-0" />}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* CONTENT LIST PANEL */}
      <div className="flex-1 overflow-y-auto no-scrollbar pb-16">
        {activeMode === 'governance' && !PermissionGuardMiddleware.getInstance().hasAuthority(userRole, 'save_runtime_configuration') ? (
          <div className="flex flex-col items-center justify-center p-12 text-center max-w-xl mx-auto space-y-4 bg-[var(--color-bg-secondary)] border border-rose-500/20 rounded-3xl my-8">
            <div className="p-4 bg-rose-500/10 text-rose-500 rounded-full">
              <ShieldAlert className="w-8 h-8 text-rose-500" />
            </div>
            <h3 className="text-sm font-black uppercase tracking-wider text-[var(--color-text-primary)]">Restricted Administrative Clearance</h3>
            <p className="text-xs text-[var(--color-text-tertiary)] font-mono leading-relaxed">
              Your security authority level is <strong className="text-rose-400">{userRole.toUpperCase()}</strong>. Estabilishing private network partitions, allocating physical compute pools, and accessing core model cryptographic secrets is strictly isolated for Developers and Administrators.
            </p>
          </div>
        ) : activeMode === 'governance' ? (
          /* ENTERPRISE RUNTIME GOVERNANCE CONSOLE */
          <div className="space-y-8 animate-in fade-in duration-300 text-left">
            
            {/* CPU-FIRST AI EXECUTION & GOVERNANCE CONSOLE */}
            <CpuFirstGovernance />

            {/* CORE ORCHESTRATION HEALING & RESILIENCE DECK */}
            <OrchestrationResilienceDashboard userRole={userRole} />

            {/* WORKSPACE-SCOPED ORCHESTRATION ANCHOR */}
            <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl p-6 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--color-border-dim)] pb-4">
                <div className="flex items-center gap-2">
                  <span className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl">
                    <Layers className="w-5 h-5" />
                  </span>
                  <div>
                    <h2 className="text-sm font-black uppercase tracking-wider text-[var(--color-text-primary)]">Workspace-scoped resource enclaves</h2>
                    <p className="text-[9px] text-[var(--color-text-tertiary)] font-mono">ISOLATED MEMORY SPACE, EXCLUSIVE ROUTING POLICIES, & DYNAMIC POLICIES</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-mono text-[var(--color-text-tertiary)] font-extrabold uppercase">Target Active Enclave:</span>
                  <select
                    value={currentWorkspace}
                    onChange={e => {
                      const sel = e.target.value as any;
                      setCurrentWorkspace(sel);
                      setEvaluations(prev => [
                        `[WORKSPACE_MIGRATE] Context switched to sandbox enclave: ${sel.toUpperCase()} at ${new Date().toLocaleTimeString()}`,
                        ...prev
                      ]);
                      setTick(p => p + 1);
                    }}
                    className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-1.5 text-xs outline-none font-bold text-indigo-400 cursor-pointer"
                  >
                    <option value="ws-core">EDYA Enterprise Core Project (SLA 99.99%)</option>
                    <option value="ws-ops">Operations Hub & Analytics Sandbox</option>
                    <option value="ws-infra">Hybrid Bare-metal GPU Dev-Grid Cluster</option>
                  </select>
                </div>
              </div>

              {currentWorkspace === 'ws-core' ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-left font-mono text-[10px]">
                  <div className="bg-[var(--color-bg-primary)] p-3.5 rounded-2xl border border-[var(--color-border-dim)]">
                    <span className="text-[8px] text-[var(--color-text-tertiary)] block uppercase font-bold">Workspace Status</span>
                    <span className="font-extrabold text-emerald-500 uppercase block mt-1">● Secure Core Live</span>
                  </div>
                  <div className="bg-[var(--color-bg-primary)] p-3.5 rounded-2xl border border-[var(--color-border-dim)]">
                    <span className="text-[8px] text-[var(--color-text-tertiary)] block uppercase font-bold">Assigned Active Threads</span>
                    <span className="font-extrabold text-[var(--color-text-primary)] block mt-1">{dynamicAgents.length} Agents Assigned</span>
                  </div>
                  <div className="bg-[var(--color-bg-primary)] p-3.5 rounded-2xl border border-[var(--color-border-dim)]">
                    <span className="text-[8px] text-[var(--color-text-tertiary)] block uppercase font-bold">Policy Enforced</span>
                    <span className="font-extrabold text-indigo-400 uppercase block mt-1">{policyState.isolationLevel.toUpperCase()} ISOLATION</span>
                  </div>
                  <div className="bg-[var(--color-bg-primary)] p-3.5 rounded-2xl border border-[var(--color-border-dim)]">
                    <span className="text-[8px] text-[var(--color-text-tertiary)] block uppercase font-bold">Shared Memory State</span>
                    <span className="font-extrabold text-amber-500 block mt-1">{RuntimeMemoryGraph.getInstance().getMemoryNodes().length} Context Clusters</span>
                  </div>
                </div>
              ) : (
                <div className="bg-[var(--color-bg-primary)] p-4 rounded-2xl border border-[var(--color-border-dim)]">
                  <p className="text-[10px] font-mono text-[var(--color-text-tertiary)] italic">The active node represents an isolated workspace enclave. This node manages its own isolated telemetry graphs, database registries, and custom execution credentials securely.</p>
                </div>
              )}
            </div>

            {/* MAIN TWO-COLUMN GOVERNANCE GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* LEFT COLUMN: ARTIFACTS AND RESOURCE SCHEDULERS */}
              <div className="lg:col-span-8 space-y-8">
                
                {/* 1. MODEL LIFECYCLE GOVERNANCE CARD */}
                <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-3">
                    <div className="flex items-center gap-1.5">
                      <Cpu className="w-4 h-4 text-indigo-400" />
                      <h3 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)]">1. Model Lifecycle & Artifact Governance</h3>
                    </div>
                    <span className="text-[9px] font-mono text-[var(--color-text-tertiary)]">LRU Cache Limit: {RuntimeCacheGovernor.getInstance().getCacheMetrics().maxGb} GB</span>
                  </div>

                  {/* Cache metrics bar */}
                  <div className="bg-[var(--color-bg-primary)] p-4 rounded-2xl border border-[var(--color-border-dim)] space-y-2">
                    <div className="flex justify-between items-center text-[9px] font-mono">
                      <span className="text-[var(--color-text-secondary)] font-bold uppercase">Active Cache Utilization</span>
                      <span className="text-indigo-400 font-extrabold">
                        {RuntimeCacheGovernor.getInstance().getCacheMetrics().currentGb} GB / {RuntimeCacheGovernor.getInstance().getCacheMetrics().maxGb} GB ({RuntimeCacheGovernor.getInstance().getCacheMetrics().ratio}%)
                      </span>
                    </div>
                    <div className="w-full bg-[var(--color-bg-secondary)] h-2 rounded-full overflow-hidden">
                      <div className="bg-indigo-500 h-full rounded-full transition-all duration-300" style={{ width: `${RuntimeCacheGovernor.getInstance().getCacheMetrics().ratio}%` }}></div>
                    </div>
                    <div className="flex justify-between items-center pt-1.5 text-[8px] font-mono text-[var(--color-text-tertiary)]">
                      <span>Prunes duplicate nodes automatically</span>
                      <button
                        onClick={() => {
                          RuntimeCacheGovernor.getInstance().evictLruCache(50);
                          setEvaluations(prev => [
                            `[CACHE_EVICT] Evicted 50GB LRU cached model blocks safely.`,
                            ...prev
                          ]);
                          setTick(p => p + 1);
                          // Trigger toaster
                          const toast = document.createElement('div');
                          toast.className = 'fixed bottom-4 right-4 bg-gray-900 border border-gray-800 text-white px-5 py-3 rounded-2xl text-xs font-bold shadow-2xl z-[1000] flex items-center gap-2';
                          toast.innerHTML = `<div class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div> Reclaimed 50GB storage cache blocks`;
                          document.body.appendChild(toast);
                          setTimeout(() => toast.remove(), 3000);
                        }}
                        className="text-xs font-black hover:text-indigo-400 uppercase tracking-widest transition-colors cursor-pointer"
                      >
                        [Prune Cache chunk]
                      </button>
                    </div>
                  </div>

                  {/* Registered Model Artifacts Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left font-mono text-[9px]">
                      <thead>
                        <tr className="border-b border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] uppercase font-bold">
                          <th className="pb-2">Model Target</th>
                          <th className="pb-2">Quantization</th>
                          <th className="pb-2">Verified sha256</th>
                          <th className="pb-2">Status</th>
                          <th className="pb-2 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--color-border-dim)]">
                        {ModelLifecycleManager.getInstance().getModels().map(mod => (
                          <tr key={mod.id} className="hover:bg-[var(--color-bg-primary)]/10">
                            <td className="py-3 font-sans">
                              <span className="font-extrabold text-[var(--color-text-primary)] block uppercase">{mod.name.split('/').pop()}</span>
                              <span className="text-[8px] font-mono text-[var(--color-text-tertiary)]">{mod.version}</span>
                            </td>
                            <td className="py-3 text-[10px] uppercase font-bold">{mod.quantization}</td>
                            <td className="py-3 text-[9px] text-[var(--color-text-tertiary)]">{mod.checksum}</td>
                            <td className="py-3">
                              <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                                mod.state === 'active' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/10' :
                                mod.state === 'cached' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/10' :
                                mod.state === 'quarantined' ? 'bg-rose-500/10 text-rose-500 border border-rose-500/10 animate-pulse' :
                                'bg-cyan-500/10 text-cyan-400 border border-cyan-500/10'
                              }`}>
                                {mod.state}
                              </span>
                            </td>
                            <td className="py-3 text-right space-x-2">
                              {mod.state === 'quarantined' ? (
                                <button
                                  onClick={() => {
                                    ModelLifecycleManager.getInstance().restoreModel(mod.id);
                                    setEvaluations(prev => [
                                      `[RECOVERY] Recovered quarantined artifact: ${mod.name} verified securely.`,
                                      ...prev
                                    ]);
                                    setTick(p => p + 1);
                                  }}
                                  className="text-emerald-400 font-bold hover:underline cursor-pointer"
                                >
                                  [Verify & Restore]
                                </button>
                              ) : (
                                <button
                                  onClick={() => {
                                    ModelLifecycleManager.getInstance().quarantineModel(mod.id);
                                    setEvaluations(prev => [
                                      `[QUARANTINE_LOCKED] Isolated and blocked potentially corrupted model: ${mod.name}`,
                                      ...prev
                                    ]);
                                    setTick(p => p + 1);
                                  }}
                                  className="text-rose-400 font-bold hover:underline cursor-pointer"
                                >
                                  [Quarantine Node]
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 2. GPU RESOURCE SCHEDULER & CONCURRENCY MANAGER */}
                <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-3">
                    <div className="flex items-center gap-1.5">
                      <Cpu className="w-4 h-4 text-amber-500" />
                      <h3 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)]">2. GPU Resource Scheduler & Concurrency Queue</h3>
                    </div>
                    <span className="text-[9px] font-mono text-[var(--color-text-tertiary)] uppercase font-extrabold text-amber-500">Node isolation active</span>
                  </div>

                  {/* Submit Mock Workload tool */}
                  <div className="bg-[var(--color-bg-primary)] p-4 rounded-2xl border border-[var(--color-border-dim)] space-y-3 text-left">
                    <h4 className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-secondary)]">Inject active workload to grid orchestration pipeline</h4>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        value={newWorkloadText}
                        onChange={e => setNewWorkloadText(e.target.value)}
                        placeholder="Task parameters..."
                        className="flex-1 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs text-[var(--color-text-primary)] font-medium outline-none focus:border-amber-400"
                      />
                      <select
                        value={newWorkloadPriority}
                        onChange={e => setNewWorkloadPriority(e.target.value as any)}
                        className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs font-bold text-amber-500 outline-none cursor-pointer"
                      >
                        <option value="low">Low Priority (W-1)</option>
                        <option value="medium">Medium Priority (W-2)</option>
                        <option value="high">High Priority (W-5)</option>
                        <option value="critical">Critical (W-10, Pre-empts Queue)</option>
                      </select>
                      <button
                        onClick={() => {
                          if (!newWorkloadText.trim()) return;
                          const scheduler = GPUResourceScheduler.getInstance();
                          const newId = `wq-${Math.round(Math.random() * 899 + 100)}`;
                          scheduler.submitWorkload({
                            id: newId,
                            agentId: 'ag-01',
                            taskDescription: newWorkloadText,
                            priority: newWorkloadPriority,
                            assignedCpuOrGpuNode: 'gpu-dgx-01',
                            requiredVramGb: newWorkloadPriority === 'critical' ? 80 : 20,
                            submittedAt: new Date().toISOString()
                          });
                          setEvaluations(prev => [
                            `[QUEUE_SUBMIT] Task ${newId} submitted as ${newWorkloadPriority.toUpperCase()} weight logic. Allocated dynamic VRAM of ${newWorkloadPriority === 'critical' ? 80 : 20}GB`,
                            ...prev
                          ]);
                          setTick(p => p + 1);
                          setNewWorkloadText('');
                        }}
                        className="bg-amber-500 hover:bg-amber-600 px-4 py-2 rounded-xl text-black text-xs font-black uppercase tracking-wider transition-all cursor-pointer"
                      >
                        Submit Grid Task
                      </button>
                    </div>
                  </div>

                  {/* Active Queue Table */}
                  <div className="space-y-3">
                    <h4 className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] text-left">Awaiting execution slots:</h4>
                    <div className="space-y-2">
                      {GPUResourceScheduler.getInstance().getQueue().map(wq => (
                        <div key={wq.id} className="bg-[var(--color-bg-primary)] p-3.5 rounded-2xl border border-[var(--color-border-dim)] flex items-center justify-between text-left font-mono text-[9px]">
                          <div>
                            <span className="font-sans font-black text-[var(--color-text-primary)] block uppercase truncate max-w-[280px]">{wq.taskDescription}</span>
                            <span className="text-[8px] text-[var(--color-text-tertiary)] block mt-0.5">WORKLOAD ID: {wq.id} • GPU: {wq.assignedCpuOrGpuNode} • VRAM: {wq.requiredVramGb} GB</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                              wq.priority === 'critical' ? 'bg-rose-500/10 text-rose-500 border border-rose-500/15 animate-ping' :
                              wq.priority === 'high' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/15' :
                              'bg-indigo-500/10 text-indigo-400 border border-indigo-500/15'
                            }`}>
                              {wq.priority}
                            </span>
                            <button
                              onClick={() => {
                                GPUResourceScheduler.getInstance().dequeueWorkload(wq.id);
                                setEvaluations(prev => [
                                  `[QUEUE_COMPLETE] Dequeued task ${wq.id} from local RTX allocation worker.`,
                                  ...prev
                                ]);
                                setTick(p => p + 1);
                              }}
                              className="text-rose-400 font-extrabold hover:underline block uppercase text-[10px] cursor-pointer"
                            >
                              [Done]
                            </button>
                          </div>
                        </div>
                      ))}
                      {GPUResourceScheduler.getInstance().getQueue().length === 0 && (
                        <p className="text-[10px] text-[var(--color-text-tertiary)] text-center py-4 font-mono">No active workloads in execution queue. Systems at rest.</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* 5. SANDBOX ISOLATION TIERS */}
                <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-3">
                    <div className="flex items-center gap-1.5">
                      <Container className="w-4 h-4 text-emerald-400" />
                      <h3 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)]">5. Sandbox & Ephemeral Execution Isolation Tiers</h3>
                    </div>
                    <button
                      onClick={() => {
                        const sbm = SandboxIsolationManager.getInstance();
                        const spawned = sbm.spawnSandbox('ephemeral');
                        setEvaluations(prev => [
                          `[SANDBOX_SPAWNED] Generated ephemeral isolation layer: ${spawned.id} securely.`,
                          ...prev
                        ]);
                        setTick(p => p + 1);
                      }}
                      className="text-emerald-500 text-[10px] font-bold tracking-widest uppercase hover:underline cursor-pointer"
                    >
                      + Spawn Sandbox
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
                    {SandboxIsolationManager.getInstance().getSandboxes().map(sb => (
                      <div key={sb.id} className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-4 rounded-2xl hover:border-emerald-500/30 transition-all font-mono text-[9px] space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-extrabold text-[var(--color-text-primary)] block uppercase">{sb.name}</span>
                          <span className={`w-2 h-2 rounded-full ${sb.status === 'Running' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></span>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[8px] text-[var(--color-text-tertiary)] uppercase block font-bold">Sandbox ID: {sb.id}</p>
                          <p className="text-[8px] text-[var(--color-text-tertiary)] uppercase block font-bold">Isolation Tier: {sb.laneType.toUpperCase()}</p>
                        </div>
                        <div className="flex justify-between items-center text-[8px] border-t border-[var(--color-border-dim)] pt-2 mt-1">
                          <span className="text-[var(--color-text-tertiary)]">Remaining: {sb.lifetimeRemainingSec}s</span>
                          <button
                            onClick={() => {
                              SandboxIsolationManager.getInstance().terminateSandbox(sb.id);
                              setEvaluations(prev => [
                                `[SANDBOX_CLOSED] Cleaned and purged sandbox volume safely: ${sb.id}`,
                                ...prev
                              ]);
                              setTick(p => p + 1);
                            }}
                            className="text-rose-400 font-extrabold pb-0.5 hover:underline uppercase text-[9px] cursor-pointer"
                          >
                            [Terminate]
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 7. RUNTIME MEMORY LOGIC CONNECTOR */}
                <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-3">
                    <div className="flex items-center gap-1.5">
                      <Dna className="w-4 h-4 text-pink-400" />
                      <h3 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)]">7. Runtime Memory Graph & Context Propagation</h3>
                    </div>
                    <div className="flex items-center gap-3 font-mono text-[9px]">
                      <button
                        onClick={() => {
                          const nodes = RuntimeMemoryGraph.getInstance().getMemoryNodes();
                          if (nodes.length > 0) {
                            RuntimeMemoryGraph.getInstance().addMemoryNode(
                              "Cross-agent Context Unified",
                              "Reasoning Propagator",
                              "Propagated latest security constraints dynamically to all running agents in queue."
                            );
                            setEvaluations(prev => [
                              `[CONTEXT_PROPAGATION] Propagated memory graph context across available nodes safely.`,
                              ...prev
                            ]);
                            setTick(p => p + 1);
                          }
                        }}
                        className="text-pink-400 font-extrabold hover:underline cursor-pointer"
                      >
                        [Propagate Context]
                      </button>
                      <button
                        onClick={() => {
                          RuntimeMemoryGraph.getInstance().resetMemory();
                          setEvaluations(prev => [
                            `[MEMORY_WIPE] Purged temporary transaction contexts from distributed memory channels.`,
                            ...prev
                          ]);
                          setTick(p => p + 1);
                        }}
                        className="text-rose-400 font-extrabold hover:underline cursor-pointer"
                      >
                        [Wipe Graph]
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3 font-mono">
                    {RuntimeMemoryGraph.getInstance().getMemoryNodes().map(node => (
                      <div key={node.id} className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] p-3.5 rounded-2xl flex items-start gap-3 hover:border-pink-500/25 transition-all">
                        <span className="p-1 px-1.5 rounded bg-pink-500/5 text-pink-400 text-[8px] font-bold border border-pink-500/10">
                          {node.domain}
                        </span>
                        <div className="flex-1 text-left text-[9px]">
                          <span className="font-extrabold text-[var(--color-text-primary)] uppercase block">{node.title}</span>
                          <span className="text-[var(--color-text-secondary)] mt-1 block font-sans font-medium">{node.content}</span>
                          <span className="text-[8px] text-[var(--color-text-tertiary)] mt-1.5 block">SYNCED AT: {node.timestamp}</span>
                        </div>
                      </div>
                    ))}
                    {RuntimeMemoryGraph.getInstance().getMemoryNodes().length === 0 && (
                      <p className="text-[10px] text-[var(--color-text-tertiary)] text-center py-4">Knowledge graph reset or empty. Awaiting orchestration feedback loops.</p>
                    )}
                  </div>
                </div>

              </div>

              {/* RIGHT COLUMN: COST GOVERNANCE & PERMISSION LAYERS */}
              <div className="lg:col-span-4 space-y-8">
                
                {/* 3. RUNTIME COST GOVERNANCE */}
                <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl p-6 space-y-4">
                  <div className="flex items-center gap-1.5 border-b border-[var(--color-border-dim)] pb-3">
                    <Coins className="w-4 h-4 text-emerald-500" />
                    <h3 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)]">3. Runtime Cost & Provider Budgets</h3>
                  </div>

                  <div className="space-y-4 font-mono text-[9px] text-left">
                    <div className="bg-[var(--color-bg-primary)] p-4 rounded-xl border border-[var(--color-border-dim)] space-y-3">
                      <div className="flex justify-between">
                        <span className="text-[var(--color-text-tertiary)] uppercase font-extrabold">Monthly Cap Ceiling:</span>
                        <span className="text-emerald-500 font-extrabold">${costCap.monthlyCapUsd.toFixed(2)} USD</span>
                      </div>
                      <div className="space-y-1">
                        <input
                          type="range"
                          min="500"
                          max="10000"
                          step="100"
                          value={costCap.monthlyCapUsd}
                          onChange={e => {
                            const val = parseFloat(e.target.value);
                            const updated = { ...costCap, monthlyCapUsd: val };
                            setCostCap(updated);
                            TokenBudgetManager.getInstance().updateState(updated);
                          }}
                          className="w-full accent-emerald-500 cursor-pointer"
                        />
                        <div className="flex justify-between text-[8px] text-[var(--color-text-tertiary)]">
                          <span>$500 Limit</span>
                          <span>$10k Enterprise Level</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-[var(--color-bg-primary)] p-4 rounded-xl border border-[var(--color-border-dim)] space-y-2">
                      <div className="flex justify-between">
                        <span className="text-[var(--color-text-tertiary)] uppercase font-bold">Spent This Month:</span>
                        <span className="text-[var(--color-text-primary)] font-black">${costCap.spentThisMonthUsd.toFixed(2)} USD</span>
                      </div>
                      <div className="w-full bg-[var(--color-bg-secondary)] h-1.5 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full transition-all duration-300" style={{ width: `${(costCap.spentThisMonthUsd / costCap.monthlyCapUsd) * 100}%` }}></div>
                      </div>
                      <span className="text-[8px] text-[var(--color-text-tertiary)] block">Usage is updated across global gateway networks dynamically.</span>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Preferred Smart-Routing Rule Preset</label>
                      <select
                        value={costCap.policyType}
                        onChange={e => {
                          const val = e.target.value as any;
                          const updated = { ...costCap, policyType: val };
                          setCostCap(updated);
                          TokenBudgetManager.getInstance().updateState(updated);
                          setEvaluations(prev => [
                            `[BUDGET_RULE] Switched routing mechanism policies to: ${val.toUpperCase()}`,
                            ...prev
                          ]);
                        }}
                        className="w-full bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-emerald-500 font-bold text-[var(--color-text-primary)] cursor-pointer"
                      >
                        <option value="local-first">OSS Local-First Routing Mode (Absolute Economy)</option>
                        <option value="cloud-escalation">Adaptive Cloud Escalation Mode (Performance Focused)</option>
                        <option value="balanced">Balanced Adaptive Cost-vs-Latency Routing</option>
                        <option value="budget-capped">Budget lock mode (Zero cloud egress on excess tokens)</option>
                      </select>
                    </div>

                    {/* Simulation Console Tool */}
                    <div className="bg-[var(--color-bg-primary)] p-4 border border-[var(--color-border-dim)] rounded-2xl relative space-y-3 mt-4 text-left">
                      <h4 className="text-[9px] font-black uppercase tracking-widest text-emerald-400">Smart Economics Assessor Route Simulator</h4>
                      <p className="text-[8.5px] text-[var(--color-text-tertiary)] font-sans">Simulate routing choices depending on token contexts payloads on specific engine lines.</p>
                      <div className="space-y-2 text-xs">
                        <button
                          onClick={() => {
                            const res = SmartRoutingEconomics.getInstance().assessEconomicAction(50, 'p1');
                            setEvaluations(prev => [
                              `[ECONOMY_SIMULATION] TASK SIZE: 50 | TARGET: Claude-3.5-Sonnet → ROUTE: ${res.action.toUpperCase()} (${res.reason})`,
                              ...prev
                            ]);
                          }}
                          className="w-full bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-secondary)]/80 text-[9px] font-bold py-1.5 px-3 rounded-lg border border-[var(--color-border-dim)] transition-all block text-center cursor-pointer"
                        >
                          Scenario A: Simple task assigned to Anthropic
                        </button>
                        <button
                          onClick={() => {
                            const res = SmartRoutingEconomics.getInstance().assessEconomicAction(25000, 'p3');
                            setEvaluations(prev => [
                              `[ECONOMY_SIMULATION] TASK SIZE: 25k | TARGET: Local Ollama → ROUTE: ${res.action.toUpperCase()} (${res.reason})`,
                              ...prev
                            ]);
                          }}
                          className="w-full bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-secondary)]/80 text-[9px] font-bold py-1.5 px-3 rounded-lg border border-[var(--color-border-dim)] transition-all block text-center cursor-pointer"
                        >
                          Scenario B: Massive context assigned to Local-Edge
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. AGENT PERMISSION MATRIX GOVERNANCE */}
                <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl p-6 space-y-4">
                  <div className="flex items-center gap-1.5 border-b border-[var(--color-border-dim)] pb-3">
                    <ShieldCheck className="w-4 h-4 text-indigo-400" />
                    <h3 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)]">4. Agent Scoped Permissions Matrix</h3>
                  </div>

                  <div className="space-y-4 font-mono text-[9px] text-left">
                    <div className="space-y-1.5">
                      <label className="text-[8.5px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider block">Target Orchestrated Agent to review</label>
                      <select
                        value={selectedAuditAgent}
                        onChange={e => setSelectedAuditAgent(e.target.value)}
                        className="w-full bg-[var(--color-bg-primary)] border border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none font-bold text-[var(--color-text-primary)] cursor-pointer"
                      >
                        {dynamicAgents.map(ag => (
                          <option key={ag.id} value={ag.id}>{ag.name} ({ag.role})</option>
                        ))}
                      </select>
                    </div>

                    {/* Permissions check matrix cards */}
                    {(() => {
                      const policy = AgentPermissionMatrix.getInstance().getPolicy(selectedAuditAgent);
                      const scopesList = ['workspace-scoped', 'runtime-scoped', 'secrets-access', 'infra-mutation', 'db-mutation'];
                      return (
                        <div className="space-y-4 leading-relaxed bg-[var(--color-bg-primary)] p-4 border border-[var(--color-border-dim)] rounded-2xl">
                          <h4 className="text-[9px] font-black uppercase tracking-widest text-indigo-400 border-b border-[var(--color-border-dim)] pb-1.5">Verified Clearance levels</h4>
                          <div className="space-y-2">
                            {scopesList.map(sc => {
                              const allowed = policy.allowedScopes.includes(sc);
                              return (
                                <div key={sc} className="flex items-center justify-between">
                                  <span className="text-[9px] text-[var(--color-text-secondary)] tracking-tight uppercase font-bold">{sc}</span>
                                  <span className={`px-2 py-0.5 rounded text-[8px] font-black border uppercase ${
                                    allowed 
                                      ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/10' 
                                      : 'bg-rose-500/10 text-rose-500 border-rose-500/10'
                                  }`}>
                                    {allowed ? 'GRANTED' : 'DENIED'}
                                  </span>
                                </div>
                              );
                            })}
                          </div>

                          <div className="flex items-center justify-between border-t border-[var(--color-border-dim)] pt-2 mt-2 font-mono text-[9px]">
                            <span className="text-[var(--color-text-tertiary)] font-bold uppercase">Human Gate Required:</span>
                            <button
                              onClick={() => {
                                AgentPermissionMatrix.getInstance().updatePolicy(selectedAuditAgent, {
                                  humanApprovalRequired: !policy.humanApprovalRequired
                                });
                                setTick(p => p + 1);
                              }}
                              className={`px-2 py-0.5 rounded font-black border uppercase hover:opacity-85 cursor-pointer ${
                                policy.humanApprovalRequired 
                                  ? 'bg-amber-500/10 text-amber-500 border-amber-500/10 animate-pulse' 
                                  : 'bg-zinc-800 text-zinc-400 border-transparent'
                              }`}
                            >
                              {policy.humanApprovalRequired ? 'STRICT GATE' : 'UNGUARDED AUTO'}
                            </button>
                          </div>

                          <button
                            onClick={() => {
                              AgentPermissionMatrix.getInstance().escalateTemporarily(selectedAuditAgent, 'infra-mutation', 30);
                              setEvaluations(prev => [
                                `[ELEVATION_GRANTED] Temporary 30-min elevation of scale "infra-mutation" granted for agent ${selectedAuditAgent}`,
                                ...prev
                              ]);
                              setTick(p => p + 1);
                              // Trigger toaster
                              const toast = document.createElement('div');
                              toast.className = 'fixed bottom-4 right-4 bg-gray-900 border border-gray-800 text-white px-5 py-3 rounded-2xl text-xs font-bold shadow-2xl z-[1000] flex items-center gap-2';
                              toast.innerHTML = `<div class="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></div> Escalated security clearances temporarily`;
                              document.body.appendChild(toast);
                              setTimeout(() => toast.remove(), 3000);
                            }}
                            className="bg-indigo-500 hover:bg-indigo-600 block w-full py-1.5 rounded-xl text-white text-center font-black uppercase text-[9px] transition-all cursor-pointer"
                          >
                            Temp escalate clearances (30 Min)
                          </button>
                        </div>
                      );
                    })()}
                  </div>
                </div>

                {/* 6. LOGS AND REALTIME COMPLIANCE EXAMINER TERMINAL */}
                <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl p-6 space-y-3">
                  <div className="flex items-center gap-1.5 border-b border-[var(--color-border-dim)] pb-2 flex-wrap justify-between">
                    <div className="flex items-center gap-1.5">
                      <Terminal className="w-4 h-4 text-emerald-400" />
                      <h3 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)]">6. Compliance Policy Audit Logs</h3>
                    </div>
                    <button
                      onClick={() => setEvaluations([])}
                      className="text-[8px] font-mono hover:text-rose-400 uppercase tracking-widest cursor-pointer"
                    >
                      Clear Log
                    </button>
                  </div>

                  <div className="bg-black/80 rounded-2xl p-4 font-mono text-[8.5px] text-emerald-400 space-y-2 h-[220px] overflow-y-auto no-scrollbar scroll-smooth border border-[var(--color-border-strong)] text-left">
                    {evaluations.map((ev, i) => (
                      <div key={i} className="leading-relaxed hover:bg-emerald-500/5 px-1 py-0.5 rounded transition-all">
                        <span className="text-emerald-600 font-bold">edya-gov$</span> {ev}
                      </div>
                    ))}
                    {evaluations.length === 0 && (
                      <p className="text-emerald-700 font-bold text-center py-12 select-none">No transactions recorded in active terminal memory loop.</p>
                    )}
                  </div>
                </div>

              </div>

            </div>

          </div>
        ) : activeMode === 'design' ? (
          /* DESIGN MODE: STATIC SYSTEM PROFILES DIRECTORY */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredDesignAgents.map(agent => (
              <div key={agent.id} className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl hover:border-[var(--color-accent)] transition-all group relative">
                 <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 rounded-2xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] flex items-center justify-center text-[var(--color-accent)] shadow-xs">
                          <Brain className="w-6 h-6" />
                       </div>
                       <div>
                          <h3 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-tight">{agent.name}</h3>
                          <p className="text-[9px] font-black text-[var(--color-text-tertiary)] uppercase tracking-widest font-mono">{agent.role}</p>
                       </div>
                    </div>
                 </div>

                 <div className="space-y-3 mb-6">
                    <div className="flex items-center justify-between text-[10px]">
                       <span className="text-[var(--color-text-tertiary)] font-bold uppercase tracking-wider">Default Model</span>
                       <span className="text-[var(--color-text-primary)] font-black uppercase font-mono">{agent.runtimeProvider || 'EDYA COMPILER'} / {agent.modelId}</span>
                    </div>
                    <div className="flex items-center justify-between text-[10px]">
                       <span className="text-[var(--color-text-tertiary)] font-bold uppercase tracking-wider">Memory Allocation</span>
                       <span className="text-[var(--color-text-secondary)] font-black uppercase font-mono">{agent.memoryMode}</span>
                    </div>
                    <div className="flex items-center justify-between text-[10px]">
                       <span className="text-[var(--color-text-tertiary)] font-bold uppercase tracking-wider">Orchestration Contract</span>
                       <span className="text-indigo-400 font-bold uppercase font-mono">{agent.orchestrationStatus || 'IDLE'}</span>
                    </div>
                 </div>

                  <div className="flex flex-wrap gap-1.5 mb-6">
                     {(agent.capabilities || []).slice(0, 3).map(cap => (
                       <span key={cap} className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-500 border border-indigo-500/10 text-[8px] font-black uppercase tracking-wider font-mono">
                         {cap}
                       </span>
                     ))}
                  </div>

                  <div className="flex items-center gap-2 pt-4 border-t border-[var(--color-border-dim)]">
                     <button 
                       onClick={() => {
                         const matchingDAgent = dynamicAgents.find(da => da.id === agent.id) || dynamicAgents.find(da => da.name.toLowerCase() === agent.name.toLowerCase());
                         if (matchingDAgent) {
                           openRuntimeConfig(matchingDAgent.id);
                         } else {
                           openRuntimeConfig(agent.id);
                         }
                       }} 
                       className="flex-1 py-1.5 rounded-xl bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[9px] font-black uppercase tracking-widest text-[var(--color-text-primary)] transition-all cursor-pointer"
                     >
                        Configure Runtime
                     </button>
                     <button 
                       onClick={() => {
                         const matchingDAgent = dynamicAgents.find(da => da.id === agent.id) || dynamicAgents.find(da => da.name.toLowerCase() === agent.name.toLowerCase());
                         if (matchingDAgent) {
                           openAgentProfileSettings(matchingDAgent.id);
                         } else {
                           openAgentProfileSettings(agent.id);
                         }
                       }} 
                       className="p-1.5 rounded-xl bg-[var(--color-bg-primary)] hover:text-[var(--color-accent)] border border-[var(--color-border-dim)] transition-all cursor-pointer"
                       title="Agent Profile Settings"
                     >
                        <Settings2 className="w-3.5 h-3.5 text-[var(--color-text-secondary)]" />
                     </button>
                  </div>
              </div>
            ))}

            {filteredDesignAgents.length === 0 && (
              <div className="col-span-full text-center p-12 bg-[var(--color-bg-secondary)] border border-dashed border-[var(--color-border-dim)] rounded-3xl">
                <Bot className="w-8 h-8 text-[var(--color-text-tertiary)] mx-auto mb-3" />
                <p className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">No matching design profiles registered</p>
              </div>
            )}
          </div>
        ) : (
          /* RUNTIME MODE: ACTIVE OPERATIONAL REGISTRY WITH LIVE LIFE-CYCLE AND TELEMETRY BINDINGS */
          <div className="flex flex-col gap-6">

            {/* DISTRIBUTED INFERENCE TOPOLOGY VISUALIZER */}
            <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-3xl p-6 space-y-6">
               <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-4">
                  <div className="flex items-center gap-2">
                     <span className="p-2 bg-emerald-500/10 text-emerald-500 rounded-xl">
                        <Activity className="w-5 h-5 animate-pulse" />
                     </span>
                     <div>
                        <h2 className="text-sm font-black uppercase tracking-wider text-[var(--color-text-primary)]">Distributed self-hosted runtime topology</h2>
                        <p className="text-[9px] text-[var(--color-text-tertiary)] font-mono">LIVE MATRIX CORRELATING MODEL STORAGE CORES, GPU COMPUTE ENCLAVES, & ORCHESTRATION SHACKLES</p>
                     </div>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[9px] px-3 py-1 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl text-emerald-500 font-bold uppercase">
                     <span>● DISTRIBUTED INFERENCE GRID ACTIVE</span>
                  </div>
               </div>

               {/* Section A: Hardware Rows */}
               <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  {/* Storage nodes list */}
                  <div className="space-y-4">
                     <div className="flex items-center gap-1.5 border-b border-[var(--color-border-dim)] pb-2">
                        <Database className="w-4 h-4 text-cyan-400" />
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">Model Storage Caches ({SelfHostedStorageManager.getInstance().getStorageNodes().length})</h4>
                     </div>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {SelfHostedStorageManager.getInstance().getStorageNodes().map(node => (
                           <div key={node.id} className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-4 space-y-3 hover:border-cyan-400/20 transition-all text-left">
                              <div className="flex items-start justify-between">
                                 <span className="p-1 px-2 rounded-lg bg-cyan-500/5 text-cyan-400 text-[8px] font-mono tracking-widest uppercase font-black">
                                    {node.type.replace('_', ' ')}
                                 </span>
                                 <span className={`w-2 h-2 rounded-full ${node.status === 'Online' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></span>
                              </div>
                              <div>
                                 <h5 className="text-[11px] font-black text-[var(--color-text-primary)] uppercase truncate">{node.name}</h5>
                                 <p className="text-[8px] font-mono text-[var(--color-text-tertiary)] truncate mt-0.5">{node.endpoint}</p>
                              </div>
                              <div className="space-y-1 font-mono text-[9px]">
                                 <div className="flex justify-between">
                                    <span className="text-[var(--color-text-tertiary)] font-bold">Capacity:</span>
                                    <span className="text-[var(--color-text-secondary)] font-black">{(node.capacityGb / 1024).toFixed(1)} TB</span>
                                 </div>
                                 <div className="flex justify-between">
                                    <span className="text-[var(--color-text-tertiary)] font-bold">Replication:</span>
                                    <span className="text-[var(--color-text-secondary)] uppercase font-semibold">{node.replicationPolicy.replace('_', ' ')}</span>
                                 </div>
                                 <div className="flex justify-between">
                                    <span className="text-[var(--color-text-tertiary)] font-bold">Sync Spec:</span>
                                    <span className="text-indigo-400 font-bold uppercase">{node.syncStrategy.replace('_', ' ')}</span>
                                 </div>
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>

                  {/* GPU Execution Nodes list */}
                  <div className="space-y-4">
                     <div className="flex items-center gap-1.5 border-b border-[var(--color-border-dim)] pb-2">
                        <Cpu className="w-4 h-4 text-amber-500" />
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">GPU Execution Pools ({GPUExecutionRouter.getInstance().getExecutionNodes().length})</h4>
                     </div>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {GPUExecutionRouter.getInstance().getExecutionNodes().map(node => {
                           const vramPct = (node.vramUsedGb / node.vramTotalGb) * 100;
                           return (
                              <div key={node.id} className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-4 space-y-3 hover:border-amber-400/20 transition-all text-left">
                                 <div className="flex items-start justify-between">
                                    <span className="p-1 px-2 rounded-lg bg-amber-500/5 text-amber-500 text-[8px] font-mono tracking-widest uppercase font-black">
                                       {node.type.replace('_', ' ')}
                                    </span>
                                    <span className="text-[8px] font-mono font-bold text-[var(--color-text-tertiary)]">{node.provider}</span>
                                 </div>
                                 <div>
                                    <h5 className="text-[11px] font-black text-[var(--color-text-primary)] uppercase truncate">{node.name}</h5>
                                    <span className="text-[8px] font-mono text-amber-400 font-bold uppercase">{node.acceleratorType}</span>
                                 </div>

                                 {/* VRAM Progress bar */}
                                 <div className="space-y-1">
                                    <div className="flex justify-between text-[8px] font-mono font-bold">
                                       <span className="text-[var(--color-text-tertiary)] uppercase">VRAM Allocation</span>
                                       <span className="text-[var(--color-text-secondary)]">{node.vramUsedGb} / {node.vramTotalGb} GB ({vramPct.toFixed(0)}%)</span>
                                    </div>
                                    <div className="w-full bg-[var(--color-bg-secondary)] h-1.5 rounded-full overflow-hidden">
                                       <div className="bg-amber-500 h-full rounded-full transition-all duration-500" style={{ width: `${vramPct}%` }}></div>
                                    </div>
                                 </div>

                                 <div className="grid grid-cols-3 gap-1 pt-1 border-t border-[var(--color-border-dim)] text-center text-[9px] font-mono">
                                    <div>
                                       <span className="text-[8px] text-[var(--color-text-tertiary)] block uppercase">Temp</span>
                                       <span className="font-bold text-rose-400">{node.temperatureCelsius}°C</span>
                                    </div>
                                    <div>
                                       <span className="text-[8px] text-[var(--color-text-tertiary)] block uppercase">Power</span>
                                       <span className="font-bold text-[var(--color-text-secondary)]">{node.powerDrawWatts}W</span>
                                    </div>
                                    <div>
                                       <span className="text-[8px] text-[var(--color-text-tertiary)] block uppercase">Concur</span>
                                       <span className="font-bold text-indigo-400">{node.activeWorkloads}/{node.maxConcurrency}</span>
                                    </div>
                                 </div>
                              </div>
                           );
                        })}
                     </div>
                  </div>
               </div>

               {/* Section B: Registered OSS Artifacts */}
               <div className="space-y-3">
                  <div className="flex items-center gap-1.5 border-b border-[var(--color-border-dim)] pb-2">
                     <Container className="w-4 h-4 text-indigo-400" />
                     <h4 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">Enterprise Self-Hosted AI Model Artifact Registry</h4>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
                     {LocalModelRegistry.getInstance().getArtifacts().map(art => (
                        <div key={art.id} className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl p-3 space-y-1.5 text-left font-mono">
                           <span className="px-1.5 py-0.5 rounded text-[8px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/10 font-bold uppercase block w-fit">
                              {art.format}
                           </span>
                           <h6 className="text-[10px] font-black text-[var(--color-text-primary)] truncate uppercase mt-1">{art.name.split('/').pop()}</h6>
                           <p className="text-[8px] text-[var(--color-text-tertiary)] truncate">{art.name}</p>
                           <div className="flex justify-between text-[8px] pt-1 border-t border-[var(--color-border-dim)] mt-1">
                              <span className="text-[var(--color-text-tertiary)]">VRAM req:</span>
                              <span className="text-amber-500 font-bold">{art.vramRequiredGb} GB</span>
                           </div>
                           <div className="flex justify-between text-[8px] text-[var(--color-text-tertiary)]">
                              <span>Reasoning:</span>
                              <span className="text-emerald-500 font-bold">{art.reasoningScore}/100</span>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>

               {/* Section C: Live Decentralized Mappings & Custom Overrides */}
               <div className="space-y-3">
                  <div className="flex items-center gap-1.5 border-b border-[var(--color-border-dim)] pb-2">
                     <Dna className="w-4 h-4 text-emerald-400" />
                     <h4 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">Live Real-time Topology links & Core allocations</h4>
                  </div>
                  
                  <div className="overflow-x-auto">
                     <table className="w-full text-left font-mono text-[9px] border-collapse">
                        <thead>
                           <tr className="border-b border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] font-bold uppercase tracking-wider">
                              <th className="pb-2">Thread Node ID</th>
                              <th className="pb-2">Parent Storage server</th>
                              <th className="pb-2 text-center">&rarr; LINK SPEED &rarr;</th>
                              <th className="pb-2 font-black text-amber-500">GPU Execution host</th>
                              <th className="pb-2 text-right">Routing Policy</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--color-border-dim)]">
                           {filteredDynamicAgents.map(ag => {
                              // Force regenerate / map links live
                              const allocator = DistributedRuntimeAllocator.getInstance();
                              let lMap = allocator.getLinks().find(l => l.agentId === ag.id);
                              if (!lMap) {
                                 allocator.rebuildLinks();
                                 lMap = allocator.getLinks().find(l => l.agentId === ag.id);
                              }
                              
                              const storage = SelfHostedStorageManager.getInstance().getStorageNodes().find(s => s.id === lMap?.storageNodeId);
                              const gpu = GPUExecutionRouter.getInstance().getExecutionNodes().find(g => g.id === lMap?.gpuExecutionNodeId);
                              
                              return (
                                 <tr key={ag.id} className="group hover:bg-[var(--color-bg-primary)]/10">
                                    <td className="py-3.5 pr-2">
                                       <span className="font-sans font-black text-[var(--color-text-primary)] block uppercase">{ag.name}</span>
                                       <span className="text-[8px] text-[var(--color-text-secondary)]">{ag.id}</span>
                                    </td>
                                    <td className="py-3.5">
                                       <span className="text-[var(--color-text-primary)] font-black uppercase block">{storage?.name || 'Local NAS'}</span>
                                       <span className="text-[8px] text-[var(--color-text-tertiary)] uppercase">{storage?.type || 'nas'}</span>
                                    </td>
                                    <td className="py-3.5 text-center">
                                       <div className="flex flex-col items-center justify-center">
                                          <span className="text-emerald-500 font-extrabold uppercase animate-pulse">{lMap?.latencyMs} ms latency</span>
                                          <div className="w-16 h-0.5 bg-gradient-to-r from-cyan-500 via-emerald-500 to-amber-500 rounded-full mt-1"></div>
                                       </div>
                                    </td>
                                    <td className="py-3.5">
                                       <span className="text-amber-400 font-extrabold block truncate max-w-[150px] uppercase">{gpu?.name || 'DGX Cluster'}</span>
                                       <span className="text-[8px] text-amber-500/80 uppercase font-black">{gpu?.acceleratorType || 'H100'}</span>
                                    </td>
                                    <td className="py-3.5 text-right">
                                       {lMap?.isCustomOverride ? (
                                          <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[8px] uppercase font-black">
                                             Manual OVERRIDE PINNED
                                          </span>
                                       ) : (
                                          <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/10 text-[8px] uppercase font-bold">
                                             AUTOMATED OPTIMAL
                                          </span>
                                       )}
                                    </td>
                                 </tr>
                              );
                           })}
                        </tbody>
                     </table>
                  </div>
               </div>
            </div>

            {filteredDynamicAgents.map(agent => {
              // Retrieve lifecycle telemetry
              const processes = AgentLifecycleManager.getInstance();
              const processState = processes.getProcessState(agent.id);
              
              // Retrieve dependencies pre-requisites
              const resolver = AgentDependencyResolver.getInstance();
              const depProfile = resolver.getDependencyProfile(agent.id);
              
              // Retrieve fallbacks maps
              const fallbackSystem = AgentOrchestrationFallback.getInstance();
              const fallbackMap = fallbackSystem.getFallbackAgent(agent.id);

              return (
                <div 
                  key={agent.id} 
                  className={`border rounded-2xl bg-[var(--color-bg-secondary)] transition-all overflow-hidden ${
                    agent.status === 'active' ? 'border-indigo-500/30 shadow-xs' :
                    agent.status === 'sandboxed' ? 'border-amber-500/25' :
                    agent.status === 'failed' ? 'border-rose-500/30 animate-pulse' :
                    'border-[var(--color-border-dim)]'
                  }`}
                >
                  {/* Title Bar Details */}
                  <div className="p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-primary)]/40">
                    <div className="flex items-center gap-3.5">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        agent.status === 'active' ? 'bg-indigo-500/10 text-indigo-400' :
                        agent.status === 'sandboxed' ? 'bg-amber-500/10 text-amber-500' :
                        agent.status === 'failed' ? 'bg-rose-500/10 text-rose-500' :
                        'bg-[var(--color-bg-primary)] text-[var(--color-text-tertiary)]'
                      }`}>
                        <Cpu className="w-5 h-5" />
                      </div>
                      
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="text-[11px] font-black uppercase tracking-wider text-[var(--color-text-primary)] truncate">{agent.name}</h4>
                          <span className="text-[8px] font-mono font-bold text-[var(--color-text-tertiary)] bg-[var(--color-bg-primary)] px-2 py-0.5 rounded-[4px] border border-[var(--color-border-dim)]">
                            {agent.id}
                          </span>
                        </div>
                        <p className="text-[10px] text-[var(--color-text-tertiary)] font-mono truncate">{agent.role}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* Domain Badging */}
                      <span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest font-mono ${
                        agent.domain === 'ENGINEERING' ? 'bg-blue-500/10 text-blue-500 border border-blue-500/10' :
                        agent.domain === 'RUNTIME_INTELLIGENCE' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/10' :
                        'bg-zinc-500/10 text-zinc-400 border border-zinc-500/10'
                      }`}>
                        {agent.domain.replace('_', ' ')}
                      </span>

                      {/* Status badge */}
                      <span className={`px-2.5 py-0.5 rounded-md text-[8px] font-mono font-black uppercase tracking-widest ${
                        agent.status === 'active' ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/25' :
                        agent.status === 'sandboxed' ? 'bg-amber-500/15 text-amber-500 border border-amber-500/25' :
                        agent.status === 'failed' ? 'bg-rose-500/20 text-rose-500 border border-rose-500/30' :
                        'bg-[var(--color-bg-primary)] text-[var(--color-text-tertiary)] border border-[var(--color-border-dim)]'
                      }`}>
                        {agent.status}
                      </span>
                    </div>
                  </div>

                  {/* Core Telemetry and Specs grid */}
                  <div className="p-5 grid grid-cols-1 md:grid-cols-4 gap-6 items-stretch">
                    
                    {/* Panel 1: Live Thread Metrics */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-1.5 border-b border-[var(--color-border-dim)] pb-2">
                        <Activity className="w-3.5 h-3.5 text-indigo-400" />
                        <h5 className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">Process Metrics</h5>
                      </div>
                      
                      <div className="space-y-2 font-mono text-[10px]">
                        <div className="flex justify-between">
                          <span className="text-[var(--color-text-tertiary)] font-bold">Health Index</span>
                          <span className={`font-black ${agent.healthScore >= 95 ? 'text-emerald-500' : 'text-amber-500'}`}>{agent.healthScore}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[var(--color-text-tertiary)] font-bold">Success Ratio</span>
                          <span className="text-emerald-500 font-bold">{agent.successRate}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[var(--color-text-tertiary)] font-bold">Restart Loops</span>
                          <span className={`font-bold ${processState && processState.restartCount > 0 ? 'text-amber-500' : 'text-[var(--color-text-secondary)]'}`}>
                            {processState ? processState.restartCount : 0}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[var(--color-text-tertiary)] font-bold">Engine Uptime</span>
                          <span className="text-indigo-400 font-black">
                            {processState && processState.uptimeMs > 0 
                              ? `${Math.ceil(processState.uptimeMs / 1000)}s` 
                              : '0s (Inactive)'
                            }
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Panel 2: Model Routing Map */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-1.5 border-b border-[var(--color-border-dim)] pb-2">
                        <Dna className="w-3.5 h-3.5 text-blue-400" />
                        <h5 className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">Model Router Map</h5>
                      </div>

                      <div className="space-y-2 font-mono text-[10px]">
                        <div className="flex justify-between">
                          <span className="text-[var(--color-text-tertiary)] font-bold">Assigned Node</span>
                          <span className="text-[var(--color-text-primary)] font-black truncate max-w-[120px]">{agent.modelRouting.selectedModel}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[var(--color-text-tertiary)] font-bold">Routing Category</span>
                          <span className="text-indigo-400 uppercase font-bold">{agent.modelRouting.category}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[var(--color-text-tertiary)] font-bold">Cost Scale</span>
                          <span className="text-emerald-500 uppercase font-bold">{agent.modelRouting.costProfile}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[var(--color-text-tertiary)] font-bold font-mono">Avg Latency</span>
                          <span className="text-blue-500 font-black">{agent.modelRouting.latencySeconds}s</span>
                        </div>
                      </div>
                    </div>

                    {/* Panel 3: Dependency pre-requisites & constraints */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-1.5 border-b border-[var(--color-border-dim)] pb-2">
                        <Layers className="w-3.5 h-3.5 text-purple-400" />
                        <h5 className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">Topology Chains</h5>
                      </div>

                      <div className="space-y-2 text-[10px] font-mono">
                        <div className="space-y-1">
                          <span className="text-[var(--color-text-tertiary)] font-bold">Dependency Blocks:</span>
                          <div className="flex flex-wrap gap-1">
                            {depProfile && depProfile.requiredAgentIds.length > 0 ? (
                              depProfile.requiredAgentIds.map(rid => (
                                <span key={rid} className="px-1.5 py-0.5 rounded bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[8px] text-[var(--color-text-secondary)]">
                                  {rid}
                                </span>
                              ))
                            ) : (
                              <span className="text-emerald-500 text-[8px] uppercase font-black">UNRESTRICTED</span>
                            )}
                          </div>
                        </div>

                        <div className="space-y-1 pt-1">
                          <span className="text-[var(--color-text-tertiary)] font-bold">Isolated Overrides:</span>
                          <div className="flex flex-wrap gap-1">
                            {depProfile && depProfile.requiredConnectorIds.length > 0 ? (
                              depProfile.requiredConnectorIds.map(cid => (
                                <span key={cid} className="px-1.5 py-0.5 rounded bg-blue-500/5 border border-blue-500/10 text-[8px] text-blue-400">
                                  {cid}
                                </span>
                              ))
                            ) : (
                              <span className="text-[var(--color-text-tertiary)] text-[8px] uppercase">NONE</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Panel 4: Failover contracts */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-1.5 border-b border(--color-border-dim) pb-2">
                        <Unplug className="w-3.5 h-3.5 text-amber-500" />
                        <h5 className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">Failover Contract</h5>
                      </div>

                      <div className="space-y-2 text-[10px] font-mono">
                        <div className="flex justify-between">
                          <span className="text-[var(--color-text-tertiary)] font-bold">Designated Backup</span>
                          <span className="text-[var(--color-text-primary)] font-black">
                            {fallbackMap ? fallbackMap.backupAgentId : 'Global Queue'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[var(--color-text-tertiary)] font-bold">Contract Trigger</span>
                          <span className="text-amber-500 uppercase font-black">
                            {fallbackMap ? fallbackMap.fallbackTriggerReason.replace('_', ' ') : 'TIMEOUT'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[var(--color-text-tertiary)] font-bold">Policy Bound</span>
                          <span className="text-emerald-500 uppercase font-bold">FAILOVER ACTIVE</span>
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Task Backlogs & Live Sub-actions wrapper */}
                  <div className="p-4 md:px-5 bg-[var(--color-bg-primary)]/30 border-t border-[var(--color-border-dim)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <Terminal className="w-3.5 h-3.5 text-[var(--color-text-tertiary)] shrink-0" />
                      <div className="text-[10px] font-mono text-[var(--color-text-secondary)] truncate">
                        <strong className="text-[var(--color-text-tertiary)] uppercase tracking-wider">Active Stream:</strong>{' '}
                        {agent.currentTask ? (
                          <span className="text-indigo-400 font-bold">{agent.currentTask}</span>
                        ) : (
                          <span className="text-[var(--color-text-tertiary)]">Awaiting system delegation queues...</span>
                        )}
                      </div>
                    </div>

                    {/* Operational Commands */}
                    {isInternalUser && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => handleBoot(agent.id)}
                          disabled={agent.status === 'active'}
                          className={`px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest border transition-all flex items-center gap-1.5 active:scale-95 ${
                            agent.status === 'active'
                              ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 opacity-50 cursor-not-allowed'
                              : 'bg-[var(--color-bg-primary)] hover:bg-emerald-500/10 hover:text-emerald-400 border-[var(--color-border-dim)] hover:border-emerald-500/20 text-[var(--color-text-primary)]'
                          }`}
                        >
                          <Power className="w-3 h-3" />
                          <span>Force Boot</span>
                        </button>

                        <button
                          onClick={() => handleShutdown(agent.id)}
                          disabled={agent.status === 'inactive'}
                          className={`px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest border transition-all flex items-center gap-1.5 active:scale-95 ${
                            agent.status === 'inactive'
                              ? 'bg-rose-500/10 text-rose-500 border-rose-500/20 opacity-50 cursor-not-allowed'
                              : 'bg-[var(--color-bg-primary)] hover:bg-rose-500/10 hover:text-rose-400 border-[var(--color-border-dim)] hover:border-rose-500/20 text-[var(--color-text-primary)]'
                          }`}
                        >
                          <Clock className="w-3 h-3" />
                          <span>Shutdown Thread</span>
                        </button>

                        <button
                          onClick={() => handleQuarantine(agent.id)}
                          disabled={agent.status === 'sandboxed'}
                          className={`px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest border transition-all flex items-center gap-1.5 active:scale-95 ${
                            agent.status === 'sandboxed'
                              ? 'bg-amber-500/10 text-amber-500 border-amber-500/20 opacity-50 cursor-not-allowed'
                              : 'bg-[var(--color-bg-primary)] hover:bg-amber-500/25 hover:text-amber-400 border-[var(--color-border-dim)] hover:border-amber-500/20 text-[var(--color-text-primary)]'
                          }`}
                        >
                          <ShieldAlert className="w-3 h-3" />
                          <span>Quarantine Sandbox</span>
                        </button>

                        <button
                          onClick={() => openRuntimeConfig(agent.id)}
                          className="px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest border transition-all bg-[var(--color-bg-primary)] hover:bg-indigo-500/10 hover:text-indigo-400 border-[var(--color-border-dim)] hover:border-indigo-500/20 text-[var(--color-text-primary)] flex items-center gap-1.5 active:scale-95 cursor-pointer"
                        >
                          <Zap className="w-3 h-3 text-indigo-450 animate-pulse" />
                          <span>Configure Runtime</span>
                        </button>

                        <button
                          onClick={() => openAgentProfileSettings(agent.id)}
                          className="p-1.5 rounded-lg border border-[var(--color-border-dim)] hover:bg-slate-500/10 transition-all flex items-center justify-center cursor-pointer"
                          title="Agent Profile Settings"
                        >
                          <Settings2 className="w-3.5 h-3.5 text-[var(--color-text-secondary)]" />
                        </button>
                      </div>
                    )}
                  </div>

                </div>
              );
            })}

            {filteredDynamicAgents.length === 0 && (
              <div className="text-center p-12 bg-[var(--color-bg-secondary)] border border-dashed border-[var(--color-border-dim)] rounded-3xl">
                <Cpu className="w-8 h-8 text-[var(--color-text-tertiary)] mx-auto mb-3 animate-pulse" />
                <p className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">No active runtime threads found matching current filters</p>
              </div>
            )}

            {/* Section D: Advanced Stability & Observability Backplane */}
            <div className="mt-8">
              <RuntimeMaturityDashboard />
            </div>
          </div>
        )}
      </div>

      {selectedRuntimeConfigAgent && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-[1050] overflow-y-auto animate-in fade-in duration-150">
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150 my-8">
            {/* Header */}
            <div className="p-6 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/50 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                    <Zap className="w-4 h-4 text-indigo-450 animate-pulse" />
                  </span>
                  <h3 className="text-sm font-black uppercase tracking-wider text-[var(--color-text-primary)]">Kernel Runtime Configuration</h3>
                </div>
                <p className="text-[10px] text-[var(--color-text-tertiary)] font-mono mt-1">
                  ORCHESTRATION & ROUTING AUTHORITY &bull; KERNEL: {selectedRuntimeConfigAgent.id}
                </p>
              </div>
              <button 
                onClick={() => setSelectedRuntimeConfigAgent(null)}
                className="p-2 hover:bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] rounded-full transition-colors cursor-pointer"
                id="close-runtime-config-modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Validation Errors Audit Log Banner */}
            {validationErrors.length > 0 && (
              <div className="px-6 py-3.5 bg-rose-500/10 border-b border-rose-500/20 text-[10px] text-rose-400 font-bold space-y-1">
                <span className="uppercase tracking-widest text-[9px] text-rose-500 font-extrabold flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5" /> Core Security Constraints Triggered:
                </span>
                <ul className="list-disc pl-4 space-y-0.5">
                  {validationErrors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Content (Scrollable Grid) */}
            <div className="p-6 space-y-6 max-h-[65vh] overflow-y-auto no-scrollbar">

              {/* Dynamic Advisory Policy Badges based on selections */}
              <div className="bg-[var(--color-bg-secondary)] p-4 border border-[var(--color-border-dim)] rounded-2xl space-y-3">
                <span className="text-[9px] font-black uppercase text-indigo-400 tracking-wider">Active Orchestrator Policy Summary</span>
                <div className="flex flex-wrap gap-2 text-[8px] font-black uppercase font-mono">
                  {/* Cloud Enforced policy */}
                  {(editModel.toLowerCase().includes('claude') || editModel.toLowerCase().includes('gpt') || editModel.toLowerCase().includes('deepseek')) ? (
                    <span className="px-2 py-1 bg-blue-500/10 text-blue-400 rounded-lg border border-blue-500/10">
                      Cloud Routing Enforced &bull; Self-Hosted Edge Offline Fallback Blocked
                    </span>
                  ) : (
                    <span className="px-2 py-1 bg-emerald-500/10 text-emerald-500 rounded-lg border border-emerald-500/10">
                      Local OSS / Edge Computing Active &bull; Zero external API dependencies
                    </span>
                  )}

                  {editRoutingStrategyClass === 'hybrid' && (
                    <span className="px-2 py-1 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/10">
                      Hybrid Resilience Level: High &bull; Auto fallover enabled
                    </span>
                  )}

                  {editSandboxIsolationLevel === 'strict' ? (
                    <span className="px-2 py-1 bg-rose-500/10 text-rose-500 rounded-lg border border-rose-500/10 animate-pulse">
                      Sandbox Jail: Strict &bull; Block host mutations
                    </span>
                  ) : (
                    <span className="px-2 py-1 bg-yellow-500/10 text-yellow-500 rounded-lg border border-yellow-500/10">
                      Sandbox Jail: Permissive &bull; Local developer access
                    </span>
                  )}
                </div>
              </div>
              
              {/* Section 1: Core Model Routing Engine Configuration */}
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-1.5Col">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)]">
                    1. Target Provider & Deep Engine Spec
                  </h4>
                  <button
                    type="button"
                    onClick={() => setShowModelRegistryDrawer(!showModelRegistryDrawer)}
                    className="px-2.5 py-1 text-[8px] font-black uppercase tracking-widest bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 rounded-lg transition-all hover:bg-indigo-500/20 active:scale-95 cursor-pointer flex items-center gap-1.5"
                  >
                    <Layers className="w-3 h-3 text-indigo-400 animate-pulse" />
                    <span>{showModelRegistryDrawer ? 'Close Model Registry' : 'Browse Model Registry'}</span>
                  </button>
                </div>

                {showModelRegistryDrawer && (
                  <div className="bg-[var(--color-bg-secondary)] border border-indigo-500/25 p-4 rounded-2xl space-y-4 animate-in slide-in-from-top-4 duration-200">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-black uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                        <Dna className="w-3.5 h-3.5" /> Unified Model Broker Registry
                      </span>
                      {/* Open source routing toggle */}
                      <div className="flex items-center gap-2">
                        <span className="text-[8px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Strict Local OSS Only</span>
                        <button
                          type="button"
                          onClick={() => setOpenSourceRoutingEnabled(!openSourceRoutingEnabled)}
                          className={`w-8 h-4 rounded-full relative transition-all border ${
                            openSourceRoutingEnabled ? 'bg-indigo-500 border-indigo-600' : 'bg-slate-800 border-slate-700'
                          }`}
                        >
                          <span className={`absolute top-0.5 w-[10px] h-[10px] rounded-full bg-white transition-all ${
                            openSourceRoutingEnabled ? 'left-4.5' : 'left-0.5'
                          }`} />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[250px] overflow-y-auto pr-1 no-scrollbar">
                      {[
                        // Cloud models
                        { id: 'deepseek-v3', name: 'DeepSeek-V3 Standard', provider: 'DeepSeek', type: 'cloud', vram: 'Cloud Server', context: '128K tokens', desc: 'SaaS. Powerful open-weight core reasoning under global load-balanced API.', category: 'reasoning' },
                        { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'Anthropic Claude', type: 'cloud', vram: 'Cloud Server', context: '200K tokens', desc: 'SaaS. Gold standard model compiler and UI visual design.', category: 'coding' },
                        { id: 'gpt-4o', name: 'GPT-4o Multi-Modal', provider: 'OpenAI GPT', type: 'cloud', vram: 'Cloud Server', context: '128K tokens', desc: 'SaaS. Industry generalist with lightning speed and vision.', category: 'reasoning' },
                        { id: 'o1-pro', name: 'o1-pro Super Reasoning', provider: 'OpenAI GPT', type: 'cloud', vram: 'Cloud Server', context: '128K tokens', desc: 'SaaS. Deep system-thought reinforcement loops for hard math/logic.', category: 'reasoning' },
                        
                        // Local/vLLM/GGUFs
                        { id: 'deepseek-coder-33b-instruct', name: 'DeepSeek Coder V2 33B', provider: 'vLLM', type: 'local', vram: '16GB VRAM', context: '32K tokens', desc: 'OSS. Code syntax synthesizers, zero latency on dedicated edge.', category: 'coding' },
                        { id: 'meta-llama/Llama-3-70b-instruct', name: 'Meta Llama 3 70B', provider: 'vLLM', type: 'local', vram: '24GB VRAM', context: '8K tokens', desc: 'OSS. Deep Instruction adherence, complex multi-agent simulations.', category: 'open-source' },
                        { id: 'llama3.1-8b-instruct', name: 'Llama 3.1 8B Instruct', provider: 'Ollama', type: 'local', vram: '6GB VRAM', context: '128K GGUF', desc: 'OSS. Fast generalist local agent loops. Zero network dependency.', category: 'open-source' },
                        { id: 'mistral-7b-quantized.gguf', name: 'Mistral 7B Quantized', provider: 'llama.cpp', type: 'local', vram: '4GB VRAM', context: '32K GGUF', desc: 'OSS. Highly optimised local CPU/GPU footprint for lightweight sandboxes.', category: 'local-offline' },
                        { id: 'nvidia/llama3-70b-instruct-nim', name: 'Llama3 70B NIM', provider: 'NVIDIA NIM', type: 'local', vram: 'Unified NIM', context: '16K context', desc: 'OSS. NVIDIA microservices optimised container execution.', category: 'coding' }
                      ]
                      .filter(m => !openSourceRoutingEnabled || m.type === 'local' || m.provider === 'NVIDIA NIM')
                      .map(modelItem => (
                        <div 
                          key={modelItem.id} 
                          onClick={() => {
                            setEditModel(modelItem.id);
                            setEditProvider(modelItem.provider);
                            setEditCategory(modelItem.category as any);
                            if (modelItem.type === 'local') {
                              setEditType('local-edge');
                            } else {
                              setEditType('cloud');
                            }
                            
                            const tst = document.createElement('div');
                            tst.className = 'fixed bottom-4 right-4 bg-gray-900 border border-indigo-500 text-white px-5 py-3 rounded-2xl text-xs font-bold shadow-2xl z-[1000] flex items-center gap-2 animate-in slide-in-from-bottom-2';
                            tst.innerHTML = `<div class="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse"></div> Linked Engine model to <b>${modelItem.name}</b>`;
                            document.body.appendChild(tst);
                            setTimeout(() => tst.remove(), 3500);
                          }}
                          className={`p-3 rounded-xl border border-dashed transition-all duration-150 cursor-pointer text-left hover:border-indigo-500/40 hover:bg-indigo-550/[0.02] flex flex-col justify-between ${
                            editModel === modelItem.id ? 'bg-indigo-500/10 border-indigo-500/50' : 'border-[var(--color-border-dim)]'
                          }`}
                        >
                          <div>
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] font-black text-[var(--color-text-primary)]">{modelItem.name}</span>
                              <span className={`px-1.5 py-0.5 rounded text-[7px] font-black uppercase ${
                                modelItem.type === 'cloud' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-emerald-500/10 text-emerald-400'
                              }`}>{modelItem.provider}</span>
                            </div>
                            <p className="text-[8px] text-[var(--color-text-tertiary)] font-mono mt-1 leading-normal">{modelItem.desc}</p>
                          </div>
                          
                          <div className="flex justify-between items-center mt-2.5 pt-1.5 border-t border-[var(--color-border-dim)]/50 text-[7px] font-black text-[var(--color-text-tertiary)] font-mono">
                            <span>VRAM: {modelItem.vram}</span>
                            <span>Ctx: {modelItem.context}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Provider Strategy Selection */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] flex items-center gap-1">
                      <span>Assigned Provider Pool</span>
                    </label>
                    <select
                      value={editProvider}
                      onChange={e => handleUpdateProviderPolicy(e.target.value)}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-medium text-[var(--color-text-primary)] transition-all cursor-pointer"
                    >
                      <optgroup label="Cloud Enterprise Pools">
                        <option value="DeepSeek">DeepSeek Cloud</option>
                        <option value="Anthropic Claude">Anthropic Claude</option>
                        <option value="OpenAI GPT">OpenAI GPT</option>
                        <option value="NVIDIA NIM">NVIDIA NIM Cloud</option>
                      </optgroup>
                      <optgroup label="Self-Hosted OSS Engines">
                        <option value="Ollama">Ollama Edge Service</option>
                        <option value="vLLM">vLLM GPU Server Stack</option>
                        <option value="llama.cpp">llama.cpp Quantized Runtime</option>
                        <option value="local-pool">Local Private Registries Pool</option>
                      </optgroup>
                    </select>
                  </div>

                  {/* Model ID - Fully Customizable */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Custom Model Identifier ID</label>
                    <input 
                      type="text"
                      value={editModel}
                      onChange={e => setEditModel(e.target.value)}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-mono text-[var(--color-text-primary)] transition-all"
                      placeholder="e.g. gpt-4o, llama-3.1-405b, local-modelPool"
                    />
                  </div>

                  {/* Auto-Select Routing vs Manual Selection Mode */}
                  <div className="space-y-1.5 col-span-1 sm:col-span-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Automation Policy</label>
                    <div className="flex items-center justify-between bg-[var(--color-bg-primary)] p-3 border border-[var(--color-border-dim)] rounded-xl">
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-bold text-[var(--color-text-primary)]">Optimise Provider Engine Automations</span>
                        <p className="text-[8px] text-[var(--color-text-tertiary)] font-mono">Enabling lets EDYA dynamically shift targets based on latency / cost loads</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditAutoSelectModel(prev => !prev)}
                        className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all border ${
                          editAutoSelectModel 
                            ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/25 animate-pulse' 
                            : 'bg-zinc-800 text-zinc-500 border-zinc-700/50'
                        }`}
                      >
                        {editAutoSelectModel ? 'SYSTEM AUTOPILOT ACTIVE' : 'MANUAL ENGINE LOCK'}
                      </button>
                    </div>
                  </div>

                  {/* Routing Strategy Class */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Hybrid Routing Category</label>
                      {(editProvider === 'DeepSeek' || editProvider === 'Anthropic Claude' || editProvider === 'OpenAI GPT') && (
                        <span className="text-[7px] text-indigo-400 font-bold uppercase">Locked: Cloud Authority Only</span>
                      )}
                    </div>
                    <select
                      value={editRoutingStrategyClass}
                      onChange={e => setEditRoutingStrategyClass(e.target.value as any)}
                      disabled={editProvider === 'DeepSeek' || editProvider === 'Anthropic Claude' || editProvider === 'OpenAI GPT'}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-medium text-[var(--color-text-primary)] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="cloud-first">Cloud-First (Enforces global API calls)</option>
                      <option value="local-first">Local-First (Prefers edge inference & Ollama)</option>
                      <option value="hybrid">Hybrid Mode (Failover from Cloud to local edge)</option>
                      <option value="offline-only">Offline-Only (Quarantined Sandbox limit)</option>
                    </select>
                  </div>

                  {/* Optimization Goal Class */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Priority Optimisation Class</label>
                    <select
                      value={editOptimizationPriorityClass}
                      onChange={e => setEditOptimizationPriorityClass(e.target.value as any)}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-medium text-[var(--color-text-primary)] transition-all cursor-pointer"
                    >
                      <option value="balanced">Balanced Latency & Cost</option>
                      <option value="latency">Ultra Latency Optimised</option>
                      <option value="cost">Maximum Cost / Token Efficiency</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 2: Hybrid Distributed GPU Topology & Storage */}
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-[var(--color-border-dim)] pb-1.5">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)]">
                    2. GPU Clusters, Inference Pools & Core Affinity
                  </h4>
                  {openSourceRoutingEnabled && editType === 'local-edge' && (
                    <button
                      type="button"
                      onClick={() => {
                        const bestModel = getAutoModelForNvidiaSelfHosted(editMemoryUsage, selectedRuntimeConfigAgent?.id || 'default', 40);
                        setEditModel(bestModel);
                      }}
                      className="px-2 py-0.5 text-[7px] font-black uppercase tracking-widest bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-md hover:bg-emerald-500/20 active:scale-95 cursor-pointer"
                    >
                      Auto-Match OSS Memory Model
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* GPU Compute Assignment Pool */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">GPU Inference Allocation Pool</label>
                      {(editProvider === 'DeepSeek' || editProvider === 'Anthropic Claude' || editProvider === 'OpenAI GPT') && (
                        <span className="text-[7px] text-amber-500 font-bold uppercase">Cloud-Locked Pool</span>
                      )}
                    </div>
                    <select
                      value={editGpuExecutionPool}
                      onChange={e => {
                        setEditGpuExecutionPool(e.target.value);
                        // Trigger best open-source calculation on select local Edge pool
                        if ((e.target.value === 'pool-rtx-4090-local' || e.target.value === 'pool-t4-economic') && editType === 'local-edge') {
                          const bestModel = getAutoModelForNvidiaSelfHosted(editMemoryUsage, selectedRuntimeConfigAgent?.id || 'default', 40);
                          setEditModel(bestModel);
                        }
                      }}
                      disabled={editProvider === 'DeepSeek' || editProvider === 'Anthropic Claude' || editProvider === 'OpenAI GPT'}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-medium text-[var(--color-text-primary)] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="pool-dgx-h100">DGX Cluster (Cloud A100 / H100 Enterprise Pool)</option>
                      <option value="pool-rtx-4090-local">Local Edge (Dual RTX 4090 Client GPU Pool)</option>
                      <option value="pool-t4-economic">Economic Node (Tesla T4 Low-VRAM Server)</option>
                      <option value="pool-cpu-fallback">No GPU (CPU Thread fallback fallback)</option>
                    </select>
                  </div>

                  {/* GPU Physical Cluster Node */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Interactive GPU Cluster Node</label>
                      {(editProvider === 'DeepSeek' || editProvider === 'Anthropic Claude' || editProvider === 'OpenAI GPT') && (
                        <span className="text-[7px] text-amber-500 font-bold uppercase">SaaS Managed Node</span>
                      )}
                    </div>
                    <select
                      value={editGPUClusterId}
                      onChange={e => setEditGPUClusterId(e.target.value)}
                      disabled={editProvider === 'DeepSeek' || editProvider === 'Anthropic Claude' || editProvider === 'OpenAI GPT'}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-medium text-[var(--color-text-primary)] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-xs font-mono"
                    >
                      {GPUExecutionRouter.getInstance().getExecutionNodes().map(node => (
                        <option key={node.id} value={node.id}>
                          {node.name} [{node.acceleratorType}]
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Runtime Affinity Deployment */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Runtime Affinity & Edge Deployment</label>
                    <select
                      value={editRuntimeAffinity}
                      onChange={e => {
                        setEditRuntimeAffinity(e.target.value);
                        if (e.target.value === 'local_hardware' || e.target.value === 'edge_quarantine') {
                          setEditType('local-edge');
                        } else {
                          setEditType('cloud');
                        }
                      }}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-medium text-[var(--color-text-primary)] transition-all cursor-pointer"
                    >
                      <option value="cloud_saas">Cloud SaaS Edge (Intense Parallel Execution)</option>
                      <option value="local_hardware">Local Dedicated Hardware (On-Premise GPU Mapping)</option>
                      <option value="edge_quarantine">Edge Quarantine Isolation (Zero Net Edge Sandbox)</option>
                    </select>
                  </div>

                  {/* Memory VRAM limits */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] flex justify-between">
                      <span>VRAM Allocation Constraint</span>
                      <span className="font-mono text-indigo-400 font-bold">{editMemoryUsage} MB</span>
                    </label>
                    <input 
                      type="range"
                      min="128"
                      max="48000"
                      step="128"
                      value={editMemoryUsage}
                      onChange={e => {
                        setEditMemoryUsage(Number(e.target.value));
                        // Trigger recalculate OSS on Nvidia local
                        if (openSourceRoutingEnabled && editType === 'local-edge') {
                          const bestModel = getAutoModelForNvidiaSelfHosted(Number(e.target.value), selectedRuntimeConfigAgent?.id || 'default', 40);
                          setEditModel(bestModel);
                        }
                      }}
                      className="w-full h-1 bg-[var(--color-bg-secondary)] rounded-lg appearance-none cursor-pointer accent-indigo-500 mt-2"
                    />
                  </div>

                  {/* Sandbox Isolation Policy */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Sandbox Isolation Level</label>
                    <select
                      value={editSandboxIsolationLevel}
                      onChange={e => setEditSandboxIsolationLevel(e.target.value as any)}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-medium text-[var(--color-text-primary)] transition-all cursor-pointer"
                    >
                      <option value="strict">Strict Jail (Full process lockdown, disallow mutations)</option>
                      <option value="normal">Secured Sandboxed (Normal permissive clearance)</option>
                      <option value="permissive">Edge Unrestricted (Offline local developer override)</option>
                    </select>
                  </div>

                  {/* Deployment Permissions Level */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Agent Deployment Authorization Level</label>
                    <select
                      value={editDeploymentPermissionsLevel}
                      onChange={e => setEditDeploymentPermissionsLevel(e.target.value as any)}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-medium text-[var(--color-text-primary)] transition-all cursor-pointer"
                    >
                      <option value="restricted">Restricted Read-Only (Audited Workspace)</option>
                      <option value="standard-sandbox">Standard Sandbox Mutation</option>
                      <option value="super-admin">Super Admin System Command (Root Access)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 3: Fallbacks & Topology Routing */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)] border-b border-[var(--color-border-dim)] pb-1.5">
                  3. Automated Failover Backups & Node Bindings
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Backup Node selection */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono">Designated Backup Failover Node</label>
                    <select
                      value={editBackupAgentId}
                      onChange={e => setEditBackupAgentId(e.target.value)}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-mono text-[var(--color-text-primary)] transition-all cursor-pointer"
                    >
                      <option value="Global Queue">Global Cluster Queue (Auto scheduler)</option>
                      {dynamicAgents
                        .filter(a => a.id !== selectedRuntimeConfigAgent.id)
                        .map(a => (
                          <option key={a.id} value={a.id}>{a.name} ({a.id})</option>
                        ))}
                    </select>
                  </div>

                  {/* Fallback Trigger reason */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Failover Contract Trigger Condition</label>
                    <select
                      value={editFallbackReason}
                      onChange={e => setEditFallbackReason(e.target.value)}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-medium text-[var(--color-text-primary)] transition-all cursor-pointer"
                    >
                      <option value="offline">Primary Host Engine Unreachable</option>
                      <option value="latency_spike">Theoretical Latency Spill (&gt; 3.5 seconds)</option>
                      <option value="error_overflow">Repeated Crash Loop &bull; Exception Threshold</option>
                    </select>
                  </div>

                  {/* Storage Node selection */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Topology Database / Storage Node Path</label>
                    <select
                      value={editStorageNodeId}
                      onChange={e => setEditStorageNodeId(e.target.value)}
                      disabled={editAutoSelectModel}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-medium text-[var(--color-text-primary)] transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {SelfHostedStorageManager.getInstance().getStorageNodes().map(node => (
                        <option key={node.id} value={node.id}>{node.name} ({node.type})</option>
                      ))}
                    </select>
                  </div>

                  {/* Core Status Mode */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Force Registry Status Hook</label>
                    <select
                      value={editStatus}
                      onChange={e => setEditStatus(e.target.value as any)}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-medium text-[var(--color-text-primary)] transition-all cursor-pointer"
                    >
                      <option value="active">ACTIVE Loop Mode</option>
                      <option value="sandboxed">SANDBOXED / Read-only Quarantine</option>
                      <option value="inactive">INACTIVE / Suspended VM</option>
                    </select>
                  </div>

                  {/* Execution State */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono">Core Execution Mode</label>
                    <select
                      value={editExecutionState}
                      onChange={e => setEditExecutionState(e.target.value as any)}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-medium text-[var(--color-text-primary)] transition-all cursor-pointer"
                    >
                      <option value="autonomous">Autonomous (Automatic execution graph)</option>
                      <option value="guided">Guided (Human step validation required)</option>
                    </select>
                  </div>

                  {/* Latency Specific input */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Engine Simulated Latency Seconds</label>
                    <input 
                      type="number"
                      step="0.1"
                      min="0.1"
                      value={editLatency}
                      onChange={e => setEditLatency(Number(e.target.value))}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-mono text-[var(--color-text-primary)] transition-all"
                    />
                  </div>
                </div>
              </div>

            </div>

            {/* Actions Footer */}
            <div className="p-6 border-t border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/50 flex justify-end gap-3.5">
              <button
                onClick={() => setSelectedRuntimeConfigAgent(null)}
                className="px-4 py-2 hover:bg-[var(--color-bg-secondary)] text-xs font-black uppercase tracking-wider rounded-xl transition-all border border-transparent hover:border-[var(--color-border-dim)] active:scale-95 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] cursor-pointer"
              >
                Cancel Runtime Tuning
              </button>
              <button
                onClick={handleSaveRuntimeConfig}
                className="px-6 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-xl active:scale-95 cursor-pointer"
              >
                Apply Architectural Runtime Directives
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedProfileAgent && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-[1050] overflow-y-auto animate-in fade-in duration-150">
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="p-6 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/50 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[var(--color-accent)]">
                    <Settings2 className="w-4 h-4 text-purple-400" />
                  </span>
                  <h3 className="text-sm font-black uppercase tracking-wider text-[var(--color-text-primary)]">Agent Profile Settings</h3>
                </div>
                <p className="text-[10px] text-[var(--color-text-tertiary)] font-mono mt-1">
                  METADATA & VISIBILITY PREFERENCES &bull; PROFILE ID: {selectedProfileAgent.id}
                </p>
              </div>
              <button 
                onClick={() => setSelectedProfileAgent(null)}
                className="p-2 hover:bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] rounded-full transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content Form */}
            <div className="p-6 space-y-5">
              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Display Name</label>
                <input 
                  type="text"
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-medium text-[var(--color-text-primary)] transition-all"
                  placeholder="e.g. Code Synthesizer Core"
                />
              </div>

              {/* Role */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Professional Specialty Role Domain Description</label>
                <input 
                  type="text"
                  value={editRole}
                  onChange={e => setEditRole(e.target.value)}
                  className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-medium text-[var(--color-text-primary)] transition-all"
                  placeholder="e.g. Component compiler & theme structures"
                />
              </div>

              {/* Workspace Assignment */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Workspace Assignment Domain</label>
                <select
                  value={editWorkspaceAssignment}
                  onChange={e => setEditWorkspaceAssignment(e.target.value as any)}
                  className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-semibold text-[var(--color-text-primary)] transition-all cursor-pointer"
                >
                  <option value="ws-core">Core Intelligence Domain</option>
                  <option value="ws-ops">Operations & Monitoring Context</option>
                  <option value="ws-infra">AI Infrastructure & Tool Execution</option>
                </select>
              </div>

              {/* Visibility and Clearances Modes */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Portal Visibility</label>
                  <select
                    value={editVisibilityMode}
                    onChange={e => setEditVisibilityMode(e.target.value as any)}
                    className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-medium text-[var(--color-text-primary)] transition-all cursor-pointer"
                  >
                    <option value="public">Public Domain Hub</option>
                    <option value="role-scoped">Role Scoped Clearance Level</option>
                    <option value="private">Private Sandbox Isolation</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">UI Highlight Accent Color</label>
                  <select
                    value={editUiAccentColor}
                    onChange={e => setEditUiAccentColor(e.target.value as any)}
                    className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-medium text-[var(--color-text-primary)] transition-all cursor-pointer"
                  >
                    <option value="indigo">Indigo Corporate</option>
                    <option value="amber">Amber Analytics</option>
                    <option value="emerald">Emerald Run State</option>
                    <option value="cyan">Cyan Systems</option>
                    <option value="rose">Rose Strict Audits</option>
                  </select>
                </div>
              </div>

              {/* Specialties / Capabilities */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Specialties tags & skills (comma separated)</label>
                <input 
                  type="text"
                  value={editCapabilitiesText}
                  onChange={e => setEditCapabilitiesText(e.target.value)}
                  className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl px-3 py-2 text-xs outline-none focus:border-[var(--color-accent)] font-medium text-[var(--color-text-primary)] transition-all"
                  placeholder="e.g. Tailwind Styling, Interactive UX, SQLite"
                />
              </div>
            </div>

            {/* Actions Footer */}
            <div className="p-6 border-t border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/50 flex justify-end gap-3.5">
              <button
                onClick={() => setSelectedProfileAgent(null)}
                className="px-4 py-2 hover:bg-[var(--color-bg-secondary)] text-xs font-black uppercase tracking-wider rounded-xl transition-all border border-transparent hover:border-[var(--color-border-dim)] active:scale-95 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] cursor-pointer"
              >
                Discard Edits
              </button>
              <button
                onClick={handleSaveProfileSettings}
                className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-xl active:scale-95 cursor-pointer"
              >
                Save Profile Metadata
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
