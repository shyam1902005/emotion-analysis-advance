// ============================================================
// src/components/AudioMetrics.jsx
// Displays extracted audio features as metric cards + bars.
// ============================================================

import React from "react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar,
  ResponsiveContainer, Tooltip,
} from "recharts";
import useEmotionStore from "../store/useEmotionStore";

export default function AudioMetrics() {
  const { audioFeatures, audioEmotion, recordingDuration } = useEmotionStore();

  const {
    averageVolume = 0,
    silenceDuration = 0,
    speakingPace = 0,
    hesitationCount = 0,
    pitchVariation = 0,
  } = audioFeatures;

  // Speaking duration = total duration - silence
  const speakingDuration = Math.max(0, recordingDuration - silenceDuration);
  const silencePercent = recordingDuration > 0
    ? Math.round((silenceDuration / recordingDuration) * 100)
    : 0;

  // Radar chart data (normalize each metric to 0–100)
  const radarData = [
    { metric: "Volume", value: averageVolume },
    { metric: "Pace", value: Math.min(100, (speakingPace / 200) * 100) },
    { metric: "Fluency", value: Math.max(0, 100 - hesitationCount * 10) },
    { metric: "Expression", value: Math.min(100, (pitchVariation / 50) * 100) },
    { metric: "Speaking%", value: 100 - silencePercent },
  ];

  const metrics = [
    {
      id: "avg-volume",
      icon: "🔊",
      label: "Average Volume",
      value: `${averageVolume}%`,
      bar: averageVolume,
      barColor: "#5068f5",
    },
    {
      id: "speaking-pace",
      icon: "💬",
      label: "Speaking Pace",
      value: `${speakingPace} wpm`,
      bar: Math.min(100, (speakingPace / 200) * 100),
      barColor: "#22c55e",
    },
    {
      id: "silence-duration",
      icon: "🔇",
      label: "Silence",
      value: `${silenceDuration}s (${silencePercent}%)`,
      bar: silencePercent,
      barColor: "#f59e0b",
    },
    {
      id: "hesitation-count",
      icon: "🤔",
      label: "Hesitations",
      value: `${hesitationCount} filler words`,
      bar: Math.min(100, hesitationCount * 10),
      barColor: "#ef4444",
    },
    {
      id: "pitch-variation",
      icon: "🎵",
      label: "Pitch Variation",
      value: `${pitchVariation} (std dev)`,
      bar: Math.min(100, (pitchVariation / 50) * 100),
      barColor: "#a855f7",
    },
  ];

  return (
    <div className="glass-card p-6">
      <p className="section-title mb-5">Audio Metrics</p>

      {/* Inferred audio emotion */}
      {audioEmotion && (
        <div className="mb-5 p-3 rounded-xl bg-surface-700/50 flex items-center gap-3">
          <span className="text-2xl">🎤</span>
          <div>
            <p className="text-xs text-slate-500">Inferred from audio</p>
            <p className="font-semibold text-slate-200 capitalize">
              {audioEmotion.emotion}
              <span className="ml-2 text-xs text-slate-400">
                ({Math.round((audioEmotion.confidence || 0) * 100)}% confidence)
              </span>
            </p>
          </div>
        </div>
      )}

      {/* Metric bars */}
      <div className="space-y-4 mb-6">
        {metrics.map((m) => (
          <div key={m.id} id={m.id}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-slate-400">
                {m.icon} {m.label}
              </span>
              <span className="text-sm font-semibold text-slate-200">
                {m.value}
              </span>
            </div>
            <div className="h-1.5 bg-surface-600 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${m.bar}%`, backgroundColor: m.barColor }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Radar chart */}
      <div className="mt-4">
        <p className="text-xs text-slate-500 mb-3">Audio Profile Overview</p>
        <ResponsiveContainer width="100%" height={200}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="rgba(255,255,255,0.08)" />
            <PolarAngleAxis
              dataKey="metric"
              tick={{ fill: "#9ca3af", fontSize: 11 }}
            />
            <Radar
              dataKey="value"
              stroke="#5068f5"
              fill="#5068f5"
              fillOpacity={0.25}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1a1d30",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "8px",
                color: "#e2e8f0",
                fontSize: "12px",
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
