// Rise with the oxygen across the waterline. The breathing profile is
// the same one we saw from inside in the film about the membrane battery.
import { lang, tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { NOSE, outline } from "../battery/scale-body";
import { C, W, cached, clamp, ease, faded, lerp, mix, say, wash } from "../kit";
import { oxygen } from "../membrane";

const { sin, cos } = Math;
const gold = mix(C.energy, C.paper, .35);
const dark = mix(C.membrane, C.ink, .81);
const noseX = 802, noseY = -209;

// A low ridge of dune grass in front of the observer.
function dune() {
  return cached("dune", () => plate(325, 171, c => {
    const rand = brushRandom(735);
    const bank = new Path2D("M0 170L35 154L61 137L75 118Q97 121 133 99Q148 91 188 91L228 77L265 84L309 51L325 52V171Z");
    fill(c, bank, dark);
    c.save();
    c.clip(bank);
    for (let i = 0; i < 28; i++) {
      bloom(c, rand() * 325, 85 + rand() * 74, 22 + rand() * 49, 20, i % 3 ? C.ok : C.energy, .12, 24 + i);
    }
    grain(c, bank, .67);
    c.restore();
    for (let i = 0; i < 208; i++) {
      const x = rand() * 290 + 42, y = 164 - x * .34 + sin(x * .039) * 7 + rand() * 19;
      const h = 5 + 32 * rand() ** 3;
      line(c, `M${x} ${y}q-2 ${-h * .4} ${h * .41} ${-h}`, i % 4 ? dark : mix(C.ink, C.energy, .22), 1 + rand());
    }
  }));
}

export function horizon(c: Pen, top: number, rise: number, inhale: number) {
  faded(c, ease(rise, .21, .56), () => {
    c.save();
    c.translate(noseX, top + noseY);
    c.scale(-.39, .39);
    c.translate(-NOSE.x, -NOSE.y);
    const shape = outline(inhale);
    fill(c, shape, dark);
    // The wind lifts the back of the coat above the bank.
    const hem = 306 - 18 * inhale;
    fill(c, `M469 192L389 177L396 214Q333 220 341 307Q344 376 ${hem} 446L310 536H523Q517 400 522 322Q530 244 470 211Z`, dark);
    fill(c, "M501 73Q515 50 473 31C420 7 363 39 376 114Q371 155 399 177L436 166Z", dark);
    dot(c, 379, 81, 27, dark);
    line(c, "M403 216Q372 219 369 274T381 383", wash(C.machine, .46), 3.4);
    line(c, "M501 72Q510 56 481 38", wash(gold, .57), 3);
    line(c, "M397 193Q451 212 464 207", wash(gold, .43), 2.4);
    c.restore();
    c.drawImage(dune(), 635, top - 142, 325, 171);
  });
}

function mote(c: Pen, x: number, y: number, r: number, a: number, alpha: number) {
  if (alpha < .01) return;
  for (const side of [-1, 1]) {
    const u = x + side * .84 * r * cos(a), v = y + side * .84 * r * sin(a);
    dot(c, u, v, r + .83, wash(dark, alpha * .74));
    dot(c, u, v, r, wash(gold, alpha));
  }
}

// The gold motes below the waves meet a single current of air above.
// The same paired shape is seen, enlarged, beside its name.
export function breath(c: Pen, t: number, top: number, rise: number, inhale: number) {
  const rng = brushRandom(338);
  for (let i = 0; i < 205; i++) {
    const u = rng() * W, speed = 98 + 97 * rng(), r = 1.25 + 2.83 * rng() ** 2;
    const d = (rng() * 473 + t * speed) % 473;
    const v = lerp(548, 218, rise) - d;
    const x = u + 13 * cos(i + t * 1.45);
    const alpha = ease(d, 0, 54) * (1 - ease(d, 414, 59)) * ease(v, -28, 52);
    mote(c, x, top + v, r, 7 * i + t * .7, alpha);
  }
  faded(c, ease(rise, .26, .5), () => {
    for (let i = 0; i < 78; i++) {
      const f = (rng() + .27 * t + .22 * inhale) % 1;
      const start = 144 + 426 * rng(), w = 1 - f;
      const x = lerp(start, noseX, f * f) + 14 * w * sin(t * 2 + 2 * i);
      const h = top + noseY * (1 - w ** 2) + w * (rng() - .5) * 134 * f + sin(f * 7 + t) * 18 * w;
      const radius = (1.5 + rng() * 2.9) * (1 - .39 * f);
      mote(c, x, h, radius, i + t * .43, clamp(12 * f) * clamp(12 * w));
    }
  });
  const travel = ease(t, 2.15, .82);
  faded(c, ease(t, .23, .38) * (1 - ease(travel, .86, .14)), () => {
    const x = lerp(409, noseX, travel), y = lerp(70, top + noseY, travel);
    // Keep the moving waterline out of the lettering as the camera surfaces.
    const label = 1 - ease(t, 2.15, .35);
    faded(c, label, () => {
      const w = lang() === "zh" ? 196 : 248;
      c.drawImage(cached("oxygen-label", () => plate(w, 88, p => {
        for (let i = 0; i < 7; i++) {
          bloom(p, 57 + (w - 114) * i / 6, 44, 48, 32, C.paper, .51, 89 + i);
        }
      })), 349, 26, w, 88);
      say(c, tr("氧气", "Oxygen"), 454, 70, { size: 31, weight: 670, align: "left", halo: false });
    });
    oxygen(c, x, y, 18 - 15.7 * travel, { angle: -.4 + .3 * sin(t) });
  });
}
