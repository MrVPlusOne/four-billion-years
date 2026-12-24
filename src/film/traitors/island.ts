import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell } from "../cells";
import type { Moments } from "../film";
import { C, cached, camera, drawn, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { curledYoung, joey, opossum } from "./island-art";
import { habitat, panorama } from "./island-shore";

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("island", zh, en);
  const b = (zh: string, en: string) => m("tails", zh, en);
  return {
    start: m("island"), repair: a("身体会修自己", "A body repairs itself"), heal: a("伤口能长好", "Cuts heal"),
    newSkin: a("皮肤一直在换新的", "skin is always being renewed"), why: a("那为什么", "So why"),
    coast: a("先去一座小岛", "Let's visit an island"), family: a("岛上的负鼠", "For thousands of years"),
    predators: a("几乎没有野兽", "there's been almost nothing"), mainland: a("跟大陆上的亲戚比", "Do they grow old"),
    answer: m("tails"), evidence: b("可你怎么知道", "But how do you know"),
    tail: b("看尾巴", "Look at their tails"), tendons: b("尾巴里有", "There are tendons"),
    age: b("年纪越大", "they get stiffer"), slower: b("岛上的，硬得", "On the island, that"),
    mothers: b("再看妈妈", "And look at the mothers"), first: b("大陆上的妈妈", "On the mainland"),
    second: b("第二个养孩子的年头", "second breeding year"), pouch: b("袋子里的", "the young in her pouch"),
    growth: b("就长得慢了", "are growing more slowly"), same: b("岛上的，看不出", "On the island, there's no"),
    litter: b("只是，岛上的妈妈", "But island mothers"), fewer: b("生得少一点", "slightly fewer"),
  };
}
type Plan = ReturnType<typeof plan>;

const coral = mix(C.selfish, C.paper, .58), russet = mix(C.selfish, C.ink, .46);
const sea = mix(C.membrane, C.ink, .38), wood = mix(C.ok, C.ink, .48);
const { sin, cos } = Math;

// The opening cut is a gap in the layer that closes from its edges.
// Follow the replacement cells up to where the surface flakes away.
const dermis = () => cached("dermis", () => plate(960, 540, c => {
  c.drawImage(ground(), 0, 0, 960, 540);
  const rand = brushRandom(525), d = new Path2D("M0 334Q480 351 960 334V540H0Z");
  fill(c, "M0 157H960V363H0Z", mix(C.membrane, C.paper, .71));
  fill(c, d, mix(C.paper, coral, .53));
  c.save(); c.clip(d);
  for (let i = 0; i < 43; i++) {
    const x = 960 * rand(), y = 387 + 150 * rand();
    bloom(c, x, y, 135, 40, i % 2 ? coral : C.paper, .58, i + 1);
    for (let j = 0; j < 4; j++) line(c, `M${x - 152} ${y + 4 * j}q90 37 152 0t169 -14`, wash(russet, .22), 1.3);
  }
  grain(c, d, .55); c.restore();
}));

const cut = () => cached("cut", () => plate(260, 243, c => {
  const d = new Path2D("M3 16Q45 34 73 28T150 36Q190 41 253 19L186 184Q145 228 109 213Q72 192 50 107Z");
  fill(c, d, mix(coral, C.selfish, .63));
  c.save(); c.clip(d);
  bloom(c, 127, 139, 83, 84, russet, .75, 41);
  bloom(c, 102, 29, 133, 45, coral, .65, 85);
  const rand = brushRandom(596);
  for (let i = 0; i < 163; i++) {
    const x = rand() * 252, y = 8 + rand() * 193;
    dot(c, x, y, rand() * 6 + 1, wash(i % 2 ? russet : coral, .31));
  }
  line(c, "M3 16Q45 34 73 28T150 36Q190 41 253 19", russet, 4);
  grain(c, d, .52); c.restore();
}));

