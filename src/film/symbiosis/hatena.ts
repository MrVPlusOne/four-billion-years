// One guest, two daughters. Follow the daughter without a guest until she
// finds one of her own, then see the same unequal inheritance once more.
import { tr } from "../../i18n";
import { line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, clamp, during, ease, faded, lerp, mix, say, through, wash } from "../kit";
import { division, meal, swimmer } from "./hatena-art";
import { shallows, shoreline } from "./hatena-shore";

const { sin, cos, PI } = Math;

function moments(m: Moments) {
  const at = (zh: string, en: string) => m("hatena", zh, en);
  return {
    start: m("hatena"),
    year: at("二〇〇五年", "In two thousand and five"),
    japan: at("日本的海滩上", "on a beach in Japan"),
    sand: at("沙子里", "people found"),
    small: at("小东西", "a tiny creature"),
    inside: at("它身体里", "It has a green"),
    alga: at("绿色的藻", "green alga"),
    light: at("替它晒太阳", "catching sunlight"),
    divide: at("可它一分为二", "But when the creature"),
    only: at("绿的只有一个", "there's only one"),
    part: at("只能跟着一边走", "and it can go"),
    green: at("是绿的", "is green"),
    clear: at("是透明的", "is clear"),
    empty: at("空着的那个", "And the empty one"),
    mouth: at("长出一张嘴", "grows a mouth"),
    hunt: at("出去找", "goes out hunting"),
    take: at("再吞一个", "and swallows"),
    found: at("发现它的人", "The people who found"),
    name: at("哈特纳", "Hatena"),
    puzzle: at("奇怪的意思", "what you say"),
    end: m.end("hatena"),
    next: m("recap"),
  };
}
type Times = ReturnType<typeof moments>;

function place(c: Pen, x: number, y: number, scale: number, angle: number, paint: () => void) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  paint();
  c.restore();
}

