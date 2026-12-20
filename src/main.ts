import "./styles.css";
import { arrow, clock, contents, displayTitle, github, plate, rosette, specimen } from "./book";
import type { Caveat, Episode } from "./content/types";
import { BONUS, PLAN } from "./content/types";
import { COURSE, HOME, REPO } from "./content/home";
import { lang, setLang, tr } from "./i18n";
import { courseMap, episodeList, episodeMenu, wireMap } from "./content/map";
import { BET_ORDER } from "./content/bet-order";
import { markTerms } from "./content/glossary";

// Episodes and figures register themselves by file name, so adding one never
// touches this file. Episode files are `ep<N>.ts` (Chinese) and `ep<N>-en.ts`
// (English), each exporting one Episode; a figure `sims/<name>.ts` exporting
// `mount` is used in the text as sim("<name>", …).
const EPISODES: Record<"zh" | "en", Episode[]> = { zh: [], en: [] };
for (const [path, mod] of Object.entries(import.meta.glob<Record<string, unknown>>("./content/ep*.ts", { eager: true }))) {
  const ep = Object.values(mod).find((v): v is Episode => typeof v === "object" && v !== null && "acts" in v);
  if (ep) EPISODES[path.endsWith("-en.ts") ? "en" : "zh"].push(ep);
}
for (const list of Object.values(EPISODES)) list.sort((a, b) => a.number - b.number);
type Sim = { mount: (el: HTMLElement, data: DOMStringMap) => void };
const SIMS: Record<string, Sim> = {};
for (const [path, mod] of Object.entries(import.meta.glob<Partial<Sim>>("./sims/*.ts", { eager: true }))) {
  if (mod.mount) SIMS[path.slice(path.lastIndexOf("/") + 1, -3)] = mod as Sim;
}
const CAVEAT_LABEL: Record<Caveat["kind"], [string, string]> = {
  hypothesis: ["假说", "hypothesis"],
  debated: ["有争议", "debated"],
  mainstream: ["主流解释", "mainstream view"],
  estimate: ["估计", "estimate"],
  simplified: ["简化", "simplified"],
};
const ZH_NUM = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二", "十三"];
const epName = (n: number) => (n === BONUS ? tr("番外篇", "Bonus episode") : tr(`第${ZH_NUM[n]}集`, `Episode ${n}`));
const episodes = () => EPISODES[lang()];

// ---------- saved state ----------

