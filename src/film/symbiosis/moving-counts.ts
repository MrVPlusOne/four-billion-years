// The two measured frequencies, on the same piece of paper. Each block
// contains ten rows of ten. The large specimen is a view of one of them.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { chromosomePair, nucleus } from "../cells";
import { edge, oval, pale } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { dnaThread } from "../molecules";
import { pollenWall } from "./moving-pollen";

const { sin, cos } = Math;
const blue = edge(C.membrane), amber = mix(C.proton, C.energy, .48);
const column = (i: number, births: boolean) => 43 + (births ? 5.3 : 3.27) * i + Math.floor(i / 10) * (births ? 5 : 3.4);
const row = (j: number) => 47 + j * 3.82 + Math.floor(j / 10) * 4;

function crib(c: Pen) {
  const wood = mix(C.proton, C.machine, .48), stain = edge(wood);
  for (const d of ["M-60 20L-69 72M61 20L68 72", "M-105 59Q0 104 105 59"]) {
    line(c, d, stain, 11);
    line(c, d, pale(wood, .37), 7.5);
  }
  const hood = new Path2D("M-105 0Q-120-103-17-98Q26-98 33-13L39 1Z");
  fill(c, hood, pale(C.membrane, .61));
  c.save();
  c.clip(hood);
  bloom(c, -71, -28, 72, 63, C.membrane, .57, 61);
  for (let i = 0; i < 6; i++) {
    const path = `M-92 1Q${-104 + i * 9} ${-9 - i * 18} -30 -102`;
    line(c, path, wash(blue, .48), 2.1);
    line(c, path, wash(C.paper, .7), .75);
  }
  grain(c, hood, .63);
  c.restore();
  line(c, hood, blue, 2);
  const lining = new Path2D("M-61 0Q-64-94-23-97Q20-100 33 0Z");
  fill(c, lining, pale(blue, .28));
  line(c, lining, C.paper, 6);
  line(c, lining, blue, 1.4);
  fill(c, "M-93-7Q-74-24-55-21Q-19-34 19-9Z", C.paper);
  const basket = new Path2D("M-109-7Q-108 47-65 49Q-20 51 64 49Q101 47 109-7Z");
  fill(c, basket, pale(wood, .7));
  c.save();
  c.clip(basket);
  bloom(c, -86, 51, 164, 44, wood, .48, 52);
  for (let x = -107; x <= 108; x += 7) line(c, `M${x} -6l${-x * .21} 62`, wash(stain, .63), .88);
  for (let y = 0; y <= 49; y += 5) line(c, `M-118 ${y}h234`, wash(C.paper, .56), 2.5);
  grain(c, basket, .58);
  c.restore();
  line(c, basket, stain, 2);
  line(c, "M-107-8H108", stain, 11);
  line(c, "M-107-8H108", pale(wood, .4), 7);
  const quilt = new Path2D("M-36-15Q-11-24 53-14Q76-12 69 11L62 35Q40 41 2 31L2 5Q3-14-36-15Z");
  fill(c, quilt, pale(C.energy, .56));
  line(c, quilt, edge(amber), 1.6);
  line(c, "M3 22Q39 34 64 27M50-8Q58 7 48 34", amber, 2);
  grain(c, quilt, .66);
}

function field(births: boolean) {
  return cached(births ? "ten-thousand" : "sixteen-thousand", () => plate(633, 488, c => {
    const rng = brushRandom(1903);
    const nx = births ? 100 : 160, rim = edge(C.energy);
    const hues = [pale(C.energy, .13), C.energy, amber], steel = pale(blue, .15);
    const bed = new Path2D("M-2 0Q-2-1.59-.32-1.59Q.4-1.58.45-.3H2Q1.88 .88 0 .88T-2 0Z");
    for (let j = 0; j < 100; j++) {
      const y = row(j);
      for (let i = 0; i < nx; i++) {
        const x = column(i, births);
        if (births) {
          c.save();
          c.translate(x, y);
          fill(c, bed, steel);
          line(c, "M-1.6 1.06Q0 1.73 1.6 1.06", blue, .3);
          c.restore();
        } else {
          const p = oval(x + .52 * (rng() - .5), y + .61 * (rng() - .5), 1.29, 1.47, rng() * 3);
          fill(c, p, hues[Math.floor(rng() * 3)]);
          line(c, p, rim, .33);
        }
      }
    }
  }));
}

function inset(c: Pen, t: number, active: number) {
  nucleus(c, 0, 0, 146, { t });
  fill(c, oval(0, 0, 59), wash(C.water, .91));
  dnaThread(c, "M-49 10Q-29-8-15-8H15Q31-8 48-19", 9, { t });
  faded(c, active, () => {
    line(c, "M-13-8H13", edge(amber), 13);
    line(c, "M-13-8H13", C.energy, 9.5);
    for (let x = -11; x < 12; x += 6) line(c, `M${x} -11v6`, edge(amber), 1.5);
  });
}

