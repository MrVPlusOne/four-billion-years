// From the jumping genes back to the soup: one piece looks after itself and the body
// gets by, then every piece does the same, and the crowd of them sinks into the pool.
import { brushRandom, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, clamp, ease, faded, lerp } from "../kit";
import { PIECE, REACH, RISE, TURN, YOU, backbones, stand, stretch, type Place } from "./genes-art";

type Spot = [x: number, y: number, tilt: number];
const BIG = 2, LONG = PIECE * RISE, HIGH = 2 * REACH + 12;
const sway = (i: number) => TURN * i + .5;

/** One jumping piece, lying straight. */
const red = () => cached("opening-piece", () => plate((LONG + 12) * BIG, HIGH * BIG, c => {
  c.scale(BIG, BIG);
  const place: Place = i => [6 + i * RISE, HIGH / 2, 0];
  // A pale edge keeps one apart from another where they pile up.
  for (const front of [false, true]) backbones(c, 0, PIECE, place, sway, C.paper, C.paper, 8, front);
  stretch(c, 0, PIECE, place, sway, C.selfish);
}));
function piece(c: Pen, [x, y, tilt]: Spot, size: number) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(size, size);
  c.drawImage(red(), -LONG / 2 - 6, -HIGH / 2, LONG + 12, HIGH);
  c.restore();
}

const HOME: Spot = [650, 330, 0], ABOVE: Spot = [650, 180, 0];
/** Where the pieces end up, nearest to the first one first. Piece `n` is copied from piece `n` minus the largest power of two in it. */
const crowd: Spot[] = (() => {
  const random = brushRandom(61), all: Spot[] = [];
  for (let i = 0; i < 9; i++) random();
  for (let row = 0; row < 11; row++) for (let col = 0; col < 7; col++)
    all.push([-20 + (col + row % 2 / 2) * 158 + 26 * (random() - .5), 6 + row * 53 + 16 * (random() - .5), .5 * (random() - .5)]);
  const far = ([x, y]: Spot) => Math.hypot(x - HOME[0], (y - HOME[1]) * 1.5);
  return [HOME, ABOVE, ...all.sort((a, b) => far(a) - far(b)).slice(2)];
})();
const parent = (n: number) => n - 2 ** Math.floor(Math.log2(n));

/** Everything over the ground, from the start of the line until the pieces have become the pool's own residents. */
export function opening(c: Pen, t: number, T: { start: number; everyone: number; dive: number }) {
  const spread = ease(t, T.everyone, 1.6), sink = clamp((t - T.dive) / 1.7), calm = 1 - ease(t, T.everyone + .5, 1.3);
  if (calm > 0) faded(c, calm, () => {
    const place: Place = i => [(i - PIECE / 2) * RISE, 0, 0], reach = 330 / BIG / RISE;
    c.save();
    c.translate(HOME[0], HOME[1]);
    c.scale(BIG, BIG);
    stretch(c, PIECE / 2 - reach, 0, place, sway);
    stretch(c, PIECE, PIECE / 2 + reach, place, sway);
    c.restore();
    stand(c, YOU, "you-calm", 176, 262 + 2 * Math.sin(t * 1.5), 1.5);
  });

  const born = (n: number) => n === 1 ? T.start + .7 : T.everyone - .15 + (Math.floor(Math.log2(n)) - 1) * .34;
  const at = (n: number): Spot => {
    const [x, y, tilt] = crowd[n], bob = n ? 2.5 * Math.sin(1.6 * t + n) : 0;
    if (!n) return [x, y, tilt];
    const k = ease(t, born(n), n === 1 ? 1 : .6), [ax, ay, a] = at(parent(n));
    return [lerp(ax, x, k), lerp(ay, y, k) + bob * k, lerp(a, tilt, k)];
  };
  // They shrink away below us and scatter over the water, where each is one more dot among the rest.
  const down = ease(sink, 0, 1), size = lerp(BIG, 1.05, spread) * (.035 / 1.05) ** (down ** 1.5);
  faded(c, 1 - ease(sink, .72, .28), () => {
    for (let n = crowd.length - 1; n >= 0; n--) {
      if (n && t < born(n)) continue;
      const [x, y, tilt] = at(n);
      piece(c, [lerp(x, W / 2 + (x - W / 2) * .62, down), lerp(y, H / 2 + (y - H / 2) * .66, down), tilt + down * (n % 5 - 2) * .4], size);
    }
  });
}
