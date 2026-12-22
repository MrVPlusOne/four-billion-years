import zh from "./replicators.json";
import en from "./replicators-en.json";
import zhTimes from "./replicators-timing.json";
import enTimes from "./replicators-en-timing.json";
import turns from "./replicators-turns.json";
import { boards } from "./boards";
import { topics } from "./topics";
import { demonstrate } from "./demos";
import { drawing } from "./drawings";
import type { Lesson } from "./lesson";

export default {
  key: "replicators", folder: "", boards, topics, demonstrate, drawing, turns,
  edition(english) { return english ? { script: en, times: enTimes } : { script: zh, times: zhTimes }; },
} satisfies Lesson;
