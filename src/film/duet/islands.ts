// The song has to come back before this boat can take anybody with it.
import { bloom, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, camera, clamp, during, ease, faded, lerp, through, wash } from "../kit";
import { bird, low, note } from "./bird-art";
import { hull, island, navy, spanner, strait, tower } from "./islands-art";
import { crossing } from "./islands-circle";
import { pond, race, trays } from "./islands-pick";

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("islands", zh, en);
  return {
    choir: at("自己的乐队", "a choir"), aerial: at("自己的塔", "a tower"),
    rise: at("有新的岛", "When a new island"), boat: at("挑一船去", "one boat"),
    song: at("只从还接得上", "that can still pick up"),
    sing: at("唱歌的", "The singers"), mend: at("修塔的", "the tower climbers"),
    go: at("一起走。", "leave together"), broken: at("没有人修塔", "An island where"),
    refused: at("就轮不到", "never chosen"), settle: at("所以", "If you want"),
    grow: at("光夸奖", "praise isn't enough"), all: at("得让整条船", "Everybody"),
    end: m("circle"),
  };
}
type Plan = ReturnType<typeof plan>;

function place(c: Pen, x: number, y: number, scale: number, flip = false) {
  c.translate(x, y);
  c.scale(flip ? -scale : scale, scale);
}

function colony(c: Pen, t: number, x: number, y: number, size: number, land: number, singers: number,
  mast: number, broken = false) {
  if (!land) return;
  c.save(); place(c, x, y, size, x > 530);
  island(c, t, land);
  faded(c, ease(mast, 0, .14), () => {
    c.beginPath(); c.rect(-180, -69 - 228 * mast, 345, 246); c.clip();
    tower(c, t, broken, 0);
  });
  faded(c, singers, () => {
    bird(c, -8, -89, 80, { t, pitch: 0 });
    bird(c, 70, -77, 78, { t: t + 3, pitch: 0 });
    if (!broken) spanner(c, 16, -103, .37, 1);
  });
  c.restore();
}

function sung(c: Pen, x: number, y: number, ink: string) {
  c.drawImage(cached("sky behind note", () => plate(64, 76, q => {
    for (let i = 0; i < 4; i++) bloom(q, 32, 38, 24 - i * 2, 29 - i * 2, C.paper, .55, 22 + i);
  })), x - 28, y - 49, 64, 76);
  note(c, x, y, 11, ink);
}

// The red last note arrives on the lead, then opens the choir's answer.
function response(c: Pen, t: number, p: Plan) {
  const u = clamp((t - p.song) / (p.sing - p.song));
  const enter = ease(u, 0, .37);
  const leave = ease(u, .48, .32);
  const x = lerp(338, 124, enter), y = 75 - 10 * Math.sin(enter * Math.PI);
  faded(c, during(u, 0, .52, .13), () => {
    line(c, `M${x + 24} ${y - 15}h41m-32 9h16`, wash(low, .6), 2.5);
    sung(c, x, y, low);
  });
  faded(c, during(t, p.song + .4 * (p.sing - p.song), p.mend + .48, .35), () => {
    sung(c, lerp(394, 411, leave), lerp(222, 198, leave), low);
    faded(c, ease(u, .61, .14), () => sung(c, 450, 174, navy));
    faded(c, ease(u, .73, .14), () => sung(c, 492, 188, navy));
  });
}

function voyage(c: Pen, t: number, p: Plan) {
  const choir = ease(t, p.choir), mast = ease(t, p.aerial);
  const call = during(t, lerp(p.song, p.sing, .25), p.sing + .35);
  c.save(); place(c, 208, 327, 1);
  // Two tiers of the same rock, with the home pair on the upper ledge.
  c.save(); c.scale(1, 1.46); island(c, t, 1); c.restore();
  faded(c, mast, () => tower(c, t, false, call));
  // Two members keep singing and mending at home.
  faded(c, choir, () => {
    bird(c, -100, -133, 73, { t, pitch: 0 });
    spanner(c, -116, -149, -.24, .86);
    bird(c, 9, -111, 76, { t, sing: call, pitch: 0 });
    faded(c, ease(t, p.go, .42), () => sung(c, 55, -140, navy));
  });
  c.restore();

  const berth = ease(t, p.boat);
  // The front row boards as one. No one crosses the birds staying behind.
  const aboard = ease(t, p.go, .78);
  const depart = p.go + .71;
  const crossing = clamp((t - depart) / (p.settle - depart));
  const u = .5 - .5 * Math.cos(Math.PI * crossing);
  const step = ease(t, p.settle + .2, 1.19);
  const x = lerp(249, 617, u) + 64 * Math.sin(Math.PI * u);
  const y = lerp(434, 478, u) + 2.1 * Math.sin(t * 2) - 74 * Math.sin(Math.PI * u);
  const talk = during(t, p.choir, p.aerial + .6);
  faded(c, choir, () => {
    for (let i = 0; i < 4; i++) {
      const fix = i < 2;
      const dx = i - 1.5;
      // Land in a row along the sloping shelf, all four bases on rock.
      const size = lerp(92, 88, aboard) - 34 * step;
      const tx = lerp(213 + dx * 86, lerp(x + 79 * dx, 665 + 51 * i, step), aboard);
      const land = 429 - i * 5 - size * 111 / 320;
      const ty = lerp(283 + i * 2, lerp(y - 76 - dx * 4 - 6 * dx ** 2, land, step), aboard)
        - 22 * (Math.sin(aboard * Math.PI) + Math.sin(step * Math.PI));
      if (!fix) faded(c, ease(t, p.sing, .45) * (1 - step), () => sung(c, tx + 30, ty - 49, navy));
      bird(c, tx, ty, size, { t: t + i, pitch: fix ? undefined : -1, sing: fix ? 0 : talk + call });
      if (fix) {
        const lift = ease(t, p.mend, .46) * (1 - step);
        // Keep the socket against the bird as it recedes.
        const angle = i ? -.04 : -.28, wrench = 1.06 + .19 * lift - .32 * step;
        spanner(c, tx - .17 * size + 22 * wrench * Math.sin(angle),
          ty - .035 * size - 22 * wrench * Math.cos(angle), angle, wrench);
      }
    }
  });
  faded(c, berth * (1 - ease(t, p.settle + 1.54, .68)), () => {
    place(c, x, y, 1.42);
    hull(c, t, Math.sin(Math.PI * u));
  });
  faded(c, talk, () => {
    for (const [i, v] of [0, -18, -7].entries()) {
      const k = ease(t, p.choir + .29 + .19 * i, .41);
      faded(c, k, () => note(c, 376 + i * 28, 227 + v - k * 18, 7.7, navy));
    }
  });
  response(c, t, p);
}

