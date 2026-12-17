// How a bacterium may have ended up living inside another cell, in five
// scenes: neighbours trading food, long arms of the host wrapping round one
// partner, the partner ending up inside, dividing there, and its descendants
// becoming mitochondria while the host grows a nucleus.

import { FONT, NARROW, animate, button, css, playButton, row, segmented, stage } from "./lib";
import { tr } from "../i18n";
import { COL, bacterium, blobPath, ease, label, lerp, mito, wrap } from "./cell-kit";

/** Start time of each scene, in seconds; the last entry is the end of the loop. */
const SCENES = [0, 6, 11, 15, 21, 29];
const SCENE_TEXT: [string, string][] = [
  ["① 两个邻居：一个古菌和几个细菌挨着过日子，互相吃对方排出的东西（金点）。", "① Neighbours: an archaeon and a few bacteria living side by side, each feeding on what the other gives off (gold dots)."],
  ["② 古菌伸出的长“触手”越来越长，把一个细菌缠了起来。", "② The archaeon's long arms grow longer and wrap round one of the bacteria."],
  ["③ 触手合拢，细菌到了里面。它没有被消化，照样活着。", "③ The arms close up and the bacterium is inside. It is not digested; it carries on living."],
  ["④ 它在里面分裂。宿主每分裂一次，两个女儿都分到一些。", "④ It divides in there. Every time the host divides, both daughters get some."],
  ["⑤ 很多很多代以后：里面的细菌成了线粒体，宿主有了细胞核。", "⑤ Very many generations later: the bacteria inside have become mitochondria, and the host has a nucleus."],
];

