// The mixed soup, where free riders always win, is shut up in little bubbles. Two of
// them then show the paradox: helpers lose ground in each, and gain in both together.
import type { Pen } from "../../sims/illustration";
import { brushRandom, line } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, camera, clamp, drawn, during, ease, faded, lerp, mix, ring, say, through } from "../kit";
import { lang, tr } from "../../i18n";
import {
  CLOSE, FRIEND, FRIEND_COPY, HELPER, LEFT, OWN_COPY, RIDER, RIDER_COPY, RIDER_COPY_2, RIGHT, SMALL,
  apart, between, depth, halo, joined, jostle, places, pulse, roomy, seat, share, shuffled, skin, spark, sparks, stir, token, water,
  type Kind, type Soup, type Spot,
} from "./bubbles-art";

export function paint(c: Pen, t: number, m: Moments) {
  const two = m("pair", "看这两个泡", "Take these two bubbles");
  if (t < two + 1.5) mixture(c, t, m);
  else c.drawImage(water(), -96, -189, W * 1.2, H * 1.7);
  if (t >= two) couple(c, t, m);
}

// ---------- one soup, then thirty bubbles ----------

let soup: Soup | undefined;
const CLOSE_UP = 3.5;

function mixture(c: Pen, t: number, m: Moments) {
  const { bags, home, kind, births } = soup ??= stir();
  const start = m("bags");
  const back = m("bags", "可能还有过一锅汤", "So back to that soup");
  const green = m("bags", "绿的是帮手", "The green ones are helpers");
  const make = m("bags", "花力气做催化剂", "They spend effort making");
  const share = m("bags", "让身边的分子", "lets everything nearby");
  const slow = m("bags", "自己反而慢一点", "slows their own copying");
  const red = m("bags", "红的搭便车", "The red ones are free riders");
  const take = m("bags", "只拿，不出力", "They take, and");
  const mixed = m("bags", "全混在一起的时候", "When everything's mixed together");
  const wins = m("bags", "红的赢", "red always wins");
  const split = m("bags", "先要有一堵墙", "Now split them up");
  const keep = m("bags", "催化剂只能", "the catalyst stays");
  const ask = m("bags", "这一次", "This time");
  const yes = m("pair");
  const two = m("pair", "看这两个泡", "Take these two bubbles");

  const focus = bags[CLOSE].at;
  const zoom = through(t, [mixed - .5, CLOSE_UP], [mixed + 1.5, 1], [keep - .7, 1], [keep + .7, 2.1], [ask - .4, 2.1], [ask + 1.1, 1]);
  const cx = through(t, [mixed - .5, focus[0]], [mixed + 1.5, W / 2], [keep - .7, W / 2], [keep + .7, 424], [ask - .4, 424], [ask + 1.1, W / 2]);
  const cy = through(t, [start, focus[1] - 196], [back - .3, focus[1] - 190], [back + 1.5, focus[1]], [mixed - .5, focus[1]], [mixed + 1.5, H / 2], [keep - .7, H / 2], [keep + .7, 292], [ask - .4, 292], [ask + 1.1, H / 2]);
  c.drawImage(water(), -96, -189 - (cy - 270) * .6, W * 1.2, H * 1.7);

  // The soup runs forward until the riders have won. Then it is wiped away, and the first one is poured again.
  const won = Math.max(wins + .9, mixed + 3), again = split + .4;
  const clock = t < again ? clamp((t - mixed - .2) / (won - mixed - .2)) ** 1.8 : 0;
  const poured = through(t, [split - .05, 1], [again - .05, 0], [again + .1, 0], [again + .7, 1]);
  // When each late member of the close-up is copied, how long that takes, and from whom.
  const cast: Record<number, [when: number, over: number, from: number]> = {
    [FRIEND_COPY]: [share + .7, .6, FRIEND],
    [RIDER_COPY]: [share + 1.1, .6, RIDER],
    [OWN_COPY]: [share + .5, slow + 1.2 - share, HELPER],
    [RIDER_COPY_2]: [take + .8, .6, RIDER],
  };
  const catalyst = ease(t, make + .2, 1);
  const leave = ease(t, two, 1.5);

  const bubble = (b: number) => {
    const bag = bags[b], n = bag.members.length;
    const wall = ease(t, split + 1.2 + .5 * Math.hypot(bag.at[0] - 456, bag.at[1] - 270) / 500, 1.1);
    const drift = jostle(t * .5, b + 40, 3.4 * wall);
    // As two bubbles come forward the others move off to every side.
    const at: Spot = [bag.at[0] + drift[0] + (bag.at[0] - 416) * 1.9 * leave, bag.at[1] + drift[1] + (bag.at[1] - 337) * 1.9 * leave];
    const near = 1 + 1.1 * leave, r = roomy(n) * near, head = 1.5 * near;
    skin(c, t, { at, a: r, b: r, head, closed: wall, seed: b });
    bag.members.forEach((id, i) => {
      const role = b === CLOSE ? cast[i] : undefined;
      if (role && t < role[0]) return;
      const shake = jostle(t, id, lerp(3.2, 1.6, wall));
      const [sx, sy] = between(home[id], seat(at, r, i, n, .06 * Math.sin(.6 * t + b)), wall);
      const p: Spot = [sx + shake[0], sy + shake[1]];
      let was = kind[id], now = was, age = 1, from = p;
      for (const birth of births[id]) {
        if (birth.when > clock) break;
        was = now;
        now = birth.kind;
        age = clamp((clock - birth.when) * 17);
        from = home[birth.from];
      }
      let q = between(from, p, age), size = SMALL * near * (.4 + .6 * age);
      if (role) {
        const parent = bag.members[role[2]], moved = jostle(t, parent, 3.2), grown = ease(t, role[0], role[1]);
        q = between([home[parent][0] + moved[0], home[parent][1] + moved[1]], p, .28 + .72 * ease(grown, .25, .75));
        size = SMALL * near * (.35 + .65 * grown);
      }
      size *= 1 + .2 * (now ? during(t, green, green + .9, .3) + pulse(t, yes + .2 + at[0] / W * .7, .6) : during(t, red, red + .9, .3));
      // Those the lonely bubble drifts away from come in behind it.
      const seen = home[id][1] < 95 && Math.abs(home[id][0] - focus[0]) < 150 ? ease(t, back + .7, .8) : 1;
      faded(c, seen, () => {
        if (age < 1) token(c, was, p, SMALL * (1 - age));
        token(c, now, q, size);
        if (now) sparks(c, t, q, id, 2, 4.2 * near, lerp(74, 1.15 * r, wall), catalyst * age * lerp(1, ease(t, keep - .6, .8), wall), wall > .6 ? { at, r: r - depth(head) / 2 - 3 } : undefined);
      });
    });
  };

  camera(c, cx, cy, zoom, () => {
    if (t < back + 2) skin(c, t, { at: [focus[0], focus[1] - 190 - 30 * ease(t, back - .3, 2)], a: 57, b: 57, head: 1.5, seed: 4 });
    faded(c, poured * (1 - ease(t, two, .9)), () => bags.forEach((_, b) => {
      if (!leave || b !== LEFT && b !== RIGHT) bubble(b);
    }));
    if (t < mixed + 1) gifts();
  });

  /** The helper's catalyst goes to work on whoever is near. */
  function gifts() {
    const who = (i: number): Spot => {
      const id = bags[CLOSE].members[i], j = jostle(t, id, 3.2);
      return [home[id][0] + j[0], home[id][1] + j[1]];
    };
    const landings: [to: number, lands: number][] = [
      [FRIEND, share + .3], [FRIEND, share + .55], [RIDER, share + .7], [RIDER, share + .95], [RIDER, take + .1], [RIDER, take + .35], [RIDER, take + .6],
    ];
    landings.forEach(([to, lands], i) => {
      const k = clamp((t - lands + .8) / .8), [x, y] = between(who(HELPER), who(to), k);
      if (k > 0 && k < 1) spark(c, [x, y - (9 + 3 * (i % 3)) * Math.sin(Math.PI * k) * (i % 2 ? 1 : -.6)], 5);
      halo(c, who(to), SMALL, clamp((t - lands) / .5));
    });
  }

  const spot = (i: number): Spot => {
    const [x, y] = home[bags[CLOSE].members[i]];
    return [W / 2 + (x - cx) * zoom, H / 2 + (y - cy) * zoom];
  };
  const [hx, hy] = spot(HELPER), [rx, ry] = spot(RIDER);
  say(c, tr("帮手", "helper"), hx, hy - 64, { size: 32, weight: 700, color: mix(C.ok, C.ink, .4), alpha: during(t, green, red + .1) });
  const named = during(t, make + .2, red + .1);
  spark(c, [hx - 170, hy + 96], 18, named);
  say(c, tr("催化剂", "catalyst"), hx - 145, hy + 97, { align: "left", size: 31, weight: 700, color: mix(C.energy, C.ink, .55), alpha: named });
  say(c, tr("搭便车", "free rider"), rx, ry - 64, { size: 32, weight: 700, color: mix(C.selfish, C.ink, .3), alpha: during(t, red, mixed - .2) });
  faded(c, during(t, split + .1, keep - .2, .4), () => {
    const wide = lang() === "zh" ? 330 : 380;
    c.beginPath();
    c.roundRect(W / 2 - wide / 2, 34, wide, 104, 14);
    c.fillStyle = mix(C.paper, C.card, .4);
    c.fill();
    line(c, new Path2D(`M${W / 2 - wide / 2 + 26} 92h${wide - 52}`), mix(C.ink, C.paper, .75), 1.4);
    say(c, tr("重新来一次", "Same soup, now in bubbles"), W / 2, 65, { size: 34, weight: 750, halo: false });
    for (const [kind, x, word, ink] of [[1, -wide / 2 + 48, tr("帮手", "helper"), mix(C.ok, C.ink, .4)], [0, 34, tr("搭便车", "free rider"), mix(C.selfish, C.ink, .3)]] as const) {
      token(c, kind, [W / 2 + x, 115], 11);
      say(c, word, W / 2 + x + 20, 116, { size: 24, weight: 650, align: "left", color: ink, halo: false });
    }
  });
}

