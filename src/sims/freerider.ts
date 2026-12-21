import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { C, guide, NARROW, Stage, animate, button, circle, label, markRestart, playButton, readout, reducedMotion, row, segmented, stage, stagePoint, stepText, wash } from "./lib";
import { populationHistory, populationShare } from "./population-history";
import { Mode, PAIRS, Pond, SOUP_SIZE, example, openingPond, openWater, trials } from "./freerider-model";
import { pondArt } from "./freerider-art";

export function mount(el: HTMLElement, opts: DOMStringMap): void {
  const host = document.createElement("div");
  el.prepend(host);
  if (opts.membrane === "locked") locked(host);
  else bubbles(host);
}

/** Episode 1 keeps its all-helper start, two time series and disabled membrane. */
function locked(host: HTMLElement) {
  const s = stage(host, 0.74, 550, draw, 1.43);
  const art = pondArt(s);
  const ctl = row(host);
  const play = playButton(ctl);
  button(ctl, "↺", () => reset()).setAttribute("aria-label", tr("重来", "Restart"));
  button(ctl, tr("🔒 加一层膜 · 下一集", "🔒 Add a membrane next episode"), () => {}).disabled = true;
  const out = readout(host);
  const shares: number[] = [], rates: number[] = [];
  let w: Pond, acc = 0;
  function reset(random = Math.random) {
    w = openWater(random);
    acc = shares.length = rates.length = 0;
    record();
    draw();
  }
  function record() {
    shares.push(w.share);
    rates.push(w.meanRate);
    if (shares.length > 300) {
      shares.shift();
      rates.shift();
    }
  }
  function draw() {
    const { ctx, w: W, h: H } = s;
    const narrow = W < NARROW, chartW = Math.min(260, W * 0.35);
    const pond = narrow ? { x: 0, y: 32, w: W, h: H - 167 } : { x: 0, y: 32, w: W - chartW - 24, h: H - 44 };
    art.paper();
    art.soup(w, pond, true);
    const shareBox = narrow ? { x: 40, y: H - 95, w: W / 2 - 53, h: 64 } : { x: W - chartW + 19, y: 55, w: chartW - 38, h: H / 2 - 92 };
    const rateBox = narrow ? { x: W / 2 + 31, y: H - 95, w: W / 2 - 47, h: 64 } : { ...shareBox, y: H / 2 + 42 };
    const generation = w.events / SOUP_SIZE;
    populationHistory(ctx, shareBox, shares, generation, tr("帮手占比", "Helper share"), C.ok);
    populationHistory(ctx, rateBox, rates, generation, tr("平均复制速度", "Mean speed"), C.machine, 4);
    const share = populationShare(w.share, w.size), rate = w.meanRate.toFixed(2);
    out.innerHTML = tr(
      `第 <b>${generation}</b> 代 · 帮手占 <b>${share}</b> · 平均复制速度 <b>${rate}</b> 倍`,
      `Generation <b>${generation}</b> · helpers <b>${share}</b> · average copying speed <b>${rate}×</b>`,
    );
  }
  animate(host, dt => {
    if (!play.isPlaying()) return;
    acc += dt;
    if (acc < 0.2) return;
    acc -= 0.2;
    w.advance(SOUP_SIZE);
    record();
    draw();
  });
  reset();
  guide(host.parentElement!, (_, tick, previous, random) => {
    if (previous < 0) {
      play.set(false);
      reset(random);
    }
    while (w.events < tick * SOUP_SIZE) {
      w.advance(SOUP_SIZE);
      record();
    }
    draw();
  });
}

const FIRST_BATCH = 314159;
const FINISH = 7200;
const centre = { align: "center", halo: false, weight: 600 } as const;
const right = { align: "right", halo: false, weight: 600 } as const;

