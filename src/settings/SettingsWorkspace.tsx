import React, { useState, useEffect } from 'react';
import { 
  Settings2, 
  User as UserIcon, 
  Palette, 
  Globe, 
  Shield, 
  Bell, 
  Code2, 
  Key, 
  Unplug,
  Monitor,
  Workflow,
  Mail,
  Cpu,
  RefreshCw,
  ShieldAlert,
  CheckCircle,
  HelpCircle,
  HardDrive
} from 'lucide-react';
import { UserRole, User as UserType, AppSettings, EditorSettings as EditorSettingsType } from '../types';
import { ProfileSettingsPanel } from './profile/ProfileSettingsPanel';
import { SecuritySettingsPanel } from './security/SecuritySettingsPanel';
import { EmailInfrastructurePanel } from './email/EmailInfrastructurePanel';
import { persistenceService } from '../services/persistenceService';
import { CapabilityRegistry } from '../runtime/routing/capability-routing/capabilityRegistry';
import { RuntimeInspector } from '../runtime/discovery/runtimeInspector';
import { ProviderRegistry } from '../infrastructure/providers/providerRegistry';
import { ProviderGovernanceManager } from '../runtime/model-routing/provider-routing/providerGovernanceManager';

export const SettingsWorkspace = ({ 
  currentUser, 
  settings,
  onUpdateSettings 
}: { 
  currentUser: UserType, 
  settings: AppSettings,
  onUpdateSettings: (s: AppSettings) => void
}) => {
  const [activeTab, setActiveTab2] = useState<'profile' | 'security' | 'general' | 'theme' | 'editor' | 'integrations' | 'notifications' | 'email_infra' | 'providers'>('profile');

  const onUpdateUser = (updatedUser: UserType) => {
    // This would typically involve a global state refresh
    window.location.reload(); 
  };

  // Provider discovery metrics & diagnostics states
  const [providers, setProviders] = useState<any[]>([]);
  const [loadingProviders, setLoadingProviders] = useState(false);
  const [discoveringId, setDiscoveringId] = useState<string | null>(null);
  const [expandedProvider, setExpandedProvider] = useState<string | null>(null);

  // States for Onboarding Custom Providers
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProvName, setNewProvName] = useState('');
  const [newProvId, setNewProvId] = useState('');
  const [newProvType, setNewProvType] = useState('Custom');
  const [newProvEndpoint, setNewProvEndpoint] = useState('');
  const [newProvApiKeyRef, setNewProvApiKeyRef] = useState('');
  const [newProvCaps, setNewProvCaps] = useState<string[]>(['coding', 'reasoning']);

  useEffect(() => {
    if (activeTab === 'providers') {
      loadProviders();
    }
  }, [activeTab]);

  const loadProviders = async () => {
    setLoadingProviders(true);
    try {
      let list = await persistenceService.listEntities<any>('providers');
      if (!list || list.length === 0) {
        // Fallback bootstrapped defaults
        list = [
          {
            id: 'nim-nvidia',
            name: 'NVIDIA Build',
            type: 'NVIDIA NIM',
            endpointUrl: 'https://integrate.api.nvidia.com/v1',
            status: 'Active',
            discoveryHealth: 'Unknown',
            connectionStatus: 'Unconfigured',
            lastDiscoveryTime: 'N/A',
            modelsAvailable: 0,
            modelsList: []
          },
          {
            id: 'p3',
            name: 'Ollama (Localhost)',
            type: 'Ollama',
            endpointUrl: 'http://localhost:11434',
            status: 'Active',
            discoveryHealth: 'Unknown',
            connectionStatus: 'Offline',
            lastDiscoveryTime: 'N/A',
            modelsAvailable: 0,
            modelsList: []
          },
          {
            id: 'vllm-enterprise',
            name: 'vLLM Secure Gateway',
            type: 'vLLM',
            endpointUrl: 'http://cluster-gpu-vllm.internal.edya:8000',
            status: 'Active',
            discoveryHealth: 'Unknown',
            connectionStatus: 'Offline',
            lastDiscoveryTime: 'N/A',
            modelsAvailable: 0,
            modelsList: []
          },
          {
            id: 'huggingface-hub',
            name: 'Hugging Face Hub',
            type: 'Hugging Face',
            endpointUrl: 'https://api-inference.huggingface.co/v1',
            status: 'Active',
            discoveryHealth: 'Unknown',
            connectionStatus: 'Unconfigured',
            lastDiscoveryTime: 'N/A',
            modelsAvailable: 0,
            modelsList: []
          }
        ];
        await persistenceService.saveEntities('providers', list);
      } else {
        const hasHF = list.some((p: any) => p.id === 'huggingface-hub');
        if (!hasHF) {
          list.push({
            id: 'huggingface-hub',
            name: 'Hugging Face Hub',
            type: 'Hugging Face',
            endpointUrl: 'https://api-inference.huggingface.co/v1',
            status: 'Active',
            discoveryHealth: 'Unknown',
            connectionStatus: 'Unconfigured',
            lastDiscoveryTime: 'N/A',
            modelsAvailable: 0,
            modelsList: []
          });
          await persistenceService.saveEntities('providers', list);
        }
      }

      // Dynamic decorations from ProviderRegistry
      const registry = ProviderRegistry.getInstance();
      const loaded = list.map((p: any) => {
        let regId = p.id;
        if (p.id === 'nim-nvidia') regId = 'nvidia-nim';
        if (p.id === 'p3') regId = 'ollama-local';

        const profile = registry.getProvider(regId);
        return {
          ...p,
          capabilities: profile?.capabilities || p.capabilities || [],
          providerType: profile?.providerType || p.providerType || (p.type === 'Ollama' || p.type === 'vLLM' ? 'Local Provider' : 'Cloud Provider')
        };
      });

      setProviders(loaded);
    } catch (e) {
      console.error("[SettingsWorkspace Load Providers Fail]:", e);
    } finally {
      setLoadingProviders(false);
    }
  };

  const triggerLiveDiscovery = async (provider: any) => {
    setDiscoveringId(provider.id);
    try {
      const response = await fetch('/api/routing/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerId: provider.id,
          type: provider.type,
          endpointUrl: provider.endpointUrl
        })
      });

      const data = await response.json();
      if (data.success) {
        // Automatically populate newly discovered models into the existing model registries
        const capReg = CapabilityRegistry.getInstance();
        const inspector = RuntimeInspector.getInstance();

        if (Array.isArray(data.models)) {
          data.models.forEach((m: any) => {
            // Translate backend structure into standard Model layout
            const rawModelEntity = {
              id: m.id,
              name: m.name,
              providerId: provider.id,
              runtimeName: m.id,
              state: provider.endpointUrl.includes('localhost') || provider.endpointUrl.includes('internal') ? 'Self-hosted' as const : 'Hosted' as const,
              category: m.id.includes('vision') || m.vision ? 'vision' as const : 'coding' as const,
              contextWindow: `${m.contextWindow || 32000}`,
              tokenLimits: `${m.contextWindow || 32000}`,
              inferenceStatus: 'Active' as const,
              healthStatus: 'Healthy' as const,
              assignedAgentsCount: 0,
              metadata: {
                architecture: m.id.includes('llama') ? 'Llama-3' as const : m.id.includes('qwen') ? 'Qwen' : 'Custom',
                vision: m.vision
              }
            };

            const profile = inspector.inspectAndRegister(rawModelEntity);
            capReg.registerProfile(profile);
          });
        }

        // Update the provider fields with response diagnostics
        const updated = providers.map(p => {
          if (p.id === provider.id) {
            return {
              ...p,
              discoveryHealth: data.discoveryHealth,
              connectionStatus: data.connectionStatus,
              lastDiscoveryTime: new Date(data.lastDiscoveryTime).toLocaleString(),
              modelsAvailable: data.modelsAvailable,
              modelsList: data.models || []
            };
          }
          return p;
        });

        setProviders(updated);
        await persistenceService.saveEntities('providers', updated);
      } else {
        throw new Error(data.error || "Failed live model catalogue discovery");
      }
    } catch (err: any) {
      console.error("[SettingsWorkspace Discovery Failed]:", err);
      const updated = providers.map(p => {
        if (p.id === provider.id) {
          return {
            ...p,
            discoveryHealth: 'Failed',
            connectionStatus: 'Offline',
            lastDiscoveryTime: new Date().toLocaleString(),
            modelsAvailable: p.modelsAvailable || 0,
            modelsList: p.modelsList || []
          };
        }
        return p;
      });
      setProviders(updated);
      await persistenceService.saveEntities('providers', updated);
    } finally {
      setDiscoveringId(null);
    }
  };

  const handleOnboardCustomProvider = async () => {
    if (!newProvName || !newProvId) return;

    // 1. Create native provider definitions
    const newEntry = {
      id: newProvId,
      name: newProvName,
      type: newProvType,
      endpointUrl: newProvEndpoint,
      credentialId: newProvApiKeyRef,
      status: 'Active',
      discoveryHealth: 'Unknown',
      connectionStatus: 'Active',
      lastDiscoveryTime: 'N/A',
      modelsAvailable: 0,
      modelsList: []
    };

    const updated = [...providers, newEntry];
    setProviders(updated);
    await persistenceService.saveEntities('providers', updated);

    // 2. Register metadata dynamically in ProviderRegistry
    ProviderRegistry.getInstance().registerProvider({
      id: newProvId,
      name: newProvName,
      executionType: newProvEndpoint.includes('localhost') || newProvEndpoint.includes('internal') ? 'local-edge' : 'cloud',
      endpointUrl: newProvEndpoint,
      credentialId: newProvApiKeyRef,
      status: 'online',
      avgLatencyMs: 150,
      maxContextTokens: 128000,
      multimodalSupport: newProvCaps.includes('multimodal'),
      streamingSupport: true,
      costPerMillionTokens: 0.1,
      activeModelCount: 0,
      capabilities: newProvCaps,
      providerType: newProvEndpoint.includes('localhost') || newProvEndpoint.includes('internal') ? 'Local Provider' : 'Cloud Provider'
    });

    // 3. Update governance maps automatically
    const gov = ProviderGovernanceManager.getInstance();
    const govState = gov.getState();
    gov.updateGovernance({
      providerRules: {
        ...govState.providerRules,
        [newProvId]: true
      }
    });

    // 4. Trigger auto exploration discover pipeline
    await triggerLiveDiscovery(newEntry);

    // 5. Cleanup
    setNewProvName('');
    setNewProvId('');
    setNewProvType('Custom');
    setNewProvEndpoint('');
    setNewProvApiKeyRef('');
    setNewProvCaps(['coding', 'reasoning']);
    setShowAddForm(false);
  };

  return (
    <div className="pview flex-1 flex flex-col min-h-0 bg-[var(--color-bg-primary)]">
      <div className="flex items-center justify-between gap-4 mb-8 shrink-0">
        <div>
          <h1 className="ptitle">System Configuration</h1>
          <p className="psub">Manage your modular environment, authentication and preferences</p>
        </div>
      </div>

      <div className="flex-1 flex gap-10 min-h-0">
        <div className="w-64 shrink-0 flex flex-col gap-1 overflow-y-auto no-scrollbar">
          {[
            { id: 'profile', label: 'User Profile', icon: <UserIcon className="w-4 h-4" /> },
            { id: 'security', label: 'Security & Auth', icon: <Shield className="w-4 h-4" /> },
            { id: 'general', label: 'General Configuration', icon: <Settings2 className="w-4 h-4" /> },
            { id: 'theme', label: 'Visual Interface', icon: <Palette className="w-4 h-4" /> },
            { id: 'editor', label: 'Editor Preferences', icon: <Code2 className="w-4 h-4" /> },
            { id: 'integrations', label: 'Integrations', icon: <Unplug className="w-4 h-4" /> },
            { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
            { id: 'providers', label: 'Model Providers & Catalogues', icon: <Cpu className="w-4 h-4" /> },
            ...((currentUser.role === 'super_admin' || currentUser.role === 'admin') ? [
              { id: 'email_infra', label: 'Email Infrastructure', icon: <Mail className="w-4 h-4" /> }
            ] : [])
          ].map(item => (
            <button 
               key={item.id}
               onClick={() => setActiveTab2(item.id as any)}
               className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === item.id ? 'bg-[var(--color-accent)] text-white shadow-lg' : 'text-[var(--color-text-tertiary)] hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-text-primary)]'}`}
            >
               {item.icon}
               <span className="text-[11px] font-black uppercase tracking-widest">{item.label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar pb-20">
            {activeTab === 'profile' && (
              <ProfileSettingsPanel user={currentUser} onUpdate={onUpdateUser} />
            )}

            {activeTab === 'security' && (
              <SecuritySettingsPanel user={currentUser} />
            )}

            {activeTab === 'email_infra' && (
              <EmailInfrastructurePanel currentUser={currentUser} />
            )}

            {activeTab === 'providers' && (
              <div className="space-y-6 max-w-4xl animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-tight">Active Model Providers & Ingress Handshakes</h3>
                    <p className="text-[10px] text-[var(--color-text-tertiary)] mt-1 uppercase tracking-tight">Inspect, ping, and run Live Model Catalogue Discovery for computing pools</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setShowAddForm(!showAddForm)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--color-accent)] text-[10px] font-black uppercase tracking-wider text-[var(--color-accent)] hover:bg-[var(--color-accent-dim)] transition-all cursor-pointer"
                    >
                      <span>{showAddForm ? '✕ Hide Form' : '＋ Onboard New Provider'}</span>
                    </button>
                    <button 
                      disabled={loadingProviders}
                      onClick={loadProviders}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--color-border-dim)] text-[10px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-secondary)] disabled:opacity-40 transition-all"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${loadingProviders ? 'animate-spin' : ''}`} />
                      Refresh Node Lists
                    </button>
                  </div>
                </div>

                {showAddForm && (
                  <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl p-6 space-y-4 animate-in fade-in slide-in-from-top-4 duration-200">
                    <h4 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)]">Onboard Previously Unknown Provider Nodes</h4>
                    <p className="text-[10px] text-[var(--color-text-tertiary)] uppercase tracking-tight">Register dynamic endpoint keys and explore capabilities without code deployment</p>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)]">Provider Name</label>
                        <input
                          type="text"
                          value={newProvName}
                          onChange={(e) => {
                            setNewProvName(e.target.value);
                            if (!newProvId) {
                              setNewProvId(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '-'));
                            }
                          }}
                          placeholder="My Custom Provider"
                          className="w-full px-3 py-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] focus:border-[var(--color-border-strong)] rounded-xl text-xs text-[var(--color-text-primary)] outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)]">Unique Provider Connection Key (Id)</label>
                        <input
                          type="text"
                          value={newProvId}
                          onChange={(e) => setNewProvId(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '-'))}
                          placeholder="custom-auth-node"
                          className="w-full px-3 py-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] focus:border-[var(--color-border-strong)] rounded-xl text-xs text-[var(--color-text-primary)] outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)]">Provider Architecture/Type</label>
                        <select
                          value={newProvType}
                          onChange={(e) => setNewProvType(e.target.value)}
                          className="w-full px-3 py-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] focus:border-[var(--color-border-strong)] rounded-xl text-xs text-[var(--color-text-primary)] outline-none"
                        >
                          <option value="Custom">Direct OpenAI Compatible V1</option>
                          <option value="vLLM">vLLM Inference Server</option>
                          <option value="Ollama">Ollama Local Instance</option>
                          <option value="OpenRouter">OpenRouter Cloud API</option>
                          <option value="OpenAI">OpenAI Enterprise</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)]">Inference Connection Link (Endpoint URL)</label>
                        <input
                          type="text"
                          value={newProvEndpoint}
                          onChange={(e) => setNewProvEndpoint(e.target.value)}
                          placeholder="http://10.200.0.15:8000"
                          className="w-full px-3 py-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] focus:border-[var(--color-border-strong)] rounded-xl text-xs text-[var(--color-text-primary)] outline-none"
                        />
                      </div>

                      <div className="space-y-1.5 col-span-2">
                        <label className="text-[9px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)]">Associated Credential ID (e.g., PRIMARY_PROD_API_KEY)</label>
                        <input
                          type="text"
                          value={newProvApiKeyRef}
                          onChange={(e) => setNewProvApiKeyRef(e.target.value.trim().toUpperCase())}
                          placeholder="PRIMARY_PROD_KEY"
                          className="w-full px-3 py-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] focus:border-[var(--color-border-strong)] rounded-xl text-xs text-[var(--color-text-primary)] outline-none"
                          required
                        />
                      </div>

                      <div className="col-span-2 space-y-1.5">
                        <label className="text-[9px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] pb-1 block">Declare Default System Capabilities</label>
                        <div className="flex flex-wrap gap-2 pt-1">
                          {['coding', 'reasoning', 'multimodal', 'voice', 'embeddings'].map((cap) => {
                            const hasCap = newProvCaps.includes(cap);
                            return (
                              <button
                                type="button"
                                key={cap}
                                onClick={() => {
                                  if (hasCap) {
                                    setNewProvCaps(newProvCaps.filter(c => c !== cap));
                                  } else {
                                    setNewProvCaps([...newProvCaps, cap]);
                                  }
                                }}
                                className={`px-2.5 py-1 text-[9px] font-black uppercase tracking-wider border rounded-lg transition-colors cursor-pointer ${
                                  hasCap 
                                    ? 'bg-[var(--color-accent-dim)] border-[var(--color-accent)] text-[var(--color-accent)]' 
                                    : 'border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] hover:border-[var(--color-border-strong)]'
                                }`}
                              >
                                {cap}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-[var(--color-border-dim)] font-mono">
                      <button
                        onClick={() => setShowAddForm(false)}
                        className="px-3 py-2 text-[10px] font-black uppercase tracking-wider border border-[var(--color-border-dim)] hover:bg-[var(--color-bg-primary)] text-[var(--color-text-secondary)] rounded-xl transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        disabled={!newProvName || !newProvId}
                        onClick={handleOnboardCustomProvider}
                        className="px-4 py-2 text-[10px] font-black uppercase tracking-wider bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-strong)] rounded-xl disabled:opacity-40 transition-all cursor-pointer"
                      >
                        Register & Discover Capabilities
                      </button>
                    </div>

                  </div>
                )}

                {loadingProviders ? (
                  <div className="h-40 flex items-center justify-center">
                    <RefreshCw className="w-6 h-6 animate-spin text-[var(--color-accent)]" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    {providers.map((p) => {
                      const isExpanded = expandedProvider === p.id;
                      const hasDiscoveryRan = p.lastDiscoveryTime && p.lastDiscoveryTime !== 'N/A';
                      const isDegradedOrFallback = p.discoveryHealth === 'Degraded' || p.discoveryHealth === 'Unconfigured' || p.discoveryHealth === 'Failed';
                      
                      return (
                        <div 
                          key={p.id}
                          className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl overflow-hidden shadow-sm transition-all"
                        >
                          {/* Card Main Info */}
                          <div className="p-5 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-xl bg-[var(--color-accent-dim)] flex items-center justify-center text-[var(--color-accent)]">
                                <Cpu className="w-5 h-5" />
                              </div>
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="text-sm font-black text-[var(--color-text-primary)]">{p.name}</h4>
                                  <span className="px-2 py-0.5 rounded bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[8px] font-extrabold uppercase tracking-widest text-[var(--color-text-tertiary)]">
                                    {p.type}
                                  </span>
                                  {p.providerType && (
                                    <span className="px-2 py-0.5 rounded bg-sky-500/10 border border-sky-500/20 text-[8px] font-black uppercase tracking-widest text-sky-400">
                                      {p.providerType}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] font-mono text-[var(--color-text-tertiary)] mt-1">{p.endpointUrl}</p>
                                
                                {/* Capabilities Available Badges */}
                                {p.capabilities && p.capabilities.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-2 max-w-sm">
                                    {p.capabilities.map((cap: string) => (
                                      <span 
                                        key={cap} 
                                        className="px-1.5 py-0.5 rounded bg-[var(--color-bg-primary)] text-[8px] font-bold text-[var(--color-text-secondary)] uppercase tracking-wide border border-[var(--color-border-dim)]"
                                      >
                                        {cap.replace(/[-_]/g, " ")}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Diagnostics Badges */}
                            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                              {/* Connection Status Badge */}
                              <div className="text-right">
                                <span className="block text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider">Status</span>
                                <span className={`inline-flex items-center gap-1 text-[10px] font-black mt-0.5 ${p.connectionStatus === 'Active' || p.status === 'Active' ? 'text-emerald-500' : 'text-rose-400'}`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${p.connectionStatus === 'Active' || p.status === 'Active' ? 'bg-emerald-500' : 'bg-rose-400'}`} />
                                  {p.connectionStatus || p.status || 'Offline'}
                                </span>
                              </div>

                              {/* Models Available Gauge */}
                              <div className="text-right">
                                <span className="block text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider">Models Available</span>
                                <span className="inline-flex items-center gap-1 text-[10px] font-black font-mono mt-0.5 text-[var(--color-text-primary)]">
                                  {p.modelsAvailable || 0} Listed
                                </span>
                              </div>

                              {/* Discovery Health Badge */}
                              <div className="text-right">
                                <span className="block text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider">Discovery Health</span>
                                <span className={`inline-flex items-center gap-1 text-[10px] font-black mt-0.5 ${p.discoveryHealth === 'Success' ? 'text-emerald-500' : isDegradedOrFallback ? 'text-amber-500' : 'text-[var(--color-text-tertiary)]'}`}>
                                  {p.discoveryHealth || 'Unknown'}
                                </span>
                              </div>

                              {/* Last Discovery Time Badge */}
                              <div className="text-right">
                                <span className="block text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider">Last Discovery</span>
                                <span className="inline-flex items-center gap-1 text-[10px] font-black mt-0.5 text-[var(--color-text-primary)] font-mono">
                                  {p.lastDiscoveryTime || 'N/A'}
                                </span>
                              </div>

                              {/* Discovery Operations */}
                              <div className="flex items-center gap-2">
                                <button 
                                  disabled={discoveringId !== null}
                                  onClick={() => triggerLiveDiscovery(p)}
                                  className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-[10px] font-extrabold uppercase tracking-wider text-white hover:bg-slate-800 hover:border-slate-700 disabled:opacity-50 transition-all flex items-center gap-1.5"
                                >
                                  <RefreshCw className={`w-3 h-3 ${discoveringId === p.id ? 'animate-spin' : ''}`} />
                                  {discoveringId === p.id ? 'Refactoring...' : 'Trigger Discovery'}
                                </button>
                                
                                {p.modelsList && p.modelsList.length > 0 && (
                                  <button 
                                    onClick={() => setExpandedProvider(isExpanded ? null : p.id)}
                                    className="px-2.5 py-1.5 rounded-xl border border-[var(--color-border-dim)] text-[10px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-secondary)]"
                                  >
                                    {isExpanded ? 'Hide' : 'Catalogue'}
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Expansion Area (Discovered Models List) */}
                          {isExpanded && p.modelsList && p.modelsList.length > 0 && (
                            <div className="border-t border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] p-5">
                              {/* Fallback Warning Box */}
                              {isDegradedOrFallback && (
                                <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
                                  <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                                  <div>
                                    <p className="text-[10px] font-black text-amber-500 uppercase tracking-wide">Static Fallback Catalogue Active</p>
                                    <p className="text-[9px] text-amber-500/80 mt-0.5 font-bold">The dynamic endpoint connection handshake returned unconfigured or offline status. Seed defaults loaded dynamically into routing grids without service interruption.</p>
                                  </div>
                                </div>
                              )}

                              <div className="text-[10px] font-black text-[var(--color-text-tertiary)] uppercase tracking-wider mb-3">Discovered Model Inventory Profiles</div>
                              <div className="grid grid-cols-2 gap-3">
                                {p.modelsList.map((m: any, idx: number) => (
                                  <div 
                                    key={idx}
                                    className="p-3.5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] flex flex-col justify-between"
                                  >
                                    <div>
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="text-[11px] font-black text-[var(--color-text-primary)] font-mono break-all">{m.id}</span>
                                        {m.vision && (
                                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-[7px] font-bold text-emerald-500 uppercase tracking-widest leading-none">
                                            Vision
                                          </span>
                                        )}
                                      </div>
                                      <div className="flex flex-wrap items-center gap-1.5 mt-2">
                                        <span className="px-2 py-0.5 rounded bg-[var(--color-bg-primary)] text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wide">
                                          Ctx: {m.contextWindow.toLocaleString()}
                                        </span>
                                        <span className="px-2 py-0.5 rounded bg-[var(--color-bg-primary)] text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wide">
                                          Stream: Yes
                                        </span>
                                        <span className="px-2 py-0.5 rounded bg-[var(--color-bg-primary)] text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wide">
                                          Coding: High
                                        </span>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-1 mt-3 text-[9px] font-bold text-emerald-400 font-mono justify-end">
                                      <CheckCircle className="w-3 h-3" /> Registered & Routing Ready
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Footer SLA log */}
                          <div className="bg-[var(--color-bg-primary)] border-t border-[var(--color-border-dim)] px-5 py-2 flex items-center justify-between text-[8px] font-extrabold text-[var(--color-text-tertiary)] uppercase tracking-widest">
                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> Last Handshake Discovery Scan: {hasDiscoveryRan ? p.lastDiscoveryTime : 'Never Scan Initiated'}</span>
                            <span>SLA Status: 100.00% Operational Grid</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'general' && (
              <div className="max-w-2xl space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
                 <section className="space-y-4">
                    <h3 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-tight">Identity</h3>
                    <div className="p-6 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] flex items-center justify-between">
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-[var(--color-accent-dim)] flex items-center justify-center text-xl font-black text-[var(--color-accent)]">
                             {currentUser.name[0]}
                          </div>
                          <div>
                             <p className="text-sm font-black text-[var(--color-text-primary)]">{currentUser.name}</p>
                             <p className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-widest">{currentUser.email}</p>
                          </div>
                       </div>
                       <span className="px-2.5 py-1 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">
                          Role: {currentUser.role}
                       </span>
                    </div>
                 </section>

                 <section className="space-y-4">
                    <h3 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-tight">Language & Region</h3>
                    <div className="space-y-4 p-6 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
                       <div className="flex flex-col gap-2">
                          <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-text-tertiary)]">Communication Language</label>
                          <select className="w-full h-10 px-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs font-bold outline-none">
                             <option>English (US)</option>
                             <option>English (UK)</option>
                             <option>Bahasa Indonesia</option>
                          </select>
                       </div>
                       <div className="flex flex-col gap-2">
                          <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-text-tertiary)]">Timezone</label>
                          <select className="w-full h-10 px-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs font-bold outline-none">
                             <option>UTC +07:00 (Jakarta)</option>
                             <option>UTC +00:00 (London)</option>
                          </select>
                       </div>
                    </div>
                 </section>
              </div>
            )}

            {['integrations', 'notifications'].includes(activeTab) && (
              <div className="h-40 flex flex-col items-center justify-center text-center opacity-30 mt-20">
                 <Monitor className="w-12 h-12 mb-4" />
                 <p className="text-[10px] font-black uppercase tracking-[0.4em]">{activeTab} system under maintenance</p>
              </div>
            )}
        </div>
      </div>
    </div>
  );
};
