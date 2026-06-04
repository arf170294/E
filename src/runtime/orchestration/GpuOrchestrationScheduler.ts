// EDYA Distributed Clusters - VRAM-Aware GPU Orchestration Scheduler
import { GPUExecutionNode, GPUExecutionRouter, RegisteredArtifact, LocalModelRegistry } from '../model-routing/distributedTopology';
import { CanonicalModelRegistry } from '../model-routing/CanonicalModelRegistry';

export interface WorkloadTaskDescriptor {
  id: string;
  agentId: string;
  modelId: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  assignedNodeId?: string;
  scheduleState: 'pending' | 'scheduled' | 'running' | 'completed' | 'queued';
}

export class GpuOrchestrationScheduler {
  private static instance: GpuOrchestrationScheduler;
  private pendingQueue: WorkloadTaskDescriptor[] = [];
  private listeners: (() => void)[] = [];

  private constructor() {
    this.bootstrapQueue();
  }

  static getInstance(): GpuOrchestrationScheduler {
    if (!GpuOrchestrationScheduler.instance) {
      GpuOrchestrationScheduler.instance = new GpuOrchestrationScheduler();
    }
    return GpuOrchestrationScheduler.instance;
  }

  onChange(listener: () => void) {
    this.listeners.push(listener);
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  private bootstrapQueue() {
    this.pendingQueue = [
      {
        id: 'task-vram-01',
        agentId: 'DeveloperAgent',
        modelId: 'deepseek-coder-33b-instruct',
        priority: 'high',
        timestamp: new Date().toISOString(),
        assignedNodeId: 'gpu-dgx-01',
        scheduleState: 'running'
      },
      {
        id: 'task-vram-02',
        agentId: 'ValidationAgent',
        modelId: 'mistral-7b-quantized.gguf',
        priority: 'medium',
        timestamp: new Date().toISOString(),
        assignedNodeId: 'gpu-rtx-4090',
        scheduleState: 'scheduled'
      }
    ];
  }

  getQueue(): WorkloadTaskDescriptor[] {
    return this.pendingQueue;
  }

  /**
   * Schedules a workload across available GPU execution nodes, using VRAM and locality indicators.
   */
  scheduleInferenceTask(agentId: string, modelId: string, priority: 'low' | 'medium' | 'high' | 'critical'): WorkloadTaskDescriptor {
    const task: WorkloadTaskDescriptor = {
      id: `task-${Math.random().toString(36).substr(2, 9)}`,
      agentId,
      modelId,
      priority,
      timestamp: new Date().toISOString(),
      scheduleState: 'pending'
    };

    this.pendingQueue.push(task);
    this.executeScheduleCycle();
    this.notify();
    return task;
  }

  /**
   * Assigns tasks in the workspace queue based on hardware headroom and priority classes.
   */
  public executeScheduleCycle() {
    const unscheduled = this.pendingQueue.filter(t => t.scheduleState === 'pending');
    if (unscheduled.length === 0) return;

    // Sort: critical first, then high, medium, low
    const priorityWeights = { critical: 4, high: 3, medium: 2, low: 1 };
    unscheduled.sort((a, b) => priorityWeights[b.priority] - priorityWeights[a.priority]);

    const router = GPUExecutionRouter.getInstance();
    const modelRegistry = CanonicalModelRegistry.getInstance();

    unscheduled.forEach(task => {
      const modelMeta = modelRegistry.getModelById(task.modelId);
      const vramRequired = modelMeta ? modelMeta.vramRequiredGb : 0;

      // Find all online/non-draining nodes that have sufficient VRAM headroom
      const nodes = router.getExecutionNodes().filter(n => n.status !== 'Draining');
      
      // Node selection strategy: Sort by available VRAM headroom and proximity (preferring less loaded nodes)
      const compatibleNodes = nodes.filter(n => (n.vramTotalGb - n.vramUsedGb) >= vramRequired);

      if (compatibleNodes.length > 0) {
        // Pick the node with the least active workloads to preserve headroom balance
        compatibleNodes.sort((a, b) => a.activeWorkloads - b.activeWorkloads);
        const bestNode = compatibleNodes[0];

        // Mutate stats of physical nodes
        router.mutateGPUStats(bestNode.id, {
          vramUsedGb: Math.min(bestNode.vramTotalGb, bestNode.vramUsedGb + vramRequired),
          activeWorkloads: bestNode.activeWorkloads + 1,
          status: bestNode.activeWorkloads + 1 > bestNode.maxConcurrency * 0.8 ? 'High_Load' : 'Executing'
        });

        task.assignedNodeId = bestNode.id;
        task.scheduleState = 'scheduled';

        // Simulate fast transition to running state
        setTimeout(() => {
          task.scheduleState = 'running';
          this.notify();
        }, 1000);
      } else {
        // Queue if resources have hit constraints
        task.scheduleState = 'queued';
      }
    });

    this.notify();
  }

  /**
   * Cleans up tasks that have completed edge execution, freeing allocated resources.
   */
  completeTask(taskId: string) {
    const task = this.pendingQueue.find(t => t.id === taskId);
    if (task && (task.scheduleState === 'running' || task.scheduleState === 'scheduled')) {
      task.scheduleState = 'completed';

      if (task.assignedNodeId) {
        const router = GPUExecutionRouter.getInstance();
        const node = router.getExecutionNodes().find(n => n.id === task.assignedNodeId);
        const modelMeta = CanonicalModelRegistry.getInstance().getModelById(task.modelId);
        const vramRequired = modelMeta ? modelMeta.vramRequiredGb : 0;

        if (node) {
          router.mutateGPUStats(node.id, {
            vramUsedGb: Math.max(0, node.vramUsedGb - vramRequired),
            activeWorkloads: Math.max(0, node.activeWorkloads - 1),
            status: node.activeWorkloads - 1 === 0 ? 'Idle' : 'Executing'
          });
        }
      }

      this.executeScheduleCycle();
      this.notify();
    }
  }
}
