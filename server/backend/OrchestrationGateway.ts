import { Request, Response, Router } from "express";
import { executionQueue } from "./PersistentExecutionQueue";
import { database } from "./PostgresPersistence";
import { eventBus } from "./DistributedEventBus";
import { governanceEngine } from "./GovernanceEnforcement";
import { observability } from "./ObservabilityStack";

export interface WorkflowRequest {
  workflowId?: string;
  projectId: string;
  goal: string;
  mode: "Autonomous" | "Collaborative" | "Supervised";
  userId: string;
  options?: Record<string, any>;
}

export class OrchestrationGateway {
  public static router(): Router {
    const router = Router();

    // Submit a new autonomous execution workflow
    router.post("/dispatch", async (req: Request, res: Response) => {
      const startTime = Date.now();
      const { projectId, goal, mode, userId, options } = req.body as WorkflowRequest;

      if (!projectId || !goal || !userId) {
        observability.recordMetrics("orchestration.error", 1, { error: "Missing parameters" });
        return res.status(400).json({ error: "Missing required parameters: projectId, goal, userId" });
      }

      try {
        // 1. Run server-side governance policies and containment checks
        const governanceCheck = await governanceEngine.validateWorkflowSubmission({
          userId,
          projectId,
          goal,
          mode,
          options
        });

        if (!governanceCheck.approved) {
          return res.status(403).json({
            error: "Governance Escalation Triggered",
            reason: governanceCheck.reason,
            vulnerabilities: governanceCheck.violations
          });
        }

        // 2. Persist the workflow master checkpoint
        const workflowId = `wf_${Math.random().toString(36).substr(2, 9)}`;
        await database.createWorkflow({
          id: workflowId,
          projectId,
          userId,
          goal,
          status: "Pending",
          mode,
          currentStep: 0,
          totalSteps: 5,
          logs: JSON.stringify([{ timestamp: new Date().toISOString(), message: "Workflow initialized and approved by Governance Guard." }])
        });

        // 3. Emit distributed orchestration event
        eventBus.publish("orchestration.initialized", {
          workflowId,
          projectId,
          userId,
          goal,
          timestamp: new Date().toISOString()
        });

        // 4. Dispatch root job to persistent execution queue
        await executionQueue.enqueueJob({
          id: `job_${Math.random().toString(36).substr(2, 9)}`,
          workflowId,
          agentId: "PlannerAgent",
          type: "decomposition",
          payload: { goal, mode, options },
          priority: "High",
          status: "Queued"
        });

        const latency = Date.now() - startTime;
        observability.recordMetrics("orchestration.dispatched", 1, { workflowId, latency });

        return res.json({
          success: true,
          workflowId,
          status: "Dispatched",
          message: "Autonomous orchestration started successfully.",
          latencyMs: latency
        });

      } catch (error: any) {
        console.error("[OrchestrationGateway] Error dispatching workflow:", error);
        return res.status(500).json({ error: error.message || "Failed to dispatch workflow." });
      }
    });

    // Get current status of a workflow
    router.get("/status/:workflowId", async (req: Request, res: Response) => {
      const workflowId = req.params.workflowId as string;
      try {
        const workflow = await database.getWorkflow(workflowId);
        if (!workflow) {
          return res.status(404).json({ error: "Workflow not found" });
        }
        return res.json(workflow);
      } catch (error: any) {
        return res.status(500).json({ error: error.message });
      }
    });

    // Control triggers (suspend, resume, cancel)
    router.post("/control/:workflowId", async (req: Request, res: Response) => {
      const workflowId = req.params.workflowId as string;
      const { action } = req.body;

      if (!["suspend", "resume", "abort"].includes(action)) {
        return res.status(400).json({ error: "Invalid control action specified" });
      }

      try {
        const workflow = await database.getWorkflow(workflowId);
        if (!workflow) {
          return res.status(404).json({ error: "Workflow not found" });
        }

        let newStatus = "Running";
        if (action === "suspend") newStatus = "Suspended";
        else if (action === "abort") newStatus = "Aborted";

        await database.updateWorkflowStatus(workflowId, newStatus, `Manual override command: ${action}`);

        eventBus.publish(`orchestration.${action}`, {
          workflowId,
          timestamp: new Date().toISOString()
        });

        return res.json({ success: true, status: newStatus });
      } catch (error: any) {
        return res.status(500).json({ error: error.message });
      }
    });

    return router;
  }
}
