import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, story, t } = markup("zh");

export const ep5: Episode = {
  number: 5, title: "蛋白质", subtitle: "一维字符串折成三维机器", minutes: 45,
  opening: {
    title: "把剪刀拆散",
    html: `
<p>上一集，核糖体照着一串字母，接出一条长链。链子离开核糖体，散在水里。它怎么知道哪里该拐弯，才能成为第三集那台涡轮的一片叶子？有个办法可以问它。找一台已经能用的小机器，拆到只剩链子，然后撒手。</p>
<p>生物化学家克里斯蒂安·安芬森挑了一把分子剪刀。它叫${t("核糖核酸酶", "一种能把 RNA 长链剪短的蛋白质。")}，能剪断 RNA。它自己有 124 个氨基酸，链子绕了好几圈，还用四对含硫的侧链扣在一起。安芬森和同事让这四个扣子松开，又打散了维持形状的许多弱作用。氨基酸还是按原来的顺序连着，剪刀已经剪不动了。</p>
${bet("rnase-return", "让它回到适合工作的水溶液里，不给新零件，也不给样板。会怎样？", [
  { label: "链子还在，剪刀永远报废", reply: "煮熟的鸡蛋确实凉不回去。这一小把剪刀却有另一种结局。" },
  { label: "能折成团，但只有碰巧折对的极少数能剪", reply: "这个猜法有个漂亮的理由：光是八个扣眼就有 105 种配对。" },
  { label: "一批剪刀几乎都恢复了本事", reply: "押中了。试管里又能剪断 RNA 了。" },
], `<p>在合适的条件下，这批蛋白质几乎恢复了原有的酶活性。判它折对了，有个相当苛刻的办法：给它真正的 RNA，看它还能不能剪。把两截剪刀刃隔开，哪怕只隔开一点点，它就干不了原来的活。</p>`)}
<p>想想看，光把八个扣眼两两配对，第一个有七个搭档可选，剩下的又有五个、三个、一个，合起来 105 种。要是靠胡乱扣，凑对全套的只有约百分之一。试管里没有一双手，把扣错的剪刀一把一把挑出来。那把它们拉向同一种形状的东西，拆的时候留在哪儿了？</p>`,
  },
  acts: [
  ],
  ending: {
    title: "满架子的剪刀",
    html: `
<p>回到那管核糖核酸酶。上集的查表只能给出氨基酸的次序。水、热运动，还有相碰的侧链，一起把次序变成了一把能用的剪刀。今天我们倒着走了一遍路，甚至能从后代的字母里，认出祖先那把剪刀的两个刃口曾经挨在一起。</p>
<p>可看一眼你的肝和指尖的神经：一边的细胞会往血里放出白蛋白，另一边却能沿着一条长突起传电脉冲。要是从这两种细胞里各抽出一份核 DNA，大体会得到同一排书架，连摆放次序都一样。书架上既有做白蛋白的那页，也有做电通道的那页。究竟是谁在翻书？</p>
<p>同一份基因组，怎么造出两百多种完全不同的细胞？下一集：<strong>细胞怎么计算</strong>。</p>`,
  },
  keep: "一条链的次序决定哪些地方碰在一起才安稳；折起来，这些原本隔得很远的地方就能合伙做事。",
  caveats: [
    { kind: "mainstream", text: "安芬森的结论有环境条件。许多蛋白质折叠时需要分子伴侣、膜或别的亚基；还有些区段在工作时也没有固定外形。" },
    { kind: "estimate", text: "一串构象所需的时间是故意夸张的穷举算例。反应的 7800 万年是用高温速率外推到室温的无催化半衰期，毫秒量级指酶的一轮周转，两者的定义不同。" },
    { kind: "simplified", text: "格点珠链把水的作用折算成接触偏好，不能预言真实蛋白质结构。山口图固定了温度、速率前因子和两端自由能；红细胞图放大了单个接触，简化了成核、纤维结构和细胞的变化。" },
    { kind: "simplified", text: "八行亲属数据是为读图编的小例子。共变也可能出自共同祖先或第三个位置的牵连，要用很多序列和独立证据来检验。结构预测给出的是可能的结构，不能直接当作折叠过程的录像。" },
  ],
  sources: [
    "Anfinsen CB, Haber E, Sela M, White FH Jr. The kinetics of formation of native ribonuclease during oxidation of the reduced polypeptide chain. PNAS 47, 1309–1314 (1961).（核糖核酸酶恢复活性）",
    "Dill KA, MacCallum JL. The protein-folding problem, 50 years on. Science 338, 1042–1046 (2012).（折叠时间、疏水作用和能量漏斗）",
    "Radzicka A, Wolfenden R. A proficient enzyme. Science 267, 90–93 (1995).（自发反应的半衰期和约十的十七次方的速率差）",
    "Harrington DJ, Adachi K, Royer WE Jr. The high resolution crystal structure of deoxyhemoglobin S. J Mol Biol 272, 398–407 (1997).（血红蛋白分子间的接触；结构编号 2HBS）",
    "Allison AC. Protection afforded by sickle-cell trait against subtertian malarial infection. BMJ 1, 290–294 (1954).（镰状细胞性状与疟疾）",
    "Prusiner SB. Prions. Nobel Lecture (1997).（朊病毒、宿主蛋白质的两种形态）",
    "Morcos F et al. Direct-coupling analysis of residue coevolution captures native contacts across many protein families. PNAS 108, E1293–E1301 (2011).（由共同变化推断接触）",
    "Jumper J et al. Highly accurate protein structure prediction with AlphaFold. Nature 596, 583–589 (2021). Nobel Prize in Chemistry 2024, Royal Swedish Academy of Sciences.（蛋白质结构预测）",
  ],
};
