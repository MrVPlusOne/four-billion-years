// One valley, from the workshop sill and from far enough out that we
// can no longer see the fine wire on a singer's head.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, drawn, during, ease, faded, ground, mix, wash } from "../kit";
import { bird, low, middle, note } from "./bird-art";

const { sin, cos, PI } = Math;
const amber = mix(C.energy, C.proton, .44), cream = mix(C.card, C.energy, .17);
const indigo = mix(C.membrane, C.ink, .59), dusk = mix(indigo, C.selfish, .27);
const bronze = mix(C.proton, C.ink, .61), gold = mix(C.energy, C.paper, .47);
const page = new Path2D("M0 0H960V540H0Z");

function sky() {
  return plate(W, H, c => {
    const rand = brushRandom(136);
    c.drawImage(ground(), 0, 0, W, H);
    fill(c, page, mix(amber, C.paper, .43));
    // Apricot under the slate blue of the first stars.
    bloom(c, 268, 143, 645, 206, C.selfish, .31, 23);
    bloom(c, 482, 258, 404, 114, cream, .88, 33);
    bloom(c, 689, 170, 347, 92, C.proton, .31, 121);
    bloom(c, 259, 190, 304, 96, C.energy, .25, 123);
    for (let i = 0; i < 31; i++) {
      const x = rand() * 1120 - 80;
      bloom(c, x, 34 * rand() - 52, 141 + rand() * 245, 127 + 41 * rand(), i % 3 ? indigo : dusk, .18, 71 + i);
    }
    for (let i = 0; i < 64; i++) {
      const x = rand() * W, y = rand() * 218;
      bloom(c, x, y, 49 + 148 * rand(), 1 + 7 * rand(), i % 3 ? cream : dusk, .05 + .16 * rand(), 21 + i);
    }
    for (let i = 0; i < 87; i++) {
      const x = rand() * W, y = rand() * 106;
      dot(c, x, y, rand() + .28, wash(C.card, .8 - .006 * y));
    }
    grain(c, page, .36);
  });
}

