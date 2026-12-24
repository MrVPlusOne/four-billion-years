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
import { paint as ledger } from "./ledger";
import { paint as poison } from "./poison";
import { paint as ridge } from "./ridge";
import { paint as storage } from "./storage";
import { paint as pill } from "./pill";
import { paint as warmup } from "./warmup";
import { paint as flashes } from "./flashes";
import { paint as burial } from "./burial";

export default film({
  shots: [
    { at: "scale", paint: scale },
    { at: "title", paint: oxygen },
    { at: "ledger", paint: ledger },
    { at: "peanut", paint: peanut },
    { at: "ridge", paint: ridge },
    { at: "dive", paint: dive },
    { at: "pump", paint: pump },
    { at: "poison", paint: poison },
    { at: "mystery", paint: mitchell },
    { at: "spinach", paint: spinach },
    { at: "forces", paint: storage },
    { at: "shaft", paint: synthase },
    { at: "muscle", paint: muscle },
    { at: "factory", paint: leak },
    { at: "dietpill", paint: pill },
    { at: "brownfat", paint: brownfat },
    { at: "cold", paint: warmup },
    { at: "leaf", paint: leaf },
    { at: "flash", paint: flashes },
    { at: "light", paint: light },
    { at: "iron", paint: ironage },
    { at: "burial", paint: burial },
    { at: "sky", paint: ironage },
    { at: "relay", paint: relay },
  ],
  headings: [],
});
