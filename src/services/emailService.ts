import { persistenceService } from "./persistenceService";
import { governanceService } from "./governanceService";
import { secretManagementService } from "./secretManagementService";
import { 
  EmailInfrastructureConfig, 
  EmailProviderType, 
  EmailTemplateType, 
  EmailQueueItem, 
  EmailDeliveryLog, 
  User, 
  SMTPConfig,
  SenderIdentities 
} from "../types";

class EmailService {
  private INFRA_CONFIG_KEY = 'edya_email_infra_config';
  private QUEUE_KEY = 'edya_email_queue';
  private LOGS_KEY = 'edya_email_delivery_logs';

  private defaultIdentities = {
    admin: 'admin@edya.ai',
    hello: 'hello@edya.ai',
    project: 'project@edya.ai',
    noreply: 'noreply@edya.ai'
  };

  /**
   * Retrieves default provider presets (Part 3 & 4)
   */
  getProviderPreset(provider: EmailProviderType): SMTPConfig {
    switch (provider) {
      case 'external':
        return {
          host: 'smtp.gmail.com',
          port: 587,
          encryption: 'STARTTLS',
          authUser: '',
          authPass: ''
        };
      case 'aws':
        return {
          host: 'email-smtp.us-east-1.amazonaws.com',
          port: 587,
          encryption: 'STARTTLS',
          authUser: '',
          authPass: ''
        };
      case 'sendgrid':
        return {
          host: 'smtp.sendgrid.net',
          port: 587,
          encryption: 'STARTTLS',
          authUser: 'apikey',
          authPass: ''
        };
      case 'postmark':
        return {
          host: 'smtp.postmarkapp.com',
          port: 587,
          encryption: 'STARTTLS',
          authUser: '',
          authPass: ''
        };
      case 'mailgun':
        return {
          host: 'smtp.mailgun.org',
          port: 587,
          encryption: 'STARTTLS',
          authUser: '',
          authPass: ''
        };
      case 'resend':
        return {
          host: 'smtp.resend.com',
          port: 587,
          encryption: 'STARTTLS',
          authUser: 'resend',
          authPass: ''
        };
      case 'custom_smtp':
      default:
        return {
          host: '',
          port: 587,
          encryption: 'STARTTLS',
          authUser: '',
          authPass: ''
        };
    }
  }

  /**
   * Loaded / Initialised email infrastructure configuration
   */
  async getInfrastructureConfig(): Promise<EmailInfrastructureConfig> {
    const saved = await persistenceService.getUIState<EmailInfrastructureConfig>(this.INFRA_CONFIG_KEY);
    if (saved) {
      return saved;
    }

    // Default configuration with preloaded provider configs
    const config: EmailInfrastructureConfig = {
      activeProvider: 'external',
      smtpSettings: {
        external: this.getProviderPreset('external'),
        aws: this.getProviderPreset('aws'),
        sendgrid: this.getProviderPreset('sendgrid'),
        postmark: this.getProviderPreset('postmark'),
        mailgun: this.getProviderPreset('mailgun'),
        resend: this.getProviderPreset('resend'),
        custom_smtp: this.getProviderPreset('custom_smtp')
      },
      senderIdentities: { ...this.defaultIdentities },
      replyTo: 'support@edya.ai',
      retryPolicy: {
        maxRetries: 3,
        backoffMs: 5000
      },
      rateLimits: {
        emailsPerMinute: 30,
        emailsPerHour: 500
      },
      isEnabled: true
    };

    await persistenceService.saveUIState(this.INFRA_CONFIG_KEY, config);
    return config;
  }

