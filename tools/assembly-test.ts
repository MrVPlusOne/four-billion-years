// Headless check of the self-assembly toy: prints how much has assembled over time
// and writes a JSON snapshot for drawing.
import { makeWorld, step, assembledFraction, makeVesicle } from "../src/sims/assembly-model";
import { writeFileSync } from "node:fs";

const [mode, mol, kT, total, vesicle] = [process.argv[2] ?? "lipid", Number(process.argv[3] ?? 160), Number(process.argv[4] ?? 0.55), Number(process.argv[5] ?? 6000), process.argv[6]];
const w = makeWorld(mode as "lipid" | "oil", mol, 64, 40, kT);
if (vesicle) makeVesicle(w, Number(vesicle));
const t0 = Date.now();
for (let k = 0; k <= total; k += 500) {
  if (k) step(w, 500);
  if (k % 1500 === 0) console.log(`t=${w.time.toFixed(1)} assembled=${assembledFraction(w).toFixed(2)}`);
}
console.log("ms", Date.now() - t0, "per step", (Date.now() - t0) / total);
writeFileSync(`shots/asm-${mode}.json`, JSON.stringify({ W: w.W, H: w.H, x: [...w.x], y: [...w.y], head: [...w.head], per: w.per }));
