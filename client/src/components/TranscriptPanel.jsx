// ============================================================
// src/components/TranscriptPanel.jsx
// Shows the speech-to-text transcript from Google STT
// and the text emotion analysis result from Gemini.
// ============================================================

import React from "react";
import useEmotionStore from "../store/useEmotionStore";

// Sentiment color mapping
const SENTIMENT_STYLES = {
  positive: { bg: "bg-green-500/15", border: "border-green-500/30", text: "text-green-400" },
  negative: { bg: "bg-red-500/15", border: "border-red-500/30", text: "text-red-400" },
  neutral: { bg: "bg-slate-500/15", border: "border-slate-500/30", text: "text-slate-400" },
};

const EMOTION_EMOJI = {
  happy: "😊", sad: "😢", angry: "😠", fearful: "😨",
  disgusted: "🤢", surprised: "😲", neutral: "😐",
  excited: "🤩", stressed: "😰", confused: "😕",
};

export default function TranscriptPanel() {
  const { transcript, textEmotion } = useEmotionStore();

  const sentimentStyle = SENTIMENT_STYLES[textEmotion?.sentiment] || SENTIMENT_STYLES.neutral;

  return (
    <div className="glass-card p-6 space-y-5">
      <p className="section-title">Speech Transcript & Text Emotion</p>

      {/* Transcript box */}
      <div>
        <p className="text-xs text-slate-500 mb-2 flex items-center gap-1">
          <span>📝</span> Transcript (Google Speech-to-Text)
        </p>
        <div
          id="transcript-box"
          className="min-h-[80px] max-h-[160px] overflow-y-auto p-4 rounded-xl text-sm leading-relaxed"
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.08)",
            color: transcript ? "#e2e8f0" : "#6b7280",
          }}
        >
          {transcript || "No transcript available. Ensure you spoke during the recording."}
        </div>
      </div>

      {/* Text emotion from Gemini */}
      {textEmotion && (
        <div>
          <p className="text-xs text-slate-500 mb-3 flex items-center gap-1">
            <span>🤖</span> Emotion Analysis (Gemini AI)
          </p>

          {/* Emotion + sentiment badges */}
          <div className="flex flex-wrap gap-3 mb-4">
            {/* Emotion badge */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-brand-500/20 border border-brand-500/30">
              <span className="text-xl">
                {EMOTION_EMOJI[textEmotion.emotion] || "🙂"}
              </span>
              <div>
                <p className="text-xs text-slate-500">Emotion</p>
                <p className="text-sm font-semibold text-slate-200 capitalize">
                  {textEmotion.emotion}
                </p>
              </div>
            </div>

            {/* Sentiment badge */}
            <div
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${sentimentStyle.bg} ${sentimentStyle.border}`}
            >
              <span className="text-xl">
                {textEmotion.sentiment === "positive"
                  ? "⬆️"
                  : textEmotion.sentiment === "negative"
                  ? "⬇️"
                  : "➡️"}
              </span>
              <div>
                <p className="text-xs text-slate-500">Sentiment</p>
                <p className={`text-sm font-semibold capitalize ${sentimentStyle.text}`}>
                  {textEmotion.sentiment}
                </p>
              </div>
            </div>

            {/* Confidence badge */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-surface-700/50 border border-white/10">
              <span className="text-xl">🎯</span>
              <div>
                <p className="text-xs text-slate-500">Confidence</p>
                <p className="text-sm font-semibold text-slate-200">
                  {Math.round((textEmotion.confidence || 0) * 100)}%
                </p>
              </div>
            </div>
          </div>

          {/* Confidence bar */}
          <div className="mb-4">
            <div className="h-2 bg-surface-600 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${Math.round((textEmotion.confidence || 0) * 100)}%`,
                  background: "linear-gradient(90deg, #5068f5, #a78bfa)",
                }}
              />
            </div>
          </div>

          {/* Gemini's explanation */}
          {textEmotion.explanation && (
            <div className="p-3 rounded-xl bg-surface-700/50 border border-white/8">
              <p className="text-xs text-slate-500 mb-1">Gemini's Explanation</p>
              <p className="text-sm text-slate-300 leading-relaxed">
                {textEmotion.explanation}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
