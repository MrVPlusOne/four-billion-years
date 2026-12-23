// Where ten kilos of fat went: twice onto the scale, a glass figure that breathes most
// of them out, one carbon atom followed from its fat droplet to the open air, and then
// the breath the other way, down into the dark.
import { tr } from "../../i18n";
import type { Moments } from "../film";
import { heart } from "../replicators/giraffe-art";
import { C, H, W, cached, camera, clamp, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { FORK, HEART, MOUTH, NOSE, THROAT, air, airway, body, cloud, drop, track, trunk } from "./scale-body";
import { LUMP, angleOf, bloom, brushRandom, dot, floor, line, lump, lumpEdge, needle, plate, scaleBody, step, sunlight, type Pen } from "./scale-bathroom";
import { SAC, START, blood, droplet, orange, passenger, sac, tunnel, vein } from "./scale-inside";

const BEFORE = 83, AFTER = 73;
const KILO = () => tr("公斤", "kg");
const gold = () => mix(mix(C.oil, C.proton, .32), C.ink, .32), blue = () => mix(C.membrane, C.ink, .12);

export function paint(c: Pen, t: number, m: Moments) {
  const lungs = m("carbon", "跟着血液", "The blood carries"), away = m("carbon", "它就走了", "and it's gone");
  const down = m("breath", "我们就跟着一口气", "we follow one breath");
  c.drawImage(ground(), 0, 0, W, H);
  if (t < m("fatexits") + 1.5) bathroom(c, t, m);
  if (t > m("scale", "这十公斤去哪了", "where did the ten kilos go") && t < down + 2.4) figure(c, t, m);
  if (t > m("carbon", "跟着这个", "Follow this") && t < away) inside(c, t, m, lungs);
  if (t > down) faded(c, ease(t, down + .75, .75), () => tunnel(c, t, .55 + .62 * (t - down - .75), 470, 262));
}

// ---------- twice onto the scale ----------

/** How a spring scale settles after a load arrives at `at`: the share of the way it has gone. */
const settle = (t: number, at: number) => t < at ? 0 : 1 - Math.exp(-3.4 * (t - at)) * Math.cos(9.5 * (t - at));

function bathroom(c: Pen, t: number, m: Moments) {
  const first = m("scale", "你站上体重秤", "you stepped on a scale"), again = m("scale", "今天再站上去", "Today you step on it");
  const lighter = m("scale", "轻了十公斤", "ten kilos lighter"), all = m("scale", "假定减掉的", "Let's say every bit");
  const where = m("scale", "这十公斤去哪了", "where did the ten kilos go");
  const off = lerp(first, again, .72), on = again + .12;
  const zoom = through(t, [again + .5, 1], [lighter + .7, 1.42], [all - .1, 1.42], [all + 1.5, .78]);
  const cx = through(t, [again + .5, 480], [lighter + .7, 480], [all - .1, 480], [all + 1.5, 717]);
  const cy = through(t, [again + .5, 276], [lighter + .7, 200], [all - .1, 200], [all + 1.5, 254]);
  faded(c, 1 - ease(t, m("fatexits") - .5, .7), () => camera(c, cx, cy, zoom, () => {
    floor(c);
    // Another day, another light.
    faded(c, ease(t, off + .1, .8), () => sunlight(c, 720, -160, mix(C.energy, C.paper, .5)));
    scaleBody(c);
    const rest = angleOf(52), was = angleOf(BEFORE), now = angleOf(AFTER);
    const before = settle(t, first - .05) * (1 - ease(t, off + .1, .4)), after = settle(t, on + .1);
    needle(c, rest + (was - rest) * before + (now - rest) * after, was, ease(t, lighter - .25, .7));
    for (const side of [-1, 1] as const) {
      const lag = side < 0 ? .22 : 0;
      const up = 1 - ease(t, first - .62 + lag, .6) + ease(t, off + lag * .5, .5) - ease(t, on - .45 + lag, .55);
      step(c, side, up, t < (off + on) / 2 ? mix(C.membrane, C.ink, .3) : mix(C.ok, C.paper, .3));
    }
    const label = ease(t, lighter, .5);
    say(c, tr("−10 公斤", "−10 kg"), 480, 50, { size: 44, weight: 700, color: C.selfish, alpha: label * (1 - ease(t, m("fatexits") - 1, .5)) });
    if (tr("", "lb")) say(c, "22 lb", 626, 53, { size: 26, weight: 600, color: C.selfish, alpha: ease(t, m("scale", "轻了十公斤", "about twenty-two pounds"), .4) * (1 - ease(t, all, .4)) });
    if (t > all - .1) faded(c, 1 - ease(t, where + .15, 1), () => lump(c));
    say(c, tr("10 公斤脂肪", "10 kg of fat"), LUMP.x, LUMP.y - LUMP.r - 48, { size: 34, weight: 600, alpha: ease(t, m("scale", "全都是脂肪", "of that was fat"), .5) * (1 - ease(t, where + .3, .5)) });
  }));
  for (const [text, from, to] of [[tr("几个月前", "Months ago"), m("scale") + .1, off + .3], [tr("今天", "Today"), again, all + .2]] as const) {
    say(c, text, 62, 56, { size: 26, weight: 600, align: "left", alpha: during(t, from, to, .35) });
  }
}

// ---------- the figure and its ten kilos ----------

const N = 500, WATER = 80;
let homes: { at: [number, number]; lump: [number, number]; luck: number[] }[] | undefined;
function grains() {
  if (homes) return homes;
  const rand = brushRandom(823), at = trunk(N);
  for (let i = 0; i < 9; i++) rand();
  return homes = at.map(p => {
    const a = rand() * 7, r = Math.sqrt(rand()) * LUMP.r * lumpEdge(a) * .96;
    // Where the lump lies on the frame once the camera has settled.
    return { at: p, lump: [480 + (LUMP.x + Math.cos(a) * r - 717) * .78, 270 + (LUMP.y + Math.sin(a) * r - 254) * .78], luck: Array.from({ length: 5 }, rand) };
  });
}
/** The grain that the camera dives after: it lies low in the belly. */
const BELLY: [number, number] = [452, 392], CHEST: [number, number] = [428, 318];
const bladder = "M452 436C462 424 484 424 491 438C495 456 482 470 471 470C458 470 446 454 452 436Z";
const drain = track("M471 440C472 462 466 480 466 506L464 640");

/** How much larger things are at the end of the plunge from the belly to one chain of fat. */
const DEEP = 26;
/** One unbroken plunge after the orange atom, from outside the figure (0) to its place on the chain (1). */
const plunge = (t: number, follow: number, chain: number) => ease(t, follow + .4, chain - follow - .3);

function figure(c: Pen, t: number, m: Moments) {
  const start = m("fatexits"), atoms = m("fatexits", "脂肪是原子", "Fat is made of atoms"), exits = m("fatexits", "某个地方出去", "had to leave your body");
  const out = m("carbon") + .25, follow = m("carbon", "跟着这个", "Follow this"), chain = m("carbon", "它从脂肪里", "It's taken out");
  const exhale = m("carbon", "你呼出一口气", "You breathe out"), away = m("carbon", "它就走了", "and it's gone");
  const rest = m("carbon", "剩下的", "The last kilo"), water = m("carbon", "变成了水", "turned into water"), leave = m("carbon", "跟着汗", "and left in");
  const breath = m("breath"), none = m("breath", "几分钟没有氧气", "A few minutes with no oxygen"), back = m("breath", "它在身体里", "What is it doing");
  const down = m("breath", "我们就跟着一口气", "we follow one breath");

  // Into the belly after one atom, out again at the lungs, close to the face, down the throat.
  const dive = plunge(t, follow, chain), rise = ease(t, exhale + .05, 1.2), near = ease(t, breath - .5, 1.7), swallow = ease(t, down - .15, 1.7);
  let zoom = 1, x = 480, y = 270;
  const look = (p: [number, number], k: number, z0: number, z1: number) => {
    zoom = z0 * (z1 / z0) ** k;
    const sx = lerp(480 + (p[0] - x) * z0, 480, k), sy = lerp(270 + (p[1] - y) * z0, 270, k);
    x = p[0] - (sx - 480) / zoom;
    y = p[1] - (sy - 270) / zoom;
  };
  const under = t > (chain + exhale) / 2;
  if (!under) {
    // Close to the atoms while they stream in, then back to see where they could leave.
    const they = m("fatexits", "它们总得", "They had to leave");
    zoom = through(t, [start, 1], [atoms + .9, 1.15], [they - .1, 1.15], [they + 1.8, 1]);
    x = lerp(480, 455, (zoom - 1) / .15);
    // The top of the frame stays put, and with it the whole head.
    y = 270 / zoom;
    look(BELLY, dive, zoom, DEEP);
  }
  else if (rise < 1) look(CHEST, 1 - rise, 1, 16);
  else {
    zoom = 1 + .78 * near;
    x = lerp(480, 520, near);
    y = lerp(270, 172, near);
    look([THROAT.x, THROAT.y], swallow, zoom, 34);
  }
  if (under && rise < .12 || !under && dive > .9) return;

  // Cold air outside, from the moment we come back up.
  if (under) c.drawImage(cached("cold", cold), 0, 0, W, H);

  const count = Math.max(2, Math.round((follow - .5 - out) / 1.55)), beat = (follow - .5 - out) / count;
  /** The chest: calm at first, then one puff after another, and at last one long breath in. */
  const calm = .4 + .22 * Math.sin(t * 1.5);
  let chest = calm;
  if (t > out - .4 && t < follow - .4) { const u = (t - out) / beat, f = u - Math.floor(u); chest = t < out ? lerp(calm, .9, ease(t, out - .4, .4)) : f < .62 ? .9 - .8 * ease(f, 0, .62) : .1 + .8 * ease(f, .62, .38); }
  if (under) chest = through(t, [exhale - .3, 1], [away, .05], [rest + .5, .35], [rest + 2, .2], [breath - .3, .15], [none - .3, 1.15], [none + 1.2, .25], [back, .2], [back + 2.6, 1.15], [back + 4.4, .8]);

  const gone = ease(t, none, 1.1) * (1 - ease(t, back, 1.1));
  camera(c, x, y, zoom, () => {
    if (under) inhaled(c, t, breath, none, back, false);
    faded(c, ease(t, start - .1, .7), () => {
      const airy = under ? ease(t, exhale, .1) : 0;
      body(c, {
        breath: chest, zoom, airway: airy * lerp(.75, 1, near), heart: ease(t, breath, .8), beat: gone > .5 ? (t - lerp(none, back, .82)) / .95 : t * 1.02 % 1,
        fill: () => {
          if (!under && dive < .75) bloom(c, 436, 380, 60, 110, C.oil, .12 * ease(t, atoms - .6, .8), 5);
          if (under) faded(c, 1 - ease(swallow, .25, .3), () => inhaled(c, t, breath, none, back, true));
          bladderful(c, ease(t, leave - .3, .5) * (1 - near));
          if (t > atoms - 2.2) specks(c, t, m, { out, beat, count, under, water, leave }, true);
        },
      });
    });
    if (t < follow + 1) for (let i = 0; i < count; i++) {
      const u = t - out - beat * (i + .32) - .1, d = 400 * (1 - Math.exp(-1.25 * u)) * .87;
      if (u > 0 && u < 2.6) cloud(c, NOSE.x + 5 + d, NOSE.y + 6 + .1 * d, 30 + .62 * d, i * 2 + .3 * u, .6 * clamp(u * 4) * (1 - u / 2.6), mix(C.oil, C.paper, .4));
    }
    specks(c, t, m, { out, beat, count, under, water, leave }, false);
    if (!under) hints(c, t, exits, out);
    if (under) {
      winter(c, t, exhale, away);
      sweat(c, t, leave, near);
    }
    // The one atom we will follow.
    if (!under && t > follow) {
      faded(c, 1 - ease(dive, .02, .16), () => {
        dot(c, ...BELLY, 5 + 3 * ease(t, follow, .4), orange());
        line(c, `M${BELLY[0] - 8} ${BELLY[1]}a8 8 0 1 0 16 0a8 8 0 1 0-16 0`, mix(orange(), C.ink, .5), 1.6 / zoom);
      });
      if (dive < .3) ring(c, ...BELLY, 24, 24, ease(t, follow + .05, .45), orange());
    }
  });
  if (t < follow + 1) tally(c, 1 - ease(t, follow + .2, .5), ease(t, m("carbon", "十公斤脂肪", "Out of ten kilos"), .5), t > out ? spent(t, out, beat, count) * 8.4 : 0, ease(t, m("carbon", "有八公斤多", "you breathed out more"), .5), 0, 0);
  else if (under) tally(c, ease(t, rest - .4, .5) * (1 - ease(t, breath - .4, .5)), 1, 8.4, 1, 1.6, ease(t, water, .7), ease(t, rest, .5));

  // Without oxygen the colour goes. One heartbeat is all that moves.
  if (gone > 0) {
    c.save();
    c.globalAlpha = gone;
    c.globalCompositeOperation = "saturation";
    c.fillStyle = "#808080";
    c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = "multiply";
    c.fillStyle = "#a3a8ac";
    c.fillRect(0, 0, W, H);
    c.restore();
    const at = lerp(none, back, .82), u = (t - at - .1) / .8;
    if (u > 0 && u < 1) {
      const [hx, hy] = [480 + (HEART.x - x) * zoom, 270 + (HEART.y - y) * zoom];
      c.beginPath();
      c.arc(hx, hy, 34 + 60 * u, 0, 7);
      c.strokeStyle = wash(C.selfish, .8 * (1 - u) * gone);
      c.lineWidth = 3.5;
      c.stroke();
      // It is the one thing left in colour.
      const thump = Math.exp(-((u - .12) ** 2) * 200) + .55 * Math.exp(-((u - .38) ** 2) * 200);
      faded(c, clamp(u * 9) * clamp((1 - u) * 3), () => heart(c, hx, hy, 44 * zoom * (1 + .13 * thump), .8));
    }
  }
}

/** A winter sky, pale enough for ink and dark enough for a white breath. */
const cold = () => plate(W, H, c => {
  c.drawImage(ground("deep"), 0, 0, W, H);
  c.filter = `blur(${26 * c.getTransform().a}px)`;
  c.fillStyle = wash(C.paper, .22);
  c.fillRect(0, 0, W, H);
  bloom(c, 760, 130, 420, 170, C.membrane, .2, 3);
  bloom(c, 150, 60, 340, 130, C.membrane, .12, 6);
  bloom(c, 480, 520, 700, 130, C.card, .55, 9);
  c.filter = "none";
});

/** How much of the outgoing share has been breathed out. */
const spent = (t: number, out: number, beat: number, count: number) => {
  const u = (t - out) / beat, whole = Math.floor(u);
  return clamp((whole + ease(u - whole, 0, .7)) / count);
};

interface Flow { out: number; beat: number; count: number; under: boolean; water: number; leave: number }
/** Ten kilos as 500 grains of 20 g: from the lump into the figure, 420 out with the breath, 80 left to become water. */
function specks(c: Pen, t: number, m: Moments, f: Flow, inner: boolean) {
  const where = m("scale", "这十公斤去哪了", "where did the ten kilos go"), start = m("fatexits"), atoms = m("fatexits", "脂肪是原子", "Fat is made of atoms");
  const golds = [C.oil, mix(C.oil, C.paper, .3), mix(C.oil, C.proton, .28)], rims = wash(mix(C.oil, C.ink, .5), .7);
  const paths = golds.map(() => new Path2D()), wet = new Path2D();
  const add = (p: Path2D, x: number, y: number, r: number) => { p.moveTo(x + r, y); p.arc(x, y, r, 0, 7); };
  grains().forEach(({ at, lump, luck }, i) => {
    const [l0, l1, l2, l3, l4] = luck, r = 3.3 + 1.8 * l3;
    // A slow eddy that neighbours share.
    const a = t * .8 + at[1] * .021 + at[0] * .013, sx = 9 * Math.sin(a) + 3 * Math.sin(t * 1.7 + 7 * l0), sy = 8 * Math.cos(a * .9 + 1) + 3 * Math.cos(t * 1.4 + 7 * l1);
    const x = at[0] + sx, y = at[1] + sy;
    if (i < WATER) {
      if (!f.under) return void (arriving() || inner && add(paths[i % 3], x, y, r));
      if (!inner) return;
      const turned = t > f.water + .7 * l0, u = clamp((t - f.leave - 1.3 * l1) / 1.3);
      const e = u * u * (3 - 2 * u);
      if (i % 2) { const [dx, dy] = drain(Math.max(0, 1.5 * e - .5)); add(turned ? wet : paths[i % 3], lerp(x, dx, clamp(e * 2)), lerp(y, dy, clamp(e * 2)), r); }
      else if (e < 1) add(turned ? wet : paths[i % 3], lerp(x, i % 4 ? 352 : 512, e), y - 20 * e, r);
      return;
    }
    if (f.under) return;
    const puff = i % f.count, goes = f.out + f.beat * (puff + .04 + .56 * l2) - .5, u = t - goes;
    if (u < 0) return void (arriving() || inner && add(paths[i % 3], x, y, r));
    if (u < .6) {
      if (!inner) return;
      const e = u / .6, q = e * e, [ax, ay] = airway(1 - clamp((e - .45) / .55));
      return void (e < .45 ? add(paths[i % 3], lerp(x, 440, q * 4.94), lerp(y, 258, q * 4.94), r) : add(paths[i % 3], ax + 3 * (l0 - .5), ay + 3 * (l1 - .5), r * .8));
    }
    if (inner) return;
    const v = u - .6, d = 400 * (1 - Math.exp(-1.25 * v)) * (.62 + .5 * l3), side = (l4 - .5) * 2, fade = clamp((3.1 - v) / .9);
    if (fade <= 0) return;
    const from = i % 3 ? NOSE : MOUTH;
    add(paths[i % 3], from.x + 5 + d, from.y + .1 * d + side * d * .27 + 6 * Math.sin(t * 1.3 + 9 * l0) * clamp(v), r * fade);

    function arriving() {
      const k = ease(t, start - .35 + 1.1 * l2, atoms + .5 - start);
      if (k >= 1) return false;
      if (inner) return true;
      const shown = ease(t, where + .1 + .6 * l0, .5);
      if (shown <= 0) return true;
      const drift = ease(t, where + .3, 1.4) * (1 - k), bend = Math.sin(Math.PI * k);
      add(paths[i % 3], lerp(lump[0], x, k) + drift * 26 * Math.sin(t * 1.1 + 7 * l0) + bend * 40 * (l1 - .5), lerp(lump[1], y, k) + drift * (26 * Math.cos(t * .9 + 7 * l1) - 14) - bend * 90 * (l3 - .1), r * shown);
      return true;
    }
  });
  paths.forEach((p, i) => { c.fillStyle = golds[i]; c.fill(p); line(c, p, rims, .7); });
  c.fillStyle = mix(C.membrane, C.paper, .1);
  c.fill(wet);
  line(c, wet, wash(mix(C.membrane, C.ink, .5), .8), .7);
}

/** Three ways out, all drawn alike, and each tried in turn. */
function hints(c: Pen, t: number, from: number, out: number) {
  const ways: [number, number, number][] = [[534, 128, 0], [336, 300, Math.PI], [510, 452, .75]];
  ways.forEach(([x, y, a], i) => faded(c, ease(t, from + .3 * i, .6) * (1 - ease(t, out - .5, .4)), () => {
    const lit = Math.max(0, Math.sin((t - from) * 1.6 - i * 2.094)) ** 2, ink = mix(C.inkSoft, C.paper, .12);
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.setLineDash([5, 6]);
    c.beginPath();
    c.arc(-10, 0, 22, .75, 2 * Math.PI - .75);
    c.strokeStyle = ink;
    c.lineWidth = 2.4;
    c.stroke();
    c.setLineDash([]);
    const d = 8 * lit;
    line(c, `M${14 + d} 0H${46 + d}M${36 + d} -9L${47 + d} 0L${36 + d} 9`, ink, 3);
    c.restore();
  }));
}

/** Ten kilos as a bar of ten, and how much of it has gone which way. */
function tally(c: Pen, alpha: number, shown: number, air: number, named: number, wet: number, turned: number, second = 0) {
  faded(c, alpha * shown, () => {
    const x = 566, y = 416, k = 34, h = 26, bar = new Path2D();
    bar.roundRect(x, y, 10 * k, h, 5);
    c.fillStyle = mix(C.oil, C.paper, .78);
    c.fill(bar);
    c.save();
    c.clip(bar);
    c.fillStyle = mix(C.oil, C.paper, .08);
    c.fillRect(x, y, air * k, h);
    // The share the voice has named, still filling.
    c.fillStyle = wash(C.oil, .3 * named);
    c.fillRect(x + air * k, y, (8.4 - air) * k, h);
    if (wet) { c.fillStyle = mix(mix(C.oil, C.paper, .5), C.membrane, turned); c.fillRect(x + air * k, y, wet * k, h); }
    c.restore();
    for (let i = 1; i < 10; i++) line(c, `M${x + i * k} ${y + 1}v${h - 2}`, wash(C.ink, .28), 1);
    if (wet) line(c, `M${x + air * k} ${y}v${h}`, C.ink, 2);
    line(c, bar, C.ink, 2);
    say(c, tr("10 公斤脂肪", "10 kg of fat"), x + 10 * k, y + h + 21, { size: 22, weight: 600, align: "right" });
    say(c, `8.4 ${KILO()}`, x, y - 36, { size: lerp(58, 38, second), weight: 700, align: "left", color: gold(), alpha: named });
    say(c, tr("变成二氧化碳", "left as CO₂"), x, y - 74, { size: Number(tr("30", "27")), weight: 700, align: "left", color: gold(), alpha: second });
    if (wet) say(c, `1.6 ${KILO()}`, x + 10 * k, y - 36, { size: 46, weight: 700, align: "right", color: mix(gold(), blue(), turned), alpha: turned });
    if (wet) say(c, tr("变成水", "left as water"), x + 10 * k, y - 74, { size: Number(tr("30", "27")), weight: 700, align: "right", color: blue(), alpha: turned });
  });
}

/** The followed atom goes up the windpipe and out, in a breath that shows white in the cold. */
function winter(c: Pen, t: number, exhale: number, gone: number) {
  const mouth = exhale + 1.2, u = clamp((t - mouth) / 3.2), far = 300 * (1 - (1 - u) ** 2.4);
  // Billow after billow, the first ones furthest and widest.
  if (t > mouth && u < 1) for (let i = 0; i < 11; i++) {
    const v = clamp((u - i * .022) / (1 - i * .022)), e = 320 * (1 - (1 - v) ** 2.4) * (1 - .045 * i), side = Math.sin(i * 2.6);
    cloud(c, NOSE.x + 14 + e, NOSE.y + 10 + side * 40 * v ** .7 - 14 * v, 40 + 190 * v ** .8 * (.75 + .3 * Math.cos(i * 1.9)), i * 1.3 + .5 * v, clamp(v * 14) * (1 - v) ** 1.2 * .9);
  }
  const up = ease(t, exhale + .6, .6), [x, y] = up < .35 ? [lerp(CHEST[0], FORK.x, up / .35), lerp(CHEST[1], FORK.y, up / .35)] : airway(1 - (up - .35) / .65);
  faded(c, ease(t, exhale + .4, .2) * (1 - ease(t, Math.max(gone + .3, mouth + 1), .7)), () => passenger(c, x + far, y + (t > mouth ? 4 - 26 * u : 0), 5 + 10 * clamp(far / 90), 1, .3 + u));
}

function bladderful(c: Pen, k: number) {
  faded(c, k, () => {
    c.fillStyle = mix(C.membrane, C.paper, .62);
    c.fill(new Path2D(bladder));
    line(c, bladder, mix(C.membrane, C.ink, .4), 2);
  });
}

/** Sweat: a drop that swells on the brow and runs, two on the back, and drops that fall below. */
function sweat(c: Pen, t: number, from: number, near: number) {
  faded(c, 1 - 1.8 * near, () => {
    for (const [x, y, wait, r, run] of [[506, 77, 0, 8.5, 0], [349, 268, .4, 8.5, 60], [352, 372, .85, 7.5, 40]]) {
      const u = t - from - wait, k = ease(u, 0, .7);
      if (u > 0) drop(c, x + (y < 100 ? 0 : -3), y + run * ease(u, 1, 1.5), r * k);
    }
    for (let i = 0; i < 3; i++) {
      const u = (t - from - .8 - i * .75) / 1.1;
      if (u > 0 && u < 1) drop(c, 467, 474 + 120 * u * u, 11 * clamp(u * 5));
    }
  });
}

/** Air drawn in at the nose, and inside the body on down to the lungs. */
const stream = (k: number) => track(`M${1010 - 70 * k * k} ${128 + 190 * k}C${860 - 30 * k * k} ${70 + 190 * k} ${720} ${180 + 90 * k} 620 ${136 + 42 * k}S535 ${NOSE.y + 1 + 9 * k} ${NOSE.x + 1} ${NOSE.y + 1.2 * k}`);
let streams: ReturnType<typeof stream>[] | undefined;
function inhaled(c: Pen, t: number, from: number, none: number, back: number, inner: boolean) {
  const on = Math.max(during(t, from - .1, none + .25, .6), ease(t, back, .5));
  if (on <= 0) return;
  const rand = brushRandom(29);
  if (inner) return air(c, Array.from({ length: 46 }, () => {
    const u = (rand() + t * .42) % 1, k = clamp(u / .55), [x, y] = airway(k), s = clamp((u - .55) / .45), a = .5 + 2.3 * rand(), d = 80 * s * (.2 + .8 * rand());
    return [x + 3.4 * (rand() - .5) + Math.cos(a) * d, y + Math.sin(a) * d, 1.9, 7 * rand() + t];
  }), on);
  streams ??= Array.from({ length: 25 }, (_, i) => stream((i - 12) / 12));
  // Broad pale currents, and the grains they carry, crowding as they near the nostril.
  faded(c, on, () => {
    for (const [a, b] of [[1, 5], [7, 10], [13, 17], [20, 23]]) {
      const p = new Path2D(), sway = (u: number) => 7 * (1 - u) * Math.sin(5 * u + t * .9 + a);
      for (let i = 0; i <= 40; i++) { const [x, y] = streams![a](i / 40); p.lineTo(x, y + sway(i / 40)); }
      for (let i = 40; i >= 0; i--) { const [x, y] = streams![b](i / 40); p.lineTo(x, y + sway(i / 40)); }
      c.fillStyle = wash(C.card, .3);
      c.fill(p);
    }
  });
  for (let i = 0; i < 100; i++) {
    const u = (rand() + t * (.2 + .05 * rand())) % 1, e = u ** 1.4, [x, y] = streams[i % 25](e);
    air(c, [[x, y + 7 * (1 - e) * Math.sin(5 * e + t * .9 + i % 4) + 12 * (rand() - .5) * (1 - e), lerp(4.3, 2, e) * (.8 + .4 * rand()), 7 * rand() + t * .9]], on * clamp(u * 6));
  }
}

// ---------- one atom's way out ----------

function inside(c: Pen, t: number, m: Moments, lungs: number) {
  const follow = m("carbon", "跟着这个", "Follow this"), chain = m("carbon", "它从脂肪里", "It's taken out"), join = m("carbon", "和两个氧原子", "joined to two");
  const named = m("carbon", "成了二氧化碳", "and becomes"), exhale = m("carbon", "你呼出一口气", "You breathe out");
  const dive = plunge(t, follow, chain), rise = ease(t, exhale + .05, 1.2);
  if (dive <= 0 || rise > .75) return;
  const enter = lungs - .55, reach = Math.max(exhale - .35, lungs + .7);

  // Two oxygens wait in the tissue on either side, and come.
  const donate = join + .75, source = ease(t, join - .3, .4) * (1 - ease(t, enter - .35, .4));

  // The atom: off its chain, joined, into the vein, along it, through the thin wall and up.
  const snap = ease(t, chain + .25, .5), travel = clamp((t - enter - .5) / (reach - enter - .5));
  const ride = lerp(.3, .585, .5 * travel + .5 * ease(travel, 0, 1));
  const free: [number, number] = [through(t, [chain + .3, START[0]], [chain + 1.2, 800], [join + .3, 862], [join + 1.6, 868]), START[1] + through(t, [chain + .3, 0], [chain + 1.2, -26], [join + 1.6, -20])];
  const carried = vein(ride), aboard = ease(t, enter, .75), cross = ease(t, reach - .1, .6);
  const x = lerp(lerp(free[0], carried[0], aboard), SAC.x, cross), y = lerp(lerp(free[1], carried[1], aboard), SAC.y + 10, cross) - 420 * ease(t, exhale + .1, 1);

  let zoom = through(t, [chain, 1.12], [join - .4, 1.12], [join + .5, 1.42], [enter - .1, 1.42], [enter + .8, .95], [reach, .95]);
  let cx = through(t, [chain, 420], [chain + .3, 420], [join - .4, 700], [join + .5, 860], [enter, 880], [enter + .6, x + 60]), cy = through(t, [chain, 300], [join + .5, 286], [enter, 290], [enter + .7, y - 120]);
  if (t > reach) { cx = lerp(cx, SAC.x, ease(t, reach, .6)); cy = lerp(y - 120, SAC.y, ease(t, reach, .5)); if (t > exhale) cy = SAC.y; }
  let sx = 480, sy = 270, alpha = 1;
  if (dive < 1) {
    // Seen in the belly from outside, at first no larger than a grain: that grain is the droplet.
    zoom *= DEEP ** (dive - 1);
    cx = START[0] - 60;
    cx = lerp(START[0], 420, dive);
    cy = 300;
    sx = lerp(BELLY[0], 480, dive);
    sy = lerp(BELLY[1], 270, dive);
    alpha = ease(dive, 0, .16);
  } else if (rise > 0) {
    zoom *= DEEP ** -rise;
    sx = lerp(480, CHEST[0], rise);
    sy = lerp(270, CHEST[1], rise);
    alpha = 1 - ease(rise, .2, .3);
  }
  faded(c, dive < 1 ? ease(dive, .5, .36) : alpha, () => c.drawImage(ground("water"), 0, 0, W, H));
  faded(c, alpha, () => {
    c.save();
    c.translate(sx, sy);
    c.scale(zoom, zoom);
    c.translate(-cx, -cy);
    faded(c, ease(dive, .5, .36), () => motes(c, t));
    if (t > join) { sac(c, 1 - .06 * rise); blood(c, t, ride); }
    if (t < enter + 1) droplet(c, t, 1 - snap);
    if (snap > 0 && snap < 1) {
      const s = 1 - snap;
      line(c, "M560 262l-4 -24M574 264l8 -20M558 352l-6 22M574 350l8 20", wash(C.ink, .8 * Math.min(1, s * 3)), 4 * s + 1);
    }
    // From far away the atom is drawn larger than it is, so that it is never lost.
    const r = 26 * lerp(1, 1.2, aboard) * (1 + 6 * (1 - dive) ** 1.5), v = y + 1.6 * Math.sin(t * 2.3);
    const given = ease(t, donate, join + 1.75 - donate);
    passenger(c, x, v, r, given, .16 * Math.sin(t * .9) + .5 * aboard * Math.sin(t * 1.3), source);
    c.restore();
  });
  // What the long chains are, from the moment they can be seen until the atom has left them.
  const fat = ease(t, chain - 1, .35) * (1 - ease(t, Math.max(chain + 1.3, join - .5), .35));
  faded(c, fat, () => {
    c.font = "600 32px sans-serif";
    const text = tr("一个脂肪分子", "One fat molecule"), w = c.measureText(text).width + 40, [px, py] = [Math.max(48 + w / 2, 480 + (300 - cx) * zoom), 270 + (208 - cy) * zoom];
    c.beginPath();
    c.roundRect(px - w / 2, py - 26, w, 52, 15);
    c.fillStyle = wash(C.paper, .93);
    c.fill();
    say(c, text, px, py + 1, { size: 32, weight: 650, halo: false });
  });
  const label = ease(t, named, .35) * (1 - ease(t, enter + .6, .35));
  say(c, tr("肺", "Lung"), 480 + (SAC.x - 76 - cx) * zoom, 270 + (SAC.y - 104 - cy) * zoom, { size: 44, weight: 600, alpha: ease(t, reach - .7, .35) * (1 - ease(t, exhale + .25, .3)) });
  say(c, "CO₂", 480 + (x - cx) * zoom, 270 + (y - cy) * zoom - lerp(104, 134, aboard), { size: 58, weight: 700, alpha: label });
}

/** The watery inside of tissue drifts a little behind everything. */
function motes(c: Pen, t: number) {
  const rand = brushRandom(61), p = new Path2D();
  for (let i = 0; i < 130; i++) {
    const x = 500 + 1900 * rand() + 10 * Math.sin(t * .6 + i), y = -250 + 1100 * rand() + 10 * Math.cos(t * .5 + i * 2), r = 2 + 5 * rand();
    p.moveTo(x + r, y);
    p.arc(x, y, r, 0, 7);
  }
  c.fillStyle = wash(C.membrane, .13);
  c.fill(p);
}
