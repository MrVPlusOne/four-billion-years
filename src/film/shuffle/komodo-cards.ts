import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, drawn, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { dna } from "../molecules";

const gold = mix(C.energy, C.proton, .22), blue = C.membrane;
const umber = mix(gold, C.ink, .64), slate = mix(blue, C.ink, .47);
const seq = "AGCTGTCTAGTACGAA";

// The two stamps in the corners distinguish the copies, even without colour.
// A copy that leaves the parent has the same stamp at the other end of its trip.
function paper(paternal: boolean, second: boolean) {
  const colour = paternal ? blue : gold, ink = paternal ? slate : umber;
  return cached(`card-${paternal}-${second}`, () => plate(146, 196, c => {
    const outline = new Path2D();
    outline.roundRect(3, 3, 140, 190, 14);
    fill(c, outline, mix(C.paper, colour, .13));
    c.save(); c.clip(outline);
    bloom(c, 19, 61, 87, 149, colour, .26, 29);
    bloom(c, 123, 171, 120, 63, colour, .51, 51);
    grain(c, outline, .32);
    c.restore();
    line(c, outline, ink, 2.4);
    const rim = new Path2D(); rim.roundRect(10, 10, 126, 176, 8);
    line(c, rim, wash(ink, .67), 1.25);
    for (const [x, y] of [[28, 29], [118, 167]]) {
      if (second) fill(c, `M${x} ${y - 12}l10 12 -10 12 -10 -12Z`, ink);
      else dot(c, x, y, 9.5, ink);
    }
  }));
}

function card(c: Pen, x: number, y: number, size: number, paternal: boolean, second: boolean, angle = 0) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(size, size);
  c.drawImage(paper(paternal, second), -73, -98, 146, 196);
  const colour = paternal ? blue : umber;
  dna(c, [[-41, 62], [41, -62]], { seq, twist: 1, strands: [colour, colour] });
  c.restore();
}

function caption(c: Pen, label: string, x: number, y: number, alpha: number, size = 26) {
  say(c, label, x, y, { alpha, weight: 620, size, halo: false });
}

export function inheritance(c: Pen, t: number, m: Moments) {
  const k = (zh: string, en: string) => m("komodo", zh, en);
  const single = k("一个基因", "it gets even stranger");
  const mother = k("妈妈有两份", "A mother"), two = k("有两份", "two copies");
  const mate = k("跟别人合着生", "Have a child"), one = k("她只传得下去", "and only one");
  const left = k("另一份", "The other"), whiptail = k("像鞭尾蜥这样", "Copy yourself");
  const both = k("两份都传", "and they both");
  const frame = ease(t, single, Math.min(.92, two - single)), pair = ease(t, two, .59);
  const join = ease(t, mate, .89), pass = ease(t, one, .92), lose = ease(t, left, .58);
  const clear = ease(t, whiptail, .45), copy = ease(t, whiptail + .15, .89);
  const gather = ease(t, both - .62, .62), give = ease(t, both, .61);
  const zoom = lerp(1.62, .83, join) + .48 * copy * (1 - gather), gap = zoom * 83;
  const mx = 480 - 221 * join * (1 - copy), y = lerp(274, 149, join) + 105 * copy * (1 - gather);

  c.drawImage(ground(), 0, 0, 960, 540);
  if (frame < 1) {
    // Turn that very same helix into the first card's device.
    faded(c, ease(frame, .46, .54), () => {
      c.translate(480, y); c.rotate(-.045); c.scale(zoom, zoom);
      c.drawImage(paper(false, false), -73, -98, 146, 196);
    });
    const w = lerp(351, Math.hypot(41, 62) * zoom, frame);
    const a = -frame * (Math.atan2(62, 41) + .045), z = Math.cos(a) * w, h = Math.sin(a) * w;
    dna(c, [[480 - z, y - h], [480 + z, y + h]], { seq, twist: 1, strands: [umber, umber], t: Math.min(t - single, 0) });
  }
  caption(c, tr("妈妈", "Mother"), mx, y - 122 * zoom, ease(t, mother, .48) * (1 - clear), 26 + 5 * (1 - join));
  caption(c, tr("鞭尾蜥", "Whiptail"), mx, y - 122 * zoom, copy);
  if (frame === 1) {
    faded(c, 1 - .48 * lose * (1 - copy), () => card(c, mx - gap * pair, y, zoom, false, false, -.045 * (1 - join)));
    faded(c, ease(pair, 0, .4), () => card(c, mx + gap * pair, y, zoom, false, true, .045 * (1 - join)));
  }
  faded(c, ease(join, .55, .45) * (1 - clear), () => {
    const fx = 701;
    caption(c, tr("爸爸", "Father"), fx, y - 122 * zoom, 1);
    card(c, fx - gap, y, zoom, true, false);
    faded(c, 1 - .48 * pass, () => card(c, fx + gap, y, zoom, true, true));
  });

  // Draw the new cards over their originals before either starts to move.
  const down = (x: number, dest: number, paternal: boolean, second: boolean, u: number) => {
    if (!u) return;
    const ink = paternal ? blue : gold;
    const path = `M${x} 242Q${x} 266 ${dest} 284`;
    drawn(c, path, 115, u, ink, 3);
    card(c, lerp(x, dest, u), lerp(y, 368, u), zoom, paternal, second, (paternal ? .09 : -.09) * Math.sin(u * Math.PI));
  };
  faded(c, 1 - clear, () => {
    down(328, 411, false, true, pass);
    down(632, 549, true, false, pass);
    caption(c, tr("孩子", "Child"), 678, 368, pass);
    ring(c, 184, 154, 74, 94, lose);
  });
  down(411, 411, false, false, give);
  down(549, 549, false, true, give);
  caption(c, tr("女儿", "Daughter"), 706, 368, give);
}

