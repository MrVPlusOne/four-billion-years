// Beneath the same blue night and snow as the nursery window.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, camera, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { brown, ember } from "./brownfat-art";
import { squirrel } from "./warmup-art";

const soil = mix(brown, C.machine, .6);
const night = mix(C.membrane, C.ink, .55);
const straw = mix(C.energy, C.dead, .49);
const drift = new Path2D("M-5 44Q93 53 161 41T372 34Q512 69 624 42T970 37L970 149H-5Z");
const earth = new Path2D("M-5 109C144 99 150 136 318 116S603 111 699 129Q799 143 966 98V550H-5Z");

function hillside(c: Pen) {
  c.drawImage(ground("night"), 0, 0, W, H);
  const rand = brushRandom(117);
  bloom(c, 307, 21, 320, 77, C.membrane, .63, 17);
  for (let i = 0; i < 28; i++) {
    const x = rand() * W, w = 8 + 23 * rand();
    fill(c, `M${x} ${63 - 2.6 * w}l${-w} ${2.6 * w}h${2 * w}Z`, wash(C.ink, .55));
  }
  fill(c, drift, mix(C.water, C.paper, .7));
  c.save();
  c.clip(drift);
  bloom(c, 761, 130, 298, 72, C.membrane, .29, 61);
  bloom(c, 201, 116, 222, 56, C.membrane, .24, 67);
  grain(c, drift, .18);
  c.restore();
  line(c, drift, mix(C.membrane, C.paper, .53), 1.6);
  fill(c, earth, soil);
  c.save();
  c.clip(earth);
  for (let i = 0; i < 56; i++) {
    bloom(c, W * rand(), 116 + H * rand(), 66 + 122 * rand(), 78, [brown, night, C.ink, C.dead][i % 4], .32, 8 + i);
  }
  for (let i = 0; i < 1550; i++) dot(c, W * rand(), 94 + 460 * rand(), 3 * rand(), wash(i % 3 ? C.ink : C.paper, .25));
  for (const [x, y, angle] of [[32, 96, -.3], [118, 108, .5], [602, 92, -.1], [934, 91, .7]]) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    for (const [way, weight] of [
      ["M0 0Q-2 60 22 78T-8 166Q-32 190-28 222", 6],
      ["M7 61Q36 98 69 87T119 118M1 153Q-7 118-25 117T-52 92", 3.4],
      ["M99 94l11 3 12-4M-7 164Q22 163 21 184T40 211M-27 204l-24 18", 1.6],
    ] as const) {
      line(c, way, mix(brown, C.ink, .6), weight + 2);
      line(c, way, mix(straw, soil, .37), weight);
    }
    c.restore();
  }
  // The passage narrows as it goes back into the bank.
  const hollow = new Path2D("M-9 232C148 273 130 213 244 177Q354 140 463 160C583 170 635 217 664 306Q715 484 533 494Q357 541 194 482C85 431 117 354-9 343Z");
  fill(c, hollow, mix(C.ink, night, .41));
  line(c, hollow, wash(C.ink, .41), 8);
  bloom(c, 377, 394, 276, 190, brown, .69, 55);
  grain(c, earth, .53);
  c.restore();
  line(c, earth, night, 2.3);
  for (let i = 0; i < 250; i++) {
    const x = 147 + rand() * 464, y = 438 + rand() * 54 - .0014 * (x - 384) ** 2;
    const a = .004 * (390 - x) + rand() * 1.4 - .7;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    const length = 23 + 68 * rand();
    line(c, `M${-length} -14Q-21 8 ${.3 * length} 4`, wash(i % 3 ? straw : C.ink, .33 + .5 * rand()), 1 + 3 * rand());
    c.restore();
  }
}

// A thermometer with a longer range than the clinical one at the factory.
function temperature(c: Pen, degrees: number) {
  const glass = new Path2D("M-13-38V-306A13 13 0 0 1 13-306V-38A26 26 0 1 1-13-38Z");
  const height = (d: number) => -55 - d * 6.12;
  const ink = mix(C.membrane, C.ink, .38), mercury = mix(ink, C.selfish, (degrees - 5) / 32);
  c.save();
  c.translate(728, 437);
  fill(c, glass, mix(C.paper, C.water, .51));
  line(c, glass, C.ink, 2.5);
  line(c, `M0-16V${height(degrees)}`, mercury, 12);
  dot(c, 0, -15, 18, mercury);
  for (let i = 0; i <= 40; i += 5) line(c, `M14 ${height(i)}h${i % 10 ? 9 : 18}`, C.ink, 2.3);
  c.restore();
  const color = mix(mercury, C.ink, .22);
  say(c, `${degrees} °C`, 836, 253, { size: 43, weight: 700, color, halo: false });
  if (tr("", "e")) say(c, `${Math.round(degrees * 1.8 + 32)} °F`, 835, 298, { size: 30, weight: 600, color, halo: false });
}

interface Winter {
  inside: number;
  cold: number;
  heater: number;
  wake: number;
  end: number;
}

export function burrow(c: Pen, t: number, p: Winter) {
  const near = ease(t, p.inside, Math.max(1.8, p.cold - p.inside + .43));
  const heat = ease(t, p.heater, Math.max(1.5, p.end - p.heater - .82));
  const lift = ease(t, Math.min(p.wake, p.end - 1.42), .97);
  const awake = ease(t, Math.min(p.wake + .48, p.end - .95), .43);
  camera(c, 480 - 49 * near, 270 + 34 * near, 1 + .31 * near, () => {
    c.drawImage(cached("hill", () => plate(W, H, hillside)), 0, 0, W, H);
    c.save();
    c.beginPath();
    c.rect(0, 0, W, 65);
    c.clip();
    for (let i = 0; i < 93; i++) {
      const d = 1 + i % 3, x = (i * 39 + d * t * 8) % W, y = (i * 29 + d * t * 11) % 75 - 9;
      dot(c, x, y, d * .8, wash(C.card, .83));
    }
    c.restore();
    bloom(c, 422, 318, 229, 182, ember, .49 * heat, 43);
    squirrel(c, t, heat, lift, awake);
    // A few stems in front break the outline where the coat meets the nest.
    c.drawImage(cached("grass", () => plate(506, 116, q => {
      const rand = brushRandom(91);
      for (let i = 0; i < 49; i++) {
        const x = 69 + rand() * 318, y = 85 - .0015 * (226 - x) ** 2 + rand() * 24;
        const end = x + 49 + rand() * 84;
        const path = `M${x} ${y}Q${x + 36} ${y - 9} ${end} ${y + rand() * 26 - 35}`;
        line(q, path, wash(C.ink, .54), 3);
        line(q, path, wash(i % 2 ? straw : C.paper, .74), 1.6);
      }
    })), 116, 379, 506, 116);
  });
  faded(c, ease(t, p.cold, .53), () => {
    const paper = new Path2D();
    paper.roundRect(678, 87, 238, 391, 45);
    fill(c, paper, wash(C.paper, .95));
    temperature(c, Math.round(lerp(5, 37, heat)));
  });
}
