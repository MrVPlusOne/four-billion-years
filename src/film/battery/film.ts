import { film } from "../film";
import { paint as scale } from "./scale";
import { paint as oxygen } from "./oxygen";
import { paint as peanut } from "./peanut";
import { paint as dive } from "./dive";
import { paint as pump } from "./pump";
import { paint as mitchell } from "./mitchell";
import { paint as spinach } from "./spinach";
import { paint as synthase } from "./synthase";
import { paint as muscle } from "./muscle";
import { paint as leak } from "./leak";
import { paint as brownfat } from "./brownfat";
import { paint as leaf } from "./leaf";
import { paint as light } from "./light";
import { paint as ironage } from "./ironage";
import { paint as relay } from "./relay";

export default film({
  shots: [
    { at: "scale", paint: scale },
    { at: "title", paint: oxygen },
    { at: "peanut", paint: peanut },
    { at: "dive", paint: dive },
    { at: "pump", paint: pump },
    { at: "mystery", paint: mitchell },
    { at: "spinach", paint: spinach },
    { at: "shaft", paint: synthase },
    { at: "muscle", paint: muscle },
    { at: "factory", paint: leak },
    { at: "brownfat", paint: brownfat },
    { at: "leaf", paint: leaf },
    { at: "light", paint: light },
    { at: "iron", paint: ironage },
    { at: "relay", paint: relay },
  ],
  headings: [],
});
