# EDYA Platform Architecture Synchronisation Governance

This document contains the official architectural guidelines and enforcement model for **EDYA Architecture Synchronisation Governance**.

## 1. Core Mandate
- **Synchronised Alignment**: Any frontend change affecting terminology, representation, or UI views is strictly required to be matched by a corresponding rename of backend classes, folder trees, type systems, API endpoints, registries, and stores.
- **Single Source of Truth**: There must be NO hidden exceptions, partial renames, or shadow variables. The terms visible to end-users (e.g., "Skill Studio") must exactly match the entities developers encounter in the code (e.g., `skillStudioService.ts`, `CustomSkill`).

## 2. Terminology Transitions & Mappings

| Legacy Terminology | Native Architecture Realignment | Checked Context Level |
| :--- | :--- | :--- |
| **Marketplace** / `AgentMarketplace` | **Skill Studio** / `SkillStudio` | Frontend / Main Sidebar Panels / Services |
| `marketplaceAgentService` | `skillStudioService` | Service Files & Exports |
| `MarketplaceRegistry` / `MarketplaceAgents` | `PublishedSkillRegistry` / `Skills` | Backends / Stores / Mock Layers |
| `CustomAgent` / `PrebuiltMarketplaceAgent` | `CustomSkill` / `PrebuiltSkill` | Types / Config Interfaces |
| **Plugins** | **Skills** | Settings / Main App Layout |
| **ConnectedApps** | **Apps** / Integration Connectors | API Integration Connectors / Client Routers |

## 3. Governance Responsibilities

### Detect Terminology Drift
The Architecture Synchronisation Governance system periodically inspects the dynamic registration layers and file topologies of the platform:
1. **Frontend Terminology Drift Check**: Detect layout labels or titles referencing "Marketplace" or "Agent Marketplace" while the backing controller is designated "Skill" or "Skill Studio".
2. **Backend Terminology Drift Check**: Detect databases, keys, or class exports referencing outdated symbols.
3. **Stale Ownership Checking**: Verify that active workspace components align with the designated workspace administrators and ownership policies.
4. **Orphaned References**: Prevent references in configs referring to old paths or dead modules.

## 4. Legacy Cleanup Directives
No feature can be merged or deployed with "remnant" nomenclature. Developers should:
- Perform an automated `grep -rn` search for all instances of retired terms.
- Move static mock configurations, state objects, or utility hooks to their realigned service files.
- Completely remove obsolete files and unused classes immediately.
