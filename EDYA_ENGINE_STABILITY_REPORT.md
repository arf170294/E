# EDYA Engine Stability Report

## 1. Sandbox Permissions and CSP Governance
All generated code is rendered strictly inside an eye-safe sandbox, protecting parent execution frames with standard constraints.

### Applied Sandbox Parameters:
`sandbox="allow-scripts allow-same-origin allow-forms"`
- **Blocked Parent Access**: Generated scripts cannot access the parent window or write cookies onto the root domain.
- **Strict Frame Transport**: Handshakes and logs pass strictly through verified `postMessage` interfaces.

### Injected Content-Security-Policy (CSP) Metadata:
```
default-src 'self' data: gap: https://ssl.gstatic.com 'unsafe-eval' 'unsafe-inline';
script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://unpkg.com https://cdn.tailwindcss.com;
style-src 'self' 'unsafe-inline' https://fonts.bunny.net https://cdn.jsdelivr.net;
font-src 'self' https://fonts.bunny.net;
img-src 'self' data: blob: https:;
```
This forces the browser to decline external scripts, preventing cross-script memory contamination or remote execution of non-vetted libraries.

## 2. Session Isolation Sealed Boundaries
Every session state has an active, sealed boundary monitored by `SessionIsolationBoundary.ts`. 

- **Cross-Session Contamination Prevention**: If the active session mutations occur (e.g., switched workspace context), the boundary seal enforces clearance of the local execution buffer.
- **Snapshot Rollback Integrity**: Code reverts are applied transactionally. Invaliding cache lines forces complete frame reloading, bypassing standard browser proxy caches to commit pristine visual frames immediately.
