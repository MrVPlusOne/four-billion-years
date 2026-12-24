// Two runs of the sheet's finite-seed experiment. Keep both the flecks
// and the diffusion rates identical when the chemistry changes.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { COLS, Field, ROWS } from "../../sims/turing-model";
import type { Moments } from "../film";
import { C, cached, clamp, ease, faded, ground, lerp, mix, say, simulation, through, wash } from "../kit";
import { cheetah } from "./spots-art";
import { lastStripes, modelCaption } from "./zebra";

function run(spots: boolean) {
  return simulation(0, 1, 7179, random => {
    const f = new Field(COLS, ROWS);
    f.v.fill(1);
    for (let i = 0; i < 8; i++) f.seed(Math.floor(random() * COLS), Math.floor(random() * ROWS));
    return f;
  }, f => f.advanceSeeds(spots, true));
}
const striped = run(false), spotted = run(true);

// Interpolate the concentration, then lay down pigment. The grid wraps
// in both directions, so the last cell blends back into the first.
const scale = 7, width = COLS * scale, height = ROWS * scale;
function smooth(a: number, b: number, c: number, d: number, t: number) {
  return b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}

function impression(f: Field, age: number) {
  const pixels = new ImageData(width, height), pooled = ease(age, 0, .37);
  const row = new Float32Array(width * ROWS), u = f.u;
  for (let j = 0; j < ROWS; j++) for (let x = 0; x < width; x++) {
    const i = Math.floor(x / scale), p = j * COLS;
    row[j * width + x] = smooth(u[p + (i + COLS - 1) % COLS], u[p + i],
      u[p + (i + 1) % COLS], u[p + (i + 2) % COLS], (x % scale) / scale);
  }
  const rgb = parseInt(C.ink.slice(1), 16);
  for (let y = 0; y < height; y++) {
    const j = Math.floor(y / scale), a = ((j + ROWS - 1) % ROWS) * width, b = j * width;
    const d = ((j + 1) % ROWS) * width, e = ((j + 2) % ROWS) * width;
    for (let x = 0; x < width; x++) {
      const v = smooth(row[a + x], row[b + x], row[d + x], row[e + x], (y % scale) / scale);
      const k = (y * width + x) * 4;
      pixels.data[k] = rgb >> 16;
      pixels.data[k + 1] = (rgb >> 8) & 255;
      pixels.data[k + 2] = rgb & 255;
      pixels.data[k + 3] = lerp(195 * v, 30 * clamp(v * 7) + 213 * ease(v, .135, .095), pooled);
    }
  }
  return pixels;
}

// The original rectangle stays flat. Outside it, bend the periodic
// extension over the ribs and compress the spots towards the neck.
// Compute this correspondence once, independently of the film clock.
const reduction = .32, cx = 584, cy = 260;
let coordinates: Uint32Array;
function projection() {
  const index = new Uint32Array(1920 * 1080);
  for (let j = 0; j < 1080; j++) {
    const y = j * .5 - cy;
    for (let i = 0; i < 1920; i++) {
      const x = i * .5 - cx;
      const bend = clamp((x * x + 2.5 * y * y - 22000) / 132000);
      const curve = bend * bend * (3 - 2 * bend);
      const u = x + curve * (6 * Math.sin(y * .042 + x * .018) - .17 * y + .0009 * Math.max(0, x) ** 2);
      const v = y + curve * (14 * Math.sin(x * .011 + y * .008) + 5 * Math.sin(x * .04 - y * .022));
      const a = Math.floor(width * 5.5 + u / reduction) % width;
      const b = Math.floor(height * 5.5 + v / reduction) % height;
      index[j * 1920 + i] = b * width + a;
    }
  }
  return index;
}

function stamp(pixels: ImageData, wide: boolean) {
  const tile = cached(wide ? "pelt" : "concentration", () => {
    const off = document.createElement("canvas");
    off.width = wide ? 1920 : width; off.height = wide ? 1080 : height;
    return off;
  });
  const pen = tile.getContext("2d")!;
  if (wide) {
    coordinates ??= projection();
    const spread = pen.createImageData(tile.width, tile.height);
    const src = new Uint32Array(pixels.data.buffer), dst = new Uint32Array(spread.data.buffer);
    for (let i = 0; i < dst.length; i++) dst[i] = src[coordinates[i]];
    pen.putImageData(spread, 0, 0);
  } else pen.putImageData(pixels, 0, 0);
  return tile;
}

const brass = mix(C.energy, C.proton, .28), bronze = mix(brass, C.ink, .56);
const navy = mix(C.membrane, C.ink, .65);
const circle = (r: number, x = 0, y = 0) => {
  const p = new Path2D();
  p.arc(x, y, r, 0, Math.PI * 2);
  return p;
};