const store = {
  get<T>(key: string, fallback: T): T {
    try {
      const v = localStorage.getItem(`bio.${key}`);
      return v ? (JSON.parse(v) as T) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown): void {
    try {
      localStorage.setItem(`bio.${key}`, JSON.stringify(value));
    } catch {
      // Private browsing or file:// restrictions: progress just isn't kept.
    }
  },
};
const doneSet = () => new Set(store.get<number[]>("done", []));

// ---------- pages ----------

const app = document.getElementById("app")!;

/**
 * Shows the page the hash names. An episode opens where this reader last
 * stopped in it, unless `keep` gives the place to show instead (`null`: the
 * top), as when the language changes.
 */
function route(keep?: Place | null): void {
  const m = location.hash.match(/^#\/ep\/(\d+)/);
  const ep = m ? episodes().find((e) => e.number === Number(m[1])) : undefined;
  stopSettling();
  window.scrollTo(0, 0);
  document.querySelector(".resume")?.remove();
  if (ep) {
    renderEpisode(ep);
    if (keep) goToPlace(keep);
    else if (keep === undefined) resume(ep);
  } else {
    renderHome();
    if (location.hash === "#/index") openIndex();
  }
  count(ep?.number ?? 0);
}

// Episodes are `#` links, which never reach the server, so the hosted site
// asks for a tiny empty response naming the page shown, and when an episode
// stops being on screen (another page, tab or app put away, closed) how long
// it was on screen (`t`), how much of that the reader was active (`a`: they
// scrolled, tapped, clicked or typed in the last IDLE_MS), and the furthest
// section they reached (`r` of `n`, from the opening to the ending). The
// server's access log is all that counts them. No cookies, nothing kept in
// the browser, and the offline file sends nothing.
const IDLE_MS = 45_000; // long enough to read a paragraph or study a figure without touching the screen
let shown = 0;
let shownSince = performance.now();
let onScreen = !document.hidden;
let activeMs = 0;
let lastActive = performance.now();
const reached = new Map<number, { at: number; of: number }>();

function count(episode: number): void {
  if (import.meta.env.MODE !== "web") return;
  if (onScreen) reportTime();
  shown = episode;
  startStretch();
  hit(`e=${episode}&l=${lang()}`);
}

function startStretch(): void {
  shownSince = lastActive = performance.now();
  activeMs = 0;
}

function noteActivity(): void {
  if (!onScreen) return;
  const now = performance.now();
  activeMs += Math.min(now - lastActive, IDLE_MS);
  lastActive = now;
}

function reportTime(): void {
  noteActivity();
  const seconds = Math.round((performance.now() - shownSince) / 1000);
  const active = Math.min(seconds, Math.round(activeMs / 1000));
  const r = reached.get(shown);
  if (shown && seconds > 0) hit(`e=${shown}&t=${seconds}&a=${active}${r ? `&r=${r.at}&n=${r.of}` : ""}`);
}

/** Records the furthest section of an episode the reader has scrolled to. */
function noteSection(episode: number, at: number, of: number): void {
  reached.set(episode, { at: Math.max(at, reached.get(episode)?.at ?? 0), of });
}

function hit(query: string): void {
  const url = `${import.meta.env.BASE_URL}hit?${query}`;
  // A beacon still goes out while the page is closing or the app is put away.
  if (!navigator.sendBeacon?.(url)) fetch(url, { cache: "no-store", keepalive: true }).catch(() => {});
}

// Browsers differ in which of these they fire, and in what order, when the
// page is put away, closed or left, and when it comes back.
function setOnScreen(on: boolean): void {
  if (onScreen && !on) reportTime();
  if (on && !onScreen) startStretch();
  onScreen = on;
}

if (import.meta.env.MODE === "web") {
  document.addEventListener("visibilitychange", () => setOnScreen(!document.hidden));
  addEventListener("pagehide", () => setOnScreen(false));
  addEventListener("pageshow", () => setOnScreen(!document.hidden));
  for (const type of ["scroll", "wheel", "pointerdown", "pointermove", "touchstart", "keydown"])
    document.addEventListener(type, noteActivity, { capture: true, passive: true });
}

function openIndex(): void {
  const index = document.getElementById("index")!;
  index.focus({ preventScroll: true });
  index.scrollIntoView();
}

function renderHome(): void {
  const l = lang();
  const home = HOME[l];
  document.title = `${COURSE[l]} · ${home.kicker}`;
  const eps = episodes();
  const available = new Set(eps.map((e) => e.number));
  const done = doneSet();
  const next = eps.find((e) => !done.has(e.number)) ?? eps[0];
  const start = done.size ? tr(`接着看${epName(next.number)}`, next.number === BONUS ? "Continue · Bonus" : `Continue · Ep. ${next.number}`) : tr("开始第一集", "Start episode 1");
  app.innerHTML = `
<main class="home">
  <div class="masthead">
    <div class="brand">${rosette}${home.kicker}</div>
    <button class="contents" type="button">${contents}<span>${tr("课程目录", "Episodes")}</span></button>
    ${langSwitch("home-lang")}
    <a class="source" href="${REPO}" target="_blank" rel="noopener" aria-label="GitHub" title="${tr("源代码在 GitHub 上", "Source on GitHub")}">${github}</a>
  </div>
  <header class="cover">
    <div class="cover-page">
      <picture>
        <source media="(max-width: 820px)" srcset="${plate("jellyfish-narrow")}">
        <img src="${plate("jellyfish")}" width="1280" height="660" fetchpriority="high" alt="${tr("橙红色的钵水母，细长的触手随水飘动", "A vermilion jellyfish trailing long, fine tentacles")}">
      </picture>
      <div class="intro">
        <div class="eyebrow" lang="en">${tr("Four Billion Years", "An interactive course")}</div>
        <h1>${tr(COURSE.zh, "Four Billion <br>Years")}</h1>
        <p>${home.pitch}</p>
        <div class="actions">
          <a class="start" href="#/ep/${next.number}" title="${next.title}">${start}${arrow}</a>
          <span>${home.meta}</span>
        </div>
      </div>
      <div class="plate-label">${tr("钵水母", "Jellyfish")}<i lang="la">Scyphozoa</i></div>
    </div>
  </header>
  <section class="prologue">
    <div class="foreword">${tr("引子", "Prologue")}</div>
    ${home.intro}
  </section>
  <section class="home-map" id="index" tabindex="-1">
    <h2>${tr("课程地图", "Course map")}</h2>
    ${courseMap(available, done)}
  </section>
  <nav class="home-list" aria-label="${tr("课程目录", "Episodes")}">${episodeList(available, done)}</nav>
</main>`;
  app.querySelector(".contents")!.addEventListener("click", openIndex);
  wireMap(app);
}

function renderEpisode(ep: Episode): void {
  const l = lang();
  const title = `${epName(ep.number)} · ${ep.title}`;
  document.title = `${title} · ${COURSE[l]}`;
  const sections = [ep.opening, ...ep.acts, ep.ending];
  const label = (i: number) =>
    i === 0 ? tr("开场", "Opening") : i === sections.length - 1 ? tr("尾声", "Ending") : tr(`第${ZH_NUM[i]}幕`, `Act ${i}`);
  const toc = tr("本集各幕", "Acts in this episode");
  const menu = tr("课程目录", "Episodes");
  const done = doneSet();
  const started = new Set(PLAN.map((p) => p.number).filter((n) => !done.has(n) && store.get(`place.${n}`, null)));
  const links = sections.map((s, i) => `<a href="#a${i}" data-i="${i}" title="${s.title.replaceAll('"', "&quot;")}"><span>${label(i)}</span></a>`).join("");
  const previous = episodes().find((e) => e.number === ep.number - 1);
  const nextPlan = PLAN.find((p) => p.number === ep.number + 1);
  const nextEp = episodes().find((e) => e.number === ep.number + 1);
  const nextKicker = (n: number) => (n === BONUS ? tr("还有一集番外", "One more episode · Bonus") : `${tr("下一集", "Next")} · ${epName(n)}`);
  const nextCard = nextEp
    ? `<a class="next-card" href="#/ep/${nextEp.number}">
        <span class="next-kicker">${nextKicker(nextEp.number)}</span><span class="next-title">${nextEp.title}</span>
        <span class="next-line">${nextEp.subtitle}</span><span class="next-go">${tr("继续", "Go on")}${arrow}</span>
        ${specimen(nextEp.number, true)}
      </a>`
    : nextPlan
      ? `<div class="next-card later"><span class="next-kicker">${nextKicker(nextPlan.number)}</span><span class="next-title">${nextPlan.title[l]}</span><span class="next-line">${nextPlan.line[l]}</span><span class="next-go">${tr("还在制作", "Still in the works")}</span></div>`
      : "";
  app.innerHTML = `
<header class="topbar">
  <div class="masthead">
    <a href="#/" class="brand tb-home" title="${tr("回到首页", "Home")}">${rosette}${COURSE[l]}</a>
    <span class="tb-ep">${title}</span>
    <button type="button" class="contents" popovertarget="episodes">${contents}<span>${menu}</span></button>
    <nav popover id="episodes" aria-label="${menu}">
      ${episodeMenu(ep.number, new Set(episodes().map((e) => e.number)), done, started)}
      <a class="menu-map" href="#/index">${tr("课程地图", "Course map")}${arrow}</a>
    </nav>
    ${langSwitch("tb-lang")}
  </div>
  <div class="tb-progress"><div></div></div>
</header>
<header class="ep-hero">
  <div class="title-page">
    <div class="book">
      <div class="number">${epName(ep.number)}<span>${clock}${ep.minutes} ${tr("分钟", "min")}</span></div>
      <h1>${displayTitle(ep)}</h1>
      <div class="ep-sub">${ep.subtitle}</div>
    </div>
    ${specimen(ep.number)}
  </div>
</header>
<main class="episode">
  <nav class="tb-acts rail" aria-label="${toc}">${links}</nav>
  <article>
  ${sections
    .map(
      (s, i) => `<section class="act" id="a${i}" data-i="${i}" tabindex="-1">
    <h2><span class="act-label">${label(i)}</span>${s.title}</h2>
    ${s.html}
  </section>`,
    )
    .join("")}
  <footer class="ep-close">
    <div class="keep">${rosette}<div class="keep-label">${tr("如果这一集只留下一句话", "If you keep one sentence from this episode")}</div><p>${ep.keep}</p></div>
    <details class="refs" id="notes"><summary>${tr("出处，以及哪些地方要打个问号", "Sources, and where to add a question mark")}</summary>
      <h3>${tr("哪些地方要打个问号", "Where to add a question mark")}</h3>
      <ul class="caveats">${ep.caveats.map((c) => `<li><span class="cv cv-${c.kind}">${tr(...CAVEAT_LABEL[c.kind])}</span>${c.text}</li>`).join("")}</ul>
      <h3>${tr("参考文献", "References")}</h3>
      <ol class="sources">${ep.sources.map((r) => `<li>${r}</li>`).join("")}</ol>
    </details>
    ${nextCard}
    <nav class="back-links">
      ${previous ? `<a href="#/ep/${previous.number}">← ${tr("上一集", "Previous")} · ${previous.title}</a>` : ""}
      <a class="back-map" href="#/index">${contents}${tr("课程地图", "Course map")}</a>
    </nav>
  </footer>
  </article>
</main>`;
  wireEpisode(ep);
}

// ---------- language ----------

/** A button that switches to the other language. */
function langSwitch(cls: string): string {
  const action = tr("Read in English", "切换到中文");
  return `<button type="button" class="lang-switch ${cls}" lang="${tr("en", "zh-CN")}" aria-label="${action}" title="${action}">
    <span lang="zh-CN">中</span><span lang="en">EN</span>
  </button>`;
}

/** Re-renders the page in the other language and keeps the reader's place. */
function switchLang(): void {
  const place = app.querySelector(".episode") ? readingPlace() : null;
  setLang(lang() === "zh" ? "en" : "zh");
  // On the web, move to the other language's entry page (without reloading),
  // so a link copied now opens in the language the reader is using.
  if (import.meta.env.MODE === "web") history.replaceState(null, "", `${import.meta.env.BASE_URL}${lang() === "en" ? "en/" : ""}${location.hash}`);
  route(place);
}

// ---------- reading place ----------

/**
 * Where the reader is, as a landmark that exists in both languages (an act
 * heading, a bet or a figure) and how far they are from it towards the next
 * one. Unlike a pixel offset, this survives reveals opening, figures
 * mounting and a change of language.
 */
interface Place {
  key: string;
  frac: number;
}

/** The reading line: this far down the window counts as "here". */
const READ_LINE = 0.4;

/**
 * The landmarks on screen, in page order. Figures inside an unopened bet
 * answer still count towards the numbering, but have no position, so they
 * are left out.
 */
function landmarks(): { key: string; el: HTMLElement }[] {
  const seen: Record<string, number> = {};
  return [...app.querySelectorAll<HTMLElement>(".act, .bet, [data-sim]")]
    .map((el) => {
      const base = el.classList.contains("act") ? `act:${el.dataset.i}` : el.classList.contains("bet") ? `bet:${el.dataset.bet}` : `sim:${el.dataset.sim}`;
      seen[base] = (seen[base] ?? 0) + 1;
      return { key: `${base}:${seen[base]}`, el };
    })
    .filter((m) => m.el.getClientRects().length);
}

function readingPlace(): Place | null {
  const line = scrollY + innerHeight * READ_LINE;
  const marks = landmarks().map((m) => ({ key: m.key, top: m.el.getBoundingClientRect().top + scrollY }));
  let k = -1;
  while (k + 1 < marks.length && marks[k + 1].top <= line) k++;
  if (k < 0) return null;
  const next = marks[k + 1]?.top ?? document.documentElement.scrollHeight;
  return { key: marks[k].key, frac: Math.max(0, Math.min(1, (line - marks[k].top) / Math.max(1, next - marks[k].top))) };
}

/** How long a jump to a saved place is held while figures and fonts settle. */
const SETTLE_MS = 1500;
let stopSettling = () => {};

/**
 * Scrolls to a saved place and holds it there while the page settles: figures
 * mount as they come near and fonts arrive, changing the height above the
 * landmark. Holding stops after SETTLE_MS, on a new page, or as soon as the
 * reader (or anything else) scrolls, so it never fights them.
 */
function goToPlace(place: Place): void {
  stopSettling();
  const root = document.documentElement;
  let at = -1;
  const jump = () => {
    const marks = landmarks();
    const k = marks.findIndex((m) => m.key === place.key);
    if (k < 0) return;
    const top = marks[k].el.getBoundingClientRect().top + scrollY;
    const next = marks[k + 1] ? marks[k + 1].el.getBoundingClientRect().top + scrollY : root.scrollHeight;
    window.scrollTo({ top: top + place.frac * (next - top) - innerHeight * READ_LINE, behavior: "auto" });
    at = scrollY;
  };
  const onScroll = () => Math.abs(scrollY - at) > 2 && stopSettling();
  const input = ["wheel", "touchstart", "pointerdown", "keydown"];
  const resized = new ResizeObserver(jump);
  const timer = setTimeout(() => stopSettling(), SETTLE_MS);
  stopSettling = () => {
    resized.disconnect();
    clearTimeout(timer);
    removeEventListener("scroll", onScroll);
    for (const type of input) removeEventListener(type, stopSettling, true);
    root.style.overflowAnchor = "";
    stopSettling = () => {};
  };
  // The browser's own scroll anchoring would move the page as well.
  root.style.overflowAnchor = "none";
  jump();
  resized.observe(app);
  addEventListener("scroll", onScroll, { passive: true });
  for (const type of input) addEventListener(type, stopSettling, { capture: true, passive: true });
}

/**
 * Opens an episode where this reader last stopped in it, with a note that
 * offers the top instead. The opening's first stretch counts as the top.
 */
function resume(ep: Episode): void {
  const saved = store.get<Place | null>(`place.${ep.number}`, null);
  if (!saved || saved.key === "act:0:1") return;
  goToPlace(saved);
  const note = document.createElement("div");
  note.className = "resume";
  note.role = "status";
  note.innerHTML = `<span>${tr("接着上次看到的地方", "Where you left off")}</span><button type="button">${tr("从头看", "From the top")}</button>`;
  note.querySelector("button")!.addEventListener("click", () => {
    stopSettling();
    store.set(`place.${ep.number}`, null);
    window.scrollTo(0, 0);
    note.remove();
  });
  document.body.appendChild(note);
  setTimeout(() => note.remove(), 7000);
}

document.addEventListener("click", (e) => {
  if ((e.target as HTMLElement).closest?.(".lang-switch")) switchLang();
});

// ---------- behaviour ----------

function wireEpisode(ep: Episode): void {
  const root = app.querySelector<HTMLElement>(".episode")!;
  markTerms(root, ep.number);
  wireBets(root, ep);
  mountSimsLazily(root);
  wireProgress(ep);
  const close = root.querySelector<HTMLElement>(".keep")!;
  new IntersectionObserver((entries, obs) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    const done = doneSet();
    done.add(ep.number);
    store.set("done", [...done]);
    obs.disconnect();
  }).observe(close);
  // The act rail's links must not replace the episode route in the URL.
  app.querySelectorAll<HTMLAnchorElement>(".rail a").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const target = document.getElementById(a.hash.slice(1))!;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }),
  );
  wireMenu();
}

