// The dark ground of the mammoth's story, without the pipette of the painting it comes from.
import { bloom, plate } from "../../sims/illustration";
import { C, H, W, cached } from "../kit";
import { dark } from "./plates";

export const night = () => cached("cold-night", () => plate(W, H, p => {
  p.drawImage(dark, 0, 0, W, H);
  // Close the light from the glass above: these scenes have no pipette.
  p.drawImage(dark, 0, 200, 700, 340, -10, -10, 980, 330);
  bloom(p, 480, 300, 420, 240, C.membrane, .1, 9);
}));
