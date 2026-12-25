// The winter the mammoth lived in: a steppe in blowing snow, and the animal walking through it.
import { brushRandom, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, clamp, ease, faded, mix, wash } from "../kit";
import { steppe } from "./plates";
import { GROUND, STAND, STRIDE, halting, looking, mammoth, prints, reached, walked } from "./walk";

const { sin } = Math;
/** Units of the frame for one unit of the painted animal, the line its feet walk on, and where it is at second 0. */
const SIZE = .235, FOOT = 418, START = 440;
const snow = "#bcc6cf", shade = "#67788a";

/** Snow driven to the right. Nearer flakes are larger and faster. */
function flakes(c: Pen, t: number, seed: number, n: number, near: number, alpha: number) {
  const random = brushRandom(seed);
  for (let i = 0; i < n; i++) {
    const z = near * (.6 + .8 * random()), v = 150 * z, x0 = random() * 1200, y0 = random() * 700;
    const x = ((x0 + v * t + 26 * sin(.8 * t + 7 * i)) % 1200) - 120, y = ((y0 + .34 * v * t + 9 * sin(1.7 * t + i)) % 700) - 80;
    const long = z * (2 + 4.5 * random());
    c.lineCap = "round";
    line(c, `M${x} ${y}l${-long} ${-.35 * long}`, wash(C.card, alpha * (.35 + .65 * random())), .7 + 1.15 * z);
  }
}

/** Loose snow streaming low over the ground. */
function drift(c: Pen, t: number, y: number, k: number) {
  const random = brushRandom(91 + y);
  for (let i = 0; i < 26; i++) {
    const long = 90 + 190 * random(), v = 120 + 90 * random();
    const x = ((random() * 1500 + v * t) % 1500) - 270, dy = y + 26 * (random() - .5) + 3 * sin(t + i);
    line(c, `M${x} ${dy}q${.3 * long} ${-5 - 6 * random()} ${long} ${2 * sin(i)}`, wash(C.card, k * (.08 + .16 * random())), 2 + 6 * random());
  }
}

/** Blown snow at (x, y), from 0 to 1: slow billows that travel with the wind. */
const billow = (x: number, y: number, t: number) => .5 + .22 * sin(.009 * x - 2.3 * t + .012 * y) + .16 * sin(.021 * x - 4.1 * t - .02 * y + 2) + .12 * sin(.047 * x - 6.6 * t + .031 * y);

/** `t` is the walk's own clock. As `lost` runs to 1 a squall rises from the ground, hides the animal, and settles over empty snow.
 * `near` is how large it is, 1 close by, and `shown` how far it has come back. On its way it halts once, unless it is `steady`. */
