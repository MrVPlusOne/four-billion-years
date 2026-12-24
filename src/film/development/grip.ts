// A pair of proteins seen from the same side of a turn of DNA. The drawings
// share one contact surface. Above it their folds go quite different ways.
import { tr } from "../../i18n";
import { bloom, dot, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dna, machine } from "../molecules";
import { lobe } from "../molecules-art";
import { iris, lids, sclera } from "../replicators/blindspot-art";
import { AXIS, body, pit } from "../replicators/eye-art";
import { OCTOPUS_EYE, drawOctopus, rain, retina, seabed, sheets } from "../replicators/retina-art";
import { eyeGene } from "./eyes";
import { facets, fly, mouse, squid } from "./grip-art";

const blue = C.membrane, orange = mix(C.proton, C.selfish, .21), teal = mix(C.ok, C.membrane, .47);
const dark = (ink: string) => mix(ink, C.ink, .42);
const styles = { size: 24, weight: 650 };
const sides = [-1, 1];
const flyName = () => tr("果蝇", "Fly");
const legEyeRadius = 23, closeup = 5.15;

// The long edge fits the arc through the three letters facing the viewer.
// Draw the contact domain last, so it stays in register when the two backs overlap.
function grip(c: Pen, ink: string) {
  c.save();
  c.translate(0, -2.5);
  lobe(c, "grip", "M-24-10Q-27-21-16-28Q-16-36-6-35Q3-40 12-32Q22-34 22-23Q29-17 24-9Q18-4 14-12Q8-19-2-16Q-10-17-15-11Q-19-5-24-10Z",
    [-27, -38, 28, -5], 356, ink, "M-17-28Q-12-30-8-24Q-6-20-12-15M14-32Q9-29 12-23Q15-21 14-16M-4-35Q4-32 3-26");
  c.restore();
}

function back(c: Pen, ink: string, t: number) {
  if (ink === blue) {
    machine(c, -11, -47, 62, { shape: "round", ink, t });
    lobe(c, "mouse-fold", "M4-45Q3-54 13-53C23-65 43-52 34-38Q35-29 21-27Q13-26 10-35Z",
      [2, -61, 39, -24], 44, mix(ink, C.ink, .12), "M15-55Q12-48 24-44T29-30");
  } else {
    machine(c, 10, -47, 62, { shape: "claw", ink, t });
    lobe(c, "fly-fold", "M-9-58Q4-49-8-41Q-11-31-22-27C-35-24-44-47-29-49Q-23-66-9-58Z",
      [-39, -62, 0, -24], 99, mix(ink, C.ink, .18), "M-30-49Q-19-46-21-40Q-24-31-16-30");
  }
}

