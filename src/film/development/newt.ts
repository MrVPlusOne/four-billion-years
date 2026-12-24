// Follow the same little patch from the infolding lip to the host's belly.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { egg } from "../../sims/organizer";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { graft, twins } from "./newt-art";

const brown = mix(C.ink, C.energy, .38);
const amber = mix(C.energy, C.paper, .71);
const glass = mix(C.membrane, C.ink, .52);
const radius = 181;
const angle = .64;

function water(c: Pen, t: number, rim: number, size: number) {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  c.drawImage(cached("pool", () => plate(960, 540, q => {
    const rnd = brushRandom(1252);
    for (let i = 0; i < 34; i++) {
      const x = rnd() * 1040, y = rnd() * 540;
      const away = Math.hypot(x - 480, 1.45 * (y - 270));
      bloom(q, x, y, 75 + 210 * rnd(), 50 + 120 * rnd(),
        away < 390 ? C.paper : mix(C.ok, C.membrane, .55), away < 390 ? .29 : .08, 61 + i);
    }
    grain(q, new Path2D("M0 0H960V540H0Z"), .09);
  })), 0, 0, 960, 540);
  faded(c, rim, () => {
    c.translate(480, 260);
    c.scale(size, size);
    const lip = oval(0, 0, 521, 365);
    line(c, lip, wash(glass, .13), 22);
    line(c, lip, wash(C.card, .67), 13);
    for (const d of [-12, -6, 11, 20]) line(c, oval(0, 0, 521 + d, 365 + d), wash(glass, .4), 1.3);
  });
  const rnd = brushRandom(591);
  for (let i = 0; i < 72; i++) {
    const x = (rnd() * 1000 + 4 * t) % 1000 - 20, y = rnd() * 560 + 6 * Math.sin(t * .53 + i);
    dot(c, x, y, .55 + rnd() ** 3 * 2.1, wash(i % 3 ? glass : C.card, i % 3 ? .16 : .72));
  }
}

// Keep the lecture's blastomeres and ochre/slate pair. The fold is seen
// obliquely, with the margin rolling under along the side nearer the pole.
function embryo(pale: boolean) {
  return cached("gastrula" + pale, () => plate(370, 370, q => {
    q.translate(185, 185);
    const shell = oval(0, 0, 178.5), ink = pale ? brown : C.ink;
    q.drawImage(egg(pale), -radius, -radius, 2 * radius, 2 * radius);
    q.clip(shell);
    bloom(q, -55, -98, 150, 129, pale ? C.card : C.membrane, pale ? .48 : .34, 13);
    bloom(q, 69, 97, 129, 122, ink, pale ? .08 : .19, 11);
    bloom(q, -101, -84, 111, 71, C.paper, pale ? .41 : .16, 93);
    const rnd = brushRandom(131);
    for (let i = 0; i < 3000; i++) {
      const x = 362 * rnd() - 181, y = 362 * rnd() - 181;
      dot(q, x, y, .22 + 1.6 * rnd() ** 3, wash(i % 6 ? ink : C.paper, rnd() * .35));
    }
    grain(q, shell, .19);
    // Gather the short engraving cuts on the dim side of the sphere.
    for (let i = 0; i < 27; i++) {
      const arc = new Path2D();
      arc.arc(0, 0, 176 - 2.15 * i, -.53 + .051 * i, 1.97 - .025 * i);
      line(q, arc, wash(ink, .35 - .012 * i), .79);
    }
    q.rotate(angle);
    // A dark recess under a rolled row of cells. The needle lifts
    // this near edge, leaving the opening itself behind.
    const lip = pale ? amber : mix(C.machine, C.ink, .21);
    const edge = pale ? brown : "#101923";
    bloom(q, 3, -111, 94, 39, edge, .42, 24);
    fill(q, "M-80 -82C-56 -135 44 -147 80 -84Q45 -106 7 -98Q-51 -100 -80 -82Z", edge);
    fill(q, "M-79 -82Q-28 -115 22 -105Q57 -101 80 -84Q48 -91 23 -86Q-34 -91 -79 -82", wash(lip, .68));
    const fold = "M-80 -82C-70 -124 -28 -145 12 -141Q63 -136 80 -84C40 -131 -34 -122 -80 -82Z";
    fill(q, fold, lip);
    line(q, fold, wash(edge, .8), 1.7);
    for (let i = -8; i <= 8; i++) {
      const x = 9 * i, y = -140 + .008 * x * x;
      line(q, `M${x} ${y - 5}q${-i * .73} 6 ${-i * 1.1} ${13 + 7 * rnd()}`, wash(edge, .64), 1.4);
      dot(q, x * .94 + 4, y + 7, 2.4, wash(edge, .71));
      line(q, `M${x} ${-99 + x * x * .003}l${-i * .45} ${6 + 8 * rnd()}`, wash(edge, .53), 1.3);
    }
  }));
}

