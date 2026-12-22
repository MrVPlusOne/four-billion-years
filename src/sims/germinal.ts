import { learningResult } from "./learning-result";
import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { button, C, guide, markRestart, readout, reducedMotion, row, segmented, stage, stagePoint, stepText } from "./lib";
import { batch, NORMAL, PAIRS, ROUNDS, type RecordPoint } from "./germinal-kit";
import { closeUp, EXAMPLE, STEPS } from "./germinal-art";
import { drawResults, family, layout, names, pickBand, score, type View } from "./germinal-plot";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const report = learningResult(host);
  // Keep the caption above the plate on phones. The usual ordering rule
  // only applies when the canvas and caption share a parent.
  const out = readout(host);
  out.style.cssText = "margin:0 0 8px;line-height:24px";
  out.setAttribute("aria-live", "polite");
  const panel = row(host, "experiment-plate");
  const targets = row(panel, "");
  targets.style.position = "relative";
  const s = stage(panel, 0.88, 476, () => { positionTargets(); draw(); }, 1.44);
  const example = closeUp(s);
  const still = reducedMotion();
  const v: View = { round: 0, pair: 0, row: 0, focus: -1, single: false, show: true };
  let seed = EXAMPLE, rate = NORMAL;
  let groups = batch(seed);
  let previous: RecordPoint[][][] | undefined;
  let step = 0, progress = 1, elapsed = 0;
  let stepping = false;
  const guided = () => step < STEPS;
  const ctl = row(host);
  const play = stepPlayer(ctl, false, on => {
    stepping = false;
    if (!on) return;
    if (!guided() && v.round === ROUNDS) reset();
    if (progress === 1) advance();
  });
  const next = button(ctl, "", () => {
    play.set(false);
    if (!guided() && v.round === ROUNDS) reset();
    else advance();
  }, "btn-primary");
  const back = button(ctl, tr("上一步", "Back"), () => {
    play.set(false);
    step--;
    progress = 1;
    refresh();
  });
  const rewind = button(ctl, "↺", () => {
    play.set(false);
    reset();
  });
  rewind.setAttribute("aria-label", tr("回到这一批的第 0 轮", "Rewind this batch"));
  markRestart(rewind, true);
  const more = button(ctl, tr("换一批", "New set"), () => {
    seed = 1 + Math.floor(Math.random() * 4294967295);
    previous = undefined;
    v.focus = -1;
    reset();
    play.set(true);
  });
  const mask = button(ctl, "", () => {
    v.show = !v.show;
    v.single = false;
    refresh();
  });
  const options = row(host);
  const rates = segmented(options, tr("出错率", "Errors"), [
    { label: tr("关掉", "Off"), value: 0 },
    { label: tr("正常", "Normal"), value: NORMAL },
    { label: tr("太高", "High"), value: 0.3 },
  ], rate, value => {
    if (rate === value) return;
    rate = value;
    previous = groups.map(pair => pair.map(m => m.history));
    reset();
    play.set(true);
  });
  const detail = button(options, "", () => {
    v.single = !v.single;
    v.focus = -1;
    refresh();
  });
  const replay = button(options, tr("看例子", "Intro"), () => {
    play.set(false);
    step = 0;
    progress = 1;
    refresh();
  });
  markRestart(replay, true);
  for (const controls of [ctl, options]) {
    controls.style.gap = "4px";
    for (const b of controls.querySelectorAll("button")) {
      b.style.minHeight = "40px";
      b.style.minWidth = "40px";
      b.style.padding = "5px";
      b.style.fontSize = "13px";
    }
  }
  // Native buttons overlay the column and family marks, so the same choices
  // are reachable by touch, Tab and Enter, including very narrow bands.
  function target(name: string, action: () => void) {
    const b = button(targets, "", action);
    b.setAttribute("aria-label", name);
    b.style.cssText = "position:absolute;background:transparent;border:0;padding:0;cursor:pointer";
    return b;
  }
  const columns = Array.from({ length: PAIRS }, (_, i) => target(tr(`第 ${i + 1} 组`, `Pair ${i + 1}`), () => {
    v.pair = i;
    refresh();
  }));
  function focus(f: number) {
    v.focus = f === v.focus ? -1 : f;
    refresh();
  }
  const families = Array.from({ length: 4 }, (_, i) => target(tr(`追踪${family(i)}家`, `Trace family ${family(i)}`), () => focus(i)));
  const rows = names().map((name, i) => target(name, () => { v.row = i; refresh(); }));
  s.canvas.addEventListener("click", e => {
    if (guided() || v.single) return;
    const [x, y] = stagePoint(s, e);
    const f = pickBand(s, groups[v.pair], v.round, x, y);
    if (f >= 0) focus(f);
  });

  function positionTargets() {
    const { dx, top, left, legend } = layout(s);
    function place(b: HTMLButtonElement, x: number, y: number, w: number, h: number) {
      Object.assign(b.style, { left: x + "px", top: y + "px", width: w + "px", height: h + "px" });
    }
    columns.forEach((b, i) => place(b, 6 + i * dx, 0, dx, top));
    families.forEach((b, f) => place(b, left + f * legend, top, legend, 40));
    rows.forEach((b, i) => place(b, i * s.w / 2, top, s.w / 2, 40));
  }

  function reset() {
    groups = batch(seed);
    v.round = 0;
    elapsed = 0;
    refresh();
  }

  function advance() {
    elapsed = 0;
    if (guided()) {
      step++;
      progress = still || !guided() ? 1 : 0;
      stepping = !play.isPlaying() && progress < 1;
      if (!guided() && v.round === ROUNDS) play.set(false);
    } else {
      for (const pair of groups) for (const m of pair) m.advance(rate);
      v.round++;
      if (v.round > 1 && v.round < ROUNDS) return updatePicture();
      if (v.round === ROUNDS) play.set(false);
    }
    refresh();
  }

  function narration() {
    if (guided()) return stepText(step + 1, STEPS) + " · " + example.sentences[step];
    const [a, b] = groups[v.pair].map(m => m.history[v.round]);
    const group = tr(`第 ${v.pair + 1} 组`, `Pair ${v.pair + 1}`);
    if (!v.show) return tr("先看哪家留下的后代多，再猜猜看，哪一盘的钥匙更合？", "Which family has the most descendants? Now guess which dish has the better fit.");
    if (v.single) {
      const p = v.row ? b : a;
      const name = names()[v.row];
      return tr(`${group} · ${name}这盘平均吻合 ${score(p, -1)} 处，上面放大了其中最合的一把钥匙。`,
        `${group} · ${name} averages ${score(p, -1)} matches. The key above is one of its best.`);
    }
    if (v.focus >= 0) {
      const f = v.focus;
      const fit = (p: RecordPoint) => p.counts[f] ? tr(`平均吻合 ${score(p, f)} 处`, score(p, f)) : tr("没留下后代", "gone");
      return tr(`${group}${family(f)}家 · 竞争这盘${fit(a)}，抽签这盘${fit(b)}。再点一次看全盘。`,
        `${group}, family ${family(f)} · Mean fit in the contest ${fit(a)}, in the lottery ${fit(b)}. Tap again for all families.`);
    }
    if (v.round < 2) return tr("每列两盘，同样的四家各有 8 个细胞，上排竞争，下排抽签。色带越宽，后代越多。", "Each pair starts with eight cells per family. Contest above, lottery below. A wider band means more descendants.");
    if (v.round === ROUNDS) {
      const result = (p: RecordPoint) => {
        const n = p.counts.filter(count => count > 0).length;
        return tr(`剩 ${n} 家，平均吻合 ${score(p, -1)} 处`,
          `${n} ${n === 1 ? "family" : "families"}, ${score(p, -1)} matches on average`);
      };
      const hint = rate === 0 ? tr("吻合数没变，哪家变多了？", "Same fit, but which families grew?")
        : tr("点色带看一家，或关掉出错再试。", "Tap a band or try turning errors off.");
      return tr(`${group} · 竞争${result(a)}。抽签${result(b)}。${hint}`,
        `${group} · Contest (${result(a)}). Lottery (${result(b)}). ${hint}`);
    }
    const means = tr(`${group} · 平均吻合 ${score(a, -1)} 处（竞争），${score(b, -1)} 处（抽签）。`,
      `${group} · Mean fit is ${score(a, -1)} in the contest and ${score(b, -1)} in the lottery. `);
    return means + (rate === 0
      ? tr("再看色带，哪家变多了？", "Which bands grew wider?")
      : tr("点色带，单看这一家。", "Tap a band to follow one family."));
  }

  function draw() {
    const c = s.ctx;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, s.w, s.h);
    c.lineJoin = c.lineCap = "round";
    if (guided()) example.draw(step, progress);
    else drawResults(s, v, groups, previous && previous[v.pair][v.row]);
  }

  function refresh() {
    const intro = guided(), end = !intro && v.round === ROUNDS;
    const visible = (b: HTMLElement, on: boolean) => { b.style.display = on ? "" : "none"; };
    visible(back, intro);
    back.disabled = step === 0;
    visible(rewind, !intro && !end);
    rewind.disabled = v.round === 0;
    visible(more, !intro);
    visible(mask, !intro);
    visible(options, !intro);
    visible(detail, v.show);
    visible(targets, !intro);
    columns.forEach((b, i) => {
      visible(b, !v.single);
      b.setAttribute("aria-pressed", String(i === v.pair));
    });
    families.forEach((b, i) => {
      visible(b, !v.single);
      b.setAttribute("aria-pressed", String(i === v.focus));
    });
    rows.forEach((b, i) => {
      visible(b, v.single);
      b.setAttribute("aria-pressed", String(i === v.row));
    });
    for (const b of rates.buttons) b.setAttribute("aria-pressed", String(b.classList.contains("on")));
    next.textContent = intro ? (step === STEPS - 1 ? tr("看六组", "Six pairs") : tr("下一步", "Next"))
      : end ? tr("从头看", "Reset") : tr("下一轮", "Step");
    markRestart(next, end);
    mask.textContent = v.show ? tr("遮住", "Hide") : tr("揭开", "Show");
    mask.setAttribute("aria-label", v.show ? tr("遮住吻合数", "Hide fits") : tr("揭开吻合数", "Show fits"));
    detail.textContent = v.single ? tr("六组", "Pairs") : tr("单盘", "Zoom");
    updatePicture();
  }

  function result() {
    if (guided()) return stepText(step + 1, STEPS);
    const name = tr(`第 ${v.pair + 1} 组`, `Pair ${v.pair + 1}`);
    if (!v.show) return name + tr(" · 猜哪盘更合，再按揭开", " · Guess, then press Show");
    const [a, b] = groups[v.pair].map(m => m.history[v.round]);
    const what = v.focus < 0 ? name : tr(`${family(v.focus)}家`, `Family ${family(v.focus)}`);
    if (v.single) {
      const point = v.row ? b : a;
      return tr(`最合 ${point.best} · 平均 ${score(point, -1)}`, `Best ${point.best} · Mean ${score(point, -1)}`);
    }
    const top = score(a, v.focus), bottom = score(b, v.focus);
    return what + tr(` · 竞争 ${top} · 抽签 ${bottom}`, ` · Contest ${top} · Lottery ${bottom}`);
  }

  function updatePicture() {
    report(result());
    const text = narration();
    if (out.textContent !== text) {
      out.textContent = text;
      s.canvas.setAttribute("aria-label", text);
    }
    draw();
  }

  next.dataset.action = "advance";
  mask.dataset.action = "mask";
  detail.dataset.action = "detail";
  ctl.querySelector<HTMLElement>(".btn-play")!.dataset.action = "rounds";
  columns.forEach((b, i) => b.dataset.pair = String(i + 1));
  options.classList.add("experiment-controls");
  positionTargets();
  refresh();
  // The first six positions are the magnified sisters. In the overview,
  // tick 1 hides the score and ticks 2–49 reproduce the 48 draws.
  guide(el, (part, at, prior) => {
    if (prior < 0) {
      play.set(false);
      stepping = false;
      elapsed = 0;
      step = Math.min(part, STEPS);
      seed = EXAMPLE;
      rate = part === 7 ? 0 : part === 8 ? .3 : NORMAL;
      rates.set(rate);
      previous = undefined;
      groups = batch(seed);
      v.round = 0;
    }
    progress = guided() ? at / 1000 : 1;
    const round = guided() ? 0 : Math.max(0, Math.min(ROUNDS, at - 1));
    while (v.round < round) {
      for (const pair of groups) for (const m of pair) m.advance(rate);
      v.round++;
    }
    v.show = part !== STEPS || at === 0 || at >= 51;
    v.pair = part === STEPS && at >= 50 && at <= 52 ? 3 : 0;
    v.focus = -1;
    v.single = part === STEPS && at === 52;
    v.row = 0;
    refresh();
  });
  play.animate(host, dt => {
    if (!play.isPlaying() && !stepping) return;
    if (progress < 1) {
      progress = Math.min(1, progress + dt / 0.78);
      draw();
      return;
    }
    stepping = false;
    if (!play.isPlaying()) return;
    if (guided() || v.round === 0 ? play.read(dt) : (elapsed += dt) >= 0.18) advance();
  }, () => stepping && progress < 1);
}
