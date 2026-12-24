// A vanishing ring. Follow one of the pieces all the way into a break in the
// host's DNA, then come back to that same view two billion years later.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { bacterium, mitochondrion } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dna, dnaThread } from "../molecules";
import { counts } from "./moving-counts";
import { fragment, pollen, receivingNucleus } from "./moving-pollen";

const { PI, cos, sin } = Math;
const turn = 2 * PI;
const warm = mix(C.proton, C.energy, .48);

export function paint(c: Pen, t: number, m: Moments) {
  const flower = ease(t, m("pollen", "二〇〇三年", "In two thousand and three"), .74);
  const answer = ease(t, m("moving") + .21, .78);
  const today = m("moving", "二十亿年前开始的搬家", "The move that began");
  const again = ease(t, today, .72);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  c.lineCap = c.lineJoin = "round";
  faded(c, 1 - flower, () => {
    const show = ease(t, m("lost", "一个线粒体破了", "A mitochondrion") - .52, 1.05);
    faded(c, 1 - show, () => genes(c, t, m));
    faded(c, show, () => repair(c, t, m, false));
  });
  faded(c, flower * (1 - answer), () => pollen(c, t, m));
  faded(c, answer * (1 - again), () => counts(c, t, m));
  faded(c, again, () => repair(c, t, m, true));
}

// The narrator counts all genes, including the 24 RNA genes. The engravings
// on the original loop stand for thousands. On the small loop every gene shows.
function genes(c: Pen, t: number, m: Moments) {
  const l = (zh: string, en: string) => m("lost", zh, en);
  const many = l("有几千个基因", "had thousands of genes"), now = l("现在", "Now there");
  const few = l("三十七个", "thirty-seven"), where = l("别的去哪了", "Where did the others");
  const gone = l("有的用不上", "Some weren't needed"), move = l("搬了家", "moved house");
  const small = ease(t, now, 1.18), recall = ease(t, where, .86);
  const start = m("lost"), rise = ease(t, start + .26, Math.max(1, many - start));
  const rx = lerp(222, 274, rise), ry = lerp(103, 132, rise);
  c.save();
  c.translate(480, 254 + 4 * sin(.78 * t));
  c.rotate(-.13 + .018 * sin(.47 * t));
  bacterium(c, 0, 0, 822, { t, width: 405, cut: 0, colour: warm, alpha: 1 - small * .83 });
  const rand = brushRandom(462);
  const arc = (i: number, n: number, x: number, y: number) => {
    const d = new Path2D();
    d.ellipse(0, 0, x, y, 0, turn * i / n, turn * (i + .92) / n);
    return d;
  };
  // Let the ghost of the long ring stay, so that "where?" can point back to it.
  const trace = 1 - .83 * small + .83 * recall;
  faded(c, trace * (1 - ease(t, gone, 1.64)), () => {
    line(c, oval(0, 0, rx, ry), C.ink, 24);
    line(c, oval(0, 0, rx, ry), C.paper, 21);
  });
  for (let i = 0; i < 222; i++) {
    const a = turn * (i + .5) / 222;
    const leaving = cos(a) > .45 && sin(a * 15) > -.17;
    const k = leaving ? ease(t, move + .13 * sin(4 * a), 1.39) : ease(t, gone + .95 * rand(), .94);
    const ink = leaving ? warm : [C.membrane, warm, C.ok][Math.floor(rand() * 3)];
    faded(c, trace * (leaving ? 1 - k ** 3 : 1 - k), () => {
      if (leaving) c.translate((274 + 38 * sin(a)) * k, -80 * k - 46 * sin(k * PI));
      const d = arc(i, 222, rx, ry);
      c.lineCap = "butt";
      line(c, d, ink, 18);
      line(c, d, wash(C.ink, .38), 6);
      // Ten fine cuts to each group, below the resolution of the wide shot.
      const step = turn / 2220 * Math.hypot(rx * sin(a), ry * cos(a));
      c.setLineDash([step * .21, step * .79]);
      line(c, d, wash(C.ink, .66), 17);
    });
  }
  faded(c, ease(t, now, .48), () => {
    const x = lerp(rx, 109, small), y = lerp(ry, 91, small);
    line(c, oval(0, 0, x, y), C.ink, 26);
    line(c, oval(0, 0, x, y), C.paper, 22);
    c.lineCap = "butt";
    for (let i = 0; i < 37; i++) {
      const d = arc(i, 37, x, y);
      line(c, d, i % 3 === 0 ? C.ok : C.membrane, 18);
      line(c, d, wash(C.paper, .34), 9);
    }
  });
  c.restore();
  const alpha = during(t, many, now + .55, .35);
  say(c, tr("几千个基因", "Thousands of genes"), 480, 254, { size: 43, weight: 700, alpha });
  const n = ease(t, few, .55);
  say(c, "37", 480, 238, { size: 64, weight: 700, alpha: n });
  say(c, tr("个基因", "genes"), 480, 291, { size: 27, weight: 600, alpha: n });
}

