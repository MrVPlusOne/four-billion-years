import { createServer, defineConfig, type Plugin, type ViteDevServer } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { createWriteStream, existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pipeline } from "node:stream/promises";

// Two builds from the same source:
// - `vite build`: one self-contained HTML file, so the course opens by
//   double-click from file://.
// - `vite build --mode web`: the hosted site, with a Chinese entry at the base
//   path and an English one under `en/`, sharing hashed JS and CSS files (no
//   inline script, so the server can send a strict CSP) and each carrying its
//   own link-preview tags and its home page already written in. Each episode
//   and figure is a file of its own, loaded when needed (src/load.ts). SITE
//   and BASE set where it will live.
const SITE = process.env.COURSE_SITE ?? "https://ottercopus.com";
const BASE = process.env.COURSE_BASE ?? "/fourbillion/";
// The oldest browsers the course runs in: Android WeChat on its Chrome 78 core
// and iPhones still on iOS 14. Newer syntax is rewritten for them, and
// tools/compat-check.mjs fails the build on anything that can't be.
const TARGET = ["chrome78", "safari14", "firefox78", "edge79"];

// The preview has its own storage and indexing policy. The public site
// can ship the same lectures without inheriting either preview setting.
const lectures = (process.env.VITE_LECTURES === "1" || process.env.VITE_BETA === "1")
  && existsSync(resolve("src/content/lecture/audio"));
const define = { "import.meta.env.LECTURES": lectures };

export default defineConfig(({ mode }) =>
  mode === "web"
    ? {
        base: BASE,
        define,
        publicDir: "web-public",
        plugins: [prerenderHome(), entryHead()],
        build: {
          outDir: "dist-web",
          target: TARGET,
          rollupOptions: { input: { zh: resolve("index.html"), en: resolve("en/index.html") } },
        },
      }
    : {
        base: "./",
        define,
        publicDir: false,
        plugins: [offlineRecordings(), viteSingleFile()],
        build: { outDir: "dist", target: TARGET, assetsInlineLimit: 100_000_000 },
      },
);

// The recordings together exceed V8's limit for a single JS string. Keep the
// offline file self-contained by streaming one inert data block per recording
// into the head after bundling. The module runs after the document is parsed.
function offlineRecordings(): Plugin {
  const clips = new Map<string, string>();
  return {
    name: "offline-recordings",
    apply: "build",
    enforce: "pre",
    load(id) {
      const clip = id.match(/\/src\/content\/lecture\/audio\/(.+\.mp3)$/);
      if (!clip || !lectures) return;
      const key = "recording-" + encodeURIComponent(clip[1]);
      clips.set(key, id);
      return `export default document.getElementById("${key}").textContent`;
    },
    async writeBundle({ dir }) {
      if (!clips.size) return;
      const file = resolve(dir!, "index.html");
      const html = readFileSync(file, "utf8");
      const end = html.indexOf("</head>");
      if (end < 0) this.error("Missing head in offline preview");
      function* parts() {
        yield html.slice(0, end);
        for (const [key, path] of [...clips].sort()) {
          const audio = readFileSync(path, "base64");
          yield `<script type="audio/mpeg" id="${key}">data:audio/mpeg;base64,${audio}</script>\n`;
        }
        yield html.slice(end);
      }
      await pipeline(parts(), createWriteStream(file));
    },
  };
}

const HEAD = {
  zh: {
    htmlLang: "zh-CN",
    locale: "zh_CN",
    path: "",
    title: "四十亿年 · 一门从第一性原理讲起的生物课",
    description: "你的眼睛里有一个洞，平时你却察觉不到。从一个会复制自己的分子一路讲到你：十三集互动生物课，外加一集番外。先猜，再看，约十小时。",
    imageAlt: "《四十亿年》封面。橙红色的水母伸展着触手。从一个会复制自己的分子，到此刻读着这行字的你。",
  },
  en: {
    htmlLang: "en",
    locale: "en_US",
    path: "en/",
    title: "Four Billion Years · A biology course from first principles",
    description: "There’s a hole in your eye. You don’t normally notice it. Follow life from a self-copying molecule to you in thirteen interactive biology episodes and a bonus. Guess first, then see. About ten hours.",
    imageAlt: "Four Billion Years. A vermilion jellyfish trails its tentacles beneath the title. From a self-copying molecule to you, reading these words.",
  },
};

