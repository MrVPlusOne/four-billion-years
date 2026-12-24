// Two histories on the same page. Read back from the present in both,
// then follow the crease in the direction of transmission.
import { tr } from "../../i18n";
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { redBloodCell } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { letter } from "../molecules";
import { GRANDPARENTS, PARENTS, CHILDREN, stand, type Person } from "../replicators/genes-art";
import { ingredient } from "../replicators/three";
import { desk, tabletop } from "./relatives-desk";

// Side view of the cow just left of the last one in the foreground.
// PxHere 1226729 (CC0), 435 × 320 crop at (3320,2520) of the original.
function grazing() {
  return cached("grazing", () => plate(218, 160, c => {
    c.scale(.5, .5);
    const ink = mix(C.ink, C.machine, .17), milk = mix(C.paper, C.machine, .16);
    const shape = new Path2D(`M39 73Q39 53 55 45Q61 34 95 36L158 46
      Q200 39 257 49C294 51 328 76 333 97L360 167L375 205L393 203L394 214
      Q403 228 398 254L404 285Q409 298 392 295L377 292Q348 282 340 240
      L331 219L307 206Q294 203 285 212L289 257L292 267L306 287L281 289
      L277 267L273 242L258 200L240 225L224 246L210 275L218 294L201 294
      L194 276L209 240L218 218L232 183L206 182L162 188L130 173L110 182
      Q94 224 107 248L117 276L126 287L102 290L97 268L75 216L78 172
      L64 177L48 215L36 265L39 285L22 281L22 264L35 195L39 154Z`);
    fill(c, shape, milk);
    c.save();
    c.clip(shape);
    fill(c, `M10 69L56 45L68 50L78 45L93 58L99 48L125 50L133 61L136 48L168 56
      L154 45L200 28L241 48L249 74L254 55L283 60L286 89L275 118L291 105
      Q319 70 333 89L380 196L394 211L379 216L364 242L357 237L354 226
      L338 225L315 207L297 203L298 179L275 178L250 200L225 209L230 183
      L259 150L238 167L231 162L174 174L161 160L164 137L152 141L136 120
      L156 97L144 102L132 116L116 113L125 85L109 109L99 111L96 98
      L76 142L77 175L65 162L53 91L38 118Z
      M376 235Q385 226 393 252L394 277L382 275L368 250Z
      M35 200L43 221L34 285L12 287ZM196 274L227 231L205 300H191Z
      M93 263L117 260L129 299H100ZM277 268L297 262L310 293H282Z`, ink);
    bloom(c, 162, 181, 218, 86, C.ink, .56, 39);
    bloom(c, 196, 46, 131, 20, C.paper, .43, 22);
    fill(c, "M44 67L57 111Q60 141 81 169L68 180M275 177L298 185L299 201L271 204L253 191", wash(C.energy, .32));
    fill(c, "M382 292Q389 282 407 286L404 302H381Z", mix(ink, C.selfish, .3));
    line(c, "M52 71Q46 133 59 176M74 141L79 185M243 173L259 200M274 207L286 261M387 211Q398 219 396 248", ink, 4);
    grain(c, shape, .74);
    c.restore();
    line(c, shape, ink, 4);
    line(c, "M40 80Q40 145 36 204", ink, 5);
    fill(c, "M32 182Q27 196 32 221L40 203L37 179M371 206Q351 186 357 216L375 223", ink);
    bloom(c, 212, 293, 203, 16, mix(C.ok, C.energy, .35), .34, 26);
    line(c, "M65 291Q62 277 56 274M65 293L71 279M327 293L315 279M328 295Q328 277 337 266M362 299L353 283", C.ok, 3);
  }));
}

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("replicator", zh, en);
  return {
    start: m("replicator"), three: at("三样东西", "three things"),
    verbs: [at("会复制", "Something that copies"), at("会抄错", "copying that goes wrong"), at("地方不够", "not enough room")],
    rule: at("可没有哪一条", "Nobody said"), letters: at("一串字母", "a string of letters"),
    blood: at("顺着镰状细胞病", "Trace sickle cell"), back: at("一代一代", "back through"),
    find: at("找到一个", "you'll find"),
    cattle: at("顺着疯牛病", "Trace mad cow"), gene: at("它的字母", "and the letters"),
    match: at("跟健康的牛", "the same as"), passed: at("一次一次传下来的", "All that was handed on"),
    crease: at("只是一道折痕", "was a crease"), next: m("guess"),
  };
}
type Plan = ReturnType<typeof plan>;

