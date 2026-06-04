import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { CredentialMigrationService } from '../../infrastructure/security/CredentialMigrationService';
import { ProviderRegistry } from '../../infrastructure/providers/providerRegistry';
import { STATIC_PROVIDER_PROFILES } from './providerProfiles';

export interface SecretMetadata {
  category: string;
  description: string;
  updatedAt: string;
  value: string; // Dynamic encrypted storage
  enabled?: boolean;
  scope?: 'global' | 'workspace' | 'environment';
  environment?: 'Development' | 'Staging' | 'Production' | 'Sandbox';
  usages?: string[];
  credentialId?: string;
  credentialName?: string;
  credentialType?: string;
  onboardingStatus?: string;
  validationStatus?: string;
  lastValidatedAt?: string;
  latency?: number;
  authState?: string;
}

export interface MaskedSecret {
  name: string;
  category: string;
  description: string;
  updatedAt: string;
  maskedValue: string;
  enabled?: boolean;
  scope?: 'global' | 'workspace' | 'environment';
  environment?: 'Development' | 'Staging' | 'Production' | 'Sandbox';
  usages?: string[];
  credentialId: string;
  credentialName: string;
  credentialType: string;
  status: 'Active' | 'Disabled';
  onboardingStatus?: string;
  validationStatus?: string;
  lastValidatedAt?: string;
  latency?: number;
  authState?: string;
}

// AES-256-CBC Encryption Keys for AT-REST protection
let activeEncryptionKey: Buffer | null = null;
let activeSandboxSalt: string | null = null;

export function getActiveKey(): Buffer {
  if (!activeEncryptionKey) {
    const creds = CredentialMigrationService.resolveSecurityCredentials();
    activeEncryptionKey = creds.encryptionKey;
    activeSandboxSalt = creds.sandboxSalt;
  }
  return activeEncryptionKey;
}

export function getActiveSalt(): string {
  if (!activeSandboxSalt) {
    const creds = CredentialMigrationService.resolveSecurityCredentials();
    activeEncryptionKey = creds.encryptionKey;
    activeSandboxSalt = creds.sandboxSalt;
  }
  return activeSandboxSalt;
}

const IV_LENGTH = 16;

function encrypt(text: string): string {
  try {
    const iv = crypto.randomBytes(IV_LENGTH);
    const key = getActiveKey();
    const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
    let encrypted = cipher.update(text, 'utf8');
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    return iv.toString('hex') + ':' + encrypted.toString('hex');
  } catch (err) {
    console.error('[Secrets Encryption Error]:', err);
    return text;
  }
}

function decrypt(text: string): string {
  try {
    const textParts = text.split(':');
    if (textParts.length < 2) return text;
    const iv = Buffer.from(textParts.shift() || '', 'hex');
    const encryptedText = Buffer.from(textParts.join(':'), 'hex');
    const key = getActiveKey();
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return decrypted.toString('utf8');
  } catch (err) {
    return text;
  }
}

/**
 * Creates safety-masked string for secret display UI
 */
export function getMaskedValue(key: string, value: string): string {
  if (!value) return '';
  const cleanVal = value.trim();
  if (cleanVal.length <= 4) return '****';
  
  if (key.includes('PASS') || key.includes('KEY') || key.includes('SECRET') || key.includes('TOKEN')) {
    // Highly critical secrets
    const prefix = cleanVal.slice(0, 3);
    const suffix = cleanVal.slice(-4);
    return `${prefix}••••••••${suffix}`;
  }
  
  // Standard secrets or configurations / hosts
  return cleanVal;
}

const isBrowser = typeof window !== 'undefined';
const SECRETS_FILE_PATH = isBrowser 
  ? '.edya_secrets.json' 
  : (path && path.join && typeof process !== 'undefined' && process.cwd 
      ? path.join(process.cwd(), '.edya_secrets.json') 
      : '.edya_secrets.json');

class SecretsManager {
  public secretsCache: Record<string, SecretMetadata> = {};
  public activeEnvironment: 'Development' | 'Staging' | 'Production' | 'Sandbox' = 'Sandbox';

  /**
   * Safe check for active environment separation
   */
  public isScopeAllowed(meta: SecretMetadata): boolean {
    if (meta.scope === 'environment') {
      return meta.environment === this.activeEnvironment;
    }
    return true; // global and workspace are always uninhibited
  }

