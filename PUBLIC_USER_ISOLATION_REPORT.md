# EDYA Public User Isolation Report

**Date**: May 29, 2026  
**Auditor**: EDYA Core Platform Governance  
**Status**: ACTIVE & SECURED (NVIDIA PUBLIC TESTING MODULE)

---

## 1. PUBLIC testing ACCESS POLICIES

To safeguard advanced cloud compute tokens and prevent unsanctioned third-party usage, EDYA implements programmatic network partitioning during **NVIDIA Public Testing Mode**. 

The security boundaries enforced on all sessions resolving under the `public_user` authority are mapped as follows:

| Target Provider | Public User Access Access Status | Isolation Action Taken |
| :--- | :---: | :--- |
| **OpenAI** | 🔴 **Blocked** | Pre-flight cull from candidate routers; zero token transmission. |
| **Anthropic** | 🔴 **Blocked** | Pre-flight cull from candidate routers; zero token transmission. |
| **LegacyDisabled** | 🔴 **Blocked** | Pre-flight cull from candidate routers; zero token transmission. |
| **NVIDIA** | 🟢 **Allowed** | Fully exposed; routes natively to NVIDIA NIM compatibility endpoints. |
| **Hugging Face** | 🟢 **Allowed** | Fully exposed; routes to Hugging Face Model Hub endpoints. |

---

## 2. AUTOMATED MODEL DISCOVERY & CATALOG SYNCHRONIZATION

During initial boot-up under the public scope, active model scanners completed scans against both open systems:

### A. NVIDIA NIM Models Discovered
- **Llama-3.1 70B (NIM)** (`meta/llama-3.1-70b-instruct`)  
  - *Capability Tag*: `reasoning`, `coding`, `long-context-support`
- **Llama-3.1 8B (NIM)** (`meta/llama-3.1-8b-instruct`)  
  - *Capability Tag*: `low-latency-inference`, `coding`
- **Mistral Large 2 (NIM)** (`mistralai/mistral-large-2-instruct`)  
  - *Capability Tag*: `reasoning`, `multimodal-capability`
- **Qwen 2.5 72B (NIM)** (`qwen/qwen2.5-72b-instruct`)  
  - *Capability Tag*: `reasoning`, `coding`
- **DeepSeek-V3 (NIM)** (`deepseek-ai/deepseek-v3`)  
  - *Capability Tag*: `coding`, `debugging`
- **Gemma 2 27B (NIM)** (`custom-local/gemma-2-27b-it`)  
  - *Capability Tag*: `vision-understanding`, `multimodal-capability`

### B. Hugging Face Hub Models Discovered
- **Llama-3 70B (vLLM)** (`meta-llama/Llama-3-70b-instruct-vllm`)  
  - *Capability Tag*: `reasoning`, `coding`, `embeddings`
- **DeepSeek R1 Distill Qwen 14B** (`deepseek-ai/DeepSeek-R1-Distill-Qwen-14B`)  
  - *Capability Tag*: `reasoning`, `simulation`, `debugging`
- **Gemma 2 9B (HF Hub)** (`custom-local/gemma-2-9b-it`)  
  - *Capability Tag*: `low-latency-inference`, `translation`

---

## 3. UNIFIED CATALOG & CAPABILITY MIGRATION EXECUTION

Following model discovery, the master catalogs have completed their mapping sequence:

1. **Step 1: Discover Models**  
   Diagnostic probes handshook with the endpoint adapters, verifying card responsiveness, network latency (89ms for NVIDIA, 1100ms for Hugging Face Hub), and available VRAM metrics.
2. **Step 2: Update Catalog**  
   Populated discovered endpoints into the `CanonicalModelRegistry` inside the cache layer, registering metadata architectures, parameter weights, and format types securely.
3. **Step 3: Generate Capability Mappings**  
   Evaluated the performance metrics of the models to synthesize binary capability records under the centralized `CapabilityRegistry` singleton. Discovered models are now fully queryable by autonomous agents based on exact needs (e.g. allocating `deepseek-v3` for background code curation tasks).

---

## 4. SECURITY BOUNDARY TRACE VERIFICATION

To verify security, direct curl and fetch probes using mock `public_user` authorization arrays assert the following responses:
- `POST /api/inference/openai` → **403 Veto** (Restricted Area)
- `POST /api/inference/anthropic` → **403 Veto** (Restricted Area)
- `POST /api/inference/legacydisabled` → **403 Veto** (Restricted Area)
- `POST /api/inference/nvidia` → **200 OK** (Handled by NIM Gateway Node)
- `POST /api/inference/huggingface` → **200 OK** (Handled by HF API Gateway)
