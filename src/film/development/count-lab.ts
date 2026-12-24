// Night watch and the notebook. Silhouette after "Lorin Ward looking
// into a microscope" (DPLA 92afd918d8098bb3fcf05c90b159fa1c, PD-US).
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, microscope } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, W, H, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { worm } from "../shuffle/worms-art";

const lamp = mix(C.energy, C.paper, .61);
const steel = mix(C.water, C.machine, .68);
const blue = mix(C.ink, C.membrane, .26);
const sepia = mix(C.ink, C.proton, .34);

function room() {
  return cached("night watch", () => plate(W, H, c => {
    c.drawImage(ground("night"), 0, 0, W, H);
    const glass = new Path2D("M0 0H578V324H0Z");
    c.save();
    c.clip(glass);
    fill(c, glass, blue);
    bloom(c, 335, 201, 422, 200, C.membrane, .63, 71);
    bloom(c, 255, 243, 391, 118, steel, .68, 2);
    bloom(c, 525, 10, 274, 175, C.ink, .65, 50);
    const rand = brushRandom(109);
    for (let i = 0; i < 77; i++) dot(c, rand() * 579, rand() * 198, .4 + rand(), wash(C.water, rand() * .62));
    fill(c, "M-5 268L48 220L89 239V213H105V245L170 264L198 227L254 257L378 243L445 216H471V186H488V205L522 198L588 226V331H-5Z", wash(C.ink, .67));
    fill(c, "M-10 286H95L174 249L219 273V325H-10ZM424 316L489 251H523V226H536V251L601 302V331H413Z", blue);
    for (const x of [22, 44, 120, 147, 402, 525, 549]) fill(c, `M${x} ${x > 500 ? 287 : 265}h9v13h-9Z`, wash(lamp, .63));
    grain(c, glass, .34);
    c.restore();
    fill(c, "M0 308H580V331H0ZM0 60H578V74H0ZM150 0H165V309H150ZM563 0H585V317H563Z", C.ink);
    line(c, "M165 74V308H563V74M165 0V60H562M0 74H150V308", wash(steel, .6), 2);
    bloom(c, 726, 340, 291, 210, C.energy, .25, 40);
    const table = new Path2D("M0 348L970 322V556H0Z");
    fill(c, table, sepia);
    c.save();
    c.clip(table);
    bloom(c, 714, 407, 370, 91, C.energy, .57, 83);
    bloom(c, 356, 517, 489, 175, C.ink, .59, 621);
    for (let i = 0; i < 143; i++) {
      const x = rand() * 990, y = 322 + rand() * 240;
      line(c, `M${x} ${y}q83 -4 195 -5`, wash(i % 4 ? C.ink : lamp, .08), rand() * 1.8);
    }
    grain(c, table, .53);
    c.restore();
    // The shade cuts a warm pool out of the cool window light.
    line(c, "M990 267L892 46L773 81", C.ink, 17);
    line(c, "M987 270L891 51L773 85", steel, 2.2);
    dot(c, 891, 50, 11, C.machine);
    dot(c, 891, 50, 5, C.ink);
    fill(c, "M765 55L800 66L790 106L749 93Z", C.machine);
    fill(c, "M679 129Q716 60 768 76Q823 91 813 168Z", mix(C.machine, C.ink, .49));
    line(c, "M777 82Q816 105 809 163M682 126Q729 66 762 80", wash(steel, .72), 2);
    fill(c, oval(746, 148, 69, 16, .28), lamp);
    dot(c, 742, 149, 14, C.paper);
    line(c, oval(746, 148, 69, 16, .28), C.ink, 3);
    // The microscope stand, revolving nosepiece and illuminated slide.
    fill(c, "M309 437Q322 416 399 415L499 425Q513 437 500 450H312Z", C.ink);
    line(c, "M314 434Q353 424 392 423L483 431", steel, 2);
    line(c, "M345 424C291 378 347 272 420 275L447 311", C.ink, 30);
    line(c, "M330 377C318 350 357 278 414 276", steel, 3);
    line(c, "M350 403Q331 371 368 327", C.machine, 5);
    fill(c, "M395 200L424 185L476 281L478 310L428 325L426 260Z", C.ink);
    fill(c, "M401 204L414 196L441 245L426 251Z", steel);
    line(c, "M405 205L426 244M456 258L471 287V301M429 262L446 254", lamp, 2.6);
    line(c, "M397 206L425 191M419 253L451 237M430 317L479 302", C.ink, 8);
    for (const i of [-1, 0, 1]) {
      c.save(); c.translate(450 + i * 14, 319 - 4 * i); c.rotate(-.46 * i);
      fill(c, "M-9 -8H9V19H5V28H-5V19H-9Z", C.machine);
      line(c, "M-5 0V17M-2 20V26", lamp, 3);
      line(c, "M-9 12H8M-5 27H5", C.ink, 3);
      c.restore();
    }
    for (const [x, y, r] of [[392, 303, 22], [365, 334, 13]]) {
      dot(c, x, y, r, C.ink);
      line(c, oval(x, y, r - 2), steel, 2);
      dot(c, x, y, r * .43, C.machine);
      dot(c, x - 2, y - 2, r * .22, lamp);
    }
    fill(c, "M380 363H518V374H380ZM413 375H485V387H413Z", C.ink);
    line(c, "M399 362H516M425 384H473", steel, 2);
    line(c, "M420 359H484", lamp, 4);
    line(c, "M441 359H459", C.paper, 5);
    fill(c, oval(448, 415, 32, 7), lamp);
    line(c, oval(448, 415, 32, 7), C.ink, 4);
  }));
}

