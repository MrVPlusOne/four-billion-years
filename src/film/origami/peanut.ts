// The unanswered question from episode three, this time at the scale of a bond.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, grain, line, plate, type Pen } from "../../sims/illustration";
import { cliff, flame, nut, valley } from "../battery/peanut-art";
import { paint as kitchen } from "../battery/ridge";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { bead, carve, flesh } from "../membrane-art";
import { paint as pocket } from "./pocket";

const sea = mix(C.membrane, C.ok, .51);
const edge = mix(sea, C.ink, .66);

function table(c: Pen, t: number, m: Moments) {
  const start = m("peanut", "第三集里", "Remember the peanut");
  const air = m("peanut", "天天挨着", "surrounded by oxygen");
  const why = m("peanut", "为什么", "Why not");
  const close = ease(t, why, 1.54);
  // Replay just the windowsill passage of episode three. Its later cues all
  // lie beyond this cut, after the camera has gone into the kernel.
  const cut = m("peanut", "原子要换搭档", "For atoms to change partners");
  const replay = Object.assign((_cue: string, zh?: string) => {
    if (!zh) return start;
    if (zh === "天天挨着") return air;
    if (zh === "它的电子") return cut;
    return m.end("peanut");
  }, { end: () => m.end("peanut") });
  camera(c, 480 + 22 * close, 270 + 19 * close, 1 + 2.9 * close, () => kitchen(c, t, replay));
  say(c, tr("氧气  O₂", "Oxygen  O₂"), 803, 209, {
    size: 29, weight: 650, color: mix(C.ink, C.selfish, .5), alpha: during(t, air, why, .51),
  });
}

// A schematic exchange. The gold atoms keep their identity throughout. At
// the crest the three contacts are all partial, on either side a solid bond
// joins the partners that have settled together.
function arrangement(t: number, loosen: number, reach: number, made: number) {
  const strain = loosen * (1 - made);
  const inner = 90 + 36 * loosen + 18 * made + 4 * strain * Math.sin(t * 19);
  const outer = 335 - 36 * reach - 5 * made;
  const y = -94 - 14 * Math.cos(2.6 * t) * (1 - reach) + 41 * made;
  return { inner, outer, y, strain, loosen, reach, made };
}

type Pose = ReturnType<typeof arrangement>;

function exchange(c: Pen, pose: Pose, waiting: number) {
  const { inner, outer, y, strain, loosen, reach, made } = pose;
  const bond = (d: string, strength: number) => {
    c.save();
    if (strength < .55) c.setLineDash([13, 19]);
    line(c, d, C.ink, 8 + 20 * strength);
    if (strength > .55) line(c, d, mix(C.machine, C.paper, .59), 12 * strength);
    c.restore();
  };
  faded(c, 1 - made, () => bond(`M${-inner} 0H${inner}`, 1 - loosen));
  for (const side of [-1, 1]) {
    const dx = side * outer, x = side * inner;
    faded(c, reach, () => bond(`M${x} 0L${dx} ${y}`, made));
    faded(c, waiting, () => bead(c, dx + 42 * (1 - waiting) * side, y, 51, sea));
    bead(c, x, 0, 65, C.energy);
  }
  faded(c, strain, () => {
    for (let i = 0; i < 2; i++) {
      c.scale(1, -1);
      line(c, "M-23 -24l-8 -13M0 -23v-23M23 -24l8 -13", C.inkSoft, 4);
    }
  });
}

// Same endpoints on both routes. In the cell the first smaller fall leads
// to a second pass. Only that summit moves as the pocket takes the strain.
const xAt = (u: number) => 229 + 546 * u;
function height(u: number, steps: number, hold: number) {
  u = clamp(u);
  const wave = (v: number, from: number, high: number, to: number) =>
    lerp(v < .5 ? from : to, high, Math.sin(v * Math.PI) ** 2);
  const single = wave(u, 320, 175, 450);
  const stair = u < .5 ? wave(u * 2, 320, 272, 383) : wave(2 * u - 1, 383, 234 + 103 * hold, 450);
  return lerp(single, stair, steps);
}

function ridge(steps: number, hold: number) {
  const path = new Path2D("M-4 313Q81 326 229 320");
  for (let i = 1; i <= 180; i++) path.lineTo(xAt(i / 180), height(i / 180, steps, hold));
  path.quadraticCurveTo(896, 450, W + 4, 444);
  return path;
}

