// ============================================================
// server/src/services/speechToText.js
// Sends audio to Google Cloud Speech-to-Text v2 and returns
// the transcript string.
//
// AUTH: Uses Application Default Credentials (ADC) automatically.
//   Local dev  → run: gcloud auth application-default login
//   Production → Firebase Functions uses the project service account
//   No JSON key file needed!
// ============================================================

const speech = require("@google-cloud/speech");

// SpeechClient automatically uses ADC — no credentials config needed.
// It checks in order:
//   1. GOOGLE_APPLICATION_CREDENTIALS env var (if set)
//   2. gcloud ADC credentials (~/.config/gcloud/)
//   3. GCE/Cloud Functions built-in service account
const client = new speech.SpeechClient();

/**
 * Transcribe audio buffer using Google Cloud Speech-to-Text v2
 *
 * @param {Buffer} audioBuffer - Raw audio bytes
 * @param {string} languageCode - BCP-47 language code e.g. "hi-IN"
 * @param {string} encoding - Audio encoding e.g. "WEBM_OPUS" or "LINEAR16"
 * @param {number} sampleRateHertz - Sample rate (16000 for most browsers)
 * @returns {Promise<string>} - Transcription text
 */
async function transcribeAudio(
  audioBuffer,
  languageCode = "en-IN",
  encoding = "WEBM_OPUS",
  sampleRateHertz = 48000
) {
  // Convert buffer to base64 — required by Google STT API
  const audioBytes = audioBuffer.toString("base64");

  // Build the recognition request
  const request = {
    config: {
      encoding: encoding,
      sampleRateHertz: sampleRateHertz,
      languageCode: languageCode,
      // Enable automatic punctuation for cleaner transcripts
      enableAutomaticPunctuation: true,
      // Model selection: "latest_long" works well for conversational speech
      model: "latest_long",
    },
    audio: {
      content: audioBytes,
    },
  };

  try {
    // Call the Speech-to-Text API
    const [response] = await client.recognize(request);

    // Combine all result chunks into a single transcript string
    const transcript = response.results
      .map((result) => result.alternatives[0].transcript)
      .join(" ")
      .trim();

    console.log(`📝 Transcript (${languageCode}): "${transcript}"`);
    return transcript || "[No speech detected]";
  } catch (error) {
    console.error("❌ Speech-to-Text Error:", error.message);
    throw new Error(`Speech-to-Text failed: ${error.message}`);
  }
}

module.exports = { transcribeAudio };
