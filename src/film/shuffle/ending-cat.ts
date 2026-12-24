// Traced in an 800 px wide view of Tiberdirks22's "Polydactyl Cat, Saturday
// March 28 2026" (Commons, CC0). The hanging paw is painted separately so
// it can stay on the paper when the steps dissolve. For the three creases
// hidden in its white fur, see also iNaturalist photo 762295655 (CC0).
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";

const black = mix(C.ink, C.membrane, .16), smoke = mix(C.machine, C.paper, .37);
const fur = mix(C.card, C.energy, .065), umber = mix(C.ink, C.proton, .27);
const jade = mix(C.ok, C.membrane, .4), straw = mix(C.energy, C.ok, .37);

function palm(c: Pen, x: number, y: number, scale: number, seed: number) {
  const r = brushRandom(seed);
  c.save(); c.translate(x, y); c.scale(scale, scale);
  const trunk = new Path2D("M-5 0Q-30 208 26 430L56 428Q-14 217 7 0Z");
  fill(c, trunk, mix(umber, C.paper, .34));
  c.save(); c.clip(trunk);
  line(c, "M-7 0Q-28 209 37 430", wash(C.ink, .45), 16);
  for (let i = 0; i < 46; i++) line(c, `M-24 ${i * 9}q31 9 74 -8`, wash(black, .47), 2);
  grain(c, trunk, .72);
  c.restore();
  for (let i = 0; i < 11; i++) {
    c.save(); c.rotate(i * .57);
    const ink = mix(jade, straw, r() * .8), frond = new Path2D();
    const x = 145 + 116 * r(), bend = 76 + r() * 100;
    const rib = (u: number) => bend * u * (u * 1.52 - 1);
    for (let j = 0; j < 54; j++) {
      const u = j / 56, a = x * u, b = rib(u);
      const w = (22 + r() * 38) * Math.sin(Math.PI * u) ** .53, side = j % 2 ? 1 : -1;
      frond.moveTo(a, b);
      frond.quadraticCurveTo(a + 17, b + w * .39 * side, a + 12 + 26 * u, b + w * side + 24 * u);
      frond.quadraticCurveTo(a + 23, b + w * .39 * side, a + 12, rib(u + 12 / x));
    }
    fill(c, frond, ink);
    line(c, `M0 0Q${x / 2} ${-bend / 2} ${x} ${rib(1)}`, mix(ink, C.energy, .37), 2.1);
    c.restore();
  }
  c.restore();
}

// The iron gallery, tall arched windows and yellow shutters on Whitehead Street.
function steps() {
  return plate(960, 540, c => {
    const r = brushRandom(91), all = new Path2D();
    all.rect(0, 0, 960, 540);
    c.drawImage(ground("water"), 0, 0, 960, 540);
    bloom(c, 175, 19, 360, 198, C.membrane, .24, 91);
    for (let i = 0; i < 80; i++) {
      const x = 975 * r(), y = 232 + r() * 70;
      bloom(c, x, y, r() * 68 + 28, r() * 79 + 32, mix(straw, jade, r()), .57, i + 97);
    }
    const plaster = mix(C.paper, C.energy, .078);
    fill(c, "M189 316V52L692 -35L839 34V313Z", plaster);
    fill(c, "M692 -35L839 34V313L692 316Z", mix(plaster, C.machine, .24));
    const shutter = mix(C.energy, C.ok, .21);
    for (const level of [0, 1]) {
      for (const x of [238, 348, 461, 568, 653, 754]) {
        c.save(); c.translate(x, 64 + level * 142 - (x - 250) * .061);
        if (x > 700) c.scale(.87, 1);
        fill(c, "M-20 103V20A20 20 0 0 1 20 20V103Z", mix(black, C.paper, .2));
        line(c, "M-21 103V20A21 21 0 0 1 21 20V103M0 0V103M-21 21H21M-21 63H21", C.paper, 3);
        for (const side of [-1, 1]) {
          c.save(); c.scale(side, 1);
          fill(c, "M25 102V2Q42 9 42 24V102Z", shutter);
          for (let i = 20; i < 102; i += 5) line(c, `M27 ${i}h13`, wash(umber, .49), 1.1);
          c.restore();
        }
        c.restore();
      }
      const y = 34 + level * 137;
      fill(c, `M157 ${y}L695 ${y - 39}L875 ${y - 9}v13l-180 -27L157 ${y + 15}Z`, mix(black, C.paper, .21));
      line(c, `M157 ${y}L695 ${y - 39}L875 ${y - 9}`, black, 5);
    }
    for (const x of [166, 301, 428, 561, 695, 868]) line(c, `M${x} ${x > 700 ? 28 : 34 - (x - 157) * .072}V307`, black, 4.5);
    line(c, "M166 118L695 79L868 112", black, 4);
    for (let x = 166; x < 855; x += 17) {
      const y = x < 695 ? 119 - (x - 166) * .074 : 80 + (x - 695) * .19;
      line(c, `M${x} ${y}l16 50m-16 1 16 -51m-16 0v51`, mix(black, smoke, .3), 1.3);
    }
    palm(c, 844, 62, .87, 38); palm(c, 111, 89, 1.15, 42);
    for (let i = 0; i < 104; i++) {
      const x = 985 * r(), y = 279 + 45 * r();
      bloom(c, x, y, 12 + r() * 43, 18 + r() * 23, mix(C.ink, straw, r()), .83, i + 18);
      if (r() > .68) dot(c, x, y, 2 + r() * 3.4, mix(C.proton, C.selfish, r()));
    }
    c.fillStyle = wash(C.water, .34); c.fillRect(0, 0, 960, 324);
    const stone = mix(C.paper, C.proton, .16);
    for (const y of [313, 396, 497]) {
      c.fillStyle = stone; c.fillRect(0, y, 960, 113);
      bloom(c, 143, y + 20, 167, 19, C.energy, .22, y);
      c.fillStyle = mix(stone, black, .36); c.fillRect(0, y + 39, 960, 58);
      line(c, `M0 ${y + 36}H960`, C.paper, 5);
      line(c, `M0 ${y + 42}H960`, wash(umber, .64), 3);
      for (let i = 0; i < 80; i++) line(c, `M${r() * 960} ${y + 26 * r() + 9}l${r() * 85} -1`, wash(umber, r() * .19), r() * 4);
    }
    bloom(c, 478, 336, 183, 14, black, .42, 87);
    grain(c, all, .27);
  });
}

