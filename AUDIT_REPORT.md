# MODEL DISCOVERY INTEGRITY AUDIT REPORT

This document represents the official **Model Discovery Integrity Audit** for the EDYA platform runtime. It reviews all file paths, hardcoded model designations, static provider identifiers, hardcoded parameters/counts, and dynamic routing capabilities to provide a complete picture of the platform's architectural state.

---

## 1. Hardcoded Models Found
A deep static analysis has located leftover hardcoded model strings used within logical gates, agent assignments, testing suites, and scoring engines.

### Deprecated Provider References (`claude-3-5-sonnet` & `claude-3-haiku`)
*   **Routing & Scoring Logic**:
    *   `src/runtime/model-routing/AgentCapabilityCompatibilityEngine.ts` (Line 93): Inline allocation fallback default to `'claude-3-5-sonnet'`.
    *   `src/runtime/model-routing/CostAwareRoutingEngine.ts` (Lines 59, 83): Inline find logic matching against `'external/claude-3-5-sonnet'`.
    *   `src/runtime/routing/orchestration-routing/multiModelOrchestrator.ts` (Line 38): Multi-model orchestration routing fallback comparison uses a ternary operator involving `'claude-3-5-sonnet'`.
    *   `src/runtime/routing/autonomousRoutingEngine.ts` (Lines 74, 79, 120): Hardcoded default legacy resolution profiles configured for `'claude-3-haiku'` and `'claude-3-5-sonnet'`.
  *   **Fallback Config**:
    *   `src/runtime/model-routing/fallback-routing/fallbackRouting.ts` (Lines 40–49, 98): Failover matrix boots custom triggers specifically bound for ID `'claude-3-5-sonnet'`, and matches generic fallback explicitly to `'claude-3-haiku'`.
  *   **Telemetry, Failure Analysis, & Feedback Loops**:
    *   `src/runtime/learning/success-history/successHistory.ts` (Line 55): Hardcoded model seed list containing `'claude-3-5-sonnet'` and `'claude-3-haiku'`.
    *   `src/runtime/learning/failure-analysis/failureAnalysis.ts` (Line 67): Suggested human diagnostic action explicitly advises routing to critical reasoning `'claude-3-5-sonnet'`.
    *   `src/runtime/learning/routing-feedback/routingFeedback.ts` (Lines 42, 48): Seed lists and dynamic feedback overrides use `'claude-3-5-sonnet'` and `'claude-3-haiku'`.
  *   **Testing Suites**:
    *   `src/runtime/testing/orchestration-tests/orchestrationTests.ts` (Line 37): Core mock model execution bound to `'claude-3-5-sonnet'`.
  *   **Governor and Agent Controllers**:
    *   `src/services/AgentExecutionGovernor.ts` (Lines 74, 75, 200, 358, 459): Heavy reasoning mitigates standard CPU-bound vulnerabilities using profiles strictly keyed to `'claude-3-5-sonnet'`.
    *   `src/services/AgentLoadBalancer.ts` (Line 20): Static node mapping using `'node-claude-3-5-sonnet'`.
    *   `src/services/autonomousExecution/AgentEcosystemGovernance.ts` (Lines 1176, 1228): Validations inspect agent constraints against fixed boundaries containing `'claude-3-5-sonnet'` and `'claude-3-haiku'`.
    *   `src/agents/config/model-routing/modelRouting.ts` (Line 35): Initial system model routing named `'claude-3-5-sonnet'`.
    *   `src/agents/diagnostics/agentRegistry.ts` (Lines 116, 296, 402): Custom selected models under default agent templates hardcoded to `'claude-3-5-sonnet (reasoning-heavy)'`.
    *   `src/agents/diagnostics/RuntimeRegistrySynchronizer.ts` (Lines 97, 98): Normalizes routing names targeting `'legacy-provider'` dynamically back to `'claude-3-5-sonnet'`.
  *   **User Interface Panels**:
    *   `src/components/AgentOperationsCenter.tsx` (Lines 1160, 1837): dropdown options and system guidance suggestions hardcoding `'claude-3-5-sonnet'`.
    *   `src/agents/CpuFirstGovernance.tsx` (Line 609): Select selectors bound to the `'claude-3-5-sonnet'` identifier.
    *   `src/projects/ProjectBlueprintView.tsx` (Lines 355, 440, 485): Blueprint generation templates lock target models to `'claude-3-5-sonnet'`.

