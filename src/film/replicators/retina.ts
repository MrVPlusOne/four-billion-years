// Why there is a hole in the eye and none in an octopus's: into the wall of the
// eyeball, along the fibres and out, beside a retina wired the sensible way round.
import { brushRandom, dot, fill, line, type Pen } from "../../sims/illustration";
import { tr } from "../../i18n";
import type { Moments } from "../film";
import { C, H, W, clamp, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { underwater as deepSea } from "./origin-art";
import { REACH, RISE, TURN, backbones, band, type Place } from "./genes-art";
import { atoll, drain, dwellings, glints, ocean, tiny } from "./island-art";
import { DISC, EXIT, FINE, OCTOPUS_EYE, SURFACE, bundle, camera, cameraOutline, drawEyeball, drawOctopus, earlierEye,
  eyeOutline, missing, rain, rays, retina, seabed, sheets, traffic, type Catch } from "./retina-art";

/** Where the middle of the eyeball sits in the frame. */
const EYE_AT = [480, 262] as const;
const label = { size: 22, weight: 600 };
/** Where the eye steps aside to, how large it is there, and the three empty places left beside it. */
const ASIDE = { x: 700, y: 262, size: .8 }, PLACES = [122, 274, 426], PLACE = 64;
/** The same eye once those three have made it. */
const MADE = { x: 462, y: 258, size: 1.18 };

export function paint(c: Pen, t: number, m: Moments) {
  const wiring = m("wiring"), why = m("why");
  const animal = m("octopus", "看看章鱼", "Take the octopus");
  if (t < animal + 1.2) cables(c, t, m, animal);
  if (t >= animal && t < wiring) {
    faded(c, ease(t, animal, 1), () => question(c, t, m, animal));
  }
  if (t >= why) design(c, t, m);
  // The two retinas part like a curtain in front of the camera.
  if (t >= wiring && t < why + 1.1) sideBySide(c, t, m);
}

/** A name with a thin line to the thing it names. */
function name(c: Pen, text: string, x: number, y: number, to: [number, number], alpha: number) {
  faded(c, alpha, () => {
    const w = say(c, text, x, y, { ...label, align: "left" });
    const over = to[0] > x && to[0] < x + w;
    const from = over ? to[0] : to[0] < x ? x - 7 : x + w + 7;
    line(c, `M${from} ${over ? y + Math.sign(to[1] - y) * 14 : y}L${to[0]} ${to[1]}`, C.ink, 1.5);
  });
}

/** A name on a slip of paper, for places too busy to print on. Centred on (x, y). */
function slip(c: Pen, text: string, x: number, y: number, to: [number, number] | null, alpha: number) {
  faded(c, alpha, () => {
    if (to) {
      line(c, `M${x} ${y}L${to[0]} ${to[1]}`, C.paper, 5);
      line(c, `M${x} ${y}L${to[0]} ${to[1]}`, C.ink, 1.8);
    }
    // Set once unseen, to learn how wide the slip must be.
    const w = say(c, text, x, y, { ...label, alpha: 0 }) + 20, paper = new Path2D();
    paper.roundRect(x - w / 2, y - 17, w, 34, 7);
    fill(c, paper, C.paper);
    line(c, paper, mix(C.ink, C.paper, .45), 1.2);
    say(c, text, x, y, { ...label, halo: false });
  });
}

// ---------- into the wall, along the fibre, out ----------

function cables(c: Pen, t: number, m: Moments, leave: number) {
  const start = m("cables");
  const catchLight = m("cables", "感光细胞收到光", "your light sensors");
  const tell = m("cables", "要把信号送进大脑", "they have to tell");
  const fibres = m("cables", "送信的神经纤维", "The nerve fibers");
  const through_ = m("cables", "穿过视网膜出去", "leave through");
  const exit = m("cables", "出口这里", "The exit");
  const noRoom = m("cables", "就没地方放", "so there's no room");

  // The view: the retina's (x, y) at the middle of the frame, how large, how far turned.
  const landed = Math.max(catchLight + .3, start + 2.4);
  const k = .5 - .5 * Math.cos(Math.PI * clamp((t - start - .35) / (landed - start - .35)));
  const zoom = through(t, [tell + .4, 1.6], [fibres + 1, 1], [exit - .2, 1], [exit + 1.8, 1.7], [leave - 1.4, 1.7], [leave + 1.2, 1.3]);
  const x = through(t, [tell + .4, -225], [fibres + 1, 0]), y = through(t, [tell + .4, 256], [fibres + 1, 270], [exit - .2, 270], [exit + 1.8, 252]);
  const size = Math.exp(lerp(Math.log(1 / FINE), Math.log(zoom), k));
  const spot = (u: number, v: number): [number, number] => [W / 2 + (u - x) * zoom, H / 2 + (v - y) * zoom];
  const [hx, hy] = spot(0, SURFACE);
  const turn = (1 - k) * (EXIT - Math.PI / 2);

  c.drawImage(ground(), 0, 0, W, H);
  c.save();
  c.translate(lerp(EYE_AT[0] + DISC[0], hx, k), lerp(EYE_AT[1] + DISC[1], hy, k));
  c.rotate(turn);
  c.scale(size, size);
  const near = size * FINE;
  faded(c, 1 - clamp((near - 4) / 6), () => {
    c.save();
    c.rotate(Math.PI / 2 - EXIT);
    c.scale(FINE, FINE);
    c.translate(-DISC[0], -DISC[1]);
    drawEyeball(c);
    rays(c, t, 1 - k * 1.6, [176, -22]);
    traffic(c, t, 1 - k * 2);
    c.restore();
  });
  const first = 9, hit = catchLight + 1.15;
  const more = rain(sheets.human, fibres + .1, leave + 3, 9, 440, 61);
  const light: Catch[] = [{ i: first, at: hit, v: 235 }, ...more];
  faded(c, clamp((near - 3) / 5), () => {
    c.translate(0, -SURFACE);
    retina(c, sheets.human, t, { light, speed: 370, wires: during(t, fibres, exit + 1, .6) });
    missing(c, during(t, noRoom + .1, leave - .6, .5));
  });
  c.restore();

  if (k < 1) return;
  const at = (u: number, v: number) => spot(u, v);
  const gone = 1 - ease(t, leave - .2, .5);
  const [rx, ry] = at(sheets.human.xs[first], 352);
  const named = Math.max(tell + .6, fibres);
  // The way the first light came stays drawn, from its name in the clear down to the cell that caught it.
  faded(c, during(t, landed, named, .3), () => {
    line(c, `M${rx} 0V${at(0, sheets.human.caught - Math.max(0, hit - t) * 235)[1]}`, wash(C.energy, .8), 3);
    say(c, tr("光", "light"), rx - 18, 44, { ...label, size: 24, align: "right" });
  });
  slip(c, tr("感光细胞", "light sensor"), rx + 112, ry + 2, [rx + 12, ry + 2], during(t, catchLight + .7, named));
  name(c, tr("神经纤维", "nerve fibers"), 120, 88, [150, spot(-330, 160)[1]], during(t, fibres + .5, exit + .1));
  slip(c, tr("通往大脑 ↓", "to the brain ↓"), W / 2 + 142, 455, null, during(t, through_, exit + .2));
  // A bracket across the place where no receptor stands.
  const mark = ease(t, exit + 1.3, .5) * gone;
  faded(c, mark, () => {
    const [l, top] = at(-56, SURFACE - 8), [right] = at(56, 0);
    line(c, `M${l} ${top}V${top - 12}H${right}V${top}`, C.selfish, 3);
    say(c, tr("盲点", "blind spot"), W / 2, top - 40, { size: 46, weight: 700, serif: true });
  });
}

// ---------- a guess ----------

function underwater(c: Pen, t: number, x: number, y: number, zoom: number, m: Moments) {
  const look = m("octopus", "它的眼睛", "Its eye works"), blink = m("octopus") + .72 * (m.end("octopus") - m("octopus"));
  c.drawImage(ground("water"), 0, 0, W, H);
  c.save();
  c.translate(x, y);
  c.scale(zoom, zoom);
  c.translate(-OCTOPUS_EYE[0], -OCTOPUS_EYE[1]);
  seabed(c, t);
  drawOctopus(c, t, during(t, blink, blink + .42, .18) + during(t, m.end("octopus") + 1.4, m.end("octopus") + 1.8, .18), through(t, [look, .1], [look + .9, 1], [look + 2.4, .35]));
  c.restore();
}

function question(c: Pen, t: number, m: Moments, animal: number) {
  const look = m("octopus", "它的眼睛", "Its eye works");
  const near = ease(t, look - .2, 2.4), rise = 26 * (1 - ease(t, animal, 1.4));
  underwater(c, t, lerp(486, 480, near), lerp(236, 250, near) + rise, lerp(1, 1.42, near), m);
  shore(c, ease(t, m("octopus", "你猜", "So here") - .7, .7));
}

/** The water runs out into bare paper on the right, where the choices will stand. */
function shore(c: Pen, alpha: number) {
  faded(c, alpha, () => {
    const dry = c.createLinearGradient(740, 0, 930, 0);
    dry.addColorStop(0, wash(C.paper, 0));
    dry.addColorStop(1, C.paper);
    c.fillStyle = dry;
    c.fillRect(740, 0, 220, H);
  });
}

// ---------- side by side ----------

function sideBySide(c: Pen, t: number, m: Moments) {
  const start = m("wiring"), done = m("why");
  const ours = m("wiring", "人的眼睛", "In your eye");
  const pass = m("wiring", "光要先穿过", "light has to pass");
  const reach = m("wiring", "才碰得到", "before it reaches");
  const front = m("wiring", "线铺在了前面", "The wires sit");
  const hole = m("wiring", "只好打个洞", "so they need a hole");
  const theirs = m("wiring", "章鱼的感光", "In an octopus");
  const face = m("wiring", "迎着光", "the sensors face");
  const behind = m("wiring", "线全在背后", "the wires are all behind");
  const free = m("wiring", "用不着打洞", "No hole needed");
  const part = ease(t, done, 1);

  // Our own retina pushes the octopus over to the right, so that no half of the frame is ever empty. Then we go in through its eye.
  const push = Math.max(start + .45, ours - .75), aside = ease(t, push, 1.2), split = 480 * aside;
  const into = clamp((t - theirs + .15) / 1.1) ** 2;
  const ex = lerp(480, 722, aside), ey = lerp(250, 262, aside);
  c.save();
  c.translate(500 * part, 0);
  if (into < 1) underwater(c, t, ex, ey, lerp(1.42, 1.05, aside) * (1 + 1.6 * into), m);
  shore(c, 1 - ease(t, start, .9));
  c.restore();

  // A row of light comes down over both at once, slowly enough to watch what it meets.
  const row = (sheet: typeof sheets.human, at: number, v: number): Catch[] => sheet.xs.flatMap((x, i) =>
    Math.abs(x) < 250 ? [{ i, at: at + .16 * Math.sin(i * 5.1), v }] : [])
    .concat(sheet.kind === "human" ? [-33, -11, 11, 33].map(x => ({ i: -1, at: at - 171 / v + .1 * Math.sin(x), v, x })) : []);
  const slow = (sheets.human.caught - 118) / Math.max(1.4, reach + .35 - pass);
  const last = Math.min(done - 1, free + 1.4);
  const pane = (left: number, sheet: typeof sheets.human, light: Catch[], wires: number) => {
    c.save();
    c.beginPath();
    c.rect(left, 0, 480, H);
    c.clip();
    c.drawImage(ground(), 0, 0, W, H);
    c.translate(left + 240, 0);
    retina(c, sheet, t, { light, speed: 340, wires });
    c.restore();
  };
  if (into > 0) {
    c.save();
    c.translate(500 * part, 0);
    c.beginPath();
    c.rect(480, 0, 480, H);
    c.clip();
    c.beginPath();
    c.ellipse(ex, ey, 24 + 520 * into, 20 + 440 * into, 0, 0, 7);
    if (into < 1) {
      c.strokeStyle = C.ink;
      c.lineWidth = 7;
      c.stroke();
    }
    c.clip();
    const v = 260;
    pane(480, sheets.octopus, [...row(sheets.octopus, face + .25, v), ...rain(sheets.octopus, face + 1.6, last - .6, 7, 235, 29), ...row(sheets.octopus, last, 300)], during(t, behind, free + 1.2, .5));
    c.restore();
  }
  if (split > 0) {
    c.save();
    c.translate(split - 480 - 500 * part, 0);
    pane(0, sheets.human, [...row(sheets.human, reach + .35, slow), ...rain(sheets.human, hole + .5, last - .6, 6, 235, 83), ...row(sheets.human, last, 300)],
      Math.max(during(t, pass, reach + .3, .5), during(t, front, hole + .8, .4)));
    line(c, "M480 0V540", C.paper, 7);
    line(c, "M480 0V540", mix(C.ink, C.paper, .35), 1.4);
    ring(c, 240, 330, 74, 118, ease(t, hole + .2, .7));
    say(c, tr("人", "Human"), 240, 48, { size: 26, weight: 650, serif: true });
    c.restore();
  }
  const right = ease(t, push + .8, .5) * (1 - ease(t, done, .3));
  say(c, tr("章鱼", "Octopus"), 720, 48, { size: 26, weight: 650, serif: true, alpha: right });
  const stay = 1 - ease(t, done - .1, .4);
  // Below the cells or above them, so that every one that lights up can be seen.
  name(c, tr("电线", "wiring"), 50, 92, [72, 166], ease(t, pass + .2, .4) * stay);
  say(c, tr("这些线几乎透明", "nearly clear"), tr("zh", "en") === "zh" ? 118 : 138, 92, { size: 24, weight: 600, align: "left", alpha: during(t, pass + 1, theirs + .3) * stay });
  slip(c, tr("感光细胞", "sensors"), 108, 440, [108, 394], ease(t, reach, .4) * stay);
  name(c, tr("感光细胞", "sensors"), 822, 92, [866, 164], ease(t, face - .2, .4) * stay);
  slip(c, tr("电线", "wiring"), 873, 424, [835, 424], ease(t, behind, .4) * stay);
}

// ---------- a camera wired like us, and back in time ----------

function design(c: Pen, t: number, m: Moments) {
  const start = m("why");
  const lay = m("why", "你会把电线铺", "would you run");
  const punch = m("why", "再把底片凿", "and then punch");
  const ours = m("why", "我们的眼睛", "That's how our");
  const fix = m("why", "怎么连一个洞", "why couldn't it");
  const settle = m("why", "要弄明白这件事", "To understand that"), three = m("why", "三样东西", "three things");
  const built = m("why", "造出了眼睛", "built the eye"), kept = m("why", "留下了这个洞", "and left the hole");
  // What is ahead is shut away first, down into the hole it came out of. Then the eye runs backwards.
  const shut = m("why", "我们从头说起", "So let's start"), back = shut + .35;
  const arrive = ease(t, start, 1.6), turn = ease(t, ours + .1, 1.3), past = ease(t, back, 2.2);

  c.drawImage(ground(), 0, 0, W, H);
  // Down into the sea where it all began, full of light and drifting specks.
  faded(c, ease(t, back, 2.2), () => {
    c.drawImage(ground("deep"), 0, 0, W, H);
    faded(c, .85, () => deepSea(c, t, -430));
    specks(c, t);
  });
  c.save();
  // Close on the hole for the question it raises, then aside with it, then far away.
  const near = ease(t, fix - .5, 1.7) * (1 - past), early = ease(t, back + 1, m.end("why") - back - 1.2);
  const aside = ease(t, Math.max(settle + .2, three - 2.8), 2.6) * (1 - past);
  const close = lerp(.94, 1, arrive) * lerp(1.12, 1.04, turn) * lerp(1, 2.3, near) * lerp(1, .68, past) * lerp(1, .85, early);
  const grown = ease(t, built - .1, .9), rest = { x: lerp(ASIDE.x, MADE.x, grown), y: lerp(ASIDE.y, MADE.y, grown), size: lerp(ASIDE.size, MADE.size, grown) };
  const size = close * (rest.size / close) ** aside;
  const hole = (i: 0 | 1) => lerp(lerp(EYE_AT[i] + DISC[i] * size, [500, 250][i], near), [rest.x, rest.y][i] + DISC[i] * rest.size, aside);
  const hx = hole(0), hy = hole(1);
  c.translate(hx - DISC[0] * size, hy - DISC[1] * size);
  c.scale(size, size);
  faded(c, 1 - clamp(turn * 2.2), () => {
    camera(c, ease(t, lay, 1.5), clamp((t - punch - .15) / 1.1), ease(t, punch + .4, .9), () => rays(c, t, ease(t, start + .6, .6), [122, -14], -236));
  });
  if (turn > 0) {
    faded(c, 1 - clamp(turn * 2.2 - 1.2), () => bundle(c, 1));
    // The box rounds itself into an eyeball.
    const outline = new Path2D();
    for (let i = 0; i <= 240; i++) {
      const a = i * Math.PI / 120, r = lerp(cameraOutline(a), eyeOutline(a), turn);
      outline.lineTo(r * Math.cos(a), r * Math.sin(a));
    }
    outline.closePath();
    if (turn < 1) line(c, outline, C.ink, 3);
    const old = ease(t, back + .2, .9);
    faded(c, clamp(turn * 2.2 - .9) * (1 - old), () => {
      drawEyeball(c);
      rays(c, t, 1 - aside * 1.6, [176, -22]);
      traffic(c, t, 1);
    });
    faded(c, old * (1 - ease(t, m.end("why") - .4, .7)), () => earlierEye(c, early));
  }
  c.restore();
  const seenCamera = 1 - ease(t, ours - .2, .4);
  const eyeNames = ease(t, ours + 1, .5) * (1 - ease(t, fix - .7, .4));
  name(c, tr("底片", "film"), 468, 166, [546, 166], during(t, lay - .2, ours, .4) * seenCamera);
  name(c, tr("电线", "cables"), 452, 356, [553, 340], ease(t, lay + .7, .4) * seenCamera);
  name(c, tr("感光细胞", "light sensors"), 720, 110, [636, 142], eyeNames);
  name(c, tr("神经纤维", "nerve fibers"), 760, 244, [690, 296], eyeNames);
  const round = lerp(lerp(32, 62, near), lerp(34, 50, grown), aside), again = ease(t, kept, .6);
  faded(c, again ? 1 : 1 - ease(t, built - .1, .3), () => ring(c, hx + 8, hy + 2, round, round, (again || ease(t, fix + .4, .6)) * (1 - ease(t, back - .1, .3))));
  // What the answer needs, still to be found. The three of them go into the eye, and it grows.
  const into = ease(t, built - .1, .7);
  faded(c, 1 - clamp(into * 1.5 - .5), () => PLACES.forEach((x, i) =>
    empty(c, lerp(x, rest.x, into), lerp(ASIDE.y, rest.y, into), PLACE * (1 - .5 * into), ease(t, three + .17 * i, .45), t)));
  ahead(c, t, m, shut, [hx, hy]);
}

/** Specks adrift in the sea, the near ones larger, brighter and quicker. */
function specks(c: Pen, t: number) {
  const rand = brushRandom(311);
  for (let i = 0; i < 110; i++) {
    const near = rand() ** 2.2, x0 = rand(), y0 = rand(), phase = 7 * rand(), wrap = (v: number) => (v % 1 + 1) % 1;
    const x = wrap(x0 + t * (.004 + .012 * near)) * (W + 40) - 20, y = wrap(y0 - t * (.006 + .018 * near)) * (H + 40) - 20;
    dot(c, x + 6 * Math.sin(t * .6 + phase), y + 4 * Math.cos(t * .5 + phase), 1 + 3.6 * near, wash("#eaf3e8", .28 + .5 * near));
  }
}

/** A place kept for something not yet known: a dashed circle of radius `r`, `k` of the way round. */
function empty(c: Pen, x: number, y: number, r: number, k: number, t: number) {
  if (k <= 0) return;
  const whole = new Path2D(), dash = 2 * Math.PI * r / 22;
  whole.arc(x, y, r, 0, 7);
  faded(c, k, () => fill(c, whole, wash(C.card, .5)));
  const edge = new Path2D(), turn = t * .06 - Math.PI / 2;
  // A sweep a hair short of the whole way round can come out as nothing at all.
  edge.arc(x, y, r, turn, turn + (k < 1 ? 2 * Math.PI * k : 7));
  c.save();
  c.setLineDash([dash * .6, dash * .4]);
  line(c, edge, C.ink, 3.4);
  c.restore();
}

// ---------- what else those three have done ----------

/** Two glimpses of later in the film. Each opens out of the last like an iris, the first out of the hole, and the hole takes them back. */
function ahead(c: Pen, t: number, m: Moments, shut: number, hole: [number, number]) {
  const also = m("why", "也是它们", "They also took"), island = m("why", "让一座小岛", "took color away"), dna = m("why", "还在你的", "filled your DNA");
  const greys = m("why", "看不见颜色", "away from people"), crowds = m("why", "塞满了", "with uninvited guests");
  const open = (at: number) => ease(t, at - .15, .6), away = ease(t, shut - .1, .6);
  if (away >= 1) return;
  if (open(dna) < 1) iris(c, ...hole, open(also), () => colourless(c, t, also, island, greys + .1));
  iris(c, lerp(W / 2, hole[0], away), lerp(H / 2, hole[1], away), open(dna) * (1 - away), () => guests(c, t, dna, crowds, shut - .35));
}

/** The name of each glimpse, below the sentence that the English film writes along the top. */
const glimpse = { size: 46, weight: 700 } as const;

/** A round opening, `k` of the way to filling the frame. */
function iris(c: Pen, x: number, y: number, k: number, inside: () => void) {
  if (k <= 0) return;
  const edge = new Path2D();
  edge.arc(x, y, 4 + 1000 * k * k, 0, 7);
  c.save();
  if (k < 1) {
    line(c, edge, C.ink, 7);
    c.clip(edge);
  }
  inside();
  c.restore();
}

const ISLANDERS = 44;
let homes: ReturnType<typeof dwellings> | undefined;
/** An inhabited atoll, named at second `named`, whose colour drains away from second `greys`. */
function colourless(c: Pen, t: number, from: number, named: number, greys: number) {
  homes ??= dwellings(ISLANDERS, 24);
  const people = new Path2D();
  homes.forEach((h, i) => tiny(people, h.x, h.y, 20 + 6 * (i % 5) / 4));
  c.drawImage(ocean(), 0, 0, W, H);
  glints(c, t, 0, H, .8);
  c.save();
  c.translate(W / 2, H / 2);
  c.scale(1.06 + .025 * (t - from), 1.06 + .025 * (t - from));
  c.translate(-490, -272);
  c.drawImage(atoll(false), 0, 0, W, H);
  line(c, people, wash(C.paper, .9), 3);
  fill(c, people, C.ink);
  c.restore();
  drain(c, W / 2, 380, ease(t, greys, 1));
  say(c, tr("小岛", "island"), W / 2, 236, { ...glimpse, alpha: ease(t, Math.max(named, from + .25), .35) });
}

/** A jumping piece on one row of the ribbon: `b` letters from the row's middle, `turns` of the helix long, `n`th to arrive. */
interface Guest { side: 1 | -1; b: number; turns: number; n: number }
/** Letters in one turn, and how much larger than life the ribbon is drawn. */
const LAP = 10.5, NEAR = 1.75, PITCH_OF_ROWS = 148;
const rows: Guest[][] = [
  [{ side: 1, b: 4, turns: 2, n: 3 }, { side: -1, b: 9, turns: 1, n: 7 }, { side: -1, b: 18, turns: 2, n: 11 }],
  [{ side: -1, b: 5, turns: 2, n: 0 }, { side: 1, b: 7, turns: 1, n: 4 }, { side: 1, b: 16, turns: 2, n: 9 }, { side: -1, b: 13, turns: 1, n: 13 }],
  [{ side: 1, b: 3, turns: 2, n: 1 }, { side: -1, b: 9, turns: 1, n: 5 }, { side: -1, b: 17, turns: 2, n: 8 }, { side: 1, b: 12, turns: 1, n: 12 }],
  [{ side: -1, b: 2, turns: 1, n: 2 }, { side: 1, b: 8, turns: 2, n: 6 }, { side: -1, b: 11, turns: 2, n: 10 }],
];

/** Your DNA, back and forth across the frame. Red pieces fly in from `first` to `last` and push the rest aside. */
function guests(c: Pen, t: number, from: number, first: number, last: number) {
  const bone = mix(C.ink, C.paper, .14), pale = mix(C.ink, C.paper, .5), blue = mix(C.membrane, C.paper, .72);
  const helix = (from: number, to: number, place: Place, turn: (i: number) => number, red: boolean) => {
    const rungs = new Path2D();
    for (let i = Math.ceil(from) + .5; i < to; i++) {
      const [x, y, a] = place(i), off = REACH * Math.cos(turn(i));
      rungs.moveTo(x - Math.sin(a) * off, y + Math.cos(a) * off);
      rungs.lineTo(x + Math.sin(a) * off, y - Math.cos(a) * off);
    }
    backbones(c, from, to, place, turn, red ? mix(C.selfish, C.ink, .5) : pale, red ? mix(C.selfish, C.paper, .15) : C.paper, 3, false);
    band(c, from, to, place, turn, red ? C.selfish : mix(C.membrane, C.paper, .8));
    line(c, rungs, red ? mix(C.selfish, C.ink, .35) : mix(C.ink, C.paper, .45), 1.1);
    backbones(c, from, to, place, turn, red ? mix(C.selfish, C.ink, .5) : bone, red ? mix(C.selfish, C.paper, .15) : blue, 3.8, true);
  };
  const seated = (n: number) => lerp(first + .15, last, n / 13), reach = W / 2 / NEAR / RISE + 12;
  const twist = (i: number) => TURN * i + .5 + .05 * Math.sin(t * 1.1);
  const flying: (() => void)[] = [];
  c.drawImage(ground(), 0, 0, W, H);
  c.save();
  c.translate(W / 2, H / 2);
  c.rotate(-.13);
  c.scale(NEAR, NEAR);
  rows.forEach((row, r) => {
    const bend = (x: number) => (r - 1.5) * PITCH_OF_ROWS / NEAR + 5 * Math.sin(x * .012 + r * 2 + t * .7), lean = (x: number) => .06 * Math.cos(x * .012 + r * 2 + t * .7);
    const at = (i: number): [number, number, number] => [i * RISE, bend(i * RISE), lean(i * RISE)];
    for (const side of [1, -1] as const) {
      let from = 0, shift = 0;
      const run = (to: number) => {
        const [a, b] = side > 0 ? [from, to] : [-to, -from];
        if (from + shift < reach) helix(a, b, i => at(i + side * shift), twist, false);
        from = to;
      };
      for (const g of row.filter(g => g.side === side)) {
        run(g.b);
        const long = g.turns * LAP, land = seated(g.n), gap = long * ease(t, land - .4, .4), fly = 1 - ease(t, land - .75, .75);
        const left = side > 0 ? g.b + shift : -(g.b + shift + gap), turn = (i: number) => twist(side * g.b + i);
        // It comes from beyond the nearest edge, tumbling, and lies down in the gap that opens for it.
        const middle = left + gap / 2, [mx, my] = at(middle), up = r < 2 ? -1 : 1, tilt = side * 1.3 * fly;
        const x = mx + side * 190 * fly, y = my + up * 330 * fly;
        const flight: Place = i => { const d = (i - long / 2) * RISE; return [x + Math.cos(tilt) * d, y + Math.sin(tilt) * d, tilt]; };
        if (fly <= 0) helix(0, long, i => at(left + i), turn, true);
        else if (fly < 1) flying.push(() => {
          for (const front of [false, true]) backbones(c, 0, long, flight, turn, C.paper, C.paper, 7, front);
          helix(0, long, flight, turn, true);
        });
        shift += gap;
      }
      run(from + Math.max(0, reach - from - shift) + 1);
    }
  });
  flying.forEach(draw => draw());
  c.restore();
  say(c, "DNA", W / 2, H / 2, { ...glimpse, alpha: ease(t, from + .25, .35) });
}
