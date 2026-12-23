// What the dive passes through. The family in the portrait, every face and figure
// different, then skin, a cell, its nucleus and the strands of DNA.
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { mito } from "../../sims/symbiosis-art";
import { C, cached, faded, lerp, mix } from "../kit";

type Hair = "bob" | "long" | "bun" | "crop" | "bald" | "curls" | "scarf" | "cap" | "tails" | "waves";
export interface Person {
  hair: Hair;
  /** Colours of hair, skin and clothes, as names in `inks`. */
  tint: keyof typeof inks;
  skin: keyof typeof inks;
  wear: keyof typeof inks;
  neck?: "round" | "collar" | "vee" | "roll" | "shawl";
  cloth?: "stripes" | "dots" | "buttons";
  glasses?: boolean;
  beard?: "full" | "moustache";
  old?: boolean;
  child?: boolean;
  /** The right arm is held up: `raised` paints it, and this body leaves its place free. */
  waving?: boolean;
  /** Where they look: −1 left to 1 right. */
  look?: number;
}

const inks = {
  black: "#2c2a2b", brown: "#5b4030", chestnut: "#7d5136", grey: "#9b9890", white: "#d8d4ca",
  fair: "#ecc9a8", warm: "#dfb48c", tan: "#cb9a70", deep: "#a87650",
  sage: "#8da088", teal: "#6f9a9c", plum: "#8e6b7f", ochre: "#c09a5e", slate: "#7b8a98", clay: "#b98a72", olive: "#8a8a5c", cream: "#ddcfb3",
};

/** The face is centred on the origin, 72 wide and 97 high. The body runs down to y = 330. */
const BOX = { x: -165, y: -95, w: 330, h: 425 };
const FACE = "M-34-12C-36-42-21-50 0-50C21-50 36-42 34-12C34 14 20 46 0 47C-20 46-34 14-34-12Z";
const CHILD = "M-35-8C-37-42-21-50 0-50C21-50 37-42 35-8C36 18 21 41 0 42C-21 41-36 18-35-8Z";
const BODY = "M-17 56C-30 70-60 72-80 88C-94 102-99 160-101 332L101 332C99 160 94 102 80 88C60 72 30 70 17 56C8 72-8 72-17 56Z";
/** The same body without the arm on the right, which is up. */
const ONE_ARM = "M-17 56C-30 70-60 72-80 88C-94 102-99 160-101 332L74 332C72 260 70 190 71 134C73 112 78 100 80 88C60 72 30 70 17 56C8 72-8 72-17 56Z";
const SMALL = "M-15 52C-26 64-44 68-58 80C-70 94-76 150-79 332L79 332C76 150 70 94 58 80C44 68 26 64 15 52C8 64-8 64-15 52Z";
const TOP = "M-36-6C-40-42-22-56 0-56C22-56 40-42 36-6C30-25 18-37 0-37C-18-37-30-25-36-6Z";
const BACK: Partial<Record<Hair, string>> = {
  bob: "M-45 30C-54-20-45-63 0-63C45-63 54-20 45 30C38 40 27 38 25 28L-25 28C-27 38-38 40-45 30Z",
  long: "M-48 104C-55 10-52-63 0-63C52-63 55 10 48 104C30 114-30 114-48 104Z",
  bun: "M-21-64A21 19 0 1 0 21-64A21 19 0 1 0-21-64Z",
  waves: "M-46 62C-60 48-46 36-52 20C-60 4-50-8-50-22C-48-54-26-64 0-64C26-64 48-54 50-22C50-8 60 4 52 20C46 36 60 48 46 62C34 72 26 60 24 50L-24 50C-26 60-34 72-46 62Z",
  tails: "M-36-14C-64-24-72 10-64 40C-60 52-50 50-46 38C-42 20-34 8-34-6ZM36-14C64-24 72 10 64 40C60 52 50 50 46 38C42 20 34 8 34-6Z",
};
const FRONT: Record<Hair, string> = {
  bob: "M-37-4C-40-44-22-57 0-57C24-57 40-42 37-4C31-14 28-24 20-30C4-20-18-18-29-22C-33-16-35-10-37-4Z",
  long: "M0-57C-29-57-41-30-37 12C-33-14-21-32-3-43C19-34 33-14 37 12C41-30 29-57 0-57Z",
  bun: TOP,
  crop: "M-37-6C-44-40-31-63-3-61C31-64 44-40 37-6C34-18 31-27 24-32C10-28-9-36-21-30C-31-27-34-16-37-6Z",
  bald: "M-35-16C-47-12-46 16-35 20C-36 6-36-4-32-15ZM35-16C47-12 46 16 35 20C36 6 36-4 32-15Z",
  curls: "",
  scarf: "M-44 30C-54-32-34-62 0-62C34-62 54-32 44 30C34 54 12 62 0 61C-12 62-34 54-44 30ZM-28 4C-27 30-12 44 0 44C12 44 27 30 28 4C28-26 16-40 0-40C-16-40-28-26-28 4Z",
  cap: "M-43-20C-46-50-22-66 6-64C34-62 46-46 45-24L58-14C34-24-18-27-43-20Z",
  tails: "M0-57C-28-57-41-34-36-2C-30-18-18-32 0-41C18-32 30-18 36-2C41-34 28-57 0-57Z",
  waves: "M-37 0C-44-40-26-59 4-58C30-57 42-36 37 0C33-12 32-22 25-29C12-22-4-26-10-37C-16-24-30-18-37 0Z",
};

