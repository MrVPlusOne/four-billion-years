import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { arrow, button, C, circle, easeInOut, guide, label, mix, NARROW, readout, reducedMotion, row, stage, stepDots, stepText, wash, markRestart } from "./lib";
import { bloom, disc, fill, grain, hatch, line, plate } from "./illustration";

// An invented alignment. Only 1/8, 2/7 and 3/6 have opposite sizes in every row.
// All four combinations occur for every other pair, including 2/5.
const family = [
  "11100000", "10101010", "01111001", "00110011",
  "11011100", "10010110", "01000101", "00001111",
];
const letters = "ABCDEFGH";

/** Read a size pattern down two columns, then try it as a possible contact. */
export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.55, 356, () => paint(), 1.4);
  const { ctx } = s;
  const still = reducedMotion();
  const pairStyle = (ink: string) => ({ ink, ball: disc(ink), wash: mix(ink, C.paper, 0.84) });
  const focus = pairStyle(C.electron), outer = pairStyle(C.ok), inner = pairStyle(C.machine);
  const ordinary = inner.ball;
  const faces = [surface(1), surface(-1)];
  const titles = [
    tr("假如第 2 位和第 7 位挨着", "If 2 and 7 touch"),
    tr("看第 2 位，能猜出第 5 位吗？", "Can 2 predict 5?"),
    tr("再用第 2 位猜第 7 位", "Can 2 predict 7?"),
    tr("先让一对靠拢", "Try one pair"),
    tr("三对都靠拢的一种折法", "One fit for all three"),
  ];
  const messages = [
    tr("A 的第 2 位凸出来，B 则是第 7 位凸出来。", "In A the bump is at 2. In B it’s at 7."),
    tr("A 和 C 的第 2 位都大，第 5 位却一个小、一个大。", "A and C are both big at 2, but A is small at 5 and C is big."),
    tr("八行里都是一大一小。第 2 位和第 7 位可能挨着。", "One big, one small in all eight rows. Positions 2 and 7 might touch."),
    tr("第 2 位和第 7 位靠拢了，两头还可以张开。", "Positions 2 and 7 meet, but the ends can still spread apart."),
    tr("第 1、8 位和第 3、6 位也有这个规律。三对一起看，折法就少了。", "The pattern also holds for 1 and 8, and for 3 and 6. Fewer folds fit all three."),
  ];
  const last = titles.length - 1;
  let step = 0, hidden = false, pose = 0, paused = false;
  const controls = row(host);
  const play = stepPlayer(controls, false, playing => {
    paused = !playing;
    if (playing && pose === Math.max(0, step - 2)) go(step === last ? 0 : step + 1);
  });
  const back = button(controls, tr("上一步", "Back"), () => { play.set(false); go(step - 1); });
  const next = button(controls, "", () => { play.set(false); go(step === last ? 0 : step + 1); });
  const cover = button(controls, "", () => { play.set(false); hidden = !hidden; draw(); });
  controls.classList.add("experiment-controls");
  next.dataset.action = "advance";
  back.dataset.action = "back";
  cover.dataset.action = "cover";
  const out = readout(host);
  out.setAttribute("aria-live", "polite");

  function go(i: number) {
    paused = false;
    step = i;
    hidden = false;
    if (still || step < 2) pose = Math.max(0, step - 2);
    draw();
  }

  // Both complementary surfaces share the same curved boundary. The larger
  // side chain projects into the space left by the smaller one.
  function surface(direction: number) {
    return plate(224, 66, c => {
      c.translate(112, 33);
      for (const side of [-1, 1]) paintFace(c, side, direction);
    });
  }

  function paintFace(c: CanvasRenderingContext2D, side: number, direction: number) {
    const p = new Path2D();
    p.moveTo(0, -28);
    p.bezierCurveTo(47 * side, -31, 62 * side, -19, 86 * side, -25);
    p.bezierCurveTo(116 * side, -18, 112 * side, 25, 82 * side, 26);
    p.bezierCurveTo(58 * side, 20, 46 * side, 34, 0, 28);
    p.bezierCurveTo(0, 14, 14 * direction, 17, 14 * direction, 0);
    p.bezierCurveTo(14 * direction, -17, 0, -14, 0, -28);
    fill(c, p, mix(C.paper, C.machine, 0.18));
    c.save(); c.clip(p);
    bloom(c, 54 * side, 6, 59, 26, C.machine, 0.44, 66);
    bloom(c, 15 * side, -9, 33, 25, C.membrane, 0.18, 73);
    grain(c, p, 0.47);
    c.restore();
    const cuts = new Path2D();
    for (let i = 0; i < 6; i++) {
      cuts.moveTo((26 + 9 * i) * side, 29 - 3 * i);
      cuts.quadraticCurveTo(105 * side, 31 - 3 * i, (108 - 3 * i) * side, -15 + 2 * i);
    }
    hatch(c, p, cuts, wash(C.inkSoft, 0.58));
    line(c, p, C.inkSoft);
  }

  function highlighted(n: number, all = step === last) {
    if (n === 2 || n === (step === 1 ? 5 : 7)) return focus;
    if (!all) return;
    if (n === 1 || n === 8) return outer;
    if (n === 3 || n === 6) return inner;
  }

  function site(n: number, x: number, y: number) {
    const active = highlighted(n);
    circle(ctx, x, y, 11.5);
    ctx.fillStyle = active?.ink ?? C.card; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = active?.ink ?? C.machine; ctx.stroke();
    label(ctx, String(n), x, y, { align: "center", weight: 600, size: 13, color: active ? C.card : C.ink, halo: false });
  }

  function fit(x: number, y: number, scale: number, i: number) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(scale, scale);
    label(ctx, letters[i], -130, 0, { align: "center", weight: 600, size: 15, halo: false });
    ctx.drawImage(faces[i], -112, -33, 224, 66);
    site(2, -73, 0); site(7, 73, 0);
    for (const n of [2, 7]) {
      const big = family[i][n - 1] === "1", r = big ? 13 : 6;
      const cx = big ? 0 : (n === 2 ? -20 : 20);
      ctx.drawImage(focus.ball, cx - r, -r, 2 * r, 2 * r);
    }
    ctx.restore();
  }

  function table(w: number, h: number) {
    const dx = (w - 44) / 8, dy = (h - 57) / 8;
    label(ctx, tr("一行一个亲戚", w < 280 ? "Relatives" : "One relative per row"), 12, 17, { size: 13, weight: 600 });
    ctx.drawImage(ordinary, w - 109, 13, 8, 8);
    label(ctx, tr("小", "Small"), w - 96, 17);
    ctx.drawImage(ordinary, w - 54, 9, 16, 16);
    label(ctx, tr("大", "Big"), w - 34, 17);
    for (let i = 0; i < family.length; i++) {
      const y = 50 + dy * (i + 0.5);
      if (i % 2 === 0) {
        ctx.fillStyle = C.card; ctx.fillRect(8, y - dy / 2, w - 16, dy);
      }
      label(ctx, letters[i], 21, y, { align: "center", weight: 600, halo: false, size: 13 });
    }
    for (let n = 1; n <= 8; n++) {
      const x = 32 + (n - 0.5) * dx;
      const active = highlighted(n, step === last || el.dataset.lectureStep === "5");
      if (active) {
        ctx.fillStyle = active.wash; ctx.beginPath();
        ctx.roundRect(x - dx * 0.43, 29, dx * 0.86, h - 32, 8); ctx.fill();
      }
      label(ctx, String(n), x, 40, { align: "center", size: 14, weight: 600, halo: false });
      for (let i = 0; i < family.length; i++) {
        const y = 50 + dy * (i + 0.5);
        if (hidden && n === (step === 1 ? 5 : 7)) {
          label(ctx, "?", x, y, { align: "center", weight: 600, size: 14, halo: false });
          continue;
        }
        const r = (family[i][n - 1] === "1" ? 0.37 : 0.16) * Math.min(dy, 28);
        ctx.globalAlpha = active ? 1 : 0.51;
        ctx.drawImage(active?.ball ?? ordinary, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      }
    }
  }

  const points = Array.from({ length: 8 }, () => ({ x: 0, y: 0 }));
  function chain(w: number, h: number) {
    // Swing both arms about the central link, zooming equally on all segments.
    // The first constraint leaves both ends free. Two more close the open arms.
    const bend = easeInOut(pose), close = easeInOut(pose - 1);
    const dx = (w - 44) / 8;
    const length = dx + (Math.min(53, (h - 68) / 3) - dx) * bend;
    const cx = w / 2 + 10 * (1 - bend);
    let x = length / 2, y = 0;
    for (let j = 0; j < 4; j++) {
      points[3 - j].x = cx - x; points[4 + j].x = cx + x;
      points[3 - j].y = points[4 + j].y = y;
      if (j === 3) break;
      const a = Math.PI / 2 * bend + (j === 1 ? 1 : -1) * 0.79 * (bend - close);
      x += length * Math.cos(a);
      y -= length * Math.sin(a);
    }
    for (const p of points) p.y += (h + 29 - y) / 2 - 16 * (1 - bend);
    if (step <= 2 && !bend) {
      for (const n of [2, step === 1 ? 5 : 7]) {
        const p = points[n - 1];
        const sameColumn = s.w < NARROW;
        if (!sameColumn) label(ctx, tr(`第 ${n} 列`, `Column ${n}`), p.x, p.y - 72,
          { size: 13, align: "center", weight: 600, halo: false });
        arrow(ctx, p.x, sameColumn ? 4 : p.y - 58, p.x, p.y - 16, C.electron);
      }
    }
    if (step >= 2 && !hidden) {
      ctx.save(); ctx.setLineDash([4, 4]);
      ctx.lineWidth = 2.2;
      for (const i of [0, 1, 2]) {
        const pair = highlighted(i + 1);
        if (!pair) continue;
        const a = points[i], b = points[7 - i];
        ctx.strokeStyle = pair.ink;
        ctx.beginPath(); ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(cx, a.y + 88 * (1 - bend), b.x, b.y); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.beginPath(); ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = C.paper; ctx.lineWidth = 1.25; ctx.stroke();
    points.forEach((p, i) => site(i + 1, p.x, p.y));
  }

  function paint(redrawTable = true) {
    const { w, h } = s;
    const narrow = w < NARROW, tw = narrow ? w : w / 2 - 6;
    const th = narrow ? h * 0.53 : h, pw = narrow ? w : tw, ph = narrow ? h - th - 3 : h;
    if (redrawTable) {
      ctx.fillStyle = C.paper; ctx.fillRect(0, 0, w, h);
      table(tw, th);
    }
    ctx.save();
    ctx.translate(narrow ? 0 : w - pw, h - ph);
    ctx.fillStyle = C.water; ctx.beginPath(); ctx.roundRect(0, 0, pw, ph, 12); ctx.fill();
    const titleY = (step === 1 || step === 2 || hidden) ? ph - 18 : 18;
    label(ctx, titles[step], 12, titleY, { size: 13, weight: 600, halo: false });
    stepDots(ctx, step + 1, titles.length, pw - 41, titleY);
    if (!step && !hidden) {
      const scale = Math.min((pw - 16) / 298, (ph - 36) / 143);
      fit(pw / 2 + 12 * scale, 33 + (ph - 35) * 0.25, scale, 0);
      fit(pw / 2 + 12 * scale, 33 + (ph - 35) * 0.75, scale, 1);
    } else {
      chain(pw, ph);
    }
    ctx.restore();
  }

  function draw() {
    paint();
    const other = step === 1 ? 5 : 7;
    back.disabled = step === 0;
    next.textContent = step === last ? tr("重来", "Restart") : tr("下一步", "Next");
    markRestart(next, step === last);
    cover.style.display = step > 2 ? "none" : "";
    cover.textContent = hidden ? tr(`揭开 ${other}`, `Show ${other}`) : tr(`遮住 ${other}`, `Hide ${other}`);
    out.textContent = stepText(step + 1, titles.length) + " · " + (hidden
      ? tr(`看第 2 位，能猜出第 ${other} 位的大小吗？`, `Can you predict the size at ${other} from position 2?`)
      : messages[step]);
  }
  draw();
  guide(el, (i, tick) => {
    play.set(false);
    // The extra lecture view names the table columns with the arms still open.
    step = i === 5 ? 3 : i;
    hidden = tick === 300;
    pose = hidden ? 0 : tick / 100;
    draw();
  });
  play.animate(host, dt => {
    const target = Math.max(0, step - 2);
    if (paused) return;
    if (target !== pose) {
      pose += Math.sign(target - pose) * Math.min(Math.abs(target - pose), dt / 0.85);
      paint(false);
    } else if (play.isPlaying()) {
      if (step === last) play.set(false);
      else if (play.read(dt)) go(step + 1);
    }
  }, () => !paused && pose !== Math.max(0, step - 2));
}
