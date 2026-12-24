// A section through the two sides of the feedback loop. The vessel stays
// put when the destination of the message changes from muscle to liver.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, nucleus } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, during, ease, faded, lerp, mix, say, wash } from "../kit";
import { membrane } from "../membrane";
import { glucose, machine } from "../molecules";
import { door, signal } from "../switches/lunch-art";

const { sin, cos, PI } = Math;
const blue = mix(C.membrane, C.ink, .38), label = { size: 24, weight: 650 };
const wall = 334;
export const gates = [496, 656, 816];

export function timings(m: Moments) {
  const i = (zh: string, en: string) => m("insulin", zh, en);
  return {
    pancreas: m("insulin"), islet: i("有些细胞", "there are cells"),
    taste: i("一直在尝", "always tasting"), excess: i("糖一多", "When there's too much"),
    secrete: i("它们就放出", "they release"), insulin: i("胰岛素", "insulin"),
    muscle: i("肌肉细胞", "Muscle cells"), gets: i("收到了", "get the message"),
    inside: i("就把平时", "and move little doors"), surface: i("搬到外面", "out to its surface"),
    take: i("糖，进去了", "And in goes"), low: i("糖少了呢", "What if there's too little"),
    other: i("另一种信号", "another signal"), liver: i("肝脏", "the liver"),
    give: i("把存着的糖", "it lets some"), high: i("高了", "Too high"),
    down: i("往下拉", "pull it down"), little: i("低了", "Too low"), up: i("往上推", "push it up"),
  };
}
type Plan = ReturnType<typeof timings>;

const pancreas = () => cached("pancreas", () => plate(285, 137, p => {
  const organ = new Path2D("M14 69Q8 55 27 44Q45 27 66 36Q86 26 112 37C147 38 164 8 184 18Q197 6 220 17Q249 9 271 24Q280 40 251 48Q239 63 219 61C194 75 147 76 117 84Q91 87 97 100Q108 122 77 117Q70 125 54 119Q30 130 22 111Q4 101 14 69Z");
  const amber = mix(C.energy, C.selfish, .43), ink = mix(amber, C.ink, .47);
  fill(p, organ, mix(amber, C.card, .53));
  p.save(); p.clip(organ);
  bloom(p, 156, 80, 153, 34, C.selfish, .52, 3);
  bloom(p, 76, 44, 121, 42, C.energy, .52, 8);
  const r = brushRandom(493);
  for (let j = 0; j < 280; j++) {
    const x = r() * 268, y = r() * 113;
    const lobe = oval(x, y, 5 + 8 * r(), 4 + 5 * r(), r() * 3);
    fill(p, lobe, wash(j % 3 ? C.paper : amber, r() * .4));
    line(p, `M${x-7} ${y}q2 11 15 6`, wash(ink, .57), .9);
  }
  grain(p, organ, .68);
  p.restore(); line(p, organ, ink, 1.7);
  const duct = "M14 93Q34 92 56 71C84 42 136 71 195 40L251 29";
  line(p, duct, ink, 6); line(p, duct, C.paper, 3.5);
  line(p, "M39 89L45 110M72 57L70 42M102 59L110 75M153 55L149 37M204 41L217 51", C.paper, 2.6);
}));

