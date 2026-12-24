import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { beam, photon } from "../battery/light-art";
import { capillary, chloroplast, mitochondrion, nucleus, redBloodCell } from "../cells";
import { edge, oval, pale, rim, surface } from "../cells-art";
import { C, H, W, cached, ease, faded, ground, lerp, mix, wash } from "../kit";

const { cos, sin, PI } = Math;
const wine = mix(C.selfish, C.ink, .44);
const indigo = mix(C.machine, C.membrane, .68);
const frame = new Path2D("M0 0H960V540H0Z");

function vessel() {
  return cached("vessel", () => plate(W, H, c => {
    c.drawImage(ground("night"), 0, 0, W, H);
    capillary(c, u => [1140 * u - 90, 277 + 44 * cos(3 * u)], 455);
    fill(c, frame, wash(wine, .86));
    const random = brushRandom(230);
    for (let i = 0; i < 24; i++) {
      const x = i % 2 ? 960 * random() : 500 + 440 * cos(i);
      bloom(c, x, 530 * random(), 130 + 180 * random(), 60 + 70 * random(),
        i % 5 ? C.ink : C.selfish, .19, 44 + i);
    }
    grain(c, frame, .46);
  }));
}

// The camera drifts with one cell. Discs on the two banks move past at
// different speeds, a few seen almost edge on.
export function blood(c: Pen, t: number) {
  c.drawImage(vessel(), 0, 0, W, H);
  const bank = [[27, 165, 298, .43], [166, 403, 219, -.62], [778, 330, 293, .86],
    [581, 86, 180, .11], [902, 118, 202, -.45], [-98, 473, 374, -.19], [959, 502, 349, .34]];
  bank.forEach(([x,y,w,a], i) => {
    const near = i >= 5;
    redBloodCell(c, x + (near ? -4 : 4) * t + 12 * sin(i + t * .29), y + 12 * cos(i + t * .45), w,
      { t, angle: a + .19 * cos(t * .27 + i), squeeze: .34 + .18 * sin(i + .35 * t), alpha: near ? .94 : .55 });
  });
  const random = brushRandom(58);
  for (let i = 0; i < 160; i++) {
    const x = (random() * 1100 + 12 * t) % 1100 - 70;
    dot(c, x, H * random() + 7 * cos(i + t), .51 + random() ** 3 * 2.4, wash(C.paper, .28));
  }
}

export function lamp(c: Pen, x: number, y: number, r: number, dark: number) {
  const shadow = mix(C.ink, wine, .37);
  const cone = c.createRadialGradient(x, y, 0, x, y, 1.55 * r);
  cone.addColorStop(0, wash(C.paper, .03));
  cone.addColorStop(.57, wash(C.paper, .04));
  cone.addColorStop(.64, wash(C.paper, .13));
  cone.addColorStop(.68, wash(shadow, .46 * dark));
  cone.addColorStop(1, wash(shadow, .87 * dark));
  c.fillStyle = cone;
  c.fill(frame);
}

// In the plane of entry, the left rim of the disc is at (0, 0). The
// membrane follows the parasite's nose, then pinches shut at its tail.
export function invasion(c: Pen, t: number, depth: number, shut: number, relax: number) {
  const mouth = 59 * (1 - shut), neck = (Math.min(9, depth * .4) + 17 * shut) * (1 - relax);
  const cup = new Path2D("M36 -106");
  const shoulder = 9 * (1 - relax), height = mouth + 39 * relax;
  cup.bezierCurveTo(18, -82, shoulder, -height, neck, -mouth);
  if (shut < 1) {
    const centre = Math.max(neck, depth - 68);
    const bend = (depth - centre) * .55;
    cup.bezierCurveTo(neck, -mouth - 33 * shut, centre - bend * shut, -59, centre, -59);
    cup.bezierCurveTo(centre + bend, -59, depth, -33, depth, 0);
    cup.bezierCurveTo(depth, 33, centre + bend, 59, centre, 59);
    cup.bezierCurveTo(centre - bend * shut, 59, neck, mouth + 33 * shut, neck, mouth);
  }
  cup.bezierCurveTo(shoulder, height, 18, 82, 36, 106);
  const mask = new Path2D(cup);
  mask.lineTo(36, 300); mask.lineTo(600, 300);
  mask.lineTo(600, -300); mask.lineTo(36, -300);
  c.save();
  c.clip(mask);
  redBloodCell(c, 268, 0, 536, { t });
  c.restore();
  const stretch = ease(depth, 0, 13) * (1 - relax);
  line(c, cup, edge(C.selfish), 2 + 6 * stretch);
  line(c, cup, wash(pale(C.selfish, .61), stretch), 3);
}

// Just past the rim of the vacuole, still in the blue cytoplasm.
export function interior(c: Pen, t: number, past: number) {
  c.drawImage(ground("water"), 0, 0, W, H);
  faded(c, 1 - past, () => {
    c.drawImage(cached("cytoplasm", () => plate(W, H, p => {
      bloom(p, 507, 499, 691, 182, indigo, .18, 58);
      bloom(p, 81, 90, 288, 201, indigo, .27, 49);
      bloom(p, 859, 18, 253, 106, C.machine, .19, 96);
      const v = oval(-456, 231, 503, 630, -.13);
      fill(p, v, pale(C.selfish, .83));
      line(p, v, wash(C.card, .73), 21);
      line(p, v, edge(indigo), 3.2);
      const random = brushRandom(7);
      for (let i = 0; i < 630; i++) {
        const x = W * random(), y = H * random();
        const strength = Math.abs(y - 270) / 270;
        dot(p, x, y, .32 + 4.6 * random() ** 5, wash(i % 3 ? C.ink : C.card, .27 * strength));
      }
      grain(p, frame, .21);
    })), 0, 0, W, H);
    for (let i = 0; i < 48; i++) {
      const a = i * 17 + .45 * t;
      dot(c, i * 217 % W + 14 * cos(a), 265 + 201 * sin(i * 31) + 8 * sin(a), 1 + i % 3, wash(indigo, .23));
    }
  });
}

