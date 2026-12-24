// The volunteers seen from the back, four on either side of the aisle.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, W, cached, camera, clamp, ease, faded, lerp, mix, say, wash } from "../kit";
import { glucose } from "../molecules";

const indigo = mix(C.membrane, C.ink, .67), amber = mix(C.energy, C.proton, .32);
const nickel = mix(C.membrane, C.paper, .42);
const sun = mix(C.energy, C.card, .86), dusk = mix(C.machine, C.ink, .5);
const panes = new Path2D("M0 -120H960V315H0Z");

function city(night: boolean) {
  return plate(W, 435, c => {
    c.translate(0, 120);
    const r = brushRandom(253);
    fill(c, panes, night ? indigo : mix(C.water, C.membrane, .21));
    for (let i = 0; i < 9; i++) {
      bloom(c, i * 135, 97, 207, 165, night ? C.membrane : sun, .33, 55 + i);
      bloom(c, i * 135, 166, 177, 65, night ? nickel : amber, .24, 7 + i);
    }
    for (let i = 0; i < 100; i++) {
      const x = W * r(), y = 265 * r() - 100;
      if (night) dot(c, x, y, .4 + r(), wash(sun, .7));
      else bloom(c, x, y, 22 + 145 * r(), 1 + 13 * r(), sun, .33, 570 + i);
    }
    c.save(); c.translate(0, -44);
    // The two layers share exactly the same building outlines.
    for (let j = 0; j < 2; j++) {
      const rng = brushRandom(403 + 81 * j);
      for (let x = -10; x < W;) {
        const height = 15 + (j ? 43 : 68) * rng() * clamp(Math.abs(x - 480) / 132), w = 7 + rng() * 41;
        const sky = new Path2D();
        sky.rect(x, 256 - height, w, height);
        sky.rect(x + w / 5, 251 - height, w / 3, 7);
        fill(c, sky, wash(night ? C.ink : indigo, .1 + j * .13 + .19 * rng()));
        x += w + 7 * rng();
      }
    }
    const towers = "M267 251V161H279V119H292V143H304V188H318V251ZM340 251V155H360V251ZM807 251L817 141H836L845 251Z";
    fill(c, towers, wash(night ? C.ink : indigo, .66));
    line(c, "M282 119V96M289 119V98M821 141V117M832 141V117", indigo, 1.6);
    for (let j = 0; j < 5; j++) {
      const x = 271 + 6 * j;
      line(c, `M${x} ${j < 2 ? 162 : j < 4 ? 120 : 144}V251`, wash(C.ink, .37), 1.6);
    }
    for (let i = 0; i < 4; i++) {
      const y = 141 + 26 * i;
      line(c, `M${817-i*2} ${y}L${838+i*2} ${y+26}M${836+i*2} ${y}L${815-i*2} ${y+26}`, wash(C.ink, .51), 1.8);
    }
    for (let i = 0; i < 400; i++) {
      const x = r() * W, y = 221 + r() * 35;
      line(c, `M${x} ${y}h${1 + r() * 3}`, wash(night ? sun : C.paper, .22 + .55 * r()), 1.3);
    }
    c.restore();
    fill(c, "M0 208H960V315H0Z", night ? mix(C.membrane, C.machine, .58) : mix(C.water, C.membrane, .3));
    bloom(c, 504, 241, 192, 38, sun, night ? .14 : .5, 65);
    for (let i = 0; i < 370; i++) {
      line(c, `M${r() * W} ${209 + r() * 106}h${2 + r() * 45}`, wash(sun, .055 + .28 * r()), .45 + 1.7 * r());
    }
    for (let i = 0; i < 68; i++) {
      const x = night ? 480 : 530, spread = Math.sin(i / 14) * 4;
      line(c, `M${x + spread - 64 * r()} ${211 + r() * 86}h${r()*63+5}`, wash(sun, .22 + r() * .36), r() * 1.3 + .4);
    }
    grain(c, panes, .29);
  });
}

