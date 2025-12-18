/**
 * Performance comparison utilities for REST vs gRPC
 */

// Store performance metrics
let performanceMetrics = {
  rest: [],
  grpc: []
};

/**
 * Record REST API performance metrics
 */
export function recordRESTMetrics(endpoint, method, responseTime, payloadSize, requestSize = 0) {
  const metric = {
    timestamp: new Date().toISOString(),
    endpoint,
    method,
    protocol: 'REST',
    responseTime,
    payloadSize,
    requestSize,
    totalSize: requestSize + payloadSize
  };
  
  performanceMetrics.rest.push(metric);
  console.log(`[Performance Comparison] REST Metric recorded:`, metric);
  
  return metric;
}

/**
 * Record gRPC performance metrics
 */
export function recordGRPCMetrics(service, method, responseTime, payloadSize, requestSize = 0) {
  const metric = {
    timestamp: new Date().toISOString(),
    service,
    method,
    protocol: 'gRPC',
    responseTime,
    payloadSize,
    requestSize,
    totalSize: requestSize + payloadSize
  };
  
  performanceMetrics.grpc.push(metric);
  console.log(`[Performance Comparison] gRPC Metric recorded:`, metric);
  
  return metric;
}

/**
 * Get performance comparison report
 */
export function getComparisonReport() {
  const restAvg = calculateAverage(performanceMetrics.rest);
  const grpcAvg = calculateAverage(performanceMetrics.grpc);
  
  const report = {
    rest: {
      totalRequests: performanceMetrics.rest.length,
      average: restAvg,
      metrics: performanceMetrics.rest
    },
    grpc: {
      totalRequests: performanceMetrics.grpc.length,
      average: grpcAvg,
      metrics: performanceMetrics.grpc
    },
    comparison: {
      responseTime: {
        rest: restAvg.responseTime,
        grpc: grpcAvg.responseTime,
        improvement: restAvg.responseTime > 0 
          ? `${((restAvg.responseTime - grpcAvg.responseTime) / restAvg.responseTime * 100).toFixed(2)}%`
          : 'N/A'
      },
      payloadSize: {
        rest: restAvg.payloadSize,
        grpc: grpcAvg.payloadSize,
        improvement: restAvg.payloadSize > 0
          ? `${((restAvg.payloadSize - grpcAvg.payloadSize) / restAvg.payloadSize * 100).toFixed(2)}%`
          : 'N/A'
      },
      totalSize: {
        rest: restAvg.totalSize,
        grpc: grpcAvg.totalSize,
        improvement: restAvg.totalSize > 0
          ? `${((restAvg.totalSize - grpcAvg.totalSize) / restAvg.totalSize * 100).toFixed(2)}%`
          : 'N/A'
      }
    },
    observations: generateObservations(restAvg, grpcAvg)
  };
  
  return report;
}

/**
 * Calculate average metrics
 */
function calculateAverage(metrics) {
  if (metrics.length === 0) {
    return {
      responseTime: 0,
      payloadSize: 0,
      requestSize: 0,
      totalSize: 0
    };
  }
  
  const sum = metrics.reduce((acc, metric) => {
    return {
      responseTime: acc.responseTime + metric.responseTime,
      payloadSize: acc.payloadSize + metric.payloadSize,
      requestSize: acc.requestSize + metric.requestSize,
      totalSize: acc.totalSize + metric.totalSize
    };
  }, { responseTime: 0, payloadSize: 0, requestSize: 0, totalSize: 0 });
  
  return {
    responseTime: sum.responseTime / metrics.length,
    payloadSize: sum.payloadSize / metrics.length,
    requestSize: sum.requestSize / metrics.length,
    totalSize: sum.totalSize / metrics.length
  };
}

/**
 * Generate observations based on metrics
 */
function generateObservations(restAvg, grpcAvg) {
  const observations = [];
  
  if (grpcAvg.responseTime < restAvg.responseTime) {
    observations.push({
      category: 'Response Time',
      finding: `gRPC is ${((restAvg.responseTime - grpcAvg.responseTime) / restAvg.responseTime * 100).toFixed(2)}% faster`,
      reason: 'gRPC uses HTTP/2 with multiplexing and binary Protocol Buffers reduce serialization overhead'
    });
  }
  
  if (grpcAvg.payloadSize < restAvg.payloadSize) {
    observations.push({
      category: 'Payload Size',
      finding: `gRPC payloads are ${((restAvg.payloadSize - grpcAvg.payloadSize) / restAvg.payloadSize * 100).toFixed(2)}% smaller`,
      reason: 'Protocol Buffers use binary encoding which is more compact than JSON text encoding'
    });
  }
  
  if (grpcAvg.totalSize < restAvg.totalSize) {
    observations.push({
      category: 'Total Data Transfer',
      finding: `gRPC transfers ${((restAvg.totalSize - grpcAvg.totalSize) / restAvg.totalSize * 100).toFixed(2)}% less data`,
      reason: 'Binary serialization and HTTP/2 header compression reduce overall data transfer'
    });
  }
  
  observations.push({
    category: 'Audio Data',
    finding: 'Audio over REST requires base64 encoding (33% overhead), gRPC handles binary natively',
    reason: 'REST JSON must encode binary as base64 strings, while gRPC can send raw binary data'
  });
  
  observations.push({
    category: 'Scalability',
    finding: 'gRPC is better suited for microservices communication',
    reason: 'HTTP/2 multiplexing, connection pooling, and binary serialization make gRPC ideal for service-to-service communication'
  });
  
  return observations;
}

/**
 * Clear all metrics
 */
export function clearMetrics() {
  performanceMetrics = {
    rest: [],
    grpc: []
  };
  console.log('[Performance Comparison] Metrics cleared');
}

/**
 * Get all metrics
 */
export function getAllMetrics() {
  return performanceMetrics;
}