/** One watercolour shape: a pale wash, pooled pigment on the shaded side, grain and an ink edge. */
function washed(c: Pen, d: string | Path2D, ink: string, seed: number, [x, y, w, h]: number[], rule: CanvasFillRule = "nonzero") {
  const path = typeof d === "string" ? new Path2D(d) : d;
  line(c, path, mix(ink, C.ink, .62), 3);
  c.save();
  c.clip(path, rule);
  c.fillStyle = mix(ink, C.paper, .3);
  c.fillRect(x - w, y - h, 2 * w, 2 * h);
  bloom(c, x - w * .32, y + h * .3, w * .48, h * .6, ink, .75, seed);
  bloom(c, x - w * .5, y + h * .62, w * .42, h * .42, mix(ink, C.ink, .4), .3, seed + 4);
  bloom(c, x + w * .32, y - h * .28, w * .34, h * .42, C.paper, .34, seed + 9);
  grain(c, path, .38);
  c.restore();
}

function curls(seed: number, r: number) {
  const p = new Path2D(), rand = brushRandom(seed);
  for (let i = 0; i <= 15; i++) {
    const a = Math.PI * (.93 + 1.14 * i / 15), k = 13 + 5 * rand();
    const x = Math.cos(a) * 42 * r, y = -10 + Math.sin(a) * 48 * r;
    p.moveTo(x + k, y);
    p.arc(x, y, k, 0, 7);
  }
  return p;
}

