import nodemailer from 'nodemailer';

export interface MailProviderOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  from: string;
  priority?: 'high' | 'normal' | 'low';
  headers?: Record<string, string>;
}

export interface MailProviderResult {
  success: boolean;
  messageId?: string;
  error?: string;
  isHardBounce?: boolean; // Identifies if address was rejected (e.g. invalid domain, bad email)
  isTimeout?: boolean;    // Identifies network or SMTP timeout
}

export interface IMailProvider {
  name: string;
  send(options: MailProviderOptions): Promise<MailProviderResult>;
}

/**
 * HELPER: Simple regex to pre-validate standard email address blocks.
 * Prevents invalid inputs reaching external/SMTP servers.
 */
export function isValidEmail(email: string): boolean {
  const EMAIL_REGEX = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
  return EMAIL_REGEX.test(email.trim());
}

/**
 * HELPER: Checks standard error signatures to classify Hard vs Soft bounces.
 */
export function classifySmtpError(err: any): { isHardBounce: boolean; isTimeout: boolean } {
  const errMsg = String(err.message || err).toLowerCase();
  const errCode = String(err.code || '').toUpperCase();

  const isTimeout = 
    errCode === 'ETIMEOUT' || 
    errCode === 'ECONNRESET' || 
    errCode === 'ECONNREFUSED' || 
    errMsg.includes('timeout') || 
    errMsg.includes('connection timed out');

  // Hard bounce signatures (e.g., recipient invalid, address rejected, 550, 551, 553, 511)
  const isHardBounce = 
    errCode === 'EENVELOPE' || 
    errMsg.includes('recipient rejected') || 
    errMsg.includes('invalid address') || 
    errMsg.includes('mailbox unavailable') || 
    errMsg.includes('does not exist') || 
    errMsg.includes('550') || 
    errMsg.includes('553') || 
    errMsg.includes('user not found') || 
    errMsg.includes('no such user') || 
    errMsg.includes('5.1.1');

  return { isHardBounce, isTimeout };
}

/**
 * NodemailerMailProvider (Active External Workspace SMTP Implementation)
 */
export class NodemailerMailProvider implements IMailProvider {
  public name = 'Nodemailer SMTP';
  private transporter: nodemailer.Transporter | null = null;

  constructor(private config: {
    host: string;
    port: number;
    user: string;
    pass: string;
    secure: boolean;
  }) {}

  private getTransporter(): nodemailer.Transporter {
    if (this.transporter) return this.transporter;

    this.transporter = nodemailer.createTransport({
      host: this.config.host,
      port: this.config.port,
      secure: this.config.secure,
      auth: {
        user: this.config.user,
        pass: this.config.pass,
      },
      connectionTimeout: 8000, 
      greetingTimeout: 5000,
      socketTimeout: 10000,
    });

    return this.transporter;
  }

  public async send(options: MailProviderOptions): Promise<MailProviderResult> {
    try {
      const transporter = this.getTransporter();
      
      const mergedHeaders: Record<string, string> = { ...(options.headers || {}) };
      if (options.priority === 'high') {
        mergedHeaders['X-Priority'] = '1';
        mergedHeaders['X-MSMail-Priority'] = 'High';
        mergedHeaders['Importance'] = 'high';
      }

      const info = await transporter.sendMail({
        from: options.from,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text || options.html.replace(/<[^>]*>/g, ' '),
        headers: mergedHeaders,
      });

      return {
        success: true,
        messageId: info.messageId,
      };
    } catch (err: any) {
      const { isHardBounce, isTimeout } = classifySmtpError(err);
      return {
        success: false,
        error: err.message || 'Unknown SMTP execution error',
        isHardBounce,
        isTimeout,
      };
    }
  }
}

/**
 * Future AWS SES Provider Stub
 */
export class AWSSESMailProvider implements IMailProvider {
  public name = 'AWS SES';
  constructor(private sesConfig: { region?: string; accessKeyId?: string; secretAccessKey?: string }) {}

  public async send(options: MailProviderOptions): Promise<MailProviderResult> {
    if (!this.sesConfig.accessKeyId || !this.sesConfig.secretAccessKey) {
      return {
        success: false,
        error: 'AWS_SES_CREDENTIALS_MISSING: Access Key ID or Secret Access Key is unresolved in the environment block.',
        isHardBounce: false
      };
    }
    
    console.log(`[AWS SES Provider Stub] Simulated send to ${options.to}`);
    return {
      success: true,
      messageId: `ses-msg-${Math.random().toString(36).substring(2, 12)}`,
    };
  }
}

/**
 * Future Resend Provider Stub
 */
export class ResendMailProvider implements IMailProvider {
  public name = 'Resend API';
  constructor(private apiKey: string) {}

  public async send(options: MailProviderOptions): Promise<MailProviderResult> {
    if (!this.apiKey) {
      return {
        success: false,
        error: 'RESEND_API_KEY_MISSING: Provider token is missing.',
        isHardBounce: false
      };
    }

    console.log(`[Resend Provider Stub] Simulated API call to ${options.to}`);
    return {
      success: true,
      messageId: `re-msg-${Math.random().toString(36).substring(2, 12)}`,
    };
  }
}

/**
 * Future Postmark Provider Stub
 */
export class PostmarkMailProvider implements IMailProvider {
  public name = 'Postmark API';
  constructor(private serverToken: string) {}

  public async send(options: MailProviderOptions): Promise<MailProviderResult> {
    if (!this.serverToken) {
      return {
        success: false,
        error: 'POSTMARK_TOKEN_MISSING: Server key missing.',
        isHardBounce: false
      };
    }

    console.log(`[Postmark Provider Stub] Simulated API call to ${options.to}`);
    return {
      success: true,
      messageId: `pm-msg-${Math.random().toString(36).substring(2, 12)}`,
    };
  }
}

/**
 * Future SendGrid Provider Stub
 */
export class SendGridMailProvider implements IMailProvider {
  public name = 'SendGrid API';
  constructor(private apiKey: string) {}

  public async send(options: MailProviderOptions): Promise<MailProviderResult> {
    if (!this.apiKey) {
      return {
        success: false,
        error: 'SENDGRID_API_KEY_MISSING: Auth key missing.',
        isHardBounce: false
      };
    }

    console.log(`[SendGrid Provider Stub] Simulated API call to ${options.to}`);
    return {
      success: true,
      messageId: `sg-msg-${Math.random().toString(36).substring(2, 12)}`,
    };
  }
}