function healing(c: Pen, t: number, p: Plan) {
  const age = t - p.start;
  const close = through(t, [p.repair, 0], [p.heal, .41], [p.newSkin + .76, 1]);
  const lift = ease(t, p.newSkin, p.why - p.newSkin + 1.7);
  const cell = cached("epidermis", () => plate(122, 58, a => animalCell(a, 61, 29, 119, { shape: "skin", cut: .76 })));
  const surface = cached("surface", () => plate(122, 58, a => animalCell(a, 61, 29, 119, { shape: "skin", cut: 0 })));
  camera(c, 480, 274, 1 + .22 * ease(t, p.repair, 2.4) - .21 * ease(t, p.why, 2.6), () => {
    c.drawImage(dermis(), 0, 0, 960, 540);
    for (let row = 6; row >= 0; row--) {
      const rising = row - lift;
      const y = 156 + 37 * rising;
      const gap = (1 - close) * Math.max(0, 37 - 28 * row);
      for (let i = -6; i < 6; i++) {
        const x = 480 + (i + .5) * 106 + (12 + 5 * close) * (row % 2 ? 1 : -1) + Math.sign(i + .5) * gap;
        const shed = row ? 0 : ease(lift, (i + 6) * .054, .39);
        const yy = y + 5 * sin(x * .017 + .28 * age) - 67 * shed;
        const h = row ? 58 : 41;
        faded(c, Math.min(1 - shed, row === 6 ? lift : 1), () => {
          c.translate(x + 38 * shed, yy); c.rotate(.056 * cos(i * 17 + row) + shed * .41 * sin(i + 2));
          c.drawImage(row ? cell : surface, -61, -h / 2, 122, h);
          if (row === 1) faded(c, lift, () => c.drawImage(surface, -61, -h / 2, 122, h));
        });
      }
    }
    faded(c, 1 - ease(close, .76, .24), () => {
      const w = 86 * (1 - close);
      c.drawImage(cut(), 469 - w / 2, 130 - 37 * lift, w, 69 - 23 * close);
    });
  });
  const day = close < .3 ? 1 : close < .90 ? 3 : 10;
  faded(c, 1 - ease(lift, .052, .12), () => {
    const paper = new Path2D();
    paper.roundRect(289, 20, 382, 65, 16);
    fill(c, paper, wash(C.paper, .94));
    say(c, tr("举个例子", "An example"), 398, 53, { size: 23, weight: 630 });
    say(c, tr(day + " 天", "Day " + day), 574, 53, { size: 38, weight: 690 });
  });
}

function question(c: Pen, t: number, p: Plan) {
  const coast = ease(t, p.coast, .77), family = ease(t, p.family, .84);
  if (coast < 1) healing(c, t, p);
  if (family < 1) faded(c, coast, () => panorama(c, t, ease(t, p.coast, 2.4)));
  if (!family) return;

  const pair = ease(t, Math.max(p.predators, p.mainland - .95), 1.57);
  const height = 540 - pair * 270;
  faded(c, family, () => {
    habitat(c, t, true, height, pair);
    if (pair > 0) {
      habitat(c, t, false, 540 - height, 1);
      line(c, `M0 ${height}H960`, C.paper, 4);
    }
  });
  // The stage moves this paper with the picture beneath the question.
  const asked = during(t, p.mainland, p.answer + .72, .62);
  faded(c, asked, () => {
    const paper = c.createLinearGradient(602, 0, 695, 0);
    paper.addColorStop(0, wash(C.paper, 0));
    paper.addColorStop(1, C.paper);
    c.fillStyle = paper; c.fillRect(602, 0, 358, 540);
  });
}

