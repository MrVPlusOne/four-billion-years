import "./compat";
import { store } from "./storage";
import "./styles.css";
import { ZH_NUM, arrow, clock, contents, displayTitle, epName, langSwitch, rosette, specimen } from "./book";
import type { Caveat, Episode } from "./content/types";
import { BONUS, PLAN } from "./content/types";
import { COURSE, HOME } from "./content/home";
import { lang, setLang, tr } from "./i18n";
import { episodeMenu, wireMap } from "./content/map";
import { BET_ORDER } from "./content/bet-order";
import { homePage } from "./home-page";
import { filmLink } from "./films";
import { available, loadEpisode, loadSim, type Sim } from "./load";

const CAVEAT_LABEL: Record<Caveat["kind"], [string, string]> = {
  hypothesis: ["假说", "hypothesis"],
  debated: ["有争议", "debated"],
  mainstream: ["主流解释", "mainstream view"],
  estimate: ["估计", "estimate"],
  simplified: ["简化", "simplified"],
};

// ---------- saved state ----------

// The new bonus shares act numbers with an entirely different story.
// Keep bookmarks for those two stories separate, including across open tabs.
const bookmark = (n: number) => n === BONUS ? "place.future-of-life" : `place.${n}`;
const doneSet = () => new Set(store.get<number[]>("done", []));

// ---------- pages ----------

const app = document.getElementById("app")!;

const lectures = import.meta.env.LECTURES
  ? import.meta.glob<{ default: import("./content/lecture/lesson").Lesson }>("./content/lecture/episode-*.ts")
  : {};

let routing = 0;
let activeLecture: ReturnType<typeof import("./lecture").lecture> | undefined;
/** The language of the home page the entry page was built with, until something else is shown. */
let built = app.dataset.built;

/**
 * Shows the page the hash names. An episode opens where this reader last
 * stopped in it, unless `keep` gives the place to show instead (`null`: the
 * top), as when the language changes.
 */
