// The same tube on a bench, then on a rock in Campanian North America.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { cork } from "../replicators/spiegelman-art";
import { molecule } from "./pocket-reaction";

// Museum skull after Rhiannon Dixon, Albertaceratops nesmoi, CC0 1.0.
// https://www.phylopic.org/images/764bcb5b-511c-44eb-a37e-0a2c2ecc1b9d
const head = `M187 111L176 70L178 64L187 61L184 53L194 49L189 43L198 39L195 35L202 34L201 25L208 31L208 5L202 2L198 4Q180 50 153 57Q128 63 115 61L101 54Q84 27 70 18Q54 8 31 0Q66 32 74 50L77 63L77 67L67 73L55 69L36 73L33 81L21 83Q7 91 0 113Q0 135 8 145L14 133L23 129L32 131L40 129L49 123L60 125L62 132L58 141L40 149L37 153L54 151L37 163L18 168L31 174L47 174L70 167L75 170L80 167L84 172L89 171L91 174L104 174L111 180L115 172L119 178L138 180L171 176L177 181L198 181L211 155Z`;

// Living profile after Slate Weasel’s public-domain outline based on Hartman’s
// skeletal reconstruction. The far feet sit in shade under the deep rib cage.
// https://commons.wikimedia.org/wiki/File:Albertaceratops_Scale.svg
const frill = `M210 221Q180 225 165 246Q154 260 147 277Q122 304 94 303
  Q81 301 75 290Q43 280 44 244Q40 218 58 208
  L57 193L70 177Q90 181 99 160Q96 132 2 115Q47 101 118 128L137 125
  Q191 89 191 40Q180 28 184 3Q196 0 205 32L208 30L205 39L210 37L208 52L214 54
  L207 68L213 72L206 85L212 96L208 103L214 111L210 123L232 134L235 200Z`;
const body = `M188 126C261 124 295 42 420 23Q573 1 686 121C788 204 892 183 977 202
  C890 205 856 241 721 220C634 199 667 215 624 233Q632 279 655 302Q660 310 660 340
  L663 371Q663 375 602 374Q604 364 628 361Q651 355 621 315Q618 301 583 279
  Q560 263 554 248Q467 267 383 247C391 271 358 334 344 370Q342 375 291 374
  Q292 366 313 362C337 358 325 299 341 269L304 234Q259 208 207 221L188 218Z`;

function animal(c: Pen, tilt: number) {
  const hide = mix(C.ink, C.machine, .19), ochre = mix(C.energy, C.paper, .42);
  for (const skull of [false, true]) {
    const w = skull ? 240 : 980;
    const tile = cached("alberta" + skull, () => plate(w, 376, p => {
      if (!skull) {
        fill(p, `M353 223L403 231C409 252 389 367 383 372L333 374Q336 367 356 361C368 359 366 302 353 223Z
          M457 245Q482 284 476 324Q479 357 458 361Q438 365 438 374H507L508 355L526 319
          Q518 281 535 233Z`, C.ink);
      }
      const path = new Path2D(skull ? frill : body);
      fill(p, path, hide);
      p.clip(path);
      bloom(p, skull ? 92 : 454, 109, skull ? 128 : 248, 114, C.machine, .34, 82);
      bloom(p, 286, 226, 393, 65, C.ink, .67, 48);
      grain(p, path, .39);
      const cuts = skull
        ? "M69 187Q112 182 123 145M57 118Q98 134 110 146M144 138Q190 113 196 51M125 225Q163 208 168 173M134 233Q159 224 169 202"
        : "M271 110Q344 44 442 33M515 32Q604 47 695 132M547 51Q621 76 650 103M764 182Q827 209 919 202M489 136Q529 122 556 201M319 145Q361 151 378 223";
      line(p, cuts, wash(ochre, .47), 2);
      if (skull) {
        fill(p, "M121 171Q131 161 146 166Q135 177 121 171", ochre);
        dot(p, 132, 169, 3.6, C.ink);
        line(p, "M109 163Q121 150 145 155M155 164Q175 142 181 126M65 225q2 -12 15 -16M75 287Q89 254 125 246", C.ink, 4);
      }
    }));
    c.save();
    if (skull) {
      c.translate(207, 165);
      c.rotate(tilt);
      c.translate(-207, -165);
    }
    c.drawImage(tile, 0, 0, w, 376);
    c.restore();
  }
}

const amber = mix(C.proton, C.energy, .56);
const pine = mix(C.ok, C.ink, .6);