function person(c: Pen, p: Person, seed: number) {
  const skin = inks[p.skin], hair = inks[p.tint], wear = inks[p.wear], edge = mix(skin, C.ink, .66);
  const rand = brushRandom(seed * 31 + 7);
  const head = [0, -4, 60, 66], all = [0, 190, 110, 150];
  if (p.hair === "curls") washed(c, curls(seed + 3, 1.08), hair, seed, head);
  if (BACK[p.hair]) washed(c, BACK[p.hair]!, hair, seed + 1, [0, 10, 70, 90]);
  washed(c, "M-14 28L-17 60C-30 72 30 72 17 60L14 28Z", mix(skin, C.ink, .08), seed + 2, [0, 48, 30, 34]);
  const body = new Path2D(p.child ? SMALL : p.waving ? ONE_ARM : BODY);
  washed(c, body, wear, seed + 5, all);
  c.save();
  c.clip(body);
  const cut = mix(wear, C.ink, .5);
  if (p.cloth === "stripes") for (let y = 96; y < 332; y += 23) line(c, `M-110 ${y}Q0 ${y + 13} 110 ${y}`, mix(wear, C.paper, .72), 7);
  if (p.cloth === "dots") for (let i = 0; i < 90; i++) {
    c.fillStyle = mix(wear, C.paper, .75);
    c.beginPath();
    c.arc(-100 + (i % 10) * 22 + (Math.floor(i / 10) % 2) * 11, 92 + Math.floor(i / 10) * 24, 3, 0, 7);
    c.fill();
  }
  // The arms, and a few folds under them.
  const arm = p.child ? 52 : 70;
  for (const s of p.waving ? [-1] : [-1, 1]) {
    line(c, `M${s * arm} 142Q${s * (arm - 5)} 220 ${s * (arm - 1)} 332`, cut, 1.4);
    for (let i = 0; i < 5; i++) line(c, `M${s * (arm - 4)} ${152 + i * 7}q${-s * (7 + 9 * rand())} 3 ${-s * (12 + 9 * rand())} 12`, cut, .65);
  }
  if (p.cloth === "buttons") {
    line(c, "M0 72V332", cut, 1.3);
    for (let y = 98; y < 330; y += 34) { c.beginPath(); c.arc(7, y, 2.6, 0, 7); c.fillStyle = C.paper; c.fill(); line(c, `M4.4 ${y}a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0`, cut, 1); }
  }
  c.restore();
  if (p.neck === "vee") { fill(c, "M-17 57L0 102L17 57C8 71-8 71-17 57Z", mix(skin, C.paper, .12)); line(c, "M-18 57L0 103L18 57", mix(wear, C.ink, .6), 2.4); }
  if (p.neck === "collar") for (const s of [-1, 1]) washed(c, `M${s * 17} 54L${s * 34} 78L${s * 15} 96L0 72Z`, mix(wear, C.paper, .5), seed + 6, [0, 75, 40, 26]);
  if (p.neck === "roll") washed(c, "M-20 40C-22 52-23 62-22 72C-10 80 10 80 22 72C23 62 22 52 20 40C10 50-10 50-20 40Z", wear, seed + 7, [0, 60, 28, 22]);
  if (p.neck === "shawl") washed(c, "M-16 54C-50 70-92 82-100 130C-70 128-26 140 2 186C28 140 70 128 100 130C92 82 50 70 16 54C14 84 6 104 0 116C-6 104-14 84-16 54Z", mix(wear, C.paper, .35), seed + 8, [0, 110, 104, 70]);

  if (p.hair !== "scarf" && !["long", "bob", "waves"].includes(p.hair)) for (const s of [-1, 1]) washed(c, `M${s * 33}-8C${s * 45}-14 ${s * 45} 14 ${s * 32} 14Z`, skin, seed + 3, [s * 37, 2, 10, 15]);
  washed(c, p.child ? CHILD : FACE, skin, seed + 10, [0, 0, 38, 54]);
  face(c, p, edge, hair);
  const front = p.hair === "curls" ? curls(seed + 8, .84) : new Path2D(FRONT[p.hair]);
  if (p.hair === "cap") for (const s of [-1, 1]) fill(c, `M${s * 35}-22L${s * 37} 4L${s * 31}-8Z`, hair);
  washed(c, front, p.hair === "scarf" || p.hair === "cap" ? mix(wear, C.ink, .16) : hair, seed + 12, p.hair === "scarf" ? [0, 0, 56, 66] : [0, -28, 66, 56], p.hair === "scarf" ? "evenodd" : "nonzero");
  // A few strands that follow the head.
  if (p.hair !== "curls" && p.hair !== "scarf" && p.hair !== "bald") {
    c.save();
    c.clip(front);
    for (let i = -4; i <= 4; i++) line(c, `M${i * 3}-60Q${i * 9}-44 ${i * 10 + 2}-14`, mix(hair, i % 2 ? C.paper : C.ink, i % 2 ? .2 : .45), .8);
    c.restore();
  }
}

