// The one under the lens becomes one of 259. Keep their places through
// both counts, until the six she drew lift out of the field.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { egg } from "../../sims/organizer";
import { microscope } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { desk } from "./needle-desk";
import { drawing, onPage, paper } from "./needle-page";

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("needle", zh, en);
  const strand = at("一只手拿头发", "a hair");
  return {
    embryo: at("这样一颗胚胎", "An embryo"), mm: at("两毫米", "two millimeters"),
    soft: at("软得像", "as soft"), lens: at("她得在显微镜底下", "She worked under a microscope"),
    point: at("一只手拿针", "with a needle"), strand,
    field: Math.max(at("做了", "She did it"), strand + 1.95), total: at("两百五十九", "two hundred"),
    alive: at("活下来的", "Seventy-three"), survivors: at("七十三颗", "Seventy-three"),
    second: at("真正长出", "grew a second body"), part: at("或者长出", "or part"),
    twins: at("二十八颗", "twenty-eight"), six: at("六颗", "six of those"),
    pencil: at("仔仔细细", "with great care"), thesis: at("写进了论文", "and wrote them up"),
  };
}
type Plan = ReturnType<typeof plan>;

const blue = mix(C.machine, C.ink, .56), umber = mix(C.energy, C.ink, .63);
const gold = mix(C.energy, C.proton, .25);
const { sin, cos, PI } = Math;

function glass(c: Pen) {
  c.drawImage(cached("needle", () => plate(444, 70, q => {
    const body = new Path2D("M0 4C210 7 324 20 442 35C317 43 181 61 0 65Z");
    fill(q, body, wash(C.water, .71));
    q.save(); q.clip(body);
    bloom(q, 134, 55, 231, 26, C.membrane, .28, 10);
    bloom(q, 354, 29, 115, 13, C.machine, .4, 23);
    grain(q, body, .37);
    fill(q, "M0 42Q228 39 438 35Q165 53 0 58Z", wash(blue, .46));
    fill(q, "M0 11Q289 19 402 32Q207 21 0 25Z", C.card);
    line(q, "M0 9Q174 13 331 25M0 54Q267 45 396 35", C.machine, 1.1);
    line(q, "M0 28Q195 24 391 33M6 59Q171 52 304 44", C.card, 2);
    q.restore();
    line(q, body, blue, 2.3);
  })), -443, -35, 444, 70);
}

function tools(c: Pen, t: number, p: Plan) {
  const press = ease(t, p.point, .75), steady = ease(t, p.strand, .56);
  faded(c, ease(t, p.point, .42), () => {
    c.translate(355 - 136 * (1 - press) + 1.7 * cos(4 * t), 137 - 64 * (1 - press) + 2 * sin(3 * t));
    c.rotate(.422 + .012 * sin(2.9 * t));
    glass(c);
  });
  const x = 661 + 74 * (1 - steady) + 2 * sin(4 * t);
  faded(c, ease(t, p.strand, .44), () => {
    c.translate(x, 278 + 20 * (1 - steady));
    c.rotate(.02 * cos(t * 3.5));
    const arc = "M-7 -106C-2 -61 -16 49 41 98Q102 147 366 196";
    line(c, arc, C.ink, 11.5);
    line(c, arc, mix(C.ink, C.proton, .32), 7);
    c.translate(-2, 2); line(c, arc, wash(C.energy, .56), 1.6);
    c.translate(4, -4); line(c, arc, wash(C.ink, .71), 1.4);
  });
  const style = { size: 23, weight: 600, halo: false };
  say(c, tr("玻璃针", "Glass needle"), 211, 144, { ...style, alpha: ease(t, p.point, .48) });
  say(c, tr("头发", "Hair"), 706, 151, { ...style, alpha: ease(t, p.strand, .44) });
}

function water(c: Pen, t: number, p: Plan, diameter: number) {
  c.drawImage(ground("night"), 0, 0, W, H);
  microscope(c, 480, 249, diameter, { t, inside: () => {
    faded(c, .72, () => c.drawImage(ground("water"), 0, 0, W, H));
    const random = brushRandom(302);
    for (let j = 0; j < 108; j++) {
      const x = random() * W + 12 * sin(j + t * .49), y = random() * H + 4 * cos(t * .38 - j);
      dot(c, x, y, .4 + random() ** 4 * 2.8, wash(j % 3 ? C.machine : C.card, .33));
    }
  } });
  faded(c, during(t, p.mm, p.point, .48), () => {
    drawn(c, "M304 421V441M304 431H656M656 421V441", 401, ease(t, p.mm), blue, 2.4);
    say(c, tr("2 毫米", "2 mm"), 480, 459, { size: 32, weight: 660, halo: false });
  });
}

