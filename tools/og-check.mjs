// Checks the hosted course the way link-preview crawlers and browsers see it.
// node tools/og-check.mjs https://ottercopus.com/fourbillion/ [127.0.0.1:8443]
// The optional second argument sends every request for that host to a local
// nginx instead (a rehearsal), keeping the real URLs.
// Crawler side, per entry (Chinese at the base, English under en/), fetched
// without JavaScript under X's, Facebook's and Slack's user agents: 200 with no
// redirect; title, description, og:* and twitter:* tags present, absolute and
// https; og:url is the entry itself; the image is a 1200×630 PNG under 5 MB
// served as image/png; no inline script; a CSP that allows only own scripts.
// Browser side: each entry renders in its own language with no CSP
// violations or page errors, and the language switch moves to the other entry.
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";

const [base, local] = process.argv.slice(2);
const host = new URL(base).host;
const resolve = local ? ["--connect-to", `${host}:443:${local}`] : [];
const AGENTS = ["Twitterbot/1.0", "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)", "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)"];
let failures = 0;
const check = (ok, what) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
  if (!ok) failures++;
};

function curl(url, agent, binary = false) {
  const out = execFileSync("curl", ["-sk", "--max-time", "15", "-A", agent, ...resolve, "-o", binary ? "/tmp/og-check-body" : "-", url], { maxBuffer: 50e6 });
  return out.toString();
}
function head(url, agent) {
  const r = execFileSync("curl", ["-sk", "--max-time", "15", "-A", agent, ...resolve, "-o", "/dev/null", "-D", "-", url]).toString();
  const status = Number(r.match(/^HTTP\/\S+ (\d+)/)?.[1]);
  const h = Object.fromEntries(r.split(/\r?\n/).slice(1).filter((l) => l.includes(":")).map((l) => [l.slice(0, l.indexOf(":")).toLowerCase(), l.slice(l.indexOf(":") + 1).trim()]));
  return { status, h };
}
const meta = (html, key) => html.match(new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`))?.[1];

for (const [lang, url] of [["zh", base], ["en", `${base}en/`]]) {
  console.log(`\n== ${url}`);
  for (const agent of AGENTS) {
    const { status, h } = head(url, agent);
    check(status === 200, `${agent.split("/")[0]}: ${status}, no redirect`);
    if (agent !== AGENTS[0]) continue;
    check(/script-src 'self'/.test(h["content-security-policy"] ?? ""), "CSP allows only own scripts");
    const html = curl(url, agent);
    check(html.includes(`lang="${lang === "zh" ? "zh-CN" : "en"}"`), `html lang is ${lang}`);
    check(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html), "no inline script");
    const tags = ["og:title", "og:description", "og:url", "og:image", "og:image:width", "og:image:height", "og:image:alt", "og:type", "og:locale", "twitter:card", "twitter:title", "twitter:description", "twitter:image"];
    for (const k of tags) check(!!meta(html, k), `${k}: ${(meta(html, k) ?? "missing").slice(0, 80)}`);
    check(meta(html, "og:url") === url, "og:url is this entry");
    check(meta(html, "twitter:card") === "summary_large_image", "large image card");
    check((meta(html, "og:title") ?? "").length <= 70, "title fits in 70 characters");
    check((meta(html, "og:description") ?? "").length <= 200, "description fits in 200 characters");
    for (const k of ["og:url", "og:image", "twitter:image"]) check((meta(html, k) ?? "").startsWith("https://"), `${k} is absolute https`);
    const img = meta(html, "og:image");
    check(img === meta(html, "twitter:image"), "og and twitter share the image");
    const ih = head(img, agent);
    check(ih.status === 200 && ih.h["content-type"] === "image/png", `image ${ih.status} ${ih.h["content-type"]}`);
    curl(img, agent, true);
    const png = execFileSync("python3", ["-c", "import struct,os;d=open('/tmp/og-check-body','rb').read(24);print(*struct.unpack('>II',d[16:24]),os.path.getsize('/tmp/og-check-body'))"]).toString().trim().split(" ").map(Number);
    check(png[0] === 1200 && png[1] === 630, `image is ${png[0]}×${png[1]}`);
    check(png[2] < 5e6, `image is ${Math.round(png[2] / 1024)} KB`);
  }
}

// Browser side.
const b = await chromium.launch({ args: local ? [`--host-resolver-rules=MAP ${host} ${local}`] : [] });
for (const [lang, url] of [["zh", base], ["en", `${base}en/`]]) {
  const ctx = await b.newContext({ ignoreHTTPSErrors: !!local });
  const p = await ctx.newPage();
  const problems = [];
  p.on("pageerror", (e) => problems.push(`error: ${e.message}`));
  p.on("console", (m) => m.type() === "error" && problems.push(`console: ${m.text()}`));
  await p.addInitScript(() => document.addEventListener("securitypolicyviolation", (e) => console.error(`CSP blocked ${e.violatedDirective} ${e.blockedURI}`)));
  await p.goto(`${url}#/ep/2`);
  await p.waitForTimeout(800);
  // Scroll through so the figures mount under the CSP.
  for (let y = 0; y < 30000; y += 1500) {
    await p.evaluate((v) => window.scrollTo(0, v), y);
    await p.waitForTimeout(60);
  }
  const shown = await p.evaluate(() => document.documentElement.lang);
  check(shown === (lang === "zh" ? "zh-CN" : "en"), `${url} opens in ${lang}`);
  await p.$eval(".lang-switch", (e) => e.click());
  await p.waitForTimeout(300);
  const moved = await p.evaluate(() => location.pathname + location.hash);
  check(moved === `${new URL(base).pathname}${lang === "zh" ? "en/" : ""}#/ep/2`, `switch moves to ${moved}`);
  check(problems.length === 0, `no CSP violations or page errors${problems.length ? `: ${problems.slice(0, 3).join(" | ")}` : ""}`);
  await ctx.close();
}
await b.close();
console.log(failures ? `\n${failures} check(s) failed` : "\nall checks passed");
process.exit(failures ? 1 : 0);
