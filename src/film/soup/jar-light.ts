// The same window, seen from deep in the water and caught again on the
// far side of the newly closed membrane.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, faded, lerp, wash } from "../kit";
import { soft, sun } from "../thumbnail-kit";
import { smooth } from "./jar-water";
import { deep, ice, jade, white } from "./jar-glass";
import { chance, water } from "./swarm-art";
import { membrane } from "./membrane-bubble";

const blue = () => cached("midwater", () => plate(520, 306, c => {
  c.scale(.5, .5);
  const rand = brushRandom(853);
  c.fillStyle = "#04182e";
  c.fillRect(0, 0, 1040, 612);
  for (let i = 0; i < 18; i++) {
    bloom(c, 170, 72, 700 - 24 * i, 525 - 15 * i, i < 12 ? C.membrane : jade, .075, i + 2);
  }
  bloom(c, 555, 282, 309, 245, deep, .49, 7);
  bloom(c, 860, 580, 350, 213, C.membrane, .41, 17);
  bloom(c, 447, 562, 585, 281, "#130e31", .43, 11);
  // Sunlit ripples at the surface send shafts of broken light down into the jar.
  c.save();
  c.translate(98, -48);
  c.rotate(-.62);
  for (let i = 0; i < 46; i++) {
    const x = (rand() - .5) * 470, reach = 244 + rand() * 546, width = 3 + rand() ** 2 * 72;
    const g = c.createLinearGradient(0, -40, 0, reach);
    g.addColorStop(0, wash(ice, rand() * .085));
    g.addColorStop(1, wash(jade, 0));
    c.fillStyle = g;
    c.fill(new Path2D(`M${x} -350h${width}L${x * 1.71 + width * 1.5} ${reach}h${-width * 1.5}Z`));
  }
  c.restore();
  for (let i = 0; i < 1450; i++) {
    const x = rand() * 1040, y = rand() * 612;
    dot(c, x, y, .21 + 1.28 * rand() ** 3, wash(ice, rand() ** 3 * .53));
  }
  grain(c, new Path2D("M0 0H1040V612H0Z"), .27);
}));

// Diffused light falls away to nothing all the way round the brush.
const mist = (ink: string) => cached("haze-" + ink, () => plate(86, 86, c => {
  c.scale(.5, .5);
  for (let i = 0; i < 15; i++) bloom(c, 86, 86, 62 - i * 4, 62 - i * 4, ink, .13, 5 + i);
}));

export function light(c: Pen, x: number, y: number, r: number, ink: string, alpha: number) {
  faded(c, alpha, () => c.drawImage(mist(ink), x - r, y - r, r * 2, r * 2));
}

// One brushstroke of warm light, tapering behind its white leading edge.
const flash = () => cached("pulse", () => plate(184, 160, c => {
  c.scale(.5, .5);
  for (let i = 1; i <= 12; i++) {
    const a = i * .085;
    light(c, 262 - 174 * Math.sin(a), 101 + 174 * (1 - Math.cos(a)), 82 + i * 4,
      i < 6 ? white : sun, .43 * (1 - i / 13));
  }
}));
export function pulse(c: Pen, angle: number, strength: number) {
  faded(c, strength, () => {
    c.rotate(angle);
    c.drawImage(flash(), -262, -275, 368, 320);
  });
}

export function depths(c: Pen, t: number, scale: number, z: number, back: number) {
  const far = (1 + .028 * (z - 6) + .15 * (1 - back)) / scale;
  c.save();
  c.scale(far, far);
  c.drawImage(blue(), -520 - 7 * Math.sin(t), -306 - 5 * Math.cos(t), 1040, 612);
  c.restore();
  const rand = brushRandom(8186);
  for (let i = 0; i < 360; i++) {
    const a = rand() * 7, d = rand(), r = .4 + 2.9 * d ** 2;
    const flow = t * (.35 + d) + a;
    const k = scale ** (.3 + d * .68) / scale;
    const x = (1180 * (rand() - .5) + 18 * Math.sin(flow) + 2 * Math.cos(15 * t + a)) * k;
    const y = (749 * (rand() - .5) - 12 * Math.cos(flow) + 2 * Math.sin(12 * t + a)) * k;
    if (i % 10) dot(c, x, y, r * k, wash(i % 7 ? ice : sun, rand() * .49));
    else light(c, x, y, 7 * r * k, ice, .28);
  }
  // At the closest approach even the stipple resolves into restless water.
  faded(c, .48 * Math.min(1, scale / 2), () => {
    for (let i = 0; i < 740; i++) {
      const a = 7 * chance(i + 920), kick = 8 + 3 * chance(i);
      const x = 1020 * (chance(i + 3200) - .5) + 6 * Math.sin(t * kick + i) + 4 * Math.cos(19 * t + a);
      const y = 606 * (chance(i + 2600) - .5) + 4 * Math.sin(t * 12 + i) + 5 * Math.cos(14 * t + a);
      if (Math.abs(x * scale) > 490 || Math.abs(y * scale) > 280) continue;
      water(c, x, y, 2 + 3 * chance(i + 4800), a + Math.sin(kick * t + a) * 3);
    }
  });
}

