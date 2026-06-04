import { mailService } from './mailService';
import { ResetTemplate } from '../../templates/email/resetTemplate';
import { VerificationTemplate } from '../../templates/email/verificationTemplate';

export class AuthMailer {
  /**
   * Sends a password reset challenge to users
   */
  async sendPasswordReset(options: {
    email: string;
    resetToken: string;
    expiresInMinutes?: number;
  }): Promise<{ success: boolean; error?: string }> {
    const mins = options.expiresInMinutes || 30;

    if (!options.email || !options.resetToken) {
      return { success: false, error: 'RENDER_VALIDATION_ERROR: Target recipient or security token unresolved.' };
    }

    try {
      const { html, text } = ResetTemplate.render({
        email: options.email,
        resetToken: options.resetToken,
        expiresInMinutes: mins
      });

      const res = await mailService.sendEmail({
        to: options.email,
        subject: `[EDYA] Security Notice - Password Update Request`,
        html,
        text,
        priority: 'high'
      });

      return { success: res.success, error: res.error };
    } catch (error: any) {
      console.error('[AuthMailer Reset Template Debug Fail]:', error);
      return { success: false, error: `RENDER_FAILURE_EXCEPTION: ${error.message || error}` };
    }
  }

  /**
   * Sends a profile verification transactional code (MFA/Validation)
   */
  async sendEmailVerification(options: {
    email: string;
    token: string;
  }): Promise<{ success: boolean; error?: string }> {
    if (!options.email || !options.token) {
      return { success: false, error: 'RENDER_VALIDATION_ERROR: Target verification fields unresolved.' };
    }

    try {
      const { html, text } = VerificationTemplate.render({
        email: options.email,
        token: options.token
      });

      const res = await mailService.sendEmail({
        to: options.email,
        subject: `[EDYA] Verification Challenge - Secure Token: ${options.token}`,
        html,
        text,
        priority: 'high'
      });

      return { success: res.success, error: res.error };
    } catch (error: any) {
      console.error('[AuthMailer Verification Template Debug Fail]:', error);
      return { success: false, error: `RENDER_FAILURE_EXCEPTION: ${error.message || error}` };
    }
  }
}

export const authMailer = new AuthMailer();
