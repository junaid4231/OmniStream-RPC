/**
 * Utility for handling concurrent requests and demonstrating scalability
 */

/**
 * Process multiple requests concurrently
 * @param {Array} requests - Array of async functions to execute
 * @returns {Promise<Array>} - Results of all requests
 */
export async function processConcurrentRequests(requests) {
  const startTime = Date.now();
  console.log(`[Concurrency] Processing ${requests.length} requests concurrently...`);
  
  try {
    const results = await Promise.all(requests.map(async (requestFn, index) => {
      const requestStartTime = Date.now();
      try {
        const result = await requestFn();
        const requestTime = Date.now() - requestStartTime;
        console.log(`[Concurrency] Request ${index + 1} completed in ${requestTime}ms`);
        return {
          success: true,
          index: index + 1,
          result,
          time: requestTime
        };
      } catch (error) {
        const requestTime = Date.now() - requestStartTime;
        console.error(`[Concurrency] Request ${index + 1} failed in ${requestTime}ms:`, error.message);
        return {
          success: false,
          index: index + 1,
          error: error.message,
          time: requestTime
        };
      }
    }));
    
    const totalTime = Date.now() - startTime;
    const avgTime = totalTime / requests.length;
    const successful = results.filter(r => r.success).length;
    
    console.log(`[Concurrency] All requests completed:`);
    console.log(`  Total time: ${totalTime}ms`);
    console.log(`  Average time per request: ${avgTime.toFixed(2)}ms`);
    console.log(`  Successful: ${successful}/${requests.length}`);
    
    return {
      results,
      summary: {
        totalTime,
        avgTime,
        successful,
        total: requests.length
      }
    };
  } catch (error) {
    console.error('[Concurrency] Error processing concurrent requests:', error);
    throw error;
  }
}

/**
 * Demonstrate scalability with multiple concurrent text messages
 */
export function createConcurrentTextRequests(userId, texts, targetLanguage, sendTextMessageFn) {
  return texts.map((text, index) => {
    return async () => {
      console.log(`[Concurrency] Sending text ${index + 1}: "${text}"`);
      return await sendTextMessageFn(userId, text, targetLanguage);
    };
  });
}

/**
 * Demonstrate scalability with multiple concurrent audio messages
 */
export function createConcurrentAudioRequests(userId, audioFiles, targetLanguage, sendAudioMessageFn) {
  return audioFiles.map((audioFile, index) => {
    return async () => {
      console.log(`[Concurrency] Sending audio ${index + 1}: ${audioFile.name || 'audio'}`);
      return await sendAudioMessageFn(userId, audioFile, targetLanguage);
    };
  });
}

