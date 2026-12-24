// The lit room is a cutaway. Keep the reader and bench in the same places
// through the pull back, all the way to the lights in the distance.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, ease, faded, lerp, mix, say, wash } from "../kit";
import { machine, ribosome, slip } from "../molecules";
import { lobe } from "../molecules-art";
import { egg } from "../symbiosis/mothers-art";

const ochre = mix(C.proton, C.energy, .52), timber = mix(ochre, C.ink, .62);
const light = mix(C.paper, C.energy, .24), brass = mix(C.energy, ochre, .41);
const spruce = mix(C.ok, C.ink, .63);
const honey = mix(C.paper, ochre, .48), ivory = mix(C.paper, C.energy, .12);
const arch = new Path2D("M-365 158V-64C-365-258 365-258 365-64V158Z");

function plan(m: Moments) {
  const h = (zh: string, en: string) => m("handover", zh, en);
  return {
    read: h("机器读着", "Machines read"), build: h("说明书里写着", "and the manual says"),
    wear: h("机器坏了", "and when one wears out"), swap: h("马上有新的", "there's a new one"),
    who: h("最早的那台", "But who built"), first: h("你身上的头一批", "The first such machines"),
    egg: h("妈妈的卵子", "your mother's egg"), hers: h("她的，也是", "And hers"),
    all: h("所以", "So every workshop"), pass: h("都是从上一间", "was handed over"),
    stop: h("它可以停", "It can stop"), thaw: h("可从来没有", "But it has never"),
  };
}
type Plan = ReturnType<typeof plan>;

function joinery() {
  return plate(810, 480, c => {
    c.translate(405, 247);
    fill(c, arch, mix(ochre, C.energy, .36));
    line(c, arch, timber, 42);
    line(c, arch, ochre, 30);
    line(c, arch, timber, 25);
    line(c, arch, mix(timber, C.ink, .54), 8);
    c.save(); c.clip(arch);
    bloom(c, 338, -110, 116, 214, timber, .73, 9);
    bloom(c, -322, -126, 162, 142, timber, .67, 21);
    bloom(c, -134, 50, 249, 181, honey, .69, 29);
    bloom(c, 31, -24, 234, 209, light, .88, 31);
    const rng = brushRandom(78);
    for (let i = 0; i < 92; i++) {
      const x = rng() * 730 - 365, y = rng() * 329 - 190;
      bloom(c, x, y, 12 + 67 * rng(), 4 + 15 * rng(), i % 3 ? light : timber, .066, i + 4);
    }
    // Pegs, spanners and a small shelf in the darker part of the workshop.
    const tools = "M-6 12C-18 4-15-10-6-14V0L6-2V-14Q23 0 6 12L4 56Q10 69 0 70T-4 56Z";
    for (let i = 0; i < 3; i++) {
      c.save(); c.translate(222 + i * 39, -132 + i * 11);
      c.scale(.91 - i * .12, .91 - i * .12);
      fill(c, tools, wash(timber, .48)); line(c, tools, wash(timber, .64), 1);
      dot(c, 0, -4, 3.8, timber); dot(c, 0, 63, 2, honey);
      c.restore();
    }
    line(c, "M-322-109H-238", timber, 6);
    for (let i = 0; i < 3; i++) {
      c.save(); c.translate(-303 + 24 * i, -112); c.scale(.7, .7);
      fill(c, "M-11 0V-27L-6-33V-45H6V-33L11-27V0Z", wash(spruce, .56));
      line(c, "M-7-44H7M-8-23H8", timber, 3);
      c.restore();
    }
    c.save(); c.translate(81, 1);
    line(c, "M0-218V-175", timber, 6);
    fill(c, "M-33-146L-286 104H253L33-146Z", wash(ivory, .59));
    dot(c, 0, -151, 20, C.card);
    fill(c, "M-47-149Q-28-184-8-182L-7-190H7L9-182Q31-179 47-149Z", spruce);
    line(c, "M-47-149H47", timber, 5);
    c.restore();
    fill(c, "M-366 106H366V162H-366Z", timber);
    line(c, "M-364 112H364", ochre, 12);
    line(c, "M-362 118H364M-365 152H365", C.ink, 2);
    for (let i = 0; i < 74; i++) {
      const x = rng() * 777 - 438, y = 120 + rng() * 36;
      line(c, `M${x} ${y}q46 -3 135 1`, wash(honey, rng() * .35), .83);
    }
    grain(c, arch, .26); c.restore();
    for (const s of [-1, 1]) {
      c.save(); c.scale(s, 1);
      fill(c, "M246 154H352L346 216H313Q309 166 246 170Z", timber);
      line(c, "M284 169Q322 181 321 211H345M325 168V195", ochre, 3);
      c.restore();
    }
  });
}

