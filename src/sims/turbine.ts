// Two cuts through the same turbine, first along the rotor axis and then
// through the fixed head. The two water channels are unfolded into the page.
import { tr } from "../i18n";
import { animate, arrow, button, C, easeInOut, label, mix, playButton, readout, reducedMotion, row, segmented, stepDots, stepText } from "./lib";
import { bilayer, turbine } from "./crista";
import { molecularFigure } from "./molecular-drawing-kit";
import { proteinSurface } from "./protein-surface";
import { bloom, disc, fill, grain, line, plate } from "./illustration";
import { waterField } from "./energy-art";

type Figure = ReturnType<typeof molecularFigure>;
type View = "rotor" | "equal" | "head";
const pitch = Math.PI / 4;
const third = 2 * Math.PI / 3;

/** Episode 2 follows a slot. Episode 3 starts at the other end of the shaft. */
export function mount(el: HTMLElement, data: DOMStringMap) {
  const withHead = data.view === "head";
  const f = molecularFigure(el, 380, el.querySelector("figcaption")!.textContent!);
  f.ctx.canvas.style.background = C.paper;
  const still = reducedMotion();
  const rotor = drawRotor(f);
  const head = withHead ? drawHead(f) : undefined;
  const controls = row(f.host);
  let view: View = withHead ? "head" : "rotor";
  let step = 0, progress = 1, manual = false;
  const scenes = {
    rotor: [
      [tr("为什么更容易往一边转？", "Why favour one direction?"), tr("盯住黑圈里的空槽。两条通道各通膜的一侧，彼此不通。", "Watch the slot circled in black. The two channels lead to opposite sides and never meet."), 0],
      [tr("空槽带负电", "An empty slot is negative"), tr("乱撞让转子来回晃，带负电的空槽却很难转进膜的油层。", "Jostling rocks the rotor both ways. A negative slot can hardly enter the oily part of the membrane."), 2.5],
      [tr("接住一个质子", "A proton binds"), tr("外侧质子多，空槽很容易接到一个，正负电荷刚好抵消。", "With so many protons outside, one soon lands in the slot and cancels its charge."), 2.6],
      [tr("转过一格", "One step forward"), tr("这个槽能转进油层了。看出口，另一个槽正带着质子过来。", "The neutral slot can swing into the oil. Another slot brings a proton to the exit."), 2.5],
      [tr("放走一个质子", "A proton leaves"), tr("内侧质子少，出口的空槽很难再接到一个，也就很难退回油层。", "Few protons reach the exit from inside. The empty slot is unlikely to refill and swing back into the oil."), 3.3],
      [tr("跟着黑圈转", "Follow the black ring"), tr("每一格都这样接一个、放一个。黑圈里的质子转了将近一圈，才从出口离开。", "Each step takes in one proton and lets one go. The marked slot carries its proton almost a full turn before letting go."), 9],
      [tr("转满一圈", "One full turn"), tr("空槽沿着固定部分回到入口。这一圈共送过 8 个质子，放出 3 个 ATP。", "The empty slot returns to the entry along the fixed part. In one turn, 8 protons cross and 3 ATP are released."), 2.7],
    ],
    equal: [
      [tr("两边一样多", "Equal on both sides"), tr("两边的槽接到质子的机会一样大。看一来一回。", "A slot can pick up a proton just as easily on either side. Watch a pair of steps."), 0],
      [tr("从外侧接", "From outside"), tr("这个槽从外侧接到质子，转子往前转了一格，另一个槽向内侧放出质子。", "A proton binds from outside. The rotor steps forward and releases another proton inside."), 3],
      [tr("从内侧接", "From inside"), tr("这回内侧也能轻易补上一个质子，刚空出来的槽又能往回转了。", "Now a proton from inside readily refills the empty slot, so it can turn back."), 2.6],
      [tr("来回晃，没有偏向", "No favoured direction"), tr("退一格，向外侧放出一个质子。来来回回，平均下来不往哪边转。", "One step back releases a proton outside. Over time, neither direction wins."), 2.8],
    ],
    head: [
      [tr("头部不转，轴在转", "The shaft turns, the head stays still"), tr("认准上方圈出的口袋。三个口袋各差一步，转轴每转三分之一圈，就有一个放出 ATP。", "Follow the top pocket. The three pockets are one step apart, so one releases ATP every third of a turn."), 0],
      [tr("第一步，接住原料", "Step 1: take in ADP"), tr("上方的口袋接住 ADP 和磷酸。左下方的口袋张开，放出 ATP。", "The top pocket takes in ADP and phosphate. The lower left pocket opens and releases ATP."), 3],
      [tr("第二步，合拢", "Step 2: close"), tr("上方的口袋合拢，ADP 和磷酸结合成 ATP，还被紧紧抓在里面。", "The top pocket clamps shut. ADP and phosphate join to form ATP, still held tight."), 3],
      [tr("第三步，撬开", "Step 3: pry open"), tr("转轴把上方的口袋撬开，ATP 才能脱身。轴转了一圈，三个口袋各放出一个 ATP。", "The shaft pries the top pocket open, freeing its ATP. In one turn all three pockets have released one ATP each."), 3],
    ],
  } as const;
  const play = playButton(controls, false, on => {
    if (on) manual = false;
    if (on && progress === 1) start(step === scenes[view].length - 1 ? 1 : step + 1);
  });
  const back = button(controls, tr("上一步", "Back"), () => jump(step - 1));
  const next = button(controls, tr("下一步", "Next"), () => {
    play.set(false);
    if (still) jump(step + 1);
    else { manual = true; start(step + 1); }
  });
  button(controls, tr("重来", "Reset"), () => jump(0));
  const choices = segmented<View>(row(f.host), "", [
    { label: tr("外侧质子多", "More outside"), value: "rotor" },
    { label: tr("两侧一样多", "Equal sides"), value: "equal" },
    ...(withHead ? [{ label: tr("固定的头部", "Fixed head"), value: "head" as const }] : []),
  ], view, v => { view = v; jump(0); });
  const out = readout(f.host);
  out.setAttribute("aria-live", "polite");

  function describe() {
    const n = scenes[view].length - 1;
    back.disabled = !step;
    next.disabled = step === n;
    choices.buttons.forEach(b => b.setAttribute("aria-pressed", String(b.classList.contains("on"))));
    out.textContent = (step ? stepText(step, n) + " · " : "") + scenes[view][step][1];
    f.ctx.canvas.setAttribute("aria-label", scenes[view][step][0] + ". " + out.textContent);
    f.redraw();
  }
  function jump(i: number) {
    play.set(false);
    manual = false;
    step = i; progress = 1;
    describe();
  }
  function start(i: number) {
    step = i; progress = 0;
    describe();
  }
  f.drawWith(() => {
    const { ctx } = f;
    ctx.lineJoin = ctx.lineCap = "round";
    label(ctx, scenes[view][step][0], 13, 17, { weight: 600, size: 15 });
    stepDots(ctx, step, scenes[view].length - 1, 291, 17);
    const p = still ? 1 : progress;
    if (view === "head" && head) head(step ? step - 1 + easeInOut(p / 0.55) : 0);
    else rotor(view === "equal", step, p);
  });
  describe();
  animate(f.host, dt => {
    if (!manual && !play.isPlaying()) return;
    if (progress === 1) {
      if (play.isPlaying()) start(step + 1);
      return;
    }
    const seconds = manual ? (view === "rotor" && step === 5 ? 6 : 1.05) : scenes[view][step][2];
    progress = Math.min(1, progress + dt / seconds);
    if (progress === 1) {
      manual = false;
      if (step === scenes[view].length - 1) play.set(false);
    }
    if (!still) f.redraw();
  });
}

