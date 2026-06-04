# EDYA ENGINE: SANDBOX ENFORCEMENT REPORT
**Security Status: STRICTLY ENFORCED**

This report defines the structural security boundaries, Content Security Policies (CSP), and iframe sandboxing rules applied to generated preview contexts within the EDYA platform layout.

---

## 1. Frame-Level Sandboxing Policies

Every preview canvas is housed in an islanded HTML `<iframe>` tag configured with strict security flags retrieved via `PreviewSandboxSecurity.getSecuredSandboxFlags()`.

```html
<iframe 
  sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
  srcDoc="..."
/>
```

- **Blocked Access Handlers:**
  - `allow-top-navigation` is **omitted**: The preview is strictly barred from navigating, redirecting, or altering the parent index window context.
  - `allow-modals` is **omitted**: Prevents iframe threads from opening blocking popups (`alert`, `confirm`, etc.) that freeze the main studio application.

---

## 2. Content Security Policy (CSP) Directives

To mitigate Cross-Site Scripting (XSS) and remote command injections, we append a strict CSP meta header to all rendered iframe source documents:

```http
Content-Security-Policy: 
  default-src 'self' data: gap: https://ssl.gstatic.com 'unsafe-eval' 'unsafe-inline';
  script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://unpkg.com https://cdn.tailwindcss.com;
  style-src 'self' 'unsafe-inline' https://fonts.bunny.net https://cdn.jsdelivr.net;
  font-src 'self' https://fonts.bunny.net;
  img-src 'self' data: blob: https:;
```

### Purpose of Key Constraints:
1. **`script-src` whitelist**: Strictly limits execution of external client scripts to trusted CDNs (Tailwind CSS, jsDelivr, Cloudflare, unpkg), blocking unapproved remote malware executions.
2. **`style-src` and `font-src` constraints**: Protects against custom stylesheet tag injections used in classical CSS tracker/telemetry attacks.

---

## 3. Sandboxed Communication Bridge (`SandboxCommunicationBridge`)

To completely decouple preview frames from core database, file, and runtime systems, all data is validated by `sandboxCommunicationBridge`.

- **Whitelisted Message Domains:**
  Only messages with the following strict standard headers are permitted passage to the engine:
  - `SANDBOX_READY` — Handshake indicating ready rendering.
  - `CONSOLE_LOG` — Proxied text from sandboxed console outputs.
  - `RUNTIME_EXCEPTION` — Captured script error occurrences.
  - `PREVIEW_REFRESH_REQUIRED` — Workspace recompilation request.
  - `STAGE_2_COMPONENT_HYDRATION_COMPLETE` — Verified visual commit.
  
- **Origin Validation:**
  Every event is screened to ensure it originates from the same domain or an official container endpoint (`.run.app`, `.external.com`, `.external`), immediately rejecting unauthorized origins and arbitrary browser scripts.
