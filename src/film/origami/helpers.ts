// The exposed patch, a chamber for one chain, and a chain that works
// without ever settling. Everything is seen from inside the crowded cell.
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, W, H, cached, clamp, during, ease, faded, ground, lerp, mix, ring, wash } from "../kit";
import { crowd } from "../membrane";
import { TURN, keyline, part } from "../membrane-art";
import { chain, machine, protein } from "../molecules";
import { lobe } from "../molecules-art";
import { inWater } from "./manyways";
import { contact, depths } from "./water-art";
import type { Point } from "./water-fold";

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("helpers", zh, en);
  const big = at("有些大个子", "Some big ones");
  const touch = at("很容易", "and they could");
  const help = at("细胞里", "Cells have");
  const each = at("一条一条", "one by one");
  const peace = at("让它们", "so each can");
  const loose = at("还有一些", "And then there");
  return {
    big, touch, help, each, peace, loose,
    oily: at("油珠还露在外面", "with their oily beads"),
    work: at("正干着活", "stay floppy"),
    free: at("从来没有", "and never have"),
  };
}
type Plan = ReturnType<typeof plan>;

const neighbours = crowd(102, 34, { x0: -72, x1: 1032, y0: -60, y1: 600 });

function inside(c: Pen, t: number) {
  c.drawImage(ground("water"), 0, 0, W, H);
  depths(c, t, 0);
  neighbours(t * .33).forEach(([x, y], i) => {
    const edge = clamp(Math.hypot((x - 480) / 470, (y - 250) / 265) - .41);
    const size = 64 + 43 * (i % 4);
    faded(c, .065 + .45 * edge * edge, () => {
      c.translate(x, y);
      c.rotate(i * 4.3 + .12 * Math.cos(i + t * .41));
      if (i % 3 === 1) protein(c, 0, 0, size, { t });
      else machine(c, 0, 0, size, { t, shape: i % 3 ? "double" : "round" });
    });
  });
}

// A partly folded chain. Three oil beads on its right edge are still
// exposed. The last loop turns about the bead just above them.
const core: Point[] = [
  [-5.8,-1.8], [-5.1,-1], [-4.2,-1.35], [-4,-.33], [-4.7,.4],
  [-5.25,1.3], [-4.6,2.15], [-3.6,2.63], [-2.56,2.4], [-2.3,1.4],
  [-3.24,1.07], [-3.04,.04], [-3.03,-1], [-3.53,-1.93], [-2.68,-2.57],
  [-1.65,-2.34], [-1.04,-1.53], [-1.97,-1], [-1.97,.08], [-1.31,.92],
  [-1.29,1.98], [-.24,2.06], [-.05,1.04], [0,0], [-.04,-1.04], [.04,-2.07],
];
// Angles of successive bonds from the hinge, loose then tucked in.
const loop = [[-2.2, .17], [-2.02, 1.34], [-2.74, 1.66], [-3.14, 1.53], [-3.33, 2.03]];
const seq = "SQTNHPKNQGHPNTGSQHPGNQ" + "AVL" + "SNQKPS";

function client(c: Pen, t: number, size: number, fold: number, mark = 0, neighbour = false) {
  let [u, v] = core[core.length - 1];
  const tip = loop.map(([loose, tucked], i): Point => {
    // The tip lags the hinge, curling the arm as it travels. A straight
    // swing would hit the lid and the far wall of the chamber.
    const curl = (1.42 - .81 * i) * Math.sin(Math.PI * fold);
    const a = lerp(loose + .28 * Math.sin(2.4 * t - .85 * i), tucked, fold) + curl;
    u += Math.cos(a) * 1.05;
    v += Math.sin(a) * 1.05;
    return [u, v];
  });
  const pts = [...core, ...tip].map(([x, y], i): Point => {
    if (i >= 4) return [x * size, y * size];
    const [px, py] = core[4];
    const angle = (1 - fold) * (.13 * Math.sin(t * 1.75) - (neighbour ? .77 : .08));
    return [size * (px + (x - px) * Math.cos(angle) - (y - py) * Math.sin(angle)),
      size * (py + (x - px) * Math.sin(angle) + (y - py) * Math.cos(angle))];
  });
  chain(c, pts, size * .54, { seq: neighbour ? "QHGSQPNDKGHPNSHTQRGTNS" + "IVF" + "SPTNHS" : seq });
  faded(c, mark, () => ring(c, 0, 0, .84 * size, 1.92 * size, 1, mix(C.oil, C.ink, .45)));
}

