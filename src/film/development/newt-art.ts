// Profile, cheek shadow and gill plumes traced from nhmlearning's smooth
// newt (iNaturalist 433370620, CC0), tail proportions from the same animal
// seen from above (433370599). Show an earlier stage, before the limbs.
import { tr } from "../../i18n";
import { cellStamp } from "../../sims/cell-stamp";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, clamp, during, ease, faded, lerp, mix, say, wash } from "../kit";

const host = mix(C.ink, C.machine, .84);
const navy = mix(C.ink, C.membrane, .19);
const pale = mix(C.paper, C.energy, .19);
const ochre = mix(C.energy, C.ink, .47);
const rose = mix(C.selfish, C.machine, .27);

function pigment(second: boolean) {
  return cached("skin" + second, () => plate(845, 264, c => {
    c.translate(5, 139);
    fill(c, "M-5 -139H840V125H-5Z", host);
    bloom(c, 337, -31, 380, 42, navy, .77, 39);
    bloom(c, 229, 4, 107, 34, C.membrane, .36, 13);
    bloom(c, 268, 81, 244, 56, mix(C.water, C.machine, .16), .65, 41);
    bloom(c, 340, 45, 98, 29, C.machine, .24, 52);
    bloom(c, 243, 63, 89, 29, C.paper, .2, 48);
    bloom(c, 110, 49, 82, 40, C.paper, .53, 77);
    bloom(c, 53, -16, 67, 48, navy, .76, 56);
    bloom(c, 211, -42, 121, 19, C.machine, .43, 58);
    bloom(c, 427, 4, 94, 54, navy, .42, 74);
    fill(c, "M-1 7Q8 12 28 6Q40 9 61 10Q80 14 93 11Q114 22 141 21L158 54H-2Z", wash(C.paper, .39));
    fill(c, "M2 6Q31 0 46 -12Q68 -20 113 -11L142 -8Q123 0 104 -1Q80 5 71 8L56 2Q22 3 2 13Z", wash(navy, .61));
    // Dendritic pigment and a broken line of pale flecks along the flank.
    const rnd = brushRandom(second ? 177 : 21);
    for (let i = 0; i < 3840; i++) {
      const x = rnd() * 421, y = rnd() * 161 - 86, s = rnd() ** 4;
      const ink = i % 5 ? navy : pale;
      const alpha = (.08 + rnd() * .67) * (y > 20 ? .29 : 1);
      dot(c, x, y, .24 + 2.42 * s, wash(ink, alpha));
      if (s > .81 && ink === navy) line(c, `M${x - 4} ${y - 3}l4 3 -2 4m2 -4l5 1m-5 -1l1 -4`, wash(ink, alpha), .95);
    }
    for (let x = 149; x < 435; x += 6 + rnd() * 13) {
      dot(c, x, -16 + 5 * Math.cos(x * .05) + 2 * rnd(), 1.4 + 2.5 * rnd(), wash(pale, .55));
    }
    grain(c, new Path2D("M-5 -139H840V125H-5Z"), .41);
  }));
}

function face(c: Pen, roll: number) {
  // The pupil sits inside the gold ring of the iris, with an overhanging
  // brow and much paler lower jaw.
  line(c, "M1 17Q15 23 39 21T75 23M11 23Q27 29 56 26", wash(navy, .84), 1.35);
  line(c, "M88 6Q87 22 116 27M92 2Q91 21 119 24M96 -3Q95 17 121 20", wash(navy, .78), 1);
  dot(c, 16, 5, 2.5, navy);
  line(c, "M11 5Q14 0 20 2", wash(pale, .61), 1.1);
  c.save();
  c.translate(54, 1 + roll * 5);
  fill(c, "M-19 2C-17 -14 -9 -17 6 -16Q21 -14 19 2Q16 13 -1 15Q-18 16 -19 2Z", navy);
  line(c, "M-19 -5Q0 -33 23 -10M-21 7Q-14 21 3 19", wash(C.water, .57), 1.4);
  dot(c, 0, 0, 13.5, mix(pale, C.energy, .29));
  for (let i = 0; i < 63; i++) {
    c.rotate(2 * Math.PI / 63);
    line(c, `M0 9V${12.5 + 1.3 * Math.cos(i * 21)}`, wash(navy, .52), .86);
  }
  dot(c, -1, 0, 9.4, C.ink);
  dot(c, -4, -4, 1.95, C.water);
  c.restore();
}

