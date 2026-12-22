import { bilingual } from "./lesson";
import { developmentDrawing } from "./development-art";
import { demonstrate } from "./development-demo";
import { beats, topics } from "./development-scenes";
import rows from "./development.json";
import zh from "./development-timing.json";
import en from "./development-en-timing.json";
import turns from "./development-turns.json";
import "./development.css";

const episode = bilingual("development", rows, zh, en, beats, developmentDrawing, demonstrate, turns);
Object.assign(episode.topics, topics);
export default episode;
