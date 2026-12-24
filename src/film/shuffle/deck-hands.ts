// Each card has room for two copies. Deal one to the row below.
// With no exchanges, every new pair doubles the number of possible hands.
import { tr } from "../../i18n";
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { seeded } from "../../sims/random";
import { chromosomePair } from "../cells";
import type { Moments } from "../film";
import { C, cached, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { reader } from "./deck-art";

const pairs = 23;
const random = seeded(140537);
function hand() {
  return Array.from({ length: pairs }, () => {
    const pick = Number(random() >= .5);
    const crossings = random() < .5 ? [.22 + .56 * random()] : [.14 + .26 * random(), .57 + .28 * random()];
    return { pick, crossings };
  });
}
type Hand = ReturnType<typeof hand>;
const deals = Array.from({ length: 12 }, hand);

// Clip a copy out of the shared pair only when the two have parted.
// The chosen strip keeps both the colour and the hatch of each piece.
export function single(c: Pen, size: number, row: number, crossings: number[], t = 0) {
  c.save();
  c.beginPath();
  c.rect(-size * .52, -size * .075, size * 1.04, size * .15);
  c.clip();
  chromosomePair(c, 0, (row ? -1 : 1) * .083 * size, size, { crossings, t });
  c.restore();
}

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("combos", zh, en);
  return {
    open: at("你的 DNA", "Your DNA"), pairs: at("二十三对", "twenty-three pairs"),
    each: at("每一对，随手", "If you just pick"), pick: at("随手挑一条", "pick one"),
    dealt: at("就有八百多万种", "more than eight million"), count: at("八百多万种", "eight million"),
    before: at("这还没算上", "And that's before"), trade: at("互换几截", "trades a few pieces"),
    where: at("换在哪里", "and where they trade"), different: at("每次都可能", "can be different"),
    dad: at("爸爸那边一副", "One hand from your father"), mom: at("妈妈那边一副", "one hand from your mother"),
    join: at("凑到一起", "and together"), you: at("就是你", "that's you"),
    other: at("再生多少次", "could try again"), never: at("也碰不到", "they'd never"),
  };
}
type Plan = ReturnType<typeof plan>;

function paper(c: Pen, w: number, h: number) {
  const tile = cached("ivory" + w, () => plate(w + 2, h + 2, q => {
    const card = new Path2D();
    card.roundRect(1, 1, w, h, 4.2);
    fill(q, card, C.paper);
    q.save();
    q.clip(card);
    bloom(q, w * .8, h, w, h * .62, C.energy, .2, 12);
    bloom(q, 0, h * .17, w * .76, h * .43, C.membrane, .14, 75);
    grain(q, card, .34);
    q.restore();
    line(q, card, mix(C.ink, C.machine, .39), 1.35);
  }));
  c.drawImage(tile, -w / 2 - 1, -h / 2 - 1, w + 2, h + 2);
}

function fan(i: number, width: number, y: number, spread: number) {
  const u = (i - 11) / 11;
  return { x: u * width / 2, y: y + u * u * width * spread / 4, a: u * spread };
}

// Extend the colour of the piece to the edge of the paper. At the
// scale of a whole hand the washes still read after the ink lines merge.
function dye(c: Pen, pick: number, sites: number[], x: number, width: number, strength: number) {
  const ends = [0, ...sites, 1];
  const y = (u: number) => 117 * (.5 - u);
  for (let j = 1; j < ends.length; j++) {
    const begin = j === 1 ? 69 : y(ends[j - 1]);
    const end = j === ends.length - 1 ? -69 : y(ends[j]);
    c.fillStyle = wash((pick + j) % 2 ? C.membrane : C.energy, strength);
    c.fillRect(x - width / 2, end, width, begin - end);
  }
}

function card(c: Pen, deal: Hand, i: number, swaps: boolean) {
  const { pick, crossings } = deal[i];
  const sites = swaps ? crossings : [];
  const tile = cached(`dealt-${pick}-${sites.join("-")}`, () => plate(20, 144, q => {
    q.translate(10, 72);
    paper(q, 18, 142);
    dye(q, pick, sites, 0, 15, .57);
    q.rotate(-Math.PI / 2);
    single(q, 128, pick, sites);
  }));
  c.drawImage(tile, -10, -72, 20, 144);
}

