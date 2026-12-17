import { makeWorld, step, makeVesicle } from "../src/sims/assembly-model";
import { writeFileSync } from "node:fs";
const w = makeWorld("lipid", 170, 64, 40, 0.7);
makeVesicle(w, 9);
step(w, 2000);
const px = 32 + 9, py = 20;
for (let i = 0; i < w.x.length; i++) {
  const dx = w.x[i] - px, dy = w.y[i] - py, d = Math.hypot(dx, dy);
  if (d < 5 && d > 0) { w.x[i] += (dx / d) * (5 - d) * 0.9; w.y[i] += (dy / d) * (5 - d) * 0.9; }
}
const dump = (name: string) => writeFileSync(`shots/${name}.json`, JSON.stringify({ W: w.W, H: w.H, x: [...w.x], y: [...w.y], head: [...w.head], per: w.per }));
dump("poke-0");
step(w, 1500); dump("poke-1");
step(w, 4000); dump("poke-2");
