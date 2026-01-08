import { useState, useCallback, useRef, useEffect } from 'react';

interface ErrorRecoveryState {
  error: Error | null;
  isRecovering: boolean;
  recoveryAttempts: number;
  lastRecoveryTime: Date | null;
  recoveryStrategy: 'retry' | 'fallback' | 'reload' | 'redirect' | null;
}

interface RecoveryOptions {
  maxRetries?: number;
  retryDelay?: number;
  fallbackData?: any;
  fallbackComponent?: React.ComponentType;
  onError?: (error: Error) => void;
  onRecovery?: (strategy: string) => void;
  enableAutoRecovery?: boolean;
  recoveryStrategies?: Array<'retry' | 'fallback' | 'reload' | 'redirect'>;
}

interface RetryConfig {
  maxAttempts: number;
  baseDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
  jitter: boolean;
}

const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxAttempts: 3,
  baseDelay: 1000,
  maxDelay: 10000,
  backoffMultiplier: 2,
  jitter: true,
};

export const useErrorRecovery = (options: RecoveryOptions = {}) => {
  const {
    maxRetries = 3,
    retryDelay = 1000,
    fallbackData = null,
    onError,
    onRecovery,
    enableAutoRecovery = true,
    recoveryStrategies = ['retry', 'fallback'],
  } = options;

  const [state, setState] = useState<ErrorRecoveryState>({
    error: null,
    isRecovering: false,
    recoveryAttempts: 0,
    lastRecoveryTime: null,
    recoveryStrategy: null,
  });

  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Calculate retry delay with exponential backoff and jitter
  const calculateRetryDelay = useCallback((attempt: number, config: RetryConfig): number => {
    const exponentialDelay = Math.min(
      config.baseDelay * Math.pow(config.backoffMultiplier, attempt),
      config.maxDelay
    );

    if (config.jitter) {
      // Add random jitter (±25%)
      const jitterRange = exponentialDelay * 0.25;
      const jitter = (Math.random() - 0.5) * 2 * jitterRange;
      return Math.max(0, exponentialDelay + jitter);
    }

    return exponentialDelay;
  }, []);

  // Execute operation with error recovery
  const executeWithRecovery = useCallback(async <T>(
    operation: (signal?: AbortSignal) => Promise<T>,
    recoveryConfig: Partial<RetryConfig> = {}
  ): Promise<T> => {
    const config = { ...DEFAULT_RETRY_CONFIG, ...recoveryConfig };
    let lastError: Error | null = null;

    // Create new abort controller for this operation
    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    for (let attempt = 0; attempt <= config.maxAttempts; attempt++) {
      try {
        setState(prev => ({
          ...prev,
          isRecovering: attempt > 0,
          recoveryAttempts: attempt,
          recoveryStrategy: attempt > 0 ? 'retry' : null,
        }));

        const result = await operation(signal);

        // Success - reset error state
        setState(prev => ({
          ...prev,
          error: null,
          isRecovering: false,
          recoveryAttempts: 0,
          lastRecoveryTime: attempt > 0 ? new Date() : prev.lastRecoveryTime,
          recoveryStrategy: null,
        }));

        if (attempt > 0 && onRecovery) {
          onRecovery('retry');
        }

        return result;
      } catch (error) {
        lastError = error as Error;

        // Check if operation was aborted
        if (signal.aborted) {
          throw new Error('Operation was cancelled');
        }

        setState(prev => ({
          ...prev,
          error: lastError,
          recoveryAttempts: attempt + 1,
        }));

        if (onError) {
          onError(lastError);
        }

        // If this is not the last attempt, wait before retrying
        if (attempt < config.maxAttempts) {
          const delay = calculateRetryDelay(attempt, config);
          
          await new Promise((resolve, reject) => {
            retryTimeoutRef.current = setTimeout(resolve, delay);
            
            // Allow cancellation during delay
            signal.addEventListener('abort', () => {
              if (retryTimeoutRef.current) {
                clearTimeout(retryTimeoutRef.current);
              }
              reject(new Error('Operation was cancelled'));
            });
          });
        }
      }
    }

    // All retries failed
    setState(prev => ({
      ...prev,
      isRecovering: false,
      recoveryStrategy: null,
    }));

    throw lastError;
  }, [calculateRetryDelay, onError, onRecovery]);

  // Manual retry function
  const retry = useCallback(async <T>(
    operation: () => Promise<T>
  ): Promise<T> => {
    if (state.recoveryAttempts >= maxRetries) {
      throw new Error('Maximum retry attempts exceeded');
    }

    return executeWithRecovery(operation, { maxAttempts: maxRetries - state.recoveryAttempts });
  }, [state.recoveryAttempts, maxRetries, executeWithRecovery]);

  // Fallback recovery
  const useFallback = useCallback((data?: any) => {
    setState(prev => ({
      ...prev,
      error: null,
      isRecovering: false,
      recoveryStrategy: 'fallback',
      lastRecoveryTime: new Date(),
    }));

    if (onRecovery) {
      onRecovery('fallback');
    }

    return data || fallbackData;
  }, [fallbackData, onRecovery]);

  // Reset error state
  const reset = useCallback(() => {
    setState({
      error: null,
      isRecovering: false,
      recoveryAttempts: 0,
      lastRecoveryTime: null,
      recoveryStrategy: null,
    });

    // Cancel any ongoing operations
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  // Cancel ongoing recovery
  const cancel = useCallback(() => {
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    setState(prev => ({
      ...prev,
      isRecovering: false,
    }));
  }, []);

  // Auto-recovery based on error type
  const autoRecover = useCallback(async (error: Error) => {
    if (!enableAutoRecovery) return false;

    // Determine recovery strategy based on error type
    let strategy: 'retry' | 'fallback' | 'reload' | 'redirect' | null = null;

    if (error.name === 'NetworkError' || error.message.includes('fetch')) {
      strategy = 'retry';
    } else if (error.name === 'TypeError' || error.message.includes('undefined')) {
      strategy = 'fallback';
    } else if (error.message.includes('ChunkLoadError')) {
      strategy = 'reload';
    }

    if (strategy && recoveryStrategies.includes(strategy)) {
      setState(prev => ({
        ...prev,
        recoveryStrategy: strategy,
        isRecovering: true,
        lastRecoveryTime: new Date(),
      }));

      switch (strategy) {
        case 'retry':
          // Automatic retry will be handled by executeWithRecovery
          return true;
        case 'fallback':
          useFallback();
          return true;
        case 'reload':
          setTimeout(() => window.location.reload(), 1000);
          return true;
        case 'redirect':
          setTimeout(() => window.location.href = '/', 1000);
          return true;
      }
    }

    return false;
  }, [enableAutoRecovery, recoveryStrategies, useFallback]);

  // Error boundary integration
  const handleError = useCallback((error: Error) => {
    setState(prev => ({
      ...prev,
      error,
      recoveryAttempts: 0,
    }));

    if (onError) {
      onError(error);
    }

    // Attempt auto-recovery
    autoRecover(error);
  }, [onError, autoRecover]);

  // Get recovery suggestions based on error
  const getRecoverySuggestions = useCallback((error: Error) => {
    const suggestions: Array<{
      strategy: string;
      description: string;
      action: () => void;
    }> = [];

    if (state.recoveryAttempts < maxRetries) {
      suggestions.push({
        strategy: 'retry',
        description: 'Try the operation again',
        action: () => retry(() => Promise.resolve()),
      });
    }

    if (fallbackData) {
      suggestions.push({
        strategy: 'fallback',
        description: 'Use cached or default data',
        action: () => useFallback(),
      });
    }

    suggestions.push({
      strategy: 'reset',
      description: 'Reset and start over',
      action: reset,
    });

    if (error.message.includes('ChunkLoadError') || error.name === 'ChunkLoadError') {
      suggestions.push({
        strategy: 'reload',
        description: 'Reload the page to get fresh resources',
        action: () => window.location.reload(),
      });
    }

    return suggestions;
  }, [state.recoveryAttempts, maxRetries, fallbackData, retry, useFallback, reset]);

  return {
    // State
    error: state.error,
    isRecovering: state.isRecovering,
    recoveryAttempts: state.recoveryAttempts,
    lastRecoveryTime: state.lastRecoveryTime,
    recoveryStrategy: state.recoveryStrategy,
    
    // Actions
    executeWithRecovery,
    retry,
    useFallback,
    reset,
    cancel,
    handleError,
    
    // Utilities
    getRecoverySuggestions,
    canRetry: state.recoveryAttempts < maxRetries,
    hasError: state.error !== null,
  };
};