// Natural sizes on these plates are in drawing units. The metre in the
// anatomy plate runs from the lumbar cord (120,188) to the foot (191,450).
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, drawn, ease, faded, mix, wash } from "../kit";

export const gold = mix(C.energy, C.proton, 0.24);
const blue = mix(C.membrane, C.ink, 0.23);
const sepia = mix(C.ink, C.proton, 0.31);
const ochre = mix(C.proton, C.energy, 0.26);
const indigo = mix(C.membrane, C.machine, 0.56);

function anatomy(c: Pen) {
  const skin = mix(ochre, C.paper, 0.71);
  const person = new Path2D(
    // Nape, hairline and profile.
    "M109 69Q110 58 102 47C88 24 104 4 124 5Q148 6 149 30L148 34L154 43Q155 45 150 46L149 50Q151 52 148 53Q149 55 147 56Q148 64 142 64L132 63Q127 74 138 80" +
      // Right shoulder to fingertips.
      "C157 90 173 82 179 109Q181 141 193 166Q201 178 200 199L202 224Q213 235 211 243L213 253Q210 254 208 247Q209 259 205 264L198 270Q196 269 199 262Q195 267 194 264L197 252L194 232Q190 214 183 194Q179 184 179 174Q170 158 161 128" +
      // Waist and weight-bearing leg.
      "C162 153 143 166 154 194Q165 217 159 257L155 315Q157 326 156 337C162 369 150 384 154 426Q162 439 184 442Q198 443 196 450Q186 455 159 451Q145 453 139 450Q136 447 139 436Q137 405 129 380Q124 359 130 340C127 312 118 281 118 248" +
      // Far leg, heel lifted.
      "C110 281 104 307 96 328C93 354 80 372 71 405Q64 426 69 434Q75 440 81 442Q88 450 71 449Q59 449 53 441L46 427Q43 420 51 413Q58 386 61 356Q62 340 72 324C76 300 65 254 74 220Q74 208 84 184Q90 169 80 144L75 128Q72 151 58 176Q52 206 41 229" +
      // Left hand and arm.
      "Q46 242 40 253Q36 254 37 243Q31 248 35 259Q32 263 27 255L29 264Q22 262 20 244Q21 233 29 223C32 205 31 186 39 168Q44 160 45 151L52 110Q54 89 73 86Q103 82 109 69Z"
  );
  fill(c, person, skin);
  c.save();
  c.clip(person);
  // Plain skin: one even wash, a little deeper down the shaded side.
  bloom(c, 118, 230, 150, 300, ochre, 0.2, 74);
  bloom(c, 74, 260, 60, 250, sepia, 0.1, 101);
  grain(c, person, 0.16);
  c.restore();
  line(c, person, sepia, 1.5);
  line(c, "M180 442Q183 444 183 447M186 444Q190 445 190 448M173 445L179 448M60 424Q58 432 64 437M68 445L74 444", wash(sepia, 0.72), 0.85);
  const hair = new Path2D(
    "M107 64Q98 49 93 41C82 40 79 29 86 23Q85 14 97 17Q105 -1 129 4Q145 5 150 23L138 19Q138 32 129 38C131 31 121 31 121 39Q123 50 127 49Q120 59 107 64Z"
  );
  fill(c, hair, mix(sepia, C.ink, 0.48));
  const strands = new Path2D();
  for (let i = 0; i < 19; i++) {
    strands.moveTo(97, 28 + i * 0.55);
    strands.bezierCurveTo(101, 1 + i * 2.6, 128, 1 + i * 3.5, 147 - 2 * i, 20 + i * 2.1);
  }
  c.save();
  c.clip(hair);
  line(c, strands, wash(C.paper, 0.34), 0.65);
  grain(c, hair, 0.42);
  c.restore();
  line(c, hair, sepia);
  line(c, "M140 31Q145 30 148 33M141 35L147 36M145 51L149 51M144 44L147 45M124 39Q128 36 127 43", sepia, 1.2);
  dot(c, 145, 36, 1.5, C.ink);
  line(
    c,
    "M128 49Q134 61 143 64M107 70Q117 78 117 90M62 123Q72 119 75 128M162 128Q162 118 171 112M79 98Q96 98 106 115M99 113Q95 127 106 141M156 98Q141 103 135 118M142 120Q145 131 135 141M90 165Q103 179 116 179M76 319Q83 324 93 321M133 339Q142 334 154 340M138 430Q142 418 151 421M202 240Q207 238 208 248M25 249L27 256",
    wash(sepia, 0.68),
    1
  );
  // Transparent passages over the ribs and the vertebrae.
  const ribs = new Path2D();
  for (let i = 0; i < 8; i++) {
    const y = 95 + i * 7.5,
      w = 39 - 0.74 * (i - 3.3) ** 2;
    for (const sign of [-1, 1]) {
      ribs.moveTo(119, y);
      ribs.bezierCurveTo(119 + sign * w * 0.6, y - 10, 119 + sign * w, y + 4, 119 + sign * w, y + 17);
    }
  }
  c.save();
  c.clip(person);
  line(c, ribs, wash(sepia, 0.27), 4.7);
  line(c, ribs, wash(C.paper, 0.78), 3.6);
  c.restore();
  for (let i = 0; i < 22; i++) {
    const y = 66 + i * 6.3,
      x = 118 + 2 * Math.cos(0.3 * i),
      w = 3.1 + 0.19 * i;
    const bone = new Path2D(`M${x - w} ${y}q${w} 2 ${2 * w} 0l2 4-4 1-3 2-4-2-4-1Z`);
    fill(c, bone, mix(C.paper, C.energy, 0.17));
    line(c, bone, wash(sepia, 0.65), 0.8);
  }
  const shorts = new Path2D("M80 192Q115 202 154 192Q166 220 161 257Q143 264 117 261L116 251L113 261Q89 266 69 256Q69 221 80 192Z");
  fill(c, shorts, mix(indigo, C.paper, 0.45));
  c.save();
  c.clip(shorts);
  bloom(c, 95, 236, 35, 41, blue, 0.4, 67);
  bloom(c, 148, 245, 33, 14, C.ink, 0.23, 9);
  line(
    c,
    "M75 197Q116 210 158 197M116 204L117 251M66 249Q100 261 115 254M119 255Q144 258 165 250M79 211L70 229M109 246L92 255M125 249L149 238",
    wash(C.ink, 0.54),
    1.3
  );
  grain(c, shorts, 0.87);
  c.restore();
  line(c, shorts, mix(C.ink, indigo, 0.34));
}

