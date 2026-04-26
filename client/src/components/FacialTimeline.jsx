// ============================================================
// src/components/FacialTimeline.jsx
// Recharts line chart showing how facial emotions changed
// over the course of the recording session.
// ============================================================

import React, { useMemo } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer,
} from "recharts";
import useEmotionStore from "../store/useEmotionStore";

// Color for each emotion line
const EMOTION_COLORS = {
  happy: "#22c55e",
  sad: "#3b82f6",
  angry: "#ef4444",
  fearful: "#a855f7",
  disgusted: "#84cc16",
  surprised: "#f59e0b",
  neutral: "#6b7280",
};

export default function FacialTimeline() {
  const { facialTimeline } = useEmotionStore();

  // Convert raw timeline snapshots to chart data
  // Each point = one 500ms detection frame
  const chartData = useMemo(() => {
    if (!facialTimeline || facialTimeline.length === 0) return [];

    const startTime = facialTimeline[0]?.timestamp || 0;

    return facialTimeline.map((snapshot, idx) => {
      const secondsElapsed = Math.round(
        (snapshot.timestamp - startTime) / 1000
      );
      return {
        t: `${secondsElapsed}s`,
        // Each emotion gets its own confidence value (0–100)
        ...Object.fromEntries(
          Object.entries(snapshot.expressions || {}).map(([k, v]) => [
            k,
            Math.round(v * 100),
          ])
        ),
        // Add the dominant emotion confidence as a special field
        dominant: Math.round(snapshot.confidence * 100),
        emotion: snapshot.emotion,
      };
    });
  }, [facialTimeline]);

  // Which emotions actually appear in the data
  const activeEmotions = useMemo(() => {
    const seen = new Set();
    facialTimeline.forEach((s) => seen.add(s.emotion));
    return Array.from(seen);
  }, [facialTimeline]);

  if (!chartData.length) {
    return (
      <div className="glass-card p-6 text-center text-slate-500 text-sm">
        No facial timeline data available.
      </div>
    );
  }

  return (
    <div className="glass-card p-6">
      <p className="section-title mb-4">Facial Emotion Timeline</p>
      <p className="text-xs text-slate-500 mb-5">
        Emotion confidence (%) detected every 500ms during recording.
      </p>

      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis
            dataKey="t"
            tick={{ fill: "#6b7280", fontSize: 11 }}
            axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: "#6b7280", fontSize: 11 }}
            axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1a1d30",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "8px",
              color: "#e2e8f0",
              fontSize: "12px",
            }}
            formatter={(value, name) => [`${value}%`, name]}
          />
          <Legend
            wrapperStyle={{ fontSize: "12px", color: "#9ca3af" }}
          />
          {/* Draw a line for each emotion that appeared */}
          {activeEmotions.map((emotion) => (
            <Line
              key={emotion}
              type="monotone"
              dataKey={emotion}
              stroke={EMOTION_COLORS[emotion] || "#888"}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>

      {/* Snapshot count */}
      <p className="text-xs text-slate-600 mt-3 text-right">
        {facialTimeline.length} detection frames captured
      </p>
    </div>
  );
}
