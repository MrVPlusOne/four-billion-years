// Shared shape of an episode.

import type { Lang } from "../i18n";

export interface Act {
  title: string;
  html: string;
}

export interface Episode {
  number: number;
  title: string;
  subtitle: string;
  /** Rough reading-and-playing time in minutes. */
  minutes: number;
  /** The cold open, before the first act. */
  opening: Act;
  acts: Act[];
  /** The closing scene that hands a question to the next episode. */
  ending: Act;
  /** One sentence to keep, shown after the ending. */
  keep: string;
  /** Claims in this episode that are uncertain, contested or rough, shown with the references instead of in the text. */
  caveats: Caveat[];
  /** References, as HTML (a citation with an optional link). */
  sources: string[];
}

export interface Caveat {
  kind: "hypothesis" | "debated" | "mainstream" | "estimate" | "simplified";
  text: string;
}

/** Every planned episode, for the course map. Only some are written so far. */
export interface PlannedEpisode {
  number: number;
  title: Record<Lang, string>;
  line: Record<Lang, string>;
  /** The course's four parts; 5 is the bonus episode after the course, a look at the future. */
  act: 1 | 2 | 3 | 4 | 5;
}

export const PLAN: PlannedEpisode[] = [
  { number: 1, title: { zh: "复制者", en: "Replicators" }, line: { zh: "一个没有设计师的设计过程", en: "A design process with no designer" }, act: 1 },
  { number: 2, title: { zh: "一锅沸腾的汤", en: "A Boiling Soup" }, line: { zh: "细胞里没有传送带", en: "No conveyor belts in a cell" }, act: 1 },
  { number: 3, title: { zh: "你为什么要呼吸", en: "Why You Breathe" }, line: { zh: "膜上的质子电池", en: "A proton battery in a membrane" }, act: 1 },
  { number: 4, title: { zh: "信息", en: "Information" }, line: { zh: "从基因到蛋白的查表", en: "From gene to protein, by lookup table" }, act: 2 },
  { number: 5, title: { zh: "蛋白质", en: "Proteins" }, line: { zh: "一维字符串折成三维机器", en: "A string that folds into a machine" }, act: 2 },
  { number: 6, title: { zh: "细胞怎么计算", en: "How Cells Compute" }, line: { zh: "同一份基因组，不同的开关", en: "One genome, many switch settings" }, act: 2 },
  { number: 7, title: { zh: "大合并", en: "The Great Merger" }, line: { zh: "你的细胞里住着细菌的后代", en: "Your cells house the descendants of bacteria" }, act: 2 },
  { number: 8, title: { zh: "性与遗传", en: "Sex and Heredity" }, line: { zh: "一颗皱豌豆，从 DNA 到指尖", en: "A wrinkled pea, from DNA to fingertip" }, act: 3 },
  { number: 9, title: { zh: "发育", en: "Development" }, line: { zh: "没有蓝图的身体", en: "A body without a blueprint" }, act: 3 },
  { number: 10, title: { zh: "身体", en: "Bodies" }, line: { zh: "对扩散极限的工程解", en: "Engineering around the diffusion limit" }, act: 3 },
  { number: 11, title: { zh: "体内的两台学习机", en: "Two Learning Machines Inside You" }, line: { zh: "神经与免疫", en: "Nerves and immunity" }, act: 4 },
  { number: 12, title: { zh: "层级之间的冲突", en: "Conflict Between Levels" }, line: { zh: "病毒、癌症、衰老", en: "Viruses, cancer, ageing" }, act: 4 },
  { number: 13, title: { zh: "用这几条规律读懂今天", en: "Reading Today with a Few Old Rules" }, line: { zh: "CRISPR、mRNA 疫苗、AlphaFold", en: "CRISPR, mRNA vaccines, AlphaFold" }, act: 4 },
  { number: 14, title: { zh: "接下来的四十亿年", en: "The Next Four Billion Years" }, line: { zh: "当 AI 加速生物学，这些老规矩会长出什么", en: "What the old rules could grow into when AI speeds up biology" }, act: 5 },
];

/** The bonus episode: after the course, beyond today. */
export const BONUS = 14;