function clump(c: Pen, t: number, p: Plan) {
  const enter = ease(t, p.big - 1.27, 1.73);
  const stick = ease(t, p.touch, Math.min(1.41, (p.help - p.touch) * .63));
  const recede = ease(t, p.help, 1.92);
  const mark = during(t, p.oily, p.touch + .71, .36);
  const size = 34;
  faded(c, enter * (1 - .85 * recede), () => {
    c.translate(480 - 404 * recede, 260 + 85 * recede + 5 * Math.sin(1.7 * t));
    c.scale(1 - .54 * recede, 1 - .54 * recede);
    c.rotate(.09 * Math.sin(t * 1.05) - .17 * stick - .26 * recede);
    const dx = (1 - stick) * (122 + 15 * Math.sin(1.81 * t) + 128 * (1 - enter)) + .64 * size;
    const dy = (1 - stick) * (25 + 15 * Math.cos(t * 1.63));
    faded(c, ease(stick, .89, .11), () => {
      for (const i of [-1, 0, 1]) contact(c, [-dx, i * size], [dx, i * size], .61 * size);
    });
    for (const side of [-1, 1]) {
      c.save();
      c.translate(side * dx, side * dy);
      c.rotate((side === 1 ? Math.PI : 0) + side * (1 - stick) * .28 * Math.sin(t * 1.27));
      client(c, t + side, size, 0, mark, side === 1);
      c.restore();
    }
  });
}

// One GroEL ring is viewed obliquely. Its seven subunits have broad feet
// meeting the other ring, narrow waists, and lobes round the open mouth.
const seven = Array.from({ length: 7 }, (_, i) => {
  const a = TURN * i / 7;
  return { x: Math.sin(a), z: -Math.cos(a) };
}).sort((a, b) => a.z - b.z);

function subunit(c: Pen, x: number, z: number) {
  const ink = mix(C.machine, C.membrane, .12 + .12 * z);
  c.save();
  c.translate(142 * x, 36 * z);
  c.scale(1.19 - .44 * Math.abs(x), 1);
  const side = x > 0 ? -1 : 1;
  lobe(c, "barrel", "M-57 -143Q-66 -162 -41 -165Q-25 -179 -3 -165Q32 -174 44 -151Q71 -143 49 -111Q60 -88 44 -74L53 -49Q77 -26 54 -9Q38 5 14 -1L-28 -3Q-67 6 -62 -20Q-78 -49 -51 -59Q-57 -91 -43 -108Z",
    [-73,-177,70,3], 71, ink, "M-44 -108Q-35 -90 -14 -99T23 -119M-51 -59Q-28 -39 -4 -51T47 -79M-28 -3Q-15 -19 -24 -31", side);
  lobe(c, "apical", "M-52 -128Q-68 -156 -38 -161Q-20 -178 0 -157Q35 -145 27 -125Q10 -99 -10 -111Q-39 -102 -52 -128Z",
    [-66,-173,32,-101], 64, mix(ink, C.paper, .18), "M-43 -154Q-13 -148 -15 -121M-16 -146L6 -139", side);
  lobe(c, "belt", "M-49 -43Q-44 -67 -18 -63L24 -74Q49 -77 55 -55Q74 -34 48 -19L11 -9Q-12 3 -25 -17Q-59 -13 -49 -43Z",
    [-54,-79,65,0], 35, ink, "M-33 -24Q-18 -42 1 -38T36 -61M19 -22Q5 -32 6 -38", side);
  c.restore();
}

