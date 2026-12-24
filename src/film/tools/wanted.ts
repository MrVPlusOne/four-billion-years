// One alternating row. Follow the middle fragment to its source, then
// a fresh fragment and its flanking repeat into both daughter cells.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, line, plate, type Pen } from "../../sims/illustration";
import { bacterium } from "../cells";
import type { Moments } from "../film";
import { C, cached, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dnaThread } from "../molecules";
import { blue, compare, incoming, miniature, phage, pieces, portrait, recent, red, repeat, strip } from "./wanted-art";
import { salinas } from "./wanted-salt";
import { yoghurt } from "./wanted-yoghurt";

const { sin, cos, PI } = Math;
const pink = mix(C.selfish, C.paper, .72);
const row = [repeat, pieces[0], repeat, pieces[1], repeat, pieces[2], repeat];
const saved = [repeat, recent, ...row];

function plan(m: Moments) {
  const w = (zh: string, en: string) => m("wanted", zh, en);
  return {
    start: m("wanted"), tiny: w("细菌这样的小东西", "bacteria"),
    hunt: w("它们也会被病毒盯上", "Viruses hunt them too"),
    year: w("上世纪九十年代", "In the nineteen nineties"),
    mojica: w("西班牙人莫希卡", "a Spanish scientist"),
    pond: w("在盐田里", "in a microbe"),
    run: w("同一小段字母", "The same short run"),
    dozens: w("重复了几十遍", "repeated dozens"),
    between: w("中间夹着的", "And in between"),
    unlike: w("却段段不一样", "pieces that were all different"),
    years: w("十多年里", "For more than ten years"),
    check: w("后来他拿去一比", "Then he compared"),
    virus: w("好些是病毒的字母", "and many of them"),
    list: w("这是一份通缉名单", "It was a wanted list"),
    visit: w("病毒来过", "When a virus has been there"),
    cut: w("剪下一小段", "they snip off a piece"),
    keep: w("存进自己的 DNA", "and keep it"),
    divide: w("还能传给后代", "They even pass it"),
    proof: m("yoghurt", "二〇〇七年", "In two thousand and seven"),
    doubt: m("yoghurt", "这份名单，真的管用吗", "Does this list really work"),
  };
}
type Plan = ReturnType<typeof plan>;

function brine(c: Pen, age: number, salt: boolean, focus: number) {
  c.drawImage(cached(salt ? "brine" : "water", () => plate(960, 540, q => {
    q.drawImage(ground(salt ? "paper" : "deep"), 0, 0, 960, 540);
    if (salt) {
      q.fillStyle = pink;
      q.fillRect(0, 0, 960, 540);
      bloom(q, 84, 442, 426, 220, C.selfish, .31, 88);
      bloom(q, 855, 368, 352, 283, C.machine, .23, 68);
    }
    bloom(q, 504, 114, 431, 236, C.paper, .41, 42);
  })), 0, 0, 960, 540);
  const r = brushRandom(3182);
  for (let i = 0; i < 84; i++) {
    const x = r() * 990 - 15 + 8 * cos(i + age * .59), y = r() * 561 - 11 + 9 * sin(age * .77 + i);
    dot(c, x, y, .7 + 3 * r() ** 2, wash(i % 3 ? C.inkSoft : C.card, .1 + .27 * r()));
  }
  for (const [x, y, size, a] of [[64, 147, 211, .61], [733, 17, 354, .32], [975, 384, 211, -1.3],
    [179, 511, 354, -.61], [366, 30, 176, -.41], [784, 449, 171, -.98]]) {
    bacterium(c, x + 22 * sin(age * .5 + x), y + 15 * cos(age * .46 + x), size, {
      t: age + x, cut: .46, angle: a + .14 * sin(age * .51 + x), bend: .43,
      colour: salt ? C.selfish : C.ok, alpha: (size > 200 ? .36 : .19) * (1 - focus),
    });
  }
}

