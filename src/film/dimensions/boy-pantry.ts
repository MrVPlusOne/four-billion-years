// A cupboard with glass doors. Everything in it is within sight.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, mix, wash } from "../kit";
import { stain } from "./boy-ward";

const oak = mix(C.proton, C.ink, .52), bark = mix(oak, C.ink, .54);
const hay = mix(C.energy, C.paper, .4), brass = mix(C.energy, C.proton, .34);
const iron = mix(C.machine, C.ink, .64);

function pear(c: Pen) {
  stain(c, "M-5-37C-22-34-12-19-31 6C-44 34-22 50-2 48C18 53 43 41 34 11C24-10 16-5 14-25Q11-37-5-37Z",
    hay, mix(C.energy, C.ok, .5), 13, 15, 32, 41, oak);
  line(c, "M-3-32Q0-45-10-55", bark, 4);
  fill(c, "M-4-43Q9-64 31-48Q13-34-4-43Z", C.ok);
  line(c, "M-10-34Q-4-30 4-33M-5 47L-1 41L5 47", oak, 1.4);
  const rand = brushRandom(113);
  for (let i = 0; i < 46; i++) dot(c, rand() * 49 - 23, rand() * 28 + 8, .93, wash(oak, .53));
}

function loaf(c: Pen) {
  const bread = "M-130 19Q-128-41-42-53C41-68 124-43 132 12Q135 34 121 46C95 59-92 56-113 48Q-128 42-130 19Z";
  stain(c, bread, brass, oak, 61, 54, 178, 53, bark);
  c.save();
  c.clip(new Path2D(bread));
  bloom(c, -50, -24, 94, 39, hay, .79, 463);
  for (const x of [-111,-62,-11,39]) {
    c.save();
    c.translate(x, 0);
    const cut = "M0-58Q47-43 63 17Q31-35 0-54Z";
    fill(c, cut, hay); line(c, cut, wash(oak, .67), 1.6);
    c.restore();
  }
  const rand = brushRandom(93);
  for (let i = 0; i < 320; i++) {
    const x = rand() * 264 - 132, y = rand() * 120 - 60;
    line(c, `M${x} ${y}l2 1`, wash(i % 3 ? oak : C.paper, rand() * .52), 1 + rand());
  }
  for (let i = 0; i < 7; i++) line(c, `M-132 ${19 + i * 4}q120 22 272 -8`, wash(oak, .6), .9);
  c.restore();
}

function preserves(c: Pen, colour: string) {
  stain(c, "M-44-44Q-44-56-31-59V-78H31V-59Q44-54 44-44V56Q44 67 32 67H-31Q-43 66-43 55Z",
    mix(colour, hay, .29), mix(colour, bark, .42), 18, 27, 66, 90, bark);
  const rand = brushRandom(62);
  for (let i = 0; i < 13; i++) {
    const x = rand() * 50 - 25, y = rand() * 72 - 30;
    dot(c, x, y, 12, wash(colour, .73));
    line(c, `M${x - 10} ${y + 4}q12 12 20-3`, wash(bark, .35), 1.6);
  }
  line(c, "M-36-42H36M-25 59H27M-32-36V48M34-32V4", wash(C.paper, .61), 4);
  stain(c, "M-40-79Q4-83 40-79L51-46L33-49L19-39L-2-49L-14-41L-28-49L-49-44Z",
    C.paper, C.dead, 18, -50, 33, 24, oak);
  line(c, "M-41-66H40M-42-63H41M28-64q47-13 28 19l-28-19l22 40", oak, 2);
}

