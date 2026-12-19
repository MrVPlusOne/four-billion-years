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
  { number: 1, title: { zh: "复制者", en: "Replicators" }, line: { zh: "没人设计，生命为何精巧又满是补丁？", en: "With no designer, why is life both exquisite and patched?" }, act: 1 },
  { number: 2, title: { zh: "一锅沸腾的汤", en: "A Boiling Soup" }, line: { zh: "分子都在乱撞，细胞怎么送货？", en: "Can a cell deliver cargo by random collisions?" }, act: 1 },
  { number: 3, title: { zh: "膜上的电池", en: "The Membrane Battery" }, line: { zh: "一口饭，一口气，怎么给它充电？", en: "How do food and every breath keep it charged?" }, act: 1 },
  { number: 4, title: { zh: "四个字母", en: "Four Letters" }, line: { zh: "细胞怎么把一段基因读成蛋白质？", en: "How does a cell read a gene into a protein?" }, act: 2 },
  { number: 5, title: { zh: "蛋白质的折纸术", en: "Protein Origami" }, line: { zh: "一条软趴趴的链子，怎么变成机器？", en: "How does a floppy chain become a machine?" }, act: 2 },
  { number: 6, title: { zh: "基因开关", en: "Gene Switches" }, line: { zh: "同一本说明书，细胞怎么知道读哪页？", en: "What tells a cell which pages of DNA to read?" }, act: 2 },
  { number: 7, title: { zh: "大合并", en: "The Great Merger" }, line: { zh: "细胞里的发电站，怎么也有 DNA？", en: "Why do a cell's power stations have their own DNA?" }, act: 2 },
  { number: 8, title: { zh: "基因洗牌", en: "The Genetic Shuffle" }, line: { zh: "能独自繁殖，为什么还要有性？", en: "If you can clone yourself, why bother with sex?" }, act: 3 },
  { number: 9, title: { zh: "没有蓝图的身体", en: "Body Without a Blueprint" }, line: { zh: "胚胎里的细胞，怎么知道自己在哪儿？", en: "How does a cell know where it is in an embryo?" }, act: 3 },
  { number: 10, title: { zh: "从小鼠到大象", en: "Mice and Elephants" }, line: { zh: "身体大了，养分怎么送，热怎么散？", en: "How do big bodies feed every cell and shed heat?" }, act: 3 },
  { number: 11, title: { zh: "两台学习机", en: "Two Learning Machines" }, line: { zh: "神经与免疫，怎么记住病毒和铃声？", en: "How do nerves and immunity remember a virus or a bell?" }, act: 4 },
  { number: 12, title: { zh: "身体里的叛徒", en: "Traitors Within" }, line: { zh: "病毒、癌症、衰老，是同一种冲突吗？", en: "Are viruses, cancer and ageing one conflict?" }, act: 4 },
  { number: 13, title: { zh: "老规矩，新工具", en: "Old Rules, New Tools" }, line: { zh: "疫苗和 CRISPR，借的是谁的本事？", en: "Whose tricks do CRISPR and mRNA vaccines borrow?" }, act: 4 },
  { number: 14, title: { zh: "接下来的四十亿年", en: "The Next Four Billion Years" }, line: { zh: "AI 能让研究快些，让人老得慢些吗？", en: "Could AI speed up discovery and slow down ageing?" }, act: 5 },
];

/** The bonus episode: after the course, beyond today. */
export const BONUS = 14;
