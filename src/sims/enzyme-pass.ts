import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { arrow, button, C, circle, easeInOut as ease, guide, label, mix, readout, reducedMotion, row, stepDots, stepText, markRestart } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";
import { proteinSurface } from "./protein-surface";
import { bloom, disc, fill, grain, line, plate } from "./illustration";

type Figure = ReturnType<typeof molecularFigure>;

/** Follow the same bond in water and in a schematic cutaway of the active site. */
export function mount(el: HTMLElement): void {
  const f = molecularFigure(el, 380, tr(
    "活性位点让带正电的侧链紧挨着环上积起负电荷的地方。下方两条曲线的起点和终点相同，有酶的山口更低。",
    "The active site puts a positive side chain next to the spot where negative charge builds on the ring. The two curves below share their endpoints, with a lower pass for the enzyme.",
  ));
  const { ctx } = f;
  ctx.canvas.style.background = C.paper;
  const steps = [
    // The opening still is the instant the two views explain each other.
    [tr("山口为什么变矮了？", "What lowers the pass?"),
      tr("键快断时，环上刚冒出的负电荷，正挨着侧链的正电荷。", "Just as the bond starts to break, a negative charge appears beside the positive side chain.")],
    [tr("没有酶，键又缩了回去", "In water, the bond springs back"),
      tr("热碰撞把键拉长了一点，离翻过山口还差得远。", "A jolt stretches the bond, but it rarely stretches far enough to break.")],
    [tr("活性位点把原料扶稳", "The active site grips the ring"),
      tr("左边的侧链扶住环，让环上连着那根键的地方正挨着带正电的侧链。", "Side chains on the left hold the ring so that the spot where the bond attaches sits right beside the positive side chain.")],
    [tr("正负电荷相吸", "Opposite charges attract"),
      tr("环上积起负电荷，旁边的正电荷稳住了这个半断不断的姿势。", "The positive side chain steadies the ring as its negative charge grows.")],
    [tr("键断了，产物离开", "The bond breaks"),
      tr("二氧化碳和剩下的部分都离开了，空出的活性位点又能接住下一份原料。", "Both products leave. The empty active site can take another molecule.")],
    [tr("山谷没动，山口低了", "Same valleys, lower pass"),
      tr("酶让分子更容易到达半断不断的姿势，原料和产物的能量都没变。", "The half-broken pose is easier to reach. The energies at the start and end stay the same.")],
  ];
  const last = steps.length - 1;
  const still = reducedMotion();
  const draw = reaction(f);
  const controls = row(f.host);
  let step = 0, elapsed = 0, progress = 1, paused = false;
  const play = stepPlayer(controls, false, on => {
    paused = !on;
    if (on && (step === 0 || step === last)) show(1);
  });
  const back = button(controls, tr("上一步", "Back"), () => {
    play.set(false);
    show(step - 1, true);
  });
  const next = button(controls, "", () => {
    play.set(false);
    show(step === last ? 1 : step + 1);
  }, "btn-primary");
  back.dataset.action = "back";
  next.dataset.action = "advance";
  controls.classList.add("experiment-controls");
  const out = readout(f.host);
  out.setAttribute("aria-live", "polite");

  function show(i: number, jump = false) {
    step = i;
    elapsed = 0;
    paused = false;
    progress = still || jump || i === 0 || i === last ? 1 : 0;
    back.disabled = i <= 1;
    next.textContent = i === 0 ? tr("分步看", "Step by step") : i === last ? tr("↺ 重来", "↺ Restart") : tr("下一步", "Next step");
    markRestart(next, i === last);
    out.textContent = (i ? stepText(i, last) + " · " : "") + steps[i][1];
    ctx.canvas.ariaDescription = i === last
      ? tr("无酶时，模仿用的小分子约 7800 万年才有一半发生反应。有酶时，处理一份天然原料只需几十毫秒。",
           "Without the enzyme, half of the stand-ins react in about 78 million years. With the enzyme, one round on the natural ingredient takes tens of milliseconds.")
      : steps[i][0];
    f.redraw();
  }

  f.drawWith(() => {
    ctx.lineCap = ctx.lineJoin = "round";
    const title = step === 1 && progress < 0.5 ? tr("水中，没有酶", "In water, without the enzyme") : steps[step][0];
    label(ctx, title, 14, 16, { size: 15, weight: 600, halo: false });
    if (step) stepDots(ctx, step, last, 300, 16);
    draw(step || 3, progress);
  });
  show(0);
  guide(el, (i, tick, prior) => {
    if (prior < 0) {
      play.set(false);
      show(i, true);
    }
    progress = tick / 100;
    elapsed = progress * (i === 1 ? 1.9 : 0.8);
    f.redraw();
  });
  play.animate(f.host, dt => {
    if (paused || (progress === 1 && !play.isPlaying())) return;
    elapsed += dt;
    if (progress < 1) {
      progress = Math.min(1, elapsed / (step === 1 ? 1.9 : 0.8));
      f.redraw();
    }
    if (play.isPlaying() && progress === 1 && play.read(dt, step === 3 ? 4.5 : 3.6)) {
      show(step + 1);
      if (step === last) play.set(false);
    }
  }, () => !paused && progress < 1);
}

