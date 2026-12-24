// Hatena arenicola. The shape at division and the placement of the eyespot
// follow Okamoto & Inouye (Protist, 2006), seen in transmitted light.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { nucleus } from "../cells";
import { blue, edge, oval, pale, stain } from "../cells-art";
import { C, cached, clamp, ease, faded, lerp, mix, wash } from "../kit";

const { cos, sin } = Math;
const leaf = mix(C.ok, C.energy, .29), pine = edge(C.ok), sea = mix(blue, C.ok, .35);

// Nephroselmis occupies most of the available space, curling around the host
// nucleus. Its enlarged plastid colours almost the whole symbiont.
const resident = () => cached("nephroselmis", () => plate(238, 330, c => {
  c.translate(119, 165);
  const body = new Path2D("M-33 -152C-75 -149 -112 -73 -108 -21C-105 10 -116 71 -73 114C-24 169 49 156 77 109C94 82 114 29 92 25C71 21 64 45 28 37C-8 29 -23 -12 3 -45C14 -61 44 -73 42 -105Q35 -159 -33 -152Z");
  const random = brushRandom(293);
  fill(c, body, mix(leaf, C.paper, .13));
  c.save();
  c.clip(body);
  bloom(c, -82, 28, 53, 180, C.ok, .76, 16);
  bloom(c, -33, 14, 39, 98, C.ok, .82, 20);
  bloom(c, -69, -53, 32, 87, C.energy, .27, 62);
  bloom(c, 36, 119, 80, 56, C.ok, .82, 57);
  bloom(c, -15, 85, 31, 67, C.paper, .31, 96);
  bloom(c, -4, -131, 24, 78, C.paper, .41, 95);
  // Follow the bend with the engraver's cuts, leaving pools of lighter pigment.
  for (let i = 0; i < 22; i++) {
    const d = i * 3.4;
    const ridge = new Path2D(`M${-6 + d * .39} -164C${-136 + d * 1.4} -161 ${-165 + d} ${206 - d} ${20 - d * .4} ${151 - d}Q${89 - d} ${133 - d} 104 ${57 - d}`);
    c.setLineDash([7 + 37 * random(), 4 + 12 * random(), random() * 7, 17 * random()]);
    line(c, ridge, wash(i % 4 ? pine : C.paper, .37), i % 4 ? .8 : 1.6);
  }
  c.setLineDash([]);
  for (let i = 0; i < 1250; i++) {
    const x = 217 * random() - 109, y = 318 * random() - 157, r = .6 + 2.7 * random() ** 4;
    const p = oval(x, y, r, 1.42 * r, .74 * sin(.024 * y));
    fill(c, p, wash(i % 3 ? pine : C.paper, .16 + random() * .35));
    if (r > 2.7) line(c, p, wash(pine, .33), .83);
  }
  for (const [x, y, r] of [[-78, 14, 11], [-63, -82, 6], [-52, 97, 8], [17, 82, 6], [48, 104, 12]]) {
    const p = oval(x, y, r * 1.2, r, .73);
    fill(c, p, pale(leaf, .51));
    line(c, p, pine, 1.36);
    dot(c, x + 1, y + 1, r * .65, wash(leaf, .71));
  }
  grain(c, body, .49);
  line(c, body, wash(pine, .32), 11);
  c.restore();
  line(c, body, pine, 2.4);
  // The one reddish eyespot is a landmark even when the host cleaves.
  const spot = oval(-25, -143, 16, 8.5, -.09);
  fill(c, spot, C.proton);
  line(c, spot, edge(C.selfish), 1.8);
  for (let i = 0; i < 13; i++) dot(c, -37 + i * 2, -143 + 3 * sin(i * 2), 2, wash(C.selfish, .86));
}));

function guest(c: Pen, t: number, size: number) {
  c.save();
  c.scale(size, size);
  c.rotate(.012 * sin(.8 * t));
  c.drawImage(resident(), -119, -165, 238, 330);
  c.restore();
}

