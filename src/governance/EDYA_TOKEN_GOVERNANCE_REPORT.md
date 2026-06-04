# EDYA TOKEN GOVERNANCE REPORT
**Maintenance cost controls, Scheduled Windows, and Size-Aware Throttling**

---

### 1. The Token Leak Threat Vector
Autonomous background agents constantly scanning large workspace folders can quickly create silent, runaway API token usage and heavy billing costs. To counteract this, EDYA implements the **MaintenanceBudgetGovernor**.

```
    [Workspace Scan Attempt] ---> ( Throttling Gate ) ---> ( Size Evaluator ) ---> [Allow Task]
                                       |                       |
                                   Cooldown?                Limit Exceeded?
```

---

### 2. Guardrails & Consumption Windows
The governor strictly controls scans by applying three critical limit factors:

1. **Scheduled Windows**: Continuous real-time scanning is deactivated. Instead, audits are scheduled for low-frequency intervals (e.g., Weekly, Sunday at 02:00, or when explicitly requested by a human).
2. **Scan Batching**: All workspace-local diagnostic sweeps are queued and executed as part of a single batched operations cycle.
3. **Repository-Size Throttling**: The scanning depth adaptive-scales down proportional to the number of files in the workspace, preventing timeout or out-of-memory errors on massive codebases.

---

### 3. Consumption Limits
The default monthly cost budget for automated diagnostic sweeps is capped at **$15.00** per developer workspace. Cumulative tokens are recorded in the central persistence layer, and background runs are suspended if the threshold limit is reached.