function tier(c: Pen, top: boolean, front: boolean) {
  const tile = cached(`tier-${top}-${front}`, () => plate(450, 278, b => {
    b.translate(225, top ? 228 : 50);
    if (!top) b.scale(1, -1);
    if (!front) {
      const wall = new Path2D("M-139 -151Q-10 -211 139 -151L144 -21Q25 23 -148 -18Z");
      part(b, w => w, wall, [-145,-202,145,7], mix(C.machine, C.ink, .37), 85);
    }
    for (const { x, z } of seven) {
      if ((z > .7) === front) subunit(b, x, top ? z : -z);
    }
  }));
  c.drawImage(tile, -225, top ? -228 : -50, 450, 278);
  if (top && !front) {
    const mouth = new Path2D();
    mouth.ellipse(0, -157, 88, 22, 0, 0, TURN);
    fill(c, mouth, mix(C.machine, C.ink, .55));
    line(c, mouth, keyline, 2);
    line(c, "M-82 -151Q-58 -181 22 -174Q72 -171 85 -153", wash(C.machine, .72), 6);
  }
}

function chamber(c: Pen, amount: number) {
  const tile = cached("chamber", () => plate(240, 220, b => {
    b.translate(120, 198);
    const inside = new Path2D("M-88 -172Q-11 -212 86 -173C80 -144 105 -119 98 -84Q110 -33 73 -13Q3 11 -71 -14Q-108 -29 -96 -91Q-99 -113 -88 -172Z");
    fill(b, inside, mix(C.water, C.machine, .19));
    b.save();
    b.clip(inside);
    bloom(b, -65, -152, 112, 92, C.machine, .28, 44);
    bloom(b, -2, -71, 88, 65, C.paper, .75, 271);
    grain(b, inside, .47);
    line(b, inside, wash(C.machine, .57), 16);
    line(b, inside, keyline, 4.6);
    b.restore();
  }));
  faded(c, amount, () => c.drawImage(tile, -120, -198, 240, 220));
}

// The smaller GroES cap lifts as one piece. Its seven skirts overlap the lip.
function lid(c: Pen, lift: number) {
  const tile = cached("cap", () => plate(320, 152, b => {
    b.translate(160, 96);
    const ink = mix(C.machine, C.membrane, .62);
    for (const { x, z } of seven) {
      b.save();
      b.translate(91 * x, 26 * z);
      b.rotate(.54 * -x);
      b.scale(1 - .31 * Math.abs(x), 1);
      const shape = new Path2D("M-51 -3Q-62 -22 -44 -37Q-31 -58 -10 -49Q17 -62 38 -39Q59 -24 51 4Q36 22 9 11Q-33 24 -51 -3Z");
      part(b, w => w, shape, [-60,-59,58,18], ink, 61);
      line(b, "M-30 -38Q-4 -41 0 -9M14 -43Q43 -27 32 -3", wash(keyline, .74), 1.6);
      b.restore();
    }
    const dome = new Path2D("M-80 -30Q-75 -64 -46 -70Q-32 -92 -3 -82Q26 -91 44 -71Q68 -66 77 -37Q58 -14 31 -11Q10 0 -5 -5Q-37 3 -48 -18Q-68 -15 -80 -30Z");
    part(b, w => w, dome, [-80,-91,77,2], ink, 37);
    line(b, "M-47 -18Q-51 -46 -25 -58Q-3 -68 22 -56Q47 -49 43 -18M-6 -6Q-19 -29 -7 -52", wash(keyline, .75), 1.9);
  }));
  c.save();
  c.translate(-256 * lift, -201 - 48 * Math.sin(Math.PI * lift) + 14 * lift);
  c.rotate(-.41 * lift);
  c.drawImage(tile, -160, -96, 320, 152);
  c.restore();
}

