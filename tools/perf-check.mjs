// Frame-time check for every figure, the way an ordinary phone would run them:
// Chromium at 390 px with 4× CPU throttling. Each figure is scrolled into view,
// started if it has a play button, and its frames are timed for 1.5 s.
// node tools/perf-check.mjs [zh|en] [width=390] [episodes, e.g. 1,2] [throttle=4]
// Prints p95 frame time and long frames (> 50 ms) per figure; SLOW marks p95 over 34 ms.
import { chromium } from "playwright";
import { resolve } from "node:path";

const [lang = "zh", width = "390", only, throttle = "4"] = process.argv.slice(2);
const url = `file://${resolve("dist/index.html")}`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: Number(width), height: 844 }, deviceScaleFactor: 2 });
const cdp = await p.context().newCDPSession(p);
await p.goto(url);
await p.evaluate((l) => localStorage.setItem("bio.lang", l), lang);
await p.reload();
const eps = await p.$$eval('.home-list a[href^="#/ep/"]', (as) => [...new Set(as.map((a) => Number(a.getAttribute("href").split("/").pop())))]);
let slow = 0;
for (const n of eps.filter((n) => !only || only.split(",").map(Number).includes(n))) {
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  await p.goto(`${url}#/ep/${n}`);
  await p.waitForTimeout(300);
  for (const s of await p.$$(".bet-skip")) await s.evaluate((e) => e.click());
  const figs = await p.$$("[data-sim]");
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: Number(throttle) });
  for (const f of figs) {
    const name = await f.evaluate((e) => e.dataset.sim);
    await f.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await p.waitForTimeout(600);
    await f.evaluate((e) => {
      const play = e.querySelector(".btn-play");
      if (play && !play.classList.contains("on")) play.click();
    });
    const t = await p.evaluate(
      () =>
        new Promise((done) => {
          const gaps = [];
          let last = 0;
          const end = performance.now() + 1500;
          const tick = (now) => {
            if (last) gaps.push(now - last);
            last = now;
            if (now < end) requestAnimationFrame(tick);
            else done(gaps);
          };
          requestAnimationFrame(tick);
        }),
    );
    t.sort((a, b) => a - b);
    const p95 = t[Math.floor(t.length * 0.95)] ?? 0;
    const long = t.filter((g) => g > 50).length;
    const bad = p95 > 34;
    if (bad) slow++;
    console.log(`${bad ? "SLOW" : "ok  "} ep${n} ${name.padEnd(20)} p95 ${p95.toFixed(1)} ms, ${long} long frames`);
  }
}
await b.close();
console.log(slow ? `\n${slow} slow figure(s)` : "\nall figures smooth");
