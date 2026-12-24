// The same cleft at three scales. Keep the silhouette of the course synapse,
// but follow a dispersed puff of transmitter all the way to the receptors.
import { dot, fill, line, type Pen } from "../../sims/illustration";
import { blue, edge, oval, pale, pen, rim, specimen, surface, type Pose } from "../cells-art";
import { C, clamp, ease, faded, lerp, mix, wash } from "../kit";
import { keyline } from "../membrane-art";

const violet = mix(C.membrane, C.selfish, .58);
const molecule = new Path2D("M-.27-1Q0-1.24 .31-.97L1 .34Q1.18 .89 .5 .9L-.69 .78Q-1.2 .7-.96 .18Z");

export function messenger(c: Pen, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  fill(c, molecule, violet);
  line(c, molecule, edge(violet), .23);
  line(c, "M-.5 .23L-.07-.56", wash(C.paper, .71), .18);
  c.restore();
}

export function sodium(c: Pen, x: number, y: number, r: number) {
  dot(c, x, y, r, C.energy);
  line(c, oval(x, y, r), edge(C.energy), .15 * r);
  line(c, `M${x - r * .53} ${y}h${r * 1.06}M${x} ${y - r * .53}v${r * 1.06}`, C.ink, .26 * r);
}

// Of the five receptors shown, three catch a messenger in this puff.
export const boundSites = [-2, 0, 1];

// The bottom of the docked vesicle touches the terminal at y = -7.5.
// Join their contours there, widen the mouth, then let the empty cup flatten.
function terminal(spill: number, pore: number) {
  const top = new Path2D("M-11-43V-35C-37-32-46-12-27-9Q-13-7.5-8.6-7.5");
  const depth = 1 - ease(spill, .57, .42);
  if (spill > 0 && depth > 0) {
    const mouth = 8.6 * pore;
    const y = -7.5 - 5.1 * depth;
    top.lineTo(-mouth, -7.5);
    top.bezierCurveTo(-2.8 - .27 * mouth, -7.5, -5.1, y + 2.8 * depth, -5.1, y);
    top.ellipse(0, y, 5.1, 5.1 * depth, 0, Math.PI, 2 * Math.PI);
    top.bezierCurveTo(5.1, y + 2.8 * depth, 2.8 + .27 * mouth, -7.5, mouth, -7.5);
  }
  top.lineTo(8.6, -7.5);
  top.quadraticCurveTo(13, -7.5, 27, -9);
  top.bezierCurveTo(44, -11, 36, -32, 11, -35);
  top.lineTo(11, -43);
  return top;
}

export function synapse(c: Pen, x: number, y: number, size: number, o: Pose & { dock?: number; spill?: number; open?: number } = {}) {
  specimen(c, x, y, size, o, t => {
    const { dock = 0, spill = 0, open = 0 } = o;
    const pore = ease(spill, 0, .23);
    const top = terminal(spill, pore);
    const bottom = new Path2D("M-50 36Q-44 11-28 10Q0 8 28 10Q46 11 50 36");
    if (spill > 0) faded(c, 1 - pore, () => fill(c, oval(0, -12.6, 5.1), C.water));
    for (const path of [top, bottom]) {
      surface(c, path, 51, 45, pale(C.membrane, .81));
      rim(c, path, C.membrane, 2.3);
    }
    for (let i = -2; i <= 2; i++) {
      const px = i * 13, py = i ? -17.5 - (i % 2) ** 2 * 6 + Math.sin(t + i) : -25 + 12.4 * dock;
      if (i || !spill) {
        const vesicle = oval(px, py, 5.1);
        fill(c, vesicle, C.water);
        line(c, vesicle, blue, pen(c, 1.14, .75));
      }
      const opening = boundSites.includes(i) ? open : 0;
      for (const side of [-1, 1]) {
        const lip = new Path2D();
        lip.roundRect(i * 12 + side * (1.46 + opening * 1.4) - 1.33, 5.2 + .16 * i * i, 2.66, 8.8, 1.3);
        fill(c, lip, pale(C.machine, .25));
        line(c, lip, keyline, pen(c, 1, .65));
      }
      // First clear the mouth together. Only then fan out across the cleft.
      const drop = i ? 0 : .5 - .5 * Math.cos(Math.PI * clamp((spill - .1) / .5));
      for (let j = 0; j < 5; j++) {
        const a = [2, 1, 4, 3, 0][j] * Math.PI * .4;
        const from = j === 0 || j === 4 ? .36 : .46;
        const u = i ? 0 : .5 - .5 * Math.cos(Math.PI * clamp((spill - from) / (1 - from)));
        const spread = Math.sin(Math.PI * u);
        const site = boundSites[j], bound = site !== undefined;
        const tx = bound ? 12 * site + (j === 1 ? 1 : -1) * (1.5 + 1.4 * open)
          : (j === 3 ? -13 : 28) + 2.8 * Math.cos(1.7 * t + a);
        const ty = bound ? 3.5 + .16 * site * site : (j === 3 ? -3 : 0) + 1.6 * Math.sin(t + a);
        const dx = lerp(px + Math.cos(a) * 2.8, tx, u);
        const dy = lerp(lerp(py, -1.9, drop) + Math.sin(a) * 2.8, ty, u);
        messenger(c, dx + .45 * spread * Math.sin(t * 3 + a), dy + .7 * spread * Math.sin(a + t * 2), 1.28 + .32 * u);
      }
    }
  });
}

// The gold contact and its side branches grow with the connection's strength.
export function junction(c: Pen, x: number, y: number, growth: number, light: number, size = 1) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  const ink = edge(C.proton), r = 5 + growth * 8;
  const pigment = mix(C.membrane, C.energy, .19 + .81 * growth);
  for (const side of [-1, 1]) {
    const k = ease(growth, side < 0 ? .04 : .46, .44);
    faded(c, k, () => {
      const v = side * 19;
      const twig = `M-24 0Q-12 ${v} 3 ${v}`;
      line(c, twig, blue, 4);
      line(c, twig, pigment, 2);
      dot(c, 4, v, 6.4 * k, ink);
      dot(c, 4, v, 4.8 * k, C.energy);
    });
  }
  dot(c, 0, 0, r + 1.8, ink);
  dot(c, 0, 0, r, pigment);
  dot(c, -r * .23, -r * .19, r * .55, mix(pigment, C.paper, .5 + .45 * light));
  faded(c, light, () => {
    for (const j of [-1, 0, 1]) {
      const v = j * 8;
      line(c, `M${r + 4} ${v}l${5 + 12 * growth} ${-v * .28}`, C.energy, 2.2 + 2.4 * growth);
    }
  });
  c.restore();
}