function observer() {
  return cached("observer", () => plate(510, H, c => {
    c.translate(-99, -101);
    const shape = new Path2D("M92 662L113 588Q111 566 133 537L152 457L183 425Q195 395 225 371Q256 306 283 289L317 272L329 248L348 266Q359 250 364 221Q370 190 399 165Q428 133 454 138Q498 145 522 187L531 201Q540 229 532 269L520 293L499 302L499 326Q500 337 487 332L484 329L469 344L460 348Q457 369 438 365L412 349L392 358L404 414Q402 452 390 491L386 590L462 564Q475 565 477 551L484 519Q487 510 505 501L527 481Q536 475 543 489L540 500Q557 503 556 518Q565 523 562 534Q573 541 565 555Q551 583 517 593L450 648Z");
    fill(c, shape, C.ink);
    c.save(); c.clip(shape);
    bloom(c, 192, 459, 187, 227, C.membrane, .22, 41);
    bloom(c, 501, 388, 147, 269, C.machine, .23, 49);
    const rim = wash(steel, .47);
    fill(c, "M106 603L122 565L176 470L225 371L283 289L323 264L336 284L282 301Q222 381 186 467Z", rim);
    fill(c, "M330 248Q362 288 383 382L364 365L351 326L320 264Z", wash(C.machine, .56));
    line(c, "M317 269Q349 308 370 385L388 379M322 284Q337 317 343 360M249 596Q317 574 371 593", rim, 2);
    line(c, "M227 410Q255 360 293 356Q360 363 361 573M270 374Q230 411 219 543", wash(steel, .25), 2);
    line(c, "M362 226Q376 183 426 149Q467 122 521 185M370 223Q374 198 399 177", rim, 2);
    fill(c, "M334 245Q380 260 403 259L434 239Q464 228 469 274L531 233L536 109H328Z", wash(blue, .49));
    line(c, "M370 238Q379 225 408 210M376 238Q393 215 416 211M383 241L414 222M454 151Q486 158 503 177", wash(steel, .23), 1.8);
    line(c, "M537 485Q518 499 506 503M532 511Q555 490 569 526M544 529Q552 518 570 531", wash(lamp, .34), 2);
    grain(c, shape, .36);
    c.restore();
    line(c, "M532 220Q543 261 520 292M412 349L436 363Q458 372 460 347M398 372Q408 410 403 434M386 590L463 563Q476 564 477 549L484 518Q490 511 505 502L527 480Q539 476 544 490", wash(lamp, .78), 2);
  }));
}

function journal() {
  return cached("open book", () => plate(1040, 604, c => {
    c.translate(40, 28);
    const page = new Path2D("M-7 2Q249 -21 468 12Q701 -14 970 -1L977 523Q742 503 470 536Q266 508 -9 530Z");
    line(c, page, C.ink, 26);
    line(c, page, mix(C.dead, lamp, .42), 14);
    line(c, page, sepia, 7);
    fill(c, page, C.paper);
    c.save(); c.clip(page);
    bloom(c, 847, 48, 526, 111, lamp, .27, 501);
    bloom(c, 142, 487, 366, 135, C.energy, .085, 713);
    for (let i = 0; i < 12; i++) line(c, "M468 12Q477 232 470 536", wash(sepia, .021), .8 + .27 * i * i);
    line(c, "M471 13Q480 218 473 535", C.card, 2);
    grain(c, page, .078);
    c.restore();
    line(c, page, sepia, 1.7);
    // Pencil in the outer margin.
    fill(c, "M956 115L970 59L984 115L981 485H953Z", lamp);
    line(c, "M956 115L970 59L984 115L981 485H953Z", sepia, 2.6);
    fill(c, "M965 80L970 59L975 80ZM956 115Q964 106 972 115L969 485H953Z", C.ink);
    line(c, "M978 115L975 482", C.energy, 7);
  }));
}

