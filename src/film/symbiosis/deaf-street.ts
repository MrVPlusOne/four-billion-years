// Four runs of three bays, three storeys each. One family tree fills a lighted window.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, camera, drawn, ease, faded, mix, ring, say, wash } from "../kit";
import { letter } from "../molecules";
import { oval } from "../cells-art";

const tile = mix(C.ink, C.machine, .39), stone = mix(C.paper, C.dead, .55);
const brick = mix(C.selfish, C.inkSoft, .37);
const light = mix(C.energy, C.paper, .72);

function pane(c: Pen) {
  const arch = new Path2D("M-24 33V-24Q0-43 24-24V33Z");
  line(c, arch, tile, 8);
  line(c, arch, stone, 5);
  fill(c, arch, tile);
  line(c, "M-24-22H24M0-22V-33M-16-22L-20-26M16-22L20-26", stone, 1.6);
  fill(c, "M-29 31H29L27 36H-27Z", stone);
  line(c, "M-29 31H29M-27 36H27", tile, 1.4);
  for (const side of [-1, 1]) {
    c.save(); c.scale(side, 1);
    fill(c, "M25-21L33-24V27L25 31Z", mix(C.ok, tile, .61));
    for (let j = -18; j <= 26; j += 4) line(c, `M26 ${j}l6-2`, wash(C.paper, .44), .7);
    line(c, "M25-21L33-24V27L25 31Z", tile, 1.2);
    c.restore();
  }
}

const houses = [0, 1, 2, 3].map(i => ({ x: 120 + 240 * i, y: [120, 140, 137, 111][i], slope: [.093, .036, -.042, -.095][i] }));