function reaction(f: Figure) {
  const { ctx } = f;
  const chart = energyPass(f);
  // The open mouth leaves room for the ring and its departing group. The three
  // branches are drawn separately so the contact points can be seen in profile.
  const enzyme = proteinSurface(286, 145, [
    [45, 62, 42, 41], [42, 93, 33, 27], [36, 39, 22, 28], [60, 34, 19, 29],
    [83, 103, 46, 35], [59, 86, 29, 37], [100, 85, 29, 17], [124, 106, 47, 36],
    [172, 108, 44, 29], [210, 92, 53, 36], [232, 101, 30, 27], [248, 69, 35, 36],
    [239, 38, 27, 34], [213, 63, 29, 20], [47, 114, 17, 10], [85, 119, 19, 15, 35],
    [142, 107, 28, 17, 41], [203, 102, 35, 18, 42], [257, 47, 22, 25, 31],
  ]);
  const ring = disc(C.energy), group = disc(C.inkSoft), tip = disc(C.membrane);
  const field = plate(82, 82, c => {
    bloom(c, 41, 42, 24, 36, C.energy, 0.42, 37);
    bloom(c, 39, 39, 17, 24, C.energy, 0.43, 65);
  });
  const water = plate(318, 198, c => {
    const pool = new Path2D();
    pool.roundRect(0, 0, 318, 198, 15);
    fill(c, pool, C.water);
    c.clip(pool);
    bloom(c, 130, 107, 138, 75, C.membrane, 0.09, 92);
    bloom(c, 223, 172, 126, 82, C.machine, 0.12, 39);
    grain(c, pool, 0.17);
  });
  const hex = new Path2D("M28 0 L14 24 L-14 24 L-28 0 L-14 -24 L14 -24 Z");
  const ringEdge = mix(C.energy, C.ink, 0.59);
  const branch = mix(C.membrane, C.ink, 0.28);
  const tint = mix(C.membrane, C.water, 0.55);

  function note(text: string, x: number, y: number, toX: number, toY: number) {
    const end = y + (toY > y ? 10 : -10);
    const line = [[x, end], [toX, toY]];
    f.line(line, C.paper, 3.5);
    f.line(line, C.inkSoft, 1.3);
    f.dot(toX, toY, 2, C.inkSoft);
    label(ctx, text, x, y, { align: "center", weight: 600, size: 13 });
  }

  function arm(x: number, y: number, u: number, v: number, tx: number, ty: number) {
    const points = [[x, y], [u, v], [tx, ty]];
    f.line(points, C.water, 10);
    f.line(points, branch, 7);
    f.line(points, tint, 4);
    ctx.drawImage(tip, x - 8, y - 8, 16, 16);
    ctx.drawImage(tip, tx - 9, ty - 9, 18, 18);
  }

  function charge(x: number, y: number, positive: boolean) {
    f.dot(x, y, 13, C.card);
    f.dot(x, y, 11.5, positive ? C.membrane : C.ink);
    f.line([[x - 5, y], [x + 5, y]], C.card, 2.8);
    if (positive) f.line([[x, y - 5], [x, y + 5]], C.card, 2.8);
  }

  function scene(pose: number, t: number, miniature = false) {
    const free = pose === 1;
    // The dot follows the bond, including both failed excursions in water.
    const attempt = free ? Math.sin(2 * Math.PI * t) ** 2 : 0;
    const dock = pose === 2 ? ease(t) : 1;
    const strain = pose === 3 ? ease(t) : Number(pose === 4);
    const leave = pose === 4 ? ease(t) : 0;
    const escape = pose === 4 ? ease(t / 0.75) : 0;
    const lift = pose === 4 ? ease((t - 0.27) / 0.73) : 0;
    if (!miniature) chart(free ? 0.24 * attempt : (strain + leave) / 2, strain);
    // Pull back as the products separate so the empty pocket remains in view.
    ctx.translate(170, 225);
    ctx.scale(1 - 0.22 * leave, 1 - 0.22 * leave);
    ctx.translate(-170, -225);
    const pulling = free ? attempt * 0.5 : strain;
    const pair = strain * (1 - ease(escape * 4));
    const grip = ease((dock - 0.55) / 0.45) * (1 - ease(leave * 4));
    if (!free) {
      ctx.drawImage(enzyme, 27, 80, 286, 145);
      arm(59, 122, 79, 103, 94 + 7 * grip, 96 + 9 * grip);
      arm(85, 177, 89, 152, 111 + 8 * grip, 150 - 10 * grip);
      arm(222, 178, 195, 170, 175, 145);
      if (pair > 0) {
        ctx.globalAlpha = pair;
        ctx.drawImage(field, 130, 85, 82, 82);
        ctx.globalAlpha = 1;
      }
      charge(175, 145, true);
    }

    const drift = t * Math.PI;
    const x = free ? 139 + 5 * Math.sin(2 * drift) : 140 - 10 * (1 - dock) - 70 * lift;
    const y = free ? 126 + 5 * Math.sin(4 * drift) : 108 - 43 * (1 - dock) - 68 * lift;
    const angle = free ? 0.24 * Math.sin(2 * drift) : 0.24 * (1 - dock) - 0.3 * lift;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(angle);
    if (free) ctx.scale(1.24, 1.24);
    const length = 61 + 19 * pulling;
    if (!leave) {
      ctx.setLineDash(pulling > 0.65 ? [4, 5] : []);
      f.line([[28, 0], [length, 0]], C.inkSoft, 6 - 3.5 * pulling);
      ctx.setLineDash([]);
    }
    line(ctx, hex, ringEdge, 7);
    line(ctx, hex, C.energy, 4.5);
    for (let i = 0; i < 6; i++) {
      ctx.drawImage(ring, 20, -8, 16, 16);
      ctx.rotate(Math.PI / 3);
    }
    if (leave) {
      ctx.restore();
      ctx.save();
      ctx.translate(220 + 59 * escape, 108 - 68 * escape);
    } else ctx.translate(length, 0);
    ctx.rotate(-0.95 * escape);
    for (const side of [-1, 1]) {
      const dx = 10 * (1 - escape), dy = side * (14 + 4 * escape);
      f.line([[0, 0], [dx, dy]], C.inkSoft, 5);
      ctx.drawImage(group, dx - 8, dy - 8, 16, 16);
    }
    ctx.drawImage(group, -9, -9, 18, 18);
    ctx.restore();
    if (pair) {
      ctx.save();
      ctx.translate(168, 108); ctx.scale(pair, pair);
      charge(0, 0, false);
      ctx.restore();
    }

    if (miniature) return;
    if (free) {
      const mid = (length + 28) * 0.62;
      note(tr("原料的环", "Ring"), 85, 56, x - 29, y - 25);
      note(tr("要断的键", "Bond"), 230, 56, x + mid * Math.cos(angle), y + mid * Math.sin(angle) - 4);
      note(tr("要脱去的二氧化碳", "Carbon dioxide group"), 232, 203,
        x + 1.24 * ((length + 10) * Math.cos(angle) - 14 * Math.sin(angle)), y + 1.24 * ((length + 10) * Math.sin(angle) + 14 * Math.cos(angle)) + 9);
      label(ctx, tr("水中", "In water"), 28, 203, { weight: 600, halo: false });
    } else if (pose !== 4) {
      ctx.globalAlpha = grip;
      note(tr("环", "Ring"), 99, 54, 124, 77);
      note(pose === 2 ? tr("要断的键", "Bond") : tr("快断的键", "Stretched bond"), 214, 54, 188, 103);
      note(tr("带正电的侧链", "Positive side chain"), 239, 198, 188, 145);
      note(tr("侧链", "Side chains"), 67, 198, 97, 146);
    }
  }

  function comparison() {
    for (const withEnzyme of [false, true]) {
      const y = withEnzyme ? 180 : 82;
      ctx.save();
      ctx.translate(72, y);
      const scale = withEnzyme ? 0.39 : 0.56;
      ctx.scale(scale, scale); ctx.translate(-170, -130);
      scene(withEnzyme ? 3 : 1, 1, true);
      ctx.restore();
      const title = withEnzyme ? tr("有酶", "With enzyme") : tr("无酶", "Without enzyme");
      const time = withEnzyme ? tr("几十毫秒", "Tens of milliseconds") : tr("约 7800 万年", "About 78 million years");
      const measure = withEnzyme ? tr("处理一份天然原料", "One round on the ingredient") : tr("模仿用的小分子有一半发生反应", "For half the stand-ins to react");
      label(ctx, title, 137, y - 25, { weight: 600, halo: false });
      label(ctx, time, 137, y - 2, { weight: 700, size: 15, halo: false });
      label(ctx, measure, 137, y + 21, { halo: false });
    }
    f.line([[23, 131], [317, 131]], C.line, 1);
    chart(0.5, 1);
  }

  return (pose: number, t: number) => {
    ctx.drawImage(water, 11, 32, 318, 198);
    if (pose === 5) return comparison();
    ctx.save();
    scene(pose, t);
    ctx.restore();
    if (pose === 4) {
      ctx.globalAlpha = ease((t - 0.6) / 0.4);
      label(ctx, tr("产物", "Product"), 91, 44, { align: "center", weight: 600 });
      label(ctx, tr("二氧化碳", "Carbon dioxide"), 254, 47, { align: "center", weight: 600 });
      note(tr("空出的活性位点", "Empty active site"), 176, 110, 153, 147);
    }
  };
}

