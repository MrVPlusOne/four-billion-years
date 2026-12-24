// A measure of the whole genome gives way to a close view of a single
// remnant. Its breaks become faults in a bed of fossil impressions.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, W, H, cached, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dna } from "../molecules";

const red = mix(C.selfish, C.ink, .21), blue = mix(C.membrane, C.ink, .42);
const slate = mix(C.ink, C.machine, .74);
const umber = mix(C.ink, C.proton, .37), chalk = mix(C.paper, C.energy, .14);
const { sin, cos } = Math;

export function fossils(c: Pen, t: number, m: Moments) {
  const f = (zh: string, en: string) => m("fossil", zh, en);
  const answer = m("fossil"), coding = f("比真正写着", "That's several times"),
    damaged = f("它们绝大多数", "Nearly all those"), broken = f("早就坏了", "are broken"),
    lost = f("再也变不出", "and can't make"), old = f("那是祖先", "They're fossils");
  const second = Math.max(coding, answer + 1.85);
  const sink = ease(t, Math.max(second + 3.4, damaged), .87), rock = ease(t, old, 2.07);
  c.drawImage(ground(), 0, 0, W, H);
  const rise = ease(t, answer, 1.52);
  const drift = ease(t, old, m.end("fossil") - old + .65);
  const depth = 540 - 175 * rise - 28 * sink - 445 * rock;
  if (rise) {
    c.save();
    c.translate(480, 271);
    c.scale(1 + .072 * drift, 1 + .072 * drift);
    c.translate(-480, -271 + depth);
    c.drawImage(cached("sediment", strata), 0, 0, 960, 720);
    faded(c, ease(t, old, .92), () => {
      for (const [x, y, seq] of [[181, 282, "TAG"], [414, 251, "AT"], [595, 402, "GGT"], [245, 482, "CT"], [736, 235, "TA"]] as const) {
        c.save(); c.translate(x, y); c.rotate(-.14);
        for (let j = 0; j < seq.length; j++) {
          say(c, seq[j], j * 56, 3 * sin(x + j), { size: 52, weight: 730, color: umber });
        }
        c.restore();
      }
    });
    c.restore();
  }
  faded(c, 1 - ease(sink, 0, .75), () => measure(c, t, answer, second));
  faded(c, sink * (1 - ease(t, old + .12, 1.17)), () => {
    const crack = ease(t, broken, 1.2);
    const x = lerp(366, 480, sink), y = 252 - 38 * sink;
    const w = lerp(64, 801, sink);
    const seq = "TAGCATGGTACAGTTCTTAGCATGGTAC";
    const bounds = [0, 7, 14, 20, seq.length];
    for (let i = 0; i < 4; i++) {
      const a = bounds[i] / seq.length, b = bounds[i + 1] / seq.length;
      c.save();
      c.translate((i - 1.5) * 19 * crack, [6, -19, 21, -14][i] * crack);
      c.beginPath();
      c.rect(x + w * (a - .5), 0, w * (b - a), H);
      c.clip();
      dna(c, [[x - w / 2, y], [x + w / 2, y]], {
        seq, twist: 1, t: (t - broken) * .44,
        strands: [C.selfish, red], mark: (j, r) => ({ missing: j % (r ? 7 : 5) === 2 ? crack : 0 }),
      });
      c.restore();
    }
    say(c, tr("病毒的 DNA", "Viral DNA"), 480, 89, { size: 28, weight: 630, color: red, alpha: ease(t, damaged + .81, .47) });
    faded(c, ease(t, lost, .64), () => {
      line(c, "M461 170l38 88M501 170l-40 88", C.paper, 12);
      line(c, "M461 170l38 88M501 170l-40 88", red, 6);
    });
  });
}