function proteins(c: Pen, t: number, m: Moments) {
  const g = (zh: string, en: string) => m("grip", zh, en);
  const target = g("果蝇的 DNA", "a fly's DNA"), gene = g("自己也是一个基因", "is a gene itself");
  const protein = g("它造出一种蛋白质", "It makes a protein");
  const travel = g("蛋白质抓住", "and that protein"), grab = g("抓住 DNA", "grab hold");
  const light = g("才能打开", "to turn other genes on"), pair = g("把老鼠的", "Put the mouse's");
  const second = g("和果蝇的", "and the fly's"), compare = g("抓字母的那一截", "look at the part");
  const match = g("形状几乎一样", "They're almost");
  const years = g("五亿多年", "more than five hundred million"), change = g("别的都变了", "everything else changed");
  const stayed = g("偏偏这只手", "But that grip");
  const named = ease(t, gene, .44), made = ease(t, protein, Math.min(1.25, travel - protein));
  const cross = ease(t, travel, Math.min(1.48, light - travel - .4));
  const bind = ease(t, Math.max(grab, travel + .8), .89);
  const apart = Math.max(pair, light + 1.63);
  const two = ease(t, apart, 1.45), red = ease(t, Math.max(second, apart + .86), .72);
  const active = ease(t, compare, .51);
  const slide = Math.max(compare + 2.03, match - .16);
  const together = ease(t, slide, 1.16), release = ease(t, slide - .49, .68);
  const branches = ease(t, years, 1.66), same = ease(t, stayed, .78);
  const animal = ease(t, change, .9);
  const base = 351 + 22 * cross + 20 * two + 1.6 * Math.sin(t * 2.72);
  const x = lerp(711, 402, cross) - 162 * two;
  const on = ease(t, light, .45) * (1 - ease(t, apart + .17, .43));
  c.drawImage(ground("water"), 0, 0, 960, 540);
  faded(c, release, () => c.drawImage(ground(), 0, 0, 960, 540));

  // The same blue stretch as in the larval disc. Leave the DNA behind
  // when its product goes across to the fly's much longer strand.
  faded(c, 1 - ease(t, protein - .42, .43), () => mouse(c, 245, 145, 325));
  faded(c, 1 - ease(t, travel - .21, .41), () => {
    eyeGene(c, 245, 351, 359, t, 1);
    say(c, tr("老鼠的开关", "Mouse switch"), 245, 451, { ...styles, color: dark(blue), alpha: 1 - named });
    say(c, tr("老鼠的基因", "Mouse gene"), 245, 451, { ...styles, color: dark(blue), alpha: named });
  });
  faded(c, during(t, target, travel, .51), () => fly(c, 711, 159, 316, t));
  faded(c, ease(t, target, .55) * (1 - release), () => {
    // One turn between the two grips. Uncover the flanking DNA as we
    // follow the protein, keeping the binding site at the crest of a turn.
    const span = 183 + 557 * cross;
    c.beginPath(); c.rect(x - span, 255, span * 2, 248); c.clip();
    dna(c, [[x - 740, base], [x + 740, base]], {
      seq: "GATCACGTCGAA".repeat(3) + "G", twist: 10.5 / 12,
      t: .38 * Math.sin(t * .88) * (1 - bind),
      mark: (i, row) => {
        if (i >= 23 && i <= 28 && on) return { highlight: on };
        if (!row && Math.abs(i - 18) <= 1) return { highlight: bind };
        if (!row && Math.abs(i - 30) <= 1) return { highlight: red };
      },
    });
  });
  say(c, tr("果蝇的 DNA", "Fly DNA"), 711 - 438 * cross, 463,
    { ...styles, color: dark(orange), alpha: during(t, target, pair + .11, .47) });
  faded(c, on, () => {
    const u = x + 179;
    line(c, `M${u} 283v-13h242v13`, dark(blue), 2.8);
    say(c, tr("另一个基因", "Another gene"), u + 121, 236, { ...styles, color: dark(blue) });
  });

  for (const s of sides) {
    const left = s < 0, ink = left ? blue : orange;
    const xf = lerp(left ? lerp(245, 402, cross) - 162 * two : x + 480, 480, together);
    const float = 1 - (left ? bind : red);
    const yf = base - (71 + 5 * Math.sin(t * 1.5 + s)) * float * (left ? made : 1) - 21 * release + 13 * together;
    const size = left ? made * (2.83 + 1.17 * cross + .44 * together) : 4 + .44 * together;
    faded(c, left ? made : red, () => {
      c.translate(xf, yf);
      c.scale(size, size);
      c.rotate(.042 * Math.sin(t * 1.6) * float);
      faded(c, (1 - .21 * active - .57 * same) * (left ? 1 : 1 - .24 * together), () => back(c, ink, t));
      faded(c, 1 - active, () => grip(c, ink));
      faded(c, active, () => grip(c, C.energy));
    });
    const name = left ? tr("老鼠", "Mouse") : flyName();
    const side = left ? 141 : 819;
    faded(c, animal, () => {
      if (left) mouse(c, side, 136, 235);
      else fly(c, side, 136, 214, t);
    });
    const label = ease(t, left ? apart + .8 : second + .49, .46);
    say(c, name, side, lerp(51, 93 + 141 * animal, together),
      { ...styles, color: dark(ink), alpha: label * (1 - 4 * animal * (1 - animal)) });
  }
  say(c, tr("蛋白质", "Protein"), 245 - 111 * ease(cross, 0, .51), 50 + 93 * ease(cross, .33, .67),
    { ...styles, color: dark(blue), alpha: during(t, protein + .5, pair + .12, .45) });
  faded(c, branches, () => {
    for (const s of sides) {
      c.save();
      c.translate(480, 0);
      c.scale(s, 1);
      const branch = "M0 395C90 354 259 406 339 259";
      drawn(c, branch, 425, branches, s < 0 ? blue : orange, 5);
      c.restore();
    }
    dot(c, 480, 395, 7, C.ink);
    say(c, tr("五亿多年", "Over 500 million years"), 480, 441, { size: 38, weight: 700 });
  });
}

