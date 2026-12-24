// The same disc seen across its diameter, and then turning under the sight.
// As in the deep-time figure, one radius is about 50,000 light-years.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, H, W, cached, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";

const { PI, cos, sin } = Math;
export const gold = mix(C.energy, C.paper, .46), ice = mix(C.reporterA, C.water, .61);
const deep = mix(C.ink, C.membrane, .24), rose = mix(C.selfish, C.paper, .46);
const field = new Path2D("M0 0H960V540H0Z");

function sky() {
  return plate(W, H, c => {
    c.drawImage(ground("night"), 0, 0, W, H);
    const rand = brushRandom(673);
    for (let i = 0; i < 108; i++) {
      const x = rand() * 1050 - 40, y = 490 - x * .4 + 76 * sin(x * .007) + (rand() - .5) * 219;
      bloom(c, x, y, 38 + rand() * 130, 28 + rand() * 76,
        [deep, C.membrane, C.ink, C.reporterA, rose, C.machine][i % 6], .04 + rand() * .085, i + 286);
    }
    for (let i = 0; i < 2100; i++) {
      const x = W * rand(), y = H * rand(), r = .24 + 1.21 * rand() ** 9;
      const brightness = (.2 + .6 * rand()) * ease(x + 2 * y, 207, 400);
      if (Math.hypot(x - (cx + radius), y - cy) > 36) dot(c, x, y, r, wash([C.paper, ice, gold][i % 3], brightness));
    }
    grain(c, field, .32);
  });
}

export function heavens(c: Pen, t: number, dark: number) {
  c.drawImage(cached("heavens", sky), 0, 0, W, H);
  for (const [x, y, r] of [[177, 189, 4], [796, 75, 5], [727, 431, 3], [450, 159, 3], [365, 501, 5], [918, 378, 3]]) {
    const light = .7 + .25 * sin(1.24 * t + x);
    line(c, `M${x - r} ${y}h${2 * r}M${x} ${y - r}v${r * 2}`, wash(ice, light), 1);
    dot(c, x, y, 1.8, wash(C.paper, light));
  }
  faded(c, dark, () => {
    c.drawImage(cached("after dark", () => plate(W, H, q => {
      q.drawImage(ground("night"), 0, 0, W, H);
      q.globalCompositeOperation = "multiply";
      fill(q, field, mix(C.ink, C.machine, .24));
    })), 0, 0, W, H);
  });
}

// The densest blue knots are in the arms. Old stars make a warm bar at the centre.
function milkyWay() {
  return plate(800, 800, c => {
    c.translate(400, 400);
    const rand = brushRandom(79);
    const scatter = () => rand() + rand() + rand() - 1.5;
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < [580, 480, 23700][j]; i++) {
        const arm = i % 4, u = rand(), d = .18 + .82 * u;
        const a = arm * PI / 2 + 3.95 * Math.log(d + .17) + .61;
        const phi = a + (j === 1 ? -.27 : .06) + scatter() * (j === 1 ? .1 : .35);
        const r = d * 354 + scatter() * 12, x = r * cos(phi), y = r * sin(phi);
        const light = (1 - ease(u, .8, .2)) * (arm % 2 ? .41 : 1);
        if (j < 2) {
          const size = j ? 4 + rand() * 13 : 11 + rand() * 33;
          bloom(c, x, y, size, size, j ? C.ink : [C.membrane, ice, C.machine][i % 3], light * (j ? .43 : .32), i + 11);
          continue;
        }
        const color = d < .33 ? gold : [ice, C.paper, ice, C.machine, C.card, rose][i % 6];
        dot(c, x, y, .34 + 2.2 * rand() ** 4, wash(color, light * (.25 + .74 * rand())));
        if (i % 48 === 0) bloom(c, x, y, 9, 8, i % 5 ? ice : rose, .33 * light, i + 581);
      }
    }
    c.rotate(-.4);
    bloom(c, 0, 0, 140, 85, gold, .24, 811);
    bloom(c, 0, 0, 94, 34, gold, .59, 293);
    bloom(c, 0, 0, 47, 39, C.paper, .74, 91);
    bloom(c, 1, 0, 24, 18, C.card, .93, 22);
    for (let i = 0; i < 6900; i++) {
      const x = scatter() * 132, y = scatter() * 66, d = Math.hypot(x, y);
      dot(c, x, y, .26 + rand() ** 4 * 1.54, wash(i % 3 ? C.paper : gold, .88 * (1 - ease(d, 27, 107))));
    }
    grain(c, oval(0, 0, 316), .14);
  });
}

export const cx = 504, cy = 275, radius = 352, tilt = .54;

/** Projection of a point on the outer orbit, including the star we aim at. */
export const rim = (angle: number) => [cx + radius * cos(angle), cy + tilt * radius * sin(angle)] as const;

export function galaxy(c: Pen, angle: number) {
  c.save(); c.translate(cx, cy); c.scale(1, tilt); c.rotate(angle);
  c.drawImage(cached("turning disc", milkyWay), -400, -400, 800, 800);
  c.restore();
}