// Eight separate stretches, together 64 units out of 800. Bring them
// side by side before adding the 12 units coding for proteins (episode 1).
function measure(c: Pen, t: number, answer: number, coding: number) {
  const level = ease(t, answer, 1.18), show = ease(t, answer + .72, .5);
  const together = ease(t, answer + 1.44, 1.31), compare = ease(t, coding, .71);
  const band = new Path2D("M80 180H880V324H80Z");
  faded(c, level, () => {
    c.drawImage(cached("genome", () => plate(800, 144, q => {
      q.translate(-80, -180);
      fill(q, band, mix(C.paper, C.machine, .13));
      bloom(q, 170, 257, 236, 81, C.membrane, .15, 14);
      bloom(q, 559, 297, 271, 53, C.machine, .18, 64);
      bloom(q, 856, 213, 302, 87, C.paper, .45, 87);
      grain(q, band, .42);
    })), 80, 180, 800, 144);
    line(c, band, slate, 1.7);
  });
  const age = t - answer;
  faded(c, 1 - .76 * level, () => {
    if (level === 1) c.clip(band);
    dna(c, u => [
      lerp(465, 480, level) + (u - .5) * lerp(268, 800, level)
        + (1 - level) * 53 * sin(5.8 * (u - .5) + .12 * sin(age)),
      252 + (1 - level) * 398 * (u - .5),
    ], { seq: "ATCGTACCTGAGGTCTAACGATTC", t: age * .57, twist: 1 });
  });
  const blocks = [[104, 7], [194, 9], [285, 5], [370, 15], [471, 6], [627, 8], [654, 4], [789, 10]];
  let at = 334;
  for (const [x, width] of blocks) {
    const u = lerp(x, at, together);
    faded(c, show, () => {
      c.fillStyle = C.selfish;
      c.fillRect(u, 180, width, 144);
    });
    at += width;
  }
  const num = { size: 58, weight: 710, halo: false };
  const label = { size: 23, weight: 620, halo: false };
  faded(c, show, () => {
    const x = 480 - 114 * together;
    say(c, tr("约 8%", "~8%"), x, 88, { ...num, color: red });
    say(c, tr("病毒留下的", "Left by viruses"), x, 141, label);
    faded(c, together, () => line(c, "M366 162V176", red, 2.4));
  });
  faded(c, compare, () => {
    fill(c, "M588 180H600V324H588Z", blue);
    for (let i = 0; i < 12; i++) line(c, `M588 ${192 + i * 12}l12 -12`, wash(chalk, .49), 1.4);
    line(c, "M594 162V176", blue, 2.4);
    say(c, tr("约 1.5%", "~1.5%"), 594, 88, { ...num, color: blue });
    say(c, tr("编码蛋白质", "Protein-coding"), 594, 141, label);
  });
}

function strata() {
  return plate(960, 720, q => {
    const rand = brushRandom(139), ochre = mix(C.proton, C.energy, .63);
    const beds: [number, string][] = [
      [84, ochre], [108, C.dead], [165, umber], [172, C.machine], [253, C.membrane], [271, C.dead],
      [360, ochre], [388, C.selfish], [404, umber], [468, ochre], [551, C.machine], [589, C.membrane], [676, C.dead],
    ];
    for (const [i, [y, ink]] of beds.entries()) {
      const height = (x: number) => y - .103 * x + 18 * sin(x / 133 + y / 178) + 6 * cos(x / 55 + y / 93);
      const seam = new Path2D();
      for (let x = -4; x < 970; x += 2 + 9 * rand()) seam.lineTo(x, height(x) + 3 * rand());
      const face = new Path2D(seam);
      face.lineTo(974, 725);
      face.lineTo(-4, 725);
      fill(q, face, mix(chalk, ink, .29 + .27 * rand()));
      q.save();
      q.clip(face);
      for (let j = 0; j < 17; j++) {
        const x = rand() * 960;
        bloom(q, x, height(x) + rand() * 80, 75 + rand() * 150, 21 + rand() * 42,
          j % 3 ? ink : C.paper, .09 + .24 * rand(), 73 * i + j + 18);
      }
      const cuts = new Path2D();
      for (let j = 0; j < 210; j++) {
        const a = rand() * 960, h = rand() ** 2 * 75, n = 5 + rand() ** 3 * 99;
        cuts.moveTo(a, height(a) + h);
        for (let x = a; x < a + n; x += 8) cuts.lineTo(x, height(x) + h + 1.5 * rand());
      }
      line(q, cuts, wash(C.ink, .27), .78);
      q.translate(0, -1.4);
      line(q, cuts, wash(C.paper, .42), .74);
      q.restore();
      line(q, seam, wash(umber, .57), 1.25);
    }
    for (let i = 0; i < 13800; i++) {
      const x = rand() * 960, y = 104 - x * .085 + rand() * 660;
      dot(q, x, y, .4 + 2.35 * rand() ** 5, wash(i % 3 ? umber : chalk, .27));
    }
    grain(q, new Path2D("M0 109L960 12V720H0Z"), .85);
  });
}
