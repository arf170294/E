/**
 * EDYA GIT INTEGRATION ARCHITECTURE DEFINITIONS
 * Strict separation of Platform Git (super_admin owned/managed)
 * and User Git (individual workspace/personal credentials) layers.
 */

import { UserRole } from "./auth";

/**
 * Platform Git Configuration Data Model
 * Purpose: Enterprise Git credentials for organization, templates, and core systems.
 * Owner constraint: Must be super_admin.
 */
export interface PlatformGitConfig {
  platformGitId: string;
  provider: 'github' | 'gitlab' | 'bitbucket' | string;
  connectionStatus: 'connected' | 'disconnected' | 'error' | string;
  repositoryScope: 'organisation' | 'all' | 'restricted' | string;
  ownerRole: 'super_admin';
  organizationName?: string;
  clientId?: string;
  authEmail?: string;
  allowedDomains?: string[];
  createdAt: string;
  updatedAt: string;
}

/**
 * User Git Credentials/Connection Data Model
 * Purpose: Private/personal git credentials for developer builds and personal exports.
 * Owner constraint: Individual User.
 */
export interface UserGitConfig {
  userGitId: string;
  userId: string;
  provider: 'github' | 'gitlab' | 'bitbucket' | string;
  connectionStatus: 'connected' | 'disconnected' | 'error' | string;
  repositoryScope: 'personal' | 'all' | 'restricted' | string;
  username?: string;
  authEmail?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Unified Shielded Git Credential Entry
 * Ensures tokens are completely isolated key-value configurations never shared between scopes.
 */
export interface ShieldedGitCredential {
  credentialId: string;
  ownerId: 'platform_org' | string; // 'platform_org' or specific userId
  tokenType: 'pat' | 'oauth2' | 'deploy_key';
  encryptedAccessToken: string;
  scope: string[];
  expiresAt?: string;
}

export interface GitRepository {
  repositoryId: string;
  repositoryName: string;
  repositoryUrl: string;
  visibility: 'private' | 'public';
  ownerType: 'personal' | 'organisation';
  createdBy: string;
  createdAt: string;
}

export interface GitAuditLog {
  id: string;
  projectId: string;
  projectName?: string;
  repositoryId?: string;
  repositoryName?: string;
  action: 'Repository Linked' | 'Repository Locked' | 'Repository Unlock' | 'Repository Transfer' | 'Repository Reassignment' | 'Commit Created';
  performedBy: string;
  performedByRole: string;
  timestamp: string;
  details: string;
}

export interface GitCommit {
  id: string;
  projectId: string;
  projectName: string;
  repositoryId: string;
  repositoryName: string;
  branch: string;
  commitMessage: string;
  author: string;
  authorRole: string;
  timestamp: string;
  filesChanged: string[];
}


