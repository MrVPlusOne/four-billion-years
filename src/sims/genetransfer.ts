// Genes moving house. Now and then a mitochondrion breaks and pieces of its
// DNA drift into the nucleus and get stitched into a chromosome. Most pieces
// are junk there; once in a while a gene lands, gets switched on and gets an
// address tag, and its protein is made outside and shipped back in. The copy
// left in the mitochondria is then spare, and is soon lost.

import { C, NARROW, PEN, animate, button, circle, easeInOut as ease, label, legend, playButton, readout, row, stage } from "./lib";
import { bloom, grain, plate } from "./illustration";
import { tr } from "../i18n";
import { mito } from "./symbiosis-art";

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
  // Keep the central count and chromosome rows clear of the pooled pigment.
  const lens = plate(200, 200, c => {
    const area = new Path2D();
    area.arc(100, 100, 99, 0, 2 * Math.PI);
    c.clip(area);
    c.fillStyle = C.water; c.fill(area);
    bloom(c, 18, 160, 107, 50, C.membrane, 0.16, 12);
    bloom(c, 150, 23, 82, 49, C.membrane, 0.15, 43);
    bloom(c, 106, 97, 76, 59, C.paper, 0.76, 7);
    grain(c, area, 0.16);
  });
  const envelope = plate(320, 180, c => {
    const area = new Path2D();
    area.rect(0, 0, 320, 180);
    c.fillStyle = C.water; c.fill(area);
    bloom(c, 30, 158, 116, 74, C.machine, 0.16, 9);
    bloom(c, 148, 75, 211, 70, C.paper, 0.68, 35);
    grain(c, area, 0.14);
  });
  const ctl = row(host);
  const play = playButton(ctl, false, onPlay);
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
  let finished = false;
  let status = "";
  const working: number[] = [];
  function onPlay(playing: boolean) {
    if (playing && finished) reset();
  }

  const reset = () => {
    ring = Array.from({ length: START_GENES }, (_, id) => ({ id, fade: 0 }));
    rows = Array.from({ length: ROWS }, () => []);
    flights = [];
    ships = [];
    broke = [];
    elapsed = clock = 0;
    working.length = 0;
    finished = false;
    moved = 0;
    junk = 0;
    acc = 0;
    draw();
  };
  const living = () => START_GENES - moved;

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
      const works = stillThere && living() > KEEP && Math.random() < WORKS && !working.includes(id);
      rowBeads.push({ id: works ? id : -1, works, born: clock });
      if (works) {
        moved++;
        working.push(id);
        // Highlight the first shipment from each new working gene.
        ships.push({ id, to: f.from, t: 0 });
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
    if (living() > KEEP && working.length && Math.random() < dt * Math.min(6, 1 + working.length * 0.3))
      ships.push({ id: working[Math.floor(Math.random() * working.length)], to: Math.floor(Math.random() * MITOS.length), t: 0 });
    for (const sh of ships) sh.t += dt / SHIP;
    ships = ships.filter((sh) => sh.t < 1);
    if (ring.length === KEEP && !ships.length && !flights.length) {
      finished = true;
      play.set(false);
    }
  }

  /** Where the mitochondria sit, as fractions of the guest area. */
  const MITOS = [
    { x: -0.95, y: -0.85, a: 0.4 },
    { x: 0.95, y: -0.8, a: -0.5 },
    { x: -1.0, y: 0.85, a: -0.3 },
    { x: 0.95, y: 0.9, a: 0.6 },
    { x: -1.25, y: 0.0, a: 1.4 },
  ];

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    legend(ctx, [
      { color: C.ok, label: tr("基因", "Gene") },
      { color: C.dead, label: tr("沉默片段", "Silent DNA") },
      { color: C.ok, label: tr("送回的蛋白质", "Protein sent back"), shape: "square" },
    ], 12, 19, w - 24);
    const nb = narrow ? { x: 16, y: 46, w: w - 32, h: h * 0.33 } : { x: 16, y: 55, w: w * 0.4, h: h - 80 };
    ctx.strokeStyle = C.machine; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(nb.x, nb.y, nb.w, nb.h, 17);
    ctx.save(); ctx.clip();
    ctx.drawImage(envelope, nb.x, nb.y, nb.w, nb.h);
    ctx.restore(); ctx.stroke();
    ctx.lineWidth = 1; ctx.beginPath();
    ctx.roundRect(nb.x + 4, nb.y + 4, nb.w - 8, nb.h - 8, 13); ctx.stroke();
    label(ctx, tr(`细胞核 · ${moved} 个基因在工作`, `Nucleus · ${moved} working genes`), nb.x + 12, nb.y + 16, { weight: 600, size: 13, halo: false });
    const rowY = (i: number) => nb.y + 28 + (i + 0.5) * ((nb.h - 36) / ROWS);
    // Compress crowded chromosomes rather than clipping older insertions.
    const spacing = (n: number) => Math.min(10, (nb.w - 24) / Math.max(1, n));
    for (let i = 0; i < ROWS; i++) {
      const y = rowY(i), bead = spacing(rows[i].length);
      ctx.strokeStyle = C.machine; ctx.lineWidth = PEN.hairline; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(nb.x + 12, y); ctx.lineTo(nb.x + nb.w - 12, y); ctx.stroke();
      rows[i].forEach((b, k) => {
        const x = nb.x + 12 + (k + 0.5) * bead;
        ctx.fillStyle = b.works ? geneColour(b.id) : C.dead;
        circle(ctx, x, y, bead * (b.works ? 0.44 : 0.27));
        ctx.fill();
        if (b.works && !finished && clock - b.born < 1.4) {
          circle(ctx, x, y, bead * 0.52);
          ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 1.5; ctx.stroke();
        }
      });
    }

    // The guest: mitochondria, and their shared genome drawn large.
    const g = narrow ? { x: w / 2, y: nb.y + nb.h + (h - nb.y - nb.h) * 0.52, r: Math.min(w * 0.18, (h - nb.y - nb.h) * 0.28) } : { x: w * 0.74, y: h * 0.55, r: Math.min(w * 0.126, h * 0.25) };
    const ml = Math.max(30, g.r * 0.68);
    const mpos = MITOS.map((m) => ({ x: g.x + m.x * g.r * (narrow ? 1.85 : 1.6), y: g.y + m.y * g.r * 1.05, a: m.a }));
    // The fan links a single DNA loop to the enlarged ring. Anchor it on
    // the right so it does not cross the usual return path of the proteins.
    const source = mpos[3];
    ctx.beginPath(); ctx.moveTo(source.x, source.y);
    ctx.lineTo(g.x, g.y + g.r); ctx.lineTo(g.x + g.r, g.y); ctx.closePath();
    ctx.fillStyle = C.membrane; ctx.globalAlpha = 0.12; ctx.fill(); ctx.globalAlpha = 1;
    const radius = g.r * 1.09;
    ctx.drawImage(lens, g.x - radius, g.y - radius, radius * 2, radius * 2);
    mpos.forEach((m, i) => {
      const b = broke.find((x) => x.mito === i);
      ctx.save();
      if (b) {
        const u = ease(b.t / 0.7);
        ctx.globalAlpha = 1 - u;
        circle(ctx, m.x, m.y, ml * (0.5 + u * 0.25));
        ctx.strokeStyle = C.machine; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.globalAlpha = 0.4 + 0.6 * u;
      }
      mito(ctx, m.x, m.y, ml, ml * 0.48, m.a, 0, true);
      ctx.restore();
    });
    ctx.strokeStyle = C.membrane;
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
      ctx.strokeStyle = C.paper; ctx.lineWidth = PEN.hairline; ctx.stroke();
      ctx.globalAlpha = 1;
    });
    const left = living();
    label(ctx, String(left), g.x, g.y - 14, { align: "center", weight: 600, size: 16, halo: false });
    label(ctx, tr("线粒体基因", "mitochondrial"), g.x, g.y + 4, { align: "center", halo: false });
    label(ctx, tr("放大图", "genes · zoom"), g.x, g.y + 20, { align: "center", halo: false });

    // DNA pieces drifting from a broken mitochondrion to a chromosome.
    for (const f of flights) {
      const from = mpos[f.from];
      const n = rows[f.row].length;
      const bead = spacing(n + f.ids.length);
      const toX = nb.x + 12 + (n + 0.5) * bead;
      const toY = rowY(f.row);
      const k = ease(f.t);
      const x = from.x + (toX - from.x) * k;
      const y = from.y + (toY - from.y) * k - Math.sin(k * Math.PI) * 30;
      f.ids.forEach((id, j) => {
        ctx.fillStyle = geneColour(id);
        circle(ctx, x + j * bead, y, 4);
        ctx.fill();
        ctx.lineWidth = 1.5; ctx.strokeStyle = C.paper; ctx.stroke();
      });
    }
    // Proteins shipped from the nucleus into the mitochondria.
    for (const sh of ships) {
      const m = mpos[sh.to];
      const sx = narrow ? g.x : nb.x + nb.w + 9;
      const sy = narrow ? nb.y + nb.h + 9 : g.y;
      const k = ease(sh.t);
      ctx.fillStyle = geneColour(sh.id);
      ctx.beginPath();
      ctx.rect(sx + (m.x - sx) * k - 4, sy + (m.y - sy) * k - 4, 8, 8);
      ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.stroke();
    }

    const description = tr(
      `线粒体还剩 ${left} 个 · 移到核里工作 ${moved} 个 · 沉默片段 ${junk} 段`,
      `${left} left in mitochondria · ${moved} working in the nucleus · ${junk} silent fragments`,
    ) + (finished ? tr("。人的线粒体今天还保留 13 个蛋白质基因。", ". Human mitochondria still keep 13 protein genes.") : "");
    if (description !== status) out.textContent = status = description;
  }

  let elapsed = 0;
  animate(host, dt => {
    if (!play.isPlaying()) return;
    elapsed += dt;
    while (elapsed >= 1 / 60 && !finished) {
      elapsed -= 1 / 60;
      clock += 1 / 60;
      step(1 / 60);
    }
    draw();
  });
  reset();
}

const GENE_COLOURS = [C.ok, C.membrane, C.energy];
function geneColour(id: number): string {
  return GENE_COLOURS[id % GENE_COLOURS.length];
}
