// The same machinery as in the absence of oxygen. This time oxygen waits
// right underneath the last pump, and still the electrons go no further.
import { tr } from "../../i18n";
import { dot, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, ease, faded, ground, lerp, mix, through, wash } from "../kit";
import { animalCell, capillary, redBloodCell } from "../cells";
import {
  SYNTHASE_EXIT, electron, membrane, oxygen, proton, pump, pumpGap, riding, synthase, synthaseGap, water,
} from "../membrane";
import { bead } from "../membrane-art";
import { reservoir, staircase, tag } from "./pump-art";
import { DOCK, MOUTH, PUMPS, RE, RP, SIZE, THICK, TURBINE, WHEEL, Y, along, lerp2, running, seat, stroke, type Spot } from "./pump-run";

function clock(m: Moments) {
  const at = (zh: string, en: string) => m("poison", zh, en);
  const jam = at("它卡住的", "It jams"), blood = at("血里满满的", "Their blood");
  return {
    start: m("poison"), name: at("氰化物", "cyanide"),
    jam, bind: jam + .85, pass: at("把电子交给氧", "where the electrons"),
    breathe: at("还在呼吸", "still breathing"), blood,
    full: at("都是氧", "full of oxygen"), cells: at("可细胞", "And their cells"),
    end: m.end("poison"),
  };
}
type Clock = ReturnType<typeof clock>;

// ---------- Back to the electron staircase ----------

const site: Spot = lerp2(seat(2), DOCK, .54);
const exit = SYNTHASE_EXIT.map(([x, y]): Spot => [TURBINE + x * WHEEL, Y + y * WHEEL]);
const stations = [1, 2, 3] as const;

/** Use the very same run as the previous shot. Time the last successful
 * handoff to just before the poison binds. Keep the turbine's own pace. */
