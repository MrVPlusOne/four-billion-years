// The teal cloth and gilt double helix return in the next film. Leave the
// same three tabs sticking out of both copies as the pages turn.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, neuron } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dna } from "../molecules";
import { endCard } from "../replicators/finale";
import { molecules, water } from "../replicators/finale-art";

const { sin, cos, PI } = Math;
const cloth = mix(C.ink, C.reporterA, .48), gilt = mix(C.energy, C.paper, .4);
const edge = mix(C.ink, C.energy, .42), ribbon = mix(C.selfish, C.proton, .3);

// A book in every nucleus, then one of them comes up close.
export function library(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("finale", zh, en);
  // The end card takes half a second to bring in the title.
  const next = at("下一集", "Next time"), card = at("基因开关", "Gene Switches") - .5;
  if (t >= card) return endCard(c, t, card, m.end("end"), tr("基因开关", "Gene Switches"),
    () => helix(c, t), tr("它怎么知道，自己该读哪几页？", "How does it know which ones to read?"));

  const cells = at("你身上有 DNA 的细胞", "most of the cells");
  const books = at("整整一套说明书", "the whole set of instructions");
  const number = at("两万来页", "some twenty thousand pages");
  const liver = at("肝里的细胞", "A cell in your liver");
  const read = at("天天都要翻", "works from certain pages");
  const brain = at("脑子里的细胞", "A cell in your brain");
  const same = at("脑子里的细胞", "has those same pages");
  const shut = at("平常根本不去翻", "and leaves them shut");
  const question = at("它怎么知道", "How does it know");
  const arrive = ease(t, cells, 1.18), hold = ease(t, books, .72);
  const close = ease(t, books + .45, 1.18);
  const left = ease(t, liver, 1.1), right = ease(t, brain, 1.21);
  const pair = ease(t, brain - .48, 1.54);
  const x = lerp(480, 247, pair);
  const flip = ease(t, read, .94);
  const turn = clamp((t - read - .78) / Math.max(.9, brain - read - 1.1)) * 2;
  const dusk = ease(t, next, card - next);

  c.drawImage(ground(), 0, 0, W, H);
  faded(c, 1 - close, () => {
    const positions = [[480, 253, 447], [97, 212, 312], [862, 337, 316],
      [191, 496, 241], [772, 28, 284], [490, 582, 247], [105,-68,205]];
    positions.forEach(([x, y, size], i) => {
      const s = size * lerp(.82, 1, arrive), v = y + sin(i * 3 + t * .6) * 3;
      animalCell(c, x, v, s, { t: t * .64 + i, angle: .04 * sin(i * 41 + t * .37) });
      if (i) faded(c, hold, () => volume(c, x, v, .36 * s, 0, 0, 0, 0));
    });
  });

  const enlarge = ease(t, liver + 1.05, .78);
  const liverY = 148 - 39 * enlarge + 2 * sin(t * .9);
  faded(c, left, () => {
    animalCell(c, x, liverY, 109 + 86 * enlarge, { shape: "liver", t });
  });
  faded(c, right, () => {
    neuron(c, 723, 94 + 2 * sin(t), 78, { t, length: 370, angle: -.09 });
    const opened = ease(t, same, .65);
    volume(c, 723, lerp(94, 364, opened), lerp(32, 193, opened), 0, 0, opened, ease(t, shut, .87));
    faded(c, opened, () => {
      const patch = new Path2D();
      patch.roundRect(639, 201, 168, 37, 18);
      fill(c, patch, wash(C.paper, .94));
      say(c, tr("神经细胞", "Nerve cell"), 723, 220, { size: 23, weight: 650 });
    });
  });

  const y = 253 + close * 28 + left * 83;
  faded(c, hold, () => volume(c, x, y, lerp(156 + close * 149, 193, left), flip, turn, left, 0));
  say(c, tr("肝细胞", "Liver cell"), x, 220, { size: 23, weight: 650, alpha: ease(t, liver + .71, .51) });
  const count = ease(t, number, .44) * (1 - ease(t, liver + .78, .43));
  say(c, tr("约 20,000 页", "About 20,000 pages"), 480, 57, { size: 42, weight: 700, alpha: count });
  const ask = ease(t, question, .7);
  say(c, "?", 480, 137, { size: 78, serif: true, weight: 600, alpha: ask });

  faded(c, dusk, () => {
    water(c, t);
    molecules(c, t);
    helix(c, t);
  });
}

function helix(c: Pen, t: number) {
  dna(c, u => [-60 + 1080 * u, 286 + 19 * cos(PI * 2 * u + .38 * t)], {
    seq: "GACTTGCCAATGTACAGACAGTATCGATGA", twist: 1, t: t * .51,
    strands: [mix(C.membrane, C.paper, .42), gilt], alpha: .83,
  });
}