// Same pull, same starting shape. Show stiffness as resistance to bending,
// leaving the young tendon's arc behind for comparison.
function bundle(c: Pen, t: number, p: Plan, island: boolean) {
  const pull = ease(t, p.tendons, .65);
  const older = ease(t, p.age, Math.max(.75, p.slower - p.age - .34));
  const difference = ease(t, p.slower, .58);
  const stiff = older * (island ? .14 : .79) + difference * (island ? .02 : .21);
  const bend = pull * (138 - 134 * stiff) * (1 + .015 * sin(t * 3.5));
  const colour = island ? sea : wood;
  const curve = (y: number, d: number, end = 151) =>
    `M-162 ${y}C-64 ${y} 27 ${y + d * .09} ${end} ${y + d}`;
  c.save();
  c.translate(0, 285);
  faded(c, older, () => {
    c.setLineDash([7, 7]); line(c, curve(40, 138, 130), wash(C.ink, .62), 2.6);
  });
  const rand = brushRandom(231);
  const fibre = mix(C.energy, C.paper, .58);
  for (let j = -3; j <= 3; j++) {
    const y = j * 11, d = bend + j * (1.1 + (1 - pull) * 4) + 3 * sin(j * 2);
    const end = 163 - 19 * rand() - bend * .18;
    line(c, curve(y, d, end), mix(C.energy, russet, .71), 12.8);
    line(c, curve(y, d, end), mix(fibre, coral, rand() * .68), 10.4);
    for (let i = 0; i < 4; i++) {
      line(c, curve(y + i * 2.4 - 3.6, d, end + rand() * 12), wash(i % 2 ? russet : C.paper, .6), .92);
    }
  }
  fill(c, "M-174 -57H-151V57H-174Z", mix(C.machine, C.paper, .43));
  line(c, "M-174 -57H-151V57H-174ZM-167 -56V55", C.ink, 1.8);
  faded(c, pull, () => {
    c.translate(154 - bend * .18, bend - 47);
    line(c, "M0 -38V0M-10 -15L0 0L10 -15", C.paper, 9);
    line(c, "M0 -38V0M-10 -15L0 0L10 -15", colour, 4.9);
  });
  c.restore();
}

const pouch = () => cached("pouch", () => plate(412, 202, c => {
  const d = new Path2D("M11 99C24 19 97 6 198 9Q399 1 401 97C394 164 337 185 212 193Q26 194 11 99Z");
  fill(c, d, mix(coral, russet, .62)); c.save(); c.clip(d);
  bloom(c, 221, 145, 211, 84, coral, .74, 6);
  bloom(c, 195, 66, 147, 61, C.ink, .64, 20);
  grain(c, d, .6); c.restore();
  line(c, d, mix(C.machine, C.ink, .36), 11);
  line(c, d, mix(C.dead, C.paper, .53), 6);
  const rand = brushRandom(2045);
  for (let i = 0; i < 1420; i++) {
    const a = Math.PI * 2 * rand(), r = rand() * .09;
    const x = 206 + (193 + 82 * r) * cos(a), y = 100 + (90 + 47 * r) * sin(a);
    line(c, `M${x} ${y}l${(rand() - .62) * 28} ${-10 * sin(a)}`, wash(i % 2 ? C.paper : C.ink, .38), 1.3);
  }
}));

function inside(c: Pen, x: number, y: number, scale: number) {
  c.drawImage(pouch(), x - 206 * scale, y - 101 * scale, 412 * scale, 202 * scale);
}

// Compare young at the same stage in two successive breeding years.
// Both start at the same size. The first cohort stays beside the second.
function growth(c: Pen, t: number, p: Plan, island: boolean) {
  const year = (label: string, y: number, appear: number, begin: number, full: number) => {
    faded(c, ease(t, appear, .42), () => {
      say(c, label, -146, y - 39, { size: 25, weight: 650 });
      const width = lerp(47, full, ease(t, begin, .68));
      for (let i = 0; i < 3; i++) curledYoung(c, -85 + 96 * i + (92 - width) / 2, y, width);
      line(c, `M-87 ${y + 1}h286`, wash(C.inkSoft, .5), 2);
    });
  };
  year(tr("第一年", "Year 1"), 312, p.first, p.first + .26, 94);
  year(tr("第二年", "Year 2"), 429, island ? p.same : p.second,
    island ? p.same : p.growth, island ? 94 : 60);
}

