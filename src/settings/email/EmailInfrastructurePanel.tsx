import React, { useState, useEffect } from 'react';
import { 
  Mail, 
  Settings, 
  CheckCircle2, 
  AlertCircle, 
  Send, 
  Sparkles, 
  ChevronRight, 
  RotateCcw, 
  Key, 
  Trash2, 
  ShieldCheck, 
  Lock, 
  Server, 
  Clock, 
  HelpCircle 
} from 'lucide-react';
import { emailService } from '../../services/emailService';
import { 
  EmailInfrastructureConfig, 
  EmailProviderType, 
  EmailDeliveryLog, 
  EmailQueueItem, 
  User, 
  SMTPConfig 
} from '../../types';

interface EmailInfrastructurePanelProps {
  currentUser: User;
}

export const EmailInfrastructurePanel: React.FC<EmailInfrastructurePanelProps> = ({ currentUser }) => {
  const [config, setConfig] = useState<EmailInfrastructureConfig | null>(null);
  const [deliveryLogs, setDeliveryLogs] = useState<EmailDeliveryLog[]>([]);
  const [queueCount, setQueueCount] = useState<number>(0);
  const [activeStep, setActiveStep] = useState<number>(1);
  
  // Guided Wizard state
  const [wizardProvider, setWizardProvider] = useState<EmailProviderType>('external');
  const [wizardSender, setWizardSender] = useState<string>('hello@edya.ai');
  const [wizardPassword, setWizardPassword] = useState<string>('');
  
  // Custom sender identity state overrides
  const [senderAdmin, setSenderAdmin] = useState<string>('admin@edya.ai');
  const [senderHello, setSenderHello] = useState<string>('hello@edya.ai');
  const [senderProject, setSenderProject] = useState<string>('project@edya.ai');
  const [senderNoreply, setSenderNoreply] = useState<string>('noreply@edya.ai');

  // Custom SMTP editable configs
  const [smtpHost, setSmtpHost] = useState<string>('');
  const [smtpPort, setSmtpPort] = useState<number>(587);
  const [smtpEncryption, setSmtpEncryption] = useState<'STARTTLS' | 'SSL' | 'none'>('STARTTLS');
  const [smtpUser, setSmtpUser] = useState<string>('');
  const [smtpPass, setSmtpPass] = useState<string>('');

  // General fields
  const [replyTo, setReplyTo] = useState<string>('support@edya.ai');
  const [ratesPerMinute, setRatesPerMinute] = useState<number>(30);
  const [ratesPerHour, setRatesPerHour] = useState<number>(500);

  // Test send state
  const [testRecipient, setTestRecipient] = useState<string>(currentUser.email || 'test@edya.ai');
  const [testStatus, setTestStatus] = useState<{ success: boolean; message: string } | null>(null);
  const [isSendingTest, setIsSendingTest] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const parsedConfig = await emailService.getInfrastructureConfig();
      setConfig(parsedConfig);

      // Load specific provider details
      const activeCtx = parsedConfig.smtpSettings[parsedConfig.activeProvider];
      setSmtpHost(activeCtx.host);
      setSmtpPort(activeCtx.port);
      setSmtpEncryption(activeCtx.encryption);
      setSmtpUser(activeCtx.authUser);
      setSmtpPass(activeCtx.authPass);

      // Set Identities
      setSenderAdmin(parsedConfig.senderIdentities.admin || 'admin@edya.ai');
      setSenderHello(parsedConfig.senderIdentities.hello || 'hello@edya.ai');
      setSenderProject(parsedConfig.senderIdentities.project || 'project@edya.ai');
      setSenderNoreply(parsedConfig.senderIdentities.noreply || 'noreply@edya.ai');

      setReplyTo(parsedConfig.replyTo);
      setRatesPerMinute(parsedConfig.rateLimits.emailsPerMinute);
      setRatesPerHour(parsedConfig.rateLimits.emailsPerHour);

      // Logs & Queue
      const logs = await emailService.getDeliveryLogs();
      setDeliveryLogs(logs);

      const queue = await emailService.getQueue();
      setQueueCount(queue.filter(q => q.status === 'pending').length);
    } catch (e) {
      console.error("Failed to load email configurations", e);
    }
  };

  /**
   * Automatically derives and populates default hosts and ports for SMTP presets (Part 3 & Part 4)
   */
  const handleSelectWizardProvider = (prov: EmailProviderType) => {
    setWizardProvider(prov);
    const preset = emailService.getProviderPreset(prov);
    
    // Set wizard initial state defaults
    setSmtpHost(preset.host);
    setSmtpPort(preset.port);
    setSmtpEncryption(preset.encryption);
    setSmtpUser(preset.authUser);
    setSmtpPass('');

    if (prov === 'external') {
      setWizardSender('hello@edya.ai');
    } else if (prov === 'sendgrid') {
      setWizardSender('apikey');
    } else {
      setWizardSender('');
    }
  };

  /**
   * Guided Step wizard validation & auto-configuration logic (Part 3)
   */
  const executeAutoConfigure = () => {
    // Automatically configures standard properties for active provider presets
    const preset = emailService.getProviderPreset(wizardProvider);
    
    setSmtpHost(preset.host || 'smtp.gmail.com');
    setSmtpPort(preset.port || 587);
    setSmtpEncryption(preset.encryption || 'STARTTLS');
    setSmtpUser(wizardSender);
    setSmtpPass(wizardPassword || '');

    // Set routing variables based on wizard provider identity
    if (wizardProvider === 'external' && wizardSender.includes('@')) {
      setSenderAdmin(wizardSender);
      setSenderHello(wizardSender);
      setSenderProject(wizardSender);
      setSenderNoreply(wizardSender);
    }

    // Progress wizard
    setActiveStep(4);
  };

  /**
   * Action to dispatch test email under simulated credentials (Part 9)
   */
  const handleSendTestEmail = async () => {
    if (!testRecipient) return;
    setIsSendingTest(true);
    setTestStatus(null);
    try {
      // Build draft config to test
      const testConfig: EmailInfrastructureConfig = {
        activeProvider: wizardProvider,
        smtpSettings: config ? { ...config.smtpSettings } : {} as any,
        senderIdentities: {
          admin: senderAdmin,
          hello: senderHello,
          project: senderProject,
          noreply: senderNoreply
        },
        replyTo,
        retryPolicy: { maxRetries: 3, backoffMs: 5000 },
        rateLimits: { emailsPerMinute: ratesPerMinute, emailsPerHour: ratesPerHour },
        isEnabled: true
      };

      // Ensure test smtp values are loaded inside target provider context
      testConfig.smtpSettings[wizardProvider] = {
        host: smtpHost,
        port: smtpPort,
        encryption: smtpEncryption,
        authUser: smtpUser,
        authPass: smtpPass || '[REDACTED]'
      };

      const result = await emailService.sendTestEmail(testRecipient, wizardProvider, testConfig, currentUser);
      setTestStatus({ success: result.success, message: result.message });
      
      // Real-time log update
      const updatedLogs = await emailService.getDeliveryLogs();
      setDeliveryLogs(updatedLogs);

      if (result.success) {
        // Automatically progress to deployment enablement
        setActiveStep(5);
      }
    } catch (err: any) {
      setTestStatus({ success: false, message: err.message || 'SMTP Handshake Error' });
    } finally {
      setIsSendingTest(false);
    }
  };

  /**
   * Complete SMTP infrastructure activation (Part 9)
   */
  const handleActivateProvider = async () => {
    if (!config) return;
    setIsSaving(true);
    try {
      const updatedConfig: EmailInfrastructureConfig = {
        ...config,
        activeProvider: wizardProvider,
        senderIdentities: {
          admin: senderAdmin,
          hello: senderHello,
          project: senderProject,
          noreply: senderNoreply
        },
        replyTo,
        rateLimits: {
          emailsPerMinute: ratesPerMinute,
          emailsPerHour: ratesPerHour
        }
      };

      // Set chosen smtp profiles
      updatedConfig.smtpSettings[wizardProvider] = {
        host: smtpHost,
        port: smtpPort,
        encryption: smtpEncryption,
        authUser: smtpUser,
        authPass: smtpPass || '[REDACTED]'
      };

      await emailService.updateInfrastructureConfig(updatedConfig, currentUser);
      setConfig(updatedConfig);
      
      // Log event
      await loadData();
      
      // Reset wizard
      setActiveStep(1);
      setWizardPassword('');
      alert(`[ENTERPRISE_MAIL] Active Provider successfully rotated to ${wizardProvider.toUpperCase()} and validated.`);
    } catch (e: any) {
      alert(`Governance Failure: ${e.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleClearHistory = async () => {
    if (window.confirm("Verify: Clear all historical transactional SMTP delivery logs?")) {
      await emailService.clearDeliveryLogs(currentUser);
      const logs = await emailService.getDeliveryLogs();
      setDeliveryLogs(logs);
    }
  };

  if (!config) {
    return (
      <div className="h-40 flex items-center justify-center text-xs font-mono uppercase tracking-widest text-slate-500 animate-pulse">
        Polling infrastructure parameters...
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-300 pb-12">
      
      {/* Visual Identity Title */}
      <div>
        <h2 className="text-lg font-black uppercase tracking-wider text-[var(--color-text-primary)] flex items-center gap-2">
          <Mail className="w-5 h-5 text-blue-500" />
          Email Infrastructure
        </h2>
        <p className="text-[10px] text-[var(--color-text-tertiary)] font-bold uppercase tracking-widest mt-1">
          Configure enterprise transactional routing rules, External SMTP, and custom mail gateways.
        </p>
      </div>

      {/* Active Gateway Badge indicator (Part 9) */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-950/20 to-slate-900 border border-blue-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Server className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-white uppercase tracking-widest">Active Dispatch Router:</span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-[9px] font-black uppercase tracking-wider text-emerald-400">
                {config.activeProvider.toUpperCase()}
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium mt-1">
              Currently routed through secure metadata endpoint: <strong className="font-mono text-[9px] text-blue-400">{smtpHost || 'Not Set'}</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 border-l border-slate-800 pl-0 sm:pl-6">
          <div className="text-left">
            <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">Queue Status</span>
            <span className="text-lg font-black text-white">{queueCount} Pending</span>
          </div>
          <div className="text-left border-l border-slate-800 pl-4">
            <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">Delivered logs</span>
            <span className="text-base font-black text-slate-300">{deliveryLogs.length} Records</span>
          </div>
        </div>
      </div>

      {/* 1-Click Guided SMTP Wizard Setup (Part 3) */}
      <div className="p-6 rounded-3xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-6">
        <div>
          <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            Guided SMTP Integration Core
          </h3>
          <p className="text-[10px] text-slate-400 font-bold mt-1">
            Instantly bind standard External Workspace, Gmail, or any custom API delivery provider under audited credentials.
          </p>
        </div>

        {/* Horizontal Progress bar */}
        <div className="grid grid-cols-5 gap-2 text-center">
          {[
            { step: 1, label: 'Provider' },
            { step: 2, label: 'Identity' },
            { step: 3, label: 'Verify defaults' },
            { step: 4, label: 'Test delivery' },
            { step: 5, label: 'Activation' }
          ].map(s => (
            <div key={s.step} className="space-y-1">
              <div className={`h-1.5 rounded-full transition-all duration-300 ${activeStep >= s.step ? 'bg-blue-500' : 'bg-slate-800'}`} />
              <span className={`text-[8px] font-black uppercase tracking-wider block ${activeStep === s.step ? 'text-blue-400' : 'text-slate-500'}`}>
                {s.label}
              </span>
            </div>
          ))}
        </div>

        {/* Wizard Segment: Step 1 Select Provider */}
        {activeStep === 1 && (
          <div className="space-y-4 pt-2">
            <span className="text-[9px] font-black uppercase tracking-widest text-[#94a3b8] block">Step 1: Choose Transactional Provider Gateway</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { id: 'external', label: 'External SMTP', desc: 'Gmail / Apps AppPassword', isRec: true },
                { id: 'aws', label: 'AWS SES', desc: 'Secure Cloud Envelopes', isRec: false },
                { id: 'sendgrid', label: 'SendGrid API', desc: 'API Key Integration', isRec: false },
                { id: 'postmark', label: 'Postmark', desc: 'High Reputation Deliverability', isRec: false },
                { id: 'mailgun', label: 'Mailgun', desc: 'Transactional API Core', isRec: false },
                { id: 'resend', label: 'Resend', desc: 'Developer Optimised API', isRec: false },
                { id: 'custom_smtp', label: 'Custom SMTP', desc: 'Raw Connection Tunnel', isRec: false }
              ].map(prov => (
                <button
                  key={prov.id}
                  onClick={() => handleSelectWizardProvider(prov.id as any)}
                  className={`p-4 rounded-xl border text-left transition-all ${wizardProvider === prov.id ? 'bg-blue-950/40 border-blue-500/60 shadow-lg' : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] hover:border-slate-700'}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-white">{prov.label}</span>
                    {prov.isRec && (
                      <span className="px-1.5 py-0.5 rounded bg-blue-500/10 border border-blue-500/30 text-[7px] font-black uppercase tracking-widest text-blue-400">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-[9px] text-slate-400 font-medium leading-relaxed">{prov.desc}</p>
                </button>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setActiveStep(2)}
                className="px-5 py-2.5 rounded-lg bg-blue-600 text-white font-black text-[9px] uppercase tracking-widest hover:bg-blue-500 transition-colors flex items-center gap-1.5"
              >
                Continue Setup <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        {/* Wizard Segment: Step 2 Credentials & AppPassword */}
        {activeStep === 2 && (
          <div className="space-y-4 pt-2 max-w-xl">
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block">Step 2: Authenticate Identity</span>
            
            <div className="space-y-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Sender / Account Username</label>
                <input
                  type="text"
                  placeholder={wizardProvider === 'external' ? 'e.g., admin@mycompany.com' : 'Enter login/API credential'}
                  value={wizardSender}
                  onChange={(e) => setWizardSender(e.target.value)}
                  className="w-full h-10 px-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs font-bold text-white outline-none focus:border-slate-600"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                    {wizardProvider === 'external' ? 'External App Password:' : 'API Token / Port Key:'}
                  </label>
                  <span className="text-[8px] font-bold text-slate-500 uppercase flex items-center gap-1">
                    <Lock className="w-3 h-3 text-slate-500" /> Secure Vault Storage
                  </span>
                </div>
                <input
                  type="password"
                  placeholder={wizardProvider === 'external' ? 'Enter 16-character external app password' : 'Enter credential passkey'}
                  value={wizardPassword}
                  onChange={(e) => setWizardPassword(e.target.value)}
                  className="w-full h-10 px-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs font-bold text-white outline-none focus:border-slate-600 font-mono"
                />
                <p className="text-[8px] font-bold text-slate-400 pl-1 leading-relaxed">
                  {wizardProvider === 'external' ? 'Tip: You can generate an App Password in your External Account settings, under "Security" > "2-Step Verification" > "App passwords".' : 'Credentials value is automatically processed, redacted from user sessions, and cached inside the core audit vault.'}
                </p>
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <button
                onClick={() => setActiveStep(1)}
                className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-black text-[9px] uppercase tracking-widest"
              >
                Back
              </button>
              <button
                onClick={executeAutoConfigure}
                className="px-5 py-2.5 rounded-lg bg-blue-600 text-white font-black text-[9px] uppercase tracking-widest hover:bg-blue-500 transition-colors flex items-center gap-1.5"
              >
                Auto-Configure Gateway <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        {/* Wizard Segment: Step 3 Verification of configuration tunnel */}
        {activeStep === 3 && (
          <div className="space-y-4 pt-2">
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block">Step 3: Auto-config tunnel summary</span>
            
            <div className="p-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <span className="text-[8px] font-black text-slate-500 uppercase block">Host Gateway</span>
                <span className="text-xs font-black text-blue-400 font-mono">{smtpHost}</span>
              </div>
              <div className="space-y-1">
                <span className="text-[8px] font-black text-slate-500 uppercase block">Encryption Port</span>
                <span className="text-xs font-black text-slate-300 font-mono">Port {smtpPort} ({smtpEncryption})</span>
              </div>
              <div className="space-y-1">
                <span className="text-[8px] font-black text-slate-500 uppercase block">Active Username/API</span>
                <span className="text-xs font-black text-slate-300 font-mono">{smtpUser || 'Direct tunnel anonymous'}</span>
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <button
                onClick={() => setActiveStep(2)}
                className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-black text-[9px] uppercase tracking-widest"
              >
                Back
              </button>
              <button
                onClick={() => setActiveStep(4)}
                className="px-5 py-2.5 rounded-lg bg-blue-600 text-white font-black text-[9px] uppercase tracking-widest hover:bg-blue-500 transition-colors flex items-center gap-1.5"
              >
                Confirm & Test Delivery <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        {/* Wizard Segment: Step 4 Active test execution */}
        {activeStep === 4 && (
          <div className="space-y-4 pt-2 max-w-xl">
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block">Step 4: Send Test Dispatch Envelope</span>
            
            <div className="space-y-3">
              <p className="text-[10px] text-slate-400 leading-relaxed font-bold">
                Enter recipient address to verify end-to-end SMTP handshakes and deliver actual Branded Welcome HTML layouts.
              </p>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  value={testRecipient}
                  onChange={(e) => setTestRecipient(e.target.value)}
                  placeholder="admin@mycompany.com"
                  className="flex-1 h-10 px-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs font-bold text-white outline-none focus:border-slate-600"
                />
                <button
                  onClick={handleSendTestEmail}
                  disabled={isSendingTest || !testRecipient}
                  className="h-10 px-5 rounded-xl bg-blue-600 text-white hover:bg-blue-500 transition-colors font-black text-[9px] uppercase tracking-widest flex items-center justify-center gap-2"
                >
                  {isSendingTest ? 'Sending...' : 'Dispatch'} <Send className="w-3.5 h-3.5" />
                </button>
              </div>

              {testStatus && (
                <div className={`p-4 rounded-xl border flex items-start gap-3 mt-4 ${testStatus.success ? 'bg-emerald-950/20 border-emerald-500/20 text-emerald-400' : 'bg-rose-950/20 border-rose-500/20 text-rose-400'}`}>
                  {testStatus.success ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
                  <div>
                    <h5 className="text-[10px] font-black uppercase tracking-wider">{testStatus.success ? 'Delivery Dispatch Verified' : 'SMTP Transaction Failed'}</h5>
                    <p className="text-[9px] font-medium leading-relaxed mt-1 opacity-90">{testStatus.message}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-between pt-2">
              <button
                onClick={() => setActiveStep(3)}
                className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-black text-[9px] uppercase tracking-widest"
              >
                Back
              </button>
              
              <button
                onClick={() => setActiveStep(5)}
                className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-black text-[9px] uppercase tracking-widest"
              >
                Skip Test
              </button>
            </div>
          </div>
        )}

        {/* Wizard Segment: Step 5 Final Activation validation */}
        {activeStep === 5 && (
          <div className="space-y-4 pt-2 max-w-md">
            <span className="text-[9px] font-black uppercase tracking-widest text-[#94a3b8] block font-semibold">Step 5: Activate Audited Provider</span>
            <p className="text-[10px] text-slate-400 leading-relaxed font-bold">
              Confirm activation. This will swap the baseline email provider state, cache credential vaults securely, and trigger fully integrated workflows.
            </p>

            <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <ShieldCheck className="w-4 h-4" />
              <span className="text-[9px] font-black uppercase tracking-widest">Signed under audit governance</span>
            </div>

            <div className="flex justify-between pt-2">
              <button
                onClick={() => setActiveStep(4)}
                className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-black text-[9px] uppercase tracking-widest"
              >
                Back
              </button>
              <button
                onClick={handleActivateProvider}
                disabled={isSaving}
                className="px-5 py-2.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[9px] uppercase tracking-widest transition-all"
              >
                {isSaving ? 'Registering...' : 'Activate Provider Gateway'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Manual SMTP Overrides & Sender Identity Settings (Part 9) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Core Connections */}
        <div className="p-6 rounded-3xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-4">
          <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Server className="w-4 h-4 text-blue-400" />
            Gateway Router Parameters
          </h3>
          
          <div className="space-y-3">
            <div className="flex flex-col gap-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">SMTP Server Host</label>
              <input
                type="text"
                value={smtpHost}
                onChange={(e) => setSmtpHost(e.target.value)}
                className="w-full h-10 px-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs font-bold text-white outline-none focus:border-slate-600 font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Gateway Port</label>
                <input
                  type="number"
                  value={smtpPort}
                  onChange={(e) => setSmtpPort(Number(e.target.value))}
                  className="w-full h-10 px-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs font-bold text-white outline-none focus:border-slate-600 font-mono"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Encryption Method</label>
                <select
                  value={smtpEncryption}
                  onChange={(e) => setSmtpEncryption(e.target.value as any)}
                  className="w-full h-10 px-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs font-bold text-white outline-none focus:border-slate-600"
                >
                  <option value="STARTTLS">STARTTLS</option>
                  <option value="SSL">SSL / TLS</option>
                  <option value="none">None</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">SMTP Auth User (e.g. gmail address)</label>
              <input
                type="text"
                value={smtpUser}
                onChange={(e) => setSmtpUser(e.target.value)}
                className="w-full h-10 px-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs font-bold text-white outline-none focus:border-slate-600 font-mono"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">SMTP Auth Passkey (Redacted Vaulted)</label>
              <input
                type="password"
                value={smtpPass}
                onChange={(e) => setSmtpPass(e.target.value)}
                placeholder="[REDACTED]"
                className="w-full h-10 px-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs font-bold text-white outline-none focus:border-slate-600 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Routing Identities Section (Part 1, 2) */}
        <div className="p-6 rounded-3xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-4">
          <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Sender Identities & Routing
          </h3>

          <div className="space-y-3">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">System Admin Address</label>
                <span className="text-[8px] font-bold text-slate-500 uppercase font-mono">admin@edya.ai</span>
              </div>
              <input
                type="text"
                value={senderAdmin}
                onChange={(e) => setSenderAdmin(e.target.value)}
                className="w-full h-10 px-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs font-bold text-white outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Public Onboarding / Welcome</label>
                <span className="text-[8px] font-bold text-slate-500 uppercase font-mono">hello@edya.ai</span>
              </div>
              <input
                type="text"
                value={senderHello}
                onChange={(e) => setSenderHello(e.target.value)}
                className="w-full h-10 px-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs font-bold text-white outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Project Workspace Notifications</label>
                <span className="text-[8px] font-bold text-slate-500 uppercase font-mono">project@edya.ai</span>
              </div>
              <input
                type="text"
                value={senderProject}
                onChange={(e) => setSenderProject(e.target.value)}
                className="w-full h-10 px-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs font-bold text-white outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Secured Core / MFA / Reset</label>
                <span className="text-[8px] font-bold text-slate-500 uppercase font-mono">noreply@edya.ai</span>
              </div>
              <input
                type="text"
                value={senderNoreply}
                onChange={(e) => setSenderNoreply(e.target.value)}
                className="w-full h-10 px-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs font-bold text-white outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Reply-To Global</label>
                <input
                  type="text"
                  value={replyTo}
                  onChange={(e) => setReplyTo(e.target.value)}
                  className="w-full h-10 px-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs font-bold text-white outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Rate Limit/Min (Capacity)</label>
                <input
                  type="number"
                  value={ratesPerMinute}
                  onChange={(e) => setRatesPerMinute(Number(e.target.value))}
                  className="w-full h-10 px-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-xs font-bold text-white outline-none"
                />
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Delivery Logs history section (Part 12) */}
      <div className="p-6 rounded-3xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400" />
              Audited Delivery Registry
            </h3>
            <p className="text-[9px] text-slate-400 mt-1">
              Real-time audit log of active dispatch events and delivery latency logs.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={loadData}
              className="p-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              title="Refresh Records"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            {currentUser.role === 'super_admin' && (
              <button
                onClick={handleClearHistory}
                className="p-2 rounded bg-red-950/20 hover:bg-red-900/30 text-rose-400 border border-red-900/40 transition-colors"
                title="Flush Audit Logs"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[var(--color-border-dim)]">
          <table className="w-full text-left border-collapse text-xs font-semibold">
            <thead>
              <tr className="bg-[var(--color-bg-primary)] text-slate-400 text-[9px] font-black uppercase tracking-wider border-b border-[var(--color-border-dim)]">
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Recipient / Router</th>
                <th className="px-4 py-3">Template / Code</th>
                <th className="px-4 py-3 text-right">Latency</th>
                <th className="px-4 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border-dim)] bg-slate-950/25">
              {deliveryLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-[10px] uppercase font-bold text-slate-500 tracking-widest leading-relaxed">
                    No active transactional logs found.
                  </td>
                </tr>
              ) : (
                deliveryLogs.map((log) => {
                  const isSuccess = log.status === 'success';
                  return (
                    <tr key={log.id} className="hover:bg-slate-900/20">
                      <td className="px-4 py-3 text-slate-400 font-mono text-[9.5px]">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-white font-black">{log.to}</div>
                        <div className="text-[9px] text-slate-500 font-mono">{log.from}</div>
                      </td>
                      <td className="px-4 py-3 text-[10px] font-bold text-slate-300">
                        <div className="flex items-center gap-1.5">
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 text-[8px] px-1 font-black uppercase tracking-wider">
                            {log.templateType}
                          </span>
                        </div>
                        <span className="text-[9px] text-slate-400 line-clamp-1 block mt-1">{log.subject}</span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[10px] text-blue-400 font-bold">
                        {log.latencyMs}ms
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${isSuccess ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                          {isSuccess ? 'Success' : 'Failed'}
                        </span>
                        {!isSuccess && log.errorMessage && (
                          <span className="text-[8px] font-bold text-red-400 block mt-1 max-w-xs ml-auto line-clamp-1 truncate font-mono">
                            {log.errorMessage}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
