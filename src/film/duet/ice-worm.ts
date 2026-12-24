// In a drop under the microscope. The tail follows exactly the track of the
// head, keeping the cuticle, the pharynx and every grain in the gut together.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { microscope } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { face, seasons, years } from "./ice-ground";

const { cos, sin, PI } = Math;
const amber = mix(C.proton, C.energy, .57), honey = mix(C.energy, C.paper, .59);
const umber = mix(C.proton, C.ink, .66), lake = mix(C.membrane, C.reporterA, .57);
const indigo = mix(lake, C.ink, .62);

// Curl from the course cover, based on the NHGRI micrograph (public domain)
// and the taper in Izmi Gigavista's view of a nematode (CC0).
// https://commons.wikimedia.org/wiki/File:Enlarged_c_elegans.jpg
// https://commons.wikimedia.org/wiki/File:Arthrobotrys_triple_ring.jpg
const N = 180, wavelength = 141;
function track() {
  const axis = document.createElementNS("http://www.w3.org/2000/svg", "path");
  axis.setAttribute("d", `M74-52C123 0 96 124 246 81C357 49 412 99 504 116
    C594 131 652 175 658 242C667 336 566 379 477 440C406 489 338 471 251 437
    C145 396 105 339 122 268C139 198 205 185 279 234S473 358 503 217`);
  const length = axis.getTotalLength();
  const curl = Array.from({ length: N + 1 }, (_, i) => {
    const { x, y } = axis.getPointAtLength(length * i / N);
    return { x: (74 - x) / length, y: (y + 52) / length };
  });
  // A travelling S bend joins the photograph's contour at the head.
  const path = [curl[0]];
  for (let i = 0; i < wavelength; i++) {
    const angle = -.84 * cos(2 * PI * i / wavelength);
    path.push({ x: path[i].x + cos(angle) / N, y: path[i].y + sin(angle) / N });
  }
  return (s: number) => {
    if (s >= N) return curl[N];
    if (s < 0) {
      const n = Math.floor(-s / wavelength);
      const v = -s - n * wavelength, i = Math.floor(v);
      return { x: lerp(path[i].x, path[i + 1].x, v - i) + n * path[wavelength].x,
        y: lerp(path[i].y, path[i + 1].y, v - i) + n * path[wavelength].y };
    }
    const i = Math.floor(s);
    return { x: lerp(curl[i].x, curl[i + 1].x, s - i), y: lerp(curl[i].y, curl[i + 1].y, s - i) };
  };
}
const at = track();

