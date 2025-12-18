import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load the proto file
const PROTO_PATH = join(__dirname, "../proto/translation.proto");

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const translationProto =
  grpc.loadPackageDefinition(packageDefinition).translation;

// Hardcoded translation dictionary
const translations = {
  en: {
    es: {
      hello: "hola",
      hi: "hola",
      halo: "hola", // Handle misspelling/variation
      world: "mundo",
      "how are you": "cómo estás",
      "good morning": "buenos días",
      "good afternoon": "buenas tardes",
      "good evening": "buenas noches",
      "thank you": "gracias",
      yes: "sí",
      no: "no",
      goodbye: "adiós",
      my: "mi",
      name: "nombre",
      is: "es",
      i: "yo",
      am: "soy",
      are: "eres",
      you: "tú",
      your: "tu",
      father: "padre",
      mother: "madre",
      the: "el",
      a: "un",
      an: "un",
      and: "y",
      or: "o",
      but: "pero",
      with: "con",
      from: "de",
      to: "a",
      in: "en",
      on: "en",
      at: "en",
      this: "esto",
      that: "eso",
      what: "qué",
      where: "dónde",
      when: "cuándo",
      why: "por qué",
    },
    fr: {
      hello: "bonjour",
      hi: "salut",
      world: "monde",
      "how are you": "comment allez-vous",
      "good morning": "bonjour",
      "thank you": "merci",
      yes: "oui",
      no: "non",
      goodbye: "au revoir",
      my: "mon",
      name: "nom",
      is: "est",
      i: "je",
      am: "suis",
      your: "ton",
      father: "père",
      mother: "mère",
    },
    de: {
      hello: "hallo",
      hi: "hallo",
      world: "welt",
      "how are you": "wie geht es dir",
      "good morning": "guten morgen",
      "thank you": "danke",
      yes: "ja",
      no: "nein",
      goodbye: "auf wiedersehen",
      my: "mein",
      name: "name",
      is: "ist",
      i: "ich",
      am: "bin",
      your: "dein",
      father: "vater",
      mother: "mutter",
    },
    hi: {
      hello: "नमस्ते",
      world: "दुनिया",
      "how are you": "आप कैसे हैं",
      "good morning": "सुप्रभात",
      "thank you": "धन्यवाद",
      yes: "हाँ",
      no: "नहीं",
      goodbye: "अलविदा",
    },
  },
  es: {
    en: {
      hola: "hello",
      halo: "hello", // Handle misspelling/variation
      mundo: "world",
      "cómo estás": "how are you",
      "buenos días": "good morning",
      "buenas tardes": "good afternoon",
      "buenas noches": "good evening",
      gracias: "thank you",
      sí: "yes",
      no: "no",
      adiós: "goodbye",
      mi: "my",
      nombre: "name",
      es: "is",
      yo: "i",
      soy: "am",
      eres: "are",
      tú: "you",
      tu: "your",
      padre: "father",
      madre: "mother",
      el: "the",
      un: "a",
      y: "and",
      o: "or",
      pero: "but",
      con: "with",
      de: "from",
      en: "in",
    },
    fr: {
      hola: "bonjour",
      mundo: "monde",
      "cómo estás": "comment allez-vous",
      gracias: "merci",
      sí: "oui",
      no: "non",
      adiós: "au revoir",
    },
    de: {
      hola: "hallo",
      mundo: "welt",
      "cómo estás": "wie geht es dir",
      gracias: "danke",
      sí: "ja",
      no: "nein",
      adiós: "auf wiedersehen",
    },
  },
  fr: {
    en: {
      bonjour: "hello",
      monde: "world",
      "comment allez-vous": "how are you",
      merci: "thank you",
      oui: "yes",
      non: "no",
      "au revoir": "goodbye",
      mon: "my",
      nom: "name",
      est: "is",
      je: "i",
      suis: "am",
      ton: "your",
      père: "father",
      mère: "mother",
    },
    es: {
      bonjour: "hola",
      monde: "mundo",
      "comment allez-vous": "cómo estás",
      merci: "gracias",
      oui: "sí",
      non: "no",
      "au revoir": "adiós",
    },
    de: {
      bonjour: "hallo",
      monde: "welt",
      "comment allez-vous": "wie geht es dir",
      merci: "danke",
      oui: "ja",
      non: "nein",
      "au revoir": "auf wiedersehen",
    },
  },
  de: {
    en: {
      hallo: "hello",
      welt: "world",
      "wie geht es dir": "how are you",
      "guten morgen": "good morning",
      danke: "thank you",
      ja: "yes",
      nein: "no",
      "auf wiedersehen": "goodbye",
      mein: "my",
      name: "name",
      ist: "is",
      ich: "i",
      bin: "am",
      dein: "your",
      vater: "father",
      mutter: "mother",
    },
    es: {
      hallo: "hola",
      welt: "mundo",
      "wie geht es dir": "cómo estás",
      danke: "gracias",
      ja: "sí",
      nein: "no",
      "auf wiedersehen": "adiós",
    },
    fr: {
      hallo: "bonjour",
      welt: "monde",
      "wie geht es dir": "comment allez-vous",
      danke: "merci",
      ja: "oui",
      nein: "non",
      "auf wiedersehen": "au revoir",
    },
  },
  hi: {
    en: {
      नमस्ते: "hello",
      दुनिया: "world",
      "आप कैसे हैं": "how are you",
      सुप्रभात: "good morning",
      धन्यवाद: "thank you",
      हाँ: "yes",
      नहीं: "no",
      अलविदा: "goodbye",
    },
    es: {
      नमस्ते: "hola",
      दुनिया: "mundo",
      "आप कैसे हैं": "cómo estás",
      सुप्रभात: "buenos días",
      धन्यवाद: "gracias",
      हाँ: "sí",
      नहीं: "no",
      अलविदा: "adiós",
    },
  },
};

