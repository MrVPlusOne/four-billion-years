// The extra lock from the model becomes the article in the shop window.
// The balance weighs its value against the cells and food it costs.
import { tr } from "../../i18n";
import { crumbs } from "./patrol-art";
import { bloom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { animalCell } from "../cells";
import { mouse } from "../development/address-art";
import { animal } from "../dimensions/hearts-art";
import { C, cached, clamp, ease, faded, lerp, mix, say, wash } from "../kit";

const steel = mix(C.machine, C.ink, .54), brass = mix(C.energy, C.proton, .27);
const bronze = mix(brass, C.ink, .63), straw = mix(C.energy, C.paper, .53);

function metal(c: Pen, path: string, ink: string, x: number, y: number, w: number, h: number) {
  const d = new Path2D(path);
  fill(c, d, ink);
  c.save(); c.clip(d);
  bloom(c, x, y, w * .75, h, C.paper, .44, 6);
  bloom(c, x + w, y + h, w * .76, h * .73, C.ink, .42, 35);
  const cuts = new Path2D();
  for (let i = x; i < x + w + h; i += 4.3) {
    cuts.moveTo(i, y + h * .76);
    cuts.lineTo(i - h * .09, y + h);
  }
  hatch(c, d, cuts, wash(C.ink, .54));
  grain(c, d, .83); c.restore();
  line(c, d, C.ink, 2.4);
}

function lockPlate(gold: boolean) {
  return plate(112, 148, c => {
    c.translate(56, 74);
    const shackle = "M-31-9V-32C-31-70 31-70 31-32V-9";
    line(c, shackle, C.ink, 18);
    line(c, shackle, C.machine, 12);
    line(c, "M-35-23V-32Q-33-58-7-64", C.water, 3);
    metal(c, "M-42-21Q-50-21-50-12V50Q-50 60-40 60H40Q50 60 50 51V-12Q50-21 42-21Z",
      gold ? brass : C.machine, -50, -21, 100, 81);
    line(c, "M-45-15H45M-43 53H43", wash(C.paper, .69), 2.7);
    line(c, "M-46-10H47M-46 48H46", wash(C.ink, .51), 1.7);
    const hole = "M-6 21C-21 10-7-6 5 1Q21 10 6 21L11 40H-11Z";
    line(c, hole, wash(C.paper, .76), 3.2); fill(c, hole, C.ink);
    for (const x of [-39, 39]) dot(c, x, 19, 3.4, C.inkSoft);
  });
}

export function lock(c: Pen, x: number, y: number, w: number, gold = true) {
  c.drawImage(cached(gold ? "new lock" : "lock", () => lockPlate(gold)),
    x - w * .56, y - w * .74, w * 1.12, w * 1.48);
}

function tag(c: Pen, elephant: boolean) {
  c.translate(21, 14);
  line(c, "M29 57Q-13 32-9-1Q-2-10 8 0Q9 24 30 58", bronze, 2.4);
  c.translate(30, 57); c.rotate(-.32);
  const card = new Path2D("M-13-14H13L43 14V117H-43V14Z");
  fill(c, card, mix(straw, C.paper, .75)); line(c, card, bronze, 2);
  dot(c, 0, 1, 6, brass); dot(c, 0, 1, 3, bronze);
  line(c, "M0 0l-8-23", bronze, 1.9);
  for (let i = 0; i < 2; i++) faded(c, i ? .36 : 1, () => {
    if (elephant) animal(c, false, 0, 35 + i * 47, 61);
    else mouse(c, 0, -2, 37 + i * 44, .15, 0);
  });
  grain(c, card, .35);
}

function balance(c: Pen, tilt: number) {
  c.drawImage(cached("shop stand", () => plate(430, 203, q => {
    q.translate(215, 72);
    metal(q, "M-192 115L-178 92Q-29 90-25 43L-15-56H15L25 43Q29 90 178 92L192 115Z",
      brass, -192, -56, 384, 171);
    line(q, "M-178 108H178M-17 55H17", bronze, 3);
    metal(q, "M-194 111H194L205 126H-205Z", steel, -205, 111, 410, 15);
  })), 265, 270, 430, 203);
  const dx = Math.sqrt(240 ** 2 - tilt ** 2);
  for (const dy of [0, 44]) {
    const beam = `M${480 - dx} ${342 + dy - tilt}l${dx * 2} ${tilt * 2}`;
    line(c, beam, C.ink, dy ? 10 : 24); line(c, beam, steel, dy ? 6 : 19);
    line(c, beam, brass, dy ? 1 : 2);
  }
  for (const side of [-1, 0, 1]) {
    const x = 480 + side * dx, y = 342 + side * tilt;
    if (side) c.drawImage(cached("shop pan", () => plate(388, 154, q => {
      q.translate(194, 90);
      metal(q, "M-17-63H17L9 55H-9Z", brass, -17, -63, 34, 118);
      metal(q, "M-184-82Q-163-48-39-55L-24-45H24L39-55Q163-48 184-82Z", brass, -184, -82, 368, 37);
      line(q, "M-170-76H170", bronze, 2.7);
      line(q, "M-146-70H146", straw, 2.3);
    })), x - 194, y - 90, 388, 154);
    for (const dy of [0, 44]) {
      const r = dy ? 8 : side ? 12 : 19;
      dot(c, x, y + dy, r, C.ink); dot(c, x, y + dy, r - 2, brass);
      dot(c, x, y + dy, r * .53, bronze);
      line(c, `M${x - r * .32} ${y + dy + r * .26}l${r * .64} ${-r * .52}`, C.paper, 1.7);
    }
  }
  return dx;
}

function cell(c: Pen, t: number, x: number, damage: number, death: number, replace: number) {
  c.save(); c.translate(x, -49);
  const shrink = ease(death, 0, .83);
  faded(c, 1 - shrink, () => {
    animalCell(c, 0, 0, 106 - shrink * 36, { t });
    faded(c, damage, () => {
      const crack = "M-12-19L1-6L-6 2L10 15";
      line(c, crack, C.paper, 7); line(c, crack, C.ink, 3.8);
    });
  });
  faded(c, shrink * (1 - replace), () => {
    c.setLineDash([5, 6]);
    const rim = new Path2D(); rim.arc(0, 0, 48, 0, 7);
    line(c, rim, C.muted, 2); c.setLineDash([]);
    crumbs(c, 0, 9 + 18 * death, 88, .74 * death);
  });
  if (replace > .01) animalCell(c, 0, lerp(40, 0, replace), 106 * replace, { t });
  c.restore();
}

/** Positive tilt puts the price pan lower. */
export function shop(c: Pen, t: number, tilt: number, size: number,
  { tagOn = 1, hurt = 1, loss = 1, paid = 1, elephant = 0 }) {
  const dx = balance(c, tilt);
  const x = 480 - dx, y = 212 - tilt - .6 * size;
  const words = { size: 30, weight: 660 };
  say(c, tr("防住癌", "Protection from cancer"), x, 237 - tilt, words);
  say(c, tr("赔进去的细胞和力气", "Cells and energy spent"), 480 + dx, 237 + tilt, words);
  lock(c, x, y, size);
  faded(c, tagOn, () => {
    c.translate(x + .32 * size, y - .41 * size);
    c.rotate(-.21 + .061 * Math.sin(t * 2.4));
    const scale = Math.min(.8, size / 191);
    c.scale(scale, scale);
    for (const large of [false, true]) faded(c, large ? elephant : 1 - elephant, () => {
      const tagArt = cached(large ? "elephant tag" : "mouse tag", () => plate(152, 207, q => tag(q, large)));
      c.drawImage(tagArt, -21, -14, 152, 207);
    });
  });
  c.save(); c.translate(480 + dx, 210 + tilt);
  for (let j = 0; j < 3; j++) {
    const death = j === 1 ? ease(loss, 0, .34) : ease(loss, .53 + .11 * j, .24);
    cell(c, t + j, (j - 1) * 111, j === 1 ? hurt : ease(loss, .24, .26), death, clamp(2 * paid - .21 * j - .55));
  }
  c.restore();
}
