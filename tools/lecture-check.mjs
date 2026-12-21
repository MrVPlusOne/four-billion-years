// Decode every recording and seek near its end so the browser fires ended.
// node tools/lecture-check.mjs [hosted course URL]
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const site = process.argv[2] || pathToFileURL(resolve("dist/index.html")).href;
const lessons = [
  { number: 1, key: "replicators", demos: ["speed", "valley", "focus", "fade", "longer", "small", "copies", "timing", "soup"] },
  { number: 2, key: "soup", demos: ["water", "circle", "protein", "scarce", "routes", "heal", "weight", "shared", "outside"] },
];
const browser = await chromium.launch();
try {
  for (const lesson of lessons) {
    for (const lang of ["zh", "en"]) await exercise(lang, lesson);
  }
} finally {
  await browser.close();
}

async function exercise(lang, lesson) {
  const base = "src/content/lecture/" + lesson.key;
  const stem = base + (lang === "en" ? "-en" : "");
  const script = lesson.number === 1 ? JSON.parse(readFileSync(stem + ".json", "utf8"))
    : JSON.parse(readFileSync(base + ".json", "utf8")).map(row => [row[0], row[1], row[lang === "en" ? 6 : 5], row[2]]);
  const times = JSON.parse(readFileSync(stem + "-timing.json", "utf8"));
  const phone = lang === "zh";
  const viewport = phone ? { width: 390, height: 844 } : { width: 1280, height: 1053 };
  const page = await browser.newPage({ viewport, isMobile: phone, hasTouch: true, reducedMotion: "reduce" });
  const errors = [];
  page.setDefaultTimeout(12000);
  page.on("pageerror", e => {
    if (!e.message.includes("ResizeObserver loop")) errors.push(e.name);
  });
  page.on("console", m => { if (m.type() === "error") errors.push(m.type()); });
  await page.addInitScript(lang => {
    const Audio = window.Audio;
    window.Audio = class extends Audio {
      constructor() {
        super();
        window.speaker = this;
      }
    };
    localStorage.setItem("bio.beta.lang", lang);
    localStorage.setItem("bio.bets.1", '{"octopus":1}');
  }, lang);
  await page.goto(site + (lang === "en" && !site.startsWith("file:") ? "en/" : "") + "#/ep/" + lesson.number);
  await page.waitForSelector(".classroom .listen");
  assert.equal(await page.evaluate(() => document.documentElement.lang.slice(0, 2)), lang);
  assert.equal(await page.evaluate(() => speaker.getAttribute("src")), null);
  if (lesson.number === 2) {
    await page.evaluate(en => {
      localStorage.setItem("bio.beta.lecture.soup" + (en ? ".en" : ""), JSON.stringify({ id: "speck", seconds: 3 }));
    }, lang === "en");
    await page.reload();
    await page.waitForSelector('.classroom[data-clip="speck"][data-state="idle"]');
    await switchBack(page, lang, "idle", "speck");
    assert(await page.locator(".restart").isVisible());
  }
  await page.locator(".speed").selectOption("1.3");
  await page.locator(".captions").tap();
  await page.locator(lesson.number === 2 ? ".restart" : ".listen").tap();
  let bets = 0;
  for (const [id, anchor, text, picture = anchor] of script) {
    await page.waitForFunction(id => document.querySelector(".classroom").dataset.clip === id
      && !speaker.paused && speaker.readyState >= 2 && speaker.currentTime > 0, id);
    const info = await page.evaluate(() => ({
      seconds: speaker.duration, speed: speaker.playbackRate, pitch: speaker.preservesPitch,
      title: document.querySelector(".scene h2").textContent, line: document.querySelector(".spoken").textContent,
    }));
    assert(Math.abs(times[id][0] - info.seconds) < .15, id);
    assert(Math.abs(info.speed - 1.3) < .001 && info.pitch, id);
    assert(info.title && info.line && text.includes(info.line), id);
    assert(await page.locator(".episode").isHidden(), id);
    if (picture.startsWith("@")) {
      const [name, mode] = picture.slice(1).split(":")[0].split(".");
      const figure = page.locator(`.drawing [data-sim="${name}"]`);
      if (mode) assert.equal(await figure.getAttribute("data-mode"), mode);
      await figure.locator("canvas, .blindspot-stage svg").first().waitFor({ state: "visible" });
    }
    if (id === "wiring") {
      const bounds = await page.locator(".drawing .retina").evaluateAll(els =>
        els.map(el => { const r = el.getBoundingClientRect(); return [r.left, r.right]; }));
      assert.equal(bounds.length, 2);
      assert(bounds.every(([left, right]) => left >= 0 && right <= viewport.width + .5));
    }
    await page.evaluate(() => { speaker.currentTime = speaker.duration - .11; });
    if (!anchor.startsWith("?")) continue;
    await page.waitForSelector('.classroom[data-state="waiting"]');
    assert(await page.locator(".after").isDisabled(), id);
    if (!bets) await checkPreview(page, lesson.number);
    if (!bets && lesson.number === 2) await switchBack(page, lang, "waiting", id);
    const bet = page.locator(`[data-bet="${anchor.slice(1)}"]`);
    assert.equal(await bet.locator(".bet-reveal").getAttribute("hidden"), "", id);
    await page.locator(bets++ % 2 ? ".drawing .bet-skip" : ".drawing .bet-opt").first().tap();
    assert.equal(await bet.locator(".bet-reveal").getAttribute("hidden"), null, id);
  }
  await page.waitForSelector('.classroom[data-state="done"]');
  if (lesson.number === 2) await switchBack(page, lang, "done", "ending");
  await checkDemos(page, script, times, lesson.demos);
  await page.locator(".classroom .read").tap();
  assert.equal(await page.locator(".classroom").count(), 0);
  assert(await page.locator(".episode").isVisible());
  assert.equal(await page.evaluate(() => localStorage.getItem("bio.bets.1")), '{"octopus":1}');
  assert.equal(bets, await page.locator(".bet").count());
  assert.deepEqual(errors, []);
  console.log(`${lesson.number} ${lang}: ${script.length} clips and ${bets} bets passed.`);
  await page.close();
}

