// From the crew's supper to the sealed fields and the air in their soil.
import { tr } from "../../i18n";
import { dot, fill, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, camera, clamp, during, ease, faded, lerp, mix, say, wash } from "../kit";
import { oxygen } from "../membrane";
import { earth } from "../replicators/doubling-art";
import { air, desert, fields, forest, frame, gallery, glass, ocean, panes, sky, supper } from "./biosphere-art";
import { foundation, section } from "./biosphere-soil";

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("biosphere", zh, en);
  return {
    eat: at("也得吃饭", "has to eat"), breathe: at("也得喘气", "and breathe"),
    take: at("得给它们带上", "you have to bring"), world: at("小小的世界", "a little world"),
    tried: at("有人试过", "People have tried"), decade: at("上世纪九十年代", "the nineteen nineties"),
    desert: at("在美国的沙漠里", "in the American desert"),
    glass: at("有个大玻璃罩子", "under glass"), people: at("八个人", "eight people"),
    trees: at("里面有树林", "a forest"), corn: at("有农田", "some fields"),
    sea: at("一小片海", "a small piece of ocean"), months: at("十六个月", "In sixteen months"),
    air: at("氧气从", "the oxygen"), full: at("百分之二十一", "twenty-one percent"),
    low: at("百分之十四", "fourteen"),
    pump: at("从外面送氧气", "oxygen had to be pumped"), walk: at("八个人才住满了", "so the eight of them"),
    years: at("两年", "the full two years"), soil: at("土里的微生物", "Microbes in the soil"),
    use: at("用掉的氧气", "were using up"), more: at("比谁想的都多", "more oxygen"),
    out: at("它们放出的", "And some of the"), carbon: at("二氧化碳", "carbon dioxide"),
    sink: at("悄悄进了", "quietly went into"), wall: at("水泥墙里", "the concrete walls"),
    stay: at("再也没出来", "never came out"), leave: at("带一个世界走", "If you take a world"),
    count: at("连墙是什么做的", "right down to what the walls are made of"),
  };
}
export type Plan = ReturnType<typeof plan>;

const { sin } = Math;
const light = mix(C.paper, C.energy, .25);

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const land = ease(t, p.tried, clamp(p.desert - p.tried, 1.6, 3.4));
  const push = p.soil + .89;
  const enter = ease(t, push, 1.33);
  const leave = ease(t, p.leave, clamp(p.count - p.leave + 1.4, 2.6, 3.7));
  const close = enter - leave, inside = clamp((close - .23) / .54);
  sky(c, t);
  if (land < 1) {
    faded(c, 1 - land, () => food(c, t, p));
  }
  if (inside < 1 && land > 0) {
    const zoom = 1 + .075 * ease(t, Math.min(p.glass, p.people), 3.7) + close * 1.39;
    const x = 480 + 235 * close, y = 270 + 122 * close;
    camera(c, x, y, zoom, () => {
      faded(c, land, () => c.drawImage(desert(), 0, 0, W, H));
      const built = ease(t, Math.min(p.glass, p.people), .74);
      faded(c, built, () => house(c, t, p, leave, push));
    });
  }
  if (inside > 0) {
    camera(c, 480, 270, 1 + .05 * close, () => section(c, t, p, inside));
  }
  names(c, t, p, push);
}

function food(c: Pen, t: number, p: Plan) {
  const back = ease(t, p.take, clamp(p.world - p.take + .63, 1.8, 3));
  const r = lerp(1160, 164, back), horizon = lerp(430, 206, back);
  earth(c, 480, horizon + r, r, -113 + (t - p.world) * 2.1, 20);
  const air = ease(t, p.breathe, .55);
  faded(c, back, () => {
    c.beginPath(); c.arc(480, horizon + r, r, 0, Math.PI * 2); c.clip();
    for (const s of [-1, 1]) {
      c.save(); c.translate(480 + 134 * s, horizon + 77); c.scale(-.38 * s, .38);
      c.drawImage(fields(), -40, -183, 350, 185);
      c.restore();
    }
  });
  camera(c, 480, 270 + 170 * back, 1 - .67 * back, () => {
    c.save(); c.translate(480, 287);
    supper(c, t, ease(t, p.eat, .69), air);
    c.restore();
    faded(c, air, () => {
      for (const s of [-1, 1]) {
        const k = ((t - p.breathe) * .76 + .1) % 1;
        faded(c, sin(Math.PI * k), () =>
          oxygen(c, 480 + s * (53 + 81 * k), 66 + 76 * k, 17, { angle: s * .59 }));
      }
      say(c, tr("氧气", "Oxygen"), 480, 103, { size: 29, weight: 660, color: C.paper, halo: false, alpha: 1 - back });
    });
  });
}

