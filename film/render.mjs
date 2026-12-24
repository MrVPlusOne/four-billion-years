// Photograph a film one frame at a time with many browsers at once, encoding as they go.
//   node film/render.mjs <build dir> <out dir> [--fps 30] [--scale 4] [--jobs 40] [--from s] [--to s]
//   node film/render.mjs <build dir> <out dir> --tall ...              (a Short, 540 × 960 units)
//   node film/render.mjs <build dir> <out dir> --stills 12.5,40,61   (JPEG stills, no video)
// The build directory holds the timeline.json written by film/build.py. Run
// `npx vite build -c film/vite.config.ts` first. FFMPEG names the encoder.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { basename, extname, join, resolve } from "node:path";
import { chromium } from "playwright";

const [build, out, ...flags] = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = flags.indexOf("--" + name);
  return i < 0 ? fallback : flags[i + 1];
};
const fps = Number(flag("fps", 30)), scale = Number(flag("scale", 4)), jobs = Number(flag("jobs", 25));
const crf = flag("crf", "15"), preset = flag("preset", "medium");
const timeline = JSON.parse(readFileSync(join(build, "timeline.json"), "utf8"));
const stills = flag("stills");
const tall = flags.includes("--tall"), [width, height] = tall ? [540, 960] : [960, 540];
// On a machine without the film's fonts, --fonts names the folder that has them.
const fonts = flag("fonts");
const faces = [["Noto Sans SC", "NotoSansSC.ttf", "100 900", "normal"], ["Noto Serif SC", "NotoSerifSC.ttf", "200 900", "normal"],
  ["Inter", "Inter.ttf", "100 900", "normal"], ["Inter", "Inter-Italic.ttf", "100 900", "italic"],
  ["Source Serif 4", "SourceSerif4.ttf", "200 900", "normal"], ["Source Serif 4", "SourceSerif4-Italic.ttf", "200 900", "italic"]];
mkdirSync(out, { recursive: true });

const dist = resolve(import.meta.dirname, "dist");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".json": "application/json", ".png": "image/png", ".ttf": "font/ttf" };
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = path.startsWith("/film-data/") ? join(resolve(build), path.slice(11)) : path.startsWith("/film-fonts/") ? join(resolve(fonts), path.slice(12)) : join(dist, path === "/" ? "index.html" : path);
  if (!existsSync(file)) return void res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream", "cache-control": "max-age=9999" });
  res.end(readFileSync(file));
}).listen(0);
const url = `http://localhost:${server.address().port}/${tall ? "shorts.html" : ""}?lang=${timeline.lang}`;

async function camera() {
  const browser = await chromium.launch({ executablePath: flag("browser"), args: ["--font-render-hinting=none", "--disable-lcd-text", "--force-color-profile=srgb", ...(flag("args", "").split(" ").filter(Boolean))] });
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  page.on("pageerror", e => console.error("page error", e.message));
  page.on("console", m => m.type() === "error" && console.error("page:", m.text()));
  await page.goto(url);
  await page.waitForFunction(() => window.film);
  if (fonts) await page.evaluate(async files => {
    await Promise.all(files.map(async ([family, file, weight, style]) => document.fonts.add(await new FontFace(family, `url(/film-fonts/${file})`, { weight, style }).load())));
  }, faces);
  await page.evaluate(async t => { window.reel = await window.film.load(t); }, timeline);
  const cdp = await page.context().newCDPSession(page);
  // A session photographs at the density it set itself, whatever the page reports.
  await cdp.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile: false });
  return {
    async shoot(t, format = "png") {
      await page.evaluate(t => window.reel.frame(t), t);
      const { data } = await cdp.send("Page.captureScreenshot", format === "png" ? { format, optimizeForSpeed: true } : { format, quality: 92 });
      return Buffer.from(data, "base64");
    },
    close: () => browser.close(),
  };
}

if (stills) {
  const times = stills === "beats" ? null : stills.split(",").map(Number);
  let list = times;
  const first = await camera();
  if (!list) list = JSON.parse(readFileSync(flag("times"), "utf8"));
  const queue = list.map((t, i) => [i, t]);
  const work = async cam => {
    for (let next; (next = queue.shift());) writeFileSync(join(out, `${String(next[0]).padStart(4, "0")}.jpg`), await cam.shoot(next[1], "jpeg"));
    await cam.close();
  };
  await Promise.all([work(first), ...Array.from({ length: Math.min(jobs, list.length) - 1 }, async () => work(await camera()))]);
  server.close();
  process.exit();
}

const from = Math.round(fps * Number(flag("from", 0))), to = Math.round(fps * Math.min(timeline.seconds, Number(flag("to", 1e9))));
// Each piece is a closed group of pictures, so the pieces join without re-encoding.
const size = Math.max(fps, Math.ceil(Math.min(12 * fps, (to - from) / 300)));
const pieces = [];
for (let a = from; a < to; a += size) pieces.push([join(out, `piece-${String(pieces.length).padStart(4, "0")}`), a, Math.min(to, a + size)]);

if (!flags.includes("worker")) {
  // One process per browser. They claim pieces by creating a file, and a
  // piece that already exists is kept, so an interrupted render continues.
  for (const [file] of pieces) for (const end of [".claim", ".part.mp4"]) rmSync(file + end, { force: true });
  const began = Date.now(), left = pieces.filter(([file]) => !existsSync(file + ".mp4"));
  const frames = left.reduce((n, [, a, b]) => n + b - a, 0);
  console.log(`${left.length} of ${pieces.length} pieces to render, ${frames} frames`);
  const codes = await Promise.all(Array.from({ length: Math.min(jobs, left.length) }, () => new Promise(done =>
    spawn(process.execPath, [...process.argv.slice(1), "worker"], { stdio: "inherit" }).on("exit", done))));
  const missing = pieces.filter(([file]) => !existsSync(file + ".mp4"));
  writeFileSync(join(out, "pieces.txt"), pieces.map(([file]) => `file '${file}.mp4'`).join("\n"));
  const seconds = (Date.now() - began) / 1000;
  console.log(missing.length || codes.some(Boolean) ? `FAILED: ${missing.length} pieces missing` : `DONE: ${frames} frames in ${seconds.toFixed(0)} s, ${(frames / seconds).toFixed(0)} per second`);
  server.close();
  process.exit(missing.length ? 1 : 0);
}

const cam = await camera();
for (const [file, a, b] of pieces) {
  if (existsSync(file + ".mp4")) continue;
  try {
    closeSync(openSync(file + ".claim", "wx"));
  } catch {
    continue;
  }
  const enc = spawn(process.env.FFMPEG ?? "ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "png", "-framerate", String(fps), "-i", "-",
    "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", preset, "-crf", crf, "-tune", "animation",
    // At 4K the tuning alone asks for six reference frames. Hardware decoders keep five at most and then show blocks of older pictures.
    "-refs", "4", "-bf", "3", ...(scale > 2 ? ["-level:v", "5.2"] : []),
    "-g", String(2 * fps), "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-threads", "3", file + ".part.mp4"],
  { stdio: ["pipe", "inherit", "inherit"] });
  const closed = new Promise((ok, no) => enc.on("exit", code => code ? no(new Error("encoder " + code)) : ok()));
  for (let f = a; f < b; f++) {
    if (!enc.stdin.write(await cam.shoot(f / fps))) await new Promise(r => enc.stdin.once("drain", r));
  }
  enc.stdin.end();
  await closed;
  renameSync(file + ".part.mp4", file + ".mp4");
  console.log("finished", basename(file));
}
await cam.close();
server.close();
