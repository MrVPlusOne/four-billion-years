// A quiet follicle and a quiet patch of wiring. The cells stir just a
// little for the whole comparison. None of the extra channels is open.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { bCell } from "../cells";
import { synapse } from "./synapse";
import { blue, edge, oval, pale } from "../cells-art";
import type { Moments } from "../film";
import { C, W, H, cached, camera, clamp, during, ease, faded, lerp, mix, wash } from "../kit";

const { sin, cos, PI } = Math;
const jade = mix(C.ok, C.membrane, .51);
const amber = mix(C.energy, C.proton, .47);
const milk = pale(C.energy, .76);

// A section through the pale centre of the same lymph node as in the
// race. Ranks of smaller nuclei mark its edge.
function follicle() {
  return plate(790, H, c => {
    c.translate(115, 7);
    c.scale(1.08, 1.17);
    const rand = brushRandom(6273);
    // Same hilum, capsule and vessels as the earlier view of the node.
    const shell = new Path2D(`M81 223C98 120 205 48 335 60C435 66 513 134 497 198
      C486 252 433 218 405 249C380 279 451 322 397 365C349 406 250 401 166 379C101 362 63 303 81 223Z`);
    for (const d of ["M183 157Q158 71 81 25M131 80L132 22", "M334 96Q351 61 399 14",
      "M147 328Q81 338 49 401M90 353Q55 352 16 339", "M406 279Q514 261 585 329"]) {
      line(c, d, edge(jade), 18);
      line(c, d, pale(jade, .58), 15);
      line(c, d, wash(C.paper, .57), 5);
    }
    c.save();
    c.clip(shell);
    fill(c, shell, pale(jade, .46));
    for (let j = 0; j < 47; j++)
      bloom(c, rand() * 531, rand() * H, 81, 64, j % 3 ? C.membrane : C.water, .11, j + 23);
    for (let i = 0; i < 2700; i++) {
      const x = 690 * rand() - 94, y = 540 * rand(), r = 2 + 7 * rand(), a = rand() * PI;
      const cell = oval(x, y, r, .83 * r, a);
      fill(c, cell, wash(i % 4 ? C.water : C.membrane, .06 + .27 * rand()));
      line(c, cell, wash(C.ink, .46), 1);
      fill(c, oval(x, y + .6, .62 * r, .56 * r, a), wash(blue, .62));
    }
    for (let i = 0; i < 140; i++) {
      const a = rand() * 2 * PI, r = 211 + 51 * rand(), arc = new Path2D();
      arc.ellipse(255, 268, r * 1.14, r * .91, -.52, a, a + rand() * 1.26);
      line(c, arc, wash(C.water, .11 + .17 * rand()), .42 + rand());
    }
    for (const [x, y, r] of [[424, 158, 44], [343, 117, 33], [140, 205, 25], [152, 277, 39], [219, 332, 26], [343, 323, 34]]) {
      const area = oval(x, y, r, .91 * r, -.36);
      fill(c, area, pale(C.water, .48));
      line(c, area, blue, 4);
      for (let j = 0; j < r * 3; j++) {
        const a = j * 2.41, z = Math.sqrt(rand()) * r * .83;
        dot(c, x + z * cos(a), y + z * sin(a) * .91, 2, wash(blue, .32));
      }
    }
    const pocket = oval(254, 229, 134, 106, -.52);
    fill(c, pocket, pale(jade, .52));
    c.clip(pocket);
    bloom(c, 154, 404, 206, 106, C.membrane, .44, 619);
    bloom(c, 339, 199, 187, 174, C.water, .65, 440);
    bloom(c, 228, 225, 137, 122, C.paper, .86, 442);
    for (let i = 0; i < 64; i++) {
      const a = rand() * 2 * PI, r = 127 + rand() * 125;
      const x = 240 + r * cos(a), y = 261 + r * sin(a);
      const size = 5 + 34 * rand();
      const cell = oval(x, y, size, size * .94, a);
      fill(c, cell, wash(C.water, .29));
      line(c, cell, wash(blue, .17), 1);
      dot(c, x - 1, y + 2, size * .72, wash(blue, .11));
    }
    c.restore();
    grain(c, shell, .49);
    line(c, shell, pale(jade, .72), 10);
    line(c, shell, blue, 2);
    for (const [d, dye] of [
      ["M525 219Q483 216 433 238Q405 253 373 231", C.membrane],
      ["M515 244Q505 227 423 252Q395 275 367 255", C.selfish],
    ]) {
      line(c, d, edge(dye), 10);
      line(c, d, pale(dye, .35), 7);
    }
    c.globalCompositeOperation = "destination-in";
    const edgeFade = c.createLinearGradient(454, 0, 495, 0);
    edgeFade.addColorStop(0, C.paper);
    edgeFade.addColorStop(1, wash(C.paper, 0));
    c.fillStyle = edgeFade;
    c.fillRect(-106, 0, 710, 460);
  });
}

