import { bilingual } from "./lesson";
import { drawing } from "./tools-art";
import { demonstrate } from "./tools-demo";
import { beats, topics } from "./tools-scenes";
import rows from "./tools.json";
import zh from "./tools-timing.json";
import en from "./tools-en-timing.json";
import turns from "./tools-turns.json";

const episode = bilingual("tools", rows, zh, en, beats, drawing, demonstrate, turns);
Object.assign(episode.topics, topics);
export default episode;
