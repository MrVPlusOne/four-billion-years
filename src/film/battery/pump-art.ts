// What the pump shot paints for itself: the deep water behind the dam,
// the staircase of energy, and the round windows with a meal and a breath in them.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, clamp, drawn, ease, faded, lerp, mix, say, wash } from "../kit";
import { oxygen } from "../membrane";
import { FACE, LAKE, dam, washed } from "../soup/dam-art";
import { scene } from "./spinach-art";
import { BREATH, FOOD, PUMPS, Y, piled, seat } from "./pump-run";

const TURN = 2 * Math.PI;

/** The water outside, as deep as `level` says. Paint it before the membrane. While it is rising, `rise` says how much of the space it fills. */
export function reservoir(c: Pen, level: number, rise = 1, t = 0) {
  const deep = mix(C.membrane, C.ink, .28), sheet = cached("deep", () => plate(W, Y, p => {
    p.fillStyle = mix(deep, C.paper, .3);
    p.fillRect(0, 0, W, Y);
    const rand = brushRandom(31);
    for (let i = 0; i < 12; i++) bloom(p, W * rand(), 40 + 230 * rand(), 130 + 170 * rand(), 40 + 60 * rand(), i % 3 ? deep : C.paper, i % 3 ? .2 : .07, 40 + i);
    const all = new Path2D();
    all.rect(0, 0, W, Y);
    grain(p, all, .4);
  }));
  if (rise >= 1) return faded(c, .1 + .82 * level, () => c.drawImage(sheet, -80, 0, W + 160, Y));
  faded(c, .1, () => c.drawImage(sheet, -80, 0, W + 160, Y));
  const surface = new Path2D(), top = piled(-24, rise);
  for (let x = -80; x <= W + 80; x += 10) surface.lineTo(x, top + 2.4 * Math.sin(x / 31 + t * 1.7) + 1.5 * Math.sin(x / 13 - t * 2.3));
  const body = new Path2D(surface);
  body.lineTo(W + 80, Y);
  body.lineTo(-80, Y);
  // Over the thin wash that is already there, this comes to just what a full reservoir has.
  faded(c, .82 * level / .9, () => {
    c.save();
    c.clip(body);
    c.drawImage(sheet, -80, 0, W + 160, Y);
    c.restore();
  });
  faded(c, clamp(level * 4 - .3), () => {
    line(c, surface, C.paper, 5);
    line(c, surface, mix(deep, C.ink, .2), 2);
  });
}