function family(c: Pen, t: number, light: number) {
  c.drawImage(cached("follicle", follicle), -171, 0, 790, H);
  const cells = [
    [274, 179, 78], [285, 304, 73], [163, 346, 73], [147, 217, 97],
  ];
  cells.forEach(([x, y, size], i) => {
    bCell(c, x + 3.5 * sin(t * .71 + i), y + 3.6 * cos(t * .92 + 2 * i), size,
      { t: .69 * t + i, tip: "step", angle: .028 * sin(t * .88 + i), alpha: light });
  });
}

// The loop, flared lip and clapper of the brass bell on the cover.
// Its clapper hangs straight down. The sound has already died away.
function stillBell() {
  return plate(220, 350, c => {
    c.translate(110, 239);
    const dark = edge(amber), brass = pale(C.energy, .24);
    line(c, "M0 -242V-92", dark, 6); line(c, "M-1 -242V-93", brass, 1.6);
    const loop = "M0 -58C-26 -64 -20 -94 0 -94C20 -94 25 -64 0 -58";
    line(c, loop, dark, 12); line(c, loop, brass, 8);
    line(c, "M-17 -76Q-16 -90 -5 -93M16 -82Q19 -75 14 -68", milk, 2);
    for (let i = 0; i < 3; i++) {
      const y = -98 - i * 6;
      line(c, `M-8 ${y}l14 -3`, dark, 6); line(c, `M-8 ${y - 1}l14 -3`, brass, 2.5);
    }
    const crown = new Path2D(`M-89 55Q-90 48 -81 44C-52 22 -63 -33 -30 -51Q-12 -61 -13 -63Q0 -69 13 -63
      Q13 -59 30 -51C63 -33 52 22 81 44Q90 48 89 55C89 81 -89 81 -89 55Z`);
    fill(c, crown, brass);
    c.save(); c.clip(crown);
    bloom(c, -26, -18, 36, 58, milk, .76, 24);
    bloom(c, 39, 26, 37, 87, amber, .73, 34);
    fill(c, "M10 -53Q43 -27 49 34L18 32Q33 -10 10 -53", wash(dark, .56));
    fill(c, "M-48 18Q-46 -27 -12 -47Q-27 -8 -28 17Z", milk);
    for (const [x, y] of [[44,-32], [58, 18], [65, 27], [81, 44]]) {
      const seam = `M${-x} ${y}Q0 ${y - 16} ${x} ${y}`;
      line(c, seam, dark, 4.6); line(c, seam, milk, 1.85);
    }
    grain(c, crown, .65);
    c.restore();
    line(c, crown, dark, 2.6);
    fill(c, oval(0, 57, 86, 15), dark);
    dot(c, 0, 70, 17, dark); dot(c, 0, 70, 14, amber);
    line(c, "M-10 68Q-8 61 -3 60", milk, 4);
    line(c, "M-88 55C-88 78 -13 74 -13 74M13 74Q87 75 88 55", brass, 3.6);
  });
}

