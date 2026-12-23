// Follow the light. In open water the work of one green molecule goes
// everywhere. The very same gift, turned back by a wall, feeds a family.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../../sims/illustration";
import { density } from "../../../sims/lib";
import type { Moments } from "../../film";
import { cached, clamp, faded, lerp, mix, wash } from "../../kit";
import { between, jostle, pulse, type Spot } from "../../soup/bubbles-art";
import { soft } from "../../thumbnail-kit";
import { deep, finish, head, ice, tails, tau, water, white } from "../art/edge";
import { TH, TW } from "../tall";
import { creases, folds, light, outline, ridges } from "./hand";

const { sin, cos, hypot, PI } = Math;
const lime = "#9fff48", pollen = "#ffeb67", sea = "#05c5cc";
const shift = ([x, y]: Spot, [dx, dy]: Spot): Spot => [x + dx, y + dy];
const step = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const span = (t: number, a: number, b: number) => step((t - a) / (b - a));
const polar = (a: number, d: number): Spot => [d * cos(a), d * sin(a)];

export function contest(c: Pen, t: number, m: Moments) {
  // Composite the held image as one layer. Fading every stroke separately
  // would let the background show through the six molecules twice.
  const release = m("inside") + .5;
  if (t < release) {
    c.drawImage(screen(c, "hold", b => scene(b, release, m)), 0, 0, TW, TH);
  } else scene(c, t, m);
}

// Full-frame washes stay fixed on the glass. Bake at screen resolution,
// reserving the finer plates for the little things the camera moves past.
/** One bubble full of helpers. */
export function emblem(c: Pen) {
  full(c, 0, [0, 0], 97, 0, 0, 0, 1, -1);
}

function screen(c: Pen, key: string, paint: (g: Pen) => void) {
  const k = c.canvas.width / (TW * density());
  return cached(key, () => plate(TW * k, TH * k, g => {
    g.scale(k, k);
    paint(g);
  }));
}

function scene(c: Pen, t: number, m: Moments) {
  c.lineJoin = c.lineCap = "round";
  const release = m("inside") + .5, held = release - 1;
  const age = t - release;
  const free = span(age, 0, .58);
  const out = span(t, m("outside"), m("outside", "会做出", "makes") + .06);
  const back = span(t, m.end("outside") + .09, m("home", "好处", "the help"));
  const warm = span(t, m("inside", "里面", "an inside"), m("outside") - .37);
  c.drawImage(screen(c, "deep", water), 0, 0, TW, TH);
  const night = span(t, m("outside", "被挤没了", "crowded out") + .49, m.end("outside") + .28);
  faded(c, night * (1 - back), () => {
    c.fillStyle = "#030b17";
    c.fillRect(0, 0, TW, TH);
  });
  const dust = brushRandom(915);
  const drift = held + age * free;
  for (let i = 0; i < 95; i++) {
    const x = dust() * TW + 13 * sin(i + .86 * drift);
    const y = dust() * TH + 21 * sin(i + .45 * drift);
    dot(c, x, y, .48 + 1.5 * dust() ** 3, wash(ice, .1 + .54 * dust()));
  }
  if (out < 1) {
    const press = span(t, release, m("outside"));
    c.save();
    c.translate(270 - 650 * out - 12 * press, 430 - 26 * press);
    c.scale(1 + .27 * press, 1 + .27 * press);
    heldBubble(c, drift, age * free, warm);
    c.restore();
  }
  if (out > 0 && back < 1) {
    c.save();
    c.translate(661 * (1 - out) + 53 * back, -24 * (1 - out) + 1060 * back);
    openWater(c, t, m, night);
    c.restore();
  }
  faded(c, .65 * night * (1 - back), () => {
    c.fillStyle = "#020b14";
    c.fillRect(0, 0, TW, TH);
  });
  if (back > 0) {
    c.save();
    c.translate(-52 * (1 - back), -1050 * (1 - back));
    family(c, t, m);
    c.restore();
  }
  c.drawImage(screen(c, "finish", finish), 0, 0, TW, TH);
}

// Same section, head spacing, pigment and last catch as the closing sheet.
// The sheet stops half a second before the line and holds through the fade.
function heldBubble(c: Pen, drift: number, age: number, warm: number) {
  c.drawImage(cached("vesicle", () => plate(400, 400, g => {
    g.translate(200, 200);
    dot(g, 0, 0, 166, deep);
    g.save();
    g.clip();
    for (let i = 0; i < 8; i++) {
      bloom(g, -68, -12, 213 - i * 16, 205 - i * 12, "#14788b", .12, 97 + i);
      bloom(g, 60, 87, 143 - i * 9, 150 - i * 10, "#1399ae", .07, 59 + i);
    }
    g.restore();
    const count = 143;
    for (let i = 0; i < count; i++) {
      const a = i * tau / count, u = cos(a), v = sin(a);
      tails(g, 166 * u, 166 * v, 154 * u, 154 * v, 4.2, .74 - .24 * u, i);
    }
    for (let i = 0; i < count; i++) {
      const a = i * tau / count, u = cos(a), v = sin(a);
      const shade = .63 - .27 * u - .19 * v + .15 * sin(4 * a);
      head(g, 166 * u, 166 * v, 4.3, shade, i);
      head(g, 154 * u, 154 * v, 4.1, .93 - .35 * shade, i);
    }
  })), -200, -200, 400, 400);
  faded(c, warm, () => {
    dot(c, 0, 0, 150, wash("#2e8844", .32));
    glow(c, [-18, 7], 162, pollen, .31);
  });
  const caught = [[-37, -79], [60, -47], [-87, 4], [-30, 64], [65, 75], [11, 4]];
  caught.forEach(([x, y], i) => {
    const r = 21 + 3 * sin(i);
    const [dx, dy] = jostle(drift * .71, i, 16 * step(age));
    c.save();
    c.rotate(.17 * age);
    c.translate(x + dx, y + dy);
    c.rotate(.63 * sin(1.5 * drift + i));
    c.drawImage(caughtCluster(i !== 5), -3 * r, -3 * r, 6 * r, 6 * r);
    c.restore();
  });
}

function caughtCluster(green: boolean) {
  return cached(green ? "round" : "angular", () => plate(220, 220, c => {
    c.translate(110, 110);
    const ink = green ? "#6bff4b" : "#e85039", lit = green ? "#f6ffa1" : "#ffc66b";
    const shadow = green ? "#053930" : "#5e1523";
    const rand = brushRandom(green ? 561 : 191);
    const parts = green
      ? [[13, -22, 13], [-21, 6, 15], [12, 16, 18], [1, -4, 19], [22, -4, 10], [-13, -18, 9]]
      : [[-16, -2, 14], [17, 4, 13], [0, 12, 11], [2, -9, 17], [-15, -16, 8]];
    if (green) for (let i = 0; i < 11; i++) bloom(c, 0, 0, 88 - i * 6, 83 - i * 6, ink, .052, 13 + i);
    for (const [dx, dy, r] of parts) {
      c.save();
      c.translate(dx, dy);
      const disk = new Path2D();
      if (green) disk.arc(0, 0, r, 0, tau);
      else for (let h = 0; h < 6; h++) disk.lineTo(r * cos(h * PI / 3 + dx), r * sin(h * PI / 3 + dx));
      disk.closePath();
      line(c, disk, shadow, 3.2);
      c.clip(disk);
      dot(c, 0, 0, r, mix(shadow, ink, .74));
      bloom(c, -.17 * r, -.21 * r, .87 * r, .93 * r, ink, .97, r + 1);
      bloom(c, -.32 * r, -.41 * r, .59 * r, .55 * r, lit, .92, r);
      bloom(c, .4 * r, .57 * r, r, r * .32, shadow, .23, r + 4);
      for (let h = 0; h < 6; h++) {
        const cut = new Path2D();
        cut.arc(-.12 * r, -.21 * r, r * (.74 + h * .065), rand() * .64, .93 + rand());
        line(c, cut, wash(shadow, .46), .54);
      }
      grain(c, disk, .52);
      c.scale(r, r);
      line(c, "M-.89 -.23Q-.71 -.98 .17 -.91M.48 .75Q.76 .6 .87 .26", wash(lit, .85), .068);
      line(c, "M-.72 -.31Q-.57 -.67 -.29 -.68", white, .11);
      dot(c, -.18, -.70, .064, white);
      c.restore();
    }
  }));
}