function bubbles(host: HTMLElement) {
  const lines = [
    tr("敞开的水里，240 个分子有一半是帮手，做出的催化剂全池都能用。", "Half of these 240 molecules are helpers, and everyone in the water shares their catalyst."),
    tr("红方块省了做催化剂的力气，复制得快些，新副本随机顶掉一个分子。", "Red squares skip the cost of making catalyst and copy faster, each copy replacing a random molecule."),
    tr("换到泡里，挑一场可能的比赛来看，甲有六个帮手，乙只有一个。", "Now zoom in on two bubbles in a hand-picked race, with six helpers in A and one in B."),
    tr("甲里的红方块先复制了一次，黑圈标着原来那一个。", "A red square in A copies first, leaving the original in a black ring."),
    tr("这回轮到甲里的一个帮手，泡里又挤了一点。", "This time a helper in A makes a copy, crowding the bubble a little more."),
    tr("乙也添了一个红方块，八个分子里仍然只有一个帮手。", "B gains a red square and now has just one helper among eight molecules."),
    tr("甲里的帮手多，催化剂也多，连红方块都跟着沾光。", "With so many helpers, A has more catalyst to go around, even for the red squares."),
    tr("又是甲里的帮手复制，甲泡越撑越大。", "Another helper copies in A, stretching its membrane further."),
    tr("这一阵甲添了五个，乙只添了一个，两个泡里帮手的占比都降了。", "A gained five molecules and B just one, yet the helper share fell in both."),
    tr("把分子排在一起，帮手多的甲占了十二格，合起来帮手的占比反倒升了。", "Line them up and A supplies twelve of the twenty molecules, enough to lift the overall share of helpers."),
    tr("再看甲，添了这一个，离装满只差一个了。", "One more helper in A brings it within a single copy of splitting."),
    tr("第十四个分子刚挤进来，这个模型就让甲泡分裂。", "In this model, the fourteenth molecule triggers a split."),
    tr("拉远看，黑圈标着甲泡，周围还有二十九个泡。", "Pull back to see A in its black ring among twenty-nine other bubbles."),
    tr("十四个分子随机分到两边，跟住两个黑圈。", "The fourteen molecules fall into two groups at random, each inside a black ring."),
    tr("新泡漂出去，落到哪个泡头上，全看运气。", "One daughter drifts towards another bubble picked at random."),
    tr("这个邻居有八个分子，七个都是帮手，还是被顶掉了。", "This neighbour loses its place even though seven of its eight molecules are helpers."),
  ];
  const s = stage(host, 0.8, 480, draw, 1.49);
  const art = pondArt(s), ex = example();
  const ctl = row(host);
  const out = readout(host);
  const still = reducedMotion();
  const live = lines.length;
  let step = 0, progress = 1, paused = false;
  let seed = FIRST_BATCH, batch: ReturnType<typeof trials>, opening: Pond;
  let mode: Mode = "local", compare: Mode = "open", selected = 0;
  let acc = 0, last = "";
  const plots = distribution(s);
  const play = stepPlayer(ctl, false, on => {
    paused = !on;
    if (!on) return;
    if (step < live && progress === 1) show(step + 1);
    else if (step === live && events() === FINISH) rewind();
  });
  const back = button(ctl, tr("上一步", "Back"), () => {
    play.set(false);
    show(step - 1, true);
  });
  const next = button(ctl, "", () => {
    play.set(false);
    if (step < live) show(step + 1);
    else if (events() === FINISH) rewind();
    else run(600);
  }, "btn-primary");
  next.dataset.action = "next";
  const another = button(ctl, tr("换一批", "New set"), () => {
    play.set(false);
    seed = Math.floor(Math.random() * 4294967296);
    rewind();
  });
  const reset = button(ctl, "↺", () => {
    play.set(false);
    show(0);
  });
  reset.setAttribute("aria-label", tr("从头看", "Start over"));
  markRestart(reset, true);
  const choices = row(host);
  const modes = segmented<Mode>(choices, "", [
    { label: tr("敞水", "Open"), value: "open" },
    { label: tr("泡内", "Local"), value: "local" },
    { label: tr("全池", "Shared"), value: "shared" },
  ], mode, v => {
    mode = v;
    if (v !== "local") compare = v;
    draw();
  });
  const note = row(host, "muted");
  note.style.cssText = "font-size:13px;line-height:1.6;margin-top:8px";
  note.textContent = tr(
    "起初随机分装，每泡 8 个分子。抄得快的更容易抽中，帮手偶尔抄成红方块。每复制一次，每个泡记一拍，分裂次数按各类泡累计的拍数折算。",
    "Bubbles start with eight random molecules each. Faster copiers get better odds, and a helper can make a red copy by mistake. Each copy adds a tick to every bubble present. Split rates use the ticks each group racks up.",
  );
  const picker = document.createElement("select");
  picker.className = "btn";
  picker.setAttribute("aria-label", tr("看哪一池", "Inspect a pond"));
  for (let i = 1; i <= PAIRS; i++) picker.add(new Option(tr(`第 ${i} 池`, `Pond ${i}`), String(i)));
  choices.appendChild(picker);
  picker.onchange = () => { selected = picker.selectedIndex; draw(); };
  s.canvas.addEventListener("click", e => {
    if (step !== live) return;
    const hit = plots.pick(...stagePoint(s, e));
    if (!hit) return;
    selected = picker.selectedIndex = hit.index;
    modes.set(hit.mode);
  });
  for (const group of [ctl, choices]) {
    group.style.gap = "6px";
    for (const b of group.querySelectorAll<HTMLElement>("button,select")) {
      b.style.minHeight = b.style.minWidth = "40px";
      b.style.padding = "5px 8px";
    }
  }

  function events() { return batch[0].local.events; }

  function rewind() {
    batch = trials(seed);
    acc = 0;
    controls();
    draw();
  }

  function controls() {
    const free = step === live, end = free && events() === FINISH;
    back.disabled = step === 0;
    back.style.display = free ? "none" : "";
    another.style.display = free ? "" : "none";
    choices.style.display = note.style.display = free ? "" : "none";
    const counting = host.parentElement!.dataset.gesture === "next" && step === 9;
    next.textContent = free ? (end ? tr("↺ 归零", "↺ Reset") : tr("抄 600 次", "+600 copies"))
      : step === 8 || counting ? tr("合起来数", "Count all") : step === 15 ? tr("试 24 对", "Try 24 pairs")
      : (step >= 2 && step < 8) || step === 9 || step === 10 ? tr("复制一次", "Copy once") : tr("下一步", "Next");
    markRestart(next, end);
  }

  function show(i: number, instant = false, fraction?: number) {
    step = i;
    paused = false;
    progress = fraction ?? (still || instant || i === 0 || i === live ? 1 : 0);
    if (i <= 1) opening = openingPond(FIRST_BATCH);
    if (i === live) {
      seed = FIRST_BATCH;
      selected = picker.selectedIndex = 0;
      compare = "open";
      mode = "local";
      rewind();
      modes.set(mode);
      return;
    }
    controls();
    const count = stepText(step + 1, live);
    describe(`<b>${count}</b> · ${lines[step]}`);
    const parts = step === 8 || step === 9 ? tr("甲从 6/7 降到 10/12，乙从 1/7 降到 1/8。", "A falls from 6/7 to 10/12 and B from 1/7 to 1/8.") : "";
    const total = step === 9 ? tr("合起来从 50% 升到 55%。", "Together they rise from 50% to 55%.") : "";
    s.canvas.setAttribute("aria-label", [lines[step], parts, total].join(" ").trim());
    draw();
  }

  function run(n: number) {
    const count = Math.min(FINISH - events(), n);
    for (const trio of batch) {
      trio.local.advance(count);
      trio.open.advance(count);
      trio.shared.advance(count);
    }
    if (events() === FINISH) {
      play.set(false);
      controls();
    }
    draw();
  }

  function describe(note: string) {
    if (last !== note) out.innerHTML = last = note;
  }

  function draw() {
    const { w: W, h: H, ctx: c } = s;
    art.paper();
    if (step === live) return drawTrials();
    if (step <= 1) {
      const copies = Math.floor(1920 * (step ? progress : 0));
      opening.advance(copies - opening.events);
      art.soup(opening, { x: 0, y: 67, w: W, h: H - 151 });
      label(c, tr("敞开的水", "Open water"), W / 2, 46, { ...centre, size: 16 });
      label(c, tr(`复制了 ${copies} 次`, `${copies} copies made`), W / 2, H - 60, centre);
      label(c, tr(`帮手  ${opening.helpers}/240`, `Helpers  ${opening.helpers}/240`), W / 2, H - 36, { ...centre, size: 15 });
      label(c, `50% → ${populationShare(opening.share, opening.size)}`, W / 2, H - 14, { ...centre, size: 15 });
    } else if (step < 12) {
      art.race(ex, step < 9 ? step - 2 : step - 3, step === 9, progress);
    } else art.family(ex, step - 12, progress);
  }

  function drawTrials() {
    const { w: W, h: H, ctx: c } = s;
    const world = batch[selected][mode];
    const title = mode === "open" ? tr("敞开的水", "Open water") :
      mode === "local" ? tr("催化剂留在泡内", "Kept in each bubble") : tr("分泡，全池共享", "Shared across bubbles");
    const pond = tr(`第 ${selected + 1} 池`, `Pond ${selected + 1}`);
    const pct = populationShare(world.share, world.size);
    const stats = pct.includes("/") ? pct : `${world.helpers}/${world.size} · ${pct}`;
    label(c, stats, W - 10, 16, right);
    label(c, pond + " · " + title, W / 2, 44, { ...centre, size: 14 });
    const box = { x: 0, y: 60, w: W, h: H - 285 };
    if (mode === "open") art.soup(world, box);
    else art.school(world, box);
    plots.draw(batch, mode, compare, selected);
    const tip = !events() ? tr("每池都是 240 个分子，一半是帮手，按播放一起跑。", "Each pond starts with 120 helpers out of 240 molecules. Press Play to race.")
      : compare === "open" ? tr("点图上的点看那一池，再试「全池」，让催化剂流到别的泡里。", "Tap a dot to inspect a pond, then try Shared to let catalyst spread beyond each bubble.")
      : tr("两边分泡的起点一样，只改催化剂能传多远。", "Both start with identical bubbles. Only the reach of the catalyst changes.");
    describe(tr(`<b>24 对 · 每池复制 ${events()} 次</b>　`, `<b>24 pairs · ${events()} copies each</b>　`) + tip);
    s.canvas.setAttribute("aria-label", tr(`${pond}，${title}，帮手 ${stats}`, `${pond}, ${title}, helpers ${stats}`));
  }

  play.animate(host, dt => {
    if (step === live) {
      if (!play.isPlaying()) return;
      acc += dt * 720;
      if (acc < 24) return;
      const n = Math.floor(acc / 24) * 24;
      acc -= n;
      run(n);
    } else if (progress < 1 && !paused) {
      progress = Math.min(1, progress + dt / (step === 1 ? 1.6 : 0.76));
      draw();
    } else if (play.isPlaying()) {
      if (play.read(dt)) show(step + 1);
    }
  }, () => step < live && !paused && progress < 1);
  show(0);
  host.parentElement!.addEventListener("lecture-step", () => {
    if (!host.parentElement!.dataset.lectureStep) controls();
  });
  guide(host.parentElement!, (part, tick, previous) => {
    if (previous < 0) play.set(false);
    if (part === 0) {
      const i = Math.ceil(tick / 100);
      const fraction = tick / 100 - i + 1;
      if (previous < 0 || step !== i) show(i, false, fraction);
      else { progress = fraction; draw(); }
      paused = true;
      return;
    }
    if (previous < 0) {
      show(live);
      modes.set(part === 1 ? "open" : part === 2 ? "local" : "shared");
    }
    run(tick - events());
  });
}

