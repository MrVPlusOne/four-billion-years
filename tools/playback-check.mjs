// Exercise a real narrated figure with a controlled frame clock.
// node tools/playback-check.mjs [hosted course URL]
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const site = process.argv[2] || pathToFileURL(resolve("dist/index.html")).href;
const browser = await chromium.launch();
try {
  await check(false);
  await check(true);
} finally {
  await browser.close();
}

async function check(still) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: still ? "reduce" : "no-preference",
  });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  const start = Date.now();
  await page.clock.install({ time: start });
  // This check exercises the reading view in both normal and narrated builds.
  await page.addInitScript(() => {
    for (const prefix of ["bio.", "bio.beta."]) localStorage.setItem(prefix + "lecture.mode", JSON.stringify("read"));
  });
  await page.goto(site + "#/ep/11");
  const bet = page.locator('[data-bet="midfibre"]');
  const figure = bet.locator('[data-sim="impulse"]');
  assert(await figure.isHidden());
  await bet.locator(".bet-skip").click();
  await figure.locator("canvas").first().waitFor();
  await figure.evaluate(el => el.scrollIntoView({ block: "center" }));
  await page.clock.pauseAt(start + 60000);

  const bar = figure.locator(".step-playback");
  const state = () => bar.getAttribute("data-state");
  const caption = () => figure.locator(".readout").innerText();
  const frame = () => figure.locator("canvas").first().evaluate(c => c.toDataURL());
  const advance = ms => page.clock.runFor(ms);
  const press = async selector => {
    await figure.locator(selector).evaluate(el => el.click());
    await advance(50);
  };
  const toggle = () => press(".btn-play");
  assert.equal(await state(), "paused");
  assert.equal(await bar.locator("select").inputValue(), "0.75");
  await toggle();
  const second = await caption();
  if (!still) {
    assert.equal(await state(), "playing");
    const first = await frame();
    await advance(600);
    assert((await frame()) !== first, "The model should advance during motion");
    await toggle();
    const paused = await frame();
    await advance(3000);
    assert.equal(await state(), "paused");
    assert((await frame()) === paused, "Pause must freeze the model mid-step");
    await toggle();
    await advance(1800);
  }
  assert.equal(await state(), "reading");
  const stop = await frame();
  const left = () => bar.locator("span").innerText();
  const initial = await left();
  await advance(1200);
  assert.notEqual(await left(), initial);
  assert((await frame()) === stop, "Only the countdown should move at a teaching stop");
  await toggle();
  await advance(6000);
  assert.equal(await state(), "paused");
  assert.equal(await caption(), second);
  await toggle();
  assert.equal(await state(), "reading");
  await bar.locator("select").selectOption("0.5");
  await advance(3500);
  assert.equal(await caption(), second, "Changing speed should rescale the remaining time");
  await advance(2500);
  assert.notEqual(await caption(), second);
  await press(".btn-primary");
  await advance(12000);
  assert.equal(await state(), "paused");
  assert.match(await caption(), /第 4 步|Step 4/);
  assert.deepEqual(errors, []);
  await page.close();
  console.log("Playback, reading stops and manual stepping passed", still ? "(reduced motion)" : "(motion)");
}
