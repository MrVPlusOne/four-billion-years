// Render both link previews from the offline cover, using its actual art,
// translated copy and type. Run node tools/og-images.mjs after npm run build.
import { chromium } from "playwright";
import { resolve } from "node:path";

const out = process.argv[2] ?? "web-public";
const browser = await chromium.launch();
for (const lang of ["zh", "en"]) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
  await page.addInitScript((l) => localStorage.setItem("bio.lang", l), lang);
  await page.goto(`file://${resolve("dist/index.html")}`);
  await page.addStyleTag({
    content: `
      body { background: var(--paper); }
      .home .masthead { height: 88px; font-size: 20px; }
      .home .brand { font-size: 20px; }
      .contents, .lang-switch, .start, .plate-label { display: none; }
      .cover-page { min-height: 542px; }
      .cover picture { top: -24px; }
      .intro, :lang(en) .intro { margin: -7% 0 0 6%; padding-block: 32px; }
      .intro h1 { font-size: 108px; }
      .intro p, :lang(en) .intro p { font-size: 28px; }
      .actions span { box-shadow: none; }
      .actions { color: var(--accent); font-size: 18px; font-weight: 500; }
      .eyebrow { font-size: 16px; }
    `,
  });
  await page.evaluate(async () => {
    await document.querySelector(".cover img").decode();
    await document.fonts.ready;
  });
  await page.screenshot({ path: `${out}/og-${lang}.png` });
  await page.close();
}
await browser.close();
