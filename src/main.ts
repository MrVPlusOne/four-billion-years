import "./styles.css";
import type { Caveat, Episode } from "./content/types";
import { BONUS, PLAN } from "./content/types";
import { COURSE, HOME } from "./content/home";
import { lang, setLang, tr } from "./i18n";
import { courseMap, episodeList, wireMap } from "./content/map";
import { BET_ORDER } from "./content/bet-order";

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

function route(): void {
  const m = location.hash.match(/^#\/ep\/(\d+)/);
  const ep = m ? episodes().find((e) => e.number === Number(m[1])) : undefined;
  window.scrollTo(0, 0);
  document.querySelector(".resume")?.remove();
  if (ep) renderEpisode(ep);
  else renderHome();
}

function renderHome(): void {
  const l = lang();
  document.title = `${COURSE[l]} · ${HOME[l].kicker}`;
  const eps = episodes();
  const available = new Set(eps.map((e) => e.number));
  const done = doneSet();
  const next = eps.find((e) => !done.has(e.number)) ?? eps[0];
  app.innerHTML = `
${langSwitch("home-lang")}
<main class="home">
  <header class="home-hero">
    <div class="kicker">${HOME[l].kicker}</div>
    <h1>${COURSE[l]}</h1>
    ${HOME[l].intro}
    <a class="btn btn-primary btn-big" href="#/ep/${next.number}">${done.size ? tr("接着看", "Continue") : tr("从这里开始", "Start here")}${tr("：", ": ")}${epName(next.number)} · ${next.title}</a>
    <div class="home-meta">${HOME[l].meta(eps.length, PLAN.length)}</div>
  </header>
  <section class="home-map">
    ${courseMap(available, done)}
  </section>
  <section class="home-list">${episodeList(available, done)}</section>
</main>`;
  wireMap(app);
}

function renderEpisode(ep: Episode): void {
  const l = lang();
  document.title = `${epName(ep.number)} · ${ep.title} · ${COURSE[l]}`;
  const sections = [ep.opening, ...ep.acts, ep.ending];
  const label = (i: number) =>
    i === 0 ? tr("开场", "Opening") : i === sections.length - 1 ? tr("尾声", "Ending") : tr(`第${ZH_NUM[i]}幕`, `Act ${i}`);
  const nextPlan = PLAN.find((p) => p.number === ep.number + 1);
  const nextEp = episodes().find((e) => e.number === ep.number + 1);
  const nextKicker = (n: number) => (n === BONUS ? tr("还有一集番外", "One more: the bonus episode") : `${tr("下一集", "Next")} · ${epName(n)}`);
  const nextCard = nextEp
    ? `<a class="next-card" href="#/ep/${nextEp.number}"><span class="next-kicker">${nextKicker(nextEp.number)}</span><span class="next-title">${nextEp.title}</span><span class="next-line">${nextEp.subtitle}</span><span class="next-go">${tr("继续", "Go on")} →</span></a>`
    : nextPlan
      ? `<div class="next-card later"><span class="next-kicker">${nextKicker(nextPlan.number)}</span><span class="next-title">${nextPlan.title[l]}</span><span class="next-line">${nextPlan.line[l]}</span><span class="next-go">${tr("还在制作", "Still in the works")}</span></div>`
      : "";
  app.innerHTML = `
<div class="topbar">
  <a href="#/" class="tb-home" title="${tr("回到课程地图", "Back to the course map")}">${COURSE[l]}</a>
  <span class="tb-ep">${epName(ep.number)} · ${ep.title}</span>
  <nav class="tb-acts">${sections.map((s, i) => `<a href="#a${i}" data-i="${i}" title="${label(i)} · ${s.title}"></a>`).join("")}</nav>
  ${langSwitch("tb-lang")}
  <div class="tb-progress"><div></div></div>
</div>
<main class="episode">
  <header class="ep-hero">
    <div class="kicker">${epName(ep.number)}</div>
    <h1>${ep.title}</h1>
    <div class="ep-sub">${ep.subtitle}</div>
    <div class="ep-meta">${tr(`约 ${ep.minutes} 分钟 · 带下划线的词，指上去（手机上点一下）就能看到解释`, `About ${ep.minutes} minutes · Point at an underlined word (or tap it on a phone) to see what it means`)}</div>
  </header>
  ${sections
    .map(
      (s, i) => `<section class="act" id="a${i}" data-i="${i}">
    <h2><span class="act-label">${label(i)}</span>${s.title}</h2>
    ${s.html}
  </section>`,
    )
    .join("")}
  <section class="ep-close">
    <div class="keep"><div class="keep-label">${tr("如果这一集只留下一句话", "If you keep one sentence from this episode")}</div><p>${ep.keep}</p></div>
    <details class="refs"><summary>${tr("出处，以及哪些地方要打个问号", "Sources, and where to add a question mark")}</summary>
      <h3>${tr("哪些地方要打个问号", "Where to add a question mark")}</h3>
      <ul class="caveats">${ep.caveats.map((c) => `<li><span class="cv cv-${c.kind}">${tr(...CAVEAT_LABEL[c.kind])}</span>${c.text}</li>`).join("")}</ul>
      <h3>${tr("参考文献", "References")}</h3>
      <ol class="sources">${ep.sources.map((r) => `<li>${r}</li>`).join("")}</ol>
    </details>
    ${nextCard}
    <a class="back-map" href="#/">← ${tr("回到课程地图", "Back to the course map")}</a>
  </section>
</main>`;
  wireEpisode(ep);
}

// ---------- language ----------

/** A button that switches to the other language. */
function langSwitch(cls: string): string {
  return `<button type="button" class="lang-switch ${cls}" lang="${tr("en", "zh-CN")}" title="${tr("Read in English", "切换到中文")}">${tr("EN", "中文")}</button>`;
}

/** Re-renders the page in the other language and keeps the reader's place. */
function switchLang(): void {
  const place = app.querySelector(".episode") ? readingPlace() : null;
  setLang(lang() === "zh" ? "en" : "zh");
  // On the web, move to the other language's entry page (without reloading),
  // so a link copied now opens in the language the reader is using.
  if (import.meta.env.MODE === "web") history.replaceState(null, "", `${import.meta.env.BASE_URL}${lang() === "en" ? "en/" : ""}${location.hash}`);
  route();
  if (place) goToPlace(place);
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

function landmarks(): { key: string; el: HTMLElement }[] {
  const seen: Record<string, number> = {};
  return [...app.querySelectorAll<HTMLElement>(".act, .bet, [data-sim]")].map((el) => {
    const base = el.classList.contains("act") ? `act:${el.dataset.i}` : el.classList.contains("bet") ? `bet:${el.dataset.bet}` : `sim:${el.dataset.sim}`;
    seen[base] = (seen[base] ?? 0) + 1;
    return { key: `${base}:${seen[base]}`, el };
  });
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

/**
 * Scrolls to a saved place. Figures mount as they come near and change the
 * page's height above the landmark, so the jump is repeated once they settle.
 */
function goToPlace(place: Place): void {
  const jump = () => {
    const marks = landmarks();
    const k = marks.findIndex((m) => m.key === place.key);
    if (k < 0) return;
    const top = marks[k].el.getBoundingClientRect().top + scrollY;
    const next = marks[k + 1] ? marks[k + 1].el.getBoundingClientRect().top + scrollY : document.documentElement.scrollHeight;
    window.scrollTo({ top: top + place.frac * (next - top) - innerHeight * READ_LINE, behavior: "auto" });
  };
  jump();
  setTimeout(jump, 250);
  setTimeout(jump, 700);
}

document.addEventListener("click", (e) => {
  if ((e.target as HTMLElement).closest?.(".lang-switch")) switchLang();
});

// ---------- behaviour ----------

function wireEpisode(ep: Episode): void {
  const root = app.querySelector<HTMLElement>(".episode")!;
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
  // Act links jump without changing the route.
  app.querySelectorAll<HTMLAnchorElement>(".tb-acts a").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      document.getElementById(`a${a.dataset.i}`)?.scrollIntoView({ behavior: "smooth" });
    }),
  );
  const saved = store.get<Place | null>(`place.${ep.number}`, null);
  if (saved && saved.key !== "act:0:1") {
    const resume = document.createElement("button");
    resume.className = "resume";
    resume.textContent = tr("回到上次看到的地方 ↓", "Back to where you left off ↓");
    resume.addEventListener("click", () => {
      goToPlace(saved);
      resume.remove();
    });
    document.body.appendChild(resume);
    setTimeout(() => resume.remove(), 9000);
  }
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
  const dots = [...app.querySelectorAll<HTMLElement>(".tb-acts a")];
  const acts = [...app.querySelectorAll<HTMLElement>(".act")];
  let saveTimer = 0;
  const update = (save: boolean) => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = `${Math.min(100, (scrollY / Math.max(1, max)) * 100)}%`;
    let cur = 0;
    acts.forEach((a, i) => {
      if (a.getBoundingClientRect().top < innerHeight * 0.4) cur = i;
    });
    dots.forEach((d, i) => {
      d.classList.toggle("here", i === cur);
      d.classList.toggle("past", i < cur);
    });
    if (!save) return;
    clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      // The top of the page is where every visit starts, so it never replaces a bookmark.
      if (scrollY < 200) return;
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
  document.body.appendChild(tip);
  let owner: HTMLElement | null = null;
  const show = (el: HTMLElement) => {
    owner = el;
    tip.textContent = el.dataset.note ?? "";
    tip.hidden = false;
    const r = el.getBoundingClientRect();
    const w = Math.min(320, innerWidth - 24);
    tip.style.width = `${w}px`;
    const left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2));
    tip.style.left = `${left + scrollX}px`;
    const below = r.top < tip.offsetHeight + 16;
    tip.style.top = `${(below ? r.bottom + 8 : r.top - tip.offsetHeight - 8) + scrollY}px`;
  };
  const hide = () => {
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
  document.addEventListener("click", (e) => {
    const el = target(e);
    if (el && el !== owner) show(el);
    else if (!el) hide();
  });
}

wireNotes();
window.addEventListener("hashchange", route);
route();
