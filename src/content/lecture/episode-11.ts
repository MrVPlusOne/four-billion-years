import { bilingual } from "./lesson";
import { learningDrawing } from "./learning-art";
import { demonstrate } from "./learning-demo";
import { beats, topics } from "./learning-scenes";
import rows from "./learning.json";
import turns from "./learning-turns.json";
import zh from "./learning-timing.json";
import en from "./learning-en-timing.json";

const episode = bilingual("learning", rows, zh, en, beats, learningDrawing, demonstrate, turns);
Object.assign(episode.topics, topics);
export default episode;
