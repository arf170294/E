/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DynamicInfrastructureRegistry, DynamicEcosystemComponent } from '../infrastructure-registry/dynamicRegistry';
import { ModelRegistry, AIModelProfile } from '../model-management/modelRegistry';
import { FrameworkRegistry, AIActionFramework } from '../frameworks/frameworkRegistry';
import { CapabilityResolver } from '../capability-registration/capabilityResolver';
import { SelfHostedOrchestrator } from '../self-hosted/selfHostedOrchestrator';
import { VectorMemoryManager } from '../vector-memory/vectorMemoryManager';

export class EcosystemOrchestrator {
  private static instance: EcosystemOrchestrator;
  private registry = DynamicInfrastructureRegistry.getInstance();
  private modelReg = ModelRegistry.getInstance();
  private frameworkReg = FrameworkRegistry.getInstance();
  private selfHostedReg = SelfHostedOrchestrator.getInstance();
  private vectorReg = VectorMemoryManager.getInstance();
  private capResolver = CapabilityResolver.getInstance();

  private constructor() {}

  static getInstance(): EcosystemOrchestrator {
    if (!EcosystemOrchestrator.instance) {
      EcosystemOrchestrator.instance = new EcosystemOrchestrator();
    }
    return EcosystemOrchestrator.instance;
  }

  /**
   * Register a new custom model dynamically (Part 2, Part 6)
   */
  /**
   * Register a new custom model dynamically (Part 2, Part 6)
   */
  registerCustomModel(param: {
    name: string;
    engineType: string;
    sizeParams: string;
    quantGrade: string;
    tags: string[];
    maxCtx: number;
    url: string;
    provider?: string;
    tokenizer?: string;
    gpuRequirements?: string;
    orchestrationRole?: string;
    routingPriority?: number;
    fallbackPriority?: number;
    hostingMode?: string;
    authConfig?: string;
  }): boolean {
    const id = `custom-model-${Math.random().toString(36).substring(4)}`;
    const systemCaps = this.capResolver.resolveUserTagsToSystemCapabilities(param.tags);

    // Register inside dynamic ecosystem layer
    this.registry.registerComponent({
      id,
      name: param.name,
      type: 'model',
      sourceProvider: param.engineType,
      status: 'active',
      capabilities: systemCaps,
      compatibilityMetadata: {
        size: param.sizeParams,
        quantization: param.quantGrade,
        url: param.url,
        maxCtx: param.maxCtx,
        provider: param.provider || 'custom-provider',
        tokenizer: param.tokenizer || 'standard',
        gpuRequirements: param.gpuRequirements || 'none',
        orchestrationRole: param.orchestrationRole || 'Primary Generator',
        routingPriority: param.routingPriority || 1,
        fallbackPriority: param.fallbackPriority || 2,
        hostingMode: param.hostingMode || 'local',
        authConfig: param.authConfig ? '********' : ''
      },
      registeredTimestamp: Date.now()
    });

    // Also push into stable model registry for list display bindings
    const models = this.modelReg.getModels();
    models.push({
      id,
      name: `${param.name} (${param.engineType})`,
      category: systemCaps.includes('reasoning') ? 'reasoning' : 'coding',
      sizeParameters: param.sizeParams,
      quantization: param.quantGrade as any,
      downloaded: true,
      downloadProgressPercent: 100,
      hostingType: 'self-hosted',
      supportedRuntimes: [param.engineType],
      maxContextWindow: param.maxCtx
    });

    return true;
  }

  /**
   * Register a new dynamic framework (Part 3)
   */
  registerCustomFramework(param: {
    name: string;
    type: string;
    features: string[];
    protocol?: string;
    bindings?: string;
    executionMode?: string;
    adapters?: string;
    metaJson?: string;
    compatibilityInfo?: string;
    capabilities?: string[];
  }): boolean {
    const id = `custom-fw-${Math.random().toString(36).substring(4)}`;
    const systemCaps = this.capResolver.resolveUserTagsToSystemCapabilities(param.capabilities || ['reasoning']);
    
    this.registry.registerComponent({
      id,
      name: param.name,
      type: 'framework',
      sourceProvider: 'user-added',
      status: 'active',
      capabilities: systemCaps,
      compatibilityMetadata: { 
        type: param.type, 
        features: param.features,
        protocol: param.protocol || 'gRPC',
        bindings: param.bindings || 'all',
        executionMode: param.executionMode || 'parallel',
        adapters: param.adapters || 'standard-agent',
        metaJson: param.metaJson || '',
        compatibilityInfo: param.compatibilityInfo || 'general',
      },
      registeredTimestamp: Date.now()
    });

    // Mirror on framework registry
    const list = this.frameworkReg.getFrameworks();
    list.push({
      id,
      name: param.name,
      type: param.type as any,
      status: 'active',
      supportedModels: ['Meta Llama-3-70B'],
      maxAgentConcurrency: 8,
      features: param.features
    });

    return true;
  }

