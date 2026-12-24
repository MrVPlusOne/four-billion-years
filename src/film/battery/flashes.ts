// Watch one splitter lose an electron, count the oxygen from a whole leaf,
// then go back to that one splitter and see what it takes to refill it.
import { tr } from "../../i18n";
import { flashes, waterSplitters } from "../../sims/electronenergy-model";
import { dot, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, drawn, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { electron, oxygen, proton, water } from "../membrane";
import { bead } from "../membrane-art";
import { scene } from "./spinach-art";
import { approach, field, light, machine, mirror, seats, type Point } from "./flashes-art";

function timing(m: Moments) {
  const f = (zh: string, en: string) => m("flash", zh, en);
  const g = (zh: string, en: string) => m("four", zh, en);
  const first = f("闪一下光", "one flash of light"), two = f("两下", "Two,");
  const three = Math.max(two + .82, f("第三下", "On the third"));
  const drop = Math.max(three + .82, f("然后又少了", "And then it drops"));
  const seven = Math.max(drop + 2.46, f("又是一股", "and another puff") - .28);
  const pulses = [first, two, three, ...[0, 1, 2, 3].map(i => lerp(drop, seven, i / 3))];
  const recap = g("四个电子，两个水", "Four electrons, two waters");
  const third = g("第三下就来了", "on flash number three");
  const step = g("每走一步", "With each step"), gone = g("送走了四个", "Once four are gone");
  const close = Math.max(step + 2.46, gone + .1);
  const back = g("把四个一口气", "all at once");
  const source = g("它才从两个水分子", "from two water molecules");
  const familiar = g("耳熟吧", "Sound familiar");
  return {
    watch: f("看它一步一步", "to watch it work"), dark: f("先让它在暗处", "Keep it in the dark"),
    pulses, one: f("一下，几乎没有氧气", "One flash, and"), little: f("几乎没有氧气", "hardly any oxygen"),
    puff: f("突然冒出来", "a sudden puff"), again: f("每隔四下", "Every fourth flash"), end: m.end("flash"),
    why: m("four"), step, cycle: [0, 1, 2, 3].map(i => lerp(step, close, i / 3)),
    waters: Math.min(source, g("它才从", "it takes four back")), back: Math.max(back, source, close + .9),
    apart: g("水拆开了", "The water comes apart"), gas: g("剩下一个氧分子", "what's left is one molecule"),
    night: g("待在暗处", "After a rest"), missing: g("它多半已经", "it's usually one step"),
    replay: [third - 1.84, third - .92, third],
    recap, pair: g("两个水，一个氧", "two waters, one oxygen"), single: g("一个氧。耳熟", "one oxygen. Sound"),
    familiar, body: g("在你身体里", "In your body"), catches: g("接住四个电子", "catches four electrons"),
    becomes: g("变成两个水", "and becomes two waters"), leaf: g("叶子做的", "The leaf is doing"),
  };
}
type Plan = ReturnType<typeof timing>;

// The same four seats throughout, measured from the centre of the drawing.
// A negative age means the electron is still sitting there.
function send(c: Pen, i: number, age: number, duration = .73) {
  const u = ease(age, .1, duration);
  if (u >= 1) return;
  const [x, y] = seats[i], side = Math.sign(x);
  const at = (k: number): Point => [x + side * (92 * k + (i < 2 ? 6 : 58) * Math.sin(Math.PI * k)), y - (y + 285) * k];
  const [px, py] = at(u);
  if (u > 0) {
    const streak = new Path2D();
    for (let j = 0; j <= 10; j++) streak.lineTo(...at(lerp(Math.max(0, u - .27), u, j / 10)));
    line(c, streak, wash(C.paper, .75), 9);
    line(c, streak, wash(C.electron, .75), 4);
  }
  dot(c, px, py, 28, C.paper);
  electron(c, px, py, 25.5);
}

// The model has both a perfectly synchronous trace and a trace with missed
// flashes. One part in four keeps perfect time, the rest gradually lose it.
const record = (() => {
  const group = waterSplitters(true, true, true);
  for (let i = 0; i < flashes; i++) group.flash();
  return group.oxygen.map((v, i) => (3 * v + group.synchronous[i]) / 4);
})();

function chart(c: Pen, t: number, w: Plan, open: number, full: number) {
  // The last two periods are read off the record. No rapid light pulses.
  const last = w.pulses[6], trace = Math.max(w.again - .2, last + .69);
  const blue = mix(C.electron, C.ink, .34);
  const baseline = 415, height = lerp(103, 242, full);
  const x = (i: number) => 141 + 50 * i;
  const y = (i: number) => baseline - height * record[i] / record[2];
  c.save();
  c.translate(0, 282 * (1 - open));
  const top = lerp(278, -3, full);
  const page = ground();
  c.drawImage(page, 0, top, W, H + 4);
  line(c, `M0 ${top}H960`, mix(C.ok, C.ink, .52), 4);
  const ink = { size: 24, weight: 650, color: C.ink, halo: false };
  say(c, tr("放氧量", "O₂ released"), 53, lerp(316, 67, full), { ...ink, size: 25 + 6 * full, align: "left", alpha: ease(t, w.little, .5) });
  line(c, "M51 415H914", C.inkSoft, 2);
  say(c, tr("闪光", "Flash"), 51, 448, { ...ink, align: "left", alpha: ease(t, w.one - .25, .45) });
  record.forEach((v, i) => {
    const written = i < 7 ? (i ? w.pulses[i] : w.one) : lerp(trace, Math.max(trace + 1.4, w.end - 1.02), (i - 7) / 8);
    const bar = i === 2 ? w.puff : written + (i < 7 ? .27 : .05);
    const lit = ease(t, written, .27), k = ease(t, bar, i < 7 ? .48 : .36);
    if (lit <= 0) return;
    const peak = i % 4 === 2, emphasis = peak ? k : 0;
    const px = x(i), py = lerp(baseline, y(i), k);
    if (v && k) {
      const d = new Path2D();
      d.rect(px - 16, py, 32, baseline - py);
      c.fillStyle = peak ? C.electron : mix(C.electron, C.paper, .48);
      c.fill(d);
      c.save();
      c.clip(d);
      for (let h = baseline; h > py; h -= 7) line(c, `M${px - 17} ${h + 3}l34 -13`, wash(C.paper, .44), 1);
      c.restore();
      line(c, d, blue, 1.5);
    } else if (!v) dot(c, px, baseline - 6, 3.5 * lit, C.inkSoft);
    say(c, String(i + 1), px, 448, { ...ink, size: 25 + 10 * emphasis, weight: emphasis > .5 ? 750 : 500, color: mix(C.ink, blue, emphasis), alpha: lit });
    if (!peak || i < 6) return;
    const left = x(i - 4), h = 118;
    faded(c, full, () => {
      const a = ease(t, bar + .08, .48);
      drawn(c, `M${left} ${h + 12}v-12h200v12`, 232, a, blue, 2);
      say(c, "4", px - 100, h, { size: 34, weight: 700, color: blue, alpha: a });
    });
  });
  c.restore();
}

// One O₂ in a rising bubble. The small bubbles in its wake carry no count.
function puff(c: Pen, age: number) {
  if (age < 0 || age > 2.6) return;
  const up = ease(age, .18, 2.35);
  const x = 480 + 334 * Math.sin(1.7 * up), y = 141 - 225 * up ** 2;
  faded(c, ease(age, 0, .36), () => {
    for (let i = 4; i >= 0; i--) {
      const a = i ? up * (.9 - .1 * i) : up;
      const px = i ? 480 + 334 * Math.sin(1.7 * a) : x;
      const py = i ? 141 - 225 * a ** 2 + 31 * Math.sin(i * 5) : y;
      const r = i ? (6 + i * 2) * during(age, i * .08, 1.85 + i * .15) : 46;
      dot(c, px, py, r, wash(C.water, i ? .37 : .94));
      c.strokeStyle = C.paper; c.lineWidth = 2; c.stroke();
    }
    oxygen(c, x, y, 21, { angle: -.25 + .4 * up });
  });
}

function experiment(c: Pen, t: number, w: Plan) {
  const enter = ease(t, w.watch - 1.45, 1.65), page = ease(t, w.one - 1.15, 1.45);
  const night = ease(t, w.dark, 1.12), full = ease(t, w.pulses[6] + .94, 1.45);
  if (full === 1) return chart(c, t, w, page, full);
  const at = w.pulses.findIndex(s => s > t), count = at < 0 ? 7 : at;
  const age = count ? t - w.pulses[count - 1] : -1;
  const off = count % 4, release = off === 3;
  const refill = count === 3 ? w.puff - w.pulses[2] : .54;
  const scale = lerp(.6, lerp(1.22, .79, page), enter);
  c.save();
  c.translate(480, lerp(236, 141, page));
  c.scale(scale, scale);
  field(c, t, night);
  machine(c);
  light(c, age);
  // The dark-adapted machine starts one step ahead. Don't show how
  // the four places refill until we return in close-up.
  for (let i = 0; i < 4; i++) {
    if (count && i === off) send(c, i, age, count === 1 ? 1.55 : .63);
    if (i > off || release) faded(c, release ? ease(age, refill, .27) : 1, () => send(c, i, -1));
  }
  c.restore();
  if (page) chart(c, t, w, page, full);
  faded(c, 1 - full, () => {
    puff(c, t - w.puff);
    puff(c, t - w.pulses[6] - .35);
  });
  const name = during(t, w.watch, w.dark + .8, .5);
  say(c, tr("拆水的机器", "Water splitter"), 480, 458, { size: 32, weight: 650, alpha: name });
}

// The waters wait below the machine. The outer two electrons curve around
// the lower seats, so all four arrive together without crossing.
function split(c: Pen, t: number, w: Plan, replay: boolean, scale: number, mid: number) {
  const at = replay ? w.replay[2] : w.back;
  const enter = ease(t, replay ? w.missing : w.waters, 1);
  const out = ease(t, at + (replay ? .5 : 0), replay ? .62 : 1.24);
  const gone = ease(t, replay ? at + .54 : w.apart, replay ? .68 : .85);
  const count = replay ? ease(t, w.pair - .51, .72) : 0;
  const stay = replay ? 1 : 1 - ease(t, w.night - .1, .56);
  // On the first frame of the comparison the very same molecules are
  // drawn by mirror(), which carries them up into their two pockets.
  const handover = t > w.familiar;
  const show = ease(t, at + (replay ? .25 : -.45), .45);
  const r = 43, y = 394;
  faded(c, enter, () => {
    for (const s of [1, -1]) {
      const x = 480 + 122 * s, by = y + (1 - gone) * (60 * (1 - enter) + 2 * Math.sin(t * 1.5 + s));
      for (const d of [-1, 1]) {
        const hx = x + d * r * .95, hy = by + r * .72;
        faded(c, (1 - out) * stay, () => bead(c, hx, hy, r * .62, mix(C.membrane, C.paper, .84)));
        faded(c, out * (1 - count) * stay, () => proton(c, lerp(hx, 480 + s * 223 + d * 39, gone), lerp(hy, y, gone), 24));
      }
      if (!handover) faded(c, stay, () => bead(c, lerp(x, 480 + 177 * count + s * r * .82, gone), by, r, C.selfish));
      for (const d of [-1, 1]) {
        const i = (d === s ? 0 : 2) + Number(s > 0);
        const [sx, sy] = seats[i];
        const dx = i < 2 ? 90 * s * Math.sin(Math.PI * out) : 0;
        const px = lerp(x + d * r * .8, 480 + scale * sx, out) + dx;
        const py = lerp(by + r * .6, mid + scale * sy, out);
        faded(c, i ? show : show * stay, () => {
          dot(c, px, py, 28 * scale, C.paper);
          electron(c, px, py, 25.5 * scale);
        });
      }
    }
  });
  if (!replay) {
    say(c, tr("氧气", "Oxygen"), 480, 457, { size: 26, weight: 650, alpha: ease(t, w.gas, .42) * stay });
    return;
  }
  const ink = { size: 28, weight: 700 };
  const labels = 1 - ease(t, w.familiar, .42);
  faded(c, labels * ease(t, w.recap + .24, .4), () => {
    line(c, "M598 90L669 65", C.ink, 2);
    say(c, tr("4 个电子", "4 electrons"), 683, 65, { ...ink, align: "left" });
  });
  if (!handover) faded(c, count, () => {
    for (const side of [-1, 1]) water(c, 286 + 78 * side, 384, r);
  });
  faded(c, count * labels, () => {
    line(c, "M449 393H541L525 380M541 393L525 406", C.ink, 3);
    say(c, tr("2 个水分子", "2 water molecules"), 286, 458, ink);
    say(c, tr("1 个氧分子", "1 oxygen molecule"), 657, 458, { ...ink, alpha: ease(t, w.single, .36) });
  });
}

function closeUp(c: Pen, t: number, w: Plan) {
  const night = during(t, w.night, w.recap + .33, .84);
  const replay = t > w.night + .46, steps = replay ? w.replay : w.cycle;
  const zoom = 1 - ease(t, w.waters - .9, 1.6);
  const scale = lerp(.94, 1.21, zoom), mid = lerp(175, 248, zoom);
  const at = steps.findIndex(s => s > t), n = at < 0 ? steps.length : at;
  const age = n ? t - steps[n - 1] : -1;
  c.save();
  c.translate(480, mid);
  c.scale(scale, scale);
  field(c, t, night);
  machine(c);
  light(c, age);
  for (let i = 0; i < 4; i++) {
    if (replay && !i) continue;
    send(c, i, t - steps[i - Number(replay)]);
  }
  if (replay) faded(c, during(t, w.missing - .2, steps[0] + .2), () => ring(c, ...seats[0], 40, 40, ease(t, w.missing - .2, .5), C.energy));
  c.restore();
  // The middle counts the machine's steps. In the dark it has taken
  // one already, so step four lands on the third flash we give it.
  const sent = steps.filter(s => t >= s + .34).length;
  const count = sent + Number(replay);
  if (count) {
    const alpha = replay ? during(t, w.missing, w.recap + .16, .32) : during(t, steps[0] + .34, w.back + .18);
    say(c, String(count), 480, mid, { size: 61 * scale, weight: 700, alpha, halo: false });
  }
  if (replay && n) say(c, tr(`第 ${n} 闪`, `Flash ${n}`), 799, 64,
    { size: 32, weight: 700, color: C.paper, halo: false, alpha: during(t, steps[0], w.recap + .28, .23) });
  split(c, t, w, replay, scale, mid);
}

export function paint(c: Pen, t: number, m: Moments) {
  const w = timing(m);
  const close = ease(t, w.why, Math.min(1, w.step - w.why + .1));
  if (close < 1) {
    if (t < w.watch) approach(c, t, m, w.watch);
    scene(c, ease(t, w.watch - 1.22, 1.22), p => experiment(p, t, w));
  }
  const open = ease(t, w.familiar, Math.min(1.6, w.body - w.familiar));
  if (open < 1) scene(c, close, p => closeUp(p, t, w));
  if (open) mirror(c, t, open, w);
}