async function route(keep?: Place | null, handoff?: import("./lecture").LecturePlace): Promise<void> {
  const m = location.hash.match(/^#\/ep\/(\d+)/);
  const n = m && available().has(Number(m[1])) ? Number(m[1]) : 0;
  const now = ++routing;
  activeLecture?.dispose();
  activeLecture = undefined;
  // A reader may already be reading the home page the entry page was built with.
  const shown = !n && built === lang();
  built = undefined;
  stopSettling();
  if (!shown) window.scrollTo(0, 0);
  document.querySelector(".resume")?.remove();
  if (!n) {
    renderHome(shown);
    if (location.hash === "#/index") openIndex();
    count(0);
    return;
  }
  renderLoading(n);
  let ep: Episode;
  let glossary: typeof import("./content/glossary");
  try {
    [ep, glossary] = await Promise.all([loadEpisode(n), import("./content/glossary")]);
  } catch (err) {
    console.error(`episode ${n} failed to load`, err);
    if (now === routing) loadFailed();
    return;
  }
  // The reader may have gone elsewhere while it loaded.
  if (now !== routing) return;
  renderEpisode(ep, glossary.markTerms);
  if (keep) goToPlace(keep);
  else if (keep === undefined) resume(ep);
  count(n);
  const loadLecture = lectures[`./content/lecture/episode-${n}.ts`];
  if (import.meta.env.LECTURES && loadLecture) {
    try {
      const [{ lecture }, { default: lesson }] = await Promise.all([import("./lecture"), loadLecture()]);
      const article = { stopSettling, resume: () => resume(ep), fromReader: keep !== undefined };
      if (now === routing) activeLecture = lecture(app, article, ep, lesson, countMode, handoff);
    } catch (err) {
      console.error("Could not load narration", err);
    }
  }
}

// Episodes are `#` links, which never reach the server, so the hosted site
// asks for a tiny empty response naming the page shown. The first one also
// says how long the reader waited, in milliseconds since they opened the
// link: until the page first showed anything (`p`, when the browser tells) and
// until the course was ready to use (`w`). While an episode is read, it reports
// each milestone the reader reaches (see watchMilestones), and when the episode
// stops being on screen (another page, tab or app put away, closed) how long
// it was on screen (`t`), how much of that the reader was active (`a`: they
// scrolled, tapped, clicked or typed in the last IDLE_MS), and the furthest
// section they reached (`r` of `n`, from the opening to the ending). The
// server's access log is all that counts them. No cookies, nothing kept in
// the browser, nothing about which bets a reader picks, and the offline file
// sends nothing.
const IDLE_MS = 45_000; // long enough to read a paragraph or study a figure without touching the screen
let shown = 0;
let shownSince = performance.now();
let onScreen = !document.hidden;
let activeMs = 0;
let lastActive = performance.now();
const reached = new Map<number, { at: number; of: number }>();
let first = true;

function count(episode: number): void {
  if (import.meta.env.MODE !== "web") return;
  if (onScreen) reportTime();
  shown = episode;
  startStretch();
  hit(`e=${episode}&l=${lang()}${first ? waited() : ""}`);
  first = false;
}

function waited(): string {
  const paint = performance.getEntriesByType?.("paint").find((e) => e.name === "first-contentful-paint");
  return `${paint ? `&p=${Math.round(paint.startTime)}` : ""}&w=${Math.round(performance.now())}`;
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

const passed = new Set<string>();

/** Count each mode once per episode and page load, only where both are available.
 * The article behind the opening choice can already have visible milestones. */
function countMode(mode: "listen" | "read"): void {
  if (import.meta.env.MODE !== "web") return;
  const key = `${shown} ${mode}`;
  if (passed.has(key)) return;
  passed.add(key);
  hit(`e=${shown}&mode=${mode}`);
}

/**
 * Reports, once per page load, each milestone of an episode as it comes into
 * the upper part of the screen: the start of every section, every bet, and the
 * opening's figures (its hook). It reports on the spot because many phone
 * browsers never send the report on leaving. Milestones are named by what
 * they are (`act:2`, `bet:octopus`, `sim:blindspot`), so they survive
 * rewrites, with their order on the page (`i`).
 */
function watchMilestones(episode: number): void {
  if (import.meta.env.MODE !== "web") return;
  const marks = [...app.querySelectorAll<HTMLElement>(".act, .bet, #a0 [data-sim]")].filter((el) => !el.closest(".bet-reveal"));
  const obs = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        obs.unobserve(el);
        const name = el.classList.contains("act") ? `act:${el.dataset.i}` : el.classList.contains("bet") ? `bet:${el.dataset.bet}` : `sim:${el.dataset.sim}`;
        if (passed.has(`${episode} ${name}`)) continue;
        passed.add(`${episode} ${name}`);
        hit(`e=${episode}&m=${encodeURIComponent(name)}&i=${marks.indexOf(el)}`);
      }
    },
    { rootMargin: "0px 0px -30% 0px" },
  );
  for (const el of marks) obs.observe(el);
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

/** The home page; `shown` when the entry page already shows it, as it was built. */
function renderHome(shown: boolean): void {
  const l = lang();
  document.title = `${COURSE[l]} · ${HOME[l].kicker}`;
  const done = doneSet();
  // The built page assumes a first visit: a returning reader's progress changes it.
  if (!shown || done.size) app.innerHTML = homePage(done);
  app.querySelector(".contents")!.addEventListener("click", openIndex);
  wireMap(app);
  if (import.meta.env.MODE === "web") prefetch(PLAN.find((p) => !done.has(p.number))?.number ?? 1);
}

/** The next episode a reader is likely to open, and its opening's figures, downloaded while they read the cover. */
function prefetch(n: number): void {
  setTimeout(() => {
    loadEpisode(n)
      .then((ep) => {
        for (const m of ep.opening.html.matchAll(/data-sim="([\w-]+)"/g)) loadSim(m[1]).catch(() => {});
      })
      .catch(() => {});
    import("./content/glossary").catch(() => {});
  }, 1500);
}

/** What a reader sees while an episode downloads. */
function renderLoading(n: number): void {
  const p = PLAN.find((q) => q.number === n)!;
  app.innerHTML = `
<header class="topbar">
  <div class="masthead"><a href="#/" class="brand tb-home" title="${tr("回到首页", "Home")}">${rosette}${COURSE[lang()]}</a></div>
</header>
<header class="ep-hero">
  <div class="title-page">
    <div class="book">
      <div class="number">${epName(n)}</div>
      <h1>${displayTitle({ number: n, title: p.title[lang()] })}</h1>
      <div class="ep-sub">${p.line[lang()]}</div>
    </div>
  </div>
</header>
<main class="episode"><p class="loading" role="status">${tr("正在载入……", "Loading…")}</p></main>`;
}

