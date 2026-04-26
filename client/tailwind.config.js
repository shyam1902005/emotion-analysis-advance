/** @type {import('tailwindcss').Config} */
export default {
  // Tell Tailwind which files to scan for class names
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      // Custom color palette for the app
      colors: {
        brand: {
          50: "#f0f4ff",
          100: "#dde7ff",
          200: "#c3d3ff",
          300: "#9eb8ff",
          400: "#7491ff",
          500: "#5068f5",
          600: "#3a48eb",
          700: "#2f38d0",
          800: "#2b31a8",
          900: "#292f84",
        },
        surface: {
          900: "#0d0f1a",
          800: "#131625",
          700: "#1a1d30",
          600: "#22263d",
          500: "#2d3150",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fade-in": "fadeIn 0.5s ease-in-out",
        "slide-up": "slideUp 0.4s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