// Look through both pupils at once. The blue fibres lie above the receptors
// on our side, below on the octopus's side, just as in the first film.
function eyes(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("squid", zh, en);
  const ours = at("跟我们的", "and ours"), look = at("它的眼睛", "Its eyes");
  const apart = at("是两家各自演化出来的", "They evolved separately");
  const wiring = at("连接线", "the wiring"), cousin = at("可它的亲戚", "But its cousin");
  const split = ease(t, ours, 1.24), inside = ease(t, apart, 1.55);
  const oc = 480 + split * 240, human = 240 - (1 - split) * 480;
  const lens = ease(t, look, clamp(apart - look, 1.7, 3.8));
  c.drawImage(ground("water"), 0, 0, 960, 540);
  if (inside < 1) {
    c.save();
    c.translate(oc, 232 + 28 * lens);
    const zoom = 1.01 + 2.41 * lens + .62 * inside;
    c.scale(zoom, zoom);
    c.translate(-OCTOPUS_EYE[0], -OCTOPUS_EYE[1]);
    seabed(c, t);
    drawOctopus(c, t, during(t, look + .12, look + .58, .21), .25 + .46 * lens);
    c.restore();
    if (split > 0) {
      c.save();
      c.beginPath();
      c.rect(0, 0, split * 480, 540);
      c.clip();
      c.translate(human, 255);
      const s = .51 + inside * .2;
      c.scale(s, s);
      sclera(c);
      iris(c, 136 + Math.sin(3 * t) * 6);
      lids(c, 0);
      c.restore();
    }
  }
  for (const s of sides) {
    const x = s < 0 ? human : oc;
    if (inside > 0) {
      c.save();
      c.beginPath();
      c.rect(x - 240, 0, 480, 540);
      c.clip();
      c.beginPath();
      c.arc(x, 257, 385 * inside, 0, 7);
      c.clip();
      c.drawImage(ground(), 0, 0, 960, 540);
      c.translate(x, 0);
      const sheet = s < 0 ? sheets.human : sheets.octopus;
      const light = rain(sheet, apart + .86, cousin + .5, 7, 233, 171);
      sheet.xs.forEach((u, i) => {
        if (i % 3 === 0 && Math.abs(u) < 234) light.push({ i, at: wiring + sheet.caught / 315, v: 315 });
      });
      retina(c, sheet, t, { light, speed: 399, wires: ease(t, wiring, .5) });
      c.restore();
    }
    faded(c, ease(split, .64, .36), () => {
      bloom(c, x, 53, 90, 31, C.paper, .99 * (1 - inside), 59);
      say(c, s < 0 ? tr("人", "Human") : tr("章鱼", "Octopus"), x, 53, { ...styles, size: 26 });
    });
  }
  line(c, `M${split * 480} 0v540`, C.paper, 5 * split);
  faded(c, ease(t, wiring, .48), () => {
    const word = tr("连接线", "Wiring");
    for (const [x, y, dx, dy] of [[113, 100, 55, 61], [842, 408, -32, -99]]) {
      line(c, `M${x} ${y}l${dx} ${dy}`, C.paper, 5);
      line(c, `M${x} ${y}l${dx} ${dy}`, dark(blue), 1.9);
      dot(c, x + dx, y + dy, 4.1, dark(blue));
      if (y > 270) bloom(c, x, y, 67, 29, C.paper, .99, 63);
      say(c, word, x, y, { ...styles, color: dark(blue) });
    }
  });
}

// Wait for both the camera and the new eye to settle before starting the
// family tree. In English the next sentence follows the reveal very closely.
function eyeTiming(m: Moments) {
  const at = (zh: string, en: string) => m("squid", zh, en);
  const into = at("放进果蝇里", "into a fly"), again = at("还是一只果蝇的眼睛", "still a fly's eye");
  const result = at("长出来的", "and what you get");
  const approach = Math.max(result, into + .89);
  const settle = Math.max(approach + 1.5, again + .49);
  const start = Math.max(at("所以", "So this one"), settle + 1.5);
  return { into, again, result, approach, start };
}

