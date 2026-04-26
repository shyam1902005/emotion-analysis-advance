// ============================================================
// src/components/CameraPreview.jsx
// Shows live webcam feed with face-api.js overlay canvas.
// Displays current detected emotion and confidence in real time.
// ============================================================

import React, { useRef, useEffect, useState } from "react";
import { useFaceDetection } from "../hooks/useFaceDetection";
import useEmotionStore from "../store/useEmotionStore";

// Emoji map for emotion display
const EMOTION_EMOJI = {
  happy: "😊",
  sad: "😢",
  angry: "😠",
  fearful: "😨",
  disgusted: "🤢",
  surprised: "😲",
  neutral: "😐",
};

// Color map for emotion badge background
const EMOTION_COLOR = {
  happy: "#22c55e",
  sad: "#3b82f6",
  angry: "#ef4444",
  fearful: "#a855f7",
  disgusted: "#84cc16",
  surprised: "#f59e0b",
  neutral: "#6b7280",
};

export default function CameraPreview({ onStreamReady }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [cameraError, setCameraError] = useState(null);
  const [cameraReady, setCameraReady] = useState(false);

  const { startDetection, stopDetection } = useFaceDetection(videoRef, canvasRef);
  const { currentFacialEmotion, isRecording } = useEmotionStore();

  // ── Start webcam stream ───────────────────────────────────
  useEffect(() => {
    let localStream = null;

    async function initCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: "user" },
          audio: false, // Audio is handled separately by useAudioRecorder
        });

        localStream = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current.play();
            setCameraReady(true);
            // Notify parent that stream is ready (if needed)
            if (onStreamReady) onStreamReady(stream);
            // Start face detection loop
            startDetection();
          };
        }
      } catch (err) {
        console.error("Camera error:", err);
        setCameraError(
          "Could not access camera. Please allow camera permission and refresh."
        );
      }
    }

    initCamera();

    // Cleanup: stop camera and detection when component unmounts
    return () => {
      stopDetection();
      if (localStream) {
        localStream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [startDetection, stopDetection, onStreamReady]);

  // ── Error state ───────────────────────────────────────────
  if (cameraError) {
    return (
      <div className="glass-card p-6 text-center">
        <span className="text-5xl block mb-4">📷</span>
        <p className="text-red-400 font-medium">{cameraError}</p>
      </div>
    );
  }

  const emotion = currentFacialEmotion?.emotion;
  const confidence = currentFacialEmotion?.confidence;
  const emotionColor = EMOTION_COLOR[emotion] || "#6b7280";

  return (
    <div className="glass-card overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
        <span className="section-title">Live Camera</span>
        <div className="flex items-center gap-2">
          {/* Camera status dot */}
          <div
            className={`w-2 h-2 rounded-full ${
              cameraReady ? "bg-green-400 animate-pulse-slow" : "bg-yellow-400"
            }`}
          />
          <span className="text-xs text-slate-400">
            {cameraReady ? "Active" : "Starting..."}
          </span>
        </div>
      </div>

      {/* Video + Canvas overlay */}
      <div className="relative bg-surface-900 aspect-video">
        <video
          ref={videoRef}
          id="webcam-video"
          className="w-full h-full object-cover"
          muted
          playsInline
        />
        {/* Canvas sits on top of the video for face detection drawings */}
        <canvas
          ref={canvasRef}
          id="face-overlay-canvas"
          className="absolute inset-0 w-full h-full"
          style={{ pointerEvents: "none" }}
        />

        {/* Emotion badge — shown when a face is detected */}
        {emotion && (
          <div
            className="absolute top-3 left-3 px-3 py-1.5 rounded-full text-sm font-semibold text-white animate-fade-in"
            style={{ backgroundColor: emotionColor + "cc" }}
          >
            {EMOTION_EMOJI[emotion] || "🙂"} {emotion}
            {confidence && (
              <span className="ml-1 opacity-80 text-xs">
                {Math.round(confidence * 100)}%
              </span>
            )}
          </div>
        )}

        {/* Recording indicator overlay */}
        {isRecording && (
          <div className="absolute top-3 right-3 flex items-center gap-2 bg-red-600/90 px-3 py-1.5 rounded-full">
            <div className="w-2 h-2 rounded-full bg-white recording-pulse" />
            <span className="text-white text-xs font-semibold">REC</span>
          </div>
        )}
      </div>
    </div>
  );
}