function machinery(c: Pen, t: number, m: Moments, p: Clock) {
  const run = running(m), stop = m("block", "泵也就停了", "and the pumps stop");
  const dry = m("block", "水坝很快就空了", "the dam soon");
  const last = p.bind - .82, back = p.pass + 1.9;
  const age = t - last;
  const chain = run.lastLanding + age * (age < 0 ? 1 : (stop - run.lastLanding) / (back - last));
  const flow = dry + 1.86 + t - p.blood;
  const blocked = ease(t, p.bind - .1, .4);
  const near = ease(t, p.start + .44, 2.47), wide = ease(t, p.pass, 2.07);
  const zoom = 1 / lerp(lerp(1 / 1.22, 1 / 2.73, near), 1, wide);
  const cx = lerp(lerp(545, 521, near), 480, wide), cy = lerp(lerp(318, 349, near), 270, wide);
  const screen = ([x, y]: Spot): Spot => [480 + (x - cx) * zoom, 270 + (y - cy) * zoom];
  c.drawImage(ground("water"), 0, 0, W, H);
  camera(c, cx, cy, zoom, () => {
    reservoir(c, run.level(flow));
    c.fillStyle = wash(C.membrane, .1);
    c.fillRect(-90, Y, W + 180, H - Y);
    run.outside(flow).forEach(([x, y]) => proton(c, x, y, RP));
    membrane(c, { x0: -90, x1: 1090, y: Y, thick: THICK, t: run.stir(flow), gaps: [...PUMPS.map(x => pumpGap(x, THICK)), synthaseGap(TURBINE, THICK)] });
    const turn = run.turn(flow);
    synthase(c, TURBINE, Y, WHEEL, { turn, load: riding(turn) });
    for (const at of run.drops) {
      const d = flow - at;
      if (d <= 0 || d > 1) continue;
      // In the last rush many turbines drain the reservoir together. Only
      // show one exiting proton for each slot of the wheel in this view.
      if (Math.floor(8 * run.turn(at)) === Math.floor(8 * run.turn(at - 1 / 60))) continue;
      const pos = d < .25 ? along(exit, d * 4) : lerp2(exit[2], [exit[2][0] - 15 + 26 * Math.cos(9 * at), exit[2][1] + 86], (d - .25) / .75);
      faded(c, clamp((1 - d) / .5), () => proton(c, ...pos, .9 * RP));
    }
    PUMPS.forEach((x, i) => {
      const gates = stroke(run.stage(i, chain));
      pump(c, x, Y, SIZE, { ...gates, station: stations[i] });
      const s = run.strokes.find(s => s.i === i && s.takes <= chain && s.leaves > chain);
      if (s) proton(c, x, Y + MOUTH * (1 - gates.proton), RP);
    });
    // The interrupted handoff. The last electron gets as far as the dark
    // molecule. Those behind it are held at their own pumps.
    faded(c, near * (1 - wide), () => {
      const path = `M${seat(2).join(" ")}L${DOCK[0]} ${DOCK[1] - blocked * 15}`;
      c.setLineDash([3.5, 5]);
      line(c, path, C.paper, 3.4);
      line(c, path, blueBlack, 1.8);
    });
    waiting(c, t, age, blocked);
    staircase(c, wide, { x: seat(2)[0], down: .34 });
    const tryAgain = through(t, [p.bind, 0], [p.bind + .57, .65], [p.bind + .94, .41],
      [Math.max(p.bind + 1.25, p.pass + .15), .65], [Math.max(p.bind + 1.92, p.pass + 1.12), 0]);
    for (const e of run.electrons) {
      const pos = e.at(chain);
      if (!pos) continue;
      const stuck = e.stuck !== undefined && chain >= e.stuck;
      const drift = stuck ? .65 * Math.sin(15 * t + pos[0]) : 0;
      const [x, y] = stuck && pos[0] === seat(2)[0] ? lerp2(pos, site, tryAgain) : pos;
      dot(c, x + drift, y, RE + 2.6, C.card);
      electron(c, x + drift, y, RE);
    }
  });
  const enter = ease(t, p.start, 1.26);
  c.fillStyle = wash(C.ink, .57 * (1 - enter));
  c.fillRect(0, 0, W, H);
  const bound = ease(t, p.jam, p.bind - p.jam), coming = ease(t, p.name - 1.1, 1.08);
  const at = lerp2([409 + 46 * coming, 465 - 86 * coming + 2 * Math.sin(t * 2.7)], site, bound);
  const [x, y] = screen(at);
  faded(c, coming, () => {
    c.save();
    c.translate(x, y);
    c.rotate(lerp(-.81 + .17 * Math.sin(t * 2), .18, bound));
    c.scale(zoom, zoom);
    line(c, "M-10 0H10", C.card, 26);
    bead(c, -9, 0, 11.2, C.ink);
    bead(c, 9, 0, 10.5, mix(C.ink, blueBlack, .73));
    c.restore();
    const show = ease(t, p.name, .42) * (1 - ease(t, p.pass + .36, .62));
    faded(c, show, () => {
      const pointer = `M203 344L${x - 19 * zoom} ${y + 4 * zoom}`;
      line(c, pointer, C.paper, 6);
      line(c, pointer, C.ink, 2);
      tag(c, tr("氰化物", "Cyanide"), 146, 344, 1, { size: 33 });
    });
  });
}

const blueBlack = mix(C.membrane, C.ink, .57);
const waitingPlaces = [[609, 433, .23], [476, 422, -.61], [507, 486, -.24], [635, 381, -.7],
  [412, 459, .35], [611, 502, .32], [450, 505, 1.35], [656, 469, 1.13]];

