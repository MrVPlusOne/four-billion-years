import { bilingual } from "./lesson";
import { shuffleDrawing } from "./shuffle-art";
import { demonstrate } from "./shuffle-demo";
import { beats, topics } from "./shuffle-boards";
import rows from "./shuffle.json";
import zh from "./shuffle-timing.json";
import en from "./shuffle-en-timing.json";
import turns from "./shuffle-turns.json";

const episode = bilingual("shuffle", rows, zh, en, beats, shuffleDrawing, demonstrate, turns);
Object.assign(episode.topics, topics);
export default episode;
