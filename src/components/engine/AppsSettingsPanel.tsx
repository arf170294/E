/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  Search, 
  Settings, 
  Plus, 
  Trash2, 
  Check, 
  X, 
  Play, 
  RotateCw, 
  AlertTriangle, 
  ChevronRight, 
  ToggleLeft, 
  ToggleRight, 
  Eye, 
  EyeOff,
  UserCheck,
  Zap,
  CheckCircle,
  Database,
  CloudLightning,
  Workflow,
  Sliders,
  Code,
  Sparkles,
  Layers,
  Activity,
  CheckCircle2,
  Info,
  Shield,
  ArrowRight,
  ExternalLink,
  Lock,
  Server
} from 'lucide-react';
import { ConnectorVisibilityGovernor, ConnectorVisibilityConfig } from '../../runtime/model-routing/provider-routing/connectorVisibilityGovernor';
import { LocalizationGovernanceManager } from '../../governance/LocalizationGovernanceManager';
import { AppsMarketplace } from './AppsMarketplace';

// Inline SVGs for brand logos to guarantee perfect crisp rendering in any screen size without external assets.
const BrandLogo: React.FC<{ brand: string; className?: string }> = ({ brand, className = "w-6 h-6" }) => {
  const norm = brand.toLowerCase();
  if (norm.includes('notion')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M4.17 2.182a1.18 1.18 0 00-.733.31l-1.127 1.05a1.531 1.531 0 00-.36 1.488l3.14 14.86c.075.353.255.674.516.924l1.373.917a1.18 1.18 0 001.071.07l12.87-5.91a1.531 1.531 0 00.73-.787l2.25-14.93a1.18 1.18 0 00-.51-1.144l-1.92-1.05a1.531 1.531 0 00-1.482-.016L4.17 2.182zm1.613 2.804l11.89-2.09c.304-.053.601.12.697.408l1.83 12.18c.045.295-.125.586-.403.684l-11.89 4.19a.601.601 0 01-.735-.357L3.483 5.759a.601.601 0 01.393-.687l1.907-.086zm3.17 3.3l1.82.08a.3.3 0 01.27.3v5.6c0 .33.27.6.6.6s.6-.27.6-.6V9a1.8 1.8 0 00-1.8-1.8h-1.49a.3.3 0 01-.27-.3V5.7h-3V11h2.1a.3.3 0 01.27.3l.9 3.1zM11.5 13.9c0 .768.625 1.39 1.39 1.39h1.72a1.39 1.39 0 001.39-1.39v-4.5h-.9a.3.3 0 01-.27-.3V8.7h-3.34v5.2zm5.7-5.2h1.1a.3.3 0 01.27.3v5.2h-1.37V9z" />
      </svg>
    );
  }
  if (norm.includes('figma')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none">
        <path d="M8 5C8 3.34315 9.34315 2 11 2H13C14.6569 2 16 3.34315 16 5V5.5C16 7.15685 14.6569 8.5 13 8.5C14.6569 8.5 16 9.84315 16 11.5V12C16 13.6569 14.6569 15 13 15H11C9.34315 15 8 13.6569 8 12V11.5C8 9.84315 9.34315 8.5 11 8.5C9.34315 8.5 8 7.15685 8 5.5V5Z" fill="#F24E1E" />
        <path d="M16 11.5C16 9.84315 17.3431 8.5 19 8.5C20.6569 8.5 22 9.84315 22 11.5C22 13.1569 20.6569 14.5 19 14.5C17.3431 14.5 16 13.1569 16 11.5Z" fill="#FF7262" />
        <path d="M8 18.5C8 16.8431 9.34315 15.5 11 15.5H13C14.6569 15.5 16 16.8431 16 18.5C16 20.1569 14.6569 21.5 13 21.5H11C9.34315 21.5 8 20.1569 8 18.5Z" fill="#1ABCFE" />
        <path d="M11 8.5C12.6569 8.5 14 7.15685 14 5.5C14 3.84315 12.6569 2.5 11 2.5C9.34315 2.5 8 3.84315 8 5.5C8 7.15685 9.34315 8.5 11 8.5Z" fill="#0ACF83" />
        <path d="M8 12C8 10.3431 9.34315 9 11 9H13C14.6569 9 16 10.3431 16 12C16 13.6569 14.6569 15 13 15C13 15 11 15 11 15C9.34315 15 8 13.6569 8 12Z" fill="#A259FF" />
      </svg>
    );
  }
  if (norm.includes('slack')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523 2.528 2.528 0 0 1-2.522-2.523 2.528 2.528 0 0 1 2.522-2.52h2.52v2.52zm1.261 0a2.528 2.528 0 0 1 2.52-2.52h5.043a2.528 2.528 0 0 1 2.522 2.52v5.042a2.528 2.528 0 0 1-2.522 2.52H8.823a2.528 2.528 0 0 1-2.52-2.52v-5.042zM8.823 5.043a2.528 2.528 0 0 1-2.52-2.52A2.528 2.528 0 0 1 8.823 0a2.528 2.528 0 0 1 2.522 2.522v2.521h-2.522zm0 1.261a2.528 2.528 0 0 1 2.522 2.52v5.043a2.528 2.528 0 0 1-2.522 2.52H3.78a2.528 2.528 0 0 1-2.52-2.52V8.824a2.528 2.528 0 0 1 2.52-2.52h5.043zm10.135 10.135a2.528 2.528 0 0 1 2.52-2.52 2.528 2.528 0 0 1 2.522 2.52 2.528 2.528 0 0 1-2.522 2.522h-2.52v-2.522zm-1.262 0a2.528 2.528 0 0 1-2.52 2.522h-5.043a2.528 2.528 0 0 1-2.522-2.522v-5.043a2.528 2.528 0 0 1 2.522-2.52h5.043a2.528 2.528 0 0 1 2.52 2.52v5.043zm-3.831-11.396a2.528 2.528 0 0 1 2.52-2.52 2.528 2.528 0 0 1 2.522 2.52v2.521h-2.522a2.528 2.528 0 0 1-2.52-2.521zm0 1.262a2.528 2.528 0 0 1 2.52-2.522h5.043a2.528 2.528 0 0 1 2.52 2.52v5.043a2.528 2.528 0 0 1-2.52 2.52H13.84a2.528 2.528 0 0 1-2.52-2.52v-5.043z" />
      </svg>
    );
  }
  if (norm.includes('github')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.47727 2 2 6.47727 2 12C2 16.42 4.8625 20.16 8.8375 21.48C9.3375 21.57 9.525 21.27 9.525 21C9.525 20.76 9.5125 19.97 9.5125 19.14C7 19.62 6.35 18.53 6.15 17.97C6.0375 17.69 5.5625 16.82 5.15 16.59C4.8125 16.41 4.325 15.95 5.1375 15.94C5.8875 15.93 6.425 16.63 6.6 16.91C7.45 18.34 8.8125 17.94 9.35 17.69C9.4375 17.07 9.6875 16.65 9.9625 16.41C7.7625 16.16 5.4625 15.31 5.4625 11.52C5.4625 10.44 5.85 9.55 6.475 8.86C6.375 8.61 6.025 7.59 6.575 6.22C6.575 6.22 7.4 5.96 9.2875 7.23C10.075 7.01 10.9125 6.9 11.75 6.9C12.5875 6.9 13.425 7.01 14.2125 7.23C16.1 5.95 16.925 6.22 16.925 6.22C17.475 7.59 17.125 8.61 17.025 8.86C17.6625 9.55 18.0375 10.43 18.0375 11.52C18.0375 15.32 15.725 16.16 13.525 16.41C13.8875 16.72 14.2 17.33 14.2 18.28C14.2 19.64 14.187 20.74 14.187 21C14.187 21.27 14.375 21.58 14.875 21.48C18.841 20.16 21.7 16.42 21.7 12C21.7 6.47727 17.2227 2 12 2Z" />
      </svg>
    );
  }
  if (norm.includes('calendar') || norm.includes('gcal')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none">
        <rect x="3" y="4" width="18" height="17" rx="2" stroke="#4285F4" strokeWidth="2" />
        <path d="M16 2V6M8 2V6" stroke="#ea4335" strokeWidth="2" strokeLinecap="round" />
        <path d="M3 10H21" stroke="#fbbc05" strokeWidth="2" />
        <rect x="7" y="13" width="3" height="3" rx="0.5" fill="#34a853" />
        <rect x="14" y="13" width="3" height="3" rx="0.5" fill="#4285F4" />
      </svg>
    );
  }
  if (norm.includes('drive')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none">
        <path d="M8.5 2.5L15.5 2.5L22 13.5L15 21.5L2 21.5L8.5 2.5Z" fill="#34A853" className="opacity-80" />
        <path d="M22 13.5L15 21.5L2 21.5L8.5 14L15.5 14L22 13.5Z" fill="#4285F4" />
        <path d="M8.5 2.5L15.5 2.5L15.5 14L8.5 14L8.5 2.5Z" fill="#FBBC05" />
      </svg>
    );
  }
  if (norm.includes('figma')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none">
        <circle cx="9" cy="6" r="3" fill="#F24E1E" />
        <circle cx="9" cy="12" r="3" fill="#A259FF" />
        <circle cx="15" cy="12" r="3" fill="#FF7262" />
        <path d="M12 18C12 16.34 10.66 15 9 15C7.34 15 6 16.34 6 18C6 19.66 7.34 21 9 21H12V18Z" fill="#1ABCFE" />
        <circle cx="9" cy="6" r="3" fill="#0ACF83" />
      </svg>
    );
  }
  if (norm.includes('linear')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2ZM11.1924 5.61719C11.5946 5.215 12.2468 5.215 12.649 5.61719L17.568 10.5362C17.9702 10.9384 17.9702 11.5906 17.568 11.9928L12.649 16.9118C12.2468 17.314 11.5946 17.314 11.1924 16.9118L6.27344 11.9928C5.87125 11.5906 5.87125 10.9384 6.27344 10.5362L11.1924 5.61719Z" />
      </svg>
    );
  }
  if (norm.includes('microsoft') || norm.includes('365') || norm.includes('m365')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none">
        <rect x="2" y="2" width="9.5" height="9.5" fill="#F25022" />
        <rect x="12.5" y="2" width="9.5" height="9.5" fill="#7FBA00" />
        <rect x="2" y="12.5" width="9.5" height="9.5" fill="#01A6F0" />
        <rect x="12.5" y="12.5" width="9.5" height="9.5" fill="#FFB900" />
      </svg>
    );
  }
  if (norm.includes('jira')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M11.23 2.1c.32-.23.75-.25 1.09-.07l9.04 4.86c.36.19.57.57.53.97l-.62 5.92a.6.6 0 0 1-.59.53H11.52c-.37 0-.7-.22-.84-.56L9.12 9.04a1 1 0 0 1 .15-1l1.96-5.94zm-5.75 3.3l1.82.08a.3.3 0 0 1 .27.3v5.6c0 .33.27.6.6.6s.6-.27.6-.6V9a1.8 1.8 0 0 0-1.8-1.8h-1.49a.3.3 0 0 1-.27-.3V5.7h-3V11h2.1a.3.3 0 0 1 .27.3l.9 3.1z" />
      </svg>
    );
  }
  if (norm.includes('discord')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.094 13.094 0 0 1-1.873-.894.077.077 0 0 1-.008-.128c.126-.093.252-.19.372-.287a.075.075 0 0 1 .077-.011c3.92 1.793 8.18 1.793 12.061 0a.073.073 0 0 1 .078.009c.12.099.246.195.373.289a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.156-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.156 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.156-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.156 2.418z" />
      </svg>
    );
  }
  if (norm.includes('dropbox')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M6.3 3.4l5.7 3.7-5.7 3.7L.6 7.1l5.7-3.7zm11.4 0l5.7 3.7-5.7 3.7-5.7-3.7 5.7-3.7zM.6 14.5l5.7-3.7 5.7 3.7-5.7 3.7-5.7-3.7zm17.1-3.7l5.7 3.7-5.7 3.7-5.7-3.7 5.7-3.7zM12 15l5.7-3.7 5.7 3.7-5.7 3.7L12 15zm0 1.1l5.7 3.7-5.7 3.7L12 19.8l-5.7 3.7-5.7-3.7 5.7-3.7 5.7 3.7z" />
      </svg>
    );
  }
  return <Globe className={className} />;
};

