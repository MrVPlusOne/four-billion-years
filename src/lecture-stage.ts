import { lang, tr } from "./i18n";
import type { Clip } from "./lecture";
import { epName } from "./book";
import { PLAN, type Episode } from "./content/types";
import { figureSelector, type Lesson } from "./content/lecture/lesson";
import type { Beat } from "./content/lecture/boards";
import { releaseDemo } from "./content/lecture/demos";
import { lightCup } from "./content/lecture/cup";

// The same live figure moves between the article and the lecture. Its controls,
// selection, canvas and lazy-load observer all belong to that one DOM node.
export function blackboard(app: HTMLElement, panel: HTMLElement, ep: Episode, lesson: Lesson, pause: () => void, answer: (skipped: boolean) => void, refresh: () => void, playhead: () => number, replay: () => void) {
  const board = panel.querySelector<HTMLElement>(".blackboard")!;
  board.innerHTML = `<div class="scene">
    <div class="scene-label"></div><h2></h2>
    <div class="drawing"></div>
  </div>`;
  const title = board.querySelector("h2")!;
  const label = board.querySelector<HTMLElement>(".scene-label")!;
  const frame = board.querySelector<HTMLElement>(".drawing")!;
  const example = panel.querySelector<HTMLButtonElement>(".example")!;
  const teacher = panel.querySelector<HTMLButtonElement>(".teacher")!;
  const pin = document.createElement("i");
  pin.className = "lecture-mark";
  const nextEpisode = PLAN.find(e => e.number === ep.number + 1);
  const eyes = [...app.querySelectorAll<HTMLElement>(".retina")];
  const genome = app.querySelector<HTMLElement>(".genome")!;
  const homes = new Map<HTMLElement, Comment>();
  let active: Clip | undefined;
  let picture = "";
  let mark = "";
  let manual = false;
  let sim: HTMLElement | undefined;
  let previous = "";
  let cup: ReturnType<typeof lightCup> | undefined;
  let animation = 0;
  const size = new ResizeObserver(() => {
    point();
    // A hand-over waits for a figure that is still mounting.
    if (panel.dataset.state === "turn" && !manual) {
      previous = "";
      refresh();
    }
  });
  const scene = board.querySelector<HTMLElement>(".scene")!;
  // Fit the whole narrated scene. In exploration only the picture can
  // shrink: measure the real space left by the full-size controls, including
  // wrapped labels. Readouts and extra notes remain reachable below it.
  const fit = new ResizeObserver(() => {
    const compact = !manual && panel.dataset.scene === "demo" && board.clientHeight > 0;
    const scale = compact ? Math.min(1, board.clientHeight / scene.offsetHeight) : 1;
    const shrink = scale < 1 && scale >= .65;
    scene.style.transform = shrink ? `scale(${scale})` : "";
    board.classList.toggle("fitted", shrink);
    if (!manual || !sim) return;
    const plots = sim.querySelectorAll<HTMLElement>(":scope > div > :is(.sim-canvas, .experiment-plate)");
    const plot = [...plots].find(el => el.offsetWidth);
    if (!plot) return;
    const rect = plot.getBoundingClientRect();
    const top = rect.top - scene.getBoundingClientRect().top;
    const results = plot.parentElement!.querySelectorAll(":scope > .experiment-result");
    const bottom = Math.max(rect.bottom, ...[...results].map(el => el.getBoundingClientRect().bottom));
    // Keep the picture legible even in landscape. The board can still scroll.
    const room = Math.max(180, Math.floor(board.clientHeight - top - (bottom - rect.bottom) - 4));
    frame.style.setProperty("--plot-height", room + "px");
    if (plot.classList.contains("experiment-plate")) {
      // Scale any overlaid buttons with the marks they belong to.
      frame.style.setProperty("--plate-scale", String(Math.min(1, room / plot.offsetHeight)));
      frame.style.setProperty("--plate-margin", Math.min(0, room - plot.offsetHeight) + "px");
    }
  });
  fit.observe(board);
  fit.observe(scene);

  // While one figure stays on the board, every heading takes the height of the
  // tallest heading shown with it. A heading that wraps on a narrow screen
  // then neither moves the figure nor changes its scale.
  const company = new Map<Beat, Set<string>>();
  let measured: Set<string> | undefined;
  let width = 0;
  function steady(beat: Beat) {
    if (!company.size) {
      const en = lang() === "en";
      let figure = "", shown = new Set<string>();
      for (const [id] of lesson.edition(en).script) {
        const [main, ...beats] = lesson.boards[id];
        for (const beat of beats) {
          const [asset] = (beat[4] ?? main).split(":");
          if (asset !== figure) shown = new Set();
          figure = asset;
          shown.add(beat[en ? 2 : 1]);
          company.set(beat, shown);
        }
      }
    }
    const shown = !manual && panel.dataset.scene === "demo" ? company.get(beat) : undefined;
    if (shown === measured && board.clientWidth === width) return;
    measured = shown;
    width = board.clientWidth;
    title.style.minHeight = "";
    if (!shown || shown.size < 2) return;
    const now = title.textContent;
    let tallest = 0;
    for (const text of shown) {
      title.textContent = text;
      tallest = Math.max(tallest, title.offsetHeight);
    }
    title.textContent = now;
    title.style.minHeight = tallest + "px";
  }

  function borrow(el: HTMLElement) {
    const place = document.createComment("figure");
    el.replaceWith(place);
    homes.set(el, place);
    frame.append(el);
  }

  function release() {
    cancelAnimationFrame(animation);
    size.disconnect();
    for (const [el, place] of homes) {
      if (el.dataset.sim) releaseDemo(el);
      el.querySelector(".pointer")?.remove();
      el.querySelector(".eye-name")?.remove();
      const svg = el.querySelector("svg[data-cut]");
      if (svg) {
        svg.setAttribute("viewBox", "0 0 680 352");
        svg.removeAttribute("data-cut");
      }
      place.replaceWith(el);
    }
    homes.clear();
    frame.textContent = "";
    sim = undefined;
    picture = "";
  }

  function showEye(i: number, numbered: boolean) {
    const el = eyes[i];
    borrow(el);
    const svg = el.querySelector("svg")!;
    // Crop the label margin inside the coordinate system, never by making an
    // oversized element that forces the second column off the screen.
    svg.setAttribute("data-cut", "");
    svg.setAttribute("viewBox", numbered ? "0 0 680 352" : "147 0 533 352");
    el.insertAdjacentHTML("afterbegin", `<strong class="eye-name">${i ? tr("章鱼", "Octopus") : tr("人眼", "Human")}</strong>`);
    svg.insertAdjacentHTML("beforeend", `<g class="pointer" fill="none" stroke-width="5" stroke-linecap="round">
      <path class="sheet" d="M180 270 Q411 282 660 270"/>
      <ellipse class="hole" cx="420" cy="214" rx="39" ry="61"/>
      <rect class="cells" x="186" y="168" width="181" height="84" rx="20"/>
      <path class="fibre" d="M213 118 Q213 61 238 61 H382 Q409 61 409 104 V161"/>
      <path class="exit" d="M412 76 V320 M397 305 L412 321 L427 305"/>
      <rect class="light" x="172" y="2" width="492" height="42" rx="14"/>
      <rect class="wiring" x="180" y="47" width="200" height="98" rx="15"/>
      <rect class="front" x="177" y="51" width="486" height="93" rx="17"/>
      <path class="behind" d="M236 139Q236 198 260 198H390Q410 198 410 225V320"/>
    </g>`);
  }

  function ask(clip: Clip) {
    const opts = document.createElement("div");
    opts.className = "bet-opts";
    // Forward to the original controls so a guess has exactly the same
    // meaning in both languages, including when storage is disabled.
    for (const option of clip.bet!.querySelectorAll<HTMLButtonElement>(".bet-opt, .bet-skip")) {
      const copy = option.cloneNode(true) as HTMLButtonElement;
      copy.hidden = false;
      copy.classList.remove("picked");
      copy.onclick = () => {
        if (panel.dataset.state === "feedback") return;
        option.click();
        const pick = copy.dataset.i;
        if (pick !== undefined) {
          copy.classList.add("chosen");
          panel.dataset.verdict = clip.answer == null ? "open" : Number(pick) === clip.answer ? "right" : "wrong";
        }
        answer(pick === undefined);
      };
      opts.append(copy);
    }
    frame.append(opts);
  }

  function point() {
    const canvas = sim?.querySelector("canvas");
    pin.hidden = true;
    if (!canvas || !mark || manual) return;
    const w = canvas.offsetWidth, h = canvas.offsetHeight;
    const region = highlight(mark, w, h, Number(sim?.dataset.lectureTick));
    if (!region) return;
    const [x, y, width, height] = region;
    pin.hidden = false;
    pin.style.cssText = `left:${canvas.offsetLeft + x}px;top:${canvas.offsetTop + y}px;width:${width}px;height:${height}px`;
  }

  function paint(clip: Clip, next: string, focus: string) {
    const [asset] = next.split(":");
    const [before] = picture.split(":");
    const isSim = asset.startsWith("@");
    const blind = asset === "@blindspot";
    const isEye = ["compare", "layers", "human", "octopus"].includes(asset);
    const sketch = !isSim && !isEye && asset !== "bet" && asset !== "genome";
    if (asset !== before || asset === "bet" && active !== clip) {
      release();
      panel.dataset.scene = blind ? "trial" : isSim ? "demo" : sketch ? "sketch" : asset;
      panel.dataset.model = isSim ? asset.slice(1) : "";
      if (isSim) {
        sim = app.querySelector<HTMLElement>(figureSelector(asset))!;
        borrow(sim);
        frame.append(pin);
        size.observe(sim);
      } else if (isEye) {
        if (asset !== "octopus") showEye(0, asset === "layers");
        if (asset === "compare" || asset === "octopus") showEye(1, false);
      } else if (asset === "bet") ask(clip);
      else if (asset === "genome") borrow(genome);
    }
    panel.dataset.focus = focus;
    const priorMark = mark;
    mark = focus;
    if (asset === "cup") {
      cup ??= lightCup();
      if (!cup.canvas.isConnected) frame.append(cup.canvas);
    } else if (sketch && (asset !== before || focus !== priorMark)) {
      frame.textContent = "";
      frame.append(lesson.drawing(asset, mark));
    }
    picture = next;
    point();
  }

  function show(clip: Clip, seconds: number, state: string, lead?: Clip) {
    if (state === "resting") {
      // Between acts the board holds only the name of the act about to begin.
      if (previous === clip.id + "/resting") return;
      previous = clip.id + "/resting";
      release();
      active = clip;
      mark = "";
      panel.dataset.scene = "act";
      panel.dataset.model = panel.dataset.focus = "";
      panel.classList.remove("exploring");
      label.textContent = clip.section ?? "";
      title.textContent = clip.chapter ?? "";
      teacher.hidden = example.hidden = true;
      return;
    }
    // Some questions have their own illustrated setup. Otherwise recreate
    // the preceding clip's final frame, even when arriving by a seek.
    const idle = state === "idle", done = state === "done";
    if (lead && !lesson.boards[clip.id].slice(1).some(b => b[4])) {
      clip = lead;
      seconds = clip.duration;
    }
    const [main, ...beats] = lesson.boards[idle ? "opening" : clip.id];
    const p = idle ? 0 : 100 * seconds / clip.duration;
    const beat = clip.bet && !idle && !lead ? beats[beats.length - 1]
      : beats.filter(([start, , , , change]) => (!lead || !clip.bet || change) &&
        (typeof start === "number" ? start : start[lang() === "en" ? 1 : 0]) <= p).pop()!;
    const [at, zh, en, focus = "", change] = beat;
    const next = change ?? main;
    const key = [clip.id, at, state, manual, !!lead].join("/");
    if (key === previous) return;
    previous = key;
    if (state !== "feedback" && panel.dataset.verdict) {
      delete panel.dataset.verdict;
      frame.querySelector(".chosen")?.classList.remove("chosen");
    }
    label.setAttribute("aria-live", next === "bet" ? "polite" : "off");
    if (active !== clip || next === "bet" && picture !== "bet" || !manual && panel.classList.contains("exploring")) board.scrollTop = 0;
    const blind = next.startsWith("@blindspot");
    const trial = blind && clip.id !== "fill";
    const turn = state === "turn";
    if (!manual) paint(clip, next, focus);
    else if (blind) panel.dataset.focus = clip.id === "dot" ? "white" : "blue";
    active = clip;
    cancelAnimationFrame(animation);
    if (!manual && (sim || next === "cup")) {
      const step = Number(next.split(":")[1]);
      sim?.setAttribute("inert", "");
      const render = () => {
        const progress = lead ? 1 : playhead() / clip.duration;
        if (sim) {
          const tick = sim.dataset.lectureTick;
          lesson.demonstrate(sim, clip.id, step, progress);
          if (sim.dataset.lectureTick !== tick && sim.dataset.sim === "nerve") point();
        }
        else cup?.show(progress, clip.id === "sight");
        if (state === "playing" && panel.isConnected) animation = requestAnimationFrame(render);
      };
      render();
    }
    // The viewer picks up from the lecturer's last frame. The blind-spot
    // trial already is the viewer's own experiment, so its picture stays.
    if (turn && !manual && sim && sim.childElementCount > 1 && !blind) {
      explore();
      previous = [clip.id, at, state, manual, !!lead].join("/");
    }
    panel.classList.toggle("exploring", manual);
    teacher.hidden = !!lead || !turn && (!sim || blind);
    teacher.textContent = turn ? (clip.turn!.result ? tr("▶ 看老师演示", "▶ Watch the demo") : tr("▶ 继续听", "▶ Continue"))
      : manual ? tr("看老师演示", "Watch the demo") : tr("↻ 重看这段演示", "↻ Replay demo");
    label.textContent = idle ? tr("四十亿年 · ", "Four Billion Years · ") + epName(ep.number)
      : done ? tr(epName(ep.number) + "完", "End of episode " + ep.number) : next === "bet" ? questionLabel(state)
      : blind && (!trial || manual) ? tr("效果示意", "What you might see")
      : trial ? tr("试一试", "Try it") : next === "compare" ? tr("视网膜切面", "Across the retina")
      : next === "human" || next === "layers" ? tr("人眼", "Human eye") : next === "octopus" ? tr("章鱼眼", "Octopus eye")
      : clip.section || ep.title;
    title.textContent = idle ? tr(zh, en)
      : manual && blind ? (clip.id === "dot" ? tr("红点的位置变白了", "White replaces the dot") : tr("缺口被补上了", "The gap fills in"))
      : manual ? tr("自己动手试一试", "Try it yourself") : tr(zh, en);
    // The closing map is a guided recap with no adjustable experiment.
    example.hidden = !!lead || turn && !blind || !sim || (blind && !trial) || sim.dataset.sim === "strand";
    example.textContent = manual ? tr("继续听讲", "Resume lecture")
      : trial ? tr("看效果示意", "Show the effect") : tr("自己试试", "Try it yourself");
    steady(beat);
    if (done) {
      const a = document.createElement("a");
      a.href = nextEpisode ? "#/ep/" + nextEpisode.number : "#/";
      a.textContent = nextEpisode ? tr("下一集 · ", "Next · ") + nextEpisode.title[lang()] + " →" : tr("回到目录", "Contents");
      title.textContent = "";
      title.append(a);
    }
  }

  function questionLabel(state: string) {
    if (state === "feedback") {
      if (panel.dataset.verdict === "right") return tr("✓ 押中了", "✓ Correct");
      if (panel.dataset.verdict === "wrong") return tr("× 没押中", "× Not quite");
      return tr("已记下你的选择", "Choice noted");
    }
    if (state === "waiting") return tr("轮到你选", "Your turn to choose");
    if (state === "paused") return tr("讲题已暂停", "Question paused");
    return tr("正在讲解", "Asking the question");
  }

  function follow() {
    if (manual && sim) releaseDemo(sim);
    manual = false;
    previous = "";
  }
  function explore() {
    manual = true;
    board.scrollTop = 0;
    if (sim && sim.dataset.sim !== "blindspot") releaseDemo(sim);
    pin.hidden = true;
  }
  teacher.onclick = replay;
  example.onclick = () => {
    if (manual) return panel.querySelector<HTMLButtonElement>(".listen")!.click();
    pause();
    explore();
    refresh();
  };
  board.onclick = event => {
    if ((event.target as Element).closest("button, a, input, select, label, .sim, .bet-opts")) return;
    // A stray tap beside the figure must not end the viewer's turn.
    if (!panel.matches('[data-state="waiting"],[data-state="feedback"],[data-state="turn"],[data-state="done"]')) panel.querySelector<HTMLButtonElement>(".listen")!.click();
  };
  return {
    show, follow, exploring: () => manual,
    dispose() { fit.disconnect(); },
    clear() { release(); follow(); active = undefined; },
  };
}

