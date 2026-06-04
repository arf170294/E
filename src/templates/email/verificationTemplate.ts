export interface VerificationTemplateVars {
  email: string;
  token: string;
}

export class VerificationTemplate {
  public static render(vars: VerificationTemplateVars): { html: string; text: string } {
    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>EDYA Email Verification Challenge</title>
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
              <span style="font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.15em; color: #64748b; margin-left: 12px; padding: 2px 8px; background-color: #1c202d; border-radius: 4px; border: 1px solid #282f42;">IDENTITY CHALLENGE</span>
            </td>
          </tr>
          <!-- CONTENT -->
          <tr>
            <td style="padding: 32px; color: #cbd5e1; font-size: 14px; line-height: 1.6;">
              <p style="margin-top: 0; font-size: 15px; color: #f8fafc; font-weight: 500;">Hello Developer,</p>
              <p style="color: #94a3b8; margin-bottom: 24px;">
                Please submit the following alphanumeric verification token in the active portal prompt to confirm ownership of <strong style="color: #f8fafc;">${vars.email}</strong>.
              </p>

              <!-- TOKEN DISPLAY CARD -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin: 32px 0;">
                <tr>
                  <td align="center">
                    <div style="display: inline-block; background-color: #171922; border: 1px solid #242938; border-radius: 12px; font-family: monospace; font-size: 36px; font-weight: 800; letter-spacing: 0.25em; color: #3b82f6; padding: 18px 44px; box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.6);">
                      ${vars.token}
                    </div>
                  </td>
                </tr>
              </table>

              <p style="color: #64748b; font-size: 12px; margin-bottom: 0;">
                This secure challenge is valid for exactly <strong>15 minutes</strong> and represents your active session signature. If you did not trigger this request, please change your security password immediately.
              </p>
            </td>
          </tr>
          <!-- FOOTER -->
          <tr>
            <td style="padding: 24px 32px; background-color: #0b0d12; border-top: 1px solid #1f242f; text-align: centre; font-size: 10px; line-height: 1.5; color: #475569;">
              <p style="margin: 0 0 6px 0; font-weight: bold; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b;">EDYA CORE IDENTITY ASSURANCE</p>
              <p style="margin: 0; color: #475569;">This message is generated programmatically. EDYA operations never solicit security codes under any external workflows.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

    const text = `
EDYA IDENTITY CHALLENGE
=======================

Hello Developer,

Please submit the following alphanumeric verification token in the active portal prompt to confirm ownership of:
${vars.email}

VERIFICATION TOKEN:
${vars.token}

This secure challenge is valid for exactly 15 minutes and represents your active session signature. If you did not trigger this request, please change your security password immediately.

---------------------------------------------------
EDYA CORE IDENTITY ASSURANCE
This message is generated programmatically. EDYA operations never solicit security codes under any external workflows.
`;

    return { html, text };
  }
}
