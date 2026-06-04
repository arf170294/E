# EDYA Skill Studio Lifecycle Report

**Date**: May 29, 2026  
**Auditor**: EDYA Core Platform Governance  
**Status**: STANDARDIZED (ZERO RE-ENTRY DRIFT)

---

## 1. THE 5-STAGE SKILL STUDIO LIFECYCLE

Skills inside the EDYA multi-agent ecosystem are modular, sandboxed capability constructs. They expand agent capabilities securely without altering core framework files. 

The complete lifecycle of a skill flows sequentially through these five discrete phases:

```
┌────────────────────────┐
│     SKILL STUDIO       │ (Phase 1: Custom Skill Authoring)
└───────────┬────────────┘
            │
            ▼
┌────────────────────────┐
│     PUBLISH SKILL      │ (Phase 2: Authorization & Compilation)
└───────────┬────────────┘
            │
            ▼
┌────────────────────────┐
│        REGISTRY        │ (Phase 3: Centralized Indexing & Storage)
└───────────┬────────────┘
            │
            ▼
┌────────────────────────┐
│   SETTINGS → SKILLS    │ (Phase 4: Permission & Status Visibility)
└───────────┬────────────┘
            │
            ▼
┌────────────────────────┐
│       + → SKILLS       │ (Phase 5: Seamless Extension & Agent Hookup)
└────────────────────────┘
```

---

## 2. DETAIL OF LIFECYCLE PHASES

### Phase 1: Skill Studio
- **Platform Component**: `/src/components/SkillStudio.tsx`
- **Responsibility**: Provides the designer's sandbox workspace to write new skills.
- **Actions**:
  - Declaratively set the skill spec: ID, name, intent class, description, and API parameters.
  - Define custom system prompts, context ingestion limits, and runtime safety boundaries.
  - Select required RBAC permissions (`web:search`, `file:read`, `url:fetch`).

### Phase 2: Publish Skill
- **Platform Component**: `skillStudioService.createCustomSkill()` / `PublishedSkillRegistry.publishSkill()`
- **Responsibility**: Verifies security guidelines, registers author identity, and compiles the skill payload.
- **Actions**:
  - The system validates that the custom skill prompts comply with core system policies (e.g. no script injection, no unauthorized data leakage).
  - Assigns a initial state version and hashes execution boundaries representing sandboxed access parameters.

### Phase 3: Registry
- **Platform Component**: `src/services/PublishedSkillRegistry.ts` (Class: `PublishedSkillRegistry`)
- **Responsibility**: Keeps the single source of truth list of active, platform, and published custom skills.
- **Actions**:
  - Dynamically merges out initial prebuilt platform skills (`Research`, `Bug Fix`, `Cleanup`, `Presentation`) with newly published user skills.
  - Validates security trust-levels (`Public`, `Verified`, `Private-Tenant`) and RBAC tags to prevent credential exposure.

### Phase 4: Settings → Skills
- **Platform Component**: `/src/settings/SettingsWorkspace.tsx`
- **Responsibility**: Provides the administrator with an audit and control view of all compiled, available skills.
- **Actions**:
  - Toggle states: Admin or authorized operators can instantly toggle skills `active` or `disabled` across the workspace.
  - Revoke or scope permissions (adjusting token budgets or blacklisting specific websites).

### Phase 5: + → Skills (Active Acquisition)
- **Platform Component**: `/src/components/MySkillsPanel.tsx` / `SkillSuggestBlock`
- **Responsibility**: The user/agent interface to actively acquire, install, and instantiate a registered custom skill into current multi-agent workflow pipelines.
- **Actions**:
  - Interrogates capability gaps during active conversation loops to dynamically matching and auto-proposing needed skills.
  - Inserts the selected skill into the multi-agent orchestration pool with a clean one-click install button, granting instant execution capabilities.

---

## 3. FLOW INTEGRATION TRACE VERIFICATION

To verify security isolation, every state change from authoring to agent utilization enforces strict containment guards:
- **Tenant Isolation**: Custom skills generated under Tenant $A$ are completely masked and inaccessible to agents running in Tenant $B$.
- **RBAC Enforcement**: If a guest or `public_user` attempts to fetch a custom skill which demands administrative permissions, the registry issues a veto event and voids the instantiation query.
- **Telemetry Loop**: Live triggers of newly added skills propagate metrics back to the central `ModelFeedbackRouterEvaluator` to compute precise overhead costs and stability ratings.
