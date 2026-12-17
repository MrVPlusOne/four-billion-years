// Screenshots of chosen figures after they have run for a while:
// node tools/anim-shots.mjs <zh|en> <width> <outDir> <ep:sim[:seconds]>...
import { chromium } from "playwright";
import { resolve } from "node:path";
const [lang, width, out, ...specs] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: Number(width), height: 900 }, deviceScaleFactor: 1 });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e)));
const url = `file://${resolve("dist/index.html")}`;
await p.goto(url);
await p.evaluate((l) => localStorage.setItem("bio.lang", l), lang);
for (const spec of specs) {
  const [ep, name, secs = "6"] = spec.split(":");
  await p.goto(`${url}#/ep/${ep}`);
  await p.reload();
  await p.waitForTimeout(300);
  for (const s of await p.$$(".bet-skip")) await s.evaluate((e) => e.click());
  const f = p.locator(`[data-sim="${name}"]`).first();
  await f.scrollIntoViewIfNeeded();
  await p.waitForTimeout(300);
  // Start it unless it is already running (a play button showing "Pause").
  const play = f.locator(".btn-play, .btn-primary").first();
  if ((await play.count()) && !(await play.innerText()).includes("❚❚")) await play.click();
  await p.waitForTimeout(Number(secs) * 1000);
  await f.screenshot({ path: `${out}/anim-${lang}-${width}-${name}-${secs}.png` });
}
console.log("errors", errors);
await b.close();
