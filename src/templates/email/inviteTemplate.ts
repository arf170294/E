export interface InviteTemplateVars {
  email: string;
  role: string;
  invitedBy: string;
  token: string;
  expiresInHours: number;
}

export class InviteTemplate {
  public static render(vars: InviteTemplateVars): { html: string; text: string } {
    const baseUrl = process.env.APP_URL || 'https://portal.edya.ai';
    const inviteUrl = `${baseUrl}/onboarding?token=${vars.token}`;
    const hours = vars.expiresInHours || 48;

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>EDYA Workspace Invitation</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0d0f14; font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', Roboto, sans-serif; -webkit-font-smoothing: antialiased;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #0d0f14; padding: 40px 10px;">
    <tr>
      <td align="center">
        <table width="100%" style="max-width: 580px; background-color: #12141c; border: 1px solid #1f242f; border-radius: 16px; overflow: hidden; border-collapse: separate; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);">
          <!-- HEADER -->
          <tr>
            <td style="padding: 32px 32px 24px 32px; border-bottom: 1px solid #1f242f; background-image: linear-gradient(135deg, #161a24 0%, #12141c 100%);">
              <span style="font-size: 22px; font-weight: 900; letter-spacing: 0.1em; color: #3b82f6; text-transform: uppercase;">EDYA</span>
              <span style="font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.15em; color: #64748b; margin-left: 12px; padding: 2px 8px; background-color: #1c202d; border-radius: 4px; border: 1px solid #282f42;">WORKSPACE PROVISIONING</span>
            </td>
          </tr>
          <!-- CONTENT -->
          <tr>
            <td style="padding: 32px; color: #cbd5e1; font-size: 14px; line-height: 1.6;">
              <p style="margin-top: 0; font-size: 15px; color: #f8fafc; font-weight: 500;">Hello Developer,</p>
              <p style="color: #94a3b8; margin-bottom: 24px;">
                You have been formally invited by <strong style="color: #f8fafc;">${vars.invitedBy}</strong> to register your developer identity and join the secure EDYA engineering workspace context.
              </p>

              <!-- INFO TABLE -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #181b26; border: 1px solid #242938; border-radius: 12px; margin-bottom: 24px;">
                <tr>
                  <td style="padding: 16px;">
                    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="font-size: 13px;">
                      <tr>
                        <td width="35%" style="color: #64748b; font-weight: 600; text-transform: uppercase; font-size: 10px; letter-spacing: 0.05em; padding-bottom: 8px;">Target User ID</td>
                        <td style="color: #f8fafc; font-weight: 500; padding-bottom: 8px;">${vars.email}</td>
                      </tr>
                      <tr>
                        <td style="color: #64748b; font-weight: 600; text-transform: uppercase; font-size: 10px; letter-spacing: 0.05em;">Assigned Role</td>
                        <td style="color: #f59e0b; font-family: monospace; font-weight: bold; font-size: 12px;">${vars.role.toUpperCase()}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <p style="color: #94a3b8; margin-bottom: 32px;">
                To complete your onboarding alignment, trigger the secure verification handshake below. This authorisation remains valid for <strong style="color: #f8fafc;">${hours} hours</strong> before automatic invalidation.
              </p>

              <!-- BUTTON -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="center">
                    <a href="${inviteUrl}" style="background-color: #3b82f6; color: #ffffff; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; display: inline-block; box-shadow: 0 4px 14px rgba(59, 130, 246, 0.35); border: 1px solid #2563eb;">
                      Complete Onboarding & Alignment
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- FOOTER -->
          <tr>
            <td style="padding: 24px 32px; background-color: #0b0d12; border-top: 1px solid #1f242f; text-align: centre; font-size: 10px; line-height: 1.5; color: #475569;">
              <p style="margin: 0 0 6px 0; font-weight: bold; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b;">EDYA CORE GOVERNANCE KERNEL</p>
              <p style="margin: 0; color: #475569;">This operational notification is strictly audited. Single-Sign-On and MFA tokens are bound to active network coordinates. Do not forward this access link.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

    const text = `
EDYA WORKSPACE PROVISIONING
===========================

Hello Developer,

You have been formally invited by ${vars.invitedBy} to register your developer identity and join the secure EDYA engineering workspace context.

Target User ID: ${vars.email}
Assigned Role: ${vars.role.toUpperCase()}
Expires In: ${hours} hours

To complete your onboarding alignment, navigate to the secure url below:
${inviteUrl}

---------------------------------------------------
EDYA CORE GOVERNANCE KERNEL
This operational notification is strictly audited. Single-Sign-On and MFA tokens are bound to active network coordinates. Do not forward this access link.
`;

    return { html, text };
  }
}
