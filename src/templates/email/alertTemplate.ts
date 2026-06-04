export interface AlertTemplateVars {
  title: string;
  source: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  timestamp: string;
  errorLog?: string;
  affectedNodes?: string[];
}

export class AlertTemplate {
  public static render(vars: AlertTemplateVars): { html: string; text: string } {
    const baseUrl = process.env.APP_URL || 'https://portal.edya.ai';
    const opsUrl = `${baseUrl}/operations`;
    
    const colors = {
      CRITICAL: { primary: '#ef4444', banner: '#1c1516', border: '#4c1d20', text: '#fca5a5' },
      WARNING: { primary: '#f59e0b', banner: '#1f1a12', border: '#45220a', text: '#fde68a' },
      INFO: { primary: '#3b82f6', banner: '#131722', border: '#1e293b', text: '#93c5fd' }
    };

    const config = colors[vars.severity] || colors.INFO;

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>EDYA Operational Alert: ${vars.severity}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0d0f14; font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', Roboto, sans-serif; -webkit-font-smoothing: antialiased;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #0d0f14; padding: 40px 10px;">
    <tr>
      <td align="center">
        <table width="100%" style="max-width: 580px; background-color: #12141c; border: 1px solid #1f242f; border-radius: 16px; overflow: hidden; border-collapse: separate; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);">
          <!-- HEADER WITH ALARM INDICATION -->
          <tr>
            <td style="padding: 32px; border-bottom: 1px solid #1f242f; background-color: ${config.banner};">
              <table width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <span style="font-size: 20px; font-weight: 900; letter-spacing: 0.1em; color: #3b82f6; text-transform: uppercase;">EDYA</span>
                    <span style="font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.15em; color: #64748b; margin-left: 12px;">OPERATIONAL INFRASTRUCTURE</span>
                  </td>
                  <td align="right">
                    <span style="background-color: ${config.primary}20; border: 1px solid ${config.primary}; color: ${config.primary}; font-family: monospace; font-size: 11px; font-weight: bold; padding: 4px 10px; border-radius: 6px; letter-spacing: 0.05em; text-transform: uppercase;">
                      ${vars.severity}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- CONTENT -->
          <tr>
            <td style="padding: 32px; color: #cbd5e1; font-size: 14px; line-height: 1.6;">
              <h3 style="margin-top: 0; font-size: 16px; color: #f8fafc; font-weight: 700; letter-spacing: -0.01em; margin-bottom: 16px;">
                ${vars.title}
              </h3>
              
              <p style="color: #94a3b8; margin-bottom: 24px;">
                An incident trigger was fired from the active operational monitor. Detailed node parameters are captured below:
              </p>

              <!-- METADATA CARD -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #171922; border: 1px solid #222533; border-radius: 12px; margin-bottom: 24px; font-family: monospace; font-size: 12px;">
                <tr>
                  <td style="padding: 16px;">
                    <div style="margin-bottom: 6px;"><span style="color: #64748b; width: 140px; display: inline-block;">System Source:</span> <span style="color: #cbd5e1;">${vars.source}</span></div>
                    <div style="margin-bottom: 6px;"><span style="color: #64748b; width: 140px; display: inline-block;">Timestamp:</span> <span style="color: #cbd5e1;">${vars.timestamp}</span></div>
                    ${vars.affectedNodes ? `<div><span style="color: #64748b; width: 140px; display: inline-block;">Affected Nodes:</span> <span style="color: #cbd5e1;">${vars.affectedNodes.join(', ')}</span></div>` : ''}
                  </td>
                </tr>
              </table>

              <!-- ERROR LOG TRACEBACK -->
              ${vars.errorLog ? `
              <div style="margin-bottom: 32px;">
                <span style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; display: block; margin-bottom: 8px;">Stack Diagnostics:</span>
                <pre style="margin: 0; background-color: #0d0f14; border: 1px solid #1f242f; border-radius: 8px; padding: 14px; font-family: monospace; font-size: 11px; color: #fca5a5; overflow-x: auto; white-space: pre-wrap; word-break: break-all; line-height: 1.5;">${vars.errorLog}</pre>
              </div>
              ` : ''}

              <!-- BUTTON -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="center">
                    <a href="${opsUrl}" style="background-color: #1c202d; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; display: inline-block; border: 1px solid #2e354a;">
                      Launch Supervisor Console
                    </a>
                  </td>
                </tr>
              </table>

            </td>
          </tr>
          <!-- FOOTER -->
          <tr>
            <td style="padding: 24px 32px; background-color: #0b0d12; border-top: 1px solid #1f242f; text-align: centre; font-size: 10px; line-height: 1.5; color: #475569;">
              <p style="margin: 0 0 6px 0; font-weight: bold; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b;">EDYA CORE GOVERNANCE MONITOR</p>
              <p style="margin: 0; color: #475569;">You are receiving this operational warning because of your administrative role subscription. Recipient rules can be adjusted under System Settings.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

    const text = `
EDYA OPERATIONAL ALERT [${vars.severity}]
========================================

Trigger Action: ${vars.title}
System Source: ${vars.source}
Captured At: ${vars.timestamp}
${vars.affectedNodes ? `Affected Nodes: ${vars.affectedNodes.join(', ')}` : ''}

---------------------------------------------------
${vars.errorLog ? `STACK DIAGNOSTICS:\n${vars.errorLog}\n` : ''}
---------------------------------------------------

To review detailed telemetry, launch supervisor console:
${opsUrl}

---------------------------------------------------
EDYA CORE GOVERNANCE MONITOR
You are receiving this operational warning because of your administrative role subscription. Recipient rules can be adjusted under System Settings.
`;

    return { html, text };
  }
}
