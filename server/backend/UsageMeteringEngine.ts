import { database } from "./PostgresPersistence";
import { observability } from "./ObservabilityStack";

export interface UsageMetricRecord {
  tenantId: string;
  metricType: "llm_tokens" | "gpu_milliseconds" | "autonomous_tasks" | "storage_bytes";
  quantity: number;
  metadata?: Record<string, any>;
}

export class UsageMeteringEngine {
  private inMemoryQuotaCache = new Map<string, Record<string, number>>();

  /**
   * Record usage of a specific billing dimension and check against client quotas
   */
  public async logUsage(record: UsageMetricRecord): Promise<{ permitted: boolean; currentTotal: number; capThreshold: number }> {
    const { tenantId, metricType, quantity, metadata } = record;

    // Persist log structures into security audit database
    await database.insertTelemetryMetric(`metering.${metricType}`, quantity, { tenantId, ...metadata });

    // Update locally cached limits
    const tenantCache = this.inMemoryQuotaCache.get(tenantId) || {};
    const previousQty = tenantCache[metricType] || 0;
    const newQty = previousQty + quantity;
    tenantCache[metricType] = newQty;
    this.inMemoryQuotaCache.set(tenantId, tenantCache);

    // Default capping limits based on subscription status
    const limits: Record<string, number> = {
      llm_tokens: 10000000,       // 10M tokens limit
      gpu_milliseconds: 3600000,  // 1hr GPU compute limit
      autonomous_tasks: 500,      // 500 tasks
      storage_bytes: 5368709120   // 5GB size pool
    };

    const limitCap = limits[metricType] || 99999999;
    const isUnderLimit = newQty <= limitCap;

    observability.recordMetrics(`usage.${metricType}.accumulated`, quantity, { tenantId });

    if (!isUnderLimit) {
      observability.logLokiInfo(
        "billing.metering_breach",
        `Quota breach threshold reached for tenant: [${tenantId}], metric: [${metricType}]. Value: [${newQty}/${limitCap}]`
      );
      observability.recordMetrics("usage.quota_breached", 1, { tenantId, metricType });
    }

    return {
      permitted: isUnderLimit,
      currentTotal: newQty,
      capThreshold: limitCap
    };
  }

  /**
   * Prepares and packages metered usage payload to push to billing provider integrations e.g. Stripe
   */
  public async exportStripeUsagePayload(tenantId: string): Promise<any> {
    const currentUsage = this.inMemoryQuotaCache.get(tenantId) || {};
    
    // Formatting Stripe Usage Record Objects matching Stripe API specifications
    return {
      tenantId,
      timestamp: Math.floor(Date.now() / 1000),
      stripeCustomerId: `cus_${tenantId.replace("tenant_", "")}`,
      records: Object.entries(currentUsage).map(([metric, value]) => ({
        stripePlanId: `price_${metric}_metered`,
        quantity: value,
        action: "set"
      }))
    };
  }
}

export const usageMeteringEngine = new UsageMeteringEngine();
