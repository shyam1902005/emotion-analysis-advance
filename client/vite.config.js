import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxy API calls to the Express backend in development
    // This avoids CORS issues when both run locally
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
  build: {
    // Increase warning threshold for large bundles (face-api.js is large)
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        // Split vendor libraries into separate chunks for better caching
        manualChunks: {
          "face-api": ["face-api.js"],
          recharts: ["recharts"],
          react: ["react", "react-dom"],
        },
      },
    },
  },
});
