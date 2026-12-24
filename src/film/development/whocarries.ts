import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { nucleus } from "../cells";
import type { Moments } from "../film";
import { C, cached, camera, drawn, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { grownFish, zebrafish } from "./whocarries-fish";
import { herd, profile } from "./whocarries-zebras";

const indigo = mix(C.membrane, C.ink, .76);
const rust = mix(C.selfish, C.ink, .29);

function plan(m: Moments) {
  const fish = (zh: string, en: string) => m("whocarries", zh, en);
  const z = (zh: string, en: string) => m("zebratime", zh, en);
  return {
    question: fish("到底是什么", "what is it"), unknown: fish("还没找到", "nobody has found it"),
    danio: fish("另一种带条纹的小鱼", "another striped little fish"), clue: fish("给了一点线索", "has given us a clue"),
    skin: fish("它皮肤里的", "The color cells"), near: fish("紧挨着的", "affect the ones"),
    touch: fish("会互相影响", "right next to them"), arm: fish("有些还会", "and some reach out"),
    far: fish("去够远一点的", "to cells further away"), two: fish("所以，不一定", "So it doesn't have to"),
    rule: fish("要紧的是", "What matters"), further: fish("够得更远", "reaches further"),
    zebras: m("zebratime"), different: z("不同的斑马", "Different kinds"),
    back: z("有人倒推", "Somebody worked backward"), once: z("假如条纹只画一次", "Suppose the stripes"),
    same: z("每一道都差不多宽", "all about the same width"), when: z("那么，有几道", "Then how many"),
    compare: z("就看画得早", "depends on when"), early: z("画得早，身子", "Drawn early"), small: z("身子还小", "while the body is small"),
    room: z("就能排下", "there's room"),
    few: z("二三十道", "twenty or thirty"), grow: z("后来都给拉宽了", "and later they're stretched"),
    late: z("晚一两个星期", "a week or two later"), big: z("身子大了一圈", "on a bigger body"),
    many: z("七八十道", "seventy or eighty"), guess: z("这还只是推算", "That's only a calculation"),
    unseen: z("没有人在", "Nobody has seen"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const onLand = ease(t, p.zebras, .64), rewind = ease(t, p.back, .84);
  c.lineJoin = c.lineCap = "round";
  if (onLand < 1) fish(c, t, p);
  if (rewind < 1) faded(c, onLand, () => herd(c, t, p.zebras, p.different));
  faded(c, rewind, () => reckoning(c, t, p));
}

function fish(c: Pen, t: number, p: Plan) {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const other = ease(t, p.danio, .68), zoom = ease(t, p.clue + .31, Math.max(1.62, p.skin - p.clue + .61));
  const skin = ease(t, p.skin, .79);
  faded(c, 1 - other, () => grownFish(c, t, p.question, p.unknown));
  faded(c, other * (1 - skin), () => zebrafish(c, t, zoom));
  say(c, tr("斑马鱼", "Zebrafish"), 480, 443, { size: 24, weight: 650, alpha: ease(other, .68, .32) * (1 - ease(zoom, 0, .21)) });
  faded(c, skin, () => camera(c, 480, 270, lerp(.83, 1, zoom), () => pigment(c, t, p)));
}

// Melanophores are dendritic. Pigment granules follow their branching
// processes right out to the fingers. Xanthophores have broader lobes.
const black = new Path2D(`M-33-45
  C-41-69-39-69-65-86Q-53-82-45-77L-42-102Q-38-59-17-62
  Q1-60 11-106Q13-96 9-84L28-97Q9-76 13-61C19-40 59-68 71-89
  Q69-75 60-70L85-73Q47-59 48-48C49-27 62-29 97-35
  Q80-28 93-23L122-14Q90-20 82-13L70-8C48 4 99 19 109 18
  Q113 19 89 22L108 41Q86 25 62 27C38 29 52 50 68 62
  Q46 55 45 44Q38 55 52 75Q40 61 36 53Q24 37 16 54
  C9 70 17 77 13 98Q10 77-1 80L-30 95Q-5 69-18 58
  Q-32 45-53 77L-53 67Q-72 74-84 87Q-78 70-60 66
  C-42 55-38 38-60 37Q-80 43-97 61L-86 42L-119 44
  C-95 39-81 33-70 19C-66 10-76 6-91 6L-84 2L-116-11
  Q-79-3-58-16C-45-26-53-39-74-47Q-61-51-47-38Q-34-33-33-45Z`);
const yellow = new Path2D(`M-66-32Q-85-56-68-56Q-51-51-45-52C-30-52-28-72-17-75
  Q-5-81 3-67C19-48 23-75 32-70C39-66 31-52 45-49Q64-50 73-60
  C84-53 54-30 68-23Q96-10 87-3C80 4 61 3 75 24Q89 46 67 40
  Q49 33 55 54C54 76 32 47 22 65Q13 87 8 82C-4 79 0 57-20 65
  Q-44 78-41 59C-38 45-65 56-69 50C-75 44-54 33-73 25
  Q-101 16-84 9C-70 2-68-9-87-18Q-109-25-66-32Z`);

function chromatophore(c: Pen, dark: boolean) {
  const rand = brushRandom(dark ? 73 : 6);
  const shape = dark ? black : yellow;
  const edge = dark ? indigo : mix(C.energy, C.ink, .37);
  const base = dark ? mix(indigo, C.machine, .43) : mix(C.energy, C.paper, .38);
  c.save();
  c.clip(shape);
  fill(c, shape, base);
  bloom(c, -9, -2, 78, 61, dark ? C.ink : C.energy, .9, 42);
  bloom(c, 13, 22, 69, 31, edge, .65, 95);
  bloom(c, -17, -43, 43, 22, C.water, .28, 16);
  for (let i = 0; i < 1200; i++) {
    const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * 112;
    dot(c, r * Math.cos(a), r * Math.sin(a), .65 + rand() * 2.4, wash(i % 5 ? edge : C.paper, .11 + rand() * .42));
  }
  grain(c, shape, .85);
  c.restore();
  line(c, shape, edge, 1.6);
}

function cell(c: Pen, t: number, x: number, y: number, dark: boolean, size = 1) {
  c.save();
  c.translate(x, y);
  c.rotate((x > 720 ? .41 : 0) + .04 * Math.sin(t + y));
  const breathe = .022 * Math.sin(t * 2.11 + x * .05);
  c.scale(size * (1 + breathe), size * (1 - breathe));
  c.drawImage(cached(dark ? "black" : "gold", () => plate(260, 234, q => {
    q.translate(130, 117);
    chromatophore(q, dark);
  })), -130, -117, 260, 234);
  nucleus(c, -6, -2, dark ? 39 : 32, { t, alpha: .67 });
  c.restore();
}

function pigment(c: Pen, t: number, p: Plan) {
  c.drawImage(cached("skin", () => plate(960, 540, q => {
    q.drawImage(ground("water"), 0, 0, 960, 540);
    bloom(q, 463, 150, 663, 145, C.energy, .16, 39);
    bloom(q, 455, 373, 653, 144, C.machine, .2, 17);
    const rand = brushRandom(337);
    for (let j = -1; j < 5; j++) {
      for (let i = -1; i < 6; i++) {
        const x = i * 212 + j % 2 * 106, y = j * 134 + 18 * rand();
        line(q, `M${x} ${y}q-178 59 -12 142`, wash(indigo, .077), 3.3);
      }
    }
  })), 0, 0, 960, 540);
  faded(c, .17, () => {
    cell(c, t, 447, -2, false, 1.41);
    cell(c, t, 14, 373, true, 1.12);
    cell(c, t, 645, 350, true, .89);
    cell(c, t, 968, 399, true, 1.45);
  });

  const meet = ease(t, p.near, Math.max(.55, p.touch - p.near));
  const part = ease(t, p.touch + .56, .96);
  const reach = ease(t, p.arm, p.far - p.arm + .43);
  const away = 19 * part;
  const hand = `M373 286C451 ${265 + 11 * Math.sin(t)} 478 159 577 186S673 211 711 193Q735 183 761 170`;
  drawn(c, hand, 420, reach, indigo, 8.3);
  drawn(c, hand, 420, reach, C.machine, 2.5);
  drawn(c, "M711 193Q729 195 752 216", 53, ease(reach, .9, .1), indigo, 4);
  // The close pair touch, then separate. The thin process from the
  // same dark cell can still make contact at several cell diameters.
  const repeat = ease(t, p.two + .43, 1.21);
  const x = 262 - 51 * meet + 31 * part - 43 * repeat, y = 199 + part * 7 - 14 * repeat;
  fill(c, `M343 254C285 261 ${x + 22} ${y + 8} ${x + 5} ${y - 3}q-10-3-6 6Q270 261 341 289Z`, indigo);
  line(c, `M319 263Q${x + 40} ${y + 39} ${x + 5} ${y + 4}`, wash(C.machine, .56), 2);
  cell(c, t, 144 - away, 174 - 9 * part, false, 1.13);
  cell(c, t, 353 + away, 282 + 8 * part, true, 1.08);
  cell(c, t, 815, 162, false, 1.12);
  const close = during(t, p.touch, p.arm + .45, .43);
  const far = during(t, p.far + .13, p.two + .84, .42);
  faded(c, close, () => ring(c, 224, 213, 33, 33, close, rust));
  faded(c, far, () => ring(c, 736, 181, 35, 35, far, rust));
  say(c, tr("色素细胞", "Pigment cells"), 480, 448, { weight: 620, size: 26, alpha: during(t, p.skin, p.two + .77, .5) });

  // Revisit both contacts as the narration compares their ranges.
  const showNear = during(t, p.two + .89, p.further + .42, .62);
  const showFar = during(t, p.further, p.zebras + .38, .58);
  faded(c, showNear, () => ring(c, 207, 192, 37, 36, showNear, rust));
  faded(c, showFar, () => ring(c, 736, 181, 35, 35, showFar, rust));
  const short = ease(t, p.rule, .85), long = ease(t, p.further, .58);
  faded(c, short, () => {
    drawn(c, "M371 418v13H123v-13", 274, short, indigo, 2.6);
    say(c, tr("近", "Near"), 247, 456, { size: 23, weight: 600 });
  });
  faded(c, long, () => {
    drawn(c, "M371 431H815v-13", 457, long, indigo, 2.6);
    say(c, tr("更远", "Farther"), 593, 456, { size: 23, weight: 600 });
  });
}

// The embryonic size is schematic. The three different adult coats
// stay at the right. The middle example connects the two spoken ranges.
function reckoning(c: Pen, t: number, p: Plan) {
  c.drawImage(ground(), 0, 0, 960, 540);
  const guess = ease(t, p.guess, .73);
  const small = ease(t, p.early, .81), later = ease(t, p.late, .86);
  for (let i = 0; i < 3; i++) {
    const y = 116 + i * 143, n = [25, 45, 75][i];
    const start = [p.grow, p.big, p.many + .38][i];
    const growth = ease(t, start, Math.max(1.8, [p.late, p.room, p.unseen][i] - start));
    const w = lerp(n * 5.6, 525, growth);
    const h = 72 + i * 5 + growth * (10 - i * 5);
    const focus = i === 1 ? 1 - .55 * small : i ? 1 - .54 * (small - later) : 1;
    faded(c, lerp(focus, 1, guess), () => {
      faded(c, ease(growth, 0, .43), () => {
        c.translate(831, y - 14);
        c.scale(w / 525, w / 525);
        profile(c, i, 0, 0);
      });
      const r = (n / 75) * 67;
      const from = 109 + r * .58;
      const left = 467 - w / 2;
      c.save();
      c.setLineDash([2, 5]);
      for (const d of [-1, 1]) {
        line(c, `M${from} ${y - 13 + d * .19 * r}L${left + 5} ${y + d * (h / 2 - 8)}`, wash(C.machine, .6), 1.3);
      }
      c.restore();
      embryo(c, 109, y - 6, r, t, i);
      c.save();
      c.translate(467, y);
      strip(c, t, p, i, n, w, h);
      c.restore();
      const markLength = during(t, lerp(p.compare, p.early, i * .19), p.early + .52, .51);
      faded(c, markLength, () => {
        const x = 467 - w / 2;
        drawn(c, `M${x} ${y + 49}v7h${w}v-7`, w + 14, markLength, rust, 2);
      });
      if (i !== 1) {
        say(c, i === 0 ? tr("20–30 道", "20–30") : tr("70–80 道", "70–80"), 832, y + 54,
          { size: 31, weight: 730, alpha: ease(t, i ? p.many : p.few, .51) });
        say(c, i === 0 ? tr("早", "Early") : tr("晚一两周", "1–2 weeks later"), i ? 128 : 109, y + 59,
          { weight: 630, size: 20, alpha: i ? later : small });
      }
    });
  }
  const same = during(t, p.same, p.when + .54, .55);
  say(c, tr("一样宽", "Same width"), 467, 45, { weight: 620, size: 22, color: rust, alpha: same });
  say(c, tr("推算", "An estimate"), 467, 45, { weight: 650, size: 24, alpha: guess, color: rust });
}

// Lay down every mark at the same initial spacing. The skin stretches
// about its midpoint. Scaling the drawing preserves the number of marks,
// including that first stripe the viewer has been following.
function strip(c: Pen, t: number, p: Plan, i: number, n: number, w: number, h: number) {
  const l = w / 2, v = h / 2, step = w / n;
  const shape = new Path2D(`M${-l} ${3 - v}Q-23 ${-v - 13} ${l} ${1 - v}
    Q${l + 4} 12 ${l} ${v - 3}Q30 ${v + 14} ${-l} ${v - 1}Q${-l - 3} 19 ${-l} ${3 - v}Z`);
  const amount = ease(t, p.once, Math.min(1.2, p.same - p.once));
  const hold = during(t, p.once, p.early, .7);
  const highlight = i ? 0 : during(t, p.small, p.big, .72);
  const centre = mix(C.ink, rust, Math.max(hold, highlight));
  c.save();
  c.clip(shape);
  fill(c, shape, mix(C.energy, C.paper, .87));
  for (let j = 0; j < n; j++) {
    const k = j - (n - 1) / 2;
    if (!amount) continue;
    const x = k * step, extent = (h + 17) * amount;
    const width = step * (.53 + .04 * Math.cos(k * 2.42));
    const bow = step * (.055 * Math.cos(k * 3.67) + .35 * Math.sin(k / n * 6.2));
    const stripe = `M${x - width / 2} ${-v - 8}q${bow * 3} ${extent * .61} ${bow} ${extent}
      l${width * .9} 0q${bow * 1.9} ${-extent * .48} ${width * .1 - bow} ${-extent}Z`;
    fill(c, stripe, k ? C.ink : centre);
  }
  c.drawImage(cached("hide-grain", () => plate(540, 104, q => {
    bloom(q, 259, 82, 328, 34, C.proton, .105, 9);
    bloom(q, 111, 21, 96, 29, C.energy, .16, 27);
    const rect = new Path2D();
    rect.rect(0, 0, 540, 104);
    grain(q, rect, .52);
  })), -l - 4, -v - 9, w + 8, h + 18);
  fill(c, shape, wash(C.paper, .36 * ease(t, p.unseen, 1.3)));
  c.restore();
  const guess = ease(t, p.guess, .73);
  c.setLineDash([3, 5]);
  line(c, shape, mix(C.machine, rust, guess), 1.8 + .6 * guess);
}

function embryo(c: Pen, x: number, y: number, r: number, t: number, i: number) {
  c.save();
  c.translate(x, y);
  const k = r / 69;
  c.scale(k, k);
  const shape = new Path2D("M-48 8C-73-4-66-35-37-40C-22-52 3-48 26-39C53-28 67-6 59 19Q55 34 34 40Q17 45 5 34C33 36 37 25 28 17Q20 12 15 21L12 27Q5 30 3 19Q1 8-14 2L-24 15Q-35 17-29 2Q-36 7-48 8Z");
  const rose = mix(C.proton, C.paper, .52);
  c.save();
  c.clip(shape);
  fill(c, shape, rose);
  bloom(c, 15, -13, 47, 21, C.selfish, .32, 84);
  bloom(c, -38, -29, 30, 16, C.paper, .62, 5);
  bloom(c, 48, 21, 20, 26, rust, .36, 28);
  c.restore();
  line(c, shape, rust, 1.65);
  line(c, "M-32-38Q-13-29-27-12M-18-34C4-40 54-26 52 11M-12 4Q-32-13-35 6M24 15Q22 3 10 10", wash(rust, .7), 1.9);
  for (let j = 0; j < 13; j++) {
    const a = j * .13 - .18;
    line(c, `M${-5 + 63 * Math.sin(a)} ${12 - 53 * Math.cos(a)}l${-7 * Math.sin(a)} ${7 * Math.cos(a)}`, wash(rust, .4), 1.5);
  }
  dot(c, -43, -12, 4.9, rust);
  dot(c, -42, -13, 1.6, C.paper);
  dot(c, -12, -9, 4.3 + .68 * Math.sin(t * 6 + i), wash(C.selfish, .72));
  c.setLineDash([3, 6]);
  const sac = new Path2D();
  sac.ellipse(0, -4, 71, 56, .24, 0, Math.PI * 2);
  line(c, sac, rust, 1.4 / k);
  c.restore();
}