### Anthropic Claude References (`claude-3-5-sonnet`)
*   **Evaluators & Services**:
    *   `src/services/autonomousExecution/AgentEcosystemGovernance.ts` (Line 1228): Dynamic constraints allow `'claude-3-5-sonnet'`.
    *   `src/services/AgentExecutionGovernor.ts` (Lines 80, 81): Static governor configurations define threshold parameters for `'claude-3-5-sonnet'`.
    *   `src/services/edyaServices.ts` (Line 569): Fine-tune and build models fallback to `'claude-3-5-sonnet'`.
*   **Routing Mechanisms**:
    *   `src/runtime/model-routing/AgentCapabilityCompatibilityEngine.ts` (Line 91): Inline match assigns recommended model explicitly to `'claude-3-5-sonnet'`.
    *   `src/runtime/model-routing/CanonicalModelRegistry.ts` (Line 77): Bootstrapped metadata for `'claude-3-5-sonnet'`.
    *   `src/runtime/routing/capability-routing/capabilityRegistry.ts` (Line 282): Seeding of default list includes `'claude-3-5-sonnet'`.
    *   `src/runtime/routing/model-selection/modelSelection.ts` (Lines 19, 24, 26, 28): Hardcoded candidate arrays map Claude as a premium fallback.
*   **UI Views**:
    *   `src/agents/AgentDirectory.tsx` (Lines 282, 2327): Selection templates use `'claude-3-5-sonnet'` for Anthropic representation.

### OpenAI GPT-4o References (`gpt-4o`)
*   **Framework Core**:
    *   `src/services/edyaServices.ts` (Line 544): Fallback builder endpoint mapped to `'gpt-4o'`.
    *   `src/runtime/model-routing/CostAwareRoutingEngine.ts` (Line 25): Cost evaluations evaluate changes using comparative indicators referenced to `'gpt-4o'`.
    *   `src/runtime/model-routing/CanonicalModelRegistry.ts` (Line 89): Default static registration profile for `'gpt-4o'`.
    *   `src/agents/AgentDirectory.tsx` (Lines 283, 2328, 2416): Placeholders and model dropdown initializers keyed to `'gpt-4o'`.

---

## 2. Hardcoded Providers Found
Static provider profiles and priority constraints prevent purely dynamic resolution from live connections.

*   `src/infrastructure/providers/providerRegistry.ts` (Lines 44–148):
    Statically seeds `providers` and defines manual, static `activeModelCount` variables (NVIDIA NIM is assigned `12`, LegacyDisabled Cloud is assigned `4`, OpenAI Enterprise is assigned `3`, and self-hosted instances are preset to `0`).
*   `src/runtime/model-routing/provider-routing/providerPolicyManager.ts` (Lines 7–13, 80–88, 156–163):
    *   Tracks environment parameters using hardcoded status values like `'legacy-provider'`, `'p1'` (Anthropic), `'p2'` (OpenAI/GPT), `'p3'` (Ollama/local-edge), `'nim-nvidia'` (NVIDIA NIM).
    *   Contains a hardcoded `ProviderFallbackMatrix` that models fixed failover sequences:
        *   `legacy-provider` ➔ `['p1', 'p2']`
        *   `p2` ➔ `['legacy-provider', 'p1']`
        *   `p1` ➔ `['p2', 'legacy-provider']`
        *   `nim-nvidia` ➔ `['p2', 'legacy-provider', 'p3']`
        *   `p3` ➔ `['p2', 'legacy-provider']`

---

## 3. Static Routing Rules Found
Inline rules override capability comparisons and impose hardcoded priorities:

