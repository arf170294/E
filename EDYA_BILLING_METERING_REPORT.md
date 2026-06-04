# EDYA PLATFORM: BILLING & METERING REPORT
**Billing Model:** Proportional Metered Quotas  
**Billing Integration:** Stripe Ready  
**Overage Protection:** Instant Threshold Hard Limit Capping  

### EXECUTIVE OVERVIEW
The EDYA billing architecture uses the high-performance `UsageMeteringEngine`. It implements precise usage tracking for resource-intensive dimensions—including token consumption, GPU runtimes, storage footprints, and task counts—to ensure optimal operational economics.

---

### 1. RESOURCE PRICING & QUOTA LIMITS
By default, workspace access, billing tiers, and execution allowances are structured into clear, enforceable plans:

| Consumption Type | Free Tier Allowances | Growth Tier Allowances | Enterprise Limits |
| :--- | :--- | :--- | :--- |
| **LLM Inference Tokens** | 1,000,000 / month | 50,000,000 / month | Unlimited (Metered Overages) |
| **GPU Compute Time** | 10 mins / month | 120 mins / month | Unlimited (Metered Overages) |
| **Autonomous Job Tasks** | 50 tasks / month | 2,000 tasks / month | Unlimited (Metered Overages) |
| **Artifact Blob Storage** | 500 MB limit | 10 GB limit | High-Cap S3 Pools (Dedicated bucket) |

---

### 2. CORE ENGINES & MEASUREMENTS
- **Active Tracker**: Telemetry counts are accumulated inside `PostgresPersistence` securely.
- **Quota Overpass Prevention**: Prior to processing, workers check user metrics against their allowance. If exceeded, a limit exception is returned, protecting the platform from token drain.
- **Self-Service Monitoring**: API routes on `/api/enterprise/billing/stripe/:tenantId` return clean usage records matching the Stripe metered pricing API schema:

```json
{
  "success": true,
  "stripePayload": {
    "tenantId": "tenant_default",
    "timestamp": 1779812400,
    "stripeCustomerId": "cus_default",
    "records": [
      { "stripePlanId": "price_llm_tokens_metered", "quantity": 124800, "action": "set" },
      { "stripePlanId": "price_gpu_milliseconds_metered", "quantity": 42000, "action": "set" }
    ]
  }
}
```

---

### 3. ENTERPRISE OPERATIONAL DEFENSE
- **Adaptive In-Memory Caching**: Minimizes DB pressure by buffering billing increments before writing batch logs to disk.
- **Alert Escalation Trigger**: Automated email alerts are sent when usage reaches 80% and 95% of plan limits, allowing customers to upgrade seamlessly before being capped.