async function switchBack(page, lang, state, id) {
  for (const to of [lang === "en" ? "zh" : "en", lang]) {
    await page.locator(".lecture-lang").tap();
    await page.waitForSelector(`html[lang^="${to}"] .classroom[data-state="${state}"][data-clip="${id}"]`);
    assert(await page.evaluate(() => speaker.paused));
  }
}

// A preview should identify a destination without crossing a closed question.
async function checkPreview(page, number) {
  const rail = page.locator(".rail-time");
  const preview = rail.locator(".seek-preview");
  const markers = await rail.locator("b").all();
  assert.equal(markers.length, await page.locator(".bet").count());
  let firstQuestion;
  for (const [i, marker] of markers.entries()) {
    const r = await marker.boundingBox();
    await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
    assert((await preview.innerText()).includes(`${i + 1} / ${markers.length}`));
    assert.match(await preview.locator("strong").innerText(), /[?？]$/);
    const box = await preview.boundingBox();
    assert(box.x >= 0 && box.x + box.width <= page.viewportSize().width);
    if (!i) firstQuestion = await preview.locator("strong").innerText();
    else assert((await preview.locator("small").innerText()).includes(firstQuestion));
  }
  await rail.locator("input").focus();
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowRight");
  assert.match(await preview.innerText(), number === 1 ? /红点|red dot/ : /小颗粒|speck/);
  await page.keyboard.press("Escape");
  assert(await preview.isHidden());
  assert.equal(await page.locator(".classroom").getAttribute("data-state"), "waiting");
}

// After checking the real recordings, drive the same player with a fixed
// playhead. Compare each trial to its own pixels, independent of the font or OS.
async function checkDemos(page, script, times, demos) {
  await page.evaluate(() => {
    Object.defineProperty(speaker, "currentTime", { writable: true, value: 0 });
    speaker.play = async () => {};
  });
  let elapsed = 0;
  const starts = new Map();
  for (const [id] of script) {
    starts.set(id, elapsed);
    elapsed += times[id][0];
  }
  const at = async (id, fraction) => {
    await page.evaluate(async seconds => {
      speaker.currentTime = seconds;
      speaker.dispatchEvent(new Event("timeupdate"));
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }, times[id][0] * fraction);
  };
  const canvas = page.locator(".drawing canvas");
  const fingerprint = () => canvas.evaluateAll(els => els.map(el => {
    const pixels = el.getContext("2d").getImageData(0, 0, el.width, el.height).data;
    let sum = 0;
    for (const byte of pixels) sum = Math.imul(sum, 31) + byte | 0;
    return sum;
  }));
  for (const id of demos) {
    await page.locator(".rail-time input").evaluate((el, start) => {
      speaker.currentTime = 0;
      el.value = String(start + .1);
      el.dispatchEvent(new Event("change"));
      speaker.dispatchEvent(new Event("loadedmetadata"));
    }, starts.get(id));
    await canvas.first().waitFor();
    const sim = page.locator(".drawing .sim");
    const error = sim.locator("input").first();
    await at(id, .03);
    if (id === "fade") {
      assert(await error.isVisible());
      assert.equal(await error.inputValue(), "0.01");
      await at(id, .14);
      const rate = Number(await error.inputValue());
      assert(rate > .01 && rate < .08);
      await at(id, .4);
      assert.equal(await error.inputValue(), "0.08");
    }
    if (id === "heal") {
      // Count the ochre tails at the lecturer's poke. Comparing a replay to
      // itself cannot detect a repeatable run in which the hole stays open.
      const tails = () => canvas.first().evaluate(el => {
        const u = (el.clientWidth - 20) / 64;
        const d = el.width / el.clientWidth;
        const r = Math.round(1.7 * u * d);
        const x = Math.round((10 + 41 * u) * d);
        const y = Math.round((el.clientHeight - 10 - 20 * u) * d);
        const pixels = el.getContext("2d").getImageData(x - r, y - r, 2 * r, 2 * r).data;
        let n = 0;
        for (let i = 0; i < pixels.length; i += 4) if (pixels[i] - pixels[i + 2] > 70) n++;
        return n / (4 * r * r);
      });
      await at(id, .29);
      assert(await tails() < .06, "a visible gap");
      for (const time of [.7, .85, .99]) {
        await at(id, time);
        assert(await tails() > .2, "the gap closes during the explanation");
      }
    }
    if (id === "outside") {
      await at(id, .2);
      const first = sim.locator(".segmented .on");
      assert.match(await first.textContent(), /外侧多|More outside/);
      await at(id, .45);
      assert.match(await first.textContent(), /内侧多|More inside/);
    }
    await at(id, .94);
    const end = await fingerprint();
    await at(id, .1);
    await at(id, .94);
    assert.deepEqual(await fingerprint(), end, "rewind " + id);
    await page.locator(".example").tap();
    assert.equal(await sim.getAttribute("inert"), null);
    if (id === "fade") {
      await error.focus();
      await page.keyboard.press("End");
      assert.equal(await error.inputValue(), "0.15");
    }
    await page.locator(".example").tap();
    await at(id, .94);
    assert.equal(await sim.getAttribute("inert"), "");
    assert.deepEqual(await fingerprint(), end, "return from exploration " + id);
  }
}
