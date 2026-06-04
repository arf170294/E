# EDYA CPU-FIRST EXECUTION REPORT
## High-Efficiency Localized AI Run Environment

This report documents the standard operational rules that mandate open-source CPU model execution by default across all active workspace agents.

---

### 1. The Mandated Principle: Local First, Low-Cost First
High-end GPUs represent a significant cost and energy strain. EDYA enforces a strict CPU-First philosophy: every compiler audit, cleanup scan, and memory evaluation must run locally on standard quantized CPU threads before considering external resources.

---

### 2. Supported Local CPU Model Selection
All workflows prioritize tiny but highly optimized, specialized open-source models:
* **Qwen2.5-Coder (7B model series):** Primary compiler advisor, AST parser, and refactoring sweep planner.
* **DeepSeek-Coder (6.7B model series):** Strict design, consistency verification, and regulatory enforcement.
* **Phi-3 / Gemma-IT / Llama (Quantized Q4/Q5 levels):** Daily light-weight telemetry checks, memory profiling, and notifications routing.

---

### 3. Asynchronous Execution Pipeline
To prevent thread blocking on low-power host CPUs:
* Deep scans run asynchronously inside the priority `OrchestrationTaskQueue`.
* Lightweight cached responses are returned instantly.
* Heavy sweeps are executed in a non-blocking background process during off-peak team hours.
