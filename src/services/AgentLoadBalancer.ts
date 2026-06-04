/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AIProviderNode {
  id: string;
  name: string;
  type: 'nvidia' | 'openai' | 'anthropic' | 'local_runner';
  status: 'optimal' | 'saturated' | 'degraded' | 'offline';
  concurrencyLimit: number;
  activeRequestsCount: number;
  gpuLoadPct: number;
}

export class AgentLoadBalancer {
  private static instance: AgentLoadBalancer | null = null;
  private nodes: AIProviderNode[] = [
    { id: 'node-nim-llama', name: 'NVIDIA NIM Llama 3.1 8B', type: 'nvidia', status: 'optimal', concurrencyLimit: 30, activeRequestsCount: 0, gpuLoadPct: 12 },
    { id: 'node-nim-mistral', name: 'NVIDIA NIM Mistral Large 2', type: 'nvidia', status: 'optimal', concurrencyLimit: 15, activeRequestsCount: 0, gpuLoadPct: 18 },
    { id: 'node-local-inference', name: 'EDYA Edge Local Runner', type: 'local_runner', status: 'optimal', concurrencyLimit: 10, activeRequestsCount: 0, gpuLoadPct: 5 }
  ];

  private constructor() {}

  public static getInstance(): AgentLoadBalancer {
    if (!this.instance) {
      this.instance = new AgentLoadBalancer();
    }
    return this.instance;
  }

  /**
   * Evaluates active node capacities and selects the absolute most optimal model endpoint
   */
  public acquireProviderNode(preferredType?: AIProviderNode['type']): AIProviderNode {
    // Exclude offline/saturated nodes and sort by active load ratio
    const candidates = this.nodes
      .filter(n => n.status !== 'offline' && n.status !== 'saturated')
      .filter(n => !preferredType || n.type === preferredType)
      .sort((a, b) => {
        const loadA = a.activeRequestsCount / a.concurrencyLimit;
        const loadB = b.activeRequestsCount / b.concurrencyLimit;
        return loadA - loadB; // lowest loaded first
      });

    if (candidates.length === 0) {
      // Failover fallback to local runner
      const backupNode = this.nodes.find(n => n.id === 'node-local-inference');
      if (backupNode && backupNode.status !== 'offline') {
        console.warn('[AgentLoadBalancer] Optimal providers saturated. Fell back onto Local Inference Agent Engine.');
        return backupNode;
      }
      throw new Error('[AgentLoadBalancer] Fatal: No operational provider endpoints remain in the Load Balancing matrix.');
    }

    const optimalNode = candidates[0];
    optimalNode.activeRequestsCount++;
    this.recalculateGpuMetric(optimalNode);

    return optimalNode;
  }

  /**
   * Resets demand load counters upon operation completions
   */
  public releaseProviderNode(nodeId: string) {
    const target = this.nodes.find(n => n.id === nodeId);
    if (target) {
      target.activeRequestsCount = Math.max(0, target.activeRequestsCount - 1);
      this.recalculateGpuMetric(target);
    }
  }

  private recalculateGpuMetric(node: AIProviderNode) {
    const baseVariance = Math.floor(Math.random() * 5);
    const activityLoad = Math.round((node.activeRequestsCount / node.concurrencyLimit) * 80);
    node.gpuLoadPct = Math.min(100, Math.max(0, activityLoad + baseVariance + 5));

    if (node.gpuLoadPct > 85) {
      node.status = 'saturated';
    } else if (node.gpuLoadPct > 50) {
      node.status = 'degraded';
    } else {
      node.status = 'optimal';
    }
  }

  public getBalancerDashboardStats(): AIProviderNode[] {
    return this.nodes.map(n => ({ ...n }));
  }
}

export const agentLoadBalancer = AgentLoadBalancer.getInstance();
/**
 * Simple decorator/wrapper tool for dynamic agent runtime tasks
 */
export async function executeBalancedAgentTask<T>(
  taskFn: () => Promise<T>,
  preferredType?: AIProviderNode['type']
): Promise<T> {
  const node = agentLoadBalancer.acquireProviderNode(preferredType);
  try {
    return await taskFn();
  } finally {
    agentLoadBalancer.releaseProviderNode(node.id);
  }
}
