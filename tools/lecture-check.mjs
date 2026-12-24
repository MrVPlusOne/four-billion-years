// Decode every recording and seek near its end so the browser fires ended.
// node tools/lecture-check.mjs [hosted course URL or ""] [episode numbers]
// Set VITE_BETA=0 to check the public site's storage and isolation from the preview.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const site = process.argv[2] || pathToFileURL(resolve("dist/index.html")).href;
const lessons = [
  { number: 1, key: "replicators", demos: ["speed", "valley", "focus", "fade", "longer", "small", "copies", "timing", "soup"] },
  { number: 2, key: "soup", demos: ["water", "circle", "protein", "scarce", "thick", "vessel", "routes", "heal", "weight", "shared", "outside"] },
  { number: 3, key: "battery", demos: ["oxygenmass", "fold", "gates", "pry", "bypass", "block", "poison", "challenge", "match", "heater", "isotope", "contrast", "onebeam", "otherbeam", "four", "crowd", "dark", "miss"] },
  { number: 4, key: "letters", demos: ["guess", "pieces", "light", "cycle", "insert", "neighbours", "equilibrium", "challenge", "fast", "slow", "before"] },
  { number: 5, key: "origami", demos: ["ruler", "turn", "pocket", "studs", "unwind", "rewind", "clash", "release", "gallery", "bias", "replay", "fresh", "stretch", "lower", "contrast", "stick", "race", "pick", "ends", "dilute", "counts", "mixture", "normal", "source", "hide", "seven", "swing"] },
  { number: 6, key: "switches", demos: ["menu", "back", "flip", "when", "delay", "edge", "restore", "compare", "inherited"] },
  { number: 7, key: "symbiosis", demos: ["charlesline", "alone", "consumer", "together", "near", "uptake", "off", "resume", "powertry", "twenty", "original", "overlap", "thirteen", "first", "spreadtry", "spread", "generation", "twentygen", "forty", "outcome", "fresh", "count", "need"] },
  { number: 8, key: "shuffle", demos: ["eight", "thousand", "coattrial", "sync", "pods", "crop", "exchange", "join", "again", "rescue", "pondtry", "lost", "fast", "key", "keytry", "past", "picklock", "running", "risktry", "raised", "norisk", "pegtry", "environment", "bend", "letter"] },
  { number: 9, key: "development", demos: ["control", "swap", "rod", "check", "turnup", "twice", "reliability", "rows", "change", "window", "shorter", "catchup", "stretch", "reach", "matched", "guess", "grow", "measure", "slice", "tiles", "seeds", "history", "freeze", "half", "repeat", "antennae", "legs", "lumbar", "ribs", "duck", "gremlin"] },
  { number: 10, key: "dimensions", demos: ["stretch", "rich", "mass", "burn", "estimate", "bypass", "lower", "test", "sprouts", "knobs", "delay", "double", "types", "second", "halve", "arearesult"] },
  { number: 11, key: "learning", demos: JSON.parse(readFileSync("src/content/lecture/learning.json", "utf8"))
    .filter(row => row[2].startsWith("@")).map(row => row[0]) },
  { number: 12, key: "traitors", demos: ["older", "retry", "broken", "lost", "meaning", "firstpair", "trygap", "gap", "equal", "fifth", "whale", "seventh", "family", "spikes", "join", "month", "six", "hazard", "rates", "back", "drag", "early", "blind"] },
  { number: 13, key: "tools", demos: JSON.parse(readFileSync("src/content/lecture/tools.json", "utf8"))
    .filter(row => row[2].startsWith("@")).map(row => row[0]) },
  { number: 14, key: "duet", demos: ["ribbon", "badges", "dent", "twice", "sketch", "joined", "twin", "spread", "outcome", "quick", "track", "second", "slow", "blank", "heat", "choose", "low", "replace", "ancestor", "cut", "borrow", "caller", "families", "beat", "rules", "average", "fixed", "kept", "ruler", "disc", "sun", "tenfold", "fuel"] },
];
// Each lesson's hand-overs: where the lecture stops for the listener, and
// where the lecturer's own run of that experiment reaches its result.
const turnsOf = key => {
  const file = `src/content/lecture/${key}-turns.json`;
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
};
const browser = await chromium.launch();
try {
  const only = process.argv.slice(3).map(Number);
  for (const lesson of lessons) {
    if (only.length && !only.includes(lesson.number)) continue;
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
  const handovers = turnsOf(lesson.key);
  const phone = lang === "zh";
  const viewport = phone ? { width: 390, height: 844 } : { width: 1280, height: 1053 };
  const page = await browser.newPage({ viewport, isMobile: phone, hasTouch: true, reducedMotion: "reduce" });
  const errors = [];
  page.setDefaultTimeout(12000);
  page.on("pageerror", e => {
    if (!e.message.includes("ResizeObserver loop")) errors.push(e.name);
  });
  page.on("console", m => { if (m.type() === "error") errors.push(m.type()); });
  await page.addInitScript(({ lang, preview }) => {
    window.courseKey = preview ? "bio.beta." : "bio.";
    window.otherKey = preview ? "bio." : "bio.beta.";
    const Audio = window.Audio;
    // Record each silence between acts: what the room shows and how long it lasts.
    window.rests = [];
    window.loads = [];
    window.Audio = class extends Audio {
      constructor() {
        super();
        window.speaker = this;
        this.addEventListener("loadeddata", () => loads.push(document.querySelector(".classroom").dataset.clip));
        this.addEventListener("playing", () => {
          const rest = rests[rests.length - 1];
          if (rest && !rest.waited) rest.waited = performance.now() - rest.at;
        });
      }
    };
    new MutationObserver(records => {
      const room = records.map(r => r.target).find(el => el.matches('.classroom[data-scene="act"]'));
      if (!room || rests[rests.length - 1]?.clip === room.dataset.clip) return;
      rests.push({
        clip: room.dataset.clip, at: performance.now(), state: room.dataset.state, speaking: !speaker.paused,
        act: room.querySelector(".scene-label").textContent, name: room.querySelector(".scene h2").textContent,
        line: room.querySelector(".spoken").textContent, tried: room.querySelector(".example").hidden,
      });
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-scene"] });
    localStorage.setItem(courseKey + "lang", lang);
    localStorage.setItem(otherKey + "bets.1", '{"octopus":1}');
  }, { lang, preview: process.env.VITE_BETA !== "0" });
  await page.goto(site + (lang === "en" && !site.startsWith("file:") ? "en/" : "") + "#/ep/" + lesson.number);
  await page.waitForSelector(".classroom .listen");
  assert.equal(await page.evaluate(() => document.documentElement.lang.slice(0, 2)), lang);
  assert.equal(await page.evaluate(() => speaker.getAttribute("src")), null);
  if (lesson.number === 1) await checkEpisodeMenu(page, lang);
  if (lesson.number === 2) {
    await page.evaluate(en => {
      localStorage.setItem(courseKey + "lecture.soup" + (en ? ".en" : ""), JSON.stringify({ id: "speck", seconds: 3 }));
    }, lang === "en");
    await page.reload();
    await page.waitForSelector('.classroom[data-clip="speck"][data-state="idle"]');
    await switchBack(page, lang, "idle", "speck");
    assert(await page.locator(".restart").isVisible());
  }
  await page.locator(".speed").selectOption("1.3");
  await page.locator(".captions").tap();
  await page.locator(lesson.number === 2 ? ".restart" : ".listen").tap();
  let bets = 0, turns = 0;
  let nerve, nerveClips = 0;
  for (const [id, anchor, text, picture = anchor] of script) {
    await page.waitForFunction(id => document.querySelector(".classroom").dataset.clip === id
      && !speaker.paused && speaker.readyState >= 2 && speaker.currentTime > 0, id);
    const info = await page.evaluate(() => ({
      seconds: speaker.duration, speed: speaker.playbackRate, pitch: speaker.preservesPitch,
      embedded: speaker.currentSrc.startsWith("data:audio/"),
      title: document.querySelector(".scene h2").textContent, line: document.querySelector(".spoken").textContent,
    }));
    if (site.startsWith("file:")) assert(info.embedded, `Missing embedded audio for ${id}`);
    assert(Math.abs(times[id][0] - info.seconds) < .15, id);
    assert(Math.abs(info.speed - 1.3) < .001 && info.pitch, id);
    assert(info.title && info.line && text.includes(info.line), id);
    assert(await page.locator(".episode").isHidden(), id);
    // Some spoken transitions open on a plate before borrowing a live figure.
    if ((lesson.number === 7 && id === "pool")
        || (lesson.number === 10 && ["river", "area", "skin", "rabbit"].includes(id))
        || (lesson.number === 12 && ["guest", "saved", "rack"].includes(id))
        || (lesson.number === 14 && id === "birds")) {
      assert(await page.locator(".drawing .sketch").isVisible(), id);
    } else if (picture.startsWith("@")) {
      const [name, mode] = picture.slice(1).split(":")[0].split(".");
      const figure = page.locator(`.drawing [data-sim="${name}"]`);
      if (mode) assert.equal(await figure.getAttribute("data-mode"), mode);
      const surface = {
        blindspot: ".blindspot-stage svg", "clause-five": "textarea", strand: ".cmap svg",
      }[name] ?? "canvas";
      await figure.locator(surface + ":visible").first().waitFor();
    }
    if (lesson.number === 11) {
      const canvas = page.locator('.drawing [data-sim="impulse"] canvas');
      if (id === "midfibre") assert.equal(await canvas.count(), 0);
      if (id === "flat") nerve = await canvas.elementHandle();
      if (nerve) {
        assert(await canvas.evaluate((el, original) => el === original, nerve), id);
        nerveClips++;
        if (id === "reset") nerve = null;
      }
    }
    if (lesson.number === 1 && id === "wiring") {
      const bounds = await page.locator(".drawing .retina").evaluateAll(els =>
        els.map(el => { const r = el.getBoundingClientRect(); return [r.left, r.right]; }));
      assert.equal(bounds.length, 2);
      assert(bounds.every(([left, right]) => left >= 0 && right <= viewport.width + .5));
    }
    if (lesson.number === 14 && id === "parts") {
      // Keep the synapse in view until the lecturer asks about its proteins.
      const question = times[id][5][0];
      assert(await page.locator(".observation .choices").isVisible());
      assert.equal(await page.locator(".drawing .bet-opt").count(), 0);
      await page.evaluate(at => { speaker.currentTime = at - .6; }, question);
      await page.locator(".drawing .bet-opt").first().waitFor();
      const shown = await page.evaluate(() => speaker.currentTime);
      assert(shown >= question && shown < question + 1, id);
    }
    const turn = handovers[id];
    // A hand-over can come in the silence after an invitation inside the clip.
    const cut = turn?.at?.[lang === "en" ? 1 : 0];
    const toEnd = () => page.evaluate(() => { speaker.currentTime = speaker.duration - .11; });
    if (cut) await page.evaluate(at => { speaker.currentTime = at - .5; }, cut);
    else await toEnd();
    if (turn) {
      // The lecture waits, names the task and leaves the figure and timeline usable.
      const stopped = `.classroom[data-state="turn"][data-clip="${id}"]`;
      await page.waitForSelector(stopped);
      if (!turns++) {
        await switchBack(page, lang, "turn", id);
        await page.waitForSelector(stopped);
      }
      assert(await page.evaluate(() => speaker.paused), id);
      assert((await page.locator(".turn p").innerText()).length > 8, id);
      const own = picture.startsWith("@blindspot");
      assert.equal(await page.locator(".classroom.exploring").count(), own ? 0 : 1, id);
      if (!own) assert(await page.locator(".drawing .sim").evaluate(el => !el.hasAttribute("inert") && el.dataset.lectureStep === undefined), id);
      assert(await page.locator(".rail-time").isVisible() && await page.locator(".listen").isHidden(), id);
      assert(await page.locator(".turn .stops input").isChecked(), id);
      assert.equal(await page.locator(".skip").isVisible(), !!turn.result, id);
      await page.locator(".observation .teacher").tap();
      if (cut) {
        // The same recording carries on from the stop and does not stop again.
        await page.waitForFunction(at => !speaker.paused && speaker.currentTime > at - .2, cut);
        assert.equal(await page.locator(".classroom").getAttribute("data-clip"), id);
        await toEnd();
      }
      continue;
    }
    if (!anchor.startsWith("?")) continue;
    await page.waitForSelector('.classroom[data-state="waiting"]');
    assert.equal(await page.locator(".scene-label").innerText(), phone ? "轮到你选" : "Your turn to choose");
    assert(await page.locator(".after").isEnabled(), id);
    if (!bets && lesson.number === 1 && !phone) {
      await dismissOver(page, page.locator(".drawing .bet-opt").first(), "waiting");
      assert.equal(await page.locator(".bet.revealed").count(), 0);
    }
    if (!bets) await checkPreview(page, lesson.number);
    if (!bets && lesson.number === 2) await switchBack(page, lang, "waiting", id);
    const bet = page.locator(`[data-bet="${anchor.slice(1)}"]`);
    assert.equal(await bet.locator(".bet-reveal").getAttribute("hidden"), "", id);
    const parts = lesson.number === 14 && id === "parts";
    const skip = bets++ % 2 === 1 && !parts;
    const option = parts ? page.locator(`.drawing .bet-opt[data-i="${phone ? 0 : 1}"]`)
      : page.locator(skip ? ".drawing .bet-skip" : ".drawing .bet-opt").first();
    const choice = await option.getAttribute("data-i");
    await option.tap();
    assert.equal(await bet.locator(".bet-reveal").getAttribute("hidden"), null, id);
    if (skip) {
      assert.equal(await page.locator(".classroom").getAttribute("data-verdict"), null, id);
    } else {
      assert(await page.locator('.classroom[data-state="feedback"] .chosen').isVisible(), id);
      assert.equal(await bet.locator(".picked").getAttribute("data-i"), choice, id);
      assert(await page.evaluate(() => speaker.paused), id);
      if (parts) {
        assert.equal(await page.locator(".classroom").getAttribute("data-verdict"), phone ? "right" : "wrong");
        await page.waitForTimeout(700);
        assert(await page.locator('.classroom[data-state="feedback"] .chosen').isVisible());
      }
    }
  }
  await page.waitForSelector('.classroom[data-state="done"]');
  if (lesson.number === 2) await switchBack(page, lang, "done", "ending");
  if (lesson.number === 11) assert.equal(nerveClips, 14);
  assert.equal(turns, Object.keys(handovers).length);
  // Every act after the first opens with its name, in silence, for 2.5 s at normal speed.
  const rests = await page.evaluate(() => rests);
  assert.equal(rests.length, await page.locator(".act").count() - 1);
  for (const rest of rests) {
    assert(rest.act && rest.name && !rest.line && rest.tried && rest.state === "playing" && !rest.speaking, rest.clip);
    assert(rest.waited > 2500 / 1.3 - 150 && rest.waited < 2500 / 1.3 + 1500, `${rest.clip} waited ${rest.waited}`);
  }
  if (turns) await checkTurns(page, script, times, handovers, lang);
  await checkNavigation(page, script, times);
  await checkDemos(page, script, times, lesson, lang);
  await page.locator(".classroom .read").tap();
  assert.equal(await page.locator(".classroom").count(), 0);
  assert(await page.locator(".episode").isVisible());
  assert.equal(await page.evaluate(() => localStorage.getItem(otherKey + "bets.1")), '{"octopus":1}');
  assert.equal(bets, await page.locator(".bet").count());
  await checkJump(page, script, times, lesson, lang);
  assert.deepEqual(errors, []);
  console.log(`${lesson.number} ${lang}: ${script.length} clips and ${bets} bets passed.`);
  await page.close();
}

// Enter a different episode without choosing a mode, then switch back while
// the second episode is playing. Neither transition should visit the home page.
async function checkEpisodeMenu(page, lang) {
  // Moving a figure into the lecture can scroll the article behind it.
  // A returning reader's bookmark must survive the delayed scroll save.
  const bookmark = JSON.stringify({ key: "bet:spiegelman:1", frac: 0 });
  await page.evaluate(saved => {
    localStorage.setItem(courseKey + "place.1", saved);
    window.scrollTo(0, 500);
  }, bookmark);
  await page.waitForTimeout(550);
  assert.equal(await page.evaluate(() => localStorage.getItem(courseKey + "place.1")), bookmark);
  // Quick read must restore the landmark even if layout shifted behind the choice.
  await page.locator(".lecture-choice .read").tap();
  await page.waitForFunction(() =>
    Math.abs(document.querySelector("[data-bet=spiegelman]").getBoundingClientRect().top - innerHeight * .4) < 2);
  await page.evaluate(() => localStorage.removeItem(courseKey + "lecture.mode"));
  await page.reload();
  await page.locator('.classroom[data-episode="1"] .lecture-choice .listen').waitFor();
  const menu = page.locator("#episodes");
  const open = async number => {
    const button = page.locator(".classroom > header").getByRole("button", {
      name: lang === "zh" ? "课程目录" : "Episodes", exact: true,
    });
    await button.tap();
    await menu.waitFor({ state: "visible" });
    assert.equal(await menu.locator("[aria-current]").getAttribute("href"), "#/ep/" + number);
  };
  await open(1);
  assert.equal(await page.evaluate(() => speaker.getAttribute("src")), null);
  await menu.locator('a[href="#/ep/2"]').tap();
  await page.locator('.classroom[data-episode="2"] .lecture-choice .listen').tap();
  await page.waitForFunction(() => !speaker.paused && speaker.currentTime > 0);
  await open(2);
  assert(await page.evaluate(() => speaker.paused));
  await page.keyboard.press("Escape");
  await menu.waitFor({ state: "hidden" });
  assert(await page.locator('.classroom[data-state="paused"]').isVisible());
  if (lang === "en") await dismissOver(page, page.locator(".classroom .listen"), "paused");
  await open(2);
  await menu.locator('a[href="#/ep/1"]').tap();
  await page.locator('.classroom[data-episode="1"] .lecture-choice .listen').waitFor();
  assert.equal(await menu.count(), 1);
}

// A desktop drawer leaves the controls visible on the left. Dismissing it
// must not also continue the lecture or answer a question.
async function dismissOver(page, control, state) {
  const menu = page.locator("#episodes");
  for (const pointer of ["mouse", "touch"]) {
    await page.locator(".classroom .contents").click();
    await menu.waitFor({ state: "visible" });
    const box = await control.boundingBox();
    const x = box.x + box.width / 4, y = box.y + box.height / 2;
    assert(x < (await menu.boundingBox()).x);
    if (pointer === "touch") await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
    await menu.waitFor({ state: "hidden" });
    assert.equal(await page.locator(".classroom").getAttribute("data-state"), state);
    assert(await page.evaluate(() => speaker.paused));
  }
}

async function switchBack(page, lang, state, id) {
  for (const to of [lang === "en" ? "zh" : "en", lang]) {
    await page.locator(".lecture-lang").tap();
    await page.waitForSelector(`html[lang^="${to}"] .classroom[data-state="${state}"][data-clip="${id}"]`);
    assert(await page.evaluate(() => speaker.paused));
  }
}

// Leave each hand-over by its shortcut, landing past the lecturer's own run.
// Then clear the choice to stop. The lecturer carries straight on.
async function checkTurns(page, script, times, handovers, lang) {
  const index = id => script.findIndex(row => row[0] === id);
  const playing = id => page.waitForFunction(id => document.querySelector(".classroom").dataset.clip === id
    && !speaker.paused && speaker.readyState >= 2 && !speaker.seeking && speaker.currentTime > 0, id);
  const cut = id => handovers[id].at?.[lang === "en" ? 1 : 0];
  // Play up to the stop: the end of the clip, or the marked silence inside it.
  const finish = async id => {
    const start = script.slice(0, index(id)).reduce((sum, [id]) => sum + times[id][0], 0);
    await page.locator(".rail-time input").evaluate((el, at) => {
      el.value = String(at);
      el.dispatchEvent(new Event("change"));
    }, start + (cut(id) ? Math.max(.1, cut(id) - 1) : times[id][0] - .2));
  };
  const stopped = id => page.waitForSelector(`.classroom[data-state="turn"][data-clip="${id}"]`);
  for (const [id, turn] of Object.entries(handovers)) {
    if (!turn.result) continue;
    await finish(id);
    await stopped(id);
    await page.locator(".skip").tap();
    await playing(turn.result[0]);
    assert(await page.locator(".skip").isHidden(), id);
  }
  const id = Object.keys(handovers).find(id => !cut(id));
  if (id) {
    const next = script[index(id) + 1][0];
    await finish(id);
    await stopped(id);
    await page.locator(".turn .stops input").uncheck();
    assert.equal(await page.locator(".classroom").getAttribute("data-state"), "turn");
    await page.locator(".observation .teacher").tap();
    await playing(next);
    await finish(id);
    await playing(next);
  }
  await page.locator(".listen").tap();
  await page.evaluate(() => localStorage.removeItem(courseKey + "lecture.turns"));
}

// Next never waits for a bet. The act buttons and the act list show an act's
// name before it starts, and a run of quick taps loads one recording.
async function checkNavigation(page, script, times) {
  const ids = script.map(row => row[0]);
  const playing = id => page.waitForFunction(id => document.querySelector(".classroom").dataset.clip === id
    && !speaker.paused && speaker.readyState >= 2 && !speaker.seeking && speaker.currentTime > 0, id);
  const seek = async (id, fraction = .3) => {
    const start = ids.slice(0, ids.indexOf(id)).reduce((sum, id) => sum + times[id][0], 0);
    await page.locator(".rail-time input").evaluate((el, at) => {
      el.value = String(at);
      el.dispatchEvent(new Event("change"));
    }, start + times[id][0] * fraction);
    await playing(id);
  };
  const shown = () => page.evaluate(() => {
    const room = document.querySelector(".classroom");
    return { clip: room.dataset.clip, act: room.querySelector(".scene-label").textContent, loads };
  });
  const names = await page.locator(".act h2 .act-label").allTextContents();
  const question = script.find(([, anchor]) => anchor.startsWith("?"))[0];
  await seek(question);
  await page.locator(".after").tap();
  await playing(ids[ids.indexOf(question) + 1]);

  await seek(ids[0]);
  assert(await page.locator(".act-back").isDisabled());
  await page.locator(".act-on").tap();
  await page.waitForSelector('.classroom[data-scene="act"]');
  const second = await shown();
  assert.equal(second.act, names[1]);
  await playing(second.clip);
  // Inside an act, the first press returns to its start.
  await seek(ids[ids.indexOf(second.clip) + 1]);
  await page.locator(".act-back").tap();
  await playing(second.clip);
  await page.evaluate(() => { loads.length = 0; });
  for (let i = 0; i < 3; i++) await page.locator(".act-on").tap();
  await page.waitForFunction(() => !speaker.paused && speaker.currentTime > 0 && document.querySelector(".classroom").dataset.scene !== "act");
  const fifth = await shown();
  assert.equal(fifth.act, names[4]);
  assert.deepEqual(fifth.loads, [fifth.clip]);
  await page.evaluate(() => { loads.length = 0; });
  for (let i = 0; i < 4; i++) await page.locator(".after").tap();
  const reached = ids[ids.indexOf(fifth.clip) + 4];
  await playing(reached);
  assert.deepEqual((await shown()).loads, [reached]);

  const list = page.locator(".classroom > .rail");
  assert.equal(await list.isVisible(), page.viewportSize().width >= 1060);
  if (await list.isVisible()) {
    assert.deepEqual(await list.locator("span").allTextContents(), names);
    assert.equal(await list.locator("[aria-current] span").textContent(), fifth.act);
    await list.locator("a").last().click();
    await page.waitForSelector('.classroom[data-scene="act"]');
    assert.equal((await shown()).act, names[names.length - 1]);
    assert.equal(await list.locator("[aria-current] span").textContent(), names[names.length - 1]);
    await page.waitForFunction(() => !speaker.paused && speaker.currentTime > 0);
    assert(await page.locator(".act-on").isDisabled());
  }
  await page.locator(".listen").tap();
}

// A preview should identify a destination without crossing a closed question.
async function checkPreview(page, number) {
  const rail = page.locator(".rail-time");
  const preview = rail.locator(".seek-preview");
  const markers = await rail.locator("b:not(.hands)").all();
  assert.equal(markers.length, await page.locator(".bet").count());
  assert.equal(await rail.locator("b.hands").count(), Object.keys(turnsOf(lessons.find(lesson => lesson.number === number).key)).length);
  const note = preview.locator("small");
  await page.mouse.move(2, 2);
  for (const [i, marker] of markers.entries()) {
    const r = await marker.boundingBox();
    await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
    assert((await preview.innerText()).includes(`${i + 1} / ${markers.length}`));
    assert.match(await preview.locator("strong").innerText(), /[?？]$/);
    const box = await preview.boundingBox();
    assert(box.x >= 0 && box.x + box.width <= page.viewportSize().width);
    if (!i) assert(await note.isHidden());
    else assert((await note.innerText()).includes(String(i)));
  }
  await rail.locator("input").focus();
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowRight");
  const nextTopic = { 1: /红点|red dot/, 2: /小颗粒|speck/, 3: /脂肪|fat/, 4: /点亮|flash/, 5: /拆开以后|Unfold it/, 6: /肠细胞|gut cell/, 7: /姐妹|sisters/, 8: /一代接一代|Daughters of daughters/, 9: /两颗小珠子|Two tiny beads/, 10: /后腿|hind leg/, 11: /兰德施泰纳|Landsteiner/, 12: /塔斯马尼亚|Tasmania/, 13: /定稿|Two dates/, 14: /科雷马河|Kolyma/ };
  assert.match(await preview.locator("strong").innerText(), nextTopic[number]);
  await page.keyboard.press("Escape");
  assert(await preview.isHidden());
  assert.equal(await page.locator(".classroom").getAttribute("data-state"), "waiting");
  assert.equal(await page.locator(".bet.revealed").count(), 0);
}

// Use the actual rail from an unanswered question. A seek must carry the
// offset into the requested clip, even when its figure needs an earlier bet.
async function checkJump(page, script, times, lesson, lang) {
  const questions = script.filter(([, anchor]) => anchor.startsWith("?"));
  await page.evaluate(({ number, key, lang }) => {
    localStorage.removeItem(courseKey + "bets." + number);
    localStorage.removeItem(courseKey + "skipped." + number);
    localStorage.removeItem(courseKey + "lecture." + key + (lang === "en" ? ".en" : ""));
    localStorage.removeItem(courseKey + "lecture.mode");
  }, { number: lesson.number, key: lesson.key, lang });
  await page.reload();
  await page.locator(".listen").tap();
  const rail = page.locator(".rail-time");
  const first = rail.locator("b:not(.hands)").first();
  await first.click();
  const playing = id => page.waitForFunction(id => document.querySelector(".classroom").dataset.clip === id
    && !speaker.paused && speaker.readyState >= 2 && !speaker.seeking && speaker.currentTime > 0, id);
  await playing(questions[0][0]);
  const duration = rows => rows.reduce((sum, [id]) => sum + times[id][0], 0);
  const nearEnd = id => rail.locator("input").evaluate((input, at) => {
    input.value = String(at);
    input.dispatchEvent(new Event("change"));
  }, duration(script.slice(0, script.findIndex(row => row[0] === id) + 1)) - .2);
  await nearEnd(questions[0][0]);
  await page.waitForSelector('.classroom[data-state="waiting"]');
  assert.equal(await page.locator(".bet.revealed").count(), 0);
  const target = { 1: "corn", 2: "layers", 3: "match", 4: "challenge", 5: "counts", 6: "restore", 7: "spreadtry", 8: "rescue", 9: "window", 10: "knobs", 11: "again", 12: "trygap", 13: "mean", 14: "average" }[lesson.number];
  const index = script.findIndex(([id]) => id === target);
  const earlier = script.slice(0, index);
  const skipped = earlier.filter(([, a]) => a.startsWith("?")).map(([, a]) => a.slice(1));
  const offset = times[target][0] / 2;
  const r = await rail.boundingBox();
  const x = r.x + r.width * (duration(earlier) + offset) / duration(script);
  const y = r.y + r.height / 2;
  await page.mouse.move(x, y);
  assert((await rail.locator(".seek-preview small").innerText()).includes(String(skipped.length)));
  assert.equal(await page.locator(".bet.revealed").count(), 0);
  if (lang === "zh") await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
  await playing(target);
  const actual = await page.evaluate(() => speaker.currentTime);
  assert(Math.abs(actual - offset) < duration(script) / r.width + 1, target);
  assert.deepEqual(await page.evaluate(n => JSON.parse(localStorage.getItem(courseKey + "skipped." + n)), lesson.number), skipped);
  assert.equal(await page.locator(".bet.revealed").count(), skipped.length);
  assert.equal(await page.locator(".bet-opt.picked").count(), 0);
  if (lesson.number !== 1) await page.locator(".drawing canvas:visible").first().waitFor();
  await first.click();
  await playing(questions[0][0]);
  const early = page.locator(".observation .choices");
  if (await early.isVisible()) await early.tap();
  assert.equal(await page.locator(".scene-label").innerText(), lang === "zh" ? "正在讲解" : "Asking the question");
  assert.equal(await page.locator(".drawing .chosen").count(), 0);
  await page.locator(".drawing .bet-opt").first().tap();
  assert.equal(await page.locator(".classroom").getAttribute("data-state"), "feedback");
  assert.equal(await page.locator(".bet-opt.picked").count(), 1);
  await rail.locator("input").focus();
  await page.keyboard.press("End");
  assert.equal(await page.locator(".bet.revealed").count(), skipped.length);
  await page.keyboard.press("Enter");
  await playing(script[script.length - 1][0]);
  assert.equal(await page.locator(".bet.revealed").count(), questions.length);
  assert.equal(await page.locator(".bet-opt.picked").count(), 1);
  if (lesson.number === 11) {
    // At 35:09.9 the Mandarin MP3 used to raise a decode error on a fresh seek.
    await nearEnd("blocked");
    await playing("repair");
  }
}

// A locator click would scroll a hidden target into view. Tap its actual
// screen position, then check for clipping at both ends of the result plot.
async function checkInvitation(page, count, selector = count === 1 ? ".experiment-controls input" : ".experiment-controls button", pick = 0) {
  const saved = page.viewportSize();
  const measure = () => page.locator(".drawing .sim").evaluate(async (sim, { selector, pick }) => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const controls = [...sim.querySelectorAll(selector)].filter(el => el.offsetHeight);
    const board = document.querySelector(".blackboard").getBoundingClientRect();
    const bar = document.querySelector(".classroom footer").getBoundingClientRect();
    const language = document.querySelector(".lecture-lang span:last-child").getBoundingClientRect();
    const read = document.querySelector(".classroom header .read").getBoundingClientRect();
    const visible = el => {
      const r = el.getBoundingClientRect();
      return r.top >= board.top && r.bottom <= Math.min(board.bottom, bar.top) && r.left >= 0 && r.right <= innerWidth
        && [2, r.height / 2, r.height - 2].every(y => el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + y)));
    };
    const results = [...sim.querySelectorAll(".sim-canvas, .experiment-result, .measurements")].filter(el => el.offsetHeight);
    const target = controls[pick];
    const r = target?.getBoundingClientRect();
    return {
      header: language.right <= read.left,
      controls: controls.every(visible) ? controls.length : 0,
      plot: results.length > 0 && results.every(visible),
      point: r && !target.disabled && [r.x + r.width * (target.type === "range" ? .9 : .5), r.y + r.height / 2],
    };
  }, { selector, pick });
  for (const [width, height] of [[390, 844], [390, 664], [375, 667], [320, 568], [1280, 800]]) {
    await page.setViewportSize({ width, height });
    await page.locator(".example").tap();
    const before = await measure();
    const id = await page.locator(".classroom").getAttribute("data-clip");
    const where = `${id} at ${width} × ${height}`;
    assert(before.header && before.controls === count && before.point, "controls " + where);
    assert(before.plot, "initial plot " + where);
    if (id === "pick") {
      // The grid has six or eight columns. The final cell is lower right in both.
      const canvas = page.locator(".drawing canvas:visible");
      const box = await canvas.boundingBox();
      await page.touchscreen.tap(box.x + box.width * .94, box.y + box.height * .96);
      assert.match(await canvas.getAttribute("aria-label"), /第 48 颗|Cell 48/);
    } else if (id === "picklock") {
      // The second lock is at (155, 103) on the 340 × 350 board.
      const canvas = page.locator(".drawing canvas:visible");
      const box = await canvas.boundingBox();
      await page.touchscreen.tap(box.x + box.width * 155 / 340, box.y + box.height * 103 / 350);
      assert.match(await canvas.getAttribute("aria-label"), /左圆右尖|Round, point/);
    } else {
      await page.touchscreen.tap(...before.point);
    }
    const after = await measure();
    assert(after.plot && after.controls === count, "result and controls " + where);
    await page.locator(".example").tap();
  }
  await page.setViewportSize(saved);
}

