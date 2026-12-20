import { tr } from "../i18n";
import { animate, arrow, button, C, easeInOut, label, mix, playButton, readout, reducedMotion, row, stepText, markRestart } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";
import { bloom, disc, fill, grain, hatch, line, plate } from "./illustration";

type Figure = ReturnType<typeof molecularFigure>;
const hinge = 146, seat = 125, reach = 87, swing = 0.86;
const enum Beat { Start, Forward, Back, Retry, Wait, Reject, Reset, Join, Result }
const arm = new Path2D("M0 -8 Q0 -29 -12 -35 L-23 -41 Q-31 -46 -22 -52 L0 -69 L0 -77");
const loops = new Path2D("M-15 -38 C-33 -37 -28 -19 -14 -26 L-6 -30 M-22 -52 C-39 -67 -16 -77 -12 -60");

// Follow one near-match through two versions of the same delivery. Both tips
// swing about the same codon. Only the energy-consuming step closes behind it.
export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 358, tr(
    "同一个错配的搬运工，上图能退回再就位，下图花掉 GTP 后若脱落，就得从初选重来。最后对比两条蛋白链。",
    "Above, a near-match can swing back and try again. Below, if it falls off after GTP is spent, it must start over. The last step compares the chains.",
  ));
  const { ctx } = f;
  ctx.canvas.style.background = C.paper;
  const steps = [
    [tr("错配混过了初选", "A near-match slips through"), tr("同一个错配", "Same near-match"),
      tr("盯住方块，看这个错配的搬运工能不能把货送上链。", "Follow the square. Will this near-match get its cargo onto the chain?")],
    [tr("往前迈一步", "Swings into place"), tr("先关门，再就位", "Door shuts first"),
      tr("下图里，护送的蛋白质拆开 GTP，变形松手，金门关上后搬运工才往前迈。", "Below, the escort splits GTP and changes shape, letting go as the gold door shuts behind the carrier.")],
    [tr("还能退回去", "Can swing back"), tr("退路封住了", "No way back"),
      tr("上面的搬运工又退回原位，下面的回不了头。", "The top carrier swings back. The one below can’t retrace its step.")],
    [tr("又挤进来了", "Back in again"), tr("门外的进不来", "Outsiders blocked"),
      tr("上面的错配能再试一次，下面门外的错配却挤不进来。", "The top carrier gets back in. Below, the door keeps other carriers out.")],
    [tr("再等，还是 90 对、10 错", "Still 90 right, 10 wrong"), tr("门内就是这 100 个", "Only those 100 inside"),
      tr("上面一旦达到平衡，比例就只看谁贴得牢，再等也没用。", "Above, how tightly each kind sticks sets the balance. Waiting longer won’t change it.")],
    [tr("错配还在", "Still in place"), tr("复查时脱落了", "Falls off at the second check"),
      tr("下面只复查门内的 100 个。这个错配带着货掉了，GTP 白花了。", "Only those 100 get a second check. This carrier falls off, wasting the GTP.")],
    [tr("随时能再试", "Free to try again"), tr("得从初选重来", "Back to the first check"),
      tr("护送的蛋白质得换上新的 GTP 才能再带它进来，搬运工只好从初选重来。", "The escort needs fresh GTP to bring the carrier back, so the carrier must start at the first check again.")],
    [tr("错的氨基酸接上了", "Wrong amino acid added"), tr("链上没添这一颗", "Chain unchanged"),
      tr("同一颗错的氨基酸，上面接进了蛋白链，下面没接上。", "The wrong amino acid joins the top chain. The lower chain stays as it was.")],
    [tr("每 10 个错 1 个", "1 in 10 wrong"), tr("约每 80 个错 1 个", "About 1 in 80 wrong"),
      tr("10 个错配只留下 1 个。另有 9 个正配也被退回，再过门还得花一个 GTP。", "Only 1 of the 10 near-matches got through. The 9 good matches sent back also need another GTP to try again.")],
  ];
  let step: Beat = Beat.Start, elapsed = 0, progress = 1;
  let stepping = false;
  const controls = row(f.host);
  const play = playButton(controls, false, on => {
    stepping = false;
    if (on && progress === 1) go(step === Beat.Result ? Beat.Start : step + 1);
  });
  const back = button(controls, tr("上一步", "Back"), () => { play.set(false); go(step - 1); });
  const next = button(controls, "", () => {
    play.set(false);
    stepping = true;
    go(step === Beat.Result ? Beat.Start : step + 1);
  });
  const out = readout(f.host);
  out.setAttribute("aria-live", "polite");

  function go(to: Beat) {
    // Revisiting a still should never look like the GTP reaction running backwards.
    progress = to > step && !reducedMotion() ? 0 : 1;
    step = to;
    elapsed = 0;
    back.disabled = step === Beat.Start;
    next.textContent = step === Beat.Result ? tr("↺ 重来", "↺ Restart") : tr("下一步", "Next");
    markRestart(next, step === Beat.Result);
    out.textContent = `${stepText(step + 1, steps.length)} · ${steps[step][2]}`;
    f.redraw();
  }

  const right = disc(C.ok), gtp = disc(C.energy);
  // The reading slot stays neutral: what the ribosome's core is made of is the act 5 bet.
  const base = plate(136, 22, c => {
    const slot = new Path2D();
    slot.roundRect(1, 4, 134, 15, 7.5);
    fill(c, slot, mix(C.inkSoft, C.paper, 0.8));
    line(c, slot, mix(C.inkSoft, C.paper, 0.25), 1.1);
  });
  const wrongMark = plate(22, 22, c => {
    const square = new Path2D();
    square.roundRect(1, 1, 20, 20, 3);
    fill(c, square, C.selfish);
    line(c, square, mix(C.selfish, C.ink, 0.65), 1.4);
    hatch(c, square, new Path2D("M-1 11L10 0M-1 16L15 0M-1 21L20 0M4 22L23 3M9 22L23 8M14 22L23 13"), C.paper + "ad");
  });
  const chamber = plate(320, 127, c => {
    const area = new Path2D();
    area.roundRect(0, 0, 320, 127, 12);
    c.clip(area);
    bloom(c, 151, 81, 121, 57, C.machine, 0.12, 26);
    bloom(c, 93, 63, 78, 54, C.membrane, 0.08, 44);
    grain(c, area, 0.08);
  });
  const barrier = plate(10, 64, c => {
    const door = new Path2D();
    door.roundRect(0.6, 0, 8.8, 64, 3);
    fill(c, door, C.energy);
    line(c, door, mix(C.energy, C.ink, 0.41), 1.15);
    const cuts = new Path2D();
    for (let y = 6; y < 72; y += 5) { cuts.moveTo(1.8, y); cuts.lineTo(8.2, y - 4); }
    hatch(c, door, cuts, C.inkSoft);
  });
  function bead(x: number, y: number, wrong: boolean, r = 8) {
    ctx.drawImage(wrong ? wrongMark : right, x - r, y - r, 2 * r, 2 * r);
  }

  function carrier(x: number, y: number, angle: number, loose = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = C.inkSoft;
    ctx.stroke(loops);
    ctx.lineWidth = 11;
    ctx.stroke(arm);
    ctx.strokeStyle = C.water;
    ctx.lineWidth = 7;
    ctx.stroke(arm);
    ctx.strokeStyle = C.inkSoft;
    ctx.lineCap = "butt";
    ctx.lineWidth = 5;
    ctx.setLineDash([1.25, 3.25]);
    ctx.stroke(arm);
    ctx.setLineDash([]);
    ctx.rotate(-angle + loose);
    f.box(-16, -12, 32, 13, C.inkSoft, 6);
    for (const i of [-1, 0, 1]) f.box(10 * i - 3, -6, 6, i ? 9 : 5, i ? C.water : C.selfish, 2);
    ctx.restore();
    bead(x + reach * Math.sin(angle), y - reach * Math.cos(angle), true, 10);
  }

  function delivery(paid: boolean) {
    const t = easeInOut(progress);
    // GTP commits the lower carrier before it swings. Keep the closed
    // barrier behind it throughout the swing, like a ratchet.
    const lockTime = 0.35;
    let pos = step === Beat.Start ? 0 : 1;
    if (step === Beat.Forward) pos = paid ? easeInOut((progress - lockTime) / (1 - lockTime)) : easeInOut(progress * 1.4);
    if (!paid && step === Beat.Back) pos = 1 - t;
    if (!paid && step === Beat.Retry) pos = t;
    const fall = paid && step >= Beat.Reject ? (step === Beat.Reject ? t : 1) : 0;
    const bond = !paid && step === Beat.Join ? t : 0;
    const shut = !paid || step === Beat.Start ? 0 : step === Beat.Forward ? easeInOut(progress / lockTime) : 1;
    const angle = (2 * pos - 1) * swing + fall;
    ctx.drawImage(chamber, 10, 27, 320, 127);
    // The reading slot stays put until rejection breaks the pairing.
    ctx.drawImage(base, hinge - 88, 134, 176, 22);
    f.box(59, 129, 174, 8, C.inkSoft);
    for (let i = -8; i <= 8; i++) f.box(hinge + 10 * i - 4, 130, 8, 6, Math.abs(i) <= 1 ? C.card : C.dead, 2);
    if (!paid || step < Beat.Reject) arc(f, paid, step === Beat.Back && !paid);
    if (shut > 0) {
      const door = 55 + 78 * pos;
      ctx.drawImage(barrier, 0, 0, 20, 128 * shut, door - 5, 38, 10, 64 * shut);
      f.dot(door, 38 + 64 * shut, 6, C.energy);
      f.dot(door, 38 + 64 * shut, 2.5, C.inkSoft);
      ctx.drawImage(gtp, door - 8, 30, 16, 16);
    }
    if (paid && step === Beat.Retry) {
      const bump = Math.sin(Math.PI * t);
      ctx.save();
      ctx.globalAlpha = t;
      ctx.translate(36 + 20 * bump, 113);
      ctx.scale(0.78, 0.78);
      carrier(0, 0, 1.02, 0.42);
      ctx.restore();
      arrow(ctx, 102, 78, 122, 78);
      f.line([[122, 72], [122, 84]], C.inkSoft);
    }
    if (paid && step >= Beat.Reset) {
      // Dissociation ends the attempt. Cut to a fresh encounter outside the
      // slot rather than sweeping the rejected carrier back through the door.
      const retry = step === Beat.Reset ? progress : 1;
      ctx.globalAlpha = 1 - easeInOut(2 * retry);
      if (ctx.globalAlpha) carrier(hinge + 72, seat - 25, angle, 1);
      ctx.globalAlpha = easeInOut(2 * retry - 1);
      carrier(91, 104, -0.77);
      arrow(ctx, 94, 113, 126, 123);
      f.text(tr("初选", "First check"), 277, 128, 13);
      f.line([[238, 128], [220, 120], [168, 120]], C.inkSoft, 1.3);
      ctx.globalAlpha = 1;
    } else {
      if (fall > 0) arrow(ctx, 167, 119, 189, 103);
      carrier(hinge + 72 * fall * fall, seat - 25 * fall, angle, fall);
    }
    // The peptide end comes to the amino acid, which is still on its carrier.
    const end = 247 - 16 * bond;
    const chain = [[end, 68], [265 - 10 * bond, 59], [282 - 6 * bond, 69], [301, 66], [315, 50]];
    f.line(chain, C.ok, 3);
    if (bond > 0) {
      f.line([[end, 68], [end - 18 * bond, 68]], C.ok, 4);
      bead(212, 68, true, 10);
      ctx.beginPath();
      ctx.arc(212, 68, 16 + 5 * (1 - bond), 0, Math.PI * 2);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = C.selfish;
      ctx.stroke();
    }
    for (const [x, y] of chain) bead(x, y, false);
    if (step === Beat.Start) {
      f.text(tr("搬运工", "Carrier"), 43, 104, 13);
      f.line([[69, 104], [87, 104], [103, 112]], C.inkSoft, 1.3);
      f.text(tr("蛋白链", "Protein chain"), 279, 36, 13);
      f.text(tr("读字口", "Reading slot"), 281, 133, 13);
    } else if (paid && step !== Beat.Retry && step < Beat.Reset && pos === 1) {
      f.text(step >= Beat.Reject ? tr("GTP 白花了", "GTP wasted") : tr("单向门", "One-way door"), 65, 97, 13);
      f.line([[110, 97], [124, 97]], C.inkSoft, 1.3);
    } else if (!paid && step === Beat.Wait) {
      f.dot(64, 91, 20, C.line);
      f.dot(64, 91, 18, C.paper);
      f.line([[56, 91], [64, 91], [64 + 15 * Math.sin(t * 2 * Math.PI), 91 - 15 * Math.cos(t * 2 * Math.PI)]], C.inkSoft);
    }
  }

  // These are the deliveries from one batch, not two different protein lengths.
  // Spread both samples across the same four rows.
  const chains = [100, 82].map(count => Array.from({ length: count }, (_, i) => {
    const cols = Math.ceil(count / 4);
    const line = Math.floor(i / cols), col = i % cols;
    const x = 26 + (line % 2 ? cols - 1 - col : col) * 288 / (cols - 1);
    return [x, 44 + 21 * line + 4 * Math.sin(x / 22 + line * 0.8)];
  }));
  const errors = [3, 16, 22, 35, 44, 57, 62, 78, 84, 93];
  function protein(paid: boolean) {
    const chain = chains[paid ? 1 : 0];
    f.line(chain, C.ok, 2.5);
    chain.forEach(([x, y], i) => bead(x, y, paid ? i === 36 : errors.includes(i), 5));
    f.text(paid ? tr("接上 81 对、1 错 · 18 个退回重来", "81 right, 1 wrong joined · 18 sent back")
      : tr("接上 100 个，90 对、10 错", "100 joined · 90 right, 10 wrong"), 170, 137, 14);
  }

  f.drawWith(() => {
    for (const paid of [false, true]) {
      ctx.save();
      if (paid) ctx.translate(0, 164);
      if (paid) ctx.drawImage(gtp, 10, 6, 16, 16);
      label(ctx, paid ? tr("花 GTP", "With GTP") : tr("不花 GTP", "No GTP"), paid ? 32 : 12, 14, { size: 14, weight: 600, halo: false });
      label(ctx, steps[step][paid ? 1 : 0], 328, 14, { size: 13, weight: 600, align: "right", halo: false });
      if (step === Beat.Result) {
        ctx.globalAlpha = easeInOut(progress);
        protein(paid);
      } else delivery(paid);
      ctx.restore();
    }
    f.line([[12, 160], [328, 160]], C.line, 1.2);
    f.line([[12, 325], [328, 325]], C.line, 1.2);
    bead(25, 342, false, 7);
    f.text(tr("对的氨基酸", "Right amino acid"), 39, 342, 13, "left");
    bead(181, 342, true, 7);
    f.text(tr("错的氨基酸", "Wrong amino acid"), 195, 342, 13, "left");
  });
  go(Beat.Start);
  animate(f.host, dt => {
    if (!play.isPlaying() && !(stepping && progress < 1)) return;
    elapsed += dt;
    if (progress < 1) {
      progress = Math.min(1, elapsed / 0.8);
      f.redraw();
    }
    if (!play.isPlaying()) return;
    if (step === Beat.Result && progress === 1) play.set(false);
    else if (elapsed >= 3.6) go(step + 1);
  });
}

function arc(f: Figure, paid: boolean, backwards: boolean) {
  const { ctx } = f;
  ctx.save();
  ctx.beginPath();
  ctx.arc(hinge, seat, reach, -Math.PI / 2 - swing, -Math.PI / 2 + swing);
  ctx.strokeStyle = C.machine;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([3, 4]);
  ctx.stroke();
  ctx.restore();
  if (!paid) arrow(ctx, 118, 43, 102, 50, C.inkSoft, backwards ? 2.5 : 1.5);
  arrow(ctx, 174, 43, 190, 50, C.inkSoft, paid ? 2.5 : 1.5);
}
