import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, camera, ease, faded, ground, mix, through, wash } from "../kit";
import { fish } from "../replicators/eye-art";

const sky = mix(C.membrane, C.water, .73), wood = mix(C.energy, C.ink, .7);
const orange = mix(C.energy, C.proton, .67), gold = mix(C.paper, C.energy, .46);

// Eastern bluebird, after iNaturalist photo 772788070 (CC0).
// The feet stay on the same twig as the bill dips towards the nest.
const plumage = (male: boolean) => cached("bluebird" + male, () => plate(408, 471, c => {
  const r = brushRandom(915);
  const blue = male ? C.membrane : mix(C.machine, C.dead, .36);
  const breast = male ? orange : mix(orange, C.dead, .39);
  const navy = mix(blue, C.ink, .51);
  const bird = new Path2D(`M69 449Q68 427 105 371L127 279C152 177 193 123 227 81
    Q255 34 290 39C319 34 347 69 351 95L381 110L345 108Q329 131 326 167
    C326 267 308 297 244 325L226 326Q212 343 189 339Q164 343 141 389L97 452L83 442Z`);
  fill(c, bird, C.paper);
  c.save(); c.clip(bird);
  bloom(c, 241, 184, 103, 129, breast, .94, 13);
  bloom(c, 259, 194, 82, 103, breast, .69, 42);
  bloom(c, 157, 352, 108, 40, C.machine, .59, 19);
  fill(c, "M218 84C282 101 254 121 342 129L383 116L361 125L368 16H187L52 342L60 479L147 427L182 342Q236 295 241 202Z", blue);
  bloom(c, 345, 105, 83, 22, C.water, .67, 24);
  bloom(c, 258, 41, 75, 42, sky, .53, 63);
  const wing = new Path2D("M96 384Q143 179 222 127C239 109 304 124 291 163C280 205 222 258 96 384Z");
  fill(c, wing, blue);
  bloom(c, 175, 176, 87, 75, sky, .54, 17);
  bloom(c, 152, 276, 49, 103, navy, .76, 72);
  for (let j = 0; j < 7; j++) {
    line(c, `M${181 + 10 * j} ${191 + j * 7}Q${133 + j * 8} ${264 + j * 6} ${93 + j * 5} ${381 - j * 5}`, wash(navy, .67), 5.2);
    line(c, `M${184 + 10 * j} ${194 + j * 7}Q${136 + j * 8} ${264 + j * 6} ${96 + j * 5} ${381 - j * 5}`, wash(sky, .82), 2.1);
  }
  for (let j = 0; j < 1460; j++) {
    const x = 92 + 256 * r(), y = r() * 366 + 32;
    const w = x < 267 ? -5 - r() * 9 : -r() * 4;
    line(c, `M${x} ${y}q-1 6 ${w} ${6 + r() * 9}`, wash(j % 3 ? C.paper : navy, r() * .43), 1.4);
  }
  fill(c, "M339 94Q364 97 388 112L336 105Z", C.ink);
  line(c, "M335 101L383 111M229 105Q249 113 262 133M70 449L137 343", sky, 2.6);
  grain(c, bird, .42); c.restore();
  line(c, bird, C.ink, 3);
  line(c, "M111 360Q217 254 231 229M259 83Q285 90 305 86", navy, 3.2);
  line(c, "M291 98Q310 118 328 95", gold, 2.9);
  dot(c, 311, 89, 13.5, navy);
  dot(c, 312, 89, 10.3, C.ink); dot(c, 315, 85, 3.5, C.paper);
}));

export function bluebird(c: Pen, x: number, y: number, size: number, male: boolean, tilt: number, food = 0) {
  c.save(); c.translate(x, y); c.scale(male ? size : -size, size);
  // The shanks flex, but a bird gripping the branch keeps its claws still.
  for (const [hip, toe, level] of [[-53, -32, -8], [-11, 15, 1]]) {
    const hx = hip * Math.cos(tilt) + 62 * Math.sin(tilt);
    const hy = hip * Math.sin(tilt) - 62 * Math.cos(tilt);
    const leg = `M${hx} ${hy}L${toe - 7} ${level - 23}L${toe} ${level}`;
    line(c, leg, C.ink, 7.6); line(c, leg, C.machine, 4.4);
    c.save(); c.translate(toe, level);
    const toes = "M-15 11Q-14 -3 0 0Q14 0 19 14M3 2Q7 6 7 14M6 2Q17 0 25 9";
    line(c, toes, C.ink, 4.1); line(c, toes, C.machine, 2.1);
    c.restore();
  }
  c.rotate(tilt); c.translate(-243, -370);
  if (food > 0) {
    // Pivot at the bill. The head reaches the gape first, then the tail
    // travels the length of the same curve into the nestling's mouth.
    c.save();
    c.translate(360, 102); c.rotate(-.78 * tilt); c.translate(-360, -102);
    const grub = new Path2D("M353 145C361 123 347 99 360 102Q371 101 379 124T410 130");
    const swallowed = 118 * (1 - food), width = Math.min(1, 8 * food);
    c.setLineDash([120, 120]); c.lineDashOffset = -swallowed;
    line(c, grub, C.ink, 18 * width); line(c, grub, mix(C.energy, C.ok, .44), 13 * width);
    c.lineCap = "butt"; c.setLineDash([2, 118]);
    for (let d = 72 + swallowed; d < 114; d += 9) {
      c.lineDashOffset = -d;
      line(c, grub, wood, 12);
    }
    dot(c, 410, 130, 7 * ease(food, .88, .12), wood);
    c.restore();
  }
  c.drawImage(plumage(male), 0, 0, 408, 471);
  c.restore();
}