// The first dish opens where the medal was, then the three re-enact
// the first film, each starting when its ingredient is named.
function dishes(c: Pen, t: number, p: Plan) {
  const home = ease(t, p.start, p.three - p.start);
  const spread = ease(t, p.three, .94), lift = ease(t, lerp(p.rule, p.letters, .48), (p.letters - p.rule) * .58);
  const away = ease(t, p.blood, .54);
  const names = [tr("会复制", "Copying"), tr("会抄错", "Mistakes"), tr("地方不够", "Not enough room")];
  for (const i of [2, 1, 0] as const) {
    const since = t - p.verbs[i];
    const x = 676 - 196 * home + (i - 1) * (294 - 32 * lift) * spread;
    const y = 253 - 25 * spread - 88 * lift;
    const size = 373 - 106 * spread - 69 * lift;
    const run = i ? since : .25 + Math.max(0, since);
    faded(c, (1 - away) * (i ? ease(spread, 0, .52) : 1), () => {
      ingredient(c, i, x, y, size, run, true);
      say(c, names[i], x, y + size / 2 + 41, {
        size: 30 - 6 * lift, weight: 650, halo: false, alpha: ease(since, 0, .33),
      });
    });
  }
}

// The middle base of the beta-globin codon changes from A to T.
// Follow just this copy of the gene, without assigning anyone a diagnosis.
function letters(c: Pen, seq: string, x: number, y: number, pitch: number, accent = 0) {
  for (const [i, base] of [...seq].entries()) {
    const px = x + (i - 2) * pitch;
    letter(c, px, y, pitch, { base });
    if (i !== 2 || !accent) continue;
    faded(c, accent, () => {
      const frame = new Path2D();
      frame.roundRect(px - .44 * pitch, y - .55 * pitch, .88 * pitch, .91 * pitch, 5);
      fill(c, frame, C.paper);
      line(c, frame, C.selfish, 3);
      say(c, base, px, y - .07 * pitch, { size: .79 * pitch, color: C.selfish, weight: 750, halo: false });
    });
  }
}

function portrait(c: Pen, who: Person, id: string, x: number, y: number) {
  c.save();
  c.beginPath();
  c.ellipse(x, y, 36, 30, 0, 0, 7);
  c.fillStyle = mix(C.paper, C.machine, .13);
  c.fill();
  c.clip();
  stand(c, who, id, x, y - 3, .345, 0, .64);
  c.restore();
}

function pedigree(c: Pen, t: number, p: Plan) {
  const trace = ease(t, p.blood + .27, .65);
  const wide = ease(t, p.back - .5, 1.19);
  const makeRoom = ease(t, p.cattle - .38, 1.53);
  const centre = 480 - 239 * makeRoom;
  const span = 166 - 61 * makeRoom, pitch = 42 - 7 * makeRoom;
  const x = centre - span, other = centre + span;
  const branch = lerp(p.back, p.find, .47);
  const rows = [ease(t, branch, .69), ease(t, p.back, .62), trace];
  const ink = mix(C.machine, C.ink, .35);
  const ancestors = [GRANDPARENTS[2], PARENTS[1], CHILDREN[1]];
  const lineUp = [centre, x, x];
  const mark = (i: number) => ease(t, p.find + .22 * (2 - i), .42);
  const colour = mix(C.selfish, C.ink, .08);
  const head = tr("镰状细胞病", "Sickle cell disease");
  faded(c, trace, () => {
    const size = lerp(38, 32 - 5 * makeRoom, wide);
    const tx = centre + 33;
    const w = say(c, head, tx, 51, { size, weight: 650, halo: false });
    redBloodCell(c, lerp(254, centre - w / 2 - 23, wide), lerp(271, 50, wide),
      lerp(254, 58, wide), { t, angle: -.31 + .04 * Math.sin(t), sickle: 1 });
  });
  for (let i = 2; i >= 0; i--) {
    const y = 110 + 136 * i;
    if (i) {
      for (const u of [x, other]) {
        const end = i === 2 ? u : centre;
        const twig = `M${u} ${y - 33}C${u} ${y - 56} ${end} ${y - 40} ${end} ${y - 65}`;
        const length = i === 2 ? 34 : span + 44;
        const reach = u === x ? rows[i - 1] : rows[0];
        drawn(c, twig, length, reach * (i === 2 ? wide : 1), ink, 2.3);
        if (u === x) drawn(c, twig, length, mark(i - 1), colour, 4);
      }
      faded(c, rows[0], () => {
        portrait(c, i === 2 ? CHILDREN[0] : PARENTS[0], "kin" + i, other, y);
        letters(c, "TGAGG", other, y + 49, pitch);
      });
    }
    const close = i === 2 ? 1 - wide : 0;
    const px = lerp(lineUp[i], 671, close), py = lerp(y, 232, close);
    faded(c, rows[i], () => {
      c.translate(px, py);
      c.scale(1 + close, 1 + close);
      portrait(c, ancestors[i], "line" + i, 0, 0);
    });
    const move = i === 2 ? trace : 1;
    faded(c, i === 2 ? ease(t, p.letters, .5) : rows[i], () =>
      letters(c, "TGTGG", lerp(480, px, move), lerp(375, py + 49 + 51 * close, move),
        lerp(66, lerp(pitch, 62, close), move), mark(i)));
  }
}

