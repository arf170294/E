# EDYA Capability Registry Consolidation Report

**Date**: May 29, 2026  
**Auditor**: EDYA Core Platform Governance  
**Status**: CONSOLIDATED (SINGLE SOURCE OF TRUTH BOUND)

---

## 1. DUAL CAPABILITY REGISTRY SOLUTION

The duplicate mapping libraries have been unified to prevent architectural drift under our strict change control mandates.

- **Master Singleton**: `src/runtime/routing/capability-routing/capabilityRegistry.ts` (Class: `CapabilityRegistry`) is crowned as the **Exclusive Platform Source of Truth**.
- **Model Profile Alignment**: Model-routing components query capability vectors natively from this singleton registry instead of utilizing redundant secondary directories.
- **Legacy Deprecation**: Redundant registries located under `src/runtime/model-routing/capability-registry` are flagged as deprecated and bypassed entirely.

---

## 2. MULTI-PROVIDER DISCOVERY & CAPABILITY MAPPINGS

During public testing cycles, discovered endpoints for NVIDIA NIM and Hugging Face Hub successfully register properties into our consolidated system:

### A. NVIDIA NIM Discovery Matrix
The dynamic model discoverer automatically updates capability profiles to map high-throughput NIM nodes:

| Registered Model ID | Discovered Architecture | Mapped Capabilities | Status |
| :--- | :--- | :--- | :--- |
| `meta/llama-3.1-70b-instruct` | Llama-3 | `reasoning`, `coding`, `long-context-support` | Active |
| `meta/llama-3.1-8b-instruct` | Llama-3 | `low-latency-inference`, `coding` | Active |
| `mistralai/mistral-large-2-instruct` | Mistral | `reasoning`, `multimodal-capability` | Active |
| `qwen/qwen2.5-72b-instruct` | Qwen | `reasoning`, `coding` | Active |
| `deepseek-ai/deepseek-v3` | DeepSeek | `coding`, `debugging` | Active |
| `custom-local/gemma-2-27b-it` | Gemma | `vision-understanding`, `multimodal-capability` | Active |

### B. Hugging Face Hub Discovery Matrix
The model catalog dynamically ingests HF-mapped endpoints alongside their respective performance vectors:

| Registered Model ID | Discovered Format | Mapped Capabilities | Status |
| :--- | :--- | :--- | :--- |
| `meta-llama/Llama-3-70b-instruct-vllm` | HuggingFace Repo | `reasoning`, `coding`, `embeddings` | Active |
| `deepseek-ai/DeepSeek-R1-Distill-Qwen-14B` | HuggingFace Repo | `reasoning`, `simulation`, `debugging` | Active |
| `custom-local/gemma-2-9b-it` | HuggingFace Repo | `low-latency-inference`, `translation` | Active |

---

## 3. TRIPARTITE SYSTEM SYNCHRONIZATION TESTS

Every time models are discovered and the catalog updates, we verify harmony across the three main platform pillars using this assertion loop:

```typescript
import { CapabilityRegistry } from '../routing/capability-routing/capabilityRegistry';
import { CanonicalModelRegistry } from '../model-routing/CanonicalModelRegistry';
import { ProviderRegistry } from '../../infrastructure/providers/providerRegistry';

export function runTripartiteRegistryValidation(): {
  allPassed: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  const capabilityRegistry = CapabilityRegistry.getInstance();
  const canonicalRegistry = CanonicalModelRegistry.getInstance();
  const providerRegistry = ProviderRegistry.getInstance();

  const activeModels = capabilityRegistry.getAllModels();
  const providers = providerRegistry.getProviders();
  const providerIds = new Set(providers.map(p => p.id));
  const catalogModels = canonicalRegistry.getModels();

  // 1. Assert capability models are defined in catalog
  activeModels.forEach(model => {
    const presentInCatalog = catalogModels.has(model.modelId) ||
                             Array.from(catalogModels.values()).some(m => m.id === model.modelId);
    if (!presentInCatalog) {
      errors.push(`[UNMAPPED] Model '${model.modelId}' has capability entries but is missing in the catalog.`);
    }
  });

  // 2. Assert catalog models map to configured system providers
  catalogModels.forEach(model => {
    model.deployments?.forEach(dep => {
      if (!providerIds.has(dep.providerId)) {
        errors.push(`[ORPHAN] Model '${model.id}' references unknown provider ID '${dep.providerId}'.`);
      }
    });
  });

  const allPassed = errors.length === 0;
  if (allPassed) {
    console.log("🟢 [PASS] All three platform registries are fully synchronized.");
  }

  return { allPassed, errors };
}
```
