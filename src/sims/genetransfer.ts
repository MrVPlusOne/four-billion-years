// Genes moving house. Now and then a mitochondrion breaks and pieces of its
// DNA drift into the nucleus and get stitched into a chromosome. Most pieces
// are junk there; once in a while a gene lands, gets switched on and gets an
// address tag, and its protein is made outside and shipped back in. The copy
// left in the mitochondria is then spare, and is soon lost.

import { FONT, NARROW, animate, button, css, playButton, readout, row, stage } from "./lib";
import { tr } from "../i18n";
import { COL, ease, label, mito } from "./cell-kit";

const START_GENES = 60;
/** The 13 protein genes still in your mitochondria. */
const KEEP = 13;
/** Seconds between breakages, and flight times. */
const EVERY = 0.6;
const FLIGHT = 1.1;
const SHIP = 1.4;
/** Chance that a gene landing in the nucleus ends up working there. */
const WORKS = 0.3;
const ROWS = 5;

interface Bead {
  /** Gene id, or -1 for a piece that never works. */
  id: number;
  works: boolean;
  born: number;
}
interface Flight {
  ids: number[];
  from: number;
  row: number;
  t: number;
}
interface Ship {
  id: number;
  to: number;
  t: number;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.56, 440, () => draw(), 1.2);
  const ctl = row(host);
  const play = playButton(ctl);
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  const out = readout(host);

  let ring: { id: number; fade: number }[] = [];
  let rows: Bead[][] = [];
  let flights: Flight[] = [];
  let ships: Ship[] = [];
  let broke: { mito: number; t: number }[] = [];
  let clock = 0;
  let acc = 0;
  let moved = 0;
  let junk = 0;

  const reset = () => {
    ring = Array.from({ length: START_GENES }, (_, id) => ({ id, fade: 0 }));
    rows = Array.from({ length: ROWS }, () => []);
    flights = [];
    ships = [];
    broke = [];
    moved = 0;
    junk = 0;
    acc = 0;
    draw();
  };
  const living = () => ring.filter((g) => g.fade === 0).length;

  function breakOne() {
    if (living() <= KEEP) return;
    const m = Math.floor(Math.random() * MITOS.length);
    broke.push({ mito: m, t: 0 });
    const present = ring.filter((g) => g.fade === 0);
    const start = Math.floor(Math.random() * present.length);
    const n = 1 + Math.floor(Math.random() * 3);
    const ids = Array.from({ length: n }, (_, i) => present[(start + i) % present.length].id);
    flights.push({ ids, from: m, row: Math.floor(Math.random() * ROWS), t: 0 });
  }

  function land(f: Flight) {
    const rowBeads = rows[f.row];
    for (const id of f.ids) {
      const stillThere = ring.some((g) => g.id === id && g.fade === 0);
      const works = stillThere && living() > KEEP && Math.random() < WORKS && !rows.some((r) => r.some((b) => b.id === id && b.works));
      rowBeads.splice(Math.floor(Math.random() * (rowBeads.length + 1)), 0, { id: works ? id : -1, works, born: clock });
      if (works) {
        moved++;
        // The copy back in the mitochondria is spare now; it starts to fade.
        const g = ring.find((r) => r.id === id)!;
        g.fade = 0.001;
      } else junk++;
    }
  }

  function step(dt: number) {
    acc += dt;
    while (acc > EVERY) {
      acc -= EVERY;
      breakOne();
    }
    for (const f of flights) {
      f.t += dt / FLIGHT;
      if (f.t >= 1) land(f);
    }
    flights = flights.filter((f) => f.t < 1);
    for (const g of ring) if (g.fade > 0) g.fade += dt / 1.6;
    ring = ring.filter((g) => g.fade < 1);
    for (const b of broke) b.t += dt;
    broke = broke.filter((b) => b.t < 0.7);
    // Proteins of moved genes are made outside and shipped into the mitochondria.
    const working = rows.flat().filter((b) => b.works);
    if (working.length && Math.random() < dt * Math.min(6, 1 + working.length * 0.3))
      ships.push({ id: working[Math.floor(Math.random() * working.length)].id, to: Math.floor(Math.random() * MITOS.length), t: 0 });
    for (const sh of ships) sh.t += dt / SHIP;
    ships = ships.filter((sh) => sh.t < 1);
  }

  /** Where the mitochondria sit, as fractions of the guest area. */
  const MITOS = [
    { x: -0.95, y: -0.85, a: 0.4 },
    { x: 0.95, y: -0.8, a: -0.5 },
    { x: -1.0, y: 0.85, a: -0.3 },
    { x: 0.95, y: 0.9, a: 0.6 },
    { x: 0.0, y: -1.12, a: 0.05 },
  ];

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = COL.host;
    ctx.beginPath();
    ctx.roundRect(4, 4, w - 8, h - 8, 26);
    ctx.fill();
    ctx.strokeStyle = COL.hostEdge;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    const fs = narrow ? 11 : 12.5;

    // The nucleus with its chromosomes.
    const nb = narrow ? { x: 18, y: 34, w: w - 36, h: h * 0.34 } : { x: 22, y: 40, w: w * 0.42, h: h - 80 };
    ctx.fillStyle = COL.nucleus;
    ctx.strokeStyle = COL.nucleusEdge;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(nb.x, nb.y, nb.w, nb.h, 18);
    ctx.fill();
    ctx.stroke();
    ctx.font = `600 ${fs}px ${FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    label(ctx, tr("细胞核", "nucleus"), nb.x + 10, nb.y - 8, css("--act1"));
    const bead = Math.min(9, (nb.w - 24) / 40);
    const rowY = (i: number) => nb.y + 22 + (i + 0.5) * ((nb.h - 30) / ROWS);
    const beadX = (k: number) => nb.x + 12 + k * bead;
    for (let i = 0; i < ROWS; i++) {
      const y = rowY(i);
      ctx.strokeStyle = "#b9a9d6";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(nb.x + 12, y);
      ctx.lineTo(nb.x + nb.w - 12, y);
      ctx.stroke();
      rows[i].forEach((b, k) => {
        if (beadX(k) > nb.x + nb.w - 14) return;
        ctx.fillStyle = b.works ? geneColour(b.id) : css("--dead");
        ctx.beginPath();
        ctx.arc(beadX(k) + bead / 2, y, bead * 0.42, 0, Math.PI * 2);
        ctx.fill();
        if (clock - b.born < 0.8) {
          ctx.strokeStyle = css("--accent");
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      });
    }

    // The guest: mitochondria, and their shared genome drawn large.
    const g = narrow ? { x: w / 2, y: nb.y + nb.h + (h - nb.y - nb.h) * 0.52, r: Math.min(w * 0.2, (h - nb.y - nb.h) * 0.3) } : { x: w * 0.74, y: h * 0.52, r: Math.min(w * 0.14, h * 0.26) };
    const ml = Math.max(26, g.r * 0.55);
    const mpos = MITOS.map((m) => ({ x: g.x + m.x * g.r * (narrow ? 1.7 : 1.55), y: g.y + m.y * g.r * 1.05, a: m.a }));
    mpos.forEach((m, i) => {
      const b = broke.find((x) => x.mito === i);
      ctx.save();
      if (b) {
        ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.cos(b.t * 9));
      }
      mito(ctx, m.x, m.y, ml, ml * 0.48, m.a, 0, true);
      ctx.restore();
    });
    ctx.strokeStyle = COL.ring;
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    const n = ring.length;
    ring.forEach((gene, i) => {
      const a = (i / Math.max(n, 1)) * Math.PI * 2 - Math.PI / 2;
      ctx.globalAlpha = 1 - gene.fade;
      ctx.fillStyle = geneColour(gene.id);
      ctx.beginPath();
      ctx.arc(g.x + Math.cos(a) * g.r, g.y + Math.sin(a) * g.r, Math.min(5, (Math.PI * g.r) / n) * (1 - 0.5 * gene.fade), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });
    ctx.font = `${fs}px ${FONT}`;
    ctx.textAlign = "center";
    const ringLines = tr("线粒体里的基因\n（放大，各个线粒体都一样）", "genes in the mitochondria\n(enlarged; all copies alike)").split("\n");
    ringLines.forEach((ln, i) => label(ctx, ln, g.x, g.y - 4 + i * (fs + 4), css("--ink-soft"), COL.host));

    // DNA pieces drifting from a broken mitochondrion to a chromosome.
    for (const f of flights) {
      const from = mpos[f.from];
      const toX = nb.x + 12 + Math.min(rows[f.row].length, 38) * bead;
      const toY = rowY(f.row);
      const k = ease(f.t);
      const x = from.x + (toX - from.x) * k;
      const y = from.y + (toY - from.y) * k - Math.sin(k * Math.PI) * 30;
      f.ids.forEach((id, j) => {
        ctx.fillStyle = geneColour(id);
        ctx.beginPath();
        ctx.arc(x + j * 7, y, 3.6, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    // Proteins shipped from the nucleus into the mitochondria.
    for (const sh of ships) {
      const m = mpos[sh.to];
      const sx = narrow ? g.x : nb.x + nb.w;
      const sy = narrow ? nb.y + nb.h : g.y;
      const k = ease(sh.t);
      ctx.fillStyle = geneColour(sh.id);
      ctx.beginPath();
      ctx.rect(sx + (m.x - sx) * k - 3, sy + (m.y - sy) * k - 3, 6, 6);
      ctx.fill();
    }

    const left = living();
    out.innerHTML =
      tr(
        `还留在线粒体里的基因 <b>${left}</b> 个 · 搬进细胞核、在那里干活的 <b>${moved}</b> 个 · 插进细胞核、没用上的碎片 <b>${junk}</b> 段`,
        `Genes still in the mitochondria: <b>${left}</b> · moved to the nucleus and working there: <b>${moved}</b> · pieces stuck in the nucleus doing nothing: <b>${junk}</b>`,
      ) +
      (left <= KEEP && !flights.length
        ? tr("<br>剩下 13 个，就停在这里：你的线粒体今天还留着 13 个蛋白质基因。", "<br>It stops at 13: the number of protein genes your mitochondria still keep today.")
        : "");
  }

  animate(host, (dt) => {
    clock += dt;
    if (play.isPlaying()) step(dt);
    draw();
  });
  reset();
}

function geneColour(id: number): string {
  return `hsl(${(id * 137.5) % 360}, 55%, 52%)`;
}
