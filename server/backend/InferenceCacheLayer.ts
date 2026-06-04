import { database } from "./PostgresPersistence";
import { observability } from "./ObservabilityStack";

export interface CacheEntry {
  promptHash: string;
  response: string;
  provider: string;
  model: string;
  expiresAt: number;
}

export class InferenceCacheLayer {
  private memoryCache = new Map<string, CacheEntry>();
  private defaultTtlMs = 1800000; // 30 minutes default cache limit

  private computeHash(text: string): string {
    // Generate a secure fast micro hash footprint
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = (hash << 5) - hash + text.charCodeAt(i);
      hash |= 0;
    }
    return `hash_${hash}`;
  }

  public async getCachedResponse(prompt: string, model: string): Promise<string | null> {
    const key = this.computeHash(`${prompt}_${model}`);
    const entry = this.memoryCache.get(key);

    if (!entry) {
      observability.recordMetrics("cache.miss", 1, { model });
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.memoryCache.delete(key);
      observability.recordMetrics("cache.expired", 1, { model });
      return null;
    }

    observability.recordMetrics("cache.hit", 1, { model });
    observability.logLokiInfo("cache.utilization", "Inference resolved instantly from memory cache.");
    return entry.response;
  }

  public async setCacheResponse(
    prompt: string,
    model: string,
    response: string,
    provider: string,
    ttlOverrideMs?: number
  ): Promise<void> {
    const key = this.computeHash(`${prompt}_${model}`);
    const ttl = ttlOverrideMs ?? this.defaultTtlMs;

    this.memoryCache.set(key, {
      promptHash: key,
      response,
      provider,
      model,
      expiresAt: Date.now() + ttl
    });

    observability.recordMetrics("cache.size", this.memoryCache.size);
  }

  public flushCache(): void {
    this.memoryCache.clear();
    observability.recordMetrics("cache.flushed", 1);
  }
}

export const inferenceCache = new InferenceCacheLayer();
