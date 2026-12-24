import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell } from "../cells";
import { fission, lobes } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { contact, face } from "./devil-art";
import { bush } from "./devil-night";

// The same cell in section, stained brick red so we can follow the graft
// all the way through cytokinesis in the host's blue tissue.
export function cancer(c: Pen, t: number, x: number, y: number, size: number, divide = 0, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size / 100, size / 100);
  const { k, neck, gap } = fission(divide);
  const body = lobes(50 + 24 * k, 45 - 11 * k, neck, gap, (1 - k) * (3.2 + 1.1 * Math.sin(t)), true);
  line(c, body, C.paper, 8);
  animalCell(c, 0, 0, 100, { t, divide });
  fill(c, body, wash(C.selfish, .52));
  line(c, body, C.selfish, 3.5);
  c.restore();
}

function tissue(c: Pen) {
  const section = cached("cheek", () => plate(960, 540, p => {
    p.drawImage(ground("water"), 0, 0, 960, 540);
    const rand = brushRandom(52);
    for (let i = 0; i < 4; i++) {
      const x = 395 + 108 * i;
      for (let j = -1; j < 8; j++) {
        if (i < 2 && j >= 2 && j <= 4) continue;
        const y = j * 85 + 15 * (i % 2);
        animalCell(p, x + rand() * 16, y, 89 + rand() * 16, { t: j + i, angle: rand() - .5, alpha: .68 });
      }
    }
    for (let i = -1; i < 7; i++) {
      const x = 309 + rand() * 23;
      if (i === 2 || i === 3) continue;
      animalCell(p, x, 39 + i * 89, 107, { shape: "skin", angle: 1.61 + rand() * .13, t: i });
    }
    bloom(p, 108, 236, 164, 420, C.machine, .25, 57);
    bloom(p, 150, 260, 226, 132, C.paper, .45, 19);
    bloom(p, 893, 240, 108, 353, C.paper, .57, 97);
    grain(p, new Path2D("M0 0H960V540H0Z"), .24);
  }));
  c.drawImage(section, 0, 0, 960, 540);
}

function transfer(c: Pen, t: number, m: Moments, grow: number) {
  const s = (zh: string, en: string) => m("bite", zh, en);
  const attack = s("咬上一口", "One bite"), live = s("活的癌细胞", "living cancer cells");
  const mouth = s("就从这张嘴", "go from this mouth"), enter = s("进了那张脸", "into that face");
  const snap = ease(t, attack, .54), close = ease(t, live, 1.67);
  const section = ease(t, enter + .17, .84);
  const cx = 480 + 52 * close, cy = 270 + 14 * close, zoom = 1 + .62 * close;
  if (section < 1) {
    bush(c, t);
    camera(c, cx, cy, zoom, () =>
      contact(c, t, 1, snap, ease(t, attack + .22, .51), true));
  }
  faded(c, section, () => tissue(c));
  for (let i = 0; i < 3; i++) {
    const cross = ease(t, mouth + .11 * i, enter - mouth + .08);
    const u = t * 1.81 + i * 4;
    // Start in mouth coordinates so the cells travel and enlarge with
    // the tumour, then follow them into the magnified cheek.
    const source = 480 + (504 + 9 * (i % 2) - cx) * zoom;
    const y = lerp(270 + (294 + (i - 1) * 29 - cy) * zoom, 259 + (i - 1) * 80, section);
    const target = lerp(607 + 14 * (i % 2), 488 - 29 * i, section);
    const x = lerp(source, target, cross) + Math.sin(u) * 2;
    const divide = ease(t, grow + .07 * i, .76);
    const size = lerp(25.3 * zoom, 93, section);
    faded(c, ease(t, live + i * .12, .44), () =>
      cancer(c, u, x, y - 6 * Math.sin(cross * Math.PI) + Math.cos(u) * 2, size, divide, .11 * (i - 1)));
  }
  say(c, tr("癌细胞", "Cancer cells"), 170, 260, { size: 28, weight: 680, halo: false, alpha: ease(t, live, .64) * (1 - ease(t, enter, .37)), color: C.paper });
}

