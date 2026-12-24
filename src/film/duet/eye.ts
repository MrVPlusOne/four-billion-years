// The last experiment. Nothing on the test card moves, even when the
// dot vanishes. Follow the mark into the eye, and the nerve to the brain.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { scene } from "../battery/spinach-art";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { EYE, along, black, brain, brush, eyeball, lands } from "../replicators/blindspot-art";
import { underwater } from "../replicators/origin-art";
import { earlierEye, retina, sheets } from "../replicators/retina-art";
import { dawn } from "./eye-dawn";

const { cos, sin, PI } = Math;
const cross = 192, spot = 768, level = H / 2, red = C.selfish;

function plan(m: Moments) {
  const test = (zh: string, en: string) => m("blindspot", zh, en);
  const at = (zh: string, en: string) => m("onlyyou", zh, en);
  const gap = at("穿出去的那个地方", "and there"), empty = at("什么也看不见", "you see nothing");
  // Hold the ring before leaving the eye. The brush and the second card
  // come into view as the camera settles at the other end of the nerve.
  const pan = Math.max(gap + 2.06, empty), mind = Math.max(at("大脑", "your brain"), pan + 1.2);
  const fill = Math.max(at("补上了一块", "fills in the gap"), mind + 1.28);
  return {
    eyes: test("来用用你自己的眼睛", "use your own eyes"), close: test("闭上左眼", "Close your left eye"), look: test("盯住左边的十字", "look at the cross"),
    warning: test("别看", "Don't look at"), closer: test("慢慢地", "slowly"),
    still: test("到了某个地方", "Somewhere along the way"),
    eye: at("你的神经", "There's a place"), nerve: at("神经", "the nerve leaves"),
    leave: at("要从眼睛里穿出去", "leaves your eye"),
    gap, pan, mind, fill,
    past: Math.max(at("几亿年前", "Hundreds of millions of years ago"), fill + 2.1),
    wire: at("那根线", "that wire"), turn: at("拐错了一个弯", "took a wrong turn"),
    kept: at("再也没有改回来", "it was never put right"),
    explain: at("那个弯是怎么来的", "How that turn came about"),
    again: at("可刚才那一眼", "But what you saw just now"), pool: m("yours"),
  };
}
type Plan = ReturnType<typeof plan>;

function fixation(c: Pen, x: number, y: number, r: number) {
  line(c, `M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}`, black, r * .34);
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m), open = ease(t, p.pool, .92);
  if (open === 1) return dawn(c, t, m);
  c.drawImage(ground(), 0, 0, W, H);
  const show = ease(t, p.eye, .68), back = ease(t, Math.max(p.again, p.turn + 7.71), .7);
  const past = ease(t, p.past, .66);
  const type = { size: 44, weight: 640, halo: false };
  const dotAt = Math.max(p.look + .78, p.warning - .45);
  say(c, tr("用用你自己的眼睛", "Use your own eyes"), 480, 254,
    { ...type, alpha: during(t, p.eyes, p.close, .29) });
  say(c, tr("闭上左眼", "Close your left eye"), 480, 254,
    { ...type, size: 52, alpha: during(t, p.close, p.look + .05, .31) });
  faded(c, ease(t, p.look, .34) * (1 - show), () => fixation(c, cross, level, 28));
  say(c, tr("盯住十字", "Look at the cross"), 224, 119,
    { ...type, size: 36, alpha: during(t, p.look, p.warning + .16, .37) });
  say(c, tr("慢慢靠近", "Slowly closer"), 208, 119,
    { ...type, size: 39, alpha: during(t, p.closer, p.still, .41) });
  if (past < 1) {
    // The dot stays fixed until the camera follows the nerve out of the eye.
    const move = .5 - .5 * cos(PI * clamp((t - p.pan) / 2));
    scene(c, show, q => section(q, t, p, move));
    faded(c, ease(t, dotAt, .3), () => dot(c, spot + 607 * move, level, 17, red));
  }
  scene(c, past * (1 - back), q => history(q, t, p));
  faded(c, back, () => {
    fixation(c, cross, level, 28);
    dot(c, spot, level, 17, red);
  });
  scene(c, open, q => dawn(q, t, m));
}

