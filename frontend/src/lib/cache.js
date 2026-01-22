// Cache utility for optimizing data fetching
const CACHE_PREFIX = 'skillquest_';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const cacheManager = {
  set(key, data) {
    try {
      const cacheData = {
        data,
        timestamp: Date.now()
      };
      localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(cacheData));
    } catch (error) {
      const isQuotaExceeded =
        error?.name === 'QuotaExceededError' ||
        error?.code === 22 ||
        String(error?.message || '').toLowerCase().includes('quota');

      if (isQuotaExceeded) {
        try {
          this.clear();
          const cacheData = {
            data,
            timestamp: Date.now()
          };
          localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(cacheData));
          return;
        } catch (retryError) {
          return;
        }
      }

      console.warn('Cache set failed:', error);
    }
  },

  get(key) {
    try {
      const cached = localStorage.getItem(CACHE_PREFIX + key);
      if (!cached) return null;

      const { data, timestamp } = JSON.parse(cached);
      const age = Date.now() - timestamp;

      // Return cached data if still fresh
      if (age < CACHE_DURATION) {
        return data;
      }

      // Remove stale cache
      this.remove(key);
      return null;
    } catch (error) {
      console.warn('Cache get failed:', error);
      return null;
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(CACHE_PREFIX + key);
    } catch (error) {
      console.warn('Cache remove failed:', error);
    }
  },

  clear() {
    try {
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith(CACHE_PREFIX)) {
          localStorage.removeItem(key);
        }
      });
    } catch (error) {
      console.warn('Cache clear failed:', error);
    }
  }
};

// Background fetch helper
export const backgroundFetch = async (fetchFn, cacheKey) => {
  // Return cached data immediately if available
  const cached = cacheManager.get(cacheKey);
  
  // Fetch fresh data in background
  fetchFn().then(data => {
    cacheManager.set(cacheKey, data);
  }).catch(err => {
    console.warn('Background fetch failed:', err);
  });

  return cached;
};
