// From outside the ticket window to the paper lying on its sill.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, camera, drawn, ease, faded, ground, mix, say, wash } from "../kit";
import { amber, bay, blue, glaze, light, rail, red, wan } from "./dock-art";

const wood = mix(C.proton, C.ink, .69), oldGold = mix(C.energy, wood, .56);
const enamel = mix(C.machine, blue, .45), ivory = mix(light, C.paper, .49);

function booth(c: Pen) {
  const wall = "M33 0H656V540H33Z";
  glaze(c, wall, blue, [499, 34, 229, 181, C.machine, .83], [152, 420, 238, 141, C.ink, .89]);
  for (let x = 46; x <= 665; x += 31) {
    line(c, `M${x} 0V540`, wash(C.ink, .49), 3);
    line(c, `M${x + 2} 0V540`, wash(C.paper, .13), 1);
  }
  const glass = "M107 368V108Q107 45 175 45H518Q583 45 583 108V368Z";
  glaze(c, glass, mix(amber, wood, .57), [356, 179, 208, 177, light, .82],
    [150, 329, 124, 144, wood, .81], [518, 237, 76, 196, wood, .8]);
  line(c, glass, C.ink, 29);
  line(c, glass, enamel, 20);
  line(c, glass, oldGold, 6);
  line(c, glass, light, 1.2);
  c.save();
  c.clip(new Path2D(glass));
  for (let i = 0; i < 4; i++) {
    for (const x of [103, 480]) {
      const y = i * 65 + 137;
      fill(c, `M${x} ${y}h102v53h-102Z`, wash(wood, .51));
      line(c, `M${x + 37} ${y + 27}h26`, light, 3.8);
    }
  }
  fill(c, "M256 132L183 363H536L439 133Z", wash(light, .24));
  bloom(c, 345, 186, 118, 150, light, .52, 71);
  c.restore();
  // A brass registry plaque above the glass, with room for the two profiles.
  const sign = "M136 54H555V190H136Z";
  glaze(c, sign, ivory, [372, 191, 194, 87, amber, .28]);
  line(c, sign, wood, 6);
  line(c, "M133 190H556M235 193V356M455 193V356", wood, 5);
  for (let i = 0; i < 4; i++) {
    fill(c, `M267 ${225 + i * 28}h158l-5 21H267Z`, wash(C.paper, .87));
    line(c, `M287 ${235 + i * 28}h78`, wash(wood, .54), 2);
  }
  fill(c, "M119 354L208 178H230L143 355ZM156 355L218 230L169 355ZM470 307L542 178H567L477 344Z", wash(ivory, .14));
  fill(c, "M62 409H631V392H62Z", wood);
  glaze(c, "M113 355H580L631 392H62Z", oldGold, [353, 376, 211, 48, light, .85]);
  fill(c, "M274 366L404 365L425 384L263 385Z", C.paper);
  line(c, "M428 370L476 379", red, 4);
  line(c, "M62 395H631", amber, 3.6);
  for (const x of [91, 523]) fill(c, `M${x} 404h81l-12 14h-17l-29 51h-7Z`, C.ink);
  line(c, "M0 9H667L632 28H46Z", C.ink, 12);
}

export function windowScene(c: Pen, t: number, m: Moments) {
  const pair = m("form", "两个人的记忆", "two people's memories");
  const one = m("form", "合到一个人身上", "into one person");
  const walk = m("form", "她们走过去", "They go over");
  const move = ease(t, m("form") + .32, walk - m("form") + .86);
  camera(c, 480 - 78 * move, 270 - 28 * move, 1 + .19 * move, () => {
    bay(c, t, true);
    rail(c);
    c.drawImage(cached("window", () => plate(673, 540, booth)), 0, 0, 673, 540);
    const merge = ease(t, one, 1.08);
    for (const side of [-1, 1]) faded(c, ease(t, pair, .56), () => {
      c.translate(345 + side * 86 * (1 - merge), 123);
      const profile = "M-18 47L-17 25C-62 -15 -23 -61 11 -45Q30 -39 29 -17L41 -1L31 2L29 16Q28 28 11 25L13 47Z";
      fill(c, profile, ivory);
      line(c, profile, mix(side > 0 ? red : blue, wood, merge), 6);
    });
    wan(c, 839 - 90 * move, 126 + 3 * Math.sin(t), .563, true, false);
    wan(c, 628 - 92 * move, 179, .554, false, false, 0, true);
  });
}