function glow(c: Pen, [x, y]: Spot, r: number, colour: string, strength: number) {
  if (strength < .003) return;
  const p = cached("halo-" + colour, () => plate(40, 40, b => {
    b.scale(1 / 3, 1 / 3);
    const g = b.createRadialGradient(60, 60, 0, 60, 60, 60);
    g.addColorStop(0, colour);
    g.addColorStop(.44, wash(colour, .45));
    g.addColorStop(1, wash(colour, 0));
    b.fillStyle = g;
    b.fillRect(0, 0, 120, 120);
    for (let i = 0; i < 5; i++) bloom(b, 56, 56, 38 - 5 * i, 34 - 3 * i, colour, .15, i + 19);
  }));
  faded(c, strength, () => c.drawImage(p, x - r, y - r, 2 * r, 2 * r));
}

// The rounded six-part cluster from the turning sheet. The cheat's lobes
// have straight facets so it is distinct even when the colour drains away.
function cluster(green: boolean, fed: boolean) {
  return cached("cluster-" + green + fed, () => plate(84, 84, c => {
    const ink = green ? "#6bff4b" : fed ? "#ff4d23" : "#d92821";
    const lit = green ? "#f6ffa1" : fed ? "#ffda69" : "#ff8051";
    const shade = green ? "#03352b" : "#490e20";
    const rand = brushRandom(green ? 561 : 191);
    const parts = green
      ? [[13,-22,13], [-21,6,15], [12,16,18], [1,-4,19], [22,-4,10], [-13,-18,9]]
      : [[-18,-9,16], [18,-10,16], [-14,13,15], [14,15,17], [0,-1,21]];
    c.translate(42, 42);
    for (const [dx, dy, r] of parts) {
      c.save();
      c.translate(dx, dy);
      c.scale(r, r);
      const body = new Path2D();
      if (green) body.arc(0, 0, 1, 0, tau);
      else {
        c.rotate(.12 * sin(dx + dy));
        body.addPath(new Path2D("M-.93-.69L.44-1L1-.49L.85.76L-.39 1L-1 .45Z"));
      }
      line(c, body, shade, 3.8 / r);
      fill(c, body, mix(shade, ink, .75));
      c.clip(body);
      bloom(c, -.19, -.22, .89, .95, ink, .98, r + 1);
      bloom(c, -.31, -.46, .62, .51, lit, .95, r);
      bloom(c, .43, .57, .93, .31, shade, .29, r + 4);
      if (!green) {
        fill(c, "M-1 .45L-.59.16L.39.43L1-.5L.85.76L-.39 1Z", wash(shade, .36));
        fill(c, "M-.93-.69L.44-1L.12-.57L-.56-.29L-.59.16L-1 .45Z", wash(lit, .53));
      }
      for (let i = 0; i < 6; i++) {
        const cut = new Path2D();
        if (green) cut.arc(-.12, -.21, .74 + i * .065, rand() * .64, .93 + rand());
        else { cut.moveTo(.7 - rand(), 1 - i * .09); cut.lineTo(.89, .75 - i * .13); }
        line(c, cut, wash(shade, .54), .036);
      }
      grain(c, body, .56);
      line(c, green ? "M-.89-.23Q-.71-.98.17-.91M.48.75Q.76.6.87.26" : "M-.93 .24L-.86-.61L.36-.91M.16.81L.78.67L.82.28", wash(lit, .88), .073);
      line(c, green ? "M-.72-.31Q-.57-.67-.29-.68" : "M-.77-.38L-.72-.54L-.26-.66", green || fed ? white : lit, .102);
      c.restore();
    }
    if (green || fed) bloom(c, -13, -13, 27, 25, lit, .19, 7);
  }));
}

const angle = (t: number, id: number) => .66 * sin(id * 9.2) + .44 * sin(1.37 * t + id) + .24 * cos(.49 * t + 4 * id);

function molecule(c: Pen, at: Spot, r: number, green: boolean, id: number, t: number, feed = 0, spin = angle(t, id)) {
  if (r < .2) return;
  // A distant helper and its bloom are one brush mark. In the foam
  // hundreds of these move independently beneath the same front of light.
  const { a, b } = c.getTransform();
  if (green && feed < .003 && r * hypot(a, b) < 28) {
    const stamp = cached("tiny helper", () => plate(54, 54, g => {
      glow(g, [27, 27], 27, "#49ff49", .36);
      g.drawImage(cluster(true, false), 15.3, 15.3, 23.4, 23.4);
    }));
    c.save();
    c.translate(...at);
    c.rotate(spin);
    c.drawImage(stamp, -2.7 * r, -2.7 * r, 5.4 * r, 5.4 * r);
    c.restore();
    return;
  }
  if (green) glow(c, at, 2.7 * r, "#49ff49", .36);
  glow(c, at, r * 2.15, green ? pollen : "#ff6f22", .75 * feed);
  c.save();
  c.translate(...at);
  c.rotate(spin);
  r *= 1.17 + .23 * feed;
  c.drawImage(cluster(green, false), -r, -r, 2 * r, 2 * r);
  if (!green) faded(c, feed, () => c.drawImage(cluster(false, true), -r, -r, 2 * r, 2 * r));
  c.restore();
}

function mote(c: Pen, at: Spot, r: number) {
  if (r < .1) return;
  const lamp = cached("pollen", () => plate(32, 32, b => {
    b.scale(.4, .4);
    glow(b, [40, 40], 40, lime, .43);
    glow(b, [40, 40], 23, pollen, .92);
    dot(b, 40, 40, 8, "#ffdc3c");
    dot(b, 39, 39, 6, white);
    bloom(b, 38, 38, 9, 6, white, .39, 1);
  }));
  c.drawImage(lamp, at[0] - r * 5, at[1] - r * 5, r * 10, r * 10);
}

