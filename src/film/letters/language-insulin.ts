// Two chains, first separate and then linked. The same pair appears on the vial.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { bacterium } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { chain, dna } from "../molecules";

type Point = [number, number];

// A flat diagram of human insulin. The bridges join A6–A11, A7–B7 and A20–B19.
const a: Point[] = [
  [-225,-45], [-203,-42], [-184,-31], [-162,-29], [-143,-40], [-121,-43], [-104,-29],
  [-82,-26], [-61,-33], [-62,-56], [-83,-64], [-88,-86], [-79,-106], [-58,-114],
  [-37,-106], [-24,-88], [-15,-66], [1,-49], [22,-39], [45,-36], [66,-43],
];
const b: Point[] = [
  [-225,19], [-207,33], [-186,40], [-163,43], [-141,38], [-123,25], [-104,20],
  [-84,30], [-70,49], [-77,71], [-68,92], [-49,104], [-26,103], [-7,91], [-4,68],
  [-12,46], [0,27], [22,21], [45,16], [68,17], [88,28], [102,46], [109,68],
  [128,81], [151,82], [171,70], [182,50], [197,33], [220,31], [240,41],
];

function chains(c: Pen, grow: number, join: number, bridge: number) {
  const gap = 53 * (1 - join);
  for (const [p, q] of [[a[5], a[10]], [a[6], b[6]], [a[19], b[18]]]) {
    const d = `M${p}L${q}`;
    drawn(c, d, 54, bridge, C.ink, 9);
    drawn(c, d, 54, bridge, C.energy, 5);
  }
  function strand(points: Point[], seq: string, shift: number) {
    // Each chain grows from its first bead, just inside the cell wall.
    const length = grow * (seq.length - 1);
    const slide = ease(grow, 0, .36);
    const path = points.slice(0, Math.ceil(length) + 1).map(([x, y], i): Point => {
      const [u, v] = points[Math.min(i, Math.floor(length))];
      return [lerp(u, x, length % 1) - 93 * (1 - slide),
        lerp(v, y, length % 1) + shift - (points[0][1] + shift) * (1 - slide)];
    });
    chain(c, path, 10.7, { seq, alpha: ease(grow, 0, .16) });
  }
  strand(a, "GIVEQCCTSICSLYQLENYCN", -gap);
  strand(b, "FVNQHLCGSHLVEALYLVCGERGFFYTPKT", gap);
}

function culture(c: Pen, t: number, m: Moments, make: number, join: number) {
  const year = m("insulin", "一九七八年", "In nineteen");
  const recipe = m("insulin", "人的胰岛素", "the recipe");
  const give = m("insulin", "交给了", "gave bacteria");
  const take = ease(t, Math.max(give, recipe + .56), .91);
  const read = ease(t, make - .58, 1.55);
  const x = lerp(480, 217, read), y = lerp(328, 258, read) + 3 * Math.sin(t);
  const angle = lerp(-.15, -.43, read);
  const seen = ease(t, recipe, .46);
  const close = ease(t, join - .55, 1.5);
  const u = clamp((t - make - .2) / 1.2);
  const grow = u * u * (3 - 2 * u), joined = ease(t, join, .62);
  const bridges = ease(t, join + .41, .4);
  c.drawImage(ground("water"), 0, 0, W, H);
  camera(c, lerp(480, 628, close), lerp(270, 263, close), 1 + .53 * close, () => {
    faded(c, 1 - .6 * read, () => {
      for (const [x, y, tilt, size] of [[-85,172,.57,388], [954,6,-.81,334], [190,540,-.64,245], [832,506,.31,306]]) {
        bacterium(c, x + 14 * Math.sin(t * .47 + x), y + 9 * Math.sin(t * .6 + y), size,
          { angle: tilt + .05 * Math.cos(t + x), cut: .34, alpha: .23, t });
      }
    });
    bacterium(c, x, y, lerp(620, 370, read), { t, angle, cut: 1 - .86 * take, alpha: 1 - .75 * close });
    faded(c, seen, () => {
      c.translate(x, lerp(123, y, take));
      c.rotate(angle * take);
      const length = lerp(304, 226, take) * (1 - .23 * read);
      dna(c, u => [(u - .5) * length, 6 * Math.sin(6.28 * u + t * .73)], {
        seq: "GCTAGGTACTGACGAG", twist: 1, t, strands: [C.membrane, C.membrane],
      });
    });
    c.translate(651, 253 + Math.sin(t * 1.7) * 2.4);
    chains(c, grow, joined, bridges);
  });
  say(c, tr("1978 年", "1978"), 65, 70, { align: "left", size: 39, serif: true, weight: 600, alpha: ease(t, year, .55) * (1 - ease(close, 0, .6)) });
  say(c, tr("人的胰岛素的做法", "The recipe for human insulin"), 480, 54,
    { size: 23, weight: 600, alpha: seen * (1 - ease(t, make + .24, .48)) });
  say(c, tr("胰岛素", "Insulin"), 509, 455, { size: 35, weight: 650, halo: false, alpha: bridges });
}