// All leaves meet at x=0. The fore edge arches upwards as each sheet
// comes over. The two page blocks stay below it, with the tabs between.
function volume(c: Pen, x: number, y: number, width: number, open: number, turn: number, tabs: number, dust: number) {
  c.save();
  c.translate(x, y);
  c.scale(width / 200, width / 200);
  c.translate(-100 * (1 - open), -110);
  const cover = cos(PI * open);
  const face = (s: number) => {
    c.save();
    c.scale(s, 1);
    c.drawImage(cached("page-block", block), -4, -25, 222, 270);
    c.restore();
  };
  face(1);
  faded(c, tabs, () => {
    for (let j = 0; j < 3; j++) {
      const v = 24 + 36 * j;
      const band = `M189 ${v}l44 -1 -8 12 8 11 -44 2Z`;
      fill(c, band, ribbon);
      line(c, band, mix(C.ink, ribbon, .55), 1.4);
      line(c, `M201 ${v + 3}h26`, wash(C.paper, .6), 1);
    }
  });
  const leaf = (s: number, illustrated: boolean, rise = 0) => {
    if (Math.abs(s) < .002) return;
    c.save();
    c.transform(s, -rise, 0, 1, 0, 0);
    c.drawImage(cached(illustrated ? "liver-leaf" : "plain-leaf", () => page(illustrated)), -4, -25, 222, 270);
    c.restore();
  };
  if (open > 0) leaf(1, turn >= 1);
  if (cover < 0) {
    face(cover);
    leaf(cover, false);
  } else if (cover > 0) {
    c.save();
    c.transform(cover, -.1 * sin(PI * open), 0, 1, 0, 0);
    c.drawImage(cached("cloth", binding), -4, -25, 222, 270);
    faded(c, dust, () => c.drawImage(cached("dust", patina), -4, -25, 222, 270));
    c.restore();
  }
  if (turn > 0 && turn < 2) {
    const k = PI * (turn % 1);
    leaf(cos(k), false, sin(k) * .13);
  }
  c.restore();
}

const lid = new Path2D("M0 14Q57-13 193-1L194 206Q77 192 0 222Z");
function binding() {
  return plate(222, 270, c => {
    c.translate(4, 25);
    fill(c, lid, cloth);
    c.save();
    c.clip(lid);
    bloom(c, 179, 43, 128, 178, C.reporterA, .56, 66);
    bloom(c, 5, 171, 94, 231, C.ink, .68, 17);
    grain(c, lid, .73);
    c.restore();
    line(c, lid, C.ink, 2.3);
    line(c, "M11 12V217M16 9V216", C.ink, 1.48);
    line(c, "M25 19Q87 3 180 11V191Q85 184 25 201ZM29 23Q87 7 176 15V187Q85 180 29 197Z", gilt, 1.53);
    c.translate(104, 99);
    c.rotate(.32);
    for (let s = -1; s <= 1; s += 2) {
      const p = new Path2D();
      for (let i = -67; i <= 67; i++) p.lineTo(s * 25 * cos(i * PI / 58), i);
      line(c, p, gilt, 4.7);
    }
    for (let i = -60; i <= 60; i += 6) {
      const x = 25 * cos(i * PI / 58);
      line(c, `M${x} ${i}H${-x}`, gilt, 1.8);
    }
  });
}

function patina() {
  return plate(222, 270, c => {
    c.translate(4, 25);
    c.clip(lid);
    bloom(c, 84, 15, 139, 37, C.dead, .9, 43);
    bloom(c, 170, 97, 56, 162, C.dead, .7, 96);
    const rnd = brushRandom(13);
    for (let i = 0; i < 630; i++) {
      const x = 195 * rnd(), y = 204 * rnd() ** 3;
      dot(c, x, y, .24 + rnd() ** 4 * 2, wash(i % 3 ? C.paper : C.ink, .3 + rnd() * .54));
    }
  });
}

function block() {
  return plate(222, 270, c => {
    c.translate(4, 25);
    fill(c, "M0 34L210 9L211 222Q80 209 0 239Z", cloth);
    line(c, "M0 34L210 9L211 222Q80 209 0 239Z", C.ink, 2.6);
    for (let j = 5; j >= 0; j--) {
      c.save();
      c.translate(j * 2, j * 2.45);
      fill(c, lid, mix(gilt, C.paper, .7));
      line(c, lid, wash(edge, .83), .93);
      c.restore();
    }
  });
}

function page(illustrated: boolean) {
  return plate(222, 270, c => {
    c.translate(4, 25);
    fill(c, lid, C.paper);
    c.save();
    c.clip(lid);
    bloom(c, 0, 96, 34, 175, edge, .32, 31);
    bloom(c, 157, 173, 105, 78, C.energy, .14, 7);
    grain(c, lid, .31);
    c.restore();
    line(c, lid, edge, 1.66);
    line(c, "M21 26Q87 9 172 17M22 199Q88 179 171 186", edge, 1.16);
    const rnd = brushRandom(816);
    for (let j = 0; j < 13; j++) {
      if (illustrated && j < 8) continue;
      const y = 44 + j * 11.35, len = j === 12 ? 102 : 151;
      for (let u = 0; u < len; u += 5.1) {
        const v = y + .0011 * (u - 97) ** 2 - 10;
        line(c, `M${22 + u} ${v}l3.1 ${-rnd()}`, wash(C.ink, .44 + rnd() * .4), 2.2);
      }
    }
    if (illustrated) {
      animalCell(c, 98, 74, 98, { shape: "liver" });
      line(c, "M20 128Q43 122 65 122", ribbon, 4.8);
    }
  });
}
