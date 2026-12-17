// Plays chosen figures for a while and screenshots them.
import { chromium } from "playwright";
import { resolve } from "node:path";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
async function fig(hash, name, actions, wait, out) {
  await page.goto(`file://${resolve("dist/index.html")}${hash}`);
  await page.waitForTimeout(300);
  const el = page.locator(`[data-sim="${name}"]`).first();
  // Open the bet around it if hidden.
  const bet = page.locator(".bet", { has: el });
  if (await bet.count()) await bet.locator(".bet-skip").click();
  await el.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  for (const a of actions) await a(el);
  await page.waitForTimeout(wait);
  await el.screenshot({ path: out });
}
const click = (text) => (el) => el.getByRole("button", { name: text }).first().click();
const setRange = (i, v) => (el) => el.locator("input[type=range]").nth(i).evaluate((n, v) => { n.value = v; n.dispatchEvent(new Event("input")); }, v);
await fig("#/ep/1", "pool", [click("播放"), click("16×")], 12000, "shots/i-pool.png");
await fig("#/ep/1", "threshold", [setRange(0, 0.1), click("播放")], 8000, "shots/i-thr.png");
await fig("#/ep/2", "freerider", [click("装进小泡"), click("播放")], 12000, "shots/i-bags.png");
await fig("#/ep/2", "assembly", [click("一头亲水")], 10000, "shots/i-lipid.png");
console.log("errors", errors);
await browser.close();
