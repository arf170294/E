import { 
  AutonomousWorkflowState, DecomposedTask, TraceEvent, SystemModeState, CollaboratorAgent, AgentBudget 
} from './types';
import { taskDecompositionEngine } from './TaskDecompositionEngine';
import { persistentTaskQueue } from './PersistentTaskQueue';
import { executionMemoryManager } from './ExecutionMemoryManager';
import { agentCollaborationProtocol } from './AgentCollaborationProtocol';
import { agentToolExecutionLayer } from './AgentToolExecutionLayer';
import { executionValidationEngine } from './ExecutionValidationEngine';
import { autonomousGovernanceManager } from './AutonomousGovernanceManager';
import { runtimeDispatchManager } from './RuntimeDispatchManager';
import { longRunningWorkflowEngine } from './LongRunningWorkflowEngine';
import { realtimeExecutionStream } from './RealtimeExecutionStream';

// Stability & Governance Imports
import { recursiveExecutionGuard } from './RecursiveExecutionGuard';
import { interAgentValidationLayer } from './InterAgentValidationLayer';
import { contextIntegrityManager } from './ContextIntegrityManager';
import { priorityExecutionScheduler } from './PriorityExecutionScheduler';
import { economicExecutionOptimizer } from './EconomicExecutionOptimizer';
import { dryRunOrchestrationSimulator } from './DryRunOrchestrationSimulator';
import { agentPerformanceReputationEngine } from './AgentPerformanceReputationEngine';
import { knowledgeGraphMemory } from './KnowledgeGraphMemory';
import { autonomousContainmentSystem } from './AutonomousContainmentSystem';
import { executionTrustScoringEngine } from './ExecutionTrustScoringEngine';
import { executionSnapshotManager } from './ExecutionSnapshotManager';
import { humanApprovalOrchestrator } from './HumanApprovalOrchestrator';

export class AutonomousExecutionOrchestrator {
  private static instance: AutonomousExecutionOrchestrator;
  private state: AutonomousWorkflowState | null = null;
  private agents: CollaboratorAgent[] = [];
  private activeLoopInterval: any = null;
  private isProcessing: boolean = false;

  private constructor() {
    this.initialiseAgents();
  }

  static getInstance(): AutonomousExecutionOrchestrator {
    if (!AutonomousExecutionOrchestrator.instance) {
      AutonomousExecutionOrchestrator.instance = new AutonomousExecutionOrchestrator();
    }
    return AutonomousExecutionOrchestrator.instance;
  }

  private initialiseAgents() {
    this.agents = [
      {
        id: 'PlannerWorker',
        name: 'Architect & Planner Enclave',
        role: 'Planner',
        modelPreference: 'meta/llama-3.1-70b-instruct',
        autonomyLevel: 0.9,
        activeTasks: [],
        status: 'idle'
      },
      {
        id: 'BackendWorker',
        name: 'Logic & Server Synthesis Worker',
        role: 'Backend',
        modelPreference: 'meta/llama-3.1-70b-instruct',
        autonomyLevel: 0.85,
        activeTasks: [],
        status: 'idle'
      },
      {
        id: 'FrontendWorker',
        name: 'Interactive UI Layout Builder',
        role: 'Frontend',
        modelPreference: 'meta/llama-3.1-70b-instruct',
        autonomyLevel: 0.8,
        activeTasks: [],
        status: 'idle'
      },
      {
        id: 'QAWorker',
        name: 'AST Compiler & Audit Scanner',
        role: 'QA_Auditor',
        modelPreference: 'meta/llama-3.1-70b-instruct',
        autonomyLevel: 0.95,
        activeTasks: [],
        status: 'idle'
      },
      {
        id: 'GovernanceWorker',
        name: 'Financial Quota & Safeguards Officer',
        role: 'Governance_Officer',
        modelPreference: 'meta/llama-3.1-70b-instruct',
        autonomyLevel: 1.0,
        activeTasks: [],
        status: 'idle'
      }
    ];
  }

