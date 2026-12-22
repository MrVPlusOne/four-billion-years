import { bilingual } from "./lesson";
import { switchesDrawing } from "./switches-art";
import { beats, demonstrate, topics } from "./switches-scenes";
import rows from "./switches.json";
import zh from "./switches-timing.json";
import en from "./switches-en-timing.json";
import turns from "./switches-turns.json";
import "./switches.css";

const episode = bilingual("switches", rows, zh, en, beats, switchesDrawing, demonstrate, turns);
Object.assign(episode.topics, topics);
export default episode;
