import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { brown, ember } from "../battery/brownfat-art";
import { oval } from "../cells-art";
import { child } from "../development/ending-child";
import type { Moments } from "../film";
import { C, W, H, cached, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { escaping } from "./small-bird";
import { walker } from "./small-wall";

const cinnamon = mix(C.proton, C.selfish, .61), umber = mix(brown, C.ink, .53);
const cream = mix(C.paper, C.energy, .2);
const { sin } = Math;

function squares(c: Pen, unit: number, area: number, ratio: number) {
  say(c, tr("每公斤体重的皮肤面积", "Skin area per pound"), 480, 48, { size: 30, weight: 640, alpha: unit });
  c.save();
  c.translate(723, 238);
  walker(c, 0, 0);
  c.restore();
  for (const baby of [true, false]) {
    const x = baby ? 250 : 723;
    say(c, baby ? tr("新生儿", "Newborn") : tr("成人", "Adult"), x, 268, { size: 23, weight: 550 });
    faded(c, baby ? ratio : area, () => {
      const side = 85 * (baby ? Math.sqrt(2.5) : 1);
      // Identical little skin textures at the same pitch on both samples.
      const skin = cached("skin sample", () => plate(150, 150, p => {
        const r = brushRandom(712);
        const d = new Path2D("M0 0H150V150H0Z");
        fill(p, d, mix(C.proton, C.paper, .43));
        bloom(p, 44, 19, 64, 81, C.paper, .4, 76);
        bloom(p, 77, 132, 68, 30, cinnamon, .48, 30);
        for (let i = 0; i < 123; i++) dot(p, 150 * r(), 150 * r(), .3 + 1.1 * r(), wash(brown, .57));
        grain(p, d, .45);
      }));
      c.drawImage(skin, 0, 0, skin.width * side / 150, skin.height * side / 150, x - side / 2, 435 - side, side, side);
      c.strokeStyle = umber;
      c.lineWidth = 2;
      c.strokeRect(x - side / 2, 435 - side, side, side);
      if (baby) {
        c.setLineDash([5, 4]);
        c.strokeStyle = wash(umber, .68);
        c.strokeRect(x - side / 2, 350, 85, 85);
      }
    });
  }
  faded(c, ratio, () => {
    say(c, tr("2–3 倍", "2–3×"), 486, 368, { size: 48, weight: 720, color: mix(cinnamon, C.ink, .25) });
  });
}

// Turn the infant onto its side in the same basket. The near shoulder
// overlaps the chin and the wrap comes only as far as the lower back.
function backView(c: Pen, heat: number) {
  c.drawImage(cached("shoulders", () => plate(490, 306, p => {
    p.translate(-225, -80);
    const skin = mix(C.proton, C.paper, .53);
    const back = new Path2D("M383 271Q422 243 435 206L485 175Q519 190 545 182C592 167 622 191 658 229L695 277Q645 287 605 326L566 371Q513 337 470 326Q444 317 397 322Z");
    fill(p, back, skin);
    p.save(); p.clip(back);
    bloom(p, 477, 242, 101, 80, cinnamon, .64, 86);
    bloom(p, 533, 285, 78, 58, cream, .83, 77);
    bloom(p, 633, 294, 96, 70, cinnamon, .58, 61);
    bloom(p, 595, 191, 82, 44, cream, .76, 12);
    line(p, "M479 259Q506 270 523 308M523 221Q573 225 620 275M545 200Q589 182 614 206", wash(umber, .32), 3);
    grain(p, back, .5);
    p.restore(); line(p, back, wash(umber, .62), 1.6);
    const head = new Path2D("M266 191C285 118 406 40 467 139Q502 170 495 220C490 258 457 279 418 300Q354 351 303 301Q248 250 266 191Z");
    fill(p, head, skin);
    p.save(); p.clip(head);
    bloom(p, 385, 170, 121, 74, umber, .74, 82);
    bloom(p, 442, 153, 80, 62, cream, .75, 39);
    bloom(p, 351, 281, 110, 68, cinnamon, .65, 22);
    bloom(p, 438, 265, 68, 67, skin, .76, 21);
    const rand = brushRandom(351);
    for (let i = 0; i < 510; i++) {
      const x = 272 + rand() * 202, y = 101 + rand() * 122 + (x - 363) ** 2 * .003;
      line(p, `M${x} ${y}q-10 -12 ${(x - 319) * .22} -37`, wash(umber, rand() * .19), 1.3);
    }
    grain(p, head, .46);
    p.restore(); line(p, head, wash(umber, .5), 1.7);
    fill(p, "M326 274Q296 254 314 232C328 217 347 239 349 259Q355 290 326 274", skin);
    line(p, "M347 263Q348 232 326 229C305 229 309 255 324 265Q332 273 337 267M320 249Q316 235 328 239Q343 246 332 257", wash(cinnamon, .73), 3);
    const fold = "M331 317Q409 299 469 325Q502 333 568 369Q615 296 695 277";
    fill(p, "M329 316Q409 299 469 325Q424 316 386 332Q344 345 329 316Z", mix(C.water, C.membrane, .55));
    p.lineCap = "round";
    line(p, fold, mix(C.membrane, C.ink, .37), 13);
    line(p, fold, C.water, 7);
  })), 225, 80, 490, 306);
  c.save();
  c.translate(550, 236); c.rotate(-.31); c.scale(.72, .72); c.translate(-575, -212);
  faded(c, .81, () => fat(c, heat));
  c.restore();
}

function fat(c: Pen, heat: number) {
  c.drawImage(cached("lobules", () => plate(182, 179, p => {
    const rand = brushRandom(505);
    // A section through the skin, with lobules at the nape
    // connected to the larger deposit between the shoulder blades.
    const section = new Path2D(`M13 71Q22 14 63 16C96 13 119 61 158 102Q177 134 144 157Q110 175 72 130Z`);
    fill(p, section, wash(mix(cream, C.proton, .38), .55));
    line(p, "M14 71Q17 21 62 16Q91 10 122 61", cream, 2);
    const patch = new Path2D(`M30 71Q22 60 39 39Q53 29 60 40Q75 32 80 49Q96 48 106 64
      Q127 72 134 93Q152 100 142 119Q140 136 126 135Q109 154 97 134
      Q83 138 82 121Q62 114 76 103Q59 102 67 90Q77 78 66 72Q48 68 46 83Q28 89 30 71Z`);
    fill(p, patch, brown);
    p.save();
    p.clip(patch);
    for (let i = 0; i < 368; i++) {
      const x = rand() * 154, y = rand() * 154, r = 4 + 4 * rand();
      dot(p, x, y, r, mix(brown, rand() > .5 ? C.paper : C.proton, .08 + .28 * rand()));
      line(p, oval(x, y, r), wash(umber, .62), 1);
    }
    grain(p, patch, .71);
    p.restore();
    line(p, patch, umber, 1.6);
    bloom(p, 132, 120, 37, 22, C.water, .18, 71);
  })), 492, 123, 182, 179);
  faded(c, heat, () => {
    for (const [x, y, r] of [[547, 178, 52], [601, 223, 80]]) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, wash(cream, .9));
      g.addColorStop(.57, wash(ember, .62));
      g.addColorStop(1, wash(C.proton, 0));
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
  });
}

