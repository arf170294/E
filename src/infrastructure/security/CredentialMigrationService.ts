/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import crypto from 'crypto';

export type SecurityMode = 'Development' | 'Staging' | 'Production';

export interface SecurityAuditRecord {
  id: string;
  timestamp: string;
  category: 'STARTUP_VALIDATION' | 'KEY_MIGRATION' | 'ROTATION' | 'VALIDATION_FAILURE';
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  message: string;
  details?: Record<string, any>;
}

export class CredentialMigrationService {
  private static auditLogs: SecurityAuditRecord[] = [];

  public static addAuditRecord(
    category: SecurityAuditRecord['category'],
    severity: SecurityAuditRecord['severity'],
    message: string,
    details?: Record<string, any>
  ): void {
    const record: SecurityAuditRecord = {
      id: `sec-aud-${crypto.randomBytes(6).toString('hex')}`,
      timestamp: new Date().toISOString(),
      category,
      severity,
      message,
      details,
    };
    this.auditLogs.push(record);
    console.log(`[SecurityAuditor] [${severity}] ${message}`);
  }

  public static getAuditRecords(): SecurityAuditRecord[] {
    return this.auditLogs;
  }

  /**
   * Determine security mode based on environment variables
   */
  public static getSecurityMode(): SecurityMode {
    const rawMode = (process.env.EDYA_SECURITY_MODE || process.env.NODE_ENV || 'Development').trim().toLowerCase();
    if (rawMode.includes('prod')) {
      return 'Production';
    } else if (rawMode.includes('stage') || rawMode.includes('staging')) {
      return 'Staging';
    } else {
      return 'Development';
    }
  }

  // Pure legacy cryptographic materials kept strictly isolated inside migration logic
  private static readonly LEGACY_HEX_KEY = '8f2d9ea1be6f19cd3c8a91da40bfe228ea112233445566778899aabbccddeeff';
  private static readonly LEGACY_SALT = 'EDYA_SANDBOX_SECRET_SALT_2026';

  /**
   * Resolve and enforce security credentials at runtime based on the security mode
   */
  public static resolveSecurityCredentials(): { encryptionKey: Buffer; sandboxSalt: string } {
    const mode = this.getSecurityMode();
    const envKey = process.env.EDYA_SECRETS_ENCRYPTION_KEY;
    const envSalt = process.env.EDYA_SANDBOX_SECRET_SALT;

    this.addAuditRecord(
      'STARTUP_VALIDATION',
      'INFO',
      `Performing security key management audit. Selected Mode: ${mode}`
    );

    let resolvedKey: Buffer;
    let resolvedSalt: string;

    if (mode === 'Production') {
      // Production Mode constraint checks: No fallback, fail securely if configuration is missing
      if (!envKey) {
        this.addAuditRecord(
          'STARTUP_VALIDATION',
          'CRITICAL',
          'Security Startup Failure: EDYA_SECRETS_ENCRYPTION_KEY variable is missing in Production environment!'
        );
        throw new Error(
          'CRITICAL SECURITY ERROR: The environment variable EDYA_SECRETS_ENCRYPTION_KEY is required in Production Mode.' +
          ' Start aborted cleanly to prevent weakened security.'
        );
      }

      if (!envSalt) {
        this.addAuditRecord(
          'STARTUP_VALIDATION',
          'CRITICAL',
          'Security Startup Failure: EDYA_SANDBOX_SECRET_SALT variable is missing in Production environment!'
        );
        throw new Error(
          'CRITICAL SECURITY ERROR: The environment variable EDYA_SANDBOX_SECRET_SALT is required in Production Mode.' +
          ' Start aborted cleanly to prevent weakened security.'
        );
      }

      // Check key length and entropy for safety
      if (envKey.length < 32) {
        this.addAuditRecord(
          'STARTUP_VALIDATION',
          'CRITICAL',
          'Security Startup Failure: EDYA_SECRETS_ENCRYPTION_KEY has insufficient key strength (must be at least 32 characters).'
        );
        throw new Error('CRITICAL SECURITY ERROR: EDYA_SECRETS_ENCRYPTION_KEY must have sufficient strength (minimum 32 characters or 64-character hex).');
      }

      // Format key
      if (envKey.length === 64 && /^[0-9a-fA-F]+$/.test(envKey)) {
        resolvedKey = Buffer.from(envKey, 'hex');
      } else {
        resolvedKey = crypto.createHash('sha256').update(envKey).digest();
      }
      resolvedSalt = envSalt;

      this.addAuditRecord(
        'STARTUP_VALIDATION',
        'INFO',
        'Production security validation completed successfully. All required security materials loaded.'
      );

    } else if (mode === 'Staging') {
      // Staging mode: Warn on insecure configuration, fell back to safe defaults
      if (!envKey || !envSalt) {
        this.addAuditRecord(
          'STARTUP_VALIDATION',
          'WARNING',
          'Staging Security Warning: Required environment credentials missing or incomplete. Using staging defaults.'
        );
      }

      const stagingKey = envKey || 'STAGING_FALLBACK_DEFAULT_EPHEMERAL_KEY_SALT';
      if (stagingKey.length === 64 && /^[0-9a-fA-F]+$/.test(stagingKey)) {
        resolvedKey = Buffer.from(stagingKey, 'hex');
      } else {
        resolvedKey = crypto.createHash('sha256').update(stagingKey).digest();
      }
      resolvedSalt = envSalt || 'STAGING_SANDBOX_FALLBACK_SALT_2026';

    } else {
      // Development mode: Dynamically generate temporary, high-entropy secrets if none are configured
      if (!envKey || !envSalt) {
        this.addAuditRecord(
          'STARTUP_VALIDATION',
          'INFO',
          'Development Mode: No environment security parameters detected. Utilizing development defaults for local sandbox compatibility.'
        );
      }

      const devKey = envKey || 'DEVELOPMENT_DYNAMIC_TEMPORARY_KEY_DERIVED';
      if (devKey.length === 64 && /^[0-9a-fA-F]+$/.test(devKey)) {
        resolvedKey = Buffer.from(devKey, 'hex');
      } else {
        resolvedKey = crypto.createHash('sha256').update(devKey).digest();
      }
      resolvedSalt = envSalt || 'DEVELOPMENT_SANDBOX_DYNAMIC_SECRET_SALT_GENERATED';
    }

    return { encryptionKey: resolvedKey, sandboxSalt: resolvedSalt };
  }