function valley() {
  return plate(W, H, c => {
    const rand = brushRandom(3251);
    // The far ridge runs low under the sun. Successive spurs close
    // around a narrow strip of reflected sky.
    for (let j = 0; j < 5; j++) {
      const ridge = new Path2D("M-4 548"), ink = mix(dusk, cream, .63 - j * .14);
      for (let x = -4; x <= W + 5; x += 2) {
        const a = (x - 448) / 480;
        const y = 287 + 14 * j - (75 + j * 2) * Math.abs(a) + a * (j % 2 ? 90 : -90)
          + 11 * sin(.019 * x + 3 * j) + 5 * sin(.057 * x) + 2 * sin(.166 * x + .8 * j);
        ridge.lineTo(x, y + 3 * rand());
      }
      ridge.lineTo(964, 548);
      fill(c, ridge, ink);
      c.save();
      c.clip(ridge);
      for (let i = 0; i < 23; i++) {
        const x = W * rand();
        bloom(c, x, 200 + rand() * 168, 44 + 86 * rand(), 14 + 35 * rand(), i % 2 ? amber : indigo, .18, 37 + i);
      }
      bloom(c, 478, 295 + 17 * j, 387 - 45 * j, 37, cream, .49, 11 + j);
      grain(c, ridge, .29);
      c.restore();
    }
    const lake = new Path2D("M292 339Q531 335 702 340L960 408V540H0V374Z");
    c.save();
    c.clip(lake);
    fill(c, lake, mix(C.machine, gold, .47));
    bloom(c, 429, 381, 244, 52, gold, .82, 39);
    for (let i = 0; i < 537; i++) {
      const x = W * rand(), y = 338 + rand() * 133;
      const lit = Math.abs(x - 424) < (y - 307) * rand();
      line(c, `M${x} ${y}l${5 + rand() * 40} ${rand() - .55}`, wash(lit ? cream : i % 2 ? dusk : C.card, lit ? .95 : .29), .5 + rand() * 1.35);
    }
    c.restore();
    for (const [j, d] of [
      "M0 214Q88 213 145 282T214 316Q267 319 293 337L329 339L353 346L389 349Q322 356 289 355L304 359L0 387Z",
      "M960 229Q823 221 771 274Q752 299 721 296T673 316Q639 348 589 344L554 361L510 362L479 370Q605 377 642 372L960 395Z",
      "M0 311Q86 329 151 364C250 376 285 387 365 389Q571 399 730 340Q827 309 960 298V550H0Z",
    ].entries()) {
      const hill = new Path2D(d);
      fill(c, hill, mix(indigo, C.ink, .28 * j));
      c.save();
      c.clip(hill);
      for (let i = 0; i < 27; i++) {
        bloom(c, W * rand(), 307 + rand() * 152, 85, 36, i % 2 ? C.ink : amber, .13, 78 + i);
      }
      grain(c, hill, .47);
      c.restore();
    }
    // The shadowed spruces break up the bank in front of the sun.
    for (let i = 0; i < 130; i++) {
      const x = W * rand();
      const h = 4 + rand() * (.14 * Math.abs(x - 424) + 9);
      const y = 401 - .15 * Math.abs(x - 424) + 5 * sin(x * .06) + 8 * rand();
      const ink = mix(C.ink, indigo, rand() * .44);
      line(c, `M${x} ${y + 8}v${-h - 9}`, ink, .69);
      for (let j = 0; j < 9; j++) {
        const v = y - h + j * .088 * h;
        const w = (.051 + .028 * j) * h * (.85 + .35 * rand());
        fill(c, `M${x} ${v}l${-w} ${.31 * h}l${w} ${-.04 * h}l${w} ${.06 * h}Z`, ink);
      }
    }
    // Grasses in silhouette on the near bank.
    for (let j = 0; j < 95; j++) {
      const x = W * rand(), y = 409 - Math.abs(x - 430) * .15 + rand() * 44;
      const h = rand() * (20 + .11 * Math.abs(x - 448)), wind = h * (.06 + rand() * .35);
      line(c, `M${x} ${y + 42}q-2 ${-30 - h * .48} ${wind} ${-42 - h}`, C.ink, .74 + rand());
      fill(c, `M${x} ${y + 15}q-9 -9 -12 -39q12 24 12 39q2 -17 23 -39q-16 23 -23 39`, C.ink);
      if (j % 3) continue;
      for (let k = 0; k < 10; k++) {
        const u = x + wind + k * 1.4, v = y - h - k * 2.42;
        line(c, `M${u} ${v}l${k % 2 ? 5 : 1} -7`, C.ink, 2.4);
      }
    }
    const bank = new Path2D("M0 362Q195 406 384 406Q670 409 960 346V540H0Z");
    fill(c, bank, mix(indigo, C.ink, .81));
    c.clip(bank);
    for (let i = 0; i < 30; i++) {
      bloom(c, W * rand(), 379 + rand() * 153, 96, 57, i % 2 ? C.ink : C.machine, .14, 172 + i);
    }
    grain(c, bank, .58);
  });
}

export function evening(c: Pen, t: number, set: number) {
  c.drawImage(cached("evening", sky), 0, 0, W, H);
  dot(c, 444, 185 + set * 96, 56, cream);
  for (let i = 0; i < 5; i++) {
    const x = 254 + 45 * i + 18 * sin(t * .127 + i);
    fill(c, `M${x} ${202 + i * 12}q53 -6 209 -2q-61 5 -209 2`, wash(amber, .41));
  }
  c.drawImage(cached("valley", valley), 0, 0, W, H);
  fill(c, page, wash(indigo, .26 * set));
}

