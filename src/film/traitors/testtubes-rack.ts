// Medawar's rack. The same places on the bench become places in a cohort.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { seeded } from "../../sims/random";
import { mouse } from "../development/address-art";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, mix, say, wash } from "../kit";
import { bar } from "../replicators/spiegelman-art";

const blue = mix(C.membrane, C.ink, .29);
const rim = mix(C.machine, C.ink, .45);
const maple = mix(C.energy, C.proton, .48);
const umber = mix(maple, C.ink, .64);

// sims/ageing.ts keeps its tick inside mount(). Same 100 independent
// draws per month, even for positions where a replacement has gone in.
const random = seeded(2178);
const months = Array.from({ length: 24 }, () => Array.from({ length: 100 }, () => random() < .1));
export const lives = months[0].map((_, i) => {
  const first = months.findIndex(row => row[i]);
  return first < 0 ? 25 : first + 1;
});

const body = new Path2D("M-11 -30V20A11 11 0 0 0 11 20V-30Z");
function glass(marked: boolean) {
  return cached(marked ? "original" : "new", () => plate(100, 190, c => {
    c.scale(2.5, 2.5);
    c.translate(20, 38);
    fill(c, body, wash(C.water, .85));
    c.save(); c.clip(body);
    bloom(c, 10, 13, 9, 39, C.membrane, .23, 51);
    bloom(c, 2, 28, 13, 8, C.machine, .31, 52);
    if (marked) {
      const pool = new Path2D("M-10 4Q0 7 10 4V20A10 10 0 0 1 -10 20Z");
      fill(c, pool, C.membrane);
      bloom(c, 6, 23, 14, 17, blue, .82, 53);
      fill(c, "M-10 4Q0 1 10 4Q0 9 -10 4Z", mix(C.membrane, C.water, .47));
      line(c, "M-10 4Q0 9 10 4", blue, .58);
    }
    grain(c, body, .32);
    const cuts = new Path2D();
    for (let i = -22; i <= 33; i += 2.7) {
      cuts.moveTo(7.2, i); cuts.lineTo(11, i - 2.5);
    }
    hatch(c, body, cuts, wash(rim, .42));
    line(c, "M-7.5 -24V16M-7 21Q-6 25 -2 26", wash(C.card, .86), 1.85);
    line(c, "M-4.8 -24V-4", C.card, .86);
    c.restore();
    line(c, body, rim, 1.24);
    const lip = new Path2D();
    lip.ellipse(0, -30, 13, 2.8, 0, 0, 7);
    fill(c, lip, C.water); line(c, lip, rim, 1.23);
    line(c, "M-10 -30Q-1 -33 10 -30", C.machine, .65);
    line(c, "M-8 -27Q0 -26 8 -27", wash(C.card, .91), .83);
  }));
}

export const xAt = (i: number) => 480 + 43 * (i % 20 - 9.5);
export const yAt = (i: number) => 278 + 80 * (Math.floor(i / 20) - 2);

export function cohort(i: number) {
  return [Math.floor(i % 20 / 2), Math.floor(i / 20) * 2 + i % 2];
}

function stand(c: Pen) {
  const r = brushRandom(254);
  for (const x of [29, 910]) {
    const post = new Path2D(`M${x} 101q0 -14 10 -15t11 15v383l7 8v17h-35v-17l7 -8Z`);
    fill(c, post, mix(maple, C.paper, .41));
    c.save(); c.clip(post);
    bloom(c, x + 18, 360, 17, 305, umber, .56, 15);
    grain(c, post, .69);
    c.restore(); line(c, post, umber, 1.5);
  }
  for (let j = 0; j < 5; j++) {
    const y = yAt(20 * j);
    bar(c, 45, y - 13, 8, 915, y - 13, 8);
    const top = `M49 ${y + 26}h862l12 8H37Z`;
    fill(c, top, mix(maple, C.paper, .63)); line(c, top, umber, 1);
    bar(c, 37, y + 34, 9, 923, y + 34, 9);
    const shelf = new Path2D();
    shelf.rect(38, y + 34, 884, 9);
    c.save(); c.clip(shelf);
    bloom(c, 750, y + 42, 328, 12, umber, .35, 11 + j);
    for (let i = 0; i < 18; i++) {
      const x = r() * W;
      line(c, `M${x} ${y + 35 + r() * 8}q55 -1 120 0`, wash(umber, .52), .53);
    }
    grain(c, shelf, .52);
    c.restore();
    for (let i = 0; i < 20; i++) {
      const hole = new Path2D();
      hole.ellipse(xAt(i), y + 30, 12, 2.35, 0, 0, 7);
      fill(c, hole, wash(umber, .74));
    }
  }
}

const pieces = [
  "M-15 -34H15V-9L3 -14L-4 -4L-15 -2Z",
  "M-15 -2L-4 -4L-2 6L-8 21L-15 24Z",
  "M-4 -4L3 -14L15 -9V15L1 8L-2 6Z",
  "M-15 24L-8 21L-2 6L1 8L15 15V34H-15Z",
].map(d => new Path2D(d));

function fracture(c: Pen, k: number, place: number) {
  faded(c, 1 - ease(k, .54, .46), () => pieces.forEach((piece, i) => {
    const sign = (i + place) % 2 ? -1 : 1;
    c.save();
    c.translate(sign * k * 9, k * k * 52 + k * (i - 2) * 10);
    c.rotate(sign * k * (i + 1) * (.21 + .08 * Math.cos(place)));
    c.clip(piece);
    c.drawImage(glass(true), -20, -38, 40, 76);
    c.clip(body);
    line(c, piece, wash(C.ink, ease(k, 0, .09)), 2.3);
    c.restore();
  }));
}

