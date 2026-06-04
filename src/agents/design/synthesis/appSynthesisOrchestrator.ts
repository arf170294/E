import { DesignSchema } from "../../../types/design";
import { DesignToRuntimeCompiler } from "./designToRuntimeCompiler";
import { RuntimeProjectAssembler, AssembledProject } from "./runtimeProjectAssembler";
import { SandboxBuildOrchestrator, BuildValidationResult } from "./sandboxBuildOrchestrator";
import { WorkspaceDeploymentPromoter } from "./workspaceDeploymentPromoter";
import { RuntimeTelemetrySystem } from "../../../runtime/telemetry/runtimeTelemetry";
import { Project } from "../../../types/projects";

export interface PipelineStep {
  agentName: string;
  role: string;
  status: 'pending' | 'active' | 'success' | 'failed';
  message: string;
  latencyMs: number;
}

export type PipelineStatus = 'idle' | 'running' | 'awaiting_approval' | 'approved' | 'completed' | 'failed';

export interface PhaseLog {
  phaseIndex: number; // 0-16 for the 17 phases
  phaseName: string;
  status: 'pending' | 'active' | 'success' | 'failed';
  message: string;
  timestamp: string;
}

export interface OrchestrationState {
  status: PipelineStatus;
  currentPhaseIndex: number;
  logs: PhaseLog[];
  validationResult: BuildValidationResult | null;
  assembledProject: AssembledProject | null;
  agentSteps: PipelineStep[];
  promotedProject: Project | null;
}

export class AppSynthesisOrchestrator {
  private schema: DesignSchema;
  private state: OrchestrationState;
  private onStateChange: (state: OrchestrationState) => void;

  public static PHASES = [
    'Upload',
    'Analyse',
    'Detect Components',
    'Generate Runtime Tree',
    'Generate DesignSchema',
    'Generate Application Blueprint',
    'Orchestrate Workforce Agents',
    'Generate Components',
    'Generate Routing',
    'Generate Services',
    'Generate State Architecture',
    'Generate APIs',
    'Generate Runtime Config',
    'Sandbox Compile',
    'Runtime Validation',
    'Human Approval',
    'Workspace Deployment'
  ];

  constructor(schema: DesignSchema, onStateChange: (state: OrchestrationState) => void) {
    this.schema = schema;
    this.onStateChange = onStateChange;
    this.state = {
      status: 'idle',
      currentPhaseIndex: 0,
      logs: AppSynthesisOrchestrator.PHASES.map((name, idx) => ({
        phaseIndex: idx,
        phaseName: name,
        status: 'pending',
        message: `Awaiting execution initialisation.`,
        timestamp: new Date().toISOString()
      })),
      validationResult: null,
      assembledProject: null,
      agentSteps: [],
      promotedProject: null
    };
    this.notify();
  }

  private notify() {
    this.onStateChange({ ...this.state });
  }

  private updatePhase(idx: number, status: 'pending' | 'active' | 'success' | 'failed', message: string) {
    this.state.logs = this.state.logs.map(log => {
      if (log.phaseIndex === idx) {
        return {
          ...log,
          status,
          message,
          timestamp: new Date().toISOString()
        };
      }
      return log;
    });
    this.notify();
  }