// Two flights, at different depths. A wing on the upstroke narrows
// as it turns edge on. All twelve marks have the same bare silhouette.
export function flights(c: Pen, t: number, duration: number) {
  for (const row of [0, 1]) {
    const u = t / duration - .53 * row;
    const flock = [[-159, 49], [-114, 6], [-76, 67], [-68, -52], [-42, 16], [-10, -21],
      [22, 38], [36, -71], [60, -19], [93, 26], [120, -35], [155, 7]];
    const rand = brushRandom(928 + row);
    for (let i = 0; i < 12; i++) {
      const a = rand(), z = rand(), [dx, dy] = flock[i];
      const p = u + dx / 960;
      const x = 174 + u * 811 + dx + 6 * sin(t * .81 + i);
      const y = 307 - 154 * sin(p * 3.24) + dy * (row ? -.94 : .88) + 9 * cos(t * .64 + i);
      const wing = .5 + .5 * sin(i * 2.49 + t * (5 + a * 2.4));
      const size = (1 + row * .31 + z * .26) * (1 - .32 * p);
      faded(c, during(p, -.16, .97, .22), () => {
        c.translate(x, y - 2 * wing);
        c.rotate(-.24 * cos(p * 2.7));
        c.scale(size, size);
        const ink = mix(C.ink, dusk, .31 * z);
        fill(c, "M-15 5L-6 1Q-1 -3 4 -2Q8 -6 10 -3L14 -2L10 -1Q7 4 -5 3L-14 7Z", ink);
        fill(c, `M-3 1Q-6 ${5 - 14 * wing} -18 ${10 - 26 * wing}Q-2 ${14 - 32 * wing} 4 -1Z`, ink);
        fill(c, `M-3 2Q-2 ${6 - 17 * wing} 14 ${12 - 25 * wing}Q6 ${9 - 18 * wing} 3 1Z`, ink);
      });
    }
  }
}

export function sill(c: Pen, height: number) {
  c.drawImage(cached("sill", () => plate(W, 282, q => {
    const rand = brushRandom(442);
    const wood = new Path2D("M0 0H960V282H0Z");
    fill(q, wood, mix(C.paper, amber, .17));
    bloom(q, 681, 15, 424, 142, C.energy, .18, 21);
    bloom(q, 44, 48, 347, 122, bronze, .19, 43);
    for (let i = 0; i < 91; i++) {
      const x = -295 + 1250 * rand(), y = rand() * 282;
      line(q, `M${x} ${y}q235 -5 ${154 + 530 * rand()} 1`, wash(bronze, .14), .4 + rand());
    }
    grain(q, wood, .23);
    line(q, "M0 0H960", bronze, 2.6);
    line(q, "M0 5H960", cream, 1.3);
  })), 0, height, W, 282);
}

// A brass loop broad enough to read on the small birds, too.
export function receiver(c: Pen, listen: number) {
  c.save();
  c.translate(49, -79);
  c.rotate(.18 * listen);
  const arch = "M0 0Q-26-46-88-49";
  line(c, arch, C.ink, 10); line(c, arch, gold, 6);
  c.translate(-90, -49);
  dot(c, 0, 0, 22, C.ink);
  dot(c, 0, 0, 19, gold);
  dot(c, 0, 0, 15.5, mix(C.ok, C.energy, listen));
  dot(c, -4, -4, 5, cream);
  c.restore();
}

/** Tip the shared clockwork head at the brass collar as the aerial moves.
 * The round socket covers the wedge that opens under the chin. */