function pencil(c: Pen) {
  const path = "M10 5L55 -10H294V19H56Z";
  glaze(c, path, red, [115, -5, 215, 8, C.proton, .9], [195, 16, 154, 9, wood, .85]);
  line(c, path, wood, 1.6);
  fill(c, "M10 5L55 -10Q68 -8 63 -2Q74 5 64 11Q72 17 56 19Z", light);
  fill(c, "M10 5L27 -1L29 10Z", C.ink);
  line(c, "M65 -2H288M68 11H289", wash(ivory, .62), 2);
  fill(c, "M274 -11H298V19H274Z", oldGold);
  for (let i = 0; i < 4; i++) line(c, `M${275 + i * 6} -10v28`, i % 2 ? wood : light, 1.6);
}

function desk(c: Pen) {
  c.drawImage(ground("night"), 0, 0, 960, 540);
  const rand = brushRandom(421);
  for (let y = -100; y < 540; y += 124) {
    const d = new Path2D(`M0 ${y}l960 36v122L0 ${y + 122}Z`);
    glaze(c, d, wood, [432, y + 60, 491, 196, amber, .72], [956, y + 80, 267, 204, C.ink, .57]);
    for (let i = 0; i < 39; i++) {
      const x = rand() * 960;
      line(c, `M${x} ${y + 8 + rand() * 109 + x * .04}q110 -4 302 11`, wash(i % 5 ? C.ink : light, .11), .5 + 1.8 * rand());
    }
  }
  const form = new Path2D("M128 28L813 23L839 480L113 485Z");
  fill(c, form, ivory);
  bloom(c, 473, 205, 264, 153, C.paper, .83, 416);
  grain(c, form, .2);
  line(c, "M163 57L785 53M152 451H791", oldGold, 1.3);
  c.translate(734, 426);
  c.rotate(-1.14);
  pencil(c);
}

export function formScene(c: Pen, t: number, m: Moments) {
  const f = (zh: string, en: string) => m("form", zh, en);
  const mother = f("母亲的名字", "There are two boxes"), boxes = f("有两栏", "two boxes");
  const each = f("一位林晚", "one for each"), below = f("再往下", "And below that");
  const child = f("请给孩子起个名字", "please give the child a name");
  const look = ease(t, below, 1.78);
  camera(c, 477, 238 + 31 * look, 1.13 - .13 * look, () => {
    c.drawImage(cached("desk", () => plate(960, 540, desk)), 0, 0, 960, 540);
    const letters = { size: 34, weight: 590, color: C.ink, halo: false };
    say(c, tr("母亲", "Mother"), 474, 114, { ...letters, alpha: ease(t, mother) });
    for (const [i, x] of [193, 494].entries()) {
      const d = new Path2D();
      d.roundRect(x, 164, 266, 77, 3);
      faded(c, ease(t, boxes + i * .15), () => {
        const k = ease(t, each + i * .44);
        const ink = i ? red : blue;
        line(c, d, mix(C.inkSoft, ink, k), 2.8 + 1.7 * k);
        say(c, tr("林晚", "Lin Wan"), x + 133, 203, { ...letters, size: 38, color: ink, alpha: k });
      });
    }
    say(c, tr("孩子的名字", "Child's name"), 476, 317, { ...letters, alpha: ease(t, child) });
    drawn(c, "M239 396H713", 474, ease(t, child + .2, .7), C.inkSoft, 2.5);
  });
}