function conifer(c: Pen, x: number, y: number, h: number, ink: string, rng: () => number) {
  const d = new Path2D();
  // Let the individual sprays of the near trees break up their outlines.
  if (h > 100) {
    line(c, `M${x} ${y}V${y - h + 4}`, ink, h * .019);
    for (let i = 0; i < 54; i++) {
      const u = (i + 1) / 54, anchor = y - h * (1 - .88 * u);
      const extent = (i % 2 ? 1 : -1) * (.025 + .144 * u) * h * (.62 + .63 * rng());
      for (let j = 0; j < 20; j++) {
        const reach = extent * j / 20;
        const rise = h * (.028 * rng() - .036 * u);
        d.moveTo(x + reach, anchor);
        d.lineTo(x + reach + .18 * extent, anchor + rise - h * .05 * rng());
        d.lineTo(x + .62 * reach, anchor + .044 * h * rng());
      }
    }
    fill(c, d, ink);
    grain(c, d, .34);
    return;
  }
  d.moveTo(x, y - h);
  for (let j = 0; j < 2; j++) {
    const side = j ? 1 : -1;
    for (let i = 0; i < 19; i++) {
      const u = (j ? 19 - i : i + 1) / 20, width = (.042 + .14 * u) * h * (.39 + .68 * rng());
      d.lineTo(x + side * width, y - h * (1 - .85 * u));
      d.lineTo(x + side * width * .45, y - h * (1 - .85 * u + side * .018));
    }
    d.lineTo(x + side * h * .022, j ? y - h : y);
  }
  fill(c, d, ink);
}

function valley(ice: boolean) {
  return cached(ice ? "ice" : "sunset", () => plate(W, H, c => {
    c.drawImage(ground(ice ? "water" : "paper"), 0, 0, W, H);
    const sky = ice ? C.membrane : amber, shade = ice ? C.machine : C.selfish;
    bloom(c, 612, 225, 630, 204, sky, .59, 31);
    bloom(c, 274, 251, 390, 115, shade, .44, 21);
    bloom(c, 540, 34, 488, 37, shade, .13, 59);
    if (!ice) dot(c, 314, 204, 99, mix(C.energy, C.paper, .89));
    const rng = brushRandom(313);
    for (let i = 0; i < 25; i++) {
      const x = 986 * rng(), y = 85 + 180 * rng();
      bloom(c, x, y, 29 + 163 * rng(), 2 + 11 * rng(), C.paper, .48, i + 1);
    }
    for (let layer = 0; layer < 3; layer++) {
      const d = new Path2D();
      const ridge = (x: number) => 290 + 60 * layer - (ice ? 118 : 61) *
        Math.abs(Math.sin(x / 184 + layer * 2 + .7)) + 22 * Math.sin(x / 72 - layer) + 4 * rng();
      d.moveTo(-2, H);
      for (let x = 0; x <= W; x += 5) d.lineTo(x, ridge(x));
      d.lineTo(W, H);
      const paint = mix(ice ? C.membrane : pine, C.paper, .71 - .18 * layer);
      fill(c, d, paint);
      c.save();
      c.clip(d);
      bloom(c, 199, 395, 240, 208, ice ? C.card : C.selfish, .29, 191);
      bloom(c, 630, 490, 437, 100, C.paper, .85, 197);
      if (ice) fill(c, "M0 285L58 233L166 269L215 208L294 259L521 154L620 271L743 197L804 217L960 169V0H0Z", C.water);
      grain(c, d, .51);
      c.restore();
      if (layer < 2) continue;
      for (let i = 0; i < 175; i++) {
        const x = W * rng();
        conifer(c, x, ridge(x) + 6, 20 + rng() * 54, paint, rng);
      }
    }
    if (!ice) {
      for (const [x, h] of [[27, 319], [113, 198], [884, 242], [934, 392]]) conifer(c, x, 456, h, pine, rng);
    }
  }));
}

