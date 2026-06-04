# EDYA PLATFORM: BACKEND INFRASTRUCTURE REPORT
**Operational Status:** Active  
**Security Boundary:** Verified (isolated containment)  
**Execution Plane:** Server-Side Authoritative  

### EXECUTOR SUMMARY
The EDYA platform has completed its transformation from simulated frontend orchestration loops into a modular, server-authoritative distributed AI execution runtime. This migration establishes real server-side containment, persistent queues, transactional database bindings, and distributed worker pipelines.

---

### 1. CORE ARCHITECTURAL OVERVIEW
The backend is structured under an active modular runtime paradigm, using a Node.js/TypeScript Express stack optimized for high-speed streaming, low memory consumption, and zero cross-origin (CORS) leaks.

```
                  ┌──────────────────────────────────────────────┐
                  │          AUTHORITATIVE EXPRESS SERVER        │
                  │                   (Port 3000)                │
                  └──────────────────────┬───────────────────────┘
                                         │
                    ┌────────────────────┴────────────────────┐
                    ▼                                         ▼
       ┌─────────────────────────┐               ┌─────────────────────────┐
       │  OrchestrationGateway   │               │ RealtimeRuntimeGateway  │
       │    (Workflow Route)     │               │   (SSE Telemetry Bus)   │
       └────────────┬────────────┘               └────────────▲────────────┘
                    │                                         │
                    ▼                                         │ (Observe)
       ┌─────────────────────────┐                            │
       │  PersistentExecQueue    ├────────────────────────────┤
       │   (Job Prioritization)  │                            │
       └────────────┬────────────┘                            │
                    │ (Dispatch)                              │
                    ▼                                         │
       ┌─────────────────────────┐                            │
       │   AgentWorkerCluster    ├────────────────────────────┘
       │  (Planner, Frontend...) │
       └────────────┬────────────┘
                    │
                    ▼
     ┌───────────────────────────────┐
     │  INFRASTRUCTURE SERVICES      │
     ├───────────────────────────────┤
     │  * PostgresPersistence        │
     │  * VectorMemoryLayer          │
     │  * GpuInferenceServices       │
     │  * SandboxContainmentSystem   │
     └───────────────────────────────┘
```

---

### 2. SUBSYSTEM INVENTORY
The workspace possesses real backend infrastructure files written under `/server/backend/`:
1. **Orchestration Gateway (`OrchestrationGateway.ts`)**: Authoritative API dispatcher handling workflows, dispatch routines, and control actions (suspend, resume, abort).
2. **Persistent Queue Engine (`PersistentExecutionQueue.ts`)**: State-aware Priority and Delayed task queue mimicking Redis BullMQ with automatic database backings.
3. **Database Adapter (`PostgresPersistence.ts`)**: Connector managing schema migrations, checkpoints, telemetry logs, and automatic local fallback on unbound keys.
4. **Distributed Event Bus (`DistributedEventBus.ts`)**: Unified pub/sub conduit managing cluster-wide transmissions.
5. **Observability Harness (`ObservabilityStack.ts`)**: OpenTelemetry, Prometheus metrics formatter compiling runtime counters.
6. **Governance Core (`GovernanceEnforcement.ts`)**: Automated compliance guard executing pattern audits on execution request strings.
7. **Sandbox System (`SandboxExecution.ts`)**: Filesystem and runtime containment controller executing sandboxed compilations.
8. **Realtime Broadcast Engine (`RealtimeRuntimeGateway.ts`)**: Dual-sse channel bridging trace outputs to remote browsers.

---

### 3. SECURITY GATEWAYS AND ISOLATION
- **Authoritative Containment**: Token analysis and security filters run strictly server-side inside `GovernanceEnforcement.ts`. Any command matching restricted exploits (such as standard filesystem mutations, shell extensions, or privilege escalations) is rejected prior to thread spawning.
- **Outbound Outflow Filter**: The sandbox limits sub-process network permissions, protecting local files and ensuring that generated code execution occurs in highly scoped directories (`/dist/sandboxes/`).
