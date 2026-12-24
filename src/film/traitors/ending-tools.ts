// Hold each trick in view, then put the things that do them on the bench.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { mitochondrion, nucleus, petriDish, pipette, virus } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, W, H, cached, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { membrane } from "../membrane";
import { dna, slip } from "../molecules";
import { shears } from "../tools/borrow-art";
import { endCard } from "../replicators/finale";
import { wood } from "../shuffle/dice-art";

const { cos, sin, PI } = Math;
// Beginning of the RNA drawn in cells.virus.
export const message = "AUCGUAC";

// Fade whole scenes as a unit. Fading their separate strokes would show
// the writing on the DNA through the wall of the cell in front of it.
export function dissolve(c: Pen, k: number, draw: (q: Pen) => void) {
  if (!k) return;
  if (k === 1) return draw(c);
  const page = cached("dissolve", () => plate(W, H, () => {}));
  const q = page.getContext("2d")!;
  q.save();
  q.clearRect(0, 0, W, H);
  draw(q);
  q.restore();
  faded(c, k, () => c.drawImage(page, 0, 0, W, H));
}

function plan(m: Moments) {
  const f = (zh: string, en: string) => m("finale", zh, en);
  const virus = f("病毒，会把", "Viruses");
  const send = Math.max(f("会把字母", "know how"), virus + .69);
  const arrived = send + .78;
  return {
    now: m("finale"), virus, send, arrived,
    bacteria: Math.max(f("细菌", "Bacteria"), arrived + 1.5),
    remember: f("会照着", "remember a virus"),
    match: f("记下来的样子", "a virus,"), cut: f("剪断", "cut its DNA"),
    borrow: f("要是把它们的本事", "What if we borrowed"),
    next: f("下一集", "Next time"), name: f("老规矩", "Old Rules"),
  };
}
type Plan = ReturnType<typeof plan>;

export function finale(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const second = ease(t, p.bacteria, .45);
  const bench = ease(t, Math.max(p.borrow, p.cut + 2.22), .96);
  const night = ease(t, p.next, p.name - p.next);
  if (second < 1) delivery(c, t, p);
  if (bench < 1) dissolve(c, second, q => defence(q, t, p));
  if (night < 1) dissolve(c, bench, q => workbench(q, t));
  // The title starts half a second after the water appears on the card.
  dissolve(c, night, q => endCard(q, t, p.name - .5, m.end("end"),
    tr("老规矩，新工具", "Old Rules, New Tools"), () => strand(q, t)));
}

// A section of the cell, seen just where the envelope joins it.
const wall = (s: number) => {
  const d = Math.hypot(1, s / 464);
  return { x: 402 + s * s / 928, y: 264 + s, nx: -1 / d, ny: s / (464 * d) };
};

const cell = new Path2D("M960 0");
for (let i = -270; i < 285; i += 4) cell.lineTo(wall(i).x, wall(i).y);
cell.lineTo(960, 551);

function cytoplasm() {
  return cached("recipient", () => plate(W, H, c => {
    c.drawImage(ground("water"), 0, 0, W, H);
    bloom(c, 627, 278, 285, 183, C.paper, .71, 8);
    bloom(c, 957, 148, 230, 230, C.membrane, .22, 9);
    const r = brushRandom(1213);
    for (let i = 0; i < 650; i++) {
      const x = 397 + 580 * r(), y = H * r();
      dot(c, x, y, .35 + r() ** 3 * 2.6, wash(C.ink, .08 + .16 * r()));
    }
    grain(c, new Path2D("M0 0H960V540H0Z"), .35);
  }));
}

// Take out the curled transcript. The same open envelope can now be
// seen before and after its message has passed into the cell.
function envelope() {
  return cached("open virus", () => plate(418, 418, c => {
    virus(c, 209, 209, 299, { cut: 1 });
    c.globalCompositeOperation = "destination-out";
    fill(c, oval(209, 209, 121), C.ink);
  }));
}

