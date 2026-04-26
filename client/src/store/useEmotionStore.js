// ============================================================
// src/store/useEmotionStore.js
// Zustand global state store — single source of truth for
// all emotion analysis data throughout the app.
// ============================================================

import { create } from "zustand";

const useEmotionStore = create((set, get) => ({
  // ── App flow state ────────────────────────────────────────
  // Which step the user is on: "language" | "recording" | "results"
  step: "language",

  // ── Language ──────────────────────────────────────────────
  // The BCP-47 language code selected by the user
  selectedLanguage: null,

  // ── Facial emotion data ───────────────────────────────────
  // Array of { timestamp, emotion, confidence } objects recorded during session
  facialTimeline: [],
  // The current live facial emotion detected right now
  currentFacialEmotion: null,

  // ── Audio data ────────────────────────────────────────────
  // Extracted audio features from the recording
  audioFeatures: {
    averageVolume: 0,      // 0–100 scale
    silenceDuration: 0,    // seconds of silence
    speakingPace: 0,       // words per minute (from transcript)
    hesitationCount: 0,    // number of "um", "uh" etc.
    pitchVariation: 0,     // estimated pitch range
  },
  // The emotion inferred from audio features (rule-based)
  audioEmotion: null,

  // ── Transcript & text emotion ─────────────────────────────
  transcript: "",
  textEmotion: null, // { emotion, sentiment, confidence, explanation }

  // ── Final fused result ────────────────────────────────────
  finalResult: null, // { emotion, confidence, breakdown }

  // ── Recording state ───────────────────────────────────────
  isRecording: false,
  recordingDuration: 0, // seconds

  // ── Loading states ────────────────────────────────────────
  isProcessing: false,  // while waiting for backend response
  error: null,

  // ── Actions ──────────────────────────────────────────────

  /** Set the selected language and move to recording step */
  setLanguage: (language) =>
    set({ selectedLanguage: language, step: "recording" }),

  /** Add a facial detection snapshot to the timeline */
  addFacialSnapshot: (snapshot) =>
    set((state) => ({
      facialTimeline: [...state.facialTimeline, snapshot],
      currentFacialEmotion: snapshot,
    })),

  /** Update current live facial emotion display */
  setCurrentFacialEmotion: (emotion) =>
    set({ currentFacialEmotion: emotion }),

  /** Set extracted audio features */
  setAudioFeatures: (features) => set({ audioFeatures: features }),

  /** Set inferred audio emotion */
  setAudioEmotion: (emotion) => set({ audioEmotion: emotion }),

  /** Set transcript from backend */
  setTranscript: (transcript) => set({ transcript }),

  /** Set Gemini text emotion result */
  setTextEmotion: (textEmotion) => set({ textEmotion }),

  /** Set final fused emotion result */
  setFinalResult: (finalResult) => set({ finalResult }),

  /** Mark recording as started */
  startRecording: () => set({ isRecording: true, recordingDuration: 0, facialTimeline: [] }),

  /** Mark recording as stopped */
  stopRecording: () => set({ isRecording: false }),

  /** Increment recording timer by 1 second */
  tickDuration: () =>
    set((state) => ({ recordingDuration: state.recordingDuration + 1 })),

  /** Set processing flag while waiting for API */
  setProcessing: (isProcessing) => set({ isProcessing }),

  /** Set error message */
  setError: (error) => set({ error }),

  /** Move to results view */
  showResults: () => set({ step: "results" }),

  /** Reset everything to start a new analysis */
  reset: () =>
    set({
      step: "language",
      selectedLanguage: null,
      facialTimeline: [],
      currentFacialEmotion: null,
      audioFeatures: {
        averageVolume: 0,
        silenceDuration: 0,
        speakingPace: 0,
        hesitationCount: 0,
        pitchVariation: 0,
      },
      audioEmotion: null,
      transcript: "",
      textEmotion: null,
      finalResult: null,
      isRecording: false,
      recordingDuration: 0,
      isProcessing: false,
      error: null,
    }),
}));

export default useEmotionStore;
