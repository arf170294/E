# EDYA MODEL TRUST TIERS REPORT
**SPDX-License-Identifier: Apache-2.0**

## 1. Executive Summary
This report defines the structural authorization boundaries of the model trust tiers implemented in the **EDYA Self-Hosted Agent Execution Governor**. Since autonomous modifications introduce risk to critical core systems, EDYA enforces a strict validation pipeline whereby higher-risk actions are isolated under discrete model clearances and always require manual human intervention.

---

## 2. Model Trust Matrix

EDYA organizes active open-source and API-driven language models into three distinct **Trust Tiers**, each corresponding to a specific operational perimeter:

```
+-------------------------------------------------------------------------+
|                              HIGH TRUST                                 |
| Clearance: Orchestration analysis, repair planning, recovery proposals |
| Models: claude-3-5-sonnet, claude-3-5-sonnet                               |
+-------------------------------------------------------------------------+
                                    |
                                    v
+-------------------------------------------------------------------------+
|                             MEDIUM TRUST                                |
| Clearance: Workspace optimization, dependency checks, diagnostics       |
| Models: Qwen2.5-Coder-7B, DeepSeek-Coder-6.7B, Llama-3-8B               |
+-------------------------------------------------------------------------+
                                    |
                                    v
+-------------------------------------------------------------------------+
|                              LOW TRUST                                  |
| Clearance: Code cleanliness, comments, hygiene recommendations         |
| Models: Phi-3-Medium, Gemma-2-9B                                        |
+-------------------------------------------------------------------------+
```

### Trust Tier Definitions & Clearances

| Trust Tier | Active Models Allocated | Authorized Operations | Execution Autonomy |
| :--- | :--- | :--- | :--- |
| **LOW TRUST** | `Phi-3-Medium`, `Gemma-2-9B` | Cleanup suggestion triggers, low-risk syntax diagnostics, workspace hygiene recommendations. | Fully autonomous analysis. No system mutation clearance. |
| **MEDIUM TRUST** | `Qwen2.5-Coder-7B`, `DeepSeek-Coder-6.7B`, `Llama-3-8B` | Workspace optimization proposals, dependency analysis, local runtime repair plans, build diagnostics. | Semi-autonomous generation. Changes subject to AST pre-compilation. |
| **HIGH TRUST** | `claude-3-5-sonnet`, `claude-3-5-sonnet` | Complex orchestration analysis, cross-system repair planning, multi-module execution recovery. | Human override gating is strictly required for execution. |

---

## 3. Human-in-the-Loop Override Policy

To satisfy privacy, cost control, and security boundaries, **no model is permitted** to autonomously apply changes to core runtime operations without a manual human signature. 

### Isolated Protected Perimeters
The following domains are hard-locked and trigger mandatory **HUMAN OVERRIDE** validation whenever touched:
1. **Protected Runtime Systems**: Absolute restriction on any structural edits to the core container environment.
2. **Orchestration Governance Rules**: No changes are allowed to the rules mapped inside `EDYA_CONSTITUTION.md` or `src/governance/`.
3. **Session & Process Isolation**: All WebSocket connection parameters and container thread bindings are strictly off-limits.
4. **Infrastructure Topology**: Changes linking external services or modifying ports (hardcoded to `3000`) are insulated from model autonomy.

## 4. Verification & Audit Logs
Every attempt by a medium or high-trust model to execute actions is parsed through the `ModelTrustGovernor` class. If an unauthorized operation is detected, access is immediately revoked, and a telemetry warning is logged to the active dashboard under **Subsystem Clearance Output**.
