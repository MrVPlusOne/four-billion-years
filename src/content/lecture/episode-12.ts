import { bilingual } from "./lesson";
import { drawing } from "./traitors-art";
import { demonstrate } from "./traitors-demo";
import { beats, topics } from "./traitors-scenes";
import rows from "./traitors.json";
import zh from "./traitors-timing.json";
import en from "./traitors-en-timing.json";
import turns from "./traitors-turns.json";
import "./traitors.css";

const episode = bilingual("traitors", rows, zh, en, beats, drawing, demonstrate, turns);
Object.assign(episode.topics, topics);
export default episode;