/** The episode menu opens with the episode being read in view, and any choice closes it. */
function wireMenu(): void {
  const menu = app.querySelector<HTMLElement>("#episodes")!;
  menu.addEventListener("toggle", (e) => {
    if ((e as ToggleEvent).newState !== "open") return;
    const here = menu.querySelector<HTMLElement>("[aria-current]")!;
    menu.scrollTop = here.offsetTop - (menu.clientHeight - here.offsetHeight) / 2;
  });
  menu.addEventListener("click", (e) => (e.target as Element).closest("a") && menu.hidePopover());
}

function wireBets(root: HTMLElement, ep: Episode): void {
  const picks = store.get<Record<string, number>>(`bets.${ep.number}`, {});
  const skipped = new Set(store.get<string[]>(`skipped.${ep.number}`, []));
  root.querySelectorAll<HTMLElement>(".bet").forEach((b) => {
    const id = b.dataset.bet!;
    const opts = b.querySelector<HTMLElement>(".bet-opts")!;
    for (const i of BET_ORDER[`${ep.number}.${id}`] ?? []) opts.appendChild(opts.querySelector(`[data-i="${i}"]`)!);
    const reveal = b.querySelector<HTMLElement>(".bet-reveal")!;
    const skip = b.querySelector<HTMLElement>(".bet-skip")!;
    const open = () => {
      reveal.hidden = false;
      skip.hidden = true;
      b.classList.add("revealed");
    };
    const choose = (i: number, save: boolean) => {
      b.querySelectorAll<HTMLElement>(".bet-opt").forEach((o) => o.classList.toggle("picked", Number(o.dataset.i) === i));
      b.querySelectorAll<HTMLElement>(".bet-reply").forEach((r) => (r.hidden = Number(r.dataset.i) !== i));
      open();
      if (save) {
        picks[id] = i;
        store.set(`bets.${ep.number}`, picks);
      }
    };
    b.querySelectorAll<HTMLElement>(".bet-opt").forEach((o) => o.addEventListener("click", () => choose(Number(o.dataset.i), true)));
    skip.addEventListener("click", () => {
      open();
      skipped.add(id);
      store.set(`skipped.${ep.number}`, [...skipped]);
    });
    if (id in picks) choose(picks[id], false);
    else if (skipped.has(id)) open();
  });
}

