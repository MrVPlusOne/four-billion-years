// The measured chain beneath the slate skin. Positions in the first frame are
// the 124 Cα atoms of RNase A (7RSA), the next frames come from the course model.
import { disc, dot, grain, line, plate, type Pen } from "../../sims/illustration";
import data from "../../sims/ribonuclease.json";
import { C, cached, clamp, ease, faded, lerp, mix, wash } from "../kit";
import { protein, slip } from "../molecules";
import { fibres } from "../molecules-art";

type Point = [number, number];
type Space = [number, number, number];
const { sin, cos, PI } = Math;
const N = 124;
const sites = data.bridges.flatMap(b => b.pair).sort((a, b) => a - b);
export type Pair = [number, number];
export const pairs = data.bridges.map(({ pair: [a, b] }): Pair => [sites.indexOf(a), sites.indexOf(b)]);

// Same delta stream as ribonuclease-art. Use the first part of the swelling
// trajectory before laying out the loops so the eye can follow them separately.
const frames = (() => {
  const bytes = atob(data.delta), xyz = new Int16Array(N * 3);
  let pos = 0;
  return Array.from({ length: 46 }, () => Float32Array.from(xyz, (v, i) => {
    const d = bytes.charCodeAt(pos++);
    xyz[i] = d === 128 ? bytes.charCodeAt(pos++) | bytes.charCodeAt(pos++) << 8 : v + (d << 24 >> 24);
    return xyz[i] / data.scale;
  }));
})();

// A slack thread, sampled at equal intervals of arc length. Both ends are free.
const loose = (() => {
  const control = [
    [-395,-84], [-303,-126], [-343,120], [-242,111],
    [-140,102], [-120,-106], [-208,-65],
    [-292,-26], [-96,80], [1,119],
    [149,178], [74,-165], [212,-150],
    [322,-138], [228,135], [395,50],
  ];
  const path: Point[] = [], lengths: number[] = [];
  let total = 0;
  for (let i = 0; i + 3 < control.length; i += 3) {
    for (let j = 0; j <= 80; j++) {
      const u = j / 80, v = 1 - u;
      const at = (d: number) => v ** 3 * control[i][d] + 3*v*v*u * control[i+1][d] + 3*v*u*u * control[i+2][d] + u ** 3 * control[i+3][d];
      const p: Point = [at(0), at(1)], last = path.at(-1);
      if (last) total += Math.hypot(p[0] - last[0], p[1] - last[1]);
      lengths.push(total);
      path.push(p);
    }
  }
  return Array.from({ length: N }, (_, i) => path[lengths.findIndex(x => x >= total * (i / (N - 1)))]);
})();

const blue = mix(C.machine, C.membrane, .58), teal = mix(C.membrane, C.ok, .66);
const ochre = mix(C.energy, C.proton, .32), umber = mix(ochre, C.ink, .62);
const contour = mix(C.ink, blue, .21);

export function click(c: Pen, x: number, y: number, r: number, age: number) {
  if (age <= 0 || age >= 1) return;
  const cuts = new Path2D();
  for (const a of [-1.15, -.72, -.29, 2, 2.43, 2.86]) {
    const d = r * (1 + .77 * age), len = r * .7 * sin(PI * age);
    cuts.moveTo(x + d * cos(a), y + d * sin(a));
    cuts.lineTo(x + (d + len) * cos(a), y + (d + len) * sin(a));
  }
  line(c, cuts, C.paper, r * .25);
  line(c, cuts, umber, r * .14);
}

/** A brass eyelet. The hole closes when it finds its partner. */
export function eye(c: Pen, x: number, y: number, r: number, shut: number, right = false) {
  const body = right ? mix(ochre, C.ok, shut) : ochre;
  dot(c, x, y, r * 1.08, C.paper);
  dot(c, x, y, r, C.ink);
  dot(c, x, y, r * .89, mix(body, C.paper, .32));
  dot(c, x, y, r * .73, body);
  dot(c, x, y, r * .54, mix(body, C.ink, .63));
  dot(c, x, y, r * .41, mix(C.paper, body, shut));
  if (r < 18) return;
  const cuts = new Path2D();
  for (let i = 0; i < 14; i++) {
    const a = .04 + i * .13;
    cuts.moveTo(x + r * .57 * cos(a), y + r * .57 * sin(a));
    cuts.lineTo(x + r * .82 * cos(a - .08), y + r * .82 * sin(a - .08));
  }
  line(c, cuts, wash(C.ink, .56), .85);
}

