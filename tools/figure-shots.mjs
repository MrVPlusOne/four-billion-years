// Screenshots of every figure in one language, revealed and running:
// node tools/figure-shots.mjs <zh|en> <width> <outDir>
import { chromium } from "playwright";
import { resolve } from "node:path";
const [lang = "en", width = "1280", out = "shots"] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: Number(width), height: 900 }, deviceScaleFactor: 1 });
await p.goto(`file://${resolve("dist/index.html")}`);
await p.evaluate((l) => localStorage.setItem("bio.lang", l), lang);
await p.reload();
for (const n of [1, 2]) {
  await p.goto(`file://${resolve("dist/index.html")}#/ep/${n}`);
  await p.waitForTimeout(300);
  for (const s of await p.$$(".bet-skip")) await s.evaluate((e) => e.click());
  const figs = await p.$$("[data-sim], .retina");
  for (const [i, f] of figs.entries()) {
    await f.scrollIntoViewIfNeeded();
    await p.waitForTimeout(250);
    const play = await f.$(".btn-play");
    if (play) {
      await play.click();
      await p.waitForTimeout(2500);
    }
    await f.screenshot({ path: `${out}/${lang}-w${width}-ep${n}-${String(i).padStart(2, "0")}.png` });
  }
}
await b.close();