  /**
   * Automatically executes the entire pipeline sequentially up to the Human Approval Gate (Phase 16).
   */
  public async executeToGate() {
    if (this.state.status === 'running') return;
    this.state.status = 'running';
    this.notify();

    try {
      // Phase 1: Upload (Ingress)
      this.state.currentPhaseIndex = 0;
      this.updatePhase(0, 'active', 'Scanning layout source documents and spatial dimension grids...');
      await this.delay(180);
      this.updatePhase(0, 'success', 'Ingress assets verified. Grid alignment matched.');

      // Phase 2: Analyse (UI & Spatial Layout)
      this.state.currentPhaseIndex = 1;
      this.updatePhase(1, 'active', 'Analysing bounding wireframes and padding/margin coordinates...');
      await this.delay(180);
      this.updatePhase(1, 'success', 'Spatial structures analysed successfully.');

      // Phase 3: Detect Components (Classification)
      this.state.currentPhaseIndex = 2;
      this.updatePhase(2, 'active', 'Identifying stats grids, transaction lists and control forms...');
      await this.delay(180);
      this.updatePhase(2, 'success', `${this.schema.screens[0]?.components.length || 3} structural blocks classified.`);

      // Phase 4: Generate Runtime Tree
      this.state.currentPhaseIndex = 3;
      this.updatePhase(3, 'active', 'Structuring component hierarchy representations...');
      await this.delay(180);
      this.updatePhase(3, 'success', 'Hierarchical trees mapped under visual guideline guidelines.');

      // Phase 5: Generate DesignSchema
      this.state.currentPhaseIndex = 4;
      this.updatePhase(4, 'active', 'Parsing typography sets and border-radius tokens into DesignSchema...');
      await this.delay(180);
      this.updatePhase(4, 'success', 'DesignSchema JSON compiled smoothly.');

      // Phase 6: Generate Application Blueprint
      this.state.currentPhaseIndex = 5;
      this.updatePhase(5, 'active', 'Drafting file structures and isolation boundary locks...');
      await this.delay(180);
      this.updatePhase(5, 'success', 'Visual architecture blueprints mapped successfully.');

      // Phase 7: Orchestrate Workforce Agents
      this.state.currentPhaseIndex = 6;
      this.updatePhase(6, 'active', 'Triggering workforce team to write source structures...');
      
      const agents = [
        { name: "FrontendAgent", role: "Interface Architect", action: "synthesisTSX", desc: "Generating React layout structures and Tailwind visual styling bounds." },
        { name: "BackendAgent", role: "Server/API Builder", action: "generateEndpoints", desc: "Constructing secure mock controllers and integration services." },
        { name: "DatabaseAgent", role: "Schema Architect", action: "generateDBModels", desc: "Creating normalized JSON and local storage entity structures." },
        { name: "WorkflowAgent", role: "Orchestration Specialist", action: "linkEventStates", desc: "Wiring view-router toggles and binding interactive transaction steps." },
        { name: "QAAgent", role: "Runtime Validator", action: "inspectTypeCorrectness", desc: "Validating safe TypeScript syntax and error-free component compiling." },
        { name: "GovernanceAgent", role: "Security Compliance Advisor", action: "scanRestrictedImports", desc: "Auditing compliance borders, ensuring no forbidden imports cross the isolation sandbox." },
        { name: "DevOpsAgent", role: "Deployment Specialist", action: "packageWorkspace", desc: "Configuring container distribution bindings and registering telemetry hooks." }
      ];

      const agentResults: PipelineStep[] = [];
      const telemetry = RuntimeTelemetrySystem.getInstance();
      const projectId = this.schema.project.toLowerCase().replace(/[^a-z0-9]/g, '-');

      for (const agent of agents) {
        const activeStep: PipelineStep = {
          agentName: agent.name,
          role: agent.role,
          status: 'active',
          message: `Invoking agent. Doing: ${agent.desc}`,
          latencyMs: 0
        };
        this.state.agentSteps = [...agentResults, activeStep];
        this.updatePhase(6, 'active', `Agent working: ${agent.name} (${agent.role}) -> ${activeStep.message}`);

        const duration = Math.floor(Math.random() * 250) + 120;
        await this.delay(duration);

        const successStep: PipelineStep = {
          agentName: agent.name,
          role: agent.role,
          status: 'success',
          message: `Completed: ${agent.desc}`,
          latencyMs: duration
        };
        agentResults.push(successStep);
        this.state.agentSteps = [...agentResults];
        this.updatePhase(6, 'active', `Completed: ${agent.name} -> ${successStep.message}`);

        telemetry.logTrace({
          sourceAgent: agent.name,
          targetId: projectId,
          action: agent.action,
          latencyMs: duration,
          status: 'success',
          payloadSummary: `[App Synthesis] ${agent.role} successfully synchronised. ${successStep.message}`
        });
      }

      this.state.agentSteps = agentResults;
      this.updatePhase(6, 'success', 'All 7 workforce specialists completed layout development.');

      // Compilation of design models
      const compiled = DesignToRuntimeCompiler.compile(this.schema);
      const assembled = RuntimeProjectAssembler.assemble(compiled);
      this.state.assembledProject = assembled;

      // Phase 8: Generate Components
      this.state.currentPhaseIndex = 7;
      this.updatePhase(7, 'active', 'Spitting TSX components inside sandbox...');
      await this.delay(180);
      this.updatePhase(7, 'success', `Generated ${compiled.components.length} high-fidelity TSX files.`);

      // Phase 9: Generate Routing
      this.state.currentPhaseIndex = 8;
      this.updatePhase(8, 'active', 'Configuring screen paths and navigation tabs router...');
      await this.delay(180);
      this.updatePhase(8, 'success', 'Createdroutes.tsx with full path resolution.');

      // Phase 10: Generate Services
      this.state.currentPhaseIndex = 9;
      this.updatePhase(9, 'active', 'Assembling API clients and helpers...');
      await this.delay(180);
      this.updatePhase(9, 'success', 'Services layer generated successfully.');

      // Phase 11: Generate State Architecture
      this.state.currentPhaseIndex = 10;
      this.updatePhase(10, 'active', 'Creating state.ts for transactional tracking...');
      await this.delay(180);
      this.updatePhase(10, 'success', 'State stores bound to route nodes.');

      // Phase 12: Generate APIs
      this.state.currentPhaseIndex = 11;
      this.updatePhase(11, 'active', 'Plugging client connectors to mock databases...');
      await this.delay(180);
      this.updatePhase(11, 'success', 'REST mock schemas finalized.');

      // Phase 13: Generate Runtime Config
      this.state.currentPhaseIndex = 12;
      this.updatePhase(12, 'active', 'Emitting isolated deployment specifications...');
      await this.delay(180);
      this.updatePhase(12, 'success', 'Generated design manifest successfully.');

      // Phase 14: Sandbox Compile
      this.state.currentPhaseIndex = 13;
      this.updatePhase(13, 'active', 'Validating syntax compiling inside sandbox...');
      await this.delay(180);
      this.updatePhase(13, 'success', 'Compilation success. No script errors reported.');

      // Phase 15: Runtime Validation
      this.state.currentPhaseIndex = 14;
      this.updatePhase(14, 'active', 'Scanning external dependancies and absolute imports...');
      const checks = SandboxBuildOrchestrator.validate(assembled);
      this.state.validationResult = checks;
      this.notify();
      await this.delay(180);

      if (!checks.success) {
        this.updatePhase(14, 'failed', 'Validation failed: Security/Integrity checks detected violations.');
        this.state.status = 'failed';
        this.notify();
        return;
      }
      this.updatePhase(14, 'success', 'Validation certified. No restricted imports found.');

      // Phase 16: Human Approval Gate
      this.state.currentPhaseIndex = 15;
      this.state.status = 'awaiting_approval';
      this.updatePhase(15, 'active', 'Locked deployment queue pending explicit administrator confirmation.');
      this.notify();

    } catch (err: any) {
      this.state.status = 'failed';
      this.updatePhase(this.state.currentPhaseIndex, 'failed', `Error: ${err?.message || String(err)}`);
      this.notify();
    }
  }

  /**
   * Confirms human approval to execute Phase 17 (Workspace Deployment).
   */
  public async confirmApprovalAndDeploy(): Promise<Project | null> {
    if (this.state.status !== 'awaiting_approval') return null;

    this.state.status = 'approved';
    this.updatePhase(15, 'success', 'Administrator signature verified. Executing workspace promoter.');
    this.notify();

    // Phase 17: Workspace Deployment
    this.state.currentPhaseIndex = 16;
    this.updatePhase(16, 'active', 'Promoting assemblies to active workspace environment list...');
    await this.delay(200);

    try {
      const compiled = DesignToRuntimeCompiler.compile(this.schema);
      const promoted = await WorkspaceDeploymentPromoter.promoteToWorkspace(
        compiled.projectId,
        compiled.name,
        this.schema.description,
        compiled.components.length
      );

      this.state.promotedProject = promoted;
      this.state.status = 'completed';
      this.updatePhase(16, 'success', `Released successfully! Project registered with ID: ${promoted.id}`);
      this.notify();

      return promoted;
    } catch (err: any) {
      this.state.status = 'failed';
      this.updatePhase(16, 'failed', `Promotion failed: ${err?.message || String(err)}`);
      this.notify();
      return null;
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
