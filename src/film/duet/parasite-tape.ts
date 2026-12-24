// Same scale and copier interval as sims/first-night. One column per
// instruction. The small punch marks give a strip its visible identity.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, drawn, ease, faded, mix, say, wash } from "../kit";

export const blue = mix(C.membrane, C.ink, .26);
export const red = mix(C.selfish, C.ink, .16);
type Kind = "plain" | "host" | "short";

function strip(n: number, kind: Kind) {
  return cached(kind + n, () => plate(n * 10 + 6, 70, c => {
    c.translate(3, 3);
    const body = new Path2D();
    body.roundRect(0, 0, n * 10, 64, 6);
    const dark = kind === "short" ? red : C.inkSoft;
    const hue = kind === "short" ? C.selfish : C.machine;
    const marks = brushRandom(73);
    fill(c, body, mix(C.paper, hue, kind === "short" ? .38 : .24));
    c.save(); c.clip(body);
    bloom(c, 142, 37, 196, 72, hue, .24, 30);
    bloom(c, 356, 7, 172, 58, C.card, .59, 41);
    if (kind === "host") {
      for (const [x, w, color] of [[0, 200, C.ok], [200, 200, C.energy], [400, 350, blue]] as const) {
        c.fillStyle = color;
        c.fillRect(x, 0, w, 64);
        bloom(c, x + 23, 0, w * .89, 51, C.paper, .2, x + 42);
      }
    } else if (kind === "short") {
      c.fillStyle = wash(red, .82); c.fillRect(0, 0, 450, 64);
    }
    grain(c, body, .46);
    for (let i = 0; i < n; i++) {
      const x = i * 10 + 5;
      const ink = kind === "short" || (kind === "host" && i >= 40 && i < 75) ? C.paper : dark;
      for (const y of [6, 58]) {
        dot(c, x, y, 2, wash(ink, .87));
        line(c, `M${x - 5} ${y - 6}v12`, wash(ink, .52), .94);
      }
      if (kind !== "host") line(c, `M${x - 4} 23v${7 + 16 * marks()}`, wash(ink, .63), 3.7);
    }
    if (kind === "host") for (const x of [200, 400, 750]) line(c, `M${x} 0V64`, C.paper, 3);
    c.restore(); line(c, body, dark, 2.35);
  }));
}

/** The width is always that of the 80-instruction ancestor at this scale. */
export function tape(c: Pen, x: number, y: number, width: number, height: number, kind: Kind, written = 1, n = kind === "short" ? 45 : 80) {
  if (written <= 0) return;
  c.save();
  c.translate(x, y); c.scale(width / 800, height / 64);
  const end = n * 10 * clamp(written);
  if (written < 1) {
    c.beginPath(); c.rect(-3, -35, end + 3, 70); c.clip();
  }
  c.drawImage(strip(n, kind), -3, -35, 10 * n + 6, 70);
  c.restore();
}

export function names(c: Pen, x: number, y: number, width: number, alpha: number) {
  const style = { size: 26, weight: 680, alpha, halo: false };
  say(c, tr("认自己", "Find myself"), x + width * .125, y, style);
  say(c, tr("留空间", "Make room"), x + width * .375, y, style);
  say(c, tr("抄自己", "Copy myself"), x + width * 57.5 / 80, y, { ...style, size: 31, color: C.paper });
}

// Reading and writing move together, including when the source is itself
// a borrower. Their common position is the point of the little arrow.
export function transcribe(c: Pen, x: number, from: number, to: number, half: number, k: number, color: string) {
  faded(c, ease(k, 0, .09) * (1 - ease(k, .92, .08)), () => {
    line(c, `M${x} ${from - half - 4}V${to + half + 4}`, C.paper, 8);
    line(c, `M${x} ${from - half - 4}V${to + half + 4}`, color, 4.15);
    line(c, `M${x - 7} ${to - half - 12}l7 8l7 -8`, color, 3.5);
  });
}

/** A hooked arrow always starts at the borrower. */
export function reach(c: Pen, x: number, y: number, dx: number, dy: number, k: number, failed = false, pulse = 0) {
  const d = new Path2D();
  const lift = dy * .86;
  d.moveTo(x, y); d.bezierCurveTo(x, y + lift * .82, x + dx, y + lift * .18, x + dx, y + lift);
  d.lineTo(x + dx, y + dy);
  const color = failed || Math.abs(dx) > 200 ? red : blue;
  const size = Math.abs(dx) > 200 ? 1 : .76;
  const len = Math.hypot(dx, dy) * 1.14;
  drawn(c, d, len, k, C.paper, size * 9);
  drawn(c, d, len, k, color, size * 6.2);
  faded(c, ease(pulse, 0, .16) * (1 - ease(pulse, .84, .16)), () => {
    const a = 1 - pulse;
    const px = x + dx * pulse ** 2 * (3 - 2 * pulse);
    const py = y + lift * (3 * pulse * a * (.82 * a + .18 * pulse) + pulse ** 3);
    dot(c, px, py, 9, C.paper); dot(c, px, py, 6, color);
  });
  faded(c, ease(k, .79, .21), () => {
    c.translate(x + dx, y + dy); c.scale(size, size);
    if (failed) {
      dot(c, 0, 0, 17, C.paper);
      line(c, "M-10 -10L10 10M-10 10L10 -10", color, 5.6);
    } else line(c, "M-11 14L0 0L11 14", color, 4.4);
  });
}
