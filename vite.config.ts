import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// One self-contained HTML file, so the course opens by double-click from file://.
export default defineConfig({
  base: "./",
  plugins: [viteSingleFile()],
  build: { outDir: "dist", assetsInlineLimit: 100_000_000 },
});