function face(c: Pen, p: Person, edge: string, hair: string) {
  const dx = 4 * (p.look ?? 0), eye = p.child ? 5 : 0, gap = p.child ? 15 : 14;
  for (const s of [-1, 1]) {
    bloom(c, dx + s * 21, 15 + eye / 2, 9, 6.5, "#c9675a", p.child ? .3 : .2, 5 + s);
    c.fillStyle = C.ink;
    c.beginPath();
    c.ellipse(dx + s * gap, eye - 1, 2.9, p.old ? 2.8 : 3.8, 0, 0, 7);
    c.fill();
    line(c, `M${dx + s * (gap - 7)} ${eye - 5}q${s * 7}-4.5 ${s * 13} 1`, edge, 1.5);
    line(c, `M${dx + s * (gap - 7)} ${eye - 14}q${s * 7}-4 ${s * 14} .6`, mix(hair, C.ink, .3), p.child ? 1.8 : 2.8);
    if (p.old) {
      line(c, `M${dx + s * (gap + 9)} ${eye - 2}l${s * 5}-3M${dx + s * (gap + 9)} ${eye + 1}l${s * 5} 2`, edge, .8);
      line(c, `M${dx + s * 9} 15q${s * 7} 4 ${s * 7} 12`, edge, .9);
      line(c, `M${dx + s * (gap - 5)} ${eye + 5}q${s * 5} 3 ${s * 10} 0`, edge, .7);
    }
    if (p.glasses) line(c, `M${dx + s * gap - 11} ${eye}a11 10 0 1 0 22 0a11 10 0 1 0-22 0M${dx + s * 3} ${eye - 2}L0 ${eye - 4}M${dx + s * (gap + 11)} ${eye - 1}L${s * 34}-4`, C.inkSoft, 1.6);
  }
  line(c, p.child ? `M${dx - 3} 14q3 3 6 0` : `M${dx + 2} 2q5 11 2 13q-4 3-8 .6`, edge, 1.4);
  if (p.beard === "full") washed(c, "M-33 4C-34 34-22 60 0 62C22 60 34 34 33 4C27 18 20 19 12 18C4 14-4 14-12 18C-20 19-27 18-33 4Z", hair, 77, [0, 32, 36, 32]);
  if (p.beard === "moustache") washed(c, "M0 18C-8 15-17 20-20 27C-12 28-4 27 0 24C4 27 12 28 20 27C17 20 8 15 0 18Z", hair, 78, [0, 22, 22, 7]);
  const y = p.child ? 25 : p.beard ? 30 : 27;
  line(c, `M${dx - 9} ${y}Q${dx} ${y + 7} ${dx + 9} ${y}`, mix("#8d3f38", C.ink, p.beard ? .1 : .25), 2);
}

/** An open palm turned to the viewer, fingers up, about 74 wide and 100 high around the origin. */
function palm(c: Pen, skin: string) {
  const fingers = "M-15-14L-23-47M-5-18L-8-59M6-18L7-58M16-13L21-46M15 14L36-9";
  const heel = "M-21-14C-24 6-20 26-13 32C-4 37 8 37 14 31C20 25 24 10 22-12C12-24-10-24-21-14Z";
  const rim = mix(skin, C.ink, .62);
  line(c, "M-8 24L-9 52M8 24L10 52", rim, 11);
  line(c, "M-8 24L-9 52M8 24L10 52M0 24V52", skin, 13);
  line(c, fingers, rim, 14);
  line(c, heel, rim, 3);
  line(c, fingers, mix(skin, C.paper, .2), 11.4);
  washed(c, heel, skin, 5, [0, 6, 26, 34]);
  line(c, fingers, mix(skin, C.paper, .2), 11.2);
  bloom(c, 11, 14, 9, 15, mix(skin, "#c9675a", .3), .5, 8);
  bloom(c, -13, 12, 7, 17, skin, .7, 9);
  line(c, "M19-6C8-10-6-8-17 2M20-1C8-2 2 8-12 14M14-8C4-2 0 14 4 30", mix(skin, C.ink, .45), 1);
  line(c, "M-19-32l8-2M-21-42l7-2M-12-34l9 0M-12-46l8 0M2-34l9 0M2-46l9 0M14-30l8 2M15-39l8 2M25-3l6 6", mix(skin, C.ink, .4), .7);
}

