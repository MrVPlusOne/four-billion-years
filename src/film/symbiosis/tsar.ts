import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, mitochondrion, testTube } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { atp } from "../membrane";
import { dna } from "../molecules";
import { clearing, familyPrint, fragment, margin } from "./tsar-woods";

function plan(m: Moments) {
  const f = (zh: string, en: string) => m("forest", zh, en);
  const q = (zh: string, en: string) => m("charles", zh, en);
  const a = (zh: string, en: string) => m("motherline", zh, en);
  // At a clause boundary m() may give the start of the pause. The choices
  // open after it. Interpolate back from two points inside the spoken clause,
  // at offsets 3 and 5 in Chinese and 6 and 10 in English.
  const son = q("儿子查尔斯来", "his son Charles");
  const question = son - 1.5 * (q("查尔斯来", "son Charles") - son);
  const answer = m("motherline");
  return {
    dig: f("挖出了", "nine broken"), family: f("会不会", "Could this be"),
    relative: f("得有个亲戚", "you need a relative"),
    prince: f("菲利普亲王", "Prince Philip"), blood: f("抽了一点血", "gave a little blood"),
    grandmother: f("他的外婆", "His grandmother"), sister: f("是沙皇皇后", "the sister"),
    compare: m("charles"), short: q("一小段", "one small"), special: q("很特别", "rather special"),
    missing: q("要是找不到", "Say they couldn't"), question, answer,
    cell: Math.max(answer + .5, a("这一段 DNA", "This piece of DNA")),
    nucleus: a("不在细胞核里", "isn't in the cell's nucleus"), outside: a("在外面的", "It's outside"),
    organelle: a("外面的线粒体", "in the mitochondria"), power: a("是给细胞发电", "the little things"),
    inherit: a("它几乎只从", "And those come"), mother: a("妈妈那里", "from your mother"),
    philip: a("菲利普从", "Go from Philip"), up: a("从妈妈、外婆", "to his mother"),
    victoria: a("外婆往上", "to her mother"), empress: a("皇后也从", "Go from the empress"),
    meeting: a("找到的是同一个人", "You reach the same woman"), charles: a("查尔斯从", "But go from Charles"),
    queen: a("从他妈妈", "Charles to his mother"), other: a("找到的是另一家", "another family"),
    piece: a("菲利普的这一段", "Philip's piece"), four: a("和其中四具", "matched that"),
    match: a("对上了", "of the skeletons"),
    wife: a("是皇后，", "It was the empress"), girls: a("和她的三个女儿", "and three of her daughters"),
  };
}
type Plan = ReturnType<typeof plan>;
const slate = mix(C.machine, C.ink, .55);
const gold = mix(C.energy, C.ink, .18);
const blood = mix(C.selfish, C.ink, .25);
// A few illustrative letters. The comparison reads one strand of the
// marked stretch, leaving the other (complementary) row off the page.
const piece = "ACTTACGA";

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  if (t < p.family) return clearing(c, t, m("forest"), p.dig);
  if (t < p.relative) return familyPrint(c, t);
  c.drawImage(ground(), 0, 0, W, H);
  const start = ease(t, p.relative, .85), cell = ease(t, p.cell, .92);
  const tree = ease(t, p.inherit, .77), match = ease(t, p.piece, .64);
  const edges = 1 - ease(t, p.missing, .9) + tree;
  faded(c, .27 * edges, () => margin(c));
  faded(c, 1 - start, () => familyPrint(c, t));
  // Move the pair aside before the question, then cancel the stage's slide
  // in both directions, including the last half-second of the answer.
  const room = ease(t, p.question, .7) * (1 - ease(t, p.answer - .1, .6));
  c.save();
  c.translate(212 * room, 0);
  faded(c, start * (1 - cell), () => question(c, t, p));
  faded(c, cell * (1 - tree), () => inside(c, t, p));
  faded(c, 1 - tree, () => specimen(c, t, p, cell));
  c.restore();
  faded(c, tree * (1 - match), () => maternal(c, t, p));
  faded(c, match, () => evidence(c, t, p));
}

// The circle and square are the same pedigree marks as in motherline.ts.
// Neutral colour until after the question, then a mitochondrion in each.
function medallion(c: Pen, x: number, y: number, r: number, female: boolean, pigment: string) {
  const tile = cached("kin" + female + pigment, () => plate(204, 204, q => {
    q.translate(102, 102);
    const circle = (a: number) => {
      const p = new Path2D();
      if (female) p.arc(0, 0, a, 0, 2 * Math.PI);
      else p.roundRect(-a, -a, 2 * a, 2 * a, 14);
      return p;
    };
    const shape = circle(98);
    fill(q, shape, mix(C.paper, pigment, .19));
    q.save(); q.clip(shape);
    bloom(q, -51, 76, 169, 78, pigment, .49, 31);
    bloom(q, 94, -64, 62, 165, pigment, .21, 15);
    bloom(q, -45, -34, 104, 89, C.paper, .82, 68);
    grain(q, shape, .32);
    for (let i = 0; i < 17; i++) line(q, `M${i * 6 - 112} 103l-120-120`, wash(slate, .44), 1.25);
    q.restore();
    line(q, circle(89), wash(slate, .79), 1.6);
    line(q, shape, mix(slate, pigment, .22), 4.2);
  }));
  c.drawImage(tile, x - r, y - r, r * 2, r * 2);
}

