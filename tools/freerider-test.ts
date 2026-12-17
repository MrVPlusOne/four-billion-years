import { makeFreeRider, generation, totalHelperShare, meanRate } from "../src/sims/freerider-model";
for (const bags of [false, true]) {
  for (let rep = 0; rep < 3; rep++) {
    const w = makeFreeRider(bags);
    const out: string[] = [];
    for (let g = 0; g <= 300; g++) {
      if (g) generation(w);
      if (g % 50 === 0) out.push(`${totalHelperShare(w).toFixed(2)}/${meanRate(w).toFixed(2)}`);
    }
    console.log(bags ? "bags" : "soup", out.join(" "));
  }
}