// A reflected gift has two straight legs. Keeping the whole trailing stroke
// on that same path makes the turn at the membrane visible even in a still.
function gift(c: Pen, from: Spot, to: Spot, k: number, size: number, bend: number, bounce?: Spot) {
  if (k <= 0 || k >= 1.23) return;
  const path = (v: number): Spot => {
    if (bounce) return v < .5 ? between(from, bounce, 2 * v) : between(bounce, to, 2 * v - 1);
    const [x, y] = between(from, to, v);
    return [x + bend * sin(PI * v) * .44, y - bend * sin(PI * v)];
  };
  const trail = new Path2D();
  for (let i = 0; i <= 12; i++) trail.lineTo(...path(clamp(k - .36 + i * .03)));
  line(c, trail, wash(pollen, .32 * (1 - step((k - .91) * 3))), .28 * size);
  for (let i = 3; i >= 0; i--) {
    const v = k - i * .073;
    if (v > 0 && v < 1) mote(c, path(v), size * (i ? .53 - i * .105 : 1) * Math.min(1, 16 * v, 12 * (1 - v)));
  }
  if (bounce) glow(c, bounce, size * 6, pollen, .74 * pulse(k, .4, .28));
}

interface Birth {
  from: number;
  to: number;
  giver: number;
  when: number;
  duration: number;
  flight: number;
}

// The first two recipients sit to either side of the donor. Behind
// them, scatter by depth, placing each newcomer in one of the gaps.
const distance = (a: Spot, b: Spot) => hypot(a[0] - b[0], a[1] - b[1]);
function scatter() {
  const centres: Spot[] = [
    [245, 404], [140, 234], [83, 332], [341, 72], [91, 648], [445, 816],
    [389, 486], [252, 575], [36, 91], [459, 258], [9, 454], [228, 768], [82, 907], [510, 990],
    [-26, 220], [531, 122], [553, 631], [-18, 808], [352, 969], [155, -16],
  ];
  const radii = [67, 40, 40, 43, 34, 40, 51, 48, 37, 44, 39, 36, 44, 41, 94, 84, 96, 82, 88, 91];
  const rand = brushRandom(38551);
  while (centres.length < 112) {
    const r = 20 + 41 * rand();
    let best: Spot = [0, 0], score = -Infinity;
    for (let n = 0; n < 18; n++) {
      const p: Spot = [-46 + rand() * (TW + 92), -48 + rand() * (TH + 96)];
      let space = Infinity;
      for (const [j, q] of centres.entries()) space = Math.min(space, distance(p, q) / (r + radii[j]));
      if (space > score) { best = p; score = space; }
    }
    centres.push(best);
    radii.push(r);
  }
  return { centres, radii };
}

const soup = scatter();

function openWater(c: Pen, t: number, m: Moments, night: number) {
  const make = m("outside", "会做出", "makes something"), copy = m("outside", "复制自己。", "copy.");
  const red = m("outside", "红的", "Red takes"), takes = m("outside", "只拿", "takes it");
  const fast = m("outside", "反倒", "copies even"), crowd = m("outside", "被挤没了", "crowded out");
  const rand = brushRandom(882);
  const hero = 0, friend = 1, twin = 2, cheat = 6, child = 7;
  const greens = [hero, friend, twin, 3, 4, 5];
  const reds = [cheat, child, 8, 9, 10, 11, 12, 13];
  const sizes = soup.radii.slice();
  const points = soup.centres.map((p, i) => shift(shift(p, jostle(t * .73, i + 8, 17)),
    polar(t * (i % 2 ? .96 : -.83) + i * 8.1, .31 * sizes[i])));
  const vacant = points.map((_, i) => i).filter(i => !greens.includes(i) && !reds.includes(i));
  const births: Birth[] = [
    { from: friend, to: twin, giver: hero, when: copy, duration: .82, flight: copy - make - .15 },
    { from: cheat, to: child, giver: hero, when: takes + .28, duration: .61, flight: takes + .28 - copy + .21 },
  ];
  // The family tree is independent of this instant's motion.
  const separation = (i: number, j: number) => distance(soup.centres[i], soup.centres[j]);
  const nearest = (list: number[], i: number) => list.reduce((a, b) => separation(i, b) < separation(i, a) ? b : a);
  const round = (crowd - fast) / 5;
  for (let n = 0; n < 5; n++) {
    for (const from of reds.slice()) {
      if (!vacant.length) break;
      const to = nearest(vacant, from);
      if (separation(from, to) > 209 && n < 4) continue;
      vacant.splice(vacant.indexOf(to), 1);
      const when = fast + (n + .27 * rand()) * round;
      births.push({ from, to, giver: nearest(greens, from), when, duration: round * .7, flight: .45 + .31 * rand() });
      reds.push(to);
    }
  }
  greens.slice().reverse().forEach((to, i) => {
    const when = lerp(crowd - .43, crowd + .29, i / 5);
    const busy = births.filter(b => b.when + b.duration > when).flatMap(b => [b.to, b.from]);
    const from = nearest(reds.filter(id => !busy.includes(id)), to);
    births.push({ from, to, giver: to, when, duration: .48, flight: .41 });
  });
  const close = span(t, red, fast), loss = span(t, fast, crowd + .34);
  points[hero] = shift([233 + 21 * loss, 403 + 17 * loss], jostle(t * .42, 78, 15));
  // A last pocket of clear water around the donor closes as its place
  // is taken. Keep the donor visible until the last few beats.
  sizes[hero] *= 1 - .27 * loss;
  // Neighbours at similar depths exchange a small displacement on contact.
  // The very near and very far can still pass in front of each other.
  for (const [i, a] of points.entries()) for (let j = 0; j < i; j++) {
    const b = points[j], d = distance(a, b);
    const level = 1 - span(Math.abs(sizes[i] - sizes[j]), 17, 27);
    if (level === 0 || d < .001) continue;
    const push = .38 * level * Math.max(0, .97 * (sizes[i] + sizes[j]) - d) / d;
    const x = push * (a[0] - b[0]), y = push * (a[1] - b[1]);
    a[0] += x; a[1] += y;
    b[0] -= x; b[1] -= y;
  }
  const pocket = loss * (1 - span(t, crowd + .12, crowd + .58));
  for (const [i, p] of points.entries()) {
    if (i === hero) continue;
    const d = hypot(p[0] - points[hero][0], p[1] - points[hero][1]);
    points[i] = between(p, points[hero], -pocket * Math.max(0, sizes[i] + 67 - d) / d);
  }
  points[friend] = between(shift([124, 260], jostle(t, 31, 6)), points[friend], span(t, copy, copy + .8));
  points[cheat] = between(shift([366, 521], jostle(t, 16, 6)), points[cheat], span(t, takes + .3, takes + .95));
  const feed = points.map(() => 0), left = points.map(() => 1);
  const buds = new Map<number, Birth>();
  for (const b of births) {
    buds.set(b.to, b);
    const progress = (t - b.when) / b.duration;
    feed[b.from] = Math.max(feed[b.from], pulse(progress, -.16, 1.09));
    if (b.from !== friend) left[b.to] = 1 - step(progress * 1.34);
  }
  glow(c, points[hero], 306, "#12b45c", (.19 + .25 * pulse(t, make, 2)) * (1 - night));
  for (const i of greens) {
    const q = i === twin ? step((t - copy) / .82) : 1;
    const v = i === twin ? between(points[friend], points[i], q) : points[i];
    const r = sizes[i] * left[i] * Math.sqrt(q) * (i === hero ? 1 + .13 * pulse(t, make, 1.1) : 1.14 - .35 * close);
    molecule(c, v, r, true, i, t, feed[i]);
  }
  for (const i of reds.concat(greens).sort((a, b) => sizes[a] - sizes[b])) {
    const b = buds.get(i);
    const q = b ? step((t - b.when) / b.duration) : 1;
    if (!q) continue;
    const p = b ? between(points[b.from], points[i], q) : points[i];
    const scale = i === cheat || i === child ? 1 : .75 + .48 * span(t, fast, crowd);
    const r = sizes[i] * scale * Math.sqrt(q);
    if (sizes[i] > 74) {
      const near = cached("near red", () => plate(144, 144, g => {
        soft(g, 3.1, () => g.drawImage(cluster(false, false), 7, 7, 130, 130));
      }));
      c.save();
      c.translate(...p);
      c.rotate(.68 * sin(i + .96 * t));
      c.drawImage(near, -1.36 * r, -1.36 * r, 2.72 * r, 2.72 * r);
      c.restore();
    } else {
      const heat = Math.max(feed[i], b ? .77 * sin(PI * q) : 0);
      faded(c, .48 + .52 * step((sizes[i] - 19) / 22), () => molecule(c, p, r, false, i, t, heat));
    }
  }

  for (const b of births) {
    const k = 1 + (t - b.when) / b.flight;
    const size = b.when < fast ? 10.4 : 5.1;
    gift(c, points[b.giver], points[b.from], k, size, (b.from % 2 ? 1 : -1) * (25 + b.from % 4 * 9));
  }
}