// ---------- two bubbles, then both in one ----------

interface Member {
  kind: Kind;
  /** The one it is a copy of. */
  from?: number;
}
const first = (greens: number, reds: number) => [...Array<Member>(greens).fill({ kind: 1 }), ...Array<Member>(reds).fill({ kind: 0 })];
const crews = [
  [...first(6, 1), { kind: 1, from: 3 }, { kind: 1, from: 4 }, { kind: 0, from: 6 }, { kind: 1, from: 5 }, { kind: 1, from: 8 }],
  [...first(1, 6), { kind: 0, from: 2 }],
] as Member[][];
/** Everyone's place when a crowd lines up, helpers first. */
const ranks = (crowd: Member[]) => crowd.map((who, i) => crowd.filter((w, j) => w.kind > who.kind || w.kind === who.kind && j < i).length);
const end20 = ranks(crews.flat()), own = crews.map(ranks);
/** The first fourteen's places. Within each kind they keep their order from left to right, so that nobody has to cross. */
const start14 = crews.flatMap((crew, side) => crew.slice(0, 7).map((who, i) => ({ kind: who.kind, n: 7 * side + i, x: seat([side * 9, 0], 1, i, 7)[0] })))
  .sort((a, b) => b.kind - a.kind || a.x - b.x).reduce<number[]>((places, { n }, place) => (places[n] = place, places), []);
