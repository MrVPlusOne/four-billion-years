// Scaling an animal from a 2 g shrew to a 4 t elephant. The heart beats at
// the rate typical for that body mass; readouts give the energy burned per
// kilogram (Kleiber), the typical lifespan and the heartbeats in a lifetime.
// "Burn like a mouse" keeps a mouse's energy use per kilogram and shows how
// much more heat each square centimetre of skin would have to shed.

import { C, NARROW, animate, betAnswered, guide, label, mix, playButton, readout, row, segmented, slider, stage } from "./lib";
import { bloom, dot, fill, grain, hatch, line, plate } from "./illustration";
import { tr } from "../i18n";

const MOUSE = 0.02;
const factor = new Intl.NumberFormat("en", { maximumFractionDigits: 1 });
/** Heart rate in beats per minute for a mass in kg (Stahl 1967). */
const heartRate = (m: number) => 241 * m ** -0.25;
/** Typical lifespan in years for a mammal of mass m kg (a common allometric fit). */
const lifespan = (m: number) => 11.8 * m ** 0.2;
/** Resting energy use in kcal per day (Kleiber). */
const kleiber = (m: number) => 70 * m ** 0.75;

const LANDMARKS: [number, string, string][] = [
  [0.002, "鼩鼱", "shrew"],
  [0.02, "小鼠", "mouse"],
  [3.5, "猫", "cat"],
  [70, "人", "human"],
  [500, "马", "horse"],
  [4000, "大象", "elephant"],
];

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const beatsShown = betAnswered("beats", () => draw());
  const heatView = el.dataset.mode === "heat";
  const tiny = betAnswered("smallest", () => {
    range.input.min = String(Math.log10(0.002));
    draw();
  });
  const s = heatView ? stage(host, 0.42, 305, draw, 0.82) : stage(host, 0.56, 410, draw, 1.12);
  const ctl = row(host);
  const play = playButton(ctl, true);
  let logM = Math.log10(heatView ? 4000 : MOUSE);
  let mouseBurn = false;
  const range = slider(ctl, {
    label: tr("体重", "Mass"),
    min: Math.log10(tiny() ? 0.002 : MOUSE),
    max: Math.log10(4000),
    step: 0.01,
    value: logM,
    fmt: (v) => massLabel(10 ** v),
    onInput: (v) => { logM = v; draw(); },
  });
  range.input.parentElement!.style.flex = "1 1 185px";
  range.input.style.cssText = "flex:1;min-width:65px;width:0";
  const burn = heatView ? segmented(ctl, "", [
    { label: tr("按体重估算", "Mass estimate"), value: false },
    { label: tr("照小鼠那样烧", "burn like a mouse"), value: true },
  ], mouseBurn, (v) => { mouseBurn = v; draw(); }) : null;
  const out = readout(host);
  let phase = 0;
  let seconds = 0;

  const { icons, portrait } = mammalIllustrations();
  let reference: HTMLCanvasElement;
  let painted = -1;
  let last = "";

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    const m = 10 ** logM;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    const perKg = mouseBurn ? kleiber(MOUSE) / MOUSE : kleiber(m) / m;
    const heat = ((perKg * m) / m ** (2 / 3)) / (kleiber(MOUSE) / MOUSE ** (2 / 3));
    const hot = mouseBurn && heat > 2;
    const hr = heartRate(m);
    const life = lifespan(m);
    const beats = hr * 60 * 24 * 365.25 * life;
    const animal = nearest(m);
    const icon = icons[animal];
    const ax = narrow ? w * 0.266 : w * 0.235;
    const ay = narrow ? h * (heatView ? 0.28 : 0.207) : h * 0.417;
    const size = narrow ? w * 0.00345 : w * 0.00315;
    ctx.save();
    ctx.translate(ax, ay);
    ctx.scale(size, size);
    ctx.lineJoin = ctx.lineCap = "round";
    const choice = animal + (hot ? icons.length : 0);
    if (choice !== painted) {
      reference = portrait(animal, hot);
      painted = choice;
    }
    ctx.drawImage(reference, -72, -50, 144, 100);
    if (hot) {
      ctx.strokeStyle = C.proton;
      ctx.lineWidth = 1.45;
      for (let i = 0; i < 3; i++) {
        const puff = (seconds * 0.68 + i / 3) % 1;
        ctx.globalAlpha = 0.25 + 0.75 * Math.sin(puff * Math.PI);
        const x = -27 + 9 * i;
        const y = (animal < 3 ? -18 : -30) - 10 * puff;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(x + 6, y - 5, x - 5, y - 9, x, y - 15);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    // A quick contraction then a slower refill. The rate is capped at 600/min.
    const beat = Math.max(0, Math.sin(phase * Math.PI * 2)) ** 2;
    ctx.fillStyle = C.proton;
    ctx.strokeStyle = C.card;
    ctx.lineWidth = 1.3 / size;
    heart(ctx, icon.heart[0], icon.heart[1], (animal === 3 ? 7 : 10) * (1 - 0.27 * beat));
    ctx.stroke();
    ctx.restore();
    const tx = narrow ? w * 0.738 : ax;
    const ty = narrow ? ay - 20 : h * 0.725;
    const name = LANDMARKS[animal];
    label(ctx, massLabel(m), tx, ty, { size: 16, weight: 600, align: "center" });
    label(ctx, tr(`参照 · ${name[1]}`, `Reference · ${name[2]}`), tx, ty + 21, { align: "center" });
    if (hr > 600) label(ctx, tr("心跳已放慢", "Heartbeat slowed"), tx, ty + 42, { align: "center", size: 11 });
    const bx = narrow ? 14 : w * 0.47;
    const bw = w - bx - 14;
    const top = narrow ? h * (heatView ? 0.61 : 0.408) : heatView ? h * 0.35 : 35;
    const gap = heatView ? h * 0.2 : (h - top - 36) / 4;
    // A vertical tick at the mouse value makes unlike log scales comparable
    // as changes from a reference, not as absolute lengths across rows.
    function bar(i: number, name: string, text: string, v: number, ref: number, lo: number, hi: number, color: string) {
      const y = top + i * gap;
      const pos = (k: number) => Math.min(1, Math.max(0, Math.log(k / lo) / Math.log(hi / lo))) * bw;
      label(ctx, name, bx, y, { color: C.inkSoft, halo: false });
      label(ctx, text, bx + bw, y, { size: 14, weight: 600, align: "right", halo: false });
      ctx.lineCap = "round";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(bx, y + 14);
      ctx.lineTo(bx + bw, y + 14);
      ctx.strokeStyle = C.line;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx, y + 14);
      ctx.lineTo(bx + pos(v), y + 14);
      ctx.lineWidth = 4;
      ctx.strokeStyle = color;
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(bx + pos(v), y + 14, 3.6, 0, 2 * Math.PI);
      ctx.fill();
      ctx.fillStyle = C.ink;
      ctx.fillRect(bx + pos(ref) - 1, y + 8, 2, 12);
    }
    const ratio = perKg * m / kleiber(MOUSE);
    const times = (v: number) => v < 1 ? v.toFixed(2) : factor.format(v);
    const vsMouse = (v: number) => tr(`小鼠的 ${times(v)} 倍`, `${times(v)}× mouse`);
    if (heatView) {
      const area = (m / MOUSE) ** (2 / 3);
      bar(0, tr("皮肤面积", "Skin area"), vsMouse(area), area, 1, 0.1, 5000, C.machine);
      bar(1, tr("每平方厘米散热", "Heat / cm²"), vsMouse(heat), heat, 1, 0.4, 80, hot ? C.proton : C.energy);
    } else {
      bar(0, tr("每天总消耗", "Total per day"), vsMouse(ratio), ratio, 1, 0.1, 12000, C.energy);
      bar(1, tr("每公斤每天", "Per kg per day"), fmtKcal(perKg), perKg, kleiber(MOUSE) / MOUSE, 5, 600, C.energy);
      bar(2, tr("心跳", "Heart rate"), tr(`${Math.round(hr)} 次/分`, `${Math.round(hr)} /min`), hr, heartRate(MOUSE), 20, 1500, C.proton);
      bar(3, tr("按体重推算的寿命", "Life from mass"), tr(`${life.toFixed(1)} 年`, `${life.toFixed(1)} years`), life, lifespan(MOUSE), 1, 100, C.machine);
      // The first demonstration precedes the bet, even on a replay.
      if (beatsShown() && el.dataset.lectureStep !== "0") bar(4, tr("推算一生的心跳", "Lifetime beats"), tr(`${(beats / 1e8).toFixed(1)} 亿次`, `${(beats / 1e9).toFixed(1)} billion`), beats, heartRate(MOUSE) * 525960 * lifespan(MOUSE), 1e8, 1e10, C.machine);
      else label(ctx, tr("一生的心跳 · 先押下面那一题", "Lifetime beats · try the next bet first"), bx, top + 4 * gap, { color: C.inkSoft, halo: false });
    }
    const actual = animal === 1 ? tr("小鼠通常只活两三年，比按体重推算的短。", "Mice usually live 2–3 years, less than the mass estimate.")
      : tr("寿命只按体重推算，实际寿命因物种而异。", "Lifespan is estimated from mass alone and varies by species.");
    const text = heatView
      ? tr(`每平方厘米要散的热是小鼠的 ${times(heat)} 倍。切换两种烧法，皮肤面积不变。`,
           `Heat per cm² is ${times(heat)}× the mouse’s. Switch the burn rate and the skin area stays fixed.`)
      : tr(`每天共消耗约 ${fmtKcal(perKg * m)}。${actual}`,
           `About ${fmtKcal(perKg * m)} a day. ${actual}`);
    if (text !== last) out.textContent = last = text;
  }
  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    seconds += dt;
    phase = (phase + Math.min(heartRate(10 ** logM), 600) / 60 * dt) % 1;
    draw();
  });
  draw();

  // The heart must beat at the instantaneous mass throughout the drag.
  // Reconstruct the phase at every intermediate tick, including on a seek.
  guide(el, (part, at, previous) => {
    const mass = (tick: number) => {
      const mouse = Math.log10(MOUSE), cat = Math.log10(3.5), elephant = Math.log10(4000);
      const move = (start: number, end: number) => Math.max(0, Math.min(1, (tick - start) / (end - start)));
      if (heatView) return elephant;
      if (part === 1) return elephant + (mouse - elephant) * move(120, 260);
      if (tick < 120) return elephant + (mouse - elephant) * move(45, 120);
      return mouse + (cat - mouse) * move(560, 710) + (elephant - cat) * move(950, 1100);
    };
    if (previous < 0) phase = 0;
    for (let i = Math.max(0, previous); i < at; i++) {
      phase = (phase + Math.min(heartRate(10 ** mass(i)), 600) / 3600) % 1;
    }
    seconds = at / 60;
    if (burn && (previous < 0 || mouseBurn !== (part === 1))) burn.set(part === 1);
    if (previous < 0 || logM !== mass(at)) range.set(mass(at));
    else draw();
  });
}

