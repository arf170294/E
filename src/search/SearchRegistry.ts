import { LucideIcon } from 'lucide-react';

export interface SearchScope {
  id: string; // Unique scope identifier (e.g., 'workforce', 'skill_studio')
  name: string; // Human-readable name of the scope
  entities: any[] | (() => any[]); // Static array or dynamic data retriever function
  searchableFields: string[]; // Fields to analyze during search
  metadata?: {
    idField?: string; // Field representing unique entity ID (defaults to 'id')
    titleField?: string; // Field representing the main display title (defaults to 'name' or 'title')
    subtitleField?: string; // Field representing subtitle (defaults to 'description' or 'role')
    tagsField?: string; // Field containing tags or capabilities (e.g., 'capabilities', 'tags')
    categoryField?: string; // Field representing category (e.g., 'category')
    providerField?: string; // Field representing cloud/runtime provider (e.g., 'provider', 'runtimeProvider')
    statusField?: string; // Field representing status (e.g., 'status')
    icon?: LucideIcon; // Custom Lucide icon for display
    action?: (entity: any) => void; // Triggered when item is activated from search
  };
}

export class SearchRegistry {
  private static instance: SearchRegistry;
  private scopes: Map<string, SearchScope> = new Map();

  private constructor() {}

  public static getInstance(): SearchRegistry {
    if (!SearchRegistry.instance) {
      SearchRegistry.instance = new SearchRegistry();
    }
    return SearchRegistry.instance;
  }

  /**
   * Registers a new search scope. Overwrites if ID already exists to support live module updates.
   */
  public registerSearchScope(scope: SearchScope): void {
    this.scopes.set(scope.id, scope);
    console.log(`[EDYA SEARCH REGISTRY] Registered search scope: "${scope.name}" (ID: ${scope.id})`);
  }

  /**
   * Unregisters an existing search scope.
   */
  public unregisterSearchScope(id: string): void {
    if (this.scopes.has(id)) {
      this.scopes.delete(id);
      console.log(`[EDYA SEARCH REGISTRY] Unregistered search scope: ${id}`);
    }
  }

  /**
   * Fetches a specific search scope by its ID.
   */
  public getSearchScope(id: string): SearchScope | undefined {
    return this.scopes.get(id);
  }

  /**
   * Fetches all registered search scopes.
   */
  public getAllSearchScopes(): SearchScope[] {
    return Array.from(this.scopes.values());
  }

  /**
   * Helper to inspect current index states.
   */
  public getRegistrySummary() {
    return Array.from(this.scopes.values()).map(s => {
      const entityCount = typeof s.entities === 'function' ? s.entities().length : s.entities.length;
      return {
        id: s.id,
        name: s.name,
        entityCount,
        fields: s.searchableFields,
      };
    });
  }
}
