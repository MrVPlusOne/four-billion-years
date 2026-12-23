import { tr } from "../i18n";
import { loadSim } from "../load";
import { figureSelector, type Lesson } from "../content/lecture/lesson";
import { lightCup } from "../content/lecture/cup";
import { highlight } from "../lecture-stage";
import { questions } from "../content/lecture/questions";
import { easeInOut } from "../sims/lib";
import { discard, shelve } from "./kit";
import type { Moments, Shot } from "./film";
import type { Cue, Timeline } from "./timeline";

/** One change of picture or pointer, in film seconds. */
export interface Beat {
  at: number;
  cue: Cue;
  /** The drawing, "@figure:step" or painted shot on screen. Neighbours with one name share one picture. */
  picture: string;
  focus: string;
  shot?: Shot;
}

/** Something the film can show. `show` draws it as it is at a film second. */
export interface Picture {
  el: HTMLElement;
  show(t: number, beat: Beat): void;
  /** Puts back anything borrowed from the article. */
  close?(): void;
  /** Lets the picture fill the frame instead of keeping clear of the heading. */
  full?: boolean;
}

/** Seconds one picture takes to give way to the next, unless a shot says otherwise. */
const FADE = .32;

const settled = () => new Promise<void>(done => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done))));

/** Shows any second of a film. The picture depends only on that second, so
 * many browsers can each photograph their own part of the film. */
export function stage(root: HTMLElement, article: HTMLElement, lesson: Lesson, timeline: Timeline, beats: Beat[],
  headings: [number, string][], moments: Moments) {
  const name = (b: Beat) => b.picture.split(":")[0];
  const takes: { from: number; to: number; fade: number; beats: Beat[] }[] = [];
  beats.forEach((b, i) => {
    const to = beats[i + 1]?.at ?? timeline.seconds;
    const last = takes[takes.length - 1];
    if (last && name(last.beats[0]) === name(b)) {
      last.beats.push(b);
      last.to = to;
    } else takes.push({ from: b.at, to, fade: b.shot?.fade ?? FADE, beats: [b] });
  });
  const layers = new Map<number, { frame: HTMLElement; picture: Picture }>();
  const world = root.querySelector<HTMLElement>(".world")!;
  const title = root.querySelector<HTMLElement>(".title")!;
  const asks = timeline.cues.filter(c => c.think).map(cue => question(article, timeline, cue));

  function make(beat: Beat): Picture {
    if (beat.shot?.paint) return painted(beat.picture, beat.shot.paint, moments);
    if (beat.shot?.make) return beat.shot.make(moments);
    const asset = name(beat);
    if (asset.startsWith("@")) return demo(article, lesson, asset);
    if (["compare", "layers", "human", "octopus"].includes(asset)) return eyes(article, asset);
    if (asset === "genome") return borrowed(article.querySelector<HTMLElement>(".genome")!);
    if (asset === "cup") {
      const cup = lightCup();
      return { el: cup.canvas, show: (t, b) => cup.show(progress(b.cue, t), b.cue.id === "sight") };
    }
    return sketch(lesson, asset);
  }

  async function open(i: number) {
    const picture = make(takes[i].beats[0]);
    const frame = document.createElement("section");
    frame.className = picture.full ? "take full" : "take";
    frame.append(picture.el);
    world.append(frame);
    layers.set(i, { frame, picture });
    // A figure measures itself and then mounts, which takes the browser a few turns.
    const sim = picture.el.matches("[data-sim]") ? picture.el : null;
    if (sim && !sim.dataset.mounted) {
      sim.dataset.mounted = "";
      (await loadSim(sim.dataset.sim!))!.mount(sim, sim.dataset);
    }
    if (!picture.full) await settled();
  }

  /** Draw the film as it is at second `t`. */
  async function show(t: number) {
    for (let i = 0; i < takes.length; i++) {
      const { from, to, fade, beats } = takes[i];
      // A picture stays under the next one until that has covered it.
      const next = takes[i + 1];
      if (t < from || (next && t >= to + next.fade)) {
        const old = layers.get(i);
        if (old) {
          old.picture.close?.();
          old.frame.remove();
          layers.delete(i);
        }
        continue;
      }
      if (!layers.has(i)) await open(i);
      const { frame, picture } = layers.get(i)!;
      // A painted shot keeps moving while the next one covers it. A lecture figure holds its last state.
      const at = picture.full ? t : Math.min(t, to - .001);
      frame.style.zIndex = String(i);
      frame.style.opacity = String(i && fade ? easeInOut((t - from) / fade) : 1);
      picture.show(at, beats.filter(b => b.at <= at).pop() ?? beats[0]);
    }
    const now = headings.filter(([at]) => at <= t).pop() ?? [0, ""];
    if (title.textContent !== now[1]) title.textContent = now[1];
    title.style.opacity = String(easeInOut((t - now[0]) / .35));
    // While a question is open the picture makes room for the choices.
    let room = 0;
    for (const ask of asks) room = Math.max(room, ask.show(t));
    world.style.transform = room ? `translateX(${-212 * room}px)` : "";
    // Its edge melts into the paper while it moves.
    world.style.maskImage = room ? `linear-gradient(90deg, #000 calc(100% - ${260 * room}px), transparent)` : "";
    title.style.visibility = room > .02 ? "hidden" : "";
  }
  for (const ask of asks) root.append(ask.el);
  return { show, takes };
}