const steel = mix(C.machine, C.water, .45), rim = mix(C.machine, C.ink, .42);
const glass = mix(C.membrane, C.paper, .77);
const ellipse = (x: number, y: number, w: number, h = w) => {
  const p = new Path2D();
  p.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  return p;
};

function metal(c: Pen, d: string, x: number, w: number, base = steel) {
  const p = new Path2D(d);
  fill(c, p, base);
  c.save();
  c.clip(p);
  for (const [at, width, ink, strength] of [
    [.05,.12,C.ink,.37], [.29,.23,C.paper,.81], [.61,.15,C.water,.31],
    [.81,.16,C.ink,.45], [.99,.062,C.paper,.56],
  ] as const) {
    bloom(c, x + at * w, 244, w * width, 412, ink, strength, Math.round(at * 100));
  }
  const cuts = new Path2D();
  for (let i = 0; i < 12; i++) {
    const at = x + (i < 6 ? 1 + i * 3.5 : w - (i - 5) * 4.5);
    cuts.moveTo(at, 0);
    cuts.lineTo(at, 520);
  }
  hatch(c, p, cuts, wash(rim, .36));
  grain(c, p, .51);
  c.restore();
  line(c, p, rim, 2);
}

function pipe(c: Pen, d: string, w: number) {
  line(c, d, rim, w + 3);
  line(c, d, steel, w);
  c.save();
  c.translate(-w * .18, -w * .18);
  line(c, d, wash(C.paper, .79), w * .22);
  c.restore();
}

function factory(c: Pen) {
  c.drawImage(ground(), 0, 0, W, H);
  bloom(c, 30, 125, 553, 492, C.membrane, .15, 141);
  bloom(c, 937, 302, 317, 330, steel, .34, 77);
  // Another vessel in the distance, and long runs of pipe.
  faded(c, .27, () => {
    for (const x of [8, 900]) {
      pipe(c, `M${x} -60V95`, 32);
      metal(c, `M${x - 81} 458V129a81 51 0 0 1 162 0v329Z`, x - 81, 162);
    }
    for (const y of [48, 87, 372]) pipe(c, `M-20 ${y}h1020`, 19);
  });
  fill(c, "M0 415L960 409V540H0Z", mix(steel, C.paper, .57));
  bloom(c, 473, 466, 643, 41, C.machine, .29, 92);
  line(c, "M0 415L960 409", rim, 1.9);
  for (const x of [187, 375]) {
    metal(c, `M${x} 367h34v111h-34Z`, x, 34);
    pipe(c, `M${x - 6} 478h46`, 8);
  }
  pipe(c, "M-45 79H150Q192 79 192 126V145M-25 195H58Q83 195 83 219V370H181", 21);
  pipe(c, "M301 115V44M414 163V88Q414 56 449 56H476V-50", 22);
  for (const [x, y] of [[88,79], [16,195], [126,370]]) {
    pipe(c, `M${x - 3} ${y - 15}v30M${x + 3} ${y - 15}v30`, 4);
  }
  pipe(c, "M461 27H491M461 33H491", 4);
  metal(c, "M250 74V18Q300 2 350 18V74Z", 250, 100);
  for (let x = 258; x < 348; x += 9) line(c, `M${x} 26v42`, rim, 2.1);
  pipe(c, "M242 76H358M249 20H351M276 104H324", 9);
  metal(c, "M134 361V161C134 79 466 79 466 161V361C466 469 134 469 134 361Z", 134, 332);
  for (const y of [153, 359]) {
    metal(c, `M127 ${y}q173 27 346 0v17q-173 27-346 0Z`, 127, 346);
    for (let i = 0; i < 15; i++) {
      const u = i / 14;
      const x = 138 + u * 324, height = y + 10 + 49 * u * (1 - u);
      dot(c, x, height, 3.4, rim);
      dot(c, x - .5, height - .6, 1.8, steel);
    }
  }
  for (const [radius, ink] of [[107, rim], [104, steel], [90, rim], [85, C.water]] as const)
    dot(c, 300, 274, radius, ink);
  for (let i = 0; i < 16; i++) {
    const theta = Math.PI * i / 8;
    const x = 300 + 97 * Math.cos(theta), y = 274 + 97 * Math.sin(theta);
    dot(c, x, y, 4.7, rim);
    dot(c, x - .6, y - .6, 3, C.paper);
  }
  // A pressure gauge and a sight tube.
  pipe(c, "M521 194V230H466", 12);
  for (const [radius, ink] of [[39, rim], [34, steel], [31, C.paper]] as const) dot(c, 521, 171, radius, ink);
  for (let i = 0; i <= 12; i++) {
    const u = 2.5 + i * .37;
    line(c, `M${521 + 22 * Math.cos(u)} ${171 + 22 * Math.sin(u)}l${5 * Math.cos(u)} ${5 * Math.sin(u)}`, rim, 1.6);
  }
  line(c, "M516 178L534 152", C.selfish, 2.3);
  dot(c, 521, 171, 3.4, C.ink);
  pipe(c, "M143 214H176V339H144", 11);
  line(c, "M176 222V333", C.paper, 9);
  line(c, "M176 261V334", C.energy, 8);
  pipe(c, "M169 221H183M169 332H183", 6);
}

