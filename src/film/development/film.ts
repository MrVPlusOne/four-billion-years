import { film } from "../film";
import { paint as newt } from "./newt";
import { paint as organizer } from "./organizer";
import { paint as needle } from "./needle";
import { paint as blueprint } from "./blueprint";
import { paint as slope } from "./slope";
import { paint as flag } from "./flag";
import { paint as noisy } from "./noisy";
import { paint as tiny } from "./tiny";
import { paint as zebra } from "./zebra";
import { paint as spots } from "./spots";
import { paint as arms } from "./arms";
import { paint as whocarries } from "./whocarries";
import { paint as paw } from "./paw";
import { paint as segments } from "./segments";
import { paint as address } from "./address";
import { paint as eyes } from "./eyes";
import { paint as grip } from "./grip";
import { paint as hand } from "./hand";
import { paint as signal } from "./signal";
import { paint as family } from "./family";
import { paint as count } from "./count";
import { paint as ending } from "./ending";
import { paint as elephant } from "./elephant";

export default film({
  shots: [
    { at: "beads", paint: newt },
    { at: "organizer", paint: organizer },
    { at: "needle", paint: needle },
    { at: "nodrawing", paint: blueprint },
    { at: "slope", paint: slope },
    { at: "flag", paint: flag },
    { at: "noisy", paint: noisy },
    { at: "tiny", paint: tiny },
    { at: "zebra", paint: zebra },
    { at: "spots", paint: spots },
    { at: "arms", paint: arms },
    { at: "whocarries", paint: whocarries },
    { at: "mousepaw", paint: paw },
    { at: "fourwings", paint: segments },
    { at: "combination", paint: address },
    { at: "mouseeye", paint: eyes },
    { at: "grip", paint: grip },
    { at: "paddle", paint: hand },
    { at: "samesignal", paint: signal },
    { at: "worm", paint: family },
    { at: "sulston", paint: count },
    { at: "anthill", paint: ending },
    { at: "finale", paint: elephant },
  ],
  headings: [],
});
