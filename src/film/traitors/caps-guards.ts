// Two patrols. Inside, the guard binds away from the damage. Outside, a
// fragment from inside each cell is held up to the passing T cell.
import { tr } from "../../i18n";
import { line, type Pen } from "../../sims/illustration";
import { badge, crumbs, scout } from "./patrol-art";
import { animalCell } from "../cells";
import type { Moments } from "../film";
import { C, camera, clamp, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { chain, dna, letter } from "../molecules";
import { lobe, type Point } from "../molecules-art";

const { sin, cos, PI } = Math;

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("guards", zh, en);
  return {
    start: m("guards"), protein: a("有一种蛋白质", "there's a protein"), guard: a("p53", "p53"),
    damage: a("DNA 坏了", "If the DNA is damaged"), stop: a("它能让细胞", "it can make the cell"),
    fix: a("停下来修", "stop and fix it"), bad: a("坏得太厉害", "If the damage is too bad"),
    death: a("它还能让", "it can tell"), die: a("去死", "to die"),
    half: a("大约一半", "In about half"), cancers: a("人类癌症", "human cancers"),
    watch: a("这位巡逻的", "this guard"), fail: a("自己也坏了", "is broken too"),
    outside: a("外面", "And outside"), immune: a("还有免疫系统", "there's your immune system"),
    cells: a("你的细胞", "Nearly all your cells"), make: a("自己造的蛋白质", "your cells chop up"),
    cut: a("切成小片", "some of the proteins"), lift: a("举在外面", "hold the little pieces"),
    scout: a("巡逻的 T 细胞", "T cells go by"), check: a("挨个看过去", "checking one cell"),
    new: a("哪一片从来没见过", "And if they find"), trouble: a("就要追究", "there's trouble"),
  };
}
type Plan = ReturnType<typeof plan>;

// Two pairs of lobes. Losing the fit leaves a gap between guard and DNA.
function p53(c: Pen, t: number, x: number, y: number, width: number, broken = 0) {
  c.save();
  c.translate(x, y);
  c.scale(width / 210, width / 210);
  for (const i of [-1, 1]) for (const j of [-1, 1]) {
    const loose = i === 1 && j === 1 ? broken : 0;
    c.save();
    c.translate(i * 45 + 27 * loose, j * 34 - 10 + 2 * sin(t + i) - 24 * loose);
    c.rotate(.08 * i * j - .73 * loose);
    lobe(c, "guard" + j, "M-43-2Q-48-34-15-36L21-36Q48-31 43 4Q41 38 9 34L-12 34Q-42 31-43-2Z",
      [-46, -37, 45, 36], 54 + j, mix(C.ok, C.membrane, .38 + j * .14), "M-31-10Q-16-28 9-24M2 26Q27 26 29 8");
    c.restore();
  }
  c.restore();
}