// Work in units of one lobe (radius 100). The two caps slide apart while
// their shoulders bow in. At the last instant each shoulder is a quarter
// circle, tangent to the other daughter at the pinch.
function skin(c: Pen, axis: number, split: number, warm: number, distant = false) {
  const d = 100 * split, neck = 100 * (1 - step((split - .2) / .8));
  const body = new Path2D();
  const beads: [number, number, number, number][] = [];
  const count = distant ? 24 : 44;
  const point = (u: number): Spot => {
    const v = 1 - u;
    const round = step((split - .48) / .52);
    const x = v ** 3 + 1.344 * u * v * v + (1 - round) * 1.2 * u * u * v;
    const y = u ** 3 + (3 - 1.656 * round) * u * u * v;
    return [d * x, 100 - (100 - neck) * y];
  };
  for (const s of [1, -1]) {
    for (let i = 0; i < count; i++) {
      const a = (i / count - .5) * PI;
      const x = s * (d + 100 * cos(a)), y = 100 * s * sin(a);
      body.lineTo(x, y);
      if (!distant) beads.push([x, y, s * cos(a), s * sin(a)]);
    }
    for (const side of [1, -1]) {
      const n = Math.ceil(count * split / 2);
      for (let i = 0; i < n; i++) {
        const q = i / (count * split / 2);
        const u = side === 1 ? q : 1 - q;
        const [x, y] = point(u);
        const px = s * side * x, py = s * y;
        body.lineTo(px, py);
        if (distant) continue;
        const [x2, y2] = point(u + .001);
        const a = Math.atan2(y - y2, x - x2);
        beads.push([px, py, -s * side * sin(a), s * cos(a)]);
      }
    }
  }
  body.closePath();
  c.save();
  c.rotate(axis);
  if (distant) {
    // At this distance each head is a fleck. A single light wash on
    // the two sides of the gold thread keeps the rim legible in motion.
    const [x, y] = polar(.92 - axis, 112);
    const wall = c.createLinearGradient(-x, -y, x, y);
    wall.addColorStop(0, "#adfff0");
    wall.addColorStop(1, "#106283");
    const pool = c.createLinearGradient(-x, -y, x, y);
    pool.addColorStop(0, mix("#115674", "#459858", warm));
    pool.addColorStop(1, mix("#02182e", "#103b32", warm));
    c.fillStyle = pool;
    c.fill(body);
    line(c, body, wash(sea, .23), 25);
    c.strokeStyle = wall;
    c.lineWidth = 12;
    c.stroke(body);
    c.save();
    c.lineCap = "butt";
    c.setLineDash([1.6, 7.12]);
    line(c, body, wash("#06415b", .7), 13);
    c.restore();
    line(c, body, "#ffce64", 2.3);
  } else {
    inside(c, body, axis, split, warm);
    for (const [i, [x, y, nx, ny]] of beads.entries()) {
      const incidence = -cos(axis - .92) * nx + sin(axis - .92) * ny;
      const k = .61 + .31 * incidence + .06 * sin(i * 3.7);
      for (const side of [1, -1]) head(c, x + 4.5 * nx * side, y + 4.5 * ny * side, 3.86, k, i);
    }
  }
  c.restore();
  for (const side of [-1, 1]) {
    const u = 1 - split;
    const p = shift(polar(axis, d * side), [-57,-72]);
    glow(c, p, 56, ice, .28 - .12 * u);
    glow(c, shift(polar(axis, d * side), [70,63]), 44, sea, .21 - .09 * u);
  }
}

function inside(c: Pen, body: Path2D, axis: number, split: number, warm: number) {
  const d = 100 * split;
  c.save();
  c.clip(body);
  fill(c, body, "#062236");
  const waterPlate = cached("interior", () => plate(160, 160, b => {
    b.scale(160 / 220, 160 / 220);
    b.fillStyle = "#062236";
    b.fillRect(0, 0, 220, 220);
    const rand = brushRandom(531);
    for (let j = 0; j < 7; j++) bloom(b, 59, 43, 139 - j * 14, 112 - j * 9, "#1cb4c6", .12, 4 + j);
    for (let j = 0; j < 5; j++) bloom(b, 156, 159, 118 - j * 16, 92 - j * 11, deep, .3, 66 + j);
    for (let j = 0; j < 310; j++) dot(b, 220 * rand(), 220 * rand(), .17 + .93 * rand() ** 5, wash(ice, rand() ** 3 * .7));
    for (let j = 0; j < 6; j++) {
      const r = 97 - 5.3 * j;
      for (let i = 0; i < 112; i++) {
        const a = tau * (i + .5 * (j % 2)) / 112;
        const p = polar(a, r);
        faded(b, (.43 - .07 * j) * (.69 + .31 * cos(a - .56)), () =>
          head(b, 110 + p[0], 110 + p[1], 3.25, .56 + .4 * sin(a + 1), i));
      }
    }
    grain(b, new Path2D("M0 0H220V220H0Z"), .45);
    // Let one pool run into the next without a seam at the waist.
    b.globalCompositeOperation = "destination-in";
    const edge = b.createRadialGradient(110, 110, 76, 110, 110, 110);
    edge.addColorStop(0, white);
    edge.addColorStop(1, wash(white, 0));
    b.fillStyle = edge;
    b.fillRect(0, 0, 220, 220);
  }));
  c.rotate(-axis);
  for (const side of [-1, 1]) {
    const [dx, dy] = polar(axis, d * side);
    c.drawImage(waterPlate, dx - 110, dy - 110, 220, 220);
  }
  c.rotate(axis);
  faded(c, warm, () => {
    c.fillStyle = "#145c43";
    c.globalAlpha *= .53;
    c.fill(body);
  });
  for (const side of [-1, 1]) glow(c, [d * side, 0], 115, "#baff47", warm * (.16 + .1 * split));
  line(c, body, wash("#009fb1", .32), 30);
  line(c, body, wash(sea, .32), 20);
  line(c, body, wash(ice, .35), 12);
  c.restore();

  line(c, body, "#042239", 11.3);
  line(c, body, "#15b5c6", 8.7);
  line(c, body, "#7b341d", 4.6);
  line(c, body, "#ffaf27", 3.7);
  line(c, body, "#ffe992", 1.4);
}

