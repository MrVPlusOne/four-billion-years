// Marine snow over sediment, then a still culture on a windowsill.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { bacterium, flask } from "../cells";
import { oval } from "../cells-art";
import { C, H, W, cached, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { underwater } from "../replicators/origin-art";
import { tree } from "../soup/diffusion-art";
import { archaeon } from "./merger-art";

const { sin, cos } = Math;
const silt = mix(C.dead, C.energy, .26);
const shade = mix(C.ink, C.energy, .21);

const sediment = () => cached("sediment", () => plate(W, 500, c => {
  const rand = brushRandom(143);
  for (let j = 0; j < 5; j++) {
    const bed = new Path2D();
    const edge = (x: number) => 55 + 73 * j + 28 * sin(.009 * x + j * 3) + 11 * cos(x * .023 - j) + 6 * sin(x * .07);
    const dark = mix(C.ink, shade, .28 + .5 * (j % 3) / 2);
    for (let x = -5; x <= W + 5; x += 4) bed.lineTo(x, edge(x) + 5 * rand());
    bed.lineTo(W, 500); bed.lineTo(0, 500); bed.closePath();
    fill(c, bed, mix(C.ink, dark, .53));
    c.save();
    c.clip(bed);
    for (let i = 0; i < 48; i++) {
      const x = W * rand(), y = edge(x) + rand() * 93;
      bloom(c, x, y, 36 + rand() * 102, rand() * 55, i % 4 ? silt : C.membrane, .09, i + 13);
    }
    for (let i = 0; i < 1700; i++) {
      const x = W * rand(), y = edge(x) + 110 * rand() ** 2;
      dot(c, x, y, 1 + j * rand() ** 4, wash(i % 4 ? C.ink : C.paper, rand() * .52));
    }
    for (let i = 0; i < 68; i++) {
      const x = W * rand(), y = edge(x) + rand() ** 2 * 87, r = 2 + rand() ** 4 * 14;
      const chip = oval(x, y, r, r * (.38 + .44 * rand()), rand() - .5);
      fill(c, chip, mix(dark, silt, .6 * rand()));
      line(c, chip, wash(C.ink, .7), 1.4);
      line(c, `M${x - r * .78} ${y}q${r * .36} ${-r * .67} ${r} ${-.54 * r}`, wash(C.paper, .36), 1);
    }
    grain(c, bed, 1);
    c.restore();
    line(c, bed, wash(silt, .3), 1);
    if (j < 2) fill(c, bed, wash(mix(C.ink, C.reporterA, .23), .53 - j * .22));
  }
}));

/** Follow a single blue cell out of a hollow in the sediment. */
export function deep(c: Pen, t: number, down: number, focus: number, name: number, other: number, split: number) {
  underwater(c, t, -675 * down);
  faded(c, down * .94, () => c.drawImage(ground("night"), 0, 0, W, H));
  const bed = 575 - 432 * down, x = 426 - 158 * other, y = bed + 154 - 69 * focus;
  c.save();
  c.translate(x, y);
  c.scale(1 + focus, 1 + focus);
  c.drawImage(sediment(), -x, bed - y, W, 500);
  c.restore();
  const rand = brushRandom(71);
  for (let i = 0; i < 184; i++) {
    const k = rand(), px = rand() * W, py = (rand() * 620 + t * (6 + 7 * k) - down * (440 + k * 510) + 1000) % 620;
    dot(c, px + 7 * sin(t + i), py - 40, .52 + k ** 3 * 2, wash(C.water, .18 + .4 * k));
  }
  faded(c, focus * .92, () => c.drawImage(ground("night"), 0, 0, W, H));
  faded(c, split, () => {
    drawn(c, "M482 556Q494 430 390 418T265 314M466 465Q484 428 575 424T689 306", 350, split, C.water, 3);
  });
  c.save();
  c.translate(x, y);
  const k = lerp(.12, 1.46, focus) - .16 * other;
  c.scale(k, k);
  archaeon(c, t, 1, false);
  c.restore();
  say(c, tr("古菌", "Archaeon"), x, y - 172, { size: 34, weight: 600, halo: false, color: C.paper, alpha: name });
  faded(c, other, () => {
    bacterium(c, 689, y, 254, { t, width: 173, angle: -.26 });
    say(c, tr("细菌", "Bacterium"), 689, y - 172, { size: 34, weight: 600, halo: false, color: C.paper });
  });
}

const windowView = (winter: boolean) => cached("window-" + winter, () => plate(W, H, c => {
  c.drawImage(ground(winter ? "water" : "paper"), 0, 0, W, H);
  const sky = winter ? C.water : mix(C.water, C.energy, .26);
  bloom(c, 386, 146, 481, 248, sky, .68, 72);
  const rand = brushRandom(84);
  for (let j = 0; j < 3; j++) {
    const hill = new Path2D();
    for (let x = -6; x < 968; x += 5) {
      hill.lineTo(x, 310 + 53 * j + 37 * sin(.006 * x + j * 7) + 16 * sin(x * .021 - j) + rand() * 9);
    }
    hill.lineTo(W, H); hill.lineTo(0, H); hill.closePath();
    fill(c, hill, mix(winter ? C.machine : C.ok, sky, .78 - .21 * j));
    c.save();
    c.clip(hill);
    for (let i = 0; i < 50; i++) {
      bloom(c, W * rand(), 313 + j * 55 + 48 * rand(), rand() * 104, 25, C.paper, .16, i + 35);
    }
    grain(c, hill, .57);
    c.restore();
  }
  fill(c, "M0 474H960V540H0Z", C.paper);
  line(c, "M0 475H960M0 514H960", wash(C.ink, .48), 2);
  line(c, "M0 481H960M0 522H960", wash(C.machine, .45), 3);
}));

export function culture(c: Pen, t: number, year: number, twelve: number) {
  const autumn = clamp((year - .22) * 1.8), winter = ease(year, .52, .32);
  c.drawImage(windowView(false), 0, 0, W, H);
  faded(c, winter, () => c.drawImage(windowView(true), 0, 0, W, H));
  c.save();
  c.beginPath(); c.rect(0, 0, W, 473); c.clip();
  c.translate(65, 512); c.scale(2.24, 2.24);
  tree(c, 1, autumn);
  c.restore();
  const rand = brushRandom(61);
  faded(c, winter, () => {
    for (let i = 0; i < 195; i++) {
      const x = W * rand(), y = (rand() * 500 + t * (34 + rand() * 57)) % 500;
      const radius = 1.5 + rand() * 2;
      if (x < 535 || y > 300) dot(c, x + 17 * sin(t + i), y - 21, radius, C.card);
    }
  });
  c.save();
  c.lineCap = "butt";
  for (const x of [219, 568]) {
    line(c, `M${x} 0V473`, wash(C.machine, .52), 26);
    line(c, `M${x} 0V473`, C.paper, 21);
  }
  c.restore();
  // A stopper above the lip, silt settled out at the base.
  flask(c, 397, 291, 390, { t, level: .48, colour: silt });
  const cap = new Path2D("M351 84Q396 77 443 84V117Q401 127 351 117Z");
  fill(c, cap, mix(C.ink, C.machine, .5));
  line(c, cap, C.ink, 2);
  for (let i = 356; i < 441; i += 5) line(c, `M${i} 87v26`, wash(C.paper, .55), 1.1);
  fill(c, "M269 455Q316 452 357 458T524 452L531 463Q533 475 508 476Q397 487 286 476Q261 474 263 464Z", wash(shade, .84));
  const grit = brushRandom(323);
  for (let i = 0; i < 260; i++) {
    dot(c, 277 + 238 * grit(), 460 + 15 * grit(), .5 + grit(), wash(i % 4 ? C.ink : C.paper, .47));
  }
  say(c, tr("12 年", "12 years"), 753, 187, { size: 68, weight: 700, alpha: twelve, halo: false });
}
