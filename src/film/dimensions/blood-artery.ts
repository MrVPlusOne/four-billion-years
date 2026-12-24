// Anterior view. The arch and the surface coronary branches follow
// Gray's Anatomy (1918), figures 490 and 492.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { css } from "../../sims/lib";
import { track } from "../battery/scale-body";
import { oxygen } from "../membrane";
import { redBloodCell } from "../cells";
import { oval } from "../cells-art";
import { C, cached, camera, lerp, mix, wash } from "../kit";
import { glide } from "../origami/sickle-art";
import { beat } from "../soup/oxygen-art";

const { sin, cos } = Math;
const rose = css("--cell"), ink = mix(C.selfish, C.ink, .64);
const vein = mix(C.machine, C.membrane, .42), red = mix(C.selfish, rose, .28);

// The longitudinal section continues into the left ventricle. Both the
// exposed lumen and its passenger follow this centreline in frame coordinates.
const outflow = "M257 375C235 307 151 288 137 207C127 152 145 112 179 108C221 103 235 145 248 181C263 224 277 249 351 259";
const arch = track(outflow);
const contraction = (pulse: number) => 1 - .059 * pulse;

type View = "ventricles" | "arch" | "outflow";
function heart(view: View) {
  const section = view !== "ventricles";
  return cached(view, () => plate(376, 462, p => {
    const shade = (d: string, pigment: string, x: number, y: number, r: number) => {
      const body = new Path2D(d);
      fill(p, body, pigment);
      p.save();
      p.clip(body);
      bloom(p, x, y, r, .8 * r, C.paper, .46, 56);
      bloom(p, x + .26 * r, y - .36 * r, .6 * r, .49 * r, C.card, .29, 32);
      bloom(p, x + .6 * r, y + 1.45 * r, r * 1.37, r, ink, .49, 17);
      line(p, body, wash(C.ink, .17), r * .22);
      grain(p, body, .65);
      p.restore();
      line(p, body, ink, 2.1);
    };
    // The great veins behind the arch.
    shade("M45 207Q42 136 55 62L100 54Q91 141 104 197Z", vein, 71, 113, 54);
    fill(p, oval(77, 58, 23, 7, -.19), mix(vein, C.ink, .56));
    line(p, oval(77, 58, 22, 6, -.19), C.machine, 3);
    shade("M80 78Q141 36 197 30L205 57Q130 78 91 112Z", vein, 149, 51, 43);
    for (const [d, x, y, angle, r] of [
      ["M139 72Q119 42 103 24L125 13Q145 32 163 65", 114, 18, -.46, 12],
      ["M170 56Q170 23 168 10L186 8Q189 26 189 53", 177, 9, -.11, 9],
      ["M195 58Q210 33 220 16L238 25Q225 46 218 72", 229, 20, .48, 10],
    ] as const) {
      shade(d, red, x - r * .3, y + r, 22);
      const rim = oval(x, y, r, 3.3, angle);
      fill(p, rim, ink); line(p, rim, rose, 1.4);
    }
    const arch = section ? "Q281 161 315 169Q313 208 289 230L220 182" : "Q278 157 263 217L210 215";
    shade("M110 196C87 157 103 82 140 57C214 9 253 65 273 132" + arch + "Q201 80 177 121Q157 153 175 192Z",
      red, 129, 102, 62);
    for (let j = 0; j < 15; j++) {
      const y = j * 5;
      line(p, `M${111 - 4 * sin(j / 4)} ${103 + y}q13 -12 31 -6`, wash(ink, .48), .8);
    }
    // The descending arch opens into the longitudinal section.
    if (section) {
      p.save();
      p.globalCompositeOperation = "destination-out";
      bloom(p, 314, 210, 29, 60, C.card, 1, 33);
      bloom(p, 332, 204, 47, 44, C.card, 1, 69);
      p.restore();
    }
    // Pulmonary trunk and right auricle, seen in front of the ascending aorta.
    shade("M141 199C148 132 198 107 258 97L267 136Q215 149 218 221Z", vein, 194, 137, 48);
    fill(p, oval(263, 116, 9, 20, -.22), mix(vein, C.ink, .57));
    line(p, oval(263, 116, 9, 20, -.22), C.machine, 2.4);
    p.save();
    p.translate(18, 142);
    p.scale(.606, .606);
    shade("M162 98C236 77 273 147 330 97L387 91C408 123 461 213 488 253Q562 401 499 489C457 546 367 447 289 429L143 390Q56 374 47 255Q28 153 109 100Z",
      red, 205, 206, 166);
    shade("M389 97C410 160 369 237 415 279Q438 303 418 340C386 388 466 443 458 502Q524 514 548 425C565 357 534 269 496 227C463 194 440 163 430 145L415 142Z",
      mix(red, C.selfish, .56), 462, 274, 90);
    shade("M111 369Q29 335 36 194Q39 102 66 94L159 140Q111 171 111 369Z", mix(red, vein, .41), 62, 249, 65);
    shade("M64 118C55 66 80 52 104 63Q121 69 152 59Q222 61 190 105L181 113C183 126 164 152 153 153Q130 226 89 206Q87 135 64 118Z",
      mix(red, vein, .29), 134, 106, 62);
    const cuts = new Path2D();
    for (let i = 0; i < 18; i++) {
      cuts.moveTo(146 + i * 5, 354 - i * 2);
      cuts.quadraticCurveTo(174 + i * 6, 400 - i * 1.4, 272 + i * 5, 411 - i * 1.3);
      cuts.moveTo(48, 217 + i * 4);
      cuts.quadraticCurveTo(61, 238 + i * 4, 86 + i * .8, 234 + i * 4);
      cuts.moveTo(490 - i * 5, 487 - i * 2);
      cuts.quadraticCurveTo(525 - i * 4, 458 - i * 3, 533 - i * 3, 416 - i * 2);
      cuts.moveTo(83 + i * 2, 93 + i * 5);
      cuts.quadraticCurveTo(91 + i * 2, 110 + i * 5, 151, 128 + i * 2);
    }
    line(p, cuts, wash(ink, .52), 1.05);
    // Paired vessels follow the interventricular groove down to the apex.
    const descending = "M388 91C426 147 366 237 400 270S444 299 421 332C397 365 453 379 433 403S472 436 452 493";
    const marginal = "M160 154Q111 230 127 273C142 322 107 388 150 383S209 421 231 398Q244 366 272 375";
    for (const d of [descending, marginal]) {
      line(p, d, wash(C.energy, .35), 24);
      p.save(); p.translate(-10, 1);
      line(p, d, ink, 9); line(p, d, vein, 5);
      p.restore();
    }
    for (const [d, w] of [
      [descending, 7], [marginal, 6],
      ["M430 152C416 209 466 212 474 271S497 279 510 330Q513 354 544 367M510 325Q524 300 537 313", 5],
      ["M133 209Q125 262 161 245T189 256Q186 284 236 271L288 278M211 271Q204 247 239 245L257 229M140 288Q160 337 187 329T225 340T292 341", 4.4],
      ["M158 157L165 151Q175 178 194 165T217 179Q227 192 239 163L283 162M220 179L233 209M191 167Q203 209 221 218M395 186Q393 216 358 195L325 176M359 196Q343 212 322 213", 3],
      ["M409 285Q404 300 394 319C355 308 379 351 337 354M367 337Q389 349 392 378M419 331L462 358M434 399Q457 390 479 417M453 470L497 452", 3.5],
      ["M149 171Q131 181 123 199Q99 223 76 200L45 168M83 205L49 206M225 340L249 324M188 329L206 360M192 172Q210 144 230 149M358 196L348 224M362 346L353 378", 2.4],
    ] as const) {
      line(p, d, ink, w + 2.4); line(p, d, mix(C.selfish, rose, .35), w);
      line(p, d, wash(C.paper, .64), w * .22);
    }
    line(p, "M313 168Q353 166 364 183M284 278Q300 285 307 308M290 278L321 273M268 373Q287 350 325 360M328 378Q331 350 349 348M478 416Q493 424 495 436M367 337Q372 358 361 379M256 229Q276 212 300 219M221 218Q229 233 239 237M184 330L216 362L219 376M207 281Q189 295 190 311M354 160L344 173M102 239Q81 229 62 234",
      ink, 1.55);
    p.restore();
    if (view === "outflow") {
      p.translate(0, -39);
      // The cut opens through the near wall, including the crossing
      // pulmonary trunk. Let its rim taper away inside the wider artery.
      const channel = new Path2D(outflow);
      const chamber = new Path2D("M197 304C173 327 220 406 291 431C314 364 263 286 218 282Z");
      const serum = mix(rose, C.paper, .61);
      for (const [w, color] of [[65, ink], [61, red], [55, rose], [51, serum]] as const) {
        line(p, channel, color, w);
        line(p, chamber, color, w - 50);
        fill(p, chamber, color);
      }
      p.save();
      p.clip(chamber);
      bloom(p, 244, 369, 57, 85, C.selfish, .31, 37);
      grain(p, chamber, .42);
      p.restore();
      p.globalCompositeOperation = "destination-out";
      const fade = p.createLinearGradient(288, 0, 345, 0);
      fade.addColorStop(0, "transparent");
      fade.addColorStop(1, C.ink);
      p.fillStyle = fade;
      p.fillRect(288, 210, 90, 82);
    }
  }));
}

