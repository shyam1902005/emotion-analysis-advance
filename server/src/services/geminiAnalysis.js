// ============================================================
// server/src/services/geminiAnalysis.js
// Sends transcript text to Google Gemini and returns emotion
// analysis: emotion, sentiment, confidence, explanation.
//
// FIX: GoogleGenerativeAI is initialized lazily (inside the
// function) so it always picks up the current GEMINI_API_KEY,
// even if the env var was set after module first loaded.
// ============================================================

const { GoogleGenerativeAI } = require("@google/generative-ai");

// Language code → human readable name map
const LANGUAGE_NAMES = {
  "en-IN": "English (Indian)",
  "hi-IN": "Hindi",
  "mr-IN": "Marathi",
  "gu-IN": "Gujarati",
  "ta-IN": "Tamil",
  "te-IN": "Telugu",
  "kn-IN": "Kannada",
  "ml-IN": "Malayalam",
  "bn-IN": "Bengali",
  "pa-IN": "Punjabi",
  "ur-IN": "Urdu",
};

/**
 * Analyze the emotion in a text transcript using Gemini 1.5 Flash.
 *
 * @param {string} transcript   - The speech transcript to analyze
 * @param {string} languageCode - BCP-47 code e.g. "hi-IN"
 * @returns {Promise<Object>}   - { emotion, sentiment, confidence, explanation }
 */
async function analyzeTextEmotion(transcript, languageCode = "en-IN") {
  // ── Lazy initialization ────────────────────────────────────
  // Always read the key at call time so env changes are picked up.
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("❌ GEMINI_API_KEY is not set in environment variables.");
    return {
      emotion: "neutral",
      sentiment: "neutral",
      confidence: 0.5,
      explanation: "Gemini API key not configured. Set GEMINI_API_KEY in server/.env",
    };
  }

  // Use v1 API — v1beta does not expose gemini-2.5-flash
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel(
    { model: "gemini-2.5-flash" },
    { apiVersion: "v1alpha" }   // 2.5-flash lives on v1alpha currently
  );

  const langName = LANGUAGE_NAMES[languageCode] || "Unknown";

  const prompt = `
You are an expert emotion analysis AI. Analyze the following speech transcript in ${langName} and return ONLY a valid JSON object.

Transcript: "${transcript}"

Instructions:
- Detect the primary emotion expressed in this text.
- Choose ONE emotion from: happy, sad, angry, surprised, fearful, disgusted, neutral, excited, confused, stressed
- Also identify the overall sentiment: positive, negative, or neutral
- Provide a confidence score from 0 to 1 (e.g. 0.85)
- Give a brief explanation of why you detected this emotion (1-2 sentences, in English)

Return ONLY this JSON (no markdown, no extra text):
{
  "emotion": "happy",
  "sentiment": "positive",
  "confidence": 0.87,
  "explanation": "The speaker uses enthusiastic language indicating a happy and excited state."
}
`;

  try {
    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();

    // Strip markdown code fences if Gemini added them
    const cleaned = responseText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    const parsed = JSON.parse(cleaned);

    const emotion    = parsed.emotion    || "neutral";
    const sentiment  = parsed.sentiment  || "neutral";
    const confidence = Math.min(1, Math.max(0, Number(parsed.confidence) || 0.5));
    const explanation = parsed.explanation || "No explanation provided.";

    console.log(`🤖 Gemini → emotion: "${emotion}" | sentiment: "${sentiment}" | confidence: ${confidence}`);
    return { emotion, sentiment, confidence, explanation };

  } catch (error) {
    console.error("❌ Gemini Analysis Error:", error.message);
    return {
      emotion: "neutral",
      sentiment: "neutral",
      confidence: 0.5,
      explanation: `Gemini analysis failed: ${error.message}`,
    };
  }
}

module.exports = { analyzeTextEmotion };
