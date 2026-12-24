// Galileo, Discorsi (1638), second day. Trace of both bones from Fig. 27,
// public domain. galileoandeinstein.phys.virginia.edu/lectures/scaling_files/image002.jpg
import { brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { tr } from "../../i18n";
import { C, cached, drawn, ease, faded, mix, say, wash } from "../kit";

const ink = mix(C.ink, C.proton, .09);
const small = "M161 39Q163 15 179 30C194 44 258 35 280 27Q295 19 298 10Q310 1 316 12Q321 22 311 25Q308 12 304 24Q309 41 297 47L285 38C263 38 247 59 205 52Q177 48 175 57Q157 64 153 49Q151 38 161 39Z";
const large = `M128 99C162 119 207 106 269 110C321 114 342 112 365 95C387 80 396 52 436 47
  C468 42 498 68 486 110C479 136 453 150 427 152C399 154 400 189 417 197C450 210 466 255 435 280
  C417 297 374 299 360 270Q347 249 319 251C250 256 215 272 152 250Q129 244 116 263
  C98 286 47 280 24 254C7 235 1 181 9 145C19 96 74 62 119 94Z`;

function engraving() {
  return cached("fig-27", () => plate(755, 450, c => {
    c.scale(1.5, 1.5);
    const rand = brushRandom(671);
    const p = new Path2D(large);
    c.save();
    c.clip(p);
    fill(c, p, mix(C.paper, C.energy, .09));
    fill(c, "M3 149Q0 273 104 234C132 211 283 240 354 235Q379 250 403 262Q451 256 414 210L392 191L405 147L455 132L500 78V300H0Z", wash(ink, .53));
    // Each cut turns with the swelling at the ends of the shaft.
    for (let i = 0; i < 12; i++) {
      const u = i * 3.1;
      line(c, `M${3 + u} 189C${3 + u} ${80 + u} 88 ${62 + u} 123 ${97 + u}
        C162 ${122 + u} 218 ${104 + u * .8} 291 ${110 + u * .8}
        C389 ${119 + u * .55} 376 ${54 + u * .83} 435 ${46 + u * .81}Q${459 + u * .2} ${43 + u} ${478 - u * .48} ${61 + u}`, ink, 1.83 + rand() * .76);
      line(c, `M${5 + u} 155C${1 + u} ${283 - u} 79 ${301 - u} 121 ${256 - u}
        C142 ${236 - u} 199 ${274 - u} 282 ${254 - u * .73}
        Q349 ${245 - u * .5} 361 ${270 - u * .74}C391 ${311 - u} ${474 - u} ${289 - u * .35} ${443 - u * .54} 227`, ink, 2.05 + rand() * .7);
    }
    for (let i = 0; i < 8; i++) {
      const u = i * 3.8;
      line(c, `M450 ${47 + u}C${519 - u * 2} ${65 + u} ${492 - u} ${148 - u} 423 ${153 - u * .83}C${401 - u} ${154 - u} ${393 - u} ${183 + u * .6} ${418 - u} ${199 + u * .51}Q${464 - u} 225 ${441 - u} 266`, ink, 2.4);
    }
    for (let i = 0; i < 90; i++) {
      const x = 42 + 3.86 * i, y = 205 + 6 * rand() + 19 * Math.max(0, (x - 320) / 58);
      const high = x < 81 ? 176 + (x - 42) * .8 : y;
      line(c, `M${x} ${high}q3 22 17 ${34 + 9 * rand()}`, ink, 1.5 + rand());
    }
    for (let i = 0; i < 30; ++i) {
      const r = 2 + (i / 30) ** 2 * 26;
      line(c, `M${284 + i * 4} ${172 - r}q-2 ${r * .56} 2 ${r * 2}`, ink, 1.9);
    }
    for (let i = 0; i < 8; i++) line(c, `M${124 + i} ${120 + 4 * i}l${61 - i * 7} -1`, ink, 2.3);
    grain(c, p, .18);
    c.restore();
    line(c, p, ink, 4.9);
    const q = new Path2D(small);
    fill(c, q, mix(C.paper, C.energy, .09));
    c.save();
    c.clip(q);
    line(c, "M153 46Q165 57 182 49Q221 55 244 49L302 36M282 38L302 47M175 32L164 39", ink, 7.8);
    for (let i = 0; i < 35; i++) line(c, `M${174 + i * 3.5} ${42 + Math.sin(i * .15) * 3}l2 13`, ink, 1.38);
    c.restore();
    line(c, small, ink, 4.1);
  }));
}

export function bones(c: Pen, t: number, start: number, author: number) {
  const k = ease(t, start, 1.17);
  c.save();
  c.translate(145, 23);
  c.scale(1.34, 1.34);
  drawn(c, small, 441, k * 2.6, ink, 3.2);
  drawn(c, large, 1550, (k - .21) / .79, ink, 3.2);
  faded(c, ease(t, start + .5, .77), () => c.drawImage(engraving(), 0, 0, 503, 300));
  c.restore();
  say(c, tr("伽利略", "Galileo") + "   ·   1638", 480, 455, { size: 33, weight: 600, alpha: ease(t, author) });
}