// One exchange has three distinct phases: bind, turn, release. Running the
// same exchange backwards swaps the two mouths, including the proton tracks.
function drawRotor(f: Figure) {
  const { ctx } = f;
  const proton = disc(C.proton), lipid = disc(C.membrane, "open");
  const fixed = proteinSurface(110, 204, [
    [54, 98, 44, 76], [56, 47, 40, 44], [56, 157, 40, 44], [33, 84, 31, 40],
    [31, 128, 29, 34], [79, 99, 27, 40], [81, 42, 20, 28], [80, 163, 22, 30],
  ]);
  const site = proteinSurface(46, 50, [
    [22, 24, 21, 23], [31, 26, 13, 19], [12, 17, 11, 12], [17, 37, 12, 10], [30, 10, 10, 9],
  ]);
  const core = mix(C.paper, C.oil, 0.13);
  const shade = mix(C.machine, C.ink, 0.43);
  const x = 106, y = 177, radius = 67;
  const lipX = x + radius * Math.cos(pitch / 2), offset = radius * Math.sin(pitch / 2);
  const channel = new Path2D();
  for (const side of [-1, 1]) {
    channel.moveTo(lipX, y + side * offset);
    channel.quadraticCurveTo(230, y + side * offset, 230, y + side * 102);
  }
  // The membrane and both bodies of water stay fixed behind the rotor.
  const layer = plate(320, 286, c => {
    c.translate(-10, -34);
    const bath = new Path2D();
    bath.roundRect(10, 34, 320, 286, 12);
    c.clip(bath);
    fill(c, bath, C.water);
    bloom(c, 188, 61, 161, 40, C.membrane, 0.1, 12);
    bloom(c, 155, 278, 181, 35, C.membrane, 0.1, 37);
    c.save();
    c.beginPath();
    c.rect(10, 85, 320, 184);
    c.clip();
    fill(c, bath, core);
    bloom(c, 110, 88, 186, 36, C.oil, 0.15, 46);
    bloom(c, 195, 269, 193, 56, C.oil, 0.13, 93);
    c.restore();
    grain(c, bath, 0.18);
    c.strokeStyle = mix(C.oil, C.ink, 0.28);
    c.lineWidth = 1.3;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 32; i++) {
        const px = 15 + i * 10, py = y + side * (92 + Math.sin(0.5 * i));
        for (const d of [-2, 2]) {
          c.beginPath(); c.moveTo(px + d, py);
          for (let k = 1; k <= 4; k++) c.lineTo(px + d + Math.sin(i + k * 3), py - side * (k * 4 + Math.cos(i * 2)));
          c.stroke();
        }
        c.drawImage(lipid, px - 5, py - 5, 10, 10);
      }
    }
  });
  const wheel = plate(168, 168, c => {
    c.translate(84, 84);
    const ring = new Path2D();
    ring.arc(0, 0, 82, 0, 2 * Math.PI);
    ring.moveTo(42, 0);
    ring.arc(0, 0, 42, 0, 2 * Math.PI, true);
    fill(c, ring, mix(C.machine, C.water, 0.36));
    c.save();
    c.clip(ring);
    bloom(c, 16, 22, 106, 61, C.machine, 0.69, 55);
    bloom(c, -53, -36, 61, 60, shade, 0.45, 61);
    grain(c, ring, 0.56);
    const cuts = new Path2D();
    for (let i = 0; i < 96; i++) {
      const a = i * Math.PI / 48;
      cuts.moveTo(43 * Math.cos(a), 43 * Math.sin(a));
      cuts.lineTo(53 * Math.cos(a + 0.06), 53 * Math.sin(a + 0.06));
    }
    line(c, cuts, shade, 0.75);
    c.restore();
    line(c, ring, shade, 1.8);
  });

  function particle(px: number, py: number, size: number, charged = false) {
    ctx.drawImage(proton, px - size / 2, py - size / 2, size, size);
    if (charged) {
      f.line([[px - 4, py], [px + 4, py]], C.card, 2);
      f.line([[px, py - 4], [px, py + 4]], C.card, 2);
    }
  }
  function slot(px: number, py: number, loaded: boolean) {
    f.dot(px, py, 12, shade); f.dot(px, py, 10, C.card);
    if (loaded) particle(px, py, 17);
    else f.line([[px - 5, py], [px + 5, py]], C.ink, 2.6);
  }
  function bath(equal: boolean) {
    ctx.drawImage(layer, 10, 34, 320, 286);
    for (const side of [-1, 1]) {
      const n = equal ? 7 : side < 0 ? 14 : 2;
      const by = y + side * 119;
      const title = side < 0 ? tr("膜外侧", "Outside") : tr("膜内侧", "Inside");
      label(ctx, title, 20, by, { size: 14, weight: 600, halo: false });
      for (let i = 0; i < n; i++) {
        const px = 96 + (i * 47 % 211);
        particle(px + (px > 214 ? 25 : 0), by + side * (i % 2 ? 9 : -7), 11);
      }
    }
    ctx.drawImage(fixed, 160, 75, 110, 204);
    ctx.lineCap = "butt";
    ctx.strokeStyle = shade; ctx.lineWidth = 26; ctx.stroke(channel);
    ctx.strokeStyle = C.water; ctx.lineWidth = 22; ctx.stroke(channel);
    ctx.lineCap = "round";
    label(ctx, equal ? tr("外侧", "Outer") : tr("入口", "Entry"), 273, 119, { weight: 600, halo: false });
    label(ctx, equal ? tr("内侧", "Inner") : tr("出口", "Exit"), 273, 235, { weight: 600, halo: false });
    label(ctx, tr("固定部分", "Fixed part"), 322, 177, { align: "right", halo: C.water });
    f.line([[268, 119], [242, 119]], C.inkSoft, 1.4);
    f.line([[268, 235], [242, 235]], C.inkSoft, 1.4);
    label(ctx, tr("油层", "Oil"), 17, 110, { halo: core });
    for (const side of [-1, 1]) {
      const start = y + side * 90, end = y + side * 63;
      if (side === -1 || equal) arrow(ctx, equal ? 225 : 230, start, equal ? 220 : 225, end, C.proton, 2);
      if (side === 1 || equal) arrow(ctx, equal ? 231 : 225, end, equal ? 236 : 230, start, C.proton, 2);
    }
  }

  return (equal: boolean, step: number, p: number) => {
    // Seven forward steps take the marked slot from the entry to the exit.
    // The eighth returns it empty along the water-facing, fixed interface.
    const t = Math.min(1, p / 0.65);
    const phases = equal ? [0, 3 * t, 3 - t, 2 - 2 * t] : [0, 0, t, 1 + t, 2 + t, 3 + 18 * p, 21 + 3 * t];
    const time = phases[step], count = Math.max(0, Math.ceil(time / 3) - 1), phase = time - 3 * count;
    const blocked = !equal && (step === 1 || step === 4 && phase > 2.6);
    const jitter = equal || blocked && step === 4 ? Math.max(0, (p - 0.65) / 0.35) : blocked ? p : 0;
    const rock = (0.13 * Math.sin(17 * jitter) + 0.05 * Math.sin(31 * jitter)) * Math.sin(Math.PI * jitter);
    const turn = count + easeInOut(phase - 1) + rock;
    bath(equal);
    f.dot(x, y, 42, C.water);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-turn * pitch);
    ctx.drawImage(wheel, -84, -84, 168, 168);
    ctx.restore();
    for (let i = 0; i < 8; i++) {
      const angle = -(i + turn + 0.5) * pitch;
      const px = x + radius * Math.cos(angle), py = y + radius * Math.sin(angle);
      ctx.drawImage(site, px - 22, py - 23, 44, 46);
      const index = (i + count) % 8;
      const filled = index === 0 ? phase >= 1 : index !== 7 && (index !== 6 || phase <= 2);
      slot(px, py, filled);
      if (i === 0) {
        ctx.beginPath(); ctx.arc(px, py, 16, 0, 2 * Math.PI);
        ctx.strokeStyle = C.card; ctx.lineWidth = 5; ctx.stroke();
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2.6; ctx.stroke();
      }
    }
    label(ctx, tr("转子", "Rotor"), x, y, { size: 15, weight: 600, align: "center", halo: false });
    ctx.beginPath(); ctx.arc(x, y, 30, -0.36, -2.76, true);
    ctx.lineWidth = 2; ctx.strokeStyle = C.inkSoft; ctx.stroke();
    arrow(ctx, x - 24, y - 18, x - 29, y - 9, C.inkSoft, 2);
    if (equal || step === 1) arrow(ctx, x + 24, y - 18, x + 29, y - 9, C.inkSoft, 2);
    // Mark the oil boundary, first on entry and then on the return path.
    if (blocked) {
      const side = step === 1 ? -1 : 1;
      const bar = [[147, y + side * 39], [173, y + side * 57]];
      f.line(bar, C.card, 6);
      f.line(bar, C.ink, 2.6);
    }
    // Follow the same quadratic paths as the two channels.
    for (const side of [-1, 1]) {
      const u = side < 0 ? 1 - easeInOut(phase) : easeInOut(phase - 2);
      if (!u) {
        if (equal) particle(230, y + side * 119, 11);
        continue;
      }
      const px = lipX + (230 - lipX) * u * (2 - u);
      const py = y + side * (offset + (119 - offset) * u * u);
      particle(px, py, 17, u > 0.15);
    }
    slot(27, 339, false); slot(178, 339, true);
    label(ctx, tr("空槽，带负电", "Empty · negative"), 46, 339, { halo: false });
    label(ctx, tr("带质子，不带电", "With proton · neutral"), 197, 339, { halo: false });
    const atp = equal ? 0 : Math.floor((count + easeInOut(phase - 1)) * 3 / 8);
    label(ctx, tr(`净转过 ${Math.round(turn)} 格`, `Net steps  ${Math.round(turn)}`), 16, 365, { weight: 600, size: 14 });
    label(ctx, tr(`放出 ${atp} 个 ATP`, `ATP released  ${atp}`), 324, 365, { align: "right", weight: 600, size: 14 });
  };
}

