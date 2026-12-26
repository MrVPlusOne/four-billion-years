// The same tube on a bench, then on a rock beside a horned dinosaur (Albertaceratops lived
// about 78 million years ago), then in the same place today.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { cork } from "../replicators/spiegelman-art";
import { full, lake, light, museum, view } from "./plates";
import { molecule } from "./pocket-reaction";

const amber = mix(C.proton, C.energy, .56);
function bench(c: Pen) {
  c.drawImage(cached("bench", () => plate(W, 148, p => {
    const edge = new Path2D("M0 0H960V149H0Z");
    fill(p, edge, mix(amber, C.paper, .72));
    bloom(p, 51, 89, 446, 48, C.paper, .71, 1);
    bloom(p, 834, 65, 406, 59, amber, .33, 5);
    const rng = brushRandom(184);
    for (let i = 0; i < 110; i++) {
      const x = rng() * W, y = rng() * 146;
      line(p, `M${x} ${y}q${rng() * 75} 4 ${rng() * 194} 1`, wash(C.ink, .14), .84);
    }
    line(p, "M0 1H960M0 107H960M0 111H960", wash(C.ink, .4), 2);
    grain(p, edge, .44);
  })), 0, 392, W, 148);
}

function tube(c: Pen, t: number) {
  const body = new Path2D("M-82 0V328Q-82 352 0 352T82 328V0");
  fill(c, body, wash(C.water, .81));
  c.drawImage(cached("solution", () => plate(164, 350, p => {
    p.translate(82, 0);
    const liquid = new Path2D("M-77 67V326Q-77 344 0 344T77 326V67Z");
    fill(p, liquid, mix(C.water, C.membrane, .18));
    p.clip(liquid);
    bloom(p, 35, 288, 87, 148, C.membrane, .18, 115);
    grain(p, liquid, .28);
  })), -82, 0, 164, 350);
  const top = new Path2D();
  top.ellipse(0, 65, 77, 9, 0, 0, 7);
  fill(c, top, mix(C.membrane, C.paper, .88));
  line(c, top, C.membrane, 1.35);
  for (let i = 0; i < 8; i++) {
    const u = t * 1.32 + i * 4, x = (i % 2 ? 37 : -32) + 2 * Math.sin(u);
    const y = 105 + 61 * Math.floor(i / 2) + 6 * Math.sin(u * .82);
    molecule(c, x, y, .51, .43 * Math.cos(u), 0, 0);
  }
  line(c, body, mix(C.ink, C.membrane, .19), 3);
  line(c, "M-77 21V326Q-77 345 2 345M71 13V320", wash(C.membrane, .48), 1);
  line(c, "M-71 21V303", wash(C.card, .78), 6);
  const cuts = new Path2D();
  for (let y = 9; y < 337; y += 4) {
    cuts.moveTo(71 + Math.sin(.06 * y) * 4, y);
    cuts.lineTo(82, y - 6);
  }
  hatch(c, body, cuts, wash(C.ink, .38));
  c.save();
  c.scale(1.87, 1);
  cork(c);
  c.restore();
  const lip = new Path2D();
  lip.ellipse(0, 1, 88, 12, 0, 0, 7);
  fill(c, lip, wash(C.water, .55));
  line(c, lip, C.inkSoft, 2.6);
}

/** Where the tube stands in the two painted plates. */
const spot = [170, 368] as const;

export function deepTime(c: Pen, t: number, m: Moments) {
  const d = (zh: string, en: string) => m("dinosaur", zh, en);
  const arrive = m("teatime", "有人拿", "Researchers worked it out"), start = m("dinosaur");
  const old = d("一九九五年", "In nineteen ninety-five"), wait = d("七千八百万年", "seventy-eight million years");
  const animal = d("恐龙还在", "a dinosaur"), now = d("到今天", "only about half"), half = d("刚刚掉完一半", "half would be done");
  const later = d("后来重新测", "Later measurements"), shorter = d("六百多万年", "more than six million years");
  const back = ease(t, start - .15, .7), away = ease(t, wait - .5, 1.3);
  const year = tr("7800 万年", "78 million years");
  if (away < 1) {
    c.drawImage(ground(), 0, 0, W, H);
    bench(c);
    c.save();
    c.translate(480 - 176 * back, 121 - 21 * (1 - ease(t, arrive, .98)));
    c.scale(1, .945);
    tube(c, t);
    c.restore();
    say(c, tr("没有酶", "Without the enzyme"), 480, 47, { alpha: during(t, arrive + .9, start + .46, .52), size: 26, weight: 650 });
    say(c, "1995", 612, 158, { size: 31, weight: 650, alpha: ease(t, old, .46) });
  }
  if (away <= 0) return;
  // The same tube on a rock by the water, and only then what stands in that water. Then the same place today.
  const wide = ease(t, animal - .5, 2.6), today = ease(t, now - .5, 1.3), near = ease(t, now + .4, 7), compare = ease(t, later, .9);
  const zoom = lerp(lerp(3.1, 1.02, wide), 1.22, near);
  faded(c, away, () => {
    view(c, lerp(lerp(spot[0] + 57, 480, wide), 420, near), lerp(lerp(spot[1] - 14, 270, wide), 292, near), zoom, () => {
      full(c, lake);
      // It drinks.
      for (let i = 0; i < 3; i++) {
        const u = (t / 2.7 + i / 3) % 1, ripple = new Path2D();
        ripple.ellipse(549, 374, 10 + 62 * u, 3 + 11 * u, 0, 0, 7);
        line(c, ripple, wash("#4f8593", .5 * (1 - u) * Math.min(1, 6 * u)), 1.1);
      }
      light(c, ...spot, 60 + 3 * Math.sin(1.7 * t), .3, "#ffe08a");
      faded(c, today, () => {
        full(c, museum);
        light(c, ...spot, 40 + 2 * Math.sin(1.7 * t), .16, "#ffe08a");
      });
    });
    say(c, year, 640, 236, { size: 60, weight: 700, alpha: ease(t, wait) * (1 - ease(t, animal - .5, .7)) });
    say(c, tr("剩下一半", "Half of it left"), 318, 372, { size: 30, weight: 650, alpha: ease(t, half, .4) * (1 - compare) });
    // The first estimate was too long. What is left of it still goes back before there were people.
    say(c, tr("重新测量：约 650 万年", "Measured again: 6.5 million years"), 480, 478, { size: 34, weight: 650, alpha: ease(t, shorter - .3, .6) });
  });
}