function bezel() {
  return cached("brass", () => plate(208, 208, c => {
    c.translate(104, 104);
    const rim = circle(100);
    fill(c, rim, mix(brass, C.paper, .45));
    c.save(); c.clip(rim);
    bloom(c, 56, 66, 100, 75, bronze, .59, 27);
    bloom(c, -80, 14, 39, 93, C.energy, .48, 37);
    grain(c, rim, .81);
    c.restore();
    line(c, rim, C.ink, 2);
    line(c, circle(96), bronze, 1);
    dot(c, 0, 0, 90, C.paper);
    line(c, circle(90), C.ink, 2);
  }));
}

function sky(night: boolean) {
  return cached(night ? "moon" : "sun", () => plate(150, 150, c => {
    c.translate(75, 75);
    const field = circle(70);
    c.clip(field);
    fill(c, field, night ? navy : mix(C.water, C.membrane, .16));
    bloom(c, -21, -30, 64, 54, night ? C.membrane : C.paper, .65, 41);
    bloom(c, 20, 16, 91, 38, night ? C.machine : brass, .69, 91);
    const random = brushRandom(154);
    if (night) for (let i = 0; i < 35; i++) dot(c, random() * 140 - 70, random() * 72 - 70, .5 + random(), C.paper);
    grain(c, field, .32);
  }));
}

// A day and night wheel inside the clock. The sheet keeps exactly the
// same value, even while the light changes around it.
function clock(c: Pen, day: number) {
  const angle = day * Math.PI * 2, dark = .5 - .5 * Math.cos(angle);
  c.drawImage(sky(false), -75, -75, 150, 150);
  faded(c, dark, () => c.drawImage(sky(true), -75, -75, 150, 150));
  c.save();
  c.clip(circle(70));
  const x = 53 * Math.sin(angle), y = 5 - 47 * Math.cos(angle);
  dot(c, x, y, 16, C.energy);
  line(c, circle(16, x, y), brass, 1.5);
  c.save();
  c.translate(-x, 10 - y);
  fill(c, "M8-16A18 18 0 1 0 17 7Q-7 9 8-16Z", C.paper);
  c.restore();
  fill(c, "M-76 8L-46 -5L-25 6L-1 1L19 7L42 -6L75 8V75H-76Z", mix(C.machine, navy, .35 + .6 * dark));
  fill(c, "M-74 2Q-43 15 -24 13T27 18L72 6V75H-74Z", mix(C.ink, C.membrane, .23));
  c.restore();
  line(c, circle(70), C.ink, 1.4);
  for (let i = 0; i < 60; i++) {
    if (i % 15 > 1 && i % 15 < 14) line(c, i % 5 ? "M0 -85v4" : "M0 -85v10", C.ink, i % 5 ? 1 : 2.8);
    c.rotate(Math.PI / 30);
  }
  for (const [n, x, y] of [[12, 0, -79], [3, 80, 0], [6, 0, 80], [9, -80, 0]]) {
    say(c, String(n), x, y, { size: 17, weight: 670, halo: false });
  }
  c.save();
  c.rotate(angle * 2);
  const hand = "M0 -66L5 -18L3 12H-3L-5 -18Z";
  line(c, hand, C.paper, 3.5);
  fill(c, hand, C.ink);
  c.restore();
  dot(c, 0, 0, 7, C.ink);
  dot(c, 0, 0, 4, brass);
}

function refill(c: Pen, angle: number) {
  const arc = new Path2D();
  arc.arc(0, 0, 62, -2.87, -.27);
  line(c, arc, C.inkSoft, 1.65);
  for (let i = -10; i <= 10; i++) {
    c.save(); c.rotate(i * .13);
    line(c, i % 5 ? "M0 -62v-7" : "M0 -62v-15", C.ink, i % 5 ? 1.4 : 3.6);
    c.restore();
  }
  for (const side of [-1, 1]) say(c, side > 0 ? "+" : "−", side * 66, 6, { size: 28, weight: 650 });
  c.save(); c.rotate(angle);
  fill(c, "M-6 9L-1 -73H1L6 9Z", C.selfish);
  dot(c, 0, 0, 9, C.ink);
  dot(c, 0, 0, 4, brass);
  c.restore();
  say(c, tr("第二样的补充", "refill of the second"), 7, 133, { size: 20, weight: 630 });
}