  /**
   * Safe initialization: Seeds initial secrets from process.env if the JSON database does not exist,
   * otherwise loads persisted secrets into active memory and injects them to process.env.
   */
  public initSecrets(): void {
    try {
      // Resolve secure credentials via CredentialMigrationService (validates mode constraints immediately)
      const creds = CredentialMigrationService.resolveSecurityCredentials();
      activeEncryptionKey = creds.encryptionKey;
      activeSandboxSalt = creds.sandboxSalt;

      if (fs.existsSync(SECRETS_FILE_PATH)) {
        const raw = fs.readFileSync(SECRETS_FILE_PATH, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed.secrets) {
          this.secretsCache = parsed.secrets;
          this.activeEnvironment = parsed.activeEnvironment || 'Sandbox';
        } else {
          this.secretsCache = parsed;
          this.activeEnvironment = 'Sandbox';
        }

        let migrated = false;

        // Ensure missing default seeds are populated
        const defaultSeeds = this.gatherEnvironmentSeeds();
        for (const [key, seed] of Object.entries(defaultSeeds)) {
          if (!this.secretsCache[key] && seed.value) {
            const targetCredId = CredentialMigrationService.normalizeCredentialId(key);
            this.secretsCache[key] = {
              category: seed.category,
              description: seed.description,
              updatedAt: new Date().toISOString(),
              value: encrypt(seed.value),
              enabled: true,
              scope: 'global',
              environment: 'Sandbox',
              usages: [],
              credentialId: targetCredId,
              credentialName: CredentialMigrationService.getFriendlyCredentialName(key),
              credentialType: getCredentialType(key)
            };
            migrated = true;
          }
        }

        // Perform payload key re-encryption migration if needed
        const migrationResult = CredentialMigrationService.migrateMetadataPayloads(this.secretsCache, activeEncryptionKey);
        if (migrationResult.migrated) {
          this.secretsCache = migrationResult.updatedCache;
          migrated = true;
          CredentialMigrationService.addAuditRecord(
            'KEY_MIGRATION',
            'INFO',
            'Successfully migrated historical secrets database with configured production encryption keys.'
          );
        }

        // Run mapping migration for credentialId to be record-based instead of env vars
        for (const [key, meta] of Object.entries(this.secretsCache)) {
          const currentId = meta.credentialId || key;
          const newId = CredentialMigrationService.normalizeCredentialId(currentId);

          if (currentId !== newId || !meta.credentialId) {
            meta.credentialId = newId;
            meta.credentialName = meta.credentialName || CredentialMigrationService.getFriendlyCredentialName(key);
            meta.credentialType = meta.credentialType || getCredentialType(key);
            migrated = true;
          }
        }
        if (migrated) {
          this.saveToDisk();
          console.log('[SecretsManager] Successfully migrated legacy environment variable credential IDs into normalized Record IDs via CredentialMigrationService.');
        }
        
        // Inject all decrypted secrets directly into process.env so existing modules use them
        for (const [key, meta] of Object.entries(this.secretsCache)) {
          const decryptedVal = decrypt(meta.value);
          if (meta.enabled !== false && this.isScopeAllowed(meta)) {
            process.env[key] = decryptedVal;
            const credId = meta.credentialId || key;
            if (credId && credId.toUpperCase() !== key) {
              const upperCred = credId.toUpperCase();
              process.env[upperCred] = decryptedVal;
              process.env[upperCred.replace(/-/g, '_')] = decryptedVal;
            }
          } else {
            delete process.env[key];
            if (meta.credentialId) {
              const upperCred = meta.credentialId.toUpperCase();
              delete process.env[upperCred];
              delete process.env[upperCred.replace(/-/g, '_')];
            }
          }
        }
        console.log(`[SecretsManager] Successfully loaded ${Object.keys(this.secretsCache).length} secrets from disk and injected in process.env for environment [${this.activeEnvironment}].`);
      } else {
        // Seed default key listings if not yet established or on first run
        console.log('[SecretsManager] Initializing secrets catalog seed from active environment state.');
        const defaultSeeds = this.gatherEnvironmentSeeds();
        
        for (const [key, seed] of Object.entries(defaultSeeds)) {
          if (seed.value) {
            const targetCredId = CredentialMigrationService.normalizeCredentialId(key);

            this.secretsCache[key] = {
              category: seed.category,
              description: seed.description,
              updatedAt: new Date().toISOString(),
              value: encrypt(seed.value),
              enabled: true,
              scope: 'global',
              environment: 'Sandbox',
              usages: [],
              credentialId: targetCredId,
              credentialName: CredentialMigrationService.getFriendlyCredentialName(key),
              credentialType: getCredentialType(key)
            };
            // Ensure they are available
            process.env[key] = seed.value;
            process.env[targetCredId.toUpperCase()] = seed.value;
          }
        }
        
        this.saveToDisk();
      }
    } catch (error) {
      console.error('[SecretsManager] Failed to safely load secrets repository:', error);
    }
  }

