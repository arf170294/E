import { mailService } from './mailService';
import { InviteTemplate } from '../../templates/email/inviteTemplate';

export interface InviteDetails {
  email: string;
  role: string;
  invitedBy: string;
  token: string;
  expiresInHours?: number;
}

export class InviteMailer {
  /**
   * Generates a signable/verifiable signature-like base64/hex invitation URL
   * pointing to the app's onboarding panel
   */
  public static generateInviteUrl(token: string): string {
    // Dynamic host discovery falling back to active workspace staging
    const baseUrl = process.env.APP_URL || 'https://portal.edya.ai';
    return `${baseUrl}/onboarding?token=${token}`;
  }

  /**
   * Delivers workspace invitations to newly provisioned users
   */
  public async sendWorkspaceInvitation(details: InviteDetails): Promise<{ success: boolean; error?: string }> {
    const hours = details.expiresInHours || 48;
    
    // Safety protection against placeholder render issues
    if (!details.email || !details.token) {
      return { success: false, error: 'RENDER_VALIDATION_ERROR: Target recipient user credentials unresolved.' };
    }

    try {
      const { html, text } = InviteTemplate.render({
        email: details.email,
        role: details.role,
        invitedBy: details.invitedBy,
        token: details.token,
        expiresInHours: hours
      });

      const res = await mailService.sendEmail({
        to: details.email,
        subject: `[EDYA] System Workspace Invitation - Active Enrollment Required`,
        html,
        text,
        priority: 'normal'
      });

      return { success: res.success, error: res.error };
    } catch (error: any) {
      console.error('[InviteMailer Trace Check Debug Fail]:', error);
      return { success: false, error: `RENDER_FAILURE_EXCEPTION: ${error.message || error}` };
    }
  }
}

export const inviteMailer = new InviteMailer();