function quilt(c: Pen, layer: number) {
  c.save();
  c.translate(541 * (1 - layer), 125 * (1 - layer));
  c.rotate(-.12 * (1 - layer));
  c.drawImage(cached("quilt", () => plate(616, 503, p => {
    const edge = "M51 535Q8 442 46 353C80 290 166 187 197 152Q287 43 369 49C500 55 564 119 642 186";
    const wrap = new Path2D(edge + "V535Z");
    fill(p, wrap, mix(C.energy, cinnamon, .52));
    p.save();
    p.clip(wrap);
    bloom(p, 214, 178, 126, 155, cream, .77, 56);
    bloom(p, 193, 347, 151, 131, cinnamon, .54, 27);
    bloom(p, 449, 344, 194, 161, umber, .46, 193);
    bloom(p, 301, 446, 125, 131, C.energy, .44, 121);
    const folds = "M105 329C147 266 267 180 397 194Q251 211 105 329M74 428C192 280 367 293 471 244Q284 337 74 428M282 562Q380 354 513 352Q452 383 282 562";
    fill(p, folds, wash(umber, .33));
    line(p, edge, cream, 90);
    line(p, edge, cinnamon, 62);
    line(p, edge, cream, 53);
    p.setLineDash([5, 6]);
    line(p, edge, umber, 35);
    p.setLineDash([]);
    line(p, edge, cream, 29);
    for (let i = 0; i < 23; i++) {
      const x = -76 + i * 34;
      const check = `M${x} 0c134 214 74 320 257 514M-75 ${x}q332-124 712-73`;
      line(p, check, wash(cream, i % 3 ? .22 : .36), i % 3 ? 1 : 6);
    }
    grain(p, wrap, .68);
    p.restore();
    line(p, edge, umber, 2);
  })), 365, 62, 616, 503);
  c.restore();
}