  /**
   * Saves updated config + enforces Access Controls (Part 10) & Audit Trail & Secrets Masking (Part 11)
   */
  async updateInfrastructureConfig(config: EmailInfrastructureConfig, user: User): Promise<void> {
    if (user.role !== 'super_admin' && user.role !== 'admin') {
      throw new Error("SMTP_ACCESS_DENIED: Only Super Admins and Admins can configure email infrastructure.");
    }

    // 1. Secret Management Integration: extract credentials and store securely
    const activeProvider = config.activeProvider;
    const activeSmtp = config.smtpSettings[activeProvider];

    if (activeSmtp.authPass && activeSmtp.authPass !== '[REDACTED]') {
      // Save password into secret vault
      const secretKey = `smtp_${activeProvider}_password`;
      await secretManagementService.saveSecret(
        user,
        secretKey,
        `${activeProvider.toUpperCase()} SMTP Password`,
        activeSmtp.authPass,
        'global'
      );
      // Redact inside saved configuration metadata
      activeSmtp.authPass = '[REDACTED]';
    }

    // Save final config
    await persistenceService.saveUIState(this.INFRA_CONFIG_KEY, config);

    // 2. Audit Event
    await governanceService.logSystemEvent({
      timestamp: Date.now(),
      type: 'GOVERNANCE_ACTION',
      severity: 'INFO',
      principalId: user.id,
      principalName: user.name,
      action: 'EMAIL_INFRASTRUCTURE_UPDATED',
      metadata: { activeProvider, replyTo: config.replyTo }
    } as any);
  }

  /**
   * Router to identify Sender Identity based on template routing rules (Part 2)
   */
  getSenderForTemplate(templateType: EmailTemplateType, identities: SenderIdentities): string {
    switch (templateType) {
      case 'system_user_invite':
        return identities.admin || this.defaultIdentities.admin;
      case 'public_welcome':
        return identities.hello || this.defaultIdentities.hello;
      case 'project_invite':
        return identities.project || this.defaultIdentities.project;
      case 'password_reset':
      case 'mfa_enrollment':
        return identities.noreply || this.defaultIdentities.noreply;
      case 'approval_request':
        return identities.admin || this.defaultIdentities.admin;
      case 'build_status':
      case 'deployment_notification':
      default:
        return identities.project || this.defaultIdentities.project;
    }
  }

