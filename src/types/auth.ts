export type UserRole = 
  | 'public_user' 
  | 'developer' 
  | 'reviewer' 
  | 'admin' 
  | 'super_admin' 
  | 'system_agent'
  | 'infra_admin'
  | 'designer'
  | 'qa'
  | 'client';

export type Permission = 
  | 'repo:read' | 'repo:write' | 'repo:admin' | 'repo:import'
  | 'upload:create' | 'upload:execute' | 'upload:delete'
  | 'runtime:use' | 'runtime:admin'
  | 'workflow:execute' | 'workflow:admin'
  | 'approval:grant' | 'approval:manage'
  | 'commit:push' | 'merge:request' | 'merge:approve'
  | 'deploy:execute' | 'deploy:admin'
  | 'infra:read' | 'infra:write'
  | 'secret:read' | 'secret:manage'
  | 'config:read' | 'config:write'
  | 'audit:read'
  | 'url:fetch';

export interface PermissionGrant {
  permission: Permission;
  scope: 'global' | 'workspace' | 'project' | 'repository';
  resourceId?: string;
}

export interface ExternalWorkspaceConfig {
  enabled?: boolean;
  externalChatEnabled: boolean;
  autoProvisionSpaces: boolean;
  visibilityRules: 'Public' | 'Project Members Only' | 'Admin Only' | 'rbac_strict' | 'rbac_relaxed' | string;
  rbacEnforcement?: 'Strict' | 'Relaxed';
  notificationLevel?: 'All' | 'High' | 'None';
  allowedDomains?: string[];
}

export interface AccessAuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  action: string;
  resourceId?: string;
  resourceType: string;
  status: 'allowed' | 'denied';
  errorDetails?: string;
  role: UserRole;
}

export interface PasswordResetToken {
  id: string;
  email: string;
  token: string;
  expiresAt: number;
}

export interface UserInvite {
  id: string;
  inviteId: string; // Double bind security ID
  email: string;
  token: string;
  role: UserRole;
  invitedBy: string;
  invitedAt: number;
  expiresAt: number;
  acceptedAt?: number | null;
  status: 'Pending' | 'Accepted' | 'Expired' | 'Revoked' | 'Resent' | 'Failed';
  assignedRole: UserRole;
  assignedPermissions: string[];
  assignedProjects: string[];
  assignedWorkspaces: string[];
  MFACompleted: boolean;
  onboardingCompleted: boolean;
  permissionSnapshot?: string[]; // Part 6 snapshotted capabilities
  used: boolean;
  tempPassword?: string;
  mfaEnrolled?: boolean;
  projectId?: string;
}

export interface MFAConfig {
  secret: string;
  qrCode: string; // Base64 or URL
  backupCodes: string[];
  enabled: boolean;
  enrolledAt?: number;
}

export type UserStatus = 'Invited' | 'Pending MFA' | 'Pending Acceptance' | 'Active' | 'Suspended' | 'Revoked' | 'Archived' | 'pending_activation';

export interface UserGovernance {
  dailyTokenQuota: number;
  monthlyTokenQuota?: number;
  enhancedRuntimeAccess: boolean;
  gpuAccess: boolean;
  multimodalAccess: boolean;
  websiteAnalysisAccess: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  initials: string;
  status?: UserStatus;
  revoked?: boolean;
  active?: boolean;
  portals?: string[];
  twofa?: boolean;
  verified?: boolean;
  online?: boolean;
  lastActiveAt?: string;
  avatar?: string;
  invitedAt?: number;
  invitedBy?: string;
  acceptedAt?: number;
  suspendedAt?: number;
  revokedAt?: number;
  archivedAt?: number;
  stats?: {
    chats: number;
    projects: number;
    credits: number;
    requestCount?: number;
    lastActivityAt?: number;
  };
  tokensIn?: number;
  tokensOut?: number;
  permissions?: PermissionGrant[];
  governance?: UserGovernance;
  _db?: DbMetadata;
}

export type SyncState = 'synced' | 'pending' | 'syncing' | 'error' | 'local_only';

export interface DbMetadata {
  createdAt: number;
  updatedAt: number;
  syncState: SyncState;
  version: number;
  lastSyncedAt?: number;
  idempotencyKey?: string;
  source: 'local' | 'cloud';
}
