// Follow carbon only. The long route pools two scraps. On the tobacco
// shortcut each scrap releases both carbons as CO₂ inside the chloroplast.
import { tr } from "../i18n";
import { arrow, C, easeInOut as ease, label, mix, readout, stepDots, stepText, wash } from "./lib";
import { bloom, dot, fill, grain, hatch, line, plate, type Pen } from "./illustration";
import { molecularFigure } from "./molecular-drawing-kit";
import { cellSequence } from "./cell-sequence";
import { proteinSurface } from "./protein-surface";

const height = 397;
const green = mix(C.ok, C.ink, 0.38);
const centre = { size: 13, weight: 600, align: "center" } as const;

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, height, tr(
    "光呼吸把两份零头送出叶绿体，四个碳带回三个。烟草的近路让一份零头的两个碳都在叶绿体里变成二氧化碳。",
    "On the detour, two scraps leave the chloroplast and three of their four carbons come back together. On the tobacco shortcut both carbons in one scrap become carbon dioxide inside the chloroplast.",
  ));
  const { ctx, host } = f;
  ctx.canvas.style.background = C.paper;
  const detour = [
    [tr("两份零头，四个碳", "Two scraps, four carbons"),
      tr("每抓错一次，就剩下两个碳。走远路要凑两份。", "Each wrong catch leaves two spare carbons. For the long trip we need two such pairs.")],
    [tr("出了叶绿体", "Out of the chloroplast"),
      tr("两份零头出了叶绿体，先到过氧化物酶体。", "Both pairs leave the chloroplast and reach the peroxisome.")],
    [tr("线粒体放出二氧化碳", "CO₂ is released"),
      tr("到了线粒体，四个碳里有一个变成二氧化碳，跟另外三个分开了。", "The two pairs reach the mitochondrion. One of the four carbons leaves as CO₂.")],
    [tr("三个碳回来了", "Three carbons return"),
      tr("两份零头共四个碳，三个一起回到叶绿体，一个变成了二氧化碳。这一圈还得花能量。", "Of the four carbons in two scraps, three return together and one leaves as CO₂. The trip costs energy.")],
  ];
  const shortcut = [
    [tr("一份零头，两个碳", "One scrap, two carbons"),
      tr("这回看烟草的近路。只跟一份零头走。", "Take the tobacco shortcut. This time, follow a single pair.")],
    [tr("留在叶绿体里", "Inside the chloroplast"),
      tr("这两个碳不用出叶绿体，也就省了往返的路。", "Both carbons stay in the chloroplast, saving the trip out and back.")],
    [tr("就地放出二氧化碳", "CO₂ is released here"),
      tr("两个碳各变成一份二氧化碳，都在叶绿体里放出来。", "Each carbon leaves as a molecule of carbon dioxide. Both are released inside the chloroplast.")],
    [tr("谁有机会再捉住它？", "Who could catch it again?"),
      tr("近路把两个碳都放了，比远路还多。可二氧化碳就在 Rubisco 旁边放出来，有机会再被捉回去。省下跑远路的能量，还能拿来造糖。", "The shortcut releases both carbons as CO₂, more than the long trip does. But Rubisco is right there and may catch the CO₂ again. The leaf can use the energy it saves to make sugar.")],
  ];
  const field = leafCell();
  const routes = paths();
  let t = 0, short = false, previous = "";
  cellSequence(host, [tr("远路 · 光呼吸", "Photorespiration"), tr("烟草的近路", "Tobacco shortcut")], 4, (position, alternative) => {
    t = position;
    short = alternative;
    f.redraw();
  }, true);
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  f.drawWith(() => {
    const step = Math.ceil(t);
    const [title, detail] = (short ? shortcut : detour)[step];
    if (detail !== previous) {
      out.textContent = stepText(step + 1, 4) + " · " + detail;
      previous = detail;
    }
    ctx.drawImage(field, 0, 0, 340, height);
    label(ctx, title, 64, 20, { size: 14, weight: 600, halo: false });
    stepDots(ctx, step + 1, 4, 305, 20);
    ctx.lineCap = ctx.lineJoin = "round";
    if (short) near(ctx, t);
    else {
      ctx.drawImage(routes, 0, 0, 340, height);
      far(ctx, t);
    }
  });
}