  getAgents(): CollaboratorAgent[] {
    return this.agents;
  }

  getState(): AutonomousWorkflowState | null {
    if (!this.state) return null;
    return {
      ...this.state,
      tasks: persistentTaskQueue.getTasks(),
      budget: autonomousGovernanceManager.getBudget(),
      events: realtimeExecutionStream.getEventHistory()
    };
  }

  /**
   * Initializes a brand-new autonomous system loop with goal decomposition.
   */
  async startAutonomousGoal(goalMarkdown: string, mode: SystemModeState = 'Autonomous'): Promise<AutonomousWorkflowState> {
    console.log(`[Orchestrator] Launching new goal: "${goalMarkdown}" (${mode} mode)`);
    
    const goalId = `goal-${Math.round(Math.random() * 900000 + 100000)}`;
    realtimeExecutionStream.clearHistory();
    persistentTaskQueue.clearQueue();
    executionMemoryManager.clear();
    agentCollaborationProtocol.clearHistory();
    executionValidationEngine.resetLoopCounts();
    recursiveExecutionGuard.reset();

    realtimeExecutionStream.broadcastEvent(
      'OrchestratorCore',
      'lifecycle',
      `Initializing Autonomous Execution Stream for overarching Goal [${goalId}] with Governed Level: ${mode}`,
      { goalId, mode }
    );

    // 1. Decompose overarching milestones into dependent tasks
    realtimeExecutionStream.broadcastEvent('OrchestratorCore', 'lifecycle', "Invoking TaskDecompositionEngine to compile sequence dependencies DAG...");
    const rawTasks = await taskDecompositionEngine.decompose(goalId, goalMarkdown);
    
    // 2. Schedule dynamically using intelligent prioritization & sorting
    const tasks = priorityExecutionScheduler.schedule(rawTasks);
    persistentTaskQueue.setTasks(tasks);

    // 3. Perform pre-flight dry-run simulation
    realtimeExecutionStream.broadcastEvent('OrchestratorCore', 'lifecycle', "Launching DryRunOrchestrationSimulator to scan loop limits & guess budgets...");
    const simulation = await dryRunOrchestrationSimulator.simulate(tasks);
    
    realtimeExecutionStream.broadcastEvent(
      'OrchestratorCore',
      'governance',
      `SIMULATOR: Predicted cost: $${simulation.totalEstimatedCostDol.toFixed(3)}, average failure rate: ${simulation.averageFailureRatePercent}%, max GPU load: ${simulation.predictedGpuUtilization}%`,
      { simulation }
    );

    // 4. Capture memory and state snapshot in ExecutionSnapshotManager
    executionSnapshotManager.takeSnapshot(
      `Goal Initialized: ${goalId}`,
      null,
      tasks,
      {},
      mode,
      0,
      false
    );

    // 5. Build Knowledge Graph Topology
    tasks.forEach(task => {
      knowledgeGraphMemory.addNode({ id: task.id, label: task.title, type: 'taskId' });
      knowledgeGraphMemory.addEdge({ source: task.associatedAgentId, target: task.id, relation: 'produces' });
      task.dependencies.forEach(dep => {
        knowledgeGraphMemory.addNode({ id: dep, label: `Parent Task ${dep}`, type: 'dependency' });
        knowledgeGraphMemory.addEdge({ source: task.id, target: dep, relation: 'depends_on' });
      });
    });

    realtimeExecutionStream.broadcastEvent(
      'OrchestratorCore',
      'lifecycle',
      `Dependencies compiled & prioritized. Enqueued ${tasks.length} modular tasks. Checkpoint and Knowledge Relations registered.`,
      { tasksCount: tasks.length }
    );

    longRunningWorkflowEngine.captureCheckpoint("Initial Decomposition Baseline");

    this.state = {
      goalId,
      goalMarkdown,
      tasks,
      activeAgent: null,
      mode,
      events: [],
      startedAt: new Date().toISOString(),
      budget: autonomousGovernanceManager.getBudget()
    };

    // Trigger asynchronous execution ticks immediately
    this.startLoopTicks();

    return this.state;
  }