function mountSimsLazily(root: HTMLElement): void {
  const obs = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        obs.unobserve(el);
        const s = SIMS[el.dataset.sim!];
        if (!s) continue;
        try {
          s.mount(el, el.dataset);
        } catch (err) {
          console.error(`figure ${el.dataset.sim} failed`, err);
          el.insertAdjacentHTML("afterbegin", `<div class="sim-error">${tr("这个图出了点问题，跳过它也不影响往下读。", "Something went wrong with this figure. You can skip it and keep reading.")}</div>`);
        }
      }
    },
    { rootMargin: "600px 0px" },
  );
  root.querySelectorAll<HTMLElement>("[data-sim]").forEach((el) => obs.observe(el));
}

function wireProgress(ep: Episode): void {
  const bar = app.querySelector<HTMLElement>(".tb-progress div")!;
  const dots = [...app.querySelectorAll<HTMLElement>(".tb-acts a[data-i]")];
  const acts = [...app.querySelectorAll<HTMLElement>(".act")];
  let saveTimer = 0;
  let currentAct = -1;
  const update = (save: boolean) => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const progress = Math.min(1, scrollY / Math.max(1, max));
    let cur = 0;
    acts.forEach((a, i) => {
      if (a.getBoundingClientRect().top < innerHeight * 0.4) cur = i;
    });
    bar.style.transform = `scaleX(${progress})`;
    noteSection(ep.number, cur, acts.length - 1);
    if (cur !== currentAct) {
      currentAct = cur;
      for (const d of dots) {
        const i = Number(d.dataset.i);
        if (i === cur) d.setAttribute("aria-current", "location");
        else d.removeAttribute("aria-current");
        d.classList.toggle("past", i < cur);
      }
    }
    if (!save) return;
    clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      // The top of the page is where every visit starts, so it never replaces a bookmark.
      if (!bar.isConnected || scrollY < 200) return;
      const place = readingPlace();
      if (place) store.set(`place.${ep.number}`, place);
    }, 400);
  };
  const onScroll = () => {
    if (!document.body.contains(bar)) window.removeEventListener("scroll", onScroll);
    else update(true);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  update(false);
}

