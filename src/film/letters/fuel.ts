// First a chance encounter, then the same three ingredients held in one pocket.
import { lang, tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { chloroplast } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, tenfold, wash } from "../kit";
import { atp, oxygen, water } from "../membrane";
import { dna, protein } from "../molecules";
import { black, light, photograph, shine } from "./tobacco-plant";

function times(m: Moments) {
  const at = (zh: string, en: string) => m("fuel", zh, en);
  const made = at("自己造了出来", "and made it");
  // Leave a still exposure on screen before we enter the bacterial culture.
  const expose = Math.max(made, Math.min(made + .48, m("insulin") - 2));
  return {
    start: m("fuel"), fuel: at("燃料叫", "The fuel"), air: at("还要氧气", "It needs oxygen"), coin: at("再加上", "and some ATP"),
    together: at("可把这三样", "But just putting"), fail: at("还不行", "won't do it"),
    enzyme: at("得有那个蛋白质", "It takes that one protein"), gather: at("把它们拢到", "to bring them"),
    flash: at("光才会出来", "there's light"), name: at("它叫荧光素酶", "It's called luciferase"),
    compare: at("比荧光素", "It's called luciferase"), suffix: at("多一个字", "It's called luciferase"),
    own: at("氧气和 ATP", "The plant has"), ownATP: at("和 ATP", "and its own ATP"),
    pour: at("荧光素，浇进去了", "The luciferin"), water: at("浇进去了", "was in the water"),
    missing: at("它唯一缺的", "The only thing missing"), which: at("就是这个酶", "was luciferase"),
    recipe: at("缺的这一样", "So it followed"), read: at("它照着虫子", "an insect's recipe"),
    expose,
  };
}
type Times = ReturnType<typeof times>;

const words = { color: C.paper, halo: false, size: 28, weight: 600 };
const honey = mix(C.energy, light, .49);
const sap = mix(C.ok, light, .42);

// The seven-sided grain that travelled up the stem in the preceding shot.
function luciferin(c: Pen, x: number, y: number, r: number, angle = 0) {
  const chip = cached("luciferin", () => plate(124, 124, p => {
    p.translate(62, 62);
    const d = new Path2D("M-54-21L-18-54L32-43L57 0L29 43L-22 50L-54 21Z");
    fill(p, d, honey);
    p.save();
    p.clip(d);
    bloom(p, 24, 28, 56, 43, C.energy, .9, 21);
    bloom(p, 15, -26, 39, 31, light, .67, 53);
    fill(p, "M-54 21L-22 50L29 43L57 0L25 27L-16 35Z", wash(C.ink, .17));
    const cuts = new Path2D();
    for (let i = 0; i < 13; i++) {
      cuts.moveTo(34 - i * 5, 49);
      cuts.lineTo(48 - i * 4.4, 29 - 14 * Math.cos(i / 3));
    }
    line(p, cuts, wash(C.ink, .36), 1.1);
    grain(p, d, .65);
    p.restore();
    line(p, d, mix(C.energy, C.paper, .41), 3.8);
    line(p, "M-40-18L-14-40L22-32", wash(C.paper, .84), 6);
  }));
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.drawImage(chip, -1.15 * r, -1.15 * r, 2.3 * r, 2.3 * r);
  c.restore();
}

