// One cell over ten illustrative days, one press per stage: a fat bubble
// brings the mRNA, the cell swallows it into a pouch of membrane, a few
// messages escape, ribosomes read them into spike proteins for the surface,
// and over the following days the messages are taken apart. Every position is
// a function of the day, so the day slider scrubs back and forth through the
// same scene and the narration follows it.
import { animateStep } from "./step-player";
import { C, button, circle, easeInOut, guide, label, legend, mix, readout, reducedMotion, row, slider, stage, stepDots, stepText, markRestart } from "./lib";
import { fill, grain, hatch, line, plate } from "./illustration";
import { helix, membrane, vesicle, volume } from "./cell-illustration";
import { tr } from "../i18n";

const DAYS = 10;
/** Where the bubble meets the cell: upper right of the membrane. */
const ENTRY = -0.75;
/** The day on which each stage's end pose holds. Time is squeezed: delivery takes hours, the fading takes days. */
const ENDS = [0.1, 0.2, 0.4, 2, DAYS];
/** Seconds each stage takes to play; the last one runs through the remaining days. */
const STEP_S = 2.4;
const LAST_S = 6;
/** The messages packed in the bubble, as offsets from its centre in cell radii; the first two escape the pouch. */
const PACKED = [[-0.085, -0.065], [0.005, 0], [0.005, -0.065], [-0.085, 0], [-0.085, 0.065], [0.005, 0.065]];
const PACKED_LEN = 0.08;
/** The escaped messages: where each settles in the cell, and the day it is gone. */
const MESSAGES = [
  { angle: -1.55, gone: 3.6 },
  { angle: 0.35, gone: 4.6 },
];
const SPIKES_EACH = 5;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.61, 445, () => draw(), 0.95);
  const cytoplasm = volume(s.ctx, C.card, mix(C.membrane, C.water, 0.69));
  const nucleus = volume(s.ctx, C.water, mix(C.machine, C.water, 0.36));
  const particle = volume(s.ctx, C.card, mix(C.membrane, C.water, 0.55));
  const still = reducedMotion();
  const ctl = row(host);
  const back = button(ctl, tr("上一步", "Back"), () => go(step - 1, false));
  const next = button(ctl, "", () => go(step === LAST ? 0 : step + 1, step !== LAST), "btn-primary");
  // The label changes during a drag. Keep the adjacent Day track still.
  next.style.minWidth = tr("6.5em", "8.5em");
  const scrub = slider(ctl, {
    label: tr("天数", "Day"), min: 0, max: DAYS, value: ENDS[0], step: 0.05,
    fmt: (v) => v.toFixed(1),
    onInput: (v) => { day = v; },
  });
  // Dragging the days takes over from the buttons: the narration follows the day.
  scrub.input.addEventListener("input", () => {
    anim = null;
    step = ENDS.findIndex((end) => day <= end + 1e-6);
    sync();
    draw();
  });
  const out = readout(host);
  out.setAttribute("aria-live", "polite");

  const STEPS = [
    {
      title: tr("送货的小泡", "The delivery bubble"),
      text: tr("mRNA 要是光着身子打进去，很容易被拆掉，也很难进入细胞。所以疫苗把它包在脂肪小泡里。一个小泡带着几份 mRNA，来到了细胞跟前。",
        "Bare mRNA breaks down easily and has trouble getting into cells. So the vaccine packs it inside fat bubbles. Here a bubble carrying a few messages reaches a cell."),
    },
    {
      title: tr("吞进小袋", "Swallowed into a pouch"),
      text: tr("细胞膜往里凹下去，把整个小泡吞了进来，裹在一个膜做的小袋里。",
        "The cell membrane dents inwards and swallows the whole bubble, wrapping it in a pouch of membrane."),
    },
    {
      title: tr("少数逃出来", "A few escape"),
      text: tr("小泡在袋里散开。只有少数 mRNA 逃出小袋，来到细胞质里；剩下的留在袋里，被拆成了碎片。",
        "The bubble comes apart inside the pouch. Only a few messages escape into the body of the cell; the rest stay behind and are broken into pieces."),
    },
    {
      title: tr("照着读", "Read into protein"),
      text: tr("核糖体照着逃出来的 mRNA 一个词一个词地读，造出刺突蛋白。刺突蛋白被送到细胞表面，一个免疫细胞过来碰上了它。细胞核里的 DNA 没人去动。",
        "Ribosomes read the escaped messages word by word and build spike proteins, which are sent to the cell surface. An immune cell comes by and meets them. Nothing touches the DNA in the nucleus."),
    },
    {
      title: tr("几天过去", "Days pass"),
      text: tr("一天天过去，细胞里专门拆 RNA 的酶把 mRNA 一条条拆光了。它们一直在细胞核外面，从没进去过。便条没了，被它教会的免疫细胞还在。拖动“天数”可以来回看。",
        "Day by day, the cell's RNA-cutting enzymes take the messages apart until none is left. They stayed outside the nucleus the whole time. The note is gone, but the immune cells it trained remain. Drag the Day slider to look back and forth."),
    },
  ];
  const LAST = STEPS.length - 1;

  // The key names each shape the reader follows; the pouch joins it once the narration has introduced it.
  const key = [
    { color: C.ink, label: "mRNA", stamp: plate(12, 12, c => waveAt(c, 0, 6, 12, 1.4)) },
    { color: C.membrane, label: tr("脂肪小泡", "Fat bubble"), stamp: plate(12, 12, c => {
      circle(c, 6, 6, 5);
      c.fillStyle = mix(C.membrane, C.water, 0.55);
      c.fill();
      c.strokeStyle = C.membrane;
      c.lineWidth = 1;
      c.stroke();
    }) },
    { color: C.machine, label: tr("核糖体", "Ribosome"), stamp: plate(12, 12, c => c.drawImage(ribosomePrint, 0, 0, 12, 13)) },
    { color: C.ok, label: tr("刺突蛋白", "Spike protein"), stamp: plate(12, 12, c => {
      c.translate(6, 11.5);
      c.scale(0.55, 0.55);
      fill(c, spikeHead, C.ok);
      line(c, spikeHead, spikeEdge, 1.6);
    }) },
    { color: C.membrane, label: tr("膜做的小袋", "Membrane pouch"), stamp: plate(12, 12, c => {
      circle(c, 6, 6, 4.4);
      c.strokeStyle = C.membrane;
      c.lineWidth = 2.6;
      c.stroke();
      c.strokeStyle = C.water;
      c.lineWidth = 0.9;
      c.stroke();
    }) },
  ];

  let step = 0;
  let day = ENDS[0];
  let anim: { from: number; to: number; t: number; dur: number } | null = null;
  let last = "";
  let keyH = 0;
  /** The canvas width keyH was measured at. */
  let keyFor = 0;

  function sync() {
    back.disabled = step === 0;
    next.textContent = step === LAST ? tr("↺ 从头看", "↺ Start over") : tr("下一步", "Next step");
    markRestart(next, step === LAST);
  }

  /** Show stage i: play its motion from the current day, or jump straight to its end pose. */
  function go(i: number, play: boolean) {
    step = i;
    if (play && !still) anim = { from: day, to: ENDS[i], t: 0, dur: i === LAST ? LAST_S : STEP_S };
    else {
      anim = null;
      scrub.set(ENDS[i]);
    }
    sync();
    draw();
  }

  function draw() {
    const { ctx: c, w, h } = s;
    const at = (a: number, b: number) => easeInOut((day - a) / (b - a));
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    c.lineCap = "round";

    label(c, STEPS[step].title, 13, 18, { weight: 600, size: 14 });
    stepDots(c, step + 1, STEPS.length, w - 50, 18);
    // Reserve the full key's height so the drawing never jumps when the pouch is added.
    if (keyFor !== w) {
      c.save();
      c.globalAlpha = 0;
      keyH = legend(c, key, 14, 42, w - 28);
      c.restore();
      keyFor = w;
    }
    legend(c, step >= 1 ? key : key.slice(0, -1), 14, 42, w - 28);
    const top = 30 + keyH;
    // Room for the spikes that will stand on the membrane, clear of the key.
    const r = Math.min((w - 30) / 2.75, ((h - top) / 2 - 22) / 0.88);
    const cx = Math.max(15 + r, w * 0.43);
    const cy = top + (h - top) / 2;

    // The membrane cups the incoming bubble, then pinches off behind it.
    const pocket = at(0.1, 0.15) * (1 - at(0.16, 0.2));
    c.save();
    c.translate(cx, cy);
    c.scale(r, r);
    const radiusAt = (a: number) => 1 + 0.019 * Math.sin(5 * a + day) + 0.009 * Math.sin(11 * a - day)
      - 0.27 * pocket * Math.exp(-((a - ENTRY) ** 2) * 15);
    c.beginPath();
    for (let i = 0; i <= 120; i++) {
      const a = Math.PI * (i / 60 - 1);
      const radius = radiusAt(a);
      c.lineTo(radius * Math.cos(a), radius * Math.sin(a) * 0.88);
    }
    c.closePath();
    c.fillStyle = cytoplasm;
    c.fill();
    membrane(c, r);
    c.clip();
    // Quiet texture at the periphery leaves a clear lane for each message.
    c.fillStyle = C.membrane;
    c.globalAlpha = 0.13;
    c.beginPath();
    for (let i = 0; i < 115; i++) {
      const a = i * 2.4;
      const d = 0.4 + i * 0.005;
      const x = Math.cos(a) * d;
      const y = Math.sin(a) * d * 0.88;
      const size = 0.004 + i % 4 * 0.003;
      c.moveTo(x + size, y);
      c.arc(x, y, size, 0, Math.PI * 2);
    }
    c.fill();
    c.lineWidth = 0.01;
    c.strokeStyle = C.membrane;
    c.globalAlpha = 0.35;
    for (let k = 0; k < 6; k++) {
      c.beginPath();
      c.ellipse(-0.21, 0, 0.43 + 0.035 * k, 0.41 + 0.032 * k, 0, 2.72 + 0.11 * k, 4.72 - 0.25 * k);
      c.stroke();
    }
    c.restore();
    const nx = cx - 0.21 * r;
    const nr = r * 0.37;
    vesicle(c, nx, cy, nr, nucleus);
    c.strokeStyle = C.machine;
    c.lineWidth = 1.5;
    c.setLineDash([3, 5]);
    circle(c, nx, cy, nr - 3);
    c.stroke();
    c.setLineDash([]);
    helix(c, nx - nr * 0.73, cy - 7, nr * 1.46, Math.max(4, nr * 0.15), C.inkSoft);
    label(c, "DNA", nx, cy + 13, { weight: 600, align: "center", halo: false });
    label(c, tr("细胞核", "Nucleus"), nx, cy + nr + 14, { align: "center", halo: false });

    // The bubble: it arrives, is carried inside, then comes apart in the pouch.
    const swallowed = at(0.1, 0.2);
    const d = 1.17 - swallowed * 0.5;
    const bx = cx + r * (Math.cos(ENTRY) * d + 0.46 * (1 - at(0, 0.1)));
    const by = cy + r * Math.sin(ENTRY) * 0.88 * d;
    const pouch = at(0.15, 0.18) * (1 - at(0.4, 0.65));
    if (pouch > 0) {
      c.globalAlpha = pouch;
      c.beginPath();
      circle(c, bx, by, 0.2 * r);
      c.fillStyle = mix(C.water, C.card, 0.4);
      c.fill();
      membrane(c);
      c.globalAlpha = 1;
    }
    const skin = 1 - at(0.2, 0.27);
    if (skin > 0) {
      c.globalAlpha = skin;
      vesicle(c, bx, by, 0.15 * r, particle);
      c.globalAlpha = 1;
    }
    const escape = at(0.25, 0.37);
    PACKED.forEach(([ox, oy], k) => {
      const x0 = bx + r * ox;
      const y0 = by + r * oy;
      if (k < MESSAGES.length) {
        message(c, k, x0, y0, escape);
        return;
      }
      // The ones left behind break into pieces that drift apart a little and fade with the pouch.
      const broken = at(0.27, 0.37);
      const piece = r * PACKED_LEN / 3;
      c.globalAlpha = (1 - broken * 0.35) * Math.min(1, pouch + skin);
      for (let j = 0; j < 3; j++) {
        const spread = broken * r * 0.012 * (j - 1);
        waveAt(c, x0 + j * piece + spread * 2, y0 + spread * (k % 2 ? 1 : -1), piece * (1 - broken * 0.45), 1.8);
      }
      c.globalAlpha = 1;
    });
    if (day < 0.2) {
      c.globalAlpha = 1 - at(0.12, 0.17);
      label(c, tr("脂肪小泡", "Fat bubble"), Math.min(bx, w - 44), by - 0.15 * r - 12, { size: 12, align: "center", weight: 600 });
      c.globalAlpha = 1;
    }
    if (pouch > 0 && day > 0.15) {
      c.globalAlpha = Math.min(pouch, at(0.16, 0.2));
      label(c, tr("小袋", "Pouch"), bx, by + 0.2 * r + 13, { size: 12, align: "center", weight: 600 });
      c.globalAlpha = 1;
    }

    // Spikes carried out to the surface.
    for (const m of MESSAGES) {
      const [mx, my] = settled(m.angle);
      for (let j = 0; j < SPIKES_EACH; j++) {
        const made = 0.5 + 0.22 * j;
        if (made > day) break;
        const t = at(made, made + 0.45);
        const angle = m.angle + (j - 2) * 0.245;
        const rim = r * radiusAt(angle);
        const tx = cx + rim * Math.cos(angle);
        const ty = cy + rim * 0.88 * Math.sin(angle);
        spike(c, mx + (tx - mx) * t, my + (ty - my) * t, angle, 0.5 + t * 0.5);
      }
    }

    const meet = at(1.3, 1.9);
    if (meet > 0) {
      const x = cx + (1.45 - meet * 0.2) * r;
      const y = cy + (0.72 - meet * 0.41) * r;
      const size = r * 0.206;
      c.globalAlpha = meet;
      vesicle(c, x, y, size, cytoplasm);
      // A lobed nucleus distinguishes the second cell from a cargo bubble.
      c.fillStyle = C.machine;
      for (let k = -1; k < 2; k++) {
        circle(c, x + size * (0.23 - k * k * 0.33), y + size * 0.35 * k, size * 0.32);
        c.fill();
      }
      label(c, tr("免疫细胞", "Immune cell"), Math.min(x, w - 44), y + size + 16, { align: "center", weight: 600 });
      c.globalAlpha = 1;
    }

    const text = `${stepText(step + 1, STEPS.length)} · ${STEPS[step].text}`;
    if (text !== last) out.textContent = last = text;

    /** Where an escaped message settles in the cell. */
    function settled(angle: number): [number, number] {
      return [cx + r * Math.cos(angle) * 0.66, cy + r * Math.sin(angle) * 0.6];
    }

    /** An escaping message: it leaves the pouch, unfolds, is read, and later shrinks away. */
    function message(ctx: CanvasRenderingContext2D, k: number, x0: number, y0: number, e: number) {
      const m = MESSAGES[k];
      const [mx, my] = settled(m.angle);
      const full = r * (PACKED_LEN + (0.36 - PACKED_LEN) * e);
      const length = full * (1 - at(m.gone - 1.2, m.gone));
      if (length < 1) return;
      const x = x0 + PACKED_LEN * r / 2 + (mx - x0 - PACKED_LEN * r / 2) * e;
      const y = y0 + (my - y0) * e;
      waveAt(ctx, x - length / 2, y, length, 1.8);
      if (day < 0.45) return;
      ctx.globalAlpha = Math.min(1, length / 10, (day - 0.45) / 0.1);
      ribosome(ctx, x - length / 2 + ((day - 0.45) * 1.5 % 1) * length, y);
      ctx.globalAlpha = 1;
    }
  }

  animateStep(ctl, () => !!anim, dt => {
    if (!anim) return;
    anim.t += dt;
    const v = anim.from + (anim.to - anim.from) * easeInOut(anim.t / anim.dur);
    const done = anim.t >= anim.dur;
    if (done) anim = null;
    // Each slider update costs a layout, so it moves in half-day steps during playback and lands exactly at the end.
    if (done || Math.round(v * 2) !== Math.round(day * 2)) scrub.set(v);
    else day = v;
    draw();
  });
  sync();
  draw();
  next.dataset.action = "advance";
  guide(el, (index, tick) => {
    anim = null;
    step = index;
    scrub.set(tick / 100);
    sync();
    draw();
  });
}