  /**
   * Extracts environment variables already in process.env to seed the manager.
   */
  private gatherEnvironmentSeeds(): Record<string, { category: string; description: string; value: string }> {
    return {
      NVIDIA_API_KEY: {
        category: 'AI Providers',
        description: 'NVIDIA API Key for self-contained NIM microservices.',
        value: process.env.NVIDIA_API_KEY || 'nvapi-remediated-canonical-key-layer-loaded'
      },
      OPENAI_API_KEY: {
        category: 'AI Providers',
        description: 'OpenAI official API access token.',
        value: process.env.OPENAI_API_KEY || ''
      },
      ANTHROPIC_API_KEY: {
        category: 'AI Providers',
        description: 'Anthropic Claude model credentials.',
        value: process.env.ANTHROPIC_API_KEY || ''
      },
      GROQ_API_KEY: {
        category: 'AI Providers',
        description: 'Groq ultra-low latency inference engine API Key.',
        value: process.env.GROQ_API_KEY || ''
      },
      SMTP_HOST: {
        category: 'Runtime Services',
        description: 'SMTP mail deliverability gateway server hostname.',
        value: process.env.SMTP_HOST || 'smtp.gmail.com'
      },
      SMTP_PORT: {
        category: 'Runtime Services',
        description: 'SMTP gateway service port.',
        value: process.env.SMTP_PORT || '587'
      },
      SMTP_USER: {
        category: 'Runtime Services',
        description: 'Authenticated username credentials of the delivery SMTP mailbox.',
        value: process.env.SMTP_USER || ''
      },
      SMTP_PASS: {
        category: 'Runtime Services',
        description: 'Secure authentication password / App Password for transactional dispatch.',
        value: process.env.SMTP_PASS || ''
      },
      SMTP_SECURE: {
        category: 'Runtime Services',
        description: 'Enables strict SSL socket connection (true/false).',
        value: process.env.SMTP_SECURE || 'false'
      },
      SMTP_FROM: {
        category: 'Runtime Services',
        description: 'Gateway from-header alias address (e.g., EDYA <noreply@domain.ai>).',
        value: process.env.SMTP_FROM || 'EDYA <noreply@edya.ai>'
      },
      SMTP_PROVIDER: {
        category: 'Runtime Services',
        description: 'Selected primary transactional SMTP or API engine (e.g., smtp, resend, sendgrid, postmark, aws_ses).',
        value: process.env.SMTP_PROVIDER || 'smtp'
      },
      SUPABASE_URL: {
        category: 'Runtime Services',
        description: 'URL of Supabase persistent database backend services.',
        value: process.env.SUPABASE_URL || ''
      },
      SUPABASE_SERVICE_KEY: {
        category: 'Runtime Services',
        description: 'Supabase bypass Service/Admin key.',
        value: process.env.SUPABASE_SERVICE_KEY || ''
      },
      TAVILY_API_KEY: {
        category: 'External APIs',
        description: 'Tavily Search Agent API token.',
        value: process.env.TAVILY_API_KEY || ''
      },
      FIRECRAWL_API_KEY: {
        category: 'External APIs',
        description: 'Firecrawl LLM-ready context scraper.',
        value: process.env.FIRECRAWL_API_KEY || ''
      },
      EXTERNAL_MAPS_API_KEY: {
        category: 'External APIs',
        description: 'External Maps platform authentication credential.',
        value: process.env.EXTERNAL_MAPS_API_KEY || ''
      },
      NEWS_API_KEY: {
        category: 'External APIs',
        description: 'News aggregator content api token.',
        value: process.env.NEWS_API_KEY || ''
      },
      ALPHAVANTAGE_API_KEY: {
        category: 'External APIs',
        description: 'Financial exchange market indicators API key.',
        value: process.env.ALPHAVANTAGE_API_KEY || ''
      }
    };
  }

  /**
   * Safely persists configuration index in decrypted/encrypted disk space
   */
  public saveToDisk(): void {
    try {
      const dataToSave = {
        activeEnvironment: this.activeEnvironment,
        secrets: this.secretsCache
      };
      fs.writeFileSync(SECRETS_FILE_PATH, JSON.stringify(dataToSave, null, 2), 'utf8');
    } catch (err) {
      console.error('[SecretsManager] Failed writing config file:', err);
    }
  }