// The top and bottom of the cell draw together. At full constriction each
// half has exactly the profile of the solitary swimmer.
const radius = 126;
function outline(split: number, open: number, gulp: number) {
  const p = new Path2D();
  const d = radius * split, lip = 46 * open;
  const upper = split ** 1.7, tip = -172 + 10 * open, top = lerp(-172, 0, upper);
  // The furrow starts at the flagella. The other end must wait for the
  // entire curved foot of the alga to clear it.
  const lower = split ** 5, base = 172 * (1 - lower);
  const shoulder = d * .36 * (1 - split);
  p.moveTo(d + lip, tip);
  p.bezierCurveTo(d + 79 + 12 * open, tip, d + 130, -89, d + radius, 5);
  p.bezierCurveTo(d + 125, 106, d + 73, 172, d, 172);
  p.bezierCurveTo(d * .42, 172, shoulder, base + 106 * lower, 0, base);
  p.bezierCurveTo(-shoulder, base + 106 * lower, -d * .42, 172, -d, 172);
  p.bezierCurveTo(-d - 73, 172, -d - 125, 106, -d - radius, 5);
  p.bezierCurveTo(-d - 130, -89, -d - 79 - 12 * open, tip, -d - lip, tip);
  if (open) {
    // The food pushes the blind end of the feeding tube inward. Its neck
    // closes behind the alga, leaving a little round pocket inside.
    const pocket = cup(gulp);
    const x = pocket.x * open, y = -172 + (pocket.y + 172) * open;
    const neck = lip * (1 - pocket.closed), throat = y - 48 * open;
    const joint = lerp(tip, throat, .58);
    p.bezierCurveTo(-lip, joint, x - neck, joint, x - neck, throat);
    if (pocket.closed < 1) {
      const r = 48 * open, bend = r * .55, q = bend * pocket.closed;
      p.bezierCurveTo(x - neck - q, throat, x - r, y - bend, x - r, y);
      p.bezierCurveTo(x - r, y + bend, x - bend, y + r, x, y + r);
      p.bezierCurveTo(x + bend, y + r, x + r, y + bend, x + r, y);
      p.bezierCurveTo(x + r, y - bend, x + neck + q, throat, x + neck, throat);
    }
    p.bezierCurveTo(x + neck, joint, lip, joint, lip, tip);
  } else {
    p.bezierCurveTo(-d * .37, -172, -shoulder, top - 89 * upper, 0, top);
    p.bezierCurveTo(shoulder, top - 89 * upper, d * .37, -172, d, -172);
  }
  p.closePath();
  return p;
}

function threads(c: Pen, t: number, side: number, split: number, open: number) {
  c.save();
  c.scale(side, 1);
  c.translate(radius * split + 43 + 21 * open, -157 + 6 * open);
  for (let i = 0; i < 2; i++) {
    const p = new Path2D();
    for (let j = 0; j <= 70; j++) {
      const u = j / 70, phase = t * 3.4 - 10 * u + i * 2;
      const x = i * 6 + u * ((i ? 121 : 193) + 127 * (1 - u) + 22 * sin(phase));
      const y = -3 - (i ? 130 : 202) * u * (1 - u) + (i ? 206 : 87) * u ** 3 + 19 * u * cos(phase);
      p.lineTo(x, y);
    }
    line(c, p, wash(C.paper, .85), 5);
    line(c, p, i ? sea : blue, i ? 2.1 : 2.7);
    line(c, p, wash(C.water, .55), .8);
  }
  c.restore();
}

function cup(gulp: number) {
  const extension = Math.max(0, 267 * gulp - 116);
  return { x: -12 * clamp(extension / 61), y: -102 + extension, closed: ease(gulp, .60, .25) };
}

function basket(c: Pen, open: number, gulp: number) {
  c.save();
  c.translate(0, -172);
  c.scale(open, open);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    faded(c, 1 - ease(gulp, .5, .3), () => {
      const band = "M46 10C46 44 49 60 46 83Q63 52 59 14Z";
      fill(c, band, pale(C.machine, .43));
      line(c, band, blue, 1.8);
      for (let j = 0; j < 10; j++) {
        const y = 14 + 6 * j;
        line(c, `M48 ${y}l${10 - .08 * y} 5`, blue, 1);
      }
    });
    const rim = oval(51, 12, 10, 6, .42);
    fill(c, rim, pale(C.membrane));
    line(c, rim, blue, 2.4);
    c.restore();
  }
  c.restore();
}

