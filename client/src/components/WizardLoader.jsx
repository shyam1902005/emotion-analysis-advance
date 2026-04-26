import React from "react";
import "./WizardLoader.css";

export default function WizardLoader({ title = "Analyzing your emotions..." }) {
  // Use CSS variables that match the glass card background so the cutout effect works
  const wizardStyle = {
    "--wizard-primary": "#5068f5",
    "--wizard-skin": "#f1c5b4",
    "--wizard-bg": "#1a1d30", // Matches the glass-card background
  };

  return (
    <div className="flex flex-col items-center justify-center py-6 w-full animate-fade-in" style={wizardStyle}>
      <div className="wizard-scene">
        <div className="wizard-objects">
          <div className="square"></div>
          <div className="circle"></div>
          <div className="triangle"></div>
        </div>
        <div className="wizard">
          <div className="body"></div>
          <div className="right-arm">
            <div className="right-hand"></div>
          </div>
          <div className="left-arm">
            <div className="left-hand"></div>
          </div>
          <div className="head">
            <div className="beard"></div>
            <div className="face">
              <div className="adds"></div>
            </div>
            <div className="hat">
              <div className="hat-of-the-hat"></div>
              <div className="four-point-star --first"></div>
              <div className="four-point-star --second"></div>
              <div className="four-point-star --third"></div>
            </div>
          </div>
        </div>
      </div>
      <p className="font-semibold text-slate-200 mt-2 text-lg text-center animate-pulse-slow">
        {title}
      </p>
    </div>
  );
}
