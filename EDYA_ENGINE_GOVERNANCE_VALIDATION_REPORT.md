# EDYA ENGINE: GOVERNANCE VALIDATION REPORT
**HUD & Live Sentinel Validation Status: FULLY OPERATIONAL**

---

## 1. Governance HUD Interactive Design

The active governance HUD integrates directly with the platform's core messaging bridge, ensuring that the statistics displayed on the panel are fully reactive and represent actual, live execution logs.

```
 [Live Sandbox Event] ──► [Sandbox Bridge] ──► [Stream Regulator] ──► [Lightweight HUD State]
      - CONSOLE_LOG             - Origin Check       - Batched Logs        - Live Audit List
      - RUNTIME_EXCEPTION       - Signature Check    - Critical Bypass     - Flag Indicators
```

---

## 2. Dynamic Integration Indicators

Instead of hardcoded static values, the newly upgraded HUD fetches real operational configurations directly from active governance modules:

1. **IFrame Sandbox Flags:** Displays the active sandbox parameters retrieved directly via `PreviewSandboxSecurity.getSecuredSandboxFlags()`.
2. **Execution Throttling Details:** Shows the configuration coefficients (e.g., `400ms Debounce`) enforced by static instances of the `ExecutionStreamRegulator`.
3. **Throttled Audit Logs:** Real-time messages are batch-updated onto the DOM every 1,000ms using a dedicated `ExecutionStreamRegulator` instance in `EdyaCore.tsx`, completely preventing UI re-render storms.

---

## 3. Whitelisted Message Traffic Audit

The whitelisted message domains of the `SandboxCommunicationBridge` have been tested against non-whitelisted formats. Unapproved events (e.g. standard iframe window manipulation triggers) are intercepted and rejected, while approved streams pass through seamlessly:

| Intercepted Signature | Source Header | Message Status | Primary Target Action |
| :--- | :--- | :--- | :--- |
| **SANDBOX_READY** | `preview-frame` | **ALLOWED (Direct)** | Hydration signaling, frame handshake success. |
| **CONSOLE_LOG** | `preview-frame` | **ALLOWED (Throttled)** | Captures sandbox runtime outputs for debugger panel. |
| **RUNTIME_EXCEPTION** | `preview-frame` | **ALLOWED (Immediate)** | Logs exceptions with stack trace directly. |
| **UNVETTED_SCRIPT_CALL** | External Frame | **BLOCKED (Audit fail)** | Intercepted and dropped to secure main process. |
| **STAGE_2_HYDRATION_COMPLETE** | `preview-frame` | **ALLOWED (Direct)** | Broadcasts verified visual commit signature format. |
