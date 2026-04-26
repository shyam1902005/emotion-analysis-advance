// ============================================================
// src/App.jsx
// Root component — controls which "step" of the app to show:
//   1. "language"   → LanguageSelector
//   2. "recording"  → Camera + Audio recording UI
//   3. "results"    → EmotionDashboard
// ============================================================

import React from "react";
import useEmotionStore from "./store/useEmotionStore";
import LanguageSelector from "./components/LanguageSelector";
import CameraPreview from "./components/CameraPreview";
import AudioRecorder from "./components/AudioRecorder";
import EmotionDashboard from "./components/EmotionDashboard";
import WizardLoader from "./components/WizardLoader";

export default function App() {
  const { step } = useEmotionStore();

  return (
    <div className="min-h-screen" style={{ background: "#0d0f1a" }}>
      {/* ── Step 1: Language Selection ───────────────────────── */}
      {step === "language" && <LanguageSelector />}

      {/* ── Step 2: Recording Screen ─────────────────────────── */}
      {step === "recording" && <RecordingScreen />}

      {/* ── Step 3: Results Dashboard ────────────────────────── */}
      {step === "results" && <EmotionDashboard />}
    </div>
  );
}

// ── Recording Screen layout ───────────────────────────────────
// Shown after language is selected. Side-by-side: camera + controls.
function RecordingScreen() {
  const { isProcessing } = useEmotionStore();

  if (isProcessing) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 animate-fade-in">
        <div className="glass-card p-10 w-full max-w-md flex justify-center">
          <WizardLoader title="Analyzing your emotions..." />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 animate-fade-in">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold gradient-text mb-2">
          Multimodal Emotion Analyzer
        </h1>
        <p className="text-slate-400 text-sm">
          Allow camera & microphone → Record → Get your emotion analysis
        </p>
      </div>

      {/* Main content: two-column layout on larger screens */}
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Live webcam preview with face detection */}
        <div className="space-y-4">
          <CameraPreview />

          {/* Tips card */}
          <div className="glass-card p-4">
            <p className="section-title mb-3">Tips for Best Results</p>
            <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
              <li>Ensure good lighting on your face</li>
              <li>Speak clearly at a normal pace</li>
              <li>Record for at least 10–15 seconds</li>
              <li>Express your feelings naturally</li>
            </ul>
          </div>
        </div>

        {/* Right: Audio recorder controls */}
        <div>
          <AudioRecorder />
        </div>
      </div>
    </div>
  );
}
