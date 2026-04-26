// ============================================================
// src/utils/exportReport.js
// Generates a downloadable JSON report from the analysis data.
// ============================================================

/**
 * Export the full emotion analysis report as a JSON file download.
 *
 * @param {Object} storeState - Current Zustand store state
 */
export function exportReport(storeState) {
  const {
    selectedLanguage,
    facialTimeline,
    audioFeatures,
    audioEmotion,
    transcript,
    textEmotion,
    finalResult,
    recordingDuration,
  } = storeState;

  // Build the report object
  const report = {
    meta: {
      title: "Multimodal Emotion Analysis Report",
      generatedAt: new Date().toISOString(),
      language: selectedLanguage,
      recordingDurationSeconds: recordingDuration,
    },
    facial: {
      timeline: facialTimeline,
      // Summarize: count of each emotion in the timeline
      summary: summarizeFacialTimeline(facialTimeline),
    },
    audio: {
      features: audioFeatures,
      inferredEmotion: audioEmotion,
    },
    text: {
      transcript,
      emotion: textEmotion,
    },
    finalResult,
  };

  // Convert to pretty JSON string
  const jsonString = JSON.stringify(report, null, 2);

  // Create a blob and trigger browser download
  const blob = new Blob([jsonString], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `emotion-report-${Date.now()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Clean up the object URL
  URL.revokeObjectURL(url);
}

/**
 * Count occurrences of each emotion in the facial timeline.
 * @param {Array} timeline - Array of { emotion, confidence, timestamp }
 * @returns {Object} - { happy: 5, neutral: 12, ... }
 */
function summarizeFacialTimeline(timeline) {
  return timeline.reduce((acc, item) => {
    const emotion = item.emotion || "unknown";
    acc[emotion] = (acc[emotion] || 0) + 1;
    return acc;
  }, {});
}
