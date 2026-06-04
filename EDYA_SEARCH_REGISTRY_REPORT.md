# EDYA SEARCH REGISTRY REPORT
===================================================
Document Reference: EDYA-SRCH-REG-01
Classification: ARCHITECTURE REGISTRY DICTIONARY
Status: COMPLETED & REGISTERED

## 1. Registry Architecture
The central `SearchRegistry` acts as the single source of truth for all queryable indexes across EDYA. Scopes are registered on mount (dynamic lifecycle) or declared on boot, ensuring zero database-write desynchronization or shadow index maps.

## 2. API Signature Definition
```typescript
interface SearchScope<T = any> {
  id: string;                      // Unique global scope identifier
  name: string;                    // Human-readable scope name
  entities: () => T[];             // Lazy evaluation function to fetch base items
  searchableFields: (keyof T | string)[]; // Fields targeted by search matching
  metadata?: {
    idField?: string;              // Maps base item primary key Id
    titleField?: string;           // Primary visual header
    subtitleField?: string;        // Subtext visual label
    tagsField?: string;            // Property or tag arrays
    icon?: React.ComponentType;    // Visual representation
  };
}
```

## 3. Scope Property Index Registry Specs

### Scope A: `workforce_design` (AI Profiles)
- **ID Field**: `id`
- **Fields Index**: `name`, `role`, `capabilities`, `assignedSystem`, `modelId`, `status`
- **Primary Icon**: `Users`

### Scope B: `workforce_runtime` (Runtime Registry)
- **ID Field**: `id`
- **Fields Index**: `id`, `name`, `role`, `status`, `assignedSystem`, `modelId`
- **Primary Icon**: `Activity`

### Scope C: `system_users` (System Governing Identities)
- **ID Field**: `id`
- **Fields Index**: `email`, `full_name`, `role`
- **Primary Icon**: `Users`

### Scope D: `marketplace_agents` (Marketplace Prebuilts)
- **ID Field**: `id`
- **Fields Index**: `name`, `shortDesc`, `category`, `publicCategory`, `capabilities`
- **Primary Icon**: `Globe`

### Scope E: `projects` (Workspace Projects)
- **ID Field**: `id`
- **Fields Index**: `name`, `description`
- **Primary Icon**: `Folder`

### Scope F: `chats` (Interaction History)
- **ID Field**: `id`
- **Fields Index**: `title`, `type`
- **Primary Icon**: `MessageSquare`

### Scope G: `workflows` (A-Agent Workflows)
- **ID Field**: `id`
- **Fields Index**: `title`, `description`, `status`, `priority`
- **Primary Icon**: `Layers`

---
*Verified by: EDYA Central Registry Authority*
