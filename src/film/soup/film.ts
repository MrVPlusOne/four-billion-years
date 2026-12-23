import { film } from "../film";
import { paint as swarm } from "./swarm";
import { paint as title } from "./title";
import { paint as brownian } from "./brownian";
import { paint as crowded } from "./crowded";
import { paint as diffusion } from "./diffusion";
import { paint as motor } from "./motor";
import { paint as oxygen } from "./oxygen";
import { paint as oil } from "./oil";
import { paint as membrane } from "./membrane";
import { paint as protocell } from "./protocell";
import { paint as bubbles } from "./bubbles";
import { paint as pond } from "./pond";
import { paint as dam } from "./dam";
import { paint as rotor } from "./rotor";
import { paint as finale } from "./finale";

export default film({
  shots: [
    { at: "hook", paint: swarm },
    { at: "title", paint: title },
    { at: "speck", paint: brownian },
    { at: "crowded", paint: crowded },
    { at: "meter", paint: diffusion },
    { at: "motor", paint: motor },
    { at: "lump", paint: oxygen },
    { at: "oil", paint: oil },
    { at: "lipid", paint: membrane },
    { at: "meteor", paint: protocell },
    { at: "bags", paint: bubbles },
    { at: "split", paint: pond },
    { at: "door", paint: dam },
    { at: "rotor", paint: rotor },
    { at: "finale", paint: finale },
  ],
  headings: [],
});
