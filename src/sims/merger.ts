import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { button, C, easeInOut, guide, markRestart, NARROW, readout, reducedMotion, row, segmented, slider, stage, stagePoint, stepText } from "./lib";
import { chart, poolRect, waterPainter } from "./merger-art";
import { historyScene } from "./merger-history";
import { FAR, MID_Y, NEAR, Pool } from "./merger-model";

const poolSteps = [
  ["食物还在，氢气却越积越多，古菌分解食物赚不到能量，慢慢停了下来。", "As hydrogen builds up, breaking down food yields too little energy to go on."],
  ["伙伴独自待着，水里的氢气越吃越少，它也渐渐停了下来。", "Alone, the partner slows to a stop as it uses up the available hydrogen."],
  ["同在一片水里，伙伴吃掉氢气，古菌就又能靠分解食物赚到能量。", "Together, one removes hydrogen and the other can break down food again."],
  ["左右拖动圈里的伙伴，再让它停吃，看看古菌分解食物的速度怎么变。", "Drag the circled partner, then stop its uptake and watch the archaeon’s pace."],
] as const;
const story = [
  ["靠近还不等于合并，跟着圈里的细菌看看远古的一种可能。", "What might have turned the circled bacterium from a neighbour into a guest?"],
  ["远古的古菌也许伸出了长臂，缠住身旁的一只细菌。", "An ancient archaeon might have reached out and tangled its arms around a bacterium."],
  ["两条长臂合拢，把还活着的细菌裹在了里面。", "The arms close around the bacterium, which survives inside."],
  ["细菌先分成两个，等宿主也分裂时，两个新细胞各分到一个客人。", "The guest divides first, so when the host splits, each daughter gets a guest."],
  ["许多代以后，细菌的后代成了线粒体，宿主的后代也已经有了细胞核。", "Many generations later, the guests’ descendants are mitochondria in a cell with a nucleus."],
] as const;
const sceneTime = [0, 2.6, 2.6, 4.6, 3.2];