const axon = new Path2D("M120 188C126 208 150 203 145 247C140 286 146 295 142 330C139 350 147 366 144 390Q142 413 147 434Q151 445 173 446L191 448");
export function figure(c: Pen, t: number, reach: number) {
  c.drawImage(
    cached("anatomy", () => plate(230, 466, anatomy)),
    0,
    0,
    230,
    466
  );
  if (!reach) return;
  for (const [ink, width] of [
    [C.paper, 9],
    [C.energy, 7],
    [blue, 4.3],
  ] as const)
    drawn(c, axon, 300, reach, ink, width);
  line(c, "M120 189L113 181L108 182M113 181L114 175M120 188L127 179L127 175M124 182L132 182M120 188L112 191L106 189", blue, 1.9);
  dot(c, 120, 188, 6, C.energy);
  dot(c, 120, 188, 4.3, blue);
  faded(c, ease(reach, 0.9, 0.1), () => {
    line(c, "M170 446L178 443L186 444M178 446L187 450M174 445L181 441", blue, 1.7);
    c.setLineDash([8, 300]);
    c.lineDashOffset = -((t * 86) % 308);
    line(c, axon, C.paper, 2.4);
  });
}

/** Enlarged cell body. Branches narrow towards their tips. */
export function soma(c: Pen) {
  c.translate(250, 240);
  const rand = brushRandom(223);
  const arbor = new Path2D();
  function twig(x: number, y: number, a: number, w: number, len: number) {
    const b = a + (rand() - 0.5) * (w > 8 ? 0.23 : 0.91);
    const u = x + len * Math.cos(b),
      v = y + len * Math.sin(b);
    const dx = Math.sin(a) * w,
      dy = -Math.cos(a) * w;
    const tx = Math.sin(b) * w * 0.3,
      ty = -Math.cos(b) * w * 0.3;
    const cx = x + len * 0.46 * Math.cos(a),
      cy = y + len * 0.46 * Math.sin(a);
    arbor.moveTo(x + dx, y + dy);
    arbor.quadraticCurveTo(cx + 0.26 * dx, cy + 0.26 * dy, u + tx, v + ty);
    arbor.lineTo(u - tx, v - ty);
    arbor.quadraticCurveTo(cx - 0.26 * dx, cy - 0.26 * dy, x - dx, y - dy);
    arbor.arc(x, y, w, a + Math.PI / 2, a + 1.5 * Math.PI);
    arbor.closePath();
    if (w < 0.52) return;
    twig(u - tx, v - ty, b + 0.16 + 0.34 * rand(), w * 0.45, len * 0.68);
    twig(u + tx, v + ty, b - 0.24 - 0.58 * rand(), w * 0.4, len * 0.71);
  }
  // Keep a clear passage for the axon at lower right.
  for (const a of [-0.14, 1.28, 1.8, 2.48, 3.1, 3.64, 4.37, 5.1, 5.65]) {
    twig(23 * Math.cos(a), 23 * Math.sin(a), a, 11, 47 + 22 * rand());
  }
  const body = new Path2D(
    "M-45 -23Q-28 -22 -17 -49Q-6 -29 18 -46Q18 -28 43 -30Q27 -16 48 -6Q26 6 48 32Q17 23 16 47Q1 27 -12 52Q-12 27 -42 34Q-25 15 -51 2Q-21 -3 -45 -23Z"
  );
  arbor.addPath(body);
  line(c, arbor, blue, 1.68);
  fill(c, arbor, mix(C.paper, indigo, 0.52));
  c.save();
  c.clip(arbor);
  bloom(c, 12, 19, 82, 70, C.membrane, 0.62, 12);
  bloom(c, -32, 13, 54, 29, blue, 0.33, 22);
  bloom(c, -7, -23, 61, 16, C.paper, 0.5, 7);
  for (let i = 0; i < 450; i++) dot(c, 150 * rand() - 75, 150 * rand() - 75, rand() * 1.8, wash(i % 4 ? blue : C.paper, 0.5));
  for (const a of [0, 2.4, 4.4]) {
    c.rotate(a);
    for (let i = 0; i < 4; i++) {
      const p = new Path2D();
      p.arc(0, 0, 24 + i * 2.8, 0.33 + 0.12 * i, 1.6 + 0.12 * i);
      line(c, p, wash(blue, 0.64), 1.1);
    }
  }
  c.restore();
  grain(c, arbor, 0.65);
  dot(c, -2, -3, 19, blue);
  dot(c, -2, -3, 17, mix(indigo, C.water, 0.49));
  dot(c, -6, 1, 7, blue);
}