function seal(c: Pen, x: number, y: number, r: number, name: string) {
  medallion(c, x, y, r, false, C.machine);
  c.save(); c.translate(x, y - .36 * r); c.scale(r / 104, r / 104);
  // Arches, orb and the small pearls on the band.
  const crown = "M-26 9C-52-21-23-29 0-16C23-29 52-21 26 9L26 18H-26Z";
  fill(c, crown, wash(C.machine, .23));
  line(c, crown, slate, 2.1);
  line(c, "M0 2C-23-11-8-19 0-17C10-20 21-11 0 2ZM0-29V-37M-5-33H5", slate, 2.4);
  line(c, "M-26 9Q0 4 26 9M-26 13Q0 8 26 13", slate, 1.6);
  for (const u of [-26, -13, 0, 13, 26]) dot(c, u, 2 + u * u * .003, 3.7, slate);
  dot(c, 0, -23, 5, slate);
  c.restore();
  say(c, name, x, y + r * .23, { size: r * .33, halo: false, weight: 650 });
}

function question(c: Pen, t: number, p: Plan) {
  const kin = ease(t, p.grandmother, 1.14), turn = ease(t, p.compare, 1.12);
  const pair = ease(t, p.missing, Math.max(.64, p.question - p.missing - .12));
  const give = ease(t, p.blood, .86);
  const x = lerp(lerp(480 - 78 * give, 341, kin), 143, pair), y = 255 + 98 * kin;
  const approach = ease(t, p.relative, p.prince - p.relative + .17);
  const r = lerp(124 + 37 * approach, 87, kin);
  const named = ease(t, p.prince, .52);
  faded(c, 1 - named, () => {
    medallion(c, x, y, r, false, C.machine);
    say(c, "?", x, y, { size: r * .81, weight: 600, serif: true, halo: false });
  });
  faded(c, kin * (1 - ease(t, p.compare, .58)), () => {
    const sister = ease(t, p.sister, .83);
    line(c, "M341 144V329", slate, 2.5);
    medallion(c, 341, 226, 22, true, C.machine);
    drawn(c, "M341 114V41H676V114", 481, sister, slate, 2.5);
    medallion(c, 341, 121, 65, true, C.machine);
    say(c, tr("外婆", "Grandmother"), 258, 121, { align: "right", size: 26, weight: 610 });
    faded(c, sister, () => {
      medallion(c, 676, 121, 65, true, C.machine);
      say(c, tr("皇后", "Empress"), 760, 121, { align: "left", size: 26, weight: 610 });
      say(c, tr("姐妹", "Sisters"), 508, 84, { size: 23, weight: 600 });
    });
  });
  faded(c, named, () => seal(c, x, y, r, tr("菲利普", "Philip")));
  faded(c, ease(t, p.question, .56), () => seal(c, 335, 353, 87, tr("查尔斯", "Charles")));
  faded(c, give * (1 - turn), () => {
    testTube(c, 674 - 151 * kin, 250 + 104 * kin, 359 - 135 * kin, { t, colour: blood, level: .55 * give });
  });
}

function specimen(c: Pen, t: number, p: Plan, cell: number) {
  const turn = ease(t, p.compare + .27, .94);
  const pair = ease(t, p.missing, Math.max(.64, p.question - p.missing - .12));
  const small = ease(t, p.short, 1.1), special = ease(t, p.special, .96);
  const width = lerp(lerp(412 + 122 * small, 356, pair), 306, cell);
  const center = lerp(lerp(480, 239, pair), 712, cell), y = lerp(142, 91, cell);
  faded(c, turn, () => {
    // Unwind around the middle pair. The returning ends are edge-on
    // until their letters face the reader on the correct strand.
    dna(c, [[center - width / 2, y], [center + width / 2, y]], {
      seq: piece, twist: .83 * (1 - small),
      mark: i => ({ highlight: ease(special, i * .08, .42) * (.89 + .09 * Math.sin(2 * t - i * .38)) }),
    });
  });
}