const still = { t: 0, gate: 0, reach: 0, flow: 0, turn: 0 };
/** The highest and the lowest the lake stands, and a line under which its bed begins. */
const SHORE = LAKE - 11, BED = 448;
/** A real dam, a picture of its own that covers the whole frame. The lake climbs its wall as `full` goes from 0 to 1, and presses on it. */
export function paintedDam(c: Pen, t: number, k: number, full: number) {
  scene(c, k, c => {
    dam(c, { ...still, t });
    const low = lerp(74, 0, full);
    if (low > .5) {
      // The bank that the water has not reached yet, and the same water, pushed down.
      c.drawImage(cached("bank", () => plate(FACE, 110, p => {
        const bank = new Path2D(`M0 0H${FACE}V110H0Z`), rock = mix(mix(C.dead, C.energy, .35), C.paper, .42), rand = brushRandom(12);
        washed(p, bank, rock, [0, 0, FACE, 110], 17, { edge: 0, pale: .35, tooth: .8 });
        for (let y = 8; y < 110; y += 9) line(p, `M0 ${y}q105 ${8 * rand() - 4} 210 0t210 0`, wash(C.ink, .12 + .16 * rand()), .8 + rand());
      })), 0, SHORE, FACE, 110);
      const lake = cached("lake", () => plate(FACE, BED - SHORE, p => {
        p.translate(0, -SHORE);
        dam(p, still);
      }));
      c.drawImage(lake, 0, SHORE + low, FACE, BED - SHORE - low);
    }
    // What is inside the wall is for later: here it is one solid block.
    c.drawImage(cached("wall", () => plate(W, H, p => {
      const wall = new Path2D("M421 119H500V162L864 480V541H421Z"), stone = mix(mix(C.dead, C.energy, .18), C.paper, .5);
      washed(p, wall, stone, [420, 118, 864, 540], 33, { edge: 0, pale: .5, tooth: .4 });
      p.save();
      p.clip(wall);
      const rand = brushRandom(88), ink = mix(stone, C.ink, .5);
      for (let i = 0; i < 700; i++) dot(p, 420 + 440 * rand(), 120 + 420 * rand(), .7 + 2 * rand() ** 2, wash(i % 3 ? ink : C.paper, .5));
      for (let y = 158; y < 540; y += 38) {
        line(p, `M420 ${y}H880`, wash(C.ink, .3), 1.2);
        for (let x = 440 + y % 3 * 26; x < 870; x += 82) line(p, `M${x} ${y}v38`, wash(C.ink, .2), 1);
      }
      p.restore();
      // The housing that looks out over the slope goes too: the wall's far face, painted again just there.
      p.save();
      p.beginPath();
      p.rect(600, 254, 90, 76);
      p.clip();
      const face = new Path2D("M500 162L640 128L806 270L864 480Z");
      p.clip(face);
      washed(p, face, mix(mix(stone, C.membrane, .2), C.ink, .16), [500, 128, 864, 480], 14, { edge: 1.4, pale: .1, tooth: .5 });
      for (let i = 1; i < 10; i++) line(p, `M${lerp(500, 864, i / 10)} ${lerp(162, 480, i / 10)}L${lerp(640, 806, i / 10)} ${lerp(128, 270, i / 10)}`, wash(C.ink, .38), .8);
      for (let i = 1; i < 7; i++) line(p, `M${lerp(500, 640, i / 7)} ${lerp(162, 128, i / 7)}L${lerp(864, 806, i / 7)} ${lerp(480, 270, i / 7)}`, wash(C.ink, .38), .8);
      p.restore();
      line(p, "M420 118V541M500 118V162L864 480V541", mix(stone, C.ink, .78), 2.6);
    })), 0, 0, W, H);
    // The deeper, the harder it presses.
    [.24, .5, .76].forEach((d, i) => {
      const y = lerp(LAKE + low, BED, d), long = (34 + 34 * i) * (.55 + .45 * full) + 3 * Math.sin(t * 3 + i), tip = FACE - 9;
      faded(c, ease(full, .02 + .1 * i, .4), () => {
        const arrow = `M${tip - long} ${y}H${tip - 4}M${tip - 15} ${y - 11}L${tip - 1} ${y}L${tip - 15} ${y + 11}`;
        line(c, arrow, mix(C.membrane, C.ink, .6), 10);
        line(c, arrow, C.paper, 5.5);
      });
    });
  });
}

/** The height of each tread, for the electron's energy before, between and after the pumps. */
const TREADS = [60, 100, 130, 180];
/** Where they lie while the staircase is in the membrane, one step at each pump. */
const SUNK = [270, 307.5, 345, 382];
const LEFT = 30, RIGHT = 640;
/**
 * The staircase of energy over the pumps, `k` of it shown. An electron at `x` has its
 * place on it, with a plumb line; the part it has come down is inked. With `lift` 0 it
 * lies in the membrane instead, and electrons walk on it; `lit` of it is inked there.
 */
