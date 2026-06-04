# EDYA GLOBAL RUNTIME SYNCHRONIZATION & TELEMETRY LEDGER
*Platform Architecture Specification & Operational Governance Manifest*

---

## 1. EDYA GLOBAL RUNTIME VISIBILITY REPORT
### Abstract
The Global Runtime Visibility system provides EDYA Hub with a unified, real-time perception layer. By aggregating low-level server telemetry, multi-agent objectives, task lifecycle trees, and SSE connection heartbeats, the client UI remains fully synced in real-time.

### Architectural Blueprint
```
[Backend Concurrency Governor] 
       │ (State Mutations)
       ▼
[Realtime SSE Dispatcher (/api/autonomous/stream)]
       │ (Active Broadcaster Lines)
       ▼
[App.tsx Global Subscription Context]
       │ (React Provider Propagation / useAutonomousExecution)
 ┌─────┴──────────────────┬──────────────────┐
 ▼                        ▼                  ▼
[App Top HUD Banner]  [Sidebar Indicator]  [BuildChatPanel Input]
```

### Key Visibility Parameters
- **Live Exclusive Thread Capture**: Renders the active workspace goal and elapsed runtimes at the topmost layout banner of the viewport.
- **Micro Progress Strip**: Highlights adaptive estimations, current executing task, and estimated remaining time before timeout triggers.

---

## 2. EDYA EXECUTION SYNCHRONIZATION REPORT
### Abstract
Conflicting runtime states and dirty reads represent the primary failures of multi-tenant orchestration hubs. The Execution Sync protocol enforces complete transaction safety by utilizing server-authoritative locks, which broadcast and synchronize immediately across all tabs, browser processes, and sidebars.

### Sync State Assertions
1. **Server-Side Authority**: The backend retains absolute locks authority (`AutonomousExecutionLockManager`); frontends can never self-authorize loops.
2. **Instant Event Dispatching**: Any status changes (lock acquisition, task completion, thread crash, timeout) broadcast immediately over the Server-Sent Events (SSE) pipe `/api/autonomous/stream`.
3. **Fail-safe Polling Fallback**: A resilient client-side fallback interval polls the authoritative `/api/autonomous/state` endpoint every 3000ms, ensuring complete recovery if SSE transitions are delayed or disconnected.

---

## 3. EDYA AUTONOMOUS LOCK PROPAGATION REPORT
### Abstract
When an autonomous compilation workflow is triggered, an exclusive block on execution is broad-casted and propagated globally. This report clarifies the behavioural rules for non-admin users versus super-admin managers.

### Propagation Guardrules Table
| Parameter | Public / Staff Developer Role | Super Administrator Role |
| :--- | :--- | :--- |
| **Direct Execution** | Blocked under active lock conditions. | Permitted (Concurrent priority overrides). |
| **Guided Chat & Manual Tasks** | **100% Available** at all times. | Always available. |
| **Emergency Force Release** | Forbidden (Guided toward Queue system). | Absolute Interrupt (Sends manual abort signals). |
| **Goal Addition Mode** | Enqueue via `Queue Next Task`. | Direct lease preemption. |

---

## 4. EDYA EXECUTION TRANSPARENCY REPORT
### Abstract
To maximize user trust during complex code synthesis cycles, EDYA replaces abstract loading symbols with high-density execution progress traces via our `<ActiveAutonomousWorkflowPanel />`.

### Display Specifications
- **Real-Time Task Decomposition Logs**: Outlines the complete list of decomposed goals, color-coded by process status (Processing = Blue, Completed = Green, Failed = Red, Pending = Gray).
- **Physical Host Stress Monitoring**: Exposes physical telemetry, tracking CPU load, RAM usage, and request latency rates directly from the virtual container bounds.
- **Collaborator Agents Status Feed**: Captures individual model roles (Planner, Frontend, QA, Security) and their current state (thinking, coding, validating) live.

---

## 5. EDYA QUEUE-NEXT WORKFLOW REPORT
### Abstract
Enforcing sequential order on workflows prevents redundant executions. The Queue-Next engine provides a single upcoming execution slot that safely parks subsequent objectives and fires them automatedly upon active thread completion.

### Lifecycle of a Queued Task
```
 [User submits Goal under locked conditions]
                     │
                     ▼
 [Appended to pendingQueue in lock-pool]
                     │
           ┌─────────┴─────────┐
           ▼                   ▼
 [Current lock completes]    [Super-admin interrupts]
           │                   │
           ▼                   ▼
 [Triggers triggerNextQueuedTask()]
                     │
                     ▼
 [Lease Lock auto-acquired by queued task]
```

### Constraints
- **Single Slot Limitation**: Max of 1 queued goal per workspace environment to prevent queue saturation.
- **Self-Healing Triggers**: Autostarts queued goal instantly on normal thread completion, workflow failure, or emergency termination.

---

## 6. EDYA GLOBAL STATE ORCHESTRATION REPORT
### Abstract
The global state orchestrator `AutonomousExecutionProvider` acts as the single source of truth for all modules in EDYA. By consolidating variables, estimating progress adaptively, and providing connection reconnect diagnostics, it eliminates all state fragmentation.

### Adaptive Completion Formula
```
Estimated Completion % = (Finished Tasks Ratio * 80%) + (Active Agent State Bonus)
```
- **Active Agent Modifier**:
  - *Thinking*: +3% (Modeling architecture)
  - *Writing Code*: +6% (Engineering components)
  - *Testing*: +8% (QA Checks)
- **Time Adjustments**: Scaled dynamically by the Host Concurrency Controller's Resource Pressure state (Nominal = 1.0x, Elevated = 1.25x, Critical = 1.75x) to prevent inaccurate clock estimations.
