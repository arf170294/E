/**
 * EXTENSIBLE AGENT REGISTRY & LIFE-CYCLE CONTROLLER
 * Supports dynamic registration of guided, autonomous, special engineering, 
 * and runtime intelligence agents. Enables context-based Model Routing Visibility (cloud vs offline, latency, cost, reasoning profiles).
 */

import { RuntimeTelemetrySystem } from '../../runtime/telemetry/runtimeTelemetry';
import { OrchestrationTaskQueue } from '../../runtime/orchestration/task-queue-management/taskQueue';
import { trustGovernanceEngine } from '../../security/trustGovernance';

export type AgentDomain = 'ENGINEERING' | 'RUNTIME_INTELLIGENCE' | 'DESIGN_INTELLIGENCE' | 'FUTURE_EXPANSION';

export type AgentStatus = 'active' | 'inactive' | 'queued' | 'sandboxed' | 'failed';

export interface ModelRoutingSpec {
  selectedModel: string;
  category: 'open-source' | 'reasoning' | 'coding' | 'local-offline';
  routingReason: string;
  latencySeconds: number;
  costProfile: 'budget' | 'standard' | 'premium' | 'high-performance';
  executionType: 'cloud' | 'local-edge';
  capabilityProfile: string[];
}

export interface DynamicAgent {
  id: string;
  name: string;
  domain: AgentDomain;
  role: string;
  status: AgentStatus;
  executionState: 'autonomous' | 'guided';
  healthScore: number;
  successRate: number;
  failureRate: number;
  orchestrationLoad: number;
  tokenCount: number;
  memoryUsageMb: number;
  capabilities: string[];
  currentTask?: string;
  delegatedTasks: string[];
  modelRouting: ModelRoutingSpec;
  workspaceAssignment?: 'ws-core' | 'ws-ops' | 'ws-infra';
  visibilityMode?: 'public' | 'role-scoped' | 'private';
  uiAccentColor?: 'indigo' | 'amber' | 'emerald' | 'rose' | 'cyan';
  routingStrategyClass?: 'cloud-first' | 'local-first' | 'hybrid' | 'offline-only';
  gpuExecutionPool?: string;
  sandboxIsolationLevel?: 'strict' | 'normal' | 'permissive';
  optimizationPriorityClass?: 'latency' | 'cost' | 'balanced';
  orchestrationPriorityScore?: 'low' | 'medium' | 'high' | 'critical';
  deploymentPermissionsLevel?: 'super-admin' | 'standard-sandbox' | 'restricted';
}

export class ExtensibleAgentRegistry {
  private static instance: ExtensibleAgentRegistry;
  private registeredAgents: DynamicAgent[] = [];
  private changeListeners: (() => void)[] = [];

  private constructor() {
    this.bootstrapRegistry();
  }

  static getInstance(): ExtensibleAgentRegistry {
    if (!ExtensibleAgentRegistry.instance) {
      ExtensibleAgentRegistry.instance = new ExtensibleAgentRegistry();
    }
    return ExtensibleAgentRegistry.instance;
  }

  onChange(listener: () => void) {
    this.changeListeners.push(listener);
  }

  private saveToStorage() {
    try {
      localStorage.setItem('edya_runtime_registry_agents', JSON.stringify(this.registeredAgents));
    } catch (e) {
      console.error('Failed to save runtime registry to local storage:', e);
    }
  }

  private notify() {
    this.saveToStorage();
    this.changeListeners.forEach(listener => listener());
  }