function broth(c: Pen, t: number) {
  c.save();
  c.clip(ellipse(300, 274, 85));
  fill(c, ellipse(300, 274, 86), mix(C.energy, C.paper, .76));
  bloom(c, 326, 348, 132, 72, C.energy, .39, 17);
  bloom(c, 367, 268, 82, 140, C.machine, .26, 35);
  const random = brushRandom(45);
  for (let i = 0; i < 30; i++) {
    const u = random(), v = random(), x = 192 + u * 220, y = 185 + (v * 204 - t * 21 % 204 + 204) % 204;
    const r = 2 + random() * 4;
    const bubble = ellipse(x + 4 * Math.cos(i + t), y, r);
    line(c, bubble, C.paper, 2);
    line(c, bubble, wash(C.machine, .43), .83);
  }
  for (let i = 0; i < 12; i++) {
    const x = 223 + random() * 150, y = 198 + random() * 148;
    bacterium(c, x, y + 8 * Math.sin(t + x), 34, { angle: 5 * random() + .12 * t, alpha: .33, cut: 0 });
  }
  for (const [x, y, angle] of [[252,231,.6], [313,212,-.32], [362,247,1.4], [292,270,-.57],
    [236,282,1.2], [267,326,.54], [341,305,-.17], [329,351,-.92]]) {
    bacterium(c, x + 6 * Math.sin(t + x), y + 5 * Math.cos(t + y), 50, { angle: angle + .19 * Math.sin(t), t });
  }
  line(c, "M225 251Q240 212 285 200", wash(C.paper, .71), 7);
  c.restore();
}

function vial(c: Pen) {
  const body = new Path2D("M644 170V209C644 233 592 225 592 274V448Q592 478 615 481Q700 495 785 481Q808 477 808 448V274C808 225 756 233 756 209V170Z");
  fill(c, body, mix(glass, C.paper, .69));
  c.save();
  c.clip(body);
  fill(c, "M590 273Q700 261 810 273V491H590Z", glass);
  bloom(c, 790, 366, 44, 163, C.membrane, .43, 86);
  bloom(c, 649, 421, 45, 98, C.card, .8, 11);
  line(c, body, wash(C.membrane, .32), 16);
  line(c, "M601 452Q602 465 618 466Q711 480 781 466Q798 463 800 453", rim, 3);
  line(c, ellipse(700, 273, 110, 8), C.membrane, 1.4);
  for (const x of [610, 626, 775]) line(c, `M${x} 444V273q0 -22 34 -34`, wash(C.card, .9), x === 610 ? 10 : 3);
  grain(c, body, .38);
  c.restore();
  line(c, body, rim, 2.5);
  metal(c, "M630 149Q700 142 770 149V194Q700 204 630 194Z", 630, 140);
  metal(c, "M622 126Q700 116 778 126V149Q700 159 622 149Z", 622, 156, mix(C.membrane, C.ok, .37));
  fill(c, ellipse(700, 126, 78, 7), mix(C.membrane, C.water, .51));
  line(c, ellipse(700, 126, 78, 7), rim, 2);
  const band = new Path2D("M592 290Q700 308 808 290V429Q700 446 592 429Z");
  fill(c, band, C.paper);
  line(c, band, rim, 1.4);
  c.save();
  c.clip(band);
  line(c, "M593 299Q700 317 807 299M593 419Q700 436 807 419", C.membrane, 12);
  bloom(c, 805, 374, 32, 94, C.machine, .28, 51);
  bloom(c, 595, 369, 19, 88, C.machine, .17, 86);
  c.restore();
  grain(c, band, .22);
  say(c, tr("胰岛素", "Insulin"), 700, 351, { size: 39, weight: 700, halo: false });
  c.translate(700, 395);
  c.scale(.176, .176);
  chains(c, 1, 1, 1);
}

export function insulin(c: Pen, t: number, m: Moments) {
  // Give both the separate strands and the three bridges time to register.
  const make = m("insulin", "细菌真的", "and the bacteria");
  const join = Math.max(make + 1.4 + 1.5, m("insulin", "人再把", "ready to be joined"));
  const modern = Math.max(join + .95 + 1.5, m("insulin", "今天", "Most of the insulin"));
  const label = m("insulin", "用的胰岛素", "the insulin people");
  const reveal = ease(t, modern, .76);
  if (reveal < 1) culture(c, t, m, make, join);
  faded(c, reveal, () => {
    c.drawImage(cached("factory", () => plate(W, H, factory)), 0, 0, W, H);
    broth(c, t);
    const show = ease(t, Math.max(label, modern + .51), .82);
    faded(c, show, () => c.drawImage(cached("vial", () => plate(240, 390, p => {
      p.translate(-580, -110);
      vial(p);
    })), 580, 110 + 16 * (1 - show), 240, 390));
  });
}