function transfer(c: Pen, t: number, m: Moments, timing: ReturnType<typeof eyeTiming>) {
  const at = (zh: string, en: string) => m("squid", zh, en);
  const cousin = at("可它的亲戚", "But its cousin"), named = at("乌贼，也有", "the squid,");
  const carries = at("也有这个开关", "has this switch too"), put = at("把乌贼的", "Put the squid's");
  const { into, again, result, approach } = timing;
  const pan = ease(t, put, 1.42), travel = ease(t, into + .18, clamp(result - into - .15, .85, 1.14));
  const grow = ease(t, again, .49), zoom = ease(t, approach, 1.5);
  const sx = 501 - 218 * pan, sy = 203 + 39 * pan + 5 * Math.sin((t - cousin) * 1.37);
  const size = 1.24 - .57 * pan;
  // Keep the position of the developing eye fixed on the foreleg, (407,319)
  // in the study. The fly faces the squid, so its horizontal axis is reversed.
  const fx = 725, fy = 254, ex = fx - 137, ey = fy + 31;
  c.drawImage(ground("deep"), 0, 0, 960, 540);
  faded(c, pan, () => c.drawImage(ground(), 0, 0, 960, 540));
  const magnification = closeup ** zoom, focus = (1 - zoom) / magnification;
  camera(c, lerp(ex, 480, focus), lerp(ey, 270, focus), magnification, () => {
    faded(c, 1 - zoom, () => squid(c, sx, sy, size, t));
    faded(c, ease(t, into, .55), () => fly(c, fx, fy, 400, t));
    const draw = ease(t, carries, .66);
    const x = lerp(758 - 315 * pan, ex, travel) - 48 * Math.sin(Math.PI * travel);
    const y = lerp(156, ey, travel);
    faded(c, draw * (1 - ease(t, into, .35)), () => {
      const ax = sx + 30 * size, ay = sy - 15 * size;
      line(c, `M${ax} ${ay}L${x - 62} ${y}`, deepInk, 1.7);
      dot(c, ax, ay, 3.6, deepInk);
    });
    faded(c, draw * (1 - ease(t, Math.max(result, into + 1.07), .44)), () => {
      c.translate(x, y);
      const scale = lerp(1.86, .39, travel);
      c.scale(scale, scale);
      c.translate(0, 38);
      back(c, teal, t);
      grip(c, C.energy);
    });
    if (grow) facets(c, ex, ey, legEyeRadius * grow, t);
  });
  say(c, tr("乌贼", "Squid"), 165, 301 + 36 * pan, { ...styles, size: 27, alpha: during(t, named, into + .48) });
  say(c, tr("开关", "Switch"), 758 - 315 * pan, 63, { ...styles, color: deepInk, alpha: during(t, carries, into + .14) });
  say(c, flyName(), 750, 417, { ...styles, alpha: during(t, into, result + .1, .35) });
  say(c, tr("果蝇的眼睛", "A fly's eye"), 244, 405, { ...styles, size: 30, alpha: grow * zoom });
}

const deepInk = dark(teal);

// Use the very same eyes as on the two animals above. Small crops keep
// a little of each face around its eye, so the viewer can tell them apart.
function portraits(c: Pen, lift: number) {
  for (const x of [120, 360, 600]) {
    const reveal = ease(lift, x === 600 ? .61 : .08, x === 600 ? .39 : .62);
    if (!reveal) continue;
    const crop = new Path2D();
    crop.arc(x, 110, 79, 0, 7);
    c.save();
    c.globalAlpha *= reveal;
    c.clip(crop);
    c.drawImage(cached("portrait-" + x, () => plate(180, 180, q => {
      q.translate(90, 90);
      if (x === 120) {
        q.scale(.132, .132);
        sclera(q);
        iris(q, 147);
        lids(q, 0);
      } else if (x === 360) {
        q.scale(1.4, 1.4);
        q.translate(-OCTOPUS_EYE[0], -OCTOPUS_EYE[1]);
        drawOctopus(q, 0, 0, .7);
      } else {
        q.drawImage(ground("deep"), -460, -270, 960, 540);
        squid(q, 0, 0, 2.22, 0);
      }
    })), x - 90, 20, 180, 180);
    c.restore();
    line(c, crop, wash(C.ink, reveal), 1.55);
  }
}