export function worm(c: Pen, x: number, y: number, length: number, distance: number, angle = 0) {
  const pts = Array.from({ length: N + 1 }, (_, i) => at(i - distance * N));
  const mid = (axis: "x" | "y") => {
    const values = pts.map(p => p[axis]);
    return (Math.min(...values) + Math.max(...values)) / 2;
  };
  const cx = mid("x"), cy = mid("y");
  const body = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)];
    const t = Math.atan2(b.y - a.y, b.x - a.x);
    const r = (23 + 3 * sin(i * .033 - 1.4)) * (1 - .67 * Math.exp(-i / 14)) * (1 - Math.exp((i - N) / 10));
    return { x: 1000 * (p.x - cx), y: 1000 * (p.y - cy), r, t, nx: -sin(t), ny: cos(t) };
  });
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(length / 1000, length / 1000);
  function band(a: number, b: number, start = 0, end = N) {
    const p = new Path2D();
    for (const side of [1, -1]) {
      for (let i = start; i <= end; i++) {
        const pt = body[side > 0 ? i : end + start - i], d = pt.r * (side > 0 ? a : b);
        p.lineTo(pt.x + pt.nx * d, pt.y + pt.ny * d);
      }
    }
    if (!start && a === -1 && b === 1) {
      const h = body[0];
      p.arc(h.x, h.y, h.r, h.t + PI / 2, h.t + 3 * PI / 2);
    }
    p.closePath();
    return p;
  }
  const cuticle = band(-1, 1);
  fill(c, cuticle, honey);
  fill(c, band(-.87, .84), wash(amber, .68));
  fill(c, band(-.61, .23), wash(C.proton, .46));
  fill(c, band(-.37, .36, 27, 170), wash(umber, .51));
  const rng = brushRandom(339);
  faded(c, ease(length, 370, 170), () => {
    const pools = cached("gut", () => plate(94, 54, p => {
      bloom(p, 44, 24, 41, 19, C.proton, .52, 54);
      bloom(p, 36, 31, 26, 9, C.paper, .31, 65);
      p.globalCompositeOperation = "source-atop";
      grain(p, oval(47, 27, 63, 36), .75);
    }));
    c.clip(cuticle);
    for (let i = 9; i < N; i += 9) {
      const p = body[i];
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.t);
      c.drawImage(pools, -48, -32, 94, 54);
      c.restore();
    }
    for (let i = 0; i < 636; i++) {
      const p = body[28 + Math.floor(137 * rng())], d = (rng() - .5) * p.r * 1.32;
      dot(c, p.x + p.nx * d, p.y + p.ny * d, .57 + rng() ** 3 * 2.5, wash(i % 4 ? honey : umber, .74));
    }
    const cuts = new Path2D();
    for (const p of body) {
      cuts.moveTo(p.x + p.nx * p.r * .98, p.y + p.ny * p.r * .98);
      cuts.lineTo(p.x + p.nx * p.r * .39, p.y + p.ny * p.r * .39);
    }
    line(c, cuts, wash(umber, .54), .8);
  });
  // The narrow food passage runs through the pharyngeal swellings.
  for (const i of [11, 25]) {
    const p = body[i];
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.t);
    c.scale(i === 11 ? .85 : 1, i === 11 ? .57 : 1);
    const bulb = "M-25 0Q-15-1-10-6C-1-15 12-8 18-2L24 0L13 4Q1 13-11 6Z";
    fill(c, bulb, wash(umber, .82));
    fill(c, "M-15 0Q-8-7 5-4L19 0Q2 9-15 0", honey);
    c.restore();
  }
  fill(c, band(-.052, .052, 0, 29), umber);
  fill(c, band(.29, .33, 3, 28), C.paper);
  fill(c, band(-.88, -.72), wash(C.card, .88));
  fill(c, band(.65, .78), wash(umber, .4));
  line(c, cuticle, umber, Math.max(2.6, 1410 / length));
  c.restore();
}

// The crystals grow from the edge inwards, keeping the subject clear.
export function crystals(c: Pen, cold: number) {
  if (cold <= 0) return;
  const stamp = cached("ice", () => plate(173, 269, p => {
    const face = new Path2D("M11 0L20 176L74 261L142 198L163 0Z");
    fill(p, face, mix(lake, C.water, .51));
    p.clip(face);
    fill(p, "M11 0L22 175L97 193L124 0Z", wash(lake, .43));
    fill(p, "M74 261L94 192L142 198L130 222Z", wash(C.card, .81));
    fill(p, "M33 0L72 198L60 14M118 0L111 157L146 0Z", wash(C.water, .64));
    line(p, "M127-4L94 191L18 175M74 261L94 191L152 198", wash(C.card, .9), 2.7);
    const rng = brushRandom(450);
    for (let i = 0; i < 128; i++) {
      const x = 22 + rng() * 121, y = rng() * 251;
      line(p, `M${x} ${y}l-3 ${1 + rng() * 42}`, wash(C.water, .55), .4 + rng() * 1.8);
    }
    bloom(p, 60, 34, 119, 91, indigo, .72, 8);
    grain(p, face, .63);
  }));
  const rng = brushRandom(84);
  for (let i = 0; i < 48; i++) {
    const f = 2 * PI * i / 48, s = .31 + rng() * .76;
    const tilt = (rng() - .5) * 1.07;
    faded(c, (.51 + rng() * .44) * cold, () => {
      c.translate(480 + 563 * cos(f), 270 + 361 * sin(f));
      c.rotate(f + PI / 2 + tilt);
      c.scale(s, s * cold);
      c.drawImage(stamp, -88, -11, 173, 269);
    });
  }
}

function sediment(c: Pen, t: number) {
  const rng = brushRandom(964);
  for (let i = 0; i < 160; i++) {
    const x = rng() * 960, y = rng() * 540;
    const drift = 5 * sin(t * .7 + i);
    const k = rng() ** 3;
    fill(c, oval(x + drift, y + 4 * cos(.5 * t + i), 1 + k * 6, .6 + k * 3, i), wash(i % 4 ? indigo : umber, .4));
  }
}

