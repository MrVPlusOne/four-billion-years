// A morning at the water's edge. The three different singers on the sill
// keep their places when it gives way to the gunwale of the boat.
import { lang, tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { supper } from "./biosphere-art";
import { bird, low, middle, note } from "./bird-art";
import { tune } from "./bird-practice";
import { manual } from "./drawers-art";
import { workshop } from "./drawers-workshop";
import { afternoon } from "./wishes-afternoon";

const gold = mix(C.energy, C.paper, .44), rust = mix(C.proton, C.selfish, .46);
const wood = mix(C.energy, rust, .51), walnut = mix(wood, C.ink, .68);
const deep = mix(C.membrane, C.ink, .45), sea = mix(C.membrane, C.ok, .33);
const horizon = 309, sill = 411;

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("wishes", zh, en);
  return {
    dawn: m("wishes"), listen: at("四十亿年以后", "in four billion years"),
    answer: at("还有谁会接歌", "there'll still be somebody"), four: at("我有四句话", "I'd leave four"),
    page: at("说明书要留", "Keep the manual"), room: at("能开工的作坊", "and keep a workshop"),
    read: m("handover", "机器读着", "Machines read"), build: m("handover", "说明书里写着", "and the manual says"),
    row: at("别都一样", "Don't all be the same"), copies: at("每一份", "If every copy"),
    new: at("就挑不出", "there's nothing new"), boat: at("上船以前", "Before you get"),
    rules: at("先讲好规矩", "agree on the rules"), mend: at("要让修塔的", "and make sure the ones"),
    sun: at("还有，今天下午", "And be careful"),
    careful: at("省着点花", "be careful how you spend"),
    spend: at("给了这件事", "Give it to one thing"), fifth: at("第五句", "There's a fifth one"),
    write: at("得你来写", "and it's yours to write"), you: at("还没有问过你", "And I never asked you"),
    end: m.end("wishes"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const afternoonLight = ease(t, p.sun, .94);
  if (afternoonLight < 1) {
    const book = ease(t, p.page, .4), row = ease(t, p.row + .23, .58);
    const launch = ease(t, p.boat, Math.min(1.86, p.mend - p.boat));
    const near = ease(t, p.rules, 1.26);
    camera(c, 480, 270, 1 + .026 * near, () => {
      coast(c, t, launch, 1 - book);
      faded(c, book - row, () => c.drawImage(ground("night"), 0, 0, W, H));
      faded(c, 1 - launch, () => c.drawImage(cached("sill", ledge), 0, 384, W, 156));
      faded(c, 1 - book, () => call(c, t, p));
      faded(c, book - row, () => {
        fill(c, "M0 383H960V540H0Z", wash(C.ink, .78));
        faded(c, ease(t, p.room, .53), () => {
          c.drawImage(cached("lamplight", () => plate(690, 65, q => {
            bloom(q, 367, 22, 273, 41, gold, .55, 21);
            bloom(q, 302, 24, 174, 24, C.energy, .45, 34);
          })), 270, 384, 690, 65);
        });
        c.save(); c.translate(194, 84); c.scale(1.31, 1.31);
        manual(c, 1); c.restore();
        // Revisit the actual reader, from its first codon to its third.
        const work = clamp((t - p.room) / (p.row - p.room));
        faded(c, ease(t, p.room, .53), () => {
          // Leave room for the reader's own push-in inside the workshop.
          c.translate(570, 270); c.scale(.6, .6); c.translate(-480, -252);
          workshop(c, lerp(p.read, p.build, work), m, .5);
        });
      });
      faded(c, row, () => choir(c, t, p, launch));
    });
  }
  if (afternoonLight > 0) afternoon(c, t, p, afternoonLight);
  faded(c, ease(t, p.page, .47), () => wishes(c, t, p));
}

// Add each thought as it is spoken. The same four lines settle on the
// paper beside the pencil, leaving the fifth line to the viewer.
function wishes(c: Pen, t: number, p: Plan) {
  const settle = ease(t, p.fifth + .16, 2.42);
  const rows = [
    [p.page, tr("说明书", "Manual")],
    [p.row, tr("别都一样", "Don't all be the same")],
    [p.rules, tr("先讲好规矩", "Agree on the rules")],
    [p.careful, tr("今天下午，省着点花", "Spend this afternoon well")],
    [p.fifth, ""],
  ] as const;
  c.translate(lerp(52, 259, settle), lerp(49, 160, settle));
  c.rotate(-.055 * settle);
  c.scale(1 + .17 * settle, 1 + .17 * settle);
  const step = 34 + 13 * settle;
  const height = rows.slice(1).reduce((h, [at]) => h + step * ease(t, at, .46), 52);
  faded(c, 1 - ease(settle, .88, .12), () => {
    const width = lang() === "zh" ? 251 : 334;
    c.beginPath(); c.rect(-21, -26, width, height); c.clip();
    c.drawImage(ground(), -24, -32, W, H);
  });
  const ink = { size: 21, weight: 600, halo: false, align: "left" as const };
  rows.forEach(([at, words], i) => {
    const y = i * step;
    faded(c, ease(t, at + .09, .52), () => {
      say(c, String(i + 1), 0, y, { ...ink, size: 24, color: deep });
      if (!words) {
        line(c, `M33 ${y + 9}h212`, C.inkSoft, 1.65);
        return;
      }
      const width = say(c, words, 33, y, ink);
      if (!i) say(c, tr("、作坊", " and workshop"), 33 + width, y, { ...ink, alpha: ease(t, p.room, .43) });
    });
  });
}

function morning() {
  return plate(W, H, c => {
    c.drawImage(ground("water"), 0, 0, W, H);
    const rand = brushRandom(239);
    bloom(c, 151, 18, 487, 206, sea, .21, 2);
    bloom(c, 807, 245, 589, 169, gold, .62, 8);
    bloom(c, 785, 292, 401, 76, C.proton, .24, 19);
    for (let i = 0; i < 27; i++)
      bloom(c, 1000 * rand(), 135 + 162 * rand(), 38 + 170 * rand(), 3 + 9 * rand(), C.paper, .46, i + 51);
    for (const [i, d] of [
      "M0 205Q63 216 94 246L177 229L190 237L211 235Q279 293 446 294L479 310H0Z",
      "M960 212Q884 231 851 271L818 268Q785 291 728 294L700 310H960Z",
      "M0 240L77 263L100 260L128 278L159 281L197 295L230 299L262 310H0Z",
    ].entries()) {
      const ridge = new Path2D(d);
      fill(c, ridge, mix(sea, C.water, .72 - i * .14));
      c.save(); c.clip(ridge);
      bloom(c, i === 1 ? 918 : 62, 272, 136, 62, deep, .26, i + 78);
      grain(c, ridge, .54); c.restore();
    }
    const water = new Path2D();
    water.rect(0, horizon, W, H - horizon);
    c.save(); c.clip(water);
    fill(c, water, mix(sea, C.water, .59));
    bloom(c, 735, 324, 289, 119, gold, .74, 9);
    bloom(c, 190, 500, 679, 170, deep, .54, 17);
    for (let i = 0; i < 170; i++) {
      const y = horizon + 231 * rand() ** 2;
      bloom(c, W * rand(), y, 15 + rand() * 109, 1 + (y - horizon) * rand() * .05, i % 3 ? sea : C.paper, .19, 27 + i);
    }
    grain(c, water, .6); c.restore();
  });
}

function coast(c: Pen, t: number, launch: number, sunrise: number) {
  c.drawImage(cached("morning", morning), 0, 0, W, H);
  faded(c, sunrise, () => dot(c, 751, 218, 61, C.card));
  const rand = brushRandom(39);
  for (let i = 0; i < 88; i++) {
    const light = i < 32, y = horizon + 2 + 238 * rand() ** 1.6;
    const x = (light ? 745 + 116 * (rand() - .5) : W * rand()) + 14 * Math.sin(i + t * .67);
    const r = (4 + 28 * rand()) * (.78 + .33 * Math.cos(t * 1.4 + i));
    line(c, `M${x - r} ${y}q${r} 1.8 ${r * 2} 0`, wash(C.card, light ? .8 : .42), 1 + (y - horizon) * .012);
  }
  faded(c, launch, () => {
    // The top of the tower sits just below the third line.
    c.translate(174 - launch * 44, 310);
    c.scale(1, .58); c.translate(0, -310);
    line(c, "M-190 144Q-42 225 0 97M-26 286L-6 103H6L26 295M-16 190H16M-9 123L15 188L-19 240L24 282M8 123L-15 188L19 240L-24 282", deep, 3);
    line(c, "M-15 111H15M0 110V71M-10 91H10", deep, 5);
    dot(c, 0, 70, 6, rust);
    fill(c, "M-200 258L-112 257L-65 276L15 268L77 299L162 310H-200Z", mix(deep, C.water, .23));
    line(c, "M-155 287L-80 296L-59 292L25 309M-3 280L32 289L53 303", wash(sea, .6), 3);
  });
}

function ledge() {
  return plate(W, 156, c => {
    c.drawImage(ground("earth"), 0, 0, W, 156);
    fill(c, "M0 0H960V156H0Z", wash(wood, .35));
    bloom(c, 760, 11, 364, 67, gold, .79, 43);
    fill(c, "M0 68H960V156H0Z", wash(walnut, .84));
    line(c, "M0 1H960M0 65H960M0 81H960", walnut, 3);
    line(c, "M0 62H960M0 73H960", gold, 2);
    const rng = brushRandom(58);
    for (let i = 0; i < 102; i++) {
      const x = rng() * 1200 - 191, y = 154 * rng();
      line(c, `M${x} ${y}q65 ${rng() * 12 - 6} ${40 + 250 * rng()} 0`, wash(i % 2 ? walnut : C.paper, .21), 1.1);
    }
  });
}

function call(c: Pen, t: number, p: Plan) {
  const sing = ease(t, p.answer, .4) * (1 - ease(t, p.four, .6));
  const width = lerp(500, 457, ease(t, p.dawn, p.answer - p.dawn));
  fill(c, "M292 410H485L341 448H118Z", wash(walnut, .42));
  bird(c, 354, sill - width * 111 / 320, width, {
    t, pitch: 0, listen: during(t, p.listen, p.answer + .42),
    sing: sing * (.69 + .31 * Math.cos((t - p.answer) * 12)),
  });
  tune.forEach((n, i) => {
    const k = ease(t, lerp(p.answer, p.four, i / 5), .51);
    faded(c, k, () => note(c, 602 + i * 62, 144 - n * 24 - i * 10 - k * 17, 16, n < 0 ? low : middle));
  });
}

// Different cases, receivers and notes, on the same little clockwork bodies.
function singer(c: Pen, i: number, x: number, y: number, width: number, t: number, sing: number) {
  c.save(); c.translate(x, y); c.scale(width / 320, width / 320); c.translate(0, -111);
  bird(c, 0, 0, 320, { t: t + i, pitch: i - 1, sing, antenna: i !== 0 });
  if (i !== 1) c.drawImage(cached("enamel" + i, () => enamel(i === 2)), -70, -143, 192, 181);
  c.restore();
}

function enamel(crest: boolean) {
  return plate(192, 181, c => {
    c.translate(70, 143);
    const colour = crest ? C.membrane : rust;
    const wing = new Path2D("M-63 8Q-27-25 4-32Q30-32 28-22Q29 24-15 30Q-40 34-43 23Q-64 28-59 17Q-69 19-63 8Z"
      + "M29-61Q46-90 74-89Q103-90 117-63Q86-89 53-58Q39-59 13-33Z");
    fill(c, wing, colour); c.save(); c.clip(wing);
    bloom(c, -33, -8, 44, 19, C.paper, .28, 51);
    bloom(c, 28, 20, 51, 18, C.ink, .44, 52);
    bloom(c, 91, -84, 23, 14, C.card, .32, 55);
    grain(c, wing, .65); c.restore();
    line(c, "M-59 17Q-34 9-22-6M-43 23Q-34 21-21 11M-51 3Q-27-19-5-25M45-68Q70-93 98-77", gold, 1.6);
    dot(c, 0, 0, 16, walnut); dot(c, 0, 0, 12, gold); dot(c, 0, 0, 7, colour);
    if (!crest) return;
    for (let j = 0; j < 3; j++) {
      c.save(); c.translate(76, -84); c.rotate(-.72 + j * .44);
      c.scale(1, 1 - j * .2);
      const plume = "M0 0Q-14-19-9-45Q1-56 6-39Q12-22 0 0Z";
      fill(c, plume, j === 1 ? gold : C.membrane); line(c, plume, deep, 1.6);
      line(c, "M0-5L-2-39", C.paper, 1.5);
      c.restore();
    }
  });
}

function choir(c: Pen, t: number, p: Plan, launch: number) {
  const wave = launch * Math.sin(t * 1.95);
  c.save();
  c.clip(new Path2D("M0 0H960V438H0Z"));
  c.translate(480, 370 + wave * 5); c.rotate(.011 * wave); c.translate(-480, -370);
  const crew = ease(t, p.mend, .64);
  // Lift the prow and its passenger together out of the wood of the sill.
  const rise = (sill - 293) * (1 - launch);
  faded(c, launch, () => {
    c.translate(0, rise);
    fill(c, "M49 286Q482 312 898 261L736 401H162Z", walnut);
    line(c, "M49 286Q482 312 898 261", wood, 7);
  });
  for (let i = 0; i < 3; i++) {
    const x = lerp([160, 457, 774][i], [190, 382, 658][i], launch);
    const y = lerp(sill, [345, 361, 293][i], launch);
    const width = lerp([258, 345, 284][i], [183, 212, 277][i], launch);
    const at = lerp(p.copies, p.new, i / 2), song = during(t, at, at + .89);
    faded(c, 1 - launch, () => {
      c.translate(x, y); c.scale(width / 320, 1);
      fill(c, "M-43 0H88L40 19H-99Z", wash(walnut, .29));
    });
    if (i === 2) faded(c, launch * (1 - crew), () => c.drawImage(cached("bow", seat), x - 118, y - 26, 261, 111));
    faded(c, 1 - crew, () => singer(c, i, x, y, width, t, song));
    faded(c, ease(t, at, .53) * (1 - ease(t, p.boat)), () =>
      note(c, x + width * .32, 157 - i * 38, 14, i ? middle : low));
  }
  faded(c, crew, () => {
    c.translate(594, 276); c.scale(.76, .76);
    supper(c, t, 1, .67);
  });
  faded(c, launch, () => c.drawImage(cached("hull", hull), 34, 247 + rise, 880, 219));
  c.restore();
  faded(c, launch, () => {
    for (let i = 0; i < 26; i++) {
      const y = 442 + i * 1.95, x = 173 + (i * 149) % 539 + 13 * Math.cos(t + i);
      const r = 139 - i * 4;
      line(c, `M${x - r} ${y}q${r} 6 ${2 * r} 0`, wash(i % 3 ? walnut : wood, .38 - .011 * i), 6);
    }
    for (let i = 0; i < 9; i++) {
      const x = 64 + 87 * i + 9 * Math.cos(t + i);
      line(c, `M${x} ${437 + 3 * Math.sin(t * 2 + i)}q29 6 58 1t35 -2`, C.water, 3);
    }
  });
}

function seat() {
  return plate(261, 111, c => {
    fill(c, "M53 64H209V111H53Z", walnut);
    const silk = new Path2D("M13 23Q43 30 93 19Q159 14 196 18Q228 21 248 7Q239 36 251 58Q185 86 124 76Q67 80 9 64Q25 44 13 23Z");
    fill(c, silk, rust); c.save(); c.clip(silk);
    bloom(c, 153, 70, 180, 32, walnut, .68, 5);
    bloom(c, 99, 19, 108, 26, C.proton, .73, 7);
    grain(c, silk, .57); c.restore(); line(c, silk, walnut, 2.4);
    line(c, "M19 43Q128 65 246 36", gold, 3);
    for (const x of [16, 245]) {
      line(c, `M${x} 42v26m0 -5l-8 16h16l-8-16`, gold, 4);
      dot(c, x, 59, 6, C.energy);
    }
  });
}

function hull() {
  return plate(880, 219, c => {
    c.translate(-34, -247);
    const hull = new Path2D("M57 293C296 361 669 378 891 269Q850 382 704 440Q397 466 173 434Q100 403 57 293Z");
    fill(c, hull, wood); c.save(); c.clip(hull);
    bloom(c, 419, 420, 407, 83, walnut, .82, 13);
    bloom(c, 814, 292, 163, 107, gold, .63, 17);
    for (let i = 0; i < 6; i++) {
      c.save(); c.translate(0, 23 * i);
      const seam = "M57 293C296 361 669 378 891 269";
      line(c, seam, walnut, 3); c.translate(0, 4);
      line(c, seam, wash(gold, .68), 1.2);
      c.restore();
    }
    grain(c, hull, .67); c.restore(); line(c, hull, walnut, 3);
    const rail = "M46 286C295 356 651 378 903 261";
    line(c, rail, C.ink, 18); line(c, rail, walnut, 13);
    c.translate(0, -5); line(c, rail, gold, 4);
    for (const [x, y] of [[132, 338], [213, 356], [323, 372], [437, 379], [554, 377], [677, 364], [788, 337]]) {
      dot(c, x, y, 4.5, walnut); dot(c, x, y, 2.9, gold);
    }
  });
}
