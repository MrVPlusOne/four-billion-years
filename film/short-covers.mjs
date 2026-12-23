// Photograph a Short's covers, 3:4, 4:3 and 16:9, as JPEG.
//   npx vite build -c film/vite.config.ts && node film/short-covers.mjs <build dir> <out dir>
// The build directory holds the timeline.json written by film/build.py.
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";

const [build, out] = process.argv.slice(2);
const timeline = JSON.parse(readFileSync(join(build, "timeline.json"), "utf8"));
mkdirSync(out, { recursive: true });
const dist = resolve(import.meta.dirname, "dist");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp" };
const server = createServer((req, res) => {
  const file = join(dist, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!existsSync(file)) return void res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
}).listen(0);

const browser = await chromium.launch({ args: ["--font-render-hinting=none", "--disable-lcd-text", "--force-color-profile=srgb"] });
const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 4 });
page.on("pageerror", e => console.error("page error", e.message));
await page.goto(`http://localhost:${server.address().port}/shorts.html?lang=${timeline.lang}`);
await page.waitForFunction(() => window.film);
const covers = await page.evaluate(async timeline => {
  const short = await window.film.load(timeline);
  return Array.from({ length: short.covers }, (_, i) => [4 / 3, 3 / 4, 9 / 16].map(tall => short.cover(i, tall)));
}, timeline);
covers.forEach((cuts, i) => cuts.forEach((url, n) =>
  writeFileSync(join(out, `${timeline.film}-${timeline.lang}-${i + 1}-${["3x4", "4x3", "16x9"][n]}.jpg`), Buffer.from(url.split(",")[1], "base64"))));
await browser.close();
server.close();
