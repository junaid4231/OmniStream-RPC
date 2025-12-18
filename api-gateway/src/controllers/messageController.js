import { translateText } from '../grpc-clients/translationClient.js';
import { processAudio } from '../grpc-clients/audioClient.js';
import { recordRESTMetrics, recordGRPCMetrics } from '../utils/performanceComparison.js';

// In-memory storage for messages (for demo purposes)
let messages = [];
let userLanguages = {}; // userId -> language

export const messageController = {
  // Send text message
  async sendTextMessage(req, res) {
    try {
      const { userId, text, sourceLanguage, targetLanguage } = req.body;
      
      if (!userId || !text || !targetLanguage) {
        return res.status(400).json({
          error: 'Missing required fields: userId, text, targetLanguage'
        });
      }
      
      // Use sourceLanguage from request, or fallback to user's language setting, or default to 'en'
      const sourceLang = sourceLanguage || userLanguages[userId] || 'en';
      
      console.log(`[API Gateway] Translation request:`, {
        userId,
        text: text.substring(0, 50),
        sourceLanguage: sourceLang,
        targetLanguage: targetLanguage,
        sourceLanguageFromRequest: sourceLanguage,
        userLanguageSetting: userLanguages[userId]
      });
      
      // Measure REST request size
      const restRequestSize = Buffer.byteLength(JSON.stringify(req.body), 'utf8');
      
      // Call gRPC Translation Service
      const translationStartTime = Date.now();
      const translationResponse = await translateText(text, sourceLang, targetLanguage);
      const translationTime = Date.now() - translationStartTime;
      
      // Record gRPC metrics
      if (translationResponse._grpcMetrics) {
        recordGRPCMetrics(
          'TranslationService',
          'TranslateText',
          translationResponse._grpcMetrics.responseTime,
          translationResponse._grpcMetrics.responseSize,
          translationResponse._grpcMetrics.requestSize
        );
      }
      
      // Store message with translation
      const message = {
        id: Date.now().toString(),
        userId,
        type: 'text',
        originalText: text,
        translatedText: translationResponse.translated_text,
        sourceLanguage: translationResponse.source_language,
        targetLanguage: translationResponse.target_language,
        timestamp: new Date().toISOString(),
        grpcMetrics: translationResponse._grpcMetrics
      };
      
      messages.push(message);
      
      // Prepare REST response
      const restResponse = {
        success: true,
        message: message,
        performance: {
          translationTime: `${translationTime}ms`,
          grpcMetrics: translationResponse._grpcMetrics
        }
      };
      
      const restResponseSize = Buffer.byteLength(JSON.stringify(restResponse), 'utf8');
      const restResponseTime = req.performanceMetrics?.responseTime || translationTime;
      
      // Record REST metrics (will be updated after response is sent)
      recordRESTMetrics(
        '/api/messages/text',
        'POST',
        restResponseTime,
        restResponseSize,
        restRequestSize
      );
      
      res.json(restResponse);
    } catch (error) {
      console.error('Error sending text message:', error);
      res.status(500).json({ 
        error: 'Internal server error',
        details: error.message 
      });
    }
  },
  
  // Send audio message
  async sendAudioMessage(req, res) {
    try {
      const { userId, audioData, sourceLanguage, targetLanguage } = req.body;
      
      if (!userId || !audioData || !targetLanguage) {
        return res.status(400).json({
          error: 'Missing required fields: userId, audioData, targetLanguage'
        });
      }
      
      // Use sourceLanguage from request, or fallback to user's language setting, or default to 'en'
      const sourceLang = sourceLanguage || userLanguages[userId] || 'en';
      
      // Convert base64 to buffer
      let audioBuffer;
      try {
        audioBuffer = Buffer.from(audioData, 'base64');
      } catch (e) {
        return res.status(400).json({ error: 'Invalid audio data format' });
      }
      
      // Measure REST request size (base64 encoded audio)
      const restRequestSize = Buffer.byteLength(JSON.stringify(req.body), 'utf8');
      // Note: base64 encoding adds ~33% overhead compared to binary
      const binarySize = audioBuffer.length;
      const base64Overhead = restRequestSize - (binarySize + 100); // Approximate overhead
      
      // Call gRPC Audio Service
      const audioStartTime = Date.now();
      const audioResponse = await processAudio(audioBuffer, sourceLang, targetLanguage);
      const audioTime = Date.now() - audioStartTime;
      
      // Record gRPC metrics
      if (audioResponse._grpcMetrics) {
        recordGRPCMetrics(
          'AudioService',
          'ProcessAudio',
          audioResponse._grpcMetrics.responseTime,
          audioResponse._grpcMetrics.responseSize,
          audioResponse._grpcMetrics.requestSize
        );
      }
      
      // Convert translated audio to base64 for JSON response
      const translatedAudioBase64 = audioResponse.translated_audio_data.toString('base64');
      
      const message = {
        id: Date.now().toString(),
        userId,
        type: 'audio',
        originalAudioSize: audioBuffer.length,
        translatedAudioSize: audioResponse.size,
        translatedAudioData: translatedAudioBase64,
        sourceLanguage: audioResponse.source_language,
        targetLanguage: audioResponse.target_language,
        timestamp: new Date().toISOString(),
        grpcMetrics: audioResponse._grpcMetrics
      };
      
      messages.push(message);
      
      // Prepare REST response
      const restResponse = {
        success: true,
        message: message,
        performance: {
          audioProcessingTime: `${audioTime}ms`,
          grpcMetrics: audioResponse._grpcMetrics,
          base64Overhead: `${base64Overhead} bytes (REST requires base64 encoding)`
        }
      };
      
      const restResponseSize = Buffer.byteLength(JSON.stringify(restResponse), 'utf8');
      const restResponseTime = req.performanceMetrics?.responseTime || audioTime;
      
      // Record REST metrics
      recordRESTMetrics(
        '/api/messages/audio',
        'POST',
        restResponseTime,
        restResponseSize,
        restRequestSize
      );
      
      res.json(restResponse);
    } catch (error) {
      console.error('Error sending audio message:', error);
      res.status(500).json({ 
        error: 'Internal server error',
        details: error.message 
      });
    }
  },
  
  // Set user language
  setUserLanguage(req, res) {
    try {
      const { userId, language } = req.body;
      
      if (!userId || !language) {
        return res.status(400).json({
          error: 'Missing required fields: userId, language'
        });
      }
      
      userLanguages[userId] = language;
      
      res.json({
        success: true,
        message: `User ${userId} language set to ${language}`
      });
    } catch (error) {
      console.error('Error setting user language:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },
  
  // Get chat history
  getChatHistory(req, res) {
    try {
      const { userId } = req.query;
      
      let userMessages = messages;
      if (userId) {
        userMessages = messages.filter(msg => msg.userId === userId);
      }
      
      res.json({
        success: true,
        messages: userMessages,
        count: userMessages.length
      });
    } catch (error) {
      console.error('Error fetching chat history:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
};

