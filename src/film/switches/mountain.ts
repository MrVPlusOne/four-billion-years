import { tr } from "../../i18n";
import { helix } from "../../sims/cell-illustration";
import { EARLY, trace } from "../../sims/fate-valleys-model";
import { brushRandom, dot, fill, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, camera, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { ball, board, dish, doors, frogEgg, hook, key, locks, medal, name, tissue } from "./mountain-art";
import { landscape, track, well } from "./mountain-land";

const progress = (t: number, a: number, b: number) => .5 - .5 * Math.cos(Math.PI * clamp((t - a) / (b - a)));

// Use the early push from the figure. Here the ridge stays up, so after the
// push the ball settles back by the same downhill equation with r = 1.
const push = trace(EARLY);
for (let i = 101; i < push.length; i++) {
  const x = push[i - 1];
  push[i] = x + .01 * (x - x ** 3);
}

function rolling(c: Pen, t: number, branch: "skin" | "nerve" | "muscle", u: number, slip = 0) {
  const [x, y] = slip ? well(slip - 1) : track(branch, u);
  const r = 30 + 13 * u;
  // At the bottom the contact moves round the rim as the ball climbs.
  let centre = y - r;
  for (let d = 1; d < r && slip > 0; d++)
    centre = Math.min(centre, well(slip - 1 + d / 220)[1] - Math.sqrt(r * r - d * d));
  ball(c, x, centre, r, (branch === "muscle" ? 1 : -1) * u * 9 + 5.6 * slip, t);
}

function slope(c: Pen, t: number, m: Moments) {
  const s = (zh: string, en: string) => m("slope", zh, en);
  const down = s("滚下山", "rolling down"), fork = s("山沟一路分岔", "The valley keeps forking");
  const left = s("往左", "To the left"), skin = s("是皮肤", "skin.");
  const right = s("往右", "To the right"), muscle = s("是肌肉", "muscle.");
  const bottom = s("滚到了沟底", "Once it's at the bottom"), hard = s("就很难再翻过去了", "it's very hard");
  const look = s("那有没有办法", "So is there any way"), summit = s("把它送回山顶", "put it back at the top");
  const wide = progress(t, m("slope") + .6, fork + .5), close = progress(t, bottom, hard + .7) * (1 - progress(t, look, summit + 1.1));
  const up = progress(t, look, summit + 1.9);
  const z = Math.exp(lerp(Math.log(4.65), 0, wide)) + .29 * close + .52 * up;
  const cy = lerp(94, 270, (1 / z - 1 / 4.65) / (1 - 1 / 4.65)) + 116 * close - 58 * up;
  camera(c, 480 - 36 * close, cy, z, () => {
    landscape(c, t);
    const tryAt = lerp(hard, look, .4);
    const tick = t < tryAt ? 67 * clamp((t - hard) / (tryAt - hard)) : lerp(67, 350, progress(t, tryAt, look + .34));
    const slip = 1 + lerp(push[Math.floor(tick)], push[Math.ceil(tick)], tick % 1);
    rolling(c, t, "skin", .24 * progress(t, down, fork + .44) + .76 * progress(t, left, right), slip);
    const follow = lerp(left, right, .52);
    const route = .24 * progress(t, follow, right) + .76 * progress(t, right, bottom);
    faded(c, ease(t, follow, .36), () => rolling(c, t, "muscle", route));
    const labels = 1 - ease(t, look, .48);
    name(c, tr("皮肤", "Skin"), 260, 455, ease(t, skin, .43) * labels, 24);
    name(c, tr("肌肉", "Muscle"), 700, 455, ease(t, muscle, .43) * labels, 24);
  });
}

function question(c: Pen, t: number, m: Moments) {
  const q = (zh: string, en: string) => m("fewkeys", zh, en);
  const date = m("fewkeys"), people = q("高桥和利", "Kazutoshi Takahashi"), mouse = q("用老鼠皮肤", "tried it with cells");
  const send = q("他们送进去", "They sent in"), make = q("让细胞造出", "proteins whose");
  const switchOn = q("专门管开关", "work the switches");
  const many = q("有两万来个基因", "twenty thousand genes"), ask = q("他们发现", "how many of those proteins");
  const close = progress(t, date, mouse + .5), away = progress(t, many - .55, ask - .3);
  const z = lerp(1.52, 1.92, close) + .36 * during(t, send - 1.6, many + .5, 1.9) - .17 * away;
  const cx = lerp(480, 260, close) + 16 * away, cy = lerp(135, 370, close) - 38 * away;
  const night = ease(t, many - 1.2, 2.2);
  camera(c, cx, cy, z, () => {
    landscape(c, t, night, ease(t, many, 1.6));
    const flat = ease(t, mouse, .83);
    faded(c, 1 - flat, () => rolling(c, t, "skin", 1));
    faded(c, flat, () => {
      tissue(c, "skin", 260, 382, 186);
      const arrival = progress(t, send, make + .28);
      faded(c, during(t, send, make + .59), () => {
        const x = 146 + arrival * 98, y = 287 + arrival * 95, w = lerp(90, 32, arrival);
        const under = new Path2D();
        under.roundRect(x - 8, y - 13, w + 16, 26, 13);
        fill(c, under, wash(C.paper, .86));
        helix(c, x, y, w, 7, C.ink);
      });
      const appear = progress(t, make + .08, switchOn + .35);
      faded(c, during(t, make, many + .36), () => {
        const on = ease(t, switchOn + .28, .57);
        faded(c, ease(t, make, .52), () => lever(c, 323, 307, .91, on));
        key(c, 260 + 11 * appear, 382 - 74 * appear, 59 * appear, 0, -1.58 * appear);
      });
    });
  });
  const names = during(t, people, send, .48);
  name(c, "2006", 480, 69, during(t, date, send), 45);
  name(c, tr("高桥和利 · 山中伸弥", "Kazutoshi Takahashi  ·  Shinya Yamanaka"), 480, 135, names, 27);
  name(c, tr("皮肤里的细胞", "Cell from skin"), 480, 429, during(t, mouse, send, .53));
  name(c, tr("蛋白质", "Protein"), 460, 65, during(t, make + .22, many + .15, .4));
}

function plan(m: Moments) {
  const f = (zh: string, en: string) => m("four", zh, en);
  return {
    reveal: m("four"), start: f("二十四种", "twenty-four"), discard: f("减来减去", "and kept taking"),
    left: f("最后只剩", "until only"), send: f("送进去", "They sent those in"),
    few: f("少数细胞", "a few of the cells"), climb: f("真的忘了", "really did forget"),
    divide: f("一直分裂", "They went on dividing"), choose: f("还能再变成", "and they could turn"),
    nerve: f("神经", "nerve,"), muscle: f("变成肌肉", "or into muscle"),
    keys: f("四把钥匙", "How can four keys"), doors: f("怎么开得了", "open so many doors"), why: f("因为它们打开的", "Because what they open"),
    cabinet: f("放钥匙的柜子", "the cabinet"), pages: f("这四种蛋白质", "The pages"),
    switches: f("别的开关", "other switches"), one: f("一个，带出一串", "One sets off"),
    string: f("带出一串", "a whole string"), prize: m("fifty"),
  };
}
type Plan = ReturnType<typeof plan>;

function selection(c: Pen, t: number, p: Plan) {
  const back = ease(t, p.start, .44);
  const cut = progress(t, p.discard + .18, p.left + .28);
  const gather = progress(t, p.left + .24, p.send - .1), enter = progress(t, p.send, p.few + .1);
  faded(c, back * (1 - ease(t, p.send - .63, .62)), () => board(c));
  for (let i = 0; i < 24; i++) {
    const [x, y] = hook(i), id = (i + 2) % 24;
    if (i < 10 || i > 13) {
      const remove = clamp(cut * 1.62 - .62 * ((13 * i) % 24) / 23);
      faded(c, back * (1 - remove), () => key(c, x, y - remove * 23, 98 * (1 - remove * .64), id, .05 * Math.sin(i + t)));
      continue;
    }
    const d = i - 11.5;
    const kx = lerp(lerp(480 + d * 152, x, back), 480 + d * 81, gather);
    const ky = lerp(y, 139, gather);
    const h = lerp(lerp(221, 98, back), 21, enter);
    faded(c, 1 - ease(t, p.few, .36), () =>
      key(c, lerp(kx, 480 + 13 * d, enter), lerp(ky, 267, enter), h, id, d * .15 * (1 - back + enter)));
  }
  name(c, tr("4 种蛋白质", "4 proteins"), 480, 83, 1 - ease(t, p.start - .23, .27), 42);
  name(c, tr("24 种候选", "24 candidates"), 480, 62, ease(t, p.start + .04, .29) * (1 - cut), 31);
}

function culture(c: Pen, t: number, p: Plan) {
  const rand = brushRandom(54);
  const shrink = progress(t, p.send + .22, p.few + .51);
  // A field of fibroblasts. Two colonies start, and we follow the one at centre.
  camera(c, 480, 270, lerp(1.91, 1, shrink), () => {
    for (let j = -5; j <= 5; j++)
      for (let i = -3; i <= 3; i++) {
        const hero = i === 0 && j === 0;
        const x = 480 + i * 160 + (hero ? 0 : 22 * (j % 2) + rand() * 40 - 20);
        const y = 270 + j * 73 + (hero ? 0 : rand() * 21 - 10) + 2 * Math.sin(1.3 * t + i + j);
        const round = hero || i === 2 && j === -2 ? ease(t, p.few + (hero ? 0 : .11), .56) : 0;
        c.save(); c.translate(x, y);
        c.rotate((hero ? 0 : rand() * .42 - .17) * (1 - round));
        const width = hero ? 176 : 104 + rand() * 62;
        const field = hero ? 1 : ease(t, p.send + .12, .77);
        faded(c, field * (1 - round), () => tissue(c, "skin", 0, 0, width * (1 - round * .37)));
        faded(c, round, () => ball(c, 0, 0, 15 + round * (hero ? 28 : 15), round, t));
        c.restore();
      }
  });
}

function returnToSummit(c: Pen, t: number, p: Plan) {
  const up = progress(t, p.climb, p.divide), pull = progress(t, p.climb - .25, p.divide + .35);
  const [x, y] = track("skin", 1 - up);
  const divide = ease(t, p.divide, .81);
  const grow = ease(t, p.divide + .6, .75);
  camera(c, lerp(x, 480, pull), lerp(y - 43, 270, pull), lerp(1.9, 1, pull), () => {
    landscape(c, t);
    if (t < p.divide) return rolling(c, t, "skin", 1 - up);
    for (const s of [-1, 1]) {
      const nerve = s < 0, kind = nerve ? "nerve" : "muscle";
      const start = nerve ? p.choose : lerp(p.choose, p.muscle, .49);
      const at = nerve ? p.nerve : p.muscle;
      const u = progress(t, start, at + .4);
      const [gx, gy] = track(kind, u);
      const bx = gx + 29 * s * divide * (1 - u), by = gy - 30 - 13 * u + 50 * grow * (1 - u);
      const change = ease(t, at + .16, .5);
      faded(c, 1 - change, () => ball(c, bx, by, 30 - 6 * divide + 19 * u, s * 9 * u, t));
      if (grow > 0) ball(c, 480 + s * 27, 91 - 2 * grow, 24 * grow, s * grow, t);
      const tx = nerve ? 145 : 700, ty = nerve ? 291 : 382;
      faded(c, change, () => {
        const paper = new Path2D();
        paper.ellipse(tx, ty, nerve ? 84 : 105, nerve ? 55 : 43, -.06, 0, 7);
        fill(c, paper, wash(C.paper, .95));
        tissue(c, kind, tx, ty, nerve ? 165 : 177);
      });
      name(c, nerve ? tr("神经", "Nerve") : tr("肌肉", "Muscle"), tx, ty + (nerve ? 79 : 65), ease(t, at, .45));
    }
  });
}

function four(c: Pen, t: number, p: Plan) {
  const boardIn = ease(t, p.reveal, .52), send = ease(t, p.send - .42, .54), rise = ease(t, p.climb - .23, .54);
  if (boardIn < 1) camera(c, 276, 332, 1.75, () => {
    landscape(c, t, 1, 1);
    tissue(c, "skin", 260, 382, 186);
  });
  // Lay the complete landscape under the culture. Fading its separate
  // washes exposes the rectangular edges of the background plates.
  if (rise) returnToSummit(c, t, p);
  faded(c, boardIn * (1 - rise), () => c.drawImage(ground(), 0, 0, 960, 540));
  faded(c, send * (1 - rise), () => culture(c, t, p));
  if (t < p.few + .4) faded(c, boardIn, () => selection(c, t, p));
}

// The same steel keys from the pegboard turn up behind the cabinet doors.
function cupboard(c: Pen, t: number, p: Plan) {
  const lift = progress(t, p.doors + .04, p.doors + .68);
  const show = ease(t, p.doors + .12, .64);
  const reach = lerp(p.why, p.cabinet, .79);
  const approach = progress(t, p.why, reach);
  const insert = progress(t, reach, p.cabinet + .15);
  const turn = progress(t, p.cabinet + .15, p.cabinet + .72);
  const open = progress(t, p.cabinet + .94, p.pages + .38);
  const move = progress(t, p.pages + .42, p.switches - .17);
  const away = ease(t, p.switches - .87, .9);
  if (away < 1) {
    if (approach < 1) faded(c, show, () => locks(c));
    faded(c, ease(t, p.why, .48), () => cabinet(c, t, open, move));
    faded(c, (1 - ease(t, p.cabinet + .72, .32)) * ease(t, p.keys, .62), () => {
      for (let i = 0; i < 4; i++) {
        const hero = i === 1;
        const x = lerp(358 + i * 78, 91 + i * 91, lift), y = lerp(234, 265, lift);
        if (!hero) {
          faded(c, 1 - ease(t, p.why, .45), () => key(c, x, y, 139, 12 + i));
          continue;
        }
        // The bit disappears into the slot. Turn about the keyhole, not the bow.
        c.save();
        c.translate(597, 250);
        c.rotate(-1.14 * turn);
        c.beginPath();
        c.rect(-620, -250, 620, 540);
        c.clip();
        key(c, lerp(x - 597, -95, approach) + 61 * insert, (y - 250) * (1 - approach),
          lerp(139, 179, approach), 12 + i, -Math.PI / 2 * approach);
        c.restore();
      }
    });
  }
  faded(c, away, () => cascade(c, t, p));
}

function cabinet(c: Pen, t: number, open: number, move: number) {
  c.drawImage(ground("earth"), 0, 0, 960, 540);
  if (open > 0) {
    board(c);
    for (let i = 0; i < 24; i++) {
      if (i === 8 && move) continue;
      const [x, y] = hook(i);
      key(c, x, y, 98, i, .045 * Math.sin(1.2 * t + i));
    }
  }
  doors(c, open);
  // The key is taken off the hook and passes in front of the open door.
  if (move) key(c, lerp(hook(8)[0], 92, move), 267, 98 + 13 * move, 8, -1.57 * move);
}

function lever(c: Pen, x: number, y: number, size: number, k: number) {
  c.save(); c.translate(x, y); c.scale(size, size);
  const hot = mix(C.energy, C.paper, .52);
  dot(c, 0, 0, 28, C.ink);
  dot(c, 0, 0, 25, mix(C.machine, hot, k));
  const a = lerp(.72, -.72, k);
  const d = `M-11 10L${14 * Math.cos(a)} ${14 * Math.sin(a)}`;
  line(c, d, C.ink, 7); line(c, d, C.paper, 3);
  dot(c, -11, 10, 5, C.ink); dot(c, 11, -10, 5, C.ink);
  c.restore();
}

function cascade(c: Pen, t: number, p: Plan) {
  landscape(c, t, 1, .56);
  const root = [186, 270];
  const fire = progress(t, p.one, Math.max(p.one + .85, Math.min(p.string + .67, p.prize - 1.56)));
  for (const s of [-1, 0, 1]) {
    let [x, y] = root;
    for (let i = 0; i < 5; i++) {
      const nx = 302 + 133 * i, ny = 270 + s * (88 + 21 * i) + 24 * Math.sin(1.43 * i + s);
      const k = clamp(5 * fire - i);
      const base = `M${x} ${y}L${nx} ${ny}`;
      line(c, base, wash(C.paper, .6), 2);
      line(c, `M${x} ${y}L${lerp(x, nx, k)} ${lerp(y, ny, k)}`, C.energy, 5);
      if (i) lever(c, x, y, 1.06, clamp(5 * fire - i + .66));
      if (i === 4) lever(c, nx, ny, 1.06, clamp(k * 1.6));
      x = nx; y = ny;
    }
  }
  lever(c, root[0], root[1], 1.68, ease(t, p.one - .22, .45));
  key(c, 92, 267, 111, 8, -1.57);
}

export function paint(c: Pen, t: number, m: Moments) {
  if (t < m("fewkeys")) return slope(c, t, m);
  if (t < m("four")) return question(c, t, m);
  const p = plan(m);
  if (t >= p.prize) return fifty(c, t, m);
  if (t < p.doors + .76) four(c, t, p);
  if (t >= p.keys) cupboard(c, t, p);
}

function fifty(c: Pen, t: number, m: Moments) {
  const prize = (zh: string, en: string) => m("fifty", zh, en);
  const start = m("fifty"), yamanaka = prize("山中伸弥", "Shinya Yamanaka");
  const gurdon = prize("和当年", "John Gurdon"), nobel = prize("一起拿到了", "Nobel Prize");
  const since = prize("从那枚青蛙卵算起", "It had been"), years = prize("正好五十年", "exactly fifty years");
  c.drawImage(ground(), 0, 0, 960, 540);
  const part = progress(t, yamanaka, Math.min(nobel, gurdon + .42));
  const right = lerp(480, 729, part);
  const award = lerp(480, 729, progress(t, since - 1.1, since + .2));
  const medals = ease(t, nobel, .75);
  dish(c, right, 215, t);
  const words = { size: 29, weight: 650, halo: false };
  say(c, tr("山中伸弥", "Shinya Yamanaka"), right, 64, { ...words, alpha: ease(t, yamanaka) });
  faded(c, ease(t, gurdon, .69), () => {
    frogEgg(c, 235, 215, t);
    say(c, tr("约翰·格登", "John Gurdon"), 235, 64, words);
  });
  faded(c, ease(t, since, .4), () => {
    say(c, tr("青蛙卵", "Frog’s egg"), 235, 372, { ...words, size: 25 });
    say(c, "1962", 235, 427, { ...words, size: 44 });
  });
  say(c, "2012", award, 427, { ...words, size: 44, alpha: ease(t, start, .34) });
  faded(c, medals, () => {
    for (const side of [-1, 1]) {
      const a = ease(t, Math.max(nobel, side === -1 ? gurdon : yamanaka), .74);
      faded(c, a, () => medal(c, side === 1 ? right + 88 : 147, 300 - 16 * a));
    }
    say(c, tr("诺贝尔奖", "Nobel Prize"), award, 372, { ...words, size: 25 });
  });
  const k = progress(t, since + .17, years + .26);
  if (k > 0) {
    const x = lerp(310, 650, k);
    line(c, `M310 427H${x}`, C.inkSoft, 2);
    for (let i = 0; i <= 50 * k; i++) {
      const h = i % 10 ? 4 : 10;
      line(c, `M${310 + 6.8 * i} 427v${h}`, C.inkSoft, 1.5);
    }
  }
  say(c, tr("50 年", "50 years"), 480, 388, { ...words, size: 41, alpha: ease(t, years, .5) });
}
