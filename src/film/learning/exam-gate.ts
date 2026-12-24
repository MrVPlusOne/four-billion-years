import { tr } from "../../i18n";
import { dot, fill, line, plate, type Pen } from "../../sims/illustration";
import { tCell } from "../cells";
import { edge, oval, pale } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, drawn, during, ease, faded, lerp, ring, say, wash } from "../kit";
import { blue, candidate, rust, tray, wall, water } from "./exam-art";

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("fewpass", zh, en);
  return {
    hundred: at("一百个考生", "Out of a hundred"), usually: at("通常只有", "usually only"),
    pass: at("三到五个", "three to five"),
    grip: at("抓着自己人", "Most that grab"), fail: at("多半淘汰", "are out."),
    miss: at("什么都抓不住", "Any that can't"), die: at("也淘汰", "are out too"),
    holder: at("样本是放在", "The samples come"), future: at("将来的敌人", "and later on"),
    feel: at("连托盘都摸不到", "If they can't even feel"), useless: at("留着也没用", "they're no use"),
    contact: at("只有轻轻碰得到", "Only those that touch"), loose: at("又放得开的", "and can let go"),
    work: at("才能上岗", "get the job"),
  };
}
type Plan = ReturnType<typeof plan>;

// An example of four in a hundred. Keep the other places visible as
// empty rings so the denominator can still be counted at the end.
const graduates = [7, 31, 65, 88];
const green = edge(C.ok);

function roll(c: Pen, t: number, p: Plan) {
  const dotCell = cached("young", () => plate(34, 34, q => tCell(q, 17, 17, 23)));
  const focus = ease(t, p.grip, .86) * (1 - ease(t, p.loose, 1.12));
  const pass = ease(t, p.pass, .55);
  for (let i = 0; i < 100; i++) {
    const col = i % 10, row = Math.floor(i / 10);
    const enter = ease(t, p.hundred + .068 * row + .009 * col, .7);
    const x = 79 + col * 36, y = 63 + row * 35 + 110 * (1 - enter);
    const passed = graduates.includes(i);
    const fade = ease(t, p.pass + .038 * row, .67);
    faded(c, enter * (1 - .36 * focus), () => {
      if (!passed) {
        line(c, oval(x, y, 10), wash(C.machine, fade * .52), 1.41);
        faded(c, 1 - fade, () => c.drawImage(dotCell, x - 17, y - 17, 34, 34));
      } else {
        c.drawImage(dotCell, x - 17, y - 17, 34, 34);
        faded(c, fade, () => {
          fill(c, oval(x, y, 14), pale(C.ok, .5));
          line(c, oval(x, y, 14), green, 2);
          dot(c, x, y, 9, C.ok);
        });
      }
    });
  }
  faded(c, ease(t, p.hundred), () => {
    const x = 241 + ease(t, p.usually, .46) * 69;
    const text = { size: 54, weight: 710, halo: false };
    say(c, "100", x, 443, text);
    faded(c, pass * ease(t, p.usually + .29, .36), () => {
      say(c, "3–5", 172, 443, { ...text, color: green });
      line(c, "M253 418L232 464", C.ink, 3.4);
    });
  });
}

export function graduation(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const move = ease(t, p.hundred, 1.44), enlarge = ease(t, p.grip, .81);
  const x = lerp(480 + 195 * move, 480, enlarge);
  const z = lerp(4.24 - .32 * move, 4.21, enlarge);
  const y = 153 - 25 * enlarge;
  water(c, t);
  faded(c, 1 - enlarge, () => roll(c, t, p));
  wall(c, t, x, y - 27 * z, 486);
  tray(c, x, y, z, "insulin");
  const label = { size: 30, weight: 680 };
  say(c, tr("T 细胞", "T cell"), x - 192, 367, { ...label, size: 26, color: blue,
    alpha: ease(move, .83, .17) * (1 - enlarge) });

  // The script names the tight grip first. Keep the tray and sample
  // fixed while each of the three receptors comes up for its turn.
  const tight = ease(t, p.grip, Math.min(.69, (p.fail - p.grip) * .5));
  const out = ease(t, p.fail, .87);
  faded(c, 1 - out, () => {
    const v = y + 48 * (1 - tight) + 105 * out;
    candidate(c, t, x, v, z * (1 - .45 * out), "insulin", 0, tight);
    const mark = ease(t, p.grip + .5);
    faded(c, mark, () => ring(c, x, y + 12, 86, 53, mark, rust));
  });
  const missed = ease(t, p.miss, .61), away = ease(t, p.useless, .84);
  const second = during(t, p.holder, p.feel + .78, .78);
  faded(c, missed * (1 - away) * (1 - second), () => {
    const v = y + 119 - 42 * missed + 46 * second + 86 * away;
    candidate(c, t + 2, x, v, z * (1 - .46 * away), "miss");
  });
  const exit = during(t, p.fail, p.miss + .26) + during(t, p.die, p.holder + .65)
    + during(t, p.useless, p.contact + .21);
  say(c, tr("淘汰", "Eliminated"), 208, 299, { ...label, color: rust, alpha: exit });
  faded(c, ease(t, p.holder, .6), () => {
    say(c, tr("托盘", "Tray"), 232, 118, label);
    drawn(c, "M282 118L398 93", 121, ease(t, p.holder), C.ink, 2.3);
  });

  faded(c, during(t, p.future, p.feel + .32), () => {
    ring(c, x, y - 41, 105, 45, ease(t, p.future), blue);
  });
  const touch = ease(t, p.contact, Math.min(.64, .5 * (p.loose - p.contact)));
  const release = ease(t, p.loose, .74);
  faded(c, ease(t, p.contact, .41), () => {
    // The tips of the green scoop and the two corners of the tray are
    // both at (±18,1). Pause at exact contact before dropping away.
    const v = y + 79 * (1 - touch) + 69 * release;
    candidate(c, t + 5, x, v, z, "light");
    for (const side of [-1, 1]) {
      const contact = during(t, p.contact + .54, p.loose + .2, .26);
      faded(c, contact, () => ring(c, x + side * 18 * z, y + z, 20, 20, contact, green));
    }
  });
  say(c, tr("上岗", "Pass"), 741, 308, { ...label, color: green, size: 40, alpha: ease(t, p.work, .46) });
}