function microbes(c: Pen, t: number, p: Plan) {
  const age = t - p.start;
  brine(c, age, false, 0);
  const close = ease(t, p.tiny, p.hunt - p.tiny), spot = ease(t, p.hunt, 1.41);
  c.save();
  c.translate(480 + 11 * sin(age), 259 + 67 * close + 11 * cos(.7 * age));
  c.rotate(-.24 + .05 * sin(age));
  const size = 477 + 126 * close;
  bacterium(c, 0, 30, size, { width: .47 * size, t: age });
  faded(c, ease(t, p.hunt), () => {
    phage(c, -67 + 23 * spot, -235 + 52 * spot, 156, -.24 + .2 * spot, recent, age);
    phage(c, -414 + 139 * spot, -169 + 51 * spot, 142, -.64, recent, age);
  });
  c.restore();
}

function shore(c: Pen, t: number, p: Plan) {
  const travel = Math.min(2.24, (p.run - p.pond) * .73);
  const dive = ease(t, p.pond, travel), see = ease(t, p.pond + travel * .54, travel * .46);
  const age = t - p.start;
  if (see < 1) {
    salinas(c, age, dive);
    say(c, tr("盐田", "Salt ponds"), 619, 357, {
      size: 26, weight: 660, color: red, alpha: during(t, p.year + .47, p.pond + travel * .77),
    });
    const style = { weight: 650, align: "left", color: blue } as const;
    const away = 1 - ease(t, p.pond, .62);
    say(c, tr("1990 年代", "1990s"), 62, 50, { ...style, size: 33, alpha: away * ease(t, p.year + .28) });
    say(c, tr("莫希卡", "Francisco Mojica"), 62, 93, {
      ...style, color: C.ink, size: 35, alpha: away * ease(t, p.mojica),
    });
  }
  faded(c, see, () => {
    const zoom = ease(t, p.pond + travel * .68, p.run - p.pond - travel * .68);
    brine(c, age, true, zoom);
    const size = 350 + 1010 * zoom;
    bacterium(c, 480, 270 + 16 * sin(age) * (1 - zoom), size, {
      width: size * .53, t: age * .68, angle: -.46 * (1 - zoom), colour: C.selfish,
    });
  });
}

function array(c: Pen, t: number, p: Plan) {
  const age = t - p.start;
  const expand = ease(t, p.dozens, .69), gaps = ease(t, p.between);
  const checking = ease(t, p.check, .78), poster = ease(t, p.list, .52);
  const add = ease(t, p.visit, .77), open = ease(t, p.cut, .73);
  const step = lerp(253, 123, expand) - 29 * add;
  const y = lerp(220, 136, expand);
  const middle = 480 + step * (1 - expand + open);
  const same = during(t, p.run, p.between + .14, .37);
  const different = during(t, p.between, p.years + .14, .43);
  for (const [i, piece] of row.entries()) {
    const x = middle + (i - 3) * step;
    const colour = piece === repeat ? 1 : ease(t, p.unlike + (i - 1) * .22, .45);
    const show = i === 3 ? 1 - checking * (1 - poster) : 1;
    const on = piece === repeat ? same : colour * different;
    const opacity = piece === repeat ? 1 - .72 * different : .26 + .74 * gaps;
    faded(c, (i === 2 ? 1 : ease(expand, .58, .42)) * opacity * show, () => {
      strip(c, x, y, step / 4, piece, colour);
      faded(c, on, () => line(c, `M${x - .4 * step} ${y + .275 * step + 14}h${.8 * step}`, piece.ink, 7));
    });
  }
  say(c, tr("一模一样", "All the same"), 480, 356 - 46 * expand, { size: 43, weight: 670, color: blue, alpha: same });
  say(c, tr("段段不同", "All different"), 480, 310, { size: 43, weight: 670, alpha: different });
  say(c, tr("十多年", "10+ years"), 480, 310, { size: 39, weight: 650, alpha: during(t, p.years, p.check + .2) });

  const piece = pieces[1];
  const match = ease(t, p.virus, .84);
  faded(c, checking * (1 - poster), () => {
    const x = 480, base = 371, pitch = 44;
    const drop = ease(t, p.check + .3, Math.min(1.25, p.virus - p.check));
    strip(c, x, lerp(y, 228, drop), lerp(step / 4, pitch, drop), piece);
    incoming(c, age, x, base, pitch, piece, 191);
    strip(c, x, base, pitch, piece, match);
    compare(c, x, 228, base, pitch, piece, match);
    faded(c, match, () => {
      phage(c, 115, base, 172, -PI / 2, piece, age, .7);
      say(c, tr("病毒的 DNA", "Viral DNA"), 275, 303, { size: 26, weight: 640 });
    });
  });
  faded(c, poster * (1 - add), () => {
    for (let i = 0; i < 3; i++) portrait(c, 480 + 246 * (i - 1), 318 + 16 * (1 - poster), .89, i);
    say(c, tr("通缉名单", "Wanted list"), 480, 53, { weight: 730, size: 37, color: red });
  });
  // The old first repeat slides right with its row. Its copy stays
  // behind, making room for the excised viral piece between the two.
  if (!add) return;
  const cut = ease(t, p.cut, .54), keep = ease(t, p.keep, .76);
  const x = 421, base = 350;
  faded(c, add * (1 - keep), () => {
    phage(c, 115, base, 192, -PI / 2, recent, age, cut);
    incoming(c, age, x, base, 39, recent, 194, cut);
  });
  faded(c, open, () => strip(c, middle - (3 + 2 * open) * step, y, step / 4, repeat));
  const align = ease(keep, 0, .64);
  faded(c, add, () => strip(c, lerp(x, middle - 4 * step, align), lerp(base - 66 * cut, y, ease(keep, .36, .64)),
    lerp(39, step / 4, align), recent));
  say(c, tr("自己的 DNA", "Its own DNA"), 480, 355, {
    size: 30, color: blue, weight: 650, alpha: during(t, p.keep, p.divide + .18),
  });
}