// After checking the real recordings, drive the same player with a fixed
// playhead. Compare each trial to its own pixels, independent of the font or OS.
async function checkDemos(page, script, times, lesson, lang) {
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
  const canvas = page.locator(".drawing canvas:visible");
  const fingerprint = () => canvas.evaluateAll(els => els.map(el => {
    const pixels = el.getContext("2d").getImageData(0, 0, el.width, el.height).data;
    let sum = 0;
    for (const byte of pixels) sum = Math.imul(sum, 31) + byte | 0;
    return sum;
  }));
  const select = async id => {
    await page.locator(".rail-time input").evaluate((el, start) => {
      speaker.currentTime = 0;
      el.value = String(start + .1);
      el.dispatchEvent(new Event("change"));
      speaker.dispatchEvent(new Event("loadedmetadata"));
    }, starts.get(id));
  };
  if (lesson.number === 8) {
    await select("self");
    const room = page.locator(".classroom");
    for (const [fraction, focus] of [[.31, "self"], [.4, "self"], [.5, "same"], [.4, "self"]]) {
      await at("self", fraction);
      assert.equal(await room.getAttribute("data-focus"), focus);
    }
  }
  if (lesson.number === 9 && lang === "zh") {
    // Keep the animal's name out of both the board and captions until the spoken answer.
    await select("patch");
    for (const [fraction, revealed] of [[.5, false], [.575, true], [.5, false]]) {
      await at("patch", fraction);
      for (const selector of [".scene h2", ".spoken"]) {
        assert.equal((await page.locator(selector).textContent()).includes("蝾螈"), revealed);
      }
    }
  }
  if (lesson.number === 12) {
    await select("safeguards");
    const room = page.locator(".classroom");
    await at("safeguards", .5);
    assert.equal(await room.getAttribute("data-focus"), "safeguards");
    await at("safeguards", .9);
    assert.equal(await room.getAttribute("data-focus"), "together");
  }
  if (lesson.number === 14) {
    // Keep each picture with the claim it illustrates, including on a backward seek.
    const room = page.locator(".classroom");
    for (const [id, beats] of [
      ["leak", [[.42, "leaking"], [.6, "still"], [.9, "pump"]]],
      ["double", [[.3, "original"], [.82, "copies"], [.95, "double"], [.82, "copies"]]],
      ["rulebook", [[.1, "rulebook"], [.3, "keycopy"], [.6, "keystep"], [.9, "keyback"], [.3, "keycopy"]]],
      ["bead", [[.5, "motor"], [.9, "ship"]]],
    ]) {
      await select(id);
      for (const [fraction, focus] of beats) {
        await at(id, fraction);
        assert.equal(await room.getAttribute("data-focus"), focus, id);
      }
    }
    await select("heat");
    await at("heat", .52);
    assert(await page.locator('.drawing [data-sim="demon"] canvas:visible').first().isVisible());
    await select("dot");
    const marks = page.locator(".drawing .blindspot-marks");
    await marks.waitFor();
    await at("dot", .2);
    assert(await marks.locator(".spot").isVisible());
    await at("dot", .6);
    assert(await marks.locator(".spot").isHidden());
    await page.locator(".example").tap();
    assert(await marks.locator(".white").isVisible());
    await page.locator(".example").tap();
    await select("fifth");
    const line = page.locator(".drawing textarea");
    await line.waitFor();
    await page.locator(".example").tap();
    await line.fill("Five");
    assert.match(await page.locator(".drawing [role=status]").innerText(), /保存在这个浏览器|saved in this browser/);
    await page.locator(".example").tap();
    await select("ending");
    const map = page.locator(".drawing .cmap svg:visible");
    await map.first().waitFor();
    assert(await page.locator(".example").isHidden());
    await at("ending", .96);
    const final = await map.locator("[data-n].lit").count();
    assert(final > 1);
    await at("ending", .1);
    assert(await map.locator("[data-n].lit").count() < final);
    await select("fifth");
    await line.waitFor();
    assert.equal(await line.inputValue(), "Five");
  }
  for (const id of lesson.demos) {
    await select(id);
    await canvas.first().waitFor();
    const sim = page.locator(".drawing .sim");
    // The membrane demo yields to a drawing of the three-layer case.
    const finalFrame = lesson.number === 7 && id === "count" ? .64 : .94;
    const error = sim.locator("input").first();
    await at(id, .03);
    if (lesson.number === 1 && id === "valley") {
      // Seeking straight to the invitation must retain both the generation
      // and the population reached by the two changes of stride.
      const [large, wild] = lang === "en" ? [.685, .787] : [.639, .724];
      for (const [fraction, tick] of [[large + .001, 85], [wild + .001, 97], [.999, 150]]) {
        await at(id, fraction);
        assert.equal(await sim.getAttribute("data-lecture-tick"), String(tick));
      }
      const result = await sim.locator(".readout").textContent();
      assert.match(result, /150.*15.*45/);
      await select("jumptry");
      await at("jumptry", .5);
      assert.equal(await sim.locator(".readout").textContent(), result);
      await select(id);
    }
    if (lesson.number === 1 && id === "fade") {
      assert(await error.isVisible());
      assert.equal(await error.inputValue(), "0.01");
      await at(id, .14);
      const rate = Number(await error.inputValue());
      assert(rate > .01 && rate < .08);
      await at(id, .4);
      assert.equal(await error.inputValue(), "0.08");
      await checkInvitation(page, 2, ".slider input");
    }
    if (lesson.number === 1 && id === "timing") {
      await at(id, .12);
      await checkInvitation(page, 1, ".slider input");
    }
    if (lesson.number === 2 && ["thick", "vessel", "outside"].includes(id)) {
      const [atPrompt, selector] = {
        thick: [.12, ".slider input"], vessel: [.85, '[data-action="middle"]'], outside: [.73, '[data-action="fresh"]'],
      }[id];
      await at(id, atPrompt);
      await checkInvitation(page, 1, selector);
    }
    if (lesson.number === 2 && id === "heal") {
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
    if (lesson.number === 2 && id === "outside") {
      await at(id, .2);
      const first = sim.locator(".segmented .on");
      assert.match(await first.textContent(), /外侧多|More outside/);
      await at(id, .45);
      assert.match(await first.textContent(), /内侧多|More inside/);
    }
    if (lesson.number === 3) {
      if (id === "isotope") {
        assert.equal(await sim.locator(".segmented .on").count(), 0);
        await at(id, .65);
        assert.match(await sim.locator(".segmented .on").textContent(), /水|water/);
      }
      if (["poison", "challenge", "onebeam"].includes(id)) {
        await at(id, id === "onebeam" ? .04 : id === "challenge" ? .4 : .47);
        await checkInvitation(page, id === "challenge" ? 1 : 3, undefined, id === "poison" ? 1 : 0);
      }
      if (id === "block") {
        await at(id, .45);
        assert.match(await canvas.first().getAttribute("aria-label"), / 0%.* [1-9]\d*%/);
      }
      if (id === "match") {
        await at(id, .36);
        assert.equal(await error.inputValue(), "6");
        assert.match(await canvas.first().getAttribute("aria-label"), / 100%.* 0%/);
      }
      if (id === "otherbeam") {
        await at(id, .58);
        assert.match(await canvas.first().getAttribute("aria-label"), / 0 (颗|held)/);
      }
      if (id === "contrast") {
        await at(id, .31);
        assert.match(await sim.locator(".segmented .on").textContent(), /二氧化碳|CO₂/);
      }
    }
    if (lesson.number === 4) {
      if (id === "pieces") {
        // One intact old strand would contradict the alternative being
        // discussed. Show the patchwork before revealing its fraction.
        await at(id, .35);
        assert(await page.locator('[data-focus="mixed"] .drawing .sketch').isVisible());
        const mixed = await fingerprint();
        await at(id, .65);
        assert(await page.locator('[data-focus="half"] .drawing .sketch').isVisible());
        assert.notDeepEqual(await fingerprint(), mixed);
        await at(id, .9);
        assert(await sim.locator('[data-action="advance"]').isVisible());
      }
      if (id === "cycle") {
        await at(id, .55);
        assert(await sim.locator(".segmented").isHidden());
      }
      // Invitation times, number of controls and the one to operate.
      const invitation = {
        guess: [.697, .609, 5, 3], light: [.473, .595, 4, 0], insert: [.315, .24, 2, 1],
        neighbours: [.56, .568, 3, 1], challenge: [.391, .463, 1, 0], before: [.621, .626, 2, 1],
      }[id];
      if (invitation) {
        await at(id, invitation[lang === "en" ? 1 : 0] + .015);
        const selector = id === "light" ? ".experiment-controls button:not(.btn-restart)" : undefined;
        await checkInvitation(page, invitation[2], selector, invitation[3]);
      }
    }
    if (lesson.number === 5) {
      const invitation = {
        turn: [.62, .62, '[data-action="front"]'],
        unwind: [.65, .65, '.slider input'],
        gallery: [.48, .42, '[data-action="group"]', 5],
        bias: [.26, .24, ".segmented button:last-child"],
        lower: [.67, .65, '[data-action="back"]'],
        pick: [.08, .08, "canvas"],
        dilute: [.16, .2, '[data-action="time"]'],
        normal: [.28, .28, ".segmented button:last-child"],
        hide: [.61, .61, '[data-action="cover"]'],
      }[id];
      if (invitation) {
        await at(id, invitation[lang === "en" ? 1 : 0]);
        await checkInvitation(page, invitation[3] ?? 1, invitation[2]);
      }
      if (id === "counts") {
        await at(id, .3);
        assert.match(await canvas.first().getAttribute("aria-label"), /48.*16.*32/);
        await at(id, .91);
        assert.match(await canvas.first().getAttribute("aria-label"), /48.*40.*8/);
      }
    }
    if (lesson.number === 6) {
      const invitation = {
        menu: [.16, .15, '[data-action="lactose"] button:last-child'],
        back: [.34, .30, '[data-action="A"]'],
        when: [.56, .52, 'input[type="range"]'],
        restore: [.47, .52, '[data-action="pair"]'],
        compare: [.62, .62, ".segmented button:last-child"],
      }[id];
      if (invitation) {
        await at(id, invitation[lang === "en" ? 1 : 0]);
        await checkInvitation(page, 1, invitation[2]);
      }
      if (id === "inherited") {
        await at(id, .35);
        assert.match(await sim.locator(".segmented .on").textContent(), /抗药性遗传|Inherited resistance/);
      }
    }
    if (lesson.number === 7) {
      const invitation = {
        charlesline: [.66, .59, ".segmented button:nth-child(2)"],
        uptake: [.18, .21, '[data-action="experiment"]'],
        powertry: [.01, .01, ".slider input"],
        original: [.62, .58, ".controls > button:first-child"],
        spreadtry: [.01, .01, ".slider input"],
        outcome: [.65, .68, '[data-action="experiment"]'],
        count: [.01, .01, ".segmented button:first-child"],
        need: [.71, .72, ".segmented button:first-child"],
      }[id];
      if (invitation) {
        await at(id, invitation[lang === "en" ? 1 : 0]);
        await checkInvitation(page, 1, invitation[2]);
      }
      if (id === "spread") {
        await at(id, .25);
        assert.match(await canvas.first().getAttribute("aria-label"), /7\.4%/);
        await at(id, .48);
        assert.match(await canvas.first().getAttribute("aria-label"), /10\.2%/);
      }
    }
    if (lesson.number === 8) {
      const invitation = {
        eight: [.57, .65, '[data-action="advance"]'],
        coattrial: [.58, .58, '[data-action="experiment"]'],
        pods: [.47, .29, 'input[type="range"]'],
        join: [.65, .66, '[data-action="experiment"], [data-action="advance"]'],
        pondtry: [.03, .03, ".experiment-controls .btn-play"],
        key: [.81, .77, '[data-action="advance"]'],
        keytry: [.59, .61, 'input[type="range"]'],
        picklock: [.14, .17, "canvas"],
        risktry: [.26, .24, '.experiment-controls input[type="range"]'],
        pegtry: [.02, .02, ".segmented button:nth-child(2)"],
        bend: [.02, .02, '[data-action="experiment"]'],
      }[id];
      if (invitation) {
        await at(id, invitation[lang === "en" ? 1 : 0]);
        await checkInvitation(page, 1, invitation[2]);
      }
      // Hold the long pair until the lecturer turns to the short one.
      if (id === "exchange") {
        await at(id, .62);
        assert.equal(await sim.getAttribute("data-lecture-tick"), "50");
      }
      if (id === "rescue") {
        await at(id, .28);
        assert.equal(await sim.getAttribute("data-lecture-tick"), "100");
        await at(id, .8);
        assert.equal(await sim.getAttribute("data-lecture-tick"), "200");
      }
    }
    if (lesson.number === 9) {
      const invitation = {
        control: [.04, .04, ".segmented button:last-child"],
        turnup: [.04, .04, '[data-action="source"] input'],
        window: [.04, .04, ".slider input"],
        stretch: [.43, .34, '[data-action="length"] input'],
        antennae: [.54, .58, ".segmented button:last-child"],
        lumbar: [.04, .04, ".segmented button:last-child"],
        duck: [.04, .04, ".segmented button:last-child"],
      }[id];
      if (invitation) {
        await at(id, invitation[lang === "en" ? 1 : 0]);
        await checkInvitation(page, 1, invitation[2]);
      }
      if (id === "gremlin") {
        await at(id, .5);
        assert.match(await sim.locator(".experiment-result").innerText(), /130/);
      }
    }
    if (lesson.number === 10) {
      const invitation = {
        stretch: [.19, .19, ".slider input"],
        mass: [.19, .17, ".slider input"],
        burn: [.14, .18, ".segmented button:last-child"],
        bypass: [.15, .17, '[data-action="bypass"]'],
        test: [.68, .66, ".experiment-controls .segmented button:nth-child(2)"],
        knobs: [.64, .60, ".slider:last-child input"],
        types: [.13, .15, ".segmented button:nth-child(2)"],
        halve: [.22, .22, ".experiment-controls input"],
      }[id];
      if (invitation) {
        await at(id, invitation[lang === "en" ? 1 : 0]);
        await checkInvitation(page, 1, invitation[2]);
      }
    }
    if (lesson.number === 11) {
      if (id === "again") {
        await at(id, .5);
        await checkInvitation(page, 1, ".slider input");
      }
      if (id === "tests") {
        await at(id, .45);
        await checkInvitation(page, 1, '[data-action="test-a"]');
      }
    }
    if (lesson.number === 12) {
      const invitation = {
        retry: [.06, .02, ".choice-field .segmented button:last-child"],
        trygap: [.01, .01, '[data-action="layout"]', 3, 2],
        whale: [.01, .01, ".segmented button:last-child"],
        hazard: [.63, .66, ".segmented button:first-child"],
        drag: [.01, .01, ".slider input"],
      }[id];
      if (invitation) {
        await at(id, invitation[lang === "en" ? 1 : 0]);
        await checkInvitation(page, invitation[3] ?? 1, invitation[2], invitation[4]);
      }
      if (id === "trygap" && lang === "en") {
        for (const [fraction, action] of [[.1, "gap"], [.17, "play"]]) {
          await at(id, fraction);
          assert.equal(await sim.getAttribute("data-gesture"), action);
          assert.match(await page.locator(".spoken").textContent(), /press Play/);
        }
      }
      if (id === "early") {
        await at(id, .25);
        assert.match(await sim.locator(".readout").textContent(), /54 (支|tubes)/);
      }
    }
    if (lesson.number === 13) {
      const invitation = {
        days: [.76, ".slider input"],
        late: [.72, '[data-action="back"]'],
        trysearch: [.6, ".segmented button:last-child"],
        longest: [.92, ".slider input"],
        compare: [.7, '[data-action="back"]'],
        mean: [.56, 'input[type="range"]'],
        again: [.9, '[data-action="resample"]'],
        fan: [.88, ".segmented button:last-child"],
        week: [.55, '[data-action="back"]'],
      }[id];
      if (invitation) {
        await at(id, invitation[0]);
        await checkInvitation(page, 1, invitation[1]);
      }
    }
    if (lesson.number === 14) {
      const invitation = {
        ribbon: [.85, .85, '[data-action="advance"]'],
        sketch: [.5, .5, '[data-action="advance"]'],
        quick: [.76, .75, '[data-action="advance"]'],
        choose: [.1, .1, ".segmented button:last-child"],
        ancestor: [.8, .8, '[data-action="advance"]'],
        caller: [.76, .72, '[data-action="pitch"]'],
        rules: [.25, .25, ".segmented button:nth-child(2)"],
        ruler: [.79, .79, '[data-action="advance"]'],
      }[id];
      if (invitation) {
        await at(id, invitation[lang === "en" ? 1 : 0]);
        await checkInvitation(page, 1, invitation[2]);
      }
      // A result clip shows each outcome again while it is named, for someone who skipped the run.
      const outcomes = {
        twice: [[.1, /改一个字|Edit a symbol/], [.9, /敲个坑|Dent the case/]],
        outcome: [[.5, /能抄自己|Copies itself/], [.7, /只差一格|One mark off/], [.95, /能抄自己|Copies itself/]],
        kept: [[.1, /只要合拍|Beat only/], [.45, /接唱·随机|Vary the note/], [.9, /接唱·固定|Same note/]],
      }[id];
      for (const [fraction, choice] of outcomes ?? []) {
        await at(id, fraction);
        assert.match(await sim.locator(".segmented .on").textContent(), choice, id);
      }
    }
    await at(id, finalFrame);
    if (lesson.number === 3) {
      if (id === "oxygenmass") assert.match(await sim.locator(".readout").textContent(), /29.*28.*11/);
      if (id === "fold") assert.match(await sim.locator(".segmented .on").textContent(), /内膜|Inner/);
      if (id === "gates") assert.match(await sim.locator(".readout").textContent(), /先关内口|closing the inner/);
      if (id === "pry") assert.match(await canvas.first().getAttribute("aria-label"), /各放出一个|one ATP each/);
      if (id === "contrast") assert.match(await sim.locator(".segmented .on").textContent(), /水|water/);
      if (["bypass", "block", "heater", "challenge", "match"].includes(id)) {
        const alt = await canvas.first().getAttribute("aria-label");
        if (id === "bypass" || id === "heater") assert.match(alt, / 319%.* 34%/);
        if (id === "bypass") assert.doesNotMatch(alt, /散热|heat/i);
        if (id === "heater") assert.match(alt, /正在散热|giving off heat/);
        if (id === "block" || id === "match") assert.match(alt, / 0%.* 0%/);
        if (id === "challenge") {
          assert.equal(await error.inputValue(), "14");
          assert.match(alt, / 167%.* 0%/);
        }
      }
      if (id === "onebeam") assert.match(await canvas.first().getAttribute("aria-label"), / 4 (颗|held)/);
      if (id === "four") assert.match(await canvas.first().getAttribute("aria-label"), /第四闪|Flash four/);
      if (["crowd", "dark", "miss"].includes(id)) {
        const alt = await canvas.first().getAttribute("aria-label");
        const counts = alt.match(/(\d+, ){15}\d+$/)[0].split(", ").map(Number);
        if (id === "miss") {
          assert(counts.filter(n => n > 0).length > 4 && Math.max(...counts) < 240);
        } else {
          const peaks = counts.flatMap((n, i) => n === 240 ? [i + 1] : []);
          assert.deepEqual(peaks, id === "crowd" ? [4, 8, 12, 16] : [3, 7, 11, 15]);
        }
      }
    }
    if (lesson.number === 4) {
      const outcome = {
        equilibrium: / 11 |^11 /, challenge: /10047.*1\.25%.*1\.22/,
        fast: /10047.*5\.71%.*1\.06/, slow: /10047.*0\.29%.*2\.24/,
      }[id];
      if (outcome) assert.match(await canvas.first().getAttribute("aria-label"), outcome, id);
    }
    if (lesson.number === 6) {
      if (id === "back") assert.match(await sim.locator(".readout").textContent(), /A 1%.*B 99%/);
      if (id === "flip") assert.match(await sim.locator(".readout").textContent(), /A 86%.*B 2%/);
      const position = { when: "23", delay: "35", edge: "34" }[id];
      if (position) assert.equal(await error.inputValue(), position);
      if (id === "restore") assert.match(await canvas.first().getAttribute("aria-label"), /1157.*1133/);
      if (id === "inherited") assert.match(await sim.locator(".segmented .on").textContent(), /持留菌|Persisters/);
    }
    if (lesson.number === 7) {
      const result = {
        alone: / 0\.0 /, consumer: / 0\.0 /, together: / 15\.8 /, near: / 43\.3 /,
        off: / 0\.0 /, resume: / 43\.2 /, first: / 17\D+10\D/, spread: /15\.1%/,
        generation: / 14\D+15\D/, twentygen: / 266\D+0\D/, forty: / 305\D+1\D/,
        outcome: / 192\D+0\D/, fresh: / 191\D+0\D/,
      }[id];
      if (result) assert.match(await canvas.first().getAttribute("aria-label"), result, id);
      if (id === "overlap") assert.match(await sim.locator(".readout").textContent(), /52\D+11\D/);
      if (id === "thirteen") assert.match(await sim.locator(".readout").textContent(), /13\D+47\D/);
      if (id === "twenty") assert.equal(await sim.locator(".slider input").inputValue(), "0.81");
      if (id === "count") assert.match(await sim.locator(".segmented .on").textContent(), /合并套合并|Nested/);
      if (id === "need") assert.match(await sim.locator(".segmented .on").textContent(), /疟原虫|Parasite/);
    }
    if (lesson.number === 9) {
      if (id === "twice") assert.match(await sim.locator(".experiment-result").innerText(), /50%/);
      if (id === "reach") assert.match(await sim.locator(".experiment-result").innerText(), /11%/);
      if (id === "duck") assert.match(await sim.locator(".experiment-result").innerText(), /185 (?:of|\/) 185/);
    }
    if (lesson.number === 10) {
      if (id === "burn") assert.match(await sim.locator(".readout").textContent(), /58\.5/);
      if (id === "mass" || id === "estimate") {
        // The lifetime total belongs only to the later, post-bet demonstration.
        assert.equal(await sim.getAttribute("data-lecture-step"), id === "mass" ? "0" : "1");
      }
      const count = { bypass: 44, lower: 30, test: 40, sprouts: 70 }[id];
      if (count) assert((await canvas.first().getAttribute("aria-label")).includes(String(count)), id);
      const glucose = { delay: "3.8", double: "2.4", types: "19.1", second: "7.9" }[id];
      if (glucose) {
        assert.equal(await canvas.count(), 1);
        const reading = await canvas.evaluate(el => el.parentElement.querySelector(".readout").textContent);
        assert(reading.includes(glucose + " mmol/L"), id + " " + reading);
      }
      if (id === "halve") assert.match(await sim.locator('[data-action="area"]').textContent(), /面积减半|Halve area/);
      if (id === "arearesult") assert.match(await canvas.first().getAttribute("aria-label"), /0\.29.*0\.70/);
    }
    if (lesson.number === 11) {
      const delay = { again: "2.5", reset: "16" }[id];
      if (delay) assert.equal(await sim.locator("input:visible").inputValue(), delay, id);
    }
    if (lesson.number === 12) {
      const losses = { firstpair: [19, 58], gap: [19, 54], equal: [11, 11] }[id];
      if (losses) {
        const tally = sim.locator(".paired-sheets button");
        assert.equal(await canvas.count(), 3);
        for (const [i, n] of losses.entries()) assert((await tally.nth(i).textContent()).includes(n + " / 64"));
      }
      if (id === "broken") assert.match(await canvas.first().getAttribute("aria-label"), /24/);
      if (id === "lost") assert.match(await canvas.first().getAttribute("aria-label"), /30/);
      if (id === "older") assert.match(await canvas.first().getAttribute("aria-label"), /90.*54%.*(还没有|none yet)/);
      if (id === "meaning") assert.match(await canvas.first().getAttribute("aria-label"), /90.*100%.*24/);
      if (id === "fifth") assert.match(await sim.locator(".readout").textContent(), /8\.4%/);
      if (id === "seventh") assert.match(await sim.locator(".readout").textContent(), /19%/);
      if (id === "early") assert.match(await sim.locator(".readout").textContent(), / 2 (支|tubes)/);
      if (id === "blind") assert.match(await sim.locator(".readout").textContent(), / 9 (支|tubes)/);
    }
    if (lesson.number === 13) {
      const totals = { mean: [27, 16], six: [11, 15], more: [32, 16], again: [30, 16] }[id];
      if (totals) {
        const [upper, lower] = totals;
        assert.match(await canvas.first().getAttribute("aria-label"), new RegExp(`${upper} / 32.*${lower} / 32`), id);
      }
      const value = { rewind: "5", fan: "1", flip: "6" }[id];
      if (value) assert.equal(await sim.locator("input:visible").inputValue(), value, id);
      if (id === "one") assert.match(await canvas.first().getAttribute("aria-label"), /8.*6.*2.*30.*21/);
      if (id === "longest") assert.match(await canvas.first().getAttribute("aria-label"), /46.*23.*23.*157/);
    }
    if (lesson.number === 14 && ["beat", "average", "fixed", "kept"].includes(id)) {
      const n = id === "average" ? 12 : 0;
      assert.match(await sim.locator(".readout").textContent(), new RegExp(`13[^0-9]+${n} (只|listeners)`));
    }
    const end = await fingerprint();
    await at(id, .1);
    await at(id, finalFrame);
    assert.deepEqual(await fingerprint(), end, "rewind " + id);
    await page.locator(".example").tap();
    assert.equal(await sim.getAttribute("inert"), null);
    if (lesson.number === 1 && id === "fade") {
      await error.focus();
      await page.keyboard.press("End");
      assert.equal(await error.inputValue(), "0.15");
    }
    if (lesson.number === 3 && id === "challenge") {
      await error.focus();
      await page.keyboard.press("Home");
      assert.equal(await error.inputValue(), "0");
    }
    if (lesson.number === 4 && id === "challenge") {
      await error.focus();
      await page.keyboard.press("End");
      assert.match(await canvas.first().getAttribute("aria-label"), /5\.71%/);
    }
    if (lesson.number === 5 && id === "unwind") {
      const slider = sim.locator(".slider input");
      const note = await sim.locator(".readout").first().textContent();
      await slider.focus();
      await page.keyboard.press("End");
      assert.match(await slider.getAttribute("aria-valuetext"), /折回原形附近|Refolding/);
      assert.match(await slider.getAttribute("aria-valuetext"), /446\/461/);
      assert.equal(await sim.locator(".readout").first().textContent(), note);
      await page.keyboard.press("Enter");
      assert.notEqual(await sim.locator(".readout").first().textContent(), note);
    }
    if (lesson.number === 6 && id === "restore") await sim.locator('[data-action="pair"]').tap();
    if (lesson.number === 3 && id === "miss") await sim.locator('[data-action="dark"]').tap();
    await page.locator(".example").tap();
    await at(id, finalFrame);
    assert.equal(await sim.getAttribute("inert"), "");
    assert.deepEqual(await fingerprint(), end, "return from exploration " + id);
    if (lesson.number === 7 && id === "count") {
      await at(id, .9);
      assert(await page.locator(".drawing .sketch").isVisible(), id);
    }
  }
}
