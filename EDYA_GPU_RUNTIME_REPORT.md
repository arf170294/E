# EDYA PLATFORM: GPU RUNTIME REPORT
**Broker Strategy:** Cost-Aware Hybrid  
**Supported Engines:** Ollama, vLLM, NVIDIA NIM, Deprecated Provider  
**Active Failovers:** Configured (LegacyDisabled -> Self-hosted GPU Group)  

### EXECUTIVE OVERVIEW
EDYA's inference layer uses a hybrid broker routing paradigm that balances pricing constraints, prompt context lengths, and provider connection availability. This systems monitors LLM status, dynamically selects routes, and allocates resources optimally across cloud APIs and self-hosted local GPU pools.

---

### 1. PROVIDER ROUTING MATRIX
The orchestration engine implements a unified `ProviderRoutingLayer` supporting cost-aware allocations:

| Provider | Typical Cost / 1k In | Typical Cost / 1k Out | Health Index | Target Workloads |
| :--- | :--- | :--- | :--- | :--- |
| **Deprecated Provider** | $0.000125 | $0.000375 | 1.00 | Default UI Generation, Assist, Inline Autocompletes |
| **DeepSeek** | $0.000200 | $0.000800 | 0.90 | Code Refactoring, Explains, Complex Logical Maps |
| **Self-Hosted GPU** | $0.000000 | $0.000000 | 1.00 | Bulk Tasks, Extremely Long ContextContent Files |
| **OpenAI** | $0.001500 | $0.002000 | 1.00 | Emergency Multi-Agent Routing Fallback |
| **Anthropic** | $0.003000 | $0.015000 | 1.00 | Fine-Grained Human Code Review Simulation |

---

### 2. COST OPTIMIZATION AND HIGH-VOLUME ROUTING
- **Deep Content Guard**: Standard LLM APIs bill exponentially on large prompt structures. If input payload size exceeds **50,000 characters**, `ProviderRoutingLayer` automatically intercepts the request and re-routes the task to local self-hosted GPU nodes (Ollama/vLLM) to avoid large bills.
- **Failover Orchestrator**: If a connection error occurs during an API call (e.g., rate limits, transient network dropouts), the system triggers an automatic fallback. The active task is instantly rerouted to local GPU servers running isolated models (e.g., DeepSeek-Coder or Llama-3-Instruct), ensuring continuous workspace operations.

---

### 3. GPU HARDWARE NODE LOAD BALANCING
The `GpuInferenceInfrastructure` balances workloads across available self-hosted hardware machines:
- **Available VRAM Allocation**: Directs larger structural tasks to cards with larger VRAM pools (e.g., NVIDIA H100 with 80GB VRAM) to prevent Out-Of-Memory (OOM) failures.
- **Connection Health Scraping**: Monitors active task threads of each hardware server to route execution requests exclusively to the least busy GPU card, maintaining excellent latency characteristics.
- **Unified Local Synthesis Fallback**: As a safeguard, if all remote APIs and local GPU devices are disconnected, the server employs high-fidelity local template synthesizers inside `ServerRuntimeGateway` to maintain basic system interactive capabilities without completely stalling the application workspace.