// Follow the eastern mitochondrion in the shared round cell. The callout
// enlarges its own loop, at the left pole, while keeping the nucleus in view.
function inside(c: Pen, t: number, p: Plan) {
  const spot = ease(t, p.outside, 1.2);
  c.drawImage(ground("water"), 0, 0, W, H);
  const x = 288 - spot * 65, size = 561;
  // Use a stretch of the cell's drift where neighbouring mitochondria
  // stay apart, with the same clock for the magnified view.
  const drift = 29.4 + 2.1 * (t - p.cell) / (p.inherit - p.cell);
  animalCell(c, x, 268, size, { t: drift });
  const label = during(t, p.nucleus, p.power, .47);
  faded(c, label, () => {
    const lead = `M${x - 19} 191L${x - 36} 63H166`;
    line(c, lead, C.paper, 5);
    line(c, lead, C.ink, 1.9);
    say(c, tr("细胞核", "Nucleus"), 157, 63, { size: 25, align: "right", weight: 630 });
  });
  const large = ease(t, p.organelle, 1.3);
  // Index 3 in the right half of animalCell's ring. Its tilt and
  // displacement include the same slight stretch as the cell itself.
  const angle = .066 * Math.sin(drift * .57 + 22);
  const u = x + size * .01 * (1 + .007 * Math.sin(drift)) * (32 + 3.4 * Math.sin(37)) * Math.cos(angle);
  const v = 268 + size * .01 * (1 - .009 * Math.sin(drift)) * ((32 + 3.1 * Math.cos(10 + .37 * drift)) * Math.sin(angle) + 1.2 * Math.sin(drift + 21));
  const w = lerp(size * .01 * (12.5 + 1.8 * Math.sin(124)), 401, large), a = lerp(u, 698, large), b = lerp(v, 272, large);
  faded(c, spot, () => {
    const focus = new Path2D();
    focus.arc(u, v, 39, 0, Math.PI * 2);
    line(c, focus, C.paper, 6); line(c, focus, slate, 2);
    line(c, `M${u + 19} ${v - 34}L${a} ${b - .21 * w}M${u + 19} ${v + 34}L${a} ${b + .21 * w}`, wash(slate, large), 1.7);
    const rotation = angle + .87 + .88 * Math.sin(40 + drift * .71);
    mitochondrion(c, a, b, w, { t: drift + 3, angle: (1 - large) * rotation });
  });
  const power = ease(t, p.power, .51);
  const labelY = 407 + 44 * power;
  say(c, tr("线粒体", "Mitochondrion"), 692, labelY, { size: 29, weight: 640, alpha: large });
  faded(c, power, () => {
    for (let i = 0; i < 3; i++) {
      const k = ease(t, p.power + i * .22, .76);
      faded(c, k, () => atp(c, 603 + i * 92, 320 + k * 78, 18));
    }
  });
  const loopX = a - .3344 * w, loopY = b + .0068 * w * (-3.5 + 1.2 * Math.sin(drift + 3));
  faded(c, ease(large, .65, .35), () => {
    line(c, `M677 126L${loopX} ${loopY}`, C.paper, 6);
    line(c, `M677 126L${loopX} ${loopY}`, slate, 1.8);
    dot(c, loopX, loopY, 4, C.membrane);
  });
}