// Comb short broken strands along a wash, in the direction the fur lies.
function tuft(c: Pen, x: number, y: number, w: number, dx: number, dy: number, ink: string) {
  const r = brushRandom(x + y);
  const p = new Path2D();
  for (let i = 0; i < w * 1.7; i++) {
    const a = x + r() * w, b = y + 18 * r(), k = .39 + .71 * r();
    p.moveTo(a, b); p.quadraticCurveTo(a + dx * .36 * k, b + dy * .46 * k, a + dx * k + 6 * r() - 3, b + dy * k);
  }
  line(c, p, ink, .64);
}

// The same sitter as development/paw-house, after Jessie Tarbox Beals,
// Cat seated, probably on a blanket (1903–28, Schlesinger Library,
// Flickr 15173920858). Coordinates in an 832 × 960 crop of the face.
const coat = mix(C.ink, C.selfish, .085);
function head() {
  return plate(800, 690, c => {
    c.translate(136, 31); c.scale(.64, .64);
    const face = new Path2D(`M76 344Q42 230 77 116Q105 30 182 111Q259 187 302 274
      Q408 231 532 265C598 174 686 70 729 76Q795 82 746 313
      C736 370 795 516 739 653Q709 778 574 827Q457 896 294 838
      C160 807 59 732 63 593Q43 458 76 344Z`);
    fill(c, face, coat);
    c.save(); c.clip(face);
    bloom(c, 152, 333, 176, 312, C.machine, .53, 24);
    bloom(c, 420, 193, 173, 225, smoke, .28, 58);
    bloom(c, 684, 422, 184, 118, umber, .4, 18);
    const lining = mix(C.selfish, fur, .54);
    for (const ear of ["M100 329Q64 239 107 112Q149 83 263 291Q174 286 100 329Z",
      "M567 279Q697 96 736 109Q762 171 721 309Q615 263 567 279Z"]) {
      fill(c, ear, mix(coat, lining, .62));
      line(c, ear, wash(smoke, .42), 7);
    }
    for (let i = 0; i < 6; i++) {
      tuft(c, 85, 180 + i * 26, 57, 65 + i * 9, -43, wash(fur, .24));
      tuft(c, 681, 161 + i * 27, 53, -73 - i * 9, -40, wash(fur, .19));
    }
    for (let i = 0; i < 11; i++) {
      const x = 127 + 56 * i, h = 35 * Math.cos(i);
      tuft(c, x, 342 + h, 73, (5 - i) * 25, -113, wash(smoke, .24));
      tuft(c, x, 391 + h, 78, (i - 5) * 17, 67, wash(coat, .48));
    }
    const mask = new Path2D(`M445 368Q461 493 504 574Q550 622 648 644Q711 669 745 637
      L748 877H58V647Q154 699 290 625Q374 601 403 524Q429 456 445 368Z`);
    fill(c, mask, fur);
    c.save(); c.clip(mask);
    bloom(c, 543, 820, 244, 73, umber, .39, 817);
    bloom(c, 458, 544, 59, 104, umber, .17, 112);
    bloom(c, 326, 670, 103, 97, C.card, .88, 209);
    bloom(c, 669, 694, 93, 87, C.proton, .13, 14);
    c.restore();
    tuft(c, 426, 438, 27, -3, -77, wash(fur, .52));
    tuft(c, 397, 568, 106, -3, -83, wash(fur, .36));
    tuft(c, 260, 661, 113, -111, -32, wash(fur, .71));
    tuft(c, 547, 652, 121, 105, -39, wash(fur, .67));
    // Keep the two inner corners and the slightly different lids of the photo.
    const iris = mix(C.energy, C.ok, .37);
    for (const [x, y, side] of [[309, 519, -1], [580, 516, 1]]) {
      c.save(); c.translate(x, y); c.scale(side, 1);
      const lid = new Path2D(side < 0
        ? "M-69 30Q-28-65 67-22C54 29 12 53-69 30Z"
        : "M-64 29Q-34-63 69-22Q48 60-64 29Z");
      fill(c, lid, mix(iris, C.paper, .47));
      c.save(); c.clip(lid);
      bloom(c, 17, -22, 60, 42, C.ok, .63, 15);
      bloom(c, -19, 24, 51, 21, C.energy, .62, 16);
      const pupil = new Path2D();
      pupil.ellipse(0, 0, 18, 42, -.04 * side, 0, Math.PI * 2);
      fill(c, pupil, coat);
      dot(c, -14 * side, -12, 8, C.card);
      dot(c, -26 * side, -7, 3, C.card);
      c.restore();
      line(c, lid, C.ink, 7);
      line(c, "M-72 42Q-40-71 70-23L98-26", C.ink, 12);
      line(c, "M-28 50Q54 55 73-9M-58-36Q-4-91 79-42", wash(smoke, .56), 4);
      tuft(c, 37, 23, 76, 92, 52, wash(smoke, .23));
      c.restore();
    }
    const nose = "M406 630Q425 612 456 623Q501 613 514 631Q510 657 486 665L463 697Q451 698 435 668Q405 655 406 630Z";
    fill(c, nose, mix(C.selfish, C.paper, .42)); line(c, nose, umber, 5);
    line(c, "M411 641Q425 629 439 651M477 651Q499 626 509 642", umber, 8);
    line(c, "M459 697L460 735M354 743Q408 765 460 735Q510 763 556 739", umber, 5);
    bloom(c, 457, 793, 96, 42, fur, .51, 95);
    tuft(c, 376, 792, 162, 6, 29, wash(C.card, .19));
    grain(c, face, .5); c.restore();
    line(c, face, coat, 4);
    tuft(c, 310, 259, 199, -13, -21, wash(coat, .61));
    for (const s of [-1, 1]) {
      c.save(); c.translate(450, 687); c.scale(s, 1);
      line(c, "M99-241Q145-367 245-404M119-251Q162-349 285-357", wash(fur, .46), 2.1);
      for (let j = 0; j < 9; j++) {
        const x = 100 + 18 * (j % 3), y = j * 9 - 37;
        const w = 438 + 42 * Math.sin(j * 4 + s);
        const whisker = `M${x} ${y}Q292 ${y - 81} ${w} ${j * 29 - 86}`;
        line(c, whisker, wash(coat, .33), 4.6);
        line(c, whisker, wash(C.card, .9), 2.8);
        dot(c, x, y, 3.8, wash(umber, .71));
      }
      c.restore();
    }
  });
}

