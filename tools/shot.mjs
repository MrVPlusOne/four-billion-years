// Headless check of the built course: page errors, plus screenshots.
// node tools/shot.mjs <hash> <outPrefix> [--reveal] [--full]
import { chromium } from "playwright";
import { resolve } from "node:path";
const [hash = "", out = "shots/page", ...flags] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.goto(`file://${resolve("dist/index.html")}${hash}`);
await page.waitForTimeout(500);
if (flags.includes("--reveal")) {
  for (const b of await page.$$(".bet")) {
    const opt = await b.$(".bet-opt");
    await opt.scrollIntoViewIfNeeded();
    await opt.click();
  }
}
// Scroll through so lazy figures mount and run a little.
const h = await page.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < h; y += 700) {
  await page.evaluate((y) => window.scrollTo(0, y), y);
  await page.waitForTimeout(150);
}
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(300);
if (flags.includes("--full")) await page.screenshot({ path: `${out}.png`, fullPage: true });
else await page.screenshot({ path: `${out}.png` });
console.log("height", h, "errors", errors.length, errors.slice(0, 5));
await browser.close();
