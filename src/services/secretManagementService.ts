import { persistenceService } from "./persistenceService";
import { governanceService } from "./governanceService";
import { RedactedSecret, User, UserRole } from "../types";

class SecretManagementService {
  private SECRETS_METADATA_KEY = 'edya_secrets_metadata';

  /**
   * Secret Redaction Logic (Part 2)
   */
  redact(content: string): string {
    if (!content) return content;
    
    // Patterns for common secrets
    const patterns = [
      /(api[_-]key|secret|password|token|auth|credential|sk-|pk-)[=: ]+([a-zA-Z0-9\-_.~]{8,})/gi,
      /([a-zA-Z0-9\-_]{20,}\.[a-zA-Z0-9\-_]{6,}\.[a-zA-Z0-9\-_]{27,})/g, // JWT-like
      /(AIzaSy[A-Za-z0-9_-]{33})/g, // External API Key
    ];

    let redacted = content;
    patterns.forEach(pattern => {
      redacted = redacted.replace(pattern, (match, p1, p2) => {
        // if it's a key-value pair, keep the key
        if (p1 && p2) return `${p1}: [REDACTED]`;
        return '[REDACTED]';
      });
    });

    return redacted;
  }

  /**
   * Secure Secret Storage & Access (Part 2)
   */
  async saveSecret(user: User, key: string, label: string, value: string, scope: RedactedSecret['scope'] = 'global', projectId?: string): Promise<void> {
    if (user.role === 'reviewer' || user.role === 'public_user') {
      throw new Error("SECRET_ACCESS_DENIED: role insufficient to manage secrets.");
    }

    if (scope === 'global' && user.role !== 'super_admin' && user.role !== 'admin') {
      throw new Error("SECRET_ACCESS_DENIED: Only Admins can manage global secrets.");
    }

    // Storage is simulated with persistenceService.saveSecret (internal to persistence)
    await persistenceService.saveSecret(key, value);

    const metadata: RedactedSecret = {
      key,
      label,
      scope,
      ownerId: projectId || user.id,
      updatedAt: Date.now()
    };

    const allMetadata = await this.listSecretsMetadata();
    const index = allMetadata.findIndex(m => m.key === key);
    if (index >= 0) allMetadata[index] = metadata;
    else allMetadata.push(metadata);

    await persistenceService.saveUIState(this.SECRETS_METADATA_KEY, allMetadata);

    await governanceService.logSystemEvent({
      timestamp: Date.now(),
      type: 'SECURITY_AUDIT',
      severity: 'INFO',
      principalId: user.id,
      principalName: user.name,
      action: 'SECRET_SAVED',
      metadata: { key, label, scope, projectId }
    } as any);
  }

  async listSecretsMetadata(): Promise<RedactedSecret[]> {
    return await persistenceService.getUIState<RedactedSecret[]>(this.SECRETS_METADATA_KEY) || [];
  }

  /**
   * Secret Access Controls (Part 2)
   */
  async getSecretValue(user: User, key: string): Promise<string | null> {
    const metadata = (await this.listSecretsMetadata()).find(m => m.key === key);
    if (!metadata) return null;

    // RBAC check
    if (user.role === 'reviewer' || user.role === 'public_user') return null;

    if (metadata.scope === 'global' && user.role === 'developer') {
        // Developers can use secrets but not see them? 
        // In this architecture, we return redacted for UI, but real for backend
        return '[REDACTED_ACCESS_ONLY]';
    }

    // Real implementation would fetch from vault
    const val = await persistenceService.getUIState<string>(`secret_${key}`);
    return val;
  }

  /**
   * Security Incident Detection (Part 2)
   */
  async scanForLeakedSecrets(content: string, user: User, context: string): Promise<void> {
    const redacted = this.redact(content);
    if (redacted !== content) {
      console.warn(`[SECURITY] Secret leak detected in ${context} by ${user.name}`);
      
      await governanceService.logSystemEvent({
        timestamp: Date.now(),
        type: 'SECURITY_INCIDENT',
        severity: 'CRITICAL',
        principalId: user.id || 'anonymous',
        principalName: user.name || 'Anonymous User',
        action: 'SECRET_LEAKAGE_DETECTED',
        metadata: { context, summary: 'Secret patterns identified in content' }
      } as any);
    }
  }
}

export const secretManagementService = new SecretManagementService();
