// Follow the two ends independently: while the lettered feet stay together
// on the slip, the tips meet and the chain changes hands.
import { tr } from "../../i18n";
import { line, type Pen } from "../../sims/illustration";
import { complement } from "../../sims/ribosome-art";
import { burst } from "../battery/light-art";
import type { Moments } from "../film";
import { C, clamp, during, ease, faded, lerp, mix, say } from "../kit";
import { aminoAcid, chain, porter, ribosome } from "../molecules";
import type { Point } from "../molecules-art";
import { timer } from "../replicators/spiegelman-art";

// The first three words also open the long message in the next scene.
const pairs = [
  "AUGM", "GAAE", "GGCG", "UAUY", "GUAV", "AAAK", "AGUS", "UUUF", "CCUP",
  "UGGW", "ACUT", "GGAG", "GCUA", "GUUV", "UCUS", "GAUD", "CUUL", "AUCI",
  "UCAS", "UACY", "AAUN", "GUGV", "CGUR", "UUGL", "CAGQ", "UGCC", "CAUH",
];
export const words = pairs.map(pair => ({
  word: pair.slice(0, 3), amino: pair[3],
  anticodon: [...pair.slice(0, 3)].map(base => complement[base]).join(""),
}));

const example = words.map(w => w.amino).join("");
// The long message and the growing chain share one sequence. The final
// stretch matches the close-up of UAA that follows.
const last = ["UCUS", "CCUP", "GGUG", "UCCS", ...pairs.slice(0, 7)];
const coding = Array.from({ length: 300 - last.length }, (_, i) => pairs[i % pairs.length]).concat(last);
const message = "UCUCCUGGUUCC" + coding.map(pair => pair.slice(0, 3)).join("") + "UAACCGGAUACU";
const complete = coding.map(pair => pair[3]).reverse().join("");

