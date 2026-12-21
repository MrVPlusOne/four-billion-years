// Each row of pegs adds one random copy (five at a time in the largest board).
// The falling ball and the histogram use the very same draw.
import { C, PEN, animate, button, easeInOut, guide, label, mix, playButton, randn, readout, row, segmented, stage } from "./lib";
import { bloom, disc, grain, plate } from "./illustration";
import { seeded } from "./random";
import { example } from "./worked-example";
import { tr } from "../i18n";

const MAX_ROWS = 20;
const SPREAD = 0.15;
const BINS = 101;
const BAR_INK = mix(C.membrane, C.ink, 0.42);
interface Ball {
  path: number[];
  bin: number;
  t: number;
}

export function mount(el: HTMLElement): void {
  const ball = disc(C.energy);
  const path = example(el, 230, [
    tr("让一个球代表一个人，每碰一排钉子就像掷一次骰子，抽到一份拷贝。",
      "Each ball is a person, and each row of pegs rolls the dice for one gene copy."),
    tr("第一份没让他长高，球往左弹。",
      "The first copy adds nothing to his height, so the ball bounces left."),
    tr("第二份让他高了一点，球往右弹，落在中间。",
      "The second adds a little height, so the ball bounces right and lands in the middle."),
    tr("先右后左也落在中间，四条路只分成三堆，分别有零份、一份或两份让人长高的拷贝。",
      "Right then left also lands in the middle, giving just three piles for zero, one or two height-adding copies."),
  ], (ctx, t) => {
    const centre = { align: "center", weight: 600 } as const;
    label(ctx, tr("一个基因，两份拷贝", "One gene, two copies"), 170, 19, centre);
    for (let row = 0; row < 2; row++) for (let j = 0; j <= row; j++) {
      const x = 170 - row * 52 + j * 104, y = 53 + row * 66;
      for (const d of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 52 * d, y + 66);
        ctx.strokeStyle = C.line; ctx.lineWidth = 1.6; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(x, y, 4, 0, 2 * Math.PI);
      ctx.fillStyle = C.inkSoft; ctx.fill();
    }
    for (let i = 0; i < 3; i++) label(ctx, tr(`${i} 份`, `+${i}`), 66 + i * 104, 209, centre);
    for (const side of [-1, 1]) {
      if (side === 1 && t <= 2) break;
      const k = Math.min(2, side === -1 ? t : (t - 2) * 2);
      const x = 170 + side * 52 * (1 - Math.abs(k - 1)), y = 43 + 66 * k;
      ctx.beginPath(); ctx.moveTo(170, 43);
      if (k > 1) ctx.lineTo(170 + side * 52, 109);
      ctx.lineTo(x, y);
      ctx.strokeStyle = side === -1 ? BAR_INK : C.ok; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.drawImage(ball, x - 8, y - 8 - (side === 1 ? 16 * easeInOut(k - 1) : 0), 16, 16);
    }
  }, { label: tr("看人群", "Open pegboard"), mount: board });
  guide(el, (part, tick, previous) => {
    if (part === 0) path.seek(tick / 100);
    else if (previous < 0) path.seek(null);
  });
}

