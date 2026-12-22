import { bilingual } from "./lesson";
import { duetDrawing } from "./duet-art";
import { duetBeats } from "./duet-boards";
import { duetDemo } from "./duet-demos";
import rows from "./duet.json";
import zh from "./duet-timing.json";
import en from "./duet-en-timing.json";
import turns from "./duet-turns.json";

// Each hand-over's result is a clip of its own. Its first sentence says what
// was changed and what happened, for someone who skipped the lecturer's run.
const episode = bilingual("duet", rows, zh, en, duetBeats, duetDrawing, duetDemo, turns);
// These recordings start and stop close to the words, so leave a breath between clips.
episode.gap = 0.4;

// These questions have to make sense both above the choices and on a
// timeline marker, where the choices and the spoken setup are absent.
const questions: Record<string, [string, string]> = {
  thaw: ["冻土化开后，虫怎么样了？", "What happened when the soil thawed?"],
  parts: ["同一种蛋白质，多久换掉一半？", "One kind of protein. How long to replace half?"],
  souptrial: ["一千锅里，多少锅出现了复制者？", "In how many pots did copies spread?"],
  bill: ["小妖在哪一步必须排出热？", "When must the demon release heat?"],
  shuffle: ["重排后，神经元还能响几次？", "After shuffling, how often did the neuron fire?"],
  shorter: ["四十五条指令，少了什么？", "What did the short program lose?"],
  speed: ["大象传信的速度是鼩鼱的几倍？", "How fast compared with a shrew?"],
};
for (const [id, question] of Object.entries(questions)) {
  episode.topics[id] = question;
  episode.boards[id][1] = [0, ...question];
}

// Keep the result of the experiment out of the timeline before each bet.
episode.topics.speed = ["大象和鼩鼱的神经传信有多快？", "How fast do nerves carry signals in elephants and shrews?"];
episode.topics.leak = ["冰里的泵", "A pump in the ice"];
episode.topics.blank = ["试着把过程倒放", "Run the film backwards"];
episode.topics.heat = ["一格记忆的代价", "The cost of one bit"];
episode.topics.borrow = ["长短两条程序做邻居", "A long program and a short neighbour"];
episode.topics.neighbours = ["两种不同的邻居", "Two neighbourhoods"];
episode.topics.wire = ["海峡两岸的歌声", "Singing across the strait"];
episode.topics.listen = ["歌手的最后一次选择", "The singer’s last choice"];
export default episode;