function windowLight(c: Pen, t: number, night: number, raised: number) {
  c.save();
  c.translate(0, -110 * raised);
  c.drawImage(cached("morning", () => city(false)), 0, -120, W, 435);
  faded(c, night, () => c.drawImage(cached("evening", () => city(true)), 0, -120, W, 435));
  faded(c, 1 - ease(night, 0, .52), () => {
    const y = 106 + night * 55 + Math.sin(.36 * t) * 6;
    bloom(c, 530, y, 120, 86, C.energy, .25, 31);
    dot(c, 530, y, 32, sun);
  });
  faded(c, ease(night, .47, .53), () => {
    c.translate(480, 170 - 22 * night);
    fill(c, "M9 -27A28 28 0 1 0 24 15A24 24 0 0 1 9 -27Z", sun);
  });
  for (const x of [7, 229, 731, 953]) {
    line(c, `M${x} -120V315`, indigo, 10);
    line(c, `M${x + 3} -120V315`, mix(C.paper, indigo, .45), 3);
    line(c, `M${x + 14} -120V315`, wash(C.water, .13), 10);
  }
  fill(c, "M0 303H960V420H0Z", indigo);
  line(c, "M0 303H960", dusk, 11);
  line(c, "M0 299H960", C.paper, 2);
  c.restore();
}

function chair(c: Pen, i: number) {
  const height = [0, 9, -7, 4, 13, -3, 6, -1][i];
  const coat = mix(C.membrane, C.ink, .39 + .14 * (i % 3));
  c.save(); c.translate(0, height + 265); c.rotate([-.11, .23, -.39, 0, .28, -.23, .12, -.07][i]);
  c.translate(0, -265);
  const figure = new Path2D("M-39 307Q-42 274-18 269Q-8 266-10 254Q-19 246-17 230C-17 205 15 205 17 226Q20 249 10 254Q8 265 16 267Q38 271 40 305L38 322H-38Z");
  fill(c, figure, coat);
  fill(c, "M-11 259Q-17 254-19 242C-24 210-9 208 2 209Q24 210 18 239Q17 250 11 258Q2 254-11 259Z", indigo);
  if (i === 1 || i === 7) fill(c, "M-19 224Q-22 250-28 265Q-16 270-11 268L-6 271Q2 267 13 270L24 267Q19 256 18 232Z", indigo);
  if (i === 4) fill(c, "M-18 227Q-20 243-17 256Q-15 263-23 267Q-9 269-7 262L3 256Q15 269 23 267Q17 260 20 246L17 221Z", indigo);
  if (i === 3 || i === 6) dot(c, -9, 212, 10, indigo);
  line(c, "M-37 286Q-35 273-18 270M-17 220Q-13 213-6 212M12 214Q21 220 18 238M18 268Q33 272 36 279", wash(sun, .69), 1.4);
  grain(c, figure, .54);
  if (i === 1) {
    // A reader turns a little to the open pages on the right.
    line(c, "M20 282L32 278L34 251", indigo, 8);
    const book = "M10 234L26 240L45 232L47 259L29 267L13 261Z";
    fill(c, book, sun); line(c, book, indigo, 1.3);
    line(c, "M26 240L29 267M15 242l8 3m-7 3l8 3m7-6l11-5m-11 12l12-5", indigo, 1.2);
    dot(c, 44, 255, 4, amber);
  }
  if (i === 2) {
    line(c, "M-22 286L-29 263L-21 239", indigo, 11);
    dot(c, -19, 237, 8, indigo);
  }
  if (i === 4 || i === 5) {
    const s = i === 4 ? 1 : -1;
    c.scale(s, 1);
    fill(c, "M8 224Q17 221 18 231L24 238L18 239L18 247L11 255Z", mix(amber, indigo, .38));
    line(c, "M15 232h3M15 243l4 1", indigo, 1.4);
  }
  c.restore();
  const seat = new Path2D("M-45 362L-47 326Q-49 312-37 313L-37 299Q-37 287-25 286Q0 283 25 286Q37 286 37 299L37 313Q48 312 47 326L45 362Z");
  fill(c, seat, mix(indigo, C.paper, .21));
  c.save(); c.clip(seat);
  bloom(c, 18, 350, 52, 43, indigo, .82, 42 + i);
  bloom(c, -36, 289, 66, 17, C.paper, .26, 86);
  grain(c, seat, .52);
  c.restore();
  line(c, seat, C.ink, 2);
  line(c, "M-37 312L-34 359M37 312L34 359M-30 328L-31 299Q-31 292-23 292H25Q31 292 31 299L30 328", wash(sun, .38), 1.2);
}

function bag(c: Pen) {
  line(c, "M-17 357V148Q-17 140-8 140H-3Q6 140 0 148", indigo, 3.1);
  line(c, "M-16 350V151", C.paper, .95);
  const bag = new Path2D("M-11 154Q0 143 11 154L12 183L3 189H-3L-12 183Z");
  fill(c, bag, C.water);
  fill(c, "M-10 166Q0 168 10 166L11 182L2 188H-2L-10 182Z", mix(C.energy, C.paper, .37));
  line(c, bag, indigo);
  line(c, "M-7 155V181M5 173H10M6 177H10", wash(C.card, .9), 1.5);
  line(c, "M0 188V195M0 215V263Q-4 288 4 301", indigo, 3.3);
  line(c, "M0 215V263Q-4 288 4 301", C.paper, 1.5);
  fill(c, "M-5 193H5V217H-5Z", C.paper);
  line(c, "M-5 193H5V217H-5Z", indigo);
}

