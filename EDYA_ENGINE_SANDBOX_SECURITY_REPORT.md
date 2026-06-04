# EDYA Engine Sandbox Security Report

## 1. Dynamic Preview Sandboxing
All live previews generated within the EDYA App workspace are secured with strict sandbox parameters and restrictive permissions.

- **Secured Sandbox Flags**: Previews use only `sandbox="allow-scripts allow-same-origin allow-forms allow-popups"`.
- **Blocked Parent Access**: Previews cannot traverse frames to modify upper parent cookies or hijack engine contexts.

## 2. Injected Content-Security-Policy (CSP) Boundaries
- Prevents loading of script attachments outside whitelist parameters.
- Disables direct parent window messaging except through explicit whitelisted `postMessage` event channels. Just-in-time security audits reject un-vetted DOM injections immediately.
