# EDYA Repository Linking & Locking Report
**System Layer Version:** v1.1.0-RC3  
**Classification:** STRICTLY CONFIDENTIAL — CORE OPERATIONS GOVERNANCE  

---

## Executive Summary
This report formalizes the architectural separation, assignment, and locking of source code repositories inside the EDYA Engine workspace clusters. To meet stringent compliance specifications and prevent code duplication, credential leakages, or unauthorized ownership drift, all repository assignments have been hardened with deterministic locking state-machines.

Once a Git repository is assigned to an active project/build, its relationship is **irreversibly locked**. Any subsequent modifications to ownership type, URL configuration, or linkage assignments are strictly disallowed for general operators, preserving a clean auditing lineage.

---

## Architecture Flow Mapping
```
   [ Repository Configured / Connected ]
                     │
                     ▼
          [ Option A: Created New ]  ──►  Visibility: Private (Default)
          [ Option B: Linked Exist ] ──►  Verification: Owner Type Checked
                     │
                     ▼
          [ Project Relationship ]
                     │
                     ▼
            [ LINKED & LOCKED ]
      ───────────────────────────────
      - No URL Substitutions Allowed
      - No Owner Swapping Permitted
      - No Ad-hoc Disconnections
```

---

## Core Specification Implementation Matrix

### 1. Platform & Personal Git Isolation
*   **Platform Git Connections:** Restricted exclusively to system repositories (`ownerType = 'organization'`) owned by **EDYA Organization** which template, model, and deploy core enterprise engines. Super Admins configure and maintain access coordinates.
*   **Personal Git Connections:** Restricted to public/individual user environments (`ownerType = 'personal'`) with dedicated isolated tokens. Credential tables are stored in secure isolation, blocking access cross-pollution.

### 2. Assignment Rules
*   **System (Organization) Users:** All generated repositories default to **Private** and are hosted under Platform Git coordinates using system-owned OAuth2 / PAT configurations.
*   **Public Users:** All new repository templates default to **Private** visibility with NO exceptions. Public visibility requires manual, deliberate override.

### 3. Locking Policies
*   **Locked Parameters (Immutable):**
    *   Change Repository URL (`linkedRepositoryUrl`) — Blocked
    *   Change Repository Owner (`ownerType`) — Blocked
    *   Disconnect Repository Link — Blocked
    *   Replace Repository / Swap Link — Blocked
    *   Transfer Ownership Authority — Blocked
*   **Allowed Parameters (Read-Only):**
    *   View Repository URL
    *   Open Repository Target
    *   Verify Registered Branch
    *   Query Visibility Audit Trails

---

## Role & Permission Enforcement Matrix

| Role Designation | Link Repo | Create Repo | Unlock Link | Reassign Repo | Transfer Owner | Archive Link |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Super Admin** | Active | Active | Active | Active | Active | Active |
| **Admin** | Read-Only | Read-Only | Blocked | Blocked | Blocked | Blocked |
| **Developer** | View-Only | View-Only | Blocked | Blocked | Blocked | Blocked |
| **Public User** | Locked (Own) | Locked (Own) | Blocked | Blocked | Blocked | Blocked |

---

## Audit Logs Spec Reference
All actions executed within the repository governance interface push structured entries to the immutable ledger:
1.  **Repository Linked:** Emitted when project to repository connection concludes.
2.  **Repository Locked:** Secondary automated trace enforcing cryptographic lock gates.
3.  **Repository Unlock:** Emitted when Super Admin issues lock bypasses.
4.  **Repository Transfer:** Emitted on administrative registry/permission transfers.
5.  **Repository Reassignment:** Emitted on Super Admin workspace relocations.