function massLabel(m: number): string {
  if (m < 1) return tr(`${(m * 1000).toFixed(m < 0.01 ? 1 : 0)} 克`, `${(m * 1000).toFixed(m < 0.01 ? 1 : 0)} g`);
  if (m < 1000) return tr(`${m.toFixed(m < 10 ? 1 : 0)} 公斤`, `${m.toFixed(m < 10 ? 1 : 0)} kg`);
  return tr(`${(m / 1000).toFixed(1)} 吨`, `${(m / 1000).toFixed(1)} t`);
}

function fmtKcal(k: number): string {
  return k < 100 ? tr(`${k.toFixed(1)} 千卡`, `${k.toFixed(1)} kcal`) : tr(`${Math.round(k).toLocaleString("en")} 千卡`, `${Math.round(k).toLocaleString("en")} kcal`);
}

/** Nearest reference on the logarithmic mass axis. */
function nearest(m: number): number {
  let best = 0;
  for (let i = 1; i < LANDMARKS.length; i++) {
    if (Math.abs(Math.log(LANDMARKS[i][0] / m)) < Math.abs(Math.log(LANDMARKS[best][0] / m))) best = i;
  }
  return best;
}

function heart(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.9);
  ctx.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.7, y - r * 1.1, x, y - r * 0.4);
  ctx.bezierCurveTo(x + r * 0.7, y - r * 1.1, x + r * 1.4, y - r * 0.1, x, y + r * 0.9);
  ctx.fill();
}