// Inside the cell singled out on the upper right leaf. Its green neighbours
// are still visible at the corners. The middle stays dark for the light.
function cell(c: Pen, t: number) {
  c.drawImage(cached("leaf-wall", () => plate(W, H, p => {
    p.drawImage(ground("night"), 0, 0, W, H);
    const d = new Path2D("M52 97Q81 6 256-18Q544-53 787-3Q896 13 924 112Q964 260 919 440Q897 529 748 556Q410 593 163 533Q26 507 20 344Q12 203 52 97Z");
    fill(p, "M0 0H960V540H0Z", wash(C.ok, .48));
    const wall = mix(sap, C.paper, .43);
    const seams = "M97 41L61-14M878 48L939-15M904 475L982 507M82 499L23 556";
    line(p, seams, wall, 10);
    line(p, seams, C.ink, 2);
    fill(p, d, mix(black, C.ink, .38));
    p.save();
    p.clip(d);
    bloom(p, 152, 302, 317, 341, C.membrane, .37, 19);
    bloom(p, 658, 514, 499, 167, C.ok, .41, 16);
    bloom(p, 753, 42, 360, 186, C.membrane, .24, 22);
    bloom(p, 478, 258, 325, 205, black, .34, 37);
    line(p, d, wash(sap, .11), 106);
    line(p, d, wash(C.ok, .44), 38);
    line(p, d, wash(C.ink, .76), 22);
    grain(p, d, .21);
    p.restore();
    line(p, d, wall, 13);
    line(p, d, C.ok, 6);
    line(p, d, C.ink, 1.4);
    const rng = brushRandom(155);
    for (let i = 0; i < 120; i++) dot(p, rng() * W, rng() * H, .8 + 2.5 * rng(), wash(C.water, rng() * .11));
  })), 0, 0, W, H);
  for (const [x, y, a, size] of [[173,51,-.37,120],[530,2,.07,102],[838,63,.55,94],
    [885,291,1.67,124],[740,506,-.27,116],[281,507,.13,110],[73,202,1.72,115],[74,410,1.31,90]]) {
    chloroplast(c, x + 5 * Math.sin(t * .51 + y), y + 5 * Math.sin(t * .66 + x), size,
      { angle: a + .044 * Math.sin(t + x), alpha: .36, t });
  }
}

function plant(c: Pen, zoom: number) {
  c.fillStyle = black;
  c.fillRect(0, 0, W, H);
  const focus = clamp((zoom - 1) / 1.25);
  camera(c, lerp(400, 587, focus), lerp(270, 129, focus), zoom, () => {
    photograph(c, 1, 1, 1, 1);
  });
}

function coldLight(c: Pen, x: number, y: number, k: number) {
  if (!k) return;
  shine(c, x, y, 448, light, .64 * k);
  shine(c, x, y, 218, light, .87 * k);
  shine(c, x, y, 99, mix(light, C.paper, .73), k);
  dot(c, x, y, 21 * k, mix(C.paper, light, .14));
}

function encounter(c: Pen, t: number, w: Times) {
  const arrive = ease(t, w.fuel, 1.1), air = ease(t, w.air, 1.14), coin = ease(t, w.coin, 1.2);
  const meet = ease(t, w.together, w.fail - w.together);
  const back = ease(t, w.fail, w.enzyme - w.fail + .48);
  const catchUp = ease(t, w.enzyme, w.gather - w.enzyme);
  const held = ease(t, w.gather, w.flash - w.gather);
  const lit = ease(t, w.flash, .34), side = lang() === "zh" ? ease(t, w.flash + .75, 1.55) : 0;
  const clear = 1 - ease(t, w.own, .76), name = ease(t, w.name, .47);
  const x = 480 + 152 * side, y = lerp(525, 292, catchUp) - 27 * side;
  const size = 350 + 7 * side;
  if (catchUp) protein(c, x, y, size, { t, alpha: ease(catchUp, 0, .51) * clear });
  const free = (1 - meet + back) * (1 - held);
  const drift = (a: number) => free * (6 * Math.sin(a + t * 1.16) + 3 * Math.cos(3 * a - 1.71 * t));
  // They touch, recoil, and come to rest against the pocket, fuel first.
  const fx = 480 - (1 - arrive) * 174 + drift(1);
  const fy = lerp(lerp(215 - 69 * air + 72 * (1 - arrive), 208, meet) - 112 * back, 238, held) + drift(3);
  const ox = lerp(lerp(127 + 148 * air, 397, meet) - 103 * back, 445, held) + drift(5);
  const oy = lerp(lerp(337 - 44 * air, 286, meet) - 181 * back, 185, held) + drift(6);
  const ax = lerp(lerp(792 - 124 * coin, 555, meet) + 115 * back, 507, held) + drift(8);
  const ay = lerp(lerp(357 - 67 * coin, 299, meet) - 194 * back, 182, held) + drift(10);
  const labels = 1 - ease(t, w.together, .6);
  faded(c, 1 - lit, () => {
    faded(c, ease(t, w.fuel, .55), () => {
      luciferin(c, fx, fy, 54 + 23 * (1 - air) - 18 * held, free * .15 * Math.sin(t));
      say(c, tr("荧光素", "Luciferin"), fx, fy + 86 + 20 * (1 - air), { ...words, alpha: labels });
    });
    faded(c, ease(t, w.air, .58), () => {
      oxygen(c, ox, oy, 36 - 23 * held, { angle: -.19 + .26 * Math.sin(t) * free });
      say(c, tr("氧气", "Oxygen"), ox, oy + 78, { ...words, alpha: labels });
    });
    faded(c, ease(t, w.coin, .58), () => atp(c, ax, ay, 46 - 28 * held));
  });
  coldLight(c, x, y - .15 * size, lit * clear * (1 - .61 * ease(t, w.flash + .66, 1.7)));
  const labelY = 454 - 20 * side;
  say(c, tr("蛋白质", "Protein"), x, labelY, { ...words, alpha: during(t, w.gather - .16, w.name, .46) });
  const enzyme = tr("荧光素酶", "Luciferase");
  const style = { ...words, size: 34, weight: 650, alpha: name * clear };
  say(c, enzyme, x, labelY, style);
  // Only the Mandarin line asks the viewer to notice the extra character.
  if (lang() === "zh") faded(c, ease(t, w.compare, .46) * clear, () => {
    luciferin(c, 291, 264 + drift(2), 58);
    say(c, tr("荧光素", "Luciferin"), 291, labelY, style);
    say(c, "酶", x + 51, labelY, { ...style, color: light, alpha: ease(t, w.suffix, .34) });
  });
}

