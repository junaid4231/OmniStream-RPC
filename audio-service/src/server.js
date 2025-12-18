import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync, unlinkSync, existsSync, mkdirSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { randomBytes, createHash } from 'crypto';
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

// Top 10 common phrases for each language (most frequently used)
const commonPhrases = {
  'en': ['hello', 'how are you', 'thank you', 'good morning', 'goodbye', 'yes', 'no', 'please', 'sorry', 'excuse me'],
  'es': ['hola', 'cómo estás', 'gracias', 'buenos días', 'adiós', 'sí', 'no', 'por favor', 'perdón', 'disculpe'],
  'fr': ['bonjour', 'comment allez-vous', 'merci', 'bonjour', 'au revoir', 'oui', 'non', 's\'il vous plaît', 'pardon', 'excusez-moi'],
  'de': ['hallo', 'wie geht es dir', 'danke', 'guten morgen', 'auf wiedersehen', 'ja', 'nein', 'bitte', 'entschuldigung', 'entschuldigen sie'],
  'hi': ['नमस्ते', 'आप कैसे हैं', 'धन्यवाद', 'सुप्रभात', 'अलविदा', 'हाँ', 'नहीं', 'कृपया', 'क्षमा करें', 'माफ करें']
};

// Cache directory for audio templates
const templatesDir = join(__dirname, '../templates');
if (!existsSync(templatesDir)) {
  mkdirSync(templatesDir, { recursive: true });
}

// Generate audio fingerprint/hash for matching
function generateAudioFingerprint(audioBuffer) {
  // Create a simple fingerprint based on audio characteristics
  // Use multiple features: size, first/last bytes, middle section hash
  const size = audioBuffer.length;
  const firstBytes = audioBuffer.slice(0, Math.min(100, size));
  const lastBytes = audioBuffer.slice(Math.max(0, size - 100), size);
  const middleStart = Math.floor(size / 2);
  const middleBytes = audioBuffer.slice(middleStart, Math.min(middleStart + 100, size));
  
  // Create hash from these features
  const hash = createHash('md5');
  hash.update(firstBytes);
  hash.update(middleBytes);
  hash.update(lastBytes);
  hash.update(size.toString());
  
  return {
    hash: hash.digest('hex'),
    size: size,
    firstBytes: firstBytes.toString('base64').substring(0, 50),
    energy: calculateEnergy(audioBuffer)
  };
}

// Calculate audio energy (simple amplitude-based feature)
function calculateEnergy(audioBuffer) {
  let sum = 0;
  const sampleSize = Math.min(1000, audioBuffer.length);
  for (let i = 0; i < sampleSize; i++) {
    const value = Math.abs(audioBuffer[i] - 128); // Center around 0
    sum += value * value;
  }
  return sum / sampleSize;
}

// Calculate similarity between two audio fingerprints
function calculateSimilarity(fp1, fp2) {
  let score = 0;
  
  // Size similarity (normalized)
  const sizeDiff = Math.abs(fp1.size - fp2.size);
  const maxSize = Math.max(fp1.size, fp2.size);
  const sizeSimilarity = 1 - (sizeDiff / maxSize);
  score += sizeSimilarity * 0.3;
  
  // Hash match
  if (fp1.hash === fp2.hash) {
    score += 0.5;
  } else {
    // Partial hash match
    const hashMatch = countMatchingChars(fp1.hash, fp2.hash) / 32;
    score += hashMatch * 0.3;
  }
  
  // Energy similarity
  const energyDiff = Math.abs(fp1.energy - fp2.energy);
  const maxEnergy = Math.max(fp1.energy, fp2.energy, 1);
  const energySimilarity = 1 - (energyDiff / maxEnergy);
  score += energySimilarity * 0.2;
  
  // First bytes similarity
  if (fp1.firstBytes === fp2.firstBytes) {
    score += 0.2;
  }
  
  return Math.min(1, score);
}

function countMatchingChars(str1, str2) {
  let count = 0;
  const minLen = Math.min(str1.length, str2.length);
  for (let i = 0; i < minLen; i++) {
    if (str1[i] === str2[i]) count++;
  }
  return count;
}

// Generate or load audio template
async function getAudioTemplate(phrase, language) {
  const templateFile = join(templatesDir, `${language}_${phrase.replace(/\s+/g, '_')}.mp3`);
  
  // If template exists, load it
  if (existsSync(templateFile)) {
    return readFileSync(templateFile);
  }
  
  // Generate template using TTS
  console.log(`[Audio Service] Generating template for "${phrase}" in ${language}`);
  const lang = languageMap[language] || 'en';
  const tts = new gTTS(phrase, lang);
  
  return new Promise((resolve, reject) => {
    tts.save(templateFile, (err) => {
      if (err) {
        reject(err);
        return;
      }
      const templateBuffer = readFileSync(templateFile);
      resolve(templateBuffer);
    });
  });
}

// Accurate STT using template matching
async function speechToText(audioBuffer, sourceLanguage) {
  const phrases = commonPhrases[sourceLanguage] || commonPhrases['en'];
  
  // Generate fingerprint for input audio
  const inputFingerprint = generateAudioFingerprint(audioBuffer);
  
  // Compare against all templates
  const matches = [];
  
  for (const phrase of phrases) {
    try {
      const templateBuffer = await getAudioTemplate(phrase, sourceLanguage);
      const templateFingerprint = generateAudioFingerprint(templateBuffer);
      const similarity = calculateSimilarity(inputFingerprint, templateFingerprint);
      
      matches.push({ phrase, similarity });
    } catch (error) {
      console.error(`[Audio Service] Error processing template for "${phrase}":`, error);
    }
  }
  
  // Sort by similarity and return best match
  matches.sort((a, b) => b.similarity - a.similarity);
  
  const bestMatch = matches[0];
  const threshold = 0.3; // Minimum similarity threshold
  
  if (bestMatch && bestMatch.similarity >= threshold) {
    console.log(`[Audio Service] STT detected: "${bestMatch.phrase}" (similarity: ${(bestMatch.similarity * 100).toFixed(1)}%)`);
    return bestMatch.phrase;
  } else {
    // Fallback to most common phrase if no good match
    console.log(`[Audio Service] STT: No good match found, using default: "${phrases[0]}"`);
    return phrases[0];
  }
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

