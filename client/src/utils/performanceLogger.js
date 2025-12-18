/**
 * Performance Logger for React Client
 * Tracks API calls, render times, and user interactions
 */

class PerformanceLogger {
  constructor() {
    this.metrics = {
      apiCalls: [],
      renderTimes: [],
      userInteractions: [],
      errors: []
    };
    this.startTimes = new Map();
  }

  /**
   * Start timing an operation
   */
  startTimer(operationId, operationType = 'unknown') {
    const startTime = performance.now();
    this.startTimes.set(operationId, {
      startTime,
      operationType,
      timestamp: new Date().toISOString()
    });
    return operationId;
  }

  /**
   * End timing an operation and log the result
   */
  endTimer(operationId, metadata = {}) {
    const timerData = this.startTimes.get(operationId);
    if (!timerData) {
      console.warn(`[Performance] Timer not found for: ${operationId}`);
      return null;
    }

    const endTime = performance.now();
    const duration = endTime - timerData.startTime;

    const metric = {
      id: operationId,
      type: timerData.operationType,
      duration: Math.round(duration * 100) / 100, // Round to 2 decimal places
      timestamp: timerData.timestamp,
      endTimestamp: new Date().toISOString(),
      ...metadata
    };

    // Store based on type
    if (timerData.operationType.startsWith('api_')) {
      this.metrics.apiCalls.push(metric);
      this.logAPICall(metric);
    } else if (timerData.operationType.startsWith('render_')) {
      this.metrics.renderTimes.push(metric);
      this.logRenderTime(metric);
    } else {
      this.metrics.userInteractions.push(metric);
      this.logUserInteraction(metric);
    }

    this.startTimes.delete(operationId);
    return metric;
  }

  /**
   * Log API call performance
   */
  logAPICall(metric) {
    const { type, duration, endpoint, method, status, payloadSize } = metric;
    const endpointName = endpoint || 'unknown';
    const methodName = method || 'GET';
    
    console.log(
      `%c[API Performance] ${methodName} ${endpointName}`,
      'color: #00d4ff; font-weight: bold;',
      {
        duration: `${duration}ms`,
        status: status || 'N/A',
        payloadSize: payloadSize ? `${payloadSize} bytes` : 'N/A',
        timestamp: metric.timestamp
      }
    );

    // Store in localStorage for persistence
    this.saveMetrics();
  }

  /**
   * Log render time
   */
  logRenderTime(metric) {
    const { component, duration } = metric;
    console.log(
      `%c[Render Performance] ${component || 'Component'}`,
      'color: #a855f7; font-weight: bold;',
      {
        duration: `${duration}ms`,
        timestamp: metric.timestamp
      }
    );
  }

  /**
   * Log user interaction
   */
  logUserInteraction(metric) {
    const { action, duration } = metric;
    console.log(
      `%c[User Interaction] ${action || 'Action'}`,
      'color: #00ff88; font-weight: bold;',
      {
        duration: `${duration}ms`,
        timestamp: metric.timestamp
      }
    );
  }

  /**
   * Log error with performance context
   */
  logError(error, context = {}) {
    const errorMetric = {
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString(),
      ...context
    };

    this.metrics.errors.push(errorMetric);
    
    console.error(
      `%c[Performance Error]`,
      'color: #ef4444; font-weight: bold;',
      errorMetric
    );

    this.saveMetrics();
  }

  /**
   * Get performance summary
   */
  getSummary() {
    const apiCalls = this.metrics.apiCalls;
    const renderTimes = this.metrics.renderTimes;

    const apiStats = apiCalls.length > 0 ? {
      total: apiCalls.length,
      average: apiCalls.reduce((sum, m) => sum + m.duration, 0) / apiCalls.length,
      min: Math.min(...apiCalls.map(m => m.duration)),
      max: Math.max(...apiCalls.map(m => m.duration)),
      totalTime: apiCalls.reduce((sum, m) => sum + m.duration, 0)
    } : null;

    const renderStats = renderTimes.length > 0 ? {
      total: renderTimes.length,
      average: renderTimes.reduce((sum, m) => sum + m.duration, 0) / renderTimes.length,
      min: Math.min(...renderTimes.map(m => m.duration)),
      max: Math.max(...renderTimes.map(m => m.duration))
    } : null;

    return {
      apiCalls: apiStats,
      renderTimes: renderStats,
      errors: this.metrics.errors.length,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Get all metrics
   */
  getAllMetrics() {
    return {
      ...this.metrics,
      summary: this.getSummary()
    };
  }

  /**
   * Clear all metrics
   */
  clearMetrics() {
    this.metrics = {
      apiCalls: [],
      renderTimes: [],
      userInteractions: [],
      errors: []
    };
    this.startTimes.clear();
    localStorage.removeItem('performanceMetrics');
    console.log('%c[Performance] Metrics cleared', 'color: #ffa500; font-weight: bold;');
  }

  /**
   * Save metrics to localStorage
   */
  saveMetrics() {
    try {
      const dataToSave = {
        metrics: this.metrics,
        summary: this.getSummary(),
        savedAt: new Date().toISOString()
      };
      localStorage.setItem('performanceMetrics', JSON.stringify(dataToSave));
    } catch (error) {
      console.warn('[Performance] Failed to save metrics to localStorage:', error);
    }
  }

  /**
   * Load metrics from localStorage
   */
  loadMetrics() {
    try {
      const saved = localStorage.getItem('performanceMetrics');
      if (saved) {
        const data = JSON.parse(saved);
        // Optionally merge with current metrics
        return data;
      }
    } catch (error) {
      console.warn('[Performance] Failed to load metrics from localStorage:', error);
    }
    return null;
  }

  /**
   * Generate performance report
   */
  generateReport() {
    const summary = this.getSummary();
    const report = {
      ...summary,
      totalMetrics: {
        apiCalls: this.metrics.apiCalls.length,
        renderTimes: this.metrics.renderTimes.length,
        userInteractions: this.metrics.userInteractions.length,
        errors: this.metrics.errors.length
      },
      recentAPICalls: this.metrics.apiCalls.slice(-10),
      recentErrors: this.metrics.errors.slice(-5)
    };

    console.log('%c[Performance Report]', 'color: #00d4ff; font-weight: bold; font-size: 16px;', report);
    return report;
  }
}

// Create singleton instance
const performanceLogger = new PerformanceLogger();

// Make it available globally for debugging
if (typeof window !== 'undefined') {
  window.performanceLogger = performanceLogger;
}

export default performanceLogger;