// Five helpers and the one cheat we saw when the sheet closed. Later,
// compare this same six-place enclosure with the one that has no cheats.
function mixed(c: Pen, t: number, at: Spot, r: number, warm: number, ruin = -1) {
  if (at[0] - r * 1.4 > TW) return;
  glow(c, at, r * 1.45, sea, .26);
  c.save();
  c.translate(...at);
  c.scale(r / 100, r / 100);
  skin(c, 0, 0, warm);
  const places = cargo(t, 17, 6);

  const waves = [[0, 1], [0, 2], [1, 3], [1, 4], [3, 5]];
  const flash = places.map(() => 0);
  const progress = waves.map(([from], i) => {
    const k = 3 * ruin - Math.floor(Math.log2(i + 1)) - .06 * (i % 2);
    flash[from] = Math.max(flash[from], pulse(k, -.17, 1));
    return k;
  });
  for (const [i, [from, to]] of waves.entries()) {
    const k = progress[i], q = step(k);
    if (k < 1) molecule(c, places[to], 22 * (1 - q), true, to, t);
    if (q) molecule(c, between(places[from], places[to], q), 23 * Math.sqrt(q), false, to, t, Math.max(flash[to], sin(q * PI)));
    gift(c, places[to], places[from], 1 + k, 5, 12);
  }
  molecule(c, places[0], 24, false, 0, t, flash[0]);
  faded(c, .56 * step((ruin - .42) / .66), () => dot(c, 0, 0, 108, deep));
  c.restore();
}

function takeUpLipids(c: Pen, grow: number) {
  const rand = brushRandom(674);
  for (let i = 0; i < 35; i++) {
    // Approach the free side of the growing wall, tails first.
    const a = 1.51 + (i + .46 * rand()) * 4.93 / 35, k = (grow - rand() * .44) / .56;
    const d = 104 + (1 - step(k)) * (49 + rand() * 64);
    if (k <= 0 || k >= 1) continue;
    const p = polar(a + .26 * sin(PI * k), d);
    const end = shift(p, polar(a + PI + (1 - k) * sin(i * 5), 17 - k * 9));
    faded(c, step(k * 5) * step((1 - k) * 11), () => {
      tails(c, ...p, ...end, 4, .94, i);
      head(c, ...p, 4.6 - .9 * k, .95, i);
    });
  }
}

// Each daughter has its own cargo. The first few counts keep the two
// divisions easy to follow. Later on the halves are often very unequal.
function count(seed: number): number {
  if (seed <= 7) return [0, 5, 4, 5, 3, 5, 6, 4][seed];
  const rand = brushRandom(90531 * (seed >> 1) + 331);
  rand();
  const size = Math.floor(rand() * 7);
  return 3 + (seed % 2 ? size : 6 - size);
}

function cargo(t: number, seed: number, n = count(seed)) {
  const spin = seed % 2 ? .53 : -.44;
  const start = 6.8 * seed + spin * t + .32 * sin(seed + t * 1.3);
  const orbit = Array.from({ length: n }, (_, i): Spot => {
    const a = start + 2.4 * i + .35 * sin(seed + i * 5.3 + t * 1.18);
    const d = Math.sqrt((i + .34) / n) * 66 + 11 * sin(1.47 * t + i * 9.3 + seed);
    return shift(polar(a, d), jostle(t, seed * 10 + i, 10));
  });
  const gap = 89 / Math.sqrt(n);
  for (let pass = 0; pass < 5; pass++) orbit.forEach((p, i) => {
    for (let j = 0; j < i; j++) {
      const q = orbit[j], d = distance(p, q);
      if (d >= gap || d < .001) continue;
      const dx = (p[0] - q[0]) * .43 * (gap / d - 1), dy = (p[1] - q[1]) * .43 * (gap / d - 1);
      p[0] += dx; p[1] += dy;
      q[0] -= dx; q[1] -= dy;
    }
    const pull = Math.max(1, hypot(...p) / (87 - gap * .5));
    p[0] /= pull; p[1] /= pull;
  });
  return orbit;
}

function full(c: Pen, t: number, at: Spot, r: number, split: number, axis: number, copy: number, seed: number, bounce: number, pressure = 0) {
  if (at[0] + 3 * r < 0 || at[0] - 3 * r > TW || at[1] + 3 * r < 0 || at[1] - 3 * r > TH) return;
  c.save();
  c.translate(...at);
  c.scale(r / 100, r / 100);
  // At the pinch the same circle belongs to parent and daughter.
  const move = seed === 1 || bounce < 0 ? 1 : step(bounce * 1.8);
  const wobble = move * (1 - split) * (.032 * sin(3 * t + 5 * seed) + .021 * cos(4.7 * t + seed));
  c.scale(1 + wobble, 1 - wobble);
  const warmth = seed === 1 ? .34 + .56 * step(bounce) : .9;
  const distant = seed >= 32;
  faded(c, 1 - pressure, () => {
    if (!split && seed > 3) {
      const width = distant ? 80 : 158;
      const shell = cached(bounce < 0 ? "far wall" : "round wall" + width, () => plate(width, width, b => {
        b.translate(width / 2, width / 2);
        b.scale(width / 292, width / 292);
        glow(b, [0,0], 146, "#5ff55e", .35);
        skin(b, 0, 0, bounce < 0 ? .34 : .9, distant);
      }));
      c.drawImage(shell, -146, -146, 292, 292);
    } else {
      for (const side of [-1, 1]) {
        glow(c, polar(axis, side * 100 * split), 146, "#5ff55e", .19 + .16 * split);
      }
      skin(c, axis, split, warmth, distant);
    }
  });
  if (pressure) c.scale(1 - .106 * pressure, 1 - .106 * pressure);
  const start = cargo(t, seed);
  if (seed === 1 && bounce < 1.87) {
    // The wall sends the first two gifts back across the chamber.
    const pair = [shift([-44, 2], jostle(t, 9, 9)), shift([44, 12], jostle(t, 7, 11))];
    const third = shift([-8, -54], jostle(t, 2, 9));
    const spread = step((bounce - 1) / .87);
    molecule(c, between(third, start[1], spread), lerp(20, helperRadius(1, 1), spread), true, 1, t);
    for (const i of [0, 1]) {
      const k = bounce - .25 * i, born = step((k - 1) / .62);
      const left = i * 2, right = i + 3;
      const a = between(pair[i], start[left], born), b = between(pair[i], start[right], born);
      molecule(c, a, lerp(26, helperRadius(1, left), born), true, left, t, pulse(k, .91, .46));
      molecule(c, b, helperRadius(1, right) * Math.sqrt(born), true, right, t);
      gift(c, pair[1 - i], pair[i], k, 6, 0, [i ? 0 : 35, i ? 87 : -80]);
    }
  } else {
    contents(c, t, start, seed, split, axis, copy, bounce);
  }
  c.restore();
}

const helperRadius = (owner: number, i: number) => 45 / Math.sqrt(count(owner)) * (1 + .1 * sin(i * 8.4 + owner));