  private startLoopTicks() {
    if (this.activeLoopInterval) {
      clearInterval(this.activeLoopInterval);
    }

    this.activeLoopInterval = setInterval(async () => {
      if (this.isProcessing) return;
      await this.executeTick();
    }, 1500);
  }

  private stopLoopTicks() {
    if (this.activeLoopInterval) {
      clearInterval(this.activeLoopInterval);
      this.activeLoopInterval = null;
    }
  }

  /**
   * Evaluates the active queue and triggers the next runnable task.
   */
  async executeTick() {
    this.isProcessing = true;
    try {
      if (!this.state) {
        this.stopLoopTicks();
        this.isProcessing = false;
        return;
      }

      // 1. Check if the containment system is active or locked
      if (autonomousContainmentSystem.isSystemLocked()) {
        realtimeExecutionStream.broadcastEvent('GovernanceWorker', 'error', "CONTAINMENT LOCK ACTIVE: Entire multi-agent execution pipeline is frozen to protect surrounding node servers.");
        this.stopLoopTicks();
        this.isProcessing = false;
        return;
      }

      // Check for next runnable task in the queue DAG
      const nextTask = persistentTaskQueue.acquireNextRunnable();
      if (!nextTask) {
        // Evaluate if entire queue represents complete success or locks
        const allCompleted = persistentTaskQueue.getTasks().every(t => t.status === 'completed');
        if (allCompleted) {
          realtimeExecutionStream.broadcastEvent(
            'OrchestratorCore',
            'success',
            "SUCCESS: All pipeline tasks finished. Entire goal successfully synthesized and audited. Loop closed.",
            { totalTasks: persistentTaskQueue.getTasks().length }
          );
          this.state.completedAt = new Date().toISOString();
          this.stopLoopTicks();
        }
        this.isProcessing = false;
        return;
      }

      // 2. Guard against quarantined workers
      if (autonomousContainmentSystem.isAgentQuarantined(nextTask.associatedAgentId)) {
        realtimeExecutionStream.broadcastEvent('GovernanceWorker', 'error', `AGENT BLOCKED: Agent associated with task ${nextTask.id} (${nextTask.associatedAgentId}) is isolated under Quarantine Zone.`);
        this.isProcessing = false;
        return;
      }

      // Resolve preferred worker
      const worker = this.agents.find(a => a.id === nextTask.associatedAgentId) || this.agents[0];
      this.state.activeAgent = worker.id;
      worker.status = 'thinking';

      // 3. Recursive Loop protection & runaway mitigation
      const loopGuard = recursiveExecutionGuard.evaluateTaskStep(nextTask, JSON.stringify(nextTask.payload));
      if (loopGuard.runawayDetected) {
        realtimeExecutionStream.broadcastEvent('SecurityWorker', 'error', `RUNAWAY DETECTED: Runaway sequence match! ${loopGuard.reason}. Isolating adjacent workflows.`);
        autonomousContainmentSystem.evaluateExecutionThreat(nextTask, "sudo recursive cycle repetition block");
        persistentTaskQueue.updateTaskStatus(nextTask.id, 'failed', loopGuard.reason);
        worker.status = 'idle';
        this.isProcessing = false;
        return;
      }

      // 4. Memory & Context Integrity Checks
      const contextCheck = contextIntegrityManager.evaluateAndStore(executionMemoryManager.getAll());
      if (!contextCheck.clean) {
        realtimeExecutionStream.broadcastEvent('SecurityWorker', 'error', `CONTEXT HAZARD: Prompt residue detected. Integrity Score: ${contextCheck.score}/100`);
      }

      // 5. Calculate Real-time Trust Scoring
      const trustReport = executionTrustScoringEngine.evaluateTrust(nextTask);
      realtimeExecutionStream.broadcastEvent('GovernanceWorker', 'governance', `TRUST AUDIT: Task confidence evaluation: [${trustReport.safetyLevel}] | score: ${trustReport.compositeScore}/100`);

      // 6. Economic route optimization
      const optimizedRoute = economicExecutionOptimizer.proposeOptimalRoute(nextTask);
      realtimeExecutionStream.broadcastEvent('GovernanceWorker', 'lifecycle', `ECONOMIC OPTIMISER: Preferred inference: ${optimizedRoute.model} via ${optimizedRoute.provider}`);

      // 7. Human-In-The-Loop Approval Gates for dangerous/critical operations
      const needsApproval = nextTask.priority === 'critical' || 
                           nextTask.title.toLowerCase().includes('migration') || 
                           nextTask.title.toLowerCase().includes('deletion');

      if (needsApproval) {
        const approvals = humanApprovalOrchestrator.getAllApprovals();
        const existingAppr = approvals.find(a => a.taskId === nextTask.id);

        if (!existingAppr) {
          humanApprovalOrchestrator.createApprovalRequest(
            nextTask.id,
            nextTask.title,
            `Executing dangerous operation: ${nextTask.payload?.instruction || nextTask.title}`,
            nextTask.title.toLowerCase().includes('migration') ? 'database_migration' : 'deployment',
            nextTask.priority === 'critical' ? 88 : 65
          );
          
          persistentTaskQueue.updateTaskStatus(nextTask.id, 'governance_hold');
          realtimeExecutionStream.broadcastEvent('GovernanceWorker', 'governance', `HUMAN OVERRIDE MANDATE: Task "${nextTask.title}" holds dangerous parameters. Enqueued for administrator approval.`);
          worker.status = 'idle';
          this.isProcessing = false;
          return;
        }

        if (existingAppr.status === 'pending') {
          persistentTaskQueue.updateTaskStatus(nextTask.id, 'governance_hold');
          realtimeExecutionStream.broadcastEvent('GovernanceWorker', 'governance', `HUMAN OVERRIDE PENDING: Task "${nextTask.title}" is currently pending manager approval.`);
          worker.status = 'idle';
          this.isProcessing = false;
          return;
        } else if (existingAppr.status === 'rejected') {
          persistentTaskQueue.updateTaskStatus(nextTask.id, 'failed', "Execution request turned down by management review.");
          realtimeExecutionStream.broadcastEvent('GovernanceWorker', 'error', `DECISION: Task "${nextTask.title}" was REJECTED by operator: ${existingAppr.decidedBy}`);
          worker.status = 'idle';
          this.isProcessing = false;
          return;
        }
      }

      // 8. Governance bounds checking
      const govCheck = autonomousGovernanceManager.authorizedToExecute(nextTask);
      if (!govCheck.permitted) {
        persistentTaskQueue.updateTaskStatus(nextTask.id, 'governance_hold');
        realtimeExecutionStream.broadcastEvent(
          'GovernanceWorker',
          'governance',
          `BUDGET WARN: Suspending task [${nextTask.title}] - Block reason: ${govCheck.reason}`
        );
        worker.status = 'idle';
        this.isProcessing = false;
        return;
      }

      // 9. Loop prevention & Payload audits
      const safetyCheck = executionValidationEngine.auditPayload(nextTask.payload);
      if (!safetyCheck.isSafe) {
        persistentTaskQueue.updateTaskStatus(nextTask.id, 'failed', safetyCheck.blockReason);
        realtimeExecutionStream.broadcastEvent(
          'SecurityWorker',
          'error',
          `COMPLIANCE REFUSAL: Task [${nextTask.title}] blocked by Security Guardian. Reason: ${safetyCheck.blockReason}`
        );
        worker.status = 'idle';
        this.isProcessing = false;
        return;
      }

      // Resolve dispatch guidelines and targets
      const optimalModel = runtimeDispatchManager.resolveOptimalModel(nextTask);
      nextTask.assignedModel = optimalModel;
      persistentTaskQueue.updateTaskStatus(nextTask.id, 'processing');

      realtimeExecutionStream.broadcastEvent(
        worker.id,
        'lifecycle',
        `Agent [${worker.name}] acquired task locking: "${nextTask.title}" using ${optimalModel}`,
        { taskId: nextTask.id, priority: nextTask.priority }
      );

      // Simulate execution steps sequentially based on task type
      await this.processTaskExecution(worker, nextTask);

    } catch (err: any) {
      console.error("[Orchestrator Core Exception]:", err);
    } finally {
      this.isProcessing = false;
    }
  }

