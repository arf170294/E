/**
 * TRUST BOUNDARIES & INFRASTRUCTURE DOMAIN ISOLATION
 * Outlines the separate logical execution lanes for public runtimes, internal,
 * admin, self-hosted nodes, and standard enterprise orchestrations.
 */

import { User } from '../../types';

export type RuntimeDomain =
  | 'public_lane'
  | 'internal_lane'
  | 'orchestration_core'
  | 'admin_control'
  | 'self_hosted_node'
  | 'experimental_boundary'
  | 'governance_audit';

export interface DomainAllocation {
  id: string;
  domain: RuntimeDomain;
  workerPoolId: string;
  enforceMtls: boolean;
  isolationLevel: 'high' | 'maximum' | 'physical_host';
}

export class TrustBoundaries {
  private static instance: TrustBoundaries;

  private constructor() {}

  static getInstance(): TrustBoundaries {
    if (!TrustBoundaries.instance) {
      TrustBoundaries.instance = new TrustBoundaries();
    }
    return TrustBoundaries.instance;
  }

  /**
   * Assigns an execution target to a strict worker domain
   */
  allocateRuntimeDomain(user: User): DomainAllocation {
    const isPublic = user.role === 'public_user';
    const isAdmin = user.role === 'admin' || user.role === 'super_admin';

    if (isPublic) {
      return {
        id: `dom-pub-${user.id}`,
        domain: 'public_lane',
        workerPoolId: 'isolated-public-pool-alpha',
        enforceMtls: false,
        isolationLevel: 'maximum'
      };
    }

    if (isAdmin) {
      return {
        id: `dom-adm-${user.id}`,
        domain: 'admin_control',
        workerPoolId: 'privileged-control-pool-secure',
        enforceMtls: true,
        isolationLevel: 'physical_host'
      };
    }

    // Developer / Reviewer
    return {
      id: `dom-dev-${user.id}`,
      domain: 'orchestration_core',
      workerPoolId: 'standard-orchestrator-pool',
      enforceMtls: true,
      isolationLevel: 'high'
    };
  }

  /**
   * Enforces that public users can never share premium execution workers with internal operations
   */
  validateConnectionSharing(sourceDomain: RuntimeDomain, targetDomain: RuntimeDomain): boolean {
    if (sourceDomain === 'public_lane' && targetDomain === 'orchestration_core') {
      return false; // Disallowed to prevent cross-contamination
    }
    if (sourceDomain === 'public_lane' && targetDomain === 'admin_control') {
      return false; // Critical failure
    }
    return true;
  }
}
