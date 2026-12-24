// Photograph the films' thumbnails, each in both languages, as PNG and as JPEG of at most 2 MB.
//   npx vite build -c film/vite.config.ts && node film/thumbnails.mjs <out dir> [--tall] [film ...]
// --tall paints the 4:3 covers for Bilibili, in Mandarin only, as <film>-zh-4x3.
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";

const args = process.argv.slice(2), tall = args.includes("--tall");
const [out, ...some] = args.filter(a => a !== "--tall");
const films = some.length ? some : ["replicators", "soup", "battery"];
const LIMIT = 2_000_000;
mkdirSync(out, { recursive: true });

const dist = resolve(import.meta.dirname, "dist");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp" };
const server = createServer((req, res) => {
  const file = join(dist, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!existsSync(file)) return void res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
}).listen(0);

const browser = await chromium.launch({ args: ["--font-render-hinting=none", "--disable-lcd-text", "--force-color-profile=srgb"] });
await Promise.all((tall ? ["zh"] : ["zh", "en"]).flatMap(lang => films.map(async film => {
  const page = await browser.newPage({ viewport: { width: 960, height: tall ? 720 : 540 }, deviceScaleFactor: 4 });
  page.on("pageerror", e => console.error("page error", e.message));
  await page.goto(`http://localhost:${server.address().port}/thumbnails.html?lang=${lang}`);
  await page.waitForFunction(() => window.thumbnail);
  const { png, jpg, quality } = await page.evaluate(async ([film, limit, tall]) => {
    const canvas = await window.thumbnail(film, tall);
    const encode = (type, quality) => new Promise(done => canvas.toBlob(done, type, quality));
    const text = blob => new Promise(done => {
      const reader = new FileReader();
      reader.onload = () => done(reader.result.split(",")[1]);
      reader.readAsDataURL(blob);
    });
    let quality = .95, jpg = await encode("image/jpeg", quality);
    while (jpg.size > limit) jpg = await encode("image/jpeg", quality -= .02);
    return { png: await text(await encode("image/png")), jpg: await text(jpg), quality };
  }, [film, LIMIT, tall]);
  const name = join(out, `${film}-${lang}${tall ? "-4x3" : ""}`);
  writeFileSync(name + ".png", Buffer.from(png, "base64"));
  writeFileSync(name + ".jpg", Buffer.from(jpg, "base64"));
  console.log(`${film}-${lang}: JPEG quality ${quality.toFixed(2)}, ${Math.round(jpg.length * .75 / 1000)} kB`);
  await page.close();
})));
await browser.close();
server.close();
