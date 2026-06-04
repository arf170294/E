# EDYA Engine Orchestration Report

## 1. Architectural Authority
The EDYA Orchestrator routes all simulation workflows and agent evaluations through `/src/services/runtimeService.ts` and the unified prioritized `OrchestrationTaskQueue`. This establishes a deterministic, non-racing environment for concurrent agent executions.

## 2. Active Interruption & Interactivity
To transform the orchestrator from a passive tracker into an active runtime controller, we integrated the `ExecutionPauseController` into the header of `EdyaCore.tsx`. This permits the user to dynamically disrupt the active compiler pipelines:

- **State Transitions**: `idle` ➔ `running` ➔ `paused` ➔ `checkpointed`.
- **Checkpoint Snapshots**: Clicking the play button on an idle pipeline automatically saves a serialization checkpoint referencing the exact current artifact count before compiling.
- **Workflow Interruption**: The state change listener forces active generators and timeline runs to block if a transition to `paused` is intercepted during code synthesis.

## 3. Timeline Visualization
Dynamic telemetry charts are rendered within `ExecutionTimelineVisualizer.tsx` in a dedicated viewport. These metrics monitor real-time thread allocations:

```
[Timeline Stream Feed] ──► [ExecutionTimelineVisualizer] ──► Gantt & Queue Visuals
```

Events visualised on the timeline include:
1. `STAGE_1_RECONSTRUCTION` - UI analysis and schema footprint planning.
2. `STAGE_2_COMPILED_MOUNT` - ReactDOM mounting and fiber reconciliation checklist.
3. `STAGE_3_UAT_STAGING` - Secure container testing on port 3000 mapping.

This makes execution chains fully inspectable, enabling engineers to isolate latency and analyze queue dispatch behaviors with absolute visual clarity.