function plume(c: Pen, length: number, angle: number) {
  c.save();
  c.rotate(angle);
  c.scale(length / 100, length / 100);
  c.drawImage(cached("gill plume", () => plate(64, 128, q => {
    q.translate(18, 120);
    filaments(q);
  })), -18, -120, 64, 128);
  c.restore();
}

function filaments(c: Pen) {
  const stalk = "M-6 1C0 -39 10 -71 30 -101C15 -60 10 -30 6 0Z";
  fill(c, stalk, mix(rose, C.paper, .37));
  line(c, stalk, mix(rose, C.ink, .45), 1.3);
  line(c, "M1 0Q6 -54 30 -101", rose, 2);
  for (let j = 1; j < 24; j++) {
    const h = j * 4.1, x = .08 * h + .0021 * h * h;
    const len = (1 - (h / 103) ** 3) * (12 + 9 * Math.sin(h * .032) + 2.4 * Math.sin(j * 9));
    const filament = `M${x + 1} ${-h}q${len * .48} -7 ${len} ${-9 - len * .35}`;
    line(c, filament, wash(rose, .74), 2.15);
    line(c, filament, wash(C.ink, .53), .65);
  }
  // Shorter filaments dress the leading edge.
  for (let j = 2; j < 17; j++) {
    const h = 5 * j;
    line(c, `M${.08 * h + .0021 * h * h - 1} ${-h}q-4 -3 ${-3 + Math.cos(j)} -11`, wash(rose, .65), 1.35);
  }
}

function gills(c: Pen, t: number, roll: number, far: boolean) {
  faded(c, far ? .4 : 1, () => {
    c.translate(117 + (far ? -9 : 0), far ? -34 : -9 + roll * 10);
    const length = far ? .54 + .18 * roll : 1 - .17 * roll;
    const wave = .035 * Math.cos(3.25 * t) + roll * .14;
    plume(c, 88 * length, .17 + wave);
    c.translate(5, 5);
    plume(c, 73 * length, .59 + 1.2 * wave);
    c.translate(7, 4);
    plume(c, 58 * length, 1.01 + 1.3 * wave);
    fill(c, "M-19 -10Q-12 -6 3 -3Q1 5 -7 9Q-17 4 -19 -10", wash(navy, .51));
    line(c, "M-22 -11Q-22 5 -5 9", wash(navy, .8), 1.5);
  });
}

/** The same patch seen at the needle tip and again inside the new axis. */
export function graft(c: Pen) {
  const edge = mix(C.ink, ochre, .55);
  const piece = new Path2D("M-30 0C-31 -7 -23 -12 -16 -13Q-10 -18 -2 -16Q8 -19 16 -14C26 -12 32 -8 30 1Q31 11 19 13C11 19 -6 18 -14 15Q-31 14 -30 0Z");
  fill(c, piece, pale);
  line(c, piece, edge, 2);
  for (let i = -2; i <= 2; i++) {
    const x = 10.5 * i, y = 1.1 * Math.cos(i * 2.64) - 1;
    const cell = oval(x, y, 5.6, 13 - 1.3 * i * i, -.09 * i);
    fill(c, cell, mix(C.card, pale, .77));
    line(c, cell, wash(ochre, .7), 1);
    dot(c, x + .5, y + 1, 2.38, edge);
  }
}

function messages(c: Pen, t: number, start: number, stop: number) {
  // Only the strip stays pale as the signal passes to its neighbours.
  const cell = cached("host-cell", () => cellStamp(host));
  const seconds = t - start, rnd = brushRandom(374);
  const strength = during(t, start, stop, .42);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const y = -5 + side * (17 + j * 18);
      const wave = .5 + .5 * Math.cos(5 * seconds - 1.45 * j);
      const hit = ease(seconds, j * .23, .4) * strength;
      for (let i = 0; i < 14; i++) {
        const x = 187 + i * 19 + 9 * (j % 2), cy = y + 3 * Math.cos(i * .53) + 4 * rnd() - 2;
        const r = 10 + 2.3 * rnd(), edge = Math.hypot((x - 311) / 152, (cy + 8) / 88);
        faded(c, .83 * clamp((1.1 - edge) * 3), () => {
          c.drawImage(cell, x - r, cy - r, 2 * r, 2 * r);
          line(c, oval(x, cy, r * .83), wash(pale, hit * (.15 + .83 * wave)), 2);
        });
      }
    }
  }
  for (let j = 0; j < 4; j++) {
    const k = clamp((seconds - j * 1.18) / 1.46);
    for (const x of [239, 355]) {
      line(c, oval(x, -5, 62 * k, 70 * k), wash(pale, Math.sin(k * Math.PI) * strength), 3.3);
    }
  }
}

