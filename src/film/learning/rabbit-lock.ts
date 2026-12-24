// An old bit key, and the cutaway through which we can see its teeth fall
// into the wards. The very same cut is used for the negative in the lock.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, ease, faded, ground, mix, say, wash } from "../kit";
import { dna } from "../molecules";
import { lineage } from "./rabbit-art";
import { hapten, specificAntibody } from "./rabbit-blood";

const walnut = mix(C.ink, C.proton, .32), gold = mix(C.energy, C.proton, .21);
const brass = mix(gold, C.ink, .34), lit = mix(C.energy, C.paper, .67);
const green = mix(C.ok, C.machine, .65), steel = mix(green, C.ink, .58);
const teeth = "H315V62H290V37H263V74H238V53H219V16";
const casePath = "M-165-87V-117Q-165-135-147-135H147Q165-135 165-117L161 82Q160 98 146 106Q0 142-146 106Q-160 99-161 82V16H-81V53H-62V74H-37V37H-10V62H15V16H55V-87Z";
const bow = "M53 -23C70 -63 22 -106 -18 -76C-26 -60 -27 -55 -49 -53C-106 -44 -106 44 -49 53C-27 55 -26 60 -18 76C22 106 70 63 53 23L70 16V-16Z";
const hole = "M30 -17C54 -53 9 -80 -5 -51Q-14 -32 -45 -31C-80 -26 -80 26 -45 31Q-14 32 -5 51C9 80 54 53 30 17Q13 0 30 -17Z";

function metal(c: Pen, path: Path2D, tint: string, width: number, height: number) {
  fill(c, path, tint);
  c.save();
  c.clip(path);
  bloom(c, -width / 2, -height * .56, width, height, lit, .45, 7);
  bloom(c, width * .36, height * .6, width, height * .61, walnut, .52, 8);
  line(c, path, wash(C.ink, .33), 8);
  grain(c, path, .54);
  c.restore();
  line(c, path, mix(C.ink, tint, .18), 2.3);
}

function key(c: Pen) {
  c.translate(105, 95);
  const bar = new Path2D("M49 -16H332L341 -9V11L336 16" + teeth + "H49Z");
  metal(c, bar, gold, 333, 34);
  line(c, "M58 -8H332M135 -3H303M55 11H326", lit, 2.5);
  line(c, "M227 18H312M244 63H256M294 49H311M224 43H235M316 -5V9M128 -14V13", walnut, 2);
  for (let i = 0; i < 10; i++) line(c, `M${142 + 6 * i} -13l-6 6`, wash(walnut, .65), 1.3);
  const ring = new Path2D(bow);
  metal(c, ring, gold, 83, 85);
  c.save();
  c.globalCompositeOperation = "destination-out";
  fill(c, hole, C.ink);
  c.restore();
  line(c, hole, walnut, 3);
  line(c, "M-79 4Q-80 -35 -45 -42Q-18 -43 -11 -60Q19 -92 45 -49M45 52Q36 73 15 73M-67 32Q-54 42 -38 43", lit, 3);
  for (const x of [58, 75, 104, 207]) {
    const h = x === 58 ? 30 : x === 104 ? 25 : x === 207 ? 15 : 21;
    const band = new Path2D();
    band.roundRect(x - 6, -h, 13, h * 2, 4);
    metal(c, band, brass, 190, 34);
    line(c, `M${x - 1} ${4 - h}v${h + 5}`, lit, 2.6);
  }
  c.save();
  const surface = new Path2D(bar);
  surface.addPath(ring);
  surface.addPath(new Path2D(hole));
  c.clip(surface, "evenodd");
  const rand = brushRandom(69);
  for (let i = 0; i < 800; i++) {
    const x = rand() * 435 - 89, y = rand() * 180 - 90;
    dot(c, x, y, .5 + rand() * 1.3, wash(i % 2 ? steel : lit, .61));
  }
  c.restore();
}

function lock(c: Pen) {
  c.translate(175, 152);
  const shell = new Path2D(casePath);
  metal(c, shell, green, 200, 151);
  line(c, "M-163 -98H163M-159 80Q0 122 159 80", C.ink, 9);
  line(c, "M-163 -98H163M-159 80Q0 122 159 80", brass, 6);
  line(c, "M-163 -100H163M-159 78Q0 120 159 78", lit, 1.7);
  for (const x of [-132, 132]) for (const y of [-117, 62]) {
    dot(c, x, y, 11, steel);
    dot(c, x, y - 1, 8, gold);
    line(c, `M${x - 5} ${y + 2}l9 -7`, walnut, 2.5);
  }
  line(c, "M-163-93H62V23H22V69H-17V44H-30V81H-69V60H-88V23H-163", mix(green, C.paper, .47), 2.1);
  // The emblem ties the new lock to the little ring the viewer has been following.
  hapten(c, 108, -17, 28);
}