// A right eye seen from above, turned to face right. Put the lens on the
// 15.5° ray from the actual dot. The opposite end lands on the optic disc.
const ex = 362, ey = 251, scale = 1.18;
const dx = spot - ex, dy = level - ey;
const angle = Math.atan2(dy, dx) - EYE.patch + Math.asin(-scale * EYE.lens * sin(EYE.patch) / Math.hypot(dx, dy));
const [px, py] = lands(EYE.patch);
const hx = ex - scale * (px * cos(angle) - py * sin(angle));
const hy = ey - scale * (px * sin(angle) + py * cos(angle));

function section(c: Pen, t: number, p: Plan, move: number) {
  c.save();
  c.translate(607 * move, 0);
  c.save();
  c.translate(ex, ey);
  c.rotate(PI + angle);
  c.scale(scale, scale);
  eyeball(c);

  // Signals come from either side of the gap. None starts in it.
  const a = Math.atan2(py, px);
  for (const side of [-1, 1]) {
    const wire = new Path2D();
    wire.arc(0, 0, 152, side * 1.7, a + side * .12, side > 0);
    wire.quadraticCurveTo(152 * cos(a), 152 * sin(a), ...along(.09, side));
    for (let i = 3; i <= 30; i++) wire.lineTo(...along(i / 30, side));
    c.save();
    c.setLineDash([12, 83]);
    c.lineDashOffset = -92 * (t - p.nerve) - 32 * side;
    line(c, wire, mix(C.ink, C.proton, .44), 5.1);
    line(c, wire, mix(C.energy, C.paper, .56), 3.2);
    c.restore();
  }
  c.restore();
  const light = ease(t, p.leave, clamp(p.gap - p.leave + .1, .69, 1.23));
  drawn(c, `M${spot} ${level}L${hx} ${hy}`, Math.hypot(spot - hx, level - hy), light, red, 2.3);
  const mark = ease(t, p.gap, .56);
  ring(c, hx, hy, 35, 35, mark, C.paper);
  ring(c, hx, hy, 33, 33, mark, red);
  faded(c, mark, () => {
    line(c, `M${hx - 30} ${hy + 18}L92 374`, C.ink, 1.7);
    say(c, tr("盲点", "Blind spot"), 116, 400, { size: 26, weight: 650 });
  });
  faded(c, ease(t, p.nerve) * (1 - move), () => {
    line(c, "M83 155L95 101", C.ink, 1.7);
    say(c, tr("视神经", "Optic nerve"), 124, 79, { size: 24, weight: 600, color: C.membrane });
  });
  if (move) {
    c.translate(-546, 12);
    c.save();
    c.scale(.75, .75);
    brain(c);
    c.restore();
    faded(c, ease(t, p.mind, .55), () => perception(c, t, p));
  }
  c.restore();
}

// A second, smaller card in the brain. The hatching stands for missing
// information. The paint comes from the white immediately beside it.
function perception(c: Pen, t: number, p: Plan) {
  const paper = new Path2D(), hole = new Path2D();
  paper.roundRect(68, 147, 404, 195, 7);
  fill(c, paper, C.paper);
  line(c, paper, C.ink, 2.2);
  fixation(c, 161, 245, 17);
  const dip = ease(t, p.mind + .48, .52), stroke = ease(t, p.fill, .5), lift = ease(t, p.fill + .38, .22);
  const x = lerp(301, 429, stroke);
  hole.arc(364, 245, 50, 0, 2 * PI);
  fill(c, hole, mix(C.dead, C.paper, .36));
  const cuts = new Path2D();
  for (let i = -80; i < 80; i += 8) {
    cuts.moveTo(304 + i, 305);
    cuts.lineTo(424 + i, 185);
  }
  hatch(c, hole, cuts, C.inkSoft);
  line(c, hole, C.inkSoft, 1.6);
  const fresh = new Path2D("M287 188");
  for (let y = 188; y <= 302; y++) fresh.lineTo(x + 3 * sin(y * .29) + 5 * cos(y * .06), y);
  fresh.lineTo(287, 302);
  fill(c, fresh, C.paper);
  faded(c, dip * (1 - lift), () => {
    c.translate(x - 22 * (1 - dip) + 21 * lift, 245 - 36 * (1 - dip + lift) + 4 * sin(stroke * 14));
    c.scale(1.34, 1.34);
    brush(c, C.paper, dip);
  });
}