const SKIN = inks.warm;
/** The viewer. Everyone else is their family. */
export const YOU: Person = { hair: "bob", tint: "black", skin: "warm", wear: "teal", neck: "round", look: 0 };
export const CHILDREN: Person[] = [
  { hair: "tails", tint: "brown", skin: "fair", wear: "ochre", neck: "round", cloth: "dots", child: true, look: .6 },
  { hair: "curls", tint: "chestnut", skin: "tan", wear: "sage", cloth: "stripes", child: true, look: -.6 },
];
export const PARENTS: Person[] = [
  { hair: "waves", tint: "chestnut", skin: "fair", wear: "plum", neck: "vee", look: .7 },
  { hair: "crop", tint: "black", skin: "tan", wear: "slate", neck: "collar", cloth: "buttons", beard: "moustache", look: -.7 },
];
export const GRANDPARENTS: Person[] = [
  { hair: "bun", tint: "white", skin: "fair", wear: "olive", neck: "shawl", old: true, look: .7 },
  { hair: "bald", tint: "grey", skin: "warm", wear: "clay", neck: "vee", beard: "full", old: true, look: .3 },
  { hair: "long", tint: "grey", skin: "tan", wear: "sage", neck: "round", glasses: true, old: true, look: -.3 },
  { hair: "cap", tint: "white", skin: "deep", wear: "slate", neck: "roll", old: true, look: -.7 },
];
const hairs: Hair[] = ["scarf", "crop", "bun", "bald", "waves", "cap", "long", "curls", "bob"];
const tints = ["grey", "black", "white", "brown"] as const, skins = ["warm", "fair", "tan", "deep"] as const;
const wears = ["clay", "slate", "cream", "olive", "plum", "sage", "ochre"] as const, necks = ["shawl", "collar", "roll", "vee", "round"] as const;
/** Someone from further back, never the same twice in a row of twenty. */
export const forebear = (i: number): Person => ({
  hair: hairs[(i * 5) % 9], tint: tints[(i * 3 + (i >> 2)) % 4], skin: skins[(i * 7 + (i >> 1)) % 4], wear: wears[(i * 3) % 7], neck: necks[(i * 2) % 5],
  beard: ["crop", "bald", "cap"].includes(hairs[(i * 5) % 9]) && i % 2 ? "full" : undefined, old: i % 3 === 0, look: 0,
});

const seed = (name: string) => [...name].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 9973, 7);

/** Draw someone with their face centred on (x, y). `mist` pales them and hides their feet, `size` is the scale they were painted for. */
export function stand(c: Pen, p: Person, name: string, x: number, y: number, scale: number, mist = 0, size = scale) {
  const { w, h } = BOX;
  c.drawImage(cached(`person-${name}-${mist}`, () => plate(w * size, h * size, k => {
    k.scale(size, size);
    k.translate(-BOX.x, -BOX.y);
    person(k, p, seed(name));
    if (!mist) return;
    k.globalCompositeOperation = "source-atop";
    k.globalAlpha = mist;
    k.fillStyle = C.paper;
    k.fillRect(BOX.x, BOX.y, w, h);
    k.globalCompositeOperation = "destination-out";
    k.globalAlpha = 1;
    const foot = k.createLinearGradient(0, 130, 0, 320);
    foot.addColorStop(0, "#0000");
    foot.addColorStop(1, "#000");
    k.fillStyle = foot;
    k.fillRect(BOX.x, 130, w, h);
  })), x + BOX.x * scale, y + BOX.y * scale, w * scale, h * scale);
}

/** The same figure as one flat colour: a shadow, or a veil of mist to lay over them. */
export function shade(c: Pen, p: Person, name: string, ink: string, x: number, y: number, scale: number) {
  const { w, h } = BOX;
  c.drawImage(cached(`shade-${name}-${ink}`, () => plate(w, h, k => {
    k.translate(-BOX.x, -BOX.y);
    person(k, p, seed(name));
    k.globalCompositeOperation = "source-in";
    k.fillStyle = ink;
    k.fillRect(BOX.x, BOX.y, w, h);
  })), x + BOX.x * scale, y + BOX.y * scale, w * scale, h * scale);
}