function host(c: Pen, t: number, split: number, open: number, gulp = 0) {
  threads(c, t, -1, split, open);
  faded(c, ease(split, .18, .33), () => threads(c, t + 1.8, 1, split, open));
  const p = outline(split, open, gulp);
  fill(c, p, wash(C.card, .62));
  c.save();
  c.clip(p);
  // The two washes meet at their matching edges as the cell widens.
  const pair = ease(split, 0, .62);
  faded(c, 1 - pair, () => stain(c, 129 + radius * split, 174));
  faded(c, pair, () => {
    for (const s of [-1, 1]) {
      c.save();
      const half = new Path2D();
      half.rect(0, -180, 280 * s, 360);
      c.clip(half);
      c.scale(-s, 1);
      c.translate(-radius * split, 0);
      stain(c, 129, 174);
      c.restore();
    }
  });
  line(c, p, wash(C.membrane, .19), 27);
  line(c, p, wash(C.card, .88), 14);
  line(c, p, wash(sea, .24), 10);
  c.restore();
  line(c, p, blue, 3.4);
  line(c, p, pale(C.membrane, .35), 1.2);
  if (open) basket(c, open, gulp);
}

// A single green cell through to two fully formed daughters, still touching.
export function division(c: Pen, t: number, split: number, side: number) {
  c.save();
  c.scale(-side, 1);
  host(c, t, split, 0);
  c.translate(-radius * split, 0);
  guest(c, t, 1);
  c.restore();
  const copy = ease(split, 0, .7);
  nucleus(c, -side * (48 - radius * split), -14, 63, { t });
  nucleus(c, -side * (48 + (radius - 96) * split), -14, 63, { t: t + 1.8, alpha: clamp(copy * 2) });
}

export function swimmer(c: Pen, t: number, green: boolean, side: number, feeding?: { open: number; gulp: number; shift: number }) {
  c.save();
  c.scale(-side, 1);
  host(c, t, 0, feeding?.open ?? 0, feeding?.gulp);
  if (green) guest(c, t, 1);
  c.restore();
  nucleus(c, -side * (48 + 27 * (feeding?.shift ?? 0)), -14, 63, { t });
}

// Fold the swimming flagella along the throat and draw them into the
// pocket with the alga. Only once sealed away does it lose them and grow.
export function meal(c: Pen, t: number, approach: number, swallowed: number, grow: number) {
  c.save();
  const pocket = cup(swallowed);
  if (pocket.closed === 1) faded(c, 1 - ease(grow, 0, .28), () => {
    const sac = oval(pocket.x, pocket.y, 48);
    fill(c, sac, wash(C.water, .79));
    line(c, sac, blue, 2.4);
  });
  const room = swallowed * (1 - grow);
  c.translate(-5 * (1 - grow) - 7 * room, -379 + 161 * approach + 218 * swallowed + 49 * room);
  const tilt = (.41 + .13 * sin(t * 4.2)) * (1 - swallowed);
  c.rotate(tilt);
  faded(c, 1 - grow, () => {
    const back = oval(-4, -2, 18, 27);
    fill(c, back, pale(leaf, .55));
    line(c, back, pine, 1.1);
  });
  faded(c, 1 - ease(swallowed, .85, .15), () => {
    const tuck = ease(swallowed, 0, .28), curl = ease(swallowed, .34, .43);
    c.rotate(-tilt * tuck);
    c.scale(1 - .46 * tuck - .16 * curl, 1 - .56 * curl);
    for (const s of [1, -1]) {
      const wave = 11 * cos(t * 5 + s);
      line(c, `M0 -3C41 ${s * 23} 42 ${-37 + wave} ${51 + wave} -53Q${65 + wave} -74 ${33 + 15 * s} -97`, pine, 1.8);
    }
  });
  c.scale(1, .74 + .26 * grow);
  guest(c, t, .31 + .69 * grow);
  c.restore();
}
