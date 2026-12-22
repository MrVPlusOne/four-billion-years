import { bilingual } from "./lesson";
import { dimensionsDrawing } from "./dimensions-art";
import { demonstrate } from "./dimensions-demo";
import { beats, topics } from "./dimensions-scenes";
import rows from "./dimensions.json";
import zh from "./dimensions-timing.json";
import en from "./dimensions-en-timing.json";
import turns from "./dimensions-turns.json";

const episode = bilingual("dimensions", rows, zh, en, beats, dimensionsDrawing, demonstrate, turns);
Object.assign(episode.topics, topics);
export default episode;
