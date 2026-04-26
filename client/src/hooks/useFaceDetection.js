// ============================================================
// src/hooks/useFaceDetection.js
// Loads face-api.js models and runs continuous facial emotion
// detection on a video element, recording a timeline.
// ============================================================

import { useEffect, useRef, useCallback } from "react";
import * as faceapi from "face-api.js";
import useEmotionStore from "../store/useEmotionStore";

// Path where face-api.js model files are served from (in /public/models/)
const MODELS_URL = "/models";

// How often to run detection (ms). 500ms = twice per second
const DETECTION_INTERVAL_MS = 500;

// Emotion label mapping from face-api.js output keys
const EMOTION_LABELS = {
  happy: "happy",
  sad: "sad",
  angry: "angry",
  fearful: "fearful",
  disgusted: "disgusted",
  surprised: "surprised",
  neutral: "neutral",
};

/**
 * Custom hook that:
 * 1. Loads face-api.js models from /public/models/
 * 2. Runs detection loop on a <video> element
 * 3. Draws results on a <canvas> overlay
 * 4. Records snapshots to Zustand store
 *
 * @param {React.RefObject} videoRef - Ref to the <video> element
 * @param {React.RefObject} canvasRef - Ref to the <canvas> overlay
 * @returns {{ modelsLoaded, isDetecting, startDetection, stopDetection }}
 */
export function useFaceDetection(videoRef, canvasRef) {
  const modelsLoaded = useRef(false);
  const intervalRef = useRef(null);
  const isDetecting = useRef(false);

  const { addFacialSnapshot, setCurrentFacialEmotion, isRecording } =
    useEmotionStore();

  // ── Load Models ──────────────────────────────────────────
  const loadModels = useCallback(async () => {
    if (modelsLoaded.current) return;
    try {
      console.log("⏳ Loading face-api.js models...");
      // Load only what we need: tiny face detector + expression recognition
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODELS_URL),
        faceapi.nets.faceExpressionNet.loadFromUri(MODELS_URL),
      ]);
      modelsLoaded.current = true;
      console.log("✅ face-api.js models loaded");
    } catch (err) {
      console.error("❌ Failed to load face-api.js models:", err);
    }
  }, []);

  // Load models when the hook mounts
  useEffect(() => {
    loadModels();
  }, [loadModels]);

  // ── Run One Detection Frame ──────────────────────────────
  const detectOnce = useCallback(async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    // Wait until video is playing and has dimensions
    if (!video || video.readyState < 2 || !canvas) return;
    if (!modelsLoaded.current) return;

    try {
      // Detect faces + expressions using the tiny (fast) model
      const detections = await faceapi
        .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceExpressions();

      // Resize canvas to match video display size
      const displaySize = {
        width: video.videoWidth,
        height: video.videoHeight,
      };
      faceapi.matchDimensions(canvas, displaySize);

      // Clear previous drawings
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (detections.length === 0) return;

      // Use the first detected face
      const detection = detections[0];
      const resized = faceapi.resizeResults(detection, displaySize);

      // ── Draw bounding box ──────────────────────────────
      const box = resized.detection.box;
      ctx.strokeStyle = "#5068f5";
      ctx.lineWidth = 2;
      ctx.strokeRect(box.x, box.y, box.width, box.height);

      // ── Get dominant emotion ───────────────────────────
      const expressions = resized.expressions;
      const dominantEntry = Object.entries(expressions).sort(
        (a, b) => b[1] - a[1]
      )[0];
      const emotion = EMOTION_LABELS[dominantEntry[0]] || "neutral";
      const confidence = parseFloat(dominantEntry[1].toFixed(2));

      // ── Draw emotion label above box ───────────────────
      const emoji = getEmotionEmoji(emotion);
      ctx.fillStyle = "rgba(80, 104, 245, 0.85)";
      ctx.fillRect(box.x, box.y - 28, box.width, 28);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 14px Inter, sans-serif";
      ctx.fillText(
        `${emoji} ${emotion} ${Math.round(confidence * 100)}%`,
        box.x + 6,
        box.y - 8
      );

      // ── Update store ───────────────────────────────────
      const snapshot = {
        timestamp: Date.now(),
        emotion,
        confidence,
        expressions: Object.fromEntries(
          Object.entries(expressions).map(([k, v]) => [k, parseFloat(v.toFixed(3))])
        ),
      };

      setCurrentFacialEmotion(snapshot);

      // Only record timeline snapshots while recording is active
      if (isRecording) {
        addFacialSnapshot(snapshot);
      }
    } catch (err) {
      // Silently ignore frame errors (can happen briefly on start)
      console.warn("Face detection frame error:", err.message);
    }
  }, [videoRef, canvasRef, addFacialSnapshot, setCurrentFacialEmotion, isRecording]);

  // ── Start / Stop Detection Loop ──────────────────────────
  const startDetection = useCallback(() => {
    if (isDetecting.current) return;
    isDetecting.current = true;
    intervalRef.current = setInterval(detectOnce, DETECTION_INTERVAL_MS);
    console.log("🎯 Face detection started");
  }, [detectOnce]);

  const stopDetection = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    isDetecting.current = false;
    console.log("🛑 Face detection stopped");
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => stopDetection();
  }, [stopDetection]);

  return {
    modelsLoaded: modelsLoaded.current,
    startDetection,
    stopDetection,
  };
}

/** Map emotion string to emoji for the canvas overlay */
function getEmotionEmoji(emotion) {
  const map = {
    happy: "😊",
    sad: "😢",
    angry: "😠",
    fearful: "😨",
    disgusted: "🤢",
    surprised: "😲",
    neutral: "😐",
  };
  return map[emotion] || "🙂";
}
