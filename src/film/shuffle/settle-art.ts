// A copy of the gene, with its red-cell emblem. Leave the letter inside
// the marked copy for the last line of the story.
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { redBloodCell } from "../cells";
import { C, cached, mix, wash } from "../kit";
import { mosquito } from "../thumbs/art/shield-knife";

export const rust = mix(C.selfish, C.ink, .25);
export const blue = mix(C.membrane, C.ink, .28);

export function card(c: Pen, x: number, y: number, w: number, marked: boolean, angle = 0, back = false) {
  const tile = cached(back ? "back" : marked ? "sickle" : "ordinary", () => plate(130, 178, q => {
    q.translate(65, 89);
    const face = new Path2D(), edge = new Path2D();
    face.roundRect(-60, -84, 120, 168, 11);
    edge.roundRect(-52, -76, 104, 152, 6);
    const ink = back ? C.machine : marked ? C.selfish : C.ok;
    const border = mix(ink, C.ink, .44);
    fill(q, face, C.card);
    fill(q, edge, mix(ink, C.paper, back ? .24 : marked ? .77 : .89));
    q.save();
    q.clip(edge);
    bloom(q, 28, 65, 107, 52, ink, .22, 39);
    bloom(q, -32, -28, 73, 65, C.card, .47, 110);
    grain(q, face, .25);
    q.restore();
    line(q, face, border, 3.6);
    line(q, edge, border, 1.3);
    if (back) {
      q.clip(edge);
      for (let i = -115; i < 130; i += 12) {
        line(q, `M-64 ${i}l128 74M-64 ${i}l128 -74`, wash(C.paper, .48), 1.5);
      }
      return;
    }
    for (const side of [-1, 1]) {
      q.save();
      q.scale(side, side);
      if (marked) fill(q, "M-48-62L-36-74H-16L-48-42Z", rust);
      else dot(q, -37, -60, 7, C.ok);
      q.restore();
    }
    redBloodCell(q, 0, 0, marked ? 82 : 91, { sickle: +marked, angle: marked ? -1.04 : -.24 });
  }));
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.drawImage(tile, -65 * w / 120, -89 * w / 120, 130 * w / 120, 178 * w / 120);
  c.restore();
}

export function emblem(c: Pen, x: number, y: number, h: number, knife = false) {
  const tile = cached(knife ? "knife" : "shield", () => plate(120, 120, q => {
    q.translate(60, 60);
    if (knife) {
      q.rotate(.61);
      fill(q, "M-10-58H10V-15H-10Z", rust);
      for (const v of [-50, -40, -30]) line(q, `M-9 ${v}h18`, C.ink, 2.5);
      const edge = "M-13-16H14Q15 37-12 66Z";
      fill(q, edge, mix(C.machine, C.paper, .42));
      fill(q, "M7-16H14Q15 37-12 66Q5 34 7-16Z", C.card);
      line(q, edge, C.ink, 4);
      line(q, "M-22-16H22", C.ink, 8);
      return;
    }
    const rim = new Path2D("M0-50Q24-38 44-36C43 7 38 31 0 54C-37 33-45 6-44-36Q-26-37 0-50Z");
    fill(q, rim, mix(C.membrane, C.water, .25));
    q.save(); q.clip(rim);
    bloom(q, 27, 29, 41, 72, blue, .8, 376);
    fill(q, "M0-52V55L50 50V-50Z", wash(blue, .56));
    grain(q, rim, .6);
    q.restore();
    line(q, rim, C.ink, 3.6);
    q.scale(.8, .8);
    line(q, rim, C.water, 3.7);
    dot(q, 0, -4, 9, C.paper);
  }));
  c.drawImage(tile, x - h * .56, y - h * .56, h * 1.12, h * 1.12);
}

export function vector(c: Pen, x: number, y: number, size: number, t: number) {
  const tile = cached("anopheles", () => plate(820, 670, q => {
    q.translate(727, 393);
    mosquito(q);
  }));
  c.save();
  c.translate(x + 6 * Math.cos(t * 1.4), y + 8 * Math.sin(2.2 * t));
  c.rotate(.22 + .06 * Math.cos(t));
  c.drawImage(tile, -.5 * size, -.41 * size, size, size * .817);
  c.restore();
}