// The front and back paths through the peroxisome are offset for clarity.
function far(c: Pen, t: number) {
  const out = ease(t), across = ease((t - 1) / 0.55);
  const split = ease((t - 1.55) / 0.45);
  const back = ease((t - 2) / 0.48), home = ease((t - 2.48) / 0.52);
  const x = 111 - 43 * bend(out) + 165 * across;
  const y = 153 + 158 * out + 9 * across;
  const lowerX = x - 8 * split - 117 * back + 38 * bend(home);
  const lowerY = y + 12 - 24 * split - 16 * back - 113 * home;
  // Three stay together. The fourth moves away with two oxygens.
  const looseX = x + 9 + 35 * split;
  const looseY = y - 12 - 8 * split - 57 * back;
  carbon(c, lowerX - 9 * (1 - split), lowerY);
  carbon(c, lowerX + 9 + 10 * split, lowerY);
  carbon(c, lowerX - 9 - 10 * split, lowerY - 24 * (1 - split));
  if (back > 0) {
    c.setLineDash([2, 4]);
    c.beginPath(); c.moveTo(277, 300); c.lineTo(looseX, looseY);
    c.lineWidth = 1.4; c.strokeStyle = C.inkSoft; c.stroke(); c.setLineDash([]);
  }
  dioxide(c, looseX, looseY, split);
}

// Horizontal component of a cubic whose two ends have vertical tangents.
function bend(t: number) {
  return t * t * (3 - 2 * t);
}

function near(c: Pen, t: number) {
  const approach = ease(t), split = ease(t - 1), drift = ease(t - 2);
  for (const sign of [-1, 1]) {
    const x = 111 + 31 * approach + sign * 9 * (1 - split) + 44 * drift;
    dioxide(c, x, 151 + sign * (24 * split + 4 * drift), split);
  }
}

function carbon(c: Pen, x: number, y: number) {
  dot(c, x, y, 9.5, C.paper);
  dot(c, x, y, 7.7, C.ink);
}

function dioxide(c: Pen, x: number, y: number, amount = 1) {
  carbon(c, x, y);
  if (!amount) return;
  for (const sign of [-1, 1]) {
    dot(c, x + sign * (7 + 6 * amount), y, 6.4 * amount, C.paper);
    c.strokeStyle = C.membrane; c.lineWidth = 2 * amount; c.stroke();
  }
}

function paths() {
  return plate(340, height, c => {
    const trip = new Path2D("M111 153C111 206 68 258 68 311L233 320M225 308L108 292C108 254 146 217 146 179");
    line(c, trip, C.paper, 5);
    line(c, trip, C.inkSoft, 1.7);
    arrow(c, 93, 224, 85, 244, C.inkSoft, 1.9);
    arrow(c, 137, 315, 156, 316, C.inkSoft, 1.9);
    arrow(c, 160, 299, 142, 297, C.inkSoft, 1.9);
    arrow(c, 121, 248, 131, 228, C.inkSoft, 1.9);
  });
}