function sensing(c: Pen, t: number, p: Plan, close: number) {
  c.save();
  c.translate(37, 17 + 50 * close);
  const size = 1 + .28 * close;
  c.scale(size, size);
  c.drawImage(pancreas(), 0, 0, 245, 118);
  c.restore();
  say(c, tr("胰腺", "Pancreas"), 184 - 46 * close, 112 + 119 * close, { ...label, size: 24 + 5 * close });
  faded(c, ease(t, p.islet), () => {
    const x = 410 + 77 * close, y = 68 + 94 * close;
    const zoom = 1 + .52 * close;
    const u = 213 + 49 * close, v = 50 + 57 * close;
    line(c, `M${u} ${v-14}L${x-38*zoom} ${y-43*zoom}M${u} ${v+14}L${x-61*zoom} ${y+49*zoom}`, wash(blue, .7), 1.15);
    line(c, oval(u, v, 14 * size), blue, 2);
    c.save();
    c.translate(x, y);
    c.scale(zoom, zoom);
    animalCell(c, -73, 16, 89, { t });
    animalCell(c, 71, 15, 96, { t: t + 2 });
    animalCell(c, 0, 0, 128, { t });
    for (let j = 0; j < 3; j++) {
      const step = (t - p.taste) / 1.5 - j * .56;
      if (step < 0 || step >= 1) continue;
      const dx = lerp(-53 + j * 44, -14 + j * 16, ease(step, 0, .74));
      glucose(c, dx, lerp(127, 32, ease(step, .1, .78)), 26, { t, alpha: during(step, 0, 1, .19) });
    }
    for (let j = 0; j < 6; j++) {
      const a = j * .44 + .62;
      dot(c, 50 * cos(a), 48 * sin(a), 4.3, mix(C.membrane, C.card, .14));
    }
    c.restore();
  });
}

function receptor(c: Pen, x: number, y: number, t: number, caught: number) {
  line(c, `M${x} ${y-15}v34`, C.ink, 16);
  line(c, `M${x} ${y-15}v34`, C.machine, 13);
  machine(c, x, y - 18, 64, { t, open: 1 - .83 * caught });
  machine(c, x, y + 14, 37, { t, shape: "double" });
}

function muscle(c: Pen, t: number, p: Plan) {
  const caught = ease(t, p.gets, .58), see = ease(t, p.inside, .56);
  const gaps: [number, number][] = [[357, 379]];
  // Transporters already sit in the walls of little sacs. Bring the
  // membrane with each one, then let the two rims merge at the surface.
  const lifts = gates.map((_, j) => ease(t, p.surface + j * .1, Math.min(1.02, (p.take - p.surface) * .8)));
  for (const [i, x] of gates.entries()) {
    const w = 33 * ease(lifts[i], .72, .28);
    if (w) gaps.push([x - w, x + w]);
  }
  c.save();
  c.beginPath(); c.rect(0, wall, 960, 230); c.clip();
  animalCell(c, 498, 515, 1450, { t, shape: "muscle", cut: .32 });
  c.fillStyle = wash(C.paper, .54); c.fillRect(0, wall, 960, 226);
  c.restore();
  membrane(c, { x0: -24, x1: 986, y: wall, thick: 36, t, gaps });
  receptor(c, 368, wall, t, caught);
  say(c, tr("肌肉细胞", "Muscle cell"), 316, 412, { ...label, size: 23 });
  faded(c, see, () => {
    gates.forEach((x, j) => {
      const rise = lifts[j], merge = ease(rise, .66, .34);
      const y = lerp(411 + 4 * sin(t + j), wall, rise);
      faded(c, 1 - merge, () => {
        const rim = oval(x, y + 41, 49, 46);
        fill(c, rim, C.water);
        line(c, rim, blue, 8);
        line(c, rim, mix(C.membrane, C.paper, .6), 5);
      });
      c.save(); c.translate(x, y); c.rotate(PI / 2);
      door(c, 0, 0, 65, .05 + rise);
      c.restore();
    });
  });
}

function message(c: Pen, t: number, p: Plan, close: number) {
  const travel = ease(t, p.secrete, p.muscle - p.secrete + .3);
  const dock = ease(t, p.muscle + .3, p.gets - p.muscle + .22);
  const x = 415 - 47 * travel + 44 * sin(travel * PI) + 77 * close;
  const y = 105 + 120 * travel + 65 * dock + 146 * close;
  faded(c, ease(t, p.secrete, .4), () => {
    machine(c, x, y, 54 + 14 * close, { shape: "double", ink: C.membrane, t });
    faded(c, ease(t, p.insulin, .38), () => {
      const v = y + 9 * dock;
      const patch = cached("insulin label", () => plate(124, 47, q => {
        bloom(q, 61, 23, 52, 19, C.paper, .96, 12);
        bloom(q, 67, 25, 47, 16, C.paper, .85, 84);
      }));
      c.drawImage(patch, x - 146, v - 24, 124, 47);
      say(c, tr("胰岛素", "Insulin"), x - 43, v, { ...label, align: "right", color: blue });
    });
  });
}

