/**
 * EDYA Project Memory Service
 * Lightweight, continuous offline-first preparation for learning project naming rules,
 * patterns, preferred files, and successful sandbox patch history.
 */

export interface MemoryPreference {
  themeStyle: string;
  preferredComponents: string[];
  namingCasing: 'camelCase' | 'PascalCase' | 'snake_case';
  successfulPatchesCount: number;
  recentActiveFiles: string[];
  resolvedErrors: string[];
}

const MEMORY_KEY = 'edya_project_memory_foundations';

export const projectMemoryService = {
  getMemory(): MemoryPreference {
    if (typeof window === 'undefined') {
      return this.getDefaults();
    }
    const stored = localStorage.getItem(MEMORY_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        return this.getDefaults();
      }
    }
    return this.getDefaults();
  },

  getDefaults(): MemoryPreference {
    return {
      themeStyle: 'CSS Variable Theme-Aware (var(--color-bg-primary))',
      preferredComponents: ['functional hooks', 'motion icons', 'lucide-react'],
      namingCasing: 'PascalCase',
      successfulPatchesCount: 0,
      recentActiveFiles: ['App.tsx'],
      resolvedErrors: []
    };
  },

  saveMemory(mem: MemoryPreference) {
    if (typeof window !== 'undefined') {
      localStorage.setItem(MEMORY_KEY, JSON.stringify(mem));
    }
  },

  recordActiveFile(filename: string) {
    const mem = this.getMemory();
    const list = mem.recentActiveFiles.filter(f => f !== filename);
    list.unshift(filename);
    mem.recentActiveFiles = list.slice(0, 5);
    this.saveMemory(mem);
  },

  recordResolvedError(errorDesc: string) {
    const mem = this.getMemory();
    if (!mem.resolvedErrors.includes(errorDesc)) {
      mem.resolvedErrors.push(errorDesc);
      mem.resolvedErrors = mem.resolvedErrors.slice(-10); // Keep last 10
    }
    mem.successfulPatchesCount += 1;
    this.saveMemory(mem);
  },

  getAsPromptContext(): string {
    const mem = this.getMemory();
    return `
[LEARNED PROJECT MEMORY & PREFERENCES (LIGHTWEIGHT)]:
- Workspace Architectural Preference: ${mem.themeStyle}
- Preferred Import Styles: ${mem.preferredComponents.join(', ')}
- Component Naming Convention: ${mem.namingCasing}
- Successful Applied Sandbox Patches: ${mem.successfulPatchesCount}
- Active Files Worked On: ${mem.recentActiveFiles.join(', ')}
- Historic Resolved Sandbox Errors: ${mem.resolvedErrors.length > 0 ? mem.resolvedErrors.join(', ') : 'None yet'}
`;
  }
};
