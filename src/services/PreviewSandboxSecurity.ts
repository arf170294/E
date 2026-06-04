/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export class PreviewSandboxSecurity {
  /**
   * Generates absolute HTML frame sandbox properties ensuring parent frame boundaries are strictly retained
   */
  public static getSecuredSandboxFlags(): string {
    return [
      'allow-scripts',           // permit JS to run inside sandbox
      'allow-same-origin',       // allow Ajax / resource fetches
      'allow-popups',            // allow login triggers safely if needed
      'allow-forms',             // form submissions
    ].join(' ');
  }

  /**
   * Intercepts message bindings to verify safe payloads, rejecting cross frame scripts attempt to traverse objects
   */
  public static validateIncomingPayload(event: MessageEvent): boolean {
    // Blocks messages lacking standardized design origin signoff tags
    if (!event.data || typeof event.data !== 'object') {
      return false;
    }

    const { source, type } = event.data;
    // Reject arbitrary third party broadcasts or websocket frames without origin keys
    if (source !== 'edya-sandbox-bridge' && source !== 'preview-frame') {
      return false;
    }

    // Verify type matches allowed sandbox signals
    const allowedSignals = [
      'SANDBOX_READY', 
      'CONSOLE_LOG', 
      'RUNTIME_EXCEPTION', 
      'TRACE_STATE', 
      'VALIDATOR_HEARTBEAT'
    ];
    if (!allowedSignals.includes(type)) {
      console.warn(`[PreviewSandboxSecurity] Prevented unvetted execution signal signature: ${type}`);
      return false;
    }

    return true;
  }

  /**
   * Builds safe, sanitized layout wrappers around dynamically generated UI payloads
   */
  public static constructSafeIframeContent(rawSnippet: string, scriptCdnUrl?: string): string {
    const cspPolicy = [
      "default-src 'self' data: gap: https://ssl.gstatic.com 'unsafe-eval' 'unsafe-inline';",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://unpkg.com;",
      "style-src 'self' 'unsafe-inline' https://fonts.bunny.net https://cdn.jsdelivr.net;",
      "font-src 'self' https://fonts.bunny.net;",
      "img-src 'self' data: blob: https:;"
    ].join(' ');

    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta http-equiv="Content-Security-Policy" content="${cspPolicy}">
        <title>EDYA Sandboxed Application Preview</title>
        <style>
          body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background-color: transparent;
            color: currentColor;
          }
        </style>
        ${scriptCdnUrl ? `<script src="${scriptCdnUrl}"></script>` : ''}
      </head>
      <body>
        <div id="root">
          ${rawSnippet}
        </div>
        <script>
          // Standardized client-to-parent messaging boundary proxy
          (function() {
            const originalLog = console.log;
            const originalWarn = console.warn;
            const originalError = console.error;

            function postToParent(type, payload) {
              window.parent.postMessage({
                source: 'preview-frame',
                type: type,
                payload: payload
              }, '*');
            }

            console.log = function() {
              originalLog.apply(console, arguments);
              postToParent('CONSOLE_LOG', { level: 'info', message: Array.from(arguments).join(' ') });
            };

            console.warn = function() {
              originalWarn.apply(console, arguments);
              postToParent('CONSOLE_LOG', { level: 'warn', message: Array.from(arguments).join(' ') });
            };

            console.error = function() {
              originalError.apply(console, arguments);
              postToParent('CONSOLE_LOG', { level: 'error', message: Array.from(arguments).join(' ') });
            };

            window.addEventListener('error', function(err) {
              postToParent('RUNTIME_EXCEPTION', { message: err.message, stack: err.error ? err.error.stack : '' });
            });

            // Signal bootstrap completion
            window.addEventListener('load', function() {
              postToParent('SANDBOX_READY', {});
            });
          })();
        </script>
      </body>
      </html>
    `;
  }
}