// Back into the sea. Keep the exit at the foot of the cup while its
// sides open, then come close enough to see individual receptors.
function history(c: Pen, t: number, p: Plan) {
  const split = ease(t, p.turn + 1.78, .64);
  if (split < 1) {
    c.drawImage(ground("deep"), 0, 0, W, H);
    underwater(c, t, -340);
    c.fillStyle = wash(mix(C.ink, C.membrane, .31), .39);
    c.fillRect(0, 0, W, H);
    const time = ease(t, p.past, p.turn - p.past + .15);
    const bent = ease(t, p.turn, .9);
    const nearer = ease(t, p.kept, Math.max(1.5, p.explain - p.kept));
    c.save();
    c.translate(480 - 240 * nearer, 401 - 86 * nearer);
    const zoom = 1.14 + .61 * nearer;
    c.scale(zoom, zoom);
    cup(c, .315 + .084 * time, bent, t - p.wire);
    const mark = ease(t, p.turn + .45, .52);
    ring(c, 0, 0, 51, 54, mark, C.paper);
    ring(c, 0, 0, 48, 51, mark, red);
    c.restore();
    say(c, tr("几亿年前", "Hundreds of millions of years ago"), 480, 60,
      { size: 30, weight: 600, color: C.paper, halo: false, alpha: 1 - nearer });
  }
  scene(c, split, compare);
}

const rust = mix(C.selfish, C.energy, .26), umber = mix(rust, C.ink, .64);
const receptor = () => cached("cup receptor", () => plate(16, 40, c => {
  c.translate(8, 17);
  const shape = new Path2D("M-4 17V1Q-8 -10 0 -14Q8 -10 4 1V17Q1 22 -4 17Z");
  fill(c, shape, mix(rust, C.paper, .73));
  c.save();
  c.clip(shape);
  bloom(c, 3, -2, 5, 16, rust, .31, 9);
  bloom(c, -2, -8, 3, 7, C.card, .72, 12);
  line(c, "M0 20V5", rust, 8);
  line(c, "M-4 7H4M-4 10H4M-4 13H4M-4 16H4", wash(C.paper, .7), .7);
  grain(c, shape, .54);
  c.restore();
  line(c, shape, umber, 1.1);
  dot(c, 0, -6, 2.6, mix(rust, C.ink, .46));
}));