function mitten() {
  return plate(240, 433, c => {
    c.translate(-188, -475);
    const p = new Path2D("M208 473C192 555 236 589 221 696Q212 776 215 815C212 840 218 863 235 862C235 882 256 898 271 886Q296 889 299 863C322 859 324 828 327 811Q350 846 372 804C389 808 399 784 396 762C392 736 358 720 344 687C322 624 332 555 333 473Z");
    fill(c, p, fur);
    c.save(); c.clip(p);
    fill(c, "M180 464H348V701Q275 669 182 714Z", coat);
    bloom(c, 228, 626, 43, 112, C.machine, .45, 63);
    tuft(c, 218, 681, 118, -2, 37, wash(coat, .6));
    tuft(c, 218, 695, 118, 2, -29, wash(fur, .47));
    bloom(c, 324, 760, 57, 106, umber, .15, 74);
    bloom(c, 384, 807, 63, 51, C.proton, .1, 37);
    bloom(c, 254, 882, 105, 38, umber, .16, 18);
    bloom(c, 243, 772, 62, 94, C.card, .83, 19);
    fill(c, "M269 814Q283 866 259 887Q279 891 301 859Q321 858 327 811L314 781Q322 846 302 828Q299 863 280 868Z", wash(umber, .12));
    fill(c, "M288 719Q312 762 332 799Q354 831 374 794L378 838L324 843Z", wash(umber, .16));
    for (const [x, y, w, d] of [[231, 686, 51, -2], [287, 690, 56, 24], [321, 715, 42, 38], [222, 742, 58, -6], [248, 761, 48, 8]]) {
      tuft(c, x, y, w, d, 53, wash(umber, .09));
      tuft(c, x - 1, y, w, d, 48, wash(fur, .56));
    }
    for (const crease of ["M241 815Q230 843 235 862", "M272 831Q283 858 271 886", "M301 817Q310 839 299 863", "M294 751Q313 767 327 811", "M339 752Q351 792 372 804"]) {
      line(c, crease, wash(umber, .12), 6);
      line(c, crease, wash(umber, .66), 1.65);
    }
    for (const [x, y, d] of [[221, 806, -4], [260, 825, 7], [288, 815, 8], [306, 796, 7], [327, 761, 18], [359, 740, 24]]) {
      tuft(c, x, y, 15, d, 29, wash(umber, .105));
      tuft(c, x, y, 21, d, 26, wash(fur, .71));
    }
    line(c, "M302 815Q310 839 299 863M343 766Q357 801 372 804", wash(umber, .44), 1.3);
    grain(c, p, .34);
    c.restore(); line(c, p, umber, 1.35);
  });
}