/** The share of helpers in each bubble, before and after copying. */
const SHARES = [[6 / 7, 10 / 12], [1 / 7, 1 / 8]];
/** Where each of the twenty ends up when everything is stirred together. */
const stirred = shuffled(Array.from({ length: 20 }, (_, i) => i), brushRandom(5));

const GREEN = mix(C.ok, C.ink, .38);
const EDGE = 48, LONG = W - 2 * EDGE;
const ROW = 428, OLD_Y = 146, NEW_Y = 366;
/** In the last rows each bubble's molecules lie in a long bubble of their own. */
const PITCH = 40, PAD = 14, APART = 8;
const lying = (count: number) => count * PITCH + 2 * PAD;
const RADIUS = 172;

function couple(c: Pen, t: number, m: Moments) {
  const { bags } = soup ??= stir();
  const two = m("pair", "看这两个泡", "Take these two bubbles");
  const told = [m("pair", "左边，差不多", "The one on the left is"), m("pair", "右边，只有一个", "The one on the right has")];
  const both = m("pair", "两个泡加起来", "Put the two together");
  const even = m("pair", "正好占一半", "exactly half");
  const back = m.end("pair") + .1;
  const copy = Math.max(m("grow") + .5, back + 1.1);
  const alone = m("grow", "右边那个泡，总共", "The bubble on the right has");
  // The voice rests before this sentence: a phrase from inside it starts after the rest.
  const inside = m("grow", "在每个泡里面", "inside each bubble");
  const ahead = m("grow", "都是搭便车的", "the free riders came");
  const part = m("grow", "帮手占的比例", "The helpers' share");
  const shrinks = [m("grow", "左边小了", "shrank on the left"), m("grow", "右边也小了", "it shrank on the right")];
  const pour = m("grow", "那把两个泡", "So pour the two") + .25;
  const ask = m("grow", "帮手会比一半多", "Will helpers be more");
  const row = m("paradox");
  const eleven = m("paradox", "有十一个帮手", "eleven are helpers");
  const more = m("paradox", "超过一半了", "More than half");
  const but = m("paradox", "帮手多的那个泡", "The bubble with more helpers");
  const weight = m("paradox", "它在总数里", "it now counts for more");

  const come = ease(t, two, 1.6), large = ease(t, back + .1, 1.1);
  // They move up to let the row in below them.
  const up = ease(t, both - .3, .9) * (1 - large);
  const near = ease(t, pour + .1, 1), melt = ease(t, pour + 1, 1.5), small = ease(t, row - .1, 1);
  // The copies come one after another on the left. The right one waits until its only copy is named.
  const born: [at: number, over: number][][] = [
    [0, 1, 2, 3, 4].map(i => [lerp(copy, alone - 1, i / 4), .9]),
    [[alone + .25, .9]],
  ];
  // The radius a bubble has when seven are in it. It grows with what it holds.
  const unit = lerp(lerp(lerp(roomy(7), lerp(130, 116, up), come), 108, large), 101, melt) * lerp(1, .66, small);
  const all: { at: Spot; r: number } = { at: [480, lerp(288, 158, small)], r: unit * Math.sqrt(20 / 7) };
  const head = lerp(1.5, 2.6, come) * lerp(1, .74, small), size = unit * lerp(SMALL / roomy(7), .18, come);

  const rounds = [0, 1].map(side => {
    const slot = side ? RIGHT : LEFT, births = born[side], drift = jostle(t * .5, 40 + slot, 3.4 * (1 - near));
    const n = 7 + births.reduce((s, [at, over]) => s + ease(t, at, over), 0), r = unit * Math.sqrt(n / 7);
    const parted = between(between(bags[slot].at, [side ? 712 : 248, lerp(262, 192, up)], come), [side ? 712 : 248, 262], large);
    // They stop where the middles of their walls meet, and from there they are one.
    const reach = unit * (Math.sqrt(12 / 7) + Math.sqrt(8 / 7)), touching: Spot = [480 + (side ? reach - r : r - reach), 288];
    const at = between(between(parted, touching, near), all.at, melt);
    return { side, slot, births, n, at: [at[0] + drift[0], at[1] + drift[1]] as Spot, r: lerp(r, all.r, melt) };
  });

  const lying14 = (n: number) => ease(t, both + .05 + n * .04, .8) * (1 - ease(t, back + (13 - n) * .02, .8));
  // Helpers fill the row from its left and free riders from its right. The eleventh helper comes last, into the one place left.
  const lands = (n: number) => n === 10 ? eleven + .55 : n < 10 ? lerp(row + 1.1, eleven - .1, n / 9) : lerp(row + 1.2, eleven - .15, (19 - n) / 8);
  const lying20 = (n: number) => ease(t, lands(n) - .75, .75);
  const regroup = ease(t, but - .1, 1), rowY = lerp(lerp(ROW - 20, 332, ease(t, more - .5, .9)), NEW_Y, regroup);

  // The shares change little, so the picture comes closer to where the green parts end.
  const close = during(t, part - .5, pour + .9, 1.1);
  const zoom = lerp(1, 1.45, close), closer = (paint: () => void) => camera(c, 480, lerp(270, 172, close), zoom, paint);

  // ----- walls, and the band around each that shows the helpers' share -----
  const merged = ease(t, pour + 1, .25), emptied = ease(t, eleven - .1, .7);
  closer(() => rounds.forEach(({ side, slot, at, r }) => {
    faded(c, (1 - merged) * (1 - .5 * during(t, both + .2, back + .9, .6)), () => skin(c, t, { at, a: r, b: r, head, seed: slot }));
    const [was, is] = SHARES[side];
    faded(c, 1 - ease(t, both, .6), () => share(c, at, 1.28 * unit, was, was, ease(t, told[side] - .1, 1)));
    faded(c, during(t, inside - .3, pour + .2), () => {
      const k = ease(t, shrinks[side] - .05, .9);
      share(c, at, RADIUS, was, lerp(was, is, k), 1);
      retreat(c, at, was - is, k, 25 / zoom);
    });
  }));
  faded(c, merged * (1 - emptied), () => joined(c, t, rounds[0], rounds[1], head, 46 * Math.sin(Math.PI * clamp(.12 + .88 * melt))));
  say(c, tr("帮手占的比例", "helpers' share"), 480, 84, { size: 38, weight: 750, color: GREEN, alpha: during(t, part - .1, pour + .2) });
  say(c, tr("帮手：比一半多，还是少？", "Helpers: more than half, or less?"), 480, 52, { size: 36, weight: 700, alpha: during(t, ask - .1, row + .1) });

  // ----- rows -----
  const halves = ease(t, both - .2, .8);
  faded(c, Math.min(1, halves * 3) * (1 - ease(t, back + .3, .6)), () => places(c, EDGE, ROW, LONG, 54, 14, halves, i => [i < 7 ? 1 : 0, ease(lying14(i), .8, .2)]));
  half(c, ROW - 42, ROW + 42, ROW - 60, ease(t, even - .15, .5), 1 - ease(t, back, .5));
  const waiting = ease(t, row + .1, .9);
  faded(c, Math.min(1, waiting * 3) * (1 - regroup), () => places(c, EDGE, rowY, LONG, 48, 20, waiting, i => [i < 11 ? 1 : 0, ease(t, lands(i) - .1, .2)]));
  if (t > but - .2) outgrown(c, t, but, weight);
  half(c, rowY - 42, rowY + 38, rowY + 57, ease(t, row + .8, .5), 1 - ease(t, but - .2, .4));

  // ----- molecules -----
  const id = (side: number, i: number) => bags[side ? RIGHT : LEFT].members[i] ?? 300 + 20 * side + i;
  const everyone = rounds.map(({ side, slot, n, at, r }) => crews[side].map((_, i): Spot => {
    const settled = seat(at, r, i, Math.max(n, i + .5), .06 * Math.sin(.6 * t + slot));
    const mixed = seat(all.at, all.r, stirred[12 * side + i], 20, .3 * (t - pour));
    const [x, y] = between(settled, mixed, ease(t, pour + 1.35, 1.7)), [dx, dy] = jostle(t, id(side, i), lerp(lerp(1.6, 3.4, come), 6, melt) * unit / 122);
    return [x + dx, y + dy];
  }));
  // Stirred together, they push past one another.
  if (t > pour) apart(everyone.flat(), () => 2.1 * size, () => false, 0);
  closer(() => rounds.forEach(({ side, births, at, r }) => {
    const crew = crews[side];
    const spots = everyone[side], called = (i: number) => told[side] + own[side][i] * .12;
    crew.forEach((who, i) => {
      const [at0, over] = births[i - 7] ?? [-Infinity, 1], age = ease(t, at0, over);
      if (t < at0) return;
      // A copy grows on its parent first, and then moves to a place of its own.
      let p = who.from === undefined ? spots[i] : between(spots[who.from], spots[i], .12 + .88 * ease(age, .3, .7));
      let big = size * (.4 + .6 * age);
      const settle = (x: number, y: number, k: number, r: number) => {
        const [dx, dy] = jostle(t, id(side, i), .9);
        p = between(p, [x + dx, y + dy], k);
        p[1] -= 34 * Math.sin(Math.PI * k);
        big = lerp(big, r, k);
      };
      if (i < 7) settle(EDGE + (start14[7 * side + i] + .5) * LONG / 14, ROW, lying14(start14[7 * side + i]), 22);
      const place = end20[12 * side + i], mine = own[side][i], k = lying20(place);
      settle(lerp(EDGE + (place + .5) * LONG / 20, EDGE + PAD + (mine + .5) * PITCH + side * (lying(12) + APART), regroup), rowY, k, 17.5);
      // Whoever has to pass the others on the way to its own bubble goes over or under them.
      if (Math.abs(12 * side + mine - place) > 1) p[1] += (who.kind ? -44 : 44) * Math.sin(Math.PI * regroup);
      const kick = (who.kind && i < 7 ? .25 * pulse(t, called(i), .5) : 0) + (who.kind ? 0 : .14 * pulse(t, ahead + .1, .7)) + (place === 10 ? .3 * pulse(t, more, .6) : 0);
      faded(c, side ? 1 - .6 * ease(t, weight + .3, .8) : 1, () => token(c, who.kind, p, big * (1 + kick)));
      if (who.kind && i < 7) halo(c, p, big, clamp((t - called(i)) / .6), C.ink);
      if (i >= 7) halo(c, p, big, clamp((t - at0 - over + .3) / .6));
      const gold = age * (1 - during(t, both, back + .9)) * (1 - during(t, pour + .5, pour + 3)) * (1 - ease(k, 0, .3));
      const wall = t < pour + 1.5 ? { at, r: r - depth(head) / 2 - 6 } : { at: all.at, r: all.r - depth(head) / 2 - 6 };
      if (who.kind) sparks(c, t, p, id(side, i), 3, lerp(3.6, 6.2, come), 1.15 * r, gold, wall);
    });
  }));
  ring(c, EDGE + 10.5 * LONG / 20, rowY, 28, 32, ease(t, more - .05, .4) * (t < but ? 1 : 0), C.ink);

  // ----- the count -----
  const counted = Array.from({ length: 11 }, (_, i) => i).filter(i => t > lands(i) - .1).length;
  const aside = 1 - ease(t, eleven + .1, .9), going = 1 - ease(t, but - .2, .5);
  const x = lerp(lang() === "en" ? 296 : 480, 176, aside), y = lerp(196, 160, aside);
  if (counted) say(c, `${counted}`, x, y, { size: 104 * (1 + .1 * pulse(t, lands(counted - 1) - .1, .35) + .12 * pulse(t, more, .6)), weight: 780, color: GREEN, alpha: going });
  const spoken = ease(t, eleven + .7, .5) * going;
  if (lang() === "en") say(c, "of 20 are helpers", x + 76, y + 10, { size: 48, weight: 700, align: "left", alpha: spoken });
  else {
    say(c, "20 个里", x - 78, y + 10, { size: 48, weight: 700, align: "right", alpha: spoken });
    say(c, "个帮手", x + 78, y + 10, { size: 48, weight: 700, align: "left", alpha: spoken });
  }
}

