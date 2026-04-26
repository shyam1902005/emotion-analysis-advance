// ============================================================
// src/components/EmotionDashboard.jsx
// The full results dashboard shown after analysis completes.
// Shows: dominant emotion hero, breakdown charts, transcript,
// audio metrics, facial timeline, and JSON export button.
// ============================================================

import React from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import useEmotionStore from "../store/useEmotionStore";
import FacialTimeline from "./FacialTimeline";
import AudioMetrics from "./AudioMetrics";
import TranscriptPanel from "./TranscriptPanel";
import { exportReport } from "../utils/exportReport";

// Emotion display config
const EMOTION_CONFIG = {
  happy:     { emoji: "😊", color: "#22c55e", label: "Happy" },
  sad:       { emoji: "😢", color: "#3b82f6", label: "Sad" },
  angry:     { emoji: "😠", color: "#ef4444", label: "Angry" },
  fearful:   { emoji: "😨", color: "#a855f7", label: "Fearful" },
  disgusted: { emoji: "🤢", color: "#84cc16", label: "Disgusted" },
  surprised: { emoji: "😲", color: "#f59e0b", label: "Surprised" },
  neutral:   { emoji: "😐", color: "#6b7280", label: "Neutral" },
  stressed:  { emoji: "😰", color: "#ef4444", label: "Stressed" },
  excited:   { emoji: "🤩", color: "#f97316", label: "Excited" },
};

