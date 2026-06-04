# EDYA PLATFORM: OBSERVABILITY MATURITY REPORT
**Standard:** OpenTelemetry / Prometheus Compliant  
**Logging Pipeline:** Loki & Grafana Stream Compatible  
**Visual Metrics:** Live Diagnostic Telemetry  

### EXECUTIVE OVERVIEW
The EDYA platform integrates an enterprise-grade observability stack (`ObservabilityStack.ts`) to provide end-to-end operational visibility. This system captures fine-grained system diagnostics—such as queue latency, memory load, GPU heatmaps, and worker throughput—to ensure comprehensive system health monitoring.

---

### 1. TELEMETRY HARVESTING ENGINE
Measurements across execution queues, worker threads, and API gateway requests are compiled into standard OpenTelemetry counters.

```
       [Queue Tasks]     [GPU Load States]     [Inference Routes]
             │                   │                     │
             ▼                   ▼                     ▼
      ┌───────────────────────────────────────────────────────────┐
      │                  ObservabilityStack.ts                    │
      └──────────────────────────┬────────────────────────────────┘
                                 │
                                 ▼ (Store & Format metrics)
      ┌───────────────────────────────────────────────────────────┐
      │                     POSTGRESQL HISTORY                    │
      └──────────────────────────┬────────────────────────────────┘
                                 │
                 ┌───────────────┴───────────────┐
                 ▼ (Prometheus HTTP Scrape)       ▼ (Loki Logs Stream)
      ┌─────────────────────┐         ┌─────────────────────┐
      │  GET /metrics       │         │  Loki Log stdout    │
      └─────────────────────┘         └─────────────────────┘
```

---

### 2. CORE TELEMETRY METRICS INVENTORY

The Prometheus scraper on `/metrics` exposes the following standardized metrics:

- `edya_queue_size`: Number of pending jobs inside the Persistent Queue. Used to detect bottlenecks and trigger autoscaling.
- `edya_queue_processed`: Count of successfully processed tasks across different worker agents.
- `edya_provider_failover`: Multi-agent fallback triggers, highlighting provider API errors.
- `edya_infra_gpu_cluster_nodes`: Number of currently running GPU nodes managed by the autoscale router.
- `edya_cache_hit` / `edya_cache_miss`: Memory cache utilization metrics.
- `edya_usage` (`llm_tokens`, `gpu_milliseconds`): Accumulated billing metrics per tenant.
- `edya_security_isolation_violation`: Count of blocked multi-tenant cross-contamination attempts.

---

### 3. DIAGNOSTICS & FLAME GRAPH INVENTORY
- **Loki Stream Logs Tracker**: Logs stdout streams matching standard key-value formats (e.g., `level=info service=autoscale msg="scaled active pool"`).
- **Execution Heatmap Maps**: Tracks processing hotspots across different worker agents to identify workflow bottlenecks.
- **Workflow Tracing**: Emits structured transaction steps (via the `DistributedEventBus`), allowing administrators to debug and trace multi-agent execution paths in real-time.
- **Inference Latency Breakdown**: Measures and records LLM connection speeds and response times to evaluate and select the best API routes.