function board(el: HTMLElement) {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.65, 480, layout, 1.3);
  const ctl = row(host);
  const play = playButton(ctl, true);
  ctl.querySelector<HTMLButtonElement>(".btn-play")!.dataset.action = "run";
  button(ctl, tr("加 1000 人", "+1,000"), () => { sample(); draw(); }).dataset.action = "many";
  button(ctl, tr("↺ 清空", "↺ Clear"), () => reset(false)).dataset.action = "restart";
  let genes = 1, env = false;
  const choices = row(host, "controls experiment-controls");
  const selection = segmented(choices, tr("基因", "Genes"), [1, 2, 5, 50].map(n => ({ label: String(n), value: n })), genes, v => {
    genes = v;
    reset();
  });
  const environment = button(choices, "", () => { env = !env; reset(); });
  environment.dataset.action = "experiment";
  let random = Math.random, noise = Math.random;
  const out = readout(host);
  const tally = document.createElement("div");
  tally.className = "readout experiment-result";
  s.canvas.after(tally);
  const balls: Ball[] = [], bins = new Array<number>(BINS);
  // Two members of the same sample reach the centre after 50 right turns.
  // The lecture follows their actual destinations without counting them twice.
  const landings: number[] = [];
  const copies = () => genes * 2;
  const rows = () => Math.min(copies(), MAX_ROWS);
  let people = 0, spawn = 0, peak = 0, status = "";
  let board: HTMLCanvasElement, ink: CanvasPattern;
  const ball = disc(C.energy);
  const top = 60;
  const boardH = () => s.h * 0.39;
  const X = (frac: number) => 24 + frac * (s.w - 48);

  function flips(n: number) {
    let k = 0;
    for (let i = 0; i < n; i++) if (random() < 0.5) k++;
    return k;
  }
  // Scaling by sqrt(n) preserves the variance when the number of genes changes.
  function position(tall: number, passed: number) {
    return 0.5 + (2 * tall - passed) * SPREAD / Math.sqrt(copies());
  }
  function bin(tall: number) {
    const x = position(tall, copies()) + (env ? randn(noise) * SPREAD * 0.5 : 0);
    const i = Math.round(Math.max(0, Math.min(1, x)) * (BINS - 1));
    // Pool neighbouring heights only when environmental variation is on.
    return env ? Math.floor(i / 3) * 3 + 1 : i;
  }
  function land(i: number) {
    peak = Math.max(peak, ++bins[i]);
    people++;
  }
  function drop() {
    const path = [0.5];
    let tall = 0;
    const per = copies() / rows();
    for (let i = 1; i <= rows(); i++) {
      tall += flips(per);
      path.push(position(tall, i * per));
    }
    balls.push({ path, bin: bin(tall), t: 0 });
  }
  function sample() {
    const trace = el.dataset.lectureStep === "51";
    for (let i = 0; i < 1000; i++) {
      const tall = flips(copies()), dest = bin(tall);
      if (trace && tall === 50 && (dest < 44 || dest > 56)) {
        const side = Number(dest > 50);
        landings[side] ??= dest;
      }
      land(dest);
    }
  }
  function reset(populate = true) {
    environment.textContent = env ? tr("计入环境", "Environment on") : tr("只算基因", "Genes only");
    environment.classList.toggle("on", env);
    environment.setAttribute("aria-pressed", String(env));
    environment.setAttribute("aria-label", tr("计入环境差异", "Include environmental variation"));
    balls.length = landings.length = 0;
    bins.fill(0);
    people = peak = spawn = 0;
    if (populate) sample();
    drop();
    layout();
  }
  function layout() {
    const per = copies() / rows();
    const rowH = boardH() / rows();
    const r = Math.min(4, rowH * 0.19);
    const pegs = new Path2D(), paths = new Path2D();
    for (let j = 0; j < rows(); j++) {
      const y = top + j * rowH;
      for (let k = 0; k <= j * per; k++) {
        const f = position(k, j * per);
        if (f < 0 || f > 1) continue;
        pegs.moveTo(X(f) + r, y);
        pegs.arc(X(f), y, r, 0, Math.PI * 2);
        if (per > 1) continue;
        for (const next of [k, k + 1]) {
          paths.moveTo(X(f), y);
          paths.lineTo(X(position(next, j + 1)), y + rowH);
        }
      }
    }
    board = plate(s.w, s.h, c => {
      c.fillStyle = C.paper; c.fillRect(0, 0, s.w, s.h);
      c.strokeStyle = C.dead; c.lineWidth = 1; c.setLineDash([3, 4]); c.stroke(paths); c.setLineDash([]);
      c.fillStyle = r < 2 ? C.machine : C.paper; c.fill(pegs);
      c.strokeStyle = C.inkSoft; c.lineWidth = r < 2 ? PEN.hairline : PEN.contour; c.stroke(pegs);
    });
    // Bin heights change as each ball lands. A fixed sheet of pigment
    // shows through the bars, so the wash itself never moves with a count.
    const w = s.w, h = s.h - top - boardH();
    const paint = plate(w, h, c => {
      const area = new Path2D();
      area.rect(0, 0, w, h);
      c.fillStyle = mix(C.membrane, C.water, 0.56); c.fill(area);
      bloom(c, w * 0.35, h * 0.67, w * 0.54, h * 0.33, C.membrane, 0.67, 74);
      bloom(c, w * 0.74, h * 0.76, w * 0.41, h * 0.28, BAR_INK, 0.5, 28);
      grain(c, area, 0.52);
    });
    ink = s.ctx.createPattern(paint, "no-repeat")!;
    ink.setTransform(new DOMMatrix().translate(0, top + boardH()).scale(0.5));
    draw();
  }

  function draw() {
    const { ctx, w, h } = s;
    const n = copies(), nr = rows(), rowH = boardH() / nr;
    const ballR = nr > 10 ? 3.2 : 5;
    const bottom = h - 34, baseline = top + boardH();
    ctx.drawImage(board, 0, 0, w, h);
    ctx.lineCap = ctx.lineJoin = "round";
    const desc = tr(`${genes} 个基因 · 每人 ${n} 份拷贝`, `${genes} ${genes === 1 ? "gene" : "genes"} · ${n} copies per person`);
    label(ctx, desc, w / 2, 19, { align: "center", size: 14, weight: 600, halo: false });
    if (n > nr) label(ctx, tr("每排合并 5 份拷贝", "5 copies per row"), 14, 42, { halo: false });
    const high = bottom - baseline - 30;
    const barY = (i: number) => bottom - high * bins[i] / Math.max(peak, 4);
    const bw = env ? (w - 48) * 0.028 : Math.min(42, (w - 48) * SPREAD * 1.55 / Math.sqrt(n));
    ctx.fillStyle = ink;
    bins.forEach((count, i) => {
      if (!count) return;
      const x = X(i / (BINS - 1)), y = barY(i);
      ctx.fillRect(x - bw / 2, y, bw, bottom - y);
      ctx.strokeStyle = BAR_INK; ctx.lineWidth = bw < 8 ? PEN.hairline : 1;
      ctx.strokeRect(x - bw / 2, y, bw, bottom - y);
      if (!env && n <= 4) label(ctx, String(count), x, y - 12, { align: "center", weight: 600, halo: C.paper });
    });
    ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(12, bottom); ctx.lineTo(w - 12, bottom); ctx.stroke();
    label(ctx, tr("← 矮", "← Shorter"), 14, h - 16, { halo: false });
    label(ctx, tr("高 →", "Taller →"), w - 14, h - 16, { align: "right", halo: false });
    if (landings.length) {
      const k = easeInOut(Number(el.dataset.lectureTick) / 100);
      for (const dest of landings) {
        const dx = X(dest / (BINS - 1)) - w / 2;
        const x = w / 2 + dx * k, y = baseline + (barY(dest) - 7 - baseline) * k;
        ctx.beginPath(); ctx.moveTo(w / 2, baseline); ctx.lineTo(x, y);
        ctx.strokeStyle = C.energy; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.drawImage(ball, x - 6, y - 6, 12, 12);
      }
    }
    for (const b of balls) {
      const j = Math.min(nr, Math.floor(b.t)), u = b.t - j;
      const f = b.path[j], next = j === nr ? b.bin / (BINS - 1) : b.path[j + 1];
      const x = X(Math.max(0, Math.min(1, f + (next - f) * (j === nr ? easeInOut(u) : u))));
      // Bounce off the peg, then accelerate down to the next peg or pile.
      const y = j === nr ? baseline + (barY(b.bin) - baseline) * u * u
        : top + (j + u * u) * rowH - Math.sin(u * Math.PI) * Math.min(7, rowH / 3);
      // A fine ink trail keeps the last bounce legible on the dense board.
      if (j < nr && u > 0.18) {
        const v = u - 0.18;
        const px = X(Math.max(0, Math.min(1, f + (next - f) * v)));
        const py = top + (j + v * v) * rowH - Math.sin(v * Math.PI) * Math.min(7, rowH / 3);
        ctx.beginPath(); ctx.moveTo(px, py - ballR - 3); ctx.lineTo(x, y - ballR - 3);
        ctx.strokeStyle = C.energy; ctx.lineWidth = 1.5; ctx.stroke();
      }
      ctx.drawImage(ball, x - ballR, y - 2 * ballR - (j < nr ? 3 : 0), ballR * 2, ballR * 2);
    }
    const factors = env ? tr("基因和环境", "Genes and environment") : tr("只算基因", "Genes alone");
    const msg = people
      ? tr(`${factors} · ${people} 人 · 最高一栏 ${peak} 人`, `${factors} · ${people} ${people === 1 ? "person" : "people"} · tallest bar ${peak}`)
      : tr(`${factors} · 向右一步，个子高一点。`, `${factors} · Each step right adds height.`);
    const tip = (n > nr ? tr("100 份拷贝分成 20 排，每排合算 5 份。", "Each of 20 rows combines five of the 100 draws. ") : "")
      + (env ? tr("过了最后一排，环境差异再把球往左或往右推一点。", "After the last peg, the environment nudges the ball left or right. ") : "");
    if (tip + msg === status) return;
    status = tip + msg;
    tally.hidden = !people;
    tally.textContent = people ? msg : "";
    out.textContent = people ? tip : status;
    out.hidden = !out.textContent;
  }

  function advance(dt: number) {
    const nr = rows(), speed = nr <= 4 ? 2 : nr <= 10 ? 5 : 9;
    spawn += dt;
    const delay = nr <= 4 ? 0.45 : 0.19;
    if (spawn >= delay) { spawn -= delay; drop(); }
    for (let i = balls.length - 1; i >= 0; i--) {
      const b = balls[i];
      b.t += dt * (b.t >= nr ? 3 : speed);
      if (b.t >= nr + 1) {
        land(b.bin);
        balls.splice(i, 1);
      }
    }
  }
  animate(host, dt => {
    if (!play.isPlaying()) return;
    advance(dt);
    draw();
  });
  if (el.dataset.lectureStep === undefined) reset();
  guide(el, (part, tick, previous) => {
    if (!part) return;
    if (previous < 0) {
      play.set(false);
      // Switch on environmental noise without redrawing anyone’s genes.
      random = seeded(1847);
      noise = seeded(2503);
      env = part === 51;
      selection.set(env ? 50 : part);
    }
    if (part === 51) return draw();
    if (previous < 1 && tick >= 1) sample();
    if (previous < 2 && tick >= 2) reset(false);
    // The lecturer lets balls fall for eleven seconds, then holds the pile.
    const falling = tick > 2 && tick < 2 + 11 * 60;
    if (play.isPlaying() !== falling) play.set(falling);
    for (let i = Math.max(2, previous); i < tick; i++) advance(1 / 60);
    draw();
  });
  el.addEventListener("lecture-step", () => {
    if (el.dataset.lectureStep === undefined) {
      random = noise = Math.random;
      landings.length = 0;
      draw();
    }
  });
  return host;
}
