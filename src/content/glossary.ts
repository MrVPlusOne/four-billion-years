// The course glossary: hover notes for terms that more than a passing reader needs.
//
// The rule (docs/WRITING.md, "Hover notes"): a term gets a note if a reader who has
// forgotten school biology couldn't explain it in a sentence: organs, hormones,
// molecules, cell parts, processes and the course's own coined names. Everyday words
// (cell, DNA, gene, protein, virus, bacterium, heart, blood) don't. The note appears at
// the first use of the term in every act, so a reader who lands in any act, or skips
// earlier episodes, can still follow; in a later episode it also says where the term
// was explained. Episodes don't mark these terms by hand: `markTerms` finds them in the
// rendered text. `t()` in markup.ts stays for notes only one episode needs.

import { lang, type Lang } from "../i18n";

/**
 * Marks glossary terms in an episode's rendered acts: the first use of each term in
 * every act gets a hover note, and a hand-written note (`t()`) repeated within an act
 * keeps only its first use. A bet's hidden reveal counts as its own stretch of the
 * act, because a reader may never open it. Headings, figures, links and the bet's
 * question, options and replies are left alone, so a note never hints at an answer.
 */
export function markTerms(root: HTMLElement, episode: number): void {
  const m = matcher(lang());
  for (const act of root.querySelectorAll<HTMLElement>(".act")) visit(act, new Set(), m, episode);
}

interface Entry {
  /** The episode that explains the term; later episodes point back to it. */
  ep: number;
  /** Forms as they appear in the text, separated by "|", and the note. */
  zh: [string, string];
  en: [string, string];
}

const SKIP = "h2, h3, a, button, figure, .term, .bet-q, .bet-opts, .bet-reply, .bet-skip, .story-title, .bridge-title";
const ZH_NUM = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二", "十三"];

interface Matcher {
  re: RegExp;
  /** Each form's entry, or null for a word that only contains a term (角膜 is not 膜). */
  byForm: Map<string, [string, Entry] | null>;
  lang: Lang;
}

let cached: Matcher | null = null;

function matcher(l: Lang): Matcher {
  if (cached?.lang === l) return cached;
  const byForm = new Map<string, [string, Entry] | null>();
  const forms: string[] = [...PLAIN[l]];
  for (const f of forms) byForm.set(f.toLowerCase(), null);
  for (const [id, e] of Object.entries(GLOSSARY))
    for (const f of e[l][0].split("|")) {
      forms.push(f);
      byForm.set(f.toLowerCase(), [id, e]);
    }
  // Longest first, so 胰岛素 wins over 胰岛 and "proton gradient" over "proton".
  const alts = forms.sort((a, b) => b.length - a.length).map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const re = l === "en" ? new RegExp(`\\b(?:${alts.join("|")})\\b`, "gi") : new RegExp(alts.join("|"), "g");
  return (cached = { re, byForm, lang: l });
}

function visit(el: HTMLElement, seen: Set<string>, m: Matcher, episode: number): void {
  for (const child of [...el.childNodes]) {
    if (child instanceof Text) markText(child, seen, m, episode);
    else if (!(child instanceof HTMLElement)) continue;
    else if (child.classList.contains("term")) keepFirst(child, seen, m);
    else if (child.classList.contains("bet-reveal")) visit(child, new Set(seen), m, episode);
    else if (!child.matches(SKIP)) visit(child, seen, m, episode);
  }
}

/** A hand-written note counts as this act's use of its word; a repeat in the same act becomes plain text. */
function keepFirst(el: HTMLElement, seen: Set<string>, m: Matcher): void {
  const word = el.textContent ?? "";
  const key = m.byForm.get(word.toLowerCase())?.[0] ?? `t:${word}`;
  if (seen.has(key)) el.replaceWith(word);
  else seen.add(key);
}

function markText(node: Text, seen: Set<string>, m: Matcher, episode: number): void {
  const text = node.data;
  const parts: (string | HTMLElement)[] = [];
  let last = 0;
  for (const hit of text.matchAll(m.re)) {
    const found = m.byForm.get(hit[0].toLowerCase());
    if (!found || seen.has(found[0])) continue;
    const [id, entry] = found;
    seen.add(id);
    parts.push(text.slice(last, hit.index!), term(hit[0], note(entry, m.lang, episode)));
    last = hit.index! + hit[0].length;
  }
  if (!last) return;
  parts.push(text.slice(last));
  node.replaceWith(...parts);
}