// Facts from Nikhil Bhatla's C. elegans Interactive Cell Lineage
// (wormweb.org/celllineage). Tips in daughter order, a = depth zero,
// capitals = programmed deaths. The last two (Z3 and Z2) are germ cells.
const tips = [
  "kKKkKkKkkkKkkKkkKkKkJKkJkkkKlLkkKkkkKlLkJlLklLkkkJkKkKkkkklLklLkkkkkkKkKKkkkkkkkkkkkkKkLlKkKlLkkkKkkJkkJKkkk",
  "kkkklLkkkkKkkKlLkKlLKkklLllkkkkKkJkkkkkkkkkkkkLlkkkkkkkLlkkkkkkKkKkkKlLkkkKkkkKkKkLlkkkkkkkklLkkkkkkkJjjjjkK",
  "KlljjjjjlmnnkjlllmnnjkkkmnoomnookmnoomnookmnoomnookmnoomnoojlllmnnjkkkmnoomnookmnoomnookmnoomnookmnoomnookKK",
  "lljjjjjlmnnkkkkkkkklLjjjjKllllkllknnMmmkMmnnMlopPoonoppnnMmmknNMmmkKmmLnnmmmllnnmmmnnnnnnmkmnoomnoonnmmmmnnn",
  "nnnkKKlljlnnnnmmmooNkkkkkklLkkkkKkkklLkkkkkkkkkkJllkkkkLlJKkkkllkkkkkkkkkllkkkJkkkkkkKkkkkKkkKlLkKlLKkklLllk",
  "kkkkkklLjjjjKllllkmmLllnnMmmkMmnnMlopPoonoppnnMmmknNMmmlLKmmLnnmmmllnnmmmnnnnnnnnkmnoomnoonnmmmllkKKlljlnnnn",
  "mmmooNkkllkkklLkkkkKkkklLkkkkkkkkkkkkkkkkkLlJKkkkllkkkkkkkkkllkkkJkkkkkkKkiiiihiiiiiihiiiiiiiijjjjiiiiiijjjj",
  "kkllkkkKkkkkkJjkklLkkKkkjjkkkkkkjJnnnnnnnnnnrrrrrrrronnnrrrrrrrronkkjjjjqqqqppppppppqqqqqqqqqqqqqqqqrrrrrrrr",
  "rrrrrrrrqqqqqqrssssssqqqqnppqrrrrrrppppmlJjjjjjkKkkkkkkkKkkIkklLkkKkkjjkkkkkkjJjkkjjjJlmpppprrrrrrqppnqqqqss",
  "ssssrqqqqqqrrrrrrrrrrrrrrrrqqqqqqqqqqqqppppmJjjjjjiiiiiIiijjjjjjjjjjjjjjjjiiiiiiiijjjjjjjjjjjjjjjjiiiiiijjjj",
  "iiiiiijjjjff",
].join("");

interface Branch {
  x: number;
  y: number;
  dead: boolean;
  children: Branch[];
}

// Stagger the tips within each generation. Even adjacent sisters get
// separate dots on the paper. Keep the two germ cells out of the count.
function lineage() {
  let i = 0;
  const ends: { x: number; y: number; r: number }[] = [];
  const level = [49, 114, 161, 201, 234, 261, 282, 300, 317, 334, 351, 368, 385, 402, 419, 436, 453, 470, 487];
  function grow(depth: number): Branch {
    const tip = tips[i], y = level[depth];
    if (depth === tip.toLowerCase().charCodeAt(0) - 97) {
      const dead = tip === tip.toUpperCase(), r = dead ? 3.15 : 1.5;
      const bottom = y + 3.4 * (i * 3 % 5);
      // Leave room for the larger red dots without widening the whole tree.
      let x = i ? ends[i - 1].x + .5 : 56;
      for (let j = i - 1; j >= 0 && x - ends[j].x < r + 3.15; j--) {
        const prev = ends[j];
        const dx = Math.sqrt(Math.max(0, (r + prev.r) ** 2 - (bottom - prev.y) ** 2));
        x = Math.max(x, prev.x + dx);
      }
      ends.push({ x, y: bottom, r });
      i++;
      return { x, y: bottom, dead, children: [] };
    }
    const a = grow(depth + 1);
    if (i === tips.length - 2) return a;
    const b = grow(depth + 1);
    return { x: (a.x + b.x) / 2, y, dead: false, children: [a, b] };
  }
  return grow(0);
}
const root = lineage();

