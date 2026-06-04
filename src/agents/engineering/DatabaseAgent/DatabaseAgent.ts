/**
 * DATABASE AGENT
 * Owns schema generation, entity relationships, migrations,
 * persistence strategies, runtime data structures, and query optimisation.
 * Integrates directly with entity/state intelligence frameworks.
 */

import { TaskGraphRegistry } from '../../../runtime/orchestration/task-graph/taskGraph';
import { WorkContractSystem } from '../../../runtime/orchestration/work-contracts/workContracts';
import { ModelOrchestratorRouter } from '../../../runtime/model-routing/model-router/modelRouter';
import { PersistentAgentMemory } from '../../sharedContext';

export interface ColumnDefinition {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'timestamp' | 'array' | 'ref';
  required: boolean;
  indexed: boolean;
}

export interface SchemaSpecification {
  collectionName: string;
  columns: ColumnDefinition[];
  writePrivileges: string;
}

export class DatabaseAgent {
  static agentId = "database-agent";
  static agentName = "Database Agent";
  static role = "Principal Database Engineer & Schema Architect";
  static focusScope = "Firestore blue prints, SQL Indexing, Relational integrity, Access rules";

  private taskRegistry = TaskGraphRegistry.getInstance();
  private contractSystem = WorkContractSystem.getInstance();
  private modelRouter = ModelOrchestratorRouter.getInstance();
  private memory = PersistentAgentMemory.getMemory();

  /**
   * Generates schemas and compiles firestore rules structure.
   */
  compileDatabaseSchema(spec: SchemaSpecification): {
    success: boolean;
    compiledRules: string;
    blueprintJSON: string;
    modelRoutingReason: string;
  } {
    // 1. Dynamic Routing
    const decision = this.modelRouter.routeModel(DatabaseAgent.agentId, {
      requiredCapabilities: ['reasoning', 'coding'],
      maxAcceptableLatencyMs: 1500
    });

    this.memory.addLog({
      agentName: DatabaseAgent.agentName,
      category: 'workflow_audit',
      eventDescription: `Assembling Firestore collections mapping and security constraints on: ${spec.collectionName}`,
      diagnosedAnomalies: [],
      suggestedRemedy: "Proceed with rules schema injection.",
      outcomeStatus: 'recorded'
    });

    const compiledRules = `
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /${spec.collectionName}/{document} {
      allow read, write: if ${spec.writePrivileges};
    }
  }
}
    `;

    const blueprintJSON = JSON.stringify({
      collection: spec.collectionName,
      indexes: spec.columns.filter(c => c.indexed).map(c => c.name),
      fields: spec.columns.reduce((acc, current) => {
        acc[current.name] = { type: current.type, required: current.required };
        return acc;
      }, {} as Record<string, any>)
    }, null, 2);

    // Complete active database task in Registry
    const activeTask = this.taskRegistry.getTasksByOwner(DatabaseAgent.agentId).find(t => t.status === 'running');
    if (activeTask) {
      this.taskRegistry.updateTaskStatus(activeTask.id, 'completed');
    }

    return {
      success: true,
      compiledRules,
      blueprintJSON,
      modelRoutingReason: decision.routingReason
    };
  }
}