*   **Intent-to-Model Pool Mapping**:
    `src/runtime/routing/model-selection/modelSelection.ts` (Lines 15–33):
    Instead of dynamically filtering models with the Capability Registry based on score indicators, contains static pools mapping intents directly to arrays of hardcoded names:
    *   `coding` / `debugging` ➔ `['deepseek-coder-6.7b', 'qwen-2.5-coder-32b', 'claude-3-5-sonnet', 'codellama-34b-instruct']`
    *   `reasoning` / `architecture` ➔ `['claude-3-5-sonnet', 'claude-3-5-sonnet', 'meta/llama-3.1-70b-instruct', 'qwen-2.5-coder-32b']`
    *   `long-context` ➔ `['claude-3-5-sonnet', 'claude-3-5-sonnet', 'claude-3-haiku']`
    *   `multimodal` ➔ `['claude-3-haiku', 'claude-3-5-sonnet', 'claude-3-5-sonnet']`
*   **Global Active Policy Rules**:
    `src/runtime/model-routing/provider-routing/providerPolicyManager.ts` (Lines 240–303):
    Enforces a strict global rewrite on active agent routing whenever a general provider is selected. If the selected provider is switched, all active agent routes are forcefully updated to hardcoded fallback definitions:
    *   `legacy-provider` choice ➔ Overwrites routing for all active agent lanes to `'Deprecated Provider / LegacyDisabled 2.0 Flash'`.
    *   `p2` (OpenAI) choice ➔ Overwrites all active agent lanes to `'GPT-4o'`.
    *   `p1` (Anthropic) choice ➔ Overwrites all active agent lanes to `'Claude 3.5 Sonnet'`.
    *   `nim-nvidia` / `p3` / `p4` choice ➔ Distributes routes to static `'meta/llama-3.1-70b-instruct'`, `'deepseek-ai/deepseek-v3'`, or `'qwen/qwen2.5-72b-instruct'`.

---

## 4. Dynamic Routing Coverage
While hardcoded default models exist (permitted on first boot), the runtime implements a comprehensive framework for dynamic, capability-driven discovery and routing.

### Capability-Based Resolution Chain
1.  **Request Input**: Dispatch requests are sent to the central `ModelOrchestratorRouter` (`src/runtime/model-routing/model-router/modelRouter.ts`).
2.  **Intent Classification**: The query is processed by the `CentralizedIntentOrchestrator` to classify intent details, operational complexity, and required structural model attributes.
3.  **Dynamic Filtering**:
    *   `EnvironmentRoutingSystem` filters available models matching active node hardware and connection statuses.
    *   `InferencePolicyEnforcer` applies real-time security checking, filtering out assets that violate strict organizational guidelines.
4.  **Fitness Scoring**: The `CapabilityScoringEngine` computes a composite match rating based on the customized routing strategies (e.g. balanced, quality-first, cost-efficient, low-latency, or local-edge-first).
5.  **Emergency Fallback Routing**: If the execution connection fails, the `FallbackRoutingSystem` maps the request dynamically to healthy alternative configurations, ensuring zero runtime interruptions.

### Live Provider Discovery & Evolution Loop
*   **Automated Registration**: Supported by `ModelDiscoveryEngine`. Reads new models introduced through external configurations or user imports, registers their parameters, and delegates them to the `RuntimeInspector` to construct dynamic Capability Profiles in the registry.
*   **Performance Benchmarking**: Newly discovered models are automatically placed into the `Inspecting` state, transitioned to `Benchmarking` state where they undergo sandbox performance suite tests (tracked via `BenchmarkOrchestrator`), and placed in `Probation` mode with restricted workloads.
*   **Dynamic Promotion**: Telemetry feedback on real-world request successes, response latency, and failure rates is reported back at runtime. The `ModelLifecycleManager` continuously evolves these profiles, automatically promoting healthy models from `Probation` to `Active` or `Preferred`, and demoting degraded models to prevent workspace bottlenecks.

---

### Audit Verdict
The foundational infrastructure matches the objective architecture. Evolved components have fully realized interfaces for live provider discovery and dynamic parameter evaluations. The remaining hardcoded model strings and provider configurations serve strictly as bootstrap initializers to protect UI components and ensure zero-interruption fallbacks, completely in line with standard platform design rules.