function archipelago(c: Pen, t: number, p: Plan) {
  const choir = ease(t, p.choir), mast = ease(t, p.aerial);
  // Wait for the new note to reach the high aerial before tilting down.
  const zoom = through(t, [lerp(p.song, p.sing, .39), 1], [p.sing + .37, 1.55], [p.go + .86, 1.55], [p.refused, 1]);
  camera(c, 480 - 300 * (zoom - 1), 270 + 58 * (zoom - 1), zoom, () => {
    strait(c, t);
    c.imageSmoothingQuality = "high";
    faded(c, .68, () => {
      colony(c, t, 346, 162, .29, 1, choir, mast, true);
      colony(c, t, 584, 178, .21, 1, choir, mast, true);
      colony(c, t, 22, 203, .31, 1, choir, mast, true);
    });
    colony(c, t, 784, 218, .74, 1, choir, mast, true);
    const inspect = during(t, p.broken, p.settle + .48) * (1 - ease(zoom, 1.01, .07));
    faded(c, inspect, () => {
      // At this end the new note falls away at the break in the wire.
      const k = ease(t, p.broken, p.refused - p.broken);
      const miss = ease(t, p.refused, .81);
      sung(c, 660 + 125 * k - 55 * miss, 77 + 16 * k + 24 * miss, low);
    });
    const arrival = ease(t, p.settle + 1.53, 1.83);
    colony(c, t, 743, 455, .76, ease(t, p.rise, Math.min(1.65, p.song - p.rise)), 0, arrival);
    voyage(c, t, p);
    nextVoyage(c, t, p);
  });
}

// A second pair sails left. The destination stays bare until the same
// two birds step off the boat, and only then can its tower go up.
function nextVoyage(c: Pen, t: number, p: Plan) {
  const phase = clamp((t - p.all) / (p.end - p.all));
  const sail = ease(phase, 0, .44), ashore = ease(phase, .47, .23);
  const build = ease(phase, .71, .25);
  colony(c, t, 132, 473, .5, ease(t, p.grow + .47, .94), 0, build);
  for (const [x, y, size, delay] of [[493, 274, .39, 0], [354, 356, .26, .87]]) {
    const ready = ease(phase, .72 + delay * .06, .21);
    colony(c, t, x, y, size, ease(t, p.grow + delay, .87), ready, ready);
  }
  faded(c, ease(t, p.all, .53), () => {
    const x = lerp(480, 321, sail), y = lerp(474, 496, sail) + 1.6 * Math.sin(t * 2);
    for (const side of [-1, 1]) {
      const fix = side === 1;
      c.save();
      const tx = lerp(x + side * 57, fix ? 168 : 123, ashore);
      const ty = lerp(y - 66, fix ? 438 : 429, ashore) - 37 * Math.sin(ashore * Math.PI);
      place(c, tx, ty, lerp(1.09, .46, ashore), true);
      bird(c, 0, 0, 96, { t, pitch: fix ? undefined : -1 });
      if (fix) spanner(c, -22, -26, -.31, 1.03);
      c.restore();
    }
    faded(c, 1 - ease(phase, .7, .17), () => {
      place(c, x, y, 1.09, true);
      hull(c, t, Math.sin(sail * Math.PI));
    });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const body = m("circle");
  const birds = m("pick", "还记得那些鸟吗", "Remember the birds");
  const machines = m("pick", "要是我们挑", "If we choose");
  const back = m("pick", "好在", "Luckily");
  const table = m("pick", "还有时间", "There's still time");
  type Scene = (q: Pen, time: number, moments: Moments) => void;
  const scenes: [number, Scene][] = [
    [m("islands"), q => archipelago(q, t, plan(m))], [body, crossing],
    [birds, pond], [machines, race], [back, crossing], [table, trays],
  ];
  const index = scenes.filter(([start]) => t >= start).length - 1;
  const [at, scene] = scenes[Math.max(0, index)];
  const mix = ease(t, at, .61);
  if (index <= 0 || mix === 1) return scene(c, t, m);
  // Fade the finished painting as a unit, including the ship and its contents.
  scenes[index - 1][1](c, t, m);
  const next = cached("dissolve", () => plate(960, 540, () => {}));
  const q = next.getContext("2d")!;
  q.save();
  scene(q, t, m);
  q.restore();
  faded(c, mix, () => c.drawImage(next, 0, 0, 960, 540));
}