// A dashed edge around the space the enzyme would occupy. The same pocket
// drawn above will fill it, following the reading mark on the fragment.
function vacancy(c: Pen, x: number, y: number, size: number, alpha: number) {
  faded(c, alpha, () => {
    c.translate(x, y);
    c.scale(size / 100, size / 100);
    const d = "M-45-4Q-54-28-37-37Q-19-48-12-28Q-11-10-6-6Q0-2 6-6Q11-11 12-30Q26-49 43-31Q53-15 46-5Q56 15 37 27Q25 45 5 40Q-9 34-22 40Q-51 36-45-4Z";
    fill(c, d, wash(C.water, .044));
    c.setLineDash([2.2, 2.7]);
    line(c, d, wash(C.water, .8), .85);
  });
}

function inventory(c: Pen, t: number, w: Times) {
  const missing = ease(t, w.missing + .67, .69);
  const readFrom = lerp(w.recipe, w.read, .65);
  const read = clamp((t - readFrom) / (w.expose - .52 - readFrom));
  const made = ease(read, .74, .26);
  const gather = clamp((t - w.expose + 1.38) / 1.32), lit = ease(t, w.expose - .11, .28);
  // The grain rounds the left lobe first. The other two follow above it,
  // descending only after all three have cleared the lip.
  const glide = (from: number, to: number) => .5 - .5 * Math.cos(Math.PI * clamp((gather - from) / (to - from)));
  const over = glide(.15, .73), follow = glide(.28, .83);
  const x = 631, y = 284, size = 326;
  const aside = ease(t, w.missing, 1.27);
  const fade = 1 - gather;
  vacancy(c, x, y, size, missing * (1 - made));
  const dnaIn = ease(t, w.recipe, .52) * (1 - ease(gather, 0, .38));
  if (dnaIn) faded(c, dnaIn, () => {
    const left = x - 170, right = x + 170;
    shine(c, x, 91, 196, light, .21);
    dna(c, [[left, 86], [right, 86]], {
      seq: "ATGGAAGACGCC", t, strands: [light, light],
      mark: i => ({ highlight: clamp(2 - Math.abs(i + .5 - read * 12)) }),
    });
    say(c, "DNA", left - 53, 86, { ...words, size: 23 });
  });
  if (read) {
    c.save();
    c.beginPath();
    c.rect(x - 190, y - 156, read * 380, 320);
    c.clip();
    protein(c, x, y, size, { t, alpha: .88 + .12 * made });
    c.restore();
  }
  say(c, tr("荧光素酶", "Luciferase"), x, 448, { ...words, alpha: ease(t, w.which, .4) * fade });
  const float = (i: number) => fade * (6 * Math.sin(t + i) + 2.6 * Math.sin(2 * t - i * 3));
  faded(c, 1 - lit, () => {
    const air = ease(t, w.own, 1.08), coin = ease(t, w.ownATP, 1.04);
    // Others already float in the cytoplasm, soft and farther back.
    for (const [u, v, phase] of [[143, 242, 2], [395, 117, 3], [769, 314, 4], [601, 391, 5]]) {
      const k = phase % 2 ? coin : air;
      faded(c, .31 * k * (1 - aside), () => {
        const a = u + 14 * Math.cos(t + phase), b = v + 12 * Math.sin(t * .89 + phase);
        if (phase % 2) atp(c, a, b, 17);
        else oxygen(c, a, b, 16, { angle: t * .47 + phase });
      });
    }
    faded(c, air, () => {
      const ox = lerp(lerp(304 + 12 * air, 159, aside), x - 14, follow) + float(1);
      const oy = lerp(lerp(251 - 69 * air, 113, aside), 96, glide(.16, .5)) + 89 * glide(.765, .95) + float(3);
      oxygen(c, ox, oy, 34 - 7 * aside - 15 * gather, { angle: -.3 * Math.cos(t) });
      say(c, tr("氧气", "Oxygen"), ox, oy + 67, { ...words, size: 25, alpha: 1 - ease(gather, 0, .33) });
    });
    faded(c, coin, () => {
      const ax = lerp(lerp(730 - 75 * coin, 290, aside), x + 5, glide(.22, .8)) + float(4);
      const ay = lerp(lerp(166 + 29 * coin, 166, aside), 52, glide(0, .31)) + 88 * glide(.835, 1) + float(6);
      atp(c, ax, ay, 42 - 10 * aside - 16 * gather);
    });
    const pour = ease(t, w.pour, w.water - w.pour + .9);
    if (!pour) return;
    // Follow one grain carried in by the water, as in the opening exposure.
    for (let i = 0; i < 11; i++) {
      const u = (t - w.pour - i * .085) / (w.water - w.pour + 1.07);
      if (u <= 0 || u > 1) continue;
      const a = 403 * u, b = 341 + 71 * Math.sin(3.09 * u) + 40 * Math.sin(i * 9);
      faded(c, .72 * during(u, 0, 1, .32) * (1 - ease(t, w.missing, .41)), () => water(c, a, b, 12, { angle: i + t }));
    }
    const fx = lerp(70 + lerp(412, 300, aside) * pour, x, over) + float(7);
    const fy = lerp(352 - 15 * pour + 31 * Math.sin(Math.PI * pour), 114, glide(0, .41)) + 121 * glide(.64, .89) + float(8);
    faded(c, ease(pour, 0, .31), () => {
      luciferin(c, fx, fy, 42 - 12 * gather, .32 * (1 - pour));
      say(c, tr("荧光素", "Luciferin"), fx, fy + 74, { ...words, size: 25, alpha: ease(pour, .68, .32) * (1 - ease(gather, 0, .33)) });
    });
  });
  coldLight(c, x, y - 50, lit);
}

export function paint(c: Pen, t: number, m: Moments) {
  const w = times(m);
  const enter = ease(t, w.start, w.fuel - w.start + .28);
  const back = ease(t, w.expose, .5);
  if (enter < 1) plant(c, tenfold(1, 4.3, enter));
  if (back < 1) {
    const inside = ease(enter, .34, .61);
    faded(c, inside, () => camera(c, 480, 270, lerp(1, 1.05, enter) + .04 * during(t, w.together, w.name, 1.67), () => cell(c, t)));
    if (t < w.own + .8) encounter(c, t, w);
    if (t > w.own) inventory(c, t, w);
  }
  faded(c, back, () => plant(c, lerp(3.08, 2.35, back)));
}
