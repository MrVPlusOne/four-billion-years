// The same reader as in the shuffling episode, and the two views of
// Drosophila melanogaster from the story of development.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { fly as dorsal } from "../development/address-art";
import { fly } from "../development/grip-art";
import { C, cached, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { reader } from "../shuffle/deck-art";
import { connectome } from "./flybrain-map";

const { sin, cos, PI } = Math;
const honey = mix(C.energy, C.proton, .31), tea = mix(honey, C.ink, .67);
const green = mix(C.ok, C.reporterA, .17), indigo = mix(C.machine, C.membrane, .6);
const gold = mix(C.energy, C.paper, .46), ice = mix(C.reporterA, C.water, .63);

// No one point singled out. The unfinished pen strokes fade, leaving
// only the scattered light when we come back to the question at the end.
export function memory(c: Pen, t: number, trace: number, fade: number) {
  c.drawImage(cached("morning", () => plate(960, 540, p => {
    p.drawImage(ground(), 0, 0, 960, 540);
    for (let i = 0; i < 5; i++) {
      bloom(p, i * 221, 70, 290, 170, indigo, .083, 41 + i);
      bloom(p, i * 221, 385, 250, 195, honey, .116, 201 + i);
    }
    grain(p, new Path2D("M0 0H960V540H0Z"), .17);
  })), 0, 0, 960, 540);
  const size = 1.46 + .035 * sin(t * .35);
  reader(c, 436, 6, size, 1, () => {
    // The flecks sit in a cutaway of the cerebrum, inside the skull.
    const cortex = new Path2D("M86 130C68 113 75 84 94 80Q100 52 132 55Q155 38 178 53Q211 44 224 70Q256 79 247 106Q255 129 231 138Q210 153 195 139Q176 166 148 149Q116 164 106 138Q92 144 86 130Z");
    fill(c, cortex, mix(C.ink, indigo, .43));
    line(c, cortex, mix(ice, C.paper, .47), 3);
    c.clip(cortex);
    line(c, "M95 80Q127 65 126 92T153 111M180 51Q151 81 182 88T208 123M108 142Q128 108 100 107M224 69Q196 90 220 101T225 138M144 152Q165 137 147 127", wash(ice, .72), 3);
    const dust = brushRandom(261);
    const birth = ease(t, .05, 1.4);
    faded(c, birth, () => {
      bloom(c, 148, 143, 72, 53, C.reporterA, .26, 21);
      bloom(c, 203, 97, 42, 41, honey, .23, 19);
    });
    const spots: [number, number][] = [];
    for (let i = 0; i < 1000; i++) {
      const a = dust() * PI * 2, r = Math.sqrt(dust());
      const x = 163 + r * 91 * cos(a) + 1.6 * sin(t + a * 12);
      const y = 103 + r * 54 * sin(a) + 4 * cos(7 * a) + sin(t * 1.23 + i);
      const light = .78 + .22 * sin(t * 2 + i);
      const ink = i % 4 === 1 ? ice : i % 5 ? gold : C.paper;
      const radius = .49 + 2.04 * dust() ** 4;
      const alpha = clamp(birth * 2 - r) * light * clamp((1.03 - r) * 4);
      dot(c, x, y, radius, wash(ink, alpha));
      if (radius > 1.87) {
        dot(c, x, y, radius * 2.2, wash(ink, alpha * .21));
        spots.push([x, y]);
      }
    }
    faded(c, trace * (1 - fade), () => {
      for (let i = 0; i < spots.length; i++) {
        const [x, y] = spots[i];
        for (let j = 0; j < i; j++) {
          const [u, v] = spots[j];
          const intensity = clamp((35 - Math.hypot(x - u, y - v)) / 10);
          if (!intensity) continue;
          drawn(c, `M${x} ${y}Q${x} ${v} ${u} ${v}`, 41, clamp(trace * 2 - x / 214), wash(ice, .7 * intensity), .87);
        }
      }
    });
  });
}

interface Visit {
  reach: number;
  yesterday: number;
  smell: number;
  today: number;
  flight: number;
  read: number;
}

export function scent(c: Pen, t: number, p: Visit) {
  const today = ease(t, p.today, .71);
  if (today < 1) {
    c.drawImage(fruit(), 0, 0, 960, 540);
    mouth(c, ease(t, p.reach, .73));
    fly(c, 565, 266, 640, t);
    const rise = ease(t, p.smell, .84);
    faded(c, rise, () => {
      plume(c, 149, 303, t, green, rise);
      say(c, tr("糖", "Sugar"), 158, 401, { size: 31, weight: 670, color: tea });
    });
    say(c, tr("昨天", "Yesterday"), 817, 76, { size: 30, weight: 660, alpha: ease(t, p.yesterday) });
  }
  faded(c, today, () => {
    c.drawImage(cached("orchard", () => plate(960, 540, p => {
      p.drawImage(ground(), 0, 0, 960, 540);
      for (let i = 0; i < 6; i++) {
        bloom(p, 165 * i, 502, 219, 112, honey, .13, 72 + i);
        bloom(p, 175 * i, 221, 121, 215, i < 3 ? C.ok : indigo, .06, 8 + i);
      }
      grain(p, new Path2D("M0 0H960V540H0Z"), .14);
    })), 0, 0, 960, 540);
    const fork = ease(t, p.flight, 1.18);
    const map = ease(t, p.read, .96);
    faded(c, .79 * map, () => {
      c.drawImage(cached("pale brain", () => plate(500, 230, q => {
        q.translate(250, 102);
        q.scale(.54, .54);
        connectome(q, .03);
      })), 303, 23, 354, 163);
    });
    for (const side of [-1, 1]) {
      c.save();
      c.translate(480, 0);
      c.scale(side, 1);
      const route = "M0 225Q84 175 245 175";
      if (fork > .004) drawn(c, route, 254, fork, C.inkSoft, 3.6);
      drawn(c, "M224 163L245 175L224 187", 53, ease(fork, .8, .2), C.inkSoft, 3.2);
      c.restore();
      plume(c, 480 + side * 321, 244, t, side < 0 ? green : indigo, 1);
    }
    c.save();
    c.translate(480 + 3.7 * sin(2 * t), 310 - 57 * fork + 5 * cos(t * 2.2));
    c.rotate(PI / 2 + .06 * sin(t * 2.1));
    c.scale(.36, .36);
    dorsal(c, t, 0, false, .22 + .22 * sin(9 * t));
    c.restore();
    say(c, tr("今天", "Today"), 480, 69, { size: 30, weight: 660, alpha: 1 - ease(t, p.read, .4) });
    // Keep the remembered association separate from today's two choices.
    // Crop the same patch of fruit, without the fly that has moved on.
    const frame = new Path2D();
    frame.roundRect(52, 287, 255, 172, 9);
    c.save();
    c.clip(frame);
    c.translate(48, 240);
    c.scale(.52, .52);
    c.drawImage(fruit(), 0, 0, 960, 540);
    plume(c, 149, 303, t, green, 1);
    c.restore();
    line(c, frame, wash(tea, .61), 2);
    say(c, tr("昨天", "Yesterday"), 228, 332, { size: 25, weight: 660 });
    say(c, tr("糖", "Sugar"), 229, 418, { size: 24, weight: 650, color: tea });
  });
}

// Rise from the same patch of skin as the droplet. Loose repeated strokes
// make a plume that can be recognised in the aerial view on the next day.
function plume(c: Pen, x: number, y: number, t: number, ink: string, rise: number) {
  const pollen = brushRandom(30);
  const position = (u: number, i: number) => {
    const a = u * 8.8 - t * 1.3 + i * .31;
    const cx = x + (i - 1) * (7 + 18 * u) + 24 * u - (8 + 20 * u) * sin(a);
    return [cx, y - u * 178];
  };
  for (let i = 0; i < 3; i++) {
    const way = new Path2D();
    for (let j = 0; j <= 80; j++) {
      const [u, v] = position(rise * j / 80, i);
      way.lineTo(u, v);
    }
    line(c, way, wash(ink, .085), 18);
    line(c, way, wash(ink, i === 1 ? 1 : .62), i === 1 ? 8 : 4);
  }
  for (let i = 0; i < 36; i++) {
    const k = (pollen() + t * .24) % 1;
    const [a, b] = position(k, i % 3);
    const u = a + (pollen() - .5) * 45, v = b + 4 * cos(i);
    const r = 2.3 + 6 * pollen() ** 2;
    const colour = wash(ink, .87 * sin(k * PI));
    if (k > rise) continue;
    if (ink === green) dot(c, u, v, r, colour);
    else fill(c, `M${u} ${v - r}l${r} ${r}l${-r} ${r}l${-r} ${-r}Z`, colour);
  }
}

function fruit() {
  return cached("fruit", () => plate(960, 540, c => {
    c.drawImage(ground(), 0, 0, 960, 540);
    const rand = brushRandom(993);
    for (let i = 0; i < 7; i++) bloom(c, 165 * i, 220 + 244 * rand(), 221, 224, C.energy, .105, 62 + i);
    const flesh = new Path2D("M-4 309Q152 344 470 399Q720 440 960 334V540H-4Z");
    fill(c, flesh, mix(C.energy, C.paper, .61));
    c.save(); c.clip(flesh);
    for (let i = 0; i < 18; i++) {
      bloom(c, 960 * rand(), 331 + 241 * rand(), 141, 48, i % 3 ? honey : C.paper, .32, 7 + i);
    }
    for (let i = 0; i < 360; i++) {
      const x = rand() * 960, y = 334 + 206 * rand(), r = .91 + rand() ** 4 * 5.2;
      fill(c, oval(x, y, r * 1.7, r, (480 - x) * .0006), wash(tea, .07 + .17 * rand()));
      dot(c, x, y + r, r * .72, wash(C.paper, .35));
    }
    grain(c, flesh, .33);
    c.restore();
    line(c, flesh, wash(tea, .58), 1);
    c.translate(7, -18);
    const syrup = new Path2D("M85 379C104 333 149 280 194 285Q254 288 269 392Q247 425 126 403Q83 395 85 379Z");
    fill(c, syrup, mix(gold, C.paper, .23));
    c.save(); c.clip(syrup);
    bloom(c, 198, 394, 119, 66, honey, .79, 205);
    bloom(c, 236, 355, 48, 96, C.proton, .43, 125);
    bloom(c, 127, 319, 34, 72, C.paper, .72, 367);
    grain(c, syrup, .23);
    c.restore();
    line(c, syrup, tea, 1.54);
    line(c, "M128 340Q145 313 173 305", C.paper, 7);
    line(c, "M114 340Q140 299 178 295M196 305l9 -1", wash(C.paper, .64), 2.7);
    for (const [x, y, r] of [[142, 367, 5], [199, 325, 3], [211, 342, 4], [152, 355, 2], [174, 337, 1.7], [236, 375, 3]]) {
      line(c, oval(x, y, r), wash(tea, .32), 1.16);
      dot(c, x, y - r * .45, r * .45, wash(C.paper, .81));
    }
    line(c, "M96 378Q173 415 254 390", wash(C.energy, .83), 5);
    line(c, "M102 380Q165 408 220 395", wash(C.paper, .62), 3);
  }));
}

// The rostrum swings forwards and the labella meet the liquid.
function mouth(c: Pen, extend: number) {
  c.save();
  c.translate(294, 214);
  c.rotate(lerp(-.06, .55, extend));
  c.scale(1, .22 + .81 * extend);
  const tube = "M-12 -7Q-24 10 -8 41L-17 80L-2 86Q3 69 4 43Q19 22 10 -7Z";
  fill(c, tube, honey);
  line(c, tube, tea, 2.4);
  line(c, "M-10 4Q-17 17 -4 39L-14 79M-7 41L6 44", tea, 4.6);
  line(c, "M0 20Q5 46 -8 79", gold, 2.3);
  line(c, "M-7 43Q-17 61 -24 69M-8 47Q-17 53 -25 54M2 50L8 70M3 54L12 62", tea, .85);
  const tip = "M-17 74Q-29 79 -31 88Q-32 96 -18 98Q-12 99 -7 96Q8 95 2 84L-3 78Q-5 73 -17 74Z";
  fill(c, tip, mix(honey, C.proton, .56));
  line(c, tip, tea, 2.1);
  for (let i = 0; i < 7; i++) line(c, `M${-20 + 2.6 * i} 81l${i - 5} 11`, tea, .94);
  line(c, "M-29 90Q-27 81 -15 78", gold, 1.61);
  c.restore();
}