function helper(c: Pen, t: number, p: Plan) {
  const arrive = ease(t, p.help, 1.53);
  const enter = ease(t, p.each - .98, 1.33);
  const cut = ease(t, p.each - .61, .81);
  // Keep the finishes in order even where the words run together.
  const sealed = Math.max(p.each + .73, p.peace - .25);
  const shut = ease(t, p.each, sealed - p.each);
  const close = ease(t, p.each - .45, 1.65);
  const opening = Math.max(sealed + 1.09, p.loose - 1.29);
  const u = clamp((t - sealed) / Math.min(1.17, opening - sealed));
  const fold = u * u * (3 - 2 * u);
  const lift = ease(t, opening, .85);
  const out = ease(t, opening + .49, 1.18);
  const leave = ease(t, opening + 1.57, .79);
  const drift = ease(t, opening + 1.17, 1.13);
  const y = 317 + 225 * (1 - arrive) + 90 * close;
  const zoom = 1 + .4 * close;
  faded(c, arrive * (1 - leave), () => {
    c.translate(480, y + 320 * out);
    c.scale(zoom, zoom);
    tier(c, false, false);
    tier(c, false, true);
    tier(c, true, false);
    chamber(c, cut);
    c.save();
    c.translate(14 + (1 - enter) * 21 + 14 * ease(fold, .81, .19) + 10 * out + 150 * drift,
      lerp(-229, -67, enter) - (395 * out + 196 * drift) / zoom);
    c.rotate(-.22 * (1 - enter) + .25 * out);
    client(c, t, 15.1 + 10 * ease(out, .31, .69), fold);
    c.restore();
    faded(c, 1 - cut, () => tier(c, true, true));
    lid(c, 1 - shut + lift);
  });
}

const mobile = "STGHNQKPSTKQTNGAISLHQSTKQHPTNSGEQ";

// Walk outwards from the point of contact. Rotate each short link, so
// the middle can embrace a partner while both ends keep wriggling.
function floppy(c: Pen, t: number, p: Plan) {
  const come = ease(t, p.loose + .27, .87);
  const reach = Math.max(p.loose + 1.74, Math.min(p.work + .27, p.free - 1.52));
  const partner = ease(t, reach - 1.12, 1.12) * (1 - ease(t, Math.max(p.free, reach + 1.52), 1.28));
  const bound = 1 - (1 - partner) ** 2;
  const cy = lerp(262, 370, bound);
  const x = 480 + 17 * Math.sin(t * 1.8);
  const points: Point[] = [[x, cy + 23 * Math.sin(t * 1.71) * (1 - bound)]];
  for (const side of [-1, 1]) {
    let [u, v] = points[side === 1 ? points.length - 1 : 0];
    for (let i = 1; i <= 16; i++) {
      const free = 1.42 * Math.sin(.48 * i + side * t * 1.65) + .34 * Math.sin(t * 2.39 - .73 * side * i);
      const held = lerp((i - .5) * .19, .93 * Math.sin(t * 2.76 + i * .73 + side), ease(i, 9, 3));
      const a = lerp(free, held, bound);
      u += side * 29 * Math.cos(a);
      v -= 29 * Math.sin(a);
      if (side === -1) points.unshift([u, v]);
      else points.push([u, v]);
    }
  }
  faded(c, come, () => {
    machine(c, x + 65 * (1 - partner), 255 - 338 * (1 - partner), 272,
      { shape: "round", t, alpha: partner });
    chain(c, points, 15.1, { seq: mobile });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const busy = ease(t, p.big - 1.27, 1.73);
  if (busy < 1) inWater(c, t);
  faded(c, busy, () => inside(c, t));
  faded(c, ease(t, m.end("helpers") - 1.68, 1.56), () => c.drawImage(ground("water"), 0, 0, W, H));
  faded(c, 1 - ease(t, p.loose - .05, .78), () => clump(c, t, p));
  helper(c, t, p);
  floppy(c, t, p);
}