// The sunlight passes across the alga just before it is carried to one side.
function sunlight(c: Pen, t: number, w: Times) {
  const light = during(t, w.light, w.divide + .55, .54);
  faded(c, light, () => {
    for (const [x, width, length] of [[510, 57, 327], [479, 13, 259], [589, 24, 359]]) {
      const a = x + 21 * sin((t - w.light) * 1.63), h = length * ease(t, w.light, .63);
      const ray = c.createLinearGradient(0, 0, 0, h);
      ray.addColorStop(0, wash(C.energy, .52));
      ray.addColorStop(.53, wash(mix(C.energy, C.paper, .64), .59));
      ray.addColorStop(1, wash(C.energy, 0));
      c.fillStyle = ray;
      c.fill(new Path2D(`M${a} 0h${width}l${-h * .45} ${h}h${-1.82 * width}Z`));
    }
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const w = moments(m), time = t - w.start;
  const dive = ease(t, w.sand - .57, 1.84);
  const water = ease(t, w.small - .58, .87);
  const zoom = ease(t, w.small - .31, w.inside - w.small + .91);
  const follow = ease(t, w.empty, w.hunt - w.empty + .18);
  if (water > 0) shallows(c, time, zoom, follow);
  faded(c, 1 - water, () => shoreline(c, time, dive));
  const away = 1 - ease(t, w.sand + .18, .5);
  say(c, "2005", 777, 78, { size: 43, weight: 650, alpha: ease(t, w.year, .4) * away });
  say(c, tr("日本", "Japan"), 777, 120, { size: 27, weight: 600, alpha: ease(t, w.japan, .4) * away });
  if (!water) return;

  const closed = w.part + .1;
  const split = through(t, [w.divide, 0], [w.only, .53], [closed, 1]);
  const adult = 1.12, daughter = .88;
  const size = lerp(.21, adult, zoom) - (adult - daughter) * split;
  const x = 480 + 8 * sin(.92 * time), y = 274 + 6 * sin(1.4 * time);
  const angle = (.32 * (1 - zoom) + .06 * cos(.84 * time)) * (1 - split);

  if (t < closed) {
    faded(c, water, () => place(c, x, y, size, angle, () => division(c, time, split, -1)));
    faded(c, during(t, w.alga, w.divide + .05), () => {
      line(c, "M392 325L264 349H244", C.paper, 5);
      line(c, "M392 325L264 349H244", C.ink, 1.6);
      say(c, tr("绿藻", "Green alga"), 233, 348, { size: 26, align: "right", weight: 600 });
    });
    sunlight(c, t, w);
    return;
  }

  const apart = ease(t, closed, 1.57);
  const gap = daughter * 126 + 77 * apart;
  const bob = 9 * cos(time * 1.44) * apart;
  const lean = (.21 + .062 * sin(time * 1.4)) * apart;
  if (follow < 1) {
    place(c, x - gap - 481 * follow, y - bob - 33 * follow, daughter, -lean, () => swimmer(c, time, true, -1));
    const dim = 1 - ease(t, w.empty - .27, .45);
    say(c, tr("绿色", "Green"), 290, 460, {
      size: 26, weight: 600, alpha: ease(t, w.green, .4) * dim, color: mix(C.ok, C.ink, .32),
    });
    say(c, tr("透明", "Clear"), 670, 460, { size: 26, weight: 600, alpha: ease(t, w.clear, .4) * dim });
  }
  hunt(c, t, time + 1.8, w, follow, x + gap, y + bob, lean);
}

// Turn with the empty daughter. Once she has turned, her mouth and the
// swimming alga share a single axis all the way through the swallow.
function hunt(c: Pen, t: number, time: number, w: Times, follow: number, x: number, y: number, lean: number) {
  // Leave time to see the alga grow after the mouth has shut, and hold
  // the green swimmer for a beat before the next division.
  const grown = 3.24;
  const pace = Math.min(1, (w.next - w.take - 2.55) / (grown + 1.57 + .8));
  const elapsed = (t - w.take) / pace;
  const gulp = .5 - .5 * cos(PI * clamp(elapsed / 1.29));
  const grow = .5 - .5 * cos(PI * clamp((elapsed - 1.29) / (grown - 1.29)));
  const upright = ease(elapsed, .85, 1.36);
  const aim = ease(t, w.hunt - .07, w.take - w.hunt + .27);
  const open = ease(t, w.mouth, .67) * (1 - ease(elapsed, .98, .48));
  const shift = ease(t, w.mouth, .66) * (1 - grow);
  const ax = lerp(x, 327, follow) + 119 * aim + 34 * gulp;
  const ay = lerp(y, 307, follow) - 43 * aim + 12 * sin(PI * aim);
  const angle = lerp(lean, 1.22, follow) + (PI / 2 - 1.22) * aim + .045 * sin(2 * PI * aim);
  const scale = .88 + .12 * follow;

  if (grow < 1) {
    const turn = angle * (1 - upright);
    place(c, ax, ay, scale, turn, () => swimmer(c, time, false, 1, { open, shift, gulp }));
    // Swim in from the edge of the water, lining up with the mouth at the gulp.
    const approach = clamp((t - w.mouth - .28) / (w.take - w.mouth - .28));
    const distance = 180 * (1 + cos(PI * approach));
    if (approach > 0) place(c, ax + distance, ay + 112 * (1 - aim), scale, turn, () => {
      c.scale(-1, 1);
      meal(c, time, aim, gulp, grow);
    });
    return;
  }

  // A second generation brings the two forms back side by side, without
  // taking away the alga we have just watched her acquire.
  const full = w.take + grown * pace, latest = w.next - 1.45 - .8 * pace;
  const again = clamp(w.name, full + 1.1, latest - 1.57 * pace);
  const pinch = clamp(w.puzzle + .13, again + 1.57 * pace, latest);
  const split = ease(t, again, pinch - again);
  const apart = ease(t, pinch, .8 * pace);
  const cy = 264 - 18 * ease(t, Math.max(full, w.found + .67), 1.45);
  if (split < 1) {
    place(c, 480, cy, 1 - .15 * split, 0, () => division(c, time, split, 1));
  } else {
    const gap = .85 * 126 + 71 * apart;
    const tilt = (.15 + .055 * sin(time * 1.53)) * apart;
    const bob = 8 * sin(time * 1.4) * apart;
    place(c, 480 + gap, cy + bob, .85, tilt, () => swimmer(c, time, true, 1));
    place(c, 480 - gap, cy - bob, .85, -tilt, () => swimmer(c, time + 1.8, false, -1));
  }
  say(c, tr("哈特纳", "Hatena"), 480, 447, { size: 40, weight: 650, alpha: during(t, w.name, w.end + .47) });
}
