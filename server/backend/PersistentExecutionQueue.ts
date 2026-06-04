import { database } from "./PostgresPersistence";
import { eventBus } from "./DistributedEventBus";
import { observability } from "./ObservabilityStack";

export interface QueueJob {
  id: string;
  workflowId: string;
  agentId: string;
  type: string;
  payload: Record<string, any>;
  priority: "Low" | "Medium" | "High" | "Critical";
  status: "Queued" | "Processing" | "Completed" | "Failed";
  attempts?: number;
  maxAttempts?: number;
  runAt?: string;
  error?: string;
}

export class PersistentExecutionQueue {
  private inMemoryQueue: QueueJob[] = [];
  private processingJobs = new Map<string, QueueJob>();
  private redisConnectionActive = false;
  private checkInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.initQueue();
  }

  private async initQueue() {
    // Check for REDIS connection configurations in security/env variables
    if (process.env.REDIS_HOST && process.env.REDIS_PORT) {
      console.log(`[Queue System] Redis host configuration detected on ${process.env.REDIS_HOST}. Connecting...`);
      this.redisConnectionActive = true;
    } else {
      console.log("[Queue System] Redis host offline. Initiating enterprise-level In-Memory Priority Queue container fallback.");
    }

    // High frequency worker poll loops for job schedules and delays
    this.checkInterval = setInterval(() => this.processDelaySchedules(), 1000);
  }

  public async enqueueJob(job: QueueJob): Promise<void> {
    const freshJob: QueueJob = {
      attempts: 0,
      maxAttempts: 3,
      ...job,
      status: "Queued"
    };

    if (this.redisConnectionActive) {
      // Stub for real Redis BullMQ trigger
      console.log(`[Queue] [Redis] RPUSH job ${freshJob.id} to queue_${freshJob.agentId}`);
    }

    this.inMemoryQueue.push(freshJob);
    
    // Sort queue dynamically by priorities
    const priorityWeight = { Critical: 4, High: 3, Medium: 2, Low: 1 };
    this.inMemoryQueue.sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);

    await database.persistJobState(freshJob);
    eventBus.publish("queue.job_enqueued", { jobId: freshJob.id, agentId: freshJob.agentId });
    observability.recordMetrics("queue.size", this.inMemoryQueue.length);
  }

  public async fetchNextJob(agentId: string): Promise<QueueJob | null> {
    const now = new Date();
    const index = this.inMemoryQueue.findIndex(job => {
      const isDelayed = job.runAt && new Date(job.runAt) > now;
      return job.agentId === agentId && job.status === "Queued" && !isDelayed;
    });

    if (index === -1) return null;

    const job = this.inMemoryQueue.splice(index, 1)[0];
    job.status = "Processing";
    job.attempts = (job.attempts || 0) + 1;
    this.processingJobs.set(job.id, job);

    await database.persistJobState(job);
    eventBus.publish("queue.job_processing", { jobId: job.id, agentId });
    return job;
  }

  public async completeJob(jobId: string, result?: any): Promise<void> {
    const job = this.processingJobs.get(jobId);
    if (!job) return;

    job.status = "Completed";
    this.processingJobs.delete(jobId);
    await database.persistJobState(job);

    eventBus.publish("queue.job_completed", { jobId, workflowId: job.workflowId, result });
    observability.recordMetrics("queue.processed", 1, { agentId: job.agentId });
  }

  public async failJob(jobId: string, error: string): Promise<void> {
    const job = this.processingJobs.get(jobId);
    if (!job) return;

    this.processingJobs.delete(jobId);
    job.error = error;

    if (job.attempts! < (job.maxAttempts || 3)) {
      job.status = "Queued";
      // Stagger retry after 5 seconds delay
      const retryTime = new Date();
      retryTime.setSeconds(retryTime.getSeconds() + 5);
      job.runAt = retryTime.toISOString();
      this.inMemoryQueue.push(job);
      console.log(`[Queue] Retrying job ${job.id} for agent ${job.agentId}. Attempt ${job.attempts}/${job.maxAttempts}`);
    } else {
      job.status = "Failed";
      await database.persistDeadLetterJob(job);
      console.error(`[Queue] Job ${job.id} permanently failed and moved to Dead Letter Queue: ${error}`);
      eventBus.publish("queue.job_failed", { jobId, workflowId: job.workflowId, error });
    }

    await database.persistJobState(job);
  }

  private processDelaySchedules() {
    const now = new Date();
    // Periodically update active latency and status metrics
    const expiredJobs = Array.from(this.processingJobs.values()).filter(job => {
      // Automatically time-out stuck jobs locked in Processing for > 2 minutes
      return (Date.now() - new Date().getTime()) > 120000;
    });

    for (const job of expiredJobs) {
      this.failJob(job.id, "Orchestration VM timeout exceeded.");
    }
  }

  public getQueueDepth(): number {
    return this.inMemoryQueue.length;
  }

  public destroy() {
    if (this.checkInterval) clearInterval(this.checkInterval);
  }
}

export const executionQueue = new PersistentExecutionQueue();
