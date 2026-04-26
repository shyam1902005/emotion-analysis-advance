// ============================================================
// server/src/routes/transcribe.js
// POST /api/transcribe
//
// FIX: Cloud Functions v2 (Cloud Run) pre-buffers the HTTP body,
// so multer's req.pipe(busboy) fails with "Unexpected end of form".
// Solution: use busboy directly and feed req.rawBody when available.
// ============================================================

const express    = require("express");
const Busboy     = require("busboy"); // busboy is already installed via multer
const { transcribeAudio }   = require("../services/speechToText");
const { analyzeTextEmotion } = require("../services/geminiAnalysis");

const router = express.Router();

// ── POST /api/transcribe ──────────────────────────────────────
// Accepts multipart/form-data with:
//   audio    → audio file blob (WebM/WAV/MP3)
//   language → BCP-47 string e.g. "hi-IN"
//
// Returns JSON:
//   { success, transcript, textEmotion }
// ─────────────────────────────────────────────────────────────
router.post("/transcribe", (req, res) => {
  // Guard: must be multipart
  if (!req.headers["content-type"]?.includes("multipart/form-data")) {
    return res.status(400).json({ error: "Expected multipart/form-data" });
  }

  // Collected values from the form
  let audioBuffer = null;
  let language = "en-IN";
  const fileChunks = [];

  // ── Set up busboy parser ───────────────────────────────────
  let bb;
  try {
    bb = Busboy({ headers: req.headers });
  } catch (err) {
    return res.status(500).json({ error: "Could not parse multipart form" });
  }

  // Collect the audio file bytes
  bb.on("file", (_fieldname, fileStream, info) => {
    console.log(`📁 Receiving file: ${info.filename} (${info.mimeType})`);
    fileStream.on("data", (chunk) => fileChunks.push(chunk));
    fileStream.on("end", () => {
      audioBuffer = Buffer.concat(fileChunks);
      console.log(`📦 Audio buffer: ${(audioBuffer.length / 1024).toFixed(1)} KB`);
    });
  });

  // Collect text fields (language)
  bb.on("field", (name, value) => {
    if (name === "language") {
      language = value;
      console.log(`🌐 Language: ${language}`);
    }
  });

  // When parsing is complete, process the audio
  bb.on("close", async () => {
    if (!audioBuffer || audioBuffer.length === 0) {
      return res.status(400).json({ error: "No audio data received." });
    }

    try {
      // ── Step 1: Speech-to-Text ──────────────────────────────
      const transcript = await transcribeAudio(audioBuffer, language, "WEBM_OPUS", 48000);

      // ── Step 2: Gemini text emotion analysis ────────────────
      let textEmotion = {
        emotion: "neutral",
        sentiment: "neutral",
        confidence: 0.5,
        explanation: "No speech detected.",
      };

      if (transcript && transcript !== "[No speech detected]") {
        textEmotion = await analyzeTextEmotion(transcript, language);
      }

      return res.json({ success: true, transcript, textEmotion });

    } catch (err) {
      console.error("❌ /api/transcribe error:", err.message);
      return res.status(500).json({ error: "Server error", details: err.message });
    }
  });

  bb.on("error", (err) => {
    console.error("❌ Busboy parse error:", err.message);
    return res.status(500).json({ error: "Failed to parse audio upload" });
  });

  // ── Feed the body to busboy ────────────────────────────────
  // Firebase Cloud Functions v2 pre-buffers the body into req.rawBody.
  // Piping req directly fails because the stream is already consumed.
  // For local dev, req.rawBody is undefined so we fall back to req.pipe().
  if (req.rawBody) {
    console.log(`🔥 Cloud Run mode: using req.rawBody (${req.rawBody.length} bytes)`);
    bb.end(req.rawBody);
  } else {
    console.log("💻 Local mode: piping req stream to busboy");
    req.pipe(bb);
  }
});

module.exports = router;
