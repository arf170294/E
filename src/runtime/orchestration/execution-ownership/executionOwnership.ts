/**
 * EXECUTION OWNERSHIP REGISTRY
 * Maps global subdirectories, assets folders, and namespaces to their preferred orchestrator agent.
 */

export interface DirectoryOwnershipMapping {
  directoryPath: string;
  assignedAgentId: string;
  readAllowed: boolean;
  writeAllowed: boolean;
  namespaceSovereignty: string;
}

export class ExecutionOwnershipRegistry {
  private static instance: ExecutionOwnershipRegistry;
  private ownershipMap: Map<string, DirectoryOwnershipMapping> = new Map();

  private constructor() {
    this.bootstrapOwnerships();
  }

  static getInstance(): ExecutionOwnershipRegistry {
    if (!ExecutionOwnershipRegistry.instance) {
      ExecutionOwnershipRegistry.instance = new ExecutionOwnershipRegistry();
    }
    return ExecutionOwnershipRegistry.instance;
  }

  private bootstrapOwnerships() {
    this.ownershipMap.set('/skills/system_skills/firebase-skill', {
      directoryPath: '/skills/system_skills/firebase-skill',
      assignedAgentId: 'database-agent',
      readAllowed: true,
      writeAllowed: false,
      namespaceSovereignty: 'firebase-integration'
    });

    this.ownershipMap.set('/src/agents', {
      directoryPath: '/src/agents',
      assignedAgentId: 'planner-agent',
      readAllowed: true,
      writeAllowed: true,
      namespaceSovereignty: 'agent-ecosystem'
    });

    this.ownershipMap.set('/src/components', {
      directoryPath: '/src/components',
      assignedAgentId: 'frontend-agent',
      readAllowed: true,
      writeAllowed: true,
      namespaceSovereignty: 'ui-presentation'
    });

    this.ownershipMap.set('/src/runtime', {
      directoryPath: '/src/runtime',
      assignedAgentId: 'validation-agent',
      readAllowed: true,
      writeAllowed: true,
      namespaceSovereignty: 'runtime-engine'
    });
  }

  /**
   * Registers a brand-new directory ownership mapping, allowing future agents to dynamically claim authority.
   */
  registerOwnership(mapping: DirectoryOwnershipMapping) {
    this.ownershipMap.set(mapping.directoryPath, mapping);
  }

  getMappings(): DirectoryOwnershipMapping[] {
    return Array.from(this.ownershipMap.values());
  }

  getOwnerForPath(filePath: string): string | null {
    let bestMatch: DirectoryOwnershipMapping | null = null;
    
    for (const mapping of this.ownershipMap.values()) {
      if (filePath.startsWith(mapping.directoryPath)) {
        if (!bestMatch || mapping.directoryPath.length > bestMatch.directoryPath.length) {
          bestMatch = mapping;
        }
      }
    }
    
    return bestMatch ? bestMatch.assignedAgentId : null;
  }
}