export function mount(el: HTMLElement) {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.85, 585, () => draw(), 1.15);
  const { canvas } = s;
  const pool = new Pool(), paintWater = waterPainter();
  const history = new Float64Array(144);
  const still = reducedMotion();
  const ctl = row(host), explore = row(host), frames = row(host);
  const status = readout(host);
  if (!CSS.supports("selector(:has(*))") && s.w < NARROW) host.prepend(status);
  status.setAttribute("aria-live", "polite");
  let step = 0, scene = -1, elapsed = 0;
  let automatic = false, done = false, dirty = false;
  let ticks = 0, limit = 0, credit = 0, samples = 0, time = 0;
  let drag = -1, offset = 0, approaching = false;

  const play = stepPlayer(ctl, true, playing => {
    if (!playing) {
      if (scene < 0) describeWater();
      return;
    }
    automatic = true;
    if (done) forward();
  });
  const next = button(ctl, "", () => {
    play.set(false);
    forward();
    if (!done && !still) {
      play.set(true);
      automatic = false;
    }
  }, "btn-primary");
  const toggle = button(ctl, "", () => {
    approaching = false;
    pool.consuming = !pool.consuming;
    changed();
    controls();
  });
  const back = button(ctl, tr("回到水里", "Back to the pool"), () => {
    scene = -1;
    done = false;
    play.set(!still);
    controls();
    next.focus({ preventScroll: true });
    draw();
  });
  const distance = slider(explore, {
    label: tr("近", "Near"), min: NEAR, max: FAR, step: 1, value: FAR,
    fmt: () => tr("远", "Far"),
    onInput: x => {
      distance.input.setAttribute("aria-valuetext", tr("相对距离 ", "Relative distance ") + (x - NEAR + 1));
      if (pool.partnerX === x) return;
      pool.partnerX = x;
      changed();
    },
  });
  distance.input.setAttribute("aria-label", tr("伙伴离古菌的远近", "Distance from the archaeon"));
  distance.input.addEventListener("input", () => { approaching = false; });
  const slide = distance.input.parentElement!;
  slide.style.flex = "1";
  distance.input.style.cssText = "min-width:48px;width:100%;height:40px;flex:1";
  slide.lastElementChild!.setAttribute("style", "min-width:0");
  const conjecture = button(explore, tr("看一种合并猜想", "A possible merger"), () => {
    play.set(false);
    approaching = false;
    showScene(0, true);
    next.focus({ preventScroll: true });
  }, "btn-primary");
  next.dataset.action = "advance";
  toggle.dataset.action = "experiment";
  conjecture.dataset.action = "challenge";
  explore.classList.add("experiment-controls");
  const stills = segmented(frames, tr("定格", "Stills"), story.map((_, i) => ({ value: i, label: "①②③④⑤"[i] })), 0, i => {
    play.set(false);
    showScene(i, true);
  });
  host.addEventListener("keydown", e => {
    if (scene < 0 || e.altKey || e.ctrlKey || e.metaKey || !/^[1-5]$/.test(e.key)) return;
    e.preventDefault();
    stills.set(Number(e.key) - 1);
  });
  for (const item of host.querySelectorAll("button")) item.style.cssText = "min-width:40px;min-height:40px";
  ctl.style.columnGap = explore.style.columnGap = "8px";

  function controls() {
    const ancient = scene >= 0, free = !ancient && step === 3;
    const i = ancient ? scene : step, lines = ancient ? story : poolSteps;
    const words = lines[i];
    const sentence = free && !pool.consuming
      ? tr("伙伴停吃了，古菌身边的氢气会怎样变？", "Uptake has stopped. What happens to the hydrogen around the archaeon?")
      : tr(words[0], words[1]);
    status.textContent = stepText(i + 1, lines.length) + " · " + sentence;
    const restart = ancient ? scene === 4 && done : free;
    next.textContent = restart ? tr("↺ 重来", "↺ Restart") : ancient ? tr("下一步", "Next")
      : [tr("只留伙伴", "Partner alone"), tr("放到一起", "Share the pool"), tr("拉近伙伴", "Bring closer")][step];
    markRestart(next, restart);
    toggle.textContent = pool.consuming ? tr("让伙伴停吃", "Stop uptake") : tr("恢复吃氢", "Resume uptake");
    ctl.querySelector<HTMLElement>(".btn-play")!.style.display = free && still ? "none" : "";
    toggle.style.display = free ? "" : "none";
    back.style.display = ancient ? "" : "none";
    explore.style.display = free ? "" : "none";
    frames.style.display = ancient ? "" : "none";
    canvas.style.touchAction = free ? "pan-y" : "auto";
    canvas.style.cursor = free ? "ew-resize" : "";
    if (ancient) canvas.setAttribute("aria-label", sentence);
    else describeWater();
    stills.buttons.forEach((b, j) => {
      b.classList.toggle("on", j === scene);
      b.setAttribute("aria-pressed", String(j === scene));
      b.setAttribute("aria-label", stepText(j + 1, story.length) + " · " + tr(story[j][0], story[j][1]));
    });
  }

  function showScene(i: number, freeze: boolean) {
    scene = i;
    elapsed = freeze || still ? sceneTime[i] : 0;
    done = elapsed === sceneTime[i];
    controls();
    draw();
  }

  function rate() {
    return step === 1 ? pool.uptake : pool.breakdown;
  }

  function describeWater() {
    const quantity = step === 1 ? tr("伙伴吃氢", "Hydrogen uptake") : tr("古菌分解食物", "Food breakdown");
    canvas.setAttribute("aria-label", tr("封闭水域中氢气的分布，箭头表示净流向。", "Hydrogen in a closed pool. Arrows show net flow. ") +
      quantity + tr("的速度为 ", " rate is ") + rate().toFixed(1) + tr(" 个相对单位。", " relative units."));
  }

  function showPool(i: number, guided = false) {
    scene = -1;
    step = i;
    done = !guided && still && step !== 3;
    elapsed = credit = ticks = time = 0;
    limit = i === 3 ? 12000 : history.length * sampleInterval();
    pool.producing = i !== 1;
    pool.consuming = i !== 0;
    pool.partnerX = FAR;
    approaching = !guided && i === 3 && !still;
    if (i === 3) {
      // Even a quick "Next" starts the comparison at the far equilibrium.
      distance.set(!guided && still ? NEAR : FAR);
      pool.settle();
      history.fill(pool.breakdown);
      samples = history.length;
    } else {
      // Start all three lecture trials with the same amount of hydrogen.
      pool.water.fill(guided ? 0.54 : i === 0 ? 0.08 : 1);
      if (!guided && still) pool.settle();
      else if (guided || i < 2) pool.advance(650); // Skip the initial burst on the common scale.
      history.fill(rate());
      samples = !guided && still ? history.length : 1;
    }
    dirty = false;
    controls();
    draw();
  }

  function forward() {
    if (scene < 0) showPool((step + 1) % poolSteps.length);
    else if (scene < 4) showScene(scene + 1, false);
    else showScene(done ? 0 : 4, true);
  }

  // A change moves the sink, never the concentration field. Handle a whole
  // drag's pointer events in the next animation frame, including while paused.
  function changed() {
    limit = ticks + (pool.consuming ? 12000 : 36000);
    dirty = true;
  }

  canvas.onpointerdown = e => {
    if (scene >= 0 || step !== 3 || drag !== -1) return;
    const [x, y] = stagePoint(s, e);
    const { left, top, unit } = poolRect(s);
    const dx = x - left - unit * (pool.partnerX + 0.5);
    const dy = y - top - unit * (MID_Y + 0.5);
    if (Math.abs(dx) > Math.max(25, 7 * unit) || Math.abs(dy) > 10 * unit) return;
    approaching = false;
    drag = e.pointerId;
    offset = x - unit * pool.partnerX;
    canvas.setPointerCapture(drag);
  };
  canvas.onpointermove = e => {
    if (drag !== e.pointerId || scene >= 0 || step !== 3) return;
    const [pointerX] = stagePoint(s, e);
    const x = Math.round((pointerX - offset) / poolRect(s).unit);
    if (x !== pool.partnerX) distance.set(Math.min(FAR, Math.max(NEAR, x)));
  };
  canvas.onlostpointercapture = () => { drag = -1; };

  function draw() {
    const { ctx: c, w, h } = s;
    c.lineCap = c.lineJoin = "round";
    c.fillStyle = C.paper; c.fillRect(0, 0, w, h);
    if (scene >= 0) return historyScene(s, scene, sceneTime[scene] ? elapsed / sceneTime[scene] : 1);
    paintWater(s, pool, step, time);
    chart(s, step === 1, history, samples, rate());
  }

  function sampleInterval() {
    return step < 2 ? 250 : 65;
  }

  function integrate(target: number) {
    // Sampling by model time also preserves the trace on a jump into a drag.
    const interval = sampleInterval();
    while (ticks < target) {
      const n = Math.min(target - ticks, interval - ticks % interval);
      pool.advance(n);
      ticks += n;
      if (ticks % interval !== 0) continue;
      if (samples === history.length) history.copyWithin(0, 1);
      else samples++;
      history[samples - 1] = rate();
    }
  }

  function replayPool(target: number) {
    if (step === 3) {
      // Move one cell per sample. Neither moving the sink nor switching it
      // off replaces the field that has already built up around the source.
      const interval = sampleInterval();
      const near = (FAR - NEAR) * interval;
      while (ticks < Math.min(near, target)) {
        const i = Math.floor(ticks / interval) + 1;
        distance.set(FAR - i);
        integrate(Math.min(target, i * interval));
      }
      const stop = near + 8000;
      for (const at of [stop, stop + 36000]) {
        if (ticks > at || target <= at) continue;
        integrate(at);
        pool.consuming = at !== stop;
        changed();
        controls();
      }
    }
    integrate(target);
    time = target / (step < 2 ? 3600 : 1000);
    done = step !== 3 && ticks >= limit;
    dirty = false;
    describeWater();
  }

  function advance(dt: number) {
    time += dt * 2;
    if (ticks >= limit) return;
    credit += dt * (step < 2 ? 7200 : step === 2 ? 2200 : pool.consuming ? 1500 : 3600);
    const n = Math.floor(credit);
    credit -= n;
    integrate(Math.min(ticks + n, limit));
    if (ticks >= limit) {
      describeWater();
      credit = 0;
      done = step !== 3;
    }
  }

  showPool(0);
  guide(el, (part, tick, previous) => {
    if (previous < 0) {
      play.set(false);
      automatic = approaching = false;
      drag = -1;
      if (part <= 3) {
        showPool(part, true);
        // A viewer who takes over can stop uptake without pressing Play first.
        if (part === 3 && !still) play.set(true);
      } else if (step !== 3 || pool.partnerX !== NEAR || !pool.consuming) {
        // Seeking straight into the hypothesis still leaves a working Back button.
        showPool(3, true);
        distance.set(NEAR);
        pool.settle();
        history.fill(rate());
      }
    }
    if (part <= 3) {
      replayPool(tick);
    } else {
      scene = part - 4;
      elapsed = sceneTime[scene] * tick / 100;
      done = elapsed === sceneTime[scene];
      if (previous < 0 || done) controls();
    }
    draw();
  });
  play.animate(host, dt => {
    if (dirty && still) {
      pool.settle();
      history.fill(rate());
      if (scene < 0) describeWater();
    }
    if (!play.isPlaying() || (still && !done)) {
      if (dirty) draw();
      dirty = false;
      return;
    }
    if (done) {
      if (!automatic || scene === 4) play.set(false);
      else if (play.read(dt)) forward();
      return;
    }
    if (scene >= 0) {
      elapsed = Math.min(sceneTime[scene], elapsed + dt);
      done = elapsed === sceneTime[scene];
      if (done) controls();
    } else {
      if (approaching) {
        elapsed += dt;
        const x = Math.round(FAR - (FAR - NEAR) * easeInOut(elapsed / 0.75));
        if (x !== pool.partnerX) distance.set(x);
        approaching = elapsed < 0.75;
      }
      advance(dt);
    }
    dirty = false;
    draw();
  });
}
