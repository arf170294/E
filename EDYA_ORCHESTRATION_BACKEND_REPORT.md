# EDYA PLATFORM: ORCHESTRATION BACKEND REPORT
**Event Bus Type:** Distributed Pub/Sub  
**Stream Format:** Server-Sent Events (SSE) / JSON Broadcast  
**Metrics Standard:** OpenTelemetry & Prometheus Compliant  

### EXECUTIVE OVERVIEW
The backend orchestration plane serves as the neural network of the EDYA distributed runtime. It handles high-speed reactive messaging between agent threads, structures real-time metrics, coordinates live client streaming, and exports standards-compliant telemetry signals for observability.

---

### 1. DISTRIBUTED PUBLISHER-SUBSCRIBER NETWORK
At the core of all asynchronous communications sits the `DistributedEventBus` which powers:
- **Reactive Agent Coordination**: Agents subscribe to specific topics (e.g., `queue.job_enqueued`) and trigger execution loops based on incoming messages.
- **Universal Telemetry Tap**: A global subscriber (`*`) captures all message payloads and passes them to the database metrics recorders and real-time streaming engines.
- **Multi-Node Sync Ready**: Designed with explicit Redis Streams compatibility flags, allowing plug-and-play synchronization across horizontally scaled container instances.

---

### 2. REAL-TIME BROADCAST ENGINE (`RealtimeRuntimeGateway`)
To bridge backend actions directly to front-end developer screens, EDYA uses a Server-Sent Events (SSE) connection:
- **Resilient Transport Over WebSockets**: SSE remains highly immune to standard reverse proxy socket disconnects, socket timeout policies, or network firewalls by leveraging the standard HTTP stream protocol.
- **Dynamic Keepalives**: Monitors active client connections and issues periodic keepalive beacons to prevent connection pruning by nginx ingress controllers.
- **Integrated Message Translation**: Translates any events on the internal `eventBus` into standard browser-consumable JSON strings.

---

### 3. METRICS INSTRUMENTATION AND EXPORT
The system implements a Prometheus-compliant metric compilation stack (`ObservabilityStack.ts`) tracking:
- **Active System Dimensions**: Records metrics such as queue sizes, latency thresholds, token pricing metrics, and container execution errors.
- **Dynamic Metrics Exporter**: Compiles active database history telemetry records into exportable Prometheus format. Running a simple HTTP scrape on the `/metrics` endpoint harvests live performance data in standard formatting:

```prometheus
# HELP edya_orchestration_dispatched Telemetry measurement from EDYA Engine
# TYPE edya_orchestration_dispatched gauge
edya_orchestration_dispatched{workflowId="wf_sample01",latency="124"} 1
# HELP edya_queue_size Telemetry measurement from EDYA Engine
# TYPE edya_queue_size gauge
edya_queue_size{} 3
```

---

### 4. COMPLIANCE MIDDLEWARE AND AUDIT TRAIL
- **Permission Guard Protocols**: Integrates JWT validation with user roles claims (e.g., `super_admin`, `admin`, `developer`) inside `AuthSessionAuthority.ts`. Developers are restricted from calling master secret decrypts, system environment scoping adjustments, or testing Production credentials.
- **Server-Side Logs Persistence**: All workflow activities and jobs state write directly to persistent tables inside `PostgresPersistence` to guarantee permanent, immutable audit logs for enterprise compliance enforcement.
