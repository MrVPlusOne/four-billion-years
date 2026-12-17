// Phone-width screenshots: node tools/phone.mjs <hash> <out> [scrollToSelector]
import { chromium } from "playwright";
import { resolve } from "node:path";
const [hash, out, sel] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e)));
await p.goto(`file://${resolve("dist/index.html")}${hash}`);
await p.waitForTimeout(400);
if (sel) {
  await p.locator(sel).first().scrollIntoViewIfNeeded();
  await p.evaluate(() => window.scrollBy(0, -120));
  await p.waitForTimeout(500);
}
await p.screenshot({ path: out });
console.log("errors", errors);
await b.close();