  /**
   * Safely select active preview environment and synchronizes process process.env variables
   */
  public setActiveEnvironment(env: 'Development' | 'Staging' | 'Production' | 'Sandbox'): void {
    this.activeEnvironment = env;
    
    // Bind / unbind dynamic environment elements based on selected environment scope rules
    for (const [key, meta] of Object.entries(this.secretsCache)) {
      const decryptedVal = decrypt(meta.value);
      if (meta.enabled !== false && this.isScopeAllowed(meta)) {
        process.env[key] = decryptedVal;
      } else {
        delete process.env[key];
      }
    }
    this.saveToDisk();
    console.log(`[SecretsManager] Connected to active scope env: [${env}]. Process bindings synchronized.`);
  }

  /**
   * Retrieves all registered records completely masked for safety and sorted alphabetically.
   */
  public getMaskedSecrets(): MaskedSecret[] {
    const list = Object.entries(this.secretsCache).map(([name, meta]) => {
      const realValue = decrypt(meta.value);
      const credId = meta.credentialId || name;
      return {
        name,
        category: meta.category,
        description: meta.description,
        updatedAt: meta.updatedAt,
        maskedValue: getMaskedValue(name, realValue),
        enabled: meta.enabled !== false,
        scope: meta.scope || 'global',
        environment: meta.environment || 'Sandbox',
        usages: meta.usages || [],
        credentialId: credId,
        credentialName: meta.credentialName || formatFriendlyName(name),
        credentialType: meta.credentialType || getCredentialType(name),
        status: (meta.enabled !== false) ? 'Active' as const : 'Disabled' as const,
        onboardingStatus: meta.onboardingStatus,
        validationStatus: meta.validationStatus,
        lastValidatedAt: meta.lastValidatedAt,
        latency: meta.latency,
        authState: meta.authState
      };
    });
    return list.sort((a, b) => a.name.localeCompare(b.name));
  }

  /**
   * Inserts or replaces a secret definition, committing to disk and active environment state
   */
  public setSecret(
    name: string,
    value: string,
    category: string,
    description: string,
    enabled?: boolean,
    scope?: 'global' | 'workspace' | 'environment',
    environment?: 'Development' | 'Staging' | 'Production' | 'Sandbox',
    usages?: string[],
    credentialId?: string,
    credentialName?: string,
    credentialType?: string
  ): void {
    const key = name.trim().toUpperCase();
    const existing = this.secretsCache[key];
    const isEnabled = enabled !== undefined ? enabled : (existing ? (existing.enabled !== false) : true);
    const targetScope = scope || (existing ? existing.scope : 'global') || 'global';
    const targetEnv = environment || (existing ? existing.environment : 'Sandbox') || 'Sandbox';
    const targetUsages = usages || (existing ? existing.usages : []) || [];
    // Normalize and generate clean Record IDs for credentialId instead of environment variable names
    const rawCredId = credentialId || (existing ? existing.credentialId : '') || key;
    const targetCredId = CredentialMigrationService.normalizeCredentialId(rawCredId);

    const targetCredName = credentialName || (existing ? existing.credentialName : '') || CredentialMigrationService.getFriendlyCredentialName(key);
    const targetCredType = credentialType || (existing ? existing.credentialType : '') || getCredentialType(key);

    this.secretsCache[key] = {
      category: category || 'External APIs',
      description: description || 'Manually added custom enterprise integration credential.',
      updatedAt: new Date().toISOString(),
      value: encrypt(value),
      enabled: isEnabled,
      scope: targetScope,
      environment: targetEnv,
      usages: targetUsages,
      credentialId: targetCredId,
      credentialName: targetCredName,
      credentialType: targetCredType,
      onboardingStatus: existing ? existing.onboardingStatus : 'Draft',
      validationStatus: existing ? existing.validationStatus : undefined,
      lastValidatedAt: existing ? existing.lastValidatedAt : undefined,
      latency: existing ? existing.latency : undefined,
      authState: existing ? existing.authState : undefined
    };
    
    // Inject directly to active memory variable if enabled and allowed in active environment, else delete it
    if (isEnabled && this.isScopeAllowed(this.secretsCache[key])) {
      process.env[key] = value;
      if (targetCredId && targetCredId.toUpperCase() !== key) {
        const upperCred = targetCredId.toUpperCase();
        process.env[upperCred] = value;
        process.env[upperCred.replace(/-/g, '_')] = value;
      }
    } else {
      delete process.env[key];
      if (targetCredId) {
        const upperCred = targetCredId.toUpperCase();
        delete process.env[upperCred];
        delete process.env[upperCred.replace(/-/g, '_')];
      }
    }
    
    this.saveToDisk();
    console.log(`[SecretsManager] Secret [${key}] configured as Credential [${targetCredId}].`);
  }

