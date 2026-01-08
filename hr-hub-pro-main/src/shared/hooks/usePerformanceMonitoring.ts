import { useCallback, useRef, useEffect } from 'react';

interface PerformanceMetrics {
  endpoint: string;
  responseTime: number;
  timestamp: Date;
  success: boolean;
  errorType?: string;
  cacheHit?: boolean;
}

interface CacheEntry<T> {
  data: T;
  timestamp: Date;
  expiryTime: number;
  accessCount: number;
  lastAccessed: Date;
}

interface PerformanceConfig {
  slowApiThreshold: number; // milliseconds
  cacheExpiryTime: number; // milliseconds
  maxCacheSize: number;
  enableLogging: boolean;
  enableMetrics: boolean;
}

const DEFAULT_CONFIG: PerformanceConfig = {
  slowApiThreshold: 2000, // 2 seconds
  cacheExpiryTime: 600000, // 10 minutes
  maxCacheSize: 100,
  enableLogging: true,
  enableMetrics: true,
};

export const usePerformanceMonitoring = (config: Partial<PerformanceConfig> = {}) => {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };
  
  const metricsRef = useRef<PerformanceMetrics[]>([]);
  const cacheRef = useRef<Map<string, CacheEntry<any>>>(new Map());
  const performanceObserverRef = useRef<PerformanceObserver | null>(null);

  // Initialize performance observer
  useEffect(() => {
    if (!finalConfig.enableMetrics || typeof window === 'undefined') return;

    try {
      performanceObserverRef.current = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry) => {
          if (entry.entryType === 'navigation') {
            const navEntry = entry as PerformanceNavigationTiming;
            logPerformanceMetric({
              endpoint: 'page-load',
              responseTime: navEntry.loadEventEnd - navEntry.navigationStart,
              timestamp: new Date(),
              success: true,
            });
          }
        });
      });

      performanceObserverRef.current.observe({ 
        entryTypes: ['navigation', 'resource'] 
      });
    } catch (error) {
      console.warn('Performance Observer not supported:', error);
    }

    return () => {
      performanceObserverRef.current?.disconnect();
    };
  }, [finalConfig.enableMetrics]);

  // Log performance metrics
  const logPerformanceMetric = useCallback((metric: PerformanceMetrics) => {
    if (!finalConfig.enableMetrics) return;

    metricsRef.current.push(metric);
    
    // Keep only last 1000 metrics to prevent memory leaks
    if (metricsRef.current.length > 1000) {
      metricsRef.current = metricsRef.current.slice(-1000);
    }

    // Log slow API calls
    if (finalConfig.enableLogging && metric.responseTime > finalConfig.slowApiThreshold) {
      console.warn(`Slow API call detected: ${metric.endpoint} took ${metric.responseTime}ms`, {
        endpoint: metric.endpoint,
        responseTime: metric.responseTime,
        timestamp: metric.timestamp,
        success: metric.success,
        errorType: metric.errorType,
      });
    }

    // Log errors
    if (finalConfig.enableLogging && !metric.success) {
      console.error(`API call failed: ${metric.endpoint}`, {
        endpoint: metric.endpoint,
        responseTime: metric.responseTime,
        errorType: metric.errorType,
        timestamp: metric.timestamp,
      });
    }
  }, [finalConfig.enableLogging, finalConfig.enableMetrics, finalConfig.slowApiThreshold]);

  // Cache management
  const getCachedData = useCallback(<T>(key: string): T | null => {
    const entry = cacheRef.current.get(key);
    if (!entry) return null;

    const now = new Date().getTime();
    const isExpired = now - entry.timestamp.getTime() > entry.expiryTime;

    if (isExpired) {
      cacheRef.current.delete(key);
      return null;
    }

    // Update access statistics
    entry.accessCount++;
    entry.lastAccessed = new Date();
    
    return entry.data;
  }, []);

  const setCachedData = useCallback(<T>(key: string, data: T, customExpiryTime?: number): void => {
    const expiryTime = customExpiryTime || finalConfig.cacheExpiryTime;
    
    // Implement LRU eviction if cache is full
    if (cacheRef.current.size >= finalConfig.maxCacheSize) {
      // Find least recently used entry
      let lruKey = '';
      let oldestAccess = new Date();
      
      for (const [cacheKey, entry] of cacheRef.current.entries()) {
        if (entry.lastAccessed < oldestAccess) {
          oldestAccess = entry.lastAccessed;
          lruKey = cacheKey;
        }
      }
      
      if (lruKey) {
        cacheRef.current.delete(lruKey);
      }
    }

    cacheRef.current.set(key, {
      data,
      timestamp: new Date(),
      expiryTime,
      accessCount: 1,
      lastAccessed: new Date(),
    });
  }, [finalConfig.cacheExpiryTime, finalConfig.maxCacheSize]);

  const clearCache = useCallback((keyPattern?: string) => {
    if (!keyPattern) {
      cacheRef.current.clear();
      return;
    }

    const regex = new RegExp(keyPattern);
    for (const key of cacheRef.current.keys()) {
      if (regex.test(key)) {
        cacheRef.current.delete(key);
      }
    }
  }, []);

  // API call wrapper with performance tracking and caching
  const trackApiCall = useCallback(async <T>(
    endpoint: string,
    apiCall: () => Promise<T>,
    options: {
      useCache?: boolean;
      cacheKey?: string;
      customExpiryTime?: number;
      retryAttempts?: number;
      retryDelay?: number;
    } = {}
  ): Promise<T> => {
    const {
      useCache = true,
      cacheKey = endpoint,
      customExpiryTime,
      retryAttempts = 0,
      retryDelay = 1000,
    } = options;

    // Check cache first
    if (useCache) {
      const cachedData = getCachedData<T>(cacheKey);
      if (cachedData) {
        logPerformanceMetric({
          endpoint,
          responseTime: 0,
          timestamp: new Date(),
          success: true,
          cacheHit: true,
        });
        return cachedData;
      }
    }

    const startTime = performance.now();
    let lastError: Error | null = null;

    // Retry logic
    for (let attempt = 0; attempt <= retryAttempts; attempt++) {
      try {
        const result = await apiCall();
        const responseTime = performance.now() - startTime;

        // Log successful metric
        logPerformanceMetric({
          endpoint,
          responseTime,
          timestamp: new Date(),
          success: true,
          cacheHit: false,
        });

        // Cache the result
        if (useCache) {
          setCachedData(cacheKey, result, customExpiryTime);
        }

        return result;
      } catch (error) {
        lastError = error as Error;
        const responseTime = performance.now() - startTime;

        // Log error metric
        logPerformanceMetric({
          endpoint,
          responseTime,
          timestamp: new Date(),
          success: false,
          errorType: error instanceof Error ? error.name : 'Unknown',
          cacheHit: false,
        });

        // If this is not the last attempt, wait before retrying
        if (attempt < retryAttempts) {
          await new Promise(resolve => setTimeout(resolve, retryDelay * Math.pow(2, attempt)));
        }
      }
    }

    // If all retries failed, throw the last error
    throw lastError;
  }, [getCachedData, setCachedData, logPerformanceMetric]);

  // Get performance statistics
  const getPerformanceStats = useCallback(() => {
    const metrics = metricsRef.current;
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    
    const recentMetrics = metrics.filter(m => m.timestamp > oneHourAgo);
    const successfulCalls = recentMetrics.filter(m => m.success);
    const failedCalls = recentMetrics.filter(m => !m.success);
    const slowCalls = recentMetrics.filter(m => m.responseTime > finalConfig.slowApiThreshold);
    const cacheHits = recentMetrics.filter(m => m.cacheHit);

    const avgResponseTime = successfulCalls.length > 0
      ? successfulCalls.reduce((sum, m) => sum + m.responseTime, 0) / successfulCalls.length
      : 0;

    const endpointStats = recentMetrics.reduce((acc, metric) => {
      if (!acc[metric.endpoint]) {
        acc[metric.endpoint] = {
          calls: 0,
          totalTime: 0,
          errors: 0,
          cacheHits: 0,
        };
      }
      
      acc[metric.endpoint].calls++;
      acc[metric.endpoint].totalTime += metric.responseTime;
      if (!metric.success) acc[metric.endpoint].errors++;
      if (metric.cacheHit) acc[metric.endpoint].cacheHits++;
      
      return acc;
    }, {} as Record<string, { calls: number; totalTime: number; errors: number; cacheHits: number }>);

    return {
      totalCalls: recentMetrics.length,
      successfulCalls: successfulCalls.length,
      failedCalls: failedCalls.length,
      slowCalls: slowCalls.length,
      cacheHits: cacheHits.length,
      avgResponseTime: Math.round(avgResponseTime),
      successRate: recentMetrics.length > 0 ? (successfulCalls.length / recentMetrics.length) * 100 : 0,
      cacheHitRate: recentMetrics.length > 0 ? (cacheHits.length / recentMetrics.length) * 100 : 0,
      endpointStats,
      cacheSize: cacheRef.current.size,
      maxCacheSize: finalConfig.maxCacheSize,
    };
  }, [finalConfig.slowApiThreshold, finalConfig.maxCacheSize]);

  // Get cache statistics
  const getCacheStats = useCallback(() => {
    const entries = Array.from(cacheRef.current.entries());
    const now = new Date();
    
    const stats = entries.reduce((acc, [key, entry]) => {
      const age = now.getTime() - entry.timestamp.getTime();
      const timeToExpiry = entry.expiryTime - age;
      
      acc.totalEntries++;
      acc.totalSize += JSON.stringify(entry.data).length;
      acc.totalAccessCount += entry.accessCount;
      
      if (timeToExpiry < 60000) { // Expiring in 1 minute
        acc.expiringSoon++;
      }
      
      return acc;
    }, {
      totalEntries: 0,
      totalSize: 0,
      totalAccessCount: 0,
      expiringSoon: 0,
    });

    return {
      ...stats,
      avgAccessCount: stats.totalEntries > 0 ? stats.totalAccessCount / stats.totalEntries : 0,
      utilizationRate: (stats.totalEntries / finalConfig.maxCacheSize) * 100,
    };
  }, [finalConfig.maxCacheSize]);

  // Progressive loading helper
  const createProgressiveLoader = useCallback(<T>(
    loaders: Array<{
      key: string;
      loader: () => Promise<T>;
      priority: 'high' | 'medium' | 'low';
      useCache?: boolean;
    }>
  ) => {
    const results = new Map<string, T>();
    const errors = new Map<string, Error>();
    const loading = new Map<string, boolean>();

    const load = async (key: string) => {
      const loaderConfig = loaders.find(l => l.key === key);
      if (!loaderConfig) return;

      loading.set(key, true);
      
      try {
        const result = await trackApiCall(
          key,
          loaderConfig.loader,
          { useCache: loaderConfig.useCache }
        );
        results.set(key, result);
        errors.delete(key);
      } catch (error) {
        errors.set(key, error as Error);
      } finally {
        loading.set(key, false);
      }
    };

    // Load high priority items first
    const highPriority = loaders.filter(l => l.priority === 'high');
    const mediumPriority = loaders.filter(l => l.priority === 'medium');
    const lowPriority = loaders.filter(l => l.priority === 'low');

    return {
      loadAll: async () => {
        // Load high priority items first
        await Promise.all(highPriority.map(l => load(l.key)));
        
        // Then medium priority
        await Promise.all(mediumPriority.map(l => load(l.key)));
        
        // Finally low priority
        await Promise.all(lowPriority.map(l => load(l.key)));
      },
      loadPriority: async (priority: 'high' | 'medium' | 'low') => {
        const items = loaders.filter(l => l.priority === priority);
        await Promise.all(items.map(l => load(l.key)));
      },
      getResult: (key: string) => results.get(key),
      getError: (key: string) => errors.get(key),
      isLoading: (key: string) => loading.get(key) || false,
      getResults: () => Object.fromEntries(results),
      getErrors: () => Object.fromEntries(errors),
    };
  }, [trackApiCall]);

  return {
    trackApiCall,
    getCachedData,
    setCachedData,
    clearCache,
    getPerformanceStats,
    getCacheStats,
    createProgressiveLoader,
    logPerformanceMetric,
  };
};