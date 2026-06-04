# Agent Instructions

## Terminology & Project Conventions
- **CHAT**: Refers to the `edya_chat` system and associated logic/types.
- **BUILD**: Refers to the `edya_build` system and associated logic/types.
- **Service Naming**: The primary generation service is `edyaServices.ts`.
- **Dark Mode Support**: Always use CSS variables from `src/index.css` (e.g., `var(--color-bg-primary)`, `var(--color-text-primary)`) instead of hardcoded hex values, `white`, or `black`.
- **Automatic Theme Application**: When adding new pages, views, or components, ensure they support dark mode by default using the aforementioned theme variables.
- **Tailwind Classes**: Prefer theme-aware Tailwind classes that reference CSS variables if available, or use the `dark:` prefix for specific dark mode adjustments that cannot be handled by variables alone.

## Navigation & Routing Governance
- **Canonical Navigation Authority**: Main navigation items of the primary left sidebar inside `src/App.tsx` must be declared statically within `navigation` representing strictly the visible views. There must be **NO parallel shadow arrays**, dynamic filtering out of forbidden top-level items with inline `.filter()` calls, or hidden sidebar reconstruction.
- **EDYA Hub Panel Mapping**: The authoritative mapping of EDYA Hub domains (e.g., AI Workforce, AI Operations, AI Infrastructure, Governance, etc.) resides strictly in `src/config/constants.ts` under their respective maps (`WORKFORCE_RUNTIME_MAP`, `EDYA_CORE_MAP`, etc.). No secondary routing engines or custom components are allowed to redefine or clone these groupings.
- **Singular View Ownership**: Every feature domain handles its own rendering and state. Workforce panels must not re-render infrastructure control forms, and Runtime monitoring must not duplicate low-level server tables owned by Infrastructure. Guard panels with unified permission checks to prevent routing drift.

## Root Orchestration & Composition Governance
- **Composition-Only Core Shell**: `App.tsx` must act strictly as a lightweight composition layer. It must focus purely on initial bootstrapping, global context providers, error boundaries, the main outer layout, and primary routing mappings.
- **No Embedded Domain Logic**: `App.tsx` is forbidden from housing deep operational logic, state machines, or nested rendering trees belonging to individual features or domains (e.g., Workforce, Infrastructure, Governance, or Intelligence). These trees must remain enclosed within their domain-owned boundaries.
- **Central Modal Isolation**: Do not accumulate modal structures or wizards at the root. Extract these into specific standalone modules to ensure root files remain slim and robust.
- **Unified Interface Communication**: Services and domain components must communicate via clean persistence layers and event hooks rather than coupling directly to root state handlers.

## Terminology Harmonization & Semantic Governance
- **One Concept = One Term**: Establish standard platform nomenclature where duplicate aliases are disallowed. Avoid blending overlapping concepts (e.g., do not mix "Runtime Environment" with "Infrastructure Execution Engine").
- **Canonical Term mapping**:
  - Use `edya_chat` for the conversational engagement layer.
  - Use `edya_build` for the main workspace code synthesis engine.
  - Register all telemetry metrics under distinct "Infrastructure" vs "Operations" headers.
- **No Invisible Alias Drift**: Restrict developer components from inventing secondary local nomenclature. Frontends and client APIs must maintain full alignment with server telemetry structures.

## Registry & Context Coherence
- **Single Registry Ownership**: Each registry structure (e.g., model registries, connector registries, tool registries) must be owned exclusively by its canonical domain (e.g., Connector Registry belongs strictly to AI Infrastructure / `infra_control`). Do not duplicate or spin up secondary registries inside other domains.
- **Unified Provider Chain**: There must be exactly one context provider chain at the root of the app. Never create shadow context providers or redundant providers for the same dataset.
- **Single Source of Truth for Inventories**: All physical and virtual assets (models, integrations, sandboxes, variables) must pull from a single authoritative database/service. Avoid maintaining separate inline frontend lists that run parallel to the service layer.
- **No Duplicate Orchestration Maps**: Mappings like `WORKFORCE_RUNTIME_MAP`, `EDYA_CORE_MAP`, inside `src/config/constants.ts` serve as the singular authority for EDYA Hub's panels. No duplicate mapping configuration is allowed to bypass these objects.

## Persistence & State Governance
- **Unified Persistence Chain**: All transaction and persistence operations must route through a singular canonical service hierarchy to prevent asynchronous state duplication and dual-write desynchronization.
- **Local Storage Delegation**: Use of browser storage or cache adapters must be handled explicitly through dedicated providers instead of ad-hoc scripts inline to ensure transactional safety.
- **No Shadow Writes**: Feature views and controllers are strictly forbidden from writing to parallel cache files, mock databases, or redundant local storage keys without coordinating with the primary state synchronization layer.
- **Deterministic Sync Boundaries**: Read-write telemetry structures, workspace files, and historical logs must synchronize across defined boundaries with strict fallback/transaction strategies.

## Runtime Kernel & Execution Governance
- **Single Execution Authority**: All multi-agent, simulation, and model evaluations must run through the canonical `/src/services/runtimeService.ts` and the `OrchestrationTaskQueue` instance inside `/src/runtime` to guarantee deterministic concurrency.
- **Unified Schedulers & Telemetry**: Never implement shadow task schedulers or parallel telemetry processors. Telemetry metrics and event-bus lines are registered strictly under the main `runtimeService` or its native platform telemetry observers.
- **Execution Queue Standards**: All transient workloads and retries must defer tasks to the core prioritized queue system, preventing asynchronous loop racing and dual-scheduling bottlenecks.

## Deployment Hardening & Operational Stability
- **Change Control Mandate**: No major architectural mutations are allowed without a formal project memory and ownership review. Keep focus on stability and performance over expansion.
- **Zero-Tolerance Regression Checking**: All releases must maintain zero-regression status on lint checking (`tsc --noEmit`) and production bundling (`npm run build`).
- **Resilient Fallback Enforcement**: All cross-system integrations must deploy active and passive error-handling strategies with discrete recovery intervals.

## EDYA Constitutional Integrity & Feature Governance
- **Mandatory 20 Rules Observance**: Every architectural, functional, or visual modification must strictly conform to the *EDYA Platform Constitution* (located in `/src/governance/EDYA_CONSTITUTION.md`).
- **Domain Gatekeeping**: No new code may be deployed before verifying its canonical domain ownership. Overlapping authority, shadow endpoints, and redundant caches are strictly prohibited.
- **Composition Standard**: Keep `App.tsx` completely free of business logic, serving exclusively as a modular coordinator.
- **Proposal-First Pipeline**: All automated modifications undergo a mandatory "Analyze ➔ Detect ➔ Propose ➔ Human Approval ➔ Apply ➔ Verify ➔ Rollback" sequence.
- **Zero Drift Validation**: Post-modification validation requires mandatory execution of `tsc --noEmit` and production build verification to ensure absolute codebase integrity.





