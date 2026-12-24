// The last hand, and a question for the next film.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, ease, faded, ground, lerp, mix, ring, wash } from "../kit";
import { dna, letter } from "../molecules";
import { endCard } from "../replicators/finale";
import { molecules, water } from "../replicators/finale-art";
import { portrait } from "./ending-cat";
import { dusk } from "./ending-dusk";

function clock(m: Moments) {
  const a = (zh: string, en: string) => m("finale", zh, en);
  const count = a("六个脚趾", "six toes");
  // Give the viewer a quiet beat to count, also in the shorter Chinese line.
  const extra = Math.max(a("多出来的那一个", "The extra one"), count + 2.2);
  const strand = Math.max(a("是因为它的 DNA", "is there because"), extra + .94);
  return {
    cat: m("finale"), house: a("老房子里", "old house"),
    count, extra, strand, change: Math.max(a("变了一个字母", "changed"), strand + 1.7),
    puzzle: a("怎么知道", "how could one letter"), side: a("爪子的这一边", "right here"),
    next: a("下一集", "Next time"), end: m("end"),
  };
}
type Clock = ReturnType<typeof clock>;

// The Hemingway variant in the orientation of Lettice et al. (2008):
// AGACAC[A/G]GAAATGAG. Follow one strand so just one letter changes.
function spelling(c: Pen, t: number, p: Clock) {
  const open = ease(t, p.strand, .47), flip = ease(t, p.change, .65);
  const focus = ease(t, p.puzzle, 1.3);
  faded(c, open, () => {
    c.translate(690, 243);
    const scale = 1 + .13 * focus;
    c.scale(scale, scale);
    dna(c, [[-190, 45], [190, 45]], {
      seq: "AC-GA", strands: ["old", null], mark: () => ({ missing: .36 * focus }),
    });
    c.save();
    c.scale(Math.abs(Math.cos(Math.PI * flip)), 1);
    letter(c, 0, 0, 76, { base: flip < .5 ? "A" : "G" });
    c.restore();
    ring(c, 0, 3, 40, 66, open);
  });
}

// Same orientation as the adult right forepaw. The thumb edge is on our right.
function bud() {
  return plate(370, 434, c => {
    const paddle = new Path2D(`M96 12Q187 0 280 12C269 116 350 148 351 247
      Q354 303 322 313Q320 354 286 362Q272 401 231 393Q207 424 166 405
      Q120 418 88 378C43 377 15 317 16 260C15 157 103 122 96 12Z`);
    fill(c, paddle, mix(C.paper, C.proton, .13));
    c.save(); c.clip(paddle);
    bloom(c, 261, 155, 105, 218, C.proton, .23, 19);
    bloom(c, 102, 353, 173, 92, C.selfish, .21, 83);
    bloom(c, 106, 112, 166, 186, C.paper, .73, 47);
    line(c, paddle, wash(C.selfish, .18), 22);
    // Six rays of condensing tissue, still joined by the web of the early paw.
    const rose = mix(C.selfish, C.ink, .27);
    for (const [x, y] of [[59, 331], [121, 371], [190, 381], [248, 358], [288, 317], [313, 263]]) {
      const ray = `M${171 + (x - 171) * .35} 146Q${(x + 171) / 2} 205 ${x} ${y}`;
      line(c, ray, wash(C.paper, .48), 36);
      line(c, ray, wash(rose, .37), 27);
      line(c, ray, wash(rose, .44), 12);
    }
    const r = brushRandom(76);
    for (let i = 0; i < 750; i++) {
      const x = 360 * r(), y = 424 * r(), radius = 1.5 + r() * 3.5;
      dot(c, x, y, radius + 1.9, wash(C.paper, .32));
      dot(c, x, y, radius, wash(C.selfish, .19));
    }
    grain(c, paddle, .56); c.restore();
    line(c, paddle, mix(C.ink, C.selfish, .33), 4);
  });
}

function paddle(c: Pen, t: number, light: number, drift: number) {
  const size = lerp(1, .48, drift);
  c.save(); c.translate(lerp(242, 480, drift), lerp(248, 271, drift));
  c.scale(size, size); c.translate(-185, -216);
  c.drawImage(cached("paddle", bud), 0, 0, 370, 434);
  faded(c, light, () => {
    const pulse = .5 + .5 * Math.sin(3.1 * t);
    const site = "M311 202Q322 187 330 207C340 225 348 284 330 297Q310 309 311 278Q314 238 311 202Z";
    bloom(c, 325, 244, 29 + pulse * 16, 67, C.membrane, .18 + .13 * pulse, 32);
    fill(c, site, C.membrane); line(c, site, C.ink, 2);
    for (const [x, y] of [[319, 210], [328, 223], [320, 238], [331, 248], [320, 263], [330, 278], [320, 289]]) {
      dot(c, x, y, 3.6 + pulse * 1.7, C.water);
    }
  });
  c.restore();
}

function finale(c: Pen, t: number, p: Clock) {
  const near = ease(t, p.house, Math.max(1.55, p.count - p.house + .28));
  const count = ease(t, p.count, .61), extra = ease(t, p.extra, .82);
  const side = ease(t, p.extra + .03, 1.18), early = ease(t, p.puzzle, .91);
  const drift = ease(t, p.next, Math.max(1.52, p.end - p.next - .42));
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, 1 - early, () => portrait(c, t, near, count, extra, side));
  faded(c, 1 - ease(drift, 0, .44), () => spelling(c, t, p));
  faded(c, drift, () => {
    water(c, t);
    molecules(c, t);
  });
  faded(c, early, () => paddle(c, t, ease(t, p.side, .58), drift));
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = clock(m);
  if (t >= p.end) {
    endCard(c, t, p.end, m.end("end"), tr("没有蓝图的身体", "Body Without a Blueprint"), () => paddle(c, t, 1, 1));
    return;
  }
  const last = ease(t, p.cat, .83);
  if (last < 1) dusk(c, t, m);
  faded(c, last, () => finale(c, t, p));
}