/** One last pair becomes water, but the next waits at the empty place. */
function waiting(c: Pen, t: number, since: number, blocked: number) {
  const [x, y] = DOCK;
  for (const [i, [u, v, a]] of waitingPlaces.entries()) {
    const angle = a + .46 * Math.sin(t * .69 + i * 2.33);
    oxygen(c, u + 6 * Math.cos(t * 1.2 + a), v + 6 * Math.sin(t + i * 4), 12.5, { angle });
  }
  const drop = ease(since, .06, .89);
  if (since < .06) oxygen(c, x, y, 12.5, { angle: .19 * Math.sin(t * 1.7) });
  else {
    faded(c, 1 - drop, () => {
      for (const s of [-1, 1]) water(c, x + s * (12 + 31 * drop), y + 91 * drop, 9, { angle: s * drop });
    });
    oxygen(c, x + 38 * (1 - drop), y - 15 * blocked + 93 * (1 - drop) + 2 * Math.sin(t * 1.73),
      13 + 2 * blocked, { angle: -.12 + .24 * Math.sin(t) });
  }
}

// ---------- Further out, blood still runs through the tissue ----------

const stream = (x: number) => 139 + 33 * Math.cos(.0054 * x + .4) - .042 * (x - 480);
const deep = mix(C.ink, C.membrane, .14);
const tissue = [
  [68, 422, 338], [356, 356, 271], [641, 376, 324], [935, 387, 282],
];

function blood(c: Pen, t: number, p: Clock) {
  c.drawImage(ground("deep"), 0, 0, W, H);
  // A wave through the tissue. Keep the reds in the vessel above it.
  const begin = p.cells, over = Math.min(p.end - .55, begin + 1.65);
  const close = 1 - ease(t, p.blood + .16, Math.max(1.65, begin - p.blood - .1));
  const zoom = 1 + .83 * close, cy = 270 - 79 * close, shift = (t - p.full) * 62;
  camera(c, 480, cy, zoom, () => {
    for (const [i, [x, y, size]] of tissue.entries()) {
      const grey = ease(t, lerp(begin, over - .73, i / 3), .73);
      const image = cached(`tissue-${i}`, () => plate(386, 386, q => {
        animalCell(q, 193, 193, size, { t: 1 + i * 1.7, angle: .73 * i });
      }));
      c.drawImage(image, x - 193, y - 193, 386, 386);
      faded(c, grey, () => {
        const night = cached(`dim-${i}`, () => plate(386, 386, q => {
          q.drawImage(image, 0, 0, 386, 386);
          q.globalCompositeOperation = "source-atop";
          q.fillStyle = wash(deep, .76);
          q.fillRect(0, 0, 386, 386);
        }));
        c.drawImage(night, x - 193, y - 193, 386, 386);
      });
    }
    c.fillStyle = wash(deep, .36 * ease(t, begin, over - begin));
    c.fillRect(0, 0, W, H);
    capillary(c, u => [1160 * u - 100, stream(1160 * u - 100)], 144, { t });
    for (let i = -6; i <= 5; i++) {
      const x = 480 + shift + 164 * i + 13 * Math.sin(1.8 * i);
      if (x < -120 || x > 1080) continue;
      const y = stream(x), angle = Math.atan2(stream(x + 10) - y, 10);
      redBloodCell(c, x, y, 142 + 8 * Math.cos(i * 1.9), { t: t + i, angle: angle + .19 * Math.sin(t + i) });
      c.save();
      c.translate(x, y);
      c.rotate(angle + .67 * Math.sin(i * 7.9 + t * .88));
      line(c, "M-14 0H14", C.paper, 42);
      oxygen(c, 0, 0, 17.6);
      c.restore();
    }
  });
  // The label stays on the same pair as the camera backs away.
  faded(c, ease(t, p.full, .35) * (1 - ease(t, p.full + 1.85, .46)), () => {
    const x = 480 + shift * zoom, y = 270 + (stream(480 + shift) - cy + 27) * zoom;
    const pointer = `M${x} ${y}V239`;
    line(c, pointer, C.paper, 6);
    line(c, pointer, C.ink, 2);
    tag(c, tr("氧气", "Oxygen"), x, 264, 1, { size: 32, ink: mix(C.selfish, C.ink, .33) });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = clock(m), out = ease(t, p.breathe - .15, 1.04);
  if (out < 1) machinery(c, t, m, p);
  faded(c, out, () => blood(c, t, p));
}
