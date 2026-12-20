// A worked example, not an epidemiological forecast. The two bits describe
// the left and right slots. Each has either a round or a pointed profile.
import { pond } from "./inheritance-art";
import { tr } from "../i18n";
import { animate, arrow, button, C, PEN, easeInOut, label, mix, playButton, readout, reducedMotion, row, segmented, wash } from "./lib";
import { bloom, grain, hatch, line, plate } from "./illustration";
import { molecularFigure } from "./molecular-drawing-kit";

const order = [0, 1, 3, 2];
const common = (round: number) => order[(round + 8) % 4];
const initial = [0, 1, 0, 3, 2, 0, 1, 0, 0, 3, 0, 1];
const x = (i: number) => 53 + i % 4 * 78;
const y = (i: number) => 128 + Math.floor(i / 4) * 67;
const centre = { align: "center", size: 13, weight: 600, halo: false } as const;

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 415, tr(
    "寄生虫的钥匙跟着常见的锁变。钥匙一旦合适，带这种锁的宿主就会减少。切换池塘，比较洗牌和克隆。",
    "Parasite keys catch up with common host locks. Once the key fits, hosts with that lock decline. Compare shuffling with cloning.",
  ));
  const { host, ctx } = f;
  ctx.canvas.style.background = C.paper;
  const still = reducedMotion();
  const { lock, key, half } = hardware(ctx);
  let clones = true, round = 0, phase = 0, progress = 1, hold = 0;
  let hosts = initial.slice();
  let losses: number[] = [];
  let births: { slot: number; kind: number; left: number; right: number }[] = [];
  const ctl = row(host);
  const play = playButton(ctl, false, on => {
    if (on && finished()) reset();
    if (on && phase === 0) advance();
  });
  const next = button(ctl, tr("下一步", "Next step"), () => {
    play.set(false);
    if (finished()) modes.set(false);
    else advance();
  });
  button(ctl, tr("↺ 重来", "↺ Restart"), () => { play.set(false); reset(); });
  const modes = segmented(row(host), "", [
    { label: tr("有性池塘", "Sexual pond"), value: false },
    { label: tr("克隆池塘", "Clone pond"), value: true },
  ], true, value => {
    clones = value;
    play.set(false);
    reset();
  });
  const out = readout(host);
  out.setAttribute("aria-live", "polite");

  function finished() {
    return clones && phase === 2 && progress === 1;
  }

  function reset() {
    modes.buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(Boolean(i) === clones)));
    round = 0; phase = 0; progress = 1; hold = 0;
    hosts = clones ? Array<number>(12).fill(0) : initial.slice();
    planRound();
    describe();
    f.redraw();
  }

  function planRound() {
    const matches = hosts.flatMap((kind, i) => kind === common(round) ? [i] : []);
    // In both ponds five of every six matching hosts are lost. In the
    // mixed pond each new two-part lock can be assembled from survivors.
    losses = matches.slice(clones ? 2 : 1);
    if (clones) { births = []; return; }
    const survivor = (kind: number) => hosts.findIndex((v, i) => v === kind && !losses.includes(i));
    // Rotate the illustrative counts 6,3,2,1 into 1,6,3,2.
    births = [1, 2, 1, 3, 1].map((ahead, i) => {
      const kind = common(round + ahead);
      return { slot: losses[i], kind, left: survivor(kind ^ 1), right: survivor(kind ^ 2) };
    });
  }

  function advance() {
    hold = 0;
    if (phase === 3) {
      for (const b of births) hosts[b.slot] = b.kind;
      round++;
      planRound();
      phase = 0;
    } else phase++;
    progress = phase && !still ? 0 : 1;
    describe();
    f.redraw();
  }

  function describe() {
    const names = [tr("两个圆口", "two round slots"), tr("左圆右尖", "a round slot followed by a pointed one"),
      tr("左尖右圆", "a pointed slot followed by a round one"), tr("两个尖口", "two pointed slots")];
    const type = names[common(round)];
    const notes = clones ? [
      tr("十二把锁一模一样，眼下最多的那种钥匙还打不开它们。", "All twelve locks are alike and the commonest key can’t open them yet."),
      tr("能开这种锁的寄生虫繁殖得快，这把钥匙能打开全家。", "Parasites with a matching key spread because it fits the whole family."),
      tr("这一次，克隆家族只剩两只，换个池塘，看锁能不能拼出新花样。", "With only two hosts left this time, try the other pond to see what mixing can do."),
    ] : [
      round === 0
        ? tr(`“${type}”的锁最多，最常见的钥匙还只能开一种少见的锁。`, `The commonest lock has ${type}, but the key still fits a rarer lock.`)
        : tr(`这轮“${type}”的锁最多，钥匙追上的是上一轮最多的锁。`, `The key fits last round’s leading lock, but now the commonest lock has ${type}.`),
      tr("能打开这种锁的寄生虫留下更多后代，合适的钥匙多了起来。", "Parasites with a matching key leave more offspring, so their key spreads."),
      tr("六只带这种锁的宿主少了五只，别的锁暂时占了便宜。", "Five of six hosts with that lock die, favouring the other locks for now."),
      tr("绿框里的两把锁各传一半，拼成蓝框里那一把。", "Each green box supplies half of the new lock in the blue box."),
    ];
    out.textContent = !phase && round >= 2
      ? tr("沿斜箭头看，上轮什么锁最多，下轮就是什么钥匙最多。", "Follow the diagonal from one round’s commonest lock to the next round’s commonest key.")
      : notes[phase];
    next.disabled = progress < 1;
    next.textContent = finished() ? tr("换成有性池塘", "Try the sexual pond") : tr("下一步", "Next step");
  }

  function draw() {
    const target = common(round), old = common(round - 1);
    const fit = phase === 0 ? 0 : phase === 1 ? easeInOut(progress) : 1;
    const loss = phase < 2 ? 0 : phase === 2 ? easeInOut(progress) : 1;
    const born = phase === 3 ? easeInOut(progress) : 0;
    const count = hosts.length - (loss === 1 ? losses.length : 0) + (born === 1 ? births.length : 0);
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, 340, 415);
    label(ctx, tr("最常见的锁", "Most common lock"), 87, 18, centre);
    label(ctx, tr("最常见的钥匙", "Most common key"), 249, 18, centre);
    // Among the seven survivors the next leader already has three hosts.
    lock(87, 45, !clones && loss === 1 ? common(round + 1) : target, 1.2);
    ctx.globalAlpha = 1 - fit; key(254, 46, old, 1.2);
    ctx.globalAlpha = fit; key(254, 46, target, 1.2);
    ctx.globalAlpha = 1;
    ctx.drawImage(pond(), 10, 71, 320, 218);
    label(ctx, tr(`宿主 · ${count} 只`, `${count} hosts`), 22, 88, { weight: 600, halo: false });
    const keyType = fit < 0.5 ? old : target;
    const matches = hosts.filter(kind => kind === keyType).length - (loss === 1 ? losses.length : 0);
    label(ctx, tr(`钥匙能打开 ${matches} 把锁`, `Key fits ${matches} ${matches === 1 ? "lock" : "locks"}`),
      317, 88, { align: "right", weight: 600, halo: false });
    hosts.forEach((kind, i) => {
      const px = x(i), py = y(i);
      const hit = kind === target, lost = losses.includes(i);
      if (lost && loss) {
        ctx.save(); ctx.globalAlpha = 0.6 * loss * (1 - born);
        ctx.setLineDash([3, 4]); ctx.strokeStyle = C.machine; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(px - 25, py - 12, 50, 24, 7); ctx.stroke(); ctx.restore();
      }
      if (lost && loss === 1) return;
      ctx.globalAlpha = lost ? 1 - loss : 1;
      lock(px, py, kind, 1);
      if (kind === old && fit < 1) {
        ctx.globalAlpha = 1 - fit;
        key(px, py - 14, kind, 1);
      }
      if (hit && fit > 0) {
        const enter = phase === 1 ? easeInOut((progress - i * 0.022) / 0.75) : 1;
        ctx.globalAlpha *= enter * (1 - loss);
        key(px, py - 14 - (1 - enter) * 17, kind, 1);
      }
      ctx.globalAlpha = 1;
    });
    if (phase === 3) drawBirths();
    if (clones) drawInheritance();
    else drawHistory();
  }

  function drawBirths() {
    const first = births[0];
    for (const from of [first.left, first.right]) {
      ctx.strokeStyle = C.ok; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x(from) - 29, y(from) - 18, 58, 36, 9); ctx.stroke();
    }
    if (progress === 1) {
      const cx = x(first.slot), cy = y(first.slot);
      ctx.strokeStyle = C.membrane;
      ctx.beginPath(); ctx.roundRect(cx - 29, cy - 18, 58, 36, 9); ctx.stroke();
    }
    for (const [index, b] of births.entries()) {
      // Trace one newborn first. The rest settle into the empty places.
      const move = index ? easeInOut((progress - 0.61) / 0.39) : easeInOut(progress / 0.78);
      if (!move) continue;
      for (const side of [0, 1]) {
        const from = side ? b.right : b.left;
        const t = index ? 1 : move;
        const px = x(from) * (1 - t) + x(b.slot) * t;
        const py = y(from) * (1 - t) + y(b.slot) * t - Math.sin(Math.PI * t) * 17;
        ctx.globalAlpha = index ? move : 1;
        half(px, py, b.kind, side, 1);
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawInheritance() {
    label(ctx, tr("克隆把整把锁传下去", "Cloning copies the whole lock"), 170, 312, centre);
    lock(91, 358, 0, 1.18);
    arrow(ctx, 130, 358, 195, 338); arrow(ctx, 130, 358, 195, 384);
    lock(238, 338, 0, 1); lock(238, 384, 0, 1);
  }

  function drawHistory() {
    label(ctx, tr("每轮开始时，哪种最多？", "Most common at the start of each round"), 170, 310, centre);
    label(ctx, tr("锁", "Lock"), 14, 344, { weight: 600, halo: false });
    label(ctx, tr("钥匙", "Key"), 14, 388, { weight: 600, halo: false });
    if (!round) {
      label(ctx, tr("每过一轮，记下一列", "One column per completed round"), 191, 364, { align: "center", color: C.inkSoft });
    }
    const first = Math.max(0, round - 5);
    for (let r = first; r < round; r++) {
      const px = 74 + 57 * (r - first);
      if (r === round - 1) {
        f.box(px - 26, 324, 52, 79, C.water, 8);
        ctx.strokeStyle = C.machine; ctx.lineWidth = PEN.hairline; ctx.stroke();
      }
      lock(px, 344, common(r), 0.74);
      key(px + 3, 389, common(r - 1), 0.72);
      if (r < round - 1) arrow(ctx, px + 8, 356, px + 40, 376, C.inkSoft);
    }
  }

  f.drawWith(draw);
  reset();
  animate(host, dt => {
    if (progress < 1) {
      progress = Math.min(1, progress + dt / (phase === 3 ? 1.35 : 0.8));
      f.redraw();
      if (progress === 1) {
        next.disabled = false;
        if (finished()) describe();
      }
    } else if (play.isPlaying()) {
      hold += dt;
      if (finished()) play.set(false);
      else if (hold >= 2.2) advance();
    }
  });
}

// Cut the same two profiles into the lock and the blade of the key.
function hardware(ctx: CanvasRenderingContext2D) {
  const slot = (shape: Path2D, x: number, pointed: boolean) => {
    shape.lineTo(x - 8, -12);
    if (pointed) { shape.lineTo(x, 1); shape.lineTo(x + 8, -12); }
    else { shape.lineTo(x - 8, -9); shape.arc(x, -9, 8, Math.PI, 0, true); shape.lineTo(x + 8, -12); }
  };
  // Keep the colour and the engraving attached to the pieces as the two
  // halves separate. The paper shows through the eye of the key.
  function stamp(colour: string, shape: Path2D) {
    const image = plate(140, 76, c => {
      c.scale(2, 2); c.translate(44, 24);
      const key = colour === C.selfish;
      const rim = mix(colour, C.ink, 0.62);
      c.fillStyle = mix(colour, C.paper, 0.28);
      c.fill(shape, "evenodd");
      c.save(); c.clip(shape, "evenodd");
      bloom(c, key ? -17 : 5, key ? -12 : 9, key ? 43 : 19, 12, colour, 0.83, 31);
      grain(c, shape, 0.48);
      c.restore();
      const cuts = new Path2D();
      const y = key ? -9 : 6;
      for (let i = -24; i <= 24; i += PEN.hatchGap) {
        cuts.moveTo(i, y + 9); cuts.lineTo(i + 6, y);
      }
      hatch(c, shape, cuts, wash(rim, 0.78));
      line(c, shape, rim, 1.35);
      if (key) line(c, "M-24 -15H20", wash(C.paper, 0.62), PEN.hairline);
      else line(c, "M-9 5H9", rim, PEN.hairline);
    });
    return (x: number, y: number, scale: number) => ctx.drawImage(image, x - 44 * scale, y - 24 * scale, 70 * scale, 38 * scale);
  }
  const halves = [C.membrane, C.energy].map((color, point) => {
    const shape = new Path2D();
    shape.moveTo(-12, -12); slot(shape, 0, Boolean(point));
    shape.lineTo(12, -12); shape.lineTo(12, 7); shape.quadraticCurveTo(12, 12, 7, 12);
    shape.lineTo(-7, 12); shape.quadraticCurveTo(-12, 12, -12, 7); shape.closePath();
    return stamp(color, shape);
  });
  const keys = [0, 1, 2, 3].map(kind => {
    const shape = new Path2D();
    shape.moveTo(-27, -12);
    slot(shape, -12.5, Boolean(kind & 2)); slot(shape, 12.5, Boolean(kind & 1));
    shape.lineTo(23, -12); shape.lineTo(23, -18); shape.lineTo(-27, -18);
    shape.arc(-34, -15, 7.6, -0.4, 0.4, true); shape.closePath();
    shape.moveTo(-31, -15); shape.arc(-34, -15, 3, 0, 2 * Math.PI);
    return stamp(C.selfish, shape);
  });
  function half(x: number, y: number, kind: number, side: number, scale: number) {
    const point = (kind >> (1 - side)) & 1;
    halves[point](x + (side ? 12.5 : -12.5) * scale, y, scale);
  }
  function lock(x: number, y: number, kind: number, scale: number) {
    half(x, y, kind, 0, scale); half(x, y, kind, 1, scale);
  }
  function key(x: number, y: number, kind: number, scale: number) {
    keys[kind](x, y + 14 * scale, scale);
  }
  return { lock, key, half };
}
