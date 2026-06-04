/**
 * WORK CONTRACTS SYSTEM
 * Defines operational contracts between independent workspace agents.
 * Precludes overlapping code writes, prevents file race-conditions, and defines authority boundaries.
 */

export interface WorkContract {
  contractId: string;
  signeeAgentId: string;
  authorizedScope: 'database-operations' | 'backend-endpoints' | 'frontend-components' | 'qa-validation' | 'governance-approval';
  exclusiveLockedFiles: string[];
  mergePermissions: boolean;
  contractStatus: 'active' | 'suspended' | 'fulfilled';
  createdAt: number;
}

export class WorkContractSystem {
  private static instance: WorkContractSystem;
  private contracts: Map<string, WorkContract> = new Map();
  // Maps a file path to its currently holding agent lock ID
  private fileLocks: Map<string, { agentId: string; timestamp: number }> = new Map();

  private constructor() {
    this.bootstrapStandardContracts();
  }

  static getInstance(): WorkContractSystem {
    if (!WorkContractSystem.instance) {
      WorkContractSystem.instance = new WorkContractSystem();
    }
    return WorkContractSystem.instance;
  }

  private bootstrapStandardContracts() {
    // Planner Contract
    this.contracts.set('contract-planner', {
      contractId: 'contract-planner',
      signeeAgentId: 'planner-agent',
      authorizedScope: 'governance-approval',
      exclusiveLockedFiles: ['/src/architecture.md', '/src/types.ts'],
      mergePermissions: true,
      contractStatus: 'active',
      createdAt: Date.now() - 3600000
    });

    // Database Agent Contract
    this.contracts.set('contract-db', {
      contractId: 'contract-db',
      signeeAgentId: 'database-agent',
      authorizedScope: 'database-operations',
      exclusiveLockedFiles: ['/firebase-blueprint.json', '/firestore.rules'],
      mergePermissions: true,
      contractStatus: 'active',
      createdAt: Date.now() - 1800000
    });

    // Backend Agent Contract
    this.contracts.set('contract-backend', {
      contractId: 'contract-backend',
      signeeAgentId: 'backend-agent',
      authorizedScope: 'backend-endpoints',
      exclusiveLockedFiles: ['/server.ts'],
      mergePermissions: true,
      contractStatus: 'active',
      createdAt: Date.now() - 600000
    });

    // Frontend Agent Contract
    this.contracts.set('contract-frontend', {
      contractId: 'contract-frontend',
      signeeAgentId: 'frontend-agent',
      authorizedScope: 'frontend-components',
      exclusiveLockedFiles: ['/src/App.tsx', '/src/components/AgentOperationsCenter.tsx'],
      mergePermissions: true,
      contractStatus: 'active',
      createdAt: Date.now() - 300000
    });

    // Initialize locks based on active contracts
    for (const contract of this.contracts.values()) {
      if (contract.contractStatus === 'active') {
        for (const file of contract.exclusiveLockedFiles) {
          this.fileLocks.set(file, { agentId: contract.signeeAgentId, timestamp: Date.now() });
        }
      }
    }
  }

  /**
   * Registers a custom dynamic contract for future unregistered agents to automatically integrate.
   */
  requestContract(contract: WorkContract): boolean {
    // Assert if files are already locked
    for (const file of contract.exclusiveLockedFiles) {
      if (this.fileLocks.has(file)) {
        const holder = this.fileLocks.get(file)!;
        if (holder.agentId !== contract.signeeAgentId) {
          // File lock collision. Unable to approve contract.
          return false;
        }
      }
    }

    // Provision contract and assign locks
    this.contracts.set(contract.contractId, contract);
    if (contract.contractStatus === 'active') {
      for (const file of contract.exclusiveLockedFiles) {
        this.fileLocks.set(file, { agentId: contract.signeeAgentId, timestamp: Date.now() });
      }
    }
    return true;
  }

  releaseContract(contractId: string) {
    const contract = this.contracts.get(contractId);
    if (contract) {
      contract.contractStatus = 'fulfilled';
      for (const file of contract.exclusiveLockedFiles) {
        this.fileLocks.delete(file);
      }
    }
  }

  getContracts(): WorkContract[] {
    return Array.from(this.contracts.values());
  }

  getActiveLocks() {
    return Array.from(this.fileLocks.entries()).map(([filePath, lock]) => ({
      filePath,
      agentId: lock.agentId,
      timestamp: lock.timestamp
    }));
  }

  getFileOwner(filePath: string): string | null {
    const lock = this.fileLocks.get(filePath);
    return lock ? lock.agentId : null;
  }
}
