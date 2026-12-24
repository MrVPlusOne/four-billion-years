import { tr } from "../../i18n";
import { dot, fill, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, W, clamp, ease, faded, lerp, mix, say, through, wash } from "../kit";
import { foxes } from "./ears-foxes";
import { desert, hare } from "./ears-hare";

function moments(m: Moments) {
  const h = (zh: string, en: string) => m("hare", zh, en);
  const w = (zh: string, en: string) => m("hotwind", zh, en);
  return {
    hare: m("hare"), left: h("左边的耳朵", "In its left ear"),
    narrow: h("血管收着", "the vessels are narrowed"),
    cool: h("耳朵自己就凉了", "the ear cools down"), little: h("散不出多少热", "gives off very little heat"),
    right: h("右边", "In the right one"), wide: h("血管张开", "the vessels are open"),
    warm: h("暖的血不停地流过来", "Warm blood keeps coming"),
    release: h("算下来", "By our sums"), ratio: h("三倍多", "more than three times"),
    warning: m("hotwind"), equal: w("空气到了三十九度", "When the air reaches"),
    zero: w("也没法把热散到空气里去了", "can't give any heat to the air"),
    hotter: w("到了四十四度", "At forty-four"), reverse: w("反过来了", "it goes the other way"),
    more: w("吸进来的热也越多", "soaks up more"),
    worst: w("天最热的时候", "the worst heat of the day"),
    close: w("把血管收起来", "narrow the vessels"),
    shade: w("躲到阴凉里", "find some shade"), still: w("一动不动", "and not move"),
  };
}
type Times = ReturnType<typeof moments>;

// Same steady-state heat balance as sims/ear-heat.ts, at its area of one.
// The two conductances are illustrative, not measurements on this animal.
const low = .04, high = .32, body = 39;
function heat(air: number, open: number) {
  const flow = lerp(low, high, open);
  const difference = (body - air) * flow / (flow + .16);
  return { skin: air + difference, watts: .16 * difference };
}
const ratio = (heat(28, 1).watts / heat(28, 0).watts).toFixed(1);

function temperature(degrees: number) {
  const warm = mix(mix(C.proton, C.energy, .54), C.paper, .26);
  return degrees < 35
    ? mix(mix(C.membrane, C.paper, .48), warm, clamp((degrees - 30) / 5))
    : mix(warm, mix(C.selfish, C.proton, .23), clamp((degrees - 35) / 9));
}

// Integral of the eased valve opening. On dilation twice as many blood
// marks move four times as fast, including when we seek into the shot.
function travel(t: number, at: number) {
  const d = (t - at) / .9;
  if (d >= 1) return .9 * (d - .5);
  return .9 * (d < .5 ? Math.max(d, 0) ** 4 : d - .5 + (1 - d) ** 4);
}

function rabbit(c: Pen, t: number, p: Times) {
  const zoom = ease(t, p.left - 2.4, 2.4);
  const detail = through(t, [p.left, 0], [p.narrow + .64, -1], [p.right, -1],
    [p.wide + 1, 1], [p.release - .87, 1], [p.release + .89, 0]);
  const settle = ease(t, p.close + .65, Math.max(1.55, p.still - p.close - .65));
  const study = zoom * (1 - settle), still = ease(t, p.shade, Math.max(.85, p.still - p.shade));
  const enter = ease(t, p.equal, 1.32), hotter = ease(t, p.hotter, clamp(p.reverse - p.hotter, .58, 1.08));
  const air = 28 + 11 * enter + 5 * hotter;
  const close = ease(t, p.close, .9);
  const open = ease(t, p.wide, .9) - close;
  const left = heat(air, 0), right = heat(air, open);
  const shaded = mix(temperature(28), C.paper, .82);
  desert(c, study, hotter, mix(shaded, temperature(Math.max(air, body)), enter));

  c.save();
  // At comparison scale, keep the muzzle as well as the ear tips.
  // Follow a single ear during each valve change.
  const closeup = Math.abs(detail);
  const scale = lerp(.786, 1.43 + .92 * closeup, study);
  c.translate(lerp(392, W / 2, study) - 61 * settle - detail * 125,
    lerp(166, 226 + 103 * closeup, study));
  c.scale(scale, scale); c.translate(-228, -186);
  // The first close-up is backlit. Introduce the thermal colours only as
  // the narration follows the change of temperature in each ear.
  const natural = mix(C.proton, C.energy, .45);
  const elapsed = t - p.hare, baseSpeed = 27, extra = baseSpeed * 3;
  const leftOpen = .4 * (1 - ease(t, p.narrow, .9));
  const rightOpen = .4 * (1 - ease(t, p.wide, .9)) + open;
  const leftPhase = baseSpeed * elapsed + extra * .4 * (elapsed - travel(t, p.narrow));
  const rightPhase = baseSpeed * elapsed + extra * (.4 * elapsed + .6 * travel(t, p.wide) - travel(t, p.close));
  const pigment = mix(natural, mix(C.selfish, C.paper, .78), study);
  hare(c, t, {
    tint: mix(pigment, temperature(left.skin), ease(t, p.cool, .95) * study),
    open: leftOpen, phase: leftPhase, turn: ease(t, p.left) - ease(t, p.narrow),
  }, {
    tint: mix(pigment, temperature(right.skin), ease(t, p.warm, 1.01) * study),
    open: rightOpen, phase: rightPhase, turn: ease(t, p.right) - ease(t, p.wide),
  }, study, still, detail);
  c.restore();

  faded(c, 1 - ease(t, p.close + .53, .48), () => {
    const loss = ease(t, p.ratio, .57) * (1 - ease(t, p.warning));
    const gain = ease(t, p.more) * (1 - ease(t, lerp(p.worst, p.close, .58)));
    for (const s of [-1, 1]) {
      const watts = s < 0 ? left.watts : right.watts;
      const out = ease(t, s < 0 ? p.little : p.release) * (1 - enter);
      const inward = ease(t, p.reverse, .7);
      const x = 480 + s * 330;
      const wide = s > 0 && close < .5;
      const name = wide ? tr("血管张开", "Open vessels") : tr("血管收缩", "Narrow vessels");
      const visible = ease(s * detail, -.55, .55);
      const draw = visible * ease(t, s < 0 ? p.narrow : p.wide) * (s < 0 ? 1 : Math.abs(1 - 2 * close));
      say(c, name, x, 320, { size: 27, weight: 600, halo: false, alpha: draw });
      faded(c, visible * (out + inward), () => {
        streams(c, t, s, watts, s === 1 ? open : 0, closeup);
        say(c, watts > 0 ? tr("散热", "Heat out") : tr("吸热", "Heat in"), x, 359,
          { size: 26, weight: 600, halo: false });
        say(c, (s < 0 ? "1" : ratio) + "×", x, 402,
          { size: 45, weight: 720, alpha: loss + gain, halo: false });
        if (s > 0) say(c, tr("算出来的", "Calculated"), x, 448,
          { size: 26, weight: 600, alpha: loss + gain, halo: false });
      });
      say(c, tr("净传热为零", "No net heat"), x, 370,
        { size: 26, weight: 650, halo: false, alpha: ease(t, p.zero, .45) * (1 - hotter) });
    }
    faded(c, ease(t, p.warning), () => thermometer(c, air, enter, hotter));
  });
}