/** The arch stays in place as the ventricles contract beneath it. */
export function pumpingHeart(c: Pen, x: number, y: number, size: number, pulse: number, view: View = "ventricles") {
  const scale = size * contraction(pulse);
  c.save(); c.translate(x, y);
  c.scale(scale, scale);
  c.drawImage(heart(view), -171, -134, 376, 462);
  c.restore();
}

// The section widens under the lens. The two outer streams fork again.
const routes = [-2, -1, 0, 1, 2];
function channel(x: number, i: number) {
  const upper = i < 0, outer = Math.abs(i) === 2;
  const divide = glide(x, upper ? 485 : 550, upper ? 925 : 1000);
  const split = glide(x, upper ? 740 : 781, 1070);
  const bank = (upper ? -1 : 1) * (divide * (upper ? 209 : 184) + split * (outer ? 73 : -64));
  return 265 + 17 * sin((x - 387) / 103) + (i ? bank : 0);
}
function radius(x: number, i: number) {
  return (27 + 51 * glide(x, 216, 429)) * (1 - .54 * glide(x, 472, 748))
    * (1 - .56 * glide(x, 727, 986)) * (i === 0 ? 1.06 : 1);
}

function branches() {
  return cached("arterial tree", () => plate(1250, 540, p => {
    const random = brushRandom(257);
    const shape = (i: number, extra: number) => {
      const path = new Path2D();
      for (const s of [-1, 1]) for (let j = 0; j <= 256; j++) {
        const x = (s < 0 ? j * 4 : 1024 - j * 4) + 236;
        path.lineTo(x, channel(x, i) + s * (radius(x, i) * (1 + extra) + 1.5 * sin(.027 * x)));
      }
      path.closePath();
      return path;
    };
    for (const [extra, colour] of [[.3, ink], [.25, red], [.175, rose], [.11, red], [.03, ink]] as const)
      for (const i of routes) fill(p, shape(i, extra), colour);
    for (const i of routes) {
      for (let x = i === 0 ? 283 : Math.abs(i) === 1 ? 731 : 912; x < 1220; x += 6) {
        const y = channel(x, i), r = radius(x, i);
        for (const s of [-1, 1]) {
          if (!i && x > 536 && x < 765) continue;
          const dy = channel(x + 5, i) - y;
          if (i !== 0 && x < 941 && Math.sign(i) * s === 1) continue;
          line(p, `M${x} ${y + r * s * 1.05}l5 ${dy + r * s * .19}`, wash(ink, .61), .79);
        }
      }
    }
    // Each joining wall disappears inside the common channel.
    const lumens = new Path2D();
    for (const i of routes) lumens.addPath(shape(i, 0));
    fill(p, lumens, mix(rose, C.paper, .61));
    p.save(); p.clip(lumens);
    bloom(p, 416, 296, 260, 96, C.selfish, .31, 27);
    bloom(p, 673, 227, 299, 162, C.card, .67, 72);
    bloom(p, 891, 252, 180, 296, rose, .49, 11);
    for (let j = 0; j < 2000; j++)
      dot(p, random() * 1210, random() * 540, .4 + random() * 1.8, wash(random() < .38 ? C.card : ink, .16));
    grain(p, lumens, .44); p.restore();
  }));
}

