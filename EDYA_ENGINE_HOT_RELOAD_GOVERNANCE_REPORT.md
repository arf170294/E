# EDYA ENGINE: HOT RELOAD GOVERNANCE REPORT
**Compilation Status: ACCELERATED & CONTINUOUS**

This report outlines the structural integration and operational efficiency of the `OrchestratedHotReloadManager`, guaranteeing seamless preview updates without losing active application state during heavy code synthesis cycles.

---

## 1. Hot Reload Workflow Overview

```
 [Code Change Event] ──► [orchestratePreviewUpdate]
                                  │
                  ┌───────────────┴───────────────┐
                  ▼                               ▼
       [Incremental HMR Patch]           [Throttled Full Reload]
       (Keeps state & context)          (Debounced using 400ms delay)
```

---

## 2. Micro-Component Patching Engine

When code generation finishes, the `OrchestratedHotReloadManager` scans the updated codebase for surgical target locations:
1. **Incremental Update Detection:**
   - Compares component structural metadata (classes, IDs, state parameters).
   - If change fits specific component definitions, triggers a surgical update down into the iframe window using `hotReloadComponent()`.
   - **Result:** Direct layout swap without recreating the iframe node or destroying the active browser React Fiber state.
2. **Fallback Throttling:**
   - If changes alter major dependencies, structures, or main entry points, an incremental patch is marked invalid.
   - The manager queues a full reload through his throttled `refreshRegulator` (`400ms` debounce).
   - **Result:** Even if the code generator outputs dozens of micro-updates inside one second, they are merged into a single, high-fidelity hydration pass.

---

## 3. Orphan Iframe and State Recycling Lifecycle

To prevent silent memory leaks and duplicate mounting states (caused by multiple discarded iframes maintaining active, background timer intervals), we have implemented the following strict lifecycle protocols:
- **IFrame Swapping Boundary:**
  - Whenever a new preview is established, `hotReloadManager.bindIframe(newIframe, nextVersion)` registers the old iframe ID inside the `resourceManager` as *inactive*.
  - The previous iframe node is systematically cleaned, unmounted, and unlinked from memory.
  - Keeps only one singular active communication window registered on the communication bridge.
- **Unified Cache Eviction:**
  - Upon active tab switches or workspace unmount, we invoke `resourceManager.recycleSandboxSession()`, ensuring that all temporary iframe state variables are fully cleared from browser local caches.
