import { ProtectedFileInfo, CodePatch, PatchConflict } from "./types";

export class ProtectedFileManager {
  private protectedFilesList: Map<string, ProtectedFileInfo> = new Map();

  constructor() {
    this.registerFile("/src/services/apiGateway.ts", "api");
    this.registerFile("/src/services/authProvider.ts", "auth");
    this.registerFile("/src/runtime/telemetry/runtimeTelemetry.ts", "governance-policy");
  }

  public registerFile(path: string, category: ProtectedFileInfo['category']) {
    this.protectedFilesList.set(path, {
      path,
      category,
      lastModifiedBy: "System Governance",
      isOverwritable: false,
      checksum: `sha256-mock-${Math.floor(Math.random() * 999999)}`
    });
  }

  public getProtectedFiles(): ProtectedFileInfo[] {
    return Array.from(this.protectedFilesList.values());
  }

  public isFileProtected(path: string): boolean {
    const file = this.protectedFilesList.get(path);
    return file ? !file.isOverwritable : false;
  }

  public toggleProtection(path: string, setOverwritable: boolean) {
    const file = this.protectedFilesList.get(path);
    if (file) {
      file.isOverwritable = setOverwritable;
    }
  }
}

export class DiffAwareRegenerator {
  /**
   * Evaluates the differences between a generated code block and an incoming layout update.
   */
  static generateDiffPatch(
    filePath: string,
    originalCode: string,
    updatedLayoutCode: string
  ): CodePatch {
    // Standard mock AST-aware delta differential builder
    return {
      path: filePath,
      originalContent: originalCode,
      targetContent: originalCode,
      replacementContent: updatedLayoutCode,
      mode: 'patch'
    };
  }
}

export class RegenerationConflictResolver {
  /**
   * Scans patch ranges to detect conflicts against developer-customized lines.
   */
  static detectConflicts(filePath: string, patch: CodePatch, developerEditedCode: string): PatchConflict[] {
    const conflicts: PatchConflict[] = [];

    // If developer edited something that we are trying to patch
    if (developerEditedCode.includes("// CUSTOM DEVELOPER logic") && patch.replacementContent.includes("// AUTO-GENERATED")) {
      conflicts.push({
        filePath,
        line: 42,
        targetExcerpt: "// CUSTOM DEVELOPER logic added locally.",
        incomingExcerpt: "// AUTO-GENERATED refreshed components schema layout.",
        resolved: false
      });
    }

    return conflicts;
  }
}

export class RuntimePatchEngine {
  /**
   * Merges incoming design adjustments into the safe code zones
   */
  static applySafePatch(
    filePath: string,
    originalCode: string,
    patch: CodePatch,
    protectionManager: ProtectedFileManager
  ): { code: string; success: boolean; reason?: string } {
    if (protectionManager.isFileProtected(filePath)) {
      return {
        code: originalCode,
        success: false,
        reason: `REGISTRATION VIOLATION: File at '${filePath}' is marked as protected against generative overwrites. Bypass denied.`
      };
    }

    // Apply patch replacement
    return {
      code: patch.replacementContent,
      success: true
    };
  }
}

export class RollbackSnapshotManager {
  private history: Record<string, string[]> = {}; // Map of filePath -> historic snapshots

  public saveSnapshot(filePath: string, content: string) {
    if (!this.history[filePath]) {
      this.history[filePath] = [];
    }
    // Limit to last 5 historic edits
    if (this.history[filePath].length >= 5) {
      this.history[filePath].shift();
    }
    this.history[filePath].push(content);
  }

  public getHistoryCount(filePath: string): number {
    return this.history[filePath]?.length || 0;
  }

  public rollbackToLatest(filePath: string, currentContent: string): { content: string; success: boolean } {
    const snapshots = this.history[filePath];
    if (!snapshots || snapshots.length === 0) {
      return { content: currentContent, success: false };
    }
    const previous = snapshots.pop()!;
    return { content: previous, success: true };
  }
}