// Frontal view, after the public-domain engraving in Encyclopædia Britannica, 1911.
// https://commons.wikimedia.org/wiki/File:EB1911_Marsupialia_-_Skull_of_the_Tasmanian_Devil.jpg
function bone(c: Pen) {
  const tile = cached("sarcophilus", () => plate(336, 250, p => {
    p.scale(.5, .5);
    const edge = mix(C.ink, C.dead, .34);
    const skull = new Path2D(`M6 182Q9 118 63 123Q86 99 107 102Q53 185 163 108Q148 84 171 60L152 59
      C209 18 224-9 333 10C420-6 479 22 510 57L487 61Q520 84 492 104Q595 173 564 105
      Q583 103 607 122Q663 125 666 197Q660 229 633 254L580 229L606 258L591 291Q641 324 566 354
      L498 419Q382 515 266 485Q218 477 169 433L81 358Q34 320 73 289L65 253Q9 233 6 182Z`);
    fill(p, skull, mix(C.dead, C.paper, .34));
    p.save();
    p.clip(skull);
    bloom(p, 329, 174, 279, 170, C.paper, .91, 19);
    bloom(p, 293, 423, 257, 44, C.dead, .62, 44);
    grain(p, skull, 1);
    p.restore();
    line(p, skull, edge, 6);
    fill(p, "M283 96Q295 41 336 49Q375 37 386 105Q382 121 332 140Q286 123 283 96M193 252Q336 155 478 247L452 324Q337 355 214 328Z", edge);
    for (const sign of [1, -1]) {
      p.save();
      p.translate(334, 0);
      p.scale(sign, 1);
      fill(p, "M118 196Q104 97 66 45Q114 121 124 161L141 130Q169 215 204 222L175 259L127 243ZM197 226Q286 179 299 216Q303 245 280 238Q255 218 197 226", edge);
      line(p, "M209 225L251 254L215 311Q226 355 273 324M72 318L117 276L157 331Q127 401 89 409", edge, 5);
      fill(p, "M61 218Q41 126 84 153L108 163Q110 278 78 283L65 266Z", C.paper);
      for (let i = 0; i < 4; i++) {
        const x = 100 + 24 * i, y = 187 + 16 * i;
        fill(p, `M${x} ${y}q36 17 24 47l-16 12 -19 -16Z`, C.paper);
        line(p, `M${x} ${y}q36 17 24 47l-16 12 -19 -16Z`, edge, 3);
        line(p, `M${x - 10} ${y + 146}q34 -72 51 -55l-6 49 -21 13 -9 -40`, edge, 4);
      }
      const fangs = "M67 160Q85 146 110 162Q111 222 93 271Q74 306 70 245Z M40 389L64 315Q79 280 86 336Q77 426 52 414Z";
      fill(p, fangs, C.paper);
      line(p, fangs, edge, 5);
      for (let i = 0; i < 3; i++) {
        const front = `M${i * 21} 192l4 -40 14 -2 8 49Z M${i * 16} 345l17 -6 -3 47 -10 -6Z`;
        fill(p, front, C.paper);
        line(p, front, edge, 3);
      }
      p.restore();
    }
  }));
  c.drawImage(tile, 47, 163, 249, 185);
}

function family(c: Pen, t: number, m: Moments, all: number) {
  const s = (zh: string, en: string) => m("bite", zh, en);
  const original = s("一只袋獾身上", "in one devil");
  const cell = s("一个细胞的后代", "one single cell"), death = s("早就死了", "long dead");
  const present = s("那个细胞的后代", "That cell's descendants"), living = s("还活着", "still alive");
  const root = Math.min(original, cell);
  const reach = ease(t, all + .35, Math.max(.84, root - all - .20));
  const gone = ease(t, death, .91), pulse = ease(t, present, living - present + .35);
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, ease(t, original, .69) * (1 - gone), () => face(c, 164, 237, 254, 2, false));
  faded(c, gone, () => bone(c));
  // Read back from three hosts to their common ancestor, then let the
  // daughters divide once more while the ancestral animal disappears.
  const fade = mix(C.selfish, C.dead, gone * .58);
  const branches = [
    "M658 103C579 103 554 210 474 222Q430 256 393 256",
    "M658 264C574 264 537 228 474 222",
    "M658 425C526 425 497 256 393 256",
  ];
  branches.forEach((path, i) => {
    const y = 103 + i * 161, x = 659;
    const u = Math.sin(t * 1.7 + i);
    faded(c, ease(t, all + i * .09, .62), () => {
      drawn(c, path, i === 1 ? 190 : 330, reach, fade, 4);
      faded(c, pulse, () => line(c, path, C.selfish, 4));
      c.save();
      c.translate(x + 150, y - 6 + u);
      c.scale(-1, 1);
      face(c, 0, 0, 172, i);
      c.restore();
      line(c, `M${x} ${y}Q${x + 78} ${y + 22} ${x + 104} ${y + 18}`, wash(C.selfish, .57), 1.6);
      cancer(c, t + i, x, y, 72 + 3 * u, ease(t, living + i * .14, .8), .12 * (i - 1));
    });
  });
  drawn(c, "M393 256H270", 123, ease(reach, .88, .12), fade, 4);
  faded(c, ease(reach, .45, .23), () => {
    cancer(c, t, 568, 151, 36);
    cancer(c, t + .7, 555, 243, 36);
    cancer(c, t + .95, 538, 353, 36);
  });
  faded(c, ease(t, cell, .63), () => {
    cancer(c, t, 352, 256, 83);
    say(c, tr("一个细胞", "One cell"), 352, 336, { size: 25, weight: 650, color: C.selfish });
  });
}

export function bite(c: Pen, t: number, m: Moments) {
  const grow = m("bite", "在那里接着长", "carry on growing");
  // Even in a brisk reading leave time to see all six daughters.
  const all = Math.max(m("bite", "所有这些肿瘤", "All of these tumors"), grow + 2.4);
  const lineage = ease(t, all, .71);
  if (lineage < 1) transfer(c, t, m, grow);
  faded(c, lineage, () => family(c, t, m, all));
}