// A young blood stage. The vacuole opens off centre, leaving a thicker
// crescent of cytoplasm on one side of the ring.
export function parasite(c: Pen, t: number, ring: number) {
  const contour = new Path2D();
  for (let i = 0; i < 105; i++) {
    const a = 2 * PI * i / 105, r = 1 + .021 * sin(3 * a + .71 * t) + .018 * cos(5 * a - t * .37);
    const x = 185 * r * cos(a), y = r * sin(a) * lerp(131 - .32 * x, 152 + .06 * x, ring);
    contour.lineTo(x, y);
  }
  contour.closePath();
  surface(c, contour, 200, 175, pale(indigo, .21));
  c.save();
  c.clip(contour);
  c.drawImage(cached("parasite", () => plate(400, 350, p => {
    p.translate(200, 175);
    bloom(p, 84, 79, 168, 109, indigo, .68, 24);
    bloom(p, -136, 1, 74, 162, C.machine, .67, 22);
    bloom(p, -32, -76, 102, 75, C.water, .62, 21);
    const random = brushRandom(174);
    for (let i = 0; i < 310; i++) {
      const x = 400 * random() - 200, y = 350 * random() - 175, size = .5 + 3.6 * random() ** 3;
      fill(p, oval(x, y, size, .69 * size, -x / 78), wash(i % 4 ? C.ink : C.card, .1 + random() * .43));
    }
    const cuts = new Path2D();
    for (let i = 0; i < 21; i++) {
      const a = .31 + i * .058, rx = 184 - i * 3.7, ry = 155 - i * 3.6;
      cuts.moveTo(rx * cos(a), ry * sin(a));
      cuts.ellipse(0, 0, rx, ry, 0, a, 2.8 - i * .017);
    }
    hatch(p, oval(0, 0, 200, 175), cuts, wash(C.ink, .33));
    grain(p, oval(0, 0, 200, 175), .64);
  })), -200, -175, 400, 350);
  line(c, contour, wash(indigo, .47), 29);
  line(c, contour, wash(C.water, .51), 11);
  c.restore();
  rim(c, contour, indigo, 4);
  faded(c, ring, () => {
    c.translate(-32, 11);
    c.scale(ring, ring * (1 + .032 * sin(t)));
    const v = new Path2D("M-99 -17C-95 -81 -58 -105 -4 -101C50 -97 96 -76 99 -15C102 52 67 89 18 96C-56 106 -103 65 -99 -17Z");
    c.drawImage(cached("vacuole", () => plate(218, 218, p => {
      p.translate(109, 109);
      p.clip(v);
      fill(p, v, pale(C.selfish, .79));
      bloom(p, -27, -34, 79, 72, C.paper, .86, 3);
      bloom(p, 41, 50, 77, 49, C.selfish, .22, 7);
      bloom(p, 32, -37, 24, 35, C.card, .48, 4);
      line(p, v, wash(wine, .11), 24);
      grain(p, v, .47);
    })), -109, -109, 218, 218);
    line(c, v, wash(C.paper, .64), 10);
    line(c, v, edge(indigo), 2.4);
    const random = brushRandom(177);
    for (let i = 0; i < 18; i++) {
      const a = .45 + .61 * random() + .04 * sin(i + t), r = 54 + 31 * random();
      fill(c, oval(r * cos(a), r * sin(a), 1 + random() * 5, 1.6, i), wash(wine, .78));
    }
  });
  c.save();
  c.translate(-76 - 29 * ring, -78 * ring);
  c.rotate(-.6);
  c.scale(1.08, .83);
  const d = 94 - 19 * ring;
  nucleus(c, 0, 0, d, { t });
  fill(c, oval(0, 0, .47 * d), wash(mix(C.selfish, C.machine, .4), .6));
  c.restore();
}

// The edge of the watercolour runs into the blood. Keep the two
// relatives in separate environments on the two sides of that edge.
export function sunlight(c: Pen, t: number, k: number) {
  faded(c, k, () => {
    const tide = new Path2D("M-1 -1");
    for (let y = -5; y < 550; y += 3)
      tide.lineTo(466 * k - .12 * (y - 260) + 9 * sin(y * .035) + 3 * sin(y * .37), y);
    tide.lineTo(0, 550);
    line(c, tide, wash(C.water, .21), 38);
    line(c, tide, wash(C.water, .39), 19);
    c.clip(tide);
    c.drawImage(ground("deep"), 0, 0, W, H);
    const random = brushRandom(324);
    for (let i = 0; i < 84; i++)
      dot(c, 520 * random(), random() * H + 11 * sin(t * .79 + i), .7 + 2 * random(), wash(C.paper, .65));
    const y = 266 + 6 * cos(t * 1.2);
    c.save();
    c.translate(232, y);
    c.rotate(-.43 + .09 * sin(t));
    const shape = oval(0, 0, 177, 153);
    surface(c, shape, 178, 155, pale(C.ok, .78));
    rim(c, shape, C.ok, 4.1);
    nucleus(c, -90, 20, 79, { t });
    mitochondrion(c, -95, -70, 55, { t, angle: -.44 });
    chloroplast(c, 31, -52, 176, { t, angle: .28 });
    chloroplast(c, 29, 67, 160, { t, angle: -.1 });
    c.restore();
    beam(c, 234, y - 49, 102, 1);
    for (const i of [-1, 0, 1]) photon(c, 233 + i * 57, y - 46, 20, (t * .76 + i * .34 + 1) % 1);
  });
}