/** The viewer's raised arm, to be painted before their body, whose shoulder covers its upper end. The hand is painted large, because the camera dives into it. */
export function raised(c: Pen, x: number, y: number, scale: number) {
  c.drawImage(cached("palm", () => plate(600, 780, k => {
    // Their left hand, so its thumb is on the side of the face.
    k.scale(-6, 6);
    k.translate(-50, 72);
    palm(k, SKIN);
  })), x + (PALM[0] - 50) * scale, y + (PALM[1] - 72) * scale, 100 * scale, 130 * scale);
  c.drawImage(cached("sleeve", () => plate(150 * scale, 140 * scale, k => {
    k.scale(scale, scale);
    k.translate(-45, -68);
    const cut = mix(inks[YOU.wear], C.ink, .5);
    // From the shoulder out to the elbow, and up again to the wrist.
    washed(k, "M56 74C68 79 75 84 80 88C98 101 113 114 130 125C123 113 113 99 108 87C116 93 130 93 139 86C150 106 168 132 177 156C183 178 168 197 147 190C118 179 92 158 70 138Z", inks[YOU.wear], 21, [122, 140, 60, 60]);
    line(k, "M110 98Q124 105 142 97", cut, 1.3);
    line(k, "M130 125Q137 133 146 135M133 129Q137 140 144 146", cut, 1.1);
  })), x + 45 * scale, y + 68 * scale, 150 * scale, 140 * scale);
}
/** The middle of that hand, on the figure. */
export const PALM: [number, number] = [123, 42];

// ———— Inside the hand ————

/** A fixed scatter between −½ and ½ for each number. */
export const jitter = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v) - .5; };
/** One cell of the pavement, `size` times larger than it lies there. Neighbours share corners. */
function cellPath(col: number, row: number, size: number) {
  const p = new Path2D(), x = (col + (row & 1) / 2) * 44, y = row * 38.1, at: [number, number][] = [];
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + i * Math.PI / 3, cx = x + 25.4 * Math.cos(a), cy = y + 25.4 * Math.sin(a);
    const key = Math.round(cx / 11) * 57 + Math.round(cy / 12.7);
    at.push([(cx + 9 * jitter(key)) * size, (cy + 9 * jitter(key + .37)) * size]);
  }
  for (let i = 0; i < 6; i++) {
    const [ax, ay] = at[i], [bx, by] = at[(i + 1) % 6], [ex, ey] = at[(i + 2) % 6];
    p.lineTo(lerp(ax, bx, .72), lerp(ay, by, .72));
    p.quadraticCurveTo(bx, by, lerp(bx, ex, .28), lerp(by, ey, .28));
  }
  p.closePath();
  return p;
}

/** Skin from above. It melts into the palm it lies in. */
export const pavement = () => cached("skin", () => plate(1500, 960, c => {
  c.translate(750, 480);
  c.fillStyle = mix(SKIN, C.ink, .4);
  c.fillRect(-750, -480, 1500, 960);
  const rand = brushRandom(41);
  for (let row = -13; row <= 13; row++) for (let col = -18; col <= 18; col++) {
    const p = cellPath(col, row, 1), x = (col + (row & 1) / 2) * 44, y = row * 38.1;
    const ink = mix(SKIN, rand() < .5 ? "#c9826a" : C.paper, .1 + .28 * rand());
    fill(c, p, ink);
    c.save();
    c.clip(p);
    bloom(c, x - 8, y + 10, 20, 13, mix(SKIN, C.ink, .3), .26, 3 + Math.floor(rand() * 90));
    c.restore();
    line(c, p, mix(SKIN, C.ink, .55), 1.5);
    c.beginPath();
    c.ellipse(x + (row || col ? 3 * jitter(col) : 0), y + (row || col ? 3 * jitter(row) : 0), 10.5, 9.8, 0, 0, 7);
    c.fillStyle = mix(C.machine, C.water, .35);
    c.fill();
    c.strokeStyle = mix(C.machine, C.ink, .4);
    c.lineWidth = 1;
    c.stroke();
  }
  const all = new Path2D();
  all.rect(-750, -480, 1500, 960);
  grain(c, all, .3);
  c.globalCompositeOperation = "destination-in";
  const edge = c.createRadialGradient(0, 0, 330, 0, 0, 470);
  edge.addColorStop(0, "#000");
  edge.addColorStop(1, "#0000");
  c.fillStyle = edge;
  c.fillRect(-750, -480, 1500, 960);
}));