// Keep the four discs clear even where the slope bends sharply upwards
// below just one partner. The ink dot marks the energy of the whole group.
function clearance(pose: Pose, u: number, steps: number, angle: number, scale: number) {
  const a = scale * Math.cos(angle), b = scale * Math.sin(angle);
  const y = height(u, steps, 0);
  let lift = 102 * scale;
  for (const side of [-1, 1]) {
    for (const [x, dy, r] of [[side * pose.inner, 0, 65], [side * pose.outer, pose.y, 51]]) {
      const dx = x * a - dy * b;
      const bottom = x * b + dy * a;
      for (let i = -4; i <= 4; i++) {
        const probe = i * .2, at = u + (dx + r * scale * probe) / 546;
        lift = Math.max(lift, y - height(at, steps, 0) + bottom + r * scale * Math.sqrt(1 - probe ** 2) + 6);
      }
    }
  }
  return lift;
}

function face() {
  return plate(W, H, p => {
    p.drawImage(cached("cliff", cliff), 0, 0, W, H);
    const all = new Path2D("M0 0H960V540H0Z");
    const rng = brushRandom(72);
    bloom(p, 524, 320, 242, 176, sea, .75, 16);
    bloom(p, 392, 296, 132, 165, C.water, .6, 21);
    bloom(p, 615, 419, 188, 143, edge, .54, 52);
    for (let i = 0; i < 60; i++) {
      const x = 273 + 462 * rng(), y = 167 + 267 * rng();
      p.save();
      p.translate(x, y);
      p.rotate((510 - x) / 265);
      bloom(p, 0, 0, 11 + 38 * rng(), 34 + 98 * rng(), i % 2 ? C.paper : edge, .16, i + 12);
      p.restore();
    }
    bloom(p, 440, 520, 437, 71, C.paper, .82, 91);
    grain(p, all, .48);
  });
}

function landscape(c: Pen, steps: number, hold: number, body: number, key: number, trace: number) {
  c.drawImage(cached("valley", valley), 0, 0, W, H);
  faded(c, .62 * body, () => c.drawImage(ground("water"), 0, 0, W, H));
  const rim = ridge(steps, hold), area = new Path2D(rim);
  area.lineTo(W + 4, H);
  area.lineTo(-4, H);
  area.closePath();
  c.save();
  c.clip(area);
  c.drawImage(cached("pass", face), 0, 0, W, H);
  line(c, rim, mix(C.paper, C.energy, .35), 15);
  c.restore();
  line(c, rim, edge, 3);
  faded(c, trace, () => {
    c.setLineDash([8, 9]);
    line(c, ridge(1, 0), wash(edge, .65), 2.3);
  });
  faded(c, key, () => {
    line(c, "M95 208V174M95 124V62L85 79M95 62L105 79", C.inkSoft, 2.7);
    say(c, tr("能量", "Energy"), 95, 149, { size: 25, weight: 650 });
  });
}

// This cleft fits the strained pair, not the RNA cut by the last enzyme.
function cradle(c: Pen, grip: number) {
  c.drawImage(cached("cradle", () => plate(948, 543, p => {
    p.translate(474, 195);
    const shape = new Path2D(`M-413 -60Q-381 -211 -260 -113Q-168 -90 -142 -26
      Q-20 10 124 -24Q216 -177 315 -109Q460 -174 429 17Q487 121 361 201
      Q321 325 156 280Q58 363 -82 284Q-257 342 -308 211Q-483 156 -413 -60Z`);
    const pen = (w: number) => w * 2.1;
    const skin = flesh(p, pen, shape, [-450, -175, 456, 323], { seed: 94, grit: 27 });
    const hole = new Path2D(`M-395 -184Q-371 -44 -310 -36Q-232 -17 -209 38
      Q-183 95 -121 86Q-4 62 109 89Q196 99 222 18Q248 -31 308 -36Q397 -40 380 -191Z`);
    carve(p, pen, skin, hole, 15);
  })), -474, -195, 948, 543);
  for (const side of [-1, 1]) {
    const x = side * (181 - 17 * grip), y = 92 - 23 * grip;
    const d = `M${side * 290} 131L${x} ${y}`;
    line(c, d, C.paper, 26);
    line(c, d, edge, 17);
    bead(c, side * 290, 131, 27, edge);
    bead(c, x, y, 17, edge);
  }
}

// Gentler than a cubic ease halfway up a steep slope.
const swing = (t: number, a: number, b: number) => .5 - .5 * Math.cos(Math.PI * clamp((t - a) / (b - a)));