// The direction at each edge and the moving strokes show the sign of
// the heat transfer. The number of streams distinguishes low and high flow.
function streams(c: Pen, t: number, s: number, watts: number, open: number, detail: number) {
  c.save(); c.translate(480, 0); c.scale(s, 1);
  const strength = Math.sqrt(Math.abs(watts) / heat(28, 1).watts);
  const amber = mix(C.energy, C.proton, watts < 0 ? .2 : .41), outline = mix(amber, C.ink, .65);
  for (const [i, edge] of [285, 265, 235].entries()) {
    const len = 55 + 78 * strength;
    c.save(); c.translate(edge - 18 * detail, 181 + 44 * i);
    if (watts < 0) { c.translate(len, 0); c.scale(-1, 1); }
    faded(c, i === 1 ? 1 : open, () => {
      const flow = new Path2D(`M0 0C${len * .27} -26 ${len * .61} 20 ${len - 3} -4`);
      const point = new Path2D(`M${len - 20} -13L${len} -5L${len - 7} 15`);
      const width = (watts < 0 ? 7 : 5) + strength * 5;
      for (const [ink, extra] of [[wash(C.paper, .95), 8], [outline, 4], [amber, 0]] as const) {
        line(c, flow, ink, width + extra);
        line(c, point, ink, width + extra);
      }
      c.setLineDash([10, 24]); c.lineDashOffset = -(t * 48 + i * 14);
      line(c, flow, C.paper, width * .41);
    });
    c.restore();
  }
  c.restore();
}

function thermometer(c: Pen, air: number, enter: number, hotter: number) {
  const options = { weight: 700, halo: false };
  for (const blood of [false, true]) {
    const x = blood ? 843 : 117;
    const degrees = blood ? body : air;
    say(c, blood ? tr("血液", "Blood") : tr("气温", "Air"), x, 63, { ...options, size: 26 });
    const reading = blood || hotter < .5 ? body : 44;
    faded(c, enter * (blood ? 1 : Math.abs(1 - 2 * hotter)), () => {
      say(c, reading + "°C", x, 110, { ...options, size: 40 });
    });
    c.save(); c.translate(blood ? 744 : 216, 38);
    const shape = "M-10 85V1A10 10 0 0 1 10 1V85A18 18 0 1 1 -10 85Z";
    fill(c, shape, C.paper); line(c, shape, C.ink, 2.4);
    dot(c, 0, 100, 13, C.selfish);
    line(c, `M0 99V${80 - 4.5 * (degrees - 28)}`, C.selfish, 10);
    for (let i = 0; i <= 16; i++) line(c, `M14 ${80 - 4.5 * i}h${i % 4 ? 5 : 10}`, C.ink, 1.5);
    c.restore();
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = moments(m), change = ease(t, p.hare, .86);
  if (change < 1) foxes(c, t, m);
  faded(c, change, () => rabbit(c, Math.min(t, p.still + .4), p));
}
