import { useState, useEffect, useMemo } from 'react';
import { GlobalSearchEngine, SearchResultItem } from './GlobalSearchEngine';
import { SearchRegistry } from './SearchRegistry';

export interface UseGlobalSearchOptions {
  scopeId?: string; // Limit searches to this specific scope ID. If empty, searches globally.
  debounceMs?: number; // Delay searching to optimize heavy lists (default 150ms)
  limit?: number; // Maximum number of items to return in results list
}

export function useGlobalSearch(options: UseGlobalSearchOptions = {}) {
  const { scopeId, debounceMs = 150, limit } = options;

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Debouncing effect
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      setIsLoading(false);
    }, debounceMs);

    return () => {
      clearTimeout(timer);
    };
  }, [searchQuery, debounceMs]);

  // Execute query using memoization of debounced query and registered scopes
  const results = useMemo<SearchResultItem[]>(() => {
    if (!debouncedQuery.trim()) {
      return [];
    }
    const engine = GlobalSearchEngine.getInstance();
    const queryResults = engine.query(debouncedQuery, scopeId);
    
    if (limit && limit > 0) {
      return queryResults.slice(0, limit);
    }
    return queryResults;
  }, [debouncedQuery, scopeId, limit]);

  // Clean-up actions helper
  const clearSearch = () => {
    setSearchQuery('');
    setDebouncedQuery('');
    GlobalSearchEngine.getInstance().clearCache();
  };

  /**
   * Handy getter to retreive registered scope name if bound locally.
   */
  const activeScopeName = useMemo(() => {
    if (!scopeId) return 'Global Workspace';
    return SearchRegistry.getInstance().getSearchScope(scopeId)?.name || 'Scope Search';
  }, [scopeId]);

  return {
    searchQuery,
    setSearchQuery,
    debouncedQuery,
    results,
    isLoading,
    clearSearch,
    activeScopeName,
  };
}