// The little loop in the shared drawing lies about one third of a length
// to the left. Turn the specimen to put that pole towards the nucleus.
function donor(c: Pen, t: number, tear: number) {
  c.save();
  c.translate(207, 308);
  c.rotate(-.26);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(119 + 34 * side * tear, 13 * tear * side);
    c.rotate(.32 * tear * side);
    c.translate(-119, 0);
    c.clip(new Path2D(`M122 -145L125 -65L104 -32L124 -22L113 1L130 16L113 40L128 59L113 142H${side * 400}V-145Z`));
    mitochondrion(c, 0, 0, 389, { t, angle: PI });
    c.restore();
  }
  const rng = brushRandom(790);
  faded(c, Math.sin(PI * clamp(tear * .8)), () => {
    for (let i = 0; i < 36; i++) {
      dot(c, 117 + (rng() - .5) * 98 * tear, (rng() - .5) * (82 + 202 * tear),
        1 + 2.2 * rng(), i % 2 ? C.proton : C.energy);
    }
  });
  c.restore();
}

const cutaway = () => cached("nucleus-window", () => plate(430, 430, c => {
  c.translate(215, 215);
  const pane = oval(0, 0, 210);
  fill(c, pane, C.water);
  c.clip(pane);
  bloom(c, 127, -143, 154, 118, C.membrane, .17, 29);
  bloom(c, -128, 192, 172, 114, C.machine, .21, 72);
  bloom(c, -149, -123, 101, 76, C.machine, .14, 32);
  bloom(c, 27, 12, 141, 115, C.paper, .64, 20);
  const coils = [
    "M-214 -48C-107 -36 -153 -171 -88 -146S-67 -63 -20 -99C38 -144 -20 -180 83 -166S135 -96 199 -133",
    "M-190 -101Q-153 -82 -133 -122C-94 -210 -114 -116 -63 -157S66 -70 120 -137S167 -55 214 -96",
    "M-221 48C-170 32 -183 111 -129 97S-68 184 -109 166C-199 127 -26 119 54 169S156 48 216 97",
    "M-183 129C-153 89 -113 124 -126 151S16 182 43 134C90 51 97 147 161 94S153 58 213 75",
  ];
  for (const d of coils) dnaThread(c, d, 4.2, { alpha: .115 });
  grain(c, pane, .23);
}));

