// How a bacterium may have ended up living inside another cell, in five
// scenes: neighbours trading food, long arms of the host wrapping round one
// partner, the partner ending up inside, dividing there, and its descendants
// becoming mitochondria while the host grows a nucleus.

import { C, NARROW, animate, button, circle, easeInOut as ease, label, playButton, readout, row, segmented, stage, stepDots, stepText } from "./lib";
import { tr } from "../i18n";
import { COL, bacterium, blobPath, lerp, mito } from "./cell-kit";

/** Start time of each scene, in seconds; the last entry is the end of the loop. */
const SCENES = [0, 6, 11, 15, 21, 29];
const SCENE_TEXT: [string, string][] = [
  ["古菌和邻近的细菌互相吃对方排出的东西（金点）。", "The archaeon and bacteria feed on each other’s waste (gold dots)."],
  ["古菌伸出的长臂缠住了一个细菌。", "The archaeon’s arms wrap around one bacterium."],
  ["长臂合拢，细菌在里面活了下来。", "The arms close. The bacterium survives inside."],
  ["细菌在里面分裂，宿主的后代也能分到。", "The bacterium divides inside the host. Its offspring can inherit the guests."],
  ["许多代过去，细菌成了线粒体，宿主已有了细胞核。", "Generations later, the guests are mitochondria and the host has a nucleus."],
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
  button(ctl, tr("↺ 重来", "↺ Restart"), () => {
    t = 0;
    play.set(false);
    draw();
  });
  const chips = segmented(
    ctl,
    "",
    SCENE_TEXT.map((_, i) => ({ label: "①②③④⑤"[i], value: i })),
    0,
    (i) => {
      play.set(false);
      // Selecting a still shows what the scene accomplished.
      t = SCENES[i + 1] - 0.001;
      draw();
    },
  );
  const status = readout(host);
  let t = 0;
  let shownScene = -1;

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    const clock = t;
    ctx.fillStyle = C.water;
    ctx.fillRect(0, 0, w, h);
    const scene = sceneAt(t);
    if (scene !== shownScene) {
      shownScene = scene;
      chips.buttons.forEach((b, i) => {
        b.classList.toggle("on", i === scene);
        b.setAttribute("aria-pressed", String(i === scene));
        b.setAttribute("aria-label", stepText(i + 1, 5) + " · " + tr(...SCENE_TEXT[i]));
      });
      status.textContent = stepText(scene + 1, 5) + " · " + tr(...SCENE_TEXT[scene]);
    }
    const k = (i: number) => ease((t - SCENES[i]) / (SCENES[i + 1] - SCENES[i]));

    stepDots(ctx, scene + 1, 5, w / 2, 19);
    const textH = 32;
    const R0 = Math.min(w * 0.225, (h - 76) * 0.295);
    const hx = w * 0.47;
    const hy = textH + (h - 76) * 0.5;
    const grow = 1 + 0.1 * k(2) + 0.12 * k(3) + 0.1 * k(4);
    const R = R0 * grow;
    const bl = R0 * 0.49;
    const bw = R0 * 0.245;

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
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        const tx = lerp(bx, tipX, wrapK);
        const ty = lerp(by, tipY, wrapK);
        ctx.quadraticCurveTo(lerp(bx, cx, wrapK), lerp(by, cy, wrapK), tx, ty);
        ctx.stroke();
        ctx.lineWidth = 4;
        ctx.strokeStyle = COL.host;
        ctx.stroke();
        ctx.strokeStyle = COL.hostEdge;
      }
    }

    // The host cell.
    blobPath(ctx, hx, hy, R, 0.035, clock * 0.8);
    ctx.fillStyle = COL.host;
    ctx.fill();
    ctx.strokeStyle = COL.hostEdge;
    ctx.lineWidth = 3;
    ctx.stroke();
    // A thin inner contour and a few cytoplasmic stipples make the captured
    // bacterium legible as a separate object against the host.
    blobPath(ctx, hx, hy, R - 5, 0.035, clock * 0.8);
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.28;
    ctx.stroke();
    for (let j = 0; j < 24; j++) {
      const a = 2.4 * j, d = R * Math.sqrt((j + 1) / 32);
      circle(ctx, hx + Math.cos(a) * d, hy + Math.sin(a) * d, 1.6);
      ctx.fillStyle = C.machine; ctx.fill();
    }
    ctx.globalAlpha = 1;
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
    const count = scene >= 4 ? 4 + Math.min(4, Math.floor((t - SCENES[4]) / 1.2)) : scene === 3 ? n3 : 1;
    const morph = k(4);
    for (let i = 0; i < count; i++) {
      // A new copy slides out of the one it split from.
      const born = scene === 3 ? (i === 0 ? 0 : i === 1 ? SCENES[3] + 1.5 : SCENES[3] + 4) : scene >= 4 && i >= 4 ? SCENES[4] + (i - 3) * 1.2 : -99;
      const slide = ease((t - born) / 1.2);
      const parent = spots[i === 1 ? 0 : i === 2 ? 0 : i === 3 ? 1 : i % 4];
      const sp = spots[i];
      const x = i === 0 && scene <= 2 ? caught.x : hx + R * lerp(parent.x, sp.x, slide);
      const y = i === 0 && scene <= 2 ? caught.y : hy + R * lerp(parent.y, sp.y, slide);
      const a = i === 0 && scene <= 2 ? out[0].a : lerp(parent.a, sp.a, slide);
      if (morph > 0.01) mito(ctx, x, y, lerp(bl, bl * 0.85, morph), lerp(bw, bw * 0.9, morph), a, 1 - morph);
      else bacterium(ctx, x, y, bl, bw, a);
    }

    const names = { align: "center", size: narrow ? 12 : 14, weight: 600, halo: C.water } as const;
    if (scene <= 2) {
      label(ctx, tr("古菌 · 宿主", "Archaeon · host"), hx - R0 * 0.45, h - 26, names);
      label(ctx, tr("细菌", "Bacterium"), out[1].x, h - 26, names);
      if (scene === 0) {
        circle(ctx, caught.x, caught.y, bl * 0.72);
        ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 1.5; ctx.setLineDash([3, 4]); ctx.stroke(); ctx.setLineDash([]);
      }
    } else if (scene === 3 || nuc < 0.5) {
      label(ctx, tr("宿主体内的细菌", "Bacteria inside the host"), w / 2, h - 26, names);
    } else {
      for (const [dir, word] of [[-1, tr("细胞核", "Nucleus")], [1, tr("线粒体", "Mitochondria")]] as const) {
        const x = hx + dir * R * 0.96;
        ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x, h - 42);
        ctx.lineTo(hx + R * (dir < 0 ? -0.42 : 0.45), hy + R * (dir < 0 ? 0.4 : 0.48)); ctx.stroke();
        label(ctx, word, x, h - 26, names);
      }
    }
  }

  animate(host, dt => {
    if (!play.isPlaying()) return;
    if (t >= SCENES[5]) t = 0;
    t = Math.min(SCENES[5], t + dt);
    if (t === SCENES[5]) play.set(false);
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
