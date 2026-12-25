// The painted half of this Short (the person, the chain of eyes) is moved by a program of its own.
// This page draws what episode 1 already knows how to draw: the eye, its back wall and the octopus.
import type { Short } from "../short";
import { eyeToWall, octopus, turning } from "./wall";

const short: Short = {
  shots: [
    { at: "open", paint: eyeToWall },
    { at: m => m("octopus") - .5, fade: 0, paint: octopus },
    { at: m => m("octopus", "它的眼睛", "Its eye") + 1.75, fade: .4, paint: turning },
  ],
  // The words are set over the finished pictures.
  captions: Object.fromEntries(["open", "hole", "light", "wires", "octopus", "why", "fish", "last"].map(cue => [cue, 3000])),
};
export default short;