function tools(c: Pen, x: number, y: number, tilt: number, slice: number, needle: number, hair: number) {
  // Both tools enter from above. The hair bends back under the patch.
  c.save();
  const end = -Math.PI * (.51 + .49 * slice);
  const dx = 29 * Math.cos(end), dy = 16 * Math.sin(end);
  const cos = Math.cos(tilt), sin = Math.sin(tilt);
  c.translate(x + dx * cos - dy * sin - 366 * (1 - needle), y + dx * sin + dy * cos - 370 * (1 - needle));
  const point = "M0 0Q-55 -37 -153 -103L-830 -563L-808 -594L-144 -118Q-61 -53 0 0Z";
  fill(c, point, wash(C.water, .86));
  line(c, point, glass, 1.8);
  fill(c, "M-8 -6L-819 -566L-821 -579L-155 -111Z", wash(C.membrane, .34));
  line(c, "M-64 -48L-811 -577", C.card, 3.5);
  line(c, "M-23 -16L-808 -555", wash(glass, .73), .77);
  c.restore();
  c.save();
  c.translate(x + 26 * cos + 309 * (1 - hair), y + 26 * sin + 4 - 397 * (1 - hair));
  const strand = "M-7 0C24 12 54 -36 86 -81C168 -199 293 -244 655 -404";
  line(c, strand, wash(C.paper, .66), 5);
  line(c, strand, brown, 3.1);
  line(c, strand, C.ink, 1.55);
  c.restore();
}

