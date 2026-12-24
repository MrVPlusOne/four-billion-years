import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, W, cached, clamp, ease, faded, mix, say, wash } from "../kit";
import { forearm } from "./ending-art";
import { paperEdge } from "./drip-ward";

const cold = C.membrane, hot = mix(C.selfish, C.proton, .26), steel = mix(C.machine, C.ink, .28);
const enamel = mix(C.water, C.machine, .13), nickel = mix(C.machine, C.membrane, .37);
// The second turn sends a hotter, darker red after the first.
function waterColour(heat: number) {
  if (heat < .5) return mix(cold, nickel, heat * 2);
  if (heat < .79) return mix(nickel, C.proton, (heat - .5) / .29);
  return mix(C.proton, C.selfish, clamp((heat - .79) / .21));
}

const run = "M222 214V93A39 39 0 0 1 261 54H657A39 39 0 0 1 696 93";
const length = 121 + 39 * Math.PI + 396;

function tiles() {
  return plate(W, 335, c => {
    const r = brushRandom(38);
    const shape = new Path2D("M0 0H960V335H0Z");
    fill(c, shape, mix(C.water, cold, .055));
    for (let i = 0; i < 4; i++) {
      for (let j = -1; j < 7; j++) {
        const x = j * 161 + 81 * (i % 2), y = i * 111 - 27;
        const tile = new Path2D();
        tile.roundRect(x, y, 158, 108, 5);
        fill(c, tile, wash(C.card, .15 + .44 * r()));
        c.save(); c.clip(tile);
        bloom(c, x + 57, y + 103, 121, 51, nickel, .08 + .15 * r(), 21 + j + 11 * i);
        c.restore();
        line(c, tile, wash(steel, .16), 1);
      }
    }
    grain(c, shape, .23);
    // A cut through the pipe leaves the collars and the metal skin in place.
    for (const [w, ink] of [[41, C.ink], [37, nickel], [32, enamel], [27, steel]] as const) line(c, run, ink, w);
    for (const x of [282, 635]) {
      fill(c, `M${x} 31h22v46h-22Z`, enamel);
      line(c, `M${x} 31h22v46h-22ZM${x+4} 34v40m13 0V34`, steel, 1.6);
    }
    const bell = new Path2D("M677 93H715V103C722 115 759 109 772 138L619 138C632 111 671 113 677 103Z");
    fill(c, bell, nickel);
    c.save(); c.clip(bell);
    bloom(c, 674, 104, 54, 35, C.paper, .9, 126);
    bloom(c, 733, 130, 39, 30, C.ink, .46, 19);
    for (let i = 0; i < 12; i++) line(c, `M${695 + i * 2} 104q${i * 3.5} 14 ${i * 4} 37`, wash(C.ink, .51), .8);
    grain(c, bell, .6);
    c.restore();
    line(c, bell, C.ink, 2);
    fill(c, "M616 135H775Q782 140 775 145H616Q609 141 616 135Z", enamel);
    line(c, "M616 135H775Q782 140 775 145H616Q609 141 616 135ZM678 102H714", C.ink, 2);
    for (let i = -5; i <= 5; i++) dot(c, 696 + 14 * i, 146, 2.7, steel);
  });
}

function dial() {
  return plate(190, 190, c => {
    c.translate(95, 95);
    dot(c, 0, 0, 92, steel);
    dot(c, 0, 0, 89, enamel);
    const rim = new Path2D();
    rim.arc(0, 0, 86, 0, 7);
    c.save(); c.clip(rim);
    bloom(c, 46, 63, 104, 51, nickel, .69, 15);
    bloom(c, -30, -44, 76, 77, C.card, .82, 26);
    grain(c, rim, .5);
    c.restore();
    line(c, rim, nickel, 1);
    for (let i = -10; i <= 10; i++) {
      c.save(); c.rotate(i * .175);
      line(c, "M0 -59V-68", steel, i % 5 ? 1 : 3);
      if (i) line(c, "M0 -74V-80", i < 0 ? cold : hot, 8);
      c.restore();
    }
    dot(c, 0, 0, 51, steel);
    dot(c, 0, 0, 48, enamel);
    for (let j = 0; j < 6; j++) {
      const p = new Path2D();
      p.arc(0, 0, 46 - j * 2.7, .1 + j * .04, 2.53 - .17 * j);
      line(c, p, nickel, 1);
    }
  });
}

function tap(c: Pen, setting: number, close = false) {
  c.save();
  c.translate(222, 212);
  c.drawImage(cached("dial", dial), -95, -95, 190, 190);
  if (!close) {
    say(c, tr("冷", "Cold"), -102, 0, { color: cold, size: 24, weight: 700, align: "right" });
    say(c, tr("热", "Hot"), 102, 0, { color: hot, size: 24, weight: 700, align: "left" });
  }
  c.rotate(1.48 * setting);
  const lever = "M-22 3Q-20 -15 -14 -29L-10 -68L0 -80L10 -68L14 -29Q20 -15 22 3A22 22 0 0 1 -22 3Z";
  fill(c, lever, steel); line(c, lever, C.ink, 2.3);
  line(c, "M-16 -1L-5 -63L0 -70", wash(C.water, .84), 2);
  line(c, "M7 -55L12 -22M5 -50L9 -26M3 -48L5 -30", wash(C.ink, .84), 1.1);
  dot(c, 0, 0, 12, enamel);
  line(c, "M-6 2L6 -2", steel, 2.1);
  c.restore();
}

