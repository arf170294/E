/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SelfHostedNode {
  nodeId: string;
  name: string;
  hardwareSpec: {
    gpus: string[];
    vramTotalGb: number;
    ramTotalGb: number;
    cpuCores: number;
  };
  connectedToCluster: boolean;
  activeModelLoads: string[];
  vramUsageGb: number;
  unloadingPolicy: 'aggressive' | 'lazy' | 'fixed-pin';
}

export interface InferenceQueueJob {
  jobId: string;
  promptLength: number;
  assignedModel: string;
  priority: 'interactive' | 'batch' | 'background';
  timestamp: number;
  status: 'queued' | 'compiling' | 'streaming' | 'completed';
}

export class SelfHostedOrchestrator {
  private static instance: SelfHostedOrchestrator;
  
  private clusterNodes: SelfHostedNode[] = [];
  private activeQueue: InferenceQueueJob[] = [];

  private constructor() {
    this.setupDevClusterNodes();
  }

  static getInstance(): SelfHostedOrchestrator {
    if (!this.instance) {
      this.instance = new SelfHostedOrchestrator();
    }
    return this.instance;
  }

  private setupDevClusterNodes() {
    this.clusterNodes.push({
      nodeId: 'node-local-rtx4090',
      name: 'Local workstation [RTX-4090]',
      hardwareSpec: {
        gpus: ['NVIDIA GeForce RTX 4090 (24GB)'],
        vramTotalGb: 24,
        ramTotalGb: 64,
        cpuCores: 16
      },
      connectedToCluster: true,
      activeModelLoads: ['Llama-3-8B-Q4_K_M', 'Qwen-2.5-Coder-7B-F16'],
      vramUsageGb: 14.8,
      unloadingPolicy: 'lazy'
    });

    this.clusterNodes.push({
      nodeId: 'node-edge-mac-studio',
      name: 'Studio Server [M3 Max]',
      hardwareSpec: {
        gpus: ['Apple Unified Core GPU (128GB)'],
        vramTotalGb: 96, // Shared system VRAM
        ramTotalGb: 128,
        cpuCores: 24
      },
      connectedToCluster: false,
      activeModelLoads: [],
      vramUsageGb: 0.0,
      unloadingPolicy: 'aggressive'
    });

    this.clusterNodes.push({
      nodeId: 'node-isolated-rack-a100',
      name: 'Enterprise Isolated Rack [2x A100]',
      hardwareSpec: {
        gpus: ['NVIDIA A100-SXM4 (80GB)', 'NVIDIA A100-SXM4 (80GB)'],
        vramTotalGb: 160,
        ramTotalGb: 512,
        cpuCores: 64
      },
      connectedToCluster: false,
      activeModelLoads: [],
      vramUsageGb: 0,
      unloadingPolicy: 'fixed-pin'
    });
  }

  getClusterNodes(): SelfHostedNode[] {
    return this.clusterNodes;
  }

  getInferenceQueue(): InferenceQueueJob[] {
    return this.activeQueue;
  }

  triggerClusterNodeToggle(nodeId: string): boolean {
    const node = this.clusterNodes.find(n => n.nodeId === nodeId);
    if (node) {
      node.connectedToCluster = !node.connectedToCluster;
      if (!node.connectedToCluster) {
        node.activeModelLoads = [];
        node.vramUsageGb = 0;
      } else {
        node.vramUsageGb = Math.random() * (node.hardwareSpec.vramTotalGb * 0.7);
        node.activeModelLoads = ['Qwen-2.5-Coder-7B-F16'];
      }
      return true;
    }
    return false;
  }

  addQueueJob(assignedModel: string, length: number): string {
    const id = 'job-' + Math.random().toString(36).substring(4);
    this.activeQueue.unshift({
      jobId: id,
      promptLength: length,
      assignedModel,
      priority: 'interactive',
      timestamp: Date.now(),
      status: 'queued'
    });
    
    // Simulate compilation transition
    setTimeout(() => {
      const j = this.activeQueue.find(job => job.jobId === id);
      if (j) j.status = 'compiling';
    }, 1500);

    return id;
  }
}