// Translation function
function translateText(text, sourceLang, targetLang) {
  const lowerText = text.toLowerCase().trim();

  console.log(`[Translation Function] Input:`, {
    text,
    lowerText,
    sourceLang,
    targetLang,
    sourceEqualsTarget: sourceLang === targetLang,
  });

  // If same language, return original
  if (sourceLang === targetLang) {
    console.log(
      `[Translation Function] Same language (${sourceLang}), returning original`
    );
    return text;
  }

  // Helper function to check if a word exists in English dictionary
  function isEnglishWord(word) {
    const cleanWord = word.replace(/[.,!?;:]+$/, "").toLowerCase();
    return (
      translations["en"] &&
      (translations["en"]["es"]?.[cleanWord] ||
        translations["en"]["fr"]?.[cleanWord] ||
        translations["en"]["de"]?.[cleanWord] ||
        translations["en"]["hi"]?.[cleanWord])
    );
  }

  // Helper function to translate from English
  function translateFromEnglish(text, targetLang) {
    const lowerText = text.toLowerCase().trim();
    const words = text.split(/\s+/);

    // Try exact phrase match from English
    if (translations["en"] && translations["en"][targetLang]) {
      const exactMatch = translations["en"][targetLang][lowerText];
      if (exactMatch) {
        return exactMatch;
      }
    }

    // Try word-by-word from English
    const translatedWords = words.map((word) => {
      const cleanWord = word.replace(/[.,!?;:]+$/, "").toLowerCase();
      const punctuation = word.match(/[.,!?;:]+$/);

      if (translations["en"] && translations["en"][targetLang]) {
        const wordTranslation = translations["en"][targetLang][cleanWord];
        if (wordTranslation) {
          return wordTranslation + (punctuation ? punctuation[0] : "");
        }
      }
      return word;
    });

    const result = translatedWords.join(" ");
    if (result.toLowerCase() !== lowerText) {
      return result;
    }
    return null;
  }

  const words = text.split(/\s+/);

  console.log(`[Translation Function] Processing:`, {
    wordCount: words.length,
    sourceLang,
    targetLang,
    hasSourceDict: !!translations[sourceLang],
    hasTargetInSource: !!(
      translations[sourceLang] && translations[sourceLang][targetLang]
    ),
  });

  // If source language is English, translate from English
  if (sourceLang === "en") {
    console.log(
      `[Translation Function] Source is English, translating from English`
    );
    const englishTranslation = translateFromEnglish(text, targetLang);
    if (englishTranslation) {
      return englishTranslation;
    }
  }

  // First, try exact phrase match from source language
  if (translations[sourceLang] && translations[sourceLang][targetLang]) {
    console.log(
      `[Translation Function] Trying exact match from ${sourceLang} → ${targetLang}`
    );
    const translation = translations[sourceLang][targetLang][lowerText];
    if (translation) {
      console.log(
        `[Translation Function] Found exact match: "${lowerText}" → "${translation}"`
      );
      return translation;
    } else {
      console.log(
        `[Translation Function] No exact match found for "${lowerText}"`
      );
    }
  } else {
    console.log(
      `[Translation Function] No translation dictionary for ${sourceLang} → ${targetLang}`
    );
  }

  // If exact match not found, try word-by-word translation from source language
  const translatedWords = words.map((word) => {
    const cleanWord = word.replace(/[.,!?;:]+$/, "").toLowerCase();
    const punctuation = word.match(/[.,!?;:]+$/);

    // PRIORITY 1: Try to translate the word from source language
    if (translations[sourceLang] && translations[sourceLang][targetLang]) {
      const wordTranslation = translations[sourceLang][targetLang][cleanWord];
      if (wordTranslation) {
        console.log(
          `[Translation Function] Word "${cleanWord}" translated from ${sourceLang} to ${targetLang}: "${wordTranslation}"`
        );
        return wordTranslation + (punctuation ? punctuation[0] : "");
      } else {
        console.log(
          `[Translation Function] Word "${cleanWord}" not found in ${sourceLang} → ${targetLang} dictionary`
        );
      }
    } else {
      console.log(
        `[Translation Function] No dictionary available for ${sourceLang} → ${targetLang}`
      );
    }

    // PRIORITY 2: If source is not English and word not found in source language,
    // and we're NOT translating to English, try English as fallback
    // (This handles cases where user types English but sourceLang is set to something else)
    // NOTE: When translating TO English, we should only use the source language dictionary
    if (
      sourceLang !== "en" &&
      targetLang !== "en" &&
      translations["en"] &&
      translations["en"][targetLang]
    ) {
      const englishWordTranslation = translations["en"][targetLang][cleanWord];
      if (englishWordTranslation) {
        return englishWordTranslation + (punctuation ? punctuation[0] : "");
      }
    }

    // If word not found, return original word
    return word;
  });

  const wordByWordTranslation = translatedWords.join(" ");

  console.log(`[Translation Function] Word-by-word result:`, {
    original: lowerText,
    translated: wordByWordTranslation.toLowerCase(),
    areDifferent: wordByWordTranslation.toLowerCase() !== lowerText,
  });

  // If we got a different result (some words were translated), return it
  if (wordByWordTranslation.toLowerCase() !== lowerText) {
    console.log(
      `[Translation Service] Word-by-word translation: ${sourceLang} → ${targetLang}`
    );
    return wordByWordTranslation;
  } else {
    console.log(
      `[Translation Service] No words were translated, result same as input`
    );
  }

  // Final fallback: if source is not English and no translation found,
  // and we're NOT translating to English, try translating from English
  // (handles English text with wrong sourceLang)
  // NOTE: When translating TO English, we should only use the source language dictionary
  if (
    sourceLang !== "en" &&
    targetLang !== "en" &&
    translations["en"] &&
    translations["en"][targetLang]
  ) {
    // Check if text looks like English (contains words from English dictionary)
    const wordsInText = text.toLowerCase().split(/\s+/);
    const hasEnglishWords = wordsInText.some((word) => {
      const cleanWord = word.replace(/[.,!?;:]+$/, "").toLowerCase();
      return (
        translations["en"]["es"]?.[cleanWord] ||
        translations["en"]["fr"]?.[cleanWord] ||
        translations["en"]["de"]?.[cleanWord] ||
        translations["en"]["hi"]?.[cleanWord]
      );
    });

    if (hasEnglishWords) {
      console.log(
        `[Translation Service] Fallback to English: detected English text with sourceLang=${sourceLang}`
      );
      const englishTranslation = translateFromEnglish(text, targetLang);
      if (englishTranslation) {
        return englishTranslation;
      }
    }
  }

  // If no translation found, return with prefix
  return `[${targetLang.toUpperCase()}] ${text}`;
}

