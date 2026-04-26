// ============================================================
// src/hooks/useAudioRecorder.js
// Manages MediaRecorder + Web Audio API for live recording.
// Also handles uploaded audio files.
//
// FIXES:
//   - Stale closure: use useEmotionStore.getState() for fresh
//     values (recordingDuration, facialTimeline, selectedLanguage)
//     instead of reading from the stale `store` closure.
// ============================================================

import { useRef, useCallback } from "react";
import { computeAudioFeatures, inferAudioEmotion } from "../utils/audioFeatures";
import useEmotionStore from "../store/useEmotionStore";
import axios from "axios";
import { fuseEmotions } from "../utils/emotionFusion";

// In dev, Vite proxy forwards /api → localhost:3001 (see vite.config.js)
// In production build, use the Firebase Functions URL from env
const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

export function useAudioRecorder() {
  const mediaRecorderRef  = useRef(null);
  const audioChunksRef    = useRef([]);
  const volumeSamplesRef  = useRef([]);
  const analyserRef       = useRef(null);
  const sampleIntervalRef = useRef(null);
  const streamRef         = useRef(null);
  const timerRef          = useRef(null);

  // Only use `store` for calling actions (setters).
  // For reading STATE values inside async callbacks, always use
  // useEmotionStore.getState() to avoid stale closure bugs.
  const store = useEmotionStore();

  // ── Shared: process an audio blob (from live recording OR upload) ──
  const processAudioBlob = useCallback(async (audioBlob, volumeSamples = [], duration = 0) => {
    store.setProcessing(true);
    store.setError(null);

    try {
      console.log(`📦 Audio blob: ${(audioBlob.size / 1024).toFixed(1)} KB`);

      // Get fresh state values — avoids stale closures
      const { selectedLanguage, facialTimeline } = useEmotionStore.getState();

      // ── Step 1: Send to backend for STT + Gemini ──────────
      const formData = new FormData();
      formData.append("audio", audioBlob, "recording.webm");
      formData.append("language", selectedLanguage || "en-IN");

      const response = await axios.post(`${API_BASE}/api/transcribe`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 90000,
      });

      const { transcript, textEmotion } = response.data;
      store.setTranscript(transcript);
      store.setTextEmotion(textEmotion);

      // ── Step 2: Compute audio features ────────────────────
      // Use fresh recordingDuration from state (not stale closure)
      const freshDuration = duration || useEmotionStore.getState().recordingDuration;
      const features = computeAudioFeatures(volumeSamples, freshDuration, transcript);
      store.setAudioFeatures(features);

      // ── Step 3: Infer audio emotion ────────────────────────
      const audioEmotion = inferAudioEmotion(features);
      store.setAudioEmotion(audioEmotion);

      // ── Step 4: Dominant facial emotion from fresh timeline ─
      const freshTimeline = facialTimeline || [];
      const facialEmotion = getDominantFacialEmotion(freshTimeline);

      // ── Step 5: Fuse all three emotions ───────────────────
      const finalResult = fuseEmotions(facialEmotion, audioEmotion, textEmotion);
      store.setFinalResult(finalResult);

      store.showResults();
    } catch (err) {
      console.error("❌ Processing error:", err.message);
      store.setError(
        err.response?.data?.error ||
        "Could not process audio. Check server connection and API keys."
      );
    } finally {
      store.setProcessing(false);
    }
  }, [store]);

  // ── Start Live Recording ───────────────────────────────────
  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Web Audio API for volume sampling
      const audioContext = new AudioContext();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      volumeSamplesRef.current = [];

      sampleIntervalRef.current = setInterval(() => {
        analyser.getByteFrequencyData(dataArray);
        const rms = Math.sqrt(
          dataArray.reduce((sum, v) => sum + v * v, 0) / dataArray.length
        );
        volumeSamplesRef.current.push(rms);
      }, 100);

      // MediaRecorder
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm";

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        // Read duration FRESH from store — not from stale closure
        const { recordingDuration } = useEmotionStore.getState();
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        await processAudioBlob(audioBlob, volumeSamplesRef.current, recordingDuration);
      };

      mediaRecorder.start(250);
      store.startRecording();

      timerRef.current = setInterval(() => store.tickDuration(), 1000);
      console.log("🎤 Live recording started");
    } catch (err) {
      store.setError("Could not access microphone. Please allow microphone permission.");
      console.error("❌ Mic error:", err.message);
    }
  }, [store, processAudioBlob]);

  // ── Stop Live Recording ────────────────────────────────────
  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    clearInterval(sampleIntervalRef.current);
    clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    store.stopRecording();
    console.log("🛑 Recording stopped");
  }, [store]);

  // ── Upload Audio File ──────────────────────────────────────
  const uploadAudio = useCallback(async (file) => {
    if (!file) return;

    // Validate file type
    const validTypes = ["audio/webm", "audio/wav", "audio/mp3", "audio/mpeg",
                        "audio/ogg", "audio/mp4", "audio/m4a", "audio/flac"];
    const isValid = validTypes.some(t => file.type.startsWith("audio/")) ||
                    file.name.match(/\.(webm|wav|mp3|ogg|m4a|flac|opus)$/i);
    if (!isValid) {
      store.setError("Unsupported file type. Please upload a WebM, WAV, MP3, or OGG file.");
      return;
    }

    // Validate file size (max 25 MB)
    if (file.size > 25 * 1024 * 1024) {
      store.setError("File too large. Maximum size is 25 MB.");
      return;
    }

    console.log(`📂 Uploaded file: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`);

    // Use the file directly as the audio blob — no volume samples since it's not live
    await processAudioBlob(file, [], 0);
  }, [store, processAudioBlob]);

  return { startRecording, stopRecording, uploadAudio };
}

// ── Helper ────────────────────────────────────────────────────
function getDominantFacialEmotion(timeline) {
  if (!timeline || timeline.length === 0) {
    return { emotion: "neutral", confidence: 0.5 };
  }
  const counts = {};
  const confSums = {};
  timeline.forEach(({ emotion, confidence }) => {
    counts[emotion] = (counts[emotion] || 0) + 1;
    confSums[emotion] = (confSums[emotion] || 0) + confidence;
  });
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const dominant = sorted[0][0];
  return {
    emotion: dominant,
    confidence: parseFloat((confSums[dominant] / counts[dominant]).toFixed(2)),
  };
}