const sequence = "AUGGCUUAUGGAUCAGCUUAA";

// The six beads leave the tunnel in sequence. Turn the two outer
// bonds on each side of the middle pair up into the jaws of the part.
function beads(c: Pen, step: number, curl: number, tunnel: (u: number) => readonly [number, number]) {
  const [exitX, exitY] = tunnel(1);
  const points: [number, number][] = [];
  const cord = new Path2D();
  for (let i = 0; i <= Math.ceil(step); i++) {
    const d = step - i;
    let x = 32 * d - 80, y = -14 * Math.sin(Math.PI * d / 5);
    if (d < 0) {
      const [u, v] = tunnel(1 + .41 * d);
      x = u - exitX - 80;
      y = v - exitY;
    } else if (curl) {
      const side = i < 3 ? 1 : -1;
      x = side * 16;
      y = lerp(y, 26, curl);
      for (let j = 0; j < 2 - Math.min(i, 5 - i); j++) {
        const a = (j ? 1.46 : .82) * curl;
        x += side * 32 * Math.cos(a);
        y -= 32 * Math.sin(a);
      }
    }
    points.push([x, y]);
    cord.lineTo(x, y);
  }
  line(c, cord, spruce, 8);
  line(c, cord, mix(spruce, C.paper, .4), 3);
  for (const [x, y] of points) {
    c.save(); c.translate(x, y);
    c.scale(1 + .26 * curl, 1 + .26 * curl);
    lobe(c, "workshop-bead", "M-16 0A16 16 0 1 0 16 0A16 16 0 1 0-16 0Z",
      [-16,-16,16,16], 54, spruce);
    c.restore();
  }
}

function reader(c: Pen, t: number, p: Plan, work: number) {
  const release = p.wear - Math.min(1.23, .53 * (p.wear - p.build));
  const count = 2 * clamp((t - p.read) / (p.build - p.read))
    + 3 * clamp((t - p.build) / (release - p.build));
  const step = Math.floor(count) + ease(count % 1, .19, .81);
  const x = -218 + step * 26;
  const curl = .5 - .5 * Math.cos(Math.PI * clamp((t - release) / 1.69));
  const surface = ease(t, release + 1.41, .58);
  const slide = 1 - (1 - clamp((t - release) / (p.swap + .53 - release))) ** 2;
  const seat = .5 - .5 * Math.cos(Math.PI * clamp((t - p.swap - .08) / 1.27));
  ribosome(c, x, 60, 186, {
    t, seq: "",
    inside: (pen, { tunnel }) => {
      // A single moving centre for the strand, folded part and working jaws.
      const [u, v] = tunnel(1);
      pen.save();
      pen.translate(lerp(u + 80, 94, slide) + 161 * seat,
        lerp(v, -29, slide) - 35 * Math.sin(Math.PI * slide) + 64 * seat - 17 * Math.sin(Math.PI * seat));
      faded(pen, ease(step, 0, .49) * (1 - ease(surface, .58, .42)), () => beads(pen, step, curl, tunnel));
      machine(pen, 0, 0, 132, { t, ink: spruce, open: lerp(.15, work, seat), alpha: surface });
      pen.restore();
    },
  });
  c.save();
  c.beginPath(); c.rect(-355, 25, 467, 79); c.clip();
  const pitch = 28, first = x - (3.18 + 3.36 * step) * pitch;
  slip(c, [[first, 58], [first + (sequence.length + 6 * .36) * pitch, 58]], {
    seq: sequence, grouped: 1, mark: i => {
      const codon = Math.floor(i / 3);
      const centre = first + (i + .5 + .36 * codon) * pitch;
      return {
        missing: 1 - ease(centre, -347, 19) * (1 - ease(centre, 73, 24)),
        highlight: clamp(1 - Math.abs(codon - step)),
      };
    },
  });
  c.restore();
}

