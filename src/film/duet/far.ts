// Two trips at the speed of light. Then the very same interval seen from
// the left-hand end of the line, and from underneath the singer's roof.
import { tr } from "../../i18n";
import { dot, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, camera, clamp, during, ease, faded, lerp, say, wash } from "../kit";
import { receiver } from "./birds-art";
import { bird, dial, note } from "./bird-art";
import { galaxy, ice, light, metronome, radius, singer, sky, star, stored, wallClock, years } from "./far-art";
import { eaves, ledge, memory, storm } from "./far-roof";

const { sin, PI } = Math;

function plan(m: Moments) {
  const d = (zh: string, en: string) => m("distance", zh, en);
  const b = (zh: string, en: string) => m("slowbeat", zh, en);
  const r = (zh: string, en: string) => m("roof", zh, en);
  return {
    galaxy: m("late", "穿过整个银河", "Across the whole"), start: m("distance"), two: d("两只会听的鸟", "two birds that listen"),
    apart: d("一万光年", "ten thousand light-years"), here: d("这一只", "This one"),
    call: d("唱一句", "sings a line"), go: d("光，要跑", "Light takes"),
    there: d("那一只", "That one"), reply: d("马上接上", "answers right away"),
    home: d("两万年", "twenty thousand years"), wait: d("谁等得了", "Who can wait"),
    slow: m("slowbeat"), period: b("两万年，才", "every twenty thousand years"),
    single: b("才打一拍", "One beat"), line: b("唱完一句", "Sing your line"),
    save: b("存好", "save your place"), stop: b("停下来", "and stop"),
    ice: b("就像冻土", "like that worm"), echo: b("等回音到了", "When the answer comes"),
    wake: b("再醒过来", "wake up"), resume: b("接着唱", "and go on singing"),
    clock: b("墙上的钟", "By the clock"), elapsed: b("走了两万年", "twenty thousand years have passed"), beat: b("只过了一拍", "a single beat"),
    roof: m("roof"), cover: r("屋顶", "the roof"), leak: r("漏雨", "It leaks"), rust: r("生锈", "it rusts"),
    crew: r("一群小东西", "a crew"), hole: r("坏一块", "fixing whatever"),
    fix: r("补一块", "breaks"), shifts: r("一代一代", "one generation"),
    recall: r("你记着", "You still remember"), parts: r("细胞里的零件", "the parts in your cells"),
    replace: r("换过", "have been replaced"), end: m("biosphere"),
  };
}
export type Plan = ReturnType<typeof plan>;

// Leave a tapered wake so a still shows which way the note is moving.
function pulse(c: Pen, x: number, y: number, angle: number, tail: number) {
  c.save(); c.translate(x, y); c.rotate(angle);
  const color = angle ? ice : light;
  for (let j = 0; j < 7; j++) line(c, `M0 0H${-tail * (1 - .14 * j)}`, wash(color, .21), 3 + j * 2);
  c.restore();
  dot(c, x, y, 22, wash(color, .18));
  dot(c, x, y, 16, C.ink);
  note(c, x - 1, y, 13, color);
}

const left = 155, small = 272, height = 293;
function across(c: Pen, t: number, p: Plan) {
  const pair = ease(t, p.two, .86);
  const zoom = ease(t, p.apart, Math.max(1.8, p.call - p.apart));
  const see = ease(zoom, .31, .57);
  const x = lerp(616.1, 480, zoom), y = lerp(319.2, height - 58, zoom);
  const a = -.24 * (1 - zoom), span = lerp(radius / 10, 195, zoom);
  faded(c, 1 - ease(zoom, .06, .9), () => {
    c.translate(x, y); c.rotate(a); c.scale(span * 10 / radius, span * 10 / radius);
    c.translate(-111, -119);
    galaxy(c, t - p.galaxy);
  });

  // The clock pauses on the far bank while the second bird sings.
  const there = p.there - .34, reply = Math.max(there + 1.5, p.reply + .27);
  const out = clamp((t - p.go) / (there - p.go));
  const back = clamp((t - reply) / (p.home - reply));
  const emit = during(t, p.call, p.go + .27, .29), answer = during(t, there, reply + .11, .36);
  const hear = during(t, p.home - .18, p.wait + .4, .38);
  const show = 1 - ease(t, p.slow, .82);
  faded(c, pair, () => {
    c.translate(x, y); c.rotate(a);
    faded(c, 1 - see, () => {
      for (const s of [-1, 1]) star(c, s * span, 0, 61 + 4 * sin(t * 2 + s));
    });
    const scale = span / 195;
    faded(c, see * show, () => {
      // The stars become the tips of the two bills. Keep them attached
      // throughout the change in scale.
      for (const s of [-1, 1]) {
        if (s < 0 && t >= p.slow) continue;
        c.save(); c.scale(-s * scale, scale);
        c.save(); c.translate(left - 480, 58); c.scale(small / 320, small / 320);
        receiver(c, s < 0 ? hear : answer);
        c.restore();
        bird(c, left - 480, 58, small, s < 0
          ? { t: t - p.stop, antenna: false, sing: emit, listen: hear }
          : { t: t - p.start, antenna: false, sing: answer, listen: answer });
        // Mirror the receiver but leave the notation the right way round.
        faded(c, ease(t, s > 0 ? there : p.home, .32), () => {
          c.translate(left - 480, 58);
          c.scale(-s * small / 320, small / 320);
          c.translate(-s * dial.x, dial.y);
          stored(c, s > 0 ? light : ice);
        });
        c.restore();
      }
      line(c, `M${-span} -72v-18M${-span} -81h${2 * span}M${span} -72v-18`, ice, 2);
      line(c, `M${-span} 0H${span}`, wash(ice, .32), 1.8);
      line(c, `M${-span} 0h${2 * span * out}`, light, 2.6);
      line(c, `M${span} 0h${-2 * span * back}`, ice, 3.2);
      for (const s of [-1,1]) {
        const lit = s < 0 ? during(t, p.here, p.go + .31) + hear : answer;
        const received = s < 0 && t >= p.home;
        dot(c, s * span, 0, 5.3, received ? ice : light);
        faded(c, lit, () => star(c, s * span, 0, 65, received));
      }
      const moving = t < there ? out : back;
      if (moving > 0 && moving < 1) {
        const sign = t < there ? 1 : -1;
        pulse(c, sign * span * (2 * moving - 1), 0, sign < 0 ? PI : 0, Math.min(99, 2 * span * moving));
      }
    });
  });
  say(c, tr("10,000 光年", "10,000 light-years"), x, y - 125,
    { color: C.water, halo: false, size: 34, weight: 610, alpha: see * show });
  say(c, years((out + back) / 2), 480, 396, {
    size: 53, weight: 710, color: light, halo: false, alpha: ease(t, p.go) * show,
  });
}