function ancestor(c: Pen, t: number, m: Moments, start: number) {
  const at = (zh: string, en: string) => m("squid", zh, en);
  const make = at("造一只能感光", "build something here");
  const light = at("能感光的东西", "can sense light"), old = at("可能比世界上", "may well be older");
  const lift = ease(t, start + .2, 1.51);
  const tree = ease(t, old, 1.5), patch = ease(t, make, .84);
  const sink = ease(t, old, 1.74);
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, .49 * patch, () => c.drawImage(ground("water"), 0, 0, 960, 540));
  // Trace the two cephalopods back together, then join their branch to
  // the fly's. Only at the oldest fork do the two sides of the page meet.
  const ink = mix(C.machine, C.ink, .26);
  drawn(c, "M120 189C120 249 363 247 480 299", 390, tree, ink, 4);
  drawn(c, "M840 189C840 230 719 208 650 258C616 288 534 262 480 299", 395, tree, ink, 4);
  drawn(c, "M360 189C360 223 496 191 553 221", 209, tree * 2.7, ink, 4);
  drawn(c, "M600 189Q592 214 553 221", 64, tree * 2.7, ink, 4);
  drawn(c, "M553 221Q618 234 650 258", 111, (tree - .34) * 3.4, ink, 4);
  dot(c, 553, 221, 5 * ease(tree, .31, .14), ink);
  dot(c, 650, 258, 5 * ease(tree, .56, .16), ink);
  portraits(c, lift);
  facets(c, lerp(480, 840, lift), lerp(270, 110, lift), lerp(legEyeRadius * closeup, 76, lift), t);
  faded(c, patch, () => {
    const half = 173, zoom = 1.48 + .51 * sink;
    const y = 356, since = t - light;
    // Two small showers. Each gold grain lands at the position whose
    // receptor lights up. Leave the centre free for the ancestral switch.
    const drops = [-124, -96, -68, 68, 96, 124].map((x, i) => {
      const k = (since - .1 * i) / .76;
      const u = x * zoom, v = lerp(y - 111, y, k);
      if (k > 0 && k < 1) {
        line(c, `M${480 + u} ${v - 23}v22`, wash(C.energy, .64), 4);
        dot(c, 480 + u, v, 6.7, C.energy);
        dot(c, 480 + u, v, 2, C.paper);
      }
      return { x, k };
    });
    c.translate(480, y);
    c.rotate(Math.PI / 2);
    c.scale(zoom, zoom);
    c.translate(-400, -AXIS);
    body(c, pit(0, half), u => Math.max(...drops.map(({ x, k }) =>
      ease(k, .99, .4) * clamp(1.4 - Math.abs(u + x) / 19) * (.86 + .14 * Math.cos(.04 * u + since * 2)))));
  });
  faded(c, ease(t, start + .86, .72), () => {
    c.translate(480, 345);
    c.scale(1.54, 1.54);
    back(c, C.machine, t);
    grip(c, C.energy);
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  c.lineJoin = c.lineCap = "round";
  const octopus = ease(t, m("squid"), .8);
  const cousin = ease(t, m("squid", "可它的亲戚", "But its cousin"), .66);
  const timing = eyeTiming(m), root = ease(t, timing.start, .56);
  if (octopus < 1) proteins(c, t, m);
  if (octopus > 0 && cousin < 1) dissolve(c, octopus, q => eyes(q, t, m));
  if (cousin > 0 && root < 1) dissolve(c, cousin, q => transfer(q, t, m, timing));
  if (root > 0) dissolve(c, root, q => ancestor(q, t, m, timing.start));
}

// Blend the whole incoming illustration, preserving opacity between its layers.
function dissolve(c: Pen, k: number, paint: (q: Pen) => void) {
  if (k === 1) return paint(c);
  const canvas = cached("wash-in", () => plate(960, 540, () => {}));
  const q = canvas.getContext("2d")!;
  q.save();
  paint(q);
  q.restore();
  faded(c, k, () => c.drawImage(canvas, 0, 0, 960, 540));
}