// Let the first ten break in real time. In the fast passage stagger
// the accidents within a month so the whole rack never flashes.
function tube(c: Pen, i: number, crack: number, replace: number, elapsed: number, focus: number) {
  const month = Math.min(23, Math.floor(elapsed));
  const first = month === 0 && months[0][i];
  const part = clamp((elapsed - month - .26 * ((i * 13) % 31) / 31) / .74);
  const split = first ? clamp(crack * 1.14 - .14 * (i % 5) / 4) : ease(part, 0, .85);
  const next = first ? replace : ease(part, .16, .84);
  const marked = lives[i] > month;
  c.save(); c.translate(xAt(i), yAt(i));
  if (lives[i] <= 24) c.globalAlpha *= 1 - .47 * focus;
  if (!months[month][i] || !split) {
    c.drawImage(glass(marked), -20, -38, 40, 76);
  } else {
    if (first) fracture(c, split, i);
    else faded(c, 1 - split, () => c.drawImage(glass(marked), -20, -38 + 6 * split, 40, 76));
    faded(c, next, () => c.drawImage(glass(false), -20, -38 - (1 - next) * (first ? 38 : 6), 40, 76));
  }
  c.restore();
}

export function rack(c: Pen, t: number, m: Moments) {
  const a = (zh: string, en: string) => m("testtubes", zh, en);
  const open = a("来看一个架子", "Look at this rack"), hundred = a("一百支试管", "a hundred test tubes");
  const month = a("可每个月", "But every month"), tenth = a("十分之一", "one in ten");
  const smash = a("不小心打碎了", "gets broken"), replace = a("再换上新的", "a new one");
  const years = a("两年以后", "After two years"), few = a("剩不到十支", "fewer than ten");
  const start = Math.min(replace + .94, years), end = few + .28;
  const elapsed = clamp((t - start) / (end - start)) * 23 + ease(t, replace, start - replace);
  const crack = ease(t, smash, .91), fresh = ease(t, replace, .65);
  const focus = ease(t, end, .61);
  const wide = ease(t, open, 2.73);
  camera(c, 480, 278 - 8 * wide, 4.76 ** (1 - wide), () => {
    c.drawImage(cached("rack", () => plate(W, H, stand)), 0, 0, W, H);
    lives.forEach((_, i) => tube(c, i, crack, fresh, elapsed, focus));
  });
  const n = lives.filter(age => age > Math.max(crack > .23 ? 1 : 0, Math.round(elapsed))).length;
  const style = { size: 30, weight: 600, halo: false };
  say(c, tr("每月 1 / 10", "1 in 10 each month"), 54, 54,
    { ...style, align: "left", alpha: during(t, tenth, start + .2) });
  const age = Math.max(1, Math.round(elapsed));
  say(c, age === 24 ? tr("2 年后", "After 2 years") : tr(`第 ${age} 个月`, `Month ${age}`), 54, 54,
    { ...style, align: "left", alpha: ease(t, start + .12), size: 32 });
  faded(c, ease(t, Math.max(hundred, open + 2)), () => {
    fill(c, "M639 38C636 47 628 51 628 60A11 11 0 0 0 650 60C650 51 642 47 639 38Z", C.membrane);
    line(c, "M632 59q0 6 5 7", C.water, 2);
    say(c, tr("最初那批", "Originals"), 786, 54, { ...style, size: 26, align: "right", color: blue });
    say(c, String(n), 855, 53, { ...style, size: 49, weight: 730, color: blue });
  });
  const light = .5 + .5 * Math.sin((t - month) * .51);
  c.save();
  c.translate(40 * light, 0);
  fill(c, "M401 0H656L330 540H75Z M700 0H771L445 540H374Z", wash(C.card, .13));
  c.restore();
}

// At counting size, reduce the still portrait once with a good
// resampling filter. Otherwise its whiskers flash on and off.
function smallMouse(width: number) {
  const w = width < 60 ? 48 : 132;
  return cached(`small mouse ${w}`, () => plate(w, w / 2, q => {
    q.imageSmoothingQuality = "high";
    mouse(q, 0, w / 2, w / 4, w / 480, 0);
  }));
}

// The mouse in development/address-art follows PxHere 478487 (CC0).
export function fieldMouse(c: Pen, t: number, x: number, y: number, width: number, faceRight = false, ill = 0) {
  c.save(); c.translate(x, y);
  if (faceRight) c.scale(-1, 1);
  if (width < 160) {
    const w = width * 480 / 406;
    c.drawImage(smallMouse(width), -w / 2, -w / 4, w, w / 2);
  } else if (ill > 0) {
    // Raise the spine, leaving the paws and nose on the same ground.
    const fur = cached("grey coat", () => plate(480, 200, q => {
      q.filter = "grayscale(1)";
      mouse(q, 0, 240, 100, 1, 0);
      q.filter = "none";
      q.globalCompositeOperation = "source-atop";
      q.fillStyle = wash(C.water, .43); q.fillRect(0, 0, 480, 200);
    }));
    c.scale(width / 406, width / 406);
    const original = cached("adult", () => plate(480, 200, q => mouse(q, 0, 240, 100, 1, 0)));
    for (let i = 0; i < 120; i++) {
      const x = i * 4 - 240;
      const arch = 45 * ill * Math.exp(-((x - 23) ** 2) / 5600);
      for (const image of [original, fur]) {
        faded(c, image === fur ? ill : 1, () => {
          c.drawImage(image, i * image.width / 120, 0, image.width / 120, image.height,
            x, -100 - arch, 4.46, 200 + 1.18 * arch);
        });
      }
    }
  } else mouse(c, t, 0, 0, width / 406, 0);
  c.restore();
}
