# EDYA AUTONOMOUS GOVERNANCE REPORT
## Human Approval & Multi-Tier Autonomy Controls

### 1. Executive Summary
This report defines the governance controls engineered to supervise and restrict autonomous multi-agent code compilation of the EDYA Platform. By introducing human-in-the-loop validation barriers and deterministic authority limits, the platform prevents unsanctioned modifications to production systems.

```
                  +-----------------------------------+
                  |   Goal Objective Input (User)     |
                  +-----------------+-----------------+
                                    |
                                    v
                  +-----------------+-----------------+
                  |      Governance Gatekeeper        | <--- Mode Bounds Matcher
                  +-----------------+-----------------+
                                    |
                  +-----------------v-----------------+
                  |   HumanApprovalOrchestrator Gate  | <--- Triggers for High Risk
                  +-----------------+-----------------+
                                    |
                        [ Approved / Authorized ]
                                    |
                                    v
                  +-----------------+-----------------+
                  |     Enclave Task Execution        |
                  +-----------------------------------+
```

### 2. The HumanApprovalOrchestrator Specification
To protect mission-critical operations, the `HumanApprovalOrchestrator` maintains exclusive interception of execution loops that involve:
- **Deployments:** Scale-ups or scale-downs of orchestration containers.
- **Infrastructure:** Structural modifications to Cloud Run parameters.
- **Database Migrations:** SQL query altered actions or table removals representing destructive risk.
- **File Deletions:** Force removal commands within workspace directories.
- **Spending Threshold Security:** Spikes in model usage beyond quota budgets.

#### Real-time State Machine
Requests enter `pending` state and sleep-hold the active execution pipeline:
```typescript
export interface ApprovalRequest {
  id: string;
  category: 'deployment' | 'infrastructure_change' | 'database_migration' | 'file_deletion';
  status: 'pending' | 'approved' | 'rejected';
  riskScore: number;
}
```

### 3. Governed Autonomy Leveled Thresholds
EDYA implements five rigorous autonomy levels governing the active toolsets, token budgets, and permission sets of workspace agents:

| Autonomy Level | Allowed Tooling | Pipeline Depth Limit | Deployment Access | Budget Caps |
| :--- | :--- | :--- | :--- | :--- |
| **Assist Mode** | File Read only | 1 | Restricted | < $1.00 / session |
| **Guided Autonomy** | Local state + Plan | 3 | Restricted | < $5.00 / session |
| **Semi-Autonomous** | Code modification | 5 | Requires Approval | < $15.00 / session |
| **Restricted Autonomous** | High compilations code | 8 | Requires Approval | < $25.00 / session |
| **Enterprise Autonomous**| Advanced synthesis | 12 | Requires Approval | < $45.00 / session |

### 4. Continuous Compliance Verdicts
The combination of autonomous quota limitations with human overrides guarantees zero unauthorized runtime mutations, securing compliance with global enterprise standards.