// The bright gape and the blind, downy crown, iNaturalist 519593265 (CC0).
const chick = () => cached("nestling", () => plate(190, 195, c => {
  c.translate(-151, -151);
  const head = new Path2D(`M191 235Q180 208 214 185C236 165 276 175 274 211
    Q275 236 299 260Q308 275 278 306L227 321Q229 280 212 270L187 256Z`);
  fill(c, head, mix(C.machine, wood, .6));
  c.save(); c.clip(head);
  bloom(c, 201, 213, 50, 36, C.dead, .83, 12);
  bloom(c, 225, 267, 41, 33, orange, .62, 16);
  bloom(c, 274, 267, 36, 64, C.ink, .77, 18);
  grain(c, head, .46); c.restore();
  const r = brushRandom(822);
  for (let j = 0; j < 68; j++) {
    const a = 3.6 + 2.1 * r(), x = 232 + 38 * Math.cos(a), y = 216 + 31 * Math.sin(a);
    line(c, `M${x} ${y}q${9 * r()} -7 ${15 * r()} -19`, wash(C.paper, r() * .62), 1);
  }
  line(c, "M232 212Q258 206 264 219", C.ink, 3.8);
}));

const hole = new Path2D("M590 237Q589 120 688 104C777 90 824 174 809 262L793 301Q744 390 643 347Q603 332 590 237Z");
const tree = () => cached("nest", () => plate(960, 540, c => {
  c.drawImage(ground(), 0, 0, 960, 540);
  const r = brushRandom(814), leaf = mix(C.ok, C.energy, .32);
  for (let i = 0; i < 125; i++) {
    const x = 790 * r(), y = 540 * r();
    bloom(c, x, y, 45 + r() * 120, 70, i % 3 ? leaf : wood, .34 * (1 - x / 840), i + 6);
  }
  const twig = new Path2D("M687 506C540 493 381 394 317 385L113 337L182 349L279 357L256 325L302 357L353 371Q525 436 679 450Z");
  fill(c, twig, wood); grain(c, twig);
  line(c, "M327 369Q470 429 611 454", gold, 4);
  const trunk = new Path2D("M527 -8L568 92L571 191L553 279L568 337L592 403L571 459L554 546H975V-8Z");
  c.save(); c.clip(trunk);
  fill(c, trunk, mix(wood, C.dead, .76));
  bloom(c, 917, 220, 145, 335, wood, .91, 5);
  bloom(c, 626, 185, 125, 211, C.paper, .67, 24);
  for (let i = 0; i < 568; i++) {
    const x = 534 + r() * 410, y = r() * 541, w = r() * 90;
    line(c, `M${x} ${y}q${w * .6} -4 ${w} ${8 * r() - 4}`, wash(i % 5 ? wood : C.paper, r() * .55), .6 + 5 * r() ** 4);
  }
  grain(c, trunk, .55); c.restore();
  line(c, trunk, wood, 2.5);

  line(c, hole, C.paper, 24); line(c, hole, wood, 18); fill(c, hole, C.ink);
  line(c, "M601 287Q629 377 747 347", mix(orange, wood, .45), 11);
  for (let i = 0; i < 63; i++) {
    const x = 625 + r() * 134;
    line(c, `M${x} ${316 + r() * 26}l${15 + r() * 32} ${r() * 24 - 16}`, wash(i % 4 ? wood : gold, r()), 1 + 3 * r());
  }
}));