function loadFailed(): void {
  const note = app.querySelector(".loading")!;
  note.innerHTML = `${tr("没有载入成功，可能是网络断了。", "This episode didn’t load. The connection may have dropped.")} <button type="button">${tr("再试一次", "Try again")}</button>`;
  // Reloading also fetches a newer release if one replaced the files this page knew.
  note.querySelector("button")!.addEventListener("click", () => location.reload());
}

type MarkTerms = typeof import("./content/glossary").markTerms;

function renderEpisode(ep: Episode, markTerms: MarkTerms): void {
  const l = lang();
  const title = `${epName(ep.number)} · ${ep.title}`;
  document.title = `${title} · ${COURSE[l]}`;
  const sections = [ep.opening, ...ep.acts, ep.ending];
  const label = (i: number) =>
    i === 0 ? tr("开场", "Opening") : i === sections.length - 1 ? tr("尾声", "Ending") : tr(`第${ZH_NUM[i]}幕`, `Act ${i}`);
  const toc = tr("本集各幕", "Acts in this episode");
  const menu = tr("课程目录", "Episodes");
  const done = doneSet();
  const started = new Set(PLAN.map((p) => p.number).filter((n) => !done.has(n) && store.get(bookmark(n), null)));
  const links = sections.map((s, i) => `<a href="#a${i}" data-i="${i}" title="${s.title.replace(/"/g, "&quot;")}"><span>${label(i)}</span></a>`).join("");
  const open = available();
  const previous = PLAN.find((p) => p.number === ep.number - 1 && open.has(p.number));
  const nextPlan = PLAN.find((p) => p.number === ep.number + 1);
  const nextEp = nextPlan && open.has(nextPlan.number) ? nextPlan : undefined;
  const nextKicker = (n: number) => (n === BONUS ? tr("还有一集番外", "One more episode · Bonus") : `${tr("下一集", "Next")} · ${epName(n)}`);
  const nextCard = nextEp
    ? `<a class="next-card" href="#/ep/${nextEp.number}">
        <span class="next-kicker">${nextKicker(nextEp.number)}</span><span class="next-title">${nextEp.title[l]}</span>
        <span class="next-line">${nextEp.line[l]}</span><span class="next-go">${tr("继续", "Go on")}${arrow}</span>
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
      ${episodeMenu(ep.number, open, done, started)}
      <a class="menu-map" href="#/index">${tr("课程地图", "Course map")}${arrow}</a>
    </nav>
    ${langSwitch("tb-lang")}
  </div>
  <div class="tb-progress"><div></div></div>
</header>
<header class="ep-hero">
  <div class="title-page">
    <div class="book">
      <div class="number">${epName(ep.number)}<span>${clock}${tr(`分 ${sections.length} 段，可以分几次看`, `${sections.length} parts, for several sittings`)}</span></div>
      <h1>${displayTitle(ep)}</h1>
      <div class="ep-sub">${ep.subtitle}</div>
      ${filmLink(ep.number)}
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
      ${previous ? `<a href="#/ep/${previous.number}">← ${tr("上一集", "Previous")} · ${previous.title[l]}</a>` : ""}
      <a class="back-map" href="#/index">${contents}${tr("课程地图", "Course map")}</a>
    </nav>
  </footer>
  </article>
</main>`;
  wireEpisode(ep, markTerms);
}

// ---------- language ----------