interface AppsSettingsPanelProps {
  currentUser: { email: string; role: string };
  onAddActivity?: (activity: { action: string; entity: string; details: string; type: string }) => void;
}

export const AppsSettingsPanel: React.FC<AppsSettingsPanelProps> = ({
  currentUser,
  onAddActivity
}) => {
  // Check if current user is strictly an admin or internal employee
  const isInternalUser = 
    currentUser &&
    currentUser.role !== 'public_user' &&
    currentUser.role !== 'client' &&
    (
      ['super_admin', 'admin', 'developer', 'DEV', 'ADMIN', 'SUPER_ADMIN', 'infra_admin', 'reviewer'].includes(currentUser.role) || 
      (currentUser.email && (currentUser.email.endsWith('@edya.ai') || currentUser.email.toLowerCase().includes('admin')))
    );

  if (!isInternalUser) {
    return <AppsMarketplace currentUser={currentUser} onAddActivity={onAddActivity} />;
  }

  // If internal, allow toggle tabs. Public user can NEVER toggle tabs or see governance option.
  const [activeTab, setActiveTab] = useState<'marketplace' | 'governance'>('marketplace');
  const [governorConfigs, setGovernorConfigs] = useState<ConnectorVisibilityConfig[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // App connection simulation state backed by localStorage
  const [connectedAppsMap, setConnectedAppsMap] = useState<Record<string, { connected: boolean; email?: string }>>({});
  
  // Modals for the user OAuth simulation
  const [selectedApp, setSelectedApp] = useState<ConnectorVisibilityConfig | null>(null);
  const [isConnectingOverlay, setIsConnectingOverlay] = useState<string | null>(null);
  const [connectInputEmail, setConnectInputEmail] = useState('');

  // Selected config details for administrative view
  const [configuringApp, setConfiguringApp] = useState<ConnectorVisibilityConfig | null>(null);
  
  // Sandbox test console stream simulation
  const [testingAppId, setTestingAppId] = useState<string | null>(null);
  const [sandboxLogs, setSandboxLogs] = useState<string[]>([]);
  const [sandboxStatus, setSandboxStatus] = useState<'idle' | 'running' | 'success' | 'failed'>('idle');

  // Connector Provisioning Wizard Step State
  const [showProvisionModal, setShowProvisionModal] = useState(false);
  const [provisionStep, setProvisionStep] = useState<number>(1);
  const [provisionLogs, setProvisionLogs] = useState<string[]>([]);
  const [provisionProgressStatus, setProvisionProgressStatus] = useState<'idle' | 'running' | 'success' | 'failed'>('idle');
  const [newConnector, setNewConnector] = useState({
    id: '',
    name: '',
    description: '',
    provider: 'notion',
    scopeList: ['profile:read', 'content:write'] as string[],
    oauthClientId: '',
    oauthClientSecret: '',
    oauthAuthEndpoint: 'https://api.provider.com/oauth/authorize',
    oauthTokenEndpoint: 'https://api.provider.com/oauth/token',
    globallyActive: true,
    isInternalOnly: false,
    publicAvailability: true,
    userTiers: ['all'],
    rbacRoles: ['public_user', 'developer', 'admin', 'super_admin']
  });

  useEffect(() => {
    updateConfigs();
    ConnectorVisibilityGovernor.getInstance().onChange(updateConfigs);

    try {
      const savedApps = localStorage.getItem('edya_connected_apps_states');
      if (savedApps) {
        setConnectedAppsMap(JSON.parse(savedApps));
      } else {
        const initial = {
          'c1': { connected: false },
          'c2': { connected: false },
          'c3': { connected: false },
        };
        setConnectedAppsMap(initial);
        localStorage.setItem('edya_connected_apps_states', JSON.stringify(initial));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const updateConfigs = () => {
    // If Admin/Super Admin/Developer, allow view of all models & configs
    if (isInternalUser) {
      setGovernorConfigs(ConnectorVisibilityGovernor.getInstance().getConfigs());
    } else {
      // Public users ONLY see non-internal, globally published connectors
      setGovernorConfigs(
        ConnectorVisibilityGovernor.getInstance()
          .getVisibleConnectors(currentUser.role)
          .filter(c => !c.isInternalOnly && c.publicAvailability && c.globallyActive)
      );
    }
  };

  const saveConnectionState = (newMap: Record<string, { connected: boolean; email?: string }>) => {
    setConnectedAppsMap(newMap);
    localStorage.setItem('edya_connected_apps_states', JSON.stringify(newMap));
  };

  const handleToggleConnectionMarketplace = (appId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    const app = governorConfigs.find(c => c.connectorId === appId);
    if (!app) return;

    const currentStatus = connectedAppsMap[appId]?.connected;

    if (currentStatus) {
      // Disconnect cleanly
      const updated = { ...connectedAppsMap, [appId]: { connected: false } };
      saveConnectionState(updated);
      onAddActivity?.({
        action: 'Disconnect App',
        entity: app.name,
        details: `Revoked authorization token for ${app.name} integration.`,
        type: 'connector'
      });
    } else {
      // Load standard user setup modal
      setConnectInputEmail(currentUser.email || '');
      setIsConnectingOverlay(appId);
    }
  };

  const executeSimulatedOAuthMarketplace = () => {
    if (!isConnectingOverlay) return;
    const appId = isConnectingOverlay;
    const app = governorConfigs.find(c => c.connectorId === appId);
    if (!app) return;

    const emailToUse = connectInputEmail || currentUser.email || 'user@company.com';
    const updated = { 
      ...connectedAppsMap, 
      [appId]: { 
        connected: true, 
        email: emailToUse 
      } 
    };
    saveConnectionState(updated);
    setIsConnectingOverlay(null);
    setConnectInputEmail('');

    onAddActivity?.({
      action: 'Connect App',
      entity: app.name,
      details: `Successfully integrated ${app.name} for user workspace (${emailToUse}).`,
      type: 'connector'
    });
  };

  // Run admin test runner simulation
  const runSandboxTests = async (appId: string) => {
    const app = governorConfigs.find(c => c.connectorId === appId);
    if (!app) return;

    setTestingAppId(appId);
    setSandboxStatus('running');
    setSandboxLogs([]);

    const log = (msg: string) => {
      setSandboxLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
    };

    log(`Initializing isolated simulation loop for connector ${app.name}...`);
    await sleep(200);
    log(`Assessing environment credentials verification...`);
    await sleep(250);
    log(`Executing OAuth authorization handshake token verification...`);
    await sleep(300);
    log(`Evaluating sync data pipeline integrity...`);
    await sleep(200);

    const success = await ConnectorVisibilityGovernor.getInstance().testGovernorSandbox(appId);
    
    if (success) {
      log(`✔️ Secure handshake resolved. Verification result: TRUE.`);
      setSandboxStatus('success');
    } else {
      log(`❌ Diagnostic timed out. Verify client ID parameters.`);
      setSandboxStatus('failed');
    }

    updateConfigs();
  };

  // Run the wizard's interactive test run
  const runWizardSandboxTest = async () => {
    setProvisionProgressStatus('running');
    setProvisionLogs([]);

    const log = (msg: string) => {
      setProvisionLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
    };

    log(`[WIZARD] Inoculating developer sandbox environment...`);
    await sleep(400);
    log(`[WIZARD] Connecting dynamically to temporary mock provider client...`);
    await sleep(300);
    log(`[WIZARD] Sending sandbox parameters client_id="${newConnector.oauthClientId}"`);
    await sleep(400);
    log(`[WIZARD] Exchanging token handshake via: ${newConnector.oauthTokenEndpoint}`);
    await sleep(350);
    log(`[WIZARD] Validating requested scopes: ${newConnector.scopeList.join(', ')}`);
    await sleep(250);
    log(`✔️ Complete verification sequence completed. Connector fully diagnostic passing.`);
    
    setProvisionProgressStatus('success');
  };

  const handleCreateAndPublishConnector = () => {
    if (!newConnector.id || !newConnector.name) return;

    // Register into the governor memory
    ConnectorVisibilityGovernor.getInstance().registerOrUpdateConfig({
      connectorId: newConnector.id,
      name: newConnector.name,
      globallyActive: newConnector.globallyActive,
      isInternalOnly: newConnector.isInternalOnly,
      publicAvailability: newConnector.publicAvailability,
      rbacVisibility: newConnector.rbacRoles,
      allowedUserTiers: newConnector.userTiers,
      allowedWorkspaces: ['all'],
      sandboxTestPassed: true,
      lastTestedTimestamp: Date.now()
    });

    onAddActivity?.({
      action: 'Register Connector',
      entity: newConnector.name,
      details: `Administrator provisioned and published connector "${newConnector.name}" to global audience.`,
      type: 'connector'
    });

    // Reset form states
    setShowProvisionModal(false);
    setProvisionStep(1);
    setNewConnector({
      id: '',
      name: '',
      description: '',
      provider: 'notion',
      scopeList: ['profile:read', 'content:write'] as string[],
      oauthClientId: '',
      oauthClientSecret: '',
      oauthAuthEndpoint: 'https://api.provider.com/oauth/authorize',
      oauthTokenEndpoint: 'https://api.provider.com/oauth/token',
      globallyActive: true,
      isInternalOnly: false,
      publicAvailability: true,
      userTiers: ['all'],
      rbacRoles: ['public_user', 'developer', 'admin', 'super_admin']
    });

    updateConfigs();
  };

  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  // Toggles inside Admin Settings
  const handleToggleActivateGlobal = (appId: string) => {
    const config = ConnectorVisibilityGovernor.getInstance().getConfig(appId);
    if (!config) return;

    ConnectorVisibilityGovernor.getInstance().registerOrUpdateConfig({
      connectorId: appId,
      globallyActive: !config.globallyActive
    });
    updateConfigs();
  };

  const handleToggleInternalOnly = (appId: string) => {
    const config = ConnectorVisibilityGovernor.getInstance().getConfig(appId);
    if (!config) return;

    ConnectorVisibilityGovernor.getInstance().registerOrUpdateConfig({
      connectorId: appId,
      isInternalOnly: !config.isInternalOnly
    });
    updateConfigs();
  };

  const handleTogglePublicVisibility = (appId: string) => {
    const config = ConnectorVisibilityGovernor.getInstance().getConfig(appId);
    if (!config) return;

    ConnectorVisibilityGovernor.getInstance().registerOrUpdateConfig({
      connectorId: appId,
      publicAvailability: !config.publicAvailability
    });
    updateConfigs();
  };

  const handleUpdateScopes = (appId: string, field: 'rbacVisibility' | 'allowedUserTiers', value: string) => {
    const config = ConnectorVisibilityGovernor.getInstance().getConfig(appId);
    if (!config) return;

    const list = config[field] || [];
    let updatedList: string[];
    if (list.includes(value)) {
      updatedList = list.filter(x => x !== value);
    } else {
      updatedList = [...list, value];
    }
    if (updatedList.length === 0) updatedList = ['all'];

    ConnectorVisibilityGovernor.getInstance().registerOrUpdateConfig({
      connectorId: appId,
      [field]: updatedList
    });
    updateConfigs();
  };

  const filteredApps = governorConfigs.filter(app => {
    const query = searchQuery.toLowerCase();
    return app.name.toLowerCase().includes(query) || app.connectorId.toLowerCase().includes(query);
  });

  // Descriptions for standard/provisioned items
  const getAppDescription = (connectorId: string, name: string) => {
    const norm = connectorId.toLowerCase();
    let desc = '';
    if (norm.includes('notion')) desc = 'Sync team knowledge bases, project workspaces, and wiki pages.';
    else if (norm.includes('figma')) desc = 'Import real-time design files, component tokens, and vectors.';
    else if (norm.includes('gcal') || norm.includes('calendar')) desc = 'Sync schedules, calendar events, and team directories.';
    else if (norm.includes('slack')) desc = 'Deliver instant notifications and workspace command mappings.';
    else if (norm.includes('github')) desc = 'Import code branches, track project pull requests, and sync build workflows.';
    else if (norm.includes('microsoft') || norm.includes('m365') || norm.includes('365')) desc = 'Collaborate on Excel sheets and import shared word documents.';
    else if (norm.includes('drive')) desc = 'Securely organise, store and retrieve workspace document attachments.';
    else if (norm.includes('linear')) desc = 'Import project delivery roadmaps, tickets, and user stories.';
    else if (norm.includes('jira')) desc = 'Synchronise enterprise sprints, release boards, and epics.';
    else if (norm.includes('discord')) desc = 'Deliver Discord alerts, channel posts, and sync community boards.';
    else if (norm.includes('dropbox')) desc = 'Retrieve shared asset folders and sync media files.';
    else desc = `Interactive integration for ${name} files and workspace synchronisation.`;
    return LocalizationGovernanceManager.localise(desc);
  };

  return (
    <div id="settings-panel-root" className="space-y-6 select-none animate-fade-in text-[var(--color-text-primary)] font-sans">
      
      {/* 1. TOP NAV - Separated Header for Internal Admins to access Governance tab */}
      {isInternalUser ? (
        <div id="admin-header-tabs" className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-px px-1">
          <div className="flex gap-4">
            <button
              id="tab-btn-marketplace"
              onClick={() => setActiveTab('marketplace')}
              className={`pb-3 text-xs font-black uppercase tracking-wider relative transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'marketplace' 
                  ? 'text-[var(--color-accent)] font-bold' 
                  : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              Apps Marketplace
              {activeTab === 'marketplace' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--color-accent)] rounded-full" />
              )}
            </button>
            <button
              id="tab-btn-governance"
              onClick={() => {
                setActiveTab('governance');
                setSelectedApp(null);
                setConfiguringApp(null);
              }}
              className={`pb-3 text-xs font-black uppercase tracking-wider relative transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'governance' 
                  ? 'text-[var(--color-accent)] font-bold' 
                  : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <Sliders className="w-3.5 h-3.5 text-emerald-500" />
              Settings &amp; Provisioning
              {activeTab === 'governance' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--color-accent)] rounded-full" />
              )}
            </button>
          </div>

          <div className="text-[9px] font-mono text-[var(--color-text-tertiary)] flex items-center gap-1.5 uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Privileged Console
          </div>
        </div>
      ) : null}

      {/* 2. THE MARKETPLACE SURFACE (Public Experiential View) */}
      {activeTab === 'marketplace' && (
        <div id="public-marketplace-view" className="space-y-6">
          
          {/* Headline Friendly Hero */}
          <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] p-6 rounded-3xl space-y-2 relative overflow-hidden">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black tracking-widest bg-[var(--color-accent)]/10 text-[var(--color-accent)] px-2.5 py-0.5 rounded uppercase border border-[var(--color-accent)]/20">
                Integrations
              </span>
            </div>
            <h3 className="text-base font-black uppercase tracking-wider text-[var(--color-text-primary)]">
              Connect Your Workspace
            </h3>
            <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed max-w-2xl">
              Link your favourite productivity platforms to collaborate instantly. All credentials are authorised securely without passing password keys to external networks.
            </p>
          </div>

          {/* Clean Interactive Search */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:max-w-md">
              <Search className="w-4 h-4 text-[var(--color-text-tertiary)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input 
                type="text"
                id="search-placeholder-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search integration apps..."
                className="w-full pl-10 pr-4 py-2 border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)] text-xs rounded-2xl outline-none focus:border-[var(--color-accent)] text-[var(--color-text-primary)] transition-all h-10"
              />
            </div>
            
            <div className="text-xs text-[var(--color-text-tertiary)] font-bold uppercase tracking-wider shrink-0 flex items-center gap-2">
              <span>{filteredApps.filter(a => connectedAppsMap[a.connectorId]?.connected).length} Connected</span>
              <span className="text-[var(--color-border-strong)]">•</span>
              <span>{filteredApps.length} Total</span>
            </div>
          </div>

          {/* Clean Marketplace Layout Grid */}
          <div id="marketplace-cards-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredApps.map((app) => {
              const connectedInfo = connectedAppsMap[app.connectorId];
              const isConnected = !!connectedInfo?.connected;
              const authEmail = connectedInfo?.email;

              return (
                <div 
                  key={app.connectorId} 
                  id={`app-card-${app.connectorId}`}
                  onClick={() => setSelectedApp(app)}
                  className={`flex flex-col justify-between p-5 border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)]/15 hover:bg-[var(--color-bg-secondary)]/30 rounded-2xl hover:border-[var(--color-accent)] hover:shadow-sm transition-all cursor-pointer text-left relative overflow-hidden group ${
                    isConnected ? 'border-[var(--color-accent)]/30 bg-[var(--color-accent)]/[0.01]' : ''
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      {/* Brand Icon representation */}
                      <div className="w-11 h-11 rounded-xl bg-white border border-[var(--color-border-dim)] flex items-center justify-center p-2.5 shadow-sm text-gray-800 shrink-0">
                        <BrandLogo brand={app.name} className="w-full h-full text-zinc-800" />
                      </div>

                      {/* Connection Indicator */}
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded tracking-wider ${
                          isConnected 
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' 
                            : 'bg-zinc-500/15 text-[var(--color-text-secondary)] border border-[var(--color-border-dim)]'
                        }`}>
                          {isConnected ? 'Connected' : 'Not Connected'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-xs font-bold uppercase tracking-wide text-[var(--color-text-primary)]">
                        {app.name}
                      </h4>
                      <p className="text-[11px] text-[var(--color-text-secondary)] leading-relaxed h-11 line-clamp-2 overflow-hidden">
                        {getAppDescription(app.connectorId, app.name)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 mt-4 pt-4 border-t border-[var(--color-border-dim)]">
                    <div className="text-[9px] text-[var(--color-text-tertiary)] truncate max-w-[140px]">
                      {isInternalUser ? (
                        isConnected && authEmail ? `Auth: ${authEmail}` : 'OAuth verified'
                      ) : (
                        isConnected ? 'Authorised Partner' : 'Available'
                      )}
                    </div>

                    <button
                      id={`connect-toggle-${app.connectorId}`}
                      onClick={(e) => handleToggleConnectionMarketplace(app.connectorId, e)}
                      className={`text-[10px] font-black uppercase tracking-wider py-1.5 px-3.5 rounded-lg border transition-all cursor-pointer ${
                        isConnected 
                          ? 'bg-transparent border-red-500/20 text-red-500 hover:bg-red-500/5' 
                          : 'bg-[var(--color-accent)] text-white border-[var(--color-accent)] hover:opacity-90 shadow-sm'
                      }`}
                    >
                      {isConnected ? 'Disconnect' : 'Connect'}
                    </button>
                  </div>
                </div>
              );
            })}

            {filteredApps.length === 0 && (
              <div className="col-span-full py-12 text-center text-[var(--color-text-tertiary)]">
                <Globe className="w-10 h-10 mx-auto opacity-30 mb-2 animate-pulse" />
                <p className="text-xs font-bold uppercase tracking-wide">No integrations matching your query.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. ENTERPRISE CONNECTOR GOVERNANCE SUITE (Internal Only) */}
      {activeTab === 'governance' && isInternalUser && (
        <div id="internal-governance-view" className="space-y-6">
          
          {/* Header Action Row */}
          <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] p-5 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 text-left">
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-black tracking-widest bg-emerald-500/10 text-emerald-600 px-2.5 py-0.5 rounded uppercase border border-emerald-500/20">
                  ADMIN CONNECTOR CONSOLE
                </span>
              </div>
              <h3 className="text-sm font-black uppercase tracking-wider text-[var(--color-text-primary)]">
                Enterprise Connectivity Manager
              </h3>
              <p className="text-xs text-[var(--color-text-secondary)] max-w-xl">
                Configure provider API endpoints, sandbox diagnostic test-runs, register custom oauth applications, and safely publish connectors to the Marketplace.
              </p>
            </div>
            
            <button
              id="btn-add-connector-trigger"
              onClick={() => {
                setProvisionStep(1);
                setProvisionProgressStatus('idle');
                setProvisionLogs([]);
                setShowProvisionModal(true);
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-all self-start sm:self-center shadow-md cursor-pointer border-none"
            >
              <Plus className="w-4 h-4" /> Add Apps
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* List block */}
            <div className="lg:col-span-2 space-y-4 text-left">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)]">
                Configured API Integrations &amp; Connectors
              </h4>

              <div id="connector-admin-list" className="space-y-3">
                {governorConfigs.map((app) => {
                  const isActiveConfig = configuringApp?.connectorId === app.connectorId;
                  const testRunning = testingAppId === app.connectorId;

                  return (
                    <div 
                      key={app.connectorId}
                      className={`p-4 border border-[var(--color-border-strong)] rounded-2xl bg-[var(--color-bg-secondary)]/20 hover:bg-[var(--color-bg-secondary)]/45 transition-all flex flex-col gap-3 ${
                        isActiveConfig ? 'border-[var(--color-accent)] ring-1 ring-[var(--color-accent)]/20' : ''
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-white border border-[var(--color-border-dim)] p-2 shrink-0 flex items-center justify-center">
                            <BrandLogo brand={app.name} className="w-5 h-5 text-zinc-800" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-black uppercase tracking-wide text-[var(--color-text-primary)]">
                                {app.name}
                              </span>
                              <span className="text-[8px] font-mono bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] px-1.5 py-0.2 rounded text-[var(--color-text-tertiary)]">
                                {app.connectorId}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 mt-0.5 text-[9px] text-[var(--color-text-tertiary)] font-bold">
                              <span className={`w-1.5 h-1.5 rounded-full ${app.globallyActive ? 'bg-green-500' : 'bg-rose-500'}`} />
                              <span>{app.globallyActive ? 'ACTIVE' : 'INACTIVE'}</span>
                              <span>•</span>
                              <span>{app.isInternalOnly ? 'PRIVATE (STAFF)' : 'PUBLISHED TO PUBLIC'}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 sm:justify-end">
                          <button
                            onClick={() => {
                              setConfiguringApp(app);
                              setSandboxStatus('idle');
                            }}
                            className="text-[9px] font-black uppercase tracking-wider py-1.5 px-3 border border-[var(--color-border-strong)] hover:border-[var(--color-accent)] rounded-lg text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] bg-transparent transition-all cursor-pointer"
                          >
                            Edit Config
                          </button>
                          
                          <button
                            disabled={testRunning}
                            onClick={() => runSandboxTests(app.connectorId)}
                            className="text-[9px] font-black uppercase tracking-wider py-1.5 px-3 bg-[var(--color-accent)] text-white rounded-lg flex items-center gap-1 transition-all shadow-xs disabled:opacity-50 cursor-pointer border-none"
                          >
                            {testRunning ? <RotateCw className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />}
                            Test Sync
                          </button>
                        </div>
                      </div>

                      <div className="border-t border-[var(--color-border-dim)] pt-2.5 flex items-center justify-between text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase">
                        <div>
                          Diagnostic Verification: {' '}
                          <span className={app.sandboxTestPassed ? 'text-green-500 font-bold' : 'text-amber-500'}>
                            {app.sandboxTestPassed ? 'PASSING' : 'UNTESTED'}
                          </span>
                        </div>
                        {app.lastTestedTimestamp && (
                          <div>UTC Checked: {new Date(app.lastTestedTimestamp).toLocaleTimeString()}</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Config Sidebar Control */}
            <div className="space-y-4">
              <div className="border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)]/40 p-5 rounded-2xl text-left space-y-4">
                <div className="flex items-center gap-2 border-b border-[var(--color-border-dim)] pb-3">
                  <Settings className="w-4 h-4 text-[var(--color-accent)]" />
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">
                    Visibility &amp; Auth Configuration
                  </h4>
                </div>

                {configuringApp ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white border border-[var(--color-border-dim)] flex items-center justify-center p-1 font-mono text-xs font-bold text-[var(--color-accent)] uppercase">
                        {configuringApp.connectorId.substring(0, 2)}
                      </div>
                      <div>
                        <h5 className="text-xs font-black uppercase tracking-wide text-[var(--color-text-primary)]">
                          {configuringApp.name}
                        </h5>
                        <p className="text-[9px] text-[var(--color-text-tertiary)] uppercase tracking-wider font-mono">
                          ID: {configuringApp.connectorId}
                        </p>
                      </div>
                    </div>

                    {/* Quick Access Toggle Actions */}
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center justify-between border-b border-dashed border-[var(--color-border-dim)] pb-2.5">
                        <div className="space-y-0.5">
                          <span className="text-[10px] font-bold uppercase block">
                            Global Endpoint Router
                          </span>
                          <span className="text-[8.5px] text-[var(--color-text-tertiary)]">
                            Toggle client integration routing on or off.
                          </span>
                        </div>
                        <button 
                          onClick={() => handleToggleActivateGlobal(configuringApp.connectorId)}
                          className={`cursor-pointer border-none bg-transparent outline-none flex items-center transition-all ${configuringApp.globallyActive ? 'text-emerald-500' : 'text-gray-400'}`}
                        >
                          {configuringApp.globallyActive ? <ToggleRight size={38} /> : <ToggleLeft size={38} />}
                        </button>
                      </div>

                      <div className="flex items-center justify-between border-b border-dashed border-[var(--color-border-dim)] pb-2.5">
                        <div className="space-y-0.5">
                          <span className="text-[10px] font-bold uppercase block">
                            Staff Lock (@edya.ai)
                          </span>
                          <span className="text-[8.5px] text-[var(--color-text-tertiary)] text-left">
                            Restrict connector availability to internal teams only.
                          </span>
                        </div>
                        <button 
                          onClick={() => handleToggleInternalOnly(configuringApp.connectorId)}
                          className={`cursor-pointer border-none bg-transparent outline-none flex items-center transition-all ${configuringApp.isInternalOnly ? 'text-amber-500' : 'text-gray-400'}`}
                        >
                          {configuringApp.isInternalOnly ? <ToggleRight size={38} /> : <ToggleLeft size={38} />}
                        </button>
                      </div>

                      <div className="flex items-center justify-between border-b border-dashed border-[var(--color-border-dim)] pb-2.5">
                        <div className="space-y-0.5">
                          <span className="text-[10px] font-bold uppercase block">
                            Marketplace Display
                          </span>
                          <span className="text-[8.5px] text-[var(--color-text-tertiary)]">
                            Publish integration card on public screens.
                          </span>
                        </div>
                        <button 
                          onClick={() => handleTogglePublicVisibility(configuringApp.connectorId)}
                          className={`cursor-pointer border-none bg-transparent outline-none flex items-center transition-all ${configuringApp.publicAvailability ? 'text-blue-500' : 'text-gray-400'}`}
                        >
                          {configuringApp.publicAvailability ? <ToggleRight size={38} /> : <ToggleLeft size={38} />}
                        </button>
                      </div>
                    </div>

                    {/* RBAC Rules */}
                    <div className="space-y-2 pt-2 border-t border-[var(--color-border-dim)]">
                      <span className="text-[9.5px] font-bold uppercase text-[var(--color-text-secondary)] block">
                        Allowed Execution Roles (RBAC)
                      </span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {['super_admin', 'admin', 'developer', 'public_user'].map((r) => {
                          const hasRole = configuringApp.rbacVisibility?.includes(r);
                          return (
                            <button
                              key={r}
                              onClick={() => handleUpdateScopes(configuringApp.connectorId, 'rbacVisibility', r)}
                              className={`flex items-center gap-1.5 p-1.5 rounded-lg border text-left cursor-pointer uppercase font-mono text-[8px] transition-all bg-transparent ${
                                hasRole 
                                  ? 'bg-[var(--color-accent)]/10 text-[var(--color-accent)] border-[var(--color-accent)]/25' 
                                  : 'text-[var(--color-text-secondary)] border-[var(--color-border-dim)]'
                              }`}
                            >
                              <span className={`w-1 h-1 rounded-full ${hasRole ? 'bg-[var(--color-accent)]' : 'bg-gray-400'}`} />
                              {r.replace('_', ' ')}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Account Tiers */}
                    <div className="space-y-2 pt-2">
                      <span className="text-[9.5px] font-bold uppercase text-[var(--color-text-secondary)] block">
                        Billing Tier Visibility
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {['all', 'Free', 'Pro', 'Enterprise'].map((tier) => {
                          const hasTier = configuringApp.allowedUserTiers?.includes(tier);
                          return (
                            <button
                              key={tier}
                              onClick={() => handleUpdateScopes(configuringApp.connectorId, 'allowedUserTiers', tier)}
                              className={`px-2 py-1 rounded border text-[8px] uppercase tracking-wider cursor-pointer bg-transparent transition-all ${
                                hasTier 
                                  ? 'bg-purple-500/10 text-purple-600 border-purple-500/25 font-bold' 
                                  : 'text-[var(--color-text-secondary)] border-[var(--color-border-dim)]'
                              }`}
                            >
                              {tier}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-10 text-[var(--color-text-tertiary)] space-y-2">
                    <Sliders className="w-8 h-8 mx-auto opacity-30 animate-pulse" />
                    <p className="text-[10px] font-bold uppercase">No Connector Selected</p>
                    <p className="text-[9px] lowercase leading-relaxed">Select &ldquo;Edit Config&rdquo; to override workspace routing rules.</p>
                  </div>
                )}
              </div>

              {/* Sandbox verification stream terminal */}
              {testingAppId && (
                <div className="border border-zinc-800 bg-zinc-950 text-emerald-400 font-mono p-4 rounded-xl text-left text-[9px] space-y-2 max-h-[180px] overflow-y-auto no-scrollbar shadow-lg">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                    <span className="text-[7.5px] text-zinc-500 font-bold uppercase tracking-wider">Diagnostic Handshake Stream</span>
                    <span className="text-[8px] uppercase font-bold text-amber-500 animate-pulse">{sandboxStatus}</span>
                  </div>
                  <div className="space-y-1">
                    {sandboxLogs.map((logStr, i) => (
                      <div key={i}>{logStr}</div>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* OVERLAY 1: OAuth user-facing onboarding simulator */}
      {isConnectingOverlay && (() => {
        const app = governorConfigs.find(c => c.connectorId === isConnectingOverlay);
        if (!app) return null;

        return (
          <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 z-[9999] animate-fade-in select-none">
            <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl w-full max-w-sm p-6 space-y-5 shadow-xl text-left text-[var(--color-text-primary)]">
              
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                    <span className="text-[9px] font-black uppercase text-amber-600 tracking-wider">
                      Integration Request
                    </span>
                  </div>
                  <h4 className="text-xs font-black uppercase tracking-wider mt-1">
                    Connect {app.name}
                  </h4>
                </div>
                <button 
                  onClick={() => setIsConnectingOverlay(null)}
                  className="p-1 hover:bg-[var(--color-bg-secondary)] rounded-lg text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer bg-transparent border-none"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] p-4 rounded-xl text-xs space-y-3 leading-relaxed">
                  <p className="text-[10.5px] text-[var(--color-text-secondary)]">
                    By clicking &ldquo;Authorise Link&rdquo; you agree to link your profile to import and sync documents dynamically.
                  </p>
                  
                  <div className="space-y-1">
                    <span className="text-[8px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block">
                      Requested Scopes:
                    </span>
                    <div className="flex flex-col gap-1 text-[9px] font-mono text-[var(--color-text-secondary)]">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-[var(--color-accent)]" />
                        read:user_profile
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-[var(--color-accent)]" />
                        read_write:documents
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 text-left">
                  <span className="text-[9px] font-black uppercase tracking-wider text-[var(--color-text-tertiary)] block">
                    Account Email for Connection
                  </span>
                  <input 
                    type="email"
                    value={connectInputEmail}
                    onChange={(e) => setConnectInputEmail(e.target.value)}
                    placeholder="e.g. workspace@company.com"
                    className="w-full px-3 py-1.5 border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)] text-xs rounded-xl outline-none focus:border-[var(--color-accent)] text-[var(--color-text-primary)] transition-all h-9"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setIsConnectingOverlay(null)}
                  className="text-[10px] font-black uppercase tracking-wider py-1.5 px-3.5 border border-[var(--color-border-strong)] hover:border-rose-500/20 hover:text-rose-500 rounded-xl text-[var(--color-text-secondary)] bg-transparent transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={executeSimulatedOAuthMarketplace}
                  className="text-[10px] font-black uppercase tracking-wider py-1.5 px-4.5 bg-[var(--color-accent)] text-white border-[var(--color-accent)] hover:opacity-90 rounded-xl shadow-xs transition-opacity cursor-pointer border-none"
                >
                  Authorise Link
                </button>
              </div>

            </div>
          </div>
        );
      })()}

      {/* OVERLAY 2: Marketplace details popup modal */}
      {selectedApp && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-[9999] animate-fade-in select-none">
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl w-full max-w-sm p-6 space-y-4 shadow-xl text-left text-[var(--color-text-primary)]">
            
            <div className="flex items-start justify-between border-b border-[var(--color-border-dim)] pb-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-[var(--color-border-dim)] flex items-center justify-center p-2">
                  <BrandLogo brand={selectedApp.name} className="w-5 h-5 text-zinc-800" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-primary)]">
                    {selectedApp.name} Application
                  </h4>
                  {isInternalUser && (
                    <span className="text-[8px] font-mono tracking-widest text-[var(--color-text-tertiary)] uppercase font-bold block">
                      Connector ID: {selectedApp.connectorId}
                    </span>
                  )}
                </div>
              </div>
              
              <button 
                onClick={() => setSelectedApp(null)}
                className="p-1 hover:bg-[var(--color-bg-secondary)] rounded-lg text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer bg-transparent border-none"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-[var(--color-text-secondary)] leading-relaxed">
              <p className="text-[11px]">
                {isInternalUser 
                  ? 'Import resources immediately utilising an integrated secure client pipeline. Active syncing runs automatically upon successful sandbox handshakes.'
                  : 'Link this application securely with your organisation to sync relevant resources and updates automatically to your team workspace.'
                }
              </p>

              <div className="grid grid-cols-2 gap-4 border-t border-[var(--color-border-dim)] pt-3 text-[9.5px]">
                {isInternalUser && (
                  <div className="space-y-1">
                    <span className="text-[var(--color-text-tertiary)] font-mono uppercase font-bold text-[8px] block">
                      Security Scheme
                    </span>
                    <div className="font-bold text-[var(--color-text-primary)] uppercase">
                      OAuth 2.0 Web Client
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <span className="text-[var(--color-text-tertiary)] font-mono uppercase font-bold text-[8px] block">
                    Status
                  </span>
                  <div className={`font-bold uppercase ${
                    connectedAppsMap[selectedApp.connectorId]?.connected ? 'text-green-500' : 'text-gray-400'
                  }`}>
                    {connectedAppsMap[selectedApp.connectorId]?.connected ? 'Authorised & Active' : 'Available to Link'}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3">
              <button
                onClick={() => setSelectedApp(null)}
                className="text-[10px] font-black uppercase tracking-wider py-1.5 px-4 bg-[var(--color-accent)] text-white hover:opacity-90 rounded-xl shadow-xs cursor-pointer border-none"
              >
                Close View
              </button>
            </div>

          </div>
        </div>
      )}

      {/* OVERLAY 3: Provision Connector Wizard Modal (INTERNAL DEV WORKFLOW) */}
      {showProvisionModal && isInternalUser && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 z-[9999] animate-fade-in select-none">
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-3xl w-full max-w-lg p-6 space-y-5 shadow-2xl text-left text-[var(--color-text-primary)]">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-3">
              <div className="space-y-0.5">
                <span className="text-[9px] font-black uppercase text-[var(--color-accent)] tracking-widest block">
                  Step {provisionStep} of 6 — Operational Provisioning
                </span>
                <h4 className="text-sm font-black uppercase tracking-wider">
                  Add Enterprise Apps
                </h4>
              </div>
              <button 
                onClick={() => setShowProvisionModal(false)}
                className="p-1 hover:bg-[var(--color-bg-secondary)] rounded-lg text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] bg-transparent border-none cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Steps Progress Indicator */}
            <div className="grid grid-cols-6 gap-1 pb-2">
              {[1, 2, 3, 4, 5, 6].map((num) => (
                <div 
                  key={num}
                  className={`h-1.5 rounded-full transition-all ${
                    provisionStep >= num ? 'bg-[var(--color-accent)]' : 'bg-[var(--color-border-dim)]'
                  }`}
                />
              ))}
            </div>

            {/* Stepper Body */}
            <div className="min-h-[220px] max-h-[380px] overflow-y-auto no-scrollbar py-1">
              {/* STEP 1: Select Provider */}
              {provisionStep === 1 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wide text-[var(--color-text-secondary)]">
                      Select App Provider Template
                    </label>
                    <p className="text-[11px] text-[var(--color-text-tertiary)] leading-snug">
                      Choose an integration archetype to configure predefined layout behaviours.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {['Notion', 'Figma', 'Slack', 'GitHub', 'External Calendar', 'External Drive', 'Linear', 'Jira', 'Discord', 'Dropbox'].map((prov) => {
                      const isSelected = newConnector.provider === prov.toLowerCase();
                      return (
                        <button
                          key={prov}
                          onClick={() => setNewConnector(prev => ({ 
                            ...prev, 
                            provider: prov.toLowerCase(), 
                            name: prov,
                            id: prov.toLowerCase().replace(/\s+/g, '_')
                          }))}
                          className={`flex items-center gap-2 p-3 border rounded-xl bg-transparent text-left transition-all cursor-pointer ${
                            isSelected 
                              ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/5' 
                              : 'border-[var(--color-border-strong)] hover:border-[var(--color-text-tertiary)]'
                          }`}
                        >
                          <div className="w-6 h-6 shrink-0 flex items-center justify-center bg-white border border-[var(--color-border-dim)] p-1 rounded-md">
                            <BrandLogo brand={prov} className="w-4 h-4 text-zinc-800" />
                          </div>
                          <span className="text-[10px] font-extrabold uppercase tracking-wide">
                            {prov}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-3.5 pt-2">
                    <div className="space-y-1">
                      <label className="text-[9.5px] font-black uppercase text-[var(--color-text-tertiary)]">Connector Slug ID</label>
                      <input 
                        type="text"
                        value={newConnector.id}
                        onChange={(e) => setNewConnector(prev => ({ ...prev, id: e.target.value }))}
                        placeholder="e.g. customized_notion"
                        className="w-full px-3 py-1.5 border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)] text-xs rounded-xl outline-none focus:border-[var(--color-accent)] text-[var(--color-text-primary)] transition-all h-9"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9.5px] font-black uppercase text-[var(--color-text-tertiary)]">Display Name</label>
                      <input 
                        type="text"
                        value={newConnector.name}
                        onChange={(e) => setNewConnector(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="e.g. Notion Workspace"
                        className="w-full px-3 py-1.5 border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)] text-xs rounded-xl outline-none focus:border-[var(--color-accent)] text-[var(--color-text-primary)] transition-all h-9"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Configure OAuth Credentials */}
              {provisionStep === 2 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wide text-[var(--color-text-secondary)]">Configure OAuth 2.0 Credentials</label>
                    <p className="text-[11px] text-[var(--color-text-tertiary)]">Verify client keys and authorize token endpoints cleanly.</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)]">Client ID</label>
                      <input 
                        type="text"
                        value={newConnector.oauthClientId}
                        onChange={(e) => setNewConnector(prev => ({ ...prev, oauthClientId: e.target.value }))}
                        placeholder="e.g. client_109241"
                        className="w-full px-3 py-1.5 border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)] text-xs rounded-xl outline-none focus:border-[var(--color-accent)] text-[var(--color-text-primary)] transition-all h-9"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)]">Client Secret</label>
                      <input 
                        type="password"
                        value={newConnector.oauthClientSecret}
                        onChange={(e) => setNewConnector(prev => ({ ...prev, oauthClientSecret: e.target.value }))}
                        placeholder="••••••••••••••••"
                        className="w-full px-3 py-1.5 border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)] text-xs rounded-xl outline-none focus:border-[var(--color-accent)] text-[var(--color-text-primary)] transition-all h-9"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)]">OAuth Ingress Endpoint</label>
                    <input 
                      type="text"
                      value={newConnector.oauthAuthEndpoint}
                      onChange={(e) => setNewConnector(prev => ({ ...prev, oauthAuthEndpoint: e.target.value }))}
                      placeholder="https://api.provider.com/oauth/authorize"
                      className="w-full px-3 py-1.5 border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)] text-xs rounded-xl outline-none focus:border-[var(--color-accent)] text-[var(--color-text-primary)] transition-all h-9"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase text-[var(--color-text-tertiary)]">Handshake Token Exchange URL</label>
                    <input 
                      type="text"
                      value={newConnector.oauthTokenEndpoint}
                      onChange={(e) => setNewConnector(prev => ({ ...prev, oauthTokenEndpoint: e.target.value }))}
                      placeholder="https://api.provider.com/oauth/token"
                      className="w-full px-3 py-1.5 border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)] text-xs rounded-xl outline-none focus:border-[var(--color-accent)] text-[var(--color-text-primary)] transition-all h-9"
                    />
                  </div>
                </div>
              )}

              {/* STEP 3: Configure Allowed Scopes */}
              {provisionStep === 3 && (
                <div className="space-y-4 text-left">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wide text-[var(--color-text-secondary)] border-none">
                      Define Scopes &amp; Permissions Scheme
                    </label>
                    <p className="text-[11px] text-[var(--color-text-tertiary)]">Define exactly what queries in the client graph are allowed.</p>
                  </div>

                  <div className="space-y-2">
                    {[
                      { s: 'profile:read', d: 'Read standard user info & authorization settings' },
                      { s: 'content:read', d: 'Fetch document wikis, workspaces, and team page contents' },
                      { s: 'content:write', d: 'Publish dynamic updates and export client assets' },
                      { s: 'webhook:subscribe', d: 'Register triggers for instant backchannel changes' }
                    ].map((scopeObj) => {
                      const isIncluded = newConnector.scopeList.includes(scopeObj.s);
                      return (
                        <button
                          key={scopeObj.s}
                          onClick={() => {
                            const updated = isIncluded 
                              ? newConnector.scopeList.filter(x => x !== scopeObj.s) 
                              : [...newConnector.scopeList, scopeObj.s];
                            setNewConnector(prev => ({ ...prev, scopeList: updated }));
                          }}
                          className={`w-full p-2.5 border rounded-xl bg-transparent transition-all text-left flex items-start gap-3 cursor-pointer ${
                            isIncluded ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/5' : 'border-[var(--color-border-strong)]'
                          }`}
                        >
                          <div className={`w-4 h-4 rounded mt-0.5 border flex items-center justify-center shrink-0 ${
                            isIncluded ? 'bg-[var(--color-accent)] border-[var(--color-accent)] text-white' : 'border-gray-400'
                          }`}>
                            {isIncluded && <Check className="w-3 h-3" />}
                          </div>
                          <div>
                            <span className="text-[10px] font-mono font-bold text-[var(--color-text-primary)] uppercase">
                              {scopeObj.s}
                            </span>
                            <span className="text-[9.5px] text-[var(--color-text-tertiary)] block">
                              {scopeObj.d}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 4: Sandbox Diagnostic Verification Run */}
              {provisionStep === 4 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wide text-[var(--color-text-secondary)]">Sandbox Diagnostic Verification</label>
                    <p className="text-[11px] text-[var(--color-text-tertiary)] leading-tight">Test OAuth handshake protocols against isolated mock container endpoints.</p>
                  </div>

                  <div className="space-y-3">
                    <button
                      disabled={provisionProgressStatus === 'running'}
                      onClick={runWizardSandboxTest}
                      className="w-full py-2.5 bg-[var(--color-accent)] hover:opacity-90 disabled:opacity-50 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 border-none shadow-md cursor-pointer"
                    >
                      {provisionProgressStatus === 'running' ? (
                        <RotateCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                      Run Safe Handshake Diagnostic
                    </button>

                    {provisionLogs.length > 0 && (
                      <div className="border border-zinc-800 bg-zinc-950 font-mono text-[9px] text-emerald-400 p-4 rounded-xl text-left space-y-1.5 max-h-[160px] overflow-y-auto no-scrollbar shadow-inner">
                        {provisionLogs.map((log, idx) => (
                          <div key={idx} className="leading-snug">{log}</div>
                        ))}
                      </div>
                    )}

                    {provisionProgressStatus === 'success' && (
                      <div className="p-3 bg-green-500/10 border border-green-500/20 text-green-600 rounded-xl text-xs leading-relaxed flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                          <strong className="uppercase font-bold text-[9.5px] block">Test Verified Successfully</strong>
                          OAuth handshake response returns mock client identity. Safe workspace operation passed cleanly.
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 5: Set Activation & Access Scopes */}
              {provisionStep === 5 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wide text-[var(--color-text-secondary)]">Routing Rule Overrides</label>
                    <p className="text-[11px] text-[var(--color-text-tertiary)]">Instruct governor visibility settings for corporate account constraints.</p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 border border-[var(--color-border-strong)] rounded-xl bg-[var(--color-bg-secondary)]/10">
                      <div>
                        <span className="text-[11px] font-black uppercase block text-[var(--color-text-primary)]">Globally Active</span>
                        <span className="text-[9px] text-[var(--color-text-secondary)]">Permit sync tasks across background workers.</span>
                      </div>
                      <button 
                        onClick={() => setNewConnector(prev => ({ ...prev, globallyActive: !prev.globallyActive }))}
                        className={`cursor-pointer border-none bg-transparent outline-none flex items-center transition-all ${newConnector.globallyActive ? 'text-emerald-500' : 'text-gray-400'}`}
                      >
                        {newConnector.globallyActive ? <ToggleRight size={38} /> : <ToggleLeft size={38} />}
                      </button>
                    </div>

                    <div className="flex items-center justify-between p-3 border border-[var(--color-border-strong)] rounded-xl bg-[var(--color-bg-secondary)]/10">
                      <div>
                        <span className="text-[11px] font-black uppercase block text-[var(--color-text-primary)]">Staff Only Overrides</span>
                        <span className="text-[9px] text-[var(--color-text-secondary)]">Restrict client scopes to internal @edya.ai admins.</span>
                      </div>
                      <button 
                        onClick={() => setNewConnector(prev => ({ ...prev, isInternalOnly: !prev.isInternalOnly }))}
                        className={`cursor-pointer border-none bg-transparent outline-none flex items-center transition-all ${newConnector.isInternalOnly ? 'text-amber-500' : 'text-gray-400'}`}
                      >
                        {newConnector.isInternalOnly ? <ToggleRight size={38} /> : <ToggleLeft size={38} />}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 6: Release & Publish to Public */}
              {provisionStep === 6 && (
                <div className="space-y-4 text-left">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wide text-[var(--color-text-secondary)]">Publish to Public Users</label>
                    <p className="text-[11px] text-[var(--color-text-tertiary)]">Finalize marketing scope visibility in the integration lists.</p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 border border-[var(--color-border-strong)] rounded-xl bg-[var(--color-bg-secondary)]/15">
                      <div>
                        <span className="text-[11px] font-black uppercase block text-[var(--color-text-primary)]">Publish to Marketplace</span>
                        <span className="text-[9px] text-[var(--color-text-secondary)] font-medium text-left">Will appear as an authorized card for public users instantly.</span>
                      </div>
                      <button 
                        onClick={() => setNewConnector(prev => ({ ...prev, publicAvailability: !prev.publicAvailability }))}
                        className={`cursor-pointer border-none bg-transparent outline-none flex items-center transition-all ${newConnector.publicAvailability ? 'text-blue-500' : 'text-gray-400'}`}
                      >
                        {newConnector.publicAvailability ? <ToggleRight size={38} /> : <ToggleLeft size={38} />}
                      </button>
                    </div>

                    <div className="p-3 bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/20 rounded-xl text-xs text-[var(--color-text-secondary)] leading-normal flex items-start gap-2.5">
                      <Sparkles className="w-5 h-5 text-[var(--color-accent)] shrink-0 animate-pulse-slow" />
                      <div>
                        <strong className="text-[var(--color-text-primary)] uppercase font-bold text-[9px] block">Global Marketplace Strategy ready</strong>
                        All rules are processed. Clicking complete registers the connector schema on multi-tenant routing profiles.
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Stepper Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-[var(--color-border-dim)]">
              <button
                disabled={provisionStep === 1}
                onClick={() => setProvisionStep(prev => prev - 1)}
                className="text-[10px] font-black uppercase tracking-wider py-1.5 px-4 border border-[var(--color-border-strong)] rounded-xl text-[var(--color-text-secondary)] bg-transparent transition-all disabled:opacity-50 cursor-pointer"
              >
                Back
              </button>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowProvisionModal(false)}
                  className="text-[10px] font-black uppercase tracking-wider py-1.5 px-4 rounded-xl text-rose-500 bg-transparent hover:bg-rose-500/5 border-none cursor-pointer"
                >
                  Cancel
                </button>

                {provisionStep < 6 ? (
                  <button
                    onClick={() => setProvisionStep(prev => prev + 1)}
                    className="text-[10px] font-black uppercase tracking-wider py-1.5 px-4 bg-[var(--color-accent)] text-white hover:opacity-90 rounded-xl flex items-center gap-1 border-none cursor-pointer"
                  >
                    Next <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={handleCreateAndPublishConnector}
                    className="text-[10px] font-black uppercase tracking-wider py-1.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-md border-none cursor-pointer"
                  >
                    Complete &amp; Publish
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