function surgery(c: Pen, t: number, m: Moments, size: number) {
  const b = (zh: string, en: string) => m("beads", zh, en);
  const pale = b("一颗浅", "One is pale"), dark = b("一颗深", "and one is dark");
  const year = b("一九二一年", "In nineteen twenty-one"), name = b("希尔德·曼戈尔德", "Hilde Mangold");
  const needle = b("玻璃针", "glass needle"), hair = b("一根头发", "a fine hair");
  const cut = b("切下一小块", "cut a tiny piece"), carry = b("放到了", "and set it into");
  const belly = b("肚子那一边", "on the belly side"), ask = m("graft");
  // In English the needle follows the name almost immediately. Keep the
  // caption on bare water until the instrument has actually entered.
  const move = Math.max(needle - .4, name + 1.78);
  const close = ease(t, move, clamp(cut - move + .1, 1.5, 2.67));
  const follow = ease(t, carry + .12, ask - carry - .12);
  const arrive = Math.min(ask - 1.32, belly + .74);
  const take = ease(t, cut + .53, carry - cut - .22);
  const k = clamp((t - carry) / (arrive - carry));
  const transfer = .5 - .5 * Math.cos(k * Math.PI);
  const mend = ease(t, ask, 1.86), free = ease(t, arrive + .12, .85);
  const drift = 1 - ease(t, needle - 1.4, 1.5);
  const dx = 264 + 5 * drift * Math.cos(t * .52), dy = 248 + 4 * drift * Math.sin(t * .82);
  const hx = 696 + 5 * drift * Math.sin(t * .76), hy = 248 - 6 * drift * Math.cos(t * .47);
  const x = dx + Math.sin(angle) * 133, y = dy - Math.cos(angle) * 133;
  const u = hx - Math.sin(angle) * 120, v = hy + Math.cos(angle) * 120;
  const zoom = lerp(size + .53 * close, 1.17, follow);
  const cameraX = lerp(480 - 83 * close, hx, follow), cameraY = lerp(270 - 61 * close, hy + 9, follow);

  camera(c, cameraX, cameraY, zoom, () => {
    faded(c, 1 - follow, () => {
      c.drawImage(embryo(true), dx - 185, dy - 185, 370, 370);
      const wound = oval(x, y, 30, 17, angle);
      faded(c, take, () => {
        fill(c, wound, brown);
        line(c, wound, C.inkSoft, 1.7);
        fill(c, oval(x - 4, y + 3, 27, 13, angle), mix(amber, brown, .64));
        for (let i = -3; i <= 3; i++) {
          line(c, `M${x + 5 * i} ${y + 4 * i}l-6 8`, wash(brown, .85), 1.3);
        }
      });
    });
    c.drawImage(embryo(false), hx - 185, hy - 185, 370, 370);
    const seat = oval(u, v, 34, 21, angle);
    faded(c, ease(transfer, .42, .42) * (1 - mend), () => {
      fill(c, seat, C.ink);
      line(c, seat, wash(C.water, .6), 1.7);
    });

    const gx = lerp(x + take * 49, u, transfer), gy = lerp(y - take * 34, v, transfer) - 24 * Math.sin(transfer * Math.PI);
    const slice = ease(t, cut, .54);
    const tilt = angle - .47 * Math.sin(transfer * Math.PI) - .21 * take * (1 - transfer);
    if (slice > 0 && slice < 1) {
      const cutEdge = new Path2D();
      cutEdge.ellipse(x, y, 30, 17, angle, -Math.PI * .51, -Math.PI * (.51 + .49 * slice), true);
      line(c, cutEdge, C.ink, 2.5);
    }
    faded(c, slice, () => {
      c.translate(gx, gy);
      c.rotate(tilt);
      c.scale(1 - .06 * mend, 1 - .2 * mend);
      graft(c);
    });
    const holding = 1 - free;
    tools(c, gx, gy, tilt, slice, holding * through(t, [needle - .49, 0], [Math.min(hair, needle + .62), .89], [cut, 1]),
      holding * ease(t, hair - .39, Math.min(1.27, cut - hair + .45)));
  });

  const tag = { size: 23, weight: 610 };
  const clear = 1 - ease(t, year + .42, .46);
  say(c, tr("浅色", "Pale"), 264, 462, { ...tag, color: brown, alpha: ease(t, pale, .42) * clear });
  say(c, tr("深色", "Dark"), 696, 462, { ...tag, color: glass, alpha: ease(t, dark, .42) * clear });
  const out = 1 - ease(t, move + .08, .36);
  const room = ease(t, name - .56, .56);
  say(c, "1921", 480 - 133 * room, 457, { size: 32, weight: 660, alpha: ease(t, year + .37, .49) * out });
  say(c, tr("希尔德·曼戈尔德", "Hilde Mangold"), 541, 457, { size: 28, weight: 590, alpha: ease(t, name, .45) * out });
  faded(c, during(t, belly, ask + 2.32, .42), () => {
    const px = 480 + zoom * (u - cameraX), py = 270 + zoom * (v - cameraY);
    const label = px - 112 - 180 * (1 - follow) + 40 * ease(t, ask, .7);
    const leader = `M${px - 27} ${py + 12}L${label + 9} 430h-18`;
    line(c, leader, C.paper, 5);
    line(c, leader, C.ink, 1.6);
    say(c, tr("肚子这一侧", "Belly side"), label, 459, tag);
  });
}

// Let a wash of cloudy water drift over the specimen while time passes.
// No part of the future outline is on the plate until the voice answers.
function veil(c: Pen, t: number, m: Moments) {
  const days = ease(t, m("graft") + 1.33, 3.45);
  const light = Math.cos(1.76 * (t - m("graft")));
  const fog = cached("fog", () => plate(680, 580, q => {
    bloom(q, 340, 290, 277, 272, C.water, .8, 42);
    bloom(q, 374, 237, 204, 222, C.water, .74, 87);
    bloom(q, 260, 360, 200, 189, mix(C.water, C.machine, .24), .6, 68);
    grain(q, oval(340, 290, 242), .19);
  }));
  faded(c, days * (.8 + .11 * light), () => c.drawImage(fog, 145 + 35 * Math.sin(t * .65), -23, 680, 580));
}

export function paint(c: Pen, t: number, m: Moments) {
  const reveal = ease(t, m("twin") + .19, .96);
  const near = ease(t, m("beads", "玻璃针", "glass needle") - .4, 1.9);
  const size = .89 + .11 * ease(t, m("beads") - .32, m("beads", "一颗浅", "One is pale") - m("beads") + .61);
  water(c, t, 1 - near, size);
  faded(c, 1 - reveal, () => surgery(c, t, m, size));
  if (t > m("graft") && reveal < 1) faded(c, 1 - reveal ** 3, () => veil(c, t, m));
  faded(c, reveal, () => twins(c, t, m));
}