function contents(c: Pen, t: number, start: Spot[], seed: number, split: number, axis: number, copy: number, bounce: number) {
  const dim = Math.abs(cos(axis)) > .5 ? 0 : 1, n = start.length;
  const sign = dim === 0 ? cos(axis) : sin(axis);
  // A sparse chamber needs a second round of replication. Both halves
  // of the first round can bud again once they have separated.
  const rounds = count(2 * seed) + count(2 * seed + 1) > 2 * n ? 2 : 1;
  const siblings: Spot[] = [];
  const position = (i: number, target: Spot, j: number, owner: number) => {
    const parent = i % n;
    const later = i >= 2 * n;
    const phase = rounds * copy - (later ? 1 : 0) - .17 * parent / n;
    const bud = step(phase / .83);
    const place = between(later ? siblings[i - 2 * n] : start[parent], target, bud);
    siblings.push(place);
    const r = lerp(helperRadius(seed, parent), helperRadius(owner, j) * (.74 + .26 * split), bud);
    const heat = pulse(phase, 0, .66);
    molecule(c, place, r * (i < n ? 1 : Math.sqrt(bud)), true, j, t, heat, lerp(angle(t, parent), angle(t, j), bud));
  };
  if (copy > 0) {
    // Split the same siblings that just grew, keeping their final positions
    // in each lobe identical to the next chamber's initial positions.
    let index = 0;
    for (const side of [-1, 1]) {
      const child = seed * 2 + (side > 0 ? 1 : 0);
      cargo(t, child).forEach((p, j) => {
        p[dim] = (.5 + .5 * split) * p[dim] + (41 + 59 * split) * side * sign;
        position(index++, p, j, child);
      });
    }
  } else {
    start.forEach((p, i) => molecule(c, p, helperRadius(seed, i), true, i, t));
  }
  if (bounce <= 0 || copy >= .3) return;
  start.forEach((p, i) => {
    const angle = Math.atan2(p[1], p[0]);
    const u = seed === 1 ? bounce - 1.87 : bounce;
    const phase = sin(3 * u + 2 * i);
    const at = polar(angle + .61 * cos(2.3 * u + i), 79 + 9 * phase);
    const light = between(p, at, step(u * 2.4) * (1 - step(copy / .18)));
    mote(c, light, 3.3 * step(u * 4) * (1 - step(copy / .24)));
  });
}

function family(c: Pen, t: number, m: Moments) {
  const help = m("home", "好处", "the help"), cheat = m("home", "红的", "A cheat");
  const bad = m("home", "可它", "But then"), good = m("home", "帮手多的", "The ones full");
  const grow = m("home", "装满", "fill up"), first = m("home", "一个分成", "split,");
  const again = m("home", "两个分成", "split again"), win = m("wins", "帮忙的", "helping wins");
  const now = m("you"), human = m("you", "你，", "you're");
  const compare = span(t, cheat, bad), ruin = (t - bad - .22) / (good - bad - .36);
  const fillUp = span(t, grow, first), rise = span(t, good, grow + .32);
  const four = m.end("home") + .3;
  const divide = span(t, first, again), twice = span(t, again, four);
  const mass = span(t, four, win + .78);
  const origin: Spot = [257 - 90 * compare + 38 * rise + 45 * twice, 395 - 90 * compare + 62 * rise + 53 * twice];
  const change = span(t, now, m("you", "年后", "years later") + .32);
  faded(c, 1 - change, () => {
    const far: Spot[] = [[18, 101], [462, 145], [37, 752], [422, 887], [481, 650], [195, 786], [12, 468]];
    far.forEach(([x, y], i) => {
      faded(c, .12 + .17 * (i % 3), () => full(c, t, [x + 18 * sin(i + .4 * t) - 96 * compare, y + 15 * cos(t * .5 + i)], 34 + 21 * (i % 3), 0, 0, 0, 32 + i, -1));
    });
    mixed(c, t, [742 - 384 * compare + 39 * rise + 109 * divide + 210 * twice, 635 - 112 * compare + 49 * rise], 155 - 40 * compare - 15 * divide, 1 - step(ruin), ruin);

    const radius = 187 - 60 * compare + 36 * fillUp - 47 * divide - 22 * twice;
    const bounce = (t - help) / 1.19;
    const copy = span(t, grow - .08, first + .14);
    if (divide < 1) {
      c.save();
      c.translate(...origin);
      c.scale(radius / 100, radius / 100);
      takeUpLipids(c, span(t, m("home", "很快", "helpers fill"), first + .15));
      c.restore();
      full(c, t, origin, radius, divide, PI / 2, copy, 1, bounce);
      return;
    }
    if (twice < 1) {
      for (const side of [-1, 1]) {
        const k = step(twice + .12 * side * sin(PI * twice));
        const angle = k * (side < 0 ? -.38 : .12);
        const y = origin[1] + side * radius * (1 + .27 * twice);
        c.save();
        c.translate(origin[0] + side * radius * .32 * twice, y);
        c.rotate(angle);
        full(c, t, [0, 0], radius, k, 0, step(k * 2), side < 0 ? 2 : 3, (t - again) * 4);
        c.restore();
      }
      return;
    }
    const clock = 5 * (t - four) / (win + .31 - four);
    descendants(c, t, clock, mass, span(t, win, now));
  });
  if (t >= now) {
    const reveal = span(t, human, m("you", "这样的泡泡", "of them") + .4);
    const r = 39 * Math.exp(-3.13 * span(t, now + .3, m.end("you") - .29));
    palm(c, reveal, span(t, m("you", "三十万亿", "trillion"), m("series")), r, change);
  }
}