/** Use the same reference animals on the lecture plates and mass slider. */
export function mammalIllustrations() {
  // These silhouettes mark reference masses on the slider. Their dimensions
  // are deliberately independent of mass so the tiny heartbeat stays visible.
  const icons = [
    {
      body: "M-40 9C-36 -10 -15 -17 7 -11Q18 -9 30 1L48 9Q48 12 29 12L19 16L24 19L13 19L9 16H-12L-9 19H-22Q-39 19 -40 9Z",
      details: "M-37 8Q-29 -2 -16 1M-28 4Q-18 3 -19 11L-24 17M13 -5Q14 -10 19 -6Q20 -2 15 -1M36 10L46 10",
      tail: "M-36 12Q-49 13 -57 23", heart: [9, 3], eye: [25, 2],
    },
    {
      body: "M-40 11C-40 -9 -19 -24 2 -15Q13 -9 22 -8Q30 -6 41 8Q39 12 24 13L18 16L24 19L23 21H12L9 16H-15L-9 20H-26Q-40 19 -40 11Z",
      details: "M-33 6Q-22 -5 -14 5Q-10 10 -18 15M-22 6Q-19 7 -18 10M24 10Q30 13 37 10",
      tail: "M-36 10C-61 4 -41 31 -64 20", heart: [10, 2], eye: [29, 1],
    },
    {
      body: "M-36 2Q-36 -16 -14 -14Q10 -10 16 -22L15 -34L25 -28L35 -36L36 -22L41 -15Q43 -9 31 -9L24 2L21 22Q28 23 24 26H15L11 6Q-2 11 -15 7L-24 20L-20 26H-30L-32 18Q-24 11 -30 9Z",
      details: "M19 -28L24 -23M33 -30L30 -24M19 -10Q21 -3 16 5M-30 -4Q-16 -9 -17 5L-24 14M30 -13L39 -13M-19 -13L-15 -5M-11 -12L-9 -7",
      farLegs: "M-26 2L-15 23H-7L-11 20L-15 4ZM12 3L8 23H14L13 19L20 2Z",
      tail: "M-33 2Q-50 6 -49 -18Q-50 -38 -42 -29", heart: [10, -4], eye: [32, -19],
    },
    {
      body: "M-4 -24L-4 -27Q-10 -31 -7 -39Q-5 -45 3 -43Q10 -40 6 -31L4 -27V-24Q11 -23 12 -16L16 -4L21 6L18 8L10 -3L8 -11L7 0Q11 9 9 18L11 36L15 40H6L2 21L0 9L-3 22L-6 40H-15L-11 36L-9 19Q-11 10 -7 0L-8 -11L-10 -3L-18 8L-21 6L-16 -4L-12 -16Q-11 -23 -4 -24Z",
      details: "M-7 -36Q-2 -35 2 -39L7 -35M-3 -21L1 -19L6 -21M-7 0Q0 3 7 0M-8 19L-4 20M4 20L8 19",
      heart: [1, -12],
    },
    {
      body: "M-36 -5Q-36 -17 -23 -16Q-9 -12 4 -15Q9 -29 22 -33L25 -40L28 -33L31 -37L31 -30L45 -17Q46 -12 40 -11L28 -17L23 -18Q21 -3 19 2L23 27L27 32H19L12 8Q-2 11 -14 6L-25 16L-25 27L-22 32H-29L-31 13L-28 6Q-37 3 -36 -5Z",
      details: "M4 -14Q14 -26 23 -30M-30 -9Q-20 -9 -17 1M23 -18L25 -25M38 -17L42 -15M-29 27H-25M19 27H23M-1 -13L5 -20M3 -17L9 -27M9 -21L14 -30",
      farLegs: "M-27 1L-13 14L-10 30H-4L-8 25L-9 12L-15 2ZM14 4L7 30H13L12 26L20 2Z",
      tail: "M-31 -10Q-43 -16 -46 1L-50 17Q-41 14 -41 5Q-39 -9 -32 -6", heart: [10, -5], eye: [31, -24],
    },
    {
      body: "M-38 2Q-45 -24 -19 -28Q-6 -30 12 -26Q28 -36 39 -18L45 12Q47 25 53 16Q56 34 43 29Q37 28 32 1L23 1L22 27L25 31H10L7 8Q0 11 -14 8L-16 27L-13 31H-28L-29 10Z",
      details: "M-28 19L-18 19M13 21L20 21M38 9L42 8M39 13L43 12M35 -1L41 -2M37 3L41 2M-33 -9Q-26 -13 -22 -9M-29 4Q-23 6 -21 1",
      farLegs: "M-21 0L-11 28H-2L-9 0ZM13 0L25 28H33L24 -4Z",
      tail: "M-34 -11Q-44 -4 -44 14L-47 20", heart: [9, -6], eye: [32, -13],
    },
  ];
  function portrait(animal: number, hot: boolean) {
    const icon = icons[animal];
    const colour = hot ? C.proton : C.machine;
    const rim = mix(C.ink, colour, 0.2);
    return plate(144, 100, c => {
      c.translate(72, 50);
      if (icon.tail) {
        if (animal === 4) fill(c, icon.tail, colour);
        line(c, icon.tail, rim, animal === 2 ? 4 : 1.35);
      }
      if (icon.farLegs) {
        fill(c, icon.farLegs, mix(colour, C.ink, 0.41));
        line(c, icon.farLegs, rim, 0.87);
      }
      const coat = new Path2D(icon.body);
      fill(c, coat, mix(colour, C.paper, 0.35));
      c.save();
      c.clip(coat);
      bloom(c, -16, -14, 23, 31, rim, 0.55, 4);
      bloom(c, 5, 11, 39, 9, C.paper, 0.76, 7);
      bloom(c, 33, -14, 18, 23, colour, 0.71, 26);
      grain(c, coat, 0.72);
      c.restore();
      const cuts = new Path2D();
      for (let x = -40; x < 0; x += 2.6) {
        cuts.moveTo(x, 13);
        cuts.quadraticCurveTo(x + 4, 3, x + 11, -2 + 2 * Math.cos(x));
      }
      hatch(c, coat, cuts, rim);
      line(c, coat, rim, 1.05);
      line(c, icon.details, rim, 0.83);
      if (animal === 1) {
        const ear = "M10 -6C1 -15 8 -24 16 -21Q25 -19 18 -7";
        fill(c, ear, mix(C.paper, C.proton, 0.28));
        line(c, ear, rim, 1.15);
        line(c, "M11 -10Q6 -18 15 -18Q19 -18 17 -12", rim, 0.85);
      }
      if (animal === 5) {
        const ear = "M27 -21C20 -36 -4 -27 4 -12Q12 3 20 -4Q23 -15 27 -19";
        fill(c, ear, mix(colour, C.paper, 0.23));
        line(c, ear, rim, 1.1);
        line(c, "M8 -21Q18 -29 24 -20M17 -6Q22 -13 22 -18", rim, 0.8);
        const tusk = "M29 -3Q33 5 42 1Q39 8 33 7Q29 6 27 0";
        fill(c, tusk, C.paper);
        line(c, tusk, rim, 0.8);
      }
      if (animal <= 2) {
        const x = animal === 0 ? 42 : 36;
        const y = animal < 2 ? 8 : -12;
        for (let i = -1; i <= 1; i++) {
          c.beginPath();
          c.moveTo(x - 4, y);
          c.quadraticCurveTo(x + 6, y + 2 * i, x + 12, y + 5 * i + 2);
          c.stroke();
        }
      }
      if (icon.eye) dot(c, icon.eye[0], icon.eye[1], 1.65, C.ink);
    });
  }
  return { icons, portrait };
}
