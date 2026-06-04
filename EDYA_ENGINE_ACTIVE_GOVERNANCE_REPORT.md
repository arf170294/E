# EDYA ENGINE: ACTIVE GOVERNANCE REPORT
**Operational Status: FULLY OPERATIONAL & MANDATED**

This report documents the architectural configuration and physical integration of active governance systems within the EDYA Core engine workspace. The platform has successfully transitioned from a passive-observer posture to an active, deterministic runtime guardian topology.

---

## 1. Unified Control Topology

Active governance is structured around a centralized coordinating pipeline. By encapsulating sandbox environments and event queues, no subsystem or agent can execute instructions outside approved channels.

```
       EDYA Orchestration Core / EdyaCore Component Lifecycle
                             │
       ┌─────────────────────┼─────────────────────┐
       ▼                     ▼                     ▼
 Sandbox Bridge       Stream Regulator       Hot Reload Mgr
(Security / CSP)      (Telemetry / Event)    (HMR Incremental)
```

## 2. Dynamic Component & Service Registration

The four central coordinating components are registered within the `EdyaCore` React mounting and unmounting cycles:

1. **SandboxCommunicationBridge (`src/services/SandboxCommunicationBridge.ts`)**
   - Bidirectional messaging validator capturing all incoming data from rendered preview iframes.
   - Restricts operations to a whitelist of 10 structural types.
2. **PreviewSandboxSecurity (`src/services/PreviewSandboxSecurity.ts`)**
   - Configures locked static sandbox permissions (`allow-scripts`, `allow-same-origin`, etc.).
   - Appends a strict Content-Security-Policy header blocking external script injections.
3. **ExecutionStreamRegulator (`src/services/ExecutionStreamRegulator.ts`)**
   - Employs dedicated throttling loops for high-frequency runtime events (Telemetry, UI Events, WebSockets, Refreshes).
4. **OrchestratedHotReloadManager (`src/services/OrchestratedHotReloadManager.ts`)**
   - Intercepts viewport code payloads to decide between incremental layout parsing and fully-debounced viewport remounting.

---

## 3. Lifecycle Binding Verification

The `useEffect` registration patterns within `/src/components/EdyaCore.tsx` and `/src/components/engine/PreviewRenderer.tsx` enforce the following strict rules:
- **Mount Phase Verification:**
  - Instantiates `SandboxCommunicationBridge` subscription channels.
  - Configures the secure log proxy in the preview frame `srcDoc` envelope.
  - Attaches active iframe elements directly to the hot reload registry.
- **Unload/Switch Phase Verification:**
  - Unloads and completely recycles previous sandboxed iframe contexts.
  - Clears remaining event loops to prevent lingering memory thread consumption.
  - Disposes inactive telemetry observers and subscriber lists.
