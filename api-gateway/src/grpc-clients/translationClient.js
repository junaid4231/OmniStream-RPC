import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load the proto file
const PROTO_PATH = join(__dirname, '../../../proto/translation.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true
});

const translationProto = grpc.loadPackageDefinition(packageDefinition).translation;

// Create gRPC client
const client = new translationProto.TranslationService(
  'localhost:50051',
  grpc.credentials.createInsecure()
);

/**
 * Translate text using gRPC Translation Service
 * @param {string} text - Text to translate
 * @param {string} sourceLanguage - Source language code
 * @param {string} targetLanguage - Target language code
 * @returns {Promise<{translated_text: string, source_language: string, target_language: string}>}
 */
export function translateText(text, sourceLanguage, targetLanguage) {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    
    const request = {
      text,
      source_language: sourceLanguage,
      target_language: targetLanguage
    };
    
    console.log(`[gRPC Client] Calling TranslationService.TranslateText`);
    console.log(`  Text: "${text}"`);
    console.log(`  Source Language: ${sourceLanguage}`);
    console.log(`  Target Language: ${targetLanguage}`);
    console.log(`  Request size: ${JSON.stringify(request).length} bytes`);
    
    client.TranslateText(request, (error, response) => {
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      if (error) {
        console.error(`[gRPC Client] Translation error (${responseTime}ms):`, error);
        reject(error);
        return;
      }
      
      const responseSize = JSON.stringify(response).length;
      console.log(`[gRPC Client] Translation completed (${responseTime}ms)`);
      console.log(`  Response size: ${responseSize} bytes`);
      console.log(`  Translated: "${response.translated_text}"`);
      
      // Store performance metrics
      response._grpcMetrics = {
        responseTime,
        requestSize: JSON.stringify(request).length,
        responseSize,
        protocol: 'gRPC'
      };
      
      resolve(response);
    });
  });
}