function shape(t: number, open: number, seed: number) {
  const sample = ease(open, 0, .68) * (frames.length - 1);
  const f = Math.floor(sample), a = frames[f], b = frames[Math.min(f + 1, frames.length - 1)];
  const at = (i: number) => lerp(a[i], b[i], sample - f);
  const yaw = .13 * sin(t * .72) + .15 * seed * (1 - open);
  const pitch = .36 + .08 * cos(t * .57 + seed);
  const scale = lerp(13.8, 9.1, sample / (frames.length - 1));
  return loose.map(([lx, ly], i): Space => {
    const x = at(i*3), y = at(i*3+1), z = at(i*3+2);
    const u = y * cos(yaw) + z * sin(yaw), v = z * cos(yaw) - y * sin(yaw);
    const progress = clamp((open - .14 - .09 * sin(i * .09 + seed)) / .76);
    const k = progress * progress * (3 - 2 * progress);
    const wave = i * .105 + seed * 4 + t * .81;
    const curl = seed ? 47 * sin(seed * 9 + i * .08) : 0;
    return [
      lerp((u + 1) * scale, lx + 15 * sin(wave) + 9 * sin(.24*i - t), k),
      lerp((x * cos(pitch) + v * sin(pitch)) * scale, ly + curl + 18 * cos(wave * .82) + 13 * sin(.17*i + t * .64), k),
      lerp(x * sin(pitch) - v * cos(pitch), 6 * sin(i * .14), k),
    ];
  });
}

// Cut a flowing path through the measured points. Deposit the ink outline
// just behind each bit of pigment so it disappears between neighbouring spans.
function backbone(c: Pen, pts: Space[], open: number, follow: number) {
  const marks: { path: Path2D; ink: string; w: number; z: number }[] = [];
  const cord = new Path2D();
  cord.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < N; i++) {
    const a = pts[Math.max(0, i-1)], p = pts[i], b = pts[Math.min(i+1, N-1)];
    const path = new Path2D(), z = p[2];
    path.moveTo((a[0]+p[0])/2, (a[1]+p[1])/2);
    path.quadraticCurveTo(p[0], p[1], (p[0]+b[0])/2, (p[1]+b[1])/2);
    cord.quadraticCurveTo(p[0], p[1], (p[0]+b[0])/2, (p[1]+b[1])/2);
    const bright = clamp(.52 + z / 28), w = lerp(24 + z * .3, 15, open);
    const hue = mix(teal, blue, i / N);
    const tint = mix(mix(hue, C.ink, .52), mix(hue, C.paper, .48), bright);
    const tracing = clamp(1 - Math.abs(follow * N - i) / 10);
    const ink = mix(tint, C.energy, tracing);
    marks.push({ path, z: z - 4.1, ink: contour, w: w + 3.8 }, { path, z, ink, w },
      { path, z: z + 3.92, ink: mix(ink, C.paper, .2), w: w * .61 });
    // Three cuts turn with the underside of the ribbon.
    const dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy);
    if (length < 17) continue;
    const tx = dx / length, ty = dy / length, cuts = new Path2D();
    const cx = p[0] * .75 + (a[0] + b[0]) / 8, cy = p[1] * .75 + (a[1] + b[1]) / 8;
    for (const u of [-3.1, 0, 3.1]) {
      const x = cx + u * tx, y = cy + u * ty;
      cuts.moveTo(x - ty * w * .43, y + tx * w * .43);
      cuts.lineTo(x - ty * w * .19 + tx * 1.5, y + tx * w * .19 + ty * 1.5);
    }
    marks.push({ path: cuts, z: z + 4.05, ink: wash(contour, .51 * clamp((length - 17) / 16)), w: .79 });
  }
  for (const mark of marks.sort((a, b) => a.z - b.z)) line(c, mark.path, mark.ink, mark.w);
  fibres(c, cord, lerp(21, 15, open));
}

interface State {
  open: number;     // 0 crystal, 1 loose
  skin: number;     // opacity of the shared pocket
  release: number;  // opening of the four bridges, in turn
  follow?: number;  // travel along the backbone
  seed?: number;
  bite: number;
}

