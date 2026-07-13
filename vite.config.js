/// <reference types="vitest/config" />

import { fileURLToPath, URL } from "node:url";

import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const indexHtml = fileURLToPath(new URL("./index.html", import.meta.url));
const firebaseMessagingServiceWorker = fileURLToPath(
  new URL("./src/notifications/firebase-messaging-sw.js", import.meta.url),
);

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.js",
    restoreMocks: true,
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    headers: {
      "Service-Worker-Allowed": "/",
    },
    proxy: {
      "/v1": {
        target: "http://localhost:8080",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/v1(?=\/|$)/, "") || "/",
      },
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: indexHtml,
        "firebase-messaging-sw": firebaseMessagingServiceWorker,
      },
      output: {
        entryFileNames: (chunkInfo) =>
          chunkInfo.name === "firebase-messaging-sw"
            ? "firebase-messaging-sw.js"
            : "assets/[name]-[hash].js",
      },
    },
  },
  define: {
    global: "globalThis",
  },
});
