// Checks the language switch: the switch works from the home page and keeps
// the reader's place in an episode, the English pages contain no Chinese
// (beyond the switch's own label), and every figure mounts in English.
// Also checks that no template code or markup reaches the reader as text on
// any page in either language (bets, replies, reveals, captions, notes,
// sources); exits with an error if it does.
// node tools/lang-check.mjs [outDir]
import { chromium } from "playwright";
import { resolve } from "node:path";

const out = process.argv[2] ?? "shots";
const url = `file://${resolve("dist/index.html")}`;
const CJK = /[一-鿿]/;
const browser = await chromium.launch();
const errors = [];

async function open(viewport, extra = {}) {
  const ctx = await browser.newContext({ viewport, ...extra });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return page;
}

/** Reveals every bet and scrolls through so lazy figures mount and draw. */
async function exercise(page) {
  // A fresh preview opens with a choice. This check exercises the article.
  if (await page.locator(".classroom .read").isVisible()) await page.locator(".classroom .read").click();
  for (const b of await page.$$(".bet")) {
    const opt = await b.$(".bet-opt");
    await opt.scrollIntoViewIfNeeded();
    await opt.click();
  }
  await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
  // Each mounted drawing can push later figures below the original page height.
  for (const figure of await page.$$("[data-sim]")) {
    await figure.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await page.waitForFunction(el => el.children.length > 1, figure);
  }
}

/** Visible text with Chinese in it, outside the switch button. */
async function chineseLeft(page) {
  return page.evaluate((src) => {
    const re = new RegExp(src);
    const hits = [];
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (n.parentElement.closest(".lang-switch")) continue;
      if (re.test(n.textContent)) hits.push(n.textContent.trim().slice(0, 60));
    }
    for (const el of document.querySelectorAll("[data-note],[aria-label],[title]"))
      for (const a of ["data-note", "aria-label", "title"]) if (re.test(el.getAttribute(a) ?? "") && !el.closest(".lang-switch")) hits.push(`${a}: ${el.getAttribute(a).slice(0, 60)}`);
    return hits;
  }, CJK.source);
}

// Template code or markup shown as text: `${...}`, tags or entities that were
// escaped instead of rendered, and values that never got filled in.
const LEAK = /\$\{|<\/?[a-z][a-z0-9-]*[\s>/]|&(?:lt|gt|amp|quot|#\d+);|\bundefined\b|\[object |\bNaN\b/i;
let leakCount = 0;

/** All text the reader can see or reveal, including hidden replies and hover notes. */
async function leaks(page) {
  return page.evaluate((src) => {
    const re = new RegExp(src, "i");
    const hits = [];
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (n.parentElement.closest("script, style")) continue;
      if (re.test(n.textContent)) hits.push(n.textContent.trim().slice(0, 80));
    }
    for (const el of document.querySelectorAll("[data-note],[aria-label],[title],[alt]"))
      for (const a of ["data-note", "aria-label", "title", "alt"]) if (re.test(el.getAttribute(a) ?? "")) hits.push(`${a}: ${el.getAttribute(a).slice(0, 80)}`);
    return hits;
  }, LEAK.source);
}

function reportLeaks(where, hits) {
  if (!hits.length) return;
  leakCount += hits.length;
  console.log(`LEAK ${where} (${hits.length}):`, hits.slice(0, 8));
}

const desk = await open({ width: 1280, height: 900 });
await desk.goto(url);
await desk.waitForTimeout(300);
await desk.click(".lang-switch");
await desk.waitForTimeout(200);
console.log("home h1 after switch:", await desk.textContent("h1"), "| html lang:", await desk.evaluate(() => document.documentElement.lang));
console.log("home leftovers:", await chineseLeft(desk));
reportLeaks("en home", await leaks(desk));
await desk.screenshot({ path: `${out}/en-home.png` });

const ready = await desk.$$eval('.home-list a[href^="#/ep/"]', (as) => [...new Set(as.map((a) => Number(a.getAttribute("href").split("/").pop())))]);
console.log("episodes:", ready.join(" "));
for (const n of ready) {
  await desk.goto(`${url}#/ep/${n}`);
  await desk.waitForTimeout(300);
  await exercise(desk);
  const left = await chineseLeft(desk);
  reportLeaks(`en ep${n}`, await leaks(desk));
  const sims = await desk.$$eval("[data-sim]", (els) => els.map((e) => `${e.dataset.sim}:${e.children.length > 1 ? "ok" : "MISSING"}`));
  console.log(`ep${n} leftovers (${left.length}):`, left.slice(0, 12));
  console.log(`ep${n} figures:`, sims.join(" "));
}

// The same leak check on every Chinese page.
const zh = await open({ width: 1280, height: 900 });
await zh.goto(url);
await zh.waitForTimeout(300);
reportLeaks("zh home", await leaks(zh));
for (const n of ready) {
  await zh.goto(`${url}#/ep/${n}`);
  await zh.waitForTimeout(300);
  await exercise(zh);
  reportLeaks(`zh ep${n}`, await leaks(zh));
}
console.log(`template or markup leaks: ${leakCount} in ${2 * (ready.length + 1)} pages`);

// Place keeping: switch back to Chinese halfway through episode 1 act 3.
await desk.goto(`${url}#/ep/1`);
await desk.waitForTimeout(300);
await exercise(desk);
await desk.evaluate(() => document.getElementById("a3").scrollIntoView());
await desk.evaluate(() => window.scrollBy(0, 400));
await desk.waitForTimeout(200);
const before = await desk.evaluate(() => document.elementFromPoint(640, innerHeight * 0.4)?.closest(".act")?.id);
await desk.click(".tb-lang");
await desk.waitForTimeout(400);
const after = await desk.evaluate(() => document.elementFromPoint(640, innerHeight * 0.4)?.closest(".act")?.id);
console.log("act before/after switching to Chinese:", before, after, "| title:", await desk.textContent(".tb-ep"));

// Phone width, English.
const phone = await open({ width: 390, height: 844 }, { deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await phone.goto(url);
// Use the page's own settings so this works in both storage namespaces.
await phone.locator(".lang-switch").first().tap();
await phone.waitForSelector('html[lang="en"]');
for (const [hash, sel, name] of [
  ["", null, "en-phone-home"],
  ["#/ep/1", ".retina", "en-phone-retina"],
  ["#/ep/1", '[data-sim="threshold"]', "en-phone-threshold"],
  ["#/ep/2", '[data-sim="assembly"]', "en-phone-assembly"],
  ["#/ep/2", '[data-sim="freerider"]', "en-phone-bags"],
]) {
  await phone.goto(`${url}${hash}`);
  await phone.waitForTimeout(300);
  if (sel) {
    await phone.waitForSelector('html[lang="en"] .act', { state: "attached" });
    if (await phone.locator(".classroom .read").isVisible()) await phone.locator(".classroom .read").tap();
    await phone.locator(".bet:not(.revealed) .bet-opt:first-child").evaluateAll(opts => opts.forEach(o => o.click()));
    await phone.locator(sel).first().scrollIntoViewIfNeeded();
    await phone.evaluate(() => window.scrollBy(0, -80));
    await phone.waitForTimeout(600);
  }
  await phone.screenshot({ path: `${out}/${name}.png` });
}
console.log("errors:", errors.length, errors.slice(0, 5));
await browser.close();
if (leakCount) process.exit(1);