function delivery(c: Pen, t: number, p: Plan) {
  const age = t - p.now;
  const arrive = ease(t, p.virus, .41);
  const dock = ease(t, p.virus, .65);
  const open = ease(t, p.send - .3, .47);
  // A gentler peak speed than the camera ease, so the eye can keep
  // following the same letter all the way through the opening.
  const progress = clamp((t - p.send) / (p.arrived - p.send));
  const pass = progress ** 2 * (3 - 2 * progress);
  const x = 179 + 96 * dock, y = 264;
  c.drawImage(ground("deep"), 0, 0, W, H);
  faded(c, arrive, () => {
    c.save();
    c.clip(oval(x, y, 124));
    c.drawImage(cytoplasm(), 0, 0, W, H);
    c.restore();
    c.drawImage(envelope(), x - 209, y - 209, 418, 418);
  });
  c.save();
  c.clip(cell);
  c.drawImage(cytoplasm(), 0, 0, W, H);
  c.restore();
  nucleus(c, 1032, 519, 486, { t: age });
  mitochondrion(c, 817, 97, 217, { t: age, angle: -.32 + .04 * sin(age) });
  mitochondrion(c, 604, 457, 147, { t: age + .4, angle: .74 });
  const h = 112 * open;
  membrane(c, { x0: -330, x1: 350, thick: 33, along: wall, t: age, gaps: [[-h, h]] });
  faded(c, open, () => {
    // Join the lipids of the two envelopes around the open throat.
    const a = .67 * open, u = x + 130 * cos(a), v = 130 * sin(a);
    c.save();
    c.clip(new Path2D(`M${u - 24} ${y - v}H${wall(h).x}v${2 * v}H${u - 24}Z`));
    c.drawImage(cytoplasm(), 0, 0, W, H);
    c.restore();
    for (const side of [-1, 1]) {
      const lip = (s: number) => {
        const k = s / 78;
        const dx = wall(h).x - u, dy = h - v;
        const X = u + k * dx + 11 * k * (1 - k);
        const Y = v + k * dy - 94 * k * (1 - k);
        const nx = 94 * (1 - 2 * k) - dy, ny = dx + 11 * (1 - 2 * k), d = Math.hypot(nx, ny);
        return { x: X, y: y + side * Y, nx: nx / d, ny: side * ny / d };
      };
      membrane(c, { x0: -8, x1: 83, thick: 28, along: lip, t: age });
    }
  });
  const centre = lerp(x - 3, 649, pass), wide = lerp(100, 198, pass * pass);
  slip(c, u => [centre + (2 * u - 1) * wide, y - 6 - pass * pass * 14 + 7 * sin(u * 5 + age)],
    { seq: message, t: age, alpha: arrive });
}

// A single enlarged stretch of DNA goes between the blades.
function defence(c: Pen, t: number, p: Plan) {
  c.drawImage(ground("water"), 0, 0, W, H);
  const arrive = ease(t, p.remember, .62);
  const cut = ease(t, p.cut, .32), release = ease(t, p.cut + .25, .68);
  const mark = ease(t, p.match, .32);
  shears(c, 480, 225 - 26 * (1 - arrive) - 18 * release, .94, 0,
    .46 * (1 - cut) + .22 * release, () => {
      for (const side of [-1, 1]) {
        const x = 480 + side * 76 * release, y = 317 - side * 18 * release;
        const ink = mix(C.membrane, C.ink, .46);
        for (const edge of [-1, 1]) {
          const rail = `M${x} ${y + 42 * edge}h${side * 330}`;
          line(c, rail, ink, 12);
          line(c, rail, C.membrane, 7);
        }
        for (let i = 0; i < 3; i++) {
          const u = x + side * (55 + 110 * i);
          const index = side < 0 ? 2 - i : 3 + i;
          const colour = index === 1 ? mix(ink, C.selfish, mark) : ink;
          const tab = new Path2D();
          tab.roundRect(u - 40, y - 36, 80, 72, 9);
          fill(c, tab, mix(C.paper, colour, .12));
          line(c, tab, colour, 2.3);
          say(c, "ACGTCA"[index], u, y, { size: 56, color: colour, weight: 730, halo: false });
        }
      }
    });
}

function workbench(c: Pen, t: number) {
  c.drawImage(cached("workbench", () => plate(W, H, q => {
    q.save();
    q.translate(0, H); q.rotate(-PI / 2);
    for (let i = 0; i < 3; i++) q.drawImage(wood(185, W), 185 * i, 0, 185, W);
    q.restore();
    bloom(q, 177, 509, 407, 164, C.ink, .21, 83);
    bloom(q, 832, 107, 353, 164, C.paper, .33, 73);
    fill(q, "M0 282L247 0H616L138 540H0ZM183 540L661 0H835L357 540Z", wash(C.paper, .19));
    pipette(q, 459, 63, 254, { level: .65, angle: -1.44 });
    for (const x of [261, 697]) {
      petriDish(q, x, 244, 376, { colour: x < 480 ? C.membrane : C.ok });
      const label = new Path2D(`M${x - 163} 436l330 -2 -3 47 -329 2Z`);
      fill(q, label, C.paper);
      grain(q, label, .28);
      line(q, label, wash(C.ink, .56), 1.2);
    }
  })), 0, 0, W, H);
  virus(c, 261, 244 + 3 * sin(t), 232, { cut: 1, t });
  shears(c, 697, 244, .61, -.42, .62 + .08 * sin(t), () => {});
  say(c, tr("送进细胞", "Get letters into a cell"), 261, 457, { size: 30, weight: 650, halo: false });
  say(c, tr("剪断 DNA", "Cut DNA in two"), 697, 457, { size: 30, weight: 650, halo: false });
}

function strand(c: Pen, t: number) {
  dna(c, u => [-49 + 1058 * u, 505 + 12 * sin(u * 7 + .63 * t)], {
    seq: "GACGTTCATGG".repeat(11), twist: 1, t: t * .48,
    strands: [mix(C.membrane, C.water, .56), mix(C.ok, C.water, .63)], alpha: .71,
  });
}
