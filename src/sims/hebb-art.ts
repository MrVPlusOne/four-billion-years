// The circuit and both enlarged synapses share one trial and one clock.
import { C, circle, easeInOut, label, mix, stepDots, wash, type Stage } from "./lib";
import { bloom, disc, dot, fill, grain, hatch, line, plate } from "./illustration";
import { CEILING, THRESHOLD, doors, type Bell, type Trial } from "./hebb-model";
import { channel } from "./cable-art";
import { tr } from "../i18n";

export const SIGNAL = 1.1, CALCIUM = 1.65, INSERT = 2.25, CLEAR = 2.85;
export const strength = (v: number) => (v / 100).toFixed(2);
export const name = (i: Bell) => i === 0 ? tr("甲铃", "Bell A") : tr("乙铃", "Bell B");

const blue = mix(C.membrane, C.ink, 0.35);
const green = mix(C.ok, C.ink, 0.36);
const shade = wash(C.membrane, 0.27);
const center = { align: "center", halo: false } as const;
const mid = { ...center, weight: 600 } as const;
const membrane = 292;

function source(colour: string, icon: "bell" | "square" | "bowl" | "cell") {
  return plate(96, 76, c => {
    c.translate(48, 38);
    const ink = mix(colour, C.ink, 0.36);
    const body = new Path2D("M-22 -7Q-23 -12 -16 -14Q-6 -18 -6 -24C3 -17 12 -24 17 -10Q19 -4 28 0Q18 3 16 13C9 25 -5 20 -13 18Q-19 15 -25 16Q-20 11 -22 -7Z");
    line(c, "M-18 -7Q-29 -7 -34 -19L-41 -23M-16 9Q-31 10 -34 20L-41 21M-5 -18Q-9 -27 -4 -33", colour, 2);
    line(c, "M-34 -19Q-30 -22 -31 -30M-31 -25L-36 -30M-25 -11Q-34 -6 -41 -8M-33 -8L-37 -2M-32 16L-41 10L-44 5M-38 12L-44 13M-33 18L-30 24L-33 29M-7 -27L-14 -33L-20 -32M-5 -30L2 -34", ink, 1.1);
    fill(c, body, mix(colour, C.paper, 0.8));
    c.save();
    c.clip(body);
    bloom(c, -15, 11, 25, 9, colour, 0.44, 5);
    bloom(c, 15, -6, 12, 21, colour, 0.36, 11);
    bloom(c, 0, -6, 14, 19, C.paper, 0.46, 8);
    grain(c, body, 0.45);
    c.restore();
    line(c, body, ink, 1.6);
    line(c, "M-19 10Q-14 17 1 18M-17 8Q-11 15 -1 15M9 -16Q16 -13 18 -3", ink, 0.85);
    if (icon === "bowl") {
      fill(c, "M-14 -3H14Q12 10 0 10Q-12 10 -14 -3Z", ink);
      line(c, "M-11 0H11M-9 3H9", C.paper, 0.95);
      for (let i = -1; i <= 1; i++) dot(c, i * 6, i === 0 ? -10 : -7, 3, ink);
    } else if (icon === "cell") {
      dot(c, 0, 0, 8, wash(ink, 0.27));
      c.strokeStyle = ink;
      c.lineWidth = 1;
      c.stroke();
      dot(c, 2, -2, 2.5, ink);
    } else {
      const square = icon === "square";
      fill(c, square ? "M-11 7V-11H11V7Z" : "M-13 7Q-8 3 -8 -4Q-8 -12 0 -12Q8 -12 8 -4Q8 3 13 7Z", ink);
      line(c, square ? "M-9 4H9M-7 1V-7" : "M-8 4H8M-6 1Q-4 -3 -4 -7", C.water, 1);
      dot(c, 0, 10, 2.6, ink);
    }
  });
}