/** Re-renders the page in the other language and keeps the reader's place. */
function switchLang(): void {
  const handoff = activeLecture?.place();
  const place = app.querySelector(".classroom") ? undefined : app.querySelector(".episode") ? readingPlace() : null;
  setLang(lang() === "zh" ? "en" : "zh");
  // On the web, move to the other language's entry page (without reloading),
  // so a link copied now opens in the language the reader is using.
  if (import.meta.env.MODE === "web") history.replaceState(null, "", `${import.meta.env.BASE_URL}${lang() === "en" ? "en/" : ""}${location.hash}`);
  route(place, handoff);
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
  const saved = store.get<Place | null>(bookmark(ep.number), null);
  if (!saved || saved.key === "act:0:1") return;
  // A place in a part of the episode that has since been rewritten away: start at the top, without the note.
  if (!landmarks().some((m) => m.key === saved.key)) {
    store.set(bookmark(ep.number), null);
    return;
  }
  goToPlace(saved);
  const note = document.createElement("div");
  note.className = "resume";
  note.role = "status";
  note.innerHTML = `<span>${tr("接着上次看到的地方", "Where you left off")}</span><button type="button">${tr("从头看", "From the top")}</button>`;
  note.querySelector("button")!.addEventListener("click", () => {
    stopSettling();
    store.set(bookmark(ep.number), null);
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

function wireEpisode(ep: Episode, markTerms: MarkTerms): void {
  const root = app.querySelector<HTMLElement>(".episode")!;
  markTerms(root, ep.number);
  wireBets(root, ep);
  mountSimsLazily(root);
  wireProgress(ep);
  watchMilestones(ep.number);
  const close = root.querySelector<HTMLElement>(".keep")!;
  new IntersectionObserver((entries, obs) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    const done = doneSet();
    done.add(ep.number);
    store.set("done", [...done]);
    obs.disconnect();
    // The next episode downloads while the reader finishes this one.
    if (available().has(ep.number + 1)) loadEpisode(ep.number + 1).catch(() => {});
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
  const centre = () => {
    const here = menu.querySelector<HTMLElement>("[aria-current]")!;
    menu.scrollTop = here.offsetTop - (menu.clientHeight - here.offsetHeight) / 2;
  };
  if (!HTMLElement.prototype.hasOwnProperty("popover")) return wireOldMenu(menu, centre);
  menu.addEventListener("toggle", (e) => (e as ToggleEvent).newState === "open" && centre());
  menu.addEventListener("click", (e) => (e.target as Element).closest("a") && menu.hidePopover());
}

/**
 * Browsers from before 2023 (Safari 16, Chrome 113 and older) don't know
 * popovers and would show the menu open for good, so the button opens and
 * closes it by hand, and a choice or a tap outside it closes it.
 */
function wireOldMenu(menu: HTMLElement, centre: () => void): void {
  const button = app.querySelector<HTMLElement>("[popovertarget]")!;
  menu.hidden = true;
  button.addEventListener("click", () => {
    menu.hidden = !menu.hidden;
    if (!menu.hidden) centre();
  });
  menu.addEventListener("click", (e) => (e.target as Element).closest("a") && (menu.hidden = true));
  for (const outside of app.querySelectorAll(".ep-hero, .episode")) outside.addEventListener("click", () => (menu.hidden = true));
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
        loadSim(el.dataset.sim!).then(
          (s) => s && el.isConnected && mountSim(el, s),
          (err) => figureFailed(el, err),
        );
      }
    },
    { rootMargin: "600px 0px" },
  );
  const figures = [...root.querySelectorAll<HTMLElement>("[data-sim]")];
  figures.forEach((el) => obs.observe(el));
  // Download the episode's figures one after another in page order, ahead of the reader.
  figures.reduce((before, el) => before.then(() => loadSim(el.dataset.sim!)).catch(() => {}), Promise.resolve<unknown>(undefined));
}

function mountSim(el: HTMLElement, s: Sim): void {
  try {
    s.mount(el, el.dataset);
  } catch (err) {
    figureFailed(el, err);
  }
}

function figureFailed(el: HTMLElement, err: unknown): void {
  console.error(`figure ${el.dataset.sim} failed`, err);
  el.insertAdjacentHTML("afterbegin", `<div class="sim-error">${tr("这个图出了点问题，跳过它也不影响往下读。", "Something went wrong with this figure. You can skip it and keep reading.")}</div>`);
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
      // Opening a lecture moves figures out of the hidden article. WebKit
      // can scroll that page, but the reader hasn't changed their place.
      if (!bar.isConnected || scrollY < 200 || document.documentElement.classList.contains("presenting")) return;
      const place = readingPlace();
      if (place) store.set(bookmark(ep.number), place);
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
