# 🧠 Multimodal Emotion Analyzer

Analyze human emotion using **face**, **voice**, and **speech** — supporting 11 Indian languages.

| Modality | Technology | Weight |
|----------|-----------|--------|
| 📷 Facial | face-api.js (TinyFaceDetector) | 40% |
| 🎤 Audio  | Web Audio API (rule-based)     | 30% |
| 💬 Speech | Google STT v2 + Gemini AI      | 30% |

---

## ⚡ Quick Start (Local Dev)

### Step 1 — Clone & Install

```bash
# Install all dependencies (client + server + download face-api models)
npm run setup
```

### Step 2 — Configure Environment Variables

**Server** — copy and fill in:
```bash
cp server/.env.example server/.env
```
Edit `server/.env`:
```
GOOGLE_APPLICATION_CREDENTIALS=./credentials/emotion-stt-sa.json
GOOGLE_CLOUD_PROJECT_ID=your-gcp-project-id
GEMINI_API_KEY=your-gemini-api-key
PORT=3001
```

**Client** — optional for local dev (Vite proxy handles it):
```bash
cp client/.env.example client/.env
```

### Step 3 — Add Service Account Key

1. Place your downloaded GCP service account JSON key at:
   ```
   server/credentials/emotion-stt-sa.json
   ```
   _(The `credentials/` folder is git-ignored — never commit this file)_

### Step 4 — Start Dev Servers

Open **two terminals**:

```bash
# Terminal 1 — Backend
cd server && npm run dev

# Terminal 2 — Frontend
cd client && npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## 🌩️ Cloud Setup Guide (One-Time)

### 1. Google Cloud Project

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Click **New Project** → Name it `emotion-analyzer` → **Create**
3. Note your **Project ID** (e.g. `emotion-analyzer-abc123`)

### 2. Enable Required APIs

In GCP Console → **APIs & Services → Library**, enable:

| API | Purpose |
|-----|---------|
| ✅ Cloud Speech-to-Text API | Transcribe audio |
| ✅ Firebase Management API | Firebase integration |
| ✅ Cloud Functions API | Backend hosting |
| ✅ Cloud Build API | Required by Functions deploy |

**How to enable:**
- Search for the API name → Click it → Click **Enable**

### 3. Create Service Account (for Speech-to-Text)

1. GCP Console → **IAM & Admin → Service Accounts**
2. Click **+ Create Service Account**
   - Name: `emotion-stt-sa`
   - Description: `Speech-to-Text for Emotion Analyzer`
3. Click **Continue** → Add role: **Cloud Speech Client** (`roles/speech.client`)
4. Click **Done**
5. Click the service account → **Keys tab** → **Add Key → Create new key → JSON**
6. A JSON file downloads — move it to `server/credentials/emotion-stt-sa.json`

> ⚠️ **Never commit this file to Git!** It's already in `.gitignore`.

### 4. Get Gemini API Key

1. Go to [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. Click **Create API Key** → Select your GCP project
3. Copy the key → paste into `server/.env` as `GEMINI_API_KEY=`

> ✅ AI Studio keys are **free** with generous quotas — no billing needed for Gemini.

### 5. Firebase Project Setup

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add Project** → **Use existing GCP project** → Select `emotion-analyzer`
3. Enable **Google Analytics** (optional) → Click **Continue**

**Enable Firebase Services:**

| Service | How | Needed? |
|---------|-----|---------|
| **Firebase Hosting** | Build → Hosting → Get started | ✅ Yes |
| **Firebase Functions** | Build → Functions → Get started | ✅ Yes (requires Blaze) |
| Firebase Storage | Build → Storage | ❌ Optional |
| Firestore | Build → Firestore | ❌ Not needed |
| Auth | Build → Authentication | ❌ Not needed |

> ⚠️ **Firebase Functions requires Blaze plan (pay-as-you-go)**  
> Free Spark plan does NOT support Cloud Functions.  
> Upgrade: Firebase Console → Project Settings → Billing → Upgrade to Blaze  
> With normal usage this costs ~$0/month.

### 6. Firebase CLI & Initialization

```bash
# Install Firebase CLI globally
npm install -g firebase-tools

# Login to Firebase
firebase login

# Link your project
firebase use your-firebase-project-id
```

---

## 🚀 Production Deployment

### Build & Deploy

```bash
# 1. Build the React frontend
cd client && npm run build

# 2. Deploy frontend to Firebase Hosting
cd .. && firebase deploy --only hosting

# 3. Set environment variables for Cloud Functions
firebase functions:config:set \
  gemini.api_key="your-gemini-key" \
  google.project_id="your-gcp-project-id"

# 4. Deploy backend to Cloud Functions
firebase deploy --only functions
```

### Update client/.env for production

```env
VITE_API_BASE_URL=https://us-central1-your-project-id.cloudfunctions.net/api
```

Then rebuild and redeploy hosting.

---

## 📁 Project Structure

```
emotion-analysis-advanced/
├── client/                    # React + Vite + Tailwind CSS
│   ├── public/
│   │   └── models/            # face-api.js model weights (auto-downloaded)
│   └── src/
│       ├── components/        # UI components
│       ├── hooks/             # useFaceDetection, useAudioRecorder
│       ├── store/             # Zustand global state
│       └── utils/             # Audio features, fusion, export
│
├── server/                    # Express.js API
│   ├── credentials/           # GCP service account key (git-ignored)
│   └── src/
│       ├── routes/            # POST /api/transcribe
│       └── services/          # Speech-to-Text + Gemini
│
├── scripts/
│   └── download-models.js     # Downloads face-api.js models
│
├── firebase.json              # Firebase Hosting + Functions config
└── .firebaserc                # Firebase project alias
```

---

## 🌐 Supported Languages

| Code | Language | Native |
|------|----------|--------|
| en-IN | English | English |
| hi-IN | Hindi | हिन्दी |
| mr-IN | Marathi | मराठी |
| gu-IN | Gujarati | ગુજરાતી |
| ta-IN | Tamil | தமிழ் |
| te-IN | Telugu | తెలుగు |
| kn-IN | Kannada | ಕನ್ನಡ |
| ml-IN | Malayalam | മലയാളം |
| bn-IN | Bengali | বাংলা |
| pa-IN | Punjabi | ਪੰਜਾਬੀ |
| ur-IN | Urdu | اردو |

---

## 🔒 Security

- GCP Service Account key is **only on the server** — never sent to the browser
- Gemini API key is **only on the server**
- Frontend only communicates with your own Express API
- The `credentials/` folder is in `.gitignore`

---

## 🛠️ Troubleshooting

| Problem | Fix |
|---------|-----|
| Camera not showing | Allow camera permission in browser; use HTTPS or localhost |
| `face-api.js models not found` | Run `node scripts/download-models.js` |
| `Speech-to-Text error` | Check `GOOGLE_APPLICATION_CREDENTIALS` path; verify Speech API is enabled |
| `Gemini error` | Check `GEMINI_API_KEY`; verify quota in AI Studio |
| CORS error | Make sure server is running on port 3001; Vite proxy handles `/api` in dev |
| Firebase Functions deploy fails | Ensure Blaze billing plan is active |