function bench(c: Pen, t: number, p: Plan) {
  const wear = ease(t, p.wear, Math.min(.73, p.swap - p.wear));
  const drop = ease(t, p.swap, .65);
  const work = .48 + .48 * Math.cos(3.8 * (t - p.stop - .56));
  c.drawImage(cached("joinery", joinery), -405, -247, 810, 480);
  c.save(); c.clip(arch);
  fill(c, "M169 107L179 85H331L341 107Z", spruce);
  line(c, "M178 86H332", C.ink, 3);
  line(c, "M183 93H327", brass, 2);
  reader(c, t, p, work);
  faded(c, 1 - drop, () => {
    c.translate(255 + drop * 61, 35 + drop * 106);
    c.rotate(wear * .18 + drop * .69);
    machine(c, 0, 0, 132, { t, ink: spruce, open: lerp(work, .18, wear) });
    faded(c, wear, () => {
      machine(c, 0, 0, 132, { open: .18, ink: C.dead });
      const crack = "M-34-49L-17-19L-31-15L-9 16L-21 17L-3 49";
      line(c, crack, ivory, 7); line(c, crack, C.ink, 4);
    });
  });
  c.restore();
}

function frost() {
  return plate(480, 480, c => {
    c.translate(240, 240);
    const rng = brushRandom(19);
    const block = new Path2D("M-205-96L-109-209L26-226L167-168L219-48L210 104L129 204L-34 223L-174 163L-227 43Z");
    fill(c, block, wash(C.membrane, .27));
    c.save(); c.clip(block);
    for (const [x, y] of [[-166, -142], [163, -113], [28, 216], [-210, 101]]) {
      bloom(c, x, y, 137, 104, C.water, .68, x + 325);
    }
    const panes = "M-232 50L-171 28L-207-111ZM-229 44L-163 169L-25 227L-138 99ZM-17-143L-122-236L154-178ZM219-30L89 114L177 49L224 110ZM215 101L35 181L-29 222L154 217Z";
    fill(c, panes, wash(C.water, .65)); line(c, panes, C.water, 1.8);
    for (let i = 0; i < 23; i++) {
      c.save(); c.rotate(i * 2.4);
      const length = 28 + rng() * 63;
      const fern = new Path2D("M0-225");
      fern.lineTo(0, -225 + length);
      for (let j = 5; j < length; j += 5) for (const s of [-1, 1]) {
        const r = (length - j) * (.12 + rng() * .46);
        fern.moveTo(0, j - 225); fern.lineTo(s * r, -225 + j + r * .61);
      }
      line(c, fern, wash(C.card, .84), 1.8);
      c.restore();
    }
    grain(c, block, .4); c.restore();
    line(c, block, C.water, 4);
  });
}

// The returning light passes from older rooms to younger ones. Perspective
// bends the line back over itself, keeping the nearest room large enough to see.
const rooms = [
  [733, 304, 166], [421, 289, 112], [184, 302, 82], [86, 155, 55],
  [192, 76, 36], [300, 84, 28], [393, 112, 21], [473, 108, 17], [539, 88, 13],
  [585, 62, 10], [618, 42, 8], [647, 28, 6], [673, 19, 5], [696, 11, 4], [717, 4, 3], [736, -2, 2],
];

// Each arc leaves the older room on the tangent of the preceding arc.
function thread(c: Pen, positions: number[][], pair: number, wide: number, relay: number) {
  for (let i = 1; i < positions.length; i++) {
    const [x, y, r] = positions[i], [u, v] = positions[i - 1];
    const [a, b] = positions[i + 1] || positions[i], [d, e] = positions[Math.max(i - 2, 0)];
    const path = new Path2D();
    path.moveTo(x, y);
    path.bezierCurveTo(x + (u - a) * .24, y + (v - b) * .24, u + (x - d) * .24, v + (y - e) * .24, u, v);
    const lit = Math.max(0, 1 - Math.abs(i - .5 - relay));
    faded(c, i === 1 ? pair : wide * Math.min(1, r / 21), () => {
      line(c, path, ochre, 2 + r * .03 + 7 * lit);
      line(c, path, light, 1 + r * .015 + 4 * lit);
    });
  }
}

function shell(c: Pen, bright: number) {
  c.drawImage(cached("cortex", () => plate(424, 424, q => {
    q.translate(212, 212); q.scale(.52, .52);
    egg(q, 0, 0, 0, 0);
  })), -212, -212, 424, 424);
  fill(c, oval(0, 0, 173), wash(C.energy, .12 + .46 * bright));
  line(c, oval(0, 0, 200), light, 3 + 9 * bright);
  line(c, oval(0, 0, 204), brass, 2 + 3 * bright);
}