export function singer(c: Pen, x: number, foot: number, width: number, t: number,
  antenna: boolean, sing: number, listen: number, pitch?: number) {
  const z = width / 320;
  c.save();
  c.translate(x, foot - 111 * z);
  c.scale(z, z);
  // Dim the assembled bird as a whole. Otherwise the legs and the wheel
  // show through the enamel while the other bird has the floor.
  if (c.globalAlpha < .999) {
    const tile = cached("singer", () => plate(348, 311, () => {}));
    const q = tile.getContext("2d")!;
    q.clearRect(0, 0, 348, 311);
    q.save();
    q.translate(174, 190);
    draw(q);
    q.restore();
    c.drawImage(tile, -174, -190, 348, 311);
  } else draw(c);
  c.restore();

  function draw(c: Pen) {
    if (antenna) receiver(c, listen);
    const pose = { t, antenna: false, sing, listen, pitch };
    if (listen <= .001) return bird(c, 0, 0, 320, pose);
    const head = new Path2D("M-60-174H176V-41H103Q79-22 28-37L12-55H-60Z");
    const body = new Path2D("M-185-175H185V155H-185Z");
    body.addPath(head);
    c.save();
    c.clip(body, "evenodd");
    bird(c, 0, 0, 320, pose);
    c.restore();
    const socket = "M36-42Q68-57 101-52Q104-46 102-40Q81-26 42-34Z";
    fill(c, socket, bronze);
    line(c, socket, C.ink, 1.6);
    line(c, "M50-34Q79-28 101-42M63-37Q83-36 101-48", gold, 2);
    c.translate(65, -36);
    c.rotate(-.23 * listen);
    c.translate(-65, 36);
    c.clip(head);
    bird(c, 0, 0, 320, pose);
  }
}

/** The identical voices on the sill, heard again just before the sea. */
export function choir(c: Pen, t: number, beat: number, visible: number, printed: boolean) {
  sill(c, 389);
  for (let i = 0; i < 3; i++) {
    const x = 165 + 315 * i;
    singer(c, x, 398, 301, t + i * .57, false, voice(beat), 0, 1);
    faded(c, visible, () => music(c, x, 105, 57, 1, beat, Number(printed)));
  }
}

// The pitch positions and the four beats in sims/song-pond.ts. Print
// the score first when the singer has to read it off the paper.
export function music(c: Pen, x: number, y: number, gap: number, pitch: number, sung: number,
  printed = 0, lead = false, waiting = 0) {
  const step = gap * .44, r = step * .436;
  c.save();
  c.translate(x, y);
  c.scale(gap, gap);
  faded(c, printed, () => {
    const sheet = new Path2D("M-2.18-1.2Q-.4-1.13 1.83-1.2L2.16-.92L2.21.83Q.17.73-2.15.84Z");
    fill(c, sheet, C.paper);
    line(c, sheet, wash(bronze, .62), .024);
    fill(c, "M1.83-1.2L1.81-.87L2.16-.92Z", gold);
    line(c, "M1.83-1.2L1.81-.87L2.16-.92", bronze, .021);
  });
  for (const dy of [-.44, 0, .44]) line(c, `M-1.93 ${dy}h3.86`, wash(C.ink, .43), .024);
  c.restore();
  const values = lead ? [0, .5, -.5, pitch] : [pitch, .5, -.5, 0];
  values.forEach((v, i) => {
    const active = ease(sung, i, .92), focus = i === (lead ? 3 : 0);
    const ink = focus ? (v < 0 ? low : middle) : C.ink;
    const nx = x + (i - 1.5) * gap, ny = y - v * step;
    faded(c, Math.max(.65 * printed, active, focus ? 0 : .56 * waiting), () => {
      note(c, nx, ny, r * (1 + .14 * sin(active * PI)), mix(C.inkSoft, ink, active));
    });
  });
}

export function voice(beat: number) {
  return beat < 0 || beat > 4 ? 0 : .21 + .79 * sin(PI * beat) ** 2;
}

/** A sung note approaches from off screen. Leave a thin wake of light. */
export function call(c: Pen, x: number, y: number, pitch: number, k: number) {
  const ink = pitch < 0 ? low : middle, start = x * k;
  const path = new Path2D();
  for (let i = 0; i <= start; i += 2) {
    path.lineTo(i, y + 12 * sin((i - start) * .047) * (1 - i / x));
  }
  line(c, path, wash(ink, .22), 8);
  line(c, path, ink, 3.4);
  line(c, path, cream, 1.32);
  note(c, start, y, 15, ink);
}

export function tick(c: Pen, x: number, y: number, k: number, yes = true) {
  faded(c, k, () => {
    c.translate(x, y);
    drawn(c, yes ? "M-15 1L-4 13L20-16" : "M-13-13L13 13M13-13L-13 13", 56, k, yes ? C.ok : C.selfish, 6);
  });
}