// The muscle, the two edges of the transparent fin and the pale rod all
// bend around this axis. The wave dies away smoothly at the trunk.
function axis(t: number, second: boolean) {
  const phase = t * 1.36 + (second ? 2.1 : 0);
  const tip = (second ? -54 : 16) + Math.sin(phase) * 37;
  const bow = (second ? 24 : -30) + Math.cos(phase) * 16;
  return (x: number) => {
    const u = clamp((x - 345) / 485);
    return -5 + 1.6 * Math.sin(x * .018) + u * u * ((3 - 2 * u) * tip + 16 * (1 - u) ** 2 * bow);
  };
}
type Axis = ReturnType<typeof axis>;

function along(from: number, to: number, height: Axis) {
  const n = Math.ceil(Math.abs(to - from) / 5);
  let path = "";
  for (let i = 0; i <= n; i++) {
    const x = lerp(from, to, i / n);
    path += `${x} ${height(x)} `;
  }
  return path;
}

function origin(c: Pen, t: number, m: Moments, y: Axis) {
  const tell = m("twin", "它是在告诉", "It told"), end = m.end("twin") + .48;
  faded(c, during(t, tell, end, .72), () => messages(c, t, tell, end));
  // Keep the donor's narrow axial contribution visible from the reveal.
  const rod = new Path2D("M" + along(165, 569, y));
  line(c, rod, navy, 18);
  line(c, rod, ochre, 15);
  line(c, rod, pale, 12);
  for (let x = 173; x < 569; x += 19) {
    dot(c, x, y(x), 2.6, ochre);
    line(c, `M${x + 8} ${y(x) - 6}l2 12`, wash(ochre, .72), 1.3);
  }
}

const height = (x: number) => 34 * (1 - clamp((x - 330) / 476) ** 1.32);

function tail(c: Pen, y: Axis) {
  const spread = (x: number) => 69 * Math.sin(Math.PI * ((x - 99) / 731)) ** .84;
  const top = (x: number) => y(x) - spread(x);
  const bottom = (x: number) => y(x) + spread(x) * .86;
  const fin = new Path2D("M" + along(199, 830, top) + along(830, 399, bottom) + "L252 17Z");
  fill(c, fin, wash(C.machine, .24));
  line(c, fin, wash(navy, .66), 1.24);
  c.save();
  c.clip(fin);
  line(c, "M" + along(293, 751, x => top(x) + 4), wash(C.paper, .83), 1.7);
  line(c, "M" + along(726, 431, x => bottom(x) - 5), wash(C.paper, .85), 2);
  for (let x = 302; x < 778; x += 7) {
    line(c, `M${x} ${y(x) - 81}q-47 87 0 162`, wash(navy, .108), .69);
  }
  c.restore();
  return "L" + along(321, 806, x => y(x) - height(x)) + along(806, 461, x => y(x) + height(x));
}