function daughters(c: Pen, t: number, p: Plan, retreat: number) {
  const age = t - p.start;
  const pinch = ease(t, p.divide + .26, 1.26);
  const separate = ease(t, p.divide + .24, .72), width = 725 - 201 * pinch;
  const copy = ease(t, p.divide + .52, .46);
  const y = 267 + 6 * sin(age * .7);
  const awake = ease(t, p.doubt, 1.15);
  bacterium(c, 480, y, width, { t: age * .68, pinch, width: width * .52, cut: 0 });
  for (const s of [-1, 1]) {
    const x = 480 + s * separate * width * (.249 + .161 * pinch);
    const step = width * lerp(.72, .33 + .13 * pinch, separate) / saved.length;
    const r = step * saved.length * .5;
    const h = width * (.16 - .046 * separate);
    faded(c, s < 0 ? 1 : copy, () => {
      c.translate(x, y + h * .31);
      const d = new Path2D();
      d.moveTo(-r, 0);
      d.bezierCurveTo(-1.29 * r, -h, -.6 * r, -h * 1.37, -.2 * r, -.84 * h);
      d.bezierCurveTo(.41 * r, -.1 * h, .83 * r, -h * 1.49, .41 * r, -h * 1.22);
      d.bezierCurveTo(-.19 * r, -.88 * h, 1.24 * r, -h, r, 0);
      dnaThread(c, d, 7, { t: age });
      faded(c, ease(retreat, .47, .53), () => {
        for (const [i, piece] of saved.entries()) miniature(c, (i - 4) * step, 0, step, 36 + (1 - separate) * 9, piece);
      });
      drawn(c, `M${-r} 25q${r} 8 ${2 * r} -1`, 2 * r + 1, awake, red, 4);
    });
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  if (t >= p.proof + .82) return yoghurt(c, t, m);
  const coast = ease(t, p.year, .73);
  const study = ease(t, p.run - .45, .78);
  const family = ease(t, p.divide - .28, .84);
  if (coast < 1) microbes(c, t, p);
  if (study < 1) faded(c, coast, () => shore(c, t, p));
  if (study > 0) {
    faded(c, study, () => c.drawImage(ground(), 0, 0, 960, 540));
    faded(c, family, () => daughters(c, t, p, family));
    faded(c, study * (1 - ease(family, .4, .55)), () => {
      array(c, t, p);
    });
  }
  faded(c, ease(t, p.proof, .82), () => yoghurt(c, t, m));
}
