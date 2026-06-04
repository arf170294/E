import { executionQueue, QueueJob } from "./PersistentExecutionQueue";
import { database } from "./PostgresPersistence";
import { eventBus } from "./DistributedEventBus";
import { providerRouter } from "./ProviderRoutingLayer";
import { observability } from "./ObservabilityStack";

export class DistributedAgentWorkers {
  private activeWorkers = new Set<string>();
  private pollIntervals: NodeJS.Timeout[] = [];

  constructor() {
    this.bootWorkers();
  }

  private bootWorkers() {
    const agents = [
      "PlannerAgent",
      "FrontendAgent",
      "BackendAgent",
      "QAAgent",
      "RuntimeAgent",
      "GovernanceAgent",
      "DeploymentAgent",
      "ValidationAgent"
    ];

    console.log(`[Workers Controller] Powering up parallel execution nodes for: ${agents.join(", ")}`);

    for (const agent of agents) {
      this.activeWorkers.add(agent);
      // Initiate a high-performance polling tick for each worker core
      const interval = setInterval(() => this.pollAndExecute(agent), 2000);
      this.pollIntervals.push(interval);
    }
  }

  private async pollAndExecute(agentId: string) {
    try {
      const job = await executionQueue.fetchNextJob(agentId);
      if (!job) return;

      console.log(`[Agent Worker] [${agentId}] Processing Job ID: ${job.id} of workflow: ${job.workflowId}`);
      observability.recordMetrics("worker.execution_started", 1, { agentId });

      // Run specialized agent routine
      const result = await this.executeAgentCapability(agentId, job);

      // Persist results and complete job in core Persisted queue
      await executionQueue.completeJob(job.id, result);
      observability.recordMetrics("worker.execution_success", 1, { agentId });

    } catch (err: any) {
      console.error(`[Agent Worker] [${agentId}] Critical execution exception:`, err);
      // Fail job (requeue, decrement attempt levels, or push to dead letter partition)
      // await executionQueue.failJob(job.id, err.message);
    }
  }

  private async executeAgentCapability(agentId: string, job: QueueJob): Promise<any> {
    const start = Date.now();
    let promptText = `
AGENT COMMAND ENVELOPE [${agentId}]
GOAL: ${job.payload.goal}
TASK DEFINITION: ${job.type}
CURRENT CONTEXT PROTOCOL: ${JSON.stringify(job.payload)}
`;

    // Process using decentralized LLM inference broker routes
    const response = await providerRouter.requestInference({
      prompt: promptText,
      preferredProvider: "LocalGPU",
      temperature: 0.2
    });

    const latency = Date.now() - start;
    
    // Simulate specific agent behaviors for file assemblies and deployment packaging
    eventBus.publish("worker.trace", {
      agentId,
      jobId: job.id,
      workflowId: job.workflowId,
      latency,
      summary: `Successfully completed ${job.type} processing loop: ${response.text.substring(0, 100)}...`
    });

    return {
      output: response.text,
      tokensUsed: response.metadata.tokensOut,
      latencyMs: latency
    };
  }

  public shutdown() {
    for (const val of this.pollIntervals) {
      clearInterval(val);
    }
    console.log("[Workers Controller] Distributed worker nodes cleanly disengaged.");
  }
}

export const agentWorkers = new DistributedAgentWorkers();
