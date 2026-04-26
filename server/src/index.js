// ============================================================
// server/src/index.js
//
// Dual-mode server:
//   LOCAL  → plain Express server on port 3001 (npm run dev)
//   CLOUD  → Firebase Cloud Function exported as `exports.api`
//
// Auth (no JSON keys needed):
//   Local  → gcloud auth application-default login
//   Cloud  → Firebase default service account (IAM role granted)
//   Gemini → Firebase Secret Manager (set via firebase functions:secrets:set)
// ============================================================

// Load .env only in local dev — not in Cloud Functions runtime
if (!process.env.K_SERVICE && !process.env.FUNCTION_TARGET) {
  require("dotenv").config();                          // loads server/.env
  require("dotenv").config({ path: ".env.local", override: true }); // loads server/.env.local (Gemini key locally)
}

const express = require("express");
const cors    = require("cors");
const transcribeRoute = require("./routes/transcribe");

// ── Build Express app ─────────────────────────────────────────
const app = express();

const ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "http://localhost:3000",
  "https://emotion-analysis-8d703.web.app",
  "https://emotion-analysis-8d703.firebaseapp.com",
];

app.use(cors({ origin: ALLOWED_ORIGINS, methods: ["GET", "POST"] }));
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────
app.use("/api", transcribeRoute);

app.get("/health", (_req, res) => {
  res.json({ status: "ok", project: process.env.GOOGLE_CLOUD_PROJECT_ID || "unknown" });
});

// ── LOCAL DEV: start HTTP server ──────────────────────────────
// `require.main === module` is true ONLY when this file is run
// directly: `node src/index.js` or `nodemon src/index.js`
// When Firebase's deploy tool loads it via require(), it's false
// so app.listen() is never called during deploy analysis.
if (require.main === module) {
  const PORT = 3001;
  app.listen(PORT, () => {
    console.log(`✅ Local server → http://localhost:${PORT}`);
    console.log(`   Transcribe  → POST http://localhost:${PORT}/api/transcribe`);
  });
}

// ── FIREBASE CLOUD FUNCTIONS: export the app ─────────────────
// This MUST be a top-level unconditional export so Firebase's
// deploy tool detects the function regardless of environment.
const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");

// Declare the Gemini secret — stored in Firebase Secret Manager.
// Set it once with: firebase functions:secrets:set GEMINI_API_KEY
const GEMINI_SECRET = defineSecret("GEMINI_API_KEY");

exports.api = onRequest(
  {
    secrets: [GEMINI_SECRET],
    region: "asia-south1",      // Mumbai — lowest latency from India 🇮🇳
    memory: "512MiB",
    timeoutSeconds: 120,
    invoker: "public",
    // IMPORTANT: preserve the raw request body so multer can parse multipart uploads.
    // Firebase Cloud Run pre-buffers the body; without this flag multer gets
    // an "Unexpected end of form" error on file uploads.
    rawBody: true,
  },
  app
);