/** The cell in the middle of that skin, ten times larger. Its nucleus is painted apart. */
export const cell = () => cached("cell", () => plate(640, 640, c => {
  c.translate(320, 320);
  const p = cellPath(0, 0, 10);
  fill(c, p, mix(SKIN, C.water, .62));
  c.save();
  c.clip(p);
  bloom(c, -120, 130, 170, 110, SKIN, .6, 31);
  bloom(c, 130, -120, 130, 120, mix(SKIN, "#c9826a", .5), .35, 12);
  bloom(c, 20, 0, 170, 150, C.water, .7, 7);
  for (let i = 0; i < 420; i++) {
    const a = i * 2.4, r = 235 * Math.sqrt(i / 420);
    c.fillStyle = mix(SKIN, C.ink, .35);
    c.globalAlpha = .3;
    c.beginPath();
    c.arc(Math.cos(a) * r, Math.sin(a) * r, .9 + 1.5 * Math.abs(jitter(i)), 0, 7);
    c.fill();
  }
  c.globalAlpha = .9;
  for (let i = 0; i < 9; i++) {
    const a = i * .7 + .3, r = 160 + 26 * jitter(i + 3);
    mito(c, Math.cos(a) * r, Math.sin(a) * r, 58, 27, a + 1.2 + jitter(i));
  }
  c.restore();
  grain(c, p, .3);
  line(c, p, mix(SKIN, C.ink, .55), 15);
  line(c, p, mix(SKIN, C.paper, .3), 7);
}));

export const nucleus = () => cached("nucleus", () => plate(660, 660, c => {
  c.translate(330, 330);
  const p = new Path2D();
  for (let i = 0; i < 90; i++) { const a = i * Math.PI / 45; p.lineTo(Math.cos(a) * (300 + 7 * Math.sin(3 * a)), Math.sin(a) * (292 + 6 * Math.cos(2 * a))); }
  p.closePath();
  fill(c, p, mix(C.machine, C.water, .8));
  c.save();
  c.clip(p);
  bloom(c, -90, 110, 220, 150, C.machine, .3, 14);
  bloom(c, 120, -110, 160, 130, C.paper, .6, 22);
  // Chromosomes: each thread is a string of beads, wandering in its own part of the nucleus.
  const inks = [C.machine, mix(C.membrane, C.machine, .5), mix(C.ink, C.machine, .55), mix(C.machine, C.paper, .3)];
  const rand = brushRandom(97);
  for (let n = 0; n < 23; n++) {
    const a = n * 2.4, home = 262 * Math.sqrt((n + .6) / 23), hx = Math.cos(a) * home, hy = Math.sin(a) * home;
    thread(c, wander(hx, hy, rand), inks[n % 4], 10);
  }
  thread(c, new Path2D("M-280 96C-220 10-170-70-110-30C-70 0-40 0 0 0C40 0 70 0 112 34C160 78 226 60 286-30"), C.ink, 12);
  c.restore();
  grain(c, p, .3);
  line(c, p, mix(C.machine, C.ink, .3), 9);
  line(c, p, mix(C.machine, C.paper, .7), 4.5);
}));

function wander(x: number, y: number, rand: () => number) {
  const p = new Path2D(), hx = x, hy = y;
  let a = rand() * 7, turn = 0;
  p.moveTo(x, y);
  for (let i = 0; i < 150; i++) {
    turn = turn * .86 + (rand() - .5) * .3;
    const home = Math.atan2(hy - y, hx - x);
    a += turn + Math.sin(home - a) * Math.min(.32, Math.hypot(x - hx, y - hy) / 260);
    p.lineTo(x += Math.cos(a) * 5, y += Math.sin(a) * 5);
  }
  return p;
}
/** A chromosome's thread: beads on a string. */
export function thread(c: Pen, p: Path2D, ink: string, w: number) {
  line(c, p, mix(ink, C.ink, .5), w * .36);
  c.save();
  c.setLineDash([.1, w * 1.08]);
  line(c, p, mix(ink, C.ink, .55), w);
  line(c, p, mix(ink, C.paper, .32), w - 2.6);
  c.restore();
}

