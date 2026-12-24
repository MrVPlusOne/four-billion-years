// Night behind the two singers. The thin arms are painted in the plane of
// the disc, so that the tilt foreshortens them as they go round the centre.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, cached, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { receiver } from "./birds-art";
import { milkyWay } from "./late-sky";
import { bird, dial, note } from "./bird-art";

const { PI, cos, sin } = Math;
export const light = mix(C.energy, C.paper, .57), ice = mix(C.reporterA, C.water, .61);
const blue = mix(C.membrane, C.reporterA, .49), night = mix(C.ink, C.membrane, .22);
const brass = mix(C.energy, C.ink, .42), warm = mix(C.energy, C.proton, .48);
const ink = mix(C.proton, C.ink, .79);

export function sky(c: Pen, age: number, winter: number, trail: number) {
  c.drawImage(cached("dusk", () => plate(960, 540, q => {
    q.drawImage(ground("night"), 0, 0, 960, 540);
    const random = brushRandom(194);
    fill(q, "M0 0H960V540H0Z", wash(night, .53));
    for (let i = 0; i < 113; i++) {
      const x = random() * 960, y = 395 - x * .32 + (random() - .5) * 211;
      bloom(q, x, y, 37 + random() * 119, 17 + random() * 55, [ice, C.machine, blue, C.ink][i % 4], .081, i + 1);
    }
    grain(q, new Path2D("M0 0H960V540H0Z"), .19);
  })), 0, 0, 960, 540);
  c.save();
  c.translate(479, 228);
  c.rotate(.002 * age + winter * .67);
  const random = brushRandom(615);
  for (let i = 0; i < 1270; i++) {
    const a = random() * 2 * PI, r = Math.sqrt(random()) * 600;
    const size = .37 + random() ** 7 * 1.55, color = [light, C.water, ice, C.paper][i % 4];
    const alpha = .14 + random() * .63;
    if (trail && size > .73) {
      const arc = new Path2D();
      arc.arc(0, 0, r, a - trail * (.08 + size * .11), a);
      line(c, arc, wash(color, alpha * trail * .72), size * .95);
    }
    dot(c, cos(a) * r, sin(a) * r, size, wash(color, alpha));
  }
  c.restore();
}

// Same scale as deeptime. The gold pair lies parallel to the major axis.
// Keep the projected distance exact even as the disc slowly turns.
export const radius = 396 * .95;
export function galaxy(c: Pen, age: number) {
  c.save();
  c.rotate(.24); c.translate(-480, -230);
  milkyWay(c, age, .95);
  c.restore();
}

export function star(c: Pen, x: number, y: number, size: number, reply = false) {
  const stamp = cached(reply ? "reply" : "light", () => plate(128, 128, q => {
    q.translate(64, 64);
    bloom(q, 0, 0, 47, 38, reply ? ice : C.energy, .18, 12);
    bloom(q, 0, 0, 25, 26, reply ? blue : warm, .59, 41);
    fill(q, "M0-32Q2-5 6-4L30 0Q6 2 4 6L0 34Q-1 6-5 4L-30 0Q-6-2-4-6Z", reply ? ice : light);
    dot(q, 0, 0, 11, reply ? ice : C.energy);
    dot(q, 0, 0, 8, C.card);
  }));
  c.drawImage(stamp, x - size, y - size, size * 2, size * 2);
}

// A brass and enamel fan hinged on the existing wing's axle. Its blades
// disappear behind the fixed coverts as they fold. Keep the dial uncovered.
function flights(c: Pen, lift: number) {
  const vane = cached("vane", () => plate(147, 32, q => {
    q.translate(139, 16);
    const feather = new Path2D("M0 0Q-56-28-131-3Q-138 0-129 5Q-72 27 0 0Z");
    fill(q, feather, mix(C.reporterA, C.ok, .29));
    q.clip(feather);
    bloom(q, -106, 1, 90, 13, night, .79, 898);
    bloom(q, -48, -9, 44, 8, ice, .63, 324);
    grain(q, feather, .47);
    line(q, feather, C.ink, 2.5);
    line(q, "M-132 0Q-56-7 0 0", light, 1.4);
    for (let i = 0; i < 16; i++) line(q, `M${-119 + 6 * i} -3l-9 -8`, wash(ice, .48), .8);
  }));
  for (let i = 0; i < 4; i++) {
    c.save();
    c.rotate(-.34 + lift * (.51 + .163 * i));
    c.drawImage(vane, -139, -16, 147, 32);
    c.restore();
  }
}