function leafCell() {
  const rubisco = proteinSurface(39, 33, [
    [11, 14, 8, 10, 1], [25, 12, 10, 10], [29, 21, 7, 8], [16, 22, 10, 8, 1],
  ]);
  return plate(340, height, c => {
    c.fillStyle = C.paper; c.fillRect(0, 0, 340, height);
    const leaf = new Path2D("M18 47Q9 15 54 8Q51 51 18 47Z");
    fill(c, leaf, mix(C.ok, C.paper, 0.43));
    c.save(); c.clip(leaf);
    bloom(c, 29, 37, 24, 15, C.ok, 0.6, 42);
    grain(c, leaf, 0.7);
    line(c, "M23 41Q25 24 23 20M30 33L33 12M37 26L43 9M24 41L46 37M31 34L53 27M39 24L53 18", green, 0.8);
    c.restore(); line(c, leaf, green); line(c, "M10 55Q30 37 54 8", green, 1.8);
    carbon(c, 73, 46);
    label(c, tr("一个碳", "One carbon"), 88, 46, { halo: false });
    dioxide(c, 195, 46);
    label(c, tr("二氧化碳", "Carbon dioxide"), 222, 46, { halo: false });

    const plastid = new Path2D("M15 150C14 87 91 69 169 70C264 69 324 92 325 148C328 199 250 222 156 218C76 218 15 199 15 150Z");
    fill(c, plastid, mix(C.ok, C.paper, 0.82));
    c.save(); c.clip(plastid);
    bloom(c, 60, 153, 72, 78, C.ok, 0.43, 31);
    bloom(c, 221, 177, 132, 56, C.ok, 0.31, 53);
    bloom(c, 156, 123, 99, 58, C.paper, 0.64, 99);
    grain(c, plastid, 0.53);
    const cuts = new Path2D();
    for (let i = 0; i < 7; i++) {
      cuts.moveTo(17, 142 + 5 * i); cuts.quadraticCurveTo(36, 217 + 4 * i, 208, 197 + 4 * i);
    }
    hatch(c, plastid, cuts, wash(green, 0.52));
    c.restore();
    line(c, plastid, green, 4.6); line(c, plastid, C.water, 1.6);
    // The green stacks recall the chloroplast in episode 7.
    line(c, "M28 148Q38 134 57 139Q75 143 81 160", green, 1.3);
    for (const [x, y] of [[40, 140], [65, 150]]) {
      for (let j = -1; j <= 1; j++) {
        const u = x + j * 5;
        c.beginPath(); c.moveTo(u, y - 14); c.quadraticCurveTo(u + 3, y, u, y + 14);
        c.lineWidth = 4.4; c.strokeStyle = green; c.stroke();
        c.lineWidth = 2; c.strokeStyle = C.ok; c.stroke();
      }
    }
    label(c, tr("叶绿体", "Chloroplast"), 111, 98, centre);
    for (const [x, y] of [[242, 134], [285, 143], [226, 176], [267, 176]]) {
      c.drawImage(rubisco, x - 19, y - 16, 39, 33);
    }
    label(c, tr("Rubisco", "Rubisco"), 239, 99, centre);

    const peroxisome = new Path2D();
    peroxisome.ellipse(85, 310, 57, 53, -0.25, 0, 2 * Math.PI);
    fill(c, peroxisome, C.water);
    c.save(); c.clip(peroxisome);
    bloom(c, 55, 334, 66, 31, C.machine, 0.38, 76);
    bloom(c, 93, 280, 55, 28, C.membrane, 0.17, 53);
    grain(c, peroxisome, 0.46);
    line(c, "M36 314Q41 349 83 356M41 321Q52 348 77 351M53 335Q65 348 77 347", C.machine, 0.85);
    c.restore();
    line(c, peroxisome, C.membrane, 2);
    mitochondrion(c);
    label(c, tr("过氧化物酶体", "Peroxisome"), 85, 380, centre);
    label(c, tr("线粒体", "Mitochondrion"), 240, 380, centre);
  });
}

// Enlarge the folds, leaving clear space in the matrix to count the carbons.
function mitochondrion(c: Pen) {
  const edge = mix(C.proton, C.ink, 0.32);
  const body = new Path2D("M160 315C155 278 188 265 224 269C247 272 263 256 294 268C329 282 334 345 288 354C258 361 238 348 208 356C181 364 161 345 160 315Z");
  fill(c, body, mix(C.energy, C.paper, 0.75));
  c.save(); c.clip(body);
  bloom(c, 256, 348, 101, 32, C.proton, 0.37, 34);
  bloom(c, 197, 286, 64, 41, C.energy, 0.24, 63);
  grain(c, body, 0.44);
  c.restore();
  line(c, body, edge, 1.7);
  const fold = new Path2D("M167 316Q166 286 189 281C198 279 187 300 197 300S198 276 208 276C219 276 209 293 220 293S223 275 236 275C245 275 239 290 249 289C259 288 249 274 263 272Q302 263 311 297C315 312 299 305 299 315C299 326 315 317 309 329Q304 343 281 347C266 350 283 323 271 323C259 323 274 347 257 347C243 347 254 331 243 331C232 331 244 346 231 346C222 346 224 332 216 332C207 332 215 349 202 350Q170 351 167 316Z");
  fill(c, fold, wash(C.paper, 0.58));
  line(c, fold, edge, 2.1);
  line(c, "M173 316Q175 341 199 344M177 323Q181 338 198 340M269 278Q292 272 303 293M275 280Q289 279 298 292", edge, 0.8);
}
