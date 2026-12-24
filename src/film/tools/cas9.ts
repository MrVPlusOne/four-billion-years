// Keep the guide in its slot. The two blades pivot below the slot, so
// the strand being cut can never run over the note.
import { dot, fill, line, type Pen } from "../../sims/illustration";
import { C, faded, lerp, mix, say, wash } from "../kit";
import { lobe } from "../molecules-art";

const slate = mix(C.machine, C.membrane, .38);
const edge = mix(slate, C.ink, .61);

interface Guide {
  seq?: string;
  ink?: string;
  lit?: number;
  open?: number;
  bite?: number;
  slide?: number;
}

export function cutter(c: Pen, x: number, y: number, width: number, {
  seq = "", ink = C.energy, lit = 0, open = 1, bite = 0, slide = 0,
}: Guide = {}) {
  c.save();
  c.translate(x, y);
  c.scale(width / 420, width / 420);
  const jaw = 25 * open;
  lobe(c, "scissors-back", "M-189-15Q-209-74-129-61L162-60Q224-59 203 18Q210 70 144 61L-146 58Q-209 61-189-15Z",
    [-206, -68, 212, 65], 121, mix(slate, C.ink, .32));
  c.save();
  c.translate(0, -jaw);
  lobe(c, "scissors-crown", "M-202-7Q-219-46-169-49Q-149-83-84-64Q-44-85 7-62Q59-89 103-56Q165-77 184-42Q217-39 200-6Q143-18 107-12Q44-16 1-12Q-88-15-122-11Q-168-16-202-7Z",
    [-212, -80, 211, -6], 72, slate, "M-169-49Q-144-55-131-29M-84-64Q-78-40-40-36M7-62Q38-40 87-46M103-56Q140-54 146-24");
  c.restore();
  c.save();
  c.translate(0, jaw);
  lobe(c, "scissors-seat", "M-191 5Q-122 15-68 11Q-7 14 38 10Q89 15 145 11L191 7Q212 46 163 44Q147 62 95 52Q42 68 8 51Q-27 69-77 50Q-134 67-149 47Q-199 45-191 5Z",
    [-201, 4, 206, 61], 29, mix(slate, C.ink, .13), "M-149 47Q-124 47-111 25M-77 50Q-62 26-33 27M95 52Q81 32 71 29");
  c.restore();

  c.save();
  c.translate(297 * slide, 0);
  c.globalAlpha *= 1 - slide * slide;
  const strip = new Path2D();
  const h = 9 + 24 * open;
  strip.roundRect(-172, -h, 344, 2 * h, 7);
  fill(c, strip, ink === C.energy ? mix(C.energy, C.card, .37) : mix(C.energy, C.card, .68));
  line(c, strip, mix(C.energy, C.ink, .47), 3);
  if (ink !== C.energy) line(c, "M-166 26H166M-166 -26H166", ink, 10 * open);
  if (seq) faded(c, Math.max(0, (open - .58) / .42), () => {
    for (let i = 0; i < seq.length; i++) {
      const u = (i - 2.5) * 56;
      if (i) line(c, `M${u - 28} -22v44`, wash(C.ink, .21), 1.5);
      if (i < lit) dot(c, u, -1, 25, mix(C.ok, C.card, .68));
      say(c, seq[i], u, -1, { size: 42, weight: 720, halo: false });
    }
  });
  c.restore();

  c.translate(0, 39 + jaw);
  for (const side of [-1, 1]) {
    c.save();
    c.rotate(side * lerp(1.36, -.024, bite));
    const blade = "M-11-4Q-16 67 0 153L10 11Q10-8-11-4Z";
    fill(c, blade, mix(slate, C.card, .6));
    line(c, blade, edge, 3.8);
    line(c, "M-5 15L0 127", C.card, 3.4);
    c.restore();
  }
  dot(c, 0, 0, 15, edge);
  dot(c, 0, 0, 9, mix(C.card, slate, .2));
  line(c, "M-4 4L4-4", edge, 3);
  c.restore();
}
