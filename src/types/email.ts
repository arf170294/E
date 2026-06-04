import { UserRole } from "./auth";

export type EmailProviderType = 'external' | 'aws' | 'sendgrid' | 'postmark' | 'mailgun' | 'resend' | 'custom_smtp';

export interface SMTPConfig {
  host: string;
  port: number;
  encryption: 'STARTTLS' | 'SSL' | 'none';
  authUser: string;
  authPass: string; // Secret key managed by secretManagementService
}

export interface SenderIdentities {
  admin: string;      // default: admin@edya.ai
  hello: string;      // default: hello@edya.ai
  project: string;    // default: project@edya.ai
  noreply: string;    // default: noreply@edya.ai
}

export interface EmailInfrastructureConfig {
  activeProvider: EmailProviderType;
  smtpSettings: Record<EmailProviderType, SMTPConfig>;
  senderIdentities: SenderIdentities;
  replyTo: string;
  retryPolicy: {
    maxRetries: number;
    backoffMs: number;
  };
  rateLimits: {
    emailsPerMinute: number;
    emailsPerHour: number;
  };
  isEnabled: boolean;
}

export type EmailTemplateType =
  | 'system_user_invite'
  | 'public_welcome'
  | 'project_invite'
  | 'password_reset'
  | 'mfa_enrollment'
  | 'approval_request'
  | 'build_status'
  | 'deployment_notification';

export interface EmailTemplate {
  type: EmailTemplateType;
  name: string;
  subject: string;
  html: string;
  plaintext: string;
}

export interface EmailQueueItem {
  id: string;
  to: string;
  from: string;
  subject: string;
  templateType: EmailTemplateType;
  variables: Record<string, any>;
  status: 'pending' | 'sending' | 'sent' | 'failed' | 'cancelled';
  attempts: number;
  maxAttempts: number;
  createdAt: number;
  processedAt?: number;
  errorMessage?: string;
  checksum?: string;
}

export interface EmailDeliveryLog {
  id: string;
  timestamp: number;
  to: string;
  from: string;
  subject: string;
  templateType: EmailTemplateType;
  status: 'success' | 'failed';
  provider: EmailProviderType;
  errorMessage?: string;
  latencyMs: number;
  metadata?: Record<string, any>;
}