// Ice spreads up from the feet. The same blade makes a fringe on the
// ledge and the six branches of a crystal on the enamel.
function frost(c: Pen, cold: number, thaw: number) {
  const frond = cached("frond", () => plate(90, 128, p => {
    const rand = brushRandom(43);
    p.translate(45, 124);
    const veins = new Path2D("M0 0V-115");
    for (const side of [-1,1]) {
      for (let i = 0; i < 19; i++) {
        const y = -i * 5.67 - 2, dx = side * (9 + 35 * rand()) * (1 + y / 127);
        const tip = y - Math.abs(dx) * .83;
        const barb = new Path2D(`M0 ${y}L${dx} ${tip}L${dx * .53} ${y + 1}Z`);
        fill(p, barb, wash(i % 3 ? ice : C.water, .47));
        veins.moveTo(0, y); veins.lineTo(dx, tip);
        for (let j = 1; j < 5; j++) {
          const h = lerp(y, tip, j / 6);
          veins.moveTo(dx * j / 6, h); veins.lineTo(dx * j / 6, h - rand() * 16);
        }
      }
    }
    line(p, veins, wash(ice, .54), 2.8);
    line(p, veins, C.card, .85);
    fill(p, "M-4-6L-2-94L0-120L2-90L4-5Z", wash(C.water, .81));
  }));
  const glaze = cached("frost", () => plate(328, 240, p => {
    p.translate(166, 122);
    const skin = new Path2D("M-93 111L-161 69L-146 40L-108 36L-82 14L-22-38L13-51L37-83L66-98L97-92L117-52L111-19L126 12L99 59L118 110Z");
    p.save(); p.clip(skin);
    bloom(p, -73, 62, 90, 75, blue, .35, 9);
    bloom(p, 19, 115, 119, 58, C.water, .59, 87);
    bloom(p, 125, -48, 69, 58, blue, .27, 35);
    fill(p, "M-93 111L-161 69L-84 79L-13 46L-44 88L12 109L32 97L73 104L99 59L118 110ZM-108 36L-22-38L-68 12L-77 35ZM37-83L49-73L74-89L97-92L66-98Z", wash(ice, .55));
    line(p, "M-161 69L-84 79L-13 46L-44 88L12 109L32 97L73 104L99 59M-84 80L-93 111L-44 88L-84 80M99 59L118 110L73 104M37-83L49-73L74-89", C.water, 1.3);
    grain(p, skin, .38);
    p.restore(); line(p, skin, wash(ice, .58), .94);
  }));
  for (const side of [1, -1]) faded(c, cold, () => {
    c.translate(side * 51 * thaw, 12 * thaw);
    const faces = new Path2D(`M28 -128L0 -49L22 -14L-2 18L7 63L-13 120H${side * 176}V-128Z`);
    c.clip(faces);
    c.drawImage(glaze, -166, -122, 328, 240);
  });
  const sprays = [
    [-27, 108, -.82, .72], [56, 108, .53, .67], [16, 102, -.34, .44],
    [-110, 74, -.47, .44], [-87, 66, .18, .71], [77, 91, .88, .46],
    [-17, 48, -.36, .58], [104, 8, .37, .32], [-107, 63, -.99, .43],
    [-41, -11, .66, .48], [44, -62, .91, .34],
  ];
  for (const [i, [x,y,a,s]] of sprays.entries()) {
    const k = ease(cold, i * .049, .48);
    if (!k) continue;
    c.save(); c.translate(x + Math.sign(x) * thaw * 47, y + 21 * thaw); c.rotate(a + thaw); c.scale(s * k, s * k);
    c.globalAlpha *= .84;
    c.drawImage(frond, -45, -124, 90, 128);
    if (i > 2) for (let j = 1; j < 6; j++) {
      c.rotate(PI / 3);
      c.drawImage(frond, -24, -62, 48, 64);
    }
    c.restore();
  }
}

// A pale note needs the same dark ground in the dial as in flight.
export function stored(c: Pen, colour: string, size = 1) {
  dot(c, 0, 0, 28, night);
  note(c, -3, 6, 10 * size, colour);
}

/** In bird-art units. Stop both the tail and the gear train in sleep. */
export function singer(c: Pen, t: number, sing: number, saved: number, sleep: number, cold: number, open: number, thaw: number) {
  const active = 1 - sleep;
  faded(c, ease(active * open, 0, .3), () => flights(c, (.71 + .19 * sing) * active * open));
  receiver(c, .17 * sing);
  bird(c, 0, 0, 320, { t, sing, antenna: false });
  faded(c, sleep, () => {
    c.drawImage(cached("cold shell", () => plate(340, 291, p => {
      p.translate(170, 161);
      receiver(p, 0);
      bird(p, 0, 0, 320, { antenna: false });
      p.globalCompositeOperation = "source-atop";
      p.fillStyle = wash(night, .47); p.fillRect(-170, -161, 340, 291);
    })), -170, -161, 340, 291);
    dot(c, 89, -64, 9.4, mix(C.reporterA, night, .57));
    line(c, "M80-65Q89-56 98-65", C.ink, 2.2);
    line(c, "M81-63Q89-55 97-63", ice, .79);
  });
  faded(c, saved, () => {
    c.translate(dial.x, dial.y);
    stored(c, open < 1 ? ice : light, 1 + .11 * sin(t * 2.6) * active);
  });
  if (cold) frost(c, cold, thaw);
}