// From the left ventricle up around the aortic arch, then downstream.
// Time zero is shared by the two shots on either side of the cut.
function stream(t: number) {
  return 351 + 244 * t + 15 * (sin(2 * Math.PI * (t * 1.05 - .17)) + sin(.34 * Math.PI));
}

export function passenger(t: number, exit: number): [number, number] {
  if (t < 0) {
    const [x, y] = arch(exit), size = contraction(beat(t * 1.05));
    return [lerp(171, x, size), lerp(173, y, size)];
  }
  const x = stream(t);
  return [x, channel(x, 0)];
}

// Continue the arch a short way back under the cut edge of the ventricle.
const archLength = 580;
const inlet = new Path2D("M0 0H400V431H291C220 406 173 327 197 304L0 304Z");
function lumen(x: number, route: number): [number, number] {
  if (x >= 351) return [x, channel(x, route)];
  const along = x - 351 + archLength;
  if (along < 0) return [257 - .308 * along, 375 - .952 * along];
  return arch(along / archLength);
}

export function artery(c: Pen, t: number, near: number, exit = 1) {
  const clock = t * 1.05, pulse = beat(clock);
  camera(c, lerp(480, 835, near), 270, 1 + 1.26 * near, () => {
    c.drawImage(branches(), 0, 0, 1250, 540);
    pumpingHeart(c, 171, 173, 1, pulse, "outflow");
    // Stagger the five lanes around one permanently reserved place
    // for the passenger. Every cell shares the same systolic surge.
    const centre = t < 0 ? 351 - (1 - exit) * archLength : stream(t);
    for (const i of routes) {
      const offset = centre + Math.sign(i) * (19 + 37 * Math.abs(i));
      for (let j = Math.ceil((351 - archLength - 90 - offset) / 188); offset + j * 188 < 1190; j++) {
        if (!i && !j) continue;
        const phase = j * 47 + i * 13;
        const x = offset + j * 188 + 3 * sin(phase);
        const fork = glide(x, 441, i < 0 ? 680 : 744), split = glide(x, 717, 937);
        const lane = i * (1 - fork) * .345 + Math.sign(i) * (Math.abs(i) - 1.5) * (1 - split) * fork * .76;
        const open = glide(x, 351, 420), r = lerp(23, radius(x, i), open);
        const [cx, cy] = lumen(x, i), [a, b] = lumen(x - 1, i), [d, e] = lumen(x + 1, i);
        const tangent = Math.atan2(e - b, d - a);
        const across = r * (lane + .047 * sin(phase + t * 2.4));
        const size = Math.min(42, r * (1.27 - Math.abs(lane) * 1.15)) * (1 + .23 * sin(phase));
        const scale = lerp(contraction(pulse), 1, open);
        c.save();
        c.translate(171, 173);
        c.scale(scale, scale);
        c.translate(-171, -173);
        if (x < 351 - archLength + 52) c.clip(inlet);
        c.translate(cx - across * sin(tangent) * (1 - open), cy + across * cos(tangent));
        c.rotate(tangent + .33 * sin(phase + t * 1.8));
        c.scale(1, .79 + .21 * cos(phase + t * 2.03));
        redBloodCell(c, 0, 0, size, { t });
        c.restore();
      }
    }
    if (t >= 0) {
      const [px, py] = passenger(t, 1);
      const narrow = glide(px, 775, 979);
      redBloodCell(c, px, py, 54, { t, squeeze: .68 * narrow });
      for (const d of [-1, 1]) dot(c, px + 8.2 * d, py, 11.8, C.paper);
      oxygen(c, px, py, 10, { star: true });
    }
  });
}