// The pitch in the dial is the last note of the outgoing line and the
// first of the continuation. The final note settles back into the dial.
function song(c: Pen, t: number, start: number, stop: number, save?: number) {
  const duration = stop - start;
  for (const [i, pitch] of [0, 1, 0].entries()) {
    const at = start + .36 * duration * i;
    const k = clamp((t - at) / (duration + .4));
    const store = i === 2 && save !== undefined;
    const to = store ? save : stop + .48;
    const turn = store ? ease(t, stop, to - stop) : 0;
    const x = lerp(156 + k * 72, dial.x - 3, turn);
    const y = lerp(-62 - 44 * sin(1.51 * k) - 8 * pitch, dial.y, turn) + 32 * sin(PI * turn);
    faded(c, during(t, at, to, .22), () => note(c, x, y, 7.5, light));
  }
}

// In the observatory, elapsed time and the metronome share one clock.
function observatory(c: Pen, t: number, p: Plan, time: number, room: number) {
  const approach = ease(t, p.slow, Math.min(1.51, p.line - p.slow - .58));
  const start = during(t, p.line, p.save + .12, .24);
  const again = during(t, p.resume, p.clock + .8, .32);
  const sleep = during(t, p.stop, p.wake + .66, .66) + ease(t, p.roof, .84);
  const thaw = ease(t, p.wake, Math.min(.86, p.resume - p.wake));
  const cold = ease(t, p.ice, .57) * (1 - thaw) + ease(t, p.roof + .41, .98);
  const compare = ease(t, p.clock, .73) * (1 - ease(t, p.roof, .74));
  const saved = ease(t, p.save + .18, .4);
  const size = lerp(lerp(small, 499, approach), 235, room);
  const x = lerp(lerp(left, 289, approach), 341, room);
  const base = lerp(lerp(height + small * 111 / 320, 450, approach), 467, room);
  const y = base - size * 111 / 320;
  const sing = (start + again) * (.78 + .22 * sin(13 * t));
  faded(c, approach, () => {
    ledge(c, base);
    faded(c, 1 - ease(t, p.roof, 1), () => {
      const period = ease(t, p.period, .5);
      const beat = during(t, p.single, p.save - .16, .42) + ease(t, p.beat, .51);
      c.translate(-55 * compare, 0);
      metronome(c, time, period * (1 - compare), beat);
    });
  });
  faded(c, compare, () => wallClock(c, t - p.clock, ease(t, p.elapsed, .42)));
  faded(c, 1 - compare, () => {
    c.translate(x, y); c.scale(size / 320, size / 320);
    const local = Math.min(t - p.stop, 0) + Math.max(0, Math.min(t, p.roof) - p.wake);
    singer(c, local, sing, Math.max(1 - approach, saved), sleep, cold, approach, thaw * (1 - room));
    song(c, t, p.line, p.save, p.stop + .11);
    song(c, t, p.resume, p.clock + .29);
  });

  faded(c, during(t, p.echo, p.wake + .48, .24), () => {
    const k = clamp((t - p.echo) / (p.wake - p.echo));
    const u = x - 41 * size / 320, v = y - 128 * size / 320;
    const a = lerp(925, u, k), b = lerp(96, v, k) - 6 * sin(PI * k);
    c.save(); c.translate(a, b); c.scale(1.73, 1.73);
    pulse(c, 0, 0, PI - .02, Math.min(100, (954 - a) / 1.73));
    c.restore();
    faded(c, ease(k, .93, .07), () => star(c, u, v, 126, true));
  });
  if (room) eaves(c, t, p);
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const returnHome = ease(t, p.recall, .88);
  if (returnHome < 1) {
    const room = ease(t, p.roof, 2.18);
    const time = clamp((t - p.stop) / (p.wake - p.stop));
    if (room < 1) sky(c, t - p.start, time, during(t, p.stop, p.wake + .42, .68));
    if (t < p.slow + .82) across(c, t, p);
    if (t >= p.slow) {
      const push = ease(t, p.crew, 2.46);
      camera(c, 480 + 29 * push, 270 - 13 * push, 1 + .09 * push, () => {
        faded(c, room, () => storm(c, t, p));
        observatory(c, t, p, time, room);
      });
    }
  }
  say(c, tr("举个例子", "An example"), 52, 42,
    { size: 23, weight: 620, align: "left", halo: false, color: ice, alpha: during(t, p.apart, p.roof) });
  faded(c, returnHome, () => memory(c, t, p));
}