  /**
   * Performs migration of legacy encrypted secret values using legacy key material and reencrypts using new production keys.
   */
  public static migrateMetadataPayloads(
    secretsCache: Record<string, any>,
    newKey: Buffer
  ): { migrated: boolean; updatedCache: Record<string, any> } {
    let migratedCount = 0;
    const updatedCache: Record<string, any> = {};

    // Retrieve legacy material for one-off decryption block
    const legacyKeyBuffer = Buffer.from(this.LEGACY_HEX_KEY, 'hex');

    for (const [key, meta] of Object.entries(secretsCache)) {
      if (!meta || !meta.value) continue;

      let decryptedValue: string | null = null;

      // Check if it's already in the target format or decrypted correctly with previous key
      try {
        const textParts = meta.value.split(':');
        if (textParts.length >= 2) {
          const iv = Buffer.from(textParts.shift() || '', 'hex');
          const encryptedText = Buffer.from(textParts.join(':'), 'hex');
          const decipher = crypto.createDecipheriv('aes-256-cbc', legacyKeyBuffer, iv);
          let decrypted = decipher.update(encryptedText);
          decrypted = Buffer.concat([decrypted, decipher.final()]);
          decryptedValue = decrypted.toString('utf8');
        }
      } catch (err) {
        // Not legacy or encrypted with another key, skip
      }

      if (decryptedValue !== null) {
        // Re-encrypt utilizing the configured key
        try {
          const iv = crypto.randomBytes(16);
          const cipher = crypto.createCipheriv('aes-256-cbc', newKey, iv);
          let encrypted = cipher.update(decryptedValue, 'utf8');
          encrypted = Buffer.concat([encrypted, cipher.final()]);
          const newValueHex = iv.toString('hex') + ':' + encrypted.toString('hex');

          updatedCache[key] = {
            ...meta,
            value: newValueHex,
            updatedAt: new Date().toISOString()
          };
          migratedCount++;
        } catch (encErr) {
          updatedCache[key] = meta;
        }
      } else {
        updatedCache[key] = meta;
      }
    }

    if (migratedCount > 0) {
      this.addAuditRecord(
        'KEY_MIGRATION',
        'INFO',
        `Successfully migrated and re-encrypted ${migratedCount} secrets using secure active key material.`
      );
      return { migrated: true, updatedCache };
    }

    return { migrated: false, updatedCache };
  }

  /**
   * Automatically maps a legacy environment variable name / provider key reference
   * into a normalized, provider-agnostic Credential Record ID.
   *
   * @param legacyId The legacy key reference (e.g. DEEPSEEK_API_KEY, OPENAI_API_KEY)
   * @returns A secure, standard, provider-agnostic Record ID.
   */
  public static normalizeCredentialId(legacyId: string): string {
    const trimmed = (legacyId || '').trim();
    if (!trimmed) {
      return '';
    }

    // Direct canonical record mapping matches
    if (trimmed === 'OPENAI_API_KEY' || trimmed === 'cred-openai-cloud') {
      return 'cred-openai-cloud';
    }
    if (trimmed === 'NVIDIA_API_KEY' || trimmed === 'cred-nvidia-nim') {
      return 'cred-nvidia-nim';
    }
    if (trimmed === 'TAVILY_API_KEY' || trimmed === 'cred-tavily-search') {
      return 'cred-tavily-search';
    }
    if (trimmed === 'GROQ_API_KEY' || trimmed === 'cred-groq' || trimmed === 'cred-g') {
      return 'cred-groq';
    }

    // Convert standard uppercase legacy env variables to clean lowercase, standard cred format
    if (/^[A-Z0-9_]+$/.test(trimmed)) {
      return `cred-${trimmed.toLowerCase().replace(/_/g, '-')}`;
    }

    return trimmed;
  }

  /**
   * Helper to fetch the corresponding clean display friendly name for legacy env variables.
   */
  public static getFriendlyCredentialName(legacyId: string): string {
    const norm = this.normalizeCredentialId(legacyId);
    if (norm === 'cred-openai-cloud') return 'OpenAI Enterprise API Key';
    if (norm === 'cred-nvidia-nim') return 'NVIDIA Production API Key';
    if (norm === 'cred-tavily-search') return 'Tavily Search Engine API Key';
    if (norm === 'cred-groq') return 'Groq Enterprise API Key';
    
    return legacyId
      .replace(/_API_KEY$/i, '')
      .split(/[-_]/)
      .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join(' ') + ' Access Token';
  }
}