const seats = [81, 192, 311, 420, 540, 649, 768, 879];

function row(c: Pen, t: number, patients: number, drip: number) {
  seats.forEach((x, i) => {
    const side = i < 4 ? 1 : -1;
    faded(c, i === 3 ? 1 : patients, () => {
      c.translate(x, 0);
      c.drawImage(cached("chair" + i, () => plate(124, 180, q => {
        q.translate(62, -185);
        chair(q, i);
      })), -62, 185, 124, 180);
      if (i === 4) {
        const raise = 13 * Math.sin(4 * t);
        line(c, `M33 293Q47 287 40 ${250 + raise}`, indigo, 9);
        line(c, `M40 ${253 + raise}l-5 -10m6 8l1 -13m2 12l4 -9`, indigo, 3.6);
      }
    });
    faded(c, drip, () => {
      c.translate(x - side * 42, 0);
      c.scale(side, 1);
      c.drawImage(cached("IV", () => plate(40, 224, q => {
        q.translate(20, -136); bag(q);
      })), -20, 136, 40, 224);
      dot(c, 0, 196 + 17 * (t % 1) ** 2, 3, amber);
    });
  });
}

function steady(c: Pen, t: number, rise: number, count: number) {
  c.translate(0, 435 - 193 * rise);
  say(c, tr("输入的糖", "Sugar in"), 54, 0, { size: 24, weight: 650, align: "left" });
  glucose(c, 183, 0, 32, { t });
  for (let i = 0; i < 24; i++) {
    const k = ease(count - i, 0, 1.6);
    faded(c, k, () => {
      c.translate(218 + i * 29.3, -36 * (1 - k));
      const drop = "M0 -13C-2 -7-9 0-9 5A9 9 0 0 0 9 5C9 0 2 -7 0 -13Z";
      fill(c, drop, C.energy);
      line(c, drop, mix(amber, C.ink, .42));
      line(c, "M-5 2Q-7 7-2 9", sun, 1.7);
    });
  }
}

/** Leave the uniform input on screen when the measured rhythm appears below. */
export function ward(c: Pen, t: number, m: Moments) {
  const d = (zh: string, en: string) => m("drip", zh, en);
  const year = d("一九八八年", "In nineteen"), eight = d("八个健康人", "eight healthy people");
  const drip = d("给他们打点滴", "on a drip"), start = d("把糖送进血里", "ran sugar");
  const day = d("整整一天一夜", "for a whole day and night"), ask = d("你猜", "So was");
  const rise = ease(t, ask, 2.1), night = ease(t, day, Math.max(2.5, ask - day));
  const wide = ease(t, year - .18, eight - year + .51), reveal = ease(t, eight, .74);
  const open = ease(t, drip, .65), lift = 108 * (1 - ease(t, drip, start - drip + .34));
  const y = 367 + lift - 147 * rise + 51 * (1 - wide);
  c.save();
  c.beginPath(); c.rect(0, 0, W, y); c.clip();
  const near = 1.86 - .17 * ease(t, m("drip"), year - m("drip"));
  camera(c, lerp(420, 480, wide), lerp(198, 270 - lift, wide), lerp(near, 1, wide), () => {
    windowLight(c, t, night, rise);
    c.save(); c.translate(0, -129 * rise);
    row(c, t, reveal, open);
    c.restore();
  });
  c.restore();
  paperEdge(c, y);
  say(c, tr("1988 年", "1988"), 480, 69, { size: 45, weight: 650, serif: true, alpha: ease(t, year) * (1 - open) });
  faded(c, ease(t, start), () => steady(c, t, rise, 25 * clamp((t - start) / (ask - start))));
}

/** Let the picture above the plot run out into the same bare paper. */
export function paperEdge(c: Pen, y: number) {
  const edge = cached("paper edge", () => plate(W, 145, q => {
    for (let i = 0; i < 32; i++) {
      bloom(q, i * 32, 65, 82, 41 + 8 * Math.sin(i), C.paper, .83, i + 1);
      bloom(q, i * 32, 59, 73, 26, C.paper, .81, i + 55);
    }
  }));
  c.drawImage(edge, 0, y - 64, W, 145);
}
