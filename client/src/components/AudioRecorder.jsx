// ============================================================
// src/components/AudioRecorder.jsx
// Recording control panel with two modes:
//   1. 🎤 Live Recording — microphone + timer + volume meter
//   2. 📂 Upload Audio  — drag & drop or file picker
// ============================================================

import React, { useEffect, useRef, useState, useCallback } from "react";
import { useAudioRecorder } from "../hooks/useAudioRecorder";
import useEmotionStore from "../store/useEmotionStore";

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

const LANG_NAMES = {
  "en-IN": "English", "hi-IN": "Hindi", "mr-IN": "Marathi",
  "gu-IN": "Gujarati", "ta-IN": "Tamil", "te-IN": "Telugu",
  "kn-IN": "Kannada", "ml-IN": "Malayalam", "bn-IN": "Bengali",
  "pa-IN": "Punjabi", "ur-IN": "Urdu",
};

export default function AudioRecorder() {
  const { startRecording, stopRecording, uploadAudio } = useAudioRecorder();
  const { isRecording, recordingDuration, isProcessing, error, selectedLanguage } =
    useEmotionStore();

  // "record" | "upload"
  const [mode, setMode] = useState("record");
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState(null);
  const animFrameRef = useRef(null);
  const fileInputRef = useRef(null);

  // Animated volume meter (simulated while recording)
  useEffect(() => {
    if (!isRecording) {
      setVolumeLevel(0);
      cancelAnimationFrame(animFrameRef.current);
      return;
    }
    const animate = () => {
      setVolumeLevel(Math.random() * 70 + 15);
      animFrameRef.current = requestAnimationFrame(animate);
    };
    animFrameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [isRecording]);

  // ── Upload handlers ────────────────────────────────────────
  const handleFile = useCallback(async (file) => {
    if (!file) return;
    setUploadedFileName(file.name);
    await uploadAudio(file);
  }, [uploadAudio]);

  const handleFileInput = (e) => handleFile(e.target.files[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleDragOver = (e) => { e.preventDefault(); setDragOver(true); };
  const handleDragLeave = () => setDragOver(false);

  return (
    <div className="glass-card p-6">
      {/* ── Header + language badge ────────────────────────── */}
      <div className="flex items-center justify-between mb-5">
        <span className="section-title">Audio Input</span>
        <span className="text-xs text-slate-500 bg-surface-600 px-2 py-1 rounded-md">
          🌐 {LANG_NAMES[selectedLanguage] || selectedLanguage}
        </span>
      </div>

      {/* ── Mode tabs ─────────────────────────────────────── */}
      {!isRecording && !isProcessing && (
        <div className="flex gap-2 mb-5 p-1 rounded-xl bg-surface-700/60">
          <button
            id="tab-record"
            onClick={() => setMode("record")}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              mode === "record"
                ? "bg-brand-500 text-white shadow-lg"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            🎤 Live Record
          </button>
          <button
            id="tab-upload"
            onClick={() => setMode("upload")}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              mode === "upload"
                ? "bg-brand-500 text-white shadow-lg"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            📂 Upload Audio
          </button>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════ */}
      {/* LIVE RECORDING MODE                                */}
      {/* ═══════════════════════════════════════════════════ */}
      {(mode === "record" || isRecording) && (
        <>
          {/* Timer */}
          <div className="text-center mb-5">
            <div className={`text-5xl font-mono font-bold mb-1 transition-colors duration-300 ${
              isRecording ? "text-red-400" : "text-slate-300"
            }`}>
              {formatTime(recordingDuration)}
            </div>
            <p className="text-xs text-slate-500">
              {isRecording ? "Recording in progress..." : "Ready to record"}
            </p>
          </div>

          {/* Volume meter */}
          <div className="mb-5">
            <div className="flex justify-between text-xs text-slate-500 mb-1.5">
              <span>Volume</span>
              <span>{Math.round(volumeLevel)}%</span>
            </div>
            <div className="h-2 bg-surface-600 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-75"
                style={{
                  width: `${isRecording ? volumeLevel : 0}%`,
                  background: isRecording
                    ? "linear-gradient(90deg, #22c55e, #5068f5)"
                    : "#374151",
                }}
              />
            </div>
          </div>

          {/* Waveform bars */}
          {isRecording && (
            <div className="flex items-center justify-center gap-0.5 h-10 mb-5">
              {Array.from({ length: 28 }).map((_, i) => (
                <div
                  key={i}
                  className="w-1 rounded-full"
                  style={{
                    height: `${20 + Math.random() * 80}%`,
                    background: "linear-gradient(to top, #5068f5, #a78bfa)",
                    animation: `pulse ${0.4 + Math.random() * 0.6}s ease-in-out infinite alternate`,
                    animationDelay: `${i * 40}ms`,
                  }}
                />
              ))}
            </div>
          )}

          {/* Record / Stop button */}
          {!isProcessing && (
            <button
              id={isRecording ? "btn-stop-recording" : "btn-start-recording"}
              onClick={isRecording ? stopRecording : startRecording}
              className={`w-full ${isRecording ? "btn-danger recording-pulse" : "btn-primary"}`}
            >
              {isRecording ? "⏹ Stop Recording" : "⏺ Start Recording"}
            </button>
          )}

          {/* Tip */}
          {!isRecording && !isProcessing && (
            <p className="text-xs text-slate-500 mt-4 leading-relaxed">
              💡 Speak naturally in{" "}
              <span className="text-slate-400">{LANG_NAMES[selectedLanguage]}</span>.
              Record for at least 10 seconds for best results.
            </p>
          )}
        </>
      )}

      {/* ═══════════════════════════════════════════════════ */}
      {/* UPLOAD MODE                                        */}
      {/* ═══════════════════════════════════════════════════ */}
      {mode === "upload" && !isRecording && !isProcessing && (
        <div>
          {/* Drag & drop zone */}
          <div
            id="audio-drop-zone"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            className={`
              relative flex flex-col items-center justify-center gap-3
              p-8 rounded-xl border-2 border-dashed cursor-pointer
              transition-all duration-200
              ${dragOver
                ? "border-brand-400 bg-brand-500/15 scale-[1.01]"
                : "border-white/15 bg-surface-700/30 hover:border-white/25 hover:bg-surface-700/50"
              }
            `}
          >
            <span className="text-4xl">{dragOver ? "⬇️" : "🎵"}</span>
            <div className="text-center">
              <p className="font-semibold text-slate-200 text-sm">
                {dragOver ? "Drop to analyze" : "Drop audio file here"}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                or click to browse
              </p>
              <p className="text-xs text-slate-600 mt-2">
                Supports: WebM, WAV, MP3, OGG, M4A, FLAC · Max 25 MB
              </p>
            </div>
            <input
              ref={fileInputRef}
              id="audio-file-input"
              type="file"
              accept="audio/*,.webm,.wav,.mp3,.ogg,.m4a,.flac,.opus"
              className="sr-only"
              onChange={handleFileInput}
            />
          </div>

          {/* Uploaded file name */}
          {uploadedFileName && !isProcessing && (
            <div className="mt-3 flex items-center gap-2 p-3 rounded-xl bg-surface-700/50 border border-white/8">
              <span className="text-lg">🎵</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-300 truncate">{uploadedFileName}</p>
                <p className="text-xs text-slate-500">Ready to analyze</p>
              </div>
            </div>
          )}

          {/* Or button */}
          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px bg-white/8" />
            <span className="text-xs text-slate-600">OR</span>
            <div className="flex-1 h-px bg-white/8" />
          </div>

          <button
            id="btn-browse-audio"
            onClick={() => fileInputRef.current?.click()}
            className="btn-secondary w-full"
          >
            Browse Audio File
          </button>

          <p className="text-xs text-slate-500 mt-4 leading-relaxed">
            💡 Upload a recording in{" "}
            <span className="text-slate-400">{LANG_NAMES[selectedLanguage]}</span>.
            The audio will be transcribed and analyzed exactly like a live recording.
          </p>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════ */}
      {/* PROCESSING STATE (shared by both modes)            */}
      {/* ═══════════════════════════════════════════════════ */}
      {isProcessing && (
        <div className="flex flex-col items-center gap-4 py-4 animate-fade-in">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, #5068f5, #a78bfa)",
              animation: "spin 1.2s linear infinite",
            }}
          >
            <span className="text-2xl">🧠</span>
          </div>
          <p className="font-semibold text-slate-200">Analyzing your audio...</p>
          <div className="space-y-1 text-xs text-slate-500 text-center">
            <p>📤 Sending to Google Speech-to-Text</p>
            <p>🤖 Running Gemini emotion analysis</p>
            <p>📊 Computing fusion scores</p>
          </div>
        </div>
      )}

      {/* Error display */}
      {error && (
        <div className="mt-4 p-3 bg-red-500/15 border border-red-500/30 rounded-lg animate-fade-in">
          <p className="text-red-400 text-sm">⚠️ {error}</p>
        </div>
      )}
    </div>
  );
}