function cup(c: Pen, k: number, bend: number, age: number) {
  // The same arc and the same colours as the cup in the first film.
  const arc = lerp(1.95, .02, k), r = 1.95 * 185 / arc;
  const wall = new Path2D();
  wall.arc(0, -r, r, PI / 2 - arc, PI / 2 + arc);
  line(c, wall, C.ink, 67);
  line(c, wall, mix(C.paper, C.energy, .12), 63);
  c.save();
  // The sensitive layer is continuous until the growing fibres reach it.
  const through = ease(bend, .13, .13);
  const gap = new Path2D();
  gap.rect(-520, -510, 520 - 20 * through, 1000);
  gap.rect(20 * through, -510, 520 - 20 * through, 1000);
  c.clip(gap);
  c.translate(0, -185);
  c.rotate(PI / 2);
  earlierEye(c, k);
  c.restore();
  const cells = receptor();
  const cell = (i: number) => {
    const theta = i * arc / 26.5;
    c.save();
    c.translate(r * sin(theta), r * (cos(theta) - 1));
    c.rotate(-theta);
    c.drawImage(cells, -8, -17, 16, 40);
    line(c, "M-4 25l-2 4M0 25l-2 5M4 25l-2 5", wash(umber, .49), .68);
    c.restore();
  };
  faded(c, 1 - through, () => [-1, 0, 1].forEach(cell));
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    // Outer segments sit against pigment, with the fibres on the inside.
    const backing = new Path2D();
    backing.arc(0, -r, r + 19, PI / 2 - arc, PI / 2 - 25 * through / r);
    line(c, backing, umber, 10);
    line(c, backing, wash(rust, .48), 6);
    for (let j = 2; j <= 26; j++) cell(j);
    for (let i = 0; i < 4; i++) {
      const path = new Path2D(), radius = r - 17 - 4 * i, out = 15 - 4.3 * i;
      const start = (17 + 3 * i) * arc / 26.5;
      path.moveTo((r - 12) * sin(start), (r - 12) * cos(start) - r);
      path.arc(0, -r, radius, PI / 2 - start, PI / 2 - 37 / radius);
      path.quadraticCurveTo(out, radius - r + 1, out, 15);
      path.bezierCurveTo(out, 82, out * 1.45 + 10 * side, 93, out * 1.54 + 4 * side, 240);
      const length = r - 12 - radius + radius * start - 37;
      const tip = length * ease(age, 0, .63) + 285 * bend;
      drawn(c, path, length + 285, tip / (length + 285), mix(C.membrane, C.ink, .55), 5.3);
      drawn(c, path, length + 285, tip / (length + 285), mix(C.membrane, C.water, i % 2 ? .48 : .21), 3.2);
      if (i === 2) faded(c, ease(bend, .62, .38), () => {
        c.setLineDash([10, 74]);
        c.lineDashOffset = -age * 123;
        line(c, path, mix(C.energy, C.paper, .49), 3);
      });
    }
    c.restore();
  }
}

function compare(c: Pen) {
  c.drawImage(ground(), 0, 0, W, H);
  for (const sheet of [sheets.human, sheets.octopus]) {
    const ours = sheet.kind === "human", x = ours ? 240 : 720;
    c.save();
    c.beginPath();
    c.rect(x - 240, 161, 480, H);
    c.clip();
    c.translate(x, 55);
    retina(c, sheet, 0, { light: [], speed: 365, wires: 1 });
    if (ours) {
      const spot = new Path2D();
      spot.ellipse(0, 280, 58, 119, 0, 0, PI * 2);
      line(c, spot, C.paper, 10); line(c, spot, red, 6);
    }
    c.restore();
    say(c, ours ? tr("人眼", "Human") : tr("章鱼眼", "Octopus"), x - 115, 73, { size: 33, weight: 660 });
    if (ours) {
      line(c, "M132 158H175L228 215", red, 3.3);
      say(c, tr("盲点", "Blind spot"), x - 115, 131, { size: 31, color: red, weight: 680 });
    }
    // Both cuts face the light above. In the octopus the cable gathers
    // outside the receptors, so the sensitive layer remains continuous.
    c.save(); c.translate(x + 80, 99);
    const shape = new Path2D();
    shape.arc(0, 0, 68, 0, PI * 2);
    fill(c, shape, C.water); line(c, shape, C.inkSoft, 5);
    const lens = new Path2D();
    lens.ellipse(0, -42, 37, 15, 0, 0, PI * 2);
    fill(c, lens, C.paper); line(c, lens, C.inkSoft, 2.5);
    const layer = "M-61 0A61 61 0 0 0 61 0";
    line(c, layer, rust, 10);
    const y = ours ? 51 : 73;
    const wires = `M-${y} 0Q-${y} ${y} 0 ${y}V94M${y} 0Q${y} ${y} 0 ${y}`;
    line(c, wires, C.ink, 13); line(c, wires, C.membrane, 9);
    if (ours) ring(c, 0, 61, 20, 19, 1, red);
    c.restore();
  }
  line(c, "M480 0V540", C.paper, 8);
  line(c, "M480 0V540", mix(C.ink, C.paper, .38), 1.5);
}
