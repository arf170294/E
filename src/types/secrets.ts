import { UserRole } from "./auth";

export interface RedactedSecret {
  key: string;
  label: string;
  scope: 'global' | 'project' | 'user' | 'connector';
  ownerId?: string;
  updatedAt: number;
}

export interface SecretAccessRequest {
  secretId: string;
  actorId: string;
  actorRole: UserRole;
  purpose: string;
}
