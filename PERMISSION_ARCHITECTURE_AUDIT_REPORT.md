# EDYA — PERMISSION ARCHITECTURE AUDIT REPORT

**Date of Audit**: May 30, 2026  
**Auditor**: AI Coding Agent — AI Studio Build  
**Subject**: System-wide Permission Architecture Validation  
**Target Scope**: EDYA Chat, EDYA Engine, Settings ➔ Permissions, Voice Inputs, and File/Media Upload Handlers  
**Compliance Standard**: EDYA Platform Constitution / Scope Discipline (Audit-Only Mandate)

---

## 1. EXECUTIVE SUMMARY

An exhaustive review of the codebase was conducted to evaluate the consistency, centralization, and architectural robustness of permission-handling routines across the EDYA.ai Platform. The audit specifically focused on two parallel permission schemas:
1. **Role-Based Access Control (RBAC)**: Fine-grained feature gates, security bounds, and tenant-level resource permissions.
2. **Device Hardware / Browser Permissions**: Asynchronous detection, verification, and active status tracking for user hardware inputs (Microphone, Camera, and Photo/Gallery Access).

### Key Assessment Goal
Verify whether all permission evaluation, query, and execution logic flows from a **Single Source of Truth** or if structural duplication, state drift, and component-specific hardcoding undermine runtime governance.

### Core Verdict
- **Role-Based Access Control (RBAC)**: Successfully centralized under `EDYAPermissionService` (instantiated as `permissionService` in `src/services/permissionService.ts`). Component and route gates consistently ingest permissions from this single authority.
- **Device Hardware & Browser Permissions**: **Fragmented and duplicated**. Hardware permission validation is distributed across local component states, multiple window event listeners, redundant queries, and component-specific try/catch handlers. There is a lack of a unified hardware/device permissions subsystem or hook, resulting in architectural drift and inconsistent error-handling thresholds across sub-modules.

---

## 2. DUPLICATE PERMISSION LOGIC FOUND

The audit uncovered several critical duplicate implementation paths and local hardcodings where hardware validation bypasses central orchestration:

### A. Repetitive Browser Permission Probing (`navigator.permissions.query`)
The system queries browser-hardware permission state asynchronously using identical calls in two non-adjacent locations:
1. **Global App Scope**: `src/App.tsx` (lines 2088-2122) inside the main window-focus `useEffect` hook.
2. **Local Settings Panel Scope**: `src/components/PermissionsSettingsPanel.tsx` (lines 56-115) inside `probePermissions()` inside a standalone window-focus `useEffect` hook.

*Impact*: Dual event listeners are bound to the window `focus` event, setting state simultaneously in separate contexts. This leads to redundant background processing and overlapping queries on the native browser layer.

### B. Isolated Local Voice Recording Bypass in Sub-components
While overall voice inputs trigger modal handling, a major architectural bypass resides within `BuildChatPanel.tsx`:
1. **Platform Level**: Both `toggleChatVoiceRecording` (lines 2124-2170) and `toggleBuildVoiceRecording` (lines 2287-2345) in `src/App.tsx` correctly verify permissions against the parent-controlled `micStatus` state value and launch standard help dialogues on blocked results.
2. **Sub-component Level**: `BuildChatPanel.tsx` contains its own isolated implementation of `toggleVoiceRecording` (lines 147-294). This method **completely bypasses** parent indicators and does not check the central `micStatus` state. It immediately requests hardware stream capture via `navigator.mediaDevices.getUserMedia({ audio: true })`, using isolated local try/catch logic to output local component error strings rather than calling the standard help/blocking overlays.

*Impact*: Introducing localized permission validation in a sub-component bypasses the global configuration rules. If a user has blocked microphone rights, clicking voice input in `BuildChatPanel.tsx` triggers a silent native crash followed by a generic error string, failing to trigger the help instructions or the unified permission modal used elsewhere.

---