export function storm(c: Pen, t: number, lost: number, near = 1, shown = 1, steady = false) {
  const walk = steady ? t : halting(t), lift = steady ? 0 : looking(t);
  const squall = clamp(lost / .5) * clamp((1 - lost) / .48), there = Number(lost < .5);
  const size = SIZE * near, place = (x: number) => W / 2 + near * (START - W / 2 + x * SIZE);
  c.drawImage(steppe, 0, 0, W, H);
  flakes(c, t, 11, 420, .42, .62);
  // Prints in the snow. The storm fills them in once the animal has gone.
  const steps = prints(-16, walk).map(p => ({ ...p, down: steady ? p.at : reached(p.at) }));
  for (const { x, down, near: front } of steps) {
    const age = t - down, k = ease(age, 2, .5) * (1 - .4 * clamp(age / 20)) * (1 - .9 * Number(!there)), y = FOOT + near * (front ? 5 : -5);
    faded(c, k, () => {
      c.translate(place(x), y);
      c.scale(near, .3 * near);
      line(c, "M-15 0A15 15 0 1 1 15 0A15 15 0 1 1-15 0Z", wash(C.card, .5), 6);
      line(c, "M-9 0A9 9 0 1 1 9 0A9 9 0 1 1-9 0Z", wash(shade, .9), 15);
      line(c, "M-11 5A13 13 0 0 0 11 5", wash("#3e4c5c", .8), 6);
    });
  }
  faded(c, shown * there, () => {
    // The shadow lies away from the low light on the left.
    const x = place(850 - walked(walk));
    c.save();
    c.translate(x + 40 * near, FOOT + 5 * near);
    c.scale(near, .1 * near);
    const g = c.createRadialGradient(0, 0, 20, 0, 0, 230);
    for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, wash(shade, .5 * (1 - i / 8) ** 1.5));
    c.fillStyle = g;
    c.fillRect(-240, -240, 480, 480);
    c.restore();
    c.save();
    c.translate(place(0), FOOT - GROUND * size + 4 * near);
    c.scale(size, size);
    mammoth(c, walk, { clock: t, lift });
    c.restore();
    // Air between us and it: it stands a little into the snowfall.
    faded(c, .2 + .1 * sin(.7 * t), () => { c.fillStyle = mix(snow, C.membrane, .25); c.globalCompositeOperation = "soft-light"; c.fillRect(0, 0, W, H); });
  });
  // Each standing foot has pressed up a small heap in front of itself.
  if (there) for (const [n, { x, at, near: close }] of steps.entries()) {
    const age = walk - at, k = ease(age, 0, .4) * (1 - ease(age, STAND * STRIDE, .5)) * shown;
    if (k <= 0) continue;
    const heap = brushRandom(700 + n), px = place(x), y = FOOT + near * (close ? 7 : 0), high = near * k * (9 + 4 * heap());
    c.beginPath();
    c.moveTo(px - near * 46, y + near * 8);
    c.bezierCurveTo(px - near * 30, y + near * 6 - high, px - near * 6, y + near * 9 - 1.3 * high, px + near * 12, y + near * 5 - high);
    c.quadraticCurveTo(px + near * 30, y + near * 7 - .6 * high, px + near * 44, y + near * 8);
    c.quadraticCurveTo(px, y + near * 15, px - near * 46, y + near * 8);
    c.fillStyle = mix(snow, shade, .1);
    c.fill();
    c.lineCap = "round";
    for (let i = 0; i < 14; i++) {
      const u = heap() - .5, v = y + near * (9 - 5 * heap() * (1 - 2 * Math.abs(u)));
      line(c, `M${px + near * 74 * u} ${v}q${near * 6} ${-near * 1.6} ${near * (10 + 8 * heap())} 0`, wash(i % 3 ? C.card : shade, (i % 3 ? .34 : .4) * k), near * (.8 + 1.1 * heap()));
    }
  }
  // Breath from the tip of the trunk, going with the wind.
  for (let n = 0; n < 3; n++) {
    const u = (t + 40) / 3.6 % 1 + n * .05 - .1;
    if (u <= 0 || u > .8 || lost > .3) continue;
    const bx = place(540 - walked(walk)) + near * (4 + 150 * u), by = FOOT - near * (34 + 14 * lift + 40 * u + 8 * n), r = near * (10 + 46 * u);
    faded(c, (.34 + .2 * lift) * shown * ease(u, 0, .12) * (1 - u / .8) ** 1.2, () => {
      const g = c.createRadialGradient(bx, by, 0, bx, by, r);
      for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, wash(C.card, .8 * (1 - i / 6) ** 1.4));
      c.fillStyle = g;
      c.fillRect(bx - r, by - r, 2 * r, 2 * r);
    });
  }
  // Its feet sink in: loose snow in front of each place they stand.
  const random = brushRandom(5), middle = place(850 - walked(walk));
  for (let i = 0; i < 210; i++) {
    const x = -300 + 1500 * random(), y = FOOT + near * (6 + 9 * random()), w = near * (12 + 34 * random());
    const close = clamp(1.5 - Math.abs(x - middle) / (230 * near)) * shown * there;
    if (close > 0) line(c, `M${x - w / 2} ${y}q${w / 2} ${-near * (2 + 5 * random())} ${w} ${near * (random() - .5) * 3}`, wash(i % 5 ? snow : mix(snow, shade, .4), .62 * close), near * (3 + 5 * random()));
  }
  // Snow thrown up where a foot comes down.
  for (const [n, { x, down, near: front }] of steps.entries()) {
    const age = t - down;
    if (age > 1.1 || !there) continue;
    const puff = brushRandom(300 + n);
    for (let i = 0; i < 16; i++) {
      const v = (puff() - .5) * 96 + 16, up = 8 + 24 * puff(), u = age / 1.1, out = .3 + .7 * u;
      line(c, `M${place(x) + near * v * out} ${FOOT + near * ((front ? 6 : -3) - up * u * (1.5 - u) * 1.6)}h.01`, wash(C.card, .5 * ease(u, 0, .15) * (1 - u) ** 1.2), near * (1.5 + 5 * u));
    }
  }
  drift(c, t, FOOT + 20, .9);
  flakes(c, t, 23, 190, .85, .78);
  flakes(c, t, 47, 34, 1.9, .5);
  if (squall > 0) {
    // It covers the legs first, then the back, and thins out from the top down.
    // Painted apart and laid on whole: rows drawn straight into a scaled picture would show their seams.
    c.drawImage(plate(W, H, p => {
      for (let y = 0; y < H; y += 4) {
        const high = clamp((FOOT + 40 - y) / 420), wall = p.createLinearGradient(-40, 0, W + 40, 0);
        for (let i = 0; i <= 24; i++) {
          const x = -40 + (W + 80) * i / 24, away = clamp((Math.abs(x - 470) - 210) / 420);
          const b = billow(x, y, t), thick = squall * (2.4 - 1.5 * away) - 1.15 * high - 3.5 * clamp(high - .68) - .8 * b * (1 - .7 * squall);
          wall.addColorStop(i / 24, wash(mix(snow, "#7f91a2", .75 * b), clamp(thick)));
        }
        p.fillStyle = wall;
        p.fillRect(0, y, W, 4);
      }
    }), 0, 0, W, H);
    flakes(c, 1.8 * t, 71, 320, 1.15, .8 * squall);
    // Streaks inside it: it is snow and not a fade.
    const random = brushRandom(9);
    c.lineCap = "round";
    for (let i = 0; i < 420; i++) {
      const x = ((1200 * random() + 620 * t * (.6 + random())) % 1200) - 120, y = H * (1 - random() ** 1.5) + 8 * sin(5 * t + i), long = 12 + 50 * random();
      const k = clamp(1.6 * squall - .9 * clamp((FOOT + 40 - y) / 420));
      line(c, `M${x} ${y}q${long / 2} ${3 * sin(i)} ${long} ${.16 * long}`, wash(i % 4 ? C.card : "#93a3b2", .5 * k * random()), .8 + 3 * random());
    }
  }
}