function house(c: Pen, t: number, p: Plan, leave: number, push: number) {
  const trees = ease(t, p.trees, .68), farm = ease(t, p.corn, .69);
  const pool = ease(t, p.sea, .66), crew = ease(t, p.people, .65);
  const drop = lost(t, p), refill = ease(t, p.pump + .22, 1.32);
  c.save(); c.clip(glass);
  c.fillStyle = mix(C.water, C.membrane, .32);
  c.fillRect(94, 138, 706, 284);
  faded(c, 1 - .78 * drop * (1 - refill), () => c.drawImage(air(), 90, 130, 700, 290));
  faded(c, trees, () => c.drawImage(forest(), 96, 150, 362, 263));
  faded(c, farm, () => c.drawImage(fields(), 419, 228, 344, 186));
  faded(c, pool, () => ocean(c, t));
  faded(c, 1 - .9 * trees, () => c.drawImage(panes(), 90, 130, 700, 290));
  c.restore();
  c.drawImage(frame(), 85, 100, 810, 361);
  faded(c, during(t, p.air, push + .54), () => thinning(c, t, drop * (1 - .5 * refill)));
  faded(c, crew * (1 - ease(t, push + .18, .54)), () => {
    const door = ease(t, p.years, .54);
    gallery(c, t, drop * (1 - refill), door, clamp((t - p.years - .54) / .94));
  });
  faded(c, during(t, p.pump, p.walk + 1.28), () => {
    line(c, "M103 264V213H216V238", C.ink, 14);
    line(c, "M103 264V213H216V238", C.water, 9);
    for (let i = 0; i < 4; i++) dot(c, 106 + 108 * ((t + i * .25) % 1), 213, 4, C.membrane);
    const tank = "M77 356V267Q78 245 104 245Q130 245 130 267V356Z";
    fill(c, tank, C.water); line(c, tank, C.ink, 3);
    say(c, "O₂", 104, 300, { size: 26, weight: 740, halo: false });
    for (let i = 0; i < 2; i++) {
      const k = (t + i * .5) % 1;
      faded(c, sin(Math.PI * k), () => oxygen(c, 217 + 60 * k, 235 + 33 * k, 11, { angle: k }));
    }
  });
  faded(c, leave, () => foundation(c, t, ease(t, p.count, .88)));
}

function lost(t: number, p: Plan) {
  const start = lerp(p.full, p.low, .56);
  return ease(t, start, p.low + .49 - start);
}

// One pair for each percentage point. A third of the pairs disappear.
const pairs = [
  [296, 172], [344, 180], [258, 228], [373, 221], [411, 249], [190, 287], [400, 283],
  [439, 309], [467, 285], [515, 280], [546, 269], [582, 289], [618, 311], [666, 269],
  [697, 249], [726, 278], [691, 301], [490, 315], [433, 336], [374, 311], [547, 311],
];
function thinning(c: Pen, t: number, drop: number) {
  pairs.forEach(([x, y], i) => {
    const gone = i % 3 === 0 ? clamp(drop * 1.25 - i / 72) : 0;
    faded(c, 1 - gone, () => {
      c.translate(x + 5 * sin(t + i), y + 4 * sin(i + t * 1.23) + gone * 10);
      c.rotate(i + t * .4);
      for (const dx of [-4.9, 4.9]) dot(c, dx, 0, 7.1, C.paper);
      oxygen(c, 0, 0, 6);
    });
  });
}

function names(c: Pen, t: number, p: Plan, push: number) {
  const type = { size: 25, weight: 610, color: C.paper, halo: false };
  faded(c, ease(t, p.decade, .56), () => {
    const label = tr("生物圈二号，亚利桑那，1991–1993", "Biosphere 2, Arizona, 1991–1993");
    c.fillStyle = wash(C.ink, .78 * ease(t, p.soil, .7));
    c.fillRect(30, 17, 394, 34);
    say(c, label, 49, 37, { ...type, size: 22, align: "left" });
  });
  faded(c, during(t, p.months, push + .18), () => {
    const years = ease(t, p.years, .36);
    say(c, tr("16 个月", "16 months"), 175, 94, { ...type, size: 32, alpha: 1 - ease(t, p.pump) });
    say(c, tr("两年", "2 years"), 175, 94, { ...type, size: 34, alpha: years });
    faded(c, ease(t, p.air), () => {
      const gas = 1 - ease(t, p.pump, .4);
      say(c, "O₂", 374, 93, { ...type, size: 35, alpha: gas });
      const large = { ...type, size: 54, weight: 700 };
      say(c, "21%", 483, 92, { ...large, alpha: ease(t, p.full, .43) * gas });
      faded(c, ease(t, p.low, .4) * gas, () => {
        line(c, "M563 93H608m-11-10 11 10-11 10", C.paper, 4);
        say(c, "14%", 690, 92, { ...large, color: light });
      });
      say(c, tr("从外面送氧气", "Oxygen from outside"), 564, 93, { ...type, size: 34, alpha: ease(t, p.pump + .38, .38) });
      // The supply lifts the reading without implying a return to 21%.
      c.translate(844, 96);
      for (let i = -5; i <= 5; i++) {
        c.save(); c.rotate(.24 * i); line(c, "M0 -60V-50", light, 3); c.restore();
      }
      c.rotate(.89 - 1.8 * lost(t, p) + .99 * ease(t, p.pump + .24, 1.38));
      line(c, "M0 5V-50", C.energy, 6); dot(c, 0, 0, 8, light);
    });
  });
}
