# EDYA Routing Hierarchy Report

**Date**: May 29, 2026  
**Auditor**: EDYA Core Platform Governance  
**Status**: STANDARDIZED (ZERO RE-ENTRY CONFLATION)

---

## 1. ROUTER OWNERSHIP & RESPONSIBILITY MATRIX

The EDYA platform utilizes a highly modular multi-layered routing ecosystem where every router holds exclusive, non-overlapping ownership of specific request lifecycle domains.

| Class Name | File Location | Subsystem Domain | Specific Responsibility |
| :--- | :--- | :--- | :--- |
| `ConversationRouter` | `/src/runtime/conversation/conversation-routing/conversationRouter.ts` | Intent Classification & Processing | Parses request strings for semantic intent category mapping, allocating required model types. |
| `ModelOrchestratorRouter` | `/src/runtime/model-routing/model-router/modelRouter.ts` | Model Assignment | Serves as the master authority for model candidate scoring, policy compliance checks, and fallback triggers. |
| `GPUExecutionRouter` | `/src/runtime/model-routing/distributedTopology.ts` | Hardware Infrastructure Assignment | Evaluates available VRAM, card temperature, local GGUF models vs SaaS hosts, and routes tasks to optimal nodes. |
| `OrchestrationRouter` | `/src/services/orchestrationRouter.ts` | Lifecycle Orchestration Gateway | Handshakes with front-end UI panels, coordinates multi-agent workers, and maintains session checkpoints.|
| `CostAwareInferenceRouter` | `/src/services/AgentExecutionGovernor.ts` | Cost Control Operations | Optimizes system prompt structures, filters redundant history segments, and verifies consumption constraints. |
| `ToolRouter` | `/src/services/tools/toolRouter.ts` | Tool Invocation Handling | Controls secure execution sandbox boundaries during model-driven custom script/tool calls. |
| `ModelFeedbackRouterEvaluator` | `/src/runtime/learning/routing-feedback/routingFeedback.ts` | Telemetry & Reinforcement Learning | Analyzes model output quality, tracks latency/failures, and dynamically updates scores in the capability table. |

---

## 2. SEQUENCE OF ORDER OF EXECUTION

When an agent requests inference, the task lifecycle moves sequentially down the hierarchy to guarantee that routing decisions are policy-compliant, resource-optimized, and resilient to failure.

### 6-Step Execution Pipeline Timeline

```
     ┌────────────────────────┐
     │         PROMPT         │ (User / Agent Task Initiated)
     └───────────┬────────────┘
                 │
                 ▼
     ┌────────────────────────┐
     │    INTENT ANALYSIS     │ (Conversation / Objective Classifier)
     └───────────┬────────────┘
                 │
                 ▼
     ┌────────────────────────┐
     │  CAPABILITY SELECTION  │ (Capability Registry Requirements Audit)
     └───────────┬────────────┘
                 │
                 ▼
     ┌────────────────────────┐
     │    MODEL SELECTION     │ (Model Registry Score Matching)
     └───────────┬────────────┘
                 │
                 ▼
     ┌────────────────────────┐
     │   PROVIDER SELECTION   │ (Execution Provider Safety & Isolation)
     └───────────┬────────────┘
                 │
                 ▼
     ┌────────────────────────┐
     │       EXECUTION        │ (Sandbox Runtime Process Container)
     └────────────────────────┘
```

1. **Step 1: Prompt Input**
   - **Trigger**: The endpoint accepts an incoming raw task prompt frame, capturing transaction identifiers, user roles, and historical session logs.
2. **Step 2: Intent Analysis**
   - **Router**: `ConversationRouter` & `IntentClassifier`
   - **Function**: Decodes semantic intent mappings (e.g. classification parameters to identify if task is an agent-coordination, code-generation, simple-chat, or tool-invocation workload).
3. **Step 3: Capability Selection**
   - **Router**: `CapabilityRegistry`
   - **Function**: Evaluates the decoded intent to extract exact processing requirements (e.g. `coding`, `reasoning`, `low-latency-inference`, or `multimodal-capability`) and pulls minimum compliance matrices.
4. **Step 4: Model Selection**
   - **Router**: `ModelOrchestratorRouter`
   - **Function**: Rates all models mapped inside the catalog on matching capabilities, balancing performance profiles with inference cost boundaries to nominate the candidate engine.
5. **Step 5: Provider Selection**
   - **Router**: `GPUExecutionRouter` & `ProviderRuntimeIsolationGovernor`
   - **Function**: Verifies available providers (e.g. local Ollama, Cloud SaaS, NVIDIA NIM, or HF Hub endpoints). If operating in restricted testing mode with a `public_user` token, it culls premium providers and dynamically binds to authorized gateways.
6. **Step 6: Execution**
   - **Router**: `ToolRouter` & `SanboxExecution` / `vLLM` / `Ollama-Local`
   - **Function**: Handles the live text or tool generation, enforcing container runtime locks, tracking token boundaries, and flowing timing telemetry back into the feedback loop.

---

## 3. ELIMINATION OF INTER-ROUTER DRIFT

To enforce strict change control, inter-router operations follow a unidirectional command pattern:
- **Zero Circular Reference**: A child router (like `GPUExecutionRouter`) is forbidden from recalling or triggers upstream decision flows in `ModelOrchestratorRouter`.
- **Stateless Transfers**: Routers pass explicit, typed parameter frames (`ModelRoutingDecision`, `ModelProfile`) instead of sharing global state singletons directly, preventing transaction isolation bypasses.
