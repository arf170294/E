import { SearchRegistry, SearchScope } from './SearchRegistry';

export interface SearchResultItem {
  scopeId: string;
  scopeName: string;
  entity: any;
  id: string; // Resolves to unique platform identifier
  title: string; // Standardized title
  subtitle?: string; // Standard subtitle
  tags?: string[]; // Standardized tag list
  status?: string; // Status indicators
  category?: string; // Categorical designations
  provider?: string; // Hardware or agent backend provider
  score: number; // Relevance matching score (higher is more relevant)
  icon?: any; // Display icon
  action?: () => void; // Active execution callback
}

export class GlobalSearchEngine {
  private static instance: GlobalSearchEngine;
  private searchCache: Map<string, { timestamp: number; results: SearchResultItem[] }> = new Map();
  private CACHE_TTL_MS = 1500; // Micro-caching to preserve keystroke rendering speed

  private constructor() {}

  public static getInstance(): GlobalSearchEngine {
    if (!GlobalSearchEngine.instance) {
      GlobalSearchEngine.instance = new GlobalSearchEngine();
    }
    return GlobalSearchEngine.instance;
  }

  /**
   * Safe text normalization helper to strip punctuation and handle casings.
   */
  public normalize(text: any): string {
    if (text === null || text === undefined) return '';
    if (typeof text !== 'string') text = String(text);
    return text
      .toLowerCase()
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, ''); // Clear accented letters
  }

  /**
   * Splits keywords to handle multi-word query queries accurately.
   */
  private tokenise(text: string): string[] {
    return this.normalize(text)
      .split(/[\s,._-]+/)
      .filter(t => t.length > 0);
  }

  /**
   * Search globally across all scopes, or restrict to a single scoped ID.
   */
  public query(searchString: string, targetScopeId?: string): SearchResultItem[] {
    const rawQuery = searchString || '';
    const cleanQuery = this.normalize(rawQuery);

    if (!cleanQuery) {
      return [];
    }

    // Check micro-cache
    const cacheKey = `${targetScopeId || 'global'}:${cleanQuery}`;
    const cached = this.searchCache.get(cacheKey);
    const now = Date.now();
    if (cached && now - cached.timestamp < this.CACHE_TTL_MS) {
      return cached.results;
    }

    const registry = SearchRegistry.getInstance();
    const scopesToSearch = targetScopeId 
      ? [registry.getSearchScope(targetScopeId)].filter((s): s is SearchScope => !!s)
      : registry.getAllSearchScopes();

    const queryTokens = this.tokenise(rawQuery);
    let masterResults: SearchResultItem[] = [];

    for (const scope of scopesToSearch) {
      const entities = typeof scope.entities === 'function' ? scope.entities() : scope.entities;
      if (!Array.isArray(entities)) continue;

      const metadata = scope.metadata || {};
      const idField = metadata.idField || 'id';
      const titleField = metadata.titleField || 'name';
      const subtitleField = metadata.subtitleField || 'description';
      const tagsField = metadata.tagsField || 'capabilities';
      const statusField = metadata.statusField || 'status';
      const categoryField = metadata.categoryField || 'category';
      const providerField = metadata.providerField || 'provider';

      for (const ent of entities) {
        if (!ent) continue;

        const rawId = String(ent[idField] || ent.id || ent.uuid || '');
        const id = this.normalize(rawId);
        
        const rawTitle = String(ent[titleField] || ent.title || ent.label || ent.name || '');
        const titleNormalized = this.normalize(rawTitle);

        const rawSubtitle = String(ent[subtitleField] || ent.subtitle || ent.desc || ent.shortDesc || ent.description || ent.role || '');
        const subtitleNormalized = this.normalize(rawSubtitle);

        // Fetch optional tags list
        let tags: string[] = [];
        const rawTags = ent[tagsField] || ent.tags || ent.capabilities || ent.toolsAccess || [];
        if (Array.isArray(rawTags)) {
          tags = rawTags.map(t => String(t));
        } else if (typeof rawTags === 'string') {
          tags = rawTags.split(',').map(t => t.trim());
        }

        const status = String(ent[statusField] || ent.status || ent.state || '');
        const category = String(ent[categoryField] || ent.category || ent.type || '');
        const provider = String(ent[providerField] || ent.provider || ent.runtimeProvider || ent.sourceProvider || '');

        // Match Scorer Initializing
        let matchScore = 0;
        let isMatch = false;

        // Perfect Match Checks
        if (id === cleanQuery) {
          matchScore += 100;
          isMatch = true;
        }

        if (titleNormalized === cleanQuery) {
          matchScore += 80;
          isMatch = true;
        }

        // Multi-Token Match Scans
        let matchingTokenCount = 0;
        for (const token of queryTokens) {
          let tokenMatched = false;

          // Check if token matches ID prefix/suffix
          if (id.includes(token)) {
            matchScore += id.startsWith(token) ? 35 : 15;
            tokenMatched = true;
          }

          // Check title match strength
          if (titleNormalized.includes(token)) {
            matchScore += titleNormalized.startsWith(token) ? 40 : 20;
            tokenMatched = true;
          }

          // Check Subtitle / Role description
          if (subtitleNormalized.includes(token)) {
            matchScore += 10;
            tokenMatched = true;
          }

          // Check nested categories, providers, or state
          if (this.normalize(status).includes(token)) {
            matchScore += 8;
            tokenMatched = true;
          }
          if (this.normalize(category).includes(token)) {
            matchScore += 12;
            tokenMatched = true;
          }
          if (this.normalize(provider).includes(token)) {
            matchScore += 15;
            tokenMatched = true;
          }

          // Check nested tags/capabilities lists
          for (const rawTag of tags) {
            const tagNormalized = this.normalize(rawTag);
            if (tagNormalized.includes(token)) {
              matchScore += tagNormalized === token ? 12 : 6;
              tokenMatched = true;
            }
          }

          // General fields match (any other declared searchableFields)
          for (const field of scope.searchableFields) {
            if ([idField, titleField, subtitleField, tagsField, statusField, categoryField, providerField].includes(field)) {
              continue; // Handled by primary rulesets above
            }
            const val = ent[field];
            if (val) {
              const valNorm = this.normalize(val);
              if (valNorm.includes(token)) {
                matchScore += valNorm.startsWith(token) ? 8 : 4;
                tokenMatched = true;
              }
            }
          }

          if (tokenMatched) {
            matchingTokenCount++;
          }
        }

        // If at least one keyword token fully indexes or we solved a direct equality match, certify match
        if (isMatch || (queryTokens.length > 0 && matchingTokenCount >= queryTokens.length * 0.6)) {
          // Adjust weights based on ratio of matched tokens
          const tokenRatio = queryTokens.length > 0 ? matchingTokenCount / queryTokens.length : 1;
          matchScore = matchScore * tokenRatio;

          masterResults.push({
            scopeId: scope.id,
            scopeName: scope.name,
            entity: ent,
            id: rawId,
            title: rawTitle,
            subtitle: rawSubtitle,
            tags: tags.length > 0 ? tags : undefined,
            status: status || undefined,
            category: category || undefined,
            provider: provider || undefined,
            score: Math.round(matchScore),
            icon: scope.metadata?.icon,
            action: scope.metadata?.action ? () => scope.metadata?.action?.(ent) : undefined,
          });
        }
      }
    }

    // Sort results by Score Descending, and fall back to title alphabetical
    masterResults.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));

    // Save outputs in micro-cache
    this.searchCache.set(cacheKey, { timestamp: now, results: masterResults });

    return masterResults;
  }

  /**
   * Forces direct invalidation of search caches to ensure hot updates display immediately.
   */
  public clearCache(): void {
    this.searchCache.clear();
  }
}