## 3. PERMISSION STATE CONSISTENCY REPORT

The table below synthesizes how different functional domains reference permission indicators and tracks state consistency:

| Domain | Underlying State Authority | Query Detection Strategy | Help Action Alignment | Risk Level |
| :--- | :--- | :--- | :--- | :--- |
| **Settings ➔ Permissions** | Private parent state callback updating `App.tsx` | Redundant query probing via local listeners (`PermSettingsPanel` loop) | Direct access to native popup modal guidelines | **Low (Slight Redundancy)** |
| **EDYA Chat (Parent Input)** | `micStatus` (Main React context) | Unified global focus listener queries | Opens `activePermissionBlockedModal` | **Aligned** |
| **EDYA Chat (BuildChatPanel)** | Standalone component local state (`voiceState`) | None (Directly commands `getUserMedia` action) | Generic inline raw text print (No modal access) | <span style="color:#ef4444; font-weight:bold;">High (State Drift / UX Split)</span> |
| **EDYA Engine (Voice Input)** | `micStatus` (Main React context) | Unified global focus listener queries | Opens `activePermissionBlockedModal` | **Aligned**|
| **Upload Files (Chat Plus Menus)** | `photosStatus` / `cameraStatus` | Direct state inspection before input clicks | Opens `activePermissionBlockedModal` | **Aligned** |
| **Upload Files (Engine Plus Menus)** | `photosStatus` / `cameraStatus` | Direct state inspection before input clicks | Opens `activePermissionBlockedModal` | **Aligned** |

### Detailed Vulnerability Analysis

1. **Duplicate Permission Hooks**: No unified React context hook exists for hardware permissions (e.g., `useDevicePermissions`). Instead, state is maintained as piece-wise primitive variables inside `src/App.tsx` and duplicated in components that accept it as props.
2. **Permission State Drift**: Since `BuildChatPanel` manages recording independently of the parent orchestration block, the application can believe microphone state is "Not Requested" or "Allowed" while the sub-component experiences real-time device blocking, resulting in desynchronized UI updates.
3. **Hardcoded State Fallbacks**: If `navigator.permissions.query` fails or is unsupported (e.g., inside restricted device sandboxes), both components fall back to inline-enumerated device checks. These fallback pathways are duplicated and written using distinct algorithms in each file.

---

## 4. ARCHITECTURAL RESOLUTION BLUEPRINT
*(Recommendations for future structural refactoring — Note: No files were changed during this audit in compliance with the "No-Modification" instruction).*

To transition the platform to a strict **Single Source of Truth**, the following refactoring roadmap is recommended:

```
                  ┌─────────────────────────────────────┐
                  │      Unified Permissions Hook       │
                  │       useDevicePermissions()        │
                  └──────────────────┬──────────────────┘
                                     │
           ┌─────────────────────────┼─────────────────────────┐
           ▼                         ▼                         ▼
┌────────────────────┐    ┌────────────────────┐    ┌────────────────────┐
│      EDYA Chat     │    │    EDYA Engine     │    │ Settings ➔ Perms   │
│ (BuildChatPanel)   │    │    (Voice Input)   │    │  (SettingsPanel)   │
└────────────────────┘    └────────────────────┘    └────────────────────┘
```

1. **Consolidate with a Custom Hook (`useDevicePermissions`)**:  
   Extract all device checking, state variables, and window focus listeners into a single reusable hook. This hook will centrally query state, handle device changes, handle fallback enumerate devices, and return standard attributes.
2. **Decouple Settings Testing from Local State**:  
   Modify `PermissionsSettingsPanel` to consume status variables directly from the new unified hook rather than triggering overlapping listeners on document focus.
3. **De-duplicate Hardware Recording Wrappers**:  
   Standardize `toggleVoiceRecording` such that sub-components like `BuildChatPanel` receive state wrappers and modal callbacks from a top-level provider rather than executing raw hardware captures locally.