function palm(c: Pen, reveal: number, shine: number, r: number, change: number) {
  faded(c, change * (1 - step(reveal * 1.6)), () => tissue(c, r));
  if (!reveal) return;
  const hand = cached("palm", () => plate(288, 590, b => {
    b.scale(.5, .5);
    const shape = new Path2D(outline);
    fill(b, shape, "#281929");
    b.clip(shape);
    const tints = ["#492035", "#792831", "#a23b34", "#bc4e37", "#d76139", "#ed793e",
      "#fb974b", "#ffac56", "#ffd37c", "#ffe29d", "#fff3c4"];
    // Feather the successive pools of light across the heel and pads.
    light.forEach((d, i) => {
      const p = new Path2D(d);
      line(b, p, wash(tints[i], .18), 14);
      line(b, p, wash(tints[i], .23), 6);
      fill(b, p, wash(tints[i], .71));
    });
    // The forearm is one round column: its light turns gradually to shade.
    const column = b.createLinearGradient(150, 0, 385, 60);
    [["#c4603a", 0], ["#e08347", .2], ["#c4623c", .42], ["#8a3f3a", .66], ["#562a3c", .88], ["#46233a", 1]]
      .forEach(([tint, at]) => column.addColorStop(at as number, tint as string));
    b.fillStyle = column;
    for (let y = 600; y < 1180; y += 5) {
      b.globalAlpha = .9 * step((y - 600) / 130);
      b.fillRect(60, y, 340, 5);
    }
    b.globalAlpha = 1;
    const fine = new Path2D(creases);
    const main = new Path2D(folds);
    b.save();
    b.translate(.3, 2);
    fill(b, fine, wash("#ffdb97", .18));
    line(b, main, wash("#ffe3a6", .22), 1.6);
    b.restore();
    fill(b, fine, wash("#581c28", .19));
    line(b, main, wash("#732534", .1), 2.8);
    line(b, main, wash("#571333", .22), 1);
    const print = new Path2D(ridges);
    for (const [x, y, a, k] of [[49, 253, -.45, .86], [143, 149, -.31, 1.14],
      [204, 82, -.19, 1.32], [322, 106, .1, 1.13], [464, 337, .48, 1.49]]) {
      b.save();
      b.translate(x, y);
      b.rotate(a);
      b.scale(k, k);
      const relief = b.createRadialGradient(3, -1, 0, 1, 0, 13);
      relief.addColorStop(0, wash("#822634", .26));
      relief.addColorStop(1, wash("#a74e31", 0));
      b.strokeStyle = relief;
      b.lineWidth = .82;
      b.stroke(print);
      b.translate(0, -.84);
      line(b, print, wash("#fff7c9", .14 * k), .78);
      b.restore();
    }
    const reach = b.createLinearGradient(100, 528, 198, 1150);
    reach.addColorStop(0, wash("#120d24", 0));
    reach.addColorStop(1, wash("#07192a", .5));
    b.save();
    b.translate(264, 420);
    b.scale(-1, 1);
    b.rotate(-.1);
    faded(b, .16, () => printCells(b, 3));
    b.restore();
    grain(b, shape, .32);

    // The thumb is turned toward the warm source. Cold water lights
    // just the far edge of the fingers, all the way down the forearm.
    for (const side of [-1, 1]) {
      b.save();
      const rim = side > 0 ? "#74e4ff" : "#ffefac";
      b.translate(1.8 * side, -1.7 * side);
      line(b, shape, wash(rim, .1), 9);
      line(b, shape, wash(rim, .26), 3.5);
      b.translate(-1.15 * side, 1.4 * side);
      line(b, shape, wash(rim, .62), 1.37);
      b.restore();
    }
    b.fillStyle = reach;
    b.fill(shape);
  }));
  const z = r / 2.45 + .28 + .055 * (1 - shine);
  faded(c, step(reveal * 2.5), () => {
    c.translate(250, 420);
    c.scale(z, z);
    glow(c, [0, -44], 394, "#087f91", .47);
    c.save();
    c.scale(-.86, .86);
    c.translate(-264, -420);
    c.drawImage(hand, 0, 0, 576, 1180);
    // The same print recedes into the photographed grain.
    if (reveal < .65) {
      c.clip(new Path2D(outline));
      c.translate(264, 420);
      c.scale(-1, 1);
      c.rotate(-.1);
      faded(c, .83 * (1 - step(reveal / .65)), () => printCells(c, r / (.86 * z)));
    }
    c.restore();
    glow(c, [0,0], 121 + 106 * shine, "#ffbd46", .09 + .66 * shine);
    glow(c, [0,0], 139, white, .61 * shine);
  });
}

// Each pair buds in its own direction. Give it space by relaxing close
// neighbours, retaining the parent-child correspondence across generations.
// The last generation and the tissue occupy the same 16 by 32 repeat.
interface Bubble { at: Spot; size: number }
const patch: Bubble[][] = [];
function generation(level: number): Bubble[] {
  if (patch[level]) return patch[level];
  const bubbles: Bubble[] = [];
  if (!level) {
    for (const row of [-1, 1]) for (const side of [-1, 1]) {
      const middle: Spot = [row * .32, row * 1.27];
      bubbles.push({ at: shift(middle, polar(row < 0 ? -.38 : .12, side)), size: 1 });
    }
    return patch[level] = bubbles;
  }
  const rand = brushRandom(291771 * level + 3);
  const w = 2 * 2 ** (.4 * level), h = 2 * 2 ** (.6 * level);
  generation(level - 1).forEach(({ at: [x, y] }) => {
    const a = PI * rand() - PI / 4;
    for (const side of [-1, 1]) {
      const p = shift([x * 1.31, y * 1.53], polar(a, side));
      bubbles.push({ at: p, size: .58 + .75 * rand() });
    }
  });
  for (let n = 0; n < 54; n++) bubbles.forEach(({ at, size }, i) => {
    for (let j = 0; j < i; j++) {
      const other = bubbles[j];
      const dx = at[0] - other.at[0], dy = at[1] - other.at[1];
      const d = Math.sqrt(dx * dx + dy * dy), reach = (size + other.size) * 1.026;
      if ((i ^ 1) !== j && d > reach) continue;
      const push = .34 * (reach / d - 1);
      at[0] += dx * push; at[1] += dy * push;
      other.at[0] -= dx * push; other.at[1] -= dy * push;
    }
    at[0] = clamp(at[0], size - w, w - size);
    at[1] = clamp(at[1], size - h, h - size);
  });
  return patch[level] = bubbles;
}

// Sisters meet at the pinch, drift apart, then grow at different rates.
// Give a whole branch some of its parent's timing, so neighbouring waves
// can overlap without asking a daughter to divide the instant it is born.
function birthTime(id: number) {
  if (id < 8) return 0;
  const level = Math.floor(Math.log2(id)) - 2;
  const branch = id >> level;
  return level + .34 * sin(2 * branch) + .21 * sin(5.76 * (id >> 1));
}

function descendants(c: Pen, t: number, clock: number, mass: number, settle: number) {
  const radius = 94 * (44 / 94) ** clamp(clock / 5) - 5 * settle;
  const light = step((clock - 2) / 3);
  const foam = step((clock - 3.96) / 1.16);
  c.save();
  c.translate(250, 420);
  c.rotate(-.1 * mass + .23 * sin(PI * mass));
  glow(c, [0, 0], 650, "#22bb77", .49 * mass);
  faded(c, foam, () => printCells(c, radius, true));

  function branch(level: number, i: number, origin: Spot, r0: number, spin: number) {
    const id = (4 << level) + i, age = clock - birthTime(id);
    const atRest = generation(level)[i], settleIn = step(age / .27);
    const at = between(origin, atRest.at, settleIn);
    const size = lerp(r0, atRest.size, settleIn);
    const [x, y] = shift(at, jostle(t, id, .11 * settleIn * (level === 5 ? 1 - settleIn : 1)));
    if (level === 5) {
      draw([x, y], size, spin * (1 - settleIn), id, 0, 0, 0);
      return;
    }
    const end = birthTime(2 * id);
    const next = generation(level + 1), first = next[2 * i], last = next[2 * i + 1];
    const centre = between(first.at, last.at, .5);
    const r = (first.size + last.size) / 2;
    const direction = Math.atan2(last.at[1] - first.at[1], last.at[0] - first.at[0]);
    const axis = Math.round(direction / (PI / 2)) * PI / 2;
    const tilt = direction - axis;
    if (clock >= end) {
      branch(level + 1, 2 * i, shift(centre, polar(direction, -r)), r, tilt);
      branch(level + 1, 2 * i + 1, shift(centre, polar(direction, r)), r, tilt);
      return;
    }
    const phase = age / (end - birthTime(id)), grow = step(phase);
    const angle = spin * (1 - settleIn) + tilt * grow;
    draw(between([x, y], centre, grow), lerp(size, r, grow), angle, id, step((phase - .35) / .65), axis, step(phase * 1.85));
  }

  function draw([x, y]: Spot, size: number, spin: number, id: number, split: number, axis: number, copy: number) {
    const r = size * radius;
    if (Math.abs(x * radius) > 355 + 2 * r || Math.abs(y * radius) > 595 + 2 * r) return;
    c.save();
    c.translate(x * radius, y * radius);
    c.rotate(spin);
    // Keep the division axis local to the contents, even for a pair
    // moving left or up. Their motion in the world is a rotation of this.
    const sun = .5 + .5 * cos(x * .55 + y * .19 + .9);
    const bright = step((size - .65) / .6);
    // Only a newborn in contact with its neighbours flattens into the
    // surrounding foam. Keep its shell intact until the pinch closes.
    const age = clock - birthTime(id);
    const pressure = id >= 128 ? step(age / .34) * foam : 0;
    full(c, t, [0,0], r, split, axis, copy, id, 2.6 * age, pressure);
    glow(c, [-.36 * r, -.4 * r], r * 1.22, id % 3 ? lime : pollen,
      light * (.16 + .25 * sun + .065 * sin(2 * id + t)));
    glow(c, [-.35 * r, -.64 * r], .55 * r, white, (.21 + .27 * sun) * bright * light);
    glow(c, [0,0], r * 1.38, "#002637", .68 * light * (1 - bright));
    c.restore();
  }
  generation(0).forEach(({ at, size }, i) => branch(0, i, at, size, i < 2 ? -.38 : .12));
  c.restore();
}