// Blend the two cut ends of the shared synapse into a continuous branch.
// The overlay has the exact same outline where the two paintings meet.
export function featherEnds(c: Pen, scale: number) {
  c.save();
  c.globalCompositeOperation = "destination-in";
  const gradient = c.createLinearGradient(0, -43 * scale, 0, 36 * scale);
  for (const [k, a] of [[0, 1], [.029, 1], [.10, 0], [.735, 0], [.976, 1], [1, 1]])
    gradient.addColorStop(k, wash(C.paper, a));
  c.fillStyle = gradient;
  c.fillRect(-500, -300, 1000, 600);
  c.restore();
}

// Each contact lies at the end of two branches. Keep the gap clear of
// all the foreground fibres, especially the ones from the smaller cells.
const sites = [
  [710, 239, 247, -.17],
  [560, 410, 119, .42],
  [862, 91, 125, .43],
  [864, 410, 147, -.49],
  [559, 106, 123, -.27],
];
const fibres = [
  "M687 105C679 55 754 65 736 -18M733 373C741 441 609 437 670 565",
  "M587 350C596 307 515 335 484 274S504 170 396 102M533 470Q514 512 451 539",
  "M891 29Q902 6 897 -23M833 153C811 198 965 129 975 88",
  "M826 339C789 293 900 297 907 214Q914 158 987 137M902 481Q923 521 975 518",
  "M541 41Q536 3 510 -16M577 171C590 218 485 177 416 210",
];

function wiring() {
  return plate(W, H, c => {
    const rng = brushRandom(412);
    for (let i = 0; i < 8; i++)
      bloom(c, 450 + rng() * W / 2, rng() * H, 132, 118, C.membrane, .16, i + 21);
    for (let i = 0; i < 83; i++) {
      const x = 430 + 722 * rng(), u = (rng() - .5) * 465, y = 160 + rng() * 245;
      const path = `M${x} -9c${-u} 155 ${u} ${y - 149} 0 ${y}t${u} 456`;
      line(c, path, wash(C.membrane, .12 + .34 * rng()), .72 + 1.55 * rng());
    }
    for (const [x, y, size, angle] of [
      [500, 232, 71, -.22], [960, 273, 106, .49], [709, 472, 68, -.73],
      [798, 8, 70, .61], [636, 35, 74, .36], [936, 533, 66, -.54],
    ]) faded(c, .31, () => {
      c.translate(x, y); c.rotate(angle); c.scale(size / 100, size / 100);
      line(c, "M0 -49Q0 -102 -65 -123M0 49Q4 119 -96 170", C.membrane, 9);
      c.drawImage(cached("resting", contact), -54, -62, 108, 124);
    });

    line(c, "M729 401C697 463 764 479 741 572M750 536Q764 478 811 482M709 61Q667 68 651 -20M530 316Q517 288 542 257M869 162Q898 152 916 115M907 214Q940 184 963 213M513 497Q458 508 444 471", pale(C.membrane, .28), 2.4);
    for (const [i, [, , size]] of sites.entries()) {
      const path = fibres[i], width = size * .082;
      line(c, path, blue, width + 3);
      line(c, path, mix(C.membrane, C.water, .49), width);
      line(c, path, pale(C.membrane), width * .31);
      // Fine streaks of pigment follow the bend in the fibre.
      c.save();
      c.translate(-width * .31, 0);
      line(c, path, wash(blue, .48), .85);
      c.translate(width * .51, 0);
      line(c, path, wash(C.paper, .61), .66);
      c.restore();
    }
    for (const [x, y, size, angle] of sites) {
      c.save(); c.translate(x, y); c.rotate(angle);
      c.drawImage(cached("resting", contact), -size * .54, -size * .62, size * 1.08, size * 1.24);
      c.restore();
    }
    c.globalCompositeOperation = "destination-in";
    const fade = c.createLinearGradient(469, 0, 553, 0);
    fade.addColorStop(0, wash(C.paper, 0)); fade.addColorStop(1, C.paper);
    c.fillStyle = fade;
    c.fillRect(0, 0, W, H);
  });
}

