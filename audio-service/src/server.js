import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync, unlinkSync } from 'fs';
import { tmpdir } from 'os';
import { randomBytes } from 'crypto';
import gTTS from 'gtts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load the proto file
const PROTO_PATH = join(__dirname, '../proto/audio.proto');
const TRANSLATION_PROTO_PATH = join(__dirname, '../../proto/translation.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true
});

const translationPackageDefinition = protoLoader.loadSync(TRANSLATION_PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true
});

const audioProto = grpc.loadPackageDefinition(packageDefinition).audio;
const translationProto = grpc.loadPackageDefinition(translationPackageDefinition).translation;

// Create translation service client
const translationClient = new translationProto.TranslationService(
  'localhost:50051',
  grpc.credentials.createInsecure()
);

// Language code mapping for gTTS
const languageMap = {
  'en': 'en',
  'es': 'es',
  'fr': 'fr',
  'de': 'de',
  'hi': 'hi'
};

// Simple STT: Extract text from audio using a basic approach
// For simplicity, we'll use a pattern-based approach for common phrases
// In a production system, you'd use a proper STT service like Google Cloud Speech-to-Text
async function speechToText(audioBuffer, sourceLanguage) {
  // For demo purposes, we'll use a simple approach:
  // Since we don't have a full STT engine, we'll return a placeholder
  // In a real implementation, you'd use a service like Google Cloud Speech-to-Text
  
  // For now, we'll return a common phrase based on audio size and language
  // This is a simplified approach - in production, use proper STT
  const commonPhrases = {
    'en': ['hello', 'how are you', 'thank you', 'good morning', 'goodbye'],
    'es': ['hola', 'cómo estás', 'gracias', 'buenos días', 'adiós'],
    'fr': ['bonjour', 'comment allez-vous', 'merci', 'bonjour', 'au revoir'],
    'de': ['hallo', 'wie geht es dir', 'danke', 'guten morgen', 'auf wiedersehen'],
    'hi': ['नमस्ते', 'आप कैसे हैं', 'धन्यवाद', 'सुप्रभात', 'अलविदा']
  };
  
  // Simple heuristic: use audio size to pick a phrase (for demo)
  const phrases = commonPhrases[sourceLanguage] || commonPhrases['en'];
  const index = Math.min(Math.floor(audioBuffer.length / 1000), phrases.length - 1);
  const detectedText = phrases[index] || phrases[0];
  
  console.log(`[Audio Service] STT detected (simplified): "${detectedText}"`);
  return detectedText;
}

// Text-to-Speech using gTTS
async function textToSpeech(text, targetLanguage) {
  return new Promise((resolve, reject) => {
    try {
      const lang = languageMap[targetLanguage] || 'en';
      const tts = new gTTS(text, lang);
      
      // Create temporary file
      const tempFile = join(tmpdir(), `audio_${randomBytes(8).toString('hex')}.mp3`);
      
      tts.save(tempFile, (err) => {
        if (err) {
          console.error('[Audio Service] TTS error:', err);
          reject(err);
          return;
        }
        
        try {
          // Read the generated audio file
          const audioBuffer = readFileSync(tempFile);
          
          // Clean up temporary file
          unlinkSync(tempFile);
          
          console.log(`[Audio Service] TTS generated: ${audioBuffer.length} bytes`);
          resolve(audioBuffer);
        } catch (readErr) {
          console.error('[Audio Service] Error reading TTS file:', readErr);
          reject(readErr);
        }
      });
    } catch (error) {
      console.error('[Audio Service] TTS initialization error:', error);
      reject(error);
    }
  });
}

// Translate text using translation service
function translateText(text, sourceLanguage, targetLanguage) {
  return new Promise((resolve, reject) => {
    const request = {
      text,
      source_language: sourceLanguage,
      target_language: targetLanguage
    };
    
    translationClient.TranslateText(request, (error, response) => {
      if (error) {
        console.error('[Audio Service] Translation error:', error);
        reject(error);
        return;
      }
      
      console.log(`[Audio Service] Translated: "${text}" → "${response.translated_text}"`);
      resolve(response.translated_text);
    });
  });
}

// Implementation of the ProcessAudio RPC
async function processAudioHandler(call, callback) {
  try {
    const { audio_data, source_language, target_language } = call.request;
    
    const originalSize = audio_data ? audio_data.length : 0;
    console.log(`[Audio Service] Received audio: ${originalSize} bytes (${source_language} → ${target_language})`);
    
    // Step 1: Convert audio to text (STT)
    const audioBuffer = Buffer.from(audio_data);
    const detectedText = await speechToText(audioBuffer, source_language);
    
    // Step 2: Translate the text
    const translatedText = await translateText(detectedText, source_language, target_language);
    
    // Step 3: Convert translated text to audio (TTS)
    const translatedAudio = await textToSpeech(translatedText, target_language);
    
    console.log(`[Audio Service] Generated translated audio: ${translatedAudio.length} bytes`);
    
    callback(null, {
      translated_audio_data: translatedAudio,
      source_language: source_language,
      target_language: target_language,
      size: translatedAudio.length
    });
  } catch (error) {
    console.error('[Audio Service] Error processing audio:', error);
    callback({
      code: grpc.status.INTERNAL,
      message: `Audio processing failed: ${error.message}`
    });
  }
}

// Create gRPC server
function main() {
  const server = new grpc.Server();
  
  server.addService(audioProto.AudioService.service, {
    ProcessAudio: processAudioHandler
  });
  
  const port = '0.0.0.0:50052';
  server.bindAsync(port, grpc.ServerCredentials.createInsecure(), (error, port) => {
    if (error) {
      console.error('Failed to start Audio Service:', error);
      return;
    }
    console.log(`Audio Service listening on ${port}`);
    server.start();
  });
}

main();