const stock = () => cached("tag", () => plate(283, 177, c => {
  const d = new Path2D("M4 70L66 5H277V171H66L4 106Z");
  fill(c, d, mix(C.paper, C.energy, .08));
  c.save(); c.clip(d);
  bloom(c, 151, 17, 167, 49, C.energy, .19, 838);
  bloom(c, 40, 127, 72, 95, gold, .31, 92);
  grain(c, d, .28);
  c.restore(); line(c, d, umber, 2.7);
  line(c, "M16 74L70 15H267V161H70L16 102Z", wash(umber, .6), 1.2);
  dot(c, 49, 88, 18, umber); dot(c, 49, 88, 10, C.ink);
}));

function tag(c: Pen, tilt: number) {
  c.rotate(tilt);
  c.drawImage(stock(), -49, -88, 283, 177);
  line(c, "M0 0L0 -22", umber, 5);
  say(c, "½", 115, 0, { size: 110, color: C.ink, weight: 700, halo: false });
}

export function price(c: Pen, t: number, cost: number) {
  const hang = ease(t, cost, .74);
  c.drawImage(ground("earth"), 0, 0, 960, 540);
  c.save(); c.translate(480 - 151 * hang, 271);
  faded(c, .48, () => card(c, -110, -6, 1.56, false, false, -.21));
  card(c, 110, 0, 1.56, false, true, .13);
  faded(c, hang, () => {
    const cord = "M103 -124C126 -221 311 -154 272 -31C317 -145 150 -233 103 -124";
    dot(c, 103, -124, 8, umber); dot(c, 103, -124, 5, C.ink);
    line(c, cord, umber, 5.5); line(c, cord, mix(gold, C.paper, .43), 2.6);
    c.translate(272, -31);
    tag(c, .24 * (1 - hang) + .064 * Math.sin((t - cost) * 3.4));
  });
  c.restore();
}

// The same paper tag hangs from the perch until the title comes up.
export function question(c: Pen, t: number, cost: number, ask: number, title: number) {
  const hang = ease(t, cost, .64), drop = 167 * hang;
  const sway = .051 * Math.sin((t - cost) * 3.3);
  faded(c, hang * (1 - ease(t, title, .51)), () => {
    c.translate(281, 210); c.rotate(sway);
    const cord = `M-6 -7Q20 ${drop * .43} 0 ${drop}Q-8 ${drop * .76} 6 -7`;
    line(c, cord, C.ink, 5); line(c, cord, mix(gold, C.paper, .6), 2.2);
    c.translate(0, drop); c.scale(1.13, 1.13);
    tag(c, .17 * (1 - hang) - .05);
  });
  say(c, "?", 664, 369, { size: 95, color: C.paper, halo: false, weight: 680,
    alpha: ease(t, ask, .48) * (1 - ease(t, title, .47)) });
}