  private async processTaskExecution(worker: CollaboratorAgent, task: DecomposedTask) {
    const startTime = Date.now();
    await new Promise(r => setTimeout(r, 2000)); // Simulate thinking latency

    try {
      let outputMessage = "";
      const currentMemoryContext = executionMemoryManager.getAll();

      // Implement specific worker tasks simulation
      if (task.actionType === 'plan') {
        worker.status = 'writing_code';
        outputMessage = "Completed full technical planning parameters. Identified core dependencies, set theme rules.";
        executionMemoryManager.set('blueprintState', { status: 'planned', layout: 'enterprise' });
        autonomousGovernanceManager.addUsage(24000, 18000); // Record tokens load
      } 
      else if (task.actionType === 'code_backend') {
        worker.status = 'writing_code';
        const codeResult = await agentToolExecutionLayer.executeWriteFile(
          './src/services/autonomousExecution/mockBackendOutput.ts',
          `// AUTO-GENERATED - PERSISTENT ENDPOINT STATE DEFINITIONS\nexport const getMetrics = () => { return { score: 98, latency: "22ms" }; };`
        );
        outputMessage = codeResult.output;
        executionMemoryManager.set('backendState', { verified: true, count: 1 });
        autonomousGovernanceManager.addUsage(45000, 32000);
      } 
      else if (task.actionType === 'code_frontend') {
        worker.status = 'writing_code';
        const codeResult = await agentToolExecutionLayer.executeWriteFile(
          './src/components/mockFrontendOutput.tsx',
          `import React from 'react';\nexport const MockView = () => { return <div id="auto-fe" className="p-4 bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] rounded-3xl border border-[var(--color-border-dim)]">Mock Element</div>; };`
        );
        outputMessage = codeResult.output;
        executionMemoryManager.set('frontendState', { compiled: true });
        autonomousGovernanceManager.addUsage(65000, 48000);
      } 
      else if (task.actionType === 'qa_test') {
        worker.status = 'testing';
        const complianceText = `import React from 'react';\nexport const MockView = () => { return <div id="auto-fe" className="p-4 bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] rounded-3xl border border-[var(--color-border-dim)]">Mock Element</div>; };`;
        const astRes = await agentToolExecutionLayer.executeCompileCheck('./src/components/mockFrontendOutput.tsx', complianceText);
        
        if (!astRes.success) {
          throw new Error(`QA Compilation check failed: ${astRes.output}`);
        }

        const testRes = await agentToolExecutionLayer.executeTestRun('npm run test');
        if (!testRes.success) {
          throw new Error(`QA Unit Testing failed: ${testRes.output}`);
        }

        outputMessage = "QA auditing finished perfectly. Syntax structure approved, integrations tests green.";
        autonomousGovernanceManager.addUsage(12000, 5000);
      } 
      else if (task.actionType === 'governance_audit') {
        worker.status = 'recovering';
        realtimeExecutionStream.broadcastEvent(worker.id, 'governance', "Conducting compliance checking against platform rules...");
        outputMessage = "Final budget and compliance clearance authorised. System ready for continuous routing deployments.";
        autonomousGovernanceManager.addUsage(8000, 4000);
      }

      // Live cross-agent verification check to block cascading hallucinations
      const valTrace = interAgentValidationLayer.validateArtifact(
        'QAWorker',
        worker.id,
        task.actionType === 'code_backend' ? './src/services/autonomousExecution/mockBackendOutput.ts' : './src/components/mockFrontendOutput.tsx',
        outputMessage
      );
      
      realtimeExecutionStream.broadcastEvent(
        'QAWorker',
        'validation',
        `Inter-Agent Validation score [${valTrace.integrityScore}/100] with result [${valTrace.result.toUpperCase()}]: ${valTrace.notes}`
      );

      // Track historical metrics inside Reputation Scorecards
      agentPerformanceReputationEngine.recordExecution(
        worker.id, 
        true, 
        valTrace.result === 'hallucination_warning'
      );

      // Evaluate and scan code for injection risks or unsafe tool commands
      const threatCheck = autonomousContainmentSystem.evaluateExecutionThreat(task, outputMessage);
      if (threatCheck.isolate) {
        realtimeExecutionStream.broadcastEvent(
          'SecurityWorker',
          'error',
          `SECURITY ENGAGED: Enclave ${worker.id} breached secure guidelines (threat core: ${threatCheck.score}). Quarantine zones activated.`
        );
        this.stopLoopTicks();
        persistentTaskQueue.updateTaskStatus(task.id, 'failed', "Isolated due to Containment execution threat.");
        worker.status = 'idle';
        this.isProcessing = false;
        return;
      }

      // Success milestone registration
      persistentTaskQueue.updateTaskStatus(task.id, 'completed');
      worker.status = 'idle';

      // Record direct traceability trace
      realtimeExecutionStream.broadcastEvent(
        worker.id,
        'success',
        `FINISHED: Task [${task.title}] complete. Output: ${outputMessage}`,
        { durationMs: Date.now() - startTime }
      );

      // Trigger standard workflow checkpoint storage
      longRunningWorkflowEngine.captureCheckpoint(`Completed Task: ${task.title}`);

      // Capture a deep state snapshot for rollbacks
      executionSnapshotManager.takeSnapshot(
        `Task Completed: ${task.title}`,
        task.id,
        persistentTaskQueue.getTasks(),
        executionMemoryManager.getAll(),
        this.state?.mode || 'Autonomous',
        0,
        false
      );

    } catch (e: any) {
      worker.status = 'idle';
      persistentTaskQueue.updateTaskStatus(task.id, 'failed', e.message);
      
      // Update scorecard with failed execute tick
      agentPerformanceReputationEngine.recordExecution(worker.id, false, false);

      realtimeExecutionStream.broadcastEvent(
        worker.id,
        'error',
        `CRITICAL ERROR execution failed on Task [${task.title}]: ${e.message}. Triggering automatic recovery backup...`
      );

      // Perform auto-recovery (restore to previous baseline)
      const cps = longRunningWorkflowEngine.getCheckpoints();
      if (cps.length > 0) {
        const latest = cps[cps.length - 1];
        longRunningWorkflowEngine.restoreCheckpoint(latest.checkpointId);
        realtimeExecutionStream.broadcastEvent(
          'OrchestratorCore',
          'lifecycle',
          `RECOVERY: Restored states back to snapshot marker [${latest.checkpointId}]`
        );
      }
    }
  }

  forceManualStep() {
    if (!this.state) return;
    this.executeTick();
  }

  suspendWorkflow() {
    this.stopLoopTicks();
    realtimeExecutionStream.broadcastEvent('OrchestratorCore', 'lifecycle', "Workflow loops manually suspended.");
  }

  resumeWorkflow() {
    this.startLoopTicks();
    realtimeExecutionStream.broadcastEvent('OrchestratorCore', 'lifecycle', "Workflow loops manually resumed.");
  }
}
export const autonomousExecutionOrchestrator = AutonomousExecutionOrchestrator.getInstance();