  /**
   * Register a new dynamic runtime service / vector DB (Part 4)
   */
  registerCustomService(param: {
    name: string;
    serviceProvider: string; // e.g. "Qdrant", "Chroma", "Infinity-Reranker"
    endpoint: string;
    capabilities: string[];
    indexSize: number;
    serviceType?: string;
    authConfig?: string;
    orchestrationRole?: string;
    persistenceMode?: string;
    healthCheckPath?: string;
    vectorDims?: string;
    memoryPattern?: string;
    orchestrationBindings?: string;
  }): boolean {
    const id = `custom-svc-${Math.random().toString(36).substring(4)}`;
    const systemCaps = this.capResolver.resolveUserTagsToSystemCapabilities(param.capabilities);

    this.registry.registerComponent({
      id,
      name: param.name,
      type: 'service',
      sourceProvider: param.serviceProvider,
      status: 'active',
      capabilities: systemCaps,
      compatibilityMetadata: { 
        endpoint: param.endpoint, 
        size: param.indexSize,
        serviceType: param.serviceType || 'custom',
        authConfig: param.authConfig ? '********' : '',
        orchestrationRole: param.orchestrationRole || 'Store Node',
        persistenceMode: param.persistenceMode || 'volatile',
        healthCheckPath: param.healthCheckPath || '/health',
        vectorDims: param.vectorDims || '1536 (Cosine)',
        memoryPattern: param.memoryPattern || 'last-in-first-out',
        orchestrationBindings: param.orchestrationBindings || 'direct-io'
      },
      registeredTimestamp: Date.now()
    });

    // Mirror in Vector Manager for display list persistence
    const stores = this.vectorReg.getStores();
    stores.push({
      id,
      name: `${param.name} [Dynamic Node]`,
      type: 'qdrant',
      deployment: 'local',
      status: 'active',
      embeddingModel: 'Dynamic Embeddings Model',
      activeDocuments: param.indexSize,
      avgInferenceQueryMs: 12
    });

    return true;
  }

  /**
   * Register a self-hosted physical server dynamically (Part 5)
   */
  registerCustomServer(param: {
    name: string;
    hostIp: string;
    gpuModel: string;
    vramTotal: number;
    ramTotal: number;
    cpuCores: number;
    unloadPolicy: string;
    nodeType?: string;
    authCredentials?: string;
    orchestrationPermissions?: string;
    queueParticipation?: string;
    workerLimits?: number;
    memoryProfile?: string;
    isolationMode?: string;
    runtimeRole?: string;
  }): boolean {
    const id = `custom-srv-${Math.random().toString(36).substring(4)}`;

    this.registry.registerComponent({
      id,
      name: param.name,
      type: 'server',
      sourceProvider: param.hostIp,
      status: 'active',
      capabilities: ['local-offline-support', 'low-latency-inference'],
      compatibilityMetadata: { 
        gpu: param.gpuModel, 
        vram: param.vramTotal, 
        cpu: param.cpuCores,
        nodeType: param.nodeType || 'GPU Node',
        authCredentials: param.authCredentials ? '********' : '',
        orchestrationPermissions: param.orchestrationPermissions || 'none',
        queueParticipation: param.queueParticipation || 'general',
        workerLimits: param.workerLimits || 4,
        memoryProfile: param.memoryProfile || 'standard',
        isolationMode: param.isolationMode || 'sandbox',
        runtimeRole: param.runtimeRole || 'worker'
      },
      registeredTimestamp: Date.now()
    });

    // Directly bind physical compute inside self-hosted scheduler orchestrator
    const clusterNodes = this.selfHostedReg.getClusterNodes();
    clusterNodes.push({
      nodeId: id,
      name: `${param.name} (${param.hostIp})`,
      hardwareSpec: {
        gpus: [param.gpuModel],
        vramTotalGb: param.vramTotal,
        ramTotalGb: param.ramTotal,
        cpuCores: param.cpuCores
      },
      connectedToCluster: true,
      activeModelLoads: [],
      vramUsageGb: 0,
      unloadingPolicy: param.unloadPolicy as any
    });

    return true;
  }
}
