import { mailService } from './mailService';

export interface GovernanceNotification {
  action: string;
  triggeredBy: string;
  projectName: string;
  details: string;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'REVOKED';
}

export class NotificationMailer {
  /**
   * Distributes workflow policy approvals and governance compliance updates
   */
  async sendGovernanceUpdate(recipient: string, notification: GovernanceNotification): Promise<{ success: boolean; error?: string }> {
    const statusColorMap = {
      PENDING_APPROVAL: '#ecc94b', // Yellow
      APPROVED: '#38a169',        // Green
      REJECTED: '#e53e3e',        // Red
      REVOKED: '#e53e3e'          // Red
    };

    const statusTextMap = {
      PENDING_APPROVAL: 'AWAITING APPROVAL',
      APPROVED: 'VERIFIED & APPROVED',
      REJECTED: 'REJECTED/BLOCKED',
      REVOKED: 'REVOKED/INVALIDATED'
    };

    const statusColor = statusColorMap[notification.status] || '#3182ce';
    const statusText = statusTextMap[notification.status] || notification.status;

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Governance Action Report</title>
</head>
<body style="margin: 0; padding: 0; background-color: #07090e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <div style="max-width: 580px; margin: 30px auto; padding: 32px; background-color: #0f1115; border: 1px solid #222630; border-radius: 16px; color: #e9ecef;">
    
    <!-- BRAND HEADER & GOVERNANCE COMPLIANCE BANNER -->
    <div style="border-bottom: 1px solid #222630; padding-bottom: 20px; margin-bottom: 24px;">
      <span style="font-size: 20px; font-weight: 900; letter-spacing: 0.08em; color: #3182ce;">EDYA</span>
      <span style="font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.15em; color: #718096; margin-left: 10px; padding: 2px 6px; background-color: #1a1d26; border-radius: 4px;">GOVERNANCE COMPLIANCE</span>
    </div>

    <!-- MAIN BODY -->
    <p style="font-size: 14px; line-height: 1.6; color: #a0aec0; margin-top: 0;">
      Governance Monitor Event,
    </p>
    <p style="font-size: 14px; line-height: 1.6; color: #e9ecef;">
      The active policy engine recorded a governance validation modification for your linked workspace project <strong style="color: #ffffff;">${notification.projectName}</strong>.
    </p>

    <!-- STATUS CARD -->
    <div style="background-color: #161920; border: 1px solid #2d323e; border-radius: 12px; padding: 20px; margin: 24px 0; font-size: 13px; line-height: 1.6; color: #cbd5e0;">
      <div style="margin-bottom: 8px;"><span style="color: #718096; width: 140px; display: inline-block; font-weight: 600; text-transform: uppercase; font-size: 10px;">Action Triggered:</span> <strong>${notification.action}</strong></div>
      <div style="margin-bottom: 8px;"><span style="color: #718096; width: 140px; display: inline-block; font-weight: 600; text-transform: uppercase; font-size: 10px;">Triggering Instance:</span> ${notification.triggeredBy}</div>
      <div style="margin-bottom: 8px;"><span style="color: #718096; width: 140px; display: inline-block; font-weight: 600; text-transform: uppercase; font-size: 10px;">Compliance status:</span> <span style="font-family: monospace; color: ${statusColor}; font-weight: 900;">${statusText}</span></div>
      <div style="border-top: 1px solid #222630; margin-top: 12px; padding-top: 12px; color: #cbd5e0; line-height: 1.5; font-size: 12px;">
         <span style="color: #718096; font-size: 10px; font-weight: 600; text-transform: uppercase; display: block; margin-bottom: 4px;">Operational Details:</span>
         ${notification.details}
      </div>
    </div>

    <!-- ACTION BUTTON FOR PENDING OR GENERAL VIEWS -->
    <div style="text-align: centre; margin: 32px 0 20px 0;">
      <a href="${process.env.APP_URL || 'https://portal.edya.ai'}/governance" style="background-color: #3182ce; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; display: inline-block; box-shadow: 0 4px 12px rgba(49, 130, 206, 0.20);">
        Open Governance Board
      </a>
    </div>

    <!-- FOOTER STATEMENT -->
    <p style="font-size: 10px; line-height: 1.5; color: #4a5568; margin-top: 24px; border-top: 1px solid #1a1d26; padding-top: 16px;">
      This email summarizes internal workspace policy changes. Settings matching audit thresholds can be tailored within the System tab.
    </p>

  </div>
</body>
</html>
    `;

    const text = `
EDYA GOVERNANCE COMPLIANCE EVENT
================================

Workspace Project: ${notification.projectName}
Action Triggered: ${notification.action}
Triggered By: ${notification.triggeredBy}
Compliance Status: ${statusText}

Details:
${notification.details}

Launch Governance Dashboard:
${process.env.APP_URL || 'https://portal.edya.ai'}/governance

---------------------------------------------------
EDYA COSTEWARD MONITOR
This automated notification summarizes policy developments matching your operational settings.
`;

    const res = await mailService.sendEmail({
      to: recipient,
      subject: `[GOVERNANCE] ${statusText}: ${notification.projectName} - ${notification.action}`,
      html,
      text,
      priority: notification.status === 'PENDING_APPROVAL' ? 'high' : 'normal'
    });

    return { success: res.success, error: res.error };
  }
}

export const notificationMailer = new NotificationMailer();
