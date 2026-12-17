// Desktop screenshots of chosen elements: node tools/elements.mjs <hash> <out-prefix> <selector>...
import { chromium } from "playwright";
import { resolve } from "node:path";
const [hash, prefix, ...sels] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e)));
await p.goto(`file://${resolve("dist/index.html")}${hash}`);
await p.waitForTimeout(400);
for (const s of await p.$$(".bet-skip")) await s.evaluate((n) => n.click());
for (const d of await p.$$("details")) await d.evaluate((n) => (n.open = true));
let i = 0;
for (const sel of sels) {
  for (const el of await p.locator(sel).all()) {
    await el.scrollIntoViewIfNeeded();
    await p.waitForTimeout(300);
    await el.screenshot({ path: `${prefix}-${i++}.png` });
  }
}
console.log("shots", i, "errors", errors);
await b.close();