// Leave the unchosen copy faintly visible in its original slot.
function remaining(c: Pen, i: number, take: number, samples: number[]) {
  for (const row of [0, 1]) {
    const picked = samples.reduce((sum, amount, j) => sum + amount * Number(deals[j][i].pick === row), 0);
    faded(c, 1 - take * (.35 + .63 * picked), () => {
      dye(c, row, [], row ? 9 : -9, 15.5, .35);
      c.translate((row ? 1 : -1) * 123 * .083, 0);
      c.rotate(-Math.PI / 2);
      single(c, 123, row, []);
    });
  }
}

// Reset at a different point on each card in turn, keeping the cards
// themselves in place so only the moving bands compete for attention.
function exchanges(c: Pen, i: number, t: number, p: Plan) {
  const change = ease(t, lerp(p.where, p.different, .51), .45);
  const first = ease(t, p.trade, .93), second = ease(t, p.different, .89);
  const cross = change < .5 ? first : second;
  const mosaic = change < .5 ? deals[3] : deals[4];
  const strength = .35 * Math.abs(cross * 2 - 1) * Math.abs(change * 2 - 1);
  for (const row of [0, 1]) dye(c, row, cross < .5 ? [] : mosaic[i].crossings, row ? 9 : -9, 15.5, strength);
  c.rotate(-Math.PI / 2);
  faded(c, 1 - change, () => chromosomePair(c, 0, 0, 123, { crossings: deals[3][i].crossings, exchange: first }));
  faded(c, change, () => chromosomePair(c, 0, 0, 123, { crossings: deals[4][i].crossings, exchange: second }));
}

function table(c: Pen, t: number, p: Plan) {
  const first = p.count + .38, done = p.before + .32;
  const repeat = ease(t, first, .61), third = ease(t, lerp(first, done, .51), .58);
  const samples = [1 - repeat, repeat - third, third];
  const clear = ease(t, done, .67);
  const away = ease(t, p.dad, .83);
  // Start each card one beat after the last. Four beats to land,
  // so the final card arrives three beats after the final draw.
  const n = (pairs + 3) * clamp((t - p.pick) / (p.dealt - p.pick));
  const tall = 1 - ease(t, p.each, p.pick - p.each + .14) + ease(t, done, 1.41);
  const y = 157 + 64 * tall, stretch = 1 + .86 * tall;
  const arc = .24 + .017 * Math.sin((t - p.open) * 1.2) * tall;
  say(c, tr("23 对", "23 pairs"), 480, 45, { size: 30, weight: 660, halo: false, alpha: ease(t, p.pairs) * (1 - away) });
  for (let i = 0; i < pairs; i++) {
    const top = fan(i, 788, y, arc);
    const take = ease(n, i, 4) * (1 - clear);
    const open = ease(t, p.open + Math.abs(i - 11) / 11 * (p.each - p.open - .65), .62);
    faded(c, open * (1 - away), () => {
      c.translate(480 + top.x, top.y + 53 * (1 - open));
      c.rotate(top.a);
      c.scale(1, stretch);
      paper(c, 36, 146);
      if (take) remaining(c, i, take, samples);
      else exchanges(c, i, t - i * .015, p);
    });
  }

  for (let i = 0; i < pairs; i++) {
    const top = fan(i, 788, y, arc), bottom = fan(i, 622, 316, .23);
    const take = ease(n, i, 4);
    faded(c, take * (1 - clear), () => {
      c.translate(480 + lerp(top.x + (deals[0][i].pick ? 10 : -10), bottom.x, take), lerp(top.y, bottom.y, take));
      c.rotate(lerp(top.a, bottom.a, take));
      c.scale(1.24, .83);
      for (const [j, alpha] of samples.entries()) faded(c, alpha, () => {
        c.translate(0, 21 * (repeat + third - j));
        card(c, deals[j], i, false);
      });
    });
  }
  const amount = 2 ** Math.max(1, Math.floor(n - 3));
  const alpha = ease(n, 3.5, 1.5) * (1 - ease(t, Math.max(p.before, p.count + 1.89), .56));
  const text = { size: 49, weight: 700, alpha, halo: false };
  const right = 529;
  say(c, amount.toLocaleString("en-US"), right, 446, { ...text, align: "right" });
  say(c, tr("种挑法", "ways"), right + 12, 446, { ...text, align: "left" });
}

function fullHand(c: Pen, deal: Hand, close = 0) {
  for (let i = 0; i < pairs; i++) {
    const { x, y, a } = fan(i, 295, 0, .57 * (1 - close));
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(1.12 - close * .32, 1.56 + close * .32);
    card(c, deal, i, true);
    c.restore();
  }
}

