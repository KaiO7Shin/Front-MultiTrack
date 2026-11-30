import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { assetFileNames } from "./vite.asset-file-names"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    assetsInlineLimit: 0,
    rollupOptions: { output: { assetFileNames } },
  },
  server: {
    host: true,
    port: 5173,
    proxy: {
      // Évite le CORS en local : le navigateur parle à :5173, Vite relaie vers l’API.
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true,
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
