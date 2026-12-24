// A single blade from the long exposure. Follow the luminous veins into the type.
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, camera, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { black, light, shine } from "./tobacco-plant";

type Point = [number, number];
const sap = mix(light, C.ok, .47), hot = mix(light, C.paper, .55);
const moss = mix(C.ok, black, .56);

// u along the midrib, v out to either edge. As in the opening, the two edges
// of the leaf dip in and out of the plane of the picture independently.
function blade(u: number, v: number): Point {
  const width = 159 * Math.sin(Math.PI * u ** .93) ** 1.04;
  const fold = 1 + .086 * v * Math.sin(u * 9) + .039 * Math.cos(43 * u + 2 * v) + .019 * Math.sin(76 * u - v);
  const across = width * fold * v;
  return [-58 + 965 * u + .25 * across, 339 - 252 * u - 54 * Math.sin(Math.PI * u) + across];
}

const edge = new Path2D();
for (let i = 0; i <= 440; i++) edge.lineTo(...blade(1 - Math.abs(i / 220 - 1), i < 220 ? 1 : -1));
edge.closePath();

function branch(i: number, side: number, f: number) {
  const base = .015 + .091 * i + .019 * side;
  return blade(base + f * Math.min(.985 - base, .147 + base * .079), side * Math.sin(1.39 * f));
}

const longExposure = () => cached("leaf", () => plate(W, H, c => {
  c.drawImage(ground("night"), 0, 0, W, H);
  fill(c, "M0 0H960V540H0Z", wash(black, .92));
  bloom(c, 145, 164, 364, 224, moss, .51, 17);
  bloom(c, 657, 61, 390, 241, C.ok, .23, 82);
  // The other leaves, dim on the plate behind this one.
  for (const d of ["M-54 380Q27 110 293 -44Q178 -90 57 9T-54 380Z", "M-48 408Q234 190 485 352C296 318 228 468 -48 408Z",
    "M745 612Q643 217 1000 124Q1039 401 745 612Z"]) {
    fill(c, d, wash(moss, .38));
    line(c, d, wash(sap, .22), 1);
  }
  for (const [x, y, radius] of [[102,345,351], [655,106,298], [438,156,297]]) {
    shine(c, x, y, radius, sap, .18);
  }
  fill(c, edge, mix(moss, black, .51));
  c.save();
  c.clip(edge);
  bloom(c, 208, 128, 305, 132, sap, .57, 19);
  bloom(c, 398, 280, 237, 177, moss, .68, 45);
  bloom(c, 613, 141, 318, 188, sap, .58, 291);
  bloom(c, 711, 54, 172, 210, C.ok, .52, 57);

  const random = brushRandom(491);
  const mesh = new Path2D(), tiny = new Path2D();
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 10; i++) {
      const d = new Path2D();
      for (let j = 0; j <= 32; j++) d.lineTo(...branch(i, side, j / 32));
      line(c, d, wash(light, .08), 28);
      line(c, d, wash(light, .16), 12);
      line(c, d, wash(light, .25), 6);
      line(c, d, wash(hot, .83), 2.6 - .16 * i);
      if (i === 0) continue;
      // Small veins loop between the main ribs and fork again between loops.
      for (let j = 0; j < 12; j++) {
        const v = .005 + (j + random() * .47) * .082;
        const [a, b] = branch(i - 1, side, v + .1);
        const [x, y] = branch(i, side, v);
        const r = 8 * (random() - .23) * side;
        mesh.moveTo(a, b);
        mesh.bezierCurveTo(lerp(a,x,.25), lerp(b,y,.25) + r, lerp(a,x,.67), lerp(b,y,.67) - r * .82, x, y);
        for (let k = 0; k < 5; k++) {
          const u = (k + .66 + .52 * random()) / 5;
          const p = lerp(a, x, u), q = lerp(b, y, u) + Math.sin(u * Math.PI * 2) * r * .28;
          const [l, m] = branch(i - 1, side, v + .182), [n, o] = branch(i, side, v + .082);
          tiny.moveTo(p, q);
          tiny.quadraticCurveTo(p + 2 + 7 * random(), q + 3 * side, lerp(l,n,u), lerp(m,o,u));
        }
      }
    }
  }
  line(c, tiny, wash(sap, .73), .76);
  line(c, mesh, wash(light, .45), 1.03);
  grain(c, edge, .69);
  c.restore();
  line(c, edge, wash(sap, .89), 2);
  // Let each pass of the loaded brush taper to a point at the tip.
  for (const [w, alpha] of [[35,.09],[17,.19],[9,.31],[4.5,.62],[2.1,.97]]) {
    const rib = new Path2D();
    for (let i = 0; i <= 200; i++) {
      const u = 1 - Math.abs(i / 100 - 1), [x, y] = blade(u, 0);
      rib.lineTo(x, y + (i < 100 ? -1 : 1) * w * (1 - u ** 2));
    }
    fill(c, rib, wash(hot, alpha));
  }
  // Leave quiet darkness for the title below.
  const shade = c.createLinearGradient(0, 261, 0, H);
  shade.addColorStop(0, wash(black, 0));
  shade.addColorStop(.42, wash(black, .72));
  shade.addColorStop(1, wash(black, .33));
  c.fillStyle = shade;
  c.fillRect(0, 261, W, H);
}));

export function leaf(c: Pen, age: number) {
  const push = ease(age, -.9, 7);
  camera(c, 480 + 19 * push, 270 - 13 * push, 1 + .103 * push, () => {
    c.drawImage(longExposure(), 0, 0, W, H);
    const rand = brushRandom(193);
    const type = Array.from({ length: 28 }, (_, i) => {
      const u = .195 + i * .026;
      const [x, y] = blade(u, 0), alpha = ease(age, .38 + 2.56 * u, .58);
      faded(c, alpha, () => shine(c, x, y, 37, black, .96));
      return { x, y, alpha, base: "ATGC"[Math.floor(rand() * 4)] };
    });
    for (const { x, y, alpha, base } of type) {
      say(c, base, x, y, { size: 26, weight: 700, color: hot, halo: false, alpha });
    }
    const [x, y] = blade(.11 + .81 * ease(age, .34, 3.38), 0);
    shine(c, x, y, 100, hot, .39 * (1 - ease(age, 3.05, .63)));
  });
}