function ancestors(c: Pen, t: number, p: Plan, positions: number[][], pair: number, wide: number, relay: number) {
  thread(c, positions, pair, wide, relay);
  for (let i = positions.length - 1; i > 0; i--) {
    const [x, y, r] = positions[i];
    const lit = Math.exp(-((i - relay) ** 2));
    faded(c, i === 1 ? pair : wide, () => dot(c, x, y, r, C.ink));
    faded(c, (i === 1 ? pair : wide) * Math.min(1, .28 + r / 86 + lit), () => {
      c.translate(x, y); c.scale(r / 200, r / 200);
      shell(c, lit);
      if (r < 16) {
        dot(c, 0, 0, 146, mix(brass, ivory, .42 + .58 * lit));
        return;
      }
      c.scale(.39, .39);
      if (i === 1) bench(c, t + .24, p);
      else c.drawImage(cached("distant-room", () => plate(440, 260, q => {
        q.translate(220, 130); q.scale(.54, .54); bench(q, p.hers, p);
      })), -407, -241, 814, 482);
    });
  }
}

export function workshop(c: Pen, t: number, m: Moments, split: number) {
  const p = plan(m);
  const close = Math.max(p.who, Math.min(p.swap + 2.26, p.first - 1.5));
  const ask = ease(t, close, Math.min(2.4, p.first - close));
  const pullBack = Math.max(p.first, p.egg - 2.1);
  const reveal = ease(t, pullBack, p.egg - pullBack + 1), eggView = ease(t, p.egg, .78);
  const pair = ease(t, p.hers, 1.46);
  const wideAt = Math.max(p.all + .33, p.hers + 1.46 + 1.5);
  const wide = ease(t, wideAt, 1.83);
  const stopped = p.stop + .56, melt = ease(t, p.thaw, .96);
  const clock = t - Math.max(0, Math.min(t, p.thaw + .42) - stopped);
  const ice = ease(t, p.stop, .78) * (1 - melt);
  const near = ease(t, p.stop - .52, 1.69);
  const pass = Math.max(p.pass, wideAt + 1.08);
  const relay = 5 * (1 - clamp((t - pass) / (p.stop - pass)));
  const positions = rooms.map(([x, y, r], i) => {
    if (!i) return [lerp(480 + 195 * pair, x, wide) - near * 25, lerp(234, y, wide) - near * 37,
      lerp(202 - pair * 21, r, wide) + near * 29];
    if (i === 1) return [lerp(168 + 85 * pair, x, wide) - near * 53, lerp(234, y, wide) - near * 12,
      lerp(110 + 48 * pair, r, wide)];
    if (i === 2) return [x - (1 - wide) * 158 - near * 43, y + 56 * (1 - wide), r - 10 * near];
    return [x - 45 * (1 - wide) - near * 17, y - (i === 3 ? 31 : 96) * (1 - wide) - near * 9, r];
  });
  if (pair) ancestors(c, t, p, positions, pair, wide, relay);
  const [x, y, r] = positions[0];
  c.save(); c.translate(x, y);
  const focus = ease(t, p.read - .34, 1.48) * (1 - ask);
  const follow = ease(t, p.build, p.wear - p.build + .36);
  const zoom = lerp(.48 + .52 * split + 1.08 * ask + .44 * focus, .39 * r / 200, reveal);
  c.save();
  c.translate(205 * ask * (1 - reveal) + (139 - 226 * follow) * focus, (18 - 11 * ask) * (1 - reveal));
  c.scale(zoom, zoom);
  faded(c, eggView, () => {
    c.scale(1 / .39, 1 / .39);
    shell(c, (1 - ice) * (melt + (1 - melt) * Math.exp(-(relay ** 2))));
  });
  bench(c, clock, p);
  c.restore();
  faded(c, ice, () => c.drawImage(cached("frost", frost), -r * 1.2, -r * 1.2, 2.4 * r, 2.4 * r));
  c.restore();
  const label = { size: 25, color: C.paper, halo: false, weight: 610 };
  const names = 1 - ease(t, wideAt, .64);
  // The coat passes behind the label's place as the room recedes.
  say(c, tr("妈妈的卵子", "Mother’s egg"), x, 461, { ...label, alpha: names * ease(t, p.egg + .69, .46) });
  say(c, tr("外婆的卵子", "Grandmother’s egg"), positions[1][0], 461, { ...label, alpha: names * ease(t, p.hers + .23) });
}