export default function EmotionDashboard() {
  const state = useEmotionStore();
  const { finalResult, reset } = state;

  if (!finalResult) return null;

  const { emotion, confidence, breakdown, allScores } = finalResult;
  const config = EMOTION_CONFIG[emotion] || { emoji: "🙂", color: "#5068f5", label: emotion };

  // Pie chart data — contribution of each modality
  const pieData = [
    {
      name: "Facial (40%)",
      value: Math.round(breakdown.facial.contribution * 100),
      color: "#5068f5",
    },
    {
      name: "Audio (30%)",
      value: Math.round(breakdown.audio.contribution * 100),
      color: "#a78bfa",
    },
    {
      name: "Text (30%)",
      value: Math.round(breakdown.text.contribution * 100),
      color: "#22c55e",
    },
  ];

  // Bar chart for all emotion scores
  const emotionBars = Object.entries(allScores || {}).sort((a, b) => b[1] - a[1]);

  const handleExport = () => exportReport(state);

  return (
    <div className="min-h-screen p-6 animate-fade-in">
      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="section-title mb-1">Analysis Complete</p>
          <h1 className="text-2xl font-bold text-slate-100">Emotion Dashboard</h1>
        </div>
        <div className="flex gap-3">
          <button
            id="btn-export-json"
            onClick={handleExport}
            className="btn-secondary flex items-center gap-2"
          >
            <span>📥</span> Export JSON
          </button>
          <button
            id="btn-new-analysis"
            onClick={reset}
            className="btn-primary flex items-center gap-2"
          >
            <span>🔄</span> New Analysis
          </button>
        </div>
      </div>

      {/* ── Dominant Emotion Hero ───────────────────────────── */}
      <div
        className="glass-card p-8 mb-6 text-center relative overflow-hidden"
        style={{
          borderColor: config.color + "44",
          boxShadow: `0 0 40px ${config.color}22`,
        }}
      >
        {/* Background glow blob */}
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            background: `radial-gradient(circle at center, ${config.color}, transparent 70%)`,
          }}
        />
        <div className="relative z-10">
          <div className="text-8xl mb-4 animate-pulse-slow">{config.emoji}</div>
          <h2
            className="text-4xl font-bold mb-2 capitalize"
            style={{ color: config.color }}
          >
            {config.label}
          </h2>
          <p className="text-slate-400 text-lg mb-5">Dominant Emotion</p>

          {/* Confidence bar */}
          <div className="max-w-sm mx-auto">
            <div className="flex justify-between text-sm text-slate-400 mb-2">
              <span>Confidence</span>
              <span className="font-semibold" style={{ color: config.color }}>
                {Math.round(confidence * 100)}%
              </span>
            </div>
            <div className="h-3 bg-surface-600 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{
                  width: `${Math.round(confidence * 100)}%`,
                  background: `linear-gradient(90deg, ${config.color}88, ${config.color})`,
                  boxShadow: `0 0 10px ${config.color}66`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── Modality Breakdown ──────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* Facial */}
        <div className="glass-card p-5 border-l-4" style={{ borderLeftColor: "#5068f5" }}>
          <p className="section-title mb-3">Facial (40%)</p>
          <div className="text-3xl mb-1">
            {EMOTION_CONFIG[breakdown.facial.emotion]?.emoji || "🙂"}
          </div>
          <p className="font-semibold text-slate-200 capitalize">
            {breakdown.facial.emotion}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {Math.round(breakdown.facial.confidence * 100)}% confidence
          </p>
        </div>

        {/* Audio */}
        <div className="glass-card p-5 border-l-4" style={{ borderLeftColor: "#a78bfa" }}>
          <p className="section-title mb-3">Audio (30%)</p>
          <div className="text-3xl mb-1">
            {EMOTION_CONFIG[breakdown.audio.emotion]?.emoji || "🎤"}
          </div>
          <p className="font-semibold text-slate-200 capitalize">
            {breakdown.audio.emotion}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {Math.round(breakdown.audio.confidence * 100)}% confidence
          </p>
        </div>

        {/* Text */}
        <div className="glass-card p-5 border-l-4" style={{ borderLeftColor: "#22c55e" }}>
          <p className="section-title mb-3">Text / Speech (30%)</p>
          <div className="text-3xl mb-1">
            {EMOTION_CONFIG[breakdown.text.emotion]?.emoji || "💬"}
          </div>
          <p className="font-semibold text-slate-200 capitalize">
            {breakdown.text.emotion}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {Math.round(breakdown.text.confidence * 100)}% confidence
          </p>
        </div>
      </div>

      {/* ── Emotion Score Bars + Pie Chart ──────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* All emotion scores */}
        <div className="glass-card p-6">
          <p className="section-title mb-4">All Emotion Scores</p>
          <div className="space-y-3">
            {emotionBars.map(([em, score]) => {
              const cfg = EMOTION_CONFIG[em] || { emoji: "🙂", color: "#5068f5", label: em };
              return (
                <div key={em}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-slate-400 capitalize">
                      {cfg.emoji} {cfg.label}
                    </span>
                    <span className="text-sm font-semibold" style={{ color: cfg.color }}>
                      {Math.round(score * 100)}%
                    </span>
                  </div>
                  <div className="h-2 bg-surface-600 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.round(score * 100)}%`,
                        backgroundColor: cfg.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Modality contribution pie */}
        <div className="glass-card p-6">
          <p className="section-title mb-4">Modality Contribution</p>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={4}
                dataKey="value"
              >
                {pieData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1a1d30",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "8px",
                  color: "#e2e8f0",
                  fontSize: "12px",
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: "12px", color: "#9ca3af" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Facial Timeline ─────────────────────────────────── */}
      <div className="mb-6">
        <FacialTimeline />
      </div>

      {/* ── Audio Metrics ───────────────────────────────────── */}
      <div className="mb-6">
        <AudioMetrics />
      </div>

      {/* ── Transcript & Text Emotion ───────────────────────── */}
      <div className="mb-6">
        <TranscriptPanel />
      </div>

      {/* ── Final Observations ──────────────────────────────── */}
      <div className="glass-card p-6 mb-8">
        <p className="section-title mb-4">Final Observations</p>
        <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
          <p>
            🎯 <strong>Dominant Emotion:</strong>{" "}
            <span className="capitalize" style={{ color: config.color }}>
              {config.label}
            </span>{" "}
            detected with <strong>{Math.round(confidence * 100)}%</strong> confidence
            across all three modalities.
          </p>
          <p>
            📷 <strong>Facial analysis</strong> (weighted 40%) detected{" "}
            <span className="capitalize text-slate-200">{breakdown.facial.emotion}</span>.
          </p>
          <p>
            🎤 <strong>Audio analysis</strong> (weighted 30%) inferred{" "}
            <span className="capitalize text-slate-200">{breakdown.audio.emotion}</span>{" "}
            from speech patterns.
          </p>
          <p>
            💬 <strong>Text analysis</strong> (weighted 30%) by Gemini AI classified{" "}
            <span className="capitalize text-slate-200">{breakdown.text.emotion}</span>.
          </p>
        </div>
      </div>

      {/* Bottom action buttons */}
      <div className="flex justify-center gap-4 pb-4">
        <button onClick={handleExport} className="btn-secondary flex items-center gap-2">
          📥 Export JSON Report
        </button>
        <button onClick={reset} className="btn-primary flex items-center gap-2">
          🔄 Start New Analysis
        </button>
      </div>
    </div>
  );
}