// The swaddled child from the development film. Elizabeth's CC0 photograph
// https://commons.wikimedia.org/wiki/File:Newborn_baby_sleeps_in_a_basket.jpg
export function nursery(c: Pen, t: number, m: Moments) {
  const n = (zh: string, en: string) => m("baby", zh, en);
  const small = n("个子小", "They're small"), unit = n("每一公斤", "for every pound");
  const skin = n("皮肤的面积", "they have two"), times = n("两三倍", "two or three times");
  const loss = n("热跑得快", "Heat gets away"), back = n("他们背上", "on their backs");
  const name = n("褐色的脂肪", "brown fat"), burn = n("烧出热来", "to make heat");
  const cold = n("天一冷", "when it gets cold"), switchOn = n("自己烧起来", "switches itself on");
  const cover = n("给孩子多穿一点", "put another layer");
  const away = Math.max(loss, times + 2.2);
  // Keep the full oval inside the painting whenever its edges are in view.
  const chart = ease(t, small + .36, 1.3) * (1 - ease(t, away + .22, 1.22));
  const crop = ease(t, small, .36) * (1 - ease(t, away + 1.44, .36));
  const show = during(t, back, cover + .22, .68), layer = ease(t, cover, 1.35);
  const heat = .28 * ease(t, burn, .9) + .72 * ease(t, switchOn, .91);
  const winter = ease(t, cold, .77) * (1 - ease(t, switchOn, 1.54));

  c.drawImage(ground(), 0, 0, W, H);
  c.save();
  c.translate(lerp(480, 250, chart), lerp(270, 156, chart));
  const size = lerp(1, .335, chart);
  c.scale(size, size);
  c.translate(-480, -270);
  c.save();
  c.clip(oval(480, 270, lerp(665, 441, crop), lerp(492, 255, crop), .137));
  child(c, t - m("baby"));
  c.fillStyle = wash(C.membrane, winter * .48);
  c.fillRect(0, 0, W, H);
  const visible = ease(t, loss, .69) * (1 - .88 * show) * (1 - layer);
  escaping(c, t, 484, 255, 203, 127, visible);
  faded(c, show, () => {
    backView(c, heat * (.94 + .06 * sin(2.1 * t)));
  });
  if (layer > 0) quilt(c, layer);
  c.restore();
  c.restore();
  // Clear the two samples while the basket is still in its own column.
  faded(c, during(t, small + 1.27, away + .46, .44), () => {
    squares(c, ease(t, unit, .49), ease(t, skin, .55), ease(t, times, .67));
  });
  faded(c, during(t, name, cover, .63), () => {
    c.drawImage(cached("brown label", () => plate(298, 116, p => {
      bloom(p, 151, 58, 102, 32, C.paper, .97, 101);
      bloom(p, 147, 56, 95, 29, C.paper, .89, 14);
    })), 608, 26, 298, 116);
    const d = "M565 222L661 84H677";
    line(c, d, C.paper, 6);
    line(c, d, umber, 2);
    say(c, tr("褐色脂肪", "Brown fat"), 765, 84, { size: 28, weight: 700, color: umber });
  });
}