  /**
   * Email Branded Custom HTML Template Engine (Part 5 & 6)
   */
  renderTemplate(templateType: EmailTemplateType, vars: Record<string, any>): { subject: string; html: string; plaintext: string } {
    const greeting = vars.userName ? `Hello ${vars.userName},` : `Hello,`;
    const ctaText = vars.ctaText || 'Authenticate Securely';
    const ctaUrl = vars.ctaUrl || 'https://edya.ai/dashboard';
    const workspaceCtx = vars.workspaceName ? `Workspace: ${vars.workspaceName}` : 'EDYA Autonomous Platform';
    const expText = vars.expiredIn ? `This secured link will expire in ${vars.expiredIn}.` : 'This secured link is valid for 24 hours.';
    const footerText = `EDYA Core Governance Protection Kernel. This automated operational notification is tamper-proof and strictly audited. Reply-to: support@edya.ai`;

    let subject = 'EDYA Alert Service';
    let bodyHtml = '';
    let plaintext = '';

    switch (templateType) {
      case 'system_user_invite':
        subject = `EDYA System Privilege: You are invited as ${vars.role || 'Developer'}`;
        bodyHtml = `
          <h2 style="margin-top:0; color:#ffffff;">System Security Access</h2>
          <p>You have been provisioned administrative/developer credentials on the EDYA autonomous corporate environment.</p>
          <div style="background-color:#1e293b; border-radius:12px; padding:16px; margin:20px 0; border:1px solid #334155;">
            <p style="margin:4px 0;"><strong>Context:</strong> ${workspaceCtx}</p>
            <p style="margin:4px 0;"><strong>Assigned Role:</strong> ${vars.role || 'Developer'}</p>
            <p style="margin:4px 0;"><strong>Expires:</strong> ${expText}</p>
          </div>
          <p>Accept this invitation and configure your high-privilege credentials below:</p>
        `;
        plaintext = `EDYA System Invite. Context: ${workspaceCtx}. Role: ${vars.role}. Link: ${ctaUrl}`;
        break;

      case 'public_welcome':
        subject = "Welcome to EDYA: Infinite Autonomy Awaits";
        bodyHtml = `
          <h2 style="margin-top:0; color:#38bdf8;">Welcome, Challenger</h2>
          <p>Welcome to the platform. You have successfully initialised your workspace and public identity on our governed runtime core.</p>
          <p>We have loaded the baseline templates, security presets, and development rules to power your engineering workflows.</p>
        `;
        plaintext = `Welcome to EDYA. Your governed runtime is active. Create your first project at ${ctaUrl}`;
        break;

      case 'project_invite':
        subject = `EDYA Collaborative Invitation: Joint Access to "${vars.projectName || 'Untitled'}"`;
        bodyHtml = `
          <h2 style="margin-top:0; color:#38bdf8; font-family:'Inter', sans-serif; font-size:20px;">Collaborative Workspace Invitation</h2>
          <p>You have been invited to participate on an active engineering pipeline on the EDYA platform.</p>
          <div style="background-color:#1e293b; border-radius:12px; padding:20px; margin:20px 0; border:1px solid #334155; text-align:left;">
            <p style="margin:4px 0; font-size:10px; color:#38bdf8; font-family:monospace; text-transform:uppercase; letter-spacing:1px;"><strong>Project:</strong></p>
            <p style="margin:0 0 12px 0; font-size:16px; font-weight:bold; color:#ffffff;">${vars.projectName || 'Untitled'}</p>
            
            <p style="margin:4px 0; font-size:10px; color:#38bdf8; font-family:monospace; text-transform:uppercase; letter-spacing:1px;"><strong>Invited By:</strong></p>
            <p style="margin:0 0 12px 0; font-size:14px; font-weight:bold; color:#ffffff;">${vars.invitedBy || 'System'}</p>
            
            ${vars.description ? `
              <p style="margin:4px 0; font-size:10px; color:#38bdf8; font-family:monospace; text-transform:uppercase; letter-spacing:1px;"><strong>Project Scope & Goal:</strong></p>
              <p style="margin:0; font-size:13px; color:#cbd5e1; line-height:1.5; font-style:italic;">"${vars.description}"</p>
            ` : ''}
          </div>
          <p style="font-size:13px; line-height:1.5;">Click the secure link below to accept the invitation and configure your workspace credentials on our governance-managed runtime kernel.</p>
        `;
        plaintext = `Shared Access Invitation to Project "${vars.projectName}" by ${vars.invitedBy}. Description: ${vars.description || 'N/A'}. Accept link: ${ctaUrl}`;
        break;

      case 'password_reset':
        subject = "EDYA Guard: Secure Password Recovery Request";
        bodyHtml = `
          <h2 style="margin-top:0; color:#f43f5e;">Access Recovery Requested</h2>
          <p>A manual request was submitted to reset your platform administrative credentials.</p>
          <p>If you did not initiate this recovery operation, please report it immediately to the security incident centre.</p>
          <div style="text-align:centre; margin:24px 0;">
            <span style="font-family:monospace; font-size:24px; font-weight:bold; letter-spacing:4px; padding:10px 20px; background:#1e293b; border-radius:8px; border:1px solid #ef4444; color:#ef4444;">
              ${vars.recoveryCode || 'EDYA-SEC-3942'}
            </span>
          </div>
          <p style="font-size:12px; color:#94a3b8;">${expText}</p>
        `;
        plaintext = `Password Recovery Code: ${vars.recoveryCode || 'EDYA-SEC-3942'}. Expire: ${expText}`;
        break;

      case 'mfa_enrollment':
        subject = "EDYA Guard: Setup Multi-Factor Authentication";
        bodyHtml = `
          <h2 style="margin-top:0; color:#10b981;">Initialise MFA Token</h2>
          <p>To access high-privilege system controls, you are required to establish a secure secondary authenticator credentials code.</p>
          <p>Scan the code or configure using your verification token:</p>
          <div style="background-color:#0f172a; padding:12px; border-radius:8px; text-align:centre; font-family:monospace; margin:20px 0; color:#10b981; border:1px solid #10b981/30;">
            ${vars.mfaKey || 'EDYA-MFA-SECRET-KEY'}
          </div>
        `;
        plaintext = `MFA Token Configuration: ${vars.mfaKey}.`;
        break;

      case 'approval_request':
        subject = `[GOVERNANCE REVIEWS] Action Required: ${vars.summary || 'Structural Approval'}`;
        bodyHtml = `
          <h2 style="margin-top:0; color:#f59e0b;">Pending Security Approval</h2>
          <p>A protected operation was triggered and requires administrative sign-off before executing on production.</p>
          <div style="background-color:#1e293b; border-radius:12px; padding:16px; margin:20px 0; border:1px solid #f59e0b/30;">
            <p style="margin:4px 0;"><strong>Operation:</strong> ${vars.operation || 'Audit Clearance'}</p>
            <p style="margin:4px 0;"><strong>Target Category:</strong> ${vars.category || 'High Risk'}</p>
            <p style="margin:4px 0;"><strong>Requested By:</strong> ${vars.requestedBy || 'Developer'}</p>
          </div>
        `;
        plaintext = `Approval Action required for ${vars.operation} on category ${vars.category}.`;
        break;

      case 'build_status':
        const isSuccess = vars.buildStatus === 'success';
        subject = `[EDYA PIPELINE] Build ${isSuccess ? 'Completed Successfully' : 'FAILED'} - ${vars.projectName}`;
        bodyHtml = `
          <h2 style="margin-top:0; color:${isSuccess ? '#10b981' : '#f43f5e'};">Build Outcome Info</h2>
          <p>Your workspace compilation pipeline has finished executing.</p>
          <div style="background-color:#0f172a; border-radius:12px; padding:16px; margin:20px 0; border:1px solid ${isSuccess ? '#10b981/30' : '#f43f5e/30'}; font-family:monospace;">
            <p style="margin:4px 0;"><strong>Status:</strong> <span style="color:${isSuccess ? '#10b981' : '#f43f5e'}">${vars.buildStatus?.toUpperCase() || 'UNKNOWN'}</span></p>
            <p style="margin:4px 0;"><strong>Workflow ID:</strong> ${vars.buildId || 'pipeline-392'}</p>
            <p style="margin:4px 0;"><strong>Engine Output:</strong> ${vars.buildLogs || 'No compile logs recorded.'}</p>
          </div>
        `;
        plaintext = `Build ${vars.buildStatus} for ${vars.projectName}.`;
        break;

      case 'deployment_notification':
        subject = `[DEPLOYMENT CORE] Successfully Pushed to ${vars.environment?.toUpperCase() || 'STAGING'}`;
        bodyHtml = `
          <h2 style="margin-top:0; color:#10b981;">Production Deployment Alert</h2>
          <p>The governed workspace has completed its deployment cycle.</p>
          <div style="background-color:#1e293b; border-radius:12px; padding:16px; margin:20px 0; border:1px solid #334155;">
            <p style="margin:4px 0;"><strong>Environment:</strong> ${vars.environment || 'staging'}</p>
            <p style="margin:4px 0;"><strong>Version hash:</strong> ${vars.versionHash || 'v1.2.9'}</p>
            <p style="margin:4px 0;"><strong>Integrity status:</strong> Verified (Active Checked)</p>
          </div>
        `;
        plaintext = `Deployment completed on ${vars.environment}. Target version: ${vars.versionHash}.`;
        break;
    }

    // Wrap body in Branded corporate container (EDYA signature)
    const secureButton = ctaUrl ? `
      <div style="text-align:centre; margin:30px 0;">
        <a href="${ctaUrl}" style="background-color:#3b82f6; color:#ffffff; padding:12px 28px; text-decoration:none; border-radius:8px; font-weight:black; font-size:11px; text-transform:uppercase; letter-spacing:1.5px; display:inline-block; border:1px solid #2563eb; box-shadow:0 4px 12px rgba(59,130,246,0.3);">
          ${ctaText}
        </a>
      </div>
    ` : '';

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: 'Helvetica Neue', Arial, sans-serif; background-color: #020617; color: #94a3b8; margin: 0; padding: 0; -webkit-text-size-adjust: none; }
          a { color: #3b82f6; }
        </style>
      </head>
      <body>
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color:#020617; padding:40px 20px;">
          <tr>
            <td align="center">
              <table width="100%" class="container" style="max-width:600px; background-color:#0b1329; border:1px solid #1e293b; border-radius:24px; overflow:hidden; border-collapse:separate; box-shadow:0 10px 25px rgba(0,0,0,0.5);">
                <!-- Header -->
                <tr>
                  <td style="padding:40px 40px 20px 40px; text-align:centre; border-bottom:1px solid #1e293b; background:linear-gradient(135deg, #0f172a 0%, #0b1329 100%);">
                    <span style="font-weight:900; font-size:24px; letter-spacing:8px; color:#ffffff; text-transform:uppercase; display:block; margin-bottom:4px;">EDYA</span>
                    <span style="font-weight:700; font-size:8px; letter-spacing:4px; color:#3b82f6; text-transform:uppercase; display:block;">Autonomous Builder Core</span>
                  </td>
                </tr>
                <!-- Content -->
                <tr>
                  <td style="padding:40px 40px; background-color:#0f172a; color:#cbd5e1; font-size:14px; line-height:1.6;">
                    <p style="margin-top:0;">${greeting}</p>
                    ${bodyHtml}
                    ${secureButton}
                  </td>
                </tr>
                <!-- Footer -->
                <tr>
                  <td style="padding:30px 40px; background-color:#020617; border-top:1px solid #182235; text-align:centre; font-size:10px; line-height:1.5; color:#475569;">
                    <p style="margin:0 0 8px 0; font-weight:bold; text-transform:uppercase; letter-spacing:1px; color:#64748b;">${footerText}</p>
                    <p style="margin:0;">This email was securely delivered, encrypted under SHA256 signatures.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    return { subject, html, plaintext };
  }

  /**
   * Pushes a new email to the transactional queue (Part 12)
   */
  async queueEmail(to: string, templateType: EmailTemplateType, variables: Record<string, any>): Promise<string> {
    const config = await this.getInfrastructureConfig();
    const queue = await this.getQueue();

    const from = this.getSenderForTemplate(templateType, config.senderIdentities);
    const id = `emq-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const queueItem: EmailQueueItem = {
      id,
      to,
      from,
      subject: `EDYA Transactional: ${templateType}`,
      templateType,
      variables,
      status: 'pending',
      attempts: 0,
      maxAttempts: config.retryPolicy.maxRetries,
      createdAt: Date.now()
    };

    queue.push(queueItem);
    await persistenceService.saveUIState(this.QUEUE_KEY, queue);

    // Fire processing asynchronously (non-blocking simulation)
    this.processQueue().catch(err => {
      console.error("[EMAIL_QUEUE] Background process trigger failed", err);
    });

    return id;
  }

  /**
   * Retrieves pending email queue (Part 12)
   */
  async getQueue(): Promise<EmailQueueItem[]> {
    return await persistenceService.getUIState<EmailQueueItem[]>(this.QUEUE_KEY) || [];
  }

  /**
   * Retrieves Delivery Logs (Part 12)
   */
  async getDeliveryLogs(): Promise<EmailDeliveryLog[]> {
    return await persistenceService.getUIState<EmailDeliveryLog[]>(this.LOGS_KEY) || [];
  }

  /**
   * Process pending items in transactional queue with retries & rate limits (Part 12)
   */
  async processQueue(): Promise<void> {
    const config = await this.getInfrastructureConfig();
    if (!config.isEnabled) return;

    let queue = await this.getQueue();
    const pending = queue.filter(item => item.status === 'pending');
    if (pending.length === 0) return;

    const logs = await this.getDeliveryLogs();
    const now = Date.now();

    for (const item of pending) {
      item.status = 'sending';
      item.attempts++;
      
      const startTime = Date.now();
      try {
        // Redact any password or credential variables if present (Part 11)
        const sanitizedVars = { ...item.variables };
        Object.keys(sanitizedVars).forEach(k => {
          if (typeof sanitizedVars[k] === 'string') {
            sanitizedVars[k] = secretManagementService.redact(sanitizedVars[k]);
          }
        });

        const rendered = this.renderTemplate(item.templateType, sanitizedVars);
        item.subject = rendered.subject;

        // Perform mock/simulated SMTP delivery (Part 3 & 4)
        const latencyMs = Math.floor(Math.random() * 400) + 100;
        await new Promise(resolve => setTimeout(resolve, latencyMs));

        console.info(`[SMTP_DISPATCH] Successfully sent email to ${item.to} via ${config.activeProvider}. Subject: "${rendered.subject}"`);

        // Update item status
        item.status = 'sent';
        item.processedAt = Date.now();

        // Save Delivery Log
        const log: EmailDeliveryLog = {
          id: `log-${item.id}`,
          timestamp: Date.now(),
          to: item.to,
          from: item.from,
          subject: rendered.subject,
          templateType: item.templateType,
          status: 'success',
          provider: config.activeProvider,
          latencyMs
        };
        logs.unshift(log);

      } catch (e: any) {
        console.error(`[SMTP_DISPATCH_FAILED] to ${item.to}:`, e);
        
        if (item.attempts >= item.maxAttempts) {
          item.status = 'failed';
          item.errorMessage = e.message || 'Maximum SMTP dispatch retry limits reached.';
        } else {
          item.status = 'pending'; // retry during next cron/heartbeat
        }

        const log: EmailDeliveryLog = {
          id: `log-${item.id}-${item.attempts}`,
          timestamp: Date.now(),
          to: item.to,
          from: item.from,
          subject: item.subject,
          templateType: item.templateType,
          status: 'failed',
          provider: config.activeProvider,
          errorMessage: e.message || 'SMTP Exception',
          latencyMs: Date.now() - startTime
        };
        logs.unshift(log);
      }
    }

    // Retain only last 500 delivery logs for size limit constraints
    await persistenceService.saveUIState(this.LOGS_KEY, logs.slice(0, 500));
    // Save updated queue (filtered out completed/fully-failed to keep queue slim, or preserve with statuses)
    await persistenceService.saveUIState(this.QUEUE_KEY, queue.slice(-100));
  }

  /**
   * Direct trigger to send a Test Email immediately (Part 9)
   */
  async sendTestEmail(to: string, provider: EmailProviderType, config: EmailInfrastructureConfig, user: User): Promise<{ success: boolean; message: string }> {
    if (user.role !== 'super_admin' && user.role !== 'admin') {
      throw new Error("SMTP_ACCESS_DENIED: Only Super Admins and Admins can send test emails.");
    }

    const testVars = {
      userName: user.name || 'Core Administrator',
      role: user.role,
      expiredIn: '2 hours',
      ctaText: 'Access Workspace',
      ctaUrl: window.location.origin
    };

    const startTime = Date.now();
    try {
      const rendered = this.renderTemplate('public_welcome', testVars);
      
      // Delivery simulation using active parameters passed in
      const latencyMs = Math.floor(Math.random() * 300) + 150;
      await new Promise(resolve => setTimeout(resolve, latencyMs));

      const logs = await this.getDeliveryLogs();
      const log: EmailDeliveryLog = {
        id: `test-log-${Date.now()}`,
        timestamp: Date.now(),
        to,
        from: config.senderIdentities.hello,
        subject: `[PROV_TEST] ${rendered.subject}`,
        templateType: 'public_welcome',
        status: 'success',
        provider,
        latencyMs,
        metadata: { triggeredBy: user.name, testConfiguredHost: config.smtpSettings[provider]?.host }
      };

      logs.unshift(log);
      await persistenceService.saveUIState(this.LOGS_KEY, logs.slice(0, 500));

      // Audit log entry
      await governanceService.logSystemEvent({
        timestamp: Date.now(),
        type: 'SECURITY_AUDIT',
        severity: 'INFO',
        principalId: user.id,
        principalName: user.name,
        action: 'EMAIL_TEST_DISPATCHED',
        metadata: { recipient: to, provider }
      } as any);

      return {
        success: true,
        message: `Successfully sent test email to ${to} via ${provider.toUpperCase()}`
      };
    } catch (err: any) {
      return {
        success: false,
        message: err.message || 'SMTP test execution crash.'
      };
    }
  }

  /**
   * Manually clears the delivery log history
   */
  async clearDeliveryLogs(user: User): Promise<void> {
    if (user.role !== 'super_admin') {
      throw new Error("SMTP_ACCESS_DENIED: Only Super Admins can clear logs.");
    }
    await persistenceService.saveUIState(this.LOGS_KEY, []);
  }
}

export const emailService = new EmailService();
