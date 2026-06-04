import { mailService } from './mailService';
import { AlertTemplate, AlertTemplateVars } from '../../templates/email/alertTemplate';

export interface OperationalAlert {
  title: string;
  source: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  timestamp: string;
  errorLog?: string;
  affectedNodes?: string[];
}

export class AlertMailer {
  /**
   * Distributes critical notifications to administrators regarding operational anomalies
   */
  public async sendAlert(recipient: string, alert: OperationalAlert): Promise<{ success: boolean; error?: string }> {
    // Only dispatch emails for WARNING or CRITICAL server exceptions
    if (alert.severity === 'INFO') {
      console.log(`[AlertMailer] Suppressing low-severity operational alert email (INFO) for ${recipient}`);
      return { success: true };
    }

    if (!recipient || !alert.title || !alert.source || !alert.severity) {
      return { success: false, error: 'RENDER_VALIDATION_ERROR: Target alert recipient or incident properties unresolved.' };
    }

    try {
      const { html, text } = AlertTemplate.render({
        title: alert.title,
        source: alert.source,
        severity: alert.severity,
        timestamp: alert.timestamp || new Date().toISOString(),
        errorLog: alert.errorLog,
        affectedNodes: alert.affectedNodes
      });

      const res = await mailService.sendEmail({
        to: recipient,
        subject: `[ALERT] ${alert.severity}: ${alert.title}`,
        html,
        text,
        priority: alert.severity === 'CRITICAL' ? 'high' : 'normal'
      });

      return { success: res.success, error: res.error };
    } catch (error: any) {
      console.error('[AlertMailer Template Debug Fail]:', error);
      return { success: false, error: `RENDER_FAILURE_EXCEPTION: ${error.message || error}` };
    }
  }
}

export const alertMailer = new AlertMailer();