// Viewed along the same shaft, each pocket stays put. The offset tip
// opens one pair of jaws while the other two admit or close on the cargo.
function drawHead(f: Figure) {
  const { ctx } = f;
  const machine = turbine(), membrane = bilayer();
  const jaw = proteinSurface(39, 69, [
    [23, 37, 15, 26], [18, 18, 16, 16], [20, 54, 16, 13],
    [10, 27, 9, 12], [26, 10, 8, 8], [11, 47, 8, 11],
  ]);
  const shaft = proteinSurface(44, 66, [
    [22, 44, 20, 20], [25, 25, 14, 23], [14, 19, 10, 14], [14, 47, 11, 15],
  ]);
  const phosphate = disc(C.energy);
  const gold = mix(C.energy, C.paper, 0.35);
  const dark = mix(C.ink, C.energy, 0.46);
  const x = 170, y = 235;
  const states = [tr("张开", "Open"), tr("ADP 和磷酸", "ADP + phosphate"), tr("合拢", "Closed")];
  const water = waterField(320, 313);
  // A fixed cut face behind the three moving pockets. Its inner edge stays
  // sharp where the offset shaft pushes a pair of jaws apart.
  const rim = plate(184, 184, c => {
    c.translate(92, 92);
    const ring = new Path2D();
    ring.arc(0, 0, 89, 0, 2 * Math.PI);
    ring.moveTo(33, 0);
    ring.arc(0, 0, 33, 0, -2 * Math.PI, true);
    fill(c, ring, mix(C.water, C.machine, 0.23));
    c.save(); c.clip(ring);
    for (let i = 0; i < 3; i++) {
      c.rotate(third);
      bloom(c, 0, -65, 46, 25, C.machine, 0.47, 19 + i);
      const cuts = new Path2D();
      for (let j = 0; j < 15; j++) {
        const r = 36 + 3.4 * j, a = 0.06 + 0.05 * Math.sin(j * 0.45);
        cuts.moveTo(r * Math.cos(a), r * Math.sin(a));
        cuts.arc(0, 0, r, a, 0.82 + 0.13 * Math.cos(0.32 * j));
      }
      line(c, cuts, C.machine + "96", 0.65);
    }
    grain(c, ring, 0.46);
    c.restore();
    line(c, ring, C.inkSoft, 1.25);
    c.beginPath(); c.arc(0, 0, 86, 0, Math.PI * 2);
    c.strokeStyle = C.machine; c.lineWidth = 0.74; c.stroke();
  });

  function token(px: number, py: number, atp: boolean) {
    f.box(px - 16, py - 10, 32, 20, dark, 9);
    f.box(px - 14.7, py - 8.7, 29.4, 17.4, atp ? gold : C.paper, 7.8);
    label(ctx, atp ? "ATP" : "ADP", px, py, { align: "center", size: 12, weight: 700, halo: false });
  }

  function pocket(i: number, turn: number) {
    const angle = -Math.PI / 2 - i * third;
    const ux = Math.cos(angle), uy = Math.sin(angle);
    const phase = (turn - i + 3) % 3;
    const closing = easeInOut((phase - 1.15) / 0.6);
    const opening = easeInOut((phase - 2.22) / 0.53);
    const gap = 10 + 10 * (1 - closing) + 10 * (1 - easeInOut(phase)) + 20 * opening;
    const px = x + ux * 63, py = y + uy * 63;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle + Math.PI / 2);
      ctx.scale(side, 1);
      ctx.translate(gap + 11, 0);
      ctx.rotate((gap - 12) / 65);
      ctx.drawImage(jaw, -17, -32, 34, 64);
      ctx.restore();
    }
    if (!i) {
      ctx.beginPath(); ctx.ellipse(px, py, 61, 39, 0, 0, 2 * Math.PI);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);
    }
    const travel = i ? 48 : 56;
    if (phase < 1.55) {
      const uptake = easeInOut((phase - 0.15) / 0.78);
      const dist = 45 * (1 - uptake);
      if (uptake > 0) {
        ctx.globalAlpha = Math.min(1, uptake * 3);
        token(px + ux * dist - 6 * (1 - closing), py + uy * dist, false);
        ctx.drawImage(phosphate, px + ux * dist + 11 - 15 * closing, py + uy * dist - 6, 12, 12);
        ctx.globalAlpha = 1;
      }
    } else {
      const dist = travel * easeInOut((phase - 2.53) / 0.46);
      token(px + ux * dist, py + uy * dist, true);
    }
    // Keep the product just beyond the opened jaws at the end of each step.
    if (turn >= 1 && phase < 0.24) {
      ctx.globalAlpha = 1 - easeInOut(phase / 0.24);
      token(px + travel * ux, py + travel * uy, true);
      ctx.globalAlpha = 1;
    }
    const caption = states[Math.round(phase) % 3];
    if (i === 0) {
      f.line([[228, 156], [244, 138], [272, 138]], C.inkSoft, 1.3);
      label(ctx, caption, 271, 126, { weight: 600, align: "center", halo: C.water });
    } else {
      label(ctx, caption, i === 1 ? 83 : 257, 331, { weight: 600, align: "center", halo: C.water });
    }
  }

  return (turn: number) => {
    ctx.drawImage(water, 10, 34, 320, 313);
    ctx.drawImage(membrane, 18, 38, 130, 32);
    machine(ctx, 73, 54, -turn * third);
    label(ctx, tr("转子", "Rotor"), 163, 51, { size: 13, weight: 600, halo: false });
    label(ctx, tr("转轴", "Shaft"), 163, 79, { size: 13, weight: 600, halo: false });
    label(ctx, tr("固定的头部", "Fixed head"), 163, 96, { size: 13, weight: 600, halo: false });
    for (const [sx, sy] of [[85, 51], [78, 79], [98, 96]]) {
      f.line([[sx, sy], [155, sy]], C.water, 3);
      f.line([[sx, sy], [155, sy]], C.inkSoft, 1);
    }
    ctx.setLineDash([3, 4]);
    f.line([[49, 116], [82, 259]], C.machine, 1);
    f.line([[96, 116], [158, 145]], C.machine, 1);
    ctx.setLineDash([]);
    ctx.drawImage(rim, x - 92, y - 92, 184, 184);
    for (let i = 0; i < 3; i++) pocket(i, turn);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-third * turn);
    ctx.drawImage(shaft, -22, -47, 44, 68);
    arrow(ctx, 0, 5, 0, -31, C.paper, 2.5);
    ctx.restore();
    const n = Math.floor(turn);
    const turns = ["0", "⅓", "⅔", "1"][n];
    label(ctx, tr(`转轴转了 ${turns} 圈`, `Shaft  ${turns} turn`), 16, 365, { weight: 600, size: 14 });
    label(ctx, tr(`放出 ${n} 个 ATP`, `ATP released  ${n}`), 324, 365, { align: "right", weight: 600, size: 14 });
  };
}
