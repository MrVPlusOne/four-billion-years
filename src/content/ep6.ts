import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, t } = markup("zh");

export const ep6: Episode = {
  number: 6, title: "细胞怎么计算", subtitle: "同一份基因组，不同的开关", minutes: 45,
  opening: {
    title: "一颗肠细胞核，会不会游泳",
    html: `
<p>上集留了一整架造蛋白质的书。肠子和神经用的页码相差那么多，会不会是肠细胞小时候就把别的页撕了？这两个猜法平时很难区分。缺了那几页的细胞，不会长出一条尾巴；有书却不翻的细胞，看起来也一样不会。</p>
<p>1962 年，约翰·格登报告了一个让两种猜法分出胜负的实验。蝌蚪已经会吃东西了，肠壁上有一层专门吸收养分的细胞，朝向肠腔的那一面有一排细密的刷毛。格登取这样的细胞的${t("细胞核", "细胞里用膜包起来、保存绝大部分 DNA 的部分。")}，让它顶替一枚蛙卵原有的细胞核。现在卵里是卵的材料，核里是肠细胞的那套书。</p>
${bet("gut-nucleus", "726 枚第一次接受肠细胞核的蛙卵里，有几枚长出了能正常进食的蝌蚪？", [
  { label: "零，肠子已经定型了", reply: "捐出细胞核的细胞确实在肠壁上工作了。可书架上还有别的书。" },
  { label: "10 枚", reply: "押中了。少得很，却足够把“其他页都撕掉了”这个猜法推翻。" },
  { label: "接近全部，毕竟 DNA 是一样的", reply: "你猜对了说明书还在，却高估了蛙卵接手它的本事。" },
], `<p>10 枚。少数蝌蚪长出了能游泳的尾巴、会工作的肌肉和神经，还有一套新的肠子。那些核原来已经住在专门吸收养分的细胞里了。哪怕只成功一枚，也说明这样的细胞核里还留着长出其他组织的遗传信息。</p>`)}
<p>绝大多数没有成功。“还留着”跟“随时能用”之间，差了很远。后来出生的小羊多莉也把这个区别带到了哺乳动物身上：提供细胞核的是成年母羊的乳腺细胞培养物。现在问题倒过来了：既然平时就揣着全套说明，细胞靠什么只读眼前需要的几页？先找一桩比造蝌蚪小得多的选择：一顿饭里有两样糖，先吃哪样？</p>`,
  },
  acts: [
  ],
  ending: {
    title: "电池搬到了屋里",
    html: `
<p>想想那 10 只蝌蚪。能剪 RNA、能运氧的蛋白质，自己也是别的蛋白质把守下才造出来的。蛙卵的细胞质有机会重新安排这群守门人，于是一颗肠细胞的核，后代又读出了肌肉、眼睛和尾巴所需的那许多页。</p>
<p>细菌也能看糖下饭，一小团分子就能记住刚才的信号。可把那只蝌蚪的一个细胞和细菌摆在一起，差别很显眼：许多动物细胞的体积可以是细菌的几千倍，DNA 另有一间带膜的小屋。更怪的是，细胞里面还装着许多微小的发电站，第三集的质子涡轮就在里面转。在自己的细胞核之外，那些小发电站竟还有自己的 DNA。</p>
<p>这样又大又复杂的细胞，是从哪里来的？下一集：<strong>大合并</strong>。</p>`,
  },
  keep: "细胞能用分子的碰撞读信号、用互相调节的开关留下记忆，同一套基因就有了许多种活法。",
  caveats: [
    { kind: "mainstream", text: "格登 1962 年论文用的是已经进食的蝌蚪的分化肠细胞；10/726 是第一次移核后形成正常进食蝌蚪的数字。多莉在 1996 年出生，结果在 1997 年发表。多数体细胞的核基因组大致相同，免疫细胞的基因重排、体细胞突变、成熟红细胞失去细胞核等是例外。" },
    { kind: "simplified", text: "乳糖图将浓度分成有、无两档，关闭态的微量本底转录不画出。天然直接诱导物是异乳糖；葡萄糖还会影响乳糖的摄入，图中只画了调节转录的两只开关。" },
    { kind: "simplified", text: "双稳态开关和沃丁顿地形都是小模型。真实细胞命运由调控网络、染色质和周围的信号共同维持；重编程会改变这些条件，不是把发育的每一步严格倒放。" },
    { kind: "mainstream", text: "多能干细胞能产生三胚层的多类细胞；能形成完整个体及胚外组织说的是另一种潜能。2006 年第一代诱导细胞只在多方面接近胚胎干细胞。" },
    { kind: "simplified", text: "双色模型的每个点是一份示意分子。图中产能差别固定，真实细胞的共有因素随时间变化；显微镜测的是荧光强度。" },
  ],
  sources: [
    "Gurdon JB. The developmental capacity of nuclei taken from intestinal epithelium cells of feeding tadpoles. J Embryol Exp Morphol 10, 622–640 (1962).（移核、刷状缘与第一次移核的结果）",
    "Wilmut I et al. Viable offspring derived from fetal and adult mammalian cells. Nature 385, 810–813 (1997).（多莉与成年乳腺细胞核）",
    "Jacob F, Monod J. Genetic regulatory mechanisms in the synthesis of proteins. J Mol Biol 3, 318–356 (1961). Alberts B et al. Molecular Biology of the Cell, 7th ed., ch. 7 (2022).（乳糖操纵子、正负调节与细胞分化）",
    "Gardner TS, Cantor CR, Collins JJ. Construction of a genetic toggle switch in Escherichia coli. Nature 403, 339–342 (2000).（双稳态与短暂信号留下的记忆）",
    "Waddington CH. The Strategy of the Genes (1957).（发育地形的比喻）",
    "Takahashi K, Yamanaka S. Induction of pluripotent stem cells from mouse embryonic and adult fibroblast cultures by defined factors. Cell 126, 663–676 (2006).（四种调控因子、能力与局限）",
    "Elowitz MB, Levine AJ, Siggia ED, Swain PS. Stochastic gene expression in a single cell. Science 297, 1183–1186 (2002).（双色读数区分两种噪声）",
  ],
};