export function staircase(c: Pen, k: number, at?: { x: number; down: number }, { lift = 1, lit = 1 } = {}) {
  faded(c, k, () => {
    const treads = TREADS.map((y, i) => lerp(SUNK[i], y, lift)), left = lerp(-700, LEFT, lift);
    const risers = PUMPS.map((_, i) => seat(i)[0] - 17 * (1 - lift));
    const way: [number, number][] = [[left, treads[0]]];
    risers.forEach((x, i) => way.push([x, treads[i]], [x, treads[i + 1]]));
    way.push([RIGHT, treads[3]]);
    const path = `M${way.map(p => p.join(" ")).join("L")}`;
    faded(c, lift, () => risers.forEach((x, i) => {
      c.save();
      c.setLineDash([2, 7]);
      line(c, `M${x} ${treads[i + 1] + 10}V212`, wash(C.ink, .5), 2);
      c.restore();
    }));
    line(c, path, wash(C.paper, .9), 9);
    line(c, path, mix(C.electron, C.paper, .38), 4);
    if (lift < 1) faded(c, 1 - lift, () => drawn(c, path, 2400, lerp(550, 1100, lit) / 2400, C.electron, 5));
    if (!at || !lift) return;
    // How far along the line this is: treads by x, and the riser as it is lowered.
    let n = 0;
    while (n < 3 && at.x > risers[n] + .5) n++;
    const gone = [left, ...risers].slice(0, n + 1), x = clamp(at.x, left, RIGHT);
    const lengths = way.slice(1).map((p, i) => Math.hypot(p[0] - way[i][0], p[1] - way[i][1]));
    let run = x - gone[n], y = treads[n];
    for (let i = 0; i < 2 * n; i++) run += lengths[i];
    if (Math.abs(at.x - risers[Math.min(2, n)]) < 1) {
      const drop = (treads[n + 1] - treads[n]) * at.down;
      run += drop;
      y += drop;
    }
    faded(c, lift, () => {
      drawn(c, path, 1400, run / 1400, C.electron, 5);
      dot(c, x, y, 8.5, C.paper);
      dot(c, x, y, 6.5, C.electron);
    });
  });
}
/** The step at the first pump goes behind the machine. This much of it, up to the electron's seat, lies in front. */
export function ledge(c: Pen, k: number, lit = 1, lift = 0) {
  c.save();
  c.beginPath();
  c.rect(-120, 0, 120 + PUMPS[0] - 21, H);
  c.clip();
  staircase(c, k, undefined, { lift, lit });
  c.restore();
}

const R = 50;
function porthole(p: Pen, sky: string, paint: () => void) {
  const all = new Path2D();
  all.arc(0, 0, R, 0, TURN);
  fill(p, all, sky);
  p.save();
  p.clip(all);
  paint();
  p.restore();
  line(p, all, C.ink, 2.6);
}
function placed(c: Pen, [x, y]: readonly [number, number], k: number, paint: () => void) {
  faded(c, k, () => {
    c.save();
    c.translate(x, y);
    c.scale(.85 + .15 * k, .85 + .15 * k);
    paint();
    c.restore();
  });
}

/** What you eat: a bowl of rice, steaming. */
export function meal(c: Pen, t: number, k: number) {
  placed(c, FOOD, k, () => {
    c.drawImage(cached("meal", () => plate(110, 110, p => {
      p.translate(55, 55);
      porthole(p, mix(C.energy, C.paper, .78), () => {
        fill(p, "M-60 33H60V60H-60Z", mix(C.energy, C.ink, .3));
        bloom(p, 0, 40, 50, 10, C.ink, .16, 4);
        const heap = new Path2D("M-34-2C-31-15-18-25-2-26C16-26 31-15 34-2Z");
        fill(p, heap, C.card);
        p.save();
        p.clip(heap);
        const rand = brushRandom(19), grains = new Path2D();
        for (let i = 0; i < 90; i++) {
          const x = -34 + 68 * rand(), y = -27 + 27 * rand(), a = rand() * 3;
          grains.addPath(new Path2D(`M${x} ${y}l${4 * Math.cos(a)} ${4 * Math.sin(a)}`));
        }
        line(p, grains, mix(C.dead, C.paper, .2), 1.3);
        bloom(p, 20, -4, 18, 10, C.dead, .35, 8);
        p.restore();
        line(p, heap, C.ink, 1.8);
        const bowl = new Path2D("M-39-2H39C38 17 26 29 14 32V37H-14V32C-26 29-38 17-39-2Z");
        fill(p, bowl, mix(C.membrane, C.paper, .55));
        p.save();
        p.clip(bowl);
        bloom(p, 22, 20, 26, 20, C.membrane, .5, 6);
        bloom(p, -20, 8, 15, 12, C.paper, .4, 9);
        grain(p, bowl, .5);
        line(p, "M-40 6H40", mix(C.membrane, C.ink, .3), 2.4);
        p.restore();
        line(p, bowl, C.ink, 2.2);
      });
    })), -55, -55, 110, 110);
    for (const s of [-1, 0, 1]) {
      const d = new Path2D();
      for (let i = 0; i <= 12; i++) d.lineTo(s * 13 + 3 * Math.sin(i * .6 - t * 1.6 + s), -29 - i * 1.2);
      line(c, d, wash(C.ink, .35), 1.8);
    }
  });
}

