// ============================================================
// scripts/download-models.js
// Downloads face-api.js model files from the official CDN
// and saves them to client/public/models/
//
// Run once before starting the client:
//   node scripts/download-models.js
// ============================================================

const https = require("https");
const fs = require("fs");
const path = require("path");

// Output directory — must be inside client/public so Vite serves them
const MODELS_DIR = path.join(__dirname, "..", "client", "public", "models");

// face-api.js model files we need:
//   - TinyFaceDetector (fast, lightweight face detection)
//   - FaceExpressionNet (emotion recognition)
const BASE_URL =
  "https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights";

const MODEL_FILES = [
  // TinyFaceDetector
  "tiny_face_detector_model-weights_manifest.json",
  "tiny_face_detector_model-shard1",
  // FaceExpressionNet
  "face_expression_model-weights_manifest.json",
  "face_expression_model-shard1",
];

// Create the models directory if it doesn't exist
if (!fs.existsSync(MODELS_DIR)) {
  fs.mkdirSync(MODELS_DIR, { recursive: true });
  console.log(`📁 Created directory: ${MODELS_DIR}`);
}

// Download a single file
function downloadFile(filename) {
  return new Promise((resolve, reject) => {
    const url = `${BASE_URL}/${filename}`;
    const dest = path.join(MODELS_DIR, filename);

    // Skip if already downloaded
    if (fs.existsSync(dest)) {
      console.log(`✅ Already exists: ${filename}`);
      return resolve();
    }

    console.log(`⬇️  Downloading: ${filename}`);
    const file = fs.createWriteStream(dest);

    https
      .get(url, (response) => {
        if (response.statusCode !== 200) {
          reject(new Error(`Failed to download ${filename}: HTTP ${response.statusCode}`));
          return;
        }
        response.pipe(file);
        file.on("finish", () => {
          file.close();
          console.log(`✅ Done: ${filename}`);
          resolve();
        });
      })
      .on("error", (err) => {
        fs.unlink(dest, () => {}); // Delete partial file
        reject(err);
      });
  });
}

// Download all model files sequentially
async function downloadAll() {
  console.log("🧠 Downloading face-api.js models...\n");
  for (const file of MODEL_FILES) {
    await downloadFile(file);
  }
  console.log("\n✨ All models downloaded to client/public/models/");
  console.log("   You can now run: cd client && npm run dev");
}

downloadAll().catch((err) => {
  console.error("❌ Download failed:", err.message);
  process.exit(1);
});
