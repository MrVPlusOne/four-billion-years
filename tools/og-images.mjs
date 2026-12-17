// Renders the two link-preview images (1200×630) from the built offline file:
// the course title and pitch over the home map's strand, every bead and
// thread lit, as in the bonus episode's finale.
// node tools/og-images.mjs [outDir=web-public]
import { chromium } from "playwright";
import { resolve } from "node:path";

const out = process.argv[2] ?? "web-public";
const TEXT = {
  zh: { kicker: "一门从第一性原理讲起的生物课", title: "四十亿年", line: "从一个会复制自己的分子，到读着这行字的你", meta: "13 集互动课 · 1 集番外 · 先猜，再看" },
  en: { kicker: "A biology course from first principles", title: "Four Billion Years", line: "From a molecule that copies itself to you, reading this", meta: "13 interactive episodes · a bonus · guess first, then see" },
};

const b = await chromium.launch();
for (const lang of ["zh", "en"]) {
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await p.goto(`file://${resolve("dist/index.html")}`);
  await p.evaluate((l) => localStorage.setItem("bio.lang", l), lang);
  await p.reload();
  await p.evaluate((t) => {
    const svg = document.querySelector(".cmap-wide");
    svg.querySelectorAll(".cmap-title, .cmap-tick, .cmap-line").forEach((e) => e.remove());
    svg.querySelectorAll(".cmap-arc").forEach((e) => e.classList.add("on"));
    // Keep only the band with the strand, the beads and the arcs above them.
    svg.setAttribute("viewBox", "0 25 1000 255");
    document.body.innerHTML = `<div class="og">
      <div class="og-text">
        <div class="og-kicker">${t.kicker}</div>
        <div class="og-title">${t.title}</div>
        <div class="og-line">${t.line}</div>
        <div class="og-meta">${t.meta}</div>
      </div>
      <div class="og-map cmap">${svg.outerHTML}</div>
    </div>`;
    const style = document.createElement("style");
    style.textContent = `
      body { margin: 0; background: var(--paper); }
      .og { width: 1200px; height: 630px; box-sizing: border-box; padding: 56px 64px 34px; display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; }
      .og-kicker { font-family: var(--sans); font-size: 26px; color: var(--muted); letter-spacing: 0.02em; }
      .og-title { font-family: var(--serif); font-weight: 700; font-size: 84px; line-height: 1.1; margin: 6px 0 10px; color: var(--ink); }
      .og-line { font-family: var(--sans); font-size: 32px; color: var(--ink); }
      .og-meta { font-family: var(--sans); font-size: 24px; color: var(--accent); margin-top: 12px; }
      .og-map svg { width: 1040px; height: auto; display: block; margin: 0 auto; }
      .og-map .cmap-tall { display: none !important; }
      .og-map .cmap-arc.on { opacity: 0.6; }`;
    document.head.appendChild(style);
  }, TEXT[lang]);
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}/og-${lang}.png`, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  console.log(`${out}/og-${lang}.png`);
  await p.close();
}
await b.close();
