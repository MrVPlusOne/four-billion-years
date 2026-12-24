import { tr } from "../../i18n";
import { bloom, line, plate, type Pen } from "../../sims/illustration";
import { css } from "../../sims/lib";
import { concentrationSeries, outcome, type Race } from "../../sims/red-cell-race-model";
import { capillary, redBloodCell } from "../cells";
import type { Moments } from "../film";
import { C, cached, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { glide } from "./sickle-art";

const slow = concentrationSeries(false, true), dilute = concentrationSeries(true, true);
const red = css("--cell"), rim = mix(C.selfish, C.ink, .57);
const chosen = 26;

/** One of the 48 cells, with and without dilution. */
export function preview(c: Pen, t: number, m: Moments) {
  const less = m("dilute", "而稀一点", "And carrying sticky hemoglobin");
  const danger = m("dilute", "就危险得多", "is a lot more dangerous");
  const safe = m("dilute", "就安全得多", "is a lot safer");
  const slowAt = m("dilute", "慢一点", "going a little slower");
  const duration = Math.min(danger + 1 - slowAt, safe + .53 - less);
  c.drawImage(ground(), 0, 0, 960, 540);
  const pair = glide(t, less, Math.min(less + 1.23, safe));
  const row = (y: number, cell: Race, phase: number, text: string) => {
    const progress = Math.min(phase, cell.stop);
    const x = 302 + 443 * progress;
    const neck = (px: number) => 1 - glide(Math.abs(px - 543), 48, 218);
    const stiff = cell.stop === 1 ? 0 : glide(phase, cell.stop, cell.stop + .21);
    capillary(c, u => [1130 * u - 85, y], u => 174 - 89 * neck(1130 * u - 85), { t });
    redBloodCell(c, x, y + 21 * stiff, 165, { t, squeeze: 1 - glide(Math.abs(x - 543), 70, 238), sickle: stiff, angle: -.24 * stiff });
    say(c, text, 124, y, { size: 25, weight: 650, alpha: ease(t, slowAt) });
  };
  const top = lerp(270, 145, pair);
  row(top, slow[chosen], glide(t, slowAt, slowAt + duration), tr("慢一点", "Slower"));
  faded(c, pair, () => row(406, dilute[chosen], glide(t, safe + .53 - duration, safe + .53), tr("稀一点", "More dilute")));
}

// At this scale, let the passage recede into two light washes. A disc
// lies well to the right of its track only after clearing the neck.
const lane = () => cached("lane", () => plate(108, 52, p => {
  for (const side of [-1, 1]) {
    p.save();
    p.translate(0, 26);
    p.scale(1, side);
    bloom(p, 51, 22, 37, 4, red, .21, 73);
    line(p, "M5 23C31 23 28 17 51 17S77 23 101 23", wash(rim, .25), 1.1);
    p.restore();
  }
}));

function place(i: number) {
  return [79 + 111 * (i % 6), 65 + 55 * Math.floor(i / 6)];
}

function little(c: Pen, cell: Race, progress: number, reset: number) {
  const u = Math.min(progress, cell.stop) * (1 - reset);
  const bend = cell.stop === 1 ? 0 : ease(progress, cell.stop, .14) * (1 - reset);
  const fold = 1 - glide(Math.abs(u - .5), .03, .45);
  redBloodCell(c, 59 * (u - .5), 1.7 * bend, 42 - 4 * bend, {
    angle: -.21 * (1 - fold) * (1 - bend) - .17 * bend, squeeze: fold * .72, sickle: bend,
  });
}

/** Stagger the starts, keeping every cell's transit and the entire launch
 * order identical on both runs. The tally advances only at actual exits. */
export function experiment(c: Pen, t: number, m: Moments, treat: number) {
  const d = (zh: string, en: string) => m("dilute", zh, en);
  const cells = d("四十八颗红细胞", "Forty-eight red cells");
  const twice = d("多花一倍", "twice as long");
  const sixteen = d("十六颗", "sixteen");
  const same = Math.max(d("还是这么慢", "Keep them just as slow"), sixteen + 2.15);
  const less = d("冲稀百分之八", "by eight percent");
  const forty = d("四十颗", "forty of them");
  const again = t >= same + .86;
  const group = again ? dilute : slow;
  const countAt = again ? forty : sixteen;
  const travel = clamp(Math.min(sixteen - twice, forty - less + .14), 1, 1.63);
  const elapsed = t - countAt + travel;
  const reset = again ? 0 : glide(t, same, same + .86);
  // Clear the numerator before the denominator moves back to centre.
  const tally = ease(t, countAt - .06, .26) * (again ? 1 : 1 - ease(t, same, .35));
  const shift = ease(t, countAt - .51, .45) * (again ? 1 : 1 - ease(t, same + .36, .5));
  const focus = glide(t, treat - .16, treat + .87);
  let count = 0;
  c.drawImage(ground(), 0, 0, 960, 540);
  for (let i = 0; i < group.length; i++) {
    const [x, y] = place(i);
    // Each column starts in a wave. Delay and transit share one time scale.
    const start = (i % 6 + .41 * Math.floor(i / 6)) * .082;
    const progress = Math.max(0, (elapsed - start) / travel);
    if (outcome(group[i], progress) === 1) count++;
    c.drawImage(lane(), x - 54, y - 26, 108, 52);
    if (i === chosen && focus > 0) continue;
    faded(c, glide(t, cells - .57 + start, cells + .24 + start), () => {
      c.translate(x, y);
      little(c, group[i], progress, reset);
    });
  }
  // Follow a survivor from the middle of the grid up to the lens.
  if (focus > 0) {
    const [x, y] = place(chosen);
    redBloodCell(c, lerp(x + 29.5, 480, focus), lerp(y, 270, focus), 42 * (448 / 42) ** focus, {
      angle: lerp(-.21, -.082, focus),
    });
  }
  const label = (text: string, y: number, at: number) =>
    say(c, text, 798, y, { size: 26, weight: 630, halo: false, alpha: ease(t, at) });
  label(tr("用时翻倍", "Twice as long"), 131, twice);
  label(tr("稀 8%", "8% more dilute"), 177, less);
  say(c, tr("先过去", "Through first"), 798, 258, { size: 26, weight: 640, halo: false, alpha: tally });
  faded(c, ease(t, cells), () => {
    say(c, String(count), 793, 328, { size: 72, align: "right", weight: 710, color: rim, halo: false, alpha: tally });
    say(c, "/", 809, 328, { size: 43, weight: 520, halo: false, alpha: tally });
    say(c, String(group.length), 795 + 56 * shift, 328, { size: 49, weight: 600, halo: false });
  });
}