function shackle(c: Pen) {
  c.translate(130, 286);
  const d = new Path2D("M-118 -116V-160A118 118 0 0 1 118 -160V-49H68V-160A68 68 0 0 0 -68 -160V-116Q-93 -91 -118 -116Z");
  metal(c, d, C.machine, 145, 250);
  line(c, "M-103 -129V-164A103 103 0 0 1 103 -164V-108", wash(C.water, .58), 11);
  line(c, "M-82 -122V-160A82 82 0 0 1 82 -160V-102M-112 -124Q-91 -105 -74 -124", steel, 2.1);
  for (let i = 0; i < 14; i++) {
    c.save();
    c.translate(0, -160);
    c.rotate(-.02 - i * .041);
    line(c, "M74 0L93 -3", wash(steel, .7), .96);
    c.restore();
  }
}

function padlock(c: Pen, solid: number) {
  c.save();
  c.translate(682, 323);
  faded(c, 1 - solid, () => {
    c.setLineDash([10, 8]);
    line(c, casePath + "M-93-135V-160a93 94 0 0 1 186 0V-135", steel, 3.5);
  });
  faded(c, solid, () => {
    c.drawImage(cached("shackle", () => plate(260, 245, shackle)), -130, -286, 260, 245);
    c.drawImage(cached("iron-lock", () => plate(350, 292, lock)), -175, -152, 350, 292);
  });
  c.restore();
}

function align(c: Pen, fit: number) {
  const insert = ease(fit, 0, .64), seat = ease(fit, .64, .36);
  c.drawImage(cached("brass-key", () => plate(456, 190, key)), 47 + 230 * insert, 166 + 62 * seat, 456, 190);
}

function inherited(c: Pen, t: number, m: Moments) {
  const instructions = m("lock", "怎么造", "the recipe");
  const code = m("lock", "得写在 DNA", "in the DNA");
  const passed = m("lock", "兔子的 DNA", "the rabbit's DNA");
  const family = m("lock", "是祖先传下来的", "came down from its ancestors");
  const show = ease(t, instructions, 1.51), old = ease(t, passed, .82);
  faded(c, 1 - old, () => specificAntibody(c, 480 + 4 * Math.sin(t), 286 - show * 98, 338 - show * 138));
  faded(c, old, () => lineage(c, 653, 299, 243, t, ease(t, family, 1.17)));
  faded(c, ease(t, code, .62), () => {
    dna(c, u => [1100 * u - 70, 407 + 9 * Math.sin(u * 7 + t * .8)], {
      t, seq: "GAATTCCGCTAGCTAGGCGCCCCTTGAAG", twist: 1, strands: ["old", "new"],
    });
    say(c, "DNA", 142, 302, { size: 32, weight: 710 });
  });
}

function puzzle(c: Pen, t: number, m: Moments) {
  const before = m("lock", "那时候", "Back then"), absent = m("lock", "这把锁还没造出来", "this lock hadn't been made");
  const question = m("lock", "身体怎么会有一把钥匙", "How can a body have a key");
  const last = m("lock", "还不存在的锁", "doesn't exist yet");
  faded(c, ease(t, before, .74) * (1 - ease(t, question, .77)), () => {
    lineage(c, 315, 269, 208, t, 1);
    dna(c, [[-24, 372], [461, 372]], { t, seq: "GAATTCCGCTAGCTA", twist: 1, strands: ["old", "new"] });
  });
  faded(c, ease(t, absent, .76), () => padlock(c, ease(t, Math.max(last, m.end("lock") - .22), .71)));
  faded(c, ease(t, question, .8), () => align(c, ease(t, last, Math.max(.99, m.end("lock") - last))));
}

export function workshop(c: Pen, t: number, m: Moments) {
  const like = m("lock", "抗体像一把钥匙", "An antibody is like a key");
  const fit = m("lock", "专开一把锁", "that fits one lock");
  const recipe = m("lock", "抗体是蛋白质", "Antibodies are proteins");
  const before = m("lock", "那时候", "Back then");
  c.drawImage(ground("earth"), 0, 0, 960, 540);
  const protein = ease(t, recipe + .27, .76);
  faded(c, 1 - protein, () => {
    const close = ease(t, fit, .84);
    faded(c, ease(t, like + .51, .61), () => padlock(c, 0));
    align(c, close);
  });
  faded(c, protein * (1 - ease(t, before, .74)), () => inherited(c, t, m));
  if (t >= before) puzzle(c, t, m);
}
