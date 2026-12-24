// One spread of the field guide. Let each pair stay as the next is named.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, camera, ease, faded, ground, mix, wash } from "../kit";
import { glints } from "../replicators/island-art";
import { fish } from "../replicators/eye-art";
import { bluebird } from "./komodo-birds";

const pink = mix(C.selfish, C.paper, .39), light = mix(C.energy, C.paper, .58);
const green = mix(C.ok, C.ink, .51), teal = mix(C.reporterA, C.ok, .36);
const shadow = mix(C.ink, C.machine, .16), bank = mix(C.machine, C.ink, .46);

const river = () => cached("river", () => plate(960, 540, c => {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const r = brushRandom(1337);
  const sky = c.createLinearGradient(0, 0, 0, 302);
  sky.addColorStop(0, mix(C.machine, C.water, .4));
  sky.addColorStop(.61, mix(light, C.proton, .17));
  sky.addColorStop(1, mix(C.proton, C.machine, .44));
  c.fillStyle = sky; c.fillRect(0, 0, 960, 302);
  for (let j = 0; j < 70; j++) bloom(c, 960 * r(), 287 * r(), r() * 231, r() * 26, j % 3 ? light : pink, .23, 5 + j);
  dot(c, 706, 148, 109, mix(light, C.paper, .75));
  for (let i = 0; i < 3; i++) {
    const hills = new Path2D();
    for (let j = 0; j <= 66; j++) {
      const x = 15 * j, y = 170 + i * 33 + 48 * Math.sin(x * .013 + i * 4) + 6 * r();
      hills.lineTo(x, Math.min(268, y));
    }
    hills.lineTo(960, 295); hills.lineTo(0, 295);
    fill(c, hills, wash(bank, i === 0 ? .23 : .4)); grain(c, hills, .22);
  }
  const water = new Path2D("M0 263Q591 257 960 259V540H0Z");
  c.save(); c.clip(water);
  fill(c, water, mix(teal, C.water, .68));
  for (let j = 0; j < 156; j++) {
    const x = r() * 960, y = r() * 312 + 258;
    bloom(c, x, y, 132, 61 * r(), y > 429 ? green : x > 566 && x < 835 ? light : teal, .27, 59 + j);
  }
  for (let j = 0; j < 213; j++) {
    const x = 960 * r(), y = 258 + 65 * r() ** 2;
    line(c, `M${x} ${y}l${14 + r() * 69} ${r() * 3 - 1}`, wash(j % 5 ? C.paper : C.ink, .57 * r()), .8 + 1.6 * r());
  }
  c.restore();
  fill(c, "M531 224Q598 211 653 220L788 217Q850 211 910 198L960 179V266H499Z", bank);
  for (let i = 0; i < 130; i++) {
    const x = 500 + r() * 460;
    const h = 21 + Math.pow((x - 705) / 215, 2) * 98 * r(), w = r() * 62 - 32;
    fill(c, `M${x} 246q${w * .24} ${-h * .52} ${w} ${-h}q${-w * .55} ${h * .54} ${-w + 5} ${h}Z`, bank);
  }
  // A branch reaches over the water from the left bank.
  const twig = new Path2D("M-1 159Q149 205 318 206L397 199L402 194L401 198L491 183L411 206L284 217Q101 208 -1 185Z");
  fill(c, twig, shadow);
  line(c, "M0 164Q165 208 318 209L407 200", wash(light, .57), 2.7);
  for (let j = 0; j < 34; j++) {
    const x = 47 * r(), y = 174 * r();
    line(c, `M0 18Q12 115 ${x} ${y}`, green, 3.4);
    fill(c, `M${x} ${y}q24 -1 29 44q-24 -8 -29 -44`, mix(green, shadow, r()));
  }
  grain(c, new Path2D("M0 0H960V540H0Z"), .21);
}));