function flank(c: Pen, second: boolean, scale: number, y: Axis) {
  c.drawImage(pigment(second), -5, -139, 845, 264);
  const rnd = brushRandom(second ? 86 : 3562);
  for (let i = 0; i < 760; i++) {
    const x = 417 + rnd() * 380, a = rnd() * .6;
    dot(c, x, y(x) + height(x) * (2 * rnd() - 1), .35 + 1.54 * rnd() ** 3, wash(i % 6 ? navy : pale, a));
  }
  for (let x = 163; x < 685; x += 19) {
    const h = height(x) * .95;
    const cut = new Path2D(`M${x + .31 * h} ${y(x) - h}l${-.38 * h} ${h}l${.43 * h} ${h}`);
    line(c, cut, wash(navy, .62), 1.5);
    c.translate(3, 0);
    line(c, cut, wash(C.water, .27), 1);
    c.translate(-3, 0);
  }
  // Register one continuous yolk wash across both bellies.
  const belly = cached("yolk", () => plate(306, 160, q => {
    bloom(q, 150, 80, 138, 54, mix(C.water, C.machine, .59), .95, 93);
    bloom(q, 140, 86, 112, 36, C.paper, .24, 15);
    const rng = brushRandom(9751);
    for (let i = 0; i < 1200; i++) {
      const x = rng() * 306, y = rng() * 160;
      dot(q, x, y, .5 + 2.7 * rng() ** 3, wash(i % 3 ? host : C.water, .25 * rng()));
    }
    for (let i = 0; i < 6; i++) {
      line(q, `M${101 + i * 4} 29q-55 19 -31 ${78 + i * 3}`, wash(navy, .25 - .03 * i), .81);
      line(q, `M${212 + i * 5} 39q45 30 9 ${64 + i * 2}`, wash(navy, .27 - .03 * i), .76);
    }
    grain(q, oval(150, 80, 145, 62), .4);
  }));
  c.save();
  c.translate(269, 88);
  c.scale(1 / scale, second ? -1 / .95 : 1);
  c.drawImage(belly, -153, -80, 306, 160);
  c.restore();
}

function larva(c: Pen, t: number, m: Moments, roll: number, second: boolean, scale: number) {
  const y = axis(t, second), fin = tail(c, y);
  gills(c, t, roll, true);
  // Both contours meet with vertical tangents, even as the far animal
  // comes round into profile. Keep the junction in world coordinates.
  const left = 269 - 109 / scale, right = 269 + 109 / scale;
  const slope = (y(466) + height(466) - y(456) - height(456)) / 10;
  const back = `M0 11Q1 2 8 -6Q12 -18 21 -21C56 -37 84 -36 129 -42
    C207 -53 276 -41 321 ${y(321) - height(321)}${fin}
    C437 ${y(461) + height(461) - 24 * slope} ${right} 56 ${right} 88`;
  const throat = `C${left} 58 118 43 93 40Q70 38 52 35Q27 34 9 26Q0 21 0 11`;
  const skin = new Path2D(back + `H${left}` + throat + "Z");
  c.save();
  c.clip(skin);
  flank(c, second, scale, y);
  if (second) origin(c, t, m, y);
  c.restore();
  line(c, back, navy, 2.1);
  line(c, `M${left} 88` + throat, navy, 1.8);
  face(c, roll);
  gills(c, second ? t + .7 : t, roll, false);
}

export function twins(c: Pen, t: number, m: Moments) {
  const a = (zh: string, en: string) => m("twin", zh, en);
  const back = a("第二条脊背", "A second back"), head = a("还有第二个头", "a second head");
  const joined = a("肚子连着肚子", "joined at the belly"), colors = a("再看颜色", "Now look");
  const dark = a("新的身体", "Most of the new body"), patch = a("那一小块浅色的", "the little pale piece");
  const turn = ease(t, back, joined - back), wide = ease(t, head - .75, 2.27);
  const close = ease(t, colors, 2.16);
  const zoom = lerp(1.06, 1, wide) + .035 * close;
  camera(c, lerp(411, 402, wide), 6 * close, zoom,
    () => pair(c, t, m, 1 - turn));
  faded(c, during(t, dark, patch + .33, .5), () => {
    const leader = "M388 374l-21 57h-24";
    line(c, leader, C.paper, 4.5);
    line(c, leader, C.ink, 1.6);
    dot(c, 388, 374, 4.5, C.paper);
    dot(c, 388, 374, 3.3, C.ink);
    say(c, tr("新的身体", "New body"), 355, 457, { size: 24, weight: 600 });
  });
}

/** Both views use this specimen, centred on the junction at (269, 0). */
export function pair(c: Pen, t: number, m: Moments, roll = 0) {
  c.save();
  c.translate(269, 0);
  c.rotate(.063 - .12 * roll + .014 * Math.sin(t * .61));
  c.translate(-269, 0);
  for (const second of [false, true]) {
    const scale = second ? .835 - .045 * roll : 1;
    c.save();
    c.translate(269 * (1 - scale), 0);
    c.scale(scale, second ? -.95 : 1);
    c.translate(0, -88);
    larva(c, t, m, second ? -roll : roll, second, scale);
    c.restore();
  }
  c.restore();
}