function litter(c: Pen, t: number, p: Plan, island: boolean) {
  // Illustrative litters. The study reports a difference between populations.
  const n = island ? 6 : 7;
  inside(c, 0, 332, .96);
  for (let i = 0; i < n; i++) {
    const row = i >= 3;
    const x = row ? (i - (n + 2) / 2) * 79 : (i - 1) * 81;
    const y = (row ? 364 : 300) + 3 * sin(i * 16) - (Math.abs(x) > 100 ? 8 : 0);
    const angle = .23 * sin(i + 1.3) + .032 * sin(t * 2 + i);
    c.save(); c.translate(x, y); c.rotate(angle);
    curledYoung(c, -43, 22, 87);
    c.restore();
  }
  say(c, tr(`例如 ${n} 只`, `e.g. ${n} young`), 0, 451,
    { size: 35, weight: 680, color: island ? sea : wood, alpha: ease(t, p.fewer, .58) });
}

function compare(c: Pen, t: number, p: Plan, island: boolean) {
  // Clear the opposite animal's head with the tail before moving level.
  const apart = ease(t, p.evidence, 1.23), level = ease(t, p.evidence + .67, 1.13);
  const tail = ease(t, p.tail, .58), focus = ease(t, p.tail, .91), mothers = ease(t, p.mothers, .82);
  const count = ease(t, p.litter + .22, .62);
  const x = lerp(480, island ? 240 : 720, apart);
  const y = lerp(island ? 135 : 405, 269, level) - 128 * focus - 19 * mothers;
  const scale = .375 + .21 * level - .29 * focus - .018 * mothers;
  const colour = island ? sea : wood;
  c.save(); c.translate(x, 0);
  const dx = 62 * focus;
  faded(c, ease(level, .64, .36), () => {
    const name = island ? tr("岛上", "Island") : tr("大陆", "Mainland");
    say(c, name, (island ? -132 : 132) * focus, 46 + ease(focus, .75, .25) * 52, { size: 27, weight: 670, color: colour });
  });
  c.save(); c.scale(island ? 1 : -1, 1);
  opossum(c, dx, y, scale, t + (island ? 0 : 1.9), 1 - mothers, !island);
  c.restore();
  const tx = (island ? 1 : -1) * (dx + 221 * scale), ty = y + 235 * scale;
  faded(c, 1 - mothers, () => {
    ring(c, tx, ty, scale * 131, scale * 94, tail, russet);
    drawn(c, `M${tx - 96 * scale} ${ty + 44 * scale}L-160 269`, 316, focus, wash(russet, .65), 1.6);
    faded(c, ease(t, p.tendons, .42), () => bundle(c, t, p, island));
  });
  faded(c, mothers, () => {
    const belly = (island ? 1 : -1) * (dx - 14);
    inside(c, belly, y + 2, .132);
    joey(c, belly, y + 2, .24, -.22, true);
    const callout = during(t, p.mothers, p.first + .66) + count;
    faded(c, callout, () => {
      line(c, `M${belly - 14} ${y + 15}L-29 228`, wash(C.ink, .63), 1.7);
      dot(c, -29, 228, 2.7, C.ink);
    });
    faded(c, during(t, p.pouch, p.growth + .42), () => {
      if (!island) ring(c, belly, y, 37, 22, 1, russet);
    });
    faded(c, 1 - count, () => growth(c, t, p, island));
    faded(c, count, () => litter(c, t, p, island));
    faded(c, 1 - ease(t, p.first), () => {
      inside(c, 0, 332, .96);
      curledYoung(c, -136, 405, 262);
    });
  });
  c.restore();
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m), paper = ease(t, p.evidence, .84);
  c.lineJoin = c.lineCap = "round";
  if (paper < 1) question(c, t, p);
  if (paper === 0) return;
  faded(c, paper, () => {
    c.drawImage(ground(), 0, 0, 960, 540);
    line(c, "M480 39V471", wash(C.ink, .19 * ease(t, p.evidence + 1.44)), 1.5);
    for (const island of [true, false]) compare(c, t, p, island);
  });
  say(c, tr("举个例子", "An example"), 480, 53,
    { size: 23, weight: 620, alpha: ease(t, p.litter) });
  const tendon = during(t, p.tendons, p.mothers + .51);
  say(c, tr("尾巴里的筋", "Tail tendons"), 480, 102, { size: 25, weight: 650, alpha: tendon });
}