function drawTree(c: Pen, t: number, depth: number, strength: number) {
  const ends: Branch[] = [];
  function fork(parent: Branch, level: number, size: number) {
    const { x, y, children } = parent;
    if (!children.length) ends.push(parent);
    if (depth <= level || !children.length) return;
    const k = depth - level, width = [2.5, 2, 1.8, 1.3, 1.1, .9, .8][level] ?? .49;
    const ink = level < 6 ? blue : wash(blue, level < 8 ? .56 : .19);
    const childSize = Math.min([29, 22, 16, 10][level] ?? 0, .78 * (children[1].x - children[0].x));
    const start = y + .39 * size;
    const split = lerp(start, Math.min(children[0].y, children[1].y), .33);
    for (const child of children) {
      const end = lerp(x, child.x, ease(k, .16, .45));
      const elbow = lerp(start, split, ease(k, 0, .16));
      const tip = lerp(elbow, child.y, ease(k, .61, .39));
      line(c, `M${x} ${start}V${elbow}H${end}V${tip}`, ink, width);
      if (childSize) animalCell(c, end, tip, childSize * ease(k, .37, .56), { t, cut: level < 2 ? 1 : 0 });
      if (k >= 1) fork(child, level + 1, childSize);
    }
  }
  animalCell(c, root.x, root.y, 42, { t });
  fork(root, 0, 42);
  for (const { x, y, dead } of ends) {
    if (!dead) dot(c, x, y, 1.36, mix(blue, C.paper, .26));
  }
  for (const { x, y, dead } of ends) {
    if (!dead) continue;
    dot(c, x, y, 3.15, C.paper);
    dot(c, x, y, 2.38 + .46 * strength, C.selfish);
  }
}

export function night(c: Pen, t: number, m: Moments) {
  const s = (zh: string, en: string) => m("sulston", zh, en);
  const name = s("英国人苏尔斯顿", "An Englishman");
  const out = ease(t, name, .52);
  if (out < 1) {
    c.drawImage(ground("night"), 0, 0, W, H);
    microscope(c, 480, 270, 696, { t, inside: () => worm(c, t, 480, 252, 706, -.27, 3) });
  }
  if (!out) return;
  c.save(); c.globalAlpha *= out;
  const scope = s("守着显微镜", "He sat at a microscope");
  const first = s("一次分裂，一次", "one division");
  const whole = s("整本家谱", "to the end");
  const later = s("后来", "Later");
  const zoom = ease(t, scope + .22, 1.88);
  const x = lerp(706, 480, zoom), y = lerp(419, 270, zoom);
  const open = lerp(.385, 1, zoom), lift = lerp(.22, 1, zoom);
  if (zoom < 1) {
    c.save();
    c.translate(x, y);
    c.scale(open / .385, open / .385);
    c.translate(-706, -419);
    c.drawImage(room(), 0, 0, W, H);
    const glint = .14 + .035 * Math.sin(t * 2);
    bloom(c, 448, 357, 59, 46, lamp, glint, 19);
    c.drawImage(observer(), 0, Math.sin(t * 1.8) * .86, 510, H);
    c.restore();
    say(c, tr("约翰·苏尔斯顿", "John Sulston"), 736, 263, {
      size: 32, color: C.paper, weight: 600, halo: false, alpha: during(t, name, scope + .74),
    });
  }
  c.save();
  c.translate(x, y); c.rotate(-.045 * (1 - zoom));
  c.scale(open, lift); c.translate(-480, -270);
  const u = clamp((t - first) / (Math.min(whole + .15, later - 1.64) - first));
  const depth = 5.9 * u + 12.2 * u ** 3;
  const near = ease(t, scope + .22, 1.88) * (1 - ease(u, .44, .52));
  const branch = lerp(root.x, root.children[0].x, ease(u, .17, .26));
  camera(c, lerp(480, branch, near), lerp(270, 133, near), 1 + .74 * near, () => {
    c.drawImage(journal(), -40, -28, 1040, 604);
    faded(c, ease(t, scope + .8, .69), () => drawTree(c, t, depth, ease(u, .85, .15)));
  });
  c.restore();
  const total = ease(u, .9, .1);
  faded(c, total, () => {
    const ink = C.selfish;
    dot(c, 91, 75, 11, ink);
    say(c, "131", 118, 76, { size: 53, weight: 700, color: ink, align: "left", halo: false });
  });
  c.restore();
}
