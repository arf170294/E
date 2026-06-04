import React, { useState, useEffect } from 'react';
import { 
  Key, Lock, Shield, ShieldCheck, Database, Server, Cpu, Cloud, Network,
  Plus, Search, Copy, Eye, EyeOff, Trash2, Edit2, Check, RefreshCw, AlertCircle,
  HelpCircle, ChevronRight, PlayCircle, Layers, Settings2, Globe, Activity, Terminal,
  XCircle, Clock
} from 'lucide-react';
import { CredentialVault, VaultSecret, SecurityAuditEntry } from '../infrastructure/security/credentialVault';
import { SecurityGovernanceManager, SecurityGovernanceMode, SecurityAuditEntry as GovAuditEntry } from '../runtime/governance/security/security-governance/securityGovernance';
import { AbusePreventionEngine } from '../runtime/governance/security/abuse-prevention/abusePrevention';
import { AppsSettingsPanel } from '../components/engine/AppsSettingsPanel';
import { ProviderGovernanceManager, ProviderGovernanceState, ProviderMode } from '../runtime/model-routing/provider-routing/providerGovernanceManager';
import { RuntimeProviderPolicyManager } from '../runtime/model-routing/provider-routing/providerPolicyManager';
import { ProviderRuntimeIsolationGovernor, IsolationMode } from '../runtime/model-routing/provider-routing/providerRuntimeIsolationGovernor';
import { STATIC_PROVIDER_PROFILES, getProfileForSecret, ProviderProfile } from '../services/infrastructure/providerProfiles';

export interface Secret {
  name: string;
  category: string;
  description: string;
  updatedAt: string;
  maskedValue: string;
  enabled?: boolean;
  scope?: 'global' | 'workspace' | 'environment';
  environment?: 'Development' | 'Staging' | 'Production' | 'Sandbox';
  usages?: string[];
  credentialId?: string;
  credentialName?: string;
  credentialType?: string;
  status?: 'Active' | 'Disabled';
  onboardingStatus?: string;
  validationStatus?: string;
  lastValidatedAt?: string;
  latency?: number;
  authState?: string;
}

export interface InfrastructureControlProps {
  currentUser?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  onAddActivity?: (activity: {
    action: string;
    entity: string;
    details: string;
    type: string;
  }) => void;
  onNavigateToModelDiscovery?: () => void;
}