/** Put every pond on the same 0–100% scale, including all the zeroes.
 * Stack neighbours vertically without nudging their measured shares. */
function distribution(s: Stage) {
  const points = Array.from({ length: 2 * PAIRS }, () => ({ x: 0, y: 0, index: 0, lane: 0, mode: "open" as Mode }));
  const { ctx: c } = s;
  function draw(batch: ReturnType<typeof trials>, mode: Mode, compare: Mode, selected: number) {
    const { w: W, h: H } = s;
    const w = batch[selected][mode];
    const rate = (i: number) => w.exposure[i] ? (1000 * w.splits[i] / w.exposure[i]).toFixed(2) : "–";
    if (mode !== "open") {
      label(c, tr("每复制 1000 次，一个泡平均分裂几次？", "Splits per bubble per 1,000 pond copies"), W / 2, H - 211, centre);
      label(c, tr(`帮手至少一半  ${rate(1)}　不到一半  ${rate(0)}`, `≥ 50% helpers  ${rate(1)}     < 50%  ${rate(0)}`), W / 2, H - 191, centre);
    } else {
      label(c, tr("敞水里每抄一份就随机替换一份", W < 310 ? "Each copy displaces a resident" : "Each new copy replaces a random molecule"), W / 2, H - 207, centre);
      label(c, tr("分子总数一直是 240", "The pond stays at 240 molecules"), W / 2, H - 189, centre);
    }
    const x0 = 76, span = W - 102;
    label(c, tr("还有帮手", "Survived"), 10, H - 163, { weight: 600, halo: false });
    label(c, tr("每点一池 · 帮手占比", W < 310 ? "Helper share by pond" : "One dot per pond · helper share"), x0 + span / 2, H - 163, centre);
    for (let i = 0; i < 3; i++) {
      const x = x0 + span * i / 2;
      c.fillStyle = C.line;
      c.fillRect(x, H - 148, 1, 118);
      label(c, i * 50 + "%", x, H - 15, centre);
    }
    for (let j = 0; j < 2; j++) {
      const m = j ? "local" : compare;
      const y = H - 120 + j * 62;
      const name = m === "local" ? tr("泡内", "Local") : m === "shared" ? tr("全池", "Shared") : tr("敞水", "Open");
      if (mode === m) {
        c.fillStyle = wash(C.membrane, 0.08);
        c.fillRect(0, y - 29, W, 58);
      }
      const offset = j * PAIRS;
      let alive = 0;
      for (let i = 0; i < PAIRS; i++) {
        const world = batch[i][m];
        if (world.helpers) alive++;
        const p = points[offset + i];
        p.x = x0 + world.share * span;
        p.y = y;
        p.index = i;
        p.mode = m;
        let used = 0;
        for (let prev = offset; prev < offset + i; prev++) {
          if (Math.abs(points[prev].x - p.x) < 6) used |= 1 << points[prev].lane;
        }
        p.lane = 0;
        while (used & (1 << p.lane)) p.lane++;
      }
      for (let i = 0; i < PAIRS; i++) {
        const p = points[offset + i];
        // An isolated survivor still gets a full-size dot when the other
        // ponds stack up at zero. Compress only the nearby marks.
        let lanes = 1;
        for (let k = offset; k < offset + PAIRS; k++) {
          if (Math.abs(points[k].x - p.x) < 6) lanes = Math.max(lanes, points[k].lane + 1);
        }
        const pitch = Math.min(6, 52 / lanes);
        p.y += Math.ceil(p.lane / 2) * (p.lane % 2 ? 1 : -1) * pitch;
        c.beginPath();
        c.ellipse(p.x, p.y, 2.6, pitch * 0.39, 0, 0, 2 * Math.PI);
        c.fillStyle = batch[i][m].helpers ? C.ok : C.inkSoft;
        c.fill();
      }
      label(c, name, 10, y - 9, { weight: 600, halo: false });
      label(c, `${alive} / ${PAIRS}`, 10, y + 10, { weight: 600, size: 13, halo: false });
      const p = points[offset + selected];
      circle(c, p.x, p.y, 5.5);
      c.strokeStyle = C.ink;
      c.lineWidth = mode === m ? 2.5 : 1;
      c.stroke();
    }
  }
  function pick(x: number, y: number) {
    if (y < s.h - 149 || y > s.h - 29) return;
    const start = y < s.h - 89 ? 0 : PAIRS;
    let nearest, distance = Infinity;
    for (let i = start; i < start + PAIRS; i++) {
      const p = points[i];
      const d = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (d < distance) {
        nearest = p;
        distance = d;
      }
    }
    return nearest;
  }
  return { draw, pick };
}