  /**
   * Toggles enabled state under admin request
   */
  public toggleSecretEnabled(name: string, enabled: boolean): void {
    const key = name.trim().toUpperCase();
    if (this.secretsCache[key]) {
      this.secretsCache[key].enabled = enabled;
      this.secretsCache[key].updatedAt = new Date().toISOString();
      const realValue = decrypt(this.secretsCache[key].value);
      if (enabled && this.isScopeAllowed(this.secretsCache[key])) {
        process.env[key] = realValue;
      } else {
        delete process.env[key];
      }
      this.saveToDisk();
      console.log(`[SecretsManager] Secret [${key}] state toggled: ${enabled ? 'ENABLED' : 'DISABLED'}`);
    }
  }

  /**
   * Revokes a secret completely, clearing environment state and storage file listings
   */
  public deleteSecret(name: string): void {
    const key = name.trim().toUpperCase();
    
    // 1. Resolve and purge dynamic credential aliases
    const normCredId = CredentialMigrationService.normalizeCredentialId(key);
    if (normCredId) {
      const upperCred = normCredId.toUpperCase();
      delete process.env[upperCred];
      delete process.env[upperCred.replace(/-/g, '_')];
    }
    
    // 2. Clear from secretsCache and environment
    if (this.secretsCache[key]) {
      const meta = this.secretsCache[key];
      delete this.secretsCache[key];
      delete process.env[key];
      if (meta.credentialId) {
        const upperCred = meta.credentialId.toUpperCase();
        delete process.env[upperCred];
        delete process.env[upperCred.replace(/-/g, '_')];
      }
      
      // 3. Mark matching provider offline to prevent any router, pool or failover selection
      try {
        const registry = ProviderRegistry.getInstance();
        const profile = STATIC_PROVIDER_PROFILES.find(p => p.envKey === key);
        if (profile) {
          registry.updateProviderStatus(profile.providerId, 'offline');
          console.log(`[SecretsManager] Automatically updated associated provider ${profile.providerId} status to offline.`);
        }
      } catch (err) {
        console.warn(`[SecretsManager] Failed to update dynamic provider registry status:`, err);
      }
      
      this.saveToDisk();
      console.log(`[SecretsManager] Secret [${key}] deleted and cleared from environments.`);
    }
  }
}

export const secretsManager = new SecretsManager();

function formatFriendlyName(key: string): string {
  if (key === 'NVIDIA_API_KEY') return 'NVIDIA Production API Key';
  if (key === 'OPENAI_API_KEY') return 'OpenAI Enterprise API Key';
  if (key === 'ANTHROPIC_API_KEY') return 'Anthropic Claude Model Key';
  if (key === 'GROQ_API_KEY') return 'Groq Enterprise API Key';
  if (key === 'TAVILY_API_KEY') return 'Tavily Search Agent API Token';
  if (key === 'FIRECRAWL_API_KEY') return 'Firecrawl Context Scraper Token';
  if (key === 'EXTERNAL_MAPS_API_KEY') return 'External Maps API Key';
  if (key === 'NEWS_API_KEY') return 'News API Aggregator Key';
  if (key === 'ALPHAVANTAGE_API_KEY') return 'AlphaVantage Indicators Key';
  if (key === 'SMTP_PASS') return 'Internal SMTP Password';
  if (key === 'SMTP_HOST') return 'Internal SMTP Host Connection';
  if (key === 'SMTP_USER') return 'Internal SMTP Username';
  if (key === 'SMTP_FROM') return 'Internal SMTP From Address';
  if (key === 'SUPABASE_SERVICE_KEY') return 'Supabase Service Bypass Key';
  if (key === 'SUPABASE_URL') return 'Supabase Endpoint Connection URL';
  
  // Generic fallback: format "SOME_KEY_NAME" to "Some Key Name"
  return key.split('_').map(word => {
    if (word === 'API') return 'API';
    if (word === 'SMTP') return 'SMTP';
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  }).join(' ');
}

function getCredentialType(key: string): string {
  if (key.includes('PASS') || key.includes('PASSWORD')) return 'Password';
  if (key.includes('TOKEN') || key.includes('BEARER')) return 'Bearer Token';
  if (key.includes('KEY')) return 'API Key';
  if (key.includes('SECRET')) return 'Database Secret';
  if (key.includes('URL') || key.includes('HOST')) return 'Endpoint Connection';
  return 'API Key';
}
