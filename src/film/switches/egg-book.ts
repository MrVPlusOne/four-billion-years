// Put the closed book into an egg, and what is waiting there opens it again.
import { tr } from "../../i18n";
import { dot, line, type Pen } from "../../sims/illustration";
import { nucleus } from "../cells";
import { blue } from "../cells-art";
import type { Moments } from "../film";
import { C, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { machine } from "../molecules";
import { egg } from "./brush-egg";
import { signal } from "./lunch-art";
import { book } from "./recap-art";

const { sin, cos, PI } = Math;

export function opened(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("cytoplasm", zh, en);
  const start = m("cytoplasm"), proteins = at("蛋白质和信号", "proteins and signals"), signals = at("和信号", "and signals");
  const dock = at("它们把", "They opened"), open = at("又翻开了", "book again"), so = at("所以，", "So whether"), where = at("书放在哪里", "where the book is");
  const enter = ease(t, start, .7), go = ease(t, start + .3, 1.5), away = ease(t, so + .2, 1.6);
  faded(c, enter, () => c.drawImage(ground(), 0, 0, 960, 540));
  const by = lerp(lerp(258, 254, go), 238, away), z = lerp(1, .6, away);
  faded(c, go, () => {
    c.translate(480, by);
    c.scale(z, z);
    egg(c, 0, 48, 372, 0, 1);
    nucleus(c, 0, 0, 290, { t });
    dot(c, 0, 0, 121, wash(C.water, .7));
    stream(c, t, proteins, signals, dock, open);
  });
  const ink = { size: 24, weight: 640, color: blue };
  faded(c, during(t, proteins, so + .2), () => {
    machine(c, 99, 85, 70, { t, shape: "round" });
    say(c, tr("蛋白质", "Proteins"), 99, 137, ink);
  });
  faded(c, during(t, signals, so + .2), () => {
    signal(c, 861, 85, 43);
    say(c, tr("信号", "Signals"), 861, 137, ink);
  });
  faded(c, enter, () => {
    c.translate(480, by);
    const size = lerp(2.35, .98, go) * z;
    c.scale(size, size);
    book(c, "eye", clamp((t - open + .25) / 1.1));
  });
  // Not the book has changed, but where it lies.
  faded(c, ease(t, where - .2, .6), () => {
    const rim = new Path2D();
    rim.arc(480, by + 48 * z, 372 * z + 9, 0, 2 * PI);
    line(c, rim, mix(C.selfish, C.ink, .1), 5);
  });
}

// Proteins and signals drift in the egg. Once the nucleus is there, they close in on it.
function stream(c: Pen, t: number, proteins: number, signals: number, dock: number, open: number) {
  for (let i = 0; i < 26; i++) {
    const from = i % 2 ? signals : proteins, a = 2.4 * i, far = 146 + 13 * (i % 9);
    const at = lerp(dock - .2, open + .5, i / 26), k = i < 18 ? ease(t, at - .9, 1.2) : 0;
    const r = lerp(far + 12 * sin(.7 * t + i), 84, k), b = a + .05 * t;
    faded(c, ease(t, from + .03 * i, .5) * (1 - ease(k, .8, .2)), () => {
      c.translate(1.3 * r * cos(b), 8 + r * sin(b));
      c.rotate(b + .3 * t % (2 * PI));
      if (i % 2) signal(c, 0, 0, 29);
      else machine(c, 0, 0, 50 + 8 * cos(i), { t: t + i, shape: i % 4 ? "round" : "double" });
    });
  }
}
