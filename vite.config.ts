import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";
import { version } from "./package.json";

// Скрипт и стили встраиваются в index.html: так он открывается через file:// без сервера
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  base: "./",
  define: {
    __APP_VERSION__: JSON.stringify(version),
  },
  server: {
    port: 3000,
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
