// Keep the shackle visible against the dark dish and the pale blood.
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, mix, wash } from "../kit";

export function lock(c: Pen, x: number, y: number, size: number, tint: string, open: number) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.lineCap = "round";
  c.save();
  c.translate(19, -10 - 8 * open);
  c.rotate(.54 * open);
  const arch = "M-38 3V-17A19 19 0 0 1 0-17V12";
  line(c, arch, C.ink, 15);
  line(c, arch, C.machine, 11);
  line(c, arch, C.water, 5);
  c.restore();
  c.drawImage(cached("lock-" + tint, () => plate(82, 66, q => {
    const d = new Path2D("M6 12Q6 6 12 6H70Q76 6 76 12V49Q41 68 6 49Z");
    fill(q, d, mix(tint, C.paper, .29));
    q.save(); q.clip(d);
    bloom(q, 67, 47, 59, 36, tint, .81, 6);
    bloom(q, 13, 1, 43, 27, C.paper, .43, 11);
    grain(q, d, .65);
    line(q, "M10 11H72", wash(C.paper, .62), 2);
    q.restore();
    line(q, d, mix(C.ink, tint, .19), 2.7);
    dot(q, 41, 27, 7, C.ink);
    fill(q, "M38 30L35 44H47L44 30Z", C.ink);
  })), -41, -22, 82, 66);
  c.restore();
}