const box = new Path2D();
box.roundRect(0, 0, width, height, 5);
function paper() {
  return cached("sheet", () => plate(width, height, c => {
    bloom(c, 480, 257, 261, 120, C.energy, .084, 23);
    bloom(c, 144, 19, 214, 166, C.machine, .15, 54);
    grain(c, box, .21);
  }));
}

export function paint(c: Pen, t: number, m: Moments) {
  const b = (zh: string, en: string) => m("spots", zh, en);
  const start = m("spots"), same = b("就完全一样", "exactly the same");
  const wait = b("等多久", "You can wait"), chance = b("得先有一点点碰巧", "It needs a little bit");
  const grow = b("才长得出东西来", "to grow from"), change = b("再换一种脾气", "Now change");
  const fast = b("补得快一点", "let one be topped up"), slow = b("或者慢一点", "or slower");
  const again = b("长出来的", "And what grows"), different = b("就不是条纹了", "isn't stripes");
  const reveal = b("是斑点", "It's spots");
  const resetSheet = ease(t, start, same - start + .73);
  const watch = ease(t, same, .82), dial = ease(t, change, .83);
  const day = .14 + 1.03 * clamp((t - start) / (wait - start)) + .92 * clamp((t - wait) / (chance - wait));
  const coat = ease(t, reveal, .62);
  // Slow the pullback at the edges so repeated marks do not flicker.
  const move = lerp(again, different, .54);
  const fraction = clamp((t - move) / (reveal - move + .17));
  const pull = fraction * fraction * (3 - 2 * fraction);
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, watch * (1 - ease(t, chance)) * (.5 - .5 * Math.cos(day * Math.PI * 2)) * .31,
    () => c.drawImage(ground("night"), 0, 0, 960, 540));
  const instrument = () => {
    c.translate(lerp(-112, 134, resetSheet), 260);
    c.drawImage(bezel(), -104, -104, 208, 208);
    faded(c, 1 - ease(dial, 0, .67), () => clock(c, day));
    const angle = through(t, [fast, -.65], [lerp(fast, slow, .8), 1.17], [slow, 1.17], [again, .26]);
    faded(c, ease(dial, .42, .58), () => refill(c, angle));
  };

  const reset = t >= slow, ready = reset ? slow : lerp(chance, grow, .38);
  const finish = reset ? reveal : Math.min(fast, Math.max(ready + 2.42, change + .51));
  const elapsed = clamp((t - ready) / (finish - ready));
  const steps = reset ? 2300 * elapsed ** 1.7 : 845 * elapsed ** 1.92;
  const sprinkle = ease(t, reset ? slow : chance, .45);
  const clear = reset ? 1 : 1 - ease(t, fast, slow - fast);
  const ink = sprinkle * (.74 + .26 * ease(elapsed, 0, .54)) * clear;
  const contrast = ease(elapsed, .03, .54) * clear;
  // After a few diffusion steps the initial flecks have lost the hard
  // corners of the mesh, but they are still in precisely the same places.
  const tile = ink ? stamp(impression((reset ? spotted : striped)(3 + steps).s, elapsed), pull > 0) : null;
  if (coat < 1) {
    const x = cx - width / 2, y = cy - height / 2, open = ease(t, reveal, .51);
    c.save();
    c.translate(x, y);
    c.globalAlpha *= watch;
    fill(c, box, mix(C.muted, C.paper, .35 + .62 * contrast));
    faded(c, open, () => {
      c.drawImage(ground(), -x, -y, 960, 540);
      c.fillStyle = wash(brass, pull * .29);
      c.fillRect(-x, -y, 960, 540);
    });
    if (tile) faded(c, ink, () => {
      if (!pull) return c.drawImage(tile, 0, 0);
      c.translate(width / 2, height / 2);
      const zoom = reduction ** (pull - 1);
      const print = () => c.drawImage(tile, -cx * zoom, -cy * zoom, 960 * zoom, 540 * zoom);
      if (open === 1) return print();
      c.save();
      c.beginPath(); c.rect(-width / 2, -height / 2, width, height);
      c.clip();
      print();
      c.restore();
      faded(c, open, () => {
        c.rect(-cx, -cy, 960, 540);
        c.clip("evenodd");
        print();
      });
    });
    faded(c, 1 - open, () => {
      faded(c, contrast, () => c.drawImage(paper(), 0, 0, width, height));
      line(c, box, C.inkSoft, 1.7);
    });
    c.restore();
  }
  faded(c, 1 - watch, () => lastStripes(c, resetSheet));
  faded(c, watch * (1 - coat), instrument);
  faded(c, 1 - coat, () => modelCaption(c));
  if (tile) faded(c, coat, () => cheetah(c, tile, t - reveal));
}