/** The mark at half of a row. */
function half(c: Pen, top: number, bottom: number, wordY: number, k: number, stays: number) {
  faded(c, stays, () => {
    drawn(c, `M480 ${top}V${bottom}`, bottom - top, k, C.ink, 3.4);
    say(c, tr("一半", "half"), 480, wordY, { size: 28, weight: 750, alpha: k });
  });
}

/** How far the green part of a bubble's band has drawn back: a mark where it ended before, a ghost of what is gone, and an arrow over it. */
function retreat(c: Pen, [x, y]: Spot, lost: number, k: number, size: number) {
  const top = y - RADIUS, start = -Math.PI / 2, a = start - 2 * Math.PI * lost * k;
  if (2 * Math.PI * lost * k > .05) {
    const gone = new Path2D(), over = new Path2D(), r = RADIUS + 21, tip: Spot = [x + r * Math.cos(a), y + r * Math.sin(a)];
    gone.arc(x, y, RADIUS + 9.5, a, start);
    gone.arc(x, y, RADIUS - 9.5, start, a, true);
    gone.closePath();
    c.fillStyle = mix(C.ok, C.paper, .74);
    c.fill(gone);
    line(c, gone, C.ink, 2);
    over.arc(x, y, r, a + .015, start - .02);
    over.moveTo(tip[0] + 9, tip[1] - 9);
    over.lineTo(...tip);
    over.lineTo(tip[0] + 9, tip[1] + 6);
    line(c, over, C.paper, 8);
    line(c, over, C.ink, 4.2);
  }
  line(c, `M${x} ${top - 30}V${top + 12}`, C.paper, 7);
  line(c, `M${x} ${top - 30}V${top + 12}`, C.ink, 3.4);
  say(c, tr("原来", "before"), x + 7, top - 24, { size, weight: 700, align: "left" });
}