// Cut at every perpendicular bisector in the neighbourhood. Repeating
// the outermost neighbours across the edges makes the tissue seamless.
function territory({ at: [x, y], size }: Bubble, neighbours: Bubble[]) {
  let poly: Spot[] = [[-3,-3], [3,-3], [3,3], [-3,3]];
  for (const { at: [u, v], size: other } of neighbours) {
    const dx = u - x - 16 * Math.round((u - x) / 16);
    const dy = v - y - 32 * Math.round((v - y) / 32);
    const d = (dx * dx + dy * dy + size ** 2 - other ** 2) / 2;
    if (!d || d > 9) continue;
    const projection = ([a, b]: Spot) => a * dx + b * dy - d;
    const cut: Spot[] = [];
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length], h = projection(p), k = projection(q);
      if (h < 0) cut.push(p);
      if ((h < 0) !== (k < 0)) cut.push(between(p, q, h / (h - k)));
    });
    poly = cut;
  }
  const body = new Path2D();
  poly.forEach((p, i) => {
    const next = poly[(i + 1) % poly.length];
    const a = between(p, next, .2), b = between(p, next, .8);
    if (!i) body.moveTo(...a);
    body.lineTo(...b);
    body.quadraticCurveTo(...next, ...between(next, poly[(i + 2) % poly.length], .2));
  });
  body.closePath();
  return body;
}

function tissue(c: Pen, r: number) {
  c.translate(250, 420);
  c.rotate(-.1);
  printCells(c, r);
}

function cellWash(seed: number) {
  return cached("wash-" + seed, () => plate(68, 68, c => {
    const rand = brushRandom(1422 + seed);
    c.translate(34, 34);
    c.scale(17, 17);
    bloom(c, -.33, -.46, 1, .91, "#ffe181", .74, 2 + seed);
    bloom(c, .5, .82, 1, .79, "#9a343d", .66, 257 - seed);
    for (let j = 0; j < 40; j++) {
      const [a, h] = polar(rand() * tau, .4 + rand());
      dot(c, a, h, .018 + .07 * rand() ** 3, wash(j % 4 ? "#732b22" : white, .38 * rand()));
    }
    const nucleus = new Path2D();
    nucleus.ellipse(0, 0, .4, .31, rand() - .5, 0, tau);
    line(c, nucleus, wash("#ffcf94", .77), .11);
    fill(c, nucleus, "#7a2b36");
    c.clip(nucleus);
    bloom(c, -.1, -.12, .35, .23, "#ca544c", .94, 8 + seed);
    dot(c, .1, .04, .117, "#551639");
    dot(c, -.15, -.11, .052, "#ffb27a");
  }));
}

function printCells(c: Pen, r: number, foam = false) {
  const art = cached(foam ? "foam" : "tissue", () => plate(320, 640, b => {
    const sites = generation(5);
    b.fillStyle = foam ? "#057b75" : "#5b242b";
    b.fillRect(0, 0, 320, 640);
    b.translate(160, 320);
    b.scale(20, 20);
    sites.forEach(({ at: [x, y], size }, i) => {
      const cell = territory(sites[i], sites);
      for (const u of [x, x > 0 ? x - 16 : x + 16]) for (const v of [y, y > 0 ? y - 32 : y + 32]) {
        if (Math.abs(u) > 10 || Math.abs(v) > 18) continue;
        const rand = brushRandom(17489 * (i + 1));
        b.save();
        b.translate(u, v);
        if (foam) {
          const near = step((size - .57) / .75);
          const source = b.createRadialGradient(-.26, -.34, 0, 0, 0, 1.36 * size);
          source.addColorStop(0, mix("#07786e", "#efff91", near));
          source.addColorStop(.58, mix("#055263", "#66db36", near));
          source.addColorStop(1, mix("#05283d", "#08776e", near));
          b.fillStyle = source;
          b.fill(cell);
          b.clip(cell);
          glow(b, [-.49, -.59], 1.1, ice, .24 + .37 * near);
          // Blue and gold pool at the edge. Tiny heads catch the light
          // on both sides of the shared gold line.
          const rim = b.createLinearGradient(-.4, -.72, .6, .68);
          rim.addColorStop(0, mix("#6bc8b7", "#fffdc2", near));
          rim.addColorStop(.41, "#49dfcd");
          rim.addColorStop(1, "#005671");
          line(b, cell, wash("#003547", .29), .56);
          line(b, cell, wash("#063746", .51), .39);
          b.strokeStyle = rim;
          b.lineWidth = .235;
          b.stroke(cell);
          b.save();
          b.lineCap = "butt";
          b.setLineDash([.018, .067]);
          line(b, cell, wash("#023651", .53), .24);
          b.lineDashOffset = .033;
          line(b, cell, wash(white, .7), .18);
          b.restore();
          line(b, cell, "#056977", .095);
          line(b, cell, "#feca66", .042);
          line(b, cell, "#fffab8", .015);
          glow(b, [-.49 * size, -.76 * size], .57, "#ffffdd", .29 + .55 * near);
        } else {
          fill(b, cell, mix("#ad482e", "#ffb158", .22 + .68 * rand()));
          b.clip(cell);
          b.drawImage(cellWash(i % 11), -2.19 + .38 * rand(), -2.19 + .38 * rand(), 4, 4);
          line(b, cell, wash("#5d1933", .56), .17);
          line(b, cell, "#ffdda1", .092);
        }
        b.restore();
      }
    });
  }));
  c.save();
  c.scale(r / 20, r / 20);
  c.translate(-160, -320);
  const tile = c.createPattern(art, "repeat")!;
  tile.setTransform(new DOMMatrix().scale(320 / art.width));
  c.fillStyle = tile;
  const size = 700 * 20 / r;
  c.fillRect(160 - size, 320 - size, 2 * size, 2 * size);
  c.restore();
}
