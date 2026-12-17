import "./styles.css";
import type { Episode } from "./content/types";
import { PLAN } from "./content/types";
import { ep1 } from "./content/ep1";
import { ep2 } from "./content/ep2";
import { courseMap, episodeList } from "./content/map";
import * as assembly from "./sims/assembly";
import * as blindspot from "./sims/blindspot";
import * as brownian from "./sims/brownian";
import * as diffusion from "./sims/diffusion";
import * as drift from "./sims/drift";
import * as freerider from "./sims/freerider";
import * as growth from "./sims/growth";
import * as landscape from "./sims/landscape";
import * as oxygen from "./sims/oxygen";
import * as pool from "./sims/pool";
import * as threshold from "./sims/threshold";

const EPISODES: Episode[] = [ep1, ep2];
const SIMS: Record<string, { mount: (el: HTMLElement, data: DOMStringMap) => void }> = {
  assembly,
  blindspot,
  brownian,
  diffusion,
  drift,
  freerider,
  growth,
  landscape,
  oxygen,
  pool,
  threshold,
};
const COURSE = "四十亿年";
const ORDINAL = ["开场", "第一幕", "第二幕", "第三幕", "第四幕", "第五幕", "第六幕"];
const EP_NAME = ["", "第一集", "第二集", "第三集", "第四集", "第五集", "第六集", "第七集", "第八集", "第九集", "第十集", "第十一集", "第十二集", "第十三集"];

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
  const ep = m ? EPISODES.find((e) => e.number === Number(m[1])) : undefined;
  window.scrollTo(0, 0);
  document.querySelector(".resume")?.remove();
  if (ep) renderEpisode(ep);
  else renderHome();
}

function renderHome(): void {
  document.title = `${COURSE} · 一门从第一性原理讲起的生物课`;
  const available = new Set(EPISODES.map((e) => e.number));
  const done = doneSet();
  const next = EPISODES.find((e) => !done.has(e.number)) ?? EPISODES[0];
  app.innerHTML = `
<main class="home">
  <header class="home-hero">
    <div class="kicker">一门从第一性原理讲起的生物课</div>
    <h1>${COURSE}</h1>
    <p class="lede">中学的生物课，常常像一堆要背的零散知识点。这门课换一种讲法：沿着一条线，从大约四十亿年前第一个会复制自己的东西讲起，一直讲到你今天的身体。</p>
    <p class="lede">每一集都从一个你能亲手试的现象开始，讲清它背后的道理和来历。具体的名词和细节，以后随时可以问 AI；这里讲的是把它们串起来的那条线。</p>
    <a class="btn btn-primary btn-big" href="#/ep/${next.number}">${done.size ? "接着看" : "从这里开始"}：${EP_NAME[next.number]} · ${next.title}</a>
    <div class="home-meta">全程约 10 小时，13 集，每集 40 到 60 分钟，可以随时停下。现在可以看前两集。</div>
  </header>
  <section class="home-map">
    ${courseMap(available, done)}
  </section>
  <section class="home-list">${episodeList(available, done)}</section>
</main>`;
}

function renderEpisode(ep: Episode): void {
  document.title = `${EP_NAME[ep.number]} · ${ep.title} · ${COURSE}`;
  const sections = [ep.opening, ...ep.acts, ep.ending];
  const label = (i: number) => (i === 0 ? "开场" : i === sections.length - 1 ? "尾声" : ORDINAL[i]);
  const nextPlan = PLAN.find((p) => p.number === ep.number + 1);
  const nextEp = EPISODES.find((e) => e.number === ep.number + 1);
  const nextCard = nextEp
    ? `<a class="next-card" href="#/ep/${nextEp.number}"><span class="next-kicker">下一集 · ${EP_NAME[nextEp.number]}</span><span class="next-title">${nextEp.title}</span><span class="next-line">${nextEp.subtitle}</span><span class="next-go">继续 →</span></a>`
    : nextPlan
      ? `<div class="next-card later"><span class="next-kicker">下一集 · ${EP_NAME[nextPlan.number]}</span><span class="next-title">${nextPlan.title}</span><span class="next-line">${nextPlan.line}</span><span class="next-go">还在制作</span></div>`
      : "";
  app.innerHTML = `
<div class="topbar">
  <a href="#/" class="tb-home" title="回到课程地图">${COURSE}</a>
  <span class="tb-ep">${EP_NAME[ep.number]} · ${ep.title}</span>
  <nav class="tb-acts">${sections.map((s, i) => `<a href="#a${i}" data-i="${i}" title="${label(i)} · ${s.title}"></a>`).join("")}</nav>
  <div class="tb-progress"><div></div></div>
</div>
<main class="episode">
  <header class="ep-hero">
    <div class="kicker">${EP_NAME[ep.number]}</div>
    <h1>${ep.title}</h1>
    <div class="ep-sub">${ep.subtitle}</div>
    <div class="ep-meta">约 ${ep.minutes} 分钟 · 遇到带下划线的词，指上去就能看到解释 · 句末的小标签表示这句话有多确定：
      <span class="ev ev-solid" tabindex="0" data-note="有大量独立的证据，几乎没有争议。">确立</span>
      <span class="ev ev-main" tabindex="0" data-note="多数研究者接受，细节还在研究。">主流</span>
      <span class="ev ev-debated" tabindex="0" data-note="研究者之间有明显分歧。">有争议</span>
      <span class="ev ev-hypo" tabindex="0" data-note="有道理，但证据还不够。">假说</span>
      <span class="ev ev-est" tabindex="0" data-note="粗略的估算，数量级可信，具体数字因来源而异。">估计</span>
    </div>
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
    <div class="keep"><div class="keep-label">如果这一集只留下一句话</div><p>${ep.keep}</p></div>
    <details class="hooks"><summary>以后想深挖，可以拿这些词去问 AI</summary>
      <ul>${ep.hooks.map(([w, where]) => `<li><b>${w}</b><span>${where}</span></li>`).join("")}</ul>
    </details>
    ${nextCard}
    <a class="back-map" href="#/">← 回到课程地图</a>
  </section>
</main>`;
  wireEpisode(ep);
}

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
  const saved = store.get<number>(`scroll.${ep.number}`, 0);
  if (saved > 200) {
    const resume = document.createElement("button");
    resume.className = "resume";
    resume.textContent = "回到上次看到的地方 ↓";
    resume.addEventListener("click", () => {
      window.scrollTo({ top: saved, behavior: "smooth" });
      resume.remove();
    });
    document.body.appendChild(resume);
    setTimeout(() => resume.remove(), 9000);
  }
}

function wireBets(root: HTMLElement, ep: Episode): void {
  const picks = store.get<Record<string, number>>(`bets.${ep.number}`, {});
  root.querySelectorAll<HTMLElement>(".bet").forEach((b) => {
    const id = b.dataset.bet!;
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
    skip.addEventListener("click", open);
    if (id in picks) choose(picks[id], false);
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
          el.insertAdjacentHTML("afterbegin", `<div class="sim-error">这个图出了点问题，跳过它也不影响往下读。</div>`);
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
  const onScroll = () => {
    if (!document.body.contains(bar)) {
      window.removeEventListener("scroll", onScroll);
      return;
    }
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
    clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => store.set(`scroll.${ep.number}`, Math.round(scrollY)), 400);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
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