function frequency(c: Pen, t: number, number: number, one: number, newScrap?: number) {
  const births = newScrap !== undefined, look = births ? ease(t, newScrap, .94) : 0;
  const show = ease(t, one, .51), amount = ease(t, number, .42);
  c.drawImage(ground(), 0, 0, 960, 540);
  c.drawImage(field(births), 0, 0, 633, 488);
  const x = column(births ? 85 : 135, births), y = row(36);
  const h = 180 + 35 * look + 2.5 * sin(t * 1.56);
  const bridge = `M${x + 14} ${y}L684 ${h}`;
  faded(c, show, () => {
    line(c, bridge, C.paper, 6);
    line(c, bridge, C.ink, 1.9);
    line(c, oval(x, y, 14), C.paper, 6);
    ring(c, x, y, 14, 14, show, C.ink);
    dot(c, x, y, 8, C.paper);
    dot(c, x, y, 5.2, C.proton);
  });
  c.save();
  c.translate(783, h);
  if (births) {
    c.rotate(sin(2 * t) * .039 * (1 - look));
    c.drawImage(cached("cradle", () => plate(240, 212, p => {
      p.translate(120, 112);
      crib(p);
    })), -120, -112, 240, 212);
    faded(c, look, () => {
      c.translate(28 + 27 * look, -20 - 86 * look);
      c.scale(look, look);
      inset(c, t, ease(t, newScrap + .68, .48));
    });
  } else {
    pollenWall(c, 0, 0, .44, -.1);
    faded(c, show, () => inset(c, t, show));
  }
  c.restore();
  const words = { size: 44, weight: 700 };
  // English singles out the grain first. In Chinese the total is already
  // on the page, so let it make room before writing the fraction.
  const fraction = ease(t, Math.max(one + .25, number), .38);
  say(c, "1", 689, 339, { ...words, alpha: fraction });
  say(c, "/", 724, 339, { ...words, alpha: fraction });
  say(c, births ? "10,000" : "16,000", 819 - 36 * (1 - show), 339, { ...words, alpha: amount });
  say(c, births ? tr("新生儿", "newborns") : tr("花粉", "pollen grains"), 784, 395, { size: 26, weight: 600 });
}

function human(c: Pen, t: number, begin: number, inside: number, hundreds: number) {
  const close = ease(t, begin, Math.max(1.75, inside - begin + .73)), start = ease(t, inside, .84);
  const x = lerp(731, 480, close), y = lerp(230, 259, close);
  c.save();
  c.translate(x, y);
  const z = lerp(.53, 1, close);
  c.scale(z, z);
  c.save();
  c.scale(1.3, 1);
  nucleus(c, 0, 0, 711, { t: t * .59 });
  fill(c, oval(0, 0, 297), wash(C.water, start * .96));
  c.restore();

  // Spread out all 23 pairs to see the shared, inherited inserts.
  const rand = brushRandom(512);
  faded(c, start, () => {
    [3, 4, 5, 5, 4, 2].forEach((n, row) => {
      const y = (row - 2.5) * 61;
      for (let i = 0; i < n; i++) {
        const x = (i - .5 * (n - 1)) * 143;
        const length = (n === 5 ? 110 : 124) + 17 * rand();
        const time = .61 * t + row * 2.17 + i;
        const a = .16 * (rand() - .5) + .028 * sin(time);
        chromosomePair(c, x, y, length, { t: time, angle: a, colours: [blue, C.machine] });
        c.save();
        c.translate(x, y);
        c.rotate(a);
        const sites = 5 + Math.floor(rand() * 3);
        for (let j = 0; j < sites; j++) {
          const u = (j + .23 + .54 * rand()) / sites;
          const alpha = ease(t, hundreds + rand() * .65, .44);
          if (alpha) insert(c, u, length, time, alpha);
        }
        c.restore();
      }
    });
  });
  c.restore();
  say(c, tr("细胞核", "Nucleus"), x, y - 210 * z, { size: 26, weight: 600, alpha: start * (1 - ease(t, hundreds, .44)) });
  say(c, tr("线粒体的旧 DNA", "Old mitochondrial DNA"), 480, 49, { size: 27, weight: 600, alpha: ease(t, hundreds + .5) });
}

function insert(c: Pen, u: number, length: number, t: number, alpha: number) {
  const x = (u - .5) * .92 * length;
  const y = (.083 + .005 * sin(t + 9 * u)) * length;
  const bright = .9 + .1 * cos(t * 3.2 - x);
  const d = `M${x} ${-y - 4.1}v8.2M${x} ${y - 4.1}v8.2`;
  line(c, d, wash(C.ink, alpha), 7.1);
  line(c, d, wash(C.energy, alpha * bright), 5.2);
}

export function counts(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("moving", zh, en);
  const grains = at("一万六千粒", "sixteen thousand"), one = at("就有一次", "one grain");
  const unroll = Math.max(at("你身上也有", "It happens in you"), one + 2.15, grains + 1.95);
  const you = ease(t, unroll, .74);
  const inside = at("你的细胞核里", "Scattered through your nucleus"), old = at("好几百截", "hundreds of old scraps");
  const begin = at("而且", "And in about"), births = at("一万个新生儿", "ten thousand, there's");
  const change = ease(t, begin, .74), fresh = at("就有一个", "one newborn");
  faded(c, 1 - you, () => frequency(c, t, grains, one));
  faded(c, you * (1 - change), () => human(c, t, unroll, inside, old));
  faded(c, change, () => frequency(c, t, births, fresh, at("多出来一截新的", "there's a new one")));
}