/** Before and now, one above the other around the same middle: the bubble with more helpers has outgrown its half. */
function outgrown(c: Pen, t: number, but: number, weight: number) {
  const k = ease(t, but + .1, .7), wide = ease(t, weight - .1, .9);
  const old = [480 - APART / 2 - lying(7), 480 + APART / 2], now = [EDGE, EDGE + lying(12) + APART];
  // From what it was to what it is.
  faded(c, wide, () => {
    c.fillStyle = mix(C.ok, C.paper, .72);
    c.fill(new Path2D(`M${old[0] + 14} ${OLD_Y + 34}H${old[0] + lying(7) - 14}L${now[0] + lying(12) - 14} ${NEW_Y - 34}H${now[0] + 14}Z`));
  });
  drawn(c, `M480 ${OLD_Y - 52}V${NEW_Y + 50}`, NEW_Y - OLD_Y + 102, wide, C.ink, 3.4);
  say(c, tr("一半", "half"), 480, NEW_Y + 70, { size: 28, weight: 750, alpha: wide });
  const wall = (x: number, y: number, count: number, side: number, alpha: number, closed: number) => faded(c, alpha, () =>
    skin(c, t, { at: [x + lying(count) / 2, y], a: lying(count) / 2 - 6, b: 25, head: 1.6, closed, seed: side + y }));
  const pale = 1 - .6 * ease(t, weight + .3, .8);
  crews.forEach((crew, side) => {
    wall(old[side], OLD_Y, 7, side, k * (side ? pale : 1), 1);
    wall(now[side], NEW_Y, crew.length, side, side ? pale : 1, ease(t, but + .3, 1));
    faded(c, k * (side ? pale : 1), () => crew.slice(0, 7).forEach((who, i) => {
      const [dx, dy] = jostle(t, 70 + i + side * 9, .9);
      token(c, who.kind, [old[side] + PAD + (i + .5) * PITCH + dx, OLD_Y + dy], 17.5);
    }));
  });
  say(c, tr("原来", "before"), old[0] - 16, OLD_Y, { size: 28, weight: 700, align: "right", alpha: k });
  say(c, tr("现在", "now"), EDGE + 6, NEW_Y + 56, { size: 28, weight: 700, align: "left", alpha: k });
  say(c, tr("帮手多的那个泡", "bubble with more helpers"), 296, (OLD_Y + NEW_Y) / 2, { size: lang() === "en" ? 28 : 34, weight: 750, color: GREEN, alpha: ease(t, but + .5, .5) });
}