// Positions use each canvas's drawing coordinates. The mobile layout of the
// last experiment places its two plots below the pond instead of beside it.
export function highlight(mark: string, w: number, h: number, tick: number) {
  const narrow = w < 520;
  const square = (x: number, y: number, r: number) => [x - r, y - r, 2 * r, 2 * r];
  switch (mark) {
    case "start": return square(w < 540 ? w / 8 : 50, 44, 26);
    case "whale": return square(w < 540 ? w * .625 : 32 + (w - 64) * .459, 44, 26);
    case "earth": return square(w < 540 ? w * .875 : w - 50, h - 44, 26);
    case "scale": return [w * .33, h / 2 - 11, w * .34, 22];
    case "curve": return [7, h - 118, w - 14, 116];
    case "legend": return [w - 179, 1, 175, 33];
    case "far": return square(18 + .74 * (w - 36), 74, 32);
    case "valley": return square(w / 2, h - 52, 34);
    case "slope": return square(w * .325, h * .63, 28);
    case "summit": return square(18 + .24 * (w - 36), h - 36 - .6 * (h - 110), 31);
    case "fish": case "image": return [mark === "fish" ? 6 : w / 2 + 3, 27, (w - 34) / 2 + 8, (w - 34) / 3 + 8];
    case "beam": return [w * .2, 40 + (w - 34) / 3, w * .6, h - (w - 34) / 3 - 86];
    case "light-in": return [w / 2, h - 39, w / 2 - 6, 36];
    case "loop": case "throat": {
      const scale = Math.min((h - 46) / 400, w / 335);
      const vy = 145 + 182 * tick / 100;
      const top = 38 + (h - 42 - (vy + 72) * scale) / 2;
      return mark === "loop" ? square(w / 2 - 9 * scale, top + (vy + 6) * scale, 30 * scale)
        : square(w / 2 + 11 * scale, top + 98 * scale, 33 * scale);
    }
    case "original": return [7, 28, w - 14, w < 520 ? 26 : 31];
    case "errors": return [14, 66, w - 28, h - 188];
    case "ponds": return [6, h - 58, w - 12, 54];
    case "origin": return square(48, 41 + (h - 124) / 2, 20);
    case "lines": return [43, 36, w - 53, h - 114];
    case "active": return [7, 1, Math.min(w - 14, 345), 36];
    case "gene": return [w * .16, 2, w * .68, 66];
    case "share": case "rate": return narrow ? [mark === "share" ? 4 : w / 2, h - 132, w / 2 - 6, 130]
      : [w - Math.min(260, w * .35), mark === "share" ? 6 : h / 2, Math.min(260, w * .35) - 4, h / 2 - 8];
  }
}