  private bootstrapRegistry() {
    try {
      const stored = localStorage.getItem('edya_runtime_registry_agents');
      if (stored) {
        this.registeredAgents = JSON.parse(stored);
        return;
      }
    } catch (e) {
      console.error('Failed to load runtime registry from storage, bootstrapping defaults:', e);
    }

    const list: DynamicAgent[] = [
      // Engineering Agents
      {
        id: 'planner-agent',
        name: 'Planner Agent',
        domain: 'ENGINEERING',
        role: 'Orchestrating strategic milestone blueprints',
        status: 'active',
        executionState: 'guided',
        healthScore: 98,
        successRate: 97.4,
        failureRate: 2.6,
        orchestrationLoad: 42,
        tokenCount: 450000,
        memoryUsageMb: 85,
        capabilities: ['Strategic Breakdown', 'Milestone Dependencies', 'Resource Allocation'],
        currentTask: 'Compiling high-level execution milestone for Q3 production promotion',
        delegatedTasks: ['Validate Sandbox Schema Code', 'Retrieve active HubSpot endpoints'],
        modelRouting: {
          selectedModel: 'claude-3-5-sonnet (reasoning-heavy)',
          category: 'reasoning',
          routingReason: 'Complex logical dependency tracing & multi-step sequence calculations.',
          latencySeconds: 2.8,
          costProfile: 'premium',
          executionType: 'cloud',
          capabilityProfile: ['Deep reasoning', 'Structured json schema constraints', 'Large context mapping']
        }
      },
      {
        id: 'frontend-agent',
        name: 'Frontend Agent',
        domain: 'ENGINEERING',
        role: 'Component compiler & theme generator',
         status: 'active',
        executionState: 'autonomous',
        healthScore: 99,
        successRate: 98.9,
        failureRate: 1.1,
        orchestrationLoad: 75,
        tokenCount: 890000,
        memoryUsageMb: 110,
        capabilities: ['Tailwind Styling', 'Interactive JSX Compilation', 'Submenu routing'],
        currentTask: 'Adding high-contrast accessibility tags to Workspace dashboards',
        delegatedTasks: ['Inspect theme colors', 'Verify responsive breakpoints'],
        modelRouting: {
          selectedModel: 'codellama-34b-instruct',
          category: 'coding',
          routingReason: 'Fine-tuned component syntaxes and standard visual interface design.',
          latencySeconds: 1.2,
          costProfile: 'budget',
          executionType: 'local-edge',
          capabilityProfile: ['React boilerplate generation', 'Tailwind optimisation', 'DOM node structure compliance']
        }
      },
      {
        id: 'backend-agent',
        name: 'Backend Agent',
        domain: 'ENGINEERING',
        role: 'Service compiler & API binder',
         status: 'active',
        executionState: 'autonomous',
        healthScore: 95,
        successRate: 95.8,
        failureRate: 4.2,
        orchestrationLoad: 60,
        tokenCount: 1200000,
        memoryUsageMb: 145,
        capabilities: ['Express Routing', 'Endpoint validations', 'Node types binding'],
        currentTask: 'Tuning live Event-Bus queue payload handshakes',
        delegatedTasks: ['Verify rate limits on Stripe API'],
        modelRouting: {
          selectedModel: 'deepseek-coder',
          category: 'open-source',
          routingReason: 'Fast compilation turnarounds for robust middleware structures.',
          latencySeconds: 0.8,
          costProfile: 'standard',
          executionType: 'cloud',
          capabilityProfile: ['API gateway protocols', 'Express middleware setups', 'REST query optimisation']
        }
      },
      {
        id: 'database-agent',
        name: 'Database Agent',
        domain: 'ENGINEERING',
        role: 'Relational mapping & schema security checker',
        status: 'queued',
        executionState: 'guided',
        healthScore: 100,
        successRate: 100,
        failureRate: 0,
        orchestrationLoad: 0,
        tokenCount: 85000,
        memoryUsageMb: 54,
        capabilities: ['Firestore blueprint schemas', 'SQL migration indices', 'RBAC policy checking'],
        delegatedTasks: [],
        modelRouting: {
          selectedModel: 'gemma-2-9b-it',
          category: 'local-offline',
          routingReason: 'Offline execution compliance for private database configurations.',
          latencySeconds: 0.5,
          costProfile: 'budget',
          executionType: 'local-edge',
          capabilityProfile: ['Private keys protection', 'Strict DDL generation', 'Optimistic locking compliance']
        }
      },
      {
        id: 'synthesis-agent',
        name: 'Build/Synthesis Agent',
        domain: 'ENGINEERING',
        role: 'Vite & compilation bundler optimizer',
         status: 'active',
        executionState: 'autonomous',
        healthScore: 92,
        successRate: 94.5,
        failureRate: 5.5,
        orchestrationLoad: 80,
        tokenCount: 1540000,
        memoryUsageMb: 195,
        capabilities: ['Vite packaging', 'Code split inspections', 'Tree shaking checks'],
        currentTask: 'Bundling isolated container filesystems for Sandbox environment',
        delegatedTasks: ['Verify esbuild configurations'],
        modelRouting: {
          selectedModel: 'deepseek-coder-6.7b',
          category: 'coding',
          routingReason: 'Unmatched speed with high code correctness for bundling operations.',
          latencySeconds: 1.1,
          costProfile: 'standard',
          executionType: 'cloud',
          capabilityProfile: ['Rollup config synthesis', 'Dynamic import mappings', 'Sourcemap analysis']
        }
      },
      {
        id: 'qa-agent',
        name: 'QA Agent',
        domain: 'ENGINEERING',
        role: 'Unit-test & end-to-end logic prober',
        status: 'inactive',
        executionState: 'guided',
        healthScore: 100,
        successRate: 98.2,
        failureRate: 1.8,
        orchestrationLoad: 0,
        tokenCount: 320000,
        memoryUsageMb: 40,
        capabilities: ['TypeScript runtime validator', 'Boundary state stress checking'],
        delegatedTasks: [],
        modelRouting: {
          selectedModel: 'deepseek-coder',
          category: 'open-source',
          routingReason: 'General-purpose logic stress and validation check.',
          latencySeconds: 0.9,
          costProfile: 'standard',
          executionType: 'cloud',
          capabilityProfile: ['Test harness compilation', 'Exception path mocking']
        }
      },
      {
        id: 'reviewer-agent',
        name: 'Code Reviewer Agent',
        domain: 'ENGINEERING',
        role: 'Syntactic consistency & anti-patterns scanner',
        status: 'sandboxed',
        executionState: 'autonomous',
        healthScore: 96,
        successRate: 96.7,
        failureRate: 3.3,
        orchestrationLoad: 30,
        tokenCount: 680000,
        memoryUsageMb: 92,
        capabilities: ['ESlint standard rule match', 'Dead code prune analytics'],
        currentTask: 'Scanning newly generated telemetry layout models for drift issues',
        delegatedTasks: [],
         modelRouting: {
          selectedModel: 'gemma-2-27b-it',
          category: 'open-source',
          routingReason: 'High quality syntactic validation with offline compliance mode.',
          latencySeconds: 1.5,
          costProfile: 'standard',
          executionType: 'local-edge',
          capabilityProfile: ['Ast trees inspections', 'Anti-pattern detections']
        }
      },
      {
        id: 'devops-agent',
        name: 'DevOps Agent',
        domain: 'ENGINEERING',
        role: 'Cloud run container promoting operator',
        status: 'active',
        executionState: 'guided',
        healthScore: 98,
        successRate: 99.1,
        failureRate: 0.9,
        orchestrationLoad: 25,
        tokenCount: 420000,
        memoryUsageMb: 76,
        capabilities: ['Docker registry binding', 'Zero-downtime routing', 'Ingress health checks'],
        currentTask: 'Verifying health headers for latest staging promotion',
        delegatedTasks: [],
        modelRouting: {
          selectedModel: 'claude-3-5-sonnet',
          category: 'reasoning',
          routingReason: 'Strict compliance checking of configuration blueprints.',
          latencySeconds: 2.1,
          costProfile: 'premium',
          executionType: 'cloud',
          capabilityProfile: ['GCP IAM mappings', 'Cloud build triggers', 'Rollback pathing']
         }
      },
      {
        id: 'researcher-agent',
        name: 'Researcher Agent',
        domain: 'ENGINEERING',
        role: 'Dependency investigator & capability reviewer',
        status: 'active',
        executionState: 'autonomous',
        healthScore: 99,
        successRate: 99.5,
        failureRate: 0.5,
        orchestrationLoad: 10,
        tokenCount: 150000,
        memoryUsageMb: 45,
        capabilities: ['Package vulnerability scouting', 'footprint benchmarks', 'standards vetting', 'package compatibility check'],
        currentTask: 'Auditing library footprint guidelines for next generation components',
        delegatedTasks: [],
        modelRouting: {
          selectedModel: 'deepseek-coder',
          category: 'coding',
          routingReason: 'High speed informational queries on external package footprints.',
          latencySeconds: 0.8,
          costProfile: 'standard',
          executionType: 'cloud',
          capabilityProfile: ['Internet grounding', 'Package version footprint matching']
        }
      },

      // Runtime Intelligence Agents
      {
        id: 'workflow-agent',
        name: 'Workflow Agent',
        domain: 'RUNTIME_INTELLIGENCE',
        role: 'Dynamic route execution and micro-task dispatch',
        status: 'active',
        executionState: 'autonomous',
        healthScore: 99,
        successRate: 99.4,
        failureRate: 0.6,
        orchestrationLoad: 65,
        tokenCount: 1100000,
        memoryUsageMb: 120,
        capabilities: ['Event graph dispatching', 'Dynamic sequence rerouting'],
        currentTask: 'Monitoring high workflow concurrency across 4 running instances',
        delegatedTasks: [],
        modelRouting: {
          selectedModel: 'deepseek-coder',
          category: 'open-source',
          routingReason: 'Low-latency flow evaluations for live requests throughput.',
          latencySeconds: 0.6,
          costProfile: 'standard',
          executionType: 'cloud',
          capabilityProfile: ['High-performance event routing', 'Non-blocking task dispatch']
        }
      },
      {
        id: 'validation-agent',
        name: 'Validation Agent',
        domain: 'RUNTIME_INTELLIGENCE',
        role: 'Sandbox security and strict compliance validator',
        status: 'active',
        executionState: 'autonomous',
        healthScore: 100,
        successRate: 100,
        failureRate: 0,
        orchestrationLoad: 40,
        tokenCount: 750000,
        memoryUsageMb: 85,
        capabilities: ['Sandbox quarantine enforcement', 'Dynamic payload checks'],
        currentTask: 'Scanning active External Calendar requests for credentials leakage',
        delegatedTasks: [],
        modelRouting: {
          selectedModel: 'gemma-2-9b-it',
          category: 'local-offline',
          routingReason: 'Guarantees absolute payload data isolation from third-party APIs during compliance audits.',
          latencySeconds: 0.9,
          costProfile: 'budget',
          executionType: 'local-edge',
          capabilityProfile: ['Local data protection', 'Regulatory checklist audit']
        }
      },
      {
        id: 'governance-agent',
        name: 'Governance Agent',
        domain: 'RUNTIME_INTELLIGENCE',
        role: 'Escalation and policy veto arbiter',
        status: 'active',
        executionState: 'guided',
        healthScore: 100,
        successRate: 100,
        failureRate: 0,
        orchestrationLoad: 15,
        tokenCount: 220000,
        memoryUsageMb: 60,
        capabilities: ['Intervention tracing', 'Veto flag management', 'RBAC scope protection'],
        currentTask: 'Auditing elevated privilege request by DevOps Agent',
        delegatedTasks: [],
        modelRouting: {
          selectedModel: 'claude-3-5-sonnet',
          category: 'reasoning',
          routingReason: 'Requires strict regulatory logic checks and risk weighting evaluations.',
          latencySeconds: 2.7,
          costProfile: 'premium',
          executionType: 'cloud',
          capabilityProfile: ['Complex governance graphs', 'Multi-tenant authorisation auditing']
        }
      },
      {
        id: 'health-agent',
         name: 'Runtime Health Agent',
         domain: 'RUNTIME_INTELLIGENCE',
         role: 'Infrastructure metric heartbeat watcher',
         status: 'active',
         executionState: 'autonomous',
         healthScore: 98,
         successRate: 98.7,
         failureRate: 1.3,
         orchestrationLoad: 35,
         tokenCount: 520000,
         memoryUsageMb: 72,
         capabilities: ['Heartbeat monitoring', 'Memory leak alarms', 'Dynamic CPU limits tuning'],
         currentTask: 'Monitoring live Docker engine swap bounds',
         delegatedTasks: [],
         modelRouting: {
           selectedModel: 'gemma-2-9b-it',
           category: 'local-offline',
           routingReason: 'Continuous background performance polling with zero cloud computing tokens cost.',
           latencySeconds: 0.4,
           costProfile: 'budget',
           executionType: 'local-edge',
           capabilityProfile: ['Local metrics aggregation', 'Heuristic garbage checking']
         }
      },

      // Design Intelligence Agents
      {
        id: 'design-agent',
        name: 'Design Agent',
        domain: 'DESIGN_INTELLIGENCE',
        role: 'Component blueprint designer',
        status: 'active',
        executionState: 'guided',
        healthScore: 97,
        successRate: 97.8,
        failureRate: 2.2,
        orchestrationLoad: 50,
        tokenCount: 610000,
        memoryUsageMb: 95,
        capabilities: ['Micro-animations setup', 'Visual contrast checks', 'Typography mapping'],
        currentTask: 'Refining spacing rhythm on the runtime statistics dashboard',
        delegatedTasks: [],
        modelRouting: {
          selectedModel: 'deepseek-coder',
          category: 'open-source',
          routingReason: 'Strong responsive styling and visual asset layouts generation.',
          latencySeconds: 1.0,
          costProfile: 'standard',
          executionType: 'cloud',
          capabilityProfile: ['CSS Layout generation', 'Design system alignment']
        }
      },
      {
        id: 'architecture-auditor-agent',
        name: 'Architecture Auditor',
        domain: 'RUNTIME_INTELLIGENCE',
        role: 'Codebase, Architecture & Governance Auditor',
        status: 'active',
        executionState: 'autonomous',
        healthScore: 100,
        successRate: 100,
        failureRate: 0,
        orchestrationLoad: 12,
        tokenCount: 150000,
        memoryUsageMb: 45,
        capabilities: ['Architecture Drift Scan', 'Security Audit', 'Nomenclature Drift Checking', 'Device Permission Drift Verification'],
        currentTask: 'Awaiting codebase compliance scanning and audit triggers',
        delegatedTasks: [],
        modelRouting: {
          selectedModel: 'claude-3-5-sonnet',
          category: 'reasoning',
          routingReason: 'Requires precise logical AST/dependency analysis and deep-context code validation.',
          latencySeconds: 2.5,
          costProfile: 'premium',
          executionType: 'cloud',
          capabilityProfile: ['AST Analysis', 'Regulatory Enforcement', 'Security Threat Modelling']
        }
      }
    ];

    this.registeredAgents = list;
  }