function museum() {
  return cached("gallery", () => plate(W, H, c => {
    c.drawImage(ground(), 0, 0, W, H);
    for (let x = 5; x < W; x += 236) {
      const arch = new Path2D(`M${x} 467V146a104 104 0 0 1 208 0V467Z`);
      const stone = mix(C.dead, C.paper, .52);
      line(c, arch, stone, 17);
      fill(c, arch, mix(C.membrane, C.paper, .87));
      line(c, arch, C.paper, 4);
      c.save();
      c.clip(arch);
      bloom(c, x + 82, 314, 148, 164, C.paper, .85, x);
      line(c, `M${x} 146h208M${x + 104} 42V467M${x} 322h208`, C.paper, 7);
      c.restore();
    }
    // The mounted specimen behind the glass, looking the same way as its living counterpart.
    c.translate(392, 111);
    c.scale(.75, .75);
    const bone = mix(C.ink, C.dead, .48);
    line(c, "M257 93V307M470 117V307", C.machine, 4);
    line(c, "M171 117Q342 -9 525 137Q626 210 710 187", bone, 14);
    for (let x = 202; x < 502; x += 15) {
      const y = 59 + .00245 * (x - 339) ** 2;
      line(c, `M${x} ${y}l-8 -24`, bone, 6);
      if (x < 415) line(c, `M${x} ${y}q55 37 24 ${139 - .004 * (x - 330) ** 2}`, bone, 6);
    }
    fill(c, "M214 97Q251 63 300 78L249 123L244 147L222 139ZM389 60Q467 68 515 117L457 141L421 128ZM404 104Q406 157 438 200L427 138Z", bone);
    const legs = "M231 135L254 200L230 278L221 293L192 298M246 130L270 202L292 271L265 282M458 115L429 194L468 268L451 292L418 298M485 117L473 203L524 260L518 293L490 297";
    line(c, legs, bone, 13);
    for (const [x, y] of [[231, 135], [254, 200], [230, 278], [270, 202], [292, 271], [458, 115], [429, 194], [468, 268], [473, 203], [524, 260]]) {
      dot(c, x, y, 10, bone);
    }
    line(c, "M222 298h-33M265 282l-13 9M457 298h-42M520 298h-37M230 271L243 207M430 198L454 266", bone, 5);
    for (let i = 0; i < 14; i++) {
      const k = i / 14, x = 525 + 202 * k - 17 * k * k, y = 137 + 146 * k - 96 * k * k;
      line(c, `M${x - 4} ${y - 13 + k * 5}l5 ${29 - k * 12}`, bone, 5);
    }
    fill(c, "M181 308L225 301L467 299L552 308L612 363H118Z", mix(bone, C.paper, .69));
    fill(c, head, bone);
    fill(c, "M91 96Q95 65 121 87Q119 108 91 96M44 98Q55 75 68 94L61 110L40 115Z", C.paper);
  }));
}

function rock(c: Pen) {
  c.drawImage(cached("outcrop", () => plate(W, 150, p => {
    const stone = new Path2D("M-10 56L53 49L75 34L206 28L323 34L364 66L498 50L539 54L614 46L714 60L860 44L971 49V158H-10Z");
    fill(p, stone, mix(C.dead, pine, .48));
    p.clip(stone);
    bloom(p, 45, 56, 261, 39, amber, .47, 506);
    bloom(p, 708, 140, 414, 70, pine, .68, 398);
    fill(p, "M0 67L112 79L293 48L263 78L410 59L960 93V0H0Z", wash(C.paper, .34));
    line(p, "M8 73L93 87L228 69M147 85L217 71M363 82L429 67L542 88M607 94L708 66L850 84", wash(C.ink, .38), 2);
    grain(p, stone, .81);
  })), 0, 390, W, 150);
}

function bench(c: Pen) {
  c.drawImage(cached("bench", () => plate(W, 148, p => {
    const edge = new Path2D("M0 0H960V149H0Z");
    fill(p, edge, mix(amber, C.paper, .72));
    bloom(p, 51, 89, 446, 48, C.paper, .71, 1);
    bloom(p, 834, 65, 406, 59, amber, .33, 5);
    const rng = brushRandom(184);
    for (let i = 0; i < 110; i++) {
      const x = rng() * W, y = rng() * 146;
      line(p, `M${x} ${y}q${rng() * 75} 4 ${rng() * 194} 1`, wash(C.ink, .14), .84);
    }
    line(p, "M0 1H960M0 107H960M0 111H960", wash(C.ink, .4), 2);
    grain(p, edge, .44);
  })), 0, 392, W, 148);
}

function tube(c: Pen, t: number, broken: number) {
  const body = new Path2D("M-82 0V328Q-82 352 0 352T82 328V0");
  fill(c, body, wash(C.water, .81));
  c.drawImage(cached("solution", () => plate(164, 350, p => {
    p.translate(82, 0);
    const liquid = new Path2D("M-77 67V326Q-77 344 0 344T77 326V67Z");
    fill(p, liquid, mix(C.water, C.membrane, .18));
    p.clip(liquid);
    bloom(p, 35, 288, 87, 148, C.membrane, .18, 115);
    grain(p, liquid, .28);
  })), -82, 0, 164, 350);
  const top = new Path2D();
  top.ellipse(0, 65, 77, 9, 0, 0, 7);
  fill(c, top, mix(C.membrane, C.paper, .88));
  line(c, top, C.membrane, 1.35);
  for (let i = 0; i < 8; i++) {
    const u = t * 1.32 + i * 4, x = (i % 2 ? 37 : -32) + 2 * Math.sin(u);
    const y = 105 + 61 * Math.floor(i / 2) + 6 * Math.sin(u * .82);
    const amount = i < 4 ? 0 : ease(broken, (i - 4) * .21, .35);
    molecule(c, x - 4 * amount, y + 8 * amount, .51 - .15 * amount, (.43 - .35 * amount) * Math.cos(u), amount, amount);
  }
  line(c, body, mix(C.ink, C.membrane, .19), 3);
  line(c, "M-77 21V326Q-77 345 2 345M71 13V320", wash(C.membrane, .48), 1);
  line(c, "M-71 21V303", wash(C.card, .78), 6);
  const cuts = new Path2D();
  for (let y = 9; y < 337; y += 4) {
    cuts.moveTo(71 + Math.sin(.06 * y) * 4, y);
    cuts.lineTo(82, y - 6);
  }
  hatch(c, body, cuts, wash(C.ink, .38));
  c.save();
  c.scale(1.87, 1);
  cork(c);
  c.restore();
  const lip = new Path2D();
  lip.ellipse(0, 1, 88, 12, 0, 0, 7);
  fill(c, lip, wash(C.water, .55));
  line(c, lip, C.inkSoft, 2.6);
}

