const cache = new Map();

function getCacheTtlMilliseconds() {
  const minutes = Number(process.env.CACHE_TTL_MINUTES || 30);
  return minutes * 60 * 1000;
}

export function getCachedVideos(key) {
  const cachedItem = cache.get(key);

  if (!cachedItem) {
    return null;
  }

  const expired =
    Date.now() - cachedItem.createdAt > getCacheTtlMilliseconds();

  if (expired) {
    cache.delete(key);
    return null;
  }

  return cachedItem.value;
}

export function setCachedVideos(key, value) {
  cache.set(key, {
    createdAt: Date.now(),
    value,
  });
}

export function clearCache() {
  cache.clear();
}

export function getCacheStats() {
  return {
    entries: cache.size,
  };
}
