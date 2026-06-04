# EDYA PROTECTED ARCHITECTURE REPORT
**Protected Architecture Zones and Code Shielding Governance**

---

### 1. Architectural Shielding Principles
To protect core structural units of the EDYA platform while allowing public users to freely maintain, clean up, and optimization their own builds, the system creates strict **Protected Architecture Zones**.

```
+-----------------------------------------------------------+
|               INFRASTRUCTURE / ADMIN ONLY                 |
|  - EdyaCore.tsx              - Event Bus / Postgres       |
|  - Visibility Governance     - Orchestration Lifecycle     |
+-----------------------------------------------------------+
                              | (Immutable Boundaries)
                              v
+-----------------------------------------------------------+
|              USER-LOCAL SAFE CLEANUP ZONES                |
|  - Unused Imports & Dead UI  - Local Styles/Helper Pruning|
|  - Sandbox Preview Caches    - Stale Build Artifacts       |
+-----------------------------------------------------------+
```

---

### 2. Shielded Module Inventory & Path Rules
The following files and folders represent vital systems of record which are shielded from automated or unauthorized editing:

| Protected Module | Path Pattern | Shielding Rule |
| :--- | :--- | :--- |
| **Root Orchestrator** | `src/App.tsx` | Partial. Core visual layout only. Orchestration logic shielded. |
| **Visibility Guard Engine** | `src/runtime/model-routing/visibilityGovernance.tsx` | Strict Shield. Blocked for public users. Only manual edits. |
| **Distributed Communication** | `server/backend/DistributedEventBus.ts` | Strict Shield. No automated refactoring. |
| **Persistence Systems** | `server/backend/PostgresPersistence.ts` | Strict Shield. Database structure immutable. |
| **Workforce Orchestrator** | `src/runtime/orchestration/` | Strict Shield. High Risk classification. |

---

### 3. @edya No-Touch Comment Parsing System
Development teams can tag custom files or specific code blocks with annotations to declare absolute immunity from maintenance sweeps:

* `// @edya-protected-runtime`: Prevents any performance optimization refactoring.
* `// @edya-no-autocleanup`: Shield files from temporary file pruners.
* `// @edya-critical-lifecycle`: Guard vital state hooks from rendering refactoring.
* `// @edya-protected-governance`: Enforces admin-only visibility and editing control.

If the pruner engine encounters any of these strings, it immediately bypasses the target file and issues a log noting that the shielding rules were successfully enforced.