const entryLang = (file: string) => (/[\\/]en[\\/]index\.html$/.test(file) ? "en" : "zh");

/**
 * Writes the home page (cover, prologue and course map) into each entry page,
 * so a reader sees it as soon as the page arrives, before any script. The
 * course's own home-page code makes it, run through a Vite server.
 */
function prerenderHome(): Plugin {
  let server: ViteDevServer | undefined;
  return {
    name: "prerender-home",
    apply: "build",
    async buildStart() {
      server = await createServer({ configFile: false, logLevel: "error", appType: "custom", server: { middlewareMode: true, hmr: false, ws: false } });
    },
    async closeBundle() {
      await server?.close();
    },
    transformIndexHtml: {
      // Before Vite resolves the page's image paths, so the cover's are rewritten too.
      order: "pre",
      async handler(html, ctx) {
        const lang = entryLang(ctx.filename);
        const i18n = await server!.ssrLoadModule("/src/i18n.ts");
        const { homePage } = await server!.ssrLoadModule("/src/home-page.ts");
        i18n.setLang(lang);
        return html.replace('<div id="app"></div>', `<div id="app" data-built="${lang}">${homePage(new Set())}</div>`);
      },
    },
  };
}

/** Sets each entry page's language and writes its title and link-preview tags. */
function entryHead(): Plugin {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  return {
    name: "entry-head",
    transformIndexHtml(html, ctx) {
      const lang = entryLang(ctx.filename);
      const h = HEAD[lang];
      const url = `${SITE}${BASE}${h.path}`;
      const image = `${SITE}${BASE}og-${lang}.png`;
      const tags = [
        ...(process.env.VITE_BETA === "1" ? ['<meta name="robots" content="noindex, nofollow" />'] : []),
        `<meta name="description" content="${esc(h.description)}" />`,
        `<link rel="canonical" href="${url}" />`,
        `<link rel="alternate" hreflang="zh-CN" href="${SITE}${BASE}" />`,
        `<link rel="alternate" hreflang="en" href="${SITE}${BASE}en/" />`,
        `<link rel="alternate" hreflang="x-default" href="${SITE}${BASE}" />`,
        `<link rel="icon" href="${BASE}favicon.svg" type="image/svg+xml" />`,
        `<meta name="theme-color" content="#faf7f0" />`,
        `<meta property="og:type" content="website" />`,
        `<meta property="og:url" content="${url}" />`,
        `<meta property="og:title" content="${esc(h.title)}" />`,
        `<meta property="og:description" content="${esc(h.description)}" />`,
        `<meta property="og:locale" content="${h.locale}" />`,
        `<meta property="og:locale:alternate" content="${lang === "zh" ? "en_US" : "zh_CN"}" />`,
        `<meta property="og:image" content="${image}" />`,
        `<meta property="og:image:type" content="image/png" />`,
        `<meta property="og:image:width" content="1200" />`,
        `<meta property="og:image:height" content="630" />`,
        `<meta property="og:image:alt" content="${esc(h.imageAlt)}" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:title" content="${esc(h.title)}" />`,
        `<meta name="twitter:description" content="${esc(h.description)}" />`,
        `<meta name="twitter:image" content="${image}" />`,
        `<meta name="twitter:image:alt" content="${esc(h.imageAlt)}" />`,
      ];
      return html
        .replace(/<html lang="[^"]*">/, `<html lang="${h.htmlLang}" data-lang="${lang}">`)
        .replace(/<title>.*<\/title>/, `<title>${esc(h.title)}</title>\n    ${tags.join("\n    ")}`);
    },
  };
}