function thawingSoil(c: Pen, wet: number) {
  const grains = cached("grains", () => plate(480, 480, q => {
    const rand = brushRandom(417);
    q.fillStyle = mix(umber, indigo, .52);
    q.fillRect(0, 0, 480, 480);
    for (let j = 0; j < 360; j++) {
      const x = rand() * 480, y = rand() * 480, r = 3 + 34 * rand() ** 2;
      const grain = oval(x, y, r, .67 * r, rand() * 6);
      const ink = [umber, C.dead, indigo, C.machine, honey][j % 5];
      fill(q, grain, wash(ink, .64)); line(q, grain, wash(C.ink, .46), 1.1);
      line(q, `M${x - .6*r} ${y - .37*r}l${r*.67} -2`, wash(C.water, .39), 1.4);
    }
    grain(q, new Path2D("M0 0H480V480H0Z"), .61);
  }));
  c.drawImage(grains, 240, 16, 480, 480);
  for (const [i, [x,y,r]] of [[365,181,77], [598,317,82], [377,361,76]].entries()) {
    const a = r * (.16 + .84 * ease(wet, .13 * i, .74));
    const pool = oval(x, y, a, .77 * a, i * .44);
    fill(c, pool, wash(C.reporterA, .24 * wet));
    line(c, pool, wash(C.water, .58 * wet), 3);
  }
  // A clear drop opens in the silt. Darken the grains outside its rim
  // and leave the curled animal in the same spot when the lens moves in.
  const light = c.createRadialGradient(480, 256, 81, 480, 256, 164);
  light.addColorStop(0, wash(C.water, .44 + .4 * wet));
  light.addColorStop(.48, wash(C.water, .14 + .33 * wet));
  light.addColorStop(.78, wash(indigo, .23));
  light.addColorStop(1, wash(indigo, .5));
  c.fillStyle = light;
  c.fillRect(240, 16, 480, 480);
}

export function underGlass(c: Pen, t: number, m: Moments) {
  const a = (zh: string, en: string) => m("awake", zh, en);
  const tiny = m("permafrost", "还不到一毫米长", "less than a millimeter");
  const thaw = m("thaw"), move = m("awake");
  const ask = m("thaw", "他们看到了什么", "What did they see");
  const family = a("后来", "Later on"), young = a("还生了孩子", "they had young");
  const next = a("孩子又生了孩子", "and their young"), many = a("传了一百多代", "for more than a hundred");
  const soil = a("那块土", "The soil had been frozen");
  const opening = ease(t, move + .14, 1.58);
  const back = ease(t, family + .27, 1.38), field = 439 + 535 * ease(t, move, 1.19) + 312 * back;
  const wet = ease(t, thaw, ask + .45 - thaw), reveal = ease(t, move, .76);
  const elapsed = Math.max(0, t - move);
  c.drawImage(ground(), 0, 0, 960, 540);
  const clock = Math.min(t, ask + .45) + elapsed;
  microscope(c, 480, 256, field, { t: clock, inside: () => {
    faded(c, 1 - reveal, () => {
      c.save();
      c.translate(480, 256); c.scale(field / 439, field / 439); c.translate(-480, -256);
      thawingSoil(c, wet);
      c.restore();
      c.translate(480, 256);
      c.scale(.46, .72); c.translate(-480, -270);
      crystals(c, 1 - wet);
    });
    sediment(c, wet * (clock - thaw));
    faded(c, .46 + .54 * wet, () => worm(c, 478 + opening * 45 - back * 143, 255 - back * 51,
      lerp(513, 1094, ease(t, move, 1.19)) - 198 * opening - 481 * back,
      .63 * Math.max(0, elapsed - .29) * ease(elapsed, .18, .64), -.28 * opening));
    for (const [i, start] of [young, next, next + .37, many, many + .22, many + .44].entries()) {
      const size = ease(t, start, .72), since = Math.max(0, t - start);
      const x = [687, 259, 560, 102, 808, 771][i], y = [233, 378, 406, 139, 399, 96][i];
      faded(c, size, () => worm(c, x + 7 * since, y, 136 + size * (i < 3 ? 132 : 37),
        1 + i * .18 + since * .4, i % 2 ? -.34 : .41));
    }
  }});
  const label = during(t, tiny, thaw + .14);
  faded(c, label, () => {
    line(c, "M557 187L686 140L731 195H872", C.ink, 1.7);
    say(c, tr("不到 1 毫米", "< 1 mm"), 802, 164, { size: 32, weight: 650 });
  });
  say(c, tr("100 多代", "100+ generations"), 480, 63, { size: 40, weight: 670, alpha: during(t, many, soil + .93) });
}