// A strip of paper seen slightly from above. As the centre rises the
// edges draw in and the far facet turns away from the light.
function sheet(c: Pen, x: number, y: number, k: number) {
  c.save();
  c.translate(x, y);
  const high = -21 * k, low = 9 * k, wide = 54 - 9 * k;
  const spine = `M6 ${high - 24}l-12 48`;
  const left = new Path2D(`${spine}L${-wide - 6} ${low + 24}l12 -48Z`);
  const right = new Path2D(`${spine}L${wide - 6} ${low + 24}l12 -48Z`);
  for (const side of [left, right]) {
    fill(c, side, mix(C.card, C.machine, side === left ? .18 - .15 * k : .18 + .76 * k));
  }
  const contour = new Path2D(`M6 ${high - 24}L${wide + 6} ${low - 24}l-12 48L-6 ${high + 24}
    L${-wide - 6} ${low + 24}l12 -48Z`);
  line(c, contour, C.inkSoft, 1.9);
  faded(c, k, () => {
    for (let i = 1; i <= 6; i++) {
      const dx = i * 4.3;
      line(c, `M${6 + dx} ${high - 22 + dx * .68}l-11 44`, wash(C.ink, .48 - i * .05), 1.15);
    }
    line(c, spine, C.ink, 6.6);
    line(c, spine, C.energy, 3.3);
  });
  c.restore();
}

function cattle(c: Pen, t: number, p: Plan) {
  const begin = ease(t, p.cattle + .39, .5), healthy = ease(t, p.match, .58);
  const ink = mix(C.ok, C.ink, .42);
  const compare = clamp((t - p.match - .14) / (p.passed - p.match - .24));
  const pass = ease(t, p.passed, .88);
  const paper = 849, gene = 694;
  faded(c, begin, () => say(c, tr("疯牛病", "Mad cow disease"), 708, 52, { size: 27, weight: 650, halo: false }));
  for (let i = 0; i < 4; i++) {
    const control = i === 3;
    const y = control ? 430 : 122 + 95 * i;
    const show = control ? healthy : ease(t, lerp(p.cattle + .65, p.gene, 1 - i / 2), .55);
    faded(c, show, () => {
      c.drawImage(grazing(), 488, y - 48, 117, 86);
      faded(c, control ? 1 : ease(t, p.gene + (2 - i) * .12, .49), () => {
        letters(c, "AGTCC", gene, y, 32);
        faded(c, 1 - .8 * pass, () => drawn(c, `M${gene - 80} ${y + 29}h160`, 160, compare, ink, 3));
      });
    });
    if (control) {
      say(c, tr("健康", "Healthy"), paper, y, { size: 23, weight: 650, color: ink, alpha: healthy });
      continue;
    }
    const next = ease(t, p.crease + .18 * i, .44);
    faded(c, ease(t, p.passed + .24 * i, .46), () => {
      sheet(c, paper, y, next);
      if (i === 2) return;
      const path = `M${paper} ${y + 29 - next * 15}v24l-7 -7m7 7l7 -7`;
      drawn(c, path, 46, ease(t, p.passed + .24 * i + .29, .37), C.ink, 2.8);
    });
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, W, H);
  const paper = ease(t, p.blood, 1.35);
  faded(c, paper, () => {
    c.drawImage(cached("tabletop", () => plate(W, H, tabletop)), 0, 0, W, H);
    const page = new Path2D("M20 -18Q480 2 933 -17L949 545Q483 520 8 552Z");
    c.drawImage(cached("paper", () => plate(W, H, q => {
      q.save();
      q.clip(page);
      q.drawImage(ground(), 0, 0, W, H);
      bloom(q, 891, 271, 166, 406, C.machine, .08, 47);
      bloom(q, 27, 411, 255, 163, C.energy, .08, 52);
      grain(q, page, .13);
      q.restore();
    })), 0, 0, W, H);
    line(c, page, C.dead);
  });
  if (t < p.blood + 1) dishes(c, t, p);
  if (t >= p.letters) pedigree(c, t, p);
  if (t >= p.cattle) cattle(c, t, p);
  faded(c, ease(t, p.next, .32), () => desk(c, t, m));
}