function repair(c: Pen, t: number, m: Moments, today: boolean) {
  const l = (zh: string, en: string) => m("lost", zh, en);
  const breakAt = l("破了", "breaks"), leak = l("漏出一截", "a bit of DNA leaks out");
  const chance = l("碰巧", "By chance"), inside = l("细胞核里的", "in the nucleus too");
  const snap = l("也断了一处", "there's a break");
  const patch = today ? m("moving", "二十亿年前开始的搬家", "The move that began") : l("修补的时候", "when it gets repaired");
  const land = today ? m("moving", "到今天", "years ago still") : l("缝了进去", "stitched in");
  const zoom = ease(t, chance + .5, 2.8), tear = ease(t, breakAt, .67);
  const clear = lerp(leak, chance, .52), escape = ease(t, leak, chance - leak);
  const enter = chance + .95;
  const glide = (from: number, to: number) => .5 - .5 * cos(PI * clamp((t - from) / (to - from)));
  const cross = glide(enter, patch);
  const apart = ease(t, snap, .78), join = ease(t, patch + .13, Math.max(.8, land - patch + .08));
  const seal = ease(t, land, .54);
  const end = today ? m("address") : m("pollen", "二〇〇三年", "In two thousand and three");
  // Interpolate field of view to keep both chromosome ends in the frame.
  const close = 1 / lerp(1, .474, zoom) + .24 * ease(t, land - .7, end - land + .7);
  const offset = 1 - zoom;
  camera(c, 734 - 254 * offset, lerp(248, 270, offset) - 29 * join, close, () => {
    if (zoom < 1) {
      mitochondrion(c, 91, 4, 254, { angle: .48, alpha: .25, t: t + 1 });
      mitochondrion(c, 432, 545, 230, { angle: .64, alpha: .29, t });
      donor(c, t, tear);
    }
    const open = during(t, enter - .26, patch - .39, .56);
    const axis = receivingNucleus(c, 734, 235, 504, t * .43, 6, open, .63 + .37 * zoom);
    // Clear a window in the chromatin. The break and the escaping bit
    // are at the same magnification by the time the two meet.
    faded(c, ease(t, Math.min(chance, snap - .54), .96), () => {
      c.drawImage(cutaway(), 519, 20, 430, 430);
      c.save();
      c.translate(734, 219);
      const gap = (59 - 14 * seal) * apart, tilt = .108 * apart * (1 - join);
      for (const s of [-1, 1]) {
        c.save();
        c.translate(s * gap, s * tilt * 73);
        c.rotate(s * tilt);
        const seq = s < 0 ? "CGATGCAGT" : "GCATTCAAG";
        dna(c, [[s < 0 ? -135 : 0, 0], [s < 0 ? 0 : 135, 0]], { seq });
        c.restore();
      }
      c.restore();
    });
    const loose = 1 - join;
    // Round the severed tip edge-on, turn onto the pore's axis, then
    // drift below the chromosome until the repair.
    const rise = glide(leak, clear), turn = glide(clear, chance + .35);
    const aim = glide(chance + .54, enter + .12);
    const x = lerp(322 - 10 * rise + 144 * turn, 710, cross);
    const past = ease(x, 578, 132);
    const path = 235 + (Math.min(x, 590) - 734) * Math.tan(axis);
    const drift = lerp(lerp(274, 134, rise), path, glide(chance, enter));
    const y = lerp(drift, 312 + 3 * sin(t * 2), past);
    const angle = lerp(-.85 + .13 * sin(t * 1.7), -PI / 2, turn);
    const length = 38 + 17 * escape + 35 * past;
    faded(c, ease(t, leak, .43), () => {
      c.translate(lerp(x, 734, join), lerp(y, 219, join));
      c.rotate(loose * lerp(lerp(angle, axis, aim), -.07 + .13 * sin(t * 1.7), past));
      fragment(c, length, seal);
    });
    if (seal) for (const side of [-1, 1]) {
      for (const row of [-1, 1]) {
        const x = 734 + 45 * side, y = 219 + 18 * row;
        drawn(c, `M${x} ${y}h${side * 14 * (1 - seal)}`, 14, seal, C.proton, 3.4);
        dot(c, x, y, 1.8 + 4 * sin(PI * seal), warm);
      }
    }
  });
  if (today) return;
  say(c, tr("线粒体", "Mitochondrion"), 172, 178, { size: 24, weight: 600, alpha: during(t, breakAt - .43, chance, .39) });
  say(c, tr("细胞核", "Nucleus"), 480, 98, { size: 26, weight: 600, alpha: during(t, Math.max(chance + 1.75, inside), patch + 1.4) });
}