/** A shot painted straight onto the frame, at the film's own resolution. */
function painted(name: string, paint: NonNullable<Shot["paint"]>, moments: Moments): Picture {
  const el = document.createElement("canvas");
  const k = devicePixelRatio;
  el.width = 960 * k;
  el.height = 540 * k;
  const c = el.getContext("2d")!;
  return {
    el,
    full: true,
    show(t) {
      c.setTransform(k, 0, 0, k, 0, 0);
      c.globalAlpha = 1;
      c.clearRect(0, 0, 960, 540);
      c.save();
      c.lineCap = c.lineJoin = "round";
      shelve(name);
      paint(c, t, moments);
      c.restore();
    },
    close: () => void discard(name),
  };
}

/** How far the voice is through a cue, from 0 to 1, as the lecture's demonstrations count it. */
export function progress(cue: Cue, t: number) {
  const [a, b] = cue.voice ?? [cue.start, cue.end];
  return Math.max(0, Math.min(1, (t - a) / (b - a)));
}

function borrowed(el: HTMLElement): Picture {
  const place = document.createComment("figure");
  el.replaceWith(place);
  return { el, show() {}, close: () => place.replaceWith(el) };
}

/** A live figure from the article, driven by the same demonstration as the lecture. */
function demo(article: HTMLElement, lesson: Lesson, name: string): Picture {
  const sim = article.querySelector<HTMLElement>(figureSelector(name))!;
  const pin = document.createElement("i");
  pin.className = "mark";
  const base = borrowed(sim);
  return {
    ...base,
    show(t, beat) {
      lesson.demonstrate(sim, beat.cue.id, Number(beat.picture.split(":")[1]), progress(beat.cue, t));
      const canvas = sim.querySelector("canvas");
      if (!canvas) return;
      if (pin.parentElement !== canvas.parentElement) canvas.after(pin);
      const region = beat.focus && highlight(beat.focus, canvas.offsetWidth, canvas.offsetHeight, Number(sim.dataset.lectureTick));
      pin.hidden = !region;
      if (!region) return;
      const [x, y, w, h] = region;
      pin.style.cssText = `left:${canvas.offsetLeft + x}px;top:${canvas.offsetTop + y}px;width:${w}px;height:${h}px;opacity:${easeInOut((t - beat.at) / .4)}`;
    },
  };
}

function sketch(lesson: Lesson, name: string): Picture {
  const el = document.createElement("div");
  el.className = "sketches";
  let marks = "";
  return {
    el,
    // A change of mark fades in over the drawing it changes.
    show(t, beat) {
      if (!el.childElementCount || marks !== beat.focus) {
        const next = lesson.drawing(name, beat.focus);
        while (el.childElementCount > 1) el.firstElementChild!.remove();
        el.append(next);
        marks = beat.focus;
      }
      const top = el.lastElementChild as HTMLElement;
      top.style.opacity = String(el.childElementCount > 1 ? easeInOut((t - beat.at) / FADE) : 1);
    },
  };
}