const liver = () => cached("liver", () => plate(302, 176, c => {
  const shape = new Path2D("M14 77C26 21 118-4 182 16Q217 30 278 34C308 38 275 71 255 84Q220 111 161 110Q83 119 42 156C17 180-1 119 14 77Z");
  const claret = mix(C.selfish, C.machine, .27);
  fill(c, shape, claret);
  c.save(); c.clip(shape);
  bloom(c, 92, 25, 70, 45, C.paper, .37, 72);
  bloom(c, 119, 143, 144, 51, C.ink, .65, 92);
  bloom(c, 260, 58, 67, 51, C.selfish, .72, 46);
  grain(c, shape, .98);
  c.restore(); line(c, shape, C.ink, 1.65);
  line(c, "M187 18Q174 37 188 64T177 109", mix(claret, C.ink, .34), 6);
  line(c, "M187 18Q178 37 191 64T177 109", mix(claret, C.card, .45), 3.2);
  line(c, "M32 63Q81 6 171 20M98 35Q133 24 159 29M197 24Q245 37 274 37", wash(C.paper, .6), 1.2);
}));

function release(c: Pen, t: number, p: Plan) {
  const u = ease(t, p.other, p.give - p.other);
  faded(c, ease(t, p.other + .17, .61), () => {
    c.drawImage(liver(), 45, 312, 260, 151);
    say(c, tr("肝脏", "Liver"), 190, 447, { ...label, size: 27 });
    line(c, "M255 360L473 337M254 384L375 488", wash(blue, .59), 1.4);
    line(c, oval(242, 371, 17), C.card, 2.1);
    animalCell(c, 930, 481, 311, { t, shape: "liver", cut: .5 });
    animalCell(c, 550, 519, 470, { t, shape: "liver", cut: 0 });
    nucleus(c, 448, 488, 121, { t });
    receptor(c, 446, 334, t, u);
    // Keep a visible reserve in the organ as we follow one liver cell.
    for (let i = 0; i < 12; i++) {
      const x = 90 + i % 4 * 24, y = 361 + Math.floor(i / 4) * 21 - i % 4 * 5;
      const drop = ease(t, p.other + .19 + .044 * i, .57);
      glucose(c, x, y - 77 * (1 - drop), 23, { t, alpha: drop });
    }
    // A few terminal units detach from a branched store, leaving most behind.
    const store = [[0, 0], [0, 30], [0, 60], [0, 90], [-28, 18], [-56, 2], [28, 46], [56, 32], [28, 76]];
    for (const [j, [dx, dy]] of store.entries()) {
      const v = (t - p.give - j * .087) / 1.07;
      const lift = j === 0 || j === 5 || j === 7 ? ease(v, 0, 1) : 0;
      const x = 607 + dx + (5 + 33 * v) * lift, y = 373 + dy - lift * (155 + dy - dx * .075);
      glucose(c, x, y, 33 + lift * 3, { t });
    }
  });
  signal(c, 482 - 36 * u + 44 * sin(PI * u), 115 + 176 * u, 43);
}

export function feedback(c: Pen, t: number, p: Plan, close: number, wide: number) {
  faded(c, wide, () => sensing(c, t, p, close));
  const clear = 1 - ease(t, p.other + .12, .6);
  faded(c, clear * ease(t, p.muscle, .52), () => muscle(c, t, p));
  faded(c, 1 - ease(t, p.low + .12, .63), () => message(c, t, p, close));
  faded(c, ease(t, p.other, .44), () => release(c, t, p));
}
