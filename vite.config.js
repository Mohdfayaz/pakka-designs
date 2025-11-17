// vite.config.ts (or vite.config.js)
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// If you set VITE_API_BASE in .env, the app will call that directly.
// If not set, this proxy forwards /api and /uploads to the backend on :5550.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:5550",
        changeOrigin: true,
        secure: false,
      },
      "/uploads": {
        target: "http://localhost:5550",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