function inside(c: Pen, t: number, p: Plan) {
  const enter = ease(t, p.start, p.protein - p.start);
  const back = ease(t, p.death, (p.die - p.death) * .73);
  const close = enter * (1 - back);
  const age = Math.min(t, p.stop);
  const dying = ease(back, .52, .48);
  faded(c, 1 - dying, () =>
    animalCell(c, 480, 265, 473 + 407 * close, { t: age, cut: 1 - .99 * close }));
  faded(c, dying, () => {
    for (const s of [-1, 1]) {
      animalCell(c, 480 + s * (596 - 86 * back), 265 + s * 53, 429, { t: t + s, cut: .35, alpha: .36 });
    }
    c.translate(480, 265);
    const begin = lerp(p.death, p.die, .46);
    const foldTime = clamp((t - begin) / Math.max(1.12, p.half - begin + .28));
    faded(c, 1 - ease(foldTime, .15, .49), () =>
      animalCell(c, 0, 0, 473 * (1 - .83 * foldTime), { t }));
    crumbs(c, 0, 0, 380, ease(foldTime, .21, .91));
  });
  faded(c, ease(enter, .5, .5) * (1 - ease(back, 0, .55)), () => {
    c.translate(480, 265);
    c.scale(.22 + close * .78, .22 + close * .78);
    c.translate(-480, -265);
    const come = ease(t, p.protein, .84), hurt = ease(t, p.damage, .47);
    const repair = ease(t, lerp(p.stop, p.fix, .46), Math.max(.57, (p.fix - p.stop) * .65));
    const tooMuch = ease(t, p.bad, .53);
    const pause = ease(t, p.stop, .54);
    const y = 298 + 3 * sin(age * 1.8);
    const x = lerp(290 + 22 * sin(t * 1.6), 353, pause), py = y - 138 + 25 * pause;
    const pitch = 45, seq = "GGATTACGGTACAGT";
    const gapX = 480 + pitch * 2;
    dna(c, [[480 - 7.5 * pitch, y], [480 + 7.5 * pitch, y]], {
      seq, twist: 1 - ease(t, p.protein, 1.29),
      mark: (i, row) => {
        if (i === 9 && row === 0) return { missing: repair < 1 ? hurt : 0, highlight: repair };
        if ([1, 7, 8, 12, 13].includes(i)) return { missing: tooMuch };
      },
    });
    if (repair > 0 && repair < 1) {
      letter(c, gapX + 42 * (1 - repair), y - pitch * .59 - 104 * (1 - repair), pitch,
        { base: seq[9], alpha: ease(repair, 0, .31), angle: .33 * (1 - repair), highlight: ease(repair, .73, .27) });
    }
    faded(c, hurt * (1 - repair), () => ring(c, gapX, y - 28, 32, 36, hurt));
    faded(c, tooMuch, () => {
      for (const i of [1, 7.5, 12.5]) {
        const dx = 480 + pitch * (i - 7);
        line(c, `M${dx + 11} ${y - 75}l-21 59 21 21 -23 71`, C.selfish, 5.3);
      }
    });
    faded(c, come, () => p53(c, t, x, py - 66 * (1 - come), 188));
    say(c, "p53", x, py - 100, { weight: 700, size: 31, alpha: ease(t, p.guard, .42) });
    say(c, tr("暂停分裂", "Division paused"), 480, 434, {
      size: 27, weight: 670, alpha: during(t, p.stop, p.bad + .58),
    });
  });
}

function broken(c: Pen, t: number, p: Plan) {
  const stop = ease(t, p.fail, .46);
  const arrive = ease(t, p.cancers, .7);
  const x = 665;
  const text = { weight: 680, halo: false };
  say(c, "≈ 50%", lerp(480, 232, arrive), 229, { ...text, size: 64, color: C.selfish });
  say(c, tr("人类癌症", "of human cancers"), 232, 297, { ...text, size: 29, alpha: arrive });
  faded(c, arrive, () => {
    const y = 232 - 31 * stop + 3 * sin(t * 1.5);
    dna(c, [[466, 380], [836, 380]], { seq: "GGTACAGT", t });
    p53(c, t, x + 29 * stop, y, 293, stop);
    say(c, "p53", x + 29 * stop, y - 142, { ...text, size: 34, alpha: ease(t, p.watch, .37) });
    faded(c, stop, () => {
      for (const s of [-1, 1]) line(c, `M${x - 15 * s} 279l${30 * s} 31`, C.selfish, 6);
    });
  });
}

// Three fragments cut from one chain. Only the middle piece comes to
// the surface, still in its original order, on a presenting protein.
const pieces = ["TSQGIA", "TFNSLGQT", "TASDGL"];
const centres = [167, 480, 793];

