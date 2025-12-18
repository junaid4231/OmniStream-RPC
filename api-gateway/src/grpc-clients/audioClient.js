import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load the proto file
const PROTO_PATH = join(__dirname, '../../../proto/audio.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true
});

const audioProto = grpc.loadPackageDefinition(packageDefinition).audio;

// Create gRPC client
const client = new audioProto.AudioService(
  'localhost:50052',
  grpc.credentials.createInsecure()
);

/**
 * Process audio using gRPC Audio Service
 * @param {Buffer} audioData - Audio data as Buffer
 * @param {string} sourceLanguage - Source language code
 * @param {string} targetLanguage - Target language code
 * @returns {Promise<{translated_audio_data: Buffer, source_language: string, target_language: string, size: number}>}
 */
export function processAudio(audioData, sourceLanguage, targetLanguage) {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    
    // Ensure audioData is a Buffer
    const audioBuffer = Buffer.isBuffer(audioData) ? audioData : Buffer.from(audioData);
    
    const request = {
      audio_data: audioBuffer,
      source_language: sourceLanguage,
      target_language: targetLanguage
    };
    
    const requestSize = audioBuffer.length + sourceLanguage.length + targetLanguage.length;
    
    console.log(`[gRPC Client] Calling AudioService.ProcessAudio`);
    console.log(`  Request size: ${requestSize} bytes (${(requestSize / 1024).toFixed(2)} KB)`);
    
    client.ProcessAudio(request, (error, response) => {
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      if (error) {
        console.error(`[gRPC Client] Audio processing error (${responseTime}ms):`, error);
        reject(error);
        return;
      }
      
      const responseSize = response.translated_audio_data ? response.translated_audio_data.length : 0;
      console.log(`[gRPC Client] Audio processing completed (${responseTime}ms)`);
      console.log(`  Response size: ${responseSize} bytes (${(responseSize / 1024).toFixed(2)} KB)`);
      
      // Store performance metrics
      response._grpcMetrics = {
        responseTime,
        requestSize,
        responseSize,
        protocol: 'gRPC'
      };
      
      resolve(response);
    });
  });
}