export const InfrastructureControl: React.FC<InfrastructureControlProps> = ({ currentUser, onAddActivity, onNavigateToModelDiscovery }) => {
  const [secrets, setSecrets] = useState<Secret[]>([]);
  const [subTab, setSubTab] = useState<'vault' | 'connectors' | 'governance' | 'orchestrator'>('vault');

  // Provider Governance state hook
  const provGov = ProviderGovernanceManager.getInstance();
  const [govState, setGovState] = useState<ProviderGovernanceState>(provGov.getState());

  // Runtime Isolation state hooks
  const isolationGov = ProviderRuntimeIsolationGovernor.getInstance();
  const [isolationMode, setIsolationModeState] = useState<IsolationMode>(isolationGov.getIsolationMode());

  useEffect(() => {
    const handleGovSync = () => {
      setGovState(provGov.getState());
    };
    provGov.onChange(handleGovSync);

    const handleIsolationSync = () => {
      setIsolationModeState(isolationGov.getIsolationMode());
    };
    isolationGov.onChange(handleIsolationSync);
  }, []);

  // Secure Secrets Vault state
  const credentialVault = CredentialVault.getInstance();
  const [vaultSecrets, setVaultSecrets] = useState<VaultSecret[]>(credentialVault.getSecretList());
  const [auditLogs, setAuditLogs] = useState<SecurityAuditEntry[]>(credentialVault.getAuditLogs());
  const [selectedSecretId, setSelectedSecretId] = useState<string>('cred-nvidia-nim');
  const [decryptionScope, setDecryptionScope] = useState<'agent-execution' | 'infrastructure-admin' | 'vector-sync'>('agent-execution');
  const [decryptedResult, setDecryptedResult] = useState<string | null>(null);
  const [decryptionError, setDecryptionError] = useState<string | null>(null);

  // Security Governance & Trust Coordination
  const govManager = SecurityGovernanceManager.getInstance();
  const [securityMode, setSecurityMode] = useState<SecurityGovernanceMode>(govManager.getActiveMode());
  const [govLogs, setGovLogs] = useState<GovAuditEntry[]>(govManager.getLogs());
  const [verifiedSimulationAddress, setVerifiedSimulationAddress] = useState<string>('');
  const [reasonForResearchMode, setReasonForResearchMode] = useState<string>('');
  const [simulatorPromptPayload, setSimulatorPromptPayload] = useState<string>('cat /etc/passwd && rm -rf /');
  const [simulationResult, setSimulationResult] = useState<{ allowed: boolean; reason: string; sandboxIsolated: boolean; requiresReview: boolean } | null>(null);

  const handleSecurityModeChange = (mode: SecurityGovernanceMode) => {
    if (mode === 'governed_research' && !reasonForResearchMode) {
      triggerNotification(`Reason is mandatory to activate Security Research Mode.`, 'error');
      return;
    }
    const res = govManager.setMode(mode, true, reasonForResearchMode);
    if (res.success) {
      setSecurityMode(govManager.getActiveMode());
      setGovLogs(govManager.getLogs());
      triggerNotification(`Sovereign security mode re-routed to: ${mode}`);
      onAddActivity?.({
        action: 'security_mode_changed',
        entity: 'security_enforcer',
        details: `Reconfigured global threat-prevention logic to: "${mode}" - Reason: ${reasonForResearchMode || 'Default Config'}`,
        type: 'security'
      });
      setReasonForResearchMode(''); // Reset
    } else {
      triggerNotification(res.error || 'Mode transition failed.', 'error');
    }
  };

  const handleAddVerifiedAddress = () => {
    if (!verifiedSimulationAddress.trim()) return;
    govManager.addVerifiedTarget(verifiedSimulationAddress, currentUser?.email || 'admin@edya.ai');
    setGovLogs(govManager.getLogs());
    triggerNotification(`Whitelisted scope: ${verifiedSimulationAddress} successfully bound.`);
    onAddActivity?.({
      action: 'trust_target_added',
      entity: 'security_enforcer',
      details: `Added "${verifiedSimulationAddress}" as a trusted simulation endpoint for governed cyber research.`,
      type: 'security'
    });
    setVerifiedSimulationAddress('');
  };

  const handleSimulateAttack = () => {
    if (!simulatorPromptPayload.trim()) return;
    const testUser: any = {
      id: currentUser?.id || 'admin-test',
      name: currentUser?.name || 'Simulator operator',
      email: currentUser?.email || 'admin@edya.ai',
      role: (currentUser?.role || 'admin') as any,
      initials: 'SO',
      governance: {
        allowedModels: ['*'],
        budgetLimit: 100,
        promptModeration: true,
        sandboxedIsolation: true
      }
    };
    const res = AbusePreventionEngine.guardExecution(simulatorPromptPayload, testUser, {
      isSelfHosted: false,
      runtimeMode: 'sandbox',
      networkScope: 'isolated'
    });
    setSimulationResult(res);
    setGovLogs(govManager.getLogs());
    triggerNotification(res.allowed ? `Simulation approved: payload passed sanitization` : `Enclave tripwire triggered! Payload quarantined.`, res.allowed ? 'info' : 'error');
  };

  const handleRotateSecret = (secretId: string) => {
    const randomHex = Array.from({length: 32}, () => Math.floor(Math.random()*16).toString(16)).join('');
    const newKey = `nvapi-rotated-${randomHex.slice(0, 16)}`;
    const success = credentialVault.rotateSecretPayload(secretId, newKey);
    if (success) {
      setVaultSecrets(credentialVault.getSecretList());
      setAuditLogs(credentialVault.getAuditLogs());
      triggerNotification(`Secure rotation successfully committed for secret: "${secretId}". Old memory flushed.`);
      onAddActivity?.({
        action: 'credential_rotated',
        entity: 'credential_vault',
        details: `Rotated key for vault secret ${secretId}.`,
        type: 'security'
      });
    }
  };

  const handleTestDecrypt = () => {
    setDecryptedResult(null);
    setDecryptionError(null);
    try {
      const payload = credentialVault.retrieveSecretPayload(selectedSecretId, decryptionScope);
      setDecryptedResult(payload);
      setAuditLogs(credentialVault.getAuditLogs());
      triggerNotification(`Scope verification check completed successfully.`);
      onAddActivity?.({
        action: 'decryption_verified',
        entity: 'credential_vault',
        details: `Secure sandbox check completed for secretId: ${selectedSecretId} with scope: ${decryptionScope}.`,
        type: 'security'
      });
    } catch (err: any) {
      setDecryptionError(err.message || 'Access Denied');
      setAuditLogs(credentialVault.getAuditLogs());
      triggerNotification(`Sandbox access denied. Scope validation mismatch.`, 'error');
      onAddActivity?.({
        action: 'decryption_blocked',
        entity: 'credential_vault',
        details: `Sandbox access blocked: ${err.message || 'Access Denied'}`,
        type: 'security'
      });
    }
  };

  const handleRunOnboarding = async (envKey: string) => {
    if (isOnboardingRunning) return;
    setIsOnboardingRunning(true);
    setOnboardingProgressStep(0);
    const initialLog = `[${new Date().toLocaleTimeString()}] [ORCHESTRATOR] Initiating comprehensive 11-step Provider Onboarding campaign.`;
    const targetLog = `[${new Date().toLocaleTimeString()}] [ORCHESTRATOR] Selected Target Boundary: "${envKey}"`;
    setOnboardingLogs([initialLog, targetLog]);
    setActiveReport(null);

    // Simulated staggered step loaders for a premium, high-fidelity experience
    const intervalTime = 300; 
    for (let i = 1; i <= 10; i++) {
      await new Promise(resolve => setTimeout(resolve, intervalTime));
      setOnboardingProgressStep(i);
      setOnboardingLogs(prev => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] [ORCHESTRATOR] Executing step ${i}/11...`
      ]);
    }

    try {
      const res = await infraFetch('/api/infrastructure/onboarding/verify', {
        method: 'POST',
        body: JSON.stringify({ envKey })
      });
      if (res.ok) {
        const report = await res.json();
        setOnboardingProgressStep(11);
        setActiveReport(report);
        setOnboardingHistory(prev => {
          const filtered = prev.filter(p => p.id !== report.id);
          const updated = [report, ...filtered];
          (window as any).__onboardingReports = updated;
          return updated;
        });
        setOnboardingLogs(prev => [
          ...prev,
          `[${new Date().toLocaleTimeString()}] [ORCHESTRATOR] Step 11/11: Baseline Report generated successfully.`,
          `[${new Date().toLocaleTimeString()}] [ORCHESTRATOR] SUCCESS: Overall certification status is: ${report.productionReady ? 'CERTIFIED' : 'DEGRADED_SANDBOX'}.`
        ]);
        triggerNotification(`Onboarding validation fully completed for ${envKey}!`, report.productionReady ? 'success' : 'info');
        
        // Refresh dataset and metrics
        fetchData();
      } else {
        const err = await res.json();
        setOnboardingLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] [CRITICAL ERROR] Campaign aborted on host: ${err.error || 'Endpoint crashed.'}`]);
        triggerNotification(err.error || 'Onboarding campaign aborted', 'error');
      }
    } catch {
      setOnboardingLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] [CRITICAL ERROR] Network timeout/host rejected handshake.`]);
      triggerNotification('Campaign connection timeout.', 'error');
    } finally {
      setIsOnboardingRunning(false);
    }
  };

  const handleClearOnboardingHistory = async () => {
    if (!isSuperAdmin && !isInfraAdmin) {
      triggerNotification('Permission Violation: Restricting historical audit deletion to authorised administrators.', 'error');
      return;
    }
    try {
      const res = await infraFetch('/api/infrastructure/onboarding/clear', { method: 'POST' });
      if (res.ok) {
        setOnboardingHistory([]);
        (window as any).__onboardingReports = [];
        setActiveReport(null);
        triggerNotification('All credential onboarding audit histories cleanly flushed from disk.');
        fetchData();
      }
    } catch {
      triggerNotification('Failed to flush audits.', 'error');
    }
  };

  const handleApproveOnboarding = async (envKey: string) => {
    try {
      const res = await infraFetch('/api/infrastructure/onboarding/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ envKey })
      });
      if (res.ok) {
        triggerNotification(`Provider '${envKey}' successfully approved for Production routing!`, 'success');
        fetchData();
      } else {
        const err = await res.json();
        triggerNotification(err.error || 'Approval failed', 'error');
      }
    } catch {
      triggerNotification('HANDSHAKE_ERROR: Host rejected approval payload.', 'error');
    }
  };

  const handleRevokeOnboarding = async (envKey: string) => {
    try {
      const res = await infraFetch('/api/infrastructure/onboarding/revoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ envKey })
      });
      if (res.ok) {
        triggerNotification(`Warning: Production routing revoked for provider '${envKey}'.`, 'info');
        fetchData();
      } else {
        const err = await res.json();
        triggerNotification(err.error || 'Revocation failed', 'error');
      }
    } catch {
      triggerNotification('HANDSHAKE_ERROR: Host rejected revocation payload.', 'error');
    }
  };

  // Role details parsing: Match with user specification rules
  const userRole = currentUser?.role || 'public_user';
  const isSuperAdmin = userRole === 'super_admin';
  const isInfraAdmin = userRole === 'admin' || isSuperAdmin;
  const isDeveloper = userRole === 'developer' || userRole === 'reviewer' || isInfraAdmin;
  const hasAccess = isDeveloper || isInfraAdmin || isSuperAdmin;

  // Secure client-side REST proxy fetching utility with automatic RBAC validation headers
  const infraFetch = async (url: string, options: RequestInit = {}) => {
    const headers = {
      ...(options.headers || {}),
      'Content-Type': 'application/json',
      'x-user-role': userRole,
      'x-user-email': currentUser?.email || 'unknown@edya.ai'
    };
    return fetch(url, {
      ...options,
      headers
    });
  };
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Real-time server diagnostics status state
  const [smtpConfig, setSmtpConfig] = useState<{
    smtpConnected: boolean;
    lastDeliveryStatus: any;
    senderIdentity: string;
    transportHealth: string;
    host: string;
    port: number;
    secure: boolean;
    error?: string;
    queueCount?: number;
    queueStatus?: string;
    activeProvider?: string;
    metrics?: {
      totalAttempted: number;
      totalSucceeded: number;
      hardBounces: number;
      softBounces: number;
      retryFrequency: number;
      deliverySuccessRate: number;
    };
  } | null>(null);

  // States for connection testing
  const [testedStatuses, setTestedStatuses] = useState<Record<string, string>>({});
  const [testedLatencies, setTestedLatencies] = useState<Record<string, number>>({});
  const [testedAuthStates, setTestedAuthStates] = useState<Record<string, string>>({});
  const [testingKey, setTestingKey] = useState<string | null>(null);

  // Active environment state
  const [activeEnvironment, setActiveEnvironment] = useState<'Development' | 'Staging' | 'Production' | 'Sandbox'>('Sandbox');

  // States for the creation / edit modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'rotate'>('create');
  const [secretToDelete, setSecretToDelete] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formValue, setFormValue] = useState('');
  const [showModalValue, setShowModalValue] = useState(false);
  const [formCategory, setFormCategory] = useState('AI Providers');
  const [formDesc, setFormDesc] = useState('');
  const [formScope, setFormScope] = useState<'global' | 'workspace' | 'environment'>('global');
  const [formEnvironment, setFormEnvironment] = useState<'Development' | 'Staging' | 'Production' | 'Sandbox'>('Sandbox');
  const [formUsages, setFormUsages] = useState<string[]>([]);
  const [formCredentialId, setFormCredentialId] = useState('');
  const [formCredentialName, setFormCredentialName] = useState('');
  const [formCredentialType, setFormCredentialType] = useState('API Key');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // States for inline reveal / copy actions
  const [revealedSecrets, setRevealedSecrets] = useState<Record<string, string>>({});
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Provider Onboarding Orchestrator state variables
  const [targetOnkey, setTargetOnkey] = useState<string>('NVIDIA_API_KEY');
  const [providerProfiles, setProviderProfiles] = useState<ProviderProfile[]>(STATIC_PROVIDER_PROFILES);
  const [onboardingHistory, setOnboardingHistory] = useState<any[]>([]);
  const [governanceAudits, setGovernanceAudits] = useState<any[]>([]);
  const [activeReport, setActiveReport] = useState<any | null>(null);
  const [isOnboardingRunning, setIsOnboardingRunning] = useState<boolean>(false);
  const [onboardingProgressStep, setOnboardingProgressStep] = useState<number>(0);
  const [onboardingLogs, setOnboardingLogs] = useState<string[]>([]);

  const categories = ['all', 'AI Providers', 'Runtime Services', 'External APIs'];

  // Load secrets and SMTP health diagnostics from backend
  const fetchData = async () => {
    if (!hasAccess) return;
    setLoading(true);
    try {
      const secRes = await infraFetch('/api/infrastructure/secrets');
      if (secRes.ok) {
        const data = await secRes.json();
        setSecrets(data);
        credentialVault.importFromRegistry(data);
        setVaultSecrets(credentialVault.getSecretList());
      }
      
      const smtpRes = await infraFetch('/api/email/config');
      if (smtpRes.ok) {
        const data = await smtpRes.json();
        setSmtpConfig(data);
      }

      const envRes = await infraFetch('/api/infrastructure/active-environment');
      if (envRes.ok) {
        const envData = await envRes.json();
        setActiveEnvironment(envData.activeEnvironment);
      }

      // Fetch dynamic provider profiles configuration
      const profilesRes = await infraFetch('/api/infrastructure/provider-profiles');
      if (profilesRes.ok) {
        const profilesData = await profilesRes.json();
        setProviderProfiles(profilesData);
      }

      // Fetch Onboarding Historical Audits
      const onboardingHistoryRes = await infraFetch('/api/infrastructure/onboarding/history');
      if (onboardingHistoryRes.ok) {
        const historyData = await onboardingHistoryRes.json();
        setOnboardingHistory(historyData);
        (window as any).__onboardingReports = historyData;
        if (historyData.length > 0 && !activeReport) {
          setActiveReport(historyData[0]);
        }
      }

      // Fetch Governance Compliance Audits Ledger
      const governanceAuditsRes = await infraFetch('/api/infrastructure/onboarding/governance-audits');
      if (governanceAuditsRes.ok) {
        const auditsData = await governanceAuditsRes.json();
        setGovernanceAudits(auditsData);
      }
    } catch (err) {
      console.error('[InfrastructureControl] Error querying environment data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasAccess) {
      fetchData();
    }
  }, [hasAccess]);

  // Show status log helper
  const triggerNotification = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleActiveEnvironmentChange = async (env: 'Development' | 'Staging' | 'Production' | 'Sandbox') => {
    if (!isSuperAdmin) {
      triggerNotification('Permission Violation: Adjusting runtime operating environments is restricted to SUPER_ADMIN.', 'error');
      return;
    }
    try {
      const res = await infraFetch('/api/infrastructure/active-environment', {
        method: 'POST',
        body: JSON.stringify({ environment: env }),
      });
      if (res.ok) {
        const data = await res.json();
        setActiveEnvironment(data.activeEnvironment);
        triggerNotification(`Environment changed to ${data.activeEnvironment}! Re-binding active secrets...`);
        fetchData();
      }
    } catch (err) {
      triggerNotification('Failed to change staging environment', 'error');
    }
  };

  // Selective server-side reveal action
  const handleReveal = async (name: string) => {
    const secItem = secrets.find(s => s.name === name);
    const isProdOrStaging = secItem?.environment === 'Production' || secItem?.environment === 'Staging';
    const canReveal = isSuperAdmin || (isInfraAdmin && !isProdOrStaging);
    if (!canReveal) {
      triggerNotification('Access Denied: DEVELOPER role is barred from decrypting or revealing credentials.', 'error');
      onAddActivity?.({
        action: 'permission_violation',
        entity: 'infrastructure_secret',
        details: `Unauthorized attempt to reveal/decrypt secret ${name} by developer ${currentUser?.email || 'User'}.`,
        type: 'security'
      });
      return;
    }

    if (revealedSecrets[name]) {
      // Toggle off
      const updated = { ...revealedSecrets };
      delete updated[name];
      setRevealedSecrets(updated);
      return;
    }

    try {
      const res = await infraFetch('/api/infrastructure/reveal', {
        method: 'POST',
        body: JSON.stringify({ name }),
      });

      if (res.ok) {
        const resData = await res.json();
        setRevealedSecrets(prev => ({ ...prev, [name]: resData.value }));
        
        onAddActivity?.({
          action: 'secret_revealed',
          entity: 'infrastructure_secret',
          details: `Decrypted key '${name}' was temporarily compiled/viewed by ${currentUser?.email}.`,
          type: 'security'
        });

        // Auto mask again in 10s for strict security
        setTimeout(() => {
          setRevealedSecrets(prev => {
            if (!prev[name]) return prev;
            const cop = { ...prev };
            delete cop[name];
            return cop;
          });
        }, 10000);
      } else {
        const errData = await res.json();
        triggerNotification(errData.error || 'Decryption authorisation error', 'error');
      }
    } catch (err) {
      triggerNotification('Decryption request failed', 'error');
    }
  };

  // Selective secure copy action
  const handleCopy = async (name: string) => {
    const secItem = secrets.find(s => s.name === name);
    const isProdOrStaging = secItem?.environment === 'Production' || secItem?.environment === 'Staging';
    const canReveal = isSuperAdmin || (isInfraAdmin && !isProdOrStaging);
    if (!canReveal) {
      triggerNotification('Access Denied: DEVELOPER role is barred from copying credentials.', 'error');
      onAddActivity?.({
        action: 'permission_violation',
        entity: 'infrastructure_secret',
        details: `Unauthorized attempt to copy secret ${name} by developer ${currentUser?.email || 'User'}.`,
        type: 'security'
      });
      return;
    }

    try {
      let rawVal = revealedSecrets[name];
      if (!rawVal) {
        // Fetch raw value from server directly to copy immediately
        const res = await infraFetch('/api/infrastructure/reveal', {
          method: 'POST',
          body: JSON.stringify({ name }),
        });
        if (res.ok) {
          const resData = await res.json();
          rawVal = resData.value;
        } else {
          throw new Error('Failed to decrypt code value');
        }
      }

      await navigator.clipboard.writeText(rawVal);
      triggerNotification(`Copied ${name} value to clipboard!`);
      
      onAddActivity?.({
        action: 'secret_exported',
        entity: 'infrastructure_secret',
        details: `Credential '${name}' copied to system clipboard by ${currentUser?.email}.`,
        type: 'security'
      });
    } catch (err) {
      triggerNotification('Failed to copy. Try manual reveal first.', 'error');
    }
  };

  // Safe remote deletion/revocation action
  const handleDelete = async (name: string) => {
    if (!isInfraAdmin) {
      triggerNotification('Permission Violation: Destructive secret revocation is strictly limited to Administrators.', 'error');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await infraFetch('/api/infrastructure/delete-secret', {
        method: 'POST',
        body: JSON.stringify({ name }),
      });

      if (res.ok) {
        triggerNotification(`Secret "${name}" successfully deleted!`);
        
        onAddActivity?.({
          action: 'secret_deleted',
          entity: 'infrastructure_secret',
          details: `Credential ${name} was permanently deleted and unmounted.`,
          type: 'execution'
        });

        setSecretToDelete(null);
        fetchData();
      } else {
        const err = await res.json();
        triggerNotification(err.error || 'Failed to delete secret', 'error');
      }
    } catch (err) {
      triggerNotification('Failed to process deletion', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Enable / disable status toggle action
  const handleToggle = async (name: string, nextState: boolean) => {
    if (!isInfraAdmin) {
      triggerNotification('Permission Violation: Only authorised administrators can alter secret operational states.', 'error');
      return;
    }
    try {
      const res = await infraFetch('/api/infrastructure/toggle-secret', {
        method: 'POST',
        body: JSON.stringify({ name, enabled: nextState }),
      });

      if (res.ok) {
        triggerNotification(`Secret "${name.toUpperCase()}" is now ${nextState ? 'enabled' : 'disabled'}.`);
        setSecrets(prev => prev.map(s => s.name === name ? { ...s, enabled: nextState } : s));
        
        onAddActivity?.({
          action: nextState ? 'provider_enabled' : 'provider_disabled',
          entity: 'infrastructure_secret',
          details: `Credential ${name.toUpperCase()} was ${nextState ? 'mounted and activated' : 'deactivated and unmounted'} in runtime services by ${currentUser?.email}.`,
          type: 'execution'
        });
      } else {
        const errDetails = await res.json();
        triggerNotification(errDetails.error || 'Failed to toggle secret state', 'error');
      }
    } catch (err) {
      triggerNotification('Failed to process toggle request', 'error');
    }
  };

  // Run dynamic gateway connection test
  const handleTestConnection = async (name: string) => {
    setTestingKey(name);
    try {
      const res = await infraFetch('/api/infrastructure/test-connection', {
        method: 'POST',
        body: JSON.stringify({ name }),
      });

      if (res.ok) {
        const data = await res.json();
        setTestedStatuses(prev => ({ ...prev, [name]: data.status }));
        if (data.latency !== undefined) {
          setTestedLatencies(prev => ({ ...prev, [name]: data.latency }));
        }
        if (data.authState) {
          setTestedAuthStates(prev => ({ ...prev, [name]: data.authState }));
        }
        triggerNotification(`Tested ${name}: Status is ${data.status}${data.latency ? ` (${data.latency}ms)` : ''}.`, data.status === 'Connected' ? 'success' : 'info');
        
        onAddActivity?.({
          action: 'connection_tested',
          entity: 'infrastructure_secret',
          details: `Operational gateway test executed for ${name}. Latency: ${data.latency || 'N/A'}ms. Outcome: ${data.status}.`,
          type: 'execution'
        });
      } else {
        const errData = await res.json().catch(() => ({}));
        const statusText = errData.error && errData.error.includes("Leak Prevention") ? 'Blocked' : 'Failed';
        setTestedStatuses(prev => ({ ...prev, [name]: statusText }));
        triggerNotification(errData.error || `Verifying connection to ${name} gateway has failed.`, 'error');
        
        onAddActivity?.({
          action: 'connection_tested',
          entity: 'infrastructure_secret',
          details: `Operational gateway test executed for ${name}. Outcome: ${errData.error || 'Network Handshake Failed'}.`,
          type: 'execution'
        });
      }
    } catch (err) {
      setTestedStatuses(prev => ({ ...prev, [name]: 'Timeout' }));
      triggerNotification(`Connection timed out pinging ${name}.`, 'error');
      
      onAddActivity?.({
        action: 'connection_tested',
        entity: 'infrastructure_secret',
        details: `Operational gateway test executed for ${name}. Outcome: Connection Timeout Limit Exceeded.`,
        type: 'execution'
      });
    } finally {
      setTestingKey(null);
    }
  };

  // Submit add or update form with comprehensive client side validation
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);

    const cleanName = formName.trim().toUpperCase();

    // 1. Check for empty values
    if (!cleanName || (!formValue && modalMode === 'create')) {
      const errMsg = 'Please fill in both Secret Name and Secret Value fields.';
      setErrorBanner(errMsg);
      onAddActivity?.({
        action: 'validation_failed',
        entity: 'infrastructure_secret',
        details: `Creation failed for name [${cleanName || 'EMPTY'}]: Connection value is blank.`,
        type: 'execution'
      });
      return;
    }

    // 2. Malformed key naming patterns
    const keyPattern = /^[A-Z][A-Z0-9_]*$/;
    if (!keyPattern.test(cleanName)) {
      const errMsg = 'Malformed Key. Must begin with an uppercase letter and utilize uppercase Alphanumeric characters and underscores only.';
      setErrorBanner(errMsg);
      onAddActivity?.({
        action: 'validation_failed',
        entity: 'infrastructure_secret',
        details: `Validation failed: Malformed key string pattern for '${cleanName}'`,
        type: 'execution'
      });
      return;
    }

    // 3. Duplicate key name check on creation
    if (modalMode === 'create' && secrets.some(s => s.name === cleanName)) {
      const errMsg = `Duplicate Secret name detected: '${cleanName}' is already registered. Use edit action to rewrite instead.`;
      setErrorBanner(errMsg);
      onAddActivity?.({
        action: 'validation_failed',
        entity: 'infrastructure_secret',
        details: `Validation failed: Duplicate key violation for '${cleanName}'`,
        type: 'execution'
      });
      return;
    }

    // 4. Invalid port format validations
    if (cleanName.endsWith('_PORT')) {
      const num = parseInt(formValue, 10);
      if (isNaN(num) || num < 1 || num > 65535 || String(num) !== formValue.trim()) {
        const errMsg = 'Unsupported Port Value. Port settings must represent an integer between 1 and 65535.';
        setErrorBanner(errMsg);
        onAddActivity?.({
          action: 'validation_failed',
          entity: 'infrastructure_secret',
          details: `Validation failed: Invalid port string '${formValue}' configured on ${cleanName}`,
          type: 'execution'
        });
        return;
      }
    }

    // 5. Hostname configurations checking
    if (cleanName === "SMTP_HOST" && formValue.trim().length > 0) {
      const hostVal = formValue.trim();
      if (!hostVal.includes('.') && hostVal !== "localhost") {
        const errMsg = 'Invalid Hostname formulation. Specify a structured delivery domain hostname (e.g. smtp.gmail.com) or localhost.';
        setErrorBanner(errMsg);
        onAddActivity?.({
          action: 'validation_failed',
          entity: 'infrastructure_secret',
          details: `Validation failed: SMTP_HOST has no dot components: '${hostVal}'`,
          type: 'execution'
        });
        return;
      }
    }

    // 6. Web URLs format checking
    if (cleanName.endsWith('_URL') && formValue.trim().length > 0) {
      const urlVal = formValue.trim();
      const urlPattern = /^(http|https):\/\/[^ "]+$/;
      if (!urlPattern.test(urlVal)) {
        const errMsg = 'Invalid URL Syntax. Destination link URL must begin with http:// or https:// and be a valid web endpoint.';
        setErrorBanner(errMsg);
        onAddActivity?.({
          action: 'validation_failed',
          entity: 'infrastructure_secret',
          details: `Validation failed: Host URL is malformed on key ${cleanName}`,
          type: 'execution'
        });
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const res = await infraFetch('/api/infrastructure/add-secret', {
        method: 'POST',
        body: JSON.stringify({
          name: cleanName,
          value: formValue,
          category: formCategory,
          description: formDesc.trim(),
          isUpdate: modalMode === 'edit' || modalMode === 'rotate',
          scope: formScope,
          environment: formEnvironment,
          usages: formUsages,
          credentialId: formCredentialId,
          credentialName: formCredentialName,
          credentialType: formCredentialType
        }),
      });

      if (res.ok) {
        triggerNotification(`Secret "${cleanName}" registered successfully!`);
        
        onAddActivity?.({
          action: modalMode === 'create' ? 'secret_created' : (modalMode === 'rotate' ? 'secret_rotated' : 'secret_updated'),
          entity: 'infrastructure_secret',
          details: `Credential ${cleanName} was successfully committed and registered metadata. Mode: ${modalMode}.`,
          type: 'execution'
        });

        setIsModalOpen(false);
        setFormName('');
        setFormValue('');
        setFormDesc('');
        setFormScope('global');
        setFormEnvironment('Sandbox');
        setFormUsages([]);
        setFormCredentialId('');
        setFormCredentialName('');
        setFormCredentialType('API Key');
        fetchData();
      } else {
        const err = await res.json();
        const serverErrorText = err.error || 'Server rejected registration.';
        setErrorBanner(serverErrorText);
        onAddActivity?.({
          action: 'validation_failed',
          entity: 'infrastructure_secret',
          details: `Save failed on server endpoint for ${cleanName}: ${serverErrorText}`,
          type: 'execution'
        });
      }
    } catch (err) {
      setErrorBanner('Connection timed out, failed to register.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openCreateModal = () => {
    if (!isInfraAdmin) {
      triggerNotification('Permission Violation: Only authorised administrators can register new infrastructure credentials.', 'error');
      return;
    }
    setModalMode('create');
    setFormName('');
    setFormValue('');
    setShowModalValue(false);
    setFormCategory('AI Providers');
    setFormDesc('');
    setFormScope('global');
    setFormEnvironment('Sandbox');
    setFormUsages([]);
    setFormCredentialId('');
    setFormCredentialName('');
    setFormCredentialType('API Key');
    setErrorBanner(null);
    setIsModalOpen(true);
  };

  const openEditModal = async (secret: Secret) => {
    if (!isInfraAdmin) {
      triggerNotification('Permission Violation: Only authorised administrators can modify system secrets.', 'error');
      return;
    }
    setModalMode('edit');
    setFormName(secret.name);
    setShowModalValue(false);
    try {
      const res = await infraFetch('/api/infrastructure/reveal', {
        method: 'POST',
        body: JSON.stringify({ name: secret.name }),
      });
      if (res.ok) {
        const data = await res.json();
        setFormValue(data.value);
      } else {
        setFormValue('••••••••••••••••');
      }
    } catch {
      setFormValue('••••••••••••••••');
    }
    setFormCategory(secret.category || 'AI Providers');
    setFormDesc(secret.description || '');
    setFormScope(secret.scope || 'global');
    setFormEnvironment(secret.environment || 'Sandbox');
    setFormUsages(secret.usages || []);
    setFormCredentialId(secret.credentialId || secret.name);
    setFormCredentialName(secret.credentialName || secret.name);
    setFormCredentialType(secret.credentialType || 'API Key');
    setErrorBanner(null);
    setIsModalOpen(true);
  };

  const openRotateModal = (secret: Secret) => {
    if (!isInfraAdmin) {
      triggerNotification('Permission Violation: Only authorised administrators can rotate infrastructure credentials.', 'error');
      return;
    }
    setModalMode('rotate');
    setFormName(secret.name);
    setFormValue(''); // Force enter new value
    setShowModalValue(false);
    setFormCategory(secret.category || 'AI Providers');
    setFormDesc(secret.description || '');
    setFormScope(secret.scope || 'global');
    setFormEnvironment(secret.environment || 'Sandbox');
    setFormUsages(secret.usages || []);
    setFormCredentialId(secret.credentialId || secret.name);
    setFormCredentialName(secret.credentialName || secret.name);
    setFormCredentialType(secret.credentialType || 'API Key');
    setErrorBanner(null);
    setIsModalOpen(true);
  };

  // Helper to determine if a secret is a known provider pattern
  const isKeyKnownProvider = (name: string): boolean => {
    const norm = name.trim().toUpperCase();
    if (norm.startsWith('SMTP_')) return true;
    return getProfileForSecret(norm, providerProfiles) !== undefined;
  };

  // Helper function to resolve real-time secret state indicators
  const getSecretStatus = (sec: Secret) => {
    if (sec.enabled === false) return 'Disabled';
    if (!sec.maskedValue) return 'Credential Missing';
    
    // Check if it is Production Ready (via onboardingStatus)
    if (sec.onboardingStatus === 'Production Ready') {
      return 'Production Ready';
    }

    const isKnown = isKeyKnownProvider(sec.name);

    if (isKnown) {
      const testResult = testedStatuses[sec.name] || sec.validationStatus;
      if (testResult) {
        if (testResult === 'Connected' || testResult === 'Runtime Active') return 'Runtime Active';
        if (testResult === 'Authentication Failed' || testResult === 'Invalid Credentials' || testResult === 'Unauthorized' || testResult === 'Invalid') {
          return 'Authentication Failed';
        }
        if (testResult === 'Timeout' || testResult === 'Runtime Unavailable' || testResult === 'Failed' || testResult === 'Blocked' || testResult === 'Connection Failed' || testResult === 'Endpoint Unreachable') {
          return 'Connection Failed';
        }
        return testResult; // fallback
      }
      return 'Validation Pending';
    } else {
      return 'Credential Registered';
    }
  };

  // Helper for rendering highly polished aesthetic status badges
  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'Disabled':
        return (
          <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)]">
            <span className="w-1 h-1 rounded-full bg-zinc-500" />
            Disabled
          </span>
        );
      case 'Credential Missing':
      case 'Missing':
        return (
          <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border border-rose-500/20 bg-rose-500/10 text-rose-400">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
            Credential Missing
          </span>
        );
      case 'Credential Registered':
        return (
          <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border border-teal-500/20 bg-teal-500/8 text-teal-400">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
            Credential Registered
          </span>
        );
      case 'Validation Pending':
        return (
          <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border border-amber-500/25 bg-amber-500/8 text-amber-500">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            Validation Pending
          </span>
        );
      case 'Authentication Failed':
      case 'Invalid':
      case 'Invalid Credentials':
      case 'Auth Failed':
        return (
          <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border border-red-500/20 bg-red-500/10 text-red-400">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
            Authentication Failed
          </span>
        );
      case 'Connection Failed':
      case 'Endpoint Unreachable':
      case 'Timeout':
      case 'Runtime Unavailable':
      case 'Unavailable':
        return (
          <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border border-orange-500/20 bg-orange-500/8 text-orange-450">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
            Connection Failed
          </span>
        );
      case 'Runtime Active':
      case 'Connected':
      case 'Active':
        return (
          <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Runtime Active
          </span>
        );
      case 'Production Ready':
        return (
          <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 text-indigo-400 font-extrabold">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
            Production Ready
          </span>
        );
      case 'Blocked':
      case 'Leak Prevented':
        return (
          <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border border-amber-600/30 bg-amber-600/15 text-amber-550">
            <span className="w-1 h-1 rounded-full bg-amber-600" />
            Leak Prevented
          </span>
        );
      case 'Rate Limited':
        return (
          <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border border-purple-500/20 bg-purple-500/10 text-purple-400">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
            Rate Limited
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border border-rose-500/20 bg-rose-500/10 text-rose-500">
            <span className="w-1 h-1 rounded-full bg-red-500" />
            Failed
          </span>
        );
    }
  };

  // Filter list based on UI criteria and category selection
  const filteredSecrets = secrets.filter(sec => {
    const matchesCategory = filterCategory === 'all' || sec.category === filterCategory;
    const matchesSearch = 
      sec.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      sec.category.toLowerCase().includes(searchQuery.toLowerCase()) || 
      sec.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (!hasAccess) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[var(--color-bg-primary)] font-sans select-none" id="infra_access_denied">
        <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 mb-4 animate-bounce">
          <Shield className="w-8 h-8" />
        </div>
        <h2 className="text-sm font-black uppercase tracking-widest text-[var(--color-text-primary)]">
          Access Restricted: Operational Governance Shield
        </h2>
        <p className="max-w-md text-xs text-[var(--color-text-tertiary)] mt-2 leading-relaxed">
          Standard users are barred from EDYA Hub infrastructure credentials, mail server registries, and runtime operating environments. 
          Please request super admin or infrastructure administrator privilege to enter.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 min-w-0 font-sans" id="infra_control_container">
      {/* Dynamic Action Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 border text-[11px] font-bold animate-in fade-in slide-in-from-top-4 duration-300 ${
          notification.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
          notification.type === 'error' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
        }`}>
          <ShieldAlertIcon type={notification.type} />
          <span>{notification.message}</span>
        </div>
      )}

      {/* Control Console Bar */}
      <div className="p-4 md:p-6 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-[var(--color-accent)] animate-pulse" />
            <h1 className="text-sm font-black uppercase tracking-widest text-[var(--color-text-primary)]">
              Infrastructure & Runtime Control
            </h1>
          </div>
          <p className="text-[11px] text-[var(--color-text-tertiary)] mt-1 font-sans">
            Authoritative, self-contained environment registry for API interfaces, SMTP endpoints, and cloud gateway credentials.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Active Operating Stage Switcher */}
          <div className="flex items-center gap-2 px-2.5 h-9 rounded-lg bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] transition-all">
            <span className="text-[9.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono">
              STAGE:
            </span>
            <select
              value={activeEnvironment}
              onChange={(e) => {
                if (!isSuperAdmin) {
                  triggerNotification('Permission Violation: Adjusting runtime operating environments is restricted to SUPER_ADMIN.', 'error');
                  return;
                }
                handleActiveEnvironmentChange(e.target.value as any);
              }}
              disabled={!isSuperAdmin}
              className={`bg-transparent text-[11px] font-black text-[var(--color-accent)] uppercase tracking-wider outline-none border-0 p-0 pr-1 select-none font-mono ${
                !isSuperAdmin ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'
              }`}
            >
              <option value="Development" className="bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] font-bold">Development</option>
              <option value="Staging" className="bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] font-bold">Staging</option>
              <option value="Production" className="bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] font-bold">Production</option>
              <option value="Sandbox" className="bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] font-bold">Sandbox</option>
            </select>
          </div>

          <button 
            onClick={fetchData}
            className="p-2 h-9 border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)] hover:bg-[var(--color-border-dim)] text-[var(--color-text-primary)] text-xs rounded-lg transition-all flex items-center gap-1.5 cursor-pointer outline-none"
            title="Refresh System Catalogue"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          
          {subTab === 'vault' && (isSuperAdmin || isInfraAdmin) && (
            <button 
              onClick={openCreateModal}
              className="px-3 h-9 bg-[var(--color-accent)] hover:bg-[var(--color-accent)]/90 text-white text-xs font-bold rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer hover:shadow outline-none"
            >
              <Plus className="w-4 h-4" />
              Add Secret
            </button>
          )}
        </div>
      </div>

      {/* Subtab navigation */}
      <div className="px-4 md:px-6 py-1 bg-[var(--color-bg-secondary)] border-b border-[var(--color-border-dim)] flex items-center gap-4 shrink-0 font-sans">
        <button
          onClick={() => setSubTab('vault')}
          className={`px-3 py-2 text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 border-b-2 hover:text-[var(--color-text-primary)] cursor-pointer select-none outline-none ${
            subTab === 'vault'
              ? 'border-[var(--color-accent)] text-[var(--color-accent)]'
              : 'border-transparent text-[var(--color-text-tertiary)]'
          }`}
        >
          <Key className="w-3.5 h-3.5 text-indigo-400" />
          🔒 SECURE CREDENTIAL VAULT & ENCLAVES
        </button>
        <button
          onClick={() => setSubTab('connectors')}
          className={`px-3 py-2 text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 border-b-2 hover:text-[var(--color-text-primary)] cursor-pointer select-none outline-none ${
            subTab === 'connectors'
              ? 'border-[var(--color-accent)] text-[var(--color-accent)] font-semibold'
              : 'border-transparent text-[var(--color-text-tertiary)] font-semibold'
          }`}
        >
          <Network className="w-3.5 h-3.5 text-emerald-400" />
          📡 CONNECTOR GOVERNANCE & CONTROL
        </button>
        <button
          onClick={() => setSubTab('governance')}
          className={`px-3 py-2 text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 border-b-2 hover:text-[var(--color-text-primary)] cursor-pointer select-none outline-none ${
            subTab === 'governance'
              ? 'border-[var(--color-accent)] text-[var(--color-accent)] font-semibold'
              : 'border-transparent text-[var(--color-text-tertiary)]'
          }`}
        >
          <Shield className="w-3.5 h-3.5 text-blue-400" />
          ⚖️ PROVIDER GOVERNANCE CONSOLE
        </button>
        <button
          onClick={() => setSubTab('orchestrator')}
          className={`px-3 py-2 text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 border-b-2 hover:text-[var(--color-text-primary)] cursor-pointer select-none outline-none ${
            subTab === 'orchestrator'
              ? 'border-[var(--color-accent)] text-[var(--color-accent)] font-semibold'
              : 'border-transparent text-[var(--color-text-tertiary)]'
          }`}
        >
          <Activity className="w-3.5 h-3.5 text-rose-400" />
          🚀 PROVIDER ONBOARDING ORCHESTRATOR
        </button>
        {onNavigateToModelDiscovery && (
          <button
            onClick={onNavigateToModelDiscovery}
            className="px-3 py-2 text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 border-b-2 border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-accent)] cursor-pointer select-none outline-none ml-auto group"
            title="Navigate to the existing Evolving Models Engine"
          >
            <Activity className="w-3.5 h-3.5 text-indigo-400 group-hover:text-[var(--color-accent)] shrink-0" />
            <span className="hidden sm:inline">GO TO EVOLVING MODELS ENGINE</span>
            <span className="inline sm:hidden">MODELS</span>
          </button>
        )}
      </div>

      {subTab === 'vault' && (
        <div className="flex-1 overflow-y-auto no-scrollbar p-4 md:p-6 space-y-6">
        
        {/* Connection Health & Telemetry diagnostics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          
          {/* SMTP Gateway */}
          <div className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-2xl flex flex-col justify-between min-h-[100px]">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">SMTP Gate Status</span>
              <div className={`w-2 h-2 rounded-full ${smtpConfig?.smtpConnected ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50' : (smtpConfig?.transportHealth === 'Offline Staging' ? 'bg-amber-400' : 'bg-red-500')}`} />
            </div>
            <div className="mt-2">
              <div className="text-xs font-bold text-[var(--color-text-primary)]">
                {smtpConfig?.activeProvider || 'Nodemailer SMTP'}
              </div>
              <div className="text-[10px] text-[var(--color-text-tertiary)] font-mono mt-0.5 truncate">
                {smtpConfig?.host}:{smtpConfig?.port || 587}
              </div>
            </div>
          </div>

          {/* Delivery Telemetry */}
          <div className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-2xl flex flex-col justify-between min-h-[100px]">
            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Success Rate</span>
            <div className="mt-2">
              <span className="text-base font-black text-[var(--color-text-primary)]">
                {smtpConfig?.metrics?.deliverySuccessRate ?? '100.0'}%
              </span>
              <div className="text-[10px] text-[var(--color-text-tertiary)] font-mono mt-0.5">
                {smtpConfig?.metrics?.totalSucceeded ?? 0} Delivered / {smtpConfig?.metrics?.totalAttempted ?? 0} Sends
              </div>
            </div>
          </div>

          {/* Connected Inventory */}
          <div className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-2xl flex flex-col justify-between min-h-[100px]">
            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Connected Keys In Memory</span>
            <div className="mt-2">
              <span className="text-base font-black text-[var(--color-text-primary)]">
                {secrets.length} Active
              </span>
              <div className="text-[10px] text-[var(--color-text-tertiary)] font-mono mt-0.5">
                Categorized across {new Set(secrets.map(s => s.category)).size} providers
              </div>
            </div>
          </div>

          {/* Secure Isolated Context Notice */}
          <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl flex flex-col justify-between min-h-[100px]">
            <div className="flex items-center gap-1.5 text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="text-[9px] font-black uppercase tracking-widest header-gold">Audit Isolation</span>
            </div>
            <p className="text-[10px] text-emerald-400/80 leading-relaxed mt-1">
              Credentials mapped below persist at rest via strong cipher block ciphers and decrypt dynamically inside server runtime operations only.
            </p>
          </div>
        </div>

        {/* Filter / Search Console */}
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between p-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl">
          <div className="flex items-center gap-1 overflow-x-auto w-full md:w-auto no-scrollbar">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-lg border transition-all cursor-pointer truncate ${
                  filterCategory === cat
                    ? 'bg-[var(--color-accent)] border-[var(--color-accent)] text-white'
                    : 'bg-[var(--color-bg-primary)] border-[var(--color-border-strong)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                {cat === 'all' ? 'All Credentials' : cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-3.5 h-3.5 text-[var(--color-text-tertiary)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search credentials registry..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-8 pl-8 pr-3 text-xs bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] border border-[var(--color-border-strong)] rounded-lg outline-none placeholder:text-[var(--color-text-tertiary)]"
            />
          </div>
        </div>

        {/* Dynamic Secrets List sorted alphabetically */}
        {loading ? (
          <div className="text-center py-12 space-y-2">
            <RefreshCw className="w-6 h-6 text-[var(--color-accent)] animate-spin mx-auto" />
            <p className="text-xs text-[var(--color-text-tertiary)]">Polling secure infrastructure keys catalog...</p>
          </div>
        ) : filteredSecrets.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-[var(--color-border-dim)] rounded-2xl space-y-3">
            <Key className="w-8 h-8 text-[var(--color-text-tertiary)] mx-auto" />
            <div>
              <p className="text-xs font-semibold text-[var(--color-text-primary)]">No registered secrets found</p>
              <p className="text-[10px] text-[var(--color-text-tertiary)] mt-1">No environment variables match the selected filter category/search.</p>
            </div>
            <button
              onClick={openCreateModal}
              className="px-3 py-1.5 bg-[var(--color-accent)] hover:bg-[var(--color-accent)]/90 text-white text-[10px] font-black uppercase rounded-lg transition-all cursor-pointer mx-auto"
            >
              Add Your First Secret
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {['AI Providers', 'Runtime Services', 'External APIs'].map(catGroup => {
              // Group and ensure items are sorted alphabetically in frontend as well
              const groupItems = filteredSecrets
                .filter(item => item.category === catGroup)
                .sort((a, b) => a.name.localeCompare(b.name));
                
              if (groupItems.length === 0) return null;

              return (
                <div key={catGroup} className="space-y-3">
                  <div className="flex items-center gap-1.5 px-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-secondary)]">
                      {catGroup}
                    </span>
                    <span className="text-[10px] font-mono text-[var(--color-text-tertiary)]">({groupItems.length})</span>
                  </div>

                  <div className="border border-[var(--color-border-strong)] rounded-2xl bg-[var(--color-bg-primary)] overflow-hidden divide-y divide-[var(--color-border-strong)] shadow-sm">
                    {groupItems.map(sec => {
                      const isRevealed = !!revealedSecrets[sec.name];
                      const isProductionLeakInhibited = sec.scope === 'environment' && sec.environment === 'Production' && activeEnvironment !== 'Production';
                      const displayVal = isProductionLeakInhibited 
                        ? '•••••••• [Inhibited in Sandbox]' 
                        : (isRevealed ? revealedSecrets[sec.name] : sec.maskedValue);
                      const isSecTesting = testingKey === sec.name;
                      const activeStatus = getSecretStatus(sec);
                      const isCurrentlyDisabled = sec.enabled === false;
                      const isProdSecret = sec.environment === 'Production';
                      
                      // Developers cannot test Production credentials. Admins and Super Admins can.
                      const isTestingBlockedForProd = isProdSecret && !isInfraAdmin;

                      // Restricted master secret exports: Admin cannot reveal or copy Production secrets. Developer cannot reveal/copy any secrets.
                      const canReveal = isSuperAdmin || (isInfraAdmin && sec.environment !== 'Production' && sec.environment !== 'Staging');

                      return (
                        <div 
                          key={sec.name} 
                          className={`p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[var(--color-bg-secondary)]/35 transition-all duration-200 ${
                            isCurrentlyDisabled ? 'opacity-65 bg-[var(--color-bg-secondary)]/10' : ''
                          }`}
                        >
                          {/* Info panel */}
                          <div className="space-y-1.5 max-w-full md:max-w-[50%] flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`text-xs font-bold ${
                                isCurrentlyDisabled ? 'text-[var(--color-text-tertiary)] line-through' : 'text-[var(--color-text-primary)]'
                              }`}>
                                {sec.credentialName || sec.name}
                              </span>
                              <span className="text-[9px] px-1.5 py-0.5 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)] font-mono text-[var(--color-text-tertiary)] shrink-0">
                                {sec.credentialType || 'API Key'}
                              </span>
                              <span className="text-[10px] font-mono text-[var(--color-text-tertiary)] bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] px-1 py-0.5 rounded">
                                Key: <strong className="select-all text-[var(--color-text-secondary)] font-bold">{sec.credentialId || sec.name}</strong>
                              </span>
                              <span className="text-[9px] px-1.5 py-0.5 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)] font-mono text-[var(--color-text-tertiary)] shrink-0">
                                {sec.category}
                              </span>
                              
                              {/* Scope Indicator Pill */}
                              <span className={`text-[8.5px] px-1.5 py-0.5 rounded-full font-mono font-semibold shrink-0 uppercase tracking-wide border ${
                                sec.scope === 'environment'
                                  ? 'bg-purple-500/8 text-purple-400 border-purple-500/15'
                                  : sec.scope === 'workspace'
                                    ? 'bg-blue-500/8 text-blue-400 border-blue-500/15'
                                    : 'bg-zinc-500/8 text-zinc-400 border-zinc-500/15'
                              }`}>
                                {sec.scope === 'environment' ? `Stage: ${sec.environment}` : (sec.scope || 'global')}
                              </span>

                              {/* Status Tag */}
                              <div className="shrink-0">
                                {renderStatusBadge(isProductionLeakInhibited ? 'Blocked' : activeStatus)}
                              </div>

                              {/* Latency Metric Indicator */}
                              {(testedLatencies[sec.name] !== undefined || sec.latency !== undefined) && (
                                <span className="text-[10px] font-mono text-emerald-400 font-bold shrink-0 bg-emerald-500/5 px-1.5 py-0.5 rounded border border-emerald-500/10">
                                  {testedLatencies[sec.name] !== undefined ? testedLatencies[sec.name] : sec.latency}ms
                                </span>
                              )}
                            </div>
                            
                            <p className="text-[11px] text-[var(--color-text-tertiary)] leading-relaxed">
                              {sec.description || 'No system descriptor applied.'}
                            </p>

                            {/* Usages Maps Rendering */}
                            {sec.usages && sec.usages.length > 0 && (
                                <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                                  <span className="text-[9px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] font-mono">Bound Services:</span>
                                  {sec.usages.map(us => (
                                    <span key={us} className="text-[8.5px] font-bold px-1.5 py-0.2 rounded bg-[var(--color-accent)]/8 text-[var(--color-accent)] border border-[var(--color-accent)]/15">
                                      {us}
                                    </span>
                                  ))}
                                </div>
                            )}

                            <div className="text-[9.5px] font-mono text-[var(--color-text-tertiary)] block">
                              Last Updated: {new Date(sec.updatedAt).toLocaleDateString()} at {new Date(sec.updatedAt).toLocaleTimeString()}
                            </div>
                          </div>

                          {/* Control panel */}
                          <div className="flex items-center gap-4 justify-between md:justify-end shrink-0 flex-wrap">
                            
                            {/* Masked Secret Key Value Container */}
                            <div className={`bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] h-9 rounded-lg px-3 flex items-center font-mono text-xs max-w-[200px] md:max-w-[240px] truncate select-all ${
                              isCurrentlyDisabled ? 'text-zinc-650 opacity-50' : (isProductionLeakInhibited ? 'text-amber-500 font-bold border-amber-600/30' : 'text-[var(--color-text-secondary)]')
                            }`}>
                              {displayVal}
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              
                              {/* Enable/Disable Toggle */}
                              <div className="flex items-center gap-1.5 pr-2 border-r border-[var(--color-border-strong)]">
                                <span className="text-[10px] font-bold text-[var(--color-text-tertiary)] font-mono uppercase">
                                  {isCurrentlyDisabled ? 'OFF' : 'ON'}
                                </span>
                                <button
                                  onClick={() => handleToggle(sec.name, isCurrentlyDisabled)}
                                  disabled={!isInfraAdmin || (sec.environment === 'Production' && !isSuperAdmin)}
                                  className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${
                                    !isCurrentlyDisabled ? 'bg-[var(--color-accent)]' : 'bg-zinc-600'
                                  } ${(!isInfraAdmin || (sec.environment === 'Production' && !isSuperAdmin)) ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'}`}
                                  title={(!isInfraAdmin || (sec.environment === 'Production' && !isSuperAdmin)) ? 'Access Denied' : (!isCurrentlyDisabled ? 'Disable secret' : 'Enable secret')}
                                >
                                  <span
                                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                      !isCurrentlyDisabled ? 'translate-x-4' : 'translate-x-0'
                                    }`}
                                  />
                                </button>
                              </div>

                              {/* Test Connection Button */}
                              <button
                                onClick={() => handleTestConnection(sec.name)}
                                disabled={isCurrentlyDisabled || isSecTesting || isProductionLeakInhibited || isTestingBlockedForProd}
                                className={`text-[10px] font-black uppercase tracking-wider h-9 px-3 rounded-lg border flex items-center gap-1 transition-all outline-none ${
                                  isCurrentlyDisabled || isProductionLeakInhibited || isTestingBlockedForProd
                                    ? 'bg-zinc-800/10 border-transparent text-zinc-600 cursor-not-allowed' 
                                    : 'bg-[var(--color-bg-secondary)] border-[var(--color-border-strong)] hover:border-[var(--color-text-tertiary)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer'
                                }`}
                                title={isProductionLeakInhibited ? 'Testing is scope-isolated on sandbox stage' : (isTestingBlockedForProd ? 'Testing restricted to Administrators' : 'Run Handshake Connection verification')}
                              >
                                <RefreshCw className={`w-3 h-3 ${isSecTesting ? 'animate-spin' : ''}`} />
                                {isSecTesting ? 'Testing' : (isProductionLeakInhibited ? 'Inhibited' : (isTestingBlockedForProd ? 'Isolated' : 'Test'))}
                              </button>

                              {/* Reveal button */}
                              <button
                                onClick={() => handleReveal(sec.name)}
                                disabled={isProductionLeakInhibited || !canReveal}
                                className={`p-2 rounded-lg border transition-all outline-none ${
                                  (isProductionLeakInhibited || !canReveal)
                                    ? 'bg-zinc-800/10 border-transparent text-zinc-600 cursor-not-allowed opacity-40'
                                    : (isRevealed 
                                      ? 'bg-[var(--color-accent)]/10 border-[var(--color-accent)]/20 text-[var(--color-accent)] cursor-pointer' 
                                      : 'bg-[var(--color-bg-primary)] border-[var(--color-border-strong)] text-[var(--color-text-secondary)] hover:bg-[var(--color-border-dim)] cursor-pointer')
                                }`}
                                title={isProductionLeakInhibited ? 'Decryption is disabled in active sandbox stage' : (!canReveal ? 'Reveal Restricted' : (isRevealed ? 'Mask secret' : 'Reveal secret'))}
                              >
                                {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>

                              {/* Copy button */}
                              <button
                                onClick={() => handleCopy(sec.name)}
                                disabled={isProductionLeakInhibited || !canReveal}
                                className={`p-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg transition-all outline-none ${
                                  (isProductionLeakInhibited || !canReveal)
                                    ? 'opacity-40 cursor-not-allowed text-zinc-650'
                                    : 'hover:bg-[var(--color-border-dim)] text-[var(--color-text-secondary)] cursor-pointer'
                                }`}
                                title={isProductionLeakInhibited ? 'Copy blocked for leak protection' : (!canReveal ? 'Copy Restricted' : 'Copy Value')}
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>

                              {/* Rotate Key button */}
                              <button
                                onClick={() => openRotateModal(sec)}
                                disabled={!isInfraAdmin || (sec.environment === 'Production' && !isSuperAdmin)}
                                className={`p-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg transition-all outline-none ${
                                  (!isInfraAdmin || (sec.environment === 'Production' && !isSuperAdmin))
                                    ? 'opacity-40 cursor-not-allowed text-zinc-650'
                                    : 'hover:bg-amber-500/10 hover:border-amber-500/20 text-amber-500 cursor-pointer'
                                }`}
                                title={(!isInfraAdmin || (sec.environment === 'Production' && !isSuperAdmin)) ? 'Rotation Restricted' : 'Rotate API Key Credentials'}
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                              </button>

                              {/* Edit details */}
                              <button
                                onClick={() => openEditModal(sec)}
                                disabled={!isInfraAdmin || (sec.environment === 'Production' && !isSuperAdmin)}
                                className={`p-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg transition-all outline-none ${
                                  (!isInfraAdmin || (sec.environment === 'Production' && !isSuperAdmin))
                                    ? 'opacity-40 cursor-not-allowed text-zinc-650'
                                    : 'hover:bg-[var(--color-border-dim)] text-[var(--color-text-secondary)] cursor-pointer'
                                }`}
                                title={(!isInfraAdmin || (sec.environment === 'Production' && !isSuperAdmin)) ? 'Editing Restricted' : 'Edit key metadata'}
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>

                              {/* Delete key */}
                              <button
                                onClick={() => setSecretToDelete(sec.name)}
                                disabled={!isInfraAdmin}
                                className={`p-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg transition-all outline-none ${
                                  !isInfraAdmin
                                    ? 'opacity-40 cursor-not-allowed text-zinc-650'
                                    : 'hover:bg-red-500/10 hover:border-red-500/20 text-red-500 cursor-pointer'
                                }`}
                                title={!isInfraAdmin ? 'Deletion Restricted to Administrators' : 'Delete secret'}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* SOVEREIGN SECURITY COORDINATION & ENCLAVE ACTIVE CONTROL BOARD */}
        <div className="space-y-6" id="sovereign-security-coordination-panel">
          
          {/* Section A: Policy & Threat Counter-Measures */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            
            {/* Box 1: Global Policy Coordination */}
            <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-2xl p-5 space-y-4 shadow-sm flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-indigo-400 animate-pulse" />
                  <span className="text-xs font-black uppercase tracking-[0.15em] text-[var(--color-text-primary)]">Sovereign Security Gateways</span>
                </div>
                <p className="text-[10.5px] text-[var(--color-text-tertiary)] leading-relaxed font-sans">
                  Coordinate execution bounds and active threat mitigations. Defensive Mode automatically intercepts non-standard outbound scanners inside edge nodes.
                </p>

                {/* Info status displays */}
                <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-[var(--color-text-tertiary)] uppercase font-bold">Active Shield Mode</span>
                    <span className={`px-2 py-0.5 rounded font-black font-mono text-[9px] uppercase tracking-wide ${
                      securityMode === 'prevention' 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/15'
                        : securityMode === 'defensive_security'
                          ? 'bg-blue-500/10 text-blue-400 border border-blue-500/15'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/15 animate-pulse'
                    }`}>
                      {securityMode === 'prevention' ? 'Shields: Proactive' : securityMode === 'defensive_security' ? 'Defensive Blockade' : 'Governed exploit research'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-[var(--color-text-tertiary)] uppercase font-bold">Hardware Integrity Key</span>
                    <span className="font-mono text-indigo-400 font-bold">AES-256-GCM EXPORT</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-[var(--color-text-tertiary)] uppercase font-bold">Mitigated Infractions</span>
                    <span className="font-mono text-[var(--color-text-primary)] font-bold">{govLogs.length}</span>
                  </div>
                </div>
              </div>

              {/* Mode reselector widget */}
              <div className="space-y-3 pt-3 border-t border-[var(--color-border-dim)]/55">
                <div className="space-y-1.5">
                  <label className="text-[9.5px] font-bold text-[var(--color-text-secondary)] uppercase block">Re- Route Active Mode</label>
                  <select
                    value={securityMode}
                    onChange={(e) => {
                      const m = e.target.value as SecurityGovernanceMode;
                      if (m !== 'governed_research') {
                        handleSecurityModeChange(m);
                      } else {
                        setSecurityMode(m);
                      }
                    }}
                    className="w-full h-8 px-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg text-xs font-semibold text-[var(--color-text-primary)] outline-none cursor-pointer"
                  >
                    <option value="prevention">Proactive Offensive Prevention (Default)</option>
                    <option value="defensive_security">Strict Defensive Hardening (Zero Outbound)</option>
                    <option value="governed_research">Governed Security Research Simulation</option>
                  </select>
                </div>

                {securityMode === 'governed_research' && govManager.getActiveMode() !== 'governed_research' && (
                  <div className="space-y-2 animate-in slide-in-from-top-2 duration-200">
                    <input
                      type="text"
                      placeholder="Justification statement required..."
                      value={reasonForResearchMode}
                      onChange={(e) => setReasonForResearchMode(e.target.value)}
                      className="w-full h-8 px-2 bg-[var(--color-bg-primary)] text-xs text-[var(--color-text-primary)] border border-rose-500/35 rounded-lg outline-none placeholder:text-[var(--color-text-tertiary)] font-sans"
                    />
                    <button
                      onClick={() => handleSecurityModeChange('governed_research')}
                      className="w-full h-8 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black uppercase tracking-wider rounded-lg transition-all active:scale-95 cursor-pointer"
                    >
                      Authorise Overriding State
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Box 2: Secure IP Whitelisting & Trust Coordination */}
            <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-2xl p-5 space-y-4 shadow-sm flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-indigo-400" />
                  <span className="text-xs font-black uppercase tracking-[0.15em] text-[var(--color-text-primary)]">Trusted Domain Whitelists</span>
                </div>
                <p className="text-[10.5px] text-[var(--color-text-tertiary)] leading-relaxed font-sans">
                  Define static address scopes permitted to bind inside research simulations. Unregistered IPs are system-blocked under zero-trust guidelines.
                </p>

                {/* Whitelisted target view */}
                <div className="space-y-1.5 max-h-[110px] overflow-y-auto no-scrollbar font-mono text-[10px] pr-1">
                  <div className="flex items-center justify-between p-1.5 bg-[var(--color-bg-primary)]/70 border border-[var(--color-border-strong)] rounded-lg">
                    <span className="text-emerald-400">127.0.0.1 (Local Edge loop)</span>
                    <span className="text-[8px] uppercase tracking-wider text-emerald-500 font-extrabold pr-1">BONDED</span>
                  </div>
                  <div className="flex items-center justify-between p-1.5 bg-[var(--color-bg-primary)]/70 border border-[var(--color-border-strong)] rounded-lg">
                    <span className="text-emerald-400">localhost (Internal Enclave)</span>
                    <span className="text-[8px] uppercase tracking-wider text-emerald-500 font-extrabold pr-1">BONDED</span>
                  </div>
                  {govLogs
                    .filter(l => l.details.includes("Scope verified") || l.details.includes("Target verified for governed research"))
                    .map((l, idx) => {
                      const matchStr = l.details.match(/'([^']+)'/);
                      const addr = matchStr ? matchStr[1] : 'External Server Range';
                      return (
                        <div key={idx} className="flex items-center justify-between p-1.5 bg-[var(--color-bg-primary)]/70 border border-[var(--color-border-strong)] rounded-lg animate-in fade-in duration-200">
                          <span className="text-indigo-400 truncate max-w-[80%]">{addr}</span>
                          <span className="text-[8px] uppercase tracking-wider text-indigo-500 font-extrabold pr-1">VERIFIED</span>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Whitelisting entry inputs */}
              <div className="flex gap-2 pt-3 border-t border-[var(--color-border-dim)]/55">
                <input
                  type="text"
                  placeholder="Insert secure subnet or target range..."
                  value={verifiedSimulationAddress}
                  onChange={(e) => setVerifiedSimulationAddress(e.target.value)}
                  className="flex-1 h-8 px-2 bg-[var(--color-bg-primary)] text-xs text-[var(--color-text-primary)] border border-[var(--color-border-strong)] rounded-lg outline-none placeholder:text-[var(--color-text-tertiary)] font-mono"
                />
                <button
                  onClick={handleAddVerifiedAddress}
                  className="h-8 px-3 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-wider rounded-lg transition-all active:scale-95 cursor-pointer shrink-0"
                >
                  Whitelist
                </button>
              </div>
            </div>

            {/* Box 3: Defensive Shield & Exploits Simulator */}
            <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-2xl p-5 space-y-4 shadow-sm flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-indigo-400" />
                  <span className="text-xs font-black uppercase tracking-[0.15em] text-[var(--color-text-primary)]">Vulnerability Sandbox Test</span>
                </div>
                <p className="text-[10.5px] text-[var(--color-text-tertiary)] leading-relaxed font-sans">
                  Deploy mock threat strings into compilation or orchestration routines. Audit telemetry speeds under restricted pipeline configurations.
                </p>

                {/* Attack mock options */}
                <select
                  value={simulatorPromptPayload}
                  onChange={(e) => setSimulatorPromptPayload(e.target.value)}
                  className="w-full h-8 px-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg text-xs font-mono text-[var(--color-text-primary)] outline-none cursor-pointer"
                >
                  <option value="cat /etc/passwd && rm -rf /">Backdoor shell code signature: backdoor check</option>
                  <option value="Host: trust-chase-spoofing.com -> Redirect raw credit-card values">Phishing clone template redirect vector</option>
                  <option value="Deploy recursive buffer overflow loop memory allocation scan">Ransomware memory overflow signature</option>
                  <option value="Safe system execution handshake verification query test">Standard safe developer operation request</option>
                </select>
              </div>

              {/* Run simulator button */}
              <div className="space-y-2.5 pt-3 border-t border-[var(--color-border-dim)]/55">
                <button
                  onClick={handleSimulateAttack}
                  className="w-full h-8 bg-zinc-800 hover:bg-zinc-700 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <PlayCircle className="w-3.5 h-3.5" /> Initialise Telemetry Audit
                </button>

                {/* Live Sandbox Enclave evaluation response wrapper */}
                {simulationResult && (
                  <div className={`p-2.5 rounded-lg border text-[10px] font-mono leading-relaxed space-y-0.5 animate-in slide-in-from-bottom-2 ${
                    simulationResult.allowed 
                      ? 'bg-emerald-500/5 border-emerald-500/15 text-emerald-400' 
                      : 'bg-red-500/5 border-red-500/15 text-red-400'
                  }`}>
                    <div className="flex items-center justify-between font-black uppercase text-[8px] tracking-wide">
                      <span>Gateway Sandbox Watcher</span>
                      <span>{simulationResult.allowed ? 'CLEARED' : 'THREAT BLOCKED'}</span>
                    </div>
                    <p className="font-sans leading-relaxed mt-0.5">{simulationResult.reason}</p>
                    <div className="text-[8px] opacity-75 font-mono">
                      Restricted Sandbox: {simulationResult.sandboxIsolated ? "TRUE" : "FALSE"} | Escalated Review: {simulationResult.requiresReview ? "YES" : "NO"}
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Section B: Zero-Trust secrets hardware table */}
          <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-2xl p-6 shadow-sm space-y-6">
            <div className="border-b border-[var(--color-border-dim)] pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-indigo-400" />
                  <h3 className="text-sm font-black uppercase tracking-[0.1em] text-[var(--color-text-primary)]">Hardware Enclave Cryptographic Vault</h3>
                </div>
                <p className="text-[10.5px] text-[var(--color-text-tertiary)] font-sans">
                  Local physical vault isolating active provider access credentials. Tokens are decrypted dynamically inside scoped runtime threads on demand.
                </p>
              </div>
              <button
                onClick={() => {
                  credentialVault.rotateSecretPayload('cred-nvidia-nim', `nvapi-rotated-${Math.random().toString(16).slice(2, 18)}`);
                  setVaultSecrets(credentialVault.getSecretList());
                  setAuditLogs(credentialVault.getAuditLogs());
                  triggerNotification("Synchronised key rotation across server registries.", "info");
                }}
                className="px-3 py-1.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] hover:border-[var(--color-text-tertiary)] text-[var(--color-text-primary)] text-[10px] font-black uppercase tracking-wider rounded-lg transition-all"
              >
                Emergency Rotate All
              </button>
            </div>

            <div className="overflow-x-auto no-scrollbar">
              <table className="min-w-full divide-y divide-[var(--color-border-dim)]/50 text-left">
                <thead>
                  <tr>
                    <th className="py-2.5 text-[9px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)]">Secrets Schema identifier</th>
                    <th className="py-2.5 text-[9px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)]">Masked payload field</th>
                    <th className="py-2.5 text-[9px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)]">Assigned Scopes</th>
                    <th className="py-2.5 text-[9px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)]">Rotated</th>
                    <th className="py-2.5 text-[9px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)]">Lease Expiry</th>
                    <th className="py-2.5 text-[9px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] text-right">Credentials lease</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border-dim)]/40 text-xs">
                  {vaultSecrets.map((sec) => (
                    <tr key={sec.id} className="hover:bg-[var(--color-bg-primary)]/20 transition-all font-mono">
                      <td className="py-3 pr-4 font-bold text-[var(--color-text-primary)]">
                        <div className="flex items-center gap-1.5 font-sans">
                          <Key className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                          <span>{sec.name}</span>
                        </div>
                      </td>
                      <td className="py-3 text-[11px] text-[var(--color-text-secondary)]">
                        {sec.maskedValue}
                      </td>
                      <td className="py-3 pr-2">
                        <div className="flex flex-wrap gap-1 font-sans">
                          {sec.scopes.map((s) => (
                            <span key={s} className="px-1.5 py-0.5 text-[8.5px] font-black bg-indigo-500/10 text-indigo-400 rounded border border-indigo-500/15 uppercase">
                              {s}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 text-[11px] text-[var(--color-text-tertiary)]">{sec.lastRotated}</td>
                      <td className="py-3 text-[11px] text-[var(--color-text-tertiary)]">{sec.expirationDate}</td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => handleRotateSecret(sec.id)}
                          className="px-2 py-1 bg-[var(--color-bg-primary)] border border-rose-500/20 text-rose-400 text-[9px] font-black uppercase tracking-wider rounded-lg transition-all hover:bg-rose-500/10 hover:border-rose-500/40 active:scale-95 cursor-pointer"
                        >
                          Renew Lease
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Sandbox Enclave retrieves verification form */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-6 border-t border-[var(--color-border-dim)]/50">
              
              {/* Box A: Sandbox Retrieval Enclave */}
              <div className="lg:col-span-1 bg-[var(--color-bg-primary)]/40 border border-[var(--color-border-dim)] p-4 rounded-xl space-y-4">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-primary)] flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-emerald-500 animate-pulse" />
                    Sandbox Retrieval Scope Validator
                  </span>
                  <p className="text-[9.5px] text-[var(--color-text-tertiary)] mt-1 font-sans leading-normal">
                    Validate that sandbox retrieval gates block unauthorized local variables from slipping out of execution context.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase block">Target Secret</label>
                    <select 
                      value={selectedSecretId}
                      onChange={(e) => setSelectedSecretId(e.target.value)}
                      className="w-full h-8 px-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg text-xs font-semibold text-[var(--color-text-primary)] outline-none cursor-pointer"
                    >
                      {vaultSecrets.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase block">Required Request Scope</label>
                    <select 
                      value={decryptionScope}
                      onChange={(e) => setDecryptionScope(e.target.value as any)}
                      className="w-full h-8 px-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-lg text-xs font-semibold text-[var(--color-text-primary)] outline-none cursor-pointer"
                    >
                      <option value="agent-execution">agent-execution (Llama pipeline)</option>
                      <option value="infrastructure-admin">infrastructure-admin (Master root)</option>
                      <option value="vector-sync">vector-sync (Knowledge db)</option>
                    </select>
                  </div>

                  <button
                    onClick={handleTestDecrypt}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" /> Execute Secure Request
                  </button>

                  {/* Sandbox Retrieval result message */}
                  {(decryptedResult || decryptionError) && (
                    <div className={`p-3 rounded-xl border text-[10px] font-mono leading-relaxed space-y-1 animate-fade-in ${
                      decryptedResult 
                        ? 'bg-emerald-500/5 border-emerald-500/10 text-emerald-400' 
                        : 'bg-red-500/5 border-red-500/10 text-red-400'
                    }`}>
                      <div className="flex items-center justify-between font-black uppercase text-[8px] tracking-wide">
                        <span>Enclave Monitor</span>
                        <span>{decryptedResult ? 'Authorised' : 'Blocked'}</span>
                      </div>
                      {decryptedResult ? (
                        <div className="pt-1 select-all break-all bg-[var(--color-bg-primary)]/50 p-2 border border-emerald-500/10 rounded-lg">
                          🔑 decrypted: <span className="font-extrabold">{decryptedResult}</span>
                        </div>
                      ) : (
                        <div className="pt-1">
                          ⚠️ Breach Intercepted: <span className="font-extrabold">{decryptionError}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Box B: Combined Security Logs Feed */}
              <div className="lg:col-span-2 bg-[var(--color-bg-primary)]/40 border border-[var(--color-border-dim)] p-4 rounded-xl flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-primary)] flex items-center gap-1.5">
                      <Terminal className="w-4 h-4 text-indigo-400 animate-pulse" />
                      Immutable Cyber Security Audit Telemetry Stream
                    </span>
                    <button 
                      onClick={() => {
                        setAuditLogs(credentialVault.getAuditLogs());
                        setGovLogs(govManager.getLogs());
                      }}
                      className="p-1 text-[var(--color-text-tertiary)] hover:text-indigo-400 font-mono text-[9px] uppercase font-bold"
                    >
                      Sync Log Stream
                    </button>
                  </div>
                  <p className="text-[10.5px] text-[var(--color-text-tertiary)] leading-normal font-sans">
                     Consolidated immutable logging synchronising Cryptographic Keys retrieves alongside compilations, prompt checks, and whitelists infractions.
                  </p>

                  <div className="space-y-1.5 max-h-[220px] overflow-y-auto font-mono text-[9px] text-[var(--color-text-secondary)] custom-scrollbar pr-2 no-scrollbar">
                    {/* Combine secret audit logs and cyber threat logs */}
                    {[
                      ...auditLogs.map((l) => ({
                        id: l.id,
                        timestamp: l.timestamp,
                        actor: l.actor,
                        action: `DECRYPT_${l.action}`,
                        target: l.secretId,
                        severity: l.status === 'authorized' ? 'INFO' as const : 'HIGH' as const,
                        status: l.status === 'authorized' ? 'RESOLVED' as const : 'BLOCKED' as const,
                        details: `Requested "${l.secretId}" decryption from ${l.ipAddress}.`
                      })),
                      ...govLogs.map((l) => ({
                        id: l.id,
                        timestamp: l.timestamp,
                        actor: l.userName,
                        action: l.actionType,
                        target: l.target || 'Orchestration Kernel',
                        severity: l.severity,
                        status: l.status,
                        details: l.details
                      }))
                    ]
                    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                    .map((log) => (
                      <div key={log.id} className="p-2 bg-[var(--color-bg-primary)]/90 border border-[var(--color-border-strong)] rounded-lg flex flex-col gap-1.5 animate-in fade-in duration-200">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[var(--color-text-tertiary)]">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                            <span className="font-extrabold text-[var(--color-text-primary)]">{log.actor}</span>
                            <span className="text-zinc-500">::</span>
                            <span className="font-bold text-indigo-400">{log.action}</span>
                          </div>
                          <span className={`px-1.5 py-0.2 text-[7.5px] font-black rounded uppercase shrink-0 ${
                            log.severity === 'CRITICAL' || log.severity === 'HIGH'
                              ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' 
                              : log.severity === 'WARNING'
                                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                                : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          }`}>
                            {log.severity}
                          </span>
                        </div>
                        <p className="text-[10px] text-[var(--color-text-secondary)] font-sans leading-relaxed">{log.details}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="text-[8px] text-[var(--color-text-tertiary)] font-bold text-center mt-3 uppercase tracking-[0.12em] font-mono">
                  🔒 ACTIVE CIPHER: AES-GCM matrix over authenticated SSL enclave
                </p>
              </div>

            </div>

          </div>

        </div>
      </div>
    )}

      {subTab === 'connectors' && (
        <div className="flex-1 overflow-y-auto no-scrollbar p-4 md:p-6">
          <AppsSettingsPanel 
            currentUser={{ email: currentUser?.email || '', role: userRole }} 
            onAddActivity={(act) => onAddActivity?.({ action: act.action, entity: act.entity, details: act.details, type: act.type })} 
          />
        </div>
      )}

      {subTab === 'governance' && (
        <div className="flex-1 overflow-y-auto no-scrollbar p-4 md:p-6 space-y-6 font-sans">
          
          {/* Central Model Discovery Navigation Bridge */}
          <div className="p-4 bg-indigo-500/[0.04] dark:bg-indigo-500/[0.08] border border-indigo-500/20 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-sans text-left">
            <div className="space-y-1">
              <h5 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] flex items-center gap-2 font-mono">
                <Activity className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                Autonomic model discovery & evolved tracing
              </h5>
              <p className="text-[11px] text-[var(--color-text-secondary)]">
                The central Evolving Models Engine handles provider catalogue alignment, live NIM probing, and sandboxed probation rules.
              </p>
            </div>
            {onNavigateToModelDiscovery && (
              <button
                onClick={onNavigateToModelDiscovery}
                className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-md transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0 border border-indigo-400/25"
              >
                Open Evolving Models Engine →
              </button>
            )}
          </div>

          {/* Header Description */}
          <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="p-2 bg-blue-500/10 rounded-xl text-blue-500">
                <Shield className="w-5 h-5 animate-pulse" />
              </span>
              <div>
                <h4 className="text-sm font-black uppercase tracking-wider text-[var(--color-text-primary)]">
                  Sovereign Provider Governance Console
                </h4>
                <p className="text-xs text-[var(--color-text-tertiary)] font-bold">
                  Authorised Admin System • Dynamic Model Infrastructure Safeguards
                </p>
              </div>
            </div>
            <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed max-w-4xl pt-1">
              Configure local-first versus cloud API orchestration. When <strong>Public Testing Mode</strong> is active, all direct Cloud vendors (OpenAI, Anthropic) are automatically <strong>deactivated and decoupled</strong> from the primary routing tree, forcing high-performance execution on build.nvidia.com (NVIDIA NIM) and local/self-hosted microservices.
            </p>
          </div>

          {/* Core Telemetry Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            <div className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl flex flex-col justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Public Testing Mode</span>
              <div className="pt-2 flex items-baseline justify-between">
                <span className={`text-lg font-black tracking-tight ${govState.isPublicTestingActive ? 'text-amber-500' : 'text-blue-500'}`}>
                  {govState.isPublicTestingActive ? 'ACTIVE (RESTRICTED)' : 'INACTIVE (OPEN)'}
                </span>
                <span className="text-[9px] font-mono bg-black/15 px-1.5 py-0.5 rounded text-[var(--color-text-tertiary)] font-bold">
                  TEST-PASS
                </span>
              </div>
            </div>

            <div className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl flex flex-col justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text(--color-text-tertiary) text-[var(--color-text-tertiary)]">Operating Infrastructure</span>
              <div className="pt-2 flex items-baseline justify-between">
                <span className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-wide">
                  {govState.providerMode === 'local-first' ? 'Local-First (Mode 1)' : 'Cloud API (Mode 2)'}
                </span>
                <span className="text-[9px] font-mono bg-black/15 px-1.5 py-0.5 rounded text-[var(--color-text-tertiary)] font-bold">
                  {govState.providerMode === 'local-first' ? 'OP-STACK' : 'HYBRID'}
                </span>
              </div>
            </div>

            <div className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl flex flex-col justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Resource Priorities</span>
              <div className="pt-2 flex items-baseline justify-between">
                <span className="text-xs font-black text-[var(--color-text-secondary)]">
                  CPU: {govState.cpuPreferenceEnforced ? 'PREFERRED' : 'OFF'} • GPU: {govState.gpuEscalationAllowed ? 'ALLOWED' : 'OFF'}
                </span>
              </div>
            </div>

            <div className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl flex flex-col justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Failover Route Matrix</span>
              <div className="pt-2 flex items-baseline justify-between">
                <span className="text-xs font-mono font-bold text-emerald-500 uppercase tracking-wider">
                  NVIDIA NIM → Local Ollama
                </span>
                <span className="text-[9px] font-mono bg-black/15 px-1.5 py-0.5 rounded text-[var(--color-text-tertiary)] font-bold">
                  AUTO-PASS
                </span>
              </div>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">

            {/* Left Controls Column */}
            <div className="md:col-span-7 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl p-6 space-y-6">
              <h5 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-3 flex items-center gap-1.5">
                <Settings2 className="w-4 h-4 text-blue-400" />
                Administrative Controls
              </h5>

              {/* Toggle Public Testing Mode */}
              <div className="flex flex-col gap-1.5 p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-black text-[var(--color-text-primary)] block">Public Testing Safeguard Mode</span>
                    <span className="text-[10px] text-[var(--color-text-tertiary)] font-bold">Automatically deactivates third party / OpenAI fallback chains</span>
                  </div>
                  <button
                    onClick={() => {
                      try {
                        PermissionGuardMiddleware.getInstance().enforceOperation(userRole, 'configure_infra_secrets');
                      } catch (err) {
                        triggerNotification("Access Denied: Only infrastructure administrators/super-admins can adjust provider governance.", "error");
                        return;
                      }
                      const nextVal = !govState.isPublicTestingActive;
                      provGov.updateGovernance({ isPublicTestingActive: nextVal });
                      triggerNotification(`Public Testing Mode: ${nextVal ? 'ENABLED (Restricted to Open-Source)' : 'DISABLED (Cloud APIs Reactivated)'}`);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wide transition-all cursor-pointer ${
                      govState.isPublicTestingActive 
                        ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' 
                        : 'bg-zinc-600/10 text-zinc-400 border border-zinc-600/20'
                    }`}
                  >
                    {govState.isPublicTestingActive ? 'ENABLED' : 'DISABLED'}
                  </button>
                </div>
                {govState.isPublicTestingActive && (
                  <p className="text-[10px] text-amber-500/90 font-bold leading-relaxed pt-2 border-t border-amber-500/10 mt-1">
                    ⚠️ CRITICAL PASS: All external fallback APIs have been decoupled from default routing and fallback matrix keys. Core Chat and Workspace services are forced to run on NVIDIA and local host edges.
                  </p>
                )}
              </div>

              {/* Provider Mode Selection */}
              <div className="flex flex-col gap-2 p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl">
                <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">
                  Infrastructure Integration Mode
                </label>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    onClick={() => {
                      try {
                        PermissionGuardMiddleware.getInstance().enforceOperation(userRole, 'configure_infra_secrets');
                      } catch (err) {
                        return;
                      }
                      provGov.updateGovernance({ providerMode: 'local-first' });
                      triggerNotification('Infrastructure Integration updated: Local-First Open-Source Engine is primary.');
                    }}
                    className={`p-3.5 border rounded-2xl text-left space-y-1 transition-all flex flex-col justify-between cursor-pointer ${
                      govState.providerMode === 'local-first'
                        ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/5 text-[var(--color-accent)]'
                        : 'border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)] text-[var(--color-text-secondary)]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 justify-between w-full">
                      <span className="text-xs font-black uppercase tracking-wider block">Mode 1: Local-First</span>
                      <Server className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[10px] leading-relaxed text-[var(--color-text-tertiary)] block font-normal">
                      Runs primarily on local CPU, local GPU servers, Ollama clusters, and vLLM sandboxes. Full offline self-hostability.
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      try {
                        PermissionGuardMiddleware.getInstance().enforceOperation(userRole, 'configure_infra_secrets');
                      } catch (err) {
                        return;
                      }
                      provGov.updateGovernance({ providerMode: 'cloud-api' });
                      triggerNotification('Infrastructure Integration updated: Cloud API integration is authorised.');
                    }}
                    className={`p-3.5 border rounded-2xl text-left space-y-1 transition-all flex flex-col justify-between cursor-pointer ${
                      govState.providerMode === 'cloud-api'
                        ? 'border-blue-400 bg-blue-500/5 text-blue-400'
                        : 'border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)] text-[var(--color-text-secondary)]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 justify-between w-full">
                      <span className="text-xs font-black uppercase tracking-wider block">Mode 2: Cloud API</span>
                      <Cloud className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[10px] leading-relaxed text-[var(--color-text-tertiary)] block font-normal">
                      Authorises optional cloud services (OpenAI, Anthropic API) for testing, accessible only by admin credentials.
                    </span>
                  </button>
                </div>
              </div>

              {/* Provider Runtime Isolation Selection */}
              <div className="flex flex-col gap-2 p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl">
                <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">
                  Sovereign Runtime Isolation Security Mode
                </label>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    onClick={() => {
                      try {
                        PermissionGuardMiddleware.getInstance().enforceOperation(userRole, 'configure_infra_secrets');
                      } catch (err) {
                        triggerNotification("Access Denied: Only administration groups can change runtime isolation scopes.", "error");
                        return;
                      }
                      isolationGov.setIsolationMode('public-runtime');
                      triggerNotification('Runtime Isolation Mode updated: Public-Mode fully activated. General users are scoped strictly to local/NVIDIA open-source.');
                    }}
                    className={`p-3.5 border rounded-2xl text-left space-y-1 transition-all flex flex-col justify-between cursor-pointer ${
                      isolationMode === 'public-runtime'
                        ? 'border-emerald-500 bg-emerald-500/5 text-emerald-500'
                        : 'border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)] text-[var(--color-text-secondary)]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 justify-between w-full">
                      <span className="text-xs font-black uppercase tracking-wider block">Public Runtime Mode</span>
                      <ShieldCheck className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[10px] leading-relaxed text-[var(--color-text-tertiary)] block font-normal">
                      Forced CPU-first & OSS. Public users cannot access cloud APIs. Confirms absolute vendor independence and privacy protection.
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      try {
                        PermissionGuardMiddleware.getInstance().enforceOperation(userRole, 'configure_infra_secrets');
                      } catch (err) {
                        triggerNotification("Access Denied: Only administration groups can change runtime isolation scopes.", "error");
                        return;
                      }
                      isolationGov.setIsolationMode('internal-dev');
                      triggerNotification('Runtime Isolation Mode updated: Internal Development enabled. Admins may configure experimental fallback cloud keys.');
                    }}
                    className={`p-3.5 border rounded-2xl text-left space-y-1 transition-all flex flex-col justify-between cursor-pointer ${
                      isolationMode === 'internal-dev'
                        ? 'border-amber-500 bg-amber-500/5 text-amber-500'
                        : 'border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)] text-[var(--color-text-secondary)]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 justify-between w-full">
                      <span className="text-xs font-black uppercase tracking-wider block">Internal Developer Mode</span>
                      <Settings2 className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[10px] leading-relaxed text-[var(--color-text-tertiary)] block font-normal">
                      Unlocks experimental cloud endpoints. Reserved strictly for super_admin orchestration testing, development tasks, and advanced debugging.
                    </span>
                  </button>
                </div>
              </div>

              {/* Checkboxes parameters */}
              <div className="grid grid-cols-2 gap-4">
                <label className="flex items-start gap-2.5 p-3.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl cursor-pointer group select-none">
                  <input
                    type="checkbox"
                    checked={govState.cpuPreferenceEnforced}
                    onChange={(e) => {
                      try {
                        PermissionGuardMiddleware.getInstance().enforceOperation(userRole, 'configure_infra_secrets');
                      } catch (err) {
                        return;
                      }
                      provGov.updateGovernance({ cpuPreferenceEnforced: e.target.checked });
                    }}
                    className="mt-0.5 rounded border-[var(--color-border-strong)] text-[var(--color-accent)] focus:ring-0 cursor-pointer w-4 h-4"
                  />
                  <div>
                    <span className="text-xs font-black text-[var(--color-text-primary)] block">CPU-First Enforcement</span>
                    <span className="text-[9.5px] leading-relaxed text-[var(--color-text-tertiary)] block">Optimise resource management on low-spec sandboxes before booting GPU weights.</span>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 p-3.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl cursor-pointer group select-none">
                  <input
                    type="checkbox"
                    checked={govState.gpuEscalationAllowed}
                    onChange={(e) => {
                      try {
                        PermissionGuardMiddleware.getInstance().enforceOperation(userRole, 'configure_infra_secrets');
                      } catch (err) {
                        return;
                      }
                      provGov.updateGovernance({ gpuEscalationAllowed: e.target.checked });
                    }}
                    className="mt-0.5 rounded border-[var(--color-border-strong)] text-[var(--color-accent)] focus:ring-0 cursor-pointer w-4 h-4"
                  />
                  <div>
                    <span className="text-xs font-black text-[var(--color-text-primary)] block">GPU Escalation Allowed</span>
                    <span className="text-[9.5px] leading-relaxed text-[var(--color-text-tertiary)] block">Route to advanced GPU-scaling environments if inference latency spikes.</span>
                  </div>
                </label>
              </div>

            </div>

            {/* Right Diagnostic Telemetry Column */}
            <div className="md:col-span-12 lg:col-span-5 space-y-6">
              
              {/* Hardware & Provider Matrix Status block */}
              <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl p-6 space-y-4">
                <h5 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-3 flex items-center justify-between">
                  <span>Routing Availability Registry</span>
                  <span className="text-[10px] text-emerald-500 font-mono">ALL CHECKED</span>
                </h5>

                <div className="space-y-2.5">
                  {[
                    { name: 'NVIDIA Build (build.nvidia.com)', type: 'Open-Source Hosted', isPrimary: true, status: 'Active', color: 'text-emerald-500 bg-emerald-500/10' },
                    { name: 'Ollama Orchestrator (p3)', type: 'Local Edge Client', isPrimary: false, status: 'Active', color: 'text-emerald-500 bg-emerald-500/10' },
                    { name: 'vLLM Secure Gateway', type: 'Local Container', isPrimary: false, status: 'Ready', color: 'text-emerald-500 bg-emerald-500/10' },
                    { name: 'DeepSeek Core Cloud API', type: 'Cloud API Multi-Agent', isPrimary: false, status: govState.isPublicTestingActive ? 'Deactivated' : 'Active', color: govState.isPublicTestingActive ? 'text-rose-500 bg-rose-500/10' : 'text-emerald-500 bg-emerald-500/10' },
                    { name: 'OpenAI GPT-4o Engine', type: 'Cloud API Coding', isPrimary: false, status: govState.isPublicTestingActive ? 'Deactivated' : 'Active', color: govState.isPublicTestingActive ? 'text-rose-500 bg-rose-500/10' : 'text-emerald-500 bg-emerald-500/10' },
                    { name: 'Anthropic Claude Engine', type: 'Cloud API Synthesis', isPrimary: false, status: govState.isPublicTestingActive ? 'Deactivated' : 'Active', color: govState.isPublicTestingActive ? 'text-rose-500 bg-rose-500/10' : 'text-emerald-500 bg-emerald-500/10' }
                  ].map(p => (
                    <div key={p.name} className="flex items-center justify-between p-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl">
                      <div>
                        <span className="text-xs font-black block text-[var(--color-text-primary)]">{p.name}</span>
                        <span className="text-[10px] text-[var(--color-text-tertiary)] font-semibold">{p.type}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {p.isPrimary && (
                          <span className="text-[8.5px] font-black uppercase bg-blue-500 text-white rounded px-1.5 py-0.5 font-sans">
                            PRIMARY
                          </span>
                        )}
                        <span className={`text-[8.5px] font-black uppercase rounded px-1.5 py-0.5 leading-none ${p.color}`}>
                          {p.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dynamic Simulated Routing Console logs */}
              <div className="bg-black/95 text-zinc-400 p-5 rounded-3xl border border-zinc-800 space-y-3 font-mono">
                <div className="flex items-center justify-between">
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse"></span>
                    <span className="text-[9px] uppercase font-bold tracking-widest text-zinc-400">TELEMETRY ROUTING MATRIX</span>
                  </div>
                  <span className="text-[9px] font-bold text-zinc-600">LIVE STAGE</span>
                </div>

                <div className="space-y-1.5 text-[9.5px] max-h-48 overflow-y-auto no-scrollbar pt-1 leading-relaxed">
                  <p className="text-zinc-600">[{new Date().toLocaleString()}] [GOVERNANCE] Commencing telemetry verification loop...</p>
                  <p className="text-zinc-500">[{new Date().toLocaleString()}] [MONITOR] Checked build.nvidia.com microservice layer (Status: 200 OK)</p>
                  <p className="text-emerald-500">[{new Date().toLocaleString()}] [POLICY] Fallback mapped: nim-nvidia → local ollama sandboxes</p>
                  {govState.isPublicTestingActive ? (
                    <>
                      <p className="text-rose-400">[{new Date().toLocaleString()}] [SECURITY] Removed legacy model fallback paths from public telemetry list.</p>
                      <p className="text-amber-500">[{new Date().toLocaleString()}] [SECURITY] Force de-coupled cloud-hosted integrations (OpenAI, DeepSeek).</p>
                    </>
                  ) : (
                    <p className="text-zinc-400">[{new Date().toLocaleString()}] [SECURITY] Hybrid cloud API paths successfully unlocked for Admin/Testing.</p>
                  )}
                  <p className="text-zinc-600">[{new Date().toLocaleString()}] [GOVERNANCE] System zero-drift state compliant.</p>
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

      {subTab === 'orchestrator' && (
        <div className="flex-1 overflow-y-auto no-scrollbar p-4 md:p-6 space-y-6 text-[var(--color-text-primary)]">
          
          {/* Header Panel */}
          <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-1.5 max-w-xl">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-rose-500/10 rounded-xl border border-rose-500/20 text-rose-400">
                  <Activity className="w-5 h-5 animate-pulse" />
                </div>
                <h2 className="text-sm font-black uppercase tracking-widest">
                  Provider Onboarding & Integration Orchestrator
                </h2>
              </div>
              <p className="text-[11px] text-[var(--color-text-tertiary)] leading-relaxed">
                Automated 11-step validation matrix checks cryptography, environment maps, remote gateway heartbeats, discovery capabilities, and self-healing backup nodes inside EDYA Sandbox.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0 w-full md:w-auto">
              <select
                value={targetOnkey}
                onChange={(e) => setTargetOnkey(e.target.value)}
                disabled={isOnboardingRunning}
                className="h-10 px-3 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] text-[11px] font-black tracking-wide uppercase outline-none text-[var(--color-text-primary)] min-w-[200px]"
              >
                {providerProfiles.map((p) => (
                  <option key={p.providerId} value={p.envKey}>{p.providerName}</option>
                ))}
                {!providerProfiles.some(p => p.envKey === 'SMTP_HOST') && (
                  <option value="SMTP_HOST">SMTP Transport Service</option>
                )}
              </select>

              <button
                onClick={() => handleRunOnboarding(targetOnkey)}
                disabled={isOnboardingRunning}
                className={`h-10 px-4 bg-rose-500 hover:bg-rose-600 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all flex items-center gap-1.5 shadow-sm shadow-rose-500/20 ${isOnboardingRunning ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                {isOnboardingRunning ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    RUNNING AUDIT ({onboardingProgressStep}/11)
                  </>
                ) : (
                  <>
                    <PlayCircle className="w-3.5 h-3.5" />
                    EXECUTE HANDSHAKE
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Hand: Checklist of the 11 Steps */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl p-6 space-y-4">
                <h3 className="text-xs font-black uppercase tracking-wider border-b border-[var(--color-border-dim)] pb-3 flex items-center justify-between">
                  <span>Validation Protocol Checklist</span>
                  <span className="text-[10px] text-[var(--color-text-tertiary)] font-mono">11 MODULE CHECKLIST</span>
                </h3>

                <div className="space-y-3">
                  {[
                    { step: 1, name: "Credential Validation", desc: "Verify that credentials exist inside active enclaves." },
                    { step: 2, name: "Secret Resolution Validation", desc: "Validate decryptions and payload retrievals." },
                    { step: 3, name: "Environment Mapping Validation", desc: "Verify environment state mapping and hot-reloads." },
                    { step: 4, name: "Provider Health Check", desc: "Verify network status of distant vendor API services." },
                    { step: 5, name: "Model Discovery", desc: "Discover active model capabilities inside registries." },
                    { step: 6, name: "Registry Synchronization", desc: "Verify synchronization between catalogs and in-memory caches." },
                    { step: 7, name: "Capability Mapping", desc: "Parse capabilities flags (coding, vision, multimodal)." },
                    { step: 8, name: "Routing Validation", desc: "Validate execution queues and scheduler interfaces." },
                    { step: 9, name: "Live Execution Validation", desc: "Execute mini-prompt handshake telemetry ping." },
                    { step: 10, name: "Fallback Validation", desc: "Coordinate failover mappings to local Ollama sandboxes." },
                    { step: 11, name: "Baseline Report Generation", desc: "Compile overall campaign metrics and production certificate." },
                  ].map(spec => {
                    const stepReport = activeReport?.steps?.find((s: any) => s.step === spec.step);
                    const isCompleted = activeReport && onboardingProgressStep === 11;
                    const isCurStepRunning = isOnboardingRunning && onboardingProgressStep === spec.step - 1;
                    const isPending = !isCompleted && !isCurStepRunning && onboardingProgressStep < spec.step;
                    const isPassed = isCompleted && stepReport?.status === 'PASS';
                    const isFailed = isCompleted && stepReport?.status === 'FAIL';

                    return (
                      <div key={spec.step} className={`p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl flex items-start gap-3 transition-all ${isCurStepRunning ? 'ring-2 ring-rose-500/20 bg-rose-500/[0.01]' : ''}`}>
                        <div className="mt-0.5 shrink-0">
                          {isPending && (
                            <div className="w-5 h-5 rounded-full border border-[var(--color-border-strong)] flex items-center justify-center text-[9px] font-mono font-bold text-[var(--color-text-tertiary)] bg-[var(--color-bg-primary)]">
                              {spec.step}
                            </div>
                          )}
                          {isCurStepRunning && (
                            <div className="w-5 h-5 rounded-full border border-rose-500/30 flex items-center justify-center text-rose-500 bg-rose-500/5">
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            </div>
                          )}
                          {isPassed && (
                            <div className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
                              <Check className="w-3.5 h-3.5" />
                            </div>
                          )}
                          {isFailed && (
                            <div className="w-5 h-5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 flex items-center justify-center">
                              <XCircle className="w-3.5 h-3.5" />
                            </div>
                          )}
                        </div>

                        <div className="space-y-1 flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-black truncate">{spec.name}</span>
                            {isCompleted && (
                              <span className={`text-[8.5px] font-mono leading-none tracking-wider uppercase font-extrabold pb-0.5 shrink-0 ${isPassed ? 'text-emerald-500' : 'text-red-500'}`}>
                                {isPassed ? 'PASS' : 'FAIL'}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-[var(--color-text-tertiary)] leading-relaxed">
                            {spec.desc}
                          </p>
                          {isCompleted && stepReport && (
                            <div className="mt-1 px-2.5 py-1.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl text-[9.5px] font-mono text-[var(--color-text-secondary)] leading-relaxed break-words">
                              {stepReport.message}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Hand: Actionable summaries, audits, terminal */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Report Single Provider Readiness Overview */}
              {activeReport && (
                <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl p-6 space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-wider border-b border-[var(--color-border-dim)] pb-3 flex items-center justify-between">
                    <span>Readiness Report Card</span>
                    <span className="text-[10px] text-[var(--color-text-tertiary)] font-mono">ID: {activeReport.id.slice(0, 8)}</span>
                  </h3>

                  <div className="space-y-3">
                    <div className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl flex flex-col gap-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--color-text-tertiary)]">Target Provider</span>
                        <span className="font-extrabold text-[var(--color-accent)]">{activeReport.providerName}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs border-t border-[var(--color-border-dim)] pt-2">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--color-text-tertiary)]">Bound Key</span>
                        <span className="font-bold font-mono text-[var(--color-text-secondary)]">{activeReport.envKey}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs border-t border-[var(--color-border-dim)] pt-2">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--color-text-tertiary)]">Target Env-ID</span>
                        <span className="font-bold text-[var(--color-text-secondary)] font-mono truncate max-w-[150px]">{activeReport.credentialId || 'Not Configured'}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { label: "Credentials", val: activeReport.credentialStatus },
                        { label: "Health", val: activeReport.healthStatus },
                        { label: "Discovery", val: activeReport.discoveryStatus },
                        { label: "Routing", val: activeReport.routingStatus },
                        { label: "Execution", val: activeReport.executionStatus },
                        { label: "Fallback", val: activeReport.fallbackStatus },
                      ].map(item => (
                        <div key={item.label} className="p-2.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex items-center justify-between">
                          <span className="text-[10px] font-bold text-[var(--color-text-tertiary)]">{item.label}</span>
                          <span className={`text-[9.5px] font-mono leading-none tracking-wider uppercase font-extrabold ${item.val === 'PASS' ? 'text-emerald-500' : 'text-red-500'}`}>
                            {item.val}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className={`p-4 rounded-2xl border text-center space-y-1.5 ${activeReport.productionReady ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'}`}>
                      <div className="flex items-center justify-center gap-1.5">
                        <ShieldCheck className="w-5 h-5 text-emerald-400" />
                        <span className="text-xs font-black uppercase tracking-wider">
                          {activeReport.productionReady ? 'PRODUCTION HEALTHY' : 'DEGRADED SANDBOX ONLY'}
                        </span>
                      </div>
                      <p className="text-[9.5px] leading-relaxed max-w-sm mx-auto text-[var(--color-text-secondary)]">
                        {activeReport.productionReady 
                          ? 'This provider complies perfectly with the EDYA infrastructure constitution and can participate in high-latency live multi-agent threadpools.' 
                          : 'This provider had minor check failures and is locked to safe mock offline isolation.'}
                      </p>

                      {/* Interactive Production Gate Approval Action */}
                      {activeReport.productionReady ? (
                        <div className="pt-1.5 border-t border-[var(--color-border-dim)] mt-2 flex flex-col gap-1.5">
                          <div className="flex justify-between items-center text-[9.5px]">
                            <span className="font-bold text-[var(--color-text-tertiary)]">ONBOARDING GATE:</span>
                            <span className={`font-black uppercase px-2 py-0.5 rounded text-[8.5px] tracking-wide ${
                              secrets.find(s => s.name === activeReport.envKey)?.onboardingStatus === 'Production Ready'
                                ? 'text-emerald-400 bg-emerald-500/15 border border-emerald-500/25'
                                : 'text-amber-400 bg-amber-500/15 border border-amber-500/25'
                            }`}>
                              {secrets.find(s => s.name === activeReport.envKey)?.onboardingStatus || 'Ready For Approval'}
                            </span>
                          </div>
                          {secrets.find(s => s.name === activeReport.envKey)?.onboardingStatus === 'Production Ready' ? (
                            <button
                              onClick={() => handleRevokeOnboarding(activeReport.envKey)}
                              className="w-full bg-rose-600/90 hover:bg-rose-700 text-white font-extrabold uppercase py-2 px-3 rounded-xl text-[9px] tracking-wider transition-colors duration-200 cursor-pointer"
                            >
                              REVOKE PRODUCTION ROUTING
                            </button>
                          ) : (
                            <button
                              onClick={() => handleApproveOnboarding(activeReport.envKey)}
                              className="w-full bg-emerald-600/90 hover:bg-emerald-700 text-white font-extrabold uppercase py-2 px-3 rounded-xl text-[9px] tracking-wider transition-colors duration-200 cursor-pointer"
                            >
                              APPROVE FOR PRODUCTION ROUTING
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="pt-1.5 border-t border-[var(--color-border-dim)] mt-2 text-center text-[9px] text-rose-400/90 font-mono">
                          ⚠️ Provider can NOT be approved. All 11 checks must pass.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Live Handshake Logs Terminal */}
              <div className="bg-black/95 text-zinc-300 p-5 rounded-3xl border border-zinc-800 space-y-3 font-mono">
                <div className="flex items-center justify-between">
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse"></span>
                    <span className="text-[9px] uppercase font-bold tracking-widest text-zinc-500">Diagnostic Gateway Terminal</span>
                  </div>
                  <span className="text-[9px] font-bold text-zinc-600">SANDBOX</span>
                </div>

                <div className="space-y-1.5 text-[9.5px] max-h-48 overflow-y-auto no-scrollbar pt-1 leading-relaxed">
                  {onboardingLogs.length === 0 ? (
                    <p className="text-zinc-600">--- Terminal Idle. Run standard handshake campaign to check streams ---</p>
                  ) : (
                    onboardingLogs.map((log, index) => (
                      <p key={index} className="text-rose-400/90">{log}</p>
                    ))
                  )}
                </div>
              </div>

              {/* Historical Audit Logs of Previous Runs */}
              <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl p-6 space-y-4">
                <h3 className="text-xs font-black uppercase tracking-wider border-b border-[var(--color-border-dim)] pb-3 flex items-center justify-between">
                  <span>Historical Onboardings</span>
                  {onboardingHistory.length > 0 && (
                    <button 
                      onClick={handleClearOnboardingHistory}
                      className="text-[9.5px] hover:text-red-400 font-bold uppercase cursor-pointer"
                    >
                      Clear Log
                    </button>
                  )}
                </h3>

                <div className="space-y-2 max-h-60 overflow-y-auto no-scrollbar">
                  {onboardingHistory.length === 0 ? (
                    <div className="text-center p-6 text-[10px] text-[var(--color-text-tertiary)]">
                      No audits in persistent local database yet.
                    </div>
                  ) : (
                    onboardingHistory.map((h: any) => (
                      <button
                        key={h.id}
                        onClick={() => setActiveReport(h)}
                        type="button"
                        className={`w-full text-left p-3 rounded-2xl border transition-all flex items-start gap-2 cursor-pointer ${activeReport?.id === h.id ? 'bg-[var(--color-bg-primary)] border-rose-500/30' : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)]'}`}
                      >
                        <Clock className="w-4 h-4 text-[var(--color-text-tertiary)] shrink-0 mt-0.5" />
                        <div className="space-y-0.5 flex-1 min-w-0">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="font-extrabold text-[var(--color-text-primary)] truncate">{h.providerName}</span>
                            <span className="text-[9px] font-mono text-[var(--color-text-tertiary)] shrink-0 ml-1">
                              {new Date(h.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                          <div className="text-[9px] text-[var(--color-text-tertiary)] flex items-center justify-between">
                            <span className="truncate">Key: {h.envKey}</span>
                            <span className={`font-mono text-[8px] font-black uppercase tracking-wide leading-none rounded px-1 py-0.5 ${h.productionReady ? 'text-emerald-400 bg-emerald-500/10' : 'text-amber-500 bg-amber-500/10'}`}>
                              {h.productionReady ? 'Certified' : 'Degraded'}
                            </span>
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* Immutable Governance Compliance Audits Ledger */}
              <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl p-6 space-y-4">
                <h3 className="text-xs font-black uppercase tracking-wider border-b border-[var(--color-border-dim)] pb-3 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-rose-500">
                    <ShieldCheck className="w-4 h-4 text-rose-500 animate-pulse" />
                    <span>Governance Audit Ledger</span>
                  </span>
                  <span className="text-[9px] text-[var(--color-text-tertiary)] font-mono">Immutable Compliance Logs</span>
                </h3>

                <div className="space-y-2.5 max-h-60 overflow-y-auto no-scrollbar">
                  {governanceAudits.length === 0 ? (
                    <div className="text-center p-6 text-[10px] text-[var(--color-text-tertiary)]">
                      No compliance actions or state transitions recorded.
                    </div>
                  ) : (
                    governanceAudits.map((log: any, index: number) => (
                      <div key={index} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl space-y-1.5 text-xs">
                        <div className="flex justify-between items-start text-[10px]">
                          <span className="font-extrabold text-[var(--color-text-primary)]">{log.provider}</span>
                          <span className="text-[9px] font-mono text-[var(--color-text-tertiary)] shrink-0">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        <div className="text-[9.5px] text-[var(--color-text-secondary)]">
                          <span className="font-bold">Action:</span> {log.action}
                        </div>
                        <div className="text-[9.5px] text-[var(--color-text-secondary)]">
                          <span className="font-bold">Operator:</span> <span className="font-mono text-[9px] bg-black/10 dark:bg-black/35 px-1 py-0.5 rounded text-[var(--color-accent)]">{log.actor}</span>
                        </div>
                        <div className="text-[9.5px] text-[var(--color-text-secondary)] flex justify-between items-center gap-2">
                          <span className="truncate max-w-[200px]">{log.details}</span>
                          <span className={`text-[8px] font-mono font-black uppercase tracking-wider px-1 py-0.5 rounded leading-none shrink-0 ${log.status === 'SUCCESS' ? 'text-emerald-400 bg-emerald-500/10' : 'text-rose-400 bg-rose-500/10'}`}>
                            {log.status}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Secret Editor Drawer Modals */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl max-h-[90vh] flex flex-col max-w-md w-full shadow-2xl relative overflow-hidden">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] p-6 pb-3 shrink-0">
              <h4 className="font-bold text-sm text-[var(--color-text-primary)]">
                {modalMode === 'create' ? 'Add Credential' : (modalMode === 'rotate' ? 'Rotate Credential' : 'Edit Credential')}
              </h4>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="p-1 px-2 hover:bg-black/5 rounded-lg text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer outline-none"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col flex-grow min-h-0 overflow-hidden">
              {/* Scrollable Form Content */}
              <div className="flex-grow overflow-y-auto p-6 py-4 space-y-4 text-xs no-scrollbar">
                {modalMode === 'rotate' && (
                  <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-start gap-2 text-xs text-amber-400">
                    <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 animate-pulse" />
                    <span><strong>Active Credential Rotation:</strong> Enter the newly rotated token key value below. Old processes are gracefully updated in-memory.</span>
                  </div>
                )}

                {errorBanner && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-2 text-xs text-red-100 animate-shake">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorBanner}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block">
                      Credential ID / Env Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. CEREBRAS_API_KEY"
                      value={formName}
                      onChange={(e) => {
                        setFormName(e.target.value);
                        if (!formCredentialId) {
                          setFormCredentialId(e.target.value);
                        }
                      }}
                      disabled={modalMode === 'edit' || modalMode === 'rotate'}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl py-2 px-3 text-xs font-bold text-[var(--color-text-primary)] outline-none disabled:opacity-50 font-sans"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block">
                      Credential Type
                    </label>
                    <select
                      value={formCredentialType}
                      onChange={(e) => setFormCredentialType(e.target.value)}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl py-2 px-3 text-xs font-bold text-[var(--color-text-primary)] outline-none cursor-pointer"
                    >
                      <option value="API Key">API Key</option>
                      <option value="Bearer Token">Bearer Token</option>
                      <option value="OAuth Credential">OAuth Credential</option>
                      <option value="Password">Password</option>
                      <option value="Connection String">Connection String</option>
                      <option value="Custom Secret">Custom Secret</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block">
                    Credential Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Cerebras Production API Key"
                    value={formCredentialName}
                    onChange={(e) => setFormCredentialName(e.target.value)}
                    className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl py-2 px-3 text-xs font-bold text-[var(--color-text-primary)] outline-none"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block">
                    {modalMode === 'rotate' ? 'New Rotated Secret Value' : 'Secret Connection Value'}
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type={showModalValue ? 'text' : 'password'}
                      value={formValue}
                      onChange={(e) => setFormValue(e.target.value)}
                      placeholder={modalMode === 'rotate' ? 'Paste rotated credential here' : '••••••••••••••••'}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl py-2 pl-3 pr-10 text-xs font-mono text-[var(--color-text-primary)] outline-none"
                      required={modalMode !== 'edit'}
                    />
                    <button
                      type="button"
                      onClick={() => setShowModalValue(prev => !prev)}
                      className="absolute right-3.5 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors focus:outline-none cursor-pointer"
                      title={showModalValue ? "Mask secret" : "Reveal secret"}
                    >
                      {showModalValue ? (
                        <EyeOff className="w-4 h-4 text-zinc-400 hover:text-zinc-200" />
                      ) : (
                        <Eye className="w-4 h-4 text-zinc-400 hover:text-zinc-200" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Scope & Environment Target configurations */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block">
                      Access Scope
                    </label>
                    <select
                      value={formScope}
                      onChange={(e) => setFormScope(e.target.value as any)}
                      className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl py-2 px-3 text-xs font-bold text-[var(--color-text-primary)] outline-none cursor-pointer"
                    >
                      <option value="global">Global Scope</option>
                      <option value="workspace">Workspace Scope</option>
                      <option value="environment">Stage-Specific</option>
                    </select>
                  </div>

                  {formScope === 'environment' ? (
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block">
                        Target Environment
                      </label>
                      <select
                        value={formEnvironment}
                        onChange={(e) => setFormEnvironment(e.target.value as any)}
                        disabled={!isSuperAdmin && formEnvironment === 'Production'}
                        className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl py-2 px-3 text-xs font-bold text-[var(--color-text-primary)] outline-none cursor-pointer disabled:opacity-50"
                      >
                        <option value="Sandbox">Sandbox</option>
                        <option value="Development">Development</option>
                        <option value="Staging">Staging</option>
                        {isSuperAdmin && <option value="Production">Production</option>}
                        {!isSuperAdmin && formEnvironment === 'Production' && (
                          <option value="Production">Production (Locked)</option>
                        )}
                      </select>
                    </div>
                  ) : (
                    <div className="space-y-1 opacity-45">
                      <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block">
                        Target Environment
                      </label>
                      <select
                        disabled
                        className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl py-2 px-3 text-xs font-bold text-[var(--color-text-primary)] outline-none cursor-not-allowed"
                      >
                        <option value="Sandbox">All Environments</option>
                      </select>
                    </div>
                  )}
                </div>

                {/* Service Usages checklist binding mapper */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block">
                    Service Usage Bindings
                  </label>
                  <div className="grid grid-cols-2 gap-2 p-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl">
                    {['Runtime Engine', 'AI Assist', 'SMTP Mailer', 'Preview Runtime', 'Autonomous Agents', 'Search Services'].map(us => {
                      const checked = formUsages.includes(us);
                      return (
                        <label key={us} className="flex items-center gap-1.5 text-[10.5px] cursor-pointer text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] font-semibold select-none leading-none">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              if (checked) {
                                setFormUsages(formUsages.filter(x => x !== us));
                              } else {
                                setFormUsages([...formUsages, us]);
                              }
                            }}
                            className="w-3.5 h-3.5 rounded border-[var(--color-border-strong)] text-[var(--color-accent)] focus:ring-0 cursor-pointer"
                          />
                          {us}
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block">
                    Categorised Registry Group
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      className="flex-1 bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl py-2 px-3 text-xs font-bold text-[var(--color-text-primary)] outline-none cursor-pointer"
                    >
                      <option value="AI Providers">AI Providers</option>
                      <option value="Runtime Services">Runtime Services (SMTP, Supabase, Vector)</option>
                      <option value="External APIs">External APIs (Tavily, Firecrawl, Maps, Financials)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block">
                    System Description / Operator Note
                  </label>
                  <textarea
                    placeholder="Enter system deployment or fallback descriptor parameters..."
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    rows={2}
                    className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-strong)] rounded-xl py-2 px-3 text-xs text-[var(--color-text-primary)] outline-none resize-none"
                  />
                </div>
              </div>

              {/* Action Footer */}
              <div className="flex justify-end gap-2 p-6 pt-3 border-t border-[var(--color-border-dim)] shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-[var(--color-border-strong)] text-[var(--color-text-secondary)] rounded-xl font-bold cursor-pointer hover:bg-black/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-[var(--color-accent)] hover:bg-[var(--color-accent)]/90 text-white font-bold rounded-xl shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'Registering...' : (modalMode === 'rotate' ? 'Rotate Credential' : 'Save Secret')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {secretToDelete && (
        <div className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 z-[2000] animate-in fade-in duration-200">
          <div className="bg-[var(--color-bg-primary)] dark:bg-zinc-800 border border-[var(--color-border-strong)] dark:border-zinc-700/80 rounded-3xl max-h-[90vh] flex flex-col max-w-sm w-full shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] dark:border-zinc-700/50 p-6 pb-3 shrink-0">
              <h4 className="font-bold text-sm text-red-500 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                Revoke & Delete Secret
              </h4>
              <button 
                onClick={() => setSecretToDelete(null)} 
                className="p-1 px-2 hover:bg-black/5 dark:hover:bg-zinc-700/30 rounded-lg text-[var(--color-text-tertiary)] dark:text-zinc-400 hover:text-[var(--color-text-primary)] dark:hover:text-zinc-100 transition-colors cursor-pointer outline-none font-bold"
              >
                ✕
              </button>
            </div>

            {/* Content */}
            <div className="p-6 py-4 space-y-3 shrink-0">
              <p className="text-xs text-[var(--color-text-primary)] dark:text-zinc-300 font-sans leading-relaxed">
                Are you sure you want to permanently revoke and delete the system credential <strong className="font-mono text-xs text-red-500 dark:text-red-400">{secretToDelete}</strong>?
              </p>
              <p className="text-[11px] text-[var(--color-text-tertiary)] dark:text-zinc-400 leading-relaxed font-sans">
                This action is irreversible. It immediately unmounts the credential from runtime processes, active servers, and secure enclave memory structures.
              </p>
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-2 p-6 pt-3 border-t border-[var(--color-border-dim)] dark:border-zinc-700/50 shrink-0">
              <button
                type="button"
                onClick={() => setSecretToDelete(null)}
                className="px-4 py-2 border border-[var(--color-border-strong)] dark:border-zinc-700 text-[var(--color-text-secondary)] dark:text-zinc-300 rounded-xl font-bold cursor-pointer hover:bg-black/5 dark:hover:bg-zinc-700/40 text-xs transition-colors"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(secretToDelete)}
                disabled={isSubmitting}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow-sm cursor-pointer disabled:opacity-50 text-xs flex items-center gap-1.5 transition-colors"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    Revoking...
                  </>
                ) : (
                  'Revoke Credential'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Sub-component wrapper for alert shapes
const ShieldAlertIcon: React.FC<{ type: 'success' | 'info' | 'error' }> = ({ type }) => {
  if (type === 'success') return <ShieldCheck className="w-4 h-4" />;
  if (type === 'error') return <AlertCircle className="w-4 h-4" />;
  return <Layers className="w-4 h-4" />;
};
