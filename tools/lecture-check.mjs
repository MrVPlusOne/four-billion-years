// Exercise every clip on a built preview. Seek near each end so the browser
// really decodes the audio and fires ended, without waiting through the talk.
// node tools/lecture-check.mjs [hosted course URL]
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const script = JSON.parse(readFileSync("src/content/lecture/replicators.json", "utf8"));
const site = process.argv[2] || pathToFileURL(resolve("dist/index.html")).href;
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  const errors = [];
  page.setDefaultTimeout(12000);
  page.on("pageerror", e => {
    if (!e.message.includes("ResizeObserver loop")) errors.push(e.message);
  });
  page.on("console", m => {
    if (m.type() === "error") errors.push(m.text().slice(0, 180));
  });
  await page.addInitScript(() => {
    const Audio = window.Audio;
    window.Audio = class extends Audio {
      constructor() {
        super();
        window.speaker = this;
      }
    };
    localStorage.setItem("bio.bets.1", '{"octopus":1}');
  });
  await page.goto(site + "#/ep/1");
  await page.locator(".listen").tap();
  assert.equal(await page.locator(".bet.revealed").count(), 0);
  let bets = 0;
  for (const [i, [id, anchor]] of script.entries()) {
    await page.waitForFunction(n => document.querySelector(".lecture span").textContent.startsWith(n + " /")
      && !speaker.paused && speaker.readyState >= 2 && speaker.currentTime > 0, i + 1);
    const active = page.locator(".speaking-now");
    assert.equal(await active.count(), 1, id);
    if (anchor.startsWith("@")) {
      assert.equal(await active.getAttribute("data-sim"), anchor.slice(1), id);
      await active.locator(".controls").first().waitFor({ state: "attached" });
    }
    if (id === "blur" || id === "pale") {
      await active.locator(".btn-primary").first().tap();
      continue;
    }
    await page.evaluate(() => { speaker.currentTime = speaker.duration - 0.12; });
    if (!anchor.startsWith("?")) continue;
    await page.waitForFunction(() => document.querySelector(".lecture span").textContent.includes("选一个"));
    const bet = page.locator(`[data-bet="${anchor.slice(1)}"]`);
    assert(await page.locator(".after").isDisabled(), id);
    assert(await bet.locator(".bet-reveal").isHidden(), id);
    await bet.locator(bets++ % 2 ? ".bet-skip" : ".bet-opt").first().tap();
    assert(await bet.locator(".bet-reveal").isVisible(), id);
  }
  await page.waitForFunction(() => document.querySelector(".lecture span").textContent === "本集讲完了");
  assert.equal(await page.locator(".speaking-now").count(), 0);
  assert.equal(await page.evaluate(() => localStorage.getItem("bio.bets.1")), '{"octopus":1}');
  assert.equal(bets, await page.locator(".bet").count());
  assert.deepEqual(errors, []);
  console.log(`Finished ${script.length} clips and ${bets} bets.`);
} finally {
  await browser.close();
}
