import { film } from "../film";
import { paint as tobacco } from "./tobacco";
import { paint as language } from "./language";
import { paint as helix } from "./helix";
import { paint as zipper } from "./zipper";
import { paint as oldnew } from "./oldnew";
import { paint as proofread } from "./proofread";
import { paint as beads } from "./beads";
import { paint as frame } from "./frame";
import { paint as signal } from "./signal";
import { paint as porters } from "./porters";
import { paint as stop } from "./stop";
import { paint as original } from "./original";
import { paint as typo } from "./typo";
import { paint as neighbours } from "./neighbours";
import { paint as heart } from "./heart";
import { paint as roles } from "./roles";
import { relay } from "./heart-relay";
import { paint as mammoth } from "./mammoth";

export default film({
  shots: [
    { at: "dark", paint: tobacco },
    { at: "insulin", paint: language },
    { at: "helix", paint: helix },
    { at: "zipper", paint: zipper },
    { at: ["oldnew", "一九五八年", "In nineteen fifty-eight"], paint: oldnew },
    { at: "proofread", paint: proofread },
    { at: "beads", paint: beads },
    { at: "three", paint: frame },
    { at: "signal", paint: signal },
    { at: "porter", paint: porters },
    { at: "stop", paint: stop },
    { at: "misread", paint: porters },
    { at: "gate", paint: original },
    { at: "forgiving", paint: typo },
    { at: "neighbours", paint: neighbours },
    { at: "sickle", paint: typo },
    { at: "heart", paint: heart },
    { at: "roles", paint: roles },
    { at: "origin", paint: heart },
    { at: "mammoth", paint: mammoth, fade: 1 },
    { at: "relay", paint: relay, fade: 1.2 },
  ],
  headings: [],
});