// Implementation of the TranslateText RPC
function translateTextHandler(call, callback) {
  const { text, source_language, target_language } = call.request;

  console.log(
    `[Translation Service] Received: "${text}" (${source_language} → ${target_language})`
  );
  console.log(
    `[Translation Service] Request details:`,
    JSON.stringify({ text, source_language, target_language }, null, 2)
  );

  // Validate source and target languages
  if (!source_language || !target_language) {
    console.error(`[Translation Service] Missing language parameters`);
    callback({
      code: grpc.status.INVALID_ARGUMENT,
      message: "Missing source_language or target_language",
    });
    return;
  }

  const translatedText = translateText(text, source_language, target_language);

  console.log(`[Translation Service] Translated: "${translatedText}"`);
  console.log(
    `[Translation Service] Translation path: ${source_language} → ${target_language}`
  );

  callback(null, {
    translated_text: translatedText,
    source_language: source_language,
    target_language: target_language,
  });
}

// Create gRPC server
function main() {
  const server = new grpc.Server();

  server.addService(translationProto.TranslationService.service, {
    TranslateText: translateTextHandler,
  });

  const port = "0.0.0.0:50051";
  server.bindAsync(
    port,
    grpc.ServerCredentials.createInsecure(),
    (error, port) => {
      if (error) {
        console.error("Failed to start Translation Service:", error);
        return;
      }
      console.log(`Translation Service listening on ${port}`);
      server.start();
    }
  );
}

main();
