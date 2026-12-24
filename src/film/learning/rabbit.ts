// Follow one small molecule from the chemist's shelf to the test for a fit.
import { tr } from "../../i18n";
import { bloom, fill, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, camera, clamp, ease, faded, lerp, mix, say, wash } from "../kit";
import { protein } from "../molecules";
import { lineage } from "./rabbit-art";
import { hapten, sample } from "./rabbit-blood";
import { laboratory } from "./rabbit-lab";
import { workshop } from "./rabbit-lock";

function timing(m: Moments) {
  const r = (zh: string, en: string) => m("rabbit", zh, en);
  return {
    doctor: r("是一位医生", "a doctor"),
    shelf: r("又从化学家", "went through the bottles"),
    select: r("挑了一些", "looking for certain"),
    ring: r("人造的小分子", "small molecules"),
    made: r("世界上", "They were man-made"),
    rabbit: r("这只兔子", "This rabbit"),
    family: r("它的祖祖辈辈", "and neither"),
    attach: r("他把这种小分子", "He attached"),
    carrier: r("接到一种", "to a protein"),
    name: r("蛋白质上", "a protein"),
    enter: r("打进兔子", "injected it"),
    weeks: r("然后等上", "and waited"),
    sample: m("newkey"),
    key: m("lock", "抗体像一把钥匙", "An antibody is like a key"),
  };
}
type Times = ReturnType<typeof timing>;

// Only a glass barrel and a moving plunger are visible above the fur.
function injection(c: Pen, x: number, approach: number, k: number) {
  c.save();
  c.translate(x, 187 - 52 * (1 - approach));
  c.rotate(-.93);
  line(c, "M0 -55V0", C.inkSoft, 2.4);
  line(c, "M0 -77V-53", C.inkSoft, 14);
  const barrel = "M-17 -183H17V-78L9 -70H-9L-17 -78Z";
  fill(c, barrel, C.water);
  line(c, barrel, C.inkSoft, 2.1);
  const piston = -168 + 85 * k;
  fill(c, `M-14 ${piston}H14V-79H-14Z`, mix(C.machine, C.paper, .29));
  faded(c, 1 - ease(k, 0, .6), () => hapten(c, -1, -121 + 42 * k, 14));
  for (let i = 0; i < 9; i++) line(c, `M16 ${-84 - 11 * i}h${i % 2 ? -6 : -10}`, C.inkSoft, 1.6);
  line(c, "M-27 -183H27", C.inkSoft, 6);
  line(c, `M0 ${piston - 123}V${piston}m-12 0h24m-28 -123h32`, C.inkSoft, 7);
  c.restore();
}

function specimen(c: Pen, t: number, w: Times) {
  const cork = ease(t, w.select, Math.max(.55, w.ring - w.select));
  const arrival = ease(t, w.rabbit, .94), family = ease(t, w.family, 1.44);
  const clear = ease(t, w.attach, 1.24), familyDepth = family * (1 - clear);
  const weeks = clamp((t - w.weeks) / (w.sample - w.weeks));
  const push = 1 - ease(t, w.doctor, w.shelf - w.doctor + 1.2);
  camera(c, 480 + 47 * push, 270 - 12 * push, 1 + .115 * push, () =>
    laboratory(c, t, ease(t, w.doctor), ease(t, w.ring - .46, .76), cork, arrival, weeks));
  faded(c, familyDepth, () => bloom(c, 205, 232, 392, 274, C.paper, .67, 66));

  const rabbitX = 300 + familyDepth * 145;
  const jab = ease(t, w.enter + .6, .56);
  faded(c, ease(t, w.enter, .48) * (1 - ease(t, w.weeks - .49, .5)), () =>
    injection(c, rabbitX - 71, ease(t, w.enter, .58), jab));
  faded(c, arrival, () => {
    bloom(c, rabbitX, 449, 200, 25, C.ink, .23, 21);
    lineage(c, rabbitX, 469, 428 - 75 * familyDepth, t, familyDepth);
  });

  const rise = ease(t, w.ring, 1.57);
  const attach = ease(t, w.attach, Math.min(1.4, w.carrier - w.attach + .36));
  const joined = ease(t, w.carrier, .66);
  // "To a protein, injected it" can be almost one breath in English.
  // The enlarged view stays beside the syringe long enough to see the bond.
  const sent = ease(t, Math.max(w.weeks - .42, w.name + 1.63), .55);
  faded(c, ease(t, w.ring, .49) * (1 - sent), () => {
    const x = lerp(316, 631, rise) + arrival * 99 - 19 * attach;
    const y = lerp(224, 188, rise) - 6 * attach - 66 * Math.sin(Math.PI * rise) + 4 * Math.sin(t);
    bloom(c, x, y + 95 * attach, 172, 220, C.paper, .54 * rise, 8);
    c.save();
    c.translate(x, y);
    faded(c, ease(attach, .57, .43), () => {
      line(c, "M0 68V116", wash(C.ink, ease(joined, .52, .48)), 5.8);
      protein(c, 0, -32 * (1 - joined), 216, { t });
    });
    c.rotate(-.11 * Math.sin(t * .87) * (1 - attach));
    hapten(c, 0, 187 * attach, lerp(lerp(7, 94, rise), 54, attach));
    c.restore();
    say(c, tr("人造的小分子", "Synthetic molecule"), x, 432, {
      size: 28, weight: 650, alpha: ease(t, w.made) * (1 - arrival),
    });
    say(c, tr("蛋白质", "Protein"), 711, 57, {
      size: 36, weight: 760, alpha: ease(t, w.name, .24),
    });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const w = timing(m), blood = ease(t, w.sample, .78), metaphor = ease(t, w.key, .79);
  if (blood < 1) specimen(c, t, w);
  if (metaphor < 1) faded(c, blood, () => sample(c, t, m));
  faded(c, metaphor, () => workshop(c, t, m));
}
