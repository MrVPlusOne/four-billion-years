// Two pushes. The clapper comes to rest, the point stays out.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, ground, mix, wash } from "../kit";
import { caption, skin } from "./memory-skin";

const brass = mix(C.energy, C.proton, .27), umber = mix(brass, C.ink, .66);
const enamel = mix(C.membrane, C.ok, .49), deep = mix(enamel, C.ink, .6);
const silver = mix(C.machine, C.paper, .53);

function metal(c: Pen, d: string | Path2D, ink: string, x: number, y: number, w: number, h: number) {
  const path = typeof d === "string" ? new Path2D(d) : d;
  const edge = mix(ink, C.ink, .72);
  fill(c, path, mix(ink, C.paper, .23));
  c.save();
  c.clip(path);
  bloom(c, x + .61 * w, y + .6 * h, .69 * w, .69 * h, ink, .76, 35);
  bloom(c, x + .72 * w, y + .93 * h, .76 * w, .29 * h, edge, .53, 24);
  bloom(c, x + .22 * w, y + .17 * h, .49 * w, .19 * h, C.paper, .69, 51);
  grain(c, path, .62);
  c.restore();
  line(c, path, edge, 2.25);
}

function screw(c: Pen, x: number, y: number, r: number) {
  dot(c, x, y, r + 1.7, C.ink);
  dot(c, x, y, r, silver);
  line(c, `M${x - r * .75} ${y + r * .49}l${r * 1.5} ${-r * .98}`, C.inkSoft, 2.9);
}

function frame() {
  return cached("bell", () => plate(310, 422, c => {
    const base = "M58 117Q53 12 155 6Q257 12 252 117V355Q253 376 231 388Q155 426 79 388Q57 376 58 355Z";
    metal(c, base, enamel, 58, 7, 194, 396);
    line(c, "M65 140V354Q65 370 82 380Q155 418 228 380Q245 370 245 354V140", mix(brass, C.paper, .63), 2);
    for (const x of [86, 224]) screw(c, x, 361, 6.8);
    metal(c, oval(155, 317, 59, 55), brass, 96, 262, 118, 110);
    dot(c, 155, 317, 47, umber);
    dot(c, 155, 317, 44, C.inkSoft);
    metal(c, "M178 236Q214 209 225 233L201 253L178 253Z", silver, 178, 217, 47, 36);
    screw(c, 195, 242, 7);
  }));
}

function dome() {
  return cached("gong", () => plate(252, 253, c => {
    const shape = oval(126, 126, 119, 115);
    metal(c, shape, brass, 7, 11, 238, 230);
    const cuts = new Path2D();
    for (let i = 0; i < 17; i++) {
      const a = -.45 + i * .091;
      cuts.moveTo(126 + (115 - i * 2.2) * Math.cos(a), 126 + (111 - i * 2.2) * Math.sin(a));
      cuts.ellipse(126, 126, 115 - i * 2.2, 111 - i * 2.2, 0, -.45 + i * .091, 2.8 - i * .073);
    }
    hatch(c, shape, cuts, wash(umber, .8));
    line(c, oval(126, 126, 109, 105), umber, 1.7);
    line(c, "M24 123Q32 44 113 29", wash(C.paper, .84), 3.5);
    metal(c, oval(126, 116, 24, 23), brass, 102, 93, 48, 46);
    screw(c, 126, 116, 12);
  }));
}

function push(c: Pen, k: number, x: number, y: number) {
  faded(c, k, () => {
    c.translate(x, y);
    line(c, "M0 0H66M17 -14L0 0L17 14", C.paper, 10);
    line(c, "M0 0H66M17 -14L0 0L17 14", C.ink, 5.5);
  });
}

function bell(c: Pen, t: number, down: number, sound: number) {
  c.save();
  c.translate(-155, -201);
  c.drawImage(frame(), 0, 0, 310, 422);
  const tremor = Math.sin(32 * t) * sound;
  c.drawImage(dome(), 29 + 2 * tremor, -1, 252, 253);
  c.save();
  c.translate(195, 242);
  c.rotate(.16 - .18 * sound + .2 * tremor);
  line(c, "M5 0L76 -29", C.ink, 8);
  line(c, "M5 0L76 -29", brass, 4);
  c.drawImage(cached("clapper", () => plate(38, 38, p => {
    metal(p, oval(19, 19, 16.5), silver, 2.5, 2.5, 33, 33);
  })), 57, -48, 38, 38);
  c.restore();
  const offset = 24 - 21 * down;
  line(c, `M155 317l${-offset} ${-.29 * offset}`, mix(C.selfish, C.ink, .38), 82);
  c.drawImage(cached("button", () => plate(90, 90, p => {
    metal(p, oval(45, 45, 41, 40), C.selfish, 4, 5, 82, 80);
    line(p, oval(45, 45, 33, 32), wash(C.paper, .5), 1.6);
  })), 110 - offset, 272 - offset * .29, 90, 90);
  c.save();
  c.translate(96 - offset, 312);
  c.scale(-1, 1);
  push(c, down, 0, 0);
  c.restore();
  for (const side of [-1, 1]) for (let j = 0; j < 3; j++) {
    const a = (t * 1.6 + j / 3) % 1, wave = new Path2D();
    const mid = side < 0 ? Math.PI + .26 : -.26;
    wave.arc(155, 125, 134 + 94 * a, mid - .43, mid + .43);
    line(c, wave, wash(umber, sound * Math.sin(Math.PI * a)), 5.5 - 2 * a);
  }
  c.restore();
}

