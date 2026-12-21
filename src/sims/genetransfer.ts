// Follow one protein-coding gene before fast-forwarding through many moves.
import { stepPlayer } from "./step-player";
import { guidedExample } from "./guided-example";
import { proteinSurface } from "./protein-surface";
import { C, NARROW, PEN, arrow, circle, easeInOut as ease, guide, label, legend, reducedMotion, stage } from "./lib";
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
  const ribosome = proteinSurface(65, 47, [[23,20,20,13], [40,15,19,12], [34,36,25,8]]);
  const still = reducedMotion();
  let example: number | null = 0, progress = 1;
  const walkthrough = guidedExample(host, [
    tr("左边的线粒体破了，漏出几截 DNA，右边的线粒体还留着同一份基因。", "One mitochondrion spills DNA while its neighbour still holds a copy of the same gene."),
    tr("修补染色体时缝进去的碎片，大多像这个灰点一样，留在核里却派不上用场。", "Most scraps stitched into a chromosome during a repair sit there unused, like this grey dot."),
    tr("绿点是个完整的基因，碰巧接在一个能让它开工的开关旁边。", "The green dot is a whole gene that happens to land beside a switch that can turn it on."),
    tr("基因留在染色体上，照它抄出的信使 RNA 把做零件的说明带出细胞核。", "The gene stays put while a messenger RNA copy carries its instructions out of the nucleus."),
    tr("核糖体照着 RNA 造出蛋白质，其中一小段氨基酸恰好能当地址。", "A ribosome reads the RNA and makes a protein with a short stretch of amino acids that serves as an address."),
    tr("线粒体膜上的入口认出了这个地址，把蛋白质送了进去。", "A gate in the mitochondrial membrane recognises the address and brings the protein inside."),
    tr("往后就算线粒体丢了自己的那份基因，细胞也能照着核里的那份继续给它供货。", "The mitochondrial copy can now be lost over generations because the gene in the nucleus still supplies the part."),
  ], tr("快进看许多次", "Many transfers"), i => {
    example = i;
    if (i === null) {
      reset();
      play.set(!still);
    } else {
      play.set(false);
      progress = still || i === 0 ? 1 : 0;
      draw();
    }
  });
  const play = stepPlayer(walkthrough.extra, false, onPlay);
  const { out } = walkthrough;
  walkthrough.extra.querySelector<HTMLButtonElement>(".btn-play")!.dataset.action = "run";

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
    status = "";
    moved = 0;
    junk = 0;
    acc = 0;
    draw();
  };
  const living = () => START_GENES - moved;

  function breakOne(random: () => number) {
    if (living() <= KEEP) return;
    const m = Math.floor(random() * MITOS.length);
    broke.push({ mito: m, t: 0 });
    const present = ring.filter((g) => g.fade === 0);
    const start = Math.floor(random() * present.length);
    const n = 1 + Math.floor(random() * 3);
    const ids = Array.from({ length: n }, (_, i) => present[(start + i) % present.length].id);
    flights.push({ ids, from: m, row: Math.floor(random() * ROWS), t: 0 });
  }

  function land(f: Flight, random: () => number) {
    const rowBeads = rows[f.row];
    for (const id of f.ids) {
      const stillThere = ring.some((g) => g.id === id && g.fade === 0);
      const works = stillThere && living() > KEEP && random() < WORKS && !working.includes(id);
      rowBeads.push({ id: works ? id : -1, works, born: clock });
      if (works) {
        moved++;
        working.push(id);
        // Highlight the first shipment from each new working gene.
        ships.push({ id, to: (f.from + 1) % MITOS.length, t: 0 });
      } else junk++;
    }
  }

  function step(random: () => number) {
    const dt = 1 / 60;
    clock += dt;
    acc += dt;
    while (acc > EVERY) {
      acc -= EVERY;
      breakOne(random);
    }
    for (const f of flights) {
      f.t += dt / FLIGHT;
      if (f.t >= 1) land(f, random);
    }
    flights = flights.filter((f) => f.t < 1);
    for (const g of ring) if (g.fade > 0) g.fade += dt / 1.6;
    ring = ring.filter((g) => g.fade < 1);
    for (const b of broke) b.t += dt;
    broke = broke.filter((b) => b.t < 0.7);
    // Proteins of moved genes are made outside and shipped into the mitochondria.
    if (living() > KEEP && working.length && random() < dt * Math.min(6, 1 + working.length * 0.3))
      ships.push({ id: working[Math.floor(random() * working.length)], to: Math.floor(random() * MITOS.length), t: 0 });
    for (const sh of ships) {
      sh.t += dt / SHIP;
      if (sh.t < 1) continue;
      // Only after an import can the mitochondrial copy become dispensable.
      const original = ring.find(g => g.id === sh.id);
      if (original && !original.fade) original.fade = 0.001;
    }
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

  function drawExample(i: number, t: number) {
    const { ctx, w, h } = s;
    const scale = Math.min(w / 320, h / 350);
    const width = Math.min(465, w / scale);
    const left = width * 0.24, right = width * 0.73;
    const k = ease(t);
    const centre = { align: "center", size: 13, weight: 600 } as const;
    ctx.save();
    ctx.translate((w - width * scale) / 2, (h - 350 * scale) / 2);
    ctx.scale(scale, scale);
    ctx.lineCap = ctx.lineJoin = "round";

    ctx.beginPath(); ctx.roundRect(10, 9, width - 20, 103, 16);
    ctx.save(); ctx.clip();
    ctx.drawImage(envelope, 10, 9, width - 20, 103);
    ctx.restore();
    ctx.lineWidth = 2; ctx.strokeStyle = C.machine; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(14, 13, width - 28, 95, 12);
    ctx.lineWidth = 1; ctx.stroke();
    label(ctx, tr("细胞核里的染色体", "Chromosome in the nucleus"), width / 2, 31, centre);
    for (const y of [64, 70]) {
      ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(28, y); ctx.lineTo(width - 28, y); ctx.stroke();
    }
    for (let x = 30; x < width - 28; x += 6) {
      ctx.beginPath(); ctx.moveTo(x, 64); ctx.lineTo(x, 70); ctx.lineWidth = 1; ctx.stroke();
    }
    function dot(x: number, y: number, color: string) {
      circle(ctx, x, y, 7); ctx.fillStyle = color; ctx.fill();
      ctx.lineWidth = 1.6; ctx.strokeStyle = C.ink; ctx.stroke();
    }

    // A broken donor and an intact recipient keep the two copies distinct.
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(left + side * 9, 278); ctx.rotate(side * 0.21);
      ctx.beginPath(); ctx.rect(side < 0 ? -60 : 0, -30, 60, 60); ctx.clip();
      mito(ctx, 0, 0, 108, 54, 0);
      ctx.restore();
    }
    label(ctx, tr("破裂的线粒体", "Broken mitochondrion"), left + 5, 330, { ...centre, size: 12 });
    mito(ctx, right, 281, 137, 68, 0);
    ctx.save();
    ctx.globalAlpha = i === 6 ? 1 - k : 1;
    dot(right - 8, 280, C.ok);
    ctx.restore();
    label(ctx, i === 6 && k === 1 ? tr("原来的基因丢失", "Original gene lost") : tr("线粒体里的原件", "Mitochondrial copy"), right, 330, centre);

    const scrap = i === 0 ? 0 : i === 1 ? k : 1;
    dot(left - 20 * (1 - scrap), 211 - 144 * scrap, scrap === 1 ? C.dead : C.machine);
    if (scrap === 1) label(ctx, tr("沉默片段", "Silent DNA"), left, 92, centre);
    const gene = i < 2 ? 0 : i === 2 ? k : 1;
    const gx = left + 16 + (right - left - 16) * gene;
    dot(gx, 227 - 160 * gene, C.ok);
    if (i < 2) label(ctx, tr("DNA 碎片", i === 0 ? "DNA fragments" : "DNA fragment"), left, 185, centre);
    if (i >= 2) {
      arrow(ctx, right - 44, 53, right - 12, 53, C.ok, 2.5);
      label(ctx, tr("开关", "Switch"), right - 34, 92, centre);
      if (gene === 1) label(ctx, tr("基因", "Gene"), right + 24, 92, centre);
    }

    if (i >= 3) {
      const y = i === 3 ? 74 + k * 87 : 161;
      ctx.beginPath();
      for (let dx = -54; dx <= 54; dx++) ctx.lineTo(right + dx, y + 4 * Math.sin(dx * 0.28));
      ctx.lineWidth = 2.5; ctx.strokeStyle = C.ink; ctx.stroke();
      label(ctx, tr("信使 RNA", "Messenger RNA"), left + 5, 161, centre);
      if (i === 3) arrow(ctx, right, 86, right, 141, C.membrane, 2);
    }
    if (i >= 4) {
      const rx = right - 27 * (1 - (i === 4 ? k : 1));
      ctx.drawImage(ribosome, rx - 32, 132, 65, 47);
      label(ctx, tr("核糖体", "Ribosome"), rx, 125, centre);
      const y = i === 4 ? 175 + k * 38 : i === 5 ? 213 + k * 65 : 278;
      const x = right + 18;
      ctx.save(); ctx.globalAlpha = i === 4 ? k : 1;
      ctx.fillStyle = C.ok; ctx.fillRect(x - 9, y - 9, 18, 18);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.strokeRect(x - 9, y - 9, 18, 18);
      ctx.beginPath(); ctx.moveTo(x, y + 9); ctx.lineTo(x, y + 17); ctx.lineTo(x + 7, y + 17);
      ctx.strokeStyle = C.membrane; ctx.lineWidth = 4; ctx.stroke();
      ctx.restore();
      if (i >= 5) {
        ctx.fillStyle = C.machine;
        for (const side of [-1, 1]) {
          ctx.beginPath(); ctx.roundRect(x + side * 14 - 4, 241, 8, 19, 3); ctx.fill();
        }
      }
      label(ctx, i === 4 ? tr("带地址的蛋白质", "Protein with address") : tr("蛋白质入口", "Import gate"), left + 5, 216, centre);
      arrow(ctx, left + 82, 216, x - 18, i === 4 ? 224 : 247);
    }
    ctx.restore();
  }

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    if (example !== null) {
      drawExample(example, progress);
      return;
    }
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
    const left = ring.length;
    label(ctx, String(left), g.x, g.y - 14, { align: "center", weight: 600, size: 16, halo: false });
    label(ctx, tr("编码蛋白质", "protein-coding"), g.x, g.y + 4, { align: "center", halo: false });
    label(ctx, tr("的基因", "genes"), g.x, g.y + 20, { align: "center", halo: false });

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
    // Proteins made outside the nucleus travel into the mitochondria.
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
  play.animate(host, dt => {
    if (example !== null) {
      if (progress === 1) return;
      progress = Math.min(1, progress + dt / 1.15);
      draw();
      return;
    }
    if (!play.isPlaying()) return;
    elapsed += dt * 4;
    while (elapsed >= 1 / 60 && !finished) {
      elapsed -= 1 / 60;
      step(Math.random);
    }
    draw();
  }, () => example !== null && progress < 1);
  if (el.dataset.lectureStep === undefined) walkthrough.start();
  guide(el, (part, tick, previous, random) => {
    // Select the real step once, so Back still works after a hand-off.
    if (previous < 0) walkthrough.go(part);
    if (example === null) {
      for (let i = Math.max(0, previous); i < tick && !finished; i++) step(random);
      // Stop on the overlap: the counts sum to more than the original 60.
      const playing = tick > 0 && tick !== 600 && !finished;
      if (play.isPlaying() !== playing) play.set(playing);
    } else progress = tick / 100;
    draw();
  }, Array(8).fill(1729));
}

const GENE_COLOURS = [C.ok, C.membrane, C.energy];
function geneColour(id: number): string {
  return GENE_COLOURS[id % GENE_COLOURS.length];
}