// The terminals are separate, but the receiving membrane runs under both.
function background(w: number, h: number, two: boolean) {
  return plate(w, h, c => {
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    const width = two ? w / 2 : w;
    c.fillStyle = C.water;
    c.fillRect(0, membrane, w, h - membrane);
    for (let i = 0; i < (two ? 2 : 1); i++) {
      const x = (i + 0.5) * width;
      const r = Math.min(width * 0.44, 186);
      c.save();
      c.translate(x, 250);
      const end = new Path2D();
      end.moveTo(-0.2 * r, -39);
      end.bezierCurveTo(-0.21 * r, -21, -r, -36, -r, -8);
      end.bezierCurveTo(-r, 4, -0.5 * r, -2, 0, 0);
      end.bezierCurveTo(0.5 * r, 1, r, 3, r, -8);
      end.bezierCurveTo(r, -36, 0.21 * r, -21, 0.2 * r, -39);
      fill(c, end, mix(C.membrane, C.paper, 0.87));
      c.save();
      c.clip(end);
      bloom(c, -0.59 * r, -22, r * 0.64, 19, C.membrane, 0.35, 17);
      bloom(c, 0.86 * r, -6, r * 0.53, 23, C.membrane, 0.21, 9);
      grain(c, end, 0.54);
      c.restore();
      line(c, end, blue, 1.45);
      const cuts = new Path2D();
      for (let j = -r; j < r; j += 3.4) {
        cuts.moveTo(j, 1);
        cuts.lineTo(j + 3, -3 - 8 * (j / r) ** 4);
      }
      hatch(c, end, cuts, blue);
      for (let j = -2; j <= 2; j++) {
        const px = j * r * 0.34, py = -12 - (j % 2 === 0 ? 0 : 4);
        dot(c, px, py, 6.5, C.paper);
        c.strokeStyle = C.membrane;
        c.lineWidth = 1;
        c.stroke();
        dot(c, px + 1.7, py - 2, 1.9, C.energy);
        dot(c, px - 1.7, py + 2, 1.9, C.energy);
      }
      c.restore();
      const text = two ? tr(`${name(i as Bell)}的突触`, `${name(i as Bell)} synapse`) : tr("放大看铃声这处突触", "Inside the bell synapse");
      label(c, text, x, 200, { ...mid, color: blue, size: 13 });
    }
    for (const dy of [-5, 5]) {
      c.fillStyle = C.membrane;
      c.fillRect(8, membrane + dy - 1, w - 16, 2);
    }
    for (let x = 10; x < w - 8; x += 4) {
      c.fillStyle = shade;
      c.fillRect(x, membrane - 4, 1.2, 8);
    }
    if (two) {
      c.setLineDash([2, 4]);
      line(c, `M${w / 2} 196v79`, C.dead, 1);
    }
  });
}

export interface Frame {
  trial: Trial;
  title: string;
  index: number;
  count: number;
  two: boolean;
  tested: readonly (boolean | null)[];
}

