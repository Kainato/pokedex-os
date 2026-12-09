const CACHE_PREFIX = "pokedex_api_cache_v1:";
const DEFAULT_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const MEMORY_CACHE_LIMIT = 100;

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();
const inflightRequests = new Map<string, Promise<unknown>>();

function rememberCacheEntry(key: string, entry: CacheEntry<unknown>): void {
  memoryCache.delete(key);
  memoryCache.set(key, entry);

  while (memoryCache.size > MEMORY_CACHE_LIMIT) {
    const oldestKey = memoryCache.keys().next().value;
    if (oldestKey === undefined) break;
    memoryCache.delete(oldestKey);
  }
}

export function getCached<T>(key: string, ttlMs = DEFAULT_TTL_MS): T | null {
  const mem = memoryCache.get(key);
  if (mem) {
    if (Date.now() - mem.timestamp < ttlMs) {
      rememberCacheEntry(key, mem);
      return mem.data as T;
    }
    memoryCache.delete(key);
  }

  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    if (Date.now() - parsed.timestamp >= ttlMs) {
      localStorage.removeItem(CACHE_PREFIX + key);
      return null;
    }
    rememberCacheEntry(key, parsed);
    return parsed.data;
  } catch {
    return null;
  }
}

export function setCached<T>(key: string, data: T): void {
  const entry: CacheEntry<T> = {
    data,
    timestamp: Date.now(),
  };
  rememberCacheEntry(key, entry);

  try {
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(entry));
  } catch {
    pruneOldestCacheEntries(30);
    try {
      localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(entry));
    } catch {
      // Storage still full; keep in memoryCache for this session
    }
  }
}

function pruneOldestCacheEntries(countToRemove: number): void {
  const entries: Array<{ key: string; timestamp: number }> = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(CACHE_PREFIX)) {
      try {
        const parsed = JSON.parse(localStorage.getItem(k) ?? "{}") as Partial<
          CacheEntry<unknown>
        >;
        entries.push({ key: k, timestamp: parsed.timestamp ?? 0 });
      } catch {
        entries.push({ key: k, timestamp: 0 });
      }
    }
  }
  entries.sort((a, b) => a.timestamp - b.timestamp);
  for (let i = 0; i < Math.min(countToRemove, entries.length); i++) {
    localStorage.removeItem(entries[i].key);
  }
}

export async function getOrFetch<T>(
  key: string,
  fetcher: () => Promise<T>,
): Promise<T> {
  const cached = getCached<T>(key);
  if (cached !== null) {
    return cached;
  }

  const inflight = inflightRequests.get(key);
  if (inflight) {
    return inflight as Promise<T>;
  }

  const promise = fetcher()
    .then((data) => {
      setCached(key, data);
      inflightRequests.delete(key);
      return data;
    })
    .catch((err) => {
      inflightRequests.delete(key);
      throw err;
    });

  inflightRequests.set(key, promise);
  return promise;
}

export function clearApiCache(): void {
  memoryCache.clear();
  const keysToRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(CACHE_PREFIX)) {
      keysToRemove.push(k);
    }
  }
  keysToRemove.forEach((k) => localStorage.removeItem(k));
}

export function getCacheStats(): { entries: number; sizeMb: number } {
  let entries = 0;
  let bytes = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(CACHE_PREFIX)) {
      entries += 1;
      const val = localStorage.getItem(k) ?? "";
      bytes += (k.length + val.length) * 2;
    }
  }
  return {
    entries,
    sizeMb: bytes / (1024 * 1024),
  };
}
