import axios from 'axios';
import performanceLogger from '../utils/performanceLogger.js';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for performance tracking
api.interceptors.request.use(
  (config) => {
    const operationId = `api_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    config.metadata = {
      operationId,
      startTime: performance.now(),
      endpoint: config.url,
      method: config.method?.toUpperCase() || 'GET',
    };
    performanceLogger.startTimer(operationId, `api_${config.method?.toUpperCase()}_${config.url}`);
    return config;
  },
  (error) => {
    performanceLogger.logError(error, { type: 'request_error' });
    return Promise.reject(error);
  }
);

// Add response interceptor for performance tracking
api.interceptors.response.use(
  (response) => {
    const { operationId, startTime, endpoint, method } = response.config.metadata || {};
    if (operationId) {
      const endTime = performance.now();
      const duration = endTime - startTime;
      const payloadSize = JSON.stringify(response.data).length;

      performanceLogger.endTimer(operationId, {
        endpoint,
        method,
        status: response.status,
        statusText: response.statusText,
        payloadSize,
        duration: Math.round(duration * 100) / 100,
      });
    }
    return response;
  },
  (error) => {
    const { operationId, endpoint, method } = error.config?.metadata || {};
    if (operationId) {
      performanceLogger.endTimer(operationId, {
        endpoint,
        method,
        status: error.response?.status || 'ERROR',
        statusText: error.response?.statusText || error.message,
        error: true,
      });
    }
    performanceLogger.logError(error, {
      type: 'response_error',
      endpoint: error.config?.url,
      method: error.config?.method,
    });
    return Promise.reject(error);
  }
);

export const chatAPI = {
  // Send text message
  sendTextMessage: async (userId, text, sourceLanguage, targetLanguage) => {
    const timerId = performanceLogger.startTimer(
      `sendText_${Date.now()}`,
      'api_POST_messages_text'
    );
    
    try {
      const requestBody = {
        userId,
        text,
        sourceLanguage,
        targetLanguage,
      };
      
      console.log('[API Client] Sending text message request:', requestBody);
      
      const response = await api.post('/messages/text', requestBody);
      
      performanceLogger.endTimer(timerId, {
        endpoint: '/messages/text',
        method: 'POST',
        textLength: text.length,
        sourceLanguage,
        targetLanguage,
      });
      
      return response.data;
    } catch (error) {
      performanceLogger.endTimer(timerId, {
        endpoint: '/messages/text',
        method: 'POST',
        error: true,
      });
      throw error;
    }
  },

  // Send audio message
  sendAudioMessage: async (userId, audioFile, sourceLanguage, targetLanguage) => {
    const timerId = performanceLogger.startTimer(
      `sendAudio_${Date.now()}`,
      'api_POST_messages_audio'
    );
    
    try {
      // Convert file to base64
      const base64StartTime = performance.now();
      const base64Audio = await fileToBase64(audioFile);
      const base64Duration = performance.now() - base64StartTime;
      
      performanceLogger.logUserInteraction({
        action: 'audio_to_base64',
        duration: Math.round(base64Duration * 100) / 100,
        fileSize: audioFile.size,
      });
      
      const response = await api.post('/messages/audio', {
        userId,
        audioData: base64Audio,
        sourceLanguage,
        targetLanguage,
      });
      
      performanceLogger.endTimer(timerId, {
        endpoint: '/messages/audio',
        method: 'POST',
        audioSize: audioFile.size,
        base64Size: base64Audio.length,
        sourceLanguage,
        targetLanguage,
        base64ConversionTime: Math.round(base64Duration * 100) / 100,
      });
      
      return response.data;
    } catch (error) {
      performanceLogger.endTimer(timerId, {
        endpoint: '/messages/audio',
        method: 'POST',
        error: true,
      });
      throw error;
    }
  },

  // Set user language
  setUserLanguage: async (userId, language) => {
    const timerId = performanceLogger.startTimer(
      `setLanguage_${Date.now()}`,
      'api_POST_users_language'
    );
    
    try {
      const response = await api.post('/users/language', {
        userId,
        language,
      });
      
      performanceLogger.endTimer(timerId, {
        endpoint: '/users/language',
        method: 'POST',
        language,
      });
      
      return response.data;
    } catch (error) {
      performanceLogger.endTimer(timerId, {
        endpoint: '/users/language',
        method: 'POST',
        error: true,
      });
      throw error;
    }
  },

  // Get chat history
  getChatHistory: async (userId = null) => {
    const timerId = performanceLogger.startTimer(
      `getHistory_${Date.now()}`,
      'api_GET_messages_history'
    );
    
    try {
      const params = userId ? { userId } : {};
      const response = await api.get('/messages/history', { params });
      
      performanceLogger.endTimer(timerId, {
        endpoint: '/messages/history',
        method: 'GET',
        messageCount: response.data?.messages?.length || 0,
        userId: userId || 'all',
      });
      
      return response.data;
    } catch (error) {
      performanceLogger.endTimer(timerId, {
        endpoint: '/messages/history',
        method: 'GET',
        error: true,
      });
      throw error;
    }
  },
};

// Helper function to convert file to base64
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      // Remove data URL prefix (e.g., "data:audio/wav;base64,")
      const base64 = reader.result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
}

export default api;