/** The water inside the wall, lit from above and by the oil below it. */
const pearl = () => cached("pearl", () => plate(300, 300, c => {
  c.translate(150, 150);
  c.scale(1.66, 1.66);

  c.save();
  c.beginPath();
  c.arc(0, 0, 89, 0, Math.PI * 2);
  c.clip();
  bloom(c, -46, -51, 86, 75, jade, .86, 13);
  bloom(c, -62, -63, 70, 64, ice, .82, 12);
  bloom(c, -30, 29, 63, 79, C.membrane, .78, 29);
  bloom(c, 17, -2, 67, 56, "#052039", .77, 26);
  bloom(c, 66, 51, 77, 47, jade, .9, 5);
  bloom(c, 56, 69, 49, 29, ice, .93, 19);
  // A hint of the film's uncut surface showing through the water.
  c.save();
  c.translate(-480, -262);
  c.globalAlpha = .13;
  membrane(c, 0, { unit: 4.8, pitch: .12, look: [0, 0, 0], spin: 2, bend: 1, cut: 99, glow: 0 });
  c.restore();
  const rand = brushRandom(36);
  for (let i = 0; i < 126; i++) {
    const x = 168 * rand() - 84, y = 168 * rand() - 84;
    dot(c, x, y, .4 + rand() ** 5 * 2.5, wash(ice, .19 + rand() * .42));
  }
  grain(c, new Path2D("M-90 -90H90V90H-90Z"), .32);
  c.restore();
}));

// Leave the water inside the new wall visible. As the pulse passes each
// side, the light that it catches lingers in the liquid.
export function inside(c: Pen, r: number, after = 2) {
  faded(c, .78 * smooth(after, .14, 1.04), () => c.drawImage(pearl(), -r, -r, r * 2, r * 2));
  c.save();
  c.scale(r / 90, r / 90);
  faded(c, smooth(after, .28, .59), () => {
    fill(c, "M35 64Q75 55 74 22Q56 44 42 43L51 47L26 55L48 52Z", wash(ice, .63));
    fill(c, "M24 76Q62 62 78 17Q76 61 24 76", wash(white, .85));
    line(c, "M-13 76Q36 74 55 44", wash(ice, .68), 1.6);
  });
  faded(c, smooth(after, .75, 1.08), () => {
    fill(c, "M-78 -2C-80 -45 -27 -87 7 -76L-8 -71Q-52 -61 -78 -2", wash(white, .85));
    fill(c, "M-62 -10C-56 -36 -33 -56 -14 -51Q-37 -37 -40 -25Q-55 -22 -62 -10M-54 0L-38 -17L-41 -6Z", wash(white, .75));
    line(c, "M-71 31Q-58 58 -37 63", wash(ice, .68), 1.6);
  });
  c.restore();
}

// Others come into view round the edges as the eye recedes. Their sections
// merge into little strokes of blue and gold further away.
const moon = () => cached("moon", () => plate(156, 156, c => {
  c.scale(.5, .5);
  c.translate(156, 156);
  light(c, 0, 0, 154, jade, .7);
  dot(c, 0, 0, 83, "#0a8aaf");
  dot(c, 0, 0, 77, "#c47622");
  dot(c, 0, 0, 59, deep);
  inside(c, 59);
  for (const [r, n] of [[79, 60], [59, 44]]) {
    for (let i = 0; i < n; i++) {
      const a = 2 * Math.PI * i / n, u = Math.cos(a), v = Math.sin(a);
      const k = .65 - .23 * u - .22 * v;
      line(c, `M${r * u} ${r * v}L${69 * u} ${69 * v}`, wash(sun, k), 5);
      dot(c, r * u, r * v, 4.3, jade);
      dot(c, r * u, r * v, 3.8, wash(ice, k));
    }
  }
  light(c, -51, -52, 86, ice, .6);
}));
const farMoon = () => cached("far-moon", () => plate(88, 88, c => {
  soft(c, 1.6, () => c.drawImage(moon(), 0, 0, 88, 88));
}));

const moons = (() => {
  const places = [
    [-431, 62, 63], [356, -134, 53], [319, -11, 41], [-225, -138, 39],
    [-114, 298, 45], [508, 233, 89], [158, -260, 31], [-498, -198, 61],
  ];
  const rand = brushRandom(312);
  // Allow for the drift between them. Even the dimmest ring needs a little dark around it.
  for (let i = 0; i < 84; i++) {
    const x = (rand() - .5) * 1104, y = (rand() - .5) * 660, r = 5 + rand() ** 3 * 26;
    if ((Math.abs(x) < 353 + r && y > 15 - r && y < 218 + r) || Math.hypot(x + 15, y + 96) < r + 151 || places.some(([u, v, q]) => Math.hypot(x - u, y - v) < r + q + 29)) continue;
    places.push([x, y, r]);
  }
  return places.map(([x, y, r]) => ({ x, y, r, a: rand() * 6.28 }));
})();

export function company(c: Pen, t: number, back: number) {
  for (const { x, y, r, a } of moons) {
    const k = lerp(1.24 + r * .007, 1, back);
    const u = (x + 12 * Math.sin(a + .6 * t)) * k, v = (y + 9 * Math.cos(.73 * t + a)) * k;
    const d = 1.86 * r * k;
    if (Math.abs(u) > 480 + d || Math.abs(v) > 270 + d) continue;
    faded(c, back * (.18 + .63 * Math.min(1, r / 85)), () => {
      c.translate(u, v);
      c.rotate(.33 * Math.sin(a + .33 * t));
      c.drawImage(r < 31 ? farMoon() : moon(), -d, -d, 2 * d, 2 * d);
    });
  }
}
