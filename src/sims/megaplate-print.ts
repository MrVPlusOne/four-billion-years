// Static interpretations of the photographs, separate from the seven
// drawings of the two neighbouring patches. Coordinates are 520 by 290.
import { C, mix, wash } from "./lib";
import { bloom, brushRandom, fill, grain, line, type Pen } from "./illustration";

export function dishPrint(c: Pen, view: "opening" | "steps" | "plain") {
  const dish = new Path2D();
  dish.roundRect(39, 34, 442, 218, 12);
  c.save();
  c.clip(dish);
  fill(c, dish, mix(C.machine, C.ink, .67));
  bloom(c, 257, 131, 206, 101, C.machine, .28, 14);
  const rand = brushRandom(4);
  for (let i = 0; i < 9; i++) {
    const level = view === "plain" && i > 0 && i < 8 ? 4 : 4 - Math.abs(i - 4);
    c.fillStyle = wash(C.water, (4 - level) * .058);
    c.fillRect(39 + 49 * i, 34, 49, 218);
  }
  grain(c, dish, .64);
  for (let side = 0; side < 2; side++) {
    c.save();
    if (side) {
      c.translate(520, 0);
      c.scale(-1, 1);
    }
    const rim = new Path2D();
    rim.moveTo(35, 24);
    for (let j = 0; j <= 48; j++) {
      const y = 23 + 5 * j;
      const bulge = Math.exp(-(((y - (side ? 173 : 115)) / 39) ** 2));
      const x = view === "steps" ? 175 + 92 * bulge + 14 * Math.sin(j * .55) : 79 + 3 * Math.cos(j * .79);
      rim.lineTo(x + rand() * 9, y);
    }
    rim.lineTo(35, 270);
    fill(c, rim, C.paper);
    bloomOnPatch(c, rim);
    line(c, rim, C.ink, 1.3);
    c.restore();
  }
  for (let i = 1; i < 9; i++) {
    if (view === "plain" && i !== 1 && i !== 8) continue;
    const x = 39 + 49 * i;
    line(c, `M${x} 34v218`, wash(C.paper, .5), 1.7);
    line(c, `M${x + 1} 34v218`, wash(C.ink, .45), 1);
  }
  c.restore();
  line(c, dish, C.ink, 2.6);
}

function bloomOnPatch(c: Pen, rim: Path2D) {
  c.save();
  c.clip(rim);
  bloom(c, 62, 158, 160, 174, C.machine, .31, 31);
  grain(c, rim, .79);
  for (let i = 0; i < 8; i++) {
    const x = 55 + 17 * i;
    line(c, `M${x} 16q20 34 -3 64t14 57t-4 70t1 57`, wash(C.ink, .19), .8);
  }
  c.restore();
}