export function deepTime(c: Pen, t: number, m: Moments) {
  const arrive = m("teatime", "有人拿", "Researchers worked it out");
  const start = m("dinosaur"), old = m("dinosaur", "一九九五年", "In nineteen ninety-five");
  const wait = m("dinosaur", "七千八百万年", "seventy-eight million years");
  const animalAt = m("dinosaur", "恐龙还在", "a dinosaur");
  const put = m("dinosaur", "放下一管", "set down a tube");
  const now = m("dinosaur", "到今天", "only about half");
  const half = m("dinosaur", "刚刚掉完一半", "half would be done");
  const later = m("dinosaur", "后来重新测", "Later measurements");
  const shorter = m("dinosaur", "六百多万年", "six and a half million years");
  const back = ease(t, start + .45, 2.1), far = ease(t, wait + .26, animalAt - wait - .22);
  const today = ease(t, now - .4, 1.17), compare = ease(t, later, .9);
  const age = far * (1 - today);
  const tilt = .23 - .17 * ease(t, put, .86);
  c.drawImage(ground(), 0, 0, W, H);
  if (today < 1) {
    faded(c, ease(t, wait + .04, 1.38), () => c.drawImage(valley(true), 0, 0, W, H));
    faded(c, ease(t, animalAt - 1.71, 1.36), () => c.drawImage(valley(false), 0, 0, W, H));
    faded(c, ease(t, animalAt, .62), () => {
      c.translate(264, 198);
      c.scale(.67, .67);
      animal(c, tilt);
    });
    faded(c, far, () => rock(c));
  }
  faded(c, today, () => {
    c.drawImage(museum(), 0, 0, W, H);
    c.fillStyle = wash(C.paper, .52 + .39 * compare);
    c.fillRect(0, 0, W, H);
  });
  faded(c, 1 - age, () => bench(c));

  c.save();
  c.translate(480 - 244 * back - 68 * age - 56 * compare, 121 + 142 * age - 21 * (1 - ease(t, arrive, .98)));
  c.scale(lerp(1, .49, age), lerp(.945, .49, age));
  tube(c, t, clamp((t - (now - .3)) / 1.14));
  c.restore();

  say(c, tr("没有酶", "Without the enzyme"), 480, 47, { alpha: during(t, arrive + .9, start + .46, .52), size: 26, weight: 650 });

  const year = tr("7800 万年", "78 million years");
  const x = 612 - 352 * far;
  const toTime = ease(t, wait, .56);
  say(c, "1995", 612, 158, { size: 31, weight: 650, alpha: ease(t, old, .46) * (1 - ease(t, wait + .31, .71)) });
  say(c, year, x, 237 - 177 * far, { size: 52 - 15 * far, weight: 700, alpha: toTime * (1 - today) });
  faded(c, ease(t, half, .33) * (1 - compare), () => {
    line(c, "M323 304H339V425H323", C.ink, 2.2);
    say(c, "½", 398, 364, { size: 77, weight: 700 });
  });
  faded(c, compare, () => {
    say(c, "1995", 353, 121, { align: "left", size: 22, weight: 600 });
    say(c, year, 353, 170, { align: "left", size: 39, weight: 700 });
    c.lineCap = "butt";
    line(c, "M353 213H881", C.machine, 13);
    const shown = ease(t, shorter, .52);
    say(c, tr("重新测量", "Later measurement"), 353, 269, { align: "left", size: 22, weight: 600 });
    faded(c, shown, () => {
      say(c, tr("约 650 万年", "6.5 million years"), 353, 318, { align: "left", size: 39, weight: 700 });
      // One twelfth of the old estimate, on the very same scale.
      line(c, "M353 361H397", C.membrane, 13);
    });
  });
}
