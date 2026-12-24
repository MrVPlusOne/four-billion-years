// The table gives way to a sunlit sill. Keep the three nearest peas in
// sight throughout, so we can watch their own skins crumple.
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";
import { pea } from "./loose-art";

const slate = mix(C.machine, C.ink, .33);
const wood = mix(C.energy, C.inkSoft, .46);
const sky = mix(C.membrane, C.machine, .41);
const pale = mix(C.paper, C.machine, .22);

function oval(x: number, y: number, u: number, v: number) {
  const p = new Path2D();
  p.ellipse(x, y, u, v, 0, 0, 2 * Math.PI);
  return p;
}

// Outline and reflection shapes from PxHere 918922 (CC0), 800 × 531.
function spoon(c: Pen) {
  const edge = new Path2D("M86 106C97 83 149 92 176 101C227 119 270 146 278 183C283 204 281 216 299 221C380 243 448 281 520 296C558 305 687 364 705 375C720 382 702 427 686 422L522 346C494 332 481 313 445 296C385 268 296 225 249 242C183 267 77 169 82 118Q82 111 86 106Z");
  fill(c, edge, pale);
  c.save(); c.clip(edge);
  bloom(c, 124, 124, 163, 59, slate, .68, 19);
  fill(c, "M118 95Q146 127 220 167L245 139C208 109 139 76 118 95", C.ink);
  fill(c, "M91 96Q119 143 198 163Q174 139 115 94Z", C.card);
  fill(c, "M245 140L221 164Q252 215 279 217L294 189Z", C.card);
  fill(c, "M83 115Q135 151 221 164L267 212Q211 167 88 129Z", wash(slate, .46));
  fill(c, "M242 240Q274 231 308 225L523 291L741 366L694 413Q552 366 468 308Q304 220 242 240", C.card);
  fill(c, "M284 219Q390 238 539 293L716 365Q716 405 684 404L515 333Q352 231 284 219", mix(slate, C.paper, .51));
  fill(c, "M497 330L702 418L699 424L487 337", C.ink);
  line(c, "M89 116Q144 155 198 160M104 169Q176 257 239 239M301 226Q428 267 500 318T700 396", C.card, 2.6);
  line(c, "M128 98Q184 151 219 155M175 112L211 130M700 396Q693 406 677 406", slate, 2.1);
  grain(c, edge, .59);
  c.restore();
  line(c, edge, slate, 1.9);
}

function table() {
  return plate(W, H, c => {
    c.drawImage(ground(), 0, 0, W, H);
    c.save();
    c.translate(600, -12); c.rotate(-.16);
    c.fillStyle = mix(C.paper, C.membrane, .18);
    c.fillRect(0, 0, 500, 660);
    for (const x of [23, 34, 41, 287, 295, 311]) {
      line(c, `M${x} 0v620`, wash(sky, .52), x % 2 ? 2 : 8);
    }
    bloom(c, 141, 288, 183, 312, slate, .23, 73);
    const cloth = new Path2D();
    cloth.rect(0, 0, 500, 660);
    grain(c, cloth, .38);
    c.restore();
    // The broad white well and the band of reflected light inside the
    // upper rim are from PxHere 769868 (CC0).
    const dish = oval(338, 251, 367, 312);
    line(c, dish, wash(slate, .33), 16);
    fill(c, dish, C.card);
    c.save(); c.clip(dish);
    line(c, dish, pale, 29);
    line(c, dish, wash(sky, .85), 16);
    line(c, dish, C.card, 7);
    line(c, oval(338, 251, 343, 290), sky, 1.9);
    line(c, oval(338, 251, 338, 285), sky, .9);
    const well = oval(342, 260, 284, 239);
    fill(c, well, C.paper);
    line(c, well, wash(slate, .11), 13);
    bloom(c, 278, 97, 228, 77, slate, .24, 82);
    bloom(c, 319, 353, 280, 139, C.card, .87, 961);
    grain(c, dish, .23);
    c.restore();
    line(c, dish, slate, 1.4);
    c.save();
    c.translate(796, 201); c.rotate(.56); c.scale(.93, .93); c.translate(-190, -170);
    spoon(c);
    c.restore();
    // Broad footprint, then the nearer layer. Several peas sit just
    // clear of the pile, as on the edge of the plate in the photograph.
    const peas = [
      [132, 191], [237, 113], [363, 95], [427, 97], [286, 134], [472, 141], [536, 152],
      [184, 165], [234, 174], [335, 147], [392, 142], [574, 207], [512, 193],
      [165, 241], [230, 234], [294, 206], [423, 186], [473, 220], [547, 246],
      [326, 270], [377, 224], [415, 258], [212, 279], [269, 270], [490, 276],
      [147, 319], [239, 329], [294, 333], [359, 324], [432, 314], [482, 337], [572, 344],
      [193, 369], [260, 388], [327, 386], [390, 382], [448, 397], [335, 446],
      [249, 142], [338, 174], [398, 165], [469, 184], [202, 215], [263, 201],
      [456, 248], [511, 295], [244, 284], [301, 304], [442, 312], [386, 331], [331, 362],
    ];
    peas.forEach(([x, y], i) => {
      const r = 29 + 4 * Math.sin(i * 4.1);
      bloom(c, x + 7, y + 10, r * 1.08, r * .96, slate, .22, 26 + i);
      fill(c, oval(x + 6, y + 9, r, r - 3), wash(C.ink, .17));
      pea(c, x, y, r, i, 0);
    });
  });
}