function curtain() {
  return plate(477, 335, c => {
    const r = brushRandom(67);
    const edge = new Path2D("M38 -8Q21 98 29 178T4 340H484V-8Z");
    c.clip(edge);
    fill(c, edge, wash(C.water, .12));
    for (let i = 0; i < 9; i++) {
      const x = 42 + 57 * i;
      const d = `M${x} -12q-18 98-12 174t-11 197h34Q${x+7} 158 ${x + 19} -12`;
      fill(c, d, wash(nickel, i < 2 ? .27 : .08));
      line(c, `M${x-1} -12q-18 98-12 174t-11 197`, wash(C.card, i < 2 ? .73 : .35), 3.5);
    }
    line(c, edge, nickel, 3.6);
    for (let i = 0; i < 140; i++) {
      const x = 440 * r(), y = r() * 335;
      line(c, `M${x} ${y}q-2 7 2 5`, wash(nickel, .36), 1);
    }
    grain(c, edge, .33);
  });
}

function spray(c: Pen, t: number, heat: number, jump: number) {
  const ink = waterColour(heat);
  for (let j = -5; j <= 5; j++) {
    for (let i = 0; i < 5; i++) {
      const u = (i + ((t * (3.1 + .13 * Math.cos(j)) + Math.sin(j) + 1) % 1)) / 5;
      const x = 696 + j * (14 + 10 * u), y = 150 + 190 * u ** 1.35;
      line(c, `M${x} ${y}l${j * .95} ${11 + 13 * u}`, wash(ink, .8 + .15 * Math.cos(j)), 4.1);
    }
  }
  // Through the frosted curtain only the shadow of a head and shoulders shows.
  c.save(); c.translate(701 + jump * 95, 225 - jump * 32 + Math.sin(t * 1.8) * 1.7);
  c.rotate(.07 + jump * .28); c.scale(.89, .89);
  const shadow = "M-97 180Q-100 78-84 66C-69 54-41 55-23 41Q-17 36-18 21Q-29 12-30-9C-32-50 19-56 28-25Q37-4 21 20L20 36C31 53 68 50 85 63Q105 78 104 172Z";
  fill(c, shadow, wash(C.ink, .81));
  dot(c, 14, -37, 14, wash(C.ink, .84));
  line(c, "M-30 -16Q-18 -28 0 -24Q19 -22 28 -29M-24 20Q-32 -3-26 -12M24 16Q30 4 30 -7", wash(C.ink, .56), 3);
  c.restore();
  c.drawImage(cached("curtain", curtain), 483, 0, 477, 335);
  faded(c, ease(heat, .48, .52), () => {
    for (let i = 0; i < 9; i++) {
      const u = (t * .67 + i * .43) % 1;
      const x = 530 + 43 * i + Math.sin(9 * u) * 14;
      bloom(c, x, 322 - 196 * u, 39 + 27 * u, 47, C.card, (i > 2 && i < 7 ? .26 : .73) * Math.sin(Math.PI * u), 88 + i);
    }
    for (const x of [559, 604, 853]) {
      const q = Math.sin(t * 3 + x);
      const path = `M${x} 320q${-25 + 11*q} -34 -1 -69t-5 -73`;
      line(c, path, wash(nickel, .13), 11);
      line(c, path, wash(C.card, .86), 6);
    }
  });
}

export interface Water {
  setting: number;
  fronts: [distance: number, heat: number][];
  heat: number;
  jump: number;
}

export function bathroom(c: Pen, t: number, water: Water) {
  c.save();
  c.beginPath(); c.rect(0, 0, W, 335); c.clip();
  c.drawImage(cached("tiles", tiles), 0, 0, W, 335);
  for (const [distance, heat] of water.fronts) {
    if (distance <= 0) continue;
    c.save();
    c.setLineDash([length * clamp(distance), 2 * length]);
    line(c, run, waterColour(heat), 23);
    c.restore();
  }
  c.save();
  c.setLineDash([21, 56]);
  c.lineDashOffset = -t * 103;
  line(c, run, wash(C.water, .52), 3);
  c.restore();
  fill(c, "M678 92H714V104H678Z", enamel);
  line(c, "M678 92H714V104H678Z", steel, 1.8);
  tap(c, water.setting);
  spray(c, t, water.heat, water.jump);
  c.restore();
  paperEdge(c, 335);
}

// Close on the small corrections. Use the resting hand from the lake,
// with the lever turning around the same spindle as in the wide shot.
export function adjustment(c: Pen, t: number, setting: number) {
  c.save();
  c.beginPath(); c.rect(0, 0, W, 333); c.clip();
  c.drawImage(cached("tiles", tiles), 0, 0, W, 335);
  const heat = .5 + .38 * setting;
  line(c, run, waterColour(heat), 23);
  spray(c, t, heat, 0);
  c.translate(222, 188);
  c.scale(1.36, 1.36);
  c.translate(-222, -212);
  tap(c, setting, true);
  c.translate(222, 212);
  c.rotate(1.48 * setting);
  c.translate(1, -55);
  c.rotate(1.22);
  c.scale(1.38, 1.38);
  c.translate(-400, -541);
  forearm(c);
  c.restore();
  paperEdge(c, 335);
}
