/**
 * SHARED OPERATION CONTEXT & OPERATIONAL MEMORY
 * Standardizes dynamic parameters, multi-agent communication,
 * delegation contracts, and log memory across orchestration agents.
 */

import { RuntimeComponentNode } from '../services/visual-runtime/runtime-graph/runtimeGraph';
import { SystemIntentType } from '../services/visual-runtime/runtime-models/intentModels';
import { 
  SimulationResult, 
  OperationalPathIssue, 
  OperationalRiskReport, 
  RuntimeHealthMatrix, 
  RecoveryRecommendation 
} from '../services/visual-runtime/runtime-models/executionModels';

export interface MemoryEntry {
  id: string;
  timestamp: string;
  agentName: string;
  category: 'workflow_audit' | 'reliability_check' | 'governance_audit' | 'optimisation_trigger' | 'deployment_prep';
  eventDescription: string;
  diagnosedAnomalies: string[];
  suggestedRemedy: string;
  outcomeStatus: 'recorded' | 'simulated_valid' | 'submitted_for_approval';
}

export interface SharedRuntimeContext {
  rootNode: RuntimeComponentNode;
  activeIntent: SystemIntentType;
  pathIssues: OperationalPathIssue[];
  governanceRisks: OperationalRiskReport[];
  healthMetrics?: RuntimeHealthMatrix;
  recoveryRules: RecoveryRecommendation[];
  latestSimulation?: SimulationResult;
  lastSimulatedFailureMode?: 'none' | 'timeout' | 'auth_expired' | 'rate_limited' | 'permission_error';
}

export interface TaskDelegationContract {
  id: string;
  sourceAgent: string;
  targetAgent: string;
  instructionType: string;
  priority: 'low' | 'medium' | 'high';
  payload: any;
  status: 'delegated' | 'processing' | 'completed' | 'failed';
}

/**
 * Singleton repository representing persistent operational memory and live shared state.
 */
export class PersistentAgentMemory {
  private static instance: PersistentAgentMemory;
  private memoryHistory: MemoryEntry[] = [];
  private currentContext?: SharedRuntimeContext;
  private activeDelegations: TaskDelegationContract[] = [];

  private constructor() {
    // Bootstrap initial persistent memory log
    this.memoryHistory = [
      {
        id: "mem-01",
        timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
        agentName: "RuntimeHealthAgent",
        category: "workflow_audit",
        eventDescription: "Base layout integrity audit completed. Sub-navigation state loops verified.",
        diagnosedAnomalies: [],
        suggestedRemedy: "No actions required.",
        outcomeStatus: "recorded"
      },
      {
        id: "mem-02",
        timestamp: new Date(Date.now() - 3600000 * 12).toISOString(),
        agentName: "ConnectorReliabilityAgent",
        category: "reliability_check",
        eventDescription: "Identified stale authorization tokens on HubSpot connector workspace bindings.",
        diagnosedAnomalies: ["Auth expired exception mapped on HubSpot contact upsert"],
        suggestedRemedy: "Suggested incremental automatic token renewal server-side.",
        workspaceAction: "ACTIVATED",
        outcomeStatus: "simulated_valid"
      } as any
    ];
  }

  static getMemory(): PersistentAgentMemory {
    if (!PersistentAgentMemory.instance) {
      PersistentAgentMemory.instance = new PersistentAgentMemory();
    }
    return PersistentAgentMemory.instance;
  }

  getLogs(): MemoryEntry[] {
    return this.memoryHistory;
  }

  addLog(entry: Omit<MemoryEntry, 'id' | 'timestamp'>): MemoryEntry {
    const newEntry: MemoryEntry = {
      ...entry,
      id: `mem-${Math.round(Math.random() * 100000)}`,
      timestamp: new Date().toISOString()
    };
    this.memoryHistory.unshift(newEntry);
    return newEntry;
  }

  clearLogs() {
    this.memoryHistory = [];
  }

  getSharedContext(): SharedRuntimeContext | undefined {
    return this.currentContext;
  }

  setSharedContext(context: SharedRuntimeContext) {
    this.currentContext = context;
  }

  getDelegations(): TaskDelegationContract[] {
    return this.activeDelegations;
  }

  addDelegation(delegation: Omit<TaskDelegationContract, 'id' | 'status'>): TaskDelegationContract {
    const newDel: TaskDelegationContract = {
      ...delegation,
      id: `task-${Math.round(Math.random() * 100000)}`,
      status: 'delegated'
    };
    this.activeDelegations.push(newDel);
    return newDel;
  }

  updateDelegationStatus(id: string, status: TaskDelegationContract['status']) {
    const found = this.activeDelegations.find(d => d.id === id);
    if (found) {
      found.status = status;
    }
  }
}