function term(word: string, text: string): HTMLElement {
  const el = document.createElement("span");
  el.className = "term";
  el.tabIndex = 0;
  el.dataset.note = text;
  el.textContent = word;
  return el;
}

function note(e: Entry, l: Lang, episode: number): string {
  const text = e[l][1];
  if (e.ep >= episode) return text;
  return l === "zh" ? `${text}见第${ZH_NUM[e.ep]}集。` : `${text} See Episode ${e.ep}.`;
}

/** Words that contain a glossary form but mean something else, so they are left plain. */
const PLAIN: Record<Lang, string[]> = {
  zh: ["角膜", "虹膜", "薄膜", "扩散开", "过氧化物酶体"],
  en: [],
};

const GLOSSARY: Record<string, Entry> = {
  // Episode 1
  retina: {
    ep: 1,
    zh: ["视网膜", "眼球最里面的一层薄膜，上面铺着感光细胞，相当于相机的传感器。"],
    en: ["retina|retinas", "The thin layer lining the back of the eye, carpeted with light-sensitive cells: the camera's sensor."],
  },
  replicator: {
    ep: 1,
    zh: ["复制者", "任何能让自己被复制的东西：一个分子、一段 DNA、一个细胞，甚至一首被传唱的歌。"],
    en: ["replicator|replicators", "Anything that gets itself copied: a molecule, a stretch of DNA, a cell, even a song people keep singing."],
  },
  rna: {
    ep: 1,
    zh: ["RNA", "核糖核酸，DNA 的近亲，也由四种字母连成一长串，通常只有一条链。"],
    en: ["RNA", "Ribonucleic acid, a close cousin of DNA: also a long string of four letters, usually a single strand."],
  },
  mutation: {
    ep: 1,
    zh: ["突变", "复制时抄错的地方。大多数无关紧要或者有害，极少数恰好有利。"],
    en: ["mutation|mutations", "A copying mistake. Most are harmless or harmful; a rare few happen to help."],
  },
  selection: {
    ep: 1,
    zh: ["自然选择", "复制得多的变体在下一代里占得更多。没有谁在选，只是算术。"],
    en: ["natural selection", "Variants that get copied more make up more of the next generation. Nobody chooses; it is arithmetic."],
  },
  fitness: {
    ep: 1,
    zh: ["适应度", "在当下的环境里能留下多少份拷贝。不是“更强”“更高级”的意思。"],
    en: ["fitness", "How many copies something leaves in its present surroundings. Not \"stronger\" or \"more advanced\"."],
  },
  drift: {
    ep: 1,
    zh: ["遗传漂变|漂变", "纯粹由运气造成的比例变化：哪个碰巧多留了后代，下一代就多一些。群体越小，影响越大。"],
    en: ["genetic drift", "Changes in proportions by luck alone: whoever happens to leave more offspring is commoner next time. The smaller the population, the bigger the effect."],
  },
  transposon: {
    ep: 1,
    zh: ["转座子|跳跃基因", "俗称跳跃基因：能把自己复制或剪切下来、插到基因组别处的 DNA 片段。"],
    en: ["transposon|transposons|jumping gene|jumping genes", "A \"jumping gene\": a stretch of DNA that can copy or cut itself out and insert itself elsewhere in the genome."],
  },
  catalyst: {
    ep: 1,
    zh: ["催化剂", "能让化学反应变快、自己却不被消耗的东西。"],
    en: ["catalyst|catalysts", "Something that speeds up a chemical reaction without being used up."],
  },
  genome: {
    ep: 1,
    zh: ["基因组", "一个细胞里全部的 DNA。你身上几乎每个细胞都带着同一份。"],
    en: ["genome|genomes", "All the DNA in a cell. Almost every cell in your body carries the same copy."],
  },
  // Episode 2
  membrane: {
    ep: 2,
    zh: ["细胞膜|膜", "把细胞里外隔开的一层薄皮，只有几纳米厚。线粒体、细胞核这些小房间也各有自己的膜。"],
    en: ["membrane|membranes", "The thin skin separating a cell's inside from outside, a few nanometres thick. Compartments such as mitochondria and the nucleus have membranes too."],
  },
  diffusion: {
    ep: 2,
    zh: ["扩散", "分子被随机碰撞推着乱走，从多的地方散到少的地方。没有谁推它往哪个方向。"],
    en: ["diffusion", "Molecules wandering under random collisions, spreading from where they are many to where they are few. Nothing pushes them in any direction."],
  },
  atp: {
    ep: 2,
    zh: ["ATP", "三磷酸腺苷，细胞里通用的“能量货币”。几乎所有需要能量的事都花它。"],
    en: ["ATP", "Adenosine triphosphate, the cell's common energy currency. Almost everything that needs energy spends it."],
  },
  capillary: {
    ep: 2,
    zh: ["毛细血管", "最细的血管，只比一个红细胞宽一点。氧气就是从这里渗出去，送到周围的细胞。"],
    en: ["capillary|capillaries", "The finest blood vessels, barely wider than a red blood cell. Oxygen seeps out of them to the cells around."],
  },
  hydrophobicEffect: {
    ep: 2,
    zh: ["疏水效应", "怕水的分子在水里会被挤到一起。原因主要在水：它们打乱了水分子之间的“拉手”。"],
    en: ["hydrophobic effect", "Water-fearing molecules get crowded together in water. The cause is mostly the water: they disrupt how water molecules hold hands."],
  },
  hydrophobic: {
    ep: 2,
    zh: ["疏水|怕水", "像油一样不爱跟水待在一起。疏水的部分在水里会被挤到一起。"],
    en: ["hydrophobic", "Oily, shunning water. Hydrophobic parts get crowded together in water."],
  },
  turbine: {
    ep: 2,
    zh: ["涡轮|ATP合成酶|ATP 合成酶", "嵌在膜上的一台转动的蛋白质机器，正式名字叫 ATP 合酶，细胞里大部分 ATP 都由它造出。"],
    en: ["turbine|turbines", "A spinning protein machine in the membrane, properly called ATP synthase, which makes most of a cell's ATP."],
  },
  // Episode 3
  mitochondrion: {
    ep: 3,
    zh: ["线粒体", "细胞里的“发电站”，造出细胞的大部分 ATP。它有两层膜，原本是一个住进来的细菌。"],
    en: ["mitochondrion|mitochondria", "The cell's power stations, which make most of its ATP. Each has two membranes, and began as a bacterium that moved in."],
  },
  innerMembrane: {
    ep: 3,
    zh: ["内膜", "线粒体两层膜里面的那一层，向里折出许多褶子。造 ATP 的机器就嵌在这层膜上。"],
    en: ["inner membrane", "The inner of a mitochondrion's two membranes, folded into many ridges. The machinery that makes ATP sits in it."],
  },
  respiratoryChain: {
    ep: 3,
    zh: ["呼吸链", "线粒体内膜上一串依次传递电子的蛋白质，最后一站把电子交给氧。"],
    en: ["respiratory chain", "A row of proteins in the mitochondrion's inner membrane that pass electrons along, the last one handing them to oxygen."],
  },
  nadh: {
    ep: 3,
    zh: ["NADH", "一种专门搬运电子的小分子：在分解食物的反应里装上电子，送到线粒体内膜卸下。"],
    en: ["NADH", "A small molecule that ferries electrons: loaded in the reactions that break down food, unloaded at the mitochondrion's inner membrane."],
  },
  proton: {
    ep: 3,
    zh: ["质子", "写作 H⁺：氢原子失去电子后剩下的、带正电的原子核。"],
    en: ["proton|protons", "Written H⁺: what is left of a hydrogen atom once it loses its electron, a positively charged nucleus."],
  },
  protonGradient: {
    ep: 3,
    zh: ["质子梯度", "膜两边的质子浓度差和电压差合在一起，形成的这股推着质子往回流的劲。"],
    en: ["proton gradient", "The difference in proton concentration and voltage across a membrane, together: the push driving protons back."],
  },
  adp: {
    ep: 3,
    zh: ["ADP", "ATP 花掉一个磷酸以后剩下的部分。把磷酸接回去，它就又变回 ATP。"],
    en: ["ADP", "What is left of ATP once it spends a phosphate. Put the phosphate back and it is ATP again."],
  },
  uncoupling: {
    ep: 3,
    zh: ["解偶联", "电子照样往下传、释放能量，但质子绕开了涡轮，能量大多直接散成热，少有用来造 ATP。"],
    en: ["uncoupling", "Electrons still flow and release energy, but protons bypass the turbine, so most of the energy becomes heat instead of ATP."],
  },
  brownFat: {
    ep: 3,
    zh: ["褐色脂肪", "一种专门产热的脂肪：故意让质子从线粒体膜上漏回去，把能量直接变成热。婴儿身上特别多。"],
    en: ["brown fat", "Fat that makes heat: it lets protons leak back across the mitochondrial membrane, turning energy straight into warmth. Babies have plenty."],
  },
  cyanobacteria: {
    ep: 3,
    zh: ["蓝细菌", "会光合作用、放出氧气的细菌。地球大气里的氧气，最早是它们放出来的。"],
    en: ["cyanobacteria|cyanobacterium", "Bacteria that photosynthesise and give off oxygen. They first filled the atmosphere with it."],
  },
  // Episode 4
  ribosome: {
    ep: 4,
    zh: ["核糖体", "细胞里照着信使 RNA 把氨基酸连成蛋白质的机器，由 RNA 和蛋白质搭成。"],
    en: ["ribosome|ribosomes", "The cell's machine that joins amino acids into a protein by reading messenger RNA, built of RNA and protein."],
  },
  mrna: {
    ep: 4,
    zh: ["信使 RNA|mRNA", "从 DNA 上抄下来的一份工作副本，核糖体照着它造蛋白质，用完就被拆掉。"],
    en: ["messenger RNA|mRNA", "A working copy transcribed from DNA. Ribosomes build a protein from it; then it is broken down."],
  },
  codon: {
    ep: 4,
    zh: ["密码子", "信使 RNA 上连续的三个字母。每三个字母对应一种氨基酸，或者表示“到此为止”。"],
    en: ["codon|codons", "Three consecutive letters of messenger RNA. Each codon stands for one amino acid, or for \"stop here\"."],
  },
  trna: {
    ep: 4,
    zh: ["转运 RNA", "一种小 RNA。一头有三个字母，能和信使 RNA 上的密码子配对；另一头背着对应的氨基酸。"],
    en: ["transfer RNA|transfer RNAs", "A small RNA with three letters at one end, which pair with a codon, and the matching amino acid at the other."],
  },
  aminoAcid: {
    ep: 4,
    zh: ["氨基酸", "组成蛋白质的零件，一共 20 种。骨架一样，伸出来的侧链各不相同。"],
    en: ["amino acid|amino acids", "The building blocks of proteins, 20 kinds. They share a backbone and differ in their side chains."],
  },
  peptideBond: {
    ep: 4,
    zh: ["肽键", "把两个氨基酸连起来的化学键。一条蛋白链，就是一长串由肽键连起来的氨基酸。"],
    en: ["peptide bond|peptide bonds", "The chemical bond joining two amino acids. A protein chain is a long string of amino acids linked by peptide bonds."],
  },
  gtp: {
    ep: 4,
    zh: ["GTP", "和 ATP 很像的一种能量小分子。花掉一个，某一步就只能往前走，不能退回。"],
    en: ["GTP", "A small energy molecule much like ATP. Spending one makes a step go forward only, never back."],
  },
  // Episode 5
  sideChain: {
    ep: 5,
    zh: ["侧链", "氨基酸主干旁边伸出来的小枝，决定了这一节是亲水、怕水、带电，还是个头很大。"],
    en: ["side chain|side chains", "The branch sticking out of an amino acid's backbone. It decides whether that link is water-loving, oily, charged or bulky."],
  },
  enzyme: {
    ep: 5,
    zh: ["酶|荧光素酶|复制酶|抄写酶|发光酶|聚合酶", "细胞里加速化学反应的催化剂，大多是折成特定形状的蛋白质。"],
    en: ["enzyme|enzymes", "A catalyst that speeds up a reaction in the cell, usually a protein folded into a particular shape."],
  },
  ribonuclease: {
    ep: 5,
    zh: ["核糖核酸酶", "一种能把 RNA 长链剪断的酶。"],
    en: ["ribonuclease", "An enzyme that cuts RNA strands."],
  },
  prion: {
    ep: 5,
    zh: ["朊病毒", "一种靠蛋白质错误折法传播的致病因子。它不带 DNA 或 RNA，名字里的“病毒”只是历史习惯。"],
    en: ["prion|prions", "An infectious agent that spreads as a misfolded protein. It carries no DNA or RNA."],
  },
  haemoglobin: {
    ep: 5,
    zh: ["血红蛋白", "红细胞里运氧气的蛋白质，红细胞的红色就来自它。"],
    en: ["haemoglobin", "The protein in red blood cells that carries oxygen, and gives blood its colour."],
  },
  alphafold: {
    ep: 5,
    zh: ["AlphaFold", "一个由序列预测蛋白质三维形状的 AI 程序，它的作者分享了 2024 年诺贝尔化学奖。"],
    en: ["AlphaFold", "An AI program that predicts a protein's 3D shape from its sequence; its makers shared the 2024 Nobel Prize in Chemistry."],
  },
  // Episode 6
  nucleus: {
    ep: 6,
    zh: ["细胞核", "细胞里用膜包起来的小房间，保存着绝大部分 DNA。细菌没有它。"],
    en: ["nucleus|nuclei", "A membrane-wrapped compartment of the cell that holds nearly all its DNA. Bacteria have none."],
  },
  switchGene: {
    ep: 6,
    zh: ["开关基因", "本身不造零件、只负责打开或关掉别的基因的基因。"],
    en: ["switch gene|switch genes", "A gene that builds no part itself but turns other genes on or off."],
  },
  lacOperon: {
    ep: 6,
    zh: ["乳糖操纵子", "细菌 DNA 上紧挨着的一组基因，共用同一个开关入口，常常一起被抄成一条 RNA。"],
    en: ["lac operon", "A group of neighbouring genes on bacterial DNA that share one switch and are usually transcribed together."],
  },
  positiveFeedback: {
    ep: 6,
    zh: ["正反馈", "一次变化沿着回路兜一圈，反过来加强了最初的变化。"],
    en: ["positive feedback", "A change that travels round a loop and comes back strengthening itself."],
  },
  negativeFeedback: {
    ep: 6,
    zh: ["负反馈", "一次变化沿着回路兜一圈，反过来抵消最初的变化，把系统拉回原处。"],
    en: ["negative feedback", "A change that travels round a loop and comes back cancelling itself, pulling the system back."],
  },
  stemCell: {
    ep: 6,
    zh: ["干细胞", "还没定型的细胞：能继续分裂，还能分化成好几种细胞。"],
    en: ["stem cell|stem cells", "A cell not yet committed: it keeps dividing and can still become several kinds of cell."],
  },
  ips: {
    ep: 6,
    zh: ["诱导多能干细胞", "已经分工定型的细胞，被重新拨回可以继续分裂、又有多条发育去路的状态。"],
    en: ["induced pluripotent stem cell|induced pluripotent stem cells", "A specialised cell turned back into one that can divide and develop down many paths again."],
  },
  // Episode 7
  mtdna: {
    ep: 7,
    zh: ["线粒体 DNA", "线粒体自己带着的一小段 DNA，首尾相接成一个圆环，和细胞核里的 DNA 是分开的。"],
    en: ["mitochondrial DNA", "The small piece of DNA a mitochondrion carries, a closed ring separate from the DNA in the nucleus."],
  },
  archaea: {
    ep: 7,
    zh: ["古菌", "和细菌一样小、一样没有细胞核的单细胞生物，但它们是生命树上另外一大支，很多零件和细菌完全不同。"],
    en: ["archaeon|archaea", "Single cells as small as bacteria and also without a nucleus, but a separate great branch of the tree of life, with many different parts."],
  },
  eukaryote: {
    ep: 7,
    zh: ["真核细胞|真核生物", "带细胞核的细胞。动物、植物、真菌，还有变形虫这类单细胞生物，都由这种细胞组成。"],
    en: ["eukaryotic cell|eukaryotic cells|eukaryote|eukaryotes", "A cell with a nucleus. Animals, plants, fungi and single cells such as amoebae are made of them."],
  },
  chloroplast: {
    ep: 7,
    zh: ["叶绿体", "植物和藻类细胞里进行光合作用的绿色小颗粒，原本也是一个被吞进去的细菌。"],
    en: ["chloroplast|chloroplasts", "The green bodies in plant and algal cells that photosynthesise; they too began as engulfed bacteria."],
  },
  // Episode 8
  chromosome: {
    ep: 8,
    zh: ["染色体", "细胞核里 DNA 缠在蛋白质上、卷成的一根根长条。人有 23 对。"],
    en: ["chromosome|chromosomes", "A long strand of DNA wound on proteins in the nucleus. Humans have 23 pairs."],
  },
  heritability: {
    ep: 8,
    zh: ["遗传力", "在一群人、一种环境里，个子高矮之类的差别有多大比例跟着基因的差别走。说的是人群里的差别，不是一个人身上“有多少是基因决定的”。"],
    en: ["heritability", "In one population and environment, the share of differences in a trait such as height that follows differences in genes. It is about differences between people, not how much of one person is \"genetic\"."],
  },
  redQueen: {
    ep: 8,
    zh: ["红皇后假说|红皇后", "一个假说：宿主和寄生者一直在互相追赶，谁停下来谁就落后。名字来自《爱丽丝镜中奇遇》。"],
    en: ["Red Queen", "A hypothesis: hosts and parasites keep chasing each other, and whoever stops falls behind. Named after a character in Through the Looking-Glass."],
  },
  nematode: {
    ep: 8,
    zh: ["秀丽隐杆线虫|线虫", "秀丽隐杆线虫，一种约一毫米长的透明小虫，常被简称线虫，是实验室里的常客。"],
    en: ["nematode worm|nematode worms|nematode|nematodes", "Caenorhabditis elegans, a see-through worm about a millimetre long and a laboratory favourite."],
  },
  // Episode 9
  receptor: {
    ep: 9,
    zh: ["受体", "细胞表面接收信号的蛋白质：特定的信号分子扣上去，细胞里就发生相应的变化。"],
    en: ["receptor|receptors", "A protein on a cell's surface that receives a signal: when the right molecule docks, something changes inside the cell."],
  },
  morphogen: {
    ep: 9,
    zh: ["形态发生素", "一种从某处放出来、越远越稀的分子。这个词是图灵起的。"],
    en: ["morphogen|morphogens", "A molecule released in one place that thins out with distance. Alan Turing coined the word."],
  },
  hox: {
    ep: 9,
    zh: ["Hox 基因", "一组开关基因，告诉身体的每一段“你是第几段”。从果蝇到人都有。"],
    en: ["Hox gene|Hox genes", "A family of switch genes that tell each segment of the body which segment it is. From flies to people."],
  },
  apoptosis: {
    ep: 9,
    zh: ["细胞凋亡|自杀程序", "细胞按程序结束自己的生命：缩小、碎成小包，被邻居收拾干净，不留炎症。"],
    en: ["apoptosis|self-destruct programme|self-destruct program", "A cell ending its own life by a set programme: it shrinks, breaks into small packets and is cleared up by its neighbours without inflammation."],
  },
  // Episode 10
  metabolicRate: {
    ep: 10,
    zh: ["代谢率", "身体每天烧掉多少能量。大部分最后变成了热。"],
    en: ["metabolic rate", "How much energy a body burns per day. Most of it ends up as heat."],
  },
  pancreas: {
    ep: 10,
    zh: ["胰腺", "胃后面的一个长条器官，一边往肠子里送消化液，一边往血里放激素。"],
    en: ["pancreas", "A long organ behind the stomach that sends digestive juices to the gut and releases hormones into the blood."],
  },
  islet: {
    ep: 10,
    zh: ["胰岛", "胰腺里一小团一小团放激素的细胞，胰岛素就是它们放出来的。"],
    en: ["islet|islets", "Small clusters of hormone-releasing cells in the pancreas, where insulin comes from."],
  },
  insulin: {
    ep: 10,
    zh: ["胰岛素", "胰岛放出的一种激素。血糖高了它就多放，让肝脏、肌肉和脂肪把糖收起来。"],
    en: ["insulin", "A hormone released by the pancreas. When blood sugar is high, more is released, and the liver, muscle and fat take the sugar in."],
  },
  glucagon: {
    ep: 10,
    zh: ["胰高血糖素", "和胰岛素反着干的激素：血糖低了，它让肝脏把存着的糖放回血里。"],
    en: ["glucagon", "Insulin's opposite: when blood sugar is low, it makes the liver release stored sugar into the blood."],
  },
  glycogen: {
    ep: 10,
    zh: ["糖原", "许多葡萄糖连成的大分子，是肝脏和肌肉存糖的方式。"],
    en: ["glycogen", "A large molecule of many linked glucose units, how the liver and muscles store sugar."],
  },
  // Episode 11
  antibody: {
    ep: 11,
    zh: ["抗体", "一种 Y 字形的蛋白质。两只手臂的尖端能抓住某种特定形状的分子；被抓住的东西，就被标记成要清除的目标。"],
    en: ["antibody|antibodies", "A Y-shaped protein whose two arm tips grab a molecule of one particular shape, marking what they hold for removal."],
  },
  antigen: {
    ep: 11,
    zh: ["抗原", "抗体能抓住的东西。可以是病毒、细菌表面的一块蛋白质，也可以是一个小分子。"],
    en: ["antigen|antigens", "Anything an antibody can grab: a piece of protein on a virus or a bacterium, or a small molecule."],
  },
  bCell: {
    ep: 11,
    zh: ["B 细胞", "一种白细胞。每个 B 细胞表面挂着一种它独有的抗体；被选中以后会大量复制自己，有的变成往血里放抗体的“工厂”。"],
    en: ["B cell|B cells", "A white blood cell displaying an antibody of its own. Once selected, it multiplies, and some of its offspring become factories pouring antibodies into the blood."],
  },
  tCell: {
    ep: 11,
    zh: ["T 细胞", "另一种白细胞，在胸腺里长大、受训。有的专门杀死被感染的细胞，有的负责给 B 细胞“批准”。"],
    en: ["T cell|T cells", "Another white blood cell, raised and trained in the thymus. Some kill infected cells; others give B cells the go-ahead."],
  },
  lymphNode: {
    ep: 11,
    zh: ["淋巴结", "散在全身的豆子大小的小器官，比如脖子两侧摸得到的那些。免疫细胞在这里碰头。"],
    en: ["lymph node|lymph nodes", "Bean-sized organs scattered through the body, like the ones you can feel in your neck. Immune cells meet there."],
  },
  germinalCentre: {
    ep: 11,
    zh: ["生发中心", "淋巴结里的小“进化车间”：B 细胞在这里快速突变、比赛结合得紧不紧，留下最好的。"],
    en: ["germinal centre|germinal centres", "A small evolution workshop in a lymph node, where B cells mutate fast and compete on how tightly they bind."],
  },
  boneMarrow: {
    ep: 11,
    zh: ["骨髓", "骨头中间的软组织，血细胞（包括各种白细胞）都在这里生出来。"],
    en: ["bone marrow", "The soft tissue inside bones, where blood cells, white ones included, are made."],
  },
  thymus: {
    ep: 11,
    zh: ["胸腺", "胸骨后面的一个小器官，T 细胞在这里长大、受训。青春期以后慢慢萎缩。"],
    en: ["thymus", "A small organ behind the breastbone where T cells grow up and are trained. It shrinks after puberty."],
  },
  thyroid: {
    ep: 11,
    zh: ["甲状腺", "脖子前面的一个蝴蝶形器官，放出的甲状腺激素调节全身烧能量的快慢。"],
    en: ["thyroid", "A butterfly-shaped organ at the front of the neck whose hormones set how fast the whole body burns energy."],
  },
  ion: {
    ep: 11,
    zh: ["钠离子|钾离子|离子", "带电的原子，比如钠离子（Na⁺）和钾离子（K⁺）。"],
    en: ["ion|ions", "A charged atom, such as sodium (Na⁺) or potassium (K⁺)."],
  },
  neuron: {
    ep: 11,
    zh: ["神经元|神经细胞", "神经细胞。一头收信号，再顺着一根长长的纤维（轴突）把信号送出去。"],
    en: ["neuron|neurons|nerve cell|nerve cells", "A nerve cell. It receives signals at one end and sends a signal down a long fibre, the axon."],
  },
  synapse: {
    ep: 11,
    zh: ["突触", "两个神经元相接的地方。前一个在这里放出化学信号，后一个接收；连接有强有弱。"],
    en: ["synapse|synapses", "Where two neurons meet. One releases a chemical signal there, the other receives it; the connection can be strong or weak."],
  },
  myelin: {
    ep: 11,
    zh: ["髓鞘", "别的细胞把自己的膜一圈圈缠在神经纤维外面形成的绝缘层，每隔一段留一个小缺口。"],
    en: ["myelin", "Insulation made by other cells wrapping their membrane round and round a nerve fibre, with a small gap every so often."],
  },
  hippocampus: {
    ep: 11,
    zh: ["海马", "大脑深处一对弯弯的结构，形状像海马，对记住新的经历很要紧。"],
    en: ["hippocampus", "A curved structure deep in the brain, shaped like a seahorse, important for remembering new experiences."],
  },
  cortex: {
    ep: 11,
    zh: ["大脑皮层|皮层", "大脑表面那层几毫米厚、布满褶皱的组织，大部分神经元在这里。"],
    en: ["cerebral cortex|cortex", "The folded layer a few millimetres thick on the brain's surface."],
  },
  // Episode 12
  germline: {
    ep: 12,
    zh: ["生殖细胞", "卵子、精子，以及将来会变成它们的那一支细胞。只有它们会传给下一代。"],
    en: ["germline|germ line|germ cell|germ cells", "Eggs, sperm and the line of cells that will become them, the only cells passed to the next generation."],
  },
  somaticCell: {
    ep: 12,
    zh: ["体细胞", "身体里除了生殖细胞以外的细胞。它们身上的 DNA 变化不会传给孩子。"],
    en: ["somatic cell|somatic cells", "Any cell of the body other than the germline. Changes in its DNA are not passed to children."],
  },
  p53: {
    ep: 12,
    zh: ["p53", "一个“守门”基因造出的蛋白质。DNA 坏了，它让细胞停下来修；修不好，就启动自杀程序。"],
    en: ["p53", "A guardian protein. When DNA is damaged it halts the cell for repairs, and if repair fails, triggers self-destruction."],
  },
  telomere: {
    ep: 12,
    zh: ["端粒", "染色体两头的保护帽，每抄一次 DNA 就可能变短一点。"],
    en: ["telomere|telomeres", "The protective caps at the ends of chromosomes, which can shorten each time the DNA is copied."],
  },
  retrovirus: {
    ep: 12,
    zh: ["逆转录病毒", "一类把自己的 RNA 反着抄成 DNA、再剪进宿主染色体里的病毒，比如艾滋病毒。"],
    en: ["retrovirus|retroviruses", "A virus that copies its RNA back into DNA and splices it into the host's chromosomes, such as HIV."],
  },
  placenta: {
    ep: 12,
    zh: ["胎盘", "怀孕时长在子宫里的器官，一边贴着妈妈的血，一边通过脐带连着胎儿，在两者之间交换氧气、养料和废物。"],
    en: ["placenta|placentas", "The organ that grows in the womb during pregnancy, against the mother's blood on one side and joined to the foetus by the umbilical cord on the other."],
  },
  // Episode 13
  spike: {
    ep: 13,
    zh: ["刺突蛋白", "新冠病毒表面那些像皇冠尖角一样的蛋白质，病毒靠它钻进细胞。"],
    en: ["spike protein|spike proteins", "The crown-like protein spikes on the coronavirus's surface, which it uses to get into cells."],
  },
  crispr: {
    ep: 13,
    zh: ["CRISPR", "细菌对付病毒的一套免疫记忆：把病毒 DNA 的片段存进自己的基因组，以后照着它去找、去剪。"],
    en: ["CRISPR", "Bacteria's immune memory against viruses: they store snippets of viral DNA in their genome and use them to find and cut the virus later."],
  },
  cas9: {
    ep: 13,
    zh: ["Cas9", "细菌用来剪断病毒 DNA 的一种蛋白质。它带着一小段向导 RNA，照着向导去找、去剪。"],
    en: ["Cas9", "A bacterial protein that cuts viral DNA. It carries a short guide RNA and cuts wherever the guide matches."],
  },
  guideRna: {
    ep: 13,
    zh: ["向导 RNA", "一小段带着“地址”的 RNA，能和 DNA 上相应的字母配对，把剪刀或改写工具领过去。"],
    en: ["guide RNA|guide RNAs", "A short RNA carrying an address: it pairs with matching letters in DNA and leads a cutting or editing tool there."],
  },
};