/** What you breathe: a face from the side, with oxygen going in at the nose while there is any. */
export function breather(c: Pen, t: number, k: number, air: number) {
  placed(c, BREATH, k, () => {
    c.drawImage(cached("breather", () => plate(110, 110, p => {
      p.translate(55, 55);
      porthole(p, mix(C.membrane, C.paper, .8), () => {
        const skin = mix(mix(C.proton, C.energy, .4), C.paper, .58), ink = mix(C.ink, C.proton, .15);
        const face = new Path2D("M-60-60H-4C2-50 4-42 3-33C2-28 1-25 4-20C8-13 14-5 18 1C20 5 17 8 12 8C10 8 8 9 8 11C10 13 13 15 13 18C13 20 10 21 8 21.5C11 22 12.5 24 12 26.5C11.5 29 8 30 7.5 33C7 36 9 38 8 42C6 48-2 50-10 48C-18 46-23 48-25 60H-60Z");
        fill(p, face, skin);
        p.save();
        p.clip(face);
        bloom(p, -22, 36, 24, 16, mix(C.proton, C.ink, .3), .28, 5);
        bloom(p, -2, 9, 11, 9, C.proton, .2, 12);
        grain(p, face, .4);
        fill(p, "M-70-70H2C5-50 4-42 1-36C-8-34-15-30-17-20C-18-10-20-4-24 2C-26 14-30 24-44 28L-70 40Z", mix(C.ink, C.machine, .25));
        fill(p, "M-30-6C-22-12-16-6-18 2C-20 9-25 12-28 8Z", skin);
        line(p, "M-30-6C-22-12-16-6-18 2C-20 9-25 12-28 8M-25-1C-22-4-20-1-22 3", ink, 1.6);
        p.restore();
        line(p, face, C.ink, 2.2);
        line(p, "M-9-17Q-3-12 2-15M-10-26Q-4-30 1-27", ink, 2.2);
        line(p, "M9 5Q12 2.5 14 5M2 21.5H8", ink, 1.8);
      });
    })), -55, -55, 110, 110);
    if (air <= 0) return;
    c.beginPath();
    c.arc(0, 0, R - 1.5, 0, TURN);
    c.save();
    c.clip();
    for (let i = 0; i < 4; i++) {
      const u = ((t * .55 + i / 4) % 1 + 1) % 1, x = lerp(58, 15, u), y = lerp(12 + 26 * Math.sin(i * 2.4), 11, u ** .7);
      faded(c, air * Math.min(1, (1 - u) * 6), () => oxygen(c, x, y, 4.3, { angle: i + t }));
    }
    c.restore();
  });
}

/** A name on a soft paper patch, legible over anything. (x, y) is its middle, or its left end. `then` adds a second word in its own colour. */
export function tag(c: Pen, text: string, x: number, y: number, k: number, o: { size?: number; ink?: string; align?: "left" | "center"; serif?: boolean; then?: [text: string, ink: string] } = {}) {
  const { size = 26, ink = C.ink, align = "center", serif, then } = o;
  faded(c, k, () => {
    // Letters of the course's faces are about as wide as this one's.
    c.font = `600 ${size}px sans-serif`;
    const wide = c.measureText(text).width, more = then ? c.measureText(then[0]).width + size * .6 : 0;
    const w = Math.max(size * 1.9, wide + more + size * 1.15), h = size * 1.56;
    const mid = align === "left" ? x + w / 2 : x;
    c.beginPath();
    c.roundRect(mid - w / 2, y - h / 2, w, h, h / 3);
    c.fillStyle = wash(C.paper, .92);
    c.fill();
    say(c, text, mid - more / 2, y + 1, { size, weight: 600, color: ink, halo: false, serif });
    if (then) say(c, then[0], mid + (wide + size * .6) / 2, y + 1, { size, weight: 700, color: then[1], halo: false });
  });
}
