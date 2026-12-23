import { resolve } from "node:path";
import { defineConfig } from "vite";

// The page that film/render.mjs photographs one frame at a time. It reuses the
// lecture's figures, so it switches the narrated demonstrations on.
export default defineConfig({
  root: resolve(import.meta.dirname),
  base: "./",
  publicDir: false,
  define: { "import.meta.env.VITE_BETA": JSON.stringify("1") },
  server: { fs: { allow: [resolve(import.meta.dirname, "..")] } },
  build: {
    outDir: resolve(import.meta.dirname, "dist"), emptyOutDir: true, target: "esnext", assetsInlineLimit: 0,
    rollupOptions: { input: ["index.html", "thumbnails.html", "shorts.html"].map(page => resolve(import.meta.dirname, page)) },
  },
});
