import { film } from "../film";
import { paint as tobacco } from "./tobacco";
import { paint as language } from "./language";
import { paint as zipper } from "./zipper";
import { paint as bands } from "./bands";
import { paint as beads } from "./beads";
import { paint as frame } from "./frame";
import { paint as porters } from "./porters";
import { paint as typo } from "./typo";
import { paint as heart } from "./heart";
import { paint as fuel } from "./fuel";
import { paint as helix } from "./helix";
import { paint as mean } from "./mean";
import { paint as signs } from "./signs";
import { paint as book } from "./book";
import { paint as loading } from "./loading";
import { paint as stop } from "./stop";
import { paint as escort } from "./escort";
import { paint as price } from "./price";
import { paint as neighbours } from "./neighbours";
import { paint as handover } from "./handover";

export default film({
  shots: [
    { at: "dark", paint: tobacco },
    { at: "fuel", paint: fuel },
    { at: "insulin", paint: language },
    { at: "helix", paint: helix },
    { at: "zipper", paint: zipper },
    { at: "heavy", paint: bands },
    { at: "mean", paint: mean },
    { at: "proofread", paint: bands },
    { at: "beads", paint: beads },
    { at: "signs", paint: signs },
    { at: "frameshift", paint: frame },
    { at: "synonyms", paint: book },
    { at: "porter", paint: porters },
    { at: "loading", paint: loading },
    { at: "ribosome", paint: porters },
    { at: "stop", paint: stop },
    { at: "misread", paint: porters },
    { at: "wait", paint: escort },
    { at: "price", paint: price },
    { at: "typo", paint: typo },
    { at: "neighbours", paint: neighbours },
    { at: "sickle", paint: typo },
    { at: "heart", paint: heart },
    { at: "handover", paint: handover },
    { at: "origin", paint: heart },
  ],
  headings: [],
});