function energyPass(f: Figure) {
  const { ctx } = f;
  // Both curves share the exact endpoint energies. Sample the same profile
  // for the moving marker, so it cannot drift away from either track.
  const height = (t: number, peak: number) => {
    const base = t < 0.5 ? 340 : 351;
    return base + (peak - base) * Math.sin(Math.PI * t) ** 2;
  };
  function path(peak: number) {
    const p = new Path2D();
    for (let i = 0; i <= 144; i++) p.lineTo(26 + i * 2, height(i / 144, peak));
    return p;
  }
  const high = path(264), low = path(308);
  const area = new Path2D(low);
  area.lineTo(314, 356); area.lineTo(26, 356);
  const slope = plate(340, 56, c => {
    c.translate(0, -304);
    c.clip(area);
    fill(c, area, mix(C.paper, C.membrane, 0.13));
    bloom(c, 172, 321, 102, 26, C.membrane, 0.45, 43);
    bloom(c, 213, 332, 68, 20, C.machine, 0.38, 64);
    bloom(c, 146, 356, 161, 17, C.paper, 0.87, 78);
    grain(c, area, 0.53);
  });
  const hatch = new Path2D();
  for (let x = 26; x < 340; x += 5) {
    hatch.moveTo(x, 260); hatch.lineTo(x - 45, 351);
  }
  const between = new Path2D(high);
  between.lineTo(314, 356); between.lineTo(26, 356);
  between.addPath(area);
  const tint = mix(C.energy, C.paper, 0.8);
  return (position: number, lowering: number) => {
    label(ctx, tr("能量 ↑", "Energy ↑"), 15, 249, { color: C.inkSoft });
    label(ctx, tr("无酶", "Without enzyme"), 170, 248, { align: "center", weight: 600 });
    ctx.save();
    ctx.globalAlpha = lowering;
    ctx.fillStyle = tint; ctx.fill(between, "evenodd");
    ctx.save(); ctx.clip(between, "evenodd");
    ctx.lineWidth = 0.7; ctx.strokeStyle = C.energy; ctx.stroke(hatch); ctx.restore();
    ctx.drawImage(slope, 0, 304, 340, 56);
    ctx.lineWidth = 3; ctx.strokeStyle = C.membrane; ctx.stroke(low);
    arrow(ctx, 170, 271, 170, 297);
    label(ctx, tr("有酶", "With enzyme"), 170, 332, { align: "center", size: 13, weight: 600, halo: C.water });
    ctx.restore();
    ctx.lineWidth = 2; ctx.strokeStyle = C.inkSoft;
    ctx.setLineDash([4, 5]); ctx.stroke(high); ctx.setLineDash([]);
    f.dot(26, 340, 3.5, C.inkSoft); f.dot(314, 351, 3.5, C.inkSoft);
    label(ctx, tr("原料", "Starting material"), 15, 362);
    label(ctx, tr("产物", "Products"), 325, 367, { align: "right" });
    const x = 26 + 288 * position, y = height(position, lowering ? 308 : 264);
    circle(ctx, x, y, 6.5);
    ctx.fillStyle = C.energy; ctx.fill();
    ctx.lineWidth = 1.8; ctx.strokeStyle = C.ink; ctx.stroke();
  };
}
