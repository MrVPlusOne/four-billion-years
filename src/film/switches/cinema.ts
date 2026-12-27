// The idea that something sits on the DNA came to him in a cinema.
import type { Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { clamp, ease, faded, lerp } from "../kit";
import { dna, roadblock } from "../molecules";
import { light, pose, view } from "../painted";
import { cinema, idea, waking } from "./plates";

export function paint(c: Pen, t: number, m: Moments) {
  const start = m("cinema", "一九五八年", "In the summer"), shut = m("cinema", "他闭着眼睛", "He sat there"), now = m("cinema", "忽然想到", "suddenly it came");
  const thing = m("cinema", "原来是有东西", "Something is sitting"), block = m("cinema", "堵在", "in the way");
  const near = ease(t, start + .8, Math.max(1, shut - start)), back = ease(t, thing - .4, 1.5);
  const zoom = lerp(lerp(1.03, 1.7, near), 1.16, back);
  view(c, lerp(lerp(490, 330, near), 520, back), lerp(lerp(290, 232, near), 240, back), zoom, () => {
    pose(c, cinema, idea, waking, 5, 1, 420, 320, ease(t, now - .05, .45));
    // The projector's light flickers a little, as it does.
    light(c, 720, 150, 260, .1 + .05 * Math.sin(9 * t) * Math.sin(2.3 * t), "#fff3cf");
    // What he sees is not on the screen: it stands in the beam.
    faded(c, ease(t, thing, .8), () => {
      dna(c, u => [560 + 390 * u, 146 + 9 * Math.sin(5 * u)], { seq: "ATCTGACTACGTTACCTTAGCTATCC", twist: 1, t: .2 * t });
      const down = clamp((t - block + .5) / .7);
      faded(c, clamp(3 * down), () => roadblock(c, 742, 152 - 90 * (1 - down) ** 2, 128, { t }));
    });
  });
}