function display(c: Pen, t: number, i: number, appear: number, cut: number, raise: number) {
  const home = centres[i], size = 311;
  const phase = t + 1.61 * i;
  animalCell(c, home, 487, size, { t: phase, cut: .17 + .58 * raise });
  const y = lerp(406, 283, raise);
  faded(c, ease(raise, .27, .72), () => badge(c, home, y + 58, 1.35, i === 2));
  const seq = i === 0 ? pieces[1] : i === 1 ? "SGTLNSAT" : "TAFDEYGN";
  const middle: Point[] = Array.from(seq, (_, j) =>
    [home + (j - 3.5) * 11.7, y + 4 * cos((j - 3.5) * .56)]);
  if (cut < 1) {
    for (const d of [-1, 1]) {
      const start = middle[d < 0 ? 0 : 7];
      const tail = pieces[d + 1];
      const separate = ease(cut, .03, .62);
      let [x, v] = start;
      const points: Point[] = Array.from(tail, (_, j) => {
        const angle = -.05 + .23 * j;
        x += d * (11.7 * cos(angle) + (j ? 0 : 11 * separate));
        v += 11.7 * sin(angle) + (j ? 0 : 32 * separate);
        return [x, v];
      });
      line(c, `M${start.join(" ")}L${points[0].join(" ")}`, wash(C.ink, appear * (1 - ease(cut, 0, .19))), 3);
      chain(c, d < 0 ? points.reverse() : points, 6.3, { seq: tail, t, alpha: appear * (1 - ease(cut, .68, .32)) });
    }
  }
  chain(c, middle, lerp(6.3, 7.3, raise), { seq, t, alpha: appear * (1 - ease(raise, .27, .72)) });
}

function outside(c: Pen, t: number, p: Plan) {
  const start = ease(t, p.cells - .48, p.make - p.cells + .5);
  const cut = clamp((t - p.cut) / Math.min(1.14, p.lift - p.cut));
  const raise = ease(t, p.lift, Math.min(1, p.scout - p.lift));
  const others = ease(t, p.lift, .84);
  const wide = ease(t, p.lift + .16, p.check - p.lift - .16);
  const close = start * (1 - wide);
  const across = lerp(p.check, p.new, .57);
  const last = p.new + .22;
  const look = ease(t, p.new + .23, .55);
  const zoom = 1 + 1.76 * close;
  faded(c, 1 - look, () => {
    camera(c, 480 - 313 * close, 270 + (115 - 46 * raise) * close, zoom, () => {
      for (let i = 0; i < 3; i++) {
        display(c, t, i, i ? others : ease(t, p.make, .44), i ? 1 : cut, i ? others : raise);
      }
      faded(c, during(t, p.immune, p.make, .77), () => scout(c, t, 261 + 74 * start, 142 - 29 * start, 212));
      const move = (a: number, b: number) => .5 - .5 * cos(PI * clamp((t - a) / (b - a)));
      const x = centres[0] - 310 * (1 - move(p.scout, p.check - .15))
        + 313 * (move(p.check + .06, across) + move(across, last));
      const up = Math.min(...centres.map(u => Math.abs(u - x)));
      const y = 153 - 24 * ease(up, 0, 128) - 23 * ease(x, 608, 150);
      scout(c, t, x, y, 196);
      say(c, tr("T 细胞", "T cell"), x + 203, y, {
        size: 30, weight: 680, alpha: during(t, p.scout + .5, across + .2, .37),
      });
    });
  });
  // Hold a normal piece beside the unfamiliar one at the same scale.
  faded(c, look, () => {
    const die = clamp((t - Math.max(p.trouble, p.new + 1.48)) / 1.36);
    for (const odd of [false, true]) {
      const x = odd ? 675 : 285, k = odd ? die : 0;
      const size = 214 * (1 - .81 * k);
      faded(c, 1 - ease(k, .16, .51), () => {
        animalCell(c, x, 366, size, { t: t + x });
        badge(c, x, 366 - size * .44, 2.33 * (1 - k), odd);
        say(c, odd ? tr("陌生的小片", "Unfamiliar piece") : tr("正常的小片", "Familiar piece"),
          x, 59, { size: 30, weight: 660 });
      });
      if (odd) crumbs(c, x, 366, 213, ease(k, .17, .93));
    }
  });
}

export function guards(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const gone = ease(t, p.half, .78), out = ease(t, Math.max(p.outside, p.fail + 1.53), .61);
  faded(c, 1 - gone, () => inside(c, t, p));
  faded(c, gone * (1 - out), () => broken(c, t, p));
  faded(c, out, () => outside(c, t, p));
}
