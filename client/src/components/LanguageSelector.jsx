// ============================================================
// src/components/LanguageSelector.jsx
// Step 1: User must select a language before anything else.
// This is a mandatory gate — the app doesn't proceed without it.
// ============================================================

import React, { useState } from "react";
import useEmotionStore from "../store/useEmotionStore";

// All supported Indian languages with their BCP-47 codes
const LANGUAGES = [
  { code: "en-IN", label: "English", native: "English", flag: "🇮🇳" },
  { code: "hi-IN", label: "Hindi", native: "हिन्दी", flag: "🇮🇳" },
  { code: "mr-IN", label: "Marathi", native: "मराठी", flag: "🇮🇳" },
  { code: "gu-IN", label: "Gujarati", native: "ગુજરાતી", flag: "🇮🇳" },
  { code: "ta-IN", label: "Tamil", native: "தமிழ்", flag: "🇮🇳" },
  { code: "te-IN", label: "Telugu", native: "తెలుగు", flag: "🇮🇳" },
  { code: "kn-IN", label: "Kannada", native: "ಕನ್ನಡ", flag: "🇮🇳" },
  { code: "ml-IN", label: "Malayalam", native: "മലയാളം", flag: "🇮🇳" },
  { code: "bn-IN", label: "Bengali", native: "বাংলা", flag: "🇮🇳" },
  { code: "pa-IN", label: "Punjabi", native: "ਪੰਜਾਬੀ", flag: "🇮🇳" },
  { code: "ur-IN", label: "Urdu", native: "اردو", flag: "🇮🇳" },
];

export default function LanguageSelector() {
  const [selected, setSelected] = useState(null);
  const { setLanguage } = useEmotionStore();

  const handleContinue = () => {
    if (selected) {
      setLanguage(selected);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 animate-fade-in">
      {/* Header */}
      <div className="text-center mb-10">
        {/* App icon */}
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 glow-blue"
          style={{
            background: "linear-gradient(135deg, #5068f5, #a78bfa)",
          }}
        >
          <span className="text-4xl">🧠</span>
        </div>
        <h1 className="text-4xl font-bold gradient-text mb-3">
          Multimodal Emotion Analyzer
        </h1>
        <p className="text-slate-400 text-lg max-w-md mx-auto">
          Analyze your emotions through face, voice, and speech across 11 Indian
          languages.
        </p>
      </div>

      {/* Language selection card */}
      <div className="glass-card p-8 w-full max-w-2xl">
        <p className="section-title mb-5">Step 1 — Select Your Language</p>
        <p className="text-slate-400 text-sm mb-6">
          Choose the language you'll speak in. This affects speech recognition
          accuracy.
        </p>

        {/* Language grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
          {LANGUAGES.map((lang) => {
            const isSelected = selected === lang.code;
            return (
              <button
                key={lang.code}
                id={`lang-${lang.code}`}
                onClick={() => setSelected(lang.code)}
                className={`
                  flex flex-col items-center p-4 rounded-xl border transition-all duration-200
                  ${
                    isSelected
                      ? "border-brand-500 bg-brand-500/20 glow-blue"
                      : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/8"
                  }
                `}
              >
                <span className="text-2xl mb-1">{lang.flag}</span>
                <span
                  className={`text-sm font-semibold ${
                    isSelected ? "text-brand-300" : "text-slate-200"
                  }`}
                >
                  {lang.label}
                </span>
                <span className="text-xs text-slate-500 mt-0.5">{lang.native}</span>
                {isSelected && (
                  <span className="mt-2 text-xs text-brand-400 font-medium">
                    ✓ Selected
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Continue button */}
        <button
          id="btn-continue-language"
          onClick={handleContinue}
          disabled={!selected}
          className="btn-primary w-full text-center"
        >
          {selected
            ? `Continue with ${LANGUAGES.find((l) => l.code === selected)?.label} →`
            : "Select a language to continue"}
        </button>
      </div>

      {/* Footer note */}
      <p className="text-slate-600 text-xs mt-8 text-center">
        Camera and microphone access will be requested on the next screen.
      </p>
    </div>
  );
}