function lane(c: Pen) {
  c.drawImage(cached("lane", () => plate(960, 540, p => {
    const rand = brushRandom(281);
    bloom(p, 122, 99, 436, 137, C.machine, .27, 44);
    bloom(p, 832, 100, 410, 136, C.membrane, .13, 45);
    // Chimneys and tiled roofs behind the nearer parapets.
    for (let i = 0; i < 17; i++) {
      const x = i * 63, top = 72 + 41 * rand() + 50 * Math.sin(i / 5);
      fill(p, `M${x - 58} 216v-72l47-24V${top - 9}h11v20l58 24v65Z`, wash(C.machine, .24));
    }
    // The wires sag out of sight behind the parapets.
    for (const h of [0, 12, 24]) line(p, `M-5 ${56 + h}L26 ${46 + h}Q186 ${113 + h} 347 ${144 + h}M608 ${143 + h}Q849 ${94 + h} 987 ${2 + h}`, tile, 1);
    for (const [i, { x, y, slope }] of houses.entries()) {
      p.save();
      p.transform(1, slope, 0, 1, x, y);
      const wall = new Path2D("M-119 387V3H-53L-30-17V-25H30V-17L53 3H119V387Z");
      const clay = mix(brick, C.paper, [.38, .54, .32, .48][i]);
      fill(p, wall, clay);
      p.save(); p.clip(wall);
      bloom(p, 91, 25, 103, 340, tile, .44, 213 + i);
      bloom(p, -80, 190, 121, 246, C.energy, .24, 45 + i);
      bloom(p, 0, 361, 215, 84, tile, .65, 4 + i);
      for (let j = 0; j < 670; j++) {
        const bx = (j % 15 - 8) * 17 + Math.floor(j / 15) % 2 * 8, by = Math.floor(j / 15) * 9;
        if (rand() < .42) fill(p, `M${bx} ${by}h15v8h-15Z`, wash(rand() < .6 ? brick : C.paper, .12 * rand() + .04));
        if (j % 15 === 0) line(p, `M-120 ${by}h240`, wash(C.paper, .27), .58);
      }
      grain(p, wall, .86); p.restore();
      line(p, wall, tile, 2);
      const roof = "M-123 3H-57Q-34-1-30-20H30Q34-1 57 3H123";
      line(p, roof, tile, 12); line(p, roof, stone, 7);
      line(p, "M-122 7H-48M48 7H122M-34-26H34", tile, 4);
      line(p, "M-27-12H27M-33-5H33", brick, 2);
      for (const side of [-1, 1]) {
        const a = side * 112;
        line(p, `M${a} 7v371`, tile, 5);
        line(p, `M${a - 1} 7v371`, stone, 2);
        for (let j = 0; j < 12; j++) line(p, `M${side * (46 + 6 * j)} 0v6`, tile, 2);
      }
      for (let r = 0; r < 3; r++) {
        const ay = 52 + r * 90;
        for (const dx of [-72, 0, 72]) {
          p.save(); p.translate(dx, ay); pane(p); p.restore();
        }
        line(p, `M-108 ${ay + 40}H108`, tile, 2);
        line(p, `M-108 ${ay + 38}H108`, stone, 2.2);
      }
      // A black double door between stone posts, with a sculpted lintel.
      fill(p, "M-109 288H109V388H-109Z", mix(tile, brick, .32));
      fill(p, "M-43 391V310H43V391Z", C.ink);
      line(p, "M-49 386V305H49V386", stone, 12);
      line(p, "M-60 301H60L0 276L-60 301Z", tile, 10);
      line(p, "M-60 301H60L0 276L-60 301Z", stone, 6);
      line(p, "M-42 328H42M0 310V390M-21 311V328M21 311V328", C.muted, 2);
      for (const s of [-1, 1]) {
        line(p, oval(s * 9, 353, 3, 5), C.energy, 1.4);
        for (let j = 0; j < 11; j++) line(p, `M${s * 68} ${312 + j * 4}h${s * 30}`, C.muted, 1.3);
      }
      p.restore();
    }
    fill(p, "M0 493L472 512L960 487V551H0Z", stone);
    bloom(p, 511, 546, 700, 38, C.machine, .42, 8);
    for (let i = 0; i < 130; i++) {
      const x = rand() * 960, y = 508 + rand() * 32;
      line(p, `M${x} ${y}h${6 + rand() * 66}`, wash(rand() < .6 ? tile : C.paper, .46), rand() * 2);
    }
    // A parked roadster on the kerb.
    for (const [x, y, s] of [[226, 485, .91], [754, 482, 1.06]]) {
      p.save(); p.translate(x, y); p.scale(s, s);
      for (const h of [-40, 40]) {
        for (let i = 0; i < 8; i++) {
          const dx = 26 * Math.sin(i * Math.PI / 8), dy = 26 * Math.cos(i * Math.PI / 8);
          line(p, `M${h - dx} ${-dy}l${2 * dx} ${2 * dy}`, wash(stone, .76), .7);
        }
        line(p, oval(h, 0, 26), C.ink, 4);
        line(p, oval(h, 0, 24), stone, 1);
      }
      const frame = "M-40 0L-13-31L23-37L-5 1H-40M-5 1L-16-42M40 0L15-55H28Q39-55 29-49M-26-42H-6M-58-33L-40 0L-34-33H-14";
      line(p, frame, stone, 3.8); line(p, frame, tile, 2.2);
      line(p, "M-24-42H-8M-63-33H-22", C.ink, 4);
      line(p, oval(-5, 1, 7), stone, 1.4);
      p.restore();
    }
    // A pole at the near edge.
    line(p, "M15 540L22 26M-15 44L66 47", tile, 10);
    line(p, "M12 540L19 26M-14 42L64 45", C.muted, 2);
    for (const x of [6, 13, 44, 58]) line(p, `M${x} 47V36`, tile, 6);
  })), 0, 0, 960, 540);
}

function tree(c: Pen, size: number, children = 1) {
  c.save(); c.scale(size, size);
  line(c, "M-9-4H9M0-4V6H-9V14M0 6H9V14", C.ink, 1.7);
  const square = (x: number, y: number) => fill(c, `M${x - 4} ${y - 4}h8v8h-8Z`, tile);
  square(-9, -4); dot(c, 9, -4, 4.5, tile);
  for (const [i, x] of [-9, 9].entries()) {
    if (children & (1 << i)) dot(c, x, 14, 4.5, tile);
    else square(x, 14);
  }
  c.restore();
}