export function drawing(s: Stage) {
  const bell = source(C.membrane, "bell"), square = source(C.membrane, "square");
  const food = source(C.ok, "bowl"), cell = source(C.machine, "cell"), firing = source(C.energy, "cell");
  const signal = disc(C.energy), magnesium = disc(C.dead, "hatched"), calcium = disc(C.ink, "open");
  const high = wash(C.energy, 0.24);
  const drop = new Path2D("M0 -11C7 -2 8 7 0 7C-8 7 -7 -2 0 -11Z");
  const c = s.ctx;
  let ground: HTMLCanvasElement, paired = false;

  return function draw(frame: Frame, time: number) {
    const { w, h } = s;
    const { trial, two, tested } = frame;
    if (!ground || paired !== two || ground.width !== w * 2) {
      ground = background(w, h, two);
      paired = two;
    }
    c.drawImage(ground, 0, 0, w, h);
    c.lineCap = c.lineJoin = "round";
    const fade = 1 - easeInOut((time - INSERT) / (CLEAR - INSERT));
    const travel = easeInOut(time / 0.45);
    const arrive = easeInOut((time - 0.35) / 0.39);
    const latch = easeInOut((time - 0.59) / 0.18) * fade;
    const charge = easeInOut((time - 0.69) / 0.24) * fade;
    const fire = trial.fires ? easeInOut((time - 0.79) / 0.31) * fade : 0;
    const grow = easeInOut((time - CALCIUM) / (INSERT - CALCIUM));
    const cx = w / 2;
    const left = Math.max(43, w * (two ? 0.14 : 0.18));
    label(c, frame.title, 12, 16, { weight: 600, size: 14, halo: false });
    if (frame.count) stepDots(c, frame.index, frame.count, w - 13 - 6 * (frame.count - 1), 16);
    const value = (i: Bell) => trial.before[i] + (trial.after[i] - trial.before[i]) * grow;
    drawInput(bell, left, 63, cx - 21, 113, value(0), trial.bell === 0, two ? name(0) : tr("铃声", "Bell"), tested[0]);
    if (two) drawInput(square, w - left, 63, cx + 21, 113, value(1), trial.bell === 1, name(1), tested[1]);
    drawInput(food, two ? cx : w - left, two ? 51 : 63, two ? cx : cx + 21, two ? 97 : 113, CEILING, trial.food, tr("食物", "Food"), null);
    c.save();
    c.translate(cx, 117);
    c.rotate(Math.PI / 2);
    c.drawImage(fire > 0.5 ? firing : cell, -38.4, -30.4, 76.8, 60.8);
    c.restore();
    if (fire > 0) {
      c.save();
      c.globalAlpha = fire;
      c.translate(cx + 29, 119 + 12 * fire);
      fill(c, drop, C.membrane);
      line(c, drop, blue, 1);
      c.restore();
    }
    label(c, fire > 0.5 ? tr("放电，流口水", w < 350 ? "Salivates" : "Fires · salivation") : tr("没放电", "Quiet"), cx, w < 350 ? 144 : 150, mid);
    const sum = trial.received * charge;
    const scale = (w - 32) / (2 * CEILING);
    label(c, tr(`收到 ${strength(sum)}`, `Input ${strength(sum)}`), 16, 156, { weight: 600 });
    label(c, tr("门槛 1.00", "Threshold 1.00"), w - 16, 156, { align: "right" });
    c.fillStyle = C.line;
    c.fillRect(16, 170, w - 32, 8);
    c.fillStyle = sum >= THRESHOLD ? C.ok : C.machine;
    c.fillRect(16, 170, sum * scale, 8);
    c.fillStyle = C.ink;
    c.fillRect(15 + THRESHOLD * scale, 165, 2, 18);

    c.globalAlpha = fire;
    c.fillStyle = high;
    c.fillRect(0, membrane + 7, w, h - membrane - 7);
    c.globalAlpha = 1;
    synapse(0, two ? w / 4 : cx);
    if (two) synapse(1, 3 * w / 4);
    const voltage = fire > 0.5 ? tr("电压升高", "High voltage") : sum > 0 ? tr("电压只升了一点", "Small voltage rise") : tr("电压在起点", "Resting voltage");
    label(c, tr(`接收细胞 · ${voltage}`, `Receiving cell · ${voltage}`), cx, 366, { ...mid, size: 13 });

    function drawInput(icon: HTMLCanvasElement, x: number, y: number, tx: number, ty: number,
                       wt: number, on: boolean, text: string, result: boolean | null) {
      const feeding = icon === food, vertical = x === cx;
      const edge = feeding ? green : blue;
      const side = Math.sign(cx - x);
      const mx = (x + tx) / 2;
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(mx, y, mx, ty, tx, ty);
      c.strokeStyle = edge;
      c.lineWidth = 1.6 + wt * 0.055;
      c.stroke();
      c.strokeStyle = feeding ? C.ok : C.membrane;
      c.lineWidth -= 1.3;
      c.stroke();
      dot(c, tx, ty, 3 + wt * 0.024, edge);
      if (on && travel < 1) {
        const t = travel, u = 1 - t;
        const px = u ** 3 * x + 3 * t * u * mx + t ** 3 * tx;
        const py = y + (ty - y) * t * t * (3 - 2 * t);
        dot(c, px, py, 7, C.paper);
        c.drawImage(signal, px - 6, py - 6, 12, 12);
      }
      c.save();
      c.translate(x, y);
      if (on && fade > 0) {
        c.globalAlpha = fade;
        circle(c, 0, 0, 25);
        c.strokeStyle = C.energy;
        c.lineWidth = 2.5;
        c.stroke();
        c.globalAlpha = 1;
      }
      if (!vertical) c.scale(side, 1);
      c.drawImage(icon, -38.4, -30.4, 76.8, 60.8);
      c.restore();
      label(c, text, x, vertical ? 15 : y + 35, mid);
      label(c, strength(wt), vertical ? x + 11 : mx, vertical ? 78 : 60, {
        align: vertical ? "left" : "center", size: 14, weight: 600, color: edge,
      });
      if (result !== null) label(c, result ? tr("流口水了", "Salivates") : tr("没流口水", "No saliva"), x, y + 55, mid);
    }

    function synapse(i: Bell, x: number) {
      const width = Math.min(two ? w / 2 : w, 425);
      const z = Math.min(1.42, width / 175);
      const spacing = Math.min(32, width * 0.102);
      const first = x - width * 0.19;
      const second = x + width * 0.254;
      const bound = trial.bell === i ? latch : 0;
      const open = trial.calcium === i ? fire : 0;
      const n = doors(trial.before[i]);
      const adding = trial.after[i] > trial.before[i] && grow > 0;
      for (let j = 0; j < n + Number(adding); j++) {
        // Keep the original door over its label as neighbours slide in on either side.
        const px = first + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * spacing;
        const fresh = j === n;
        if (fresh) c.globalAlpha = grow;
        gate(px, membrane + (fresh ? 28 * (1 - grow) : 0), fresh ? 0 : bound, z, fresh && fade > 0 ? blue : C.inkSoft);
        c.globalAlpha = 1;
        if (fresh || trial.bell !== i || arrive === 0) continue;
        send(px);
        c.globalAlpha = bound * charge;
        label(c, "+", px, membrane + 12 * z + 9, { ...mid, size: 15, color: blue });
        c.globalAlpha = 1;
      }
      gate(second, membrane, bound, z * 1.16, C.ink);
      if (trial.bell === i && arrive > 0) send(second + 5 * z);
      const mgX = second - 15 * fire, mgY = membrane - 27 * fire;
      c.drawImage(magnesium, mgX - 6, mgY - 6, 12, 12);
      label(c, tr("镁", "Mg"), mgX - (15 * z + 3) * (1 - fire) - 9 * fire, mgY - 3, { size: 11, weight: 600, align: "right" });
      if (open > 0) {
        c.globalAlpha = fade;
        for (let j = 0; j < 3; j++) {
          const p = easeInOut((time - SIGNAL - 0.09 * j) / 0.37);
          if (p === 0) continue;
          const px = second + (j - 1) * 9 * Math.max(0, 4 * p - 3);
          c.drawImage(calcium, px - 4, membrane - 29 + (j === 1 ? 57 : 53) * p - 4, 8, 8);
        }
        if (time > 1.32) label(c, tr("钙", "Ca"), second - 16, membrane + 24, { weight: 600, size: 11, align: "right", halo: false });
        c.globalAlpha = 1;
      }
      label(c, tr("第一种门", width < 170 ? "First" : "First kind"), first, 337, center);
      label(c, tr("第二种门", width < 170 ? "Second" : "Second kind"), second, 337, center);

      function send(px: number) {
        c.globalAlpha = fade;
        const py = 242 + (membrane - 11 * z - 242) * arrive;
        c.drawImage(signal, px - 4.5, py - 4.5, 9, 9);
        c.globalAlpha = 1;
      }
    }

    function gate(x: number, y: number, open: number, z: number, ink: string) {
      c.save();
      c.translate(x, y);
      c.scale(z, z);
      channel(c, 0, 0, open, ink);
      c.restore();
    }
  };
}