function casework(c: Pen) {
  c.translate(140, 343);
  const wood = new Path2D("M-117-16L-109-114L-43-322Q-42-328-34-328H34Q42-328 43-322L109-114L117-16Z");
  fill(c, wood, warm);
  c.save(); c.clip(wood);
  bloom(c, 62, -180, 109, 233, ink, .74, 414);
  bloom(c, -36, -67, 172, 117, C.selfish, .41, 37);
  const rand = brushRandom(132);
  for (let i = 0; i < 115; i++) {
    const u = (rand() - .5) * 2;
    line(c, `M${u * 41} -327Q${u * 84} -180 ${u * 116} -112`, wash(i % 3 ? ink : light, .3), rand() * 1.8);
  }
  grain(c, wood, .82); c.restore();
  line(c, wood, ink, 3);
  const scale = new Path2D("M-84-99L-29-312H29L84-99Z");
  fill(c, scale, mix(C.paper, C.energy, .16)); line(c, scale, ink, 3.6);
  fill(c, "M-67-102L-4-311H4L67-102Z", wash(C.energy, .36));
  for (let i = 0; i < 30; i++) {
    const y = -302 + i * 6.1, w = 24 + i * 1.56, h = w * (i % 4 ? .77 : .39);
    line(c, `M${-w} ${y}H${-h}M${w} ${y}H${h}`, ink, i % 4 ? .93 : 2.5);
  }
  line(c, "M-107-103H107M-114-19H114", ink, 5);
  line(c, "M-107-102H107M-114-18H114", light, 1.8);
  const window = new Path2D("M-103-80H103L106-30H-106Z");
  fill(c, window, C.ink); line(c, window, brass, 3);
  line(c, "M-117-12H117M-123-4H123", ink, 8);
  line(c, "M-117-15H117M-123-7H123", light, 2.1);
}

/** One trip each way, at the resolution of a century. */
export function years(roundTrip: number) {
  const value = (100 * Math.floor(roundTrip * 200)).toLocaleString("en-US");
  return tr(value + " 年", value + " years");
}

export function wallClock(c: Pen, t: number, label: number) {
  c.save(); c.translate(349, 265);
  c.drawImage(cached("clock", () => plate(344, 344, q => {
    q.translate(172, 172);
    for (const [r, hue] of [[164, ink], [159, warm], [151, brass], [147, light], [144, ink], [133, C.paper]] as const) dot(q, 0, 0, r, hue);
    bloom(q, -57, -57, 77, 69, C.card, .79, 43);
    grain(q, oval(0, 0, 154), .43);
    for (let i = 0; i < 60; i++) {
      line(q, i % 5 ? "M0-128V-119" : "M0-127V-103", ink, i % 5 ? 1.7 : 6.5);
      q.rotate(PI / 30);
    }
  })), -172, -172, 344, 344);
  for (const i of [1, 12]) {
    c.save(); c.rotate(-.74 + (t * 2.17 + .21) * i / 12);
    line(c, `M0 12V${i === 1 ? -75 : -109}`, ink, i === 1 ? 10 : 6); c.restore();
  }
  dot(c, 0, 0, 13, brass); dot(c, 0, 0, 6, ink);
  say(c, years(1), 0, -193, { size: 44, weight: 690, color: light, halo: false, alpha: label });
  c.restore();
}

export function metronome(c: Pen, k: number, show: number, beat: number) {
  c.save(); c.translate(754, 450);
  c.drawImage(cached("metronome", () => plate(280, 350, casework)), -140, -343, 280, 350);
  c.save(); c.translate(0, -102); c.rotate(-.5 * cos(k * PI));
  line(c, "M0 0V-244", ink, 11);
  line(c, "M0 0V-244", light, 6);
  line(c, "M-2-6V-243", brass, 2);
  const weight = "M-20-189H20L27-157H-27Z";
  fill(c, weight, C.energy); line(c, weight, ink, 3);
  line(c, "M-18-185H18M-24-161H24", light, 2);
  dot(c, 0, -174, 8, brass); dot(c, 0, -174, 5, light);
  dot(c, 0, 0, 14, ink); dot(c, 0, 0, 11, C.energy); dot(c, 0, 0, 6, brass);
  line(c, "M-4 3L4-3", light, 1.6);
  c.restore();
  // The setting is the duration of one beat, even while the arm swings.
  say(c, years(1), 0, -54,
    { size: 30, weight: 680, halo: false, color: light, alpha: show });
  say(c, tr("1 拍", "1 beat"), 0, -377, { size: 47, weight: 710, halo: false, color: C.paper, alpha: beat });
  c.restore();
}