function shelves(c: Pen) {
  c.fillStyle = bark;
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 4; i++) {
    bloom(c, 113 + i * 224, 153, 185, 448, brass, .28, i + 7);
  }
  for (let j = 0; j < 4; j++) {
    const y = 112 + 181 * j;
    fill(c, `M0 ${y - 22}H960v27H0Z`, oak);
    for (let side = 0; side < 2; side++) {
      c.save();
      c.translate(50 + side * 460, y);
      const item = (side + 2 * j) % 3;
      if (item === 0) {
        for (let i = 0; i < 4; i++) {
          c.save();
          c.translate(52 + i * 98, -69);
          preserves(c, [C.selfish, C.proton, C.ok, C.selfish][i]);
          c.restore();
        }
      } else if (item === 1) {
        for (let i = 0; i < 3; i++) {
          c.save();
          c.translate([114,288,199][i], [-101,-87,-39][i]);
          c.scale(.89, .7);
          c.rotate([-.13,.18,0][i]);
          loaf(c);
          c.restore();
        }
      } else {
        const fruit = cached("fruit", () => plate(92, 122, p => {
          p.translate(46, 61); pear(p);
        }));
        for (let i = 0; i < 9; i++) {
          c.save();
          c.translate(i < 4 ? 89 + i * 74 : 55 + (i - 4) * 72, i < 4 ? -99 : -53);
          c.rotate(.35 * Math.sin(i * 4.8)); c.drawImage(fruit, -46, -61, 92, 122);
          c.restore();
        }
        stain(c, "M14-47Q200-27 381-47L363-4Q216 4 35-4Z", brass, oak, 256, -6, 195, 48, bark);
        line(c, "M15-44Q201-25 381-45M21-36Q201-17 378-37", hay, 3);
        for (let x = 36; x < 366; x += 15) line(c, `M${x}-36l11 31`, oak, 2);
      }
      c.restore();
    }
    line(c, `M0 ${y}H960`, hay, 6);
    line(c, `M0 ${y + 9}H960`, oak, 14);
  }
  const pane = new Path2D("M0 0H960V540H0Z");
  fill(c, pane, wash(C.machine, .17));
  grain(c, pane, .45);
  for (const x of [0, 480]) {
    c.save();
    c.translate(x, 0);
    fill(c, "M237 0H359L51 459H11V365ZM381 0H407L93 477H63Z", wash(C.water, .24));
    c.restore();
  }
  for (const x of [-8, 429, 480, 916]) {
    const wood = new Path2D();
    wood.rect(x, 0, 51, H);
    fill(c, wood, mix(iron, C.machine, .29));
    grain(c, wood, .57);
    line(c, `M${x} 0v540M${x + 50} 0v540`, C.ink, 3);
    line(c, `M${x + 4} 0v540M${x + 42} 0v540`, C.machine, 3);
  }
}

function padlock(c: Pen) {
  c.translate(154, 134);
  const staple = "M-53 29V-52C-53-130 53-130 53-52V29";
  line(c, staple, C.ink, 30); line(c, staple, C.machine, 22);
  line(c, "M-59 11V-52Q-59-106-10-114M47-49V24", C.water, 4.5);
  stain(c, "M-124-79H-23Q-7-79-7-60V-47Q-7-27-23-27H-124Q-149-54-124-79Z",
    C.machine, C.ink, -75, -33, 74, 28, C.ink);
  stain(c, "M124-79H23Q7-79 7-60V-47Q7-27 23-27H124Q149-54 124-79Z",
    C.machine, C.ink, 83, -33, 74, 28, C.ink);
  for (const s of [-1, 1]) {
    dot(c, s * 109, -53, 11, iron); dot(c, s * 109, -53, 7, C.machine);
    line(c, `M${s * 109 - 4}-57l8 8`, C.ink, 2);
  }
  stain(c, "M-92 3Q-92-15-70-15H70Q92-15 92 4V112Q92 132 73 132H-72Q-92 132-92 113Z",
    hay, brass, 53, 101, 156, 113, bark);
  line(c, "M-84 108V5Q-84-8-67-8H71", C.paper, 3);
  line(c, "M-83 117Q-77 126-64 125H66Q86 125 86 110V4", oak, 3.4);
  for (const x of [-69, 69]) for (const y of [8, 109]) dot(c, x, y, 5, oak);
}

export function pantry(c: Pen, t: number, hollow: number) {
  c.drawImage(cached("shelves", () => plate(W, H, shelves)), 0, 0, W, H);
  fill(c, "M0 0H960V540H0Z", wash(iron, .13 + .24 * hollow));
  c.save();
  c.translate(480, 237);
  c.rotate(.017 * Math.sin(t * 2.3) * (1 - hollow));
  c.drawImage(cached("padlock", () => plate(308, 270, padlock)), -154, -134, 308, 270);
  c.restore();
}