export function tending(c: Pen, t: number, food: number, tend: number, fine: number) {
  const dip = through(t, [food, 0], [tend + .14, .61], [tend + .62, .61], [fine + .54, .24]);
  const gape = ease(t, food, .64), fed = ease(t, tend + .57, .47);
  const push = ease(t, food, 2.9);
  camera(c, 480 + push * 48, 270 - 25 * push, 1 + .16 * push, () => {
    c.drawImage(tree(), 0, 0, 960, 540);
    faded(c, 1 - .36 * fed, () => {
      c.clip(hole);
      c.translate(611 + 21 * (1 - gape + fed), 310 - 67 * gape + 43 * fed);
      c.rotate(.033 * Math.sin(t * 5));
      c.scale(1.43, 1.43);
      c.translate(-185, -223);
      c.drawImage(chick(), 151, 151, 190, 195);
      const open = gape * (1 - fed);
      const beak = `M${172 + 12 * open} ${220 + 24 * open}Q190 ${211 - 22 * open} 211 ${218 - 18 * open}Q239 221 235 ${228 + 7 * open}Q227 ${240 + 16 * open} ${172 + 12 * open} ${220 + 24 * open}Z`;
      fill(c, beak, C.energy); line(c, beak, gold, 3);
      faded(c, open, () => {
        c.translate(0, 225 * (1 - open)); c.scale(1, open);
        fill(c, "M189 239Q195 198 209 205Q234 218 227 235Q222 249 189 239Z", C.proton);
        fill(c, "M202 216Q227 224 218 236L205 230Z", C.selfish);
      });
      line(c, "M174 220Q205 228 234 226", wash(C.ink, 1 - open), 1.7);
    });
    bluebird(c, 332, 370, 1.05, true, dip + .018 * Math.sin(t * 4), 1 - ease(t, tend + .12, .51));
  });
}

const spawn = () => cached("spawn", () => plate(960, 540, c => {
  const r = brushRandom(987), teal = mix(C.membrane, C.ok, .54);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  for (let i = 0; i < 58; i++) bloom(c, 960 * r(), 130 + 451 * r(), 223, 58, i % 3 ? teal : C.ink, r() * .14, i + 4);
  for (const side of [-1, 1]) for (let j = 0; j < 11; j++) {
    const x = 480 + side * (300 + 217 * r());
    const h = 139 + r() * 524;
    const d = new Path2D(`M${x} 540q${140 * side} ${-h * .42} ${40 * side} ${-h}q${47 * side} ${h * .55} ${-89 * side} ${h}Z`);
    fill(c, d, wash(teal, .29 + .43 * r())); grain(c, d, .48);
  }
  for (let i = 0; i < 32; i++) {
    const x = r() * 960, y = 436 + r() * 118, w = 49 + r() * 111;
    const rock = new Path2D(`M${x - w} ${y}q${w} -134 ${w * 2} 0l16 159h${-2 * w - 20}Z`);
    fill(c, rock, mix(teal, C.ink, r() * .89)); grain(c, rock);
  }
  // Scattered eggs cling to the plants along the bottom.
  for (let j = 0; j < 23; j++) {
    const x = 250 + r() * 584, h = 105 + r() * 158;
    const blade = new Path2D(`M${x} 543q-63 ${-h * .65} -139 ${-h}q113 33 181 ${h}Z`);
    fill(c, blade, mix(C.ok, C.ink, .75 * r())); grain(c, blade, .35);
    line(c, `M${x + 18} 540q-63 ${-h * .65} -148 ${-h + 12}`, wash(gold, .5), 1);
  }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 7 + j; i++) {
    if (r() < .12) continue;
    const x = 322 + i * 42 - j * 19 + r() * 18, y = 340 + j * 30 + 33 * r() + 17 * Math.sin(x * .02);
    const size = 15 + r() * 8;
    dot(c, x, y, size + 1, wash(C.ink, .61));
    dot(c, x, y, size, wash(gold, .69));
    dot(c, x, y + 2, size * .74, wash(orange, .77));
    dot(c, x + 2, y + 3, size * .5, mix(orange, C.energy, .41));
    const d = new Path2D();
    d.arc(x, y, size - 1, 0, 6.284);
    grain(c, d, .39);
    line(c, `M${x - 9} ${y - 5}q3 -6 11 -7`, wash(C.paper, .62), 1.2);
  }
}));

export function leaving(c: Pen, t: number, most: number, nothing: number) {
  const depart = ease(t, most + .42, nothing - most + .6);
  const push = ease(t, nothing - .7, 2.48);
  camera(c, 480 - 28 * push, 270 + 78 * push, 1 + .57 * push, () => {
    c.drawImage(spawn(), 0, 0, 960, 540);
  });
  fish(c, 431 + 889 * depart, 155 - 95 * depart, 3.35, 1, t * 1.18);
  for (let i = 0; i < 56; i++) {
    const y = (i * 277 - (t - most) * 21 + 545) % 540;
    dot(c, i * 43 % 953 + Math.sin(i + t) * 8, y, 1.8, wash(C.paper, .56));
  }
}
