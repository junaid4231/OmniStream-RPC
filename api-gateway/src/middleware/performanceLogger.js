// Performance logging middleware
export function performanceLogger(req, res, next) {
  const startTime = Date.now();
  const startMemory = process.memoryUsage().heapUsed;
  
  // Store original methods
  const originalSend = res.send;
  const originalJson = res.json;
  
  // Override res.send to capture response size
  res.send = function(data) {
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    const endMemory = process.memoryUsage().heapUsed;
    const memoryUsed = (endMemory - startMemory) / 1024 / 1024; // MB
    
    let payloadSize = 0;
    if (data) {
      if (typeof data === 'string') {
        payloadSize = Buffer.byteLength(data, 'utf8');
      } else if (Buffer.isBuffer(data)) {
        payloadSize = data.length;
      } else {
        payloadSize = Buffer.byteLength(JSON.stringify(data), 'utf8');
      }
    }
    
    // Log performance metrics
    console.log(`[Performance] ${req.method} ${req.path}`);
    console.log(`  Response Time: ${responseTime}ms`);
    console.log(`  Payload Size: ${payloadSize} bytes (${(payloadSize / 1024).toFixed(2)} KB)`);
    console.log(`  Memory Used: ${memoryUsed.toFixed(2)} MB`);
    
    // Store metrics in request object for later comparison
    req.performanceMetrics = {
      responseTime,
      payloadSize,
      memoryUsed,
      timestamp: new Date().toISOString()
    };
    
    // Call original method
    return originalSend.call(this, data);
  };
  
  // Override res.json similarly
  res.json = function(data) {
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    const endMemory = process.memoryUsage().heapUsed;
    const memoryUsed = (endMemory - startMemory) / 1024 / 1024; // MB
    
    const payloadSize = Buffer.byteLength(JSON.stringify(data), 'utf8');
    
    console.log(`[Performance] ${req.method} ${req.path}`);
    console.log(`  Response Time: ${responseTime}ms`);
    console.log(`  Payload Size: ${payloadSize} bytes (${(payloadSize / 1024).toFixed(2)} KB)`);
    console.log(`  Memory Used: ${memoryUsed.toFixed(2)} MB`);
    
    req.performanceMetrics = {
      responseTime,
      payloadSize,
      memoryUsed,
      timestamp: new Date().toISOString()
    };
    
    return originalJson.call(this, data);
  };
  
  next();
}