// Hover notes for terms and evidence labels: one floating card, shown on
// hover or focus, toggled by tap on touch screens.
function wireNotes(): void {
  const tip = document.createElement("div");
  tip.className = "tip";
  tip.hidden = true;
  tip.id = "gloss";
  tip.role = "tooltip";
  document.body.appendChild(tip);
  let owner: HTMLElement | null = null;
  const show = (el: HTMLElement) => {
    owner?.removeAttribute("aria-describedby");
    owner = el;
    el.setAttribute("aria-describedby", tip.id);
    tip.textContent = el.dataset.note ?? "";
    tip.hidden = false;
    const r = el.getBoundingClientRect();
    const w = Math.min(320, innerWidth - 24);
    tip.style.width = `${w}px`;
    const left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2));
    tip.style.left = `${left + scrollX}px`;
    const below = r.top < tip.offsetHeight + 80;
    tip.style.top = `${(below ? r.bottom + 8 : r.top - tip.offsetHeight - 8) + scrollY}px`;
  };
  const hide = () => {
    owner?.removeAttribute("aria-describedby");
    owner = null;
    tip.hidden = true;
  };
  const target = (e: Event) => (e.target as HTMLElement).closest?.<HTMLElement>("[data-note]") ?? null;
  document.addEventListener("pointerover", (e) => {
    const el = target(e);
    if (el && (e as PointerEvent).pointerType === "mouse") show(el);
  });
  document.addEventListener("pointerout", (e) => {
    const el = target(e);
    if (el && el === owner && (e as PointerEvent).pointerType === "mouse") hide();
  });
  document.addEventListener("focusin", (e) => {
    const el = target(e);
    if (el) show(el);
  });
  document.addEventListener("focusout", hide);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") hide();
  });
  window.addEventListener("hashchange", hide);
  window.addEventListener("resize", hide);
  document.addEventListener("click", (e) => {
    const el = target(e);
    if (el && el !== owner) show(el);
    else if (!el) hide();
  });
}

wireNotes();
// Episodes choose their own scroll position (resume), so the browser mustn't restore one.
history.scrollRestoration = "manual";
window.addEventListener("hashchange", () => route());
route();