export function street(c: Pen, t: number, start: number, families: number) {
  camera(c, 480, 270, 1 + .035 * ease(t, start, 4), () => {
    lane(c);
    for (const [i, { x, y, slope }] of houses.entries()) {
      c.save(); c.transform(1, slope, 0, 1, x, y);
      for (let j = 0; j < 9; j++) {
        faded(c, ease(t, families + .061 * ((11 * j + 3 * i) % 14), .6), () => {
          c.translate((j % 3 - 1) * 72, 52 + Math.floor(j / 3) * 90);
          fill(c, "M-21-20H21V29H-21Z", light);
          tree(c, 1.14, (i + j * j + Math.floor(j / 3)) % 4);
        });
      }
      c.restore();
    }
  });
  say(c, tr("上海", "Shanghai"), 480, 49, { size: 31, weight: 650, alpha: ease(t, families, .42) });
  say(c, tr("36 个家族", "36 families"), 480, 91, { size: 39, weight: 750, alpha: ease(t, families + .24, .48) });
}

export function maternal(c: Pen, k: number) {
  c.save(); c.translate(480, 188);
  // The same pedigree as in the windows. Only the mother's letter travels.
  c.drawImage(cached("lit-window", () => plate(960, 540, p => {
    p.translate(480, 188);
    const pane = new Path2D("M-332 355V-102Q0-307 332-102V355Z");
    fill(p, pane, mix(light, C.paper, .45));
    p.save(); p.clip(pane);
    bloom(p, -218, 200, 199, 252, C.energy, .23, 51);
    bloom(p, 256, 273, 174, 308, C.proton, .21, 14);
    grain(p, pane, .14); p.restore();
    line(p, pane, tile, 12);
    line(p, pane, brick, 4);
    tree(p, 13);
    for (const x of [-117, 117]) for (const y of [-52, 182]) {
      const mark = new Path2D();
      if ((x > 0) === (y < 0)) mark.arc(x, y, 56, 0, Math.PI * 2);
      else mark.rect(x - 50, y - 50, 100, 100);
      p.save(); p.clip(mark);
      bloom(p, x - 24, y - 32, 53, 49, C.machine, .7, 12);
      grain(p, mark, .46); p.restore();
      line(p, mark, C.ink, 2);
    }
  })), -480, -188, 960, 540);
  const paths = [-117, 117].map(x => `M117-52H0V78H${x}V182`);
  for (const path of paths) drawn(c, path, 468, k, C.paper, 12);
  for (const path of paths) drawn(c, path, 468, k, C.energy, 6);
  for (const x of [-117, 117]) {
    faded(c, ease(k, .61, .37), () => letter(c, x, 182, 64, { base: "G", highlight: 1 }));
  }
  letter(c, 117, -52, 64, { base: "G", highlight: 1 });
  say(c, tr("妈妈", "Mother"), 117, -140, { size: 30, weight: 600 });
  say(c, tr("孩子", "Children"), 0, 267, { size: 29, weight: 600, alpha: ease(k, .46, .48) });
  c.restore();
}

const carrier = 11 * 25 + 24;
function place(i: number) {
  const row = Math.floor(i / 25), col = i % 25;
  return [55 + col * 22.2 + row % 2 * 10, 61 + 21 * row + 4 * Math.sin(col * .4)] as const;
}

function person(c: Pen, i: number, lit: boolean) {
  c.save(); c.translate(...place(i));
  c.scale(1 + .11 * Math.sin(i * 7), .93 + .13 * Math.cos(i * 13));
  const ink = lit ? C.proton : mix(C.machine, C.paper, .36 + .15 * Math.cos(i * 5));
  dot(c, 0, -5, 4.1, ink);
  fill(c, "M-8 8Q-8-1 0-1Q8-1 8 8Q0 10-8 8", ink);
  c.restore();
}

export function britain(c: Pen, k: number) {
  c.drawImage(cached("five-hundred", () => plate(630, 500, p => {
    for (let i = 0; i < 500; i++) person(p, i, false);
  })), 0, 0, 630, 500);
  say(c, tr("英国", "Britain"), 773, 127, { size: 34, weight: 570 });
  faded(c, k, () => {
    person(c, carrier, true);
    const [x, y] = place(carrier);
    ring(c, x, y, 13, 13, k, C.selfish);
    const link = `M${x + 14} ${y}L673 340H730`;
    line(c, link, C.paper, 6); line(c, link, C.ink, 1.7);
    letter(c, 773, 340, 88, { base: "G", highlight: 1 });
    say(c, tr("约 1 / 500", "≈ 1 in 500"), 773, 209, { size: 49, weight: 730 });
  });
}