function eyes(article: HTMLElement, name: string): Picture {
  const all = [...article.querySelectorAll<HTMLElement>(".retina")];
  const el = document.createElement("div");
  el.className = `eyes ${name}`;
  for (const i of name === "compare" ? [0, 1] : name === "octopus" ? [1] : [0]) {
    const eye = all[i].cloneNode(true) as HTMLElement;
    const svg = eye.querySelector("svg")!;
    svg.setAttribute("viewBox", name === "layers" ? "0 0 680 352" : "147 0 533 352");
    eye.insertAdjacentHTML("afterbegin", `<strong>${i ? tr("章鱼", "Octopus") : tr("人眼", "Human")}</strong>`);
    svg.insertAdjacentHTML("beforeend", POINTERS);
    el.append(eye);
  }
  return {
    el,
    show(t, beat) {
      for (const mark of el.querySelectorAll<SVGElement>(".pointer > *")) {
        const on = mark.classList.contains(beat.focus);
        mark.style.display = on ? "inline" : "none";
        if (on) mark.style.opacity = String(easeInOut((t - beat.at) / .4));
      }
    },
  };
}

const POINTERS = `<g class="pointer" fill="none" stroke-width="5" stroke-linecap="round">
  <path class="sheet" d="M180 270 Q411 282 660 270"/>
  <ellipse class="hole" cx="420" cy="214" rx="39" ry="61"/>
  <rect class="cells" x="186" y="168" width="181" height="84" rx="20"/>
  <path class="fibre" d="M213 118 Q213 61 238 61 H382 Q409 61 409 104 V161"/>
  <path class="exit" d="M412 76 V320 M397 305 L412 321 L427 305"/>
  <rect class="light" x="172" y="2" width="492" height="42" rx="14"/>
  <rect class="wiring" x="180" y="47" width="200" height="98" rx="15"/>
  <rect class="front" x="177" y="51" width="486" height="93" rx="17"/>
  <path class="behind" d="M236 139Q236 198 260 198H390Q410 198 410 225V320"/>
</g>`;

/** A question beside the picture. The choices arrive as they are spoken, wait
 * out the silence, then the answer lights up. `show` returns how much of the
 * frame it is using, from 0 to 1. */
function question(article: HTMLElement, timeline: Timeline, cue: Cue) {
  const id = cue.bet ?? cue.id;
  const bet = article.querySelector<HTMLElement>(`[data-bet="${id}"]`)!;
  const answer = questions[`${timeline.episode}.${id}`]?.[0];
  const el = document.createElement("aside");
  el.className = "question";
  const options = cue.options?.map((text, i) => ({ i, text }))
    ?? [...bet.querySelectorAll<HTMLElement>(".bet-opt")].map(o => ({ i: Number(o.dataset.i), text: o.innerHTML }));
  const right = cue.options ? cue.answer : answer;
  el.innerHTML = `<h2>${cue.ask!.replace(/，/g, "，<wbr>")}</h2><ol>${options.map((o, i) => `<li><b>${"ABCD"[i]}</b><span>${o.text}</span></li>`).join("")}</ol><i class="wait"><i></i></i>`;
  const items = [...el.querySelectorAll<HTMLElement>("li")];
  const heading = el.querySelector("h2")!;
  const wait = el.querySelector<HTMLElement>(".wait")!, left = wait.firstElementChild as HTMLElement;
  return {
    el,
    show(t: number) {
      const [ask, tell] = cue.think!;
      const from = cue.asked!;
      const room = easeInOut((t - from) / .7) * (1 - easeInOut((t - cue.end + .1) / .6));
      el.style.visibility = room ? "" : "hidden";
      if (!room) return 0;
      el.style.opacity = String(room);
      el.style.translate = `${40 * (1 - room)}px 0`;
      const lit = easeInOut((t - tell) / .35);
      heading.style.opacity = String(easeInOut((t - from - .15) / .4));
      items.forEach((li, i) => {
        const shown = easeInOut((t - from - .5 - .16 * i) / .4);
        const good = options[i].i === right;
        li.style.opacity = String(shown * (good || right == null ? 1 : 1 - .66 * lit));
        li.style.translate = `0 ${8 * (1 - shown)}px`;
        li.style.setProperty("--lit", good ? String(lit) : "0");
      });
      wait.style.opacity = String(easeInOut((t - ask) / .3) * (1 - lit));
      left.style.scale = `${1 - Math.max(0, Math.min(1, (t - ask) / (tell - ask)))} 1`;
      return room;
    },
  };
}