function windowView() {
  return plate(W, H, c => {
    c.drawImage(ground(), 0, 0, W, H);
    c.fillStyle = mix(C.water, sky, .19);
    c.fillRect(0, 0, W, 168);
    const rand = brushRandom(417);
    for (let i = 0; i < 37; i++) {
      bloom(c, W * rand(), 185 * rand() + 26, 57 + 128 * rand(), 30 + 48 * rand(),
        [C.ok, C.paper, wood, C.energy][i % 4], .26, 113 + i);
    }
    for (const x of [138, 758]) {
      fill(c, `M${x} -3h43v164h-43Z`, pale);
      line(c, `M${x} -3v164m36 0V-3`, wash(slate, .6), 3);
      line(c, `M${x + 7} -3v164`, C.card, 6);
    }
    fill(c, "M0 107L960 148V223H0Z", pale);
    fill(c, "M0 162L960 203V505L0 468Z", mix(C.paper, C.energy, .15));
    fill(c, "M0 469L960 505V540H0Z", mix(wood, C.paper, .43));
    line(c, "M0 107l960 41M0 120l960 41M0 162l960 41M0 469l960 36M0 487l960 36", wash(slate, .72), 2);
    line(c, "M0 114l960 41M0 459l960 36", C.card, 7);
    line(c, "M0 154l960 41M0 491l960 36", wash(slate, .33), 8);
    for (let i = 0; i < 96; i++) {
      const x = W * rand(), y = x * .039 + 177 + rand() * 263;
      line(c, `M${x - 206} ${y}q112 ${1 + rand() * 7} ${110 + 279 * rand()} 10`, wash(wood, .15), .5 + rand());
    }
    bloom(c, 305, 266, 310, 172, C.paper, .54, 713);
    const all = new Path2D(); all.rect(0, 0, W, H);
    grain(c, all, .29);
  });
}

function daylight(c: Pen, slant: number, dusk: number) {
  // Both window bars lean the same way as the shadows of the peas.
  const shade = wash(slate, .27 * (1 - dusk));
  for (const x of [138, 758]) {
    const y = 161 + .043 * x;
    const dx = slant * 376, dy = 306 + .038 * dx;
    fill(c, `M${x} ${y}h43l${dx} ${dy}h-43Z`, shade);
  }
}

function shade(c: Pen, x: number, y: number, reach: number, slant: number, dusk: number) {
  const shadow = cached("shadow on the sill", () => plate(320, 72, p => {
    bloom(p, 162, 36, 121, 23, slate, .35, 72);
    bloom(p, 151, 38, 113, 16, slate, .24, 17);
  }));
  const w = 2.7 * reach;
  faded(c, 1 - dusk, () => c.drawImage(shadow, x - w / 2 + .61 * reach * slant, y - .41 * reach, w, .66 * reach));
  fill(c, oval(x, y - 4, reach * .68, reach * .12), wash(C.ink, .2));
  fill(c, oval(x, y - 1, reach * .41, reach * .055), wash(C.ink, .27));
}

export function kitchen(c: Pen, t: number, m: Moments) {
  const keep = m("plate", "你要是留几颗", "Keep a few");
  const sill = m("plate", "在窗台上", "on the windowsill");
  const wrinkle = m("plate", "自己皱起来", "wrinkle");
  const round = m("plate", "怎么还是圆鼓鼓的", "still plump and round");
  const closer = clamp((t - m("plate")) / (keep - m("plate")));
  const move = ease(t, keep, sill - keep + .69);
  const view = ease(move, .05, .78);
  const zoom = 1 + closer * .115 + ease(t, round, keep - round) * .06;
  // Most buckling happens in the last quarter of the model. Play that
  // part slowly enough to follow a fold from its first indentation.
  const end = m("enough") - 1.54;
  const progress = clamp((t - sill - .46) / (end - sill - .46));
  const dry = 1 - (1 - progress) ** 1.48;
  const day = clamp((t - sill) / (Math.min(end, wrinkle + .55) - sill));
  const dusk = Math.sin(Math.PI * day) ** 8;
  const slant = day < .5 ? Math.cos(2 * Math.PI * day) : -Math.cos(2 * Math.PI * day);
  if (view < 1) camera(c, 480, 270, zoom, () => c.drawImage(cached("plate", table), 0, 0, W, H));
  faded(c, view, () => {
    c.drawImage(cached("sill", windowView), 0, 0, W, H);
    daylight(c, slant, dusk);
  });
  const few = [[307, 225, 36, 246, 265, 102], [407, 229, 35, 701, 266, 107], [362, 263, 37, 462, 308, 115]];
  few.forEach(([u, v, r, x, y, size], i) => {
    const a = lerp(480 + (u - 480) * zoom, x, move);
    const b = lerp(270 + (v - 270) * zoom, y, move);
    const radius = lerp(r * zoom, size, move);
    faded(c, view, () => shade(c, a, b + radius, radius * (1 - .24 * dry), slant, dusk));
    pea(c, a, b, radius, 3 + i, dry);
  });
  c.fillStyle = wash(mix(sky, C.ink, .54), .43 * dusk);
  c.fillRect(0, 0, W, H);
}