export function buried(c: Pen, t: number, m: Moments) {
  const soil = m("awake", "那块土", "The soil had been frozen");
  const age = m("awake", "冻了四万六千年", "for forty-six thousand years");
  const close = m("awake", "那么", "In all that time");
  const inside = m("awake", "身体里的一切", "whatever went on");
  const zoom = through(t, [close, 0], [close + 2.1, .88], [inside + 2.6, 1]);
  c.save();
  c.translate(-zoom * 273, -zoom * 224);
  c.scale(1 + zoom * .29, 1 + zoom * .29);
  c.drawImage(ground("night"), 0, 0, 960, 904);
  seasons(c, t - soil);
  c.drawImage(cached("buried", () => plate(960, 643, p => {
    const ice = new Path2D("M0 0Q314 36 505 13T960 9V643H0Z");
    fill(p, ice, mix(lake, nightBlue, .55));
    p.clip(ice);
    const rng = brushRandom(28);
    for (let i = 0; i < 63; i++) bloom(p, rng() * 960, rng() * 530, 67 + rng() * 132, rng() * 148, i % 2 ? lake : nightBlue, .36, i + 2);
    for (let i = 0; i < 24; i++) {
      const u = rng() * 1240;
      fill(p, `M${u} 0l-332 580L${u + 14 + 141 * rng()} 0`, wash(C.water, rng() * .12));
    }
    // Thin fractures split a wide face of ice, far from the lettering.
    for (const vein of [
      "M164 0L131 44L143 66L88 104L72 169L54 192L50 223",
      "M938 38L873 98L849 159L816 183L801 247L755 280",
      "M316 544L424 368L421 324L481 291L499 266",
    ]) {
      line(p, vein, wash(C.water, .65), 1.3);
    }
    fill(p, "M131 44L123 53L142 65L212 48L141 71L138 91L140 68L91 102L142 62Z M815 181L890 140L861 153L878 176L859 157L803 198Z M421 324L368 296L410 322L403 332L421 326L426 349Z", wash(C.water, .34));
    for (let i = 0; i < 331; i++) {
      const x = rng() * 960, y = rng() * 514, r = .5 + rng() ** 5 * 6;
      line(p, oval(x, y, r, r * .73), wash(C.water, rng() * .63), .97);
    }
    grain(p, ice, .51);
  })), 0, 141, 960, 643);
  c.save();
  c.clip(new Path2D("M0 141Q314 177 505 154T960 150V784H0Z"));
  c.translate(480, 378);
  c.scale(1.32, .99);
  c.translate(-480, -270);
  crystals(c, .76);
  c.restore();
  // A sealed lens of ice under laminated, frozen silt. The foreground
  // falls outside the view as we close in on the animal.
  const far = 1 - ease(zoom, .12, .67);
  faded(c, far, () => {
    c.save();
    const dirt = new Path2D("M0 133Q314 153 476 137T960 133V690H0Z");
    dirt.addPath(oval(612, 350, 223, 149, -.15));
    c.clip(dirt, "evenodd");
    c.drawImage(cached("bank", face), 0, 82, 960, 1120);
    c.restore();
    line(c, oval(612, 350, 223, 149, -.15), wash(C.water, .73), 7);
  });
  worm(c, 610 - 27 * zoom, 335 + zoom * 37, 869 + zoom * 286, 0);
  // Light transmitted through a seam continues to shift as the camera
  // closes in. The animal beneath it has no animation clock.
  faded(c, zoom, () => {
    const u = 814 - 50 * (t - inside);
    c.translate(u, 0);
    fill(c, "M0 142L-235 591L-211 591L79 142ZM100 142L-190 591L-101 591L134 142Z", wash(C.water, .09));
  });
  c.restore();
  faded(c, during(t, age, close + .57), () => {
    line(c, "M64 325H341", wash(C.ink, .8), 67);
    say(c, years(), 202, 325, { size: 42, weight: 690, color: C.card, halo: false });
  });
}

const nightBlue = mix(C.ink, C.membrane, .39);

export function alive(c: Pen, t: number) {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  sediment(c, t);
  const k = ease(t, 0, 2);
  worm(c, 408 + 105 * k, 253, 1124 - 302 * k, .49 * Math.max(t, 0), -.18 * k);
}