// Trace ancestry upwards. An organelle travels *down* from the
// mother to her child, so looking up a pedigree can't reverse inheritance.
function maternal(c: Pen, t: number, p: Plan) {
  const start = ease(t, p.philip, .93);
  const fromMother = ease(t, p.mother, .58);
  const first = ease(t, p.up, .73), second = ease(t, p.victoria, Math.max(.7, p.empress - p.victoria));
  const sister = ease(t, p.empress, .52), together = ease(t, p.meeting, .59);
  const son = ease(t, p.charles, .46), queen = ease(t, p.queen, 1.04);
  const other = ease(t, p.other, .8);
  const grand = 344, wife = 650;
  const shade = mix(C.paper, C.energy, .71);
  function branch(path: string, length: number, k: number, colour = gold) {
    drawn(c, path, length, k, wash(colour, .14), 17);
    drawn(c, path, length, k, colour, 6);
    drawn(c, path, length, k, wash(C.paper, .46), 1.65);
  }
  function mark(x: number, y: number, female: boolean, name: string, right = true, pigment = C.energy) {
    medallion(c, x, y, 41, female, pigment);
    mitochondrion(c, x, y, 54, { t, angle: -.45 });
    say(c, name, x + (right ? 58 : -58), y, { size: 25, align: right ? "left" : "right", weight: 640 });
  }
  const dropX = lerp(480, grand, ease(t, p.philip, Math.min(1.35, p.victoria - p.philip + .1)));
  const dropY = lerp(125, 263, start);
  const philipY = lerp(387, 362, start);
  const size = lerp(86, 41, start);
  branch(`M${dropX} ${dropY}V${philipY}`, philipY - dropY, fromMother);
  branch(`M${dropX} ${dropY}L344 166`, 101, first);
  branch("M344 166C344 99 390 76 497 76", 209, second);
  branch("M650 166C650 99 604 76 497 76", 209, ease(t, p.empress + .31, p.meeting - p.empress));
  branch("M625 427Q760 428 760 342", 200, queen, C.ok);
  branch("M760 342Q758 254 860 248", 152, other, C.ok);
  faded(c, ease(other, .76, .24), () => {
    for (let i = 0; i < 3; i++) dot(c, 875 + i * 15, 248, 4, C.ok);
  });
  faded(c, first, () => mark(grand, 166, true, tr("外婆", "Grandmother"), false));
  faded(c, sister, () => mark(wife, 166, true, tr("皇后", "Empress")));
  faded(c, second, () => {
    medallion(c, 497, 76, 42, true, C.energy);
    mitochondrion(c, 497, 76, 54, { t, angle: -.45 });
    say(c, tr("爱丽丝公主", "Princess Alice"), 566, 47, { size: 26, weight: 650, align: "left", alpha: together });
  });
  faded(c, together, () => {
    const pulse = new Path2D(); pulse.arc(497, 76, 47, 0, Math.PI * 2);
    line(c, pulse, shade, 6); line(c, pulse, gold, 2);
  });
  medallion(c, dropX, dropY, size, true, C.energy);
  medallion(c, dropX, philipY, size, false, C.energy);
  mitochondrion(c, dropX, dropY, size * 1.38, { t, angle: -.45 });
  const travel = ease(t, p.mother, Math.max(.7, p.philip - p.mother - .33));
  faded(c, fromMother, () => {
    mitochondrion(c, dropX, lerp(dropY, philipY, travel), size * 1.38, { t, angle: -.45 });
    say(c, tr("妈妈", "Mother"), dropX - size - 18, dropY, { size: 32 - 7 * start, align: "right", weight: 640 });
    say(c, tr("孩子", "Child"), dropX - size - 18, philipY, { size: 32, align: "right", weight: 640, alpha: 1 - ease(start, 0, .47) });
  });
  say(c, tr("菲利普", "Philip"), dropX - size - 18, philipY, { size: 25, align: "right", weight: 640, alpha: ease(start, .47, .53) });
  faded(c, son, () => mark(625, 427, false, tr("查尔斯", "Charles"), false, C.ok));
  faded(c, queen, () => mark(760, 342, true, tr("伊丽莎白二世", "Elizabeth II"), false, C.ok));
}

function evidence(c: Pen, t: number, p: Plan) {
  const lower = ease(t, p.four + .44, .43), aligned = ease(t, p.match, .57);
  const names = ease(t, p.wife, .55), daughters = ease(t, p.girls, .61);
  const wide = 1 - ease(t, p.four, .77);
  const x = 595 - wide * 19, w = 377 + wide * 190;
  function row(y: number, offset = 0, sample = false) {
    const seam = y + w * .071;
    dna(c, [[x + offset - w / 2, seam], [x + offset + w / 2, seam]], {
      seq: piece, strands: ["old", null],
      mark: i => {
        const read = sample ? ease(t, p.match + .23 + .085 * i, .38) : 1;
        return { highlight: read, covered: 1 - read };
      },
    });
  }
  const tube = lerp(317, 175, wide);
  testTube(c, tube, 78 + 137 * wide, 92 + 191 * wide, { t, colour: blood, level: .55 });
  const settle = ease(t, p.four + .26, .69);
  say(c, tr("菲利普", "Philip"), 175, 401 - 320 * settle, { size: 35 - 8 * settle, weight: 650 });
  row(81 + 157 * wide);
  // Register the four strips against the same two edges. Read down
  // each column at once so no moving letter can cover a different one.
  faded(c, lower, () => {
    line(c, "M263 137H812", wash(slate, .45), 1.3);
    const register = during(t, p.match, p.match + 1.63, .38);
    for (const u of [403, 787]) line(c, `M${u} 55V464`, wash(gold, .67 * register), 2.2);
    for (let i = 0; i < 4; i++) {
      const y = 192 + 81 * i;
      fragment(c, 318, y, 81, -.28 + i * .14);
      row(y, (1 - aligned) * [38, -25, 46, -19][i], true);
    }
  });
  const confirm = ease(t, p.match + .84, .49);
  faded(c, confirm, () => {
    drawn(c, "M795 159H812V466H795", 347, confirm, slate, 2.4);
    say(c, tr("吻合", "Match"), 861, 308, { size: 26, weight: 700, color: slate });
  });
  say(c, tr("皇后", "Empress"), 239, 192, { size: 27, align: "right", weight: 650, alpha: names });
  faded(c, daughters, () => {
    line(c, "M260 250H245V455H260", slate, 2.1);
    say(c, tr("三个女儿", "3 daughters"), 227, 352, { size: 26, align: "right", weight: 650 });
  });
}