function waveAt(c: CanvasRenderingContext2D, x: number, y: number, length: number, width: number) {
  c.strokeStyle = C.ink;
  c.lineWidth = width;
  c.beginPath();
  for (let i = 0; i <= length; i++) c.lineTo(x + i, y + Math.sin(i / 2.2) * 2);
  c.stroke();
}

// Lobes straddle the message, leaving the strand visible in the cleft.
const ribosomePrint = plate(24, 26, c => {
  c.translate(12, 13);
  const lobes = new Path2D("M-10-2Q-12-8-7-8Q-3-14 2-10Q8-11 8-6Q12-5 9-2Z M-8 2Q-11 6-6 8Q-4 11 2 9Q8 10 8 5L7 2Z");
  fill(c, lobes, mix(C.machine, C.paper, 0.19));
  grain(c, lobes, 0.42);
  hatch(c, lobes, new Path2D("M-7-10Q-7-4 2-2 M-9-8Q-7-1-1 0 M-8 4Q-3 11 6 7 M-9 6Q-3 13 5 9"));
  line(c, lobes, C.inkSoft, 1.1);
  line(c, "M-8-5Q-5-9-2-6L0-4 M2-8Q5-9 6-6 M-5 5Q0 8 4 5", C.water, 1.05);
});

function ribosome(c: CanvasRenderingContext2D, x: number, y: number) {
  c.drawImage(ribosomePrint, x - 12, y - 13, 24, 26);
}

const spikeHead = new Path2D("M-1.3 0L-1.8-10C-8-8-9-17-3-16Q0-21 3-16C9-17 8-8 1.8-10L1.3 0Z");
const spikeEdge = mix(C.ok, C.ink, 0.49);
const spikeFolds = new Path2D("M-3-15L-1.4-12M3-15L1.4-12");

function spike(c: CanvasRenderingContext2D, x: number, y: number, angle: number, size: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle + Math.PI / 2);
  c.scale(size, size);
  fill(c, spikeHead, C.ok);
  line(c, spikeHead, spikeEdge, 1);
  line(c, spikeFolds, C.water, 0.85);
  c.restore();
}