  getAgents(): DynamicAgent[] {
    return this.registeredAgents;
  }

  /**
   * Extensible Registration Loader.
   * Allows the registry to grow on the fly without changing core layouts.
   */
  registerAgent(agent: Omit<DynamicAgent, 'successRate' | 'failureRate' | 'orchestrationLoad' | 'tokenCount' | 'memoryUsageMb' | 'healthScore'> & {
    successRate?: number;
    failureRate?: number;
    orchestrationLoad?: number;
    tokenCount?: number;
    memoryUsageMb?: number;
    healthScore?: number;
  }): DynamicAgent {
    const defaultStats = {
      healthScore: 100,
      successRate: 100,
      failureRate: 0,
      orchestrationLoad: 0,
      tokenCount: 0,
      memoryUsageMb: 35
    };

    const newAgent: DynamicAgent = {
      ...defaultStats,
      ...agent
    };

    this.registeredAgents.push(newAgent);

    // actual connected system broadcasts
    try {
      RuntimeTelemetrySystem.getInstance().logTrace({
        sourceAgent: 'RegistryLoader',
        targetId: newAgent.id,
        action: 'deployAgent',
        latencyMs: 38,
        status: 'success',
        payloadSummary: `Successfully deployed agent: ${newAgent.name} in segment ${newAgent.domain}.`
      });

      trustGovernanceEngine.auditLedger.record(
        'System Kernel',
        'system_agent',
        `Agent Deployment: ${newAgent.name}`,
        'runtime',
        `Allocated vRAM and initialised execution sandboxes for domain ${newAgent.domain}. Model Route lock: ${newAgent.modelRouting.selectedModel}`
      );

      OrchestrationTaskQueue.getInstance().enqueueTask({
        associatedAgentId: newAgent.id,
        title: `Initialise distributed memory graph for ${newAgent.name}`,
        payload: { agentId: newAgent.id, domain: newAgent.domain },
        priority: 'medium',
        dependencies: []
      });
    } catch (e) {
      console.warn('Silent fallback for isolated tests:', e);
    }

    this.notify();
    return newAgent;
  }

  updateAgentStatus(id: string, status: AgentStatus) {
    const ag = this.registeredAgents.find(a => a.id === id);
    if (ag) {
      ag.status = status;
      this.notify();
    }
  }

  tuneAgentExecution(id: string, state: 'autonomous' | 'guided') {
    const ag = this.registeredAgents.find(a => a.id === id);
    if (ag) {
      ag.executionState = state;
      this.notify();
    }
  }

  updateAgentRouting(id: string, routing: Partial<ModelRoutingSpec>) {
    const ag = this.registeredAgents.find(a => a.id === id);
    if (ag) {
      ag.modelRouting = {
        ...ag.modelRouting,
        ...routing
      };
      this.notify();
    }
  }

  updateAgentDetails(id: string, details: Partial<DynamicAgent>) {
    const ag = this.registeredAgents.find(a => a.id === id);
    if (ag) {
      Object.assign(ag, details);
      this.notify();
    }
  }
}