// All three at the shoreline in PxHere 612946 (CC0). Move the child
// between the two adults, keeping the line of their feet on the bank.
function people(c: Pen, child: number) {
  c.save(); c.translate(704, 222); c.scale(.46, .46); c.translate(-382, -384);
  fill(c, `M266 389L274 375Q266 357 263 332L255 320L262 292L235 290L239 281L244 278
    L245 262L255 241L261 202Q261 164 269 158L290 148L283 127Q278 104 302 104
    Q316 102 319 122L317 139L311 142L317 150Q335 156 338 171Q341 183 328 212
    L334 248L330 278Q340 304 331 318L327 360L330 366L324 374L314 375L319 389
    H301L303 373L297 289L295 370L286 376L288 389Z
    M262 281L263 243L258 277Z`, shadow);
  fill(c, `M445 385L453 375L452 328H442L437 282Q429 272 437 244Q442 225 435 206
    L432 187Q432 177 448 171L441 166L440 146Q440 130 456 131Q472 132 469 156
    Q477 158 478 171L493 184L507 218Q507 231 494 239Q500 262 490 283L488 308
    Q495 334 490 352L487 375L491 386H471L476 370L473 328L469 325L470 375L468 386Z`, shadow);
  faded(c, child, () => {
    c.translate(205, 0);
    fill(c, `M163 388L164 371L159 352L155 351L152 287L146 283L149 249L143 270L139 298
      Q128 298 132 272L148 217Q149 206 168 201Q159 183 170 175Q188 165 191 187
      L187 201Q202 206 207 215Q215 250 214 286Q215 302 205 299L203 291L196 289
      L190 343L182 343L178 367L184 378L182 388Z`, shadow);
  });
  c.restore();
}

const lily = (seed: number) => cached("waterlily" + seed, () => plate(245, 182, c => {
  const r = brushRandom(seed);
  const leaf = new Path2D("M136 139Q45 130 5 156C23 184 164 181 222 163L165 152L228 157C233 143 164 139 136 139Z");
  fill(c, leaf, green); grain(c, leaf, .52);
  for (let i = 0; i < 16; i++) line(c, `M117 152l${94 * Math.cos(i * .42)} ${15 * Math.sin(i * .42)}`, wash(light, .49), 1);
  for (let j = 0; j < 3; j++) {
    for (let i = -4; i <= 4; i++) {
      c.save();
      c.translate(119 + i * 3.6, 148 - .4 * i * i); c.rotate(i * .36 + r() * .17);
      const h = (125 - j * 27) * (.84 + .25 * r()) - Math.abs(i) * 5;
      const petal = new Path2D(`M0 0Q-43 ${-h * .34} 2 ${-h}Q43 ${-h * .36} 0 0`);
      c.save(); c.clip(petal);
      fill(c, petal, mix(pink, C.paper, .18 + .33 * r()));
      bloom(c, -5, -h * .32, 36, 50, C.paper, .78, i + 29);
      bloom(c, 14, -h, 31, 34, C.selfish, .54, i + 29);
      line(c, `M0 0Q-12 ${-h * .46} 0 ${-h + 9}`, wash(C.selfish, .32), 1.1);
      grain(c, petal, .24); c.restore();
      line(c, petal, wash(C.selfish, .78), 1.2); c.restore();
    }
    if (j === 1) for (let q = 0; q < 24; q++) {
      const x = 88 + r() * 67, y = 52 + r() * 22;
      line(c, `M116 121L${x} ${y}`, C.energy, 3);
      dot(c, x, y, 4, mix(C.proton, C.energy, .64));
    }
  }
}));

export function landscape(c: Pen, t: number, birds: number, shoal: number, flowers: number, family: number, birth: number, why: number, cover: number) {
  const move = ease(t, birds - 1.25, 5), title = ease(t, cover, 4.7);
  camera(c, 480 - move * 6 - title * 12, 270 - 13 * title, 1 + .029 * move + title * .078, () => {
    c.drawImage(river(), 0, 0, 960, 540);
    glints(c, t, 262, 319, .86);
    faded(c, ease(t, birds, .43), () => {
      bluebird(c, 170, 201, .48, true, .04 * Math.sin(t * 2.5));
      bluebird(c, 338, 206, .47, false, .13 + .03 * Math.sin(t * 2.2 + 1));
    });
    const below = 1 - ease(t, why, 1.16);
    faded(c, below * ease(t, shoal, .43), () => {
      fish(c, 157 + 8 * Math.cos(t * 1.37), 373 + Math.sin(t * 2.1) * 4, 1.32, 1, t);
      fish(c, 403 + 6 * Math.sin(t * 1.45), 413 + Math.cos(t * 1.8) * 6, 1.3, -1, t + 1.2);
    });
    faded(c, below * ease(t, flowers, .46), () => {
      c.drawImage(lily(605), 530, 291 + 4 * Math.cos(t), 205, 153);
      c.drawImage(lily(709), 701, 321 + 3 * Math.sin(t), 232, 173);
    });
    faded(c, ease(t, family, .51), () => people(c, ease(t, birth, .57)));
  });
}