/** The DNA is wound almost twice around each of these. */
export const bead = () => cached("bead", () => plate(76, 76, c => {
  c.translate(38, 38);
  const p = new Path2D();
  p.arc(0, 0, 27, 0, 7);
  fill(c, p, mix(C.machine, C.paper, .35));
  c.save();
  c.clip(p);
  bloom(c, -8, 10, 22, 17, C.machine, .8, 6);
  bloom(c, 10, -10, 12, 12, C.paper, .4, 9);
  c.restore();
  grain(c, p, .4);
  line(c, p, mix(C.machine, C.ink, .5), 1.4);
  for (const x of [-9, 7]) {
    line(c, `M${x - 8} 27C${x - 12} 8 ${x + 6} -8 ${x + 5} -27`, C.ink, 7);
    line(c, `M${x - 8} 27C${x - 12} 8 ${x + 6} -8 ${x + 5} -27`, C.paper, 3.6);
  }
}));

// ———— DNA ————

/** World units along the helix for one letter, and from its middle to its backbone. Ten and a half letters make a turn. */
export const RISE = 7.2, REACH = 17, TURN = 2 * Math.PI / 10.5;

/** Where letter `i` of a stretch lies, and which way the stretch runs there. */
export type Place = (i: number) => [x: number, y: number, angle: number];
/** The two backbones along a course, in front of the letters where they are nearer. */
export function backbones(c: Pen, from: number, to: number, place: Place, turn: (i: number) => number, ink: string, core: string, width: number, front: boolean, step = .5) {
  const p = new Path2D();
  for (const side of [0, Math.PI]) {
    let open = false, last: [number, number] | undefined;
    const n = Math.ceil((to - from) / step);
    for (let k = 0; k <= n; k++) {
      const i = Math.min(to, from + k * step), a = turn(i) + side, [x, y, dir] = place(i), off = REACH * Math.cos(a);
      const q: [number, number] = [x - Math.sin(dir) * off, y + Math.cos(dir) * off];
      // A flat stretch lies in front.
      const near = Math.sin(a) > -.09;
      if (near !== front) { open = false; last = q; continue; }
      if (!open) p.moveTo(...(last ?? q));
      p.lineTo(...q);
      open = true;
      last = q;
    }
  }
  line(c, p, ink, width);
  line(c, p, core, width * .5);
}

/** The colour between the backbones, from one letter to the next. */
export function band(c: Pen, from: number, to: number, place: Place, turn: (i: number) => number, ink: string) {
  const p = new Path2D();
  const edge = (i: number, side: number) => {
    const [x, y, dir] = place(i), off = side * REACH * Math.cos(turn(i));
    p.lineTo(x - Math.sin(dir) * off, y + Math.cos(dir) * off);
  };
  for (let i = from; i < to; i += .5) {
    p.moveTo(...(place(i).slice(0, 2) as [number, number]));
    edge(i, 1);
    edge(Math.min(to, i + .56), 1);
    edge(Math.min(to, i + .56), -1);
    edge(i, -1);
    p.closePath();
  }
  fill(c, p, ink);
}

/** A jumping piece is two full turns long, so the helix closes neatly around it. */
export const PIECE = 21;
/** A stretch of double helix seen from too far away for its letters, `k` of the way to the colour `ink`. */
export function stretch(c: Pen, from: number, to: number, place: Place, turn: (i: number) => number, ink?: string, k = 1) {
  const bone = mix(C.ink, C.paper, .14), core = mix(C.membrane, C.paper, .72);
  backbones(c, from, to, place, turn, mix(C.ink, C.paper, .5), C.paper, 2.9, false);
  band(c, from, to, place, turn, mix(C.membrane, C.paper, .8));
  if (ink) faded(c, k, () => band(c, from, to, place, turn, ink));
  const rungs = new Path2D();
  for (let i = Math.ceil(from) + .5; i < to; i++) {
    const [x, y, a] = place(i), off = REACH * Math.cos(turn(i));
    rungs.moveTo(x - Math.sin(a) * off, y + Math.cos(a) * off);
    rungs.lineTo(x + Math.sin(a) * off, y - Math.cos(a) * off);
  }
  line(c, rungs, ink ? mix(ink, C.ink, .35) : mix(C.ink, C.paper, .45), 1.1);
  backbones(c, from, to, place, turn, bone, core, 3.4, true);
  if (ink) faded(c, k, () => { for (const front of [false, true]) backbones(c, from, to, place, turn, mix(ink, C.ink, .5), mix(ink, C.paper, .15), front ? 4 : 3, front); });
}