function reaction(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("peanut", zh, en);
  const atoms = at("原子要换搭档", "For atoms to change partners");
  const loose = at("旧的得松开", "the old bonds");
  const meet = at("新的才接得牢", "and new ones");
  const half = at("正换到一半", "Halfway through");
  const weak = at("两头都不牢", "neither is holding well");
  const hard = at("最费劲", "and that's the hard part");
  const fire = at("火一烧", "A flame");
  const push = at("这道坎", "gets them over it");
  const eat = at("可你把花生", "But when you eat");
  const inside = at("身体里没有火", "there's no fire");
  const release = at("它照样", "and it still gives up");
  const help = at("帮它过坎的", "What gets it over");
  const take = at("就是这样的口袋", "a pocket like this one");

  const far = ease(t, half, 1.58), body = ease(t, eat, 1.25);
  const steps = ease(t, inside, release - inside);
  const grip = ease(t, take, .42), hold = ease(t, take + .12, .59);
  const leave = clamp(m("teatime") - 1.5, take + 1.17, take + 1.42);
  const over = swing(t, take + .59, leave);
  const clear = 1 - (1 - over) ** 2;
  const near = ease(t, help, take - help + .85);
  const zoom = 1 + .56 * near;
  camera(c, lerp(480, xAt(.76), near), 270 + 39 * hold, zoom, () => {
    c.drawImage(ground(), 0, 0, W, H);
    faded(c, far, () => landscape(c, steps, hold, body, 1 - ease(t, help - .49, .49), hold * (1 - over)));

    // With no flame the old bond springs shut. With a flame it clears the
    // pass and the two new bonds firm up on the far slope.
    const fallAt = Math.max(weak + .46, hard - .28);
    const launch = lerp(fire, push, .64);
    const fall = swing(t, fallAt, fire);
    const fly = swing(t, launch, Math.min(launch + 1.48, eat));
    const fireAt = during(t, fire, eat + .53, .48);
    flame(c, t, 222, 314, 181 * fireAt, 260 * fireAt);
    faded(c, body * (1 - ease(t, inside - .74, .62)), () => nut(c, 235, 232, .79));
    const first = lerp(release, help, .49);
    const burning = t < eat + 1.11;
    const u = burning ? .5 * (1 - fall) + fly :
      through(t, [release, 0], [first, .5], [first + .27, .5], [help + .32, .75]);
    const y = height(u, steps, hold);
    const tilt = Math.atan2(height(u + .024, steps, hold) - height(u - .024, steps, hold), 546 * .048);
    const peak = ease(t, help - .95, 1.29);
    const scale = lerp(1.04, .35 + .09 * peak - .066 * steps, far);
    const size = .37 - .16 * clear;
    const x = lerp(480, xAt(u), far);
    const top = height(.75, 1, hold) - 47;
    faded(c, grip, () => {
      c.translate(xAt(.75) - 11 * clear, top + 62 * (1 - grip) + 26 * clear);
      c.scale(size, size);
      cradle(c, grip);
    });

    const fresh = ease(t, inside - .44, .56);
    const shown = 1 - ease(t, eat + .59, .52) + fresh;
    faded(c, shown, () => {
      const forming = burning ? ease(u, .51, .16) : ease(t, take + .6, .4);
      const loosen = burning ? ease(t, loose, .89) * ease(u, .13, .33) : ease(u, .54, .21);
      const reach = loosen * ease(t, meet, .81);
      const pose = arrangement(t, loosen, reach, forming);
      const angle = tilt * .84 * (1 - grip);
      const lift = lerp(clearance(pose, u, steps, angle, scale), 47 + 74 * Math.sin(Math.PI * over), peak);
      const cy = lerp(289, y - lift, far);
      faded(c, far * (1 - grip), () => {
        line(c, `M${x} ${cy}V${y}`, edge, 1.9);
        dot(c, x, y, 6, edge);
      });
      // The cleft stays put. The products lift free together and settle
      // beyond its far lip, above the lower end of the energy curve.
      const shift = 188 * clear;
      const drop = 114 * over ** 3;
      const shrink = scale * (1 - .36 * clear);
      c.translate(x + shift, cy + drop + 2 * Math.sin(4 * t));
      c.rotate(angle);
      c.scale(shrink, shrink);
      exchange(c, pose, ease(t, atoms + .44, .65));
    });
    faded(c, 1 - ease(t, half - .12, .41), () => {
      const old = ease(t, loose, .44);
      faded(c, old, () => line(c, "M480 382V350", C.inkSoft, 2));
      say(c, tr("旧的键", "Old bond"), 480, 410, { size: 29, weight: 650, alpha: old });
      faded(c, ease(t, meet, .41), () => {
        for (const x of [158, 802]) say(c, tr("新搭档", "New partner"), x, 99, { size: 29, weight: 650 });
      });
    });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const start = m("peanut", "第三集里", "Remember the peanut");
  const atoms = m("peanut", "原子要换搭档", "For atoms to change partners");
  const room = ease(t, start, .76), close = ease(t, atoms - .32, .8);
  if (room < 1) pocket(c, t, m);
  if (close < 1) faded(c, room, () => table(c, t, m));
  faded(c, close, () => reaction(c, t, m));
}