// Seven pairs of staggered rows (19 + 18). The permutation only assigns
// positions to the published counts. It isn't a model of survival.
const field = (() => {
  const random = brushRandom(2024);
  const spots = Array.from({ length: 259 }, (_, i) => {
    const short = i % 37 >= 19;
    const row = 2 * Math.floor(i / 37) + Number(short);
    const col = i % 37 - (short ? 18.5 : 0);
    return { x: 52 + col * 34 + 3 * (random() - .5), y: 53 + row * 31 + 3 * (random() - .5),
      rank: random(), figure: -1 };
  }).sort((a, b) => a.rank - b.rank);
  for (let j = 0; j < 6; j++) {
    const { x, y } = onPage(j);
    const distance = (s: typeof spots[number]) => Math.hypot(.77 * x - s.x, y - s.y);
    const nearest = spots.slice(0, 28).filter(s => s.figure < 0).sort((a, b) => distance(a) - distance(b))[0];
    nearest.figure = j;
  }
  return spots;
})();
const origin = field.reduce((a, b) => Math.hypot(a.x - 480, a.y - 237) < Math.hypot(b.x - 480, b.y - 237) ? a : b);

function host() {
  return cached("host", () => {
    const tile = egg(false);
    const q = tile.getContext("2d")!;
    q.translate(120, 120);
    // This is the dark host. Its own groove is opposite the graft site.
    q.rotate(PI);
    fill(q, "M-102 -17C-105 -71 -51 -105 -9 -96Q-76 -82 -102 -17", C.ink);
    const rim = mix(C.water, C.machine, .37);
    line(q, "M-103 -18Q-101 -55 -73 -75Q-49 -96 -12 -96", wash(C.ink, .69), 3);
    line(q, "M-99 -24C-91 -61 -47 -91 -14 -94", rim, 3.1);
    const rand = brushRandom(244);
    for (let i = 0; i < 14; i++) {
      const a = .22 + i * .085;
      q.save(); q.rotate(a); q.translate(-99 + rand() * 4, 0);
      line(q, "M0 1q4 -1 7 -6", wash(C.ink, .8), 1.4);
      line(q, "M0 2q4 -1 6 -4", wash(rim, .5), 1);
      q.restore();
    }
    for (let i = 0; i < 740; i++) {
      const a = rand() * 2 * PI, r = 114 * Math.sqrt(rand());
      dot(q, r * cos(a), r * sin(a), .25 + 1.2 * rand() ** 3, wash(i % 4 ? C.ink : rim, .45));
    }
    return tile;
  });
}

function first(c: Pen, t: number, p: Plan, out: number) {
  const soft = ease(t, p.soft, .44);
  const shake = (1 - out) * (.3 + soft * (.46 + .3 * sin(2.8 * t)));
  const squash = shake * (.023 * cos(t * 11) + .011 * sin(14 * t));
  const r = lerp(lerp(195, 177, ease(t, p.embryo - 1.06, 2.11)), 13, out);
  c.save();
  c.translate(lerp(480 + 3 * sin(t * 1.3), origin.x, out), lerp(235 + shake * 3 * sin(t * 8), origin.y, out));
  c.rotate(.037 * sin(t * 1.8));
  c.scale(r * (1 + squash) / 120, r * (1 - squash) / 120);
  c.drawImage(host(), -120, -120, 240, 240);
  c.restore();
}

function counts(c: Pen, t: number, p: Plan) {
  const body = Math.min(p.second, p.twins);
  for (const [i, value, at, caption, words, color] of [
    [0, "259", p.total, tr("移植", "Grafts"), p.total, C.ink],
    [1, "73", p.survivors, tr("活下来", "Survived"), p.alive, blue],
    [2, "28", p.twins, tr("第二个身体", "Second body"), p.second, umber],
  ] as const) {
    const y = 101 + i * 139;
    const k = ease(t, at, .46);
    say(c, value, i === 2 ? 846 : 804, y, { size: 64, color, weight: 710, alpha: k, halo: false });
    say(c, caption, 804, y + 51, { size: 23, color, weight: 620, alpha: ease(t, words), halo: false });
  }
  say(c, tr("或一部分", "or part of one"), 804, 458, { size: 21, color: umber, alpha: ease(t, p.part), halo: false });
  faded(c, ease(t, body, .65), () => extra(c, 750, 374, 2.32));
}

