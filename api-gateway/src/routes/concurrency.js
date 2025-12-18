import express from 'express';
import { translateText } from '../grpc-clients/translationClient.js';
import { processConcurrentRequests, createConcurrentTextRequests } from '../utils/concurrentHandler.js';

const router = express.Router();

/**
 * POST /api/concurrency/demo
 * Demonstrates concurrent request handling
 */
router.post('/demo', async (req, res) => {
  try {
    const { userId, texts, targetLanguage } = req.body;
    
    if (!texts || !Array.isArray(texts) || texts.length === 0) {
      return res.status(400).json({
        error: 'Missing or invalid texts array'
      });
    }
    
    const sourceLanguage = 'en'; // Default
    const target = targetLanguage || 'es';
    
    // Create concurrent request functions
    const requests = texts.map((text, index) => {
      return async () => {
        console.log(`[Concurrency Demo] Processing text ${index + 1}: "${text}"`);
        return await translateText(text, sourceLanguage, target);
      };
    });
    
    // Process all requests concurrently
    const result = await processConcurrentRequests(requests);
    
    res.json({
      success: true,
      message: `Processed ${texts.length} requests concurrently`,
      results: result.results,
      summary: result.summary,
      explanation: {
        title: 'Scalability Analysis',
        points: [
          'gRPC uses HTTP/2 which supports multiplexing - multiple requests can be sent over a single connection',
          'This allows true parallel processing without blocking',
          'REST over HTTP/1.1 would require multiple connections or sequential processing',
          'gRPC binary serialization reduces payload size and processing overhead',
          'The concurrent requests demonstrate how microservices can handle multiple users simultaneously'
        ]
      }
    });
  } catch (error) {
    console.error('Error in concurrency demo:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      details: error.message 
    });
  }
});

export default router;

