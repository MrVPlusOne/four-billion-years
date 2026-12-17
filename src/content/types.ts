// Shared shape of an episode.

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
  kind: "假说" | "有争议" | "主流解释" | "估计" | "简化";
  text: string;
}

/** Every planned episode, for the course map. Only some are written so far. */
export interface PlannedEpisode {
  number: number;
  title: string;
  line: string;
  /** Position on the course map: x in billions of years ago (4 → 0), y as a scale level (0 molecule … 5 population). */
  ago: number;
  scale: number;
  act: 1 | 2 | 3 | 4;
}

export const PLAN: PlannedEpisode[] = [
  { number: 1, title: "复制者", line: "一个没有设计师的设计过程", ago: 4.0, scale: 5, act: 1 },
  { number: 2, title: "一锅沸腾的汤", line: "细胞里没有传送带", ago: 3.9, scale: 0.5, act: 1 },
  { number: 3, title: "你为什么要呼吸", line: "膜上的质子电池", ago: 3.6, scale: 1.3, act: 1 },
  { number: 4, title: "信息", line: "从基因到蛋白的查表", ago: 3.3, scale: 0.15, act: 2 },
  { number: 5, title: "蛋白质", line: "一维字符串折成三维机器", ago: 2.95, scale: 0.7, act: 2 },
  { number: 6, title: "细胞怎么计算", line: "同一份基因组，不同的开关", ago: 2.6, scale: 2.0, act: 2 },
  { number: 7, title: "大合并", line: "你的细胞里住着细菌的后代", ago: 2.0, scale: 2.3, act: 2 },
  { number: 8, title: "性与遗传", line: "一颗皱豌豆，从 DNA 到指尖", ago: 1.2, scale: 3.0, act: 3 },
  { number: 9, title: "发育", line: "没有蓝图的身体", ago: 0.6, scale: 3.6, act: 3 },
  { number: 10, title: "身体", line: "对扩散极限的工程解", ago: 0.5, scale: 4.2, act: 3 },
  { number: 11, title: "体内的两台学习机", line: "神经与免疫", ago: 0.35, scale: 4.0, act: 4 },
  { number: 12, title: "层级之间的冲突", line: "病毒、癌症、衰老", ago: 0.2, scale: 4.6, act: 4 },
  { number: 13, title: "用原语读懂今天", line: "CRISPR、mRNA 疫苗、AlphaFold", ago: 0.02, scale: 4.9, act: 4 },
];