export function sand(c: Pen) {
  const edge = mix(ochre, C.ink, 0.6),
    rand = brushRandom(432);
  const grainOfSand = new Path2D("M8 95L29 42Q33 32 51 29L106 11L142 24L170 68L174 104L141 145Q118 158 72 151L20 130Z");
  fill(c, grainOfSand, mix(C.paper, C.energy, 0.34));
  c.save();
  c.clip(grainOfSand);
  bloom(c, 40, 60, 74, 40, C.paper, 0.82, 3);
  bloom(c, 105, 119, 78, 42, ochre, 0.39, 6);
  fill(c, "M174 54L83 87L39 69L72 151L182 167Z", wash(edge, 0.23));
  line(c, "M11 95L39 69L51 29M106 11L83 87L72 151M39 69L83 87L170 68M141 145L123 119L174 104M145 25L115 33L93 75", wash(edge, 0.71), 1.25);
  const cuts = new Path2D();
  for (let i = 0; i < 40; i++) {
    cuts.moveTo(88 + i * 2.3, 91 - i * 0.55);
    cuts.lineTo(92 + i * 2.3, 105 + rand() * 38);
  }
  line(c, cuts, wash(edge, 0.38), 0.8);
  for (let i = 0; i < 550; i++) dot(c, 180 * rand(), 164 * rand(), rand() * 1.55, wash(i % 3 ? edge : C.paper, 0.36));
  grain(c, grainOfSand, 0.8);
  c.restore();
  line(c, grainOfSand, edge, 2);
}