function alternatives(c: Pen, t: number, p: Plan) {
  const time = (t - p.other) * 1.36 / Math.max(1.1, p.never - p.other);
  for (let j = 0; j < 6; j++) {
    const a = time - j * .37;
    // The middle fan on the right starts beyond the word beside the face.
    const x = (j % 2 ? 1 : -1) * ((j === 1 ? 367 : 250) + 107 * a);
    if (a <= 0 || Math.abs(x) >= 640) continue;
    faded(c, .66 * ease(a, 0, .86), () => {
      c.translate(480 + x, 104 + 143 * (j % 3) + 11 * a);
      c.rotate(j % 2 ? -.19 : .19);
      c.scale(.52, .52);
      fullHand(c, deals[6 + j]);
    });
  }
}

// The strips bow around the crown, then open over the shoulder.
function lockX(i: number, y: number) {
  const left = 26 + 79 * Math.exp(-y / 64) + 15 * Math.sin(y / 97);
  const right = 325 - 46 * Math.exp(-y / 61);
  return lerp(left, right, i / pairs) + 12 * Math.cos(y / 76 + i * .19);
}

function lock(c: Pen, i: number, top: number, bottom: number, blue: boolean, seed: number) {
  const piece = new Path2D();
  for (let n = 0; n <= 20; n++) {
    const h = lerp(top, bottom, n / 20);
    piece.lineTo(lockX(i, h), h);
  }
  for (let n = 0; n <= 20; n++) {
    const h = lerp(bottom, top, n / 20);
    piece.lineTo(lockX(i + .99, h), h);
  }
  piece.closePath();
  fill(c, piece, blue ? C.membrane : C.energy);
  line(c, piece, wash(C.ink, .48), .77);
  c.save();
  c.clip(piece);
  bloom(c, lockX(i + .5, top), top, 15, 54, C.paper, .48, seed);
  bloom(c, lockX(i, bottom), bottom, 14, 80, C.ink, .29, i + 34);
  for (let h = top + 7; h < bottom - 4; h += 10) {
    line(c, `M${lockX(i + .22, h)} ${h}L${lockX(i + .77, h)} ${h + (blue ? 0 : 3)}`, wash(C.ink, .52), .96);
  }
  c.restore();
  return piece;
}

// Reprint these exact two hands in the hair. Lose the edges of the
// playing cards, keeping the pigment and a few of the engraving marks.
function strands(c: Pen) {
  const print = cached("weave", () => plate(360, 560, q => {
    const all = new Path2D();
    for (const j of [0, 1]) {
      for (const [i, { pick, crossings }] of deals[4 + j].entries()) {
        const middle = 262 + 27 * Math.sin(i * .74) + 7 * Math.cos(i * 2.5);
        const sites = [0, ...crossings, 1];
        const y = (u: number) => j ? lerp(560, middle, u) : lerp(middle, 0, u);
        for (let k = 1; k < sites.length; k++) {
          all.addPath(lock(q, i, y(sites[k]), y(sites[k - 1]), (pick + k) % 2 === 1, i + k * 9));
        }
      }
    }
    grain(q, all, .53);
  }));
  c.drawImage(print, 0, 0, 360, 560);
}

function together(c: Pen, t: number, p: Plan) {
  const join = ease(t, p.join, p.you - p.join + .42);
  const face = ease(t, p.you, .74);
  alternatives(c, t, p);
  for (const who of [0, 1]) {
    const side = who ? 1 : -1;
    const give = ease(t, who ? p.mom : p.dad, .82);
    const x = 480 + side * 230 * (1 - join);
    const label = who ? tr("妈妈", "Mother") : tr("爸爸", "Father");
    say(c, label, x, 82, { weight: 670, size: 29, alpha: give * (1 - ease(t, p.join, .43)) });
    faded(c, give * (1 - face), () => {
      c.translate(x, 261 + (1 - give) * 49 + side * 130 * join);
      fullHand(c, deals[4 + who], join);
    });
  }
  faded(c, face, () => {
    reader(c, 480, 21, 1.05, face, () => strands(c));
    const emphasis = ease(t, p.never, .63);
    say(c, tr("你", "You"), 689, 220, { weight: 700, size: 34 + emphasis * 4, alpha: ease(t, p.you + .17) });
  });
}

export function deal(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, 960, 540);
  if (t < p.dad + .83) table(c, t, p);
  if (t > p.dad) together(c, t, p);
}