interface Spot {
  x: number;
  y: number;
  a: number;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.6, 440, () => draw(), 1.15);
  const ctl = row(host);
  const play = playButton(ctl);
  const chips = segmented(
    ctl,
    "",
    SCENE_TEXT.map((_, i) => ({ label: "①②③④⑤"[i], value: i })),
    0,
    (i) => {
      t = SCENES[i] + 0.01;
      draw();
    },
  );
  button(ctl, tr("↺ 重来", "↺ Restart"), () => {
    t = 0;
    draw();
  });

  let t = 0;
  let clock = 0;
  let shownScene = 0;

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = css("--water");
    ctx.fillRect(0, 0, w, h);
    const scene = sceneAt(t);
    if (scene !== shownScene) {
      shownScene = scene;
      chips.buttons.forEach((b, i) => b.classList.toggle("on", i === scene));
    }
    const k = (i: number) => ease((t - SCENES[i]) / (SCENES[i + 1] - SCENES[i]));

    // Scene text at the top.
    const fs = narrow ? 12.5 : 14;
    ctx.font = `${fs}px ${FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    const lines = wrap(ctx, tr(...SCENE_TEXT[scene]), w - 24);
    lines.forEach((ln, i) => {
      ctx.fillStyle = css("--ink-soft");
      ctx.fillText(ln, 12, 10 + i * (fs + 5));
    });
    const textH = 14 + lines.length * (fs + 5);

    const R0 = Math.min(narrow ? w * 0.22 : w * 0.16, (h - textH) * 0.27);
    const hx = narrow ? w * 0.46 : w * 0.42;
    const hy = textH + (h - textH) * 0.52;
    const grow = 1 + 0.1 * k(2) + 0.12 * k(3) + 0.1 * k(4);
    const R = R0 * grow;
    const bl = R0 * 0.46;
    const bw = R0 * 0.22;

    // Outside partners: the one that gets caught (0) and two that stay outside.
    const out: Spot[] = [
      { x: hx + R0 * 1.62, y: hy - R0 * 0.15, a: 0.3 },
      { x: hx + R0 * 1.35, y: hy + R0 * 1.05, a: -0.6 },
      { x: hx - R0 * 1.45, y: hy - R0 * 0.9, a: 0.9 },
    ];
    for (const [i, b] of out.entries()) {
      b.x += Math.sin(clock * 0.8 + i * 2) * 3;
      b.y += Math.cos(clock * 0.7 + i) * 3;
    }
    // Scene 2 pulls the caught one in close, scene 3 takes it inside.
    const caught = { ...out[0] };
    const near = { x: hx + R0 * 1.25, y: hy - R0 * 0.1 };
    const inside = { x: hx + R0 * 0.38, y: hy - R0 * 0.05 };
    caught.x = lerp(lerp(caught.x, near.x, k(1)), inside.x, k(2));
    caught.y = lerp(lerp(caught.y, near.y, k(1)), inside.y, k(2));

    // Food traded between neighbours (scenes 1 and 2).
    const trade = 1 - k(2);
    if (trade > 0.02) {
      ctx.fillStyle = COL.food;
      ctx.globalAlpha = trade;
      for (const [i, b] of out.entries()) {
        const src = i === 0 ? caught : b;
        for (let j = 0; j < 3; j++) {
          const u = (clock * 0.35 + j / 3 + i * 0.17) % 1;
          const toHost = j % 2 === 0;
          const [ax, ay] = toHost ? [src.x, src.y] : edgeToward(hx, hy, R, src);
          const [bx, by] = toHost ? edgeToward(hx, hy, R, src) : [src.x, src.y];
          ctx.beginPath();
          ctx.arc(lerp(ax, bx, u), lerp(ay, by, u) + Math.sin(u * 9 + i) * 3, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    // Outside partners fade in the last scene: the story follows the cell.
    const fadeOut = 1 - k(4);
    bacterium(ctx, out[1].x, out[1].y, bl, bw, out[1].a, fadeOut);
    bacterium(ctx, out[2].x, out[2].y, bl, bw, out[2].a, fadeOut);

    // The host's arms: short and wriggling, two of them growing round the partner.
    const armA = Math.atan2(near.y - hy, near.x - hx);
    const wrapK = k(1) * (1 - k(2));
    ctx.strokeStyle = COL.hostEdge;
    ctx.lineCap = "round";
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.2;
      const len = R0 * (0.22 + 0.06 * Math.sin(clock * 1.3 + i * 1.7)) * (1 - k(3));
      if (len < 1) continue;
      const bx = hx + Math.cos(a) * R * 0.98;
      const by = hy + Math.sin(a) * R * 0.98;
      const bend = Math.sin(clock + i) * 0.4;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + Math.cos(a + bend) * len * 0.6, by + Math.sin(a + bend) * len * 0.6, bx + Math.cos(a + bend * 1.5) * len, by + Math.sin(a + bend * 1.5) * len);
      ctx.stroke();
    }
    if (wrapK > 0.01) {
      for (const side of [-1, 1]) {
        const a = armA + side * 0.42;
        const bx = hx + Math.cos(a) * R * 0.97;
        const by = hy + Math.sin(a) * R * 0.97;
        // The tip reaches round the far side of the partner.
        const px = -Math.sin(armA);
        const py = Math.cos(armA);
        const tipX = caught.x + Math.cos(armA) * bl * 0.75 + px * side * bw * 0.3;
        const tipY = caught.y + Math.sin(armA) * bl * 0.75 + py * side * bw * 0.3;
        const cx = caught.x + px * side * bw * 1.9;
        const cy = caught.y + py * side * bw * 1.9;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        const tx = lerp(bx, tipX, wrapK);
        const ty = lerp(by, tipY, wrapK);
        ctx.quadraticCurveTo(lerp(bx, cx, wrapK), lerp(by, cy, wrapK), tx, ty);
        ctx.stroke();
      }
    }

    // The host cell.
    blobPath(ctx, hx, hy, R, 0.035, clock * 0.8);
    ctx.fillStyle = COL.host;
    ctx.fill();
    ctx.strokeStyle = COL.hostEdge;
    ctx.lineWidth = 3;
    ctx.stroke();
    // The pocket that closes round the partner as it goes in.
    const pocket = Math.sin(Math.PI * Math.min(1, k(2) * 1.15)) * (1 - k(3));
    if (pocket > 0.02) {
      ctx.save();
      ctx.globalAlpha = pocket;
      ctx.beginPath();
      ctx.ellipse(caught.x, caught.y, bl * 0.75, bw * 1.35, Math.atan2(caught.y - hy, caught.x - hx) + Math.PI / 2 + 0.3, 0, Math.PI * 2);
      ctx.fillStyle = COL.host;
      ctx.fill();
      ctx.strokeStyle = COL.hostEdge;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    // The nucleus forms in the last scene.
    const nuc = k(4);
    if (nuc > 0.01) {
      ctx.save();
      ctx.globalAlpha = nuc;
      blobPath(ctx, hx - R * 0.3, hy + R * 0.12, R * 0.34, 0.03, clock * 0.5);
      ctx.fillStyle = COL.nucleus;
      ctx.fill();
      ctx.strokeStyle = COL.nucleusEdge;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // Chromosomes.
      ctx.strokeStyle = COL.nucleusEdge;
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 5; i++) {
        const a = i * 1.3;
        const cx = hx - R * 0.3 + Math.cos(a) * R * 0.14;
        const cy = hy + R * 0.12 + Math.sin(a) * R * 0.14;
        ctx.beginPath();
        ctx.moveTo(cx - 6, cy - 3);
        ctx.quadraticCurveTo(cx, cy + 6, cx + 6, cy - 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // The partners inside: one, then two, then four, then eight mitochondria.
    const spots: Spot[] = [
      { x: 0.38, y: -0.05, a: 0.3 },
      { x: 0.1, y: -0.55, a: -0.4 },
      { x: 0.45, y: 0.45, a: 1.2 },
      { x: 0.15, y: 0.62, a: 0.2 },
      { x: -0.35, y: -0.55, a: 1.0 },
      { x: 0.66, y: -0.36, a: 1.9 },
      { x: -0.64, y: -0.28, a: 1.5 },
      { x: -0.22, y: 0.68, a: 2.4 },
    ];
    const n3 = t < SCENES[3] + 1.5 ? 1 : t < SCENES[3] + 4 ? 2 : 4;
    const count = scene >= 4 ? 4 + Math.round(4 * k(4)) : scene === 3 ? n3 : 1;
    const morph = k(4);
    for (let i = 0; i < count; i++) {
      // A new copy slides out of the one it split from.
      const born = scene === 3 ? (i === 0 ? 0 : i === 1 ? SCENES[3] + 1.5 : SCENES[3] + 4) : scene >= 4 && i >= 4 ? SCENES[4] + (i - 3) * 1.2 : -99;
      const slide = ease((t - born) / 1.2);
      const parent = spots[i === 1 ? 0 : i === 2 ? 0 : i === 3 ? 1 : i % 4];
      const sp = spots[i];
      const x = i === 0 && scene <= 2 ? caught.x : hx + R * lerp(parent.x, sp.x, slide);
      const y = i === 0 && scene <= 2 ? caught.y : hy + R * lerp(parent.y, sp.y, slide);
      const a = i === 0 && scene <= 2 ? out[0].a : sp.a;
      if (morph > 0.01) mito(ctx, x, y, lerp(bl, bl * 0.85, morph), lerp(bw, bw * 0.9, morph), a, 1 - morph);
      else bacterium(ctx, x, y, bl, bw, a);
    }

    // Labels.
    ctx.font = `${narrow ? 11.5 : 13}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const ink = css("--ink-soft");
    if (scene <= 2) {
      label(ctx, (narrow ? tr("古菌", "archaeon") : tr("古菌（未来的宿主）", "archaeon (the future host)")), hx, hy + R + R0 * 0.55, ink);
      label(ctx, tr("细菌", "bacterium"), out[1].x, out[1].y + bw * 2.4, ink);
    } else if (scene === 3) {
      label(ctx, tr("住在里面的细菌", "bacteria living inside"), hx, hy + R + 22, ink);
    } else {
      label(ctx, tr("细胞核", "nucleus"), hx - R * 0.3, hy + R * 0.12 + R * 0.34 + 16, css("--act1"));
      label(ctx, tr("线粒体", "mitochondria"), hx + R * 0.45, hy + R * 0.45 + bw * 2.6, COL.battery);
    }
  }

  animate(host, (dt) => {
    clock += dt;
    if (play.isPlaying()) {
      t += dt;
      if (t >= SCENES[SCENES.length - 1] + 3) t = 0;
    }
    draw();
  });
  draw();
}

function sceneAt(t: number): number {
  for (let i = SCENES.length - 2; i >= 0; i--) if (t >= SCENES[i]) return i;
  return 0;
}

/** The point on the host's edge facing `p`. */
function edgeToward(hx: number, hy: number, r: number, p: { x: number; y: number }): [number, number] {
  const a = Math.atan2(p.y - hy, p.x - hx);
  return [hx + Math.cos(a) * r, hy + Math.sin(a) * r];
}
