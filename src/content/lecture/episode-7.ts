import { bilingual } from "./lesson";
import { symbiosisDrawing } from "./symbiosis-art";
import { demonstrate } from "./symbiosis-demo";
import { beats, topics } from "./symbiosis-boards";
import rows from "./symbiosis.json";
import zh from "./symbiosis-timing.json";
import en from "./symbiosis-en-timing.json";

const episode = bilingual("symbiosis", rows, zh, en, beats, symbiosisDrawing, demonstrate);
Object.assign(episode.topics, topics);
export default episode;
