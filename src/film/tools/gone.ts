// The message disappears. The fit between two shapes survives.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { css } from "../../sims/lib";
import { antibody, nucleus, spike, virus } from "../cells";
import { scout } from "../traitors/patrol-art";
import { blue, edge, oval, pale, surface } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { membrane } from "../membrane";
import { chain, dna, letter, ribosome, slip } from "../molecules";
import { lobe, ribbon, type Point } from "../molecules-art";

const { cos, sin, PI } = Math;

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("gone", zh, en);
  return {
    start: m("howlong"), days: m("gone"),
    enzymes: a("到处是专门拆纸条的", "full of machinery"), many: a("读上许多遍", "The slip gets read"),
    last: a("最后还是拆掉", "and in the end"), closed: a("它进不了细胞核", "It doesn't get into"),
    own: a("也不会写进", "and it isn't written"), before: a("上一集里", "In the last episode"),
    retro: a("有些病毒", "some viruses"), copy: a("抄回 DNA", "copy their letters"),
    brings: a("它们自带", "they bring"), alone: a("这张纸条，没有", "This slip doesn't"),
    absent: a("没有。", "doesn't."),
    stays: a("留下来的", "What stays"), immune: a("是另一样东西", "something else"),
    seen: a("碰巧抓得住", "happen to fit"), grip: a("会分裂出一大群", "multiply into a crowd"),
    few: a("其中一些", "and some of them"), memory: a("替你记着", "to remember"),
    real: a("等真的病毒来了", "When the real virus comes"), exam: a("这场考试", "they've already"),
    end: m("wanted"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const past = ease(t, p.before, .77), tissue = ease(t, p.immune, .73);
  if (past < 1) cell(c, t, p);
  faded(c, past, () => c.drawImage(ground(), 0, 0, W, H));
  if (tissue < 1) faded(c, past * (1 - tissue), () => comparison(c, t, p));
  faded(c, tissue, () => recall(c, t, p));
}

// An oblique piece of the rim, with the nucleus further in, to the right.
function inside(c: Pen, t: number, pan: number) {
  c.drawImage(ground("water"), 0, 0, W, H);
  c.drawImage(cached("cytoplasm", () => plate(1140, H, q => {
    bloom(q, 53, 242, 220, 431, C.membrane, .19, 27);
    bloom(q, 937, 444, 402, 228, C.membrane, .21, 87);
    bloom(q, 460, 275, 346, 253, C.paper, .63, 32);
    bloom(q, 1094, 23, 290, 156, C.machine, .21, 31);
    const r = brushRandom(73);
    for (let i = 0; i < 720; i++) {
      const x = r() * 1140, y = r() * H, size = .8 + 5 * r() ** 4;
      dot(q, x, y, size, wash(i % 3 ? C.machine : C.card, r() * .19));
      if (size > 5) line(q, oval(x, y, size), wash(blue, .13), .8);
    }
    grain(q, new Path2D("M0 0H1140V540H0Z"), .16);
  })), -pan * .38, 0, 1140, H);
  faded(c, .72, () => {
    c.translate(-pan, 0);
    const cx = 675, cy = 593, r = 673;
    const outside = new Path2D();
    outside.moveTo(0, 0);
    outside.arc(cx, cy, r, -PI / 2 - .4, -PI / 2 - 1.62, true);
    fill(c, outside, wash(C.card, .63));
    membrane(c, { x0: -1090, x1: -274, thick: 32, t, along(s) {
      const nx = sin(s / r), ny = -cos(s / r);
      return { x: cx + r * nx, y: cy + r * ny, nx, ny };
    } });
  });
}

function cell(c: Pen, t: number, p: Plan) {
  const wide = ease(t, p.days, 1.89), near = ease(t, p.closed + .5, .78);
  const pan = wide * 153 + near * 306;
  inside(c, t, pan);
  faded(c, near, () => {
    const x = 1083 - pan, y = 270;
    c.translate(x, y);
    for (let j = 0; j < 4; j++) {
      const arc = new Path2D();
      arc.arc(0, 0, 216 + j * 15, -.79 + j * .09, 1.55 - .19 * j);
      line(c, arc, wash(blue, .29), 7);
      line(c, arc, C.water, 3.6);
    }
    nucleus(c, 0, 0, 409, { t: t * .48 });
    // Let the chromatin resolve into one intact piece of the double helix.
    const sharp = ease(t, p.own, .7);
    faded(c, .71 + .29 * sharp, () => {
      c.clip(oval(0, 0, 170));
      c.drawImage(cached("detail", () => plate(400, 260, q => {
        for (let j = 0; j < 5; j++) bloom(q, 200, 130, 139, 77, C.water, .62, 7 + j);
        grain(q, oval(200, 130, 144, 81), .12);
      })), -200, -130, 400, 260);
      dna(c, u => [-142 + 284 * u, -28 * sin(PI * (u - .5))], { seq: "CGTTAGGACTAAGCTTA", twist: 1, t: .43 * t });
    });
    const name = ease(t, p.closed + .73, .6);
    faded(c, name, () => {
      line(c, "M-278 -92h48l38 28", C.inkSoft, 1.7);
      say(c, tr("细胞核", "Nucleus"), -290, -92, { size: 31, weight: 650, align: "right" });
    });
    faded(c, sharp, () => {
      line(c, "M-278 55h87l43-23", C.paper, 5);
      line(c, "M-278 55h87l43-23", C.inkSoft, 1.7);
      say(c, tr("你的 DNA", "Your DNA"), -290, 55, { size: 31, weight: 650, align: "right" });
    });
  });
  faded(c, during(t, p.days + .25, p.last + .15, .47), () => days(c, t, p));
  // Leave half a second of clear cytoplasm after the last bite.
  faded(c, 1 - ease(t, p.closed - .1, .1), () => {
    const focus = ease(t, p.last - .54, 1.11);
    c.translate(475 - 133 * wide + 108 * focus, 351 - 29 * wide - 52 * focus + 3 * sin(t * 1.36));
    c.scale(1 + .37 * focus, 1 + .37 * focus);
    read(c, t, p);
    say(c, tr("信使 RNA", "Messenger RNA"), 0, 106, {
      size: 27, weight: 650, color: blue, alpha: ease(t, p.start + .55, .32) * (1 - ease(t, p.days, .43)),
    });
  });
}

function days(c: Pen, t: number, p: Plan) {
  c.translate(748, 214);
  c.save();
  c.translate(0, 26 * ease(t, p.days + .72, .86));
  c.rotate(-.052);
  c.drawImage(cached("calendar", () => plate(268, 196, q => {
    const page = new Path2D("M10 22H258V178Q251 185 223 183H10Z");
    fill(q, page, C.card);
    line(q, "M13 187Q111 191 257 187M16 191H254", C.inkSoft, 1.2);
    q.save(); q.clip(page);
    bloom(q, 216, 143, 122, 85, C.energy, .23, 31);
    fill(q, "M0 20H268V61H0Z", mix(C.selfish, C.machine, .31));
    grain(q, page, .46);
    q.restore();
    line(q, page, C.ink, 2);
    for (const x of [51, 217]) {
      dot(q, x, 38, 7, C.ink);
      const clip = `M${x - 15} 21q0-27 11-12q5 5 4 29`;
      line(q, clip, C.ink, 6);
      line(q, clip, C.paper, 2.7);
    }
    for (let i = 0; i < 21; i++) {
      q.fillStyle = wash(C.machine, .16);
      q.fillRect(23 + i % 7 * 32, 73 + Math.floor(i / 7) * 35, 28, 29);
    }
  })), -134, -98, 268, 196);
  const count = 14 * clamp((t - p.days - .89) / (p.last - p.days - .89));
  for (let i = 0; i < count; i++) {
    const x = -97 + i % 7 * 32, y = -10 + Math.floor(i / 7) * 35;
    drawn(c, `M${x - 9} ${y - 9}l18 18m-18-1l20-19`, 56, count - i, blue, 3.1);
  }
  c.restore();
  say(c, tr("几天到几个星期", "Days to weeks"), 0, 193, { size: 37, weight: 720, halo: false });
}

// The short example from the shared reader. One triplet is one step.
// Several readers can use the very same strip before the enzymes cut it.
const note = "AUGGCUUAUGGA", pitch = 31, step = 3.36 * pitch;
const width = 3 * step + 3 * pitch;

function read(c: Pen, t: number, p: Plan) {
  const first = lerp(p.start, p.days, .46), last = p.last - .47;
  // An incoming reader is already settling onto the left end when the
  // outgoing one opens and lifts off the right. No reader travels back.
  let active = -1;
  for (const [a, b] of [[p.start - .41, first], [first - .63, p.days], [p.days - .66, last]]) {
    if (t < a || t >= b + .76) continue;
    const u = clamp((t - a - .39) / (b - a - .58));
    if (t < b && t > a + .55) active = Math.min(3, Math.floor(4 * u));
    reader(c, t, u, a, b);
  }
  const ready = ease(t, p.enzymes, .61), take = ease(t, p.last - .88, .87);
  const bites = 4 * clamp((t - p.last) / (p.closed - p.last));
  const count = Math.min(3, Math.floor(bites)), phase = bites - count;
  const firstBase = 3 * count, left = -width / 2 + count * step;
  const cut = ease(phase, .24, .2);
  // Keep the ribbon in one piece until the jaws actually meet.
  slip(c, [[left, 0], [width / 2, 0]], { seq: note.slice(firstBase), grouped: 1, alpha: 1 - cut,
    mark: i => ({ highlight: Math.floor(i / 3) + count === active ? 1 : 0 }) });
  if (count < 3 && cut > 0)
    slip(c, [[left + step, 0], [width / 2, 0]], { seq: note.slice(firstBase + 3), grouped: 1, alpha: cut });
  const loose = ease(phase, .41, .59);
  if (cut > 0) for (let j = 0; j < 3; j++) {
    letter(c, left + (j + .5) * pitch - (59 + j * 21) * loose, (j === 1 ? -91 : 64 + j * 13) * loose,
      pitch * (1 - .32 * loose), { base: note[firstBase + j], up: true, angle: (j - .6) * loose,
        alpha: cut * (1 - ease(loose, .35, .65)) });
  }
  const next = count === 3 ? 0 : ease(phase, .57, .43);
  const x = lerp(-143, left + 3 * pitch + step * next, take);
  const y = (1 - take) * (112 + 5 * cos(t));
  const snap = ease(phase, .03, .26) * (1 - ease(phase, .4, .25));
  faded(c, ready * (1 - ease(bites, 3.6, .4)), () => jaws(c, x, y, snap));
  say(c, tr("拆 RNA 的酶", "RNA cutter"), 9, 116, {
    size: 26, color: edge(C.selfish), weight: 640, alpha: ready * (1 - take),
  });
}

function jaws(c: Pen, x: number, y: number, snap: number) {
  const rust = mix(C.selfish, C.proton, .27);
  c.save(); c.translate(x - 105, y);
  for (const side of [-1, 1]) {
    c.save(); c.scale(1, side); c.rotate(-.46 * (1 - snap));
    lobe(c, "rna-jaw", "M-9 4Q-39-17-16-34Q1-50 23-35C55-42 84-33 111-24L104 2L92-12L79-6L62-13Q43-8 21-9Q9 6-9 4Z",
      [-27,-43,112,6], 113, side < 0 ? rust : mix(rust, C.paper, .16), "M13-36Q29-21 16-7M40-33Q65-19 91-21");
    c.restore();
  }
  dot(c, 0, 0, 12, edge(rust)); dot(c, 0, 0, 7, C.proton);
  c.restore();
}

function reader(c: Pen, t: number, u: number, a: number, b: number) {
  const dock = ease(t, a, .65), off = ease(t, b, .7);
  const open = 1 - dock + off;
  const x = step * (ease(u, .09, .35) + ease(u, .46, .41) - 1) + 41 * off;
  const y = -82 * open;
  faded(c, ease(dock, 0, .72) * (1 - off), () => {
    ribosome(c, x, y, 181, { seq: "", t, open });
    const count = 4 * u;
    const path: Point[] = [];
    for (let i = 0; i < count; i++) {
      const d = count - i;
      path.push([x - 24 - 18 * d, y - 122 - 34 * open - 23 * d + sin(t + i) * 2]);
    }
    chain(c, path, 15, { seq: "MAYG", t, alpha: 1 - ease(t, b - .09, .5) });
  });
}

// A different envelope and its cargo, as in the previous episode's
// provirus figure. Two strands of RNA and the machine ride inside.
function retrovirus(c: Pen, t: number, focus: number) {
  const r = 145;
  surface(c, oval(0, 0, r), r, r, pale(C.machine, .8));
  membrane(c, { x0: 0, x1: 2 * PI * r, thick: 19, t, along(s) {
    const nx = sin(s / r), ny = -cos(s / r);
    return { x: r * nx, y: r * ny, nx, ny };
  } });
  for (let i = 0; i < 13; i++) {
    c.save(); c.rotate(i * 2 * PI / 13); c.translate(0, -164);
    const head = new Path2D("M-4 20V3C-29 4-24-27 0-16C24-27 29 4 4 3V20Z");
    surface(c, head, 22, 22, pale(C.machine, .18), false);
    line(c, head, edge(C.machine), 2);
    line(c, "M-14-6Q-10-1-5-2M-14-10Q-9-5-5-6M5-1Q15-2 16-9M6-5Q11-6 12-10", wash(C.ink, .59), .91);
    c.restore();
  }
  for (const y of [-64, -31]) {
    const d = `M-108 ${y + 20}q26-57 62-18t65 1t76-5`;
    ribbon(c, d, 10);
  }
  copier(c, 0, 56, .89, t);
  ring(c, 0, 56, 76, 53, focus);
}

// A crooked violet palm with a channel for the RNA and emerging DNA.
const violet = css("--act1");
function copier(c: Pen, x: number, y: number, size: number, t: number) {
  c.save(); c.translate(x, y);
  c.scale(size, size); c.rotate(.04 * sin(t * 1.41));
  lobe(c, "reverse-palm", "M-62-7Q-69-47-44-46Q-27-49-26-26L-17-5Q11 0 20-19Q23-46 48-40Q66-28 54-7Q74 13 35 37Q-9 57-39 34Q-64 29-62-7Z",
    [-66,-50,64,48], 418, violet, "M-25-8Q-7 25 47 1M-38-19Q-33-31-44-40M32 34Q29 18 8 12");
  lobe(c, "reverse-thumb", "M-43 24Q-56 3-34-7L-8 0Q11 2 16 21Q8 39-10 37Z",
    [-50,-8,18,38], 52, mix(violet, C.paper, .25), "M-30 0Q-34 20-19 27");
  c.restore();
}

function comparison(c: Pen, t: number, p: Plan) {
  const lone = ease(t, p.alone, .48);
  faded(c, 1 - lone, () => {
    const focus = ease(t, p.brings, .68), x = 654, w = 432;
    c.save();
    c.translate(211, 247 + 3 * sin(.76 * t));
    retrovirus(c, t, focus);
    c.restore();
    say(c, tr("有些病毒", "Some viruses"), 211, 458, { size: 28, weight: 650 });
    // Use the example RNA and base pairing of sims/provirus.
    const seq = "AUGGCUAACGUU", rna = ease(t, p.retro, .76);
    const copy = clamp((t - p.copy) / Math.min(2.28, p.brings - p.copy));
    const first = clamp(copy / .78);
    const head = x + (w - w / seq.length) * (first - .5);
    slip(c, [[x - w / 2, 151], [x + w / 2, 151]], { seq, alpha: rna,
      mark: i => ({ highlight: first > 0 && first < 1 && i === Math.floor(first * seq.length) ? 1 : 0 }) });
    say(c, tr("病毒的 RNA", "Viral RNA"), x, 77, { size: 27, weight: 650, alpha: rna });
    // Follow the same violet outline out of the particle to the template.
    const carry = ease(t, p.copy - .77, .82);
    faded(c, ease(t, p.copy, .38), () => {
      const path = [[x - w / 2, 367], [x + w / 2, 367]] as const;
      const bases = seq.replaceAll("U", "T");
      // The first strand complements the viral RNA. Only then does the
      // second appear, with a T in each place where the RNA has a U.
      c.save();
      c.beginPath(); c.rect(x - w / 2 - 6, 300, (w + 12) * first, 131); c.clip();
      dna(c, path, { seq: bases, strands: [null, "old"] });
      c.restore();
      dna(c, path, { seq: bases, strands: ["old", null], alpha: ease(copy, .78, .22) });
      faded(c, during(copy, 0, .78, .12), () => line(c, `M${head} 189V343`, blue, 2));
      say(c, tr("抄出来的 DNA", "DNA copy"), x, 458, { size: 27, weight: 650 });
      say(c, tr("反向抄写机", "Copying enzyme"), x + 118, 252, {
        size: 25, align: "right", weight: 650, color: violet, alpha: focus,
      });
    });
    faded(c, ease(carry, 0, .31), () => copier(c, lerp(211, head, carry), lerp(303, 251, carry),
      lerp(.89, 1, carry), t));
  });
  faded(c, ease(t, p.alone + .15, .51), () => {
    const lose = ease(t, p.stays + .28, p.immune - p.stays);
    const y = 260 - lose * 19;
    slip(c, u => [116 + 728 * u, y + 26 * sin(u * 6 + .88 * t)], { seq: note, t, grouped: 1 });
    say(c, tr("疫苗里的纸条", "Vaccine mRNA"), 480, 138, { size: 30, weight: 650 });
    say(c, tr("没有反向抄写机", "No copying enzyme"), 480, 376, {
      size: 33, color: blue, weight: 680, alpha: ease(t, p.absent, .45),
    });
  });
}

function lymph() {
  return cached("lymph", () => plate(W, H, q => {
    q.drawImage(ground(), 0, 0, W, H);
    const r = brushRandom(38);
    for (let i = 0; i < 34; i++) {
      const x = r() * W, y = i % 2 ? r() * 115 : H - r() * 149;
      bloom(q, x, y, 100 + r() * 218, 48 + r() * 145, i % 3 ? C.selfish : C.machine, .064, i * 9 + 1);
    }
    for (let i = 0; i < 540; i++) {
      const x = r() * W, y = r() * H;
      dot(q, x, y, .41 + 3 * r() ** 3, wash(i % 2 ? C.machine : C.paper, .18));
    }
    grain(q, new Path2D("M0 0H960V540H0Z"), .28);
  }));
}

type Tip = "round" | "point" | "step";

// Register the spike on the end of the right arm of the Y. The other
// arm can rock without the binding face ever slipping off its target.
function lymphocyte(c: Pen, t: number, x: number, y: number, d: number, tip: Tip, turn = 0) {
  scout(c, t, x, y, d);
  const size = .66 * d, angle = .73 + .052 * sin(t * 1.4 + 1);
  const hinge = .735 * d;
  c.save(); c.translate(x, y); c.rotate(turn);
  antibody(c, 0, -hinge, size, { t, tip });
  // Different binding pockets sit at the very ends of the two arms.
  // The rounded blue one is inherited by all the daughters.
  if (tip !== "round") for (const side of [-1, 1]) {
    c.save();
    c.translate(.07 * size * side, -hinge - .03 * size);
    c.rotate(side * (.73 + .052 * sin(t * 1.4 + side)));
    c.scale(size / 100 * side, size / 100);
    c.translate(0, -51);
    const pocket = tip === "point" ? "M-15 0H-10L0-12L10 0H15" : "M-15 0H-10V-10H2V-5H10V0H15";
    const piece = pocket + "Q17 12 12 20Q5 23 0 19Q-6 22-12 20Q-18 10-15 0Z";
    fill(c, piece, tip === "point" ? C.energy : mix(C.selfish, C.paper, .15));
    line(c, piece, C.inkSoft, 1.7);
    line(c, "M-10 12Q0 17 10 12", wash(C.card, .72), 1.5);
    c.restore();
  }
  c.restore();
  const a = (.07 + .51 * sin(angle)) * size;
  const b = -hinge - (.03 + .51 * cos(angle)) * size;
  return { x: x + a * cos(turn) - b * sin(turn), y: y + a * sin(turn) + b * cos(turn), angle: turn + angle };
}

function recall(c: Pen, t: number, p: Plan) {
  c.drawImage(lymph(), 0, 0, W, H);
  const fit = ease(t, p.seen, Math.max(.61, p.grip - p.seen - .58));
  const divide = clamp((t - p.grip) / Math.max(1.65, p.few - p.grip + .32));
  const keep = ease(t, p.few + .92, .99);
  const other = ease(t, p.grip - .33, .6);
  faded(c, 1 - other, () => {
    lymphocyte(c, t, 182, 311, 193, "step");
    lymphocyte(c, t, 778, 311, 193, "point");
    say(c, tr("免疫细胞", "Immune cells"), 480, 462, { size: 30, weight: 660 });
  });

  // Four successive splits, first across, then down. Each new daughter
  // starts exactly on the matching parent and inherits its receptor.
  const spread = (i: number) => ease(4 * divide, i, 1);
  const a = spread(0), b = spread(1), h = spread(2), v = spread(3);
  const diameter = 193 - 28 * a - 54 * b - 22 * h - 33 * v;
  const rotate = PI / 2 - (.73 + .052 * sin(t * 1.4 + 1));
  for (let i = 15; i >= 0; i--) {
    const alive = i === 0 || i === 2 || i === 8;
    const show = i >= 8 ? v : i >= 4 ? h : i >= 2 ? b : i ? a : 1;
    if (!show || (!alive && keep === 1)) continue;
    const cx = 480 + (i & 1 ? 1 : -1) * a * 211 + (i & 4 ? 1 : -1) * h * 104;
    const cy = 311 - 23 * b + (i & 2 ? 1 : -1) * b * 105 + (i & 8 ? 1 : -1) * v * 53;
    const x = lerp(cx, i === 8 ? 341 : 135, alive ? keep : 0);
    const y = lerp(cy, i === 8 ? 319 : i === 2 ? 387 : 183, alive ? keep : 0);
    const size = lerp(diameter, i === 8 ? 188 : 112, alive ? keep : 0);
    faded(c, show * (alive ? 1 : 1 - ease(keep, 0, .52)), () => {
      const end = lymphocyte(c, t + (i === 8 ? 0 : i), x, y, size, "round",
        i === 8 ? keep * rotate : 0);
      if (i === 0 && other < 1) {
        const r = 147, u = (.601 + .9 * (1 - fit)) * r;
        spike(c, end.x + u * sin(end.angle), end.y - u * cos(end.angle), r, {
          angle: PI + end.angle, alpha: ease(t, p.seen, .43) * (1 - other),
        });
      }
      if (i === 8 && t >= p.real) {
        const arrive = ease(t, p.real, Math.max(.76, Math.min(1.49, p.exam - p.real)));
        const clock = t * .41, rock = .035 * sin((clock + 12) * 1.91);
        const sway = .026 * sin(12 * 7.1 + clock * .6), d = 307;
        const vx = end.x + (.48 * cos(rock) + .24 * .59) * d + 464 * (1 - arrive);
        virus(c, vx, end.y - .48 * sin(rock) * d, d, { t: clock, angle: -sway - rock });
      }
    });
  }
  say(c, tr("记忆细胞", "Memory cells"), 312, 55, {
    size: 33, weight: 670, color: blue, alpha: ease(t, p.memory - .36, .5),
  });
}