/** Branches stay in register as the leaves turn and fall. */
export function tree(c: Pen, growth: number, autumn: number) {
  const rand = brushRandom(668),
    ink = mix(C.ink, ochre, 0.31);
  const leaves: [number, number][] = [];
  function branch(x: number, y: number, a: number, n: number, length: number) {
    const u = x + length * Math.sin(a),
      v = y - length * Math.cos(a);
    line(c, `M${x} ${y}Q${x + 0.4 * (u - x) + 3} ${y + 0.6 * (v - y)} ${u} ${v}`, ink, Math.pow(1.58, n));
    if (n === 0) {
      leaves.push([u, v]);
      return;
    }
    branch(u, v, a - 0.14 - 0.54 * rand(), n - 1, length * (0.71 + 0.16 * rand()));
    branch(u, v, a + 0.15 + 0.68 * rand(), n - 1, length * (0.7 + 0.23 * rand()));
  }
  c.save();
  c.scale(growth, growth);
  branch(0, 0, -0.09, 5, 52);
  branch(-3, -43, 0.19, 4, 44);
  const colour = mix(C.ok, goldLeaf, autumn);
  for (let i = 0; i < leaves.length; i++) {
    const [x, y] = leaves[i];
    const fall = ease(autumn, 0.29 + 0.43 * rand(), 0.35);
    faded(c, 1 - fall, () => bloom(c, x, y, 25, 16, colour, 0.54, i + 1));
    for (let j = 0; j < 9; j++) {
      const drop = ease(autumn, 0.42 + 0.42 * rand(), 0.22);
      const u = x + 42 * rand() - 21 + 18 * drop,
        v = (y + 28 * rand() - 14) * (1 - drop);
      dot(c, u, v, 1 + 2 * rand(), wash(colour, 0.74));
    }
  }
  c.restore();
}
const goldLeaf = mix(C.energy, C.proton, 0.6);

export function clock(c: Pen, x: number, y: number, radius: number, turns: number) {
  c.save();
  c.translate(x, y);
  c.scale(radius / 50, radius / 50);
  dot(c, 0, 0, 48, C.paper);
  c.strokeStyle = C.ink;
  c.lineWidth = radius < 20 ? 6 : 3.5;
  c.stroke();
  if (radius >= 20) {
    for (let i = 0; i < 12; i++) {
      line(c, i % 3 ? "M0-43V-39" : "M0-43V-35", C.ink, 2.5);
      c.rotate(Math.PI / 6);
    }
  }
  c.rotate(2 * Math.PI * turns);
  line(c, "M0 0V-35", C.ink, radius < 20 ? 7 : 4);
  c.rotate(2 * Math.PI * (0.3 - (turns * 11) / 12));
  line(c, "M0 0V-24", C.ink, radius < 20 ? 8 : 6);
  dot(c, 0, 0, 4.5, C.proton);
  c.restore();
}

export function tile() {
  return plate(100, 100, (c) => {
    const box = new Path2D();
    box.rect(1, 1, 98, 98);
    fill(c, box, mix(gold, C.paper, 0.35));
    c.clip(box);
    bloom(c, 66, 78, 77, 44, gold, 0.7, 77);
    bloom(c, 81, 96, 41, 49, C.proton, 0.39, 9);
    grain(c, box, 0.66);
    line(c, box, mix(gold, C.ink, 0.52), 4);
  });
}
