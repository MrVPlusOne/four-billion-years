// Photograph covers of the Shorts, each in its three shapes and both languages, as JPEG.
//   npx vite build -c film/vite.config.ts && node film/painted-covers.mjs <out dir> <cover ...>
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";

const [out, ...names] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const dist = resolve(import.meta.dirname, "dist");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp" };
const server = createServer((req, res) => {
  const file = join(dist, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!existsSync(file)) return void res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
}).listen(0);
const browser = await chromium.launch({ args: ["--font-render-hinting=none", "--disable-lcd-text", "--force-color-profile=srgb"] });
await Promise.all(names.flatMap(name => ["zh", "en"].flatMap(lang => ["16x9", "4x3", "3x4"].map(async shape => {
  const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 4 });
  page.on("pageerror", e => console.error("page error", e.message));
  await page.goto(`http://localhost:${server.address().port}/shorts.html?lang=${lang}`);
  await page.waitForFunction(() => window.film);
  const url = await page.evaluate(args => window.film.cover(...args), [name, shape, lang]);
  writeFileSync(join(out, `${name}-${lang}-${shape}.jpg`), Buffer.from(url.split(",")[1], "base64"));
}))));
await browser.close();
server.close();
