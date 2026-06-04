# EDYA CLEANUP CONFIDENCE REPORT
**Algorithmic Scoring Engine for Workspace Refactoring Actions**

---

### 1. The Confidence Calculation Formula
The `CleanupConfidenceEngine` calculates the exact probability that a target code block or asset is completely stale, unused, or duplicate. It uses a multifaceted static analysis formula:

$$Confidence = w_1 \cdot ReferenceCount + w_2 \cdot IdleTime + w_3 \cdot RedundancySimilarity$$

```
   [0 Reference Detected] ---------> ( +50% Confidence )
   [Idle for > 15 Cycles] ---------> ( +25% Confidence )
   [Similarity Match > 80%] -------> ( +23% Confidence )
   -----------------------------------------------------
   Total Cleanup Confidence:        (  98% [Unused Block] )
```

---

### 2. Confidence Tier Classification
Scored results are categorized into four distinct confidence levels:

#### Tier A: 90% - 100% (High Confidence Unused)
* **Description**: Stale preview images, orphaned modules, and completely unreferenced imports.
* **Consent Requirement**: Low risk, simplified one-click human approval is sufficient to clean.

#### Tier B: 75% - 89% (Highly Likely Stale / Redundant)
* **Description**: Near-duplicate helper function declarations, unapplied styling layers.
* **Consent Requirement**: Normal review with visual git-diff inspect panel.

#### Tier C: 50% - 74% (Partially Referenced / Duplicate)
* **Description**: Modules that appear redundant but could be loaded dynamically.
* **Consent Requirement**: Strong manual verification, multi-step checking required.

#### Tier D: <50% (Uncertain / High Risk)
* **Description**: Critical backend infrastructure interfaces, hooks, or session stores.
* **Consent Requirement**: Strict block for public users. Only structural operators can authorize.