const toes = [[225, 842, 187, 877], [251, 870, 240, 916], [285, 868, 286, 916], [314, 835, 333, 888], [347, 806, 369, 858], [382, 784, 423, 816]];

export function portrait(c: Pen, t: number, near: number, count: number, extra: number, side: number) {
  const k = lerp(.5, 2.29, near) - .19 * side;
  const x = lerp(419, 462, near) - 200 * side, y = lerp(383, 116, near) + 55 * side;
  const here = (u: number, v: number) => [x + k * (u - 300), y + k * (v - 770)] as const;
  const isolate = ease(near, .26, .56);
  c.save();
  c.translate(x, y); c.scale(k, k); c.translate(-300, -770);
  faded(c, 1 - isolate, () => {
    c.drawImage(cached("villa", steps), -538, 4, 1920, 1080);
    fill(c, "M203 618Q176 462 293 337Q405 205 588 374C632 433 636 520 608 603Q492 735 303 656Z", coat);
    const bib = new Path2D("M294 458Q392 556 542 457L518 601Q448 665 407 673Q368 658 309 612Z");
    fill(c, bib, fur);
    c.save(); c.clip(bib);
    bloom(c, 444, 548, 143, 113, umber, .58, 35);
    bloom(c, 355, 626, 51, 74, coat, .35, 12);
    tuft(c, 327, 558, 144, -36, 77, wash(fur, .45));
    c.restore();
    tuft(c, 350, 610, 116, -24, 39, wash(fur, .68));
    c.save(); c.translate(820, -14); c.scale(-.96, .945); c.rotate(-.01);
    c.drawImage(cached("mitten", mitten), 188, 475, 240, 433); c.restore();
  });
  c.drawImage(cached("mitten", mitten), 188, 475, 240, 433);
  faded(c, 1 - isolate, () => {
    c.translate(0, 4 * Math.sin(t * 2));
    c.drawImage(cached("tuxedo", head), 0, 0, 800, 690);
  });
  c.restore();
  toes.forEach(([a, b, u, v], i) => {
    const [tx, ty] = here(u, v);
    const ink = i === 5 ? C.selfish : C.ink;
    faded(c, ease(count, i * .104, .35) * (1 - (i === 5 ? ease(side, .27, .4) : ease(extra, 0, .5))), () => {
      const [px, py] = here(a, b);
      line(c, `M${px} ${py}L${lerp(px, tx, .69)} ${lerp(py, ty, .69)}`, ink, 1.7);
      dot(c, px, py, 3.6, ink);
      say(c, String(i + 1), tx, ty, { size: i === 5 ? 42 : 36, weight: 700, color: ink, halo: false });
    });
  });
  const [sx, sy] = here(377, 773);
  c.save(); c.translate(sx, sy); c.rotate(-.42);
  ring(c, 0, 0, k * 21, k * 37, ease(extra, .27, .73));
  c.restore();
}