// Both backs are mostly host tissue. The pale thread runs through the second.
function extra(c: Pen, x: number, y: number, k: number) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  const rim = oval(0, 0, 15, 14);
  fill(c, rim, mix(gold, C.paper, .1));
  line(c, rim, umber, 1.55);
  fill(c, oval(-2, 0, 7.6, 5), C.machine);
  for (const side of [-1, 1]) {
    c.save(); c.scale(1, side);
    const arc = "M-11 5Q-8 -1 1 1Q8 2 12 8Q6 6 -3 9Q-12 11 -11 5Z";
    fill(c, arc, blue);
    line(c, arc, C.ink, 1.08);
    if (side === 1) line(c, "M-6 7Q0 4 6 5", C.paper, 1.55);
    else dot(c, -7, 5, 1.32, C.paper);
    c.restore();
  }
  c.restore();
}

function ledger(c: Pen, t: number, p: Plan, out: number) {
  const six = Math.max(p.six, p.twins + 1.98);
  const lift = ease(t, six + .39, .94), sheet = ease(t, six, .8);
  const showPair = Math.min(p.second, p.twins);
  const spread = Math.min(1.27, .54 * (p.part - showPair));
  const marks = cached("bead", () => plate(28, 28, q => {
    q.drawImage(host(), 1, 1, 26, 26);
    line(q, oval(14, 14, 12.65), blue, 1.23);
    line(q, "M24 16Q22 23 15 24", C.ink, 1.4);
  }));
  faded(c, 1 - sheet, () => {
    faded(c, ease(t, p.field, .76), () => counts(c, t, p));
    field.forEach((spot, i) => {
      const { x, y, rank } = spot;
      if (t >= six && spot.figure >= 0) return;
      const alive = ease(t, lerp(p.alive, p.survivors, .43) + rank * .27, .6);
      const twin = i < 28 ? ease(t, showPair + spread * i / 27, .64) : 0;
      const show = ease(t, p.field + .51 + Math.hypot(x - origin.x, y - origin.y) * .00057, .44);
      const a = i < 73 ? 1 : 1 - alive;
      const dx = .83 * sin(t * 2 + i), dy = .7 * cos(t * 2.2 - 3 * i);
      if (i >= 73) faded(c, alive, () => line(c, oval(x, y, 11), wash(C.dead, .52), 1.3));
      faded(c, (spot === origin ? out : show) * a * (1 - twin), () => c.drawImage(marks, x + dx - 14, y + dy - 14, 28, 28));
      if (twin > 0) extra(c, x, y, twin + .19 * sin(PI * twin));
    });
  });
  faded(c, sheet, () => paper(c, ease(t, p.thesis)));
  if (t < six) return;
  for (const s of field) {
    if (s.figure < 0) continue;
    const j = s.figure, end = onPage(j);
    const x = lerp(s.x, end.x, lift), y = lerp(s.y, end.y, lift);
    const ink = ease(t, Math.max(six + 1.14, p.pencil) + j * .11, .84);
    faded(c, 1 - ease(ink, 0, .42), () => extra(c, x, y, 1 + .93 * lift));
    if (ink > 0) drawing(c, x, y, j, 1, ink);
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m), room = ease(t, m("mangold") - .23, .78);
  if (room < 1) {
    const out = ease(t, p.field, .8), leave = ease(t, p.field, .65);
    const diameter = lerp(1340, 845, ease(t, p.lens, 1.66));
    if (leave < 1) water(c, t, p, diameter);
    faded(c, leave, () => c.drawImage(ground(), 0, 0, W, H));
    if (out < 1) {
      first(c, t, p, out);
      faded(c, 1 - ease(t, p.field, .41), () => {
        c.clip(oval(480, 249, diameter / 2));
        tools(c, t, p);
      });
    }
    if (leave > 0) ledger(c, t, p, ease(out, .85, .15));
  }
  faded(c, room, () => desk(c, t, m));
}
