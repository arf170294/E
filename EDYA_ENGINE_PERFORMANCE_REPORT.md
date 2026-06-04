# EDYA Engine Performance Report

## 1. Memory Conservations and IFrame Disposal
Uncontrolled iframe creation and dirty virtual mounts represent the primary vector of browser heap memory explosions. The `EngineResourceManager` actively manages this risk in `PreviewRenderer.tsx`:

- **Component Dismantling**: Unmounting the preview viewport immediately registers the stale iframe with the resource manager.
- **Node Destruction**: Re-renders force a unique `previewVersion` key which ensures the browser aggressively flushes the previous DOM handle, rather than retaining zombie sub-threads.
- **Trace Garbage Collection**: The system triggers `enforceRetentionPolicy()` on mount, running sweeps that drop stale, expired code and visual traces beyond the retention boundaries.

## 2. Dynamic Stream Regulation
High-frequency hot updates (e.g., during AI multi-agent brainstorming loops) are regulated by `/src/services/ExecutionStreamRegulator.ts`:

- **Deduplication Threshold**: The event bus ignores update triggers occurring within 400ms of a preceding render, effectively stopping render storms.
- **Lazy Hydration**: React bundles are hydrated asynchronously under `React.Suspense` fallback trees to allow CSS and layout styles to complete paint before JavaScript fiber reconciliation fires.

## 3. Telemetry Load Balancing
```
[Dynamic Agent Feed] ──► [AgentLoadBalancer] ──► [Scale Active Thread Counts]
                                                       │
                                                       └─► Reduce log frequencies
```
If the load balancer detects concurrent agent threads scaling beyond active queue capacities, it dampens incoming telemetry frequency. It automatically virtualises logs to prevent main-thread latency spikes in rendering text traces. 