function starlight(color: string) {
  return plate(200, 200, c => {
    c.translate(100, 100);
    const rand = brushRandom(886);
    c.save();
    for (let i = 0; i < 7; i++) {
      const r = 76 - i * 10;
      c.rotate(1.31);
      bloom(c, 0, 0, r, r, color, .055 + i * .055, 81 + i);
    }
    c.restore();
    for (let i = 0; i < 76; i++) {
      c.rotate(PI / 38);
      line(c, `M0 0V${12 + rand() ** 2 * 25}`, wash(color, .22), .75);
    }
    fill(c, "M0 -72Q1 -3 5 -3L55 0L5 3Q1 4 0 72Q-1 4 -5 3L-55 0L-5 -3Q-1 -4 0 -72", wash(color, .83));
    dot(c, 0, 0, 12, color);
    dot(c, 0, 0, 8.6, mix(color, C.card, .87));
  });
}

export function star(c: Pen, x: number, y: number, size: number, color = gold) {
  c.drawImage(cached("rays" + color, () => starlight(color)), x - size, y - size, size * 2, size * 2);
}

export const sunX = 620, sunY = 133;
function sunDisc() {
  return plate(228, 228, c => {
    c.translate(114, 114);
    const body = oval(0, 0, 105);
    fill(c, body, mix(C.energy, C.paper, .36));
    c.save(); c.clip(body);
    bloom(c, -34, -29, 107, 91, C.paper, .68, 351);
    bloom(c, 27, 79, 93, 54, C.proton, .52, 716);
    bloom(c, -22, 47, 83, 29, gold, .79, 254);
    const rand = brushRandom(44);
    for (let i = 0; i < 3300; i++) {
      const x = rand() * 220 - 110, y = rand() * 220 - 110;
      dot(c, x, y, rand() ** 3 * 2.3, wash(i % 3 ? C.paper : C.proton, .23));
    }
    grain(c, body, .36);
    c.restore();
    line(c, body, mix(C.proton, C.energy, .42), 1.5);
    const cuts = new Path2D();
    for (let i = 0; i < 5; i++) {
      const a = .35 + i * .17, r = 102 - i * 3;
      cuts.moveTo(r * cos(a), r * sin(a));
      cuts.arc(0, 0, r, a, 2.47 - i * .19);
    }
    line(c, cuts, wash(C.proton, .7), .85);
  });
}

function corona() {
  return plate(430, 430, c => {
    c.translate(215, 215);
    const rand = brushRandom(148);
    for (let i = 0; i < 6; i++) bloom(c, 0, 0, 166 - i * 15, 166 - i * 15, gold, .15, i + 379);
    for (let i = 0; i < 170; i++) {
      c.rotate(PI / 85);
      line(c, `M0 47L0 ${79 + rand() ** 2 * 68 + (i % 5 ? 0 : 39)}`, wash(C.energy, .54), i % 5 ? .8 : 1.6);
    }
  });
}

// A faint expanding veil of lost gas around the exposed white core.
function shell() {
  return plate(620, 470, c => {
    c.translate(310, 235);
    const rand = brushRandom(61);
    for (let i = 0; i < 1800; i++) {
      const a = rand() * 2 * PI, outer = i % 3 === 0;
      const r = (outer ? 138 : 98) * (1 + .33 * cos(2 * a + .8) + .07 * sin(9 * a)) + rand() ** 2 * 58;
      const w = 2 + rand() ** 4 * 30;
      const color = outer ? rose : i % 2 ? ice : C.reporterA;
      bloom(c, r * cos(a), r * sin(a), w * 1.22, w, color, .17, i + 23);
      const ray = r * (.32 + rand() * .65);
      line(c, `M${ray * cos(a)} ${ray * sin(a)}L${r * cos(a)} ${r * sin(a)}`, wash(color, .24), .65);
    }
    grain(c, oval(0, 0, 230, 191), .15);
  });
}

export function sun(c: Pen, heat: number, swell: number, spent: number, spread: number) {
  const r = lerp(70 + 119 * swell, 13, spent), light = 165 + 54 * heat + 78 * swell;
  const giant = swell * (1 - spent);
  c.save(); c.translate(sunX, sunY + 115 * swell);
  faded(c, 1 - spent, () => c.drawImage(cached("corona", corona), -light, -light, 2 * light, 2 * light));
  faded(c, giant, () => bloom(c, 0, 0, 246, 236, C.selfish, .52, 88));
  faded(c, spent, () => {
    const size = .39 + 1.3 * spread;
    faded(c, 1 - ease(spread, .6, .4), () =>
      c.drawImage(cached("lost gas", shell), -310 * size, -235 * size, 620 * size, 470 * size));
    star(c, 0, 0, 128, ice);
  });
  faded(c, 1 - spent, () => c.drawImage(cached("solar disc", sunDisc), -r, -r, r * 2, r * 2));
  faded(c, giant, () => {
    const disc = oval(0, 0, r * .92);
    fill(c, disc, wash(mix(C.proton, C.selfish, .59), .89));
    c.clip(disc);
    bloom(c, -71, -68, 199, 167, C.energy, .72, 38);
    bloom(c, 83, 94, 237, 107, C.selfish, .63, 47);
    grain(c, disc, .55);
  });
  dot(c, 0, 0, r * .92, wash(C.card, clamp(.79 * heat * (1 - swell) + spent)));
  c.restore();
}

export function remnants(c: Pen, t: number, start: number, end: number) {
  const red = mix(C.proton, C.selfish, .48);
  const stars = [[440, 143, 97], [820, 143, 104], [545, 400, 107], [801, 334, 104], [625, 219, 144]];
  stars.forEach(([x, y, size], i) => {
    const gone = ease(t, lerp(start, end - .74, i / (stars.length - 1)), .74);
    faded(c, 1 - gone, () => star(c, x, y, size * (1 - .82 * gone) * (1 + .044 * sin(t * 1.6 + i)), red));
  });
}