// The plunger springs back independently of the ink cartridge.
function barrel() {
  return cached("pen", () => plate(556, 96, c => {
    c.translate(3, 53);
    metal(c, "M0 -9L78 -30H482Q493 -30 493 -22V22Q493 30 482 30H78L0 9Z", enamel, 0, -30, 493, 60);
    metal(c, "M0 -9L77 -30Q84 0 77 30L0 9Z", silver, 0, -30, 80, 60);
    line(c, "M4 5L76 22M5 -7L77 -25", C.inkSoft, 1.05);
    line(c, "M79 -19H482", wash(C.paper, .52), 2.7);
    for (let j = 0; j < 14; j++) {
      const x = 96 + j * 6;
      line(c, `M${x} -29q5 29 0 58`, wash(deep, .83), 1.3);
    }
    for (const x of [201, 216, 470]) {
      metal(c, `M${x} -30h7q5 30 0 60h-7q5 -30 0 -60`, brass, x, -30, 9, 60);
    }
    metal(c, "M306 -30Q308 -39 324 -39L450 -46Q466 -46 466 -30V-12Q456 -3 445 -13L314 -21Q305 -21 306 -30Z", brass, 306, -46, 160, 38);
    line(c, "M320 -34Q387 -38 450 -39M317 -26L449 -18", umber, 1.4);
    dot(c, 320, -30, 4, umber);
    metal(c, "M493 -21L512 -21Q521 0 512 21H493Z", silver, 493, -21, 25, 42);
  }));
}

function pen(c: Pen, down: number, nib: number) {
  const button = 562 - 36 * down;
  c.drawImage(cached("plunger", () => plate(93, 42, p => {
    metal(p, "M3 6H70V3H84Q94 20 84 39H70V36H3Z", brass, 2, 3, 87, 36);
    line(p, "M70 6Q77 21 70 36", umber, 1.3);
  })), button - 90, -21, 93, 42);
  c.save();
  c.translate(7 - 43 * nib, 0);
  fill(c, "M0 -3L15 -7H51V7H15L0 3Z", silver);
  fill(c, "M0 1L15 2H51V7H15L0 3Z", C.machine);
  line(c, "M51 -7H15L0 -3V3L15 7H51M15 -7V7", C.ink, 1.45);
  line(c, "M5 -2L16 -5H43", C.paper, 1);
  line(c, "M18 -6V6M21 -6V6", C.inkSoft, .76);
  dot(c, 0, 0, 3.92, C.ink);
  c.restore();
  c.drawImage(barrel(), -3, -53, 556, 96);
  push(c, down, button + 10, 0);
}

export function opening(c: Pen, t: number, m: Moments) {
  const bellAt = m("pen", "按一下门铃", "Press a doorbell"), letGo = m("pen", "手一松", "let go, and it stops");
  const click = m("pen", "按一下圆珠笔", "Click a pen"), up = m("pen", "手松开了", "let go, and the tip");
  const tip = m("pen", "笔尖还留在外面", "the tip stays out");
  const divide = m("pen", "皮肤细胞换了", "Generation after generation");
  const decades = m("pen", "一记就是几十年", "for decades");
  const away = ease(t, bellAt - .38, .47), compare = ease(t, click - .42, .62);
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, 1 - away, () => {
    const generations = clamp((t - divide) / (bellAt - divide - .44));
    skin(c, t, clamp(generations / .42), clamp((generations - .44) / .56));
    caption(c, tr("皮肤细胞", "Skin cells"), 425, ease(t, divide));
    caption(c, tr("几十年", "Decades"), 67, ease(t, decades));
  });
  faded(c, away, () => {
    c.translate(480 - 333 * compare, 250 - compare * 14);
    const zoom = 1 - .31 * compare;
    c.scale(zoom, zoom);
    bell(c, t, during(t, bellAt + .05, letGo + .38, .33), during(t, bellAt + .3, letGo + .52, .24));
  });
  faded(c, ease(t, click - .14, .4), () => {
    const down = during(t, click + .14, up + .34, .28), nib = ease(t, click + .44, .39);
    line(c, "M269 395L313 184M340 393L465 207", wash(umber, .61), 1.45);
    line(c, oval(305, 397, 37, 33), wash(umber, .61), 1.45);
    c.save();
    c.translate(321, 389);
    c.rotate(-.48);
    pen(c, down, nib);
    c.restore();
    // The lens gives the point room to move without losing sight of the plunger.
    const r = 91 + 10 * ease(t, tip, .81);
    const lens = oval(397, 150, r);
    fill(c, lens, C.paper);
    line(c, lens, umber, 2.7);
    c.clip(lens);
    c.translate(397, 150);
    c.rotate(-.48);
    c.scale(3.12, 3.12);
    c.translate(19, 0);
    pen(c, 0, nib);
  });
}