export function reading(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("ribosome", zh, en);
  const begin = at("从这里开始", "It starts here"), three = at("三个字母，对上了", "Three letters");
  const match = at("对上了", "and they match"), next = at("下一个词", "Next word");
  const enter = at("又来一个", "next porter"), touch = at("两颗珠子", "The two beads");
  const join = at("接上了", "and they're joined"), free = at("松开手", "lets go");
  const move = at("纸条往前", "The slip moves"), out = at("它就走了", "the empty porter leaves");
  const repeat = at("再来一个", "Here comes another"), hurry = at("细菌里", "In bacteria");
  const rate = at("一秒钟", "more than ten"), long = at("几百颗", "A chain of several hundred");
  const minute = at("不到一分钟", "less than a minute");

  // Play the first step at speaking pace. Each repeat takes less time. Once
  // even the letters are too small to see, follow the length of chain instead.
  const onward = clamp((t - repeat) / (long - repeat));
  const cycles = 5 * (.4 * onward + .6 * onward ** 2);
  const first = t < repeat, step = first ? 1 : 2 + Math.floor(cycles), phase = cycles % 1;
  const beat = (at: number, duration: number, from: number, span: number) =>
    first ? ease(t, at, duration) : ease(phase, from, span);
  const arrive = beat(enter, Math.min(1.15, touch - enter), 0, .32);
  const come = beat(touch, Math.min(1, join - touch), .28, .18);
  const bond = beat(join, .45, .46, .09), letGo = beat(free, .7, .52, .14);
  const shift = beat(move, Math.min(1.15, out - move), .61, .39);
  const leave = beat(out, .8, .8, .2);
  const open = ease(t, m("ribosome") + .38, .85), far = ease(t, hurry, .85 * (long - hurry));
  const run = lerp(hurry, long, .5), see = ease(t, run - .25, .42);
  const x = lerp(480, 795, far), y = 427 + 22 * far, size = lerp(584, 198, far);
  const elapsed = clamp((t - run) / (minute + .38 - run));
  const length = lerp(4, complete.length, elapsed);
  // Advance one triplet per bead, keeping only the visible stretch of paper.
  const codon = lerp(step + 3 + shift, 3 + length, see);
  const left = Math.max(0, Math.floor(codon) - 18);
  const seq = message.slice(3 * left, 3 * (Math.ceil(codon) + 14));
  const active = (step + 3 - left) * 3;
  const on = Number(during(t, begin, next + .4) >= .5), onNext = Number(first && during(t, next, touch + .48) >= .5);
  const ready = ease(t, three, match - three + .4);
  ribosome(c, x, y, size, {
    t, cut: open * (1 - ease(far, .52, .48)), seq, codon: codon - left,
    mark: i => ({ highlight: i >= active && i < active + 3 ? on : i >= active + 3 && i < active + 6 ? onNext : 0 }),
    inside(c, { seats, pitch: p, tunnel }) {
      faded(c, see, () => {
        // Feed new beads out through the lip, behind the front of the
        // machine. Each bead keeps its colour as it travels along the bends.
        const [a, b] = tunnel(.94);
        c.translate(a - 765, b - 300);
        const n = Math.ceil(length);
        const points = Array.from({ length: n }, (_, i): Point => {
          const [x, y] = trail[i], [px, py] = i ? trail[i - 1] : [765, 315];
          const u = lerp(x, px, n - length);
          const slack = Math.min(1, (765 - u) / 150) * Math.sin(.014 * u - t * 2.7);
          return [u, lerp(y, py, n - length) + 8 * slack];
        });
        chain(c, points, 6.75, { seq: complete.slice(-n) });
      });
      if (see === 1) return;
      const [[left, feet], [right]] = seats, slide = (right - left) * shift;
      const height = feet - 5.54 * p, lift = p * (1 - ready);
      const ax = left - slide - p * leave * 2.7, ay = feet - lift - p * leave * 2;
      const b = 1 - arrive;
      const bx = right + p * 4.5 * b - slide, by = feet - p * (1.6 * b + .65 * Math.sin(b * Math.PI));
      const reach = .75 + bond * .32;
      const tipA = x - lerp(1.1, reach, come) * p;
      const tipB = lerp(x + p * lerp(1.66, reach, come), x - 1.1 * p, shift) + (bx - right + slide);
      const old: Point = [tipA - slide - (.8 * letGo + leave * 2.7) * p, ay - (5.54 - 1.28 * letGo) * p];
      const fresh: Point = [tipB, by - 5.54 * p];
      const show = ease(t, three, .5) * (1 - leave);
      porter(c, ax, ay, p, {
        t, tip: old, anticodon: words[step - 1].anticodon, alpha: show, mark: () => ({ highlight: on }),
      });
      porter(c, bx, by, p, {
        t, tip: fresh, anticodon: words[step].anticodon, alpha: arrive, mark: () => ({ highlight: onNext }),
      });
      // The first bead travels up the exit tunnel by one place every time
      // another is added at the bottom. No change of partners at the foot.
      const path: Point[] = [[tipA, height - lift], tunnel(.69), tunnel(.91)];
      for (let j = 0; j < step; j++) path.push([x - p * (2.27 + j * 1.7), y - p * (11.62 + j * .9)]);
      const points = words.slice(0, step).map((_, i): Point => {
        const a = path[step - i - 1], b = path[step - i];
        return [lerp(a[0], b[0], shift), lerp(a[1], b[1], shift)];
      });
      const [a, h] = points[step - 1];
      faded(c, bond, () => {
        line(c, `M${a} ${h}L${fresh[0]} ${fresh[1]}`, C.ink, p * .46);
        line(c, `M${a} ${h}L${fresh[0]} ${fresh[1]}`, C.energy, p * .24);
      });
      aminoAcid(c, ...fresh, .88 * p, { kind: words[step].amino, alpha: arrive });
      chain(c, points, p * .88, { seq: example.slice(0, step), alpha: ease(t, three, .5) * (1 - see) });
      if (first) burst(c, x, height - p * .2, p * 1.55, clamp((t - join) / .81));
    },
  });
  // Stay with the two beads long enough to see the new, solid link.
  faded(c, during(t, join, move, .48), () => {
    const loop = new Path2D();
    loop.ellipse(x, y - size * .484, 18, 22, -.04, 0, 2 * Math.PI);
    line(c, loop, C.paper, 5);
    line(c, loop, mix(C.proton, C.ink, .2), 2.6);
  });

  // A one-minute dial. This example of 300 beads at 15 per second
  // takes one third of a turn, accelerated along with the picture.
  const time = ease(t, rate, .55) * ease(far, .85, .15);
  faded(c, time, () => {
    c.translate(803, 128);
    timer(c, 20, elapsed / 3);
  });
  const minuteShown = ease(t, minute, .4);
  say(c, tr("每秒十几颗", "Over 10 per second"), 798, 242, { size: 24, weight: 650, alpha: time * (1 - ease(t, minute - .29, .29)) });
  say(c, tr("不到一分钟", "Under a minute"), 798, 242, { size: 29, weight: 700, alpha: minuteShown });
}

// An uninterrupted run of 300 beads. Walk by distance along the meander,
// leaving a little slack where it rounds each bend.
const trail = (() => {
  const d = document.createElementNS("http://www.w3.org/2000/svg", "path");
  d.setAttribute("d", `M765 300C701 267 649 295 614 352S496 409 411 389
    S283 362 223 393C155 424 36 410 51 386
    C69 331 222 366 314 315S507 392 573 302
    C623 233 473 314 392 278S244 276 169 301
    C42 341 1 231 104 233S242 183 331 217
    C415 250 567 171 601 207C663 272 693 111 583 131
    C487 150 453 205 330 166S164 217 88 158
    C38 121 106 63 198 104S361 78 435 112
    C561 159 660 37 540 50S341 34 240 57S106 24 54 64`);
  const length = d.getTotalLength();
  return Array.from({ length: 300 }, (_, i): Point => {
    const p = d.getPointAtLength(i * length / 299);
    return [p.x, p.y];
  });
})();
