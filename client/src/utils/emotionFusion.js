// ============================================================
// src/utils/emotionFusion.js
// Combines facial (40%), audio (30%), and text (30%) emotion
// scores into a single dominant emotion and confidence score.
// ============================================================

// Weights for each modality
const WEIGHTS = {
  facial: 0.4,
  audio: 0.3,
  text: 0.3,
};

// Map emotion labels to a numeric index for comparison
// (we group related emotions to handle mismatches)
const EMOTION_GROUPS = {
  happy: ["happy", "excited"],
  sad: ["sad", "depressed"],
  angry: ["angry", "stressed"],
  fearful: ["fearful", "anxious"],
  surprised: ["surprised"],
  disgusted: ["disgusted"],
  neutral: ["neutral", "confused"],
};

/**
 * Given an emotion string, return its canonical group key.
 * e.g. "excited" → "happy", "stressed" → "angry"
 */
function getEmotionGroup(emotion) {
  if (!emotion) return "neutral";
  const lower = emotion.toLowerCase();
  for (const [group, variants] of Object.entries(EMOTION_GROUPS)) {
    if (variants.includes(lower)) return group;
  }
  // If not found in any group, return as-is
  return lower;
}

/**
 * Fuse emotions from all three modalities into a final result.
 *
 * @param {Object} facial  - { emotion: string, confidence: number }
 * @param {Object} audio   - { emotion: string, confidence: number }
 * @param {Object} text    - { emotion: string, confidence: number }
 * @returns {Object} finalResult
 */
export function fuseEmotions(facial, audio, text) {
  // Normalize all emotions to group keys
  const facialGroup = getEmotionGroup(facial?.emotion);
  const audioGroup = getEmotionGroup(audio?.emotion);
  const textGroup = getEmotionGroup(text?.emotion);

  // Weighted confidence for each modality
  const facialWeight = (facial?.confidence || 0.5) * WEIGHTS.facial;
  const audioWeight = (audio?.confidence || 0.5) * WEIGHTS.audio;
  const textWeight = (text?.confidence || 0.5) * WEIGHTS.text;

  // Accumulate scores per emotion group
  const emotionScores = {};

  const addScore = (emotion, weightedScore) => {
    emotionScores[emotion] = (emotionScores[emotion] || 0) + weightedScore;
  };

  addScore(facialGroup, facialWeight);
  addScore(audioGroup, audioWeight);
  addScore(textGroup, textWeight);

  // Pick the emotion with the highest accumulated score
  const sorted = Object.entries(emotionScores).sort((a, b) => b[1] - a[1]);
  const dominantEmotion = sorted[0][0];
  const rawConfidence = sorted[0][1];

  // Normalize confidence to 0–1 range
  // Max possible score = 1.0 (all modalities agree with full confidence)
  const confidence = Math.min(1, rawConfidence);

  return {
    emotion: dominantEmotion,
    confidence: parseFloat(confidence.toFixed(2)),
    breakdown: {
      facial: {
        emotion: facial?.emotion || "unknown",
        confidence: facial?.confidence || 0,
        weight: WEIGHTS.facial,
        contribution: parseFloat(facialWeight.toFixed(3)),
      },
      audio: {
        emotion: audio?.emotion || "unknown",
        confidence: audio?.confidence || 0,
        weight: WEIGHTS.audio,
        contribution: parseFloat(audioWeight.toFixed(3)),
      },
      text: {
        emotion: text?.emotion || "unknown",
        confidence: text?.confidence || 0,
        weight: WEIGHTS.text,
        contribution: parseFloat(textWeight.toFixed(3)),
      },
    },
    allScores: Object.fromEntries(
      sorted.map(([emotion, score]) => [emotion, parseFloat(score.toFixed(3))])
    ),
  };
}