function contact() {
  return plate(270, 310, c => {
    c.translate(135, 155); c.scale(2.5, 2.5);
    synapse(c, 0, 0, 100);
    c.drawImage(plate(270, 310, q => {
      q.translate(135, 155); q.scale(2.5, 2.5);
      const neck = new Path2D(`M-11 -35V-43Q-10 -49 -4.3 -56L4.3 -56Q10 -49 11 -43V-35
        M-50 36Q-44 11-28 10Q0 8 28 10Q46 11 50 36
        C52 47 12 43 4.5 56L-4.5 56C-10 43 -53 50 -50 36Z`);
      fill(q, neck, pale(C.membrane, .76));
      q.save(); q.clip(neck);
      bloom(q, 0, 34, 57, 22, C.machine, .44, 24);
      bloom(q, -19, 45, 27, 14, C.membrane, .33, 42);
      grain(q, neck, .46);
      q.restore();
      line(q, neck, blue, .85);
      const seam = mix(C.membrane, C.water, .49);
      for (const v of [-56, 56]) {
        line(q, `M-3.9 ${v}h7.8`, seam, 1.45);
        line(q, `M-1 ${v}h2`, pale(C.membrane), 1.44);
      }
      featherEnds(q, 1);
    }), -54, -62, 108, 124);
  });
}

function hereAndThere(c: Pen, age: number) {
  const extras = [[-1, 0, 1], [1], [-1, 0], [0, 1], [-1, 0, 1]];
  for (const [i, [x, y, size, angle]] of sites.entries()) {
    const lit = ease(age, 0, .89);
    faded(c, lit, () => {
      c.translate(x, y); c.rotate(angle); c.scale(size / 100, size / 100);
      for (const j of extras[i]) {
        const v = 9 + .16 * j * j;
        for (const s of [-1, 1]) {
          const lip = new Path2D();
          lip.roundRect(j * 12 + s * 1.46 - 1.33, v - 3.8, 2.66, 8.8, 1.3);
          fill(c, lip, pale(C.ok, .55));
          line(c, lip, edge(C.ok), .83);
        }
      }
    });
  }
}

export function atRest(c: Pen, t: number, m: Moments, rest: number) {
  const at = (zh: string, en: string) => m("traces", zh, en);
  const group = at("放在一小群细胞里", "a small group of cells");
  const key = at("它们带着对得上的钥匙", "They carry the right key");
  const wait = at("等那种病毒再来", "waiting for that virus");
  const bell = at("那声铃响", "The sound of the bell");
  const gone = at("早就没了", "is long gone");
  const electricity = at("电也早就跑完了", "and so is the electricity");
  const left = at("留下来的", "What's left");
  const gates = at("多出来的那几扇门", "a few extra gates");
  const split = ease(t, wait, clamp(bell - wait + .6, 1.68, 3.15));
  const close = ease(t, key, clamp(wait - key - 1.5, 1.6, 2.42));
  const show = ease(t, electricity, clamp(left - electricity + .12, .88, 1.7));
  faded(c, split, () => {
    faded(c, .06 + .84 * show, () => c.drawImage(cached("wiring", wiring), 0, 0, W, H));
    faded(c, during(t, bell, Math.max(gone + 1.02, electricity + .2), .55), () => {
      c.drawImage(cached("silent bell", stillBell), 617, 0, 220, 350);
    });
    hereAndThere(c, t - gates);
  });
  // Follow the uppermost key in screen space throughout both moves.
  // Its cell must stay in view as the bell takes the other half.
  const zoom = lerp(1.29 + 2.53 * close, 1, split);
  const x = lerp(390, 480, close), y = lerp(115, 270, close);
  const focusX = 147 + (480 - lerp(x, 147, split)) / zoom;
  const focusY = 151 + (270 - lerp(y, 151, split)) / zoom;
  camera(c, focusX, focusY, zoom, () => {
    faded(c, rest, () => family(c, t - group, ease(t, group, .67)));
  });
}
