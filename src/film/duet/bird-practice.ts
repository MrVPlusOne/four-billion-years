// A very small model of practice. One column of four weights per beat.
// Each update corrects a fraction of the error in the sum of those weights.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, clamp, ease, faded, lerp, mix, say, wash } from "../kit";
import { low, middle, note } from "./bird-art";

export const tune = [0, 1, 0, -1, 0];
const initial = [[7, 2, -3, 4], [-3, 4, -6, -5], [4, 8, 3, -5], [5, -2, 0, 7], [-4, -5, 2, -3]];
const ink = mix(C.membrane, C.ink, .52), steel = mix(C.machine, C.paper, .54);

function terminal() {
  return plate(480, 342, c => {
    const frame = new Path2D();
    frame.roundRect(14, 6, 452, 268, 21);
    fill(c, frame, mix(steel, C.paper, .44));
    c.save();
    c.clip(frame);
    bloom(c, 345, 29, 208, 76, C.membrane, .26, 24);
    bloom(c, 109, 253, 314, 112, C.machine, .54, 11);
    bloom(c, 467, 261, 129, 207, ink, .46, 41);
    grain(c, frame, .77);
    const cuts = new Path2D();
    for (let i = 2; i < 472; i += 4) {
      cuts.moveTo(i, 274);
      cuts.lineTo(i + 12, 260);
    }
    hatch(c, frame, cuts, wash(C.ink, .54));
    c.restore();
    line(c, frame, C.ink, 2.4);
    const screen = new Path2D();
    screen.roundRect(34, 24, 412, 206, 13);
    fill(c, screen, mix(C.water, C.card, .4));
    line(c, screen, ink, 5.5);
    line(c, "M39 224Q34 220 34 210V38Q34 24 48 24H431Q440 24 443 30", C.ink, 2.3);
    for (let i = 0; i < 22; i++) line(c, `M${44 + i * 7} 243l-3 10`, C.inkSoft, 2.2);
    dot(c, 424, 247, 8, C.ink);
    for (const x of [65, 367]) {
      fill(c, `M${x} 274h48v14h-48Z`, C.machine);
      line(c, `M${x} 274h48v14h-48Z`, C.ink, 2);
    }
    const keyboard = "M34 284H446L476 322V333H4V322Z";
    fill(c, keyboard, steel);
    line(c, keyboard, C.ink, 2);
    line(c, "M5 322H475", C.ink);
    for (let j = 0; j < 3; j++) {
      const y = j * 10 + 289, step = 20 + j * .58;
      for (let i = 0; i < 20; i++) {
        if (j === 2 && i > 6 && i < 13) continue;
        const width = step * (j === 2 && i === 6 ? 7 : 1) - 3;
        const key = `M${241 + (i - 10) * step} ${y}h${width}v6h-${width}Z`;
        fill(c, key, C.paper);
        line(c, key, C.inkSoft, 1.1);
      }
    }
  });
}

function machine(c: Pen, x: number, scale: number, training: number, loaded: number, playing: number) {
  c.save();
  c.translate(x, 269);
  c.scale(scale, scale);
  c.drawImage(cached("practice-terminal", terminal), -240, -119, 480, 342);
  dot(c, 184, 128, 5, mix(C.dead, C.ok, loaded));
  if (!loaded && !training) line(c, "M-180 -45h20", wash(ink, .52 + .48 * Math.cos(playing * 10)), 4);
  for (let i = -1; i <= 1; i++) line(c, `M-203 ${-177 + 29 * i}H203`, wash(C.ink, .36), 1.5);

  initial.forEach((start, i) => {
    const u = 80 * (i - 2), goal = tune[i];
    const read = ease(playing, i / 5, .2), a = ease(loaded, i / 5, .2);
    const delta = goal * 10 - start.reduce((sum, v) => sum + v);
    const step = Math.floor(training), fraction = training - step;
    // Distribute the rounding remainder so the numbers at each stop
    // add up to the pitch being played.
    const weights = start.map((v, j) => {
      const change = (k: number) => Math.round((j + 1) * delta * k / 12) - Math.round(j * delta * k / 12);
      return v + lerp(change(step), change(step + 1), fraction);
    });
    faded(c, a, () => {
      // The middle three entries are magnified from the same stream.
      for (const v of [-1, 1]) {
        for (let j = 0; j < 5; j++) {
          const n = weights[(j + i) % 4];
          const dx = (j - 2) * 13;
          line(c, `M${u + dx} ${12 + v * 66}v${v * (6 + Math.abs(n) * 2)}`, wash(ink, .53), 6);
        }
      }
      if (i > 0 && i < 4) {
        const n = Math.round(weights[i]);
        say(c, (n < 0 ? "−" : "") + (Math.abs(n) / 10).toFixed(1), (i - 2) * 132, 13, {
          size: 48, weight: 650, color: ink, halo: false,
        });
      }
    });
    const off = weights.reduce((sum, v) => sum + v, 0) / 10 - goal;
    const y = -177 - 29 * goal;
    const target = new Path2D();
    target.ellipse(u, y, 12.8, 9.3, -.44, 0, Math.PI * 2);
    faded(c, 1 - ease(training, 2.4, .6), () => line(c, target, wash(ink, .59), 2.5));
    faded(c, read, () => note(c, u, y - off * 29, 11.6, mix(middle, low, clamp(Math.abs(off) * 2))));
  });
  c.restore();
}

export function practice(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("numbers", zh, en);
  const start = at("电脑练出来的", "When a computer practices");
  const list = at("一长串数", "a long list of numbers");
  const copy = at("是可以抄的", "can be copied");
  const give = at("抄给另一台", "Give them to another computer");
  const ready = at("它坐下来", "it sits down");
  const play = at("就会了", "it can play");
  const first = at("有了一种", "a different kind");
  const two = ease(t, copy, Math.min(1.7, give - copy + .86));
  const size = lerp(.97, .8, two);
  const training = [start + .46, lerp(start, list, .64), list].reduce((n, k) => n + ease(t, k, .55), 0);
  const arrive = Math.max(give + .9, ready);
  const transfer = clamp((t - give) / (arrive - give));
  say(c, tr("小模型", "Small model"), 58, 44, { size: 24, align: "left", weight: 640, alpha: ease(t, first) });
  faded(c, two, () => {
    line(c, "M399 326Q481 445 561 326", ink, 6);
    line(c, "M399 325Q481 444 561 325", steel, 2.4);
    for (let i = 0; i < 9; i++) {
      const a = clamp((transfer - i * .08) / .36);
      if (a > 0 && a < 1) {
        const x = lerp(399, 561, a), y = 326 + 238 * a * (1 - a);
        dot(c, x, y, 10, ink);
        dot(c, x, y, 7, C.energy);
      }
    }
  });
  machine(c, 480 - 242 * two, size, training, clamp((t - start) / .58), clamp((t - first) / 1.45));
  faded(c, ease(two, .51, .49), () => {
    machine(c, 722, .8, 3, transfer, clamp((t - Math.max(arrive, play)) / 1.1));
  });
}