export function enzyme(c: Pen, t: number, { open, skin, release, follow = -1, seed = 0, bite }: State) {
  faded(c, 1 - skin, () => {
    const pts = shape(t, open, seed);
    backbone(c, pts, open, follow);
    pairs.forEach(([i, j], n) => {
      const [x, y] = pts[sites[i]-1], [u, v] = pts[sites[j]-1];
      const pop = ease(release, (3 - n) * .21, .37), r = lerp(15, 11.5, open);
      if (pop < 1) {
        const bridge = new Path2D();
        bridge.moveTo(x, y);
        bridge.lineTo(lerp(x, u, (1 - pop) / 2), lerp(y, v, (1 - pop) / 2));
        bridge.moveTo(u, v);
        bridge.lineTo(lerp(u, x, (1 - pop) / 2), lerp(v, y, (1 - pop) / 2));
        line(c, bridge, C.paper, 13);
        line(c, bridge, umber, 9);
        line(c, bridge, C.energy, 4);
      }
      eye(c, x, y, r, 1 - pop);
      eye(c, u, v, r, 1 - pop);
      click(c, (x+u)/2, (y+v)/2, 29, pop);
    });
  });
  faded(c, skin, () => {
    c.scale(1 - .075 * bite, 1 + .038 * bite);
    protein(c, 0, 0, 554, { t });
  });
}

// Close enough to see the individual links. Straighten the stretch in
// view, then turn successive bonds, without changing their lengths.
export function bend(c: Pen, t: number, near: number, turn: number) {
  const pts = shape(t, 1, 0);
  const centre = 69, [x, y] = pts[centre];
  c.save();
  c.translate(480, 265 + near * (49 + turn * 65));
  const z = 1 + 3 * near;
  c.rotate(near * (.18 - .11 * turn));
  c.scale(z, z);
  c.translate(-near * x, -near * y);
  const k = ease(near, .16, .84);
  if (k > 0) {
    for (const side of [-1, 1]) {
      const end = side < 0 ? centre : N - 1 - centre;
      for (let i = 1; i <= end; i++) {
        const p = pts[centre + side * i], a = pts[centre + side * (i-1)];
        const theta = (.24 + .65 * turn) * Math.tanh(i / 5) + .09 * sin(t * 1.2 + i * .31 + side);
        p[0] = lerp(p[0], a[0] + side * 13 * cos(theta), k);
        p[1] = lerp(p[1], a[1] - 13 * sin(theta), k);
      }
    }
  }
  faded(c, 1 - ease(near, .45, .5), () => {
    backbone(c, pts, 1, -1);
    for (const site of sites) eye(c, pts[site-1][0], pts[site-1][1], 11.5, 0);
  });
  faded(c, ease(near, .45, .5), () => {
    const links = new Path2D();
    for (const [x, y] of pts) links.lineTo(x, y);
    line(c, links, C.ink, 5);
    line(c, links, C.machine, 3);
    const bead = cached("scissors-residue", () => plate(32, 32, q => {
      q.drawImage(disc(mix(C.machine, C.paper, .19)), 0, 0, 32, 32);
      const face = new Path2D();
      face.arc(16, 16, 14, 0, 2 * PI);
      grain(q, face, .39);
      line(q, "M4 16Q5 6 15 4", wash(C.paper, .73), 1.02);
      line(q, "M14 28Q24 29 28 18M19 25l2 2M22 23l2 2M24 20l2 2", wash(C.ink, .77), .8);
    }));
    for (const [x, y] of pts) c.drawImage(bead, x-6.15, y-6.15, 12.3, 12.3);
    for (const site of sites) eye(c, pts[site-1][0], pts[site-1][1], 5.7, 0);
  });
  c.restore();
}

// The shared RNA slip is cut just after a pyrimidine. Its two free ends
// spring apart, while the uncut strip in the chemical bath passes in one piece.
export function rna(c: Pen, t: number, cut: number, bypass = false) {
  const seq = "GUAAGCUACAGGUACGAU";
  const age = t - cut, part = bypass ? 0 : ease(age, -.04, .7);
  const approach = ease(age, -.97, .92), lift = ease(age, 1.47, 1.32);
  const y = bypass ? -224 + 19 * sin(age * 1.2) : lerp(-301, -30, approach) - part * 61 - lift * 166;
  const path = (x: number, side: number): Point => [
    x + (bypass ? age * 118 : side * (119 * part + 75 * lift)),
    y - (bypass ? -14 : 128) * (1 - cos(x / 218)) + part * x * .13 + 4 * sin(x / 99 + t),
  ];
  if (!part) slip(c, u => path(738 * (u - .5), 0), { seq });
  else {
    // Trim the rounded paper ends to the cut, so neither covers a letter.
    for (const side of [-1, 1]) {
      c.save();
      const end = new Path2D();
      end.rect(path(0, side)[0], -400, 640 * side, 660);
      c.clip(end);
      const offset = side < 0 ? 1 : 0;
      slip(c, u => path(369 * (u - offset), side), { seq: side < 0 ? seq.slice(0, 9) : seq.slice(9) });
      c.restore();
    }
    click(c, 0, -12, 42, clamp((age - .2) / .45));
  }
}
