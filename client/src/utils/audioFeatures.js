// ============================================================
// src/utils/audioFeatures.js
// Extracts meaningful audio features from a Web Audio API
// AnalyserNode during recording.
// ============================================================

/**
 * Compute audio features from collected analyser data samples.
 *
 * @param {number[]} volumeSamples - Array of RMS volume values (0–255)
 * @param {number} durationSeconds - Total recording duration in seconds
 * @param {string} transcript - Transcript for pace calculation
 * @returns {Object} Audio feature object
 */
export function computeAudioFeatures(volumeSamples, durationSeconds, transcript = "") {
  if (!volumeSamples || volumeSamples.length === 0) {
    return {
      averageVolume: 0,
      silenceDuration: 0,
      speakingPace: 0,
      hesitationCount: 0,
      pitchVariation: 0,
    };
  }

  // ── Average Volume (0–100 normalized) ─────────────────────
  const rawAvg = volumeSamples.reduce((a, b) => a + b, 0) / volumeSamples.length;
  const averageVolume = Math.round((rawAvg / 255) * 100);

  // ── Silence Duration ──────────────────────────────────────
  // A sample is "silent" if its volume is below a threshold (10/255)
  const silenceThreshold = 25; // out of 255
  const silentSamples = volumeSamples.filter((v) => v < silenceThreshold).length;
  // Each sample represents approximately 100ms (we sample ~10 times/sec)
  const silenceDuration = parseFloat(
    ((silentSamples / volumeSamples.length) * durationSeconds).toFixed(1)
  );

  // ── Speaking Pace (words per minute) ─────────────────────
  // Calculated from the transcript word count and recording duration
  const wordCount = transcript
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length;
  const durationMinutes = durationSeconds / 60;
  const speakingPace =
    durationMinutes > 0 ? Math.round(wordCount / durationMinutes) : 0;

  // ── Hesitation Count ─────────────────────────────────────
  // Count common filler words in the transcript
  const fillers = ["um", "uh", "er", "hmm", "like", "you know", "basically", "actually"];
  const lowerTranscript = transcript.toLowerCase();
  const hesitationCount = fillers.reduce((count, filler) => {
    // Count occurrences of each filler word
    const regex = new RegExp(`\\b${filler}\\b`, "gi");
    const matches = lowerTranscript.match(regex);
    return count + (matches ? matches.length : 0);
  }, 0);

  // ── Pitch Variation (estimated) ───────────────────────────
  // We can't directly get pitch from the AnalyserNode frequency data
  // easily, so we use volume variance as a rough proxy for expressiveness.
  const mean = rawAvg;
  const variance =
    volumeSamples.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) /
    volumeSamples.length;
  const pitchVariation = Math.round(Math.sqrt(variance)); // std deviation

  return {
    averageVolume,     // 0–100
    silenceDuration,   // seconds
    speakingPace,      // words per minute
    hesitationCount,   // count
    pitchVariation,    // 0–127 (raw std dev)
  };
}

/**
 * Infer an emotion label from audio features using simple rules.
 * This avoids needing an audio ML model — quick and interpretable.
 *
 * @param {Object} features - Result of computeAudioFeatures()
 * @returns {{ emotion: string, confidence: number }}
 */
export function inferAudioEmotion(features) {
  const { averageVolume, silenceDuration, speakingPace, hesitationCount, pitchVariation } =
    features;

  // Score each emotion based on feature heuristics
  // Higher score = more likely

  // Stressed / Anxious: high volume, fast pace, many hesitations
  const stressScore =
    (averageVolume > 65 ? 0.3 : 0) +
    (speakingPace > 150 ? 0.3 : 0) +
    (hesitationCount > 3 ? 0.4 : 0);

  // Happy / Excited: high volume, fast pace, high pitch variation, low hesitations
  const happyScore =
    (averageVolume > 55 ? 0.3 : 0) +
    (speakingPace > 120 && speakingPace < 180 ? 0.3 : 0) +
    (pitchVariation > 30 ? 0.2 : 0) +
    (hesitationCount <= 2 ? 0.2 : 0);

  // Sad: low volume, slow pace, high silence
  const sadScore =
    (averageVolume < 35 ? 0.4 : 0) +
    (speakingPace < 80 ? 0.3 : 0) +
    (silenceDuration > 3 ? 0.3 : 0);

  // Angry: very high volume, fast pace, low hesitations
  const angryScore =
    (averageVolume > 75 ? 0.4 : 0) +
    (speakingPace > 160 ? 0.3 : 0) +
    (hesitationCount === 0 ? 0.3 : 0);

  // Neutral: moderate everything
  const neutralScore = 0.3; // baseline

  const scores = {
    stressed: stressScore,
    happy: happyScore,
    sad: sadScore,
    angry: angryScore,
    neutral: neutralScore,
  };

  // Pick the emotion with the highest score
  const topEmotion = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];

  return {
    emotion: topEmotion[0],
    confidence: Math.min(0.95, Math.max(0.3, topEmotion[1])),
  };
}
