import { lang } from "../../i18n";
import { easeInOut, reducedMotion } from "../../sims/lib";
import { setDemo } from "./demos";
import { bilingual, type Lesson } from "./lesson";
import { soupDrawing } from "./soup-art";
import rows from "./soup.json";
import zh from "./soup-timing.json";
import en from "./soup-en-timing.json";
import turns from "./soup-turns.json";

// Each coordinate belongs to the model: seconds at 30 Hz for a moving
// particle, hundredths of a millimetre for tissue, hundredths of a teaching
// step for the two worked examples. Seeking and playing use the same path.
const demonstrate: Lesson["demonstrate"] = (el, id, _, p) => {
  const en = lang() === "en";
  const show = (part: number, t: number, gesture = "") => setDemo(el, part, Math.round(t), gesture);
  const run = (a: number, b: number) => a + p * (b - a);
  const ramp = (lo: number, hi: number, a: number, b: number) => {
    const f = easeInOut((p - lo) / (hi - lo));
    return a + (b - a) * (reducedMotion() ? Math.round(f * 4) / 4 : f);
  };
  switch (id) {
    case "speck": return show(0, run(0, 330));
    case "specktry": return show(0, 330);
    case "water": return show(0, run(330, 670), p < .28 ? "switch" : "");
    case "balance": return show(0, run(670, 995));
    case "einstein": return show(0, run(1000, 1370), p > .41 ? "distance" : "");
    case "perrin": return show(0, run(1370, 1590), "distance");

    case "race": return show(0, ramp(.36, 1, 0, 60));
    case "circle": return show(0, run(60, 1200));
    case "ruler": return show(0, ramp(.45, .76, 40, 66), "scale");
    case "millimeter": return show(0, p < .45 ? ramp(.02, .18, 66, 100) : ramp(.46, .8, 100, 160), "scale");
    case "protein": return show(p < .23 ? 0 : 1, ramp(.63, .82, 160, 66), p < .6 ? "switch" : "scale");

    case "track": return show(0, run(0, 340));
    case "fuel": return show(0, run(340, 675));
    case "fueltry": return show(0, 675);
    case "scarce": return show(0, run(675, 1090), p < .32 ? "switch" : "");
    case "restore": return show(0, run(1090, 1440), p < .32 ? "switch" : "");

    case "sand": return show(1, ramp(en ? .65 : .46, .94, 0, 1960));
    case "breath": return p < .1 ? show(1, 1960, "next") : show(2, ramp(.1, .43, 0, 370));
    case "radius": {
      const grow = en ? .18 : .25;
      return show(3, p < grow ? ramp(en ? 0 : .04, en ? .11 : .14, 42, 11) : ramp(grow, grow + .17, 11, 32), "scale");
    }
    case "consume": return show(p < .15 ? 3 : 4, 32, p < .35 ? "rate" : "");
    case "sheet": return p < .15 ? show(3, 32, "next") : show(5, 14);
    case "thick": return show(5, ramp(en ? .21 : .34, en ? .55 : .69, 14, 32), "scale");
    case "vessel": return p < .13 ? show(5, 32, "next") : show(6, 0);
    case "routes":
      if (p < .035) return show(6, 0, "rim");
      if (p < .27) return show(7, ramp(.035, .21, 0, 1800), "rim");
      return show(8, ramp(.27, .44, 0, 1800), "middle");

    case "drops": return show(0, run(0, 1950));
    case "chains": return p < .42 ? show(0, 1950, "switch") : show(1, ramp(.42, .95, 0, 1360), p < .54 ? "switch" : "");
    case "layers": return p < .12 ? show(1, 1360, "vesicle") : show(2, ramp(.12, .7, 0, 95));
    case "heal": {
      // Poke only after the invitation to tap the rim. Hold the opening long
      // enough to locate it, then let thermal motion close it before the
      // explanation reaches the words “seal itself”.
      const [poke, crowd, close] = en ? [.2, .39, .66] : [.29, .485, .68];
      if (p < poke) return show(2, ramp(0, poke, 95, 130));
      if (p < crowd) return show(2, ramp(poke, crowd, 131, 140));
      return show(2, p < close ? ramp(crowd, close, 140, 385) : ramp(close, 1, 385, 440));
    }
    case "hot": return show(2, p < .3 ? ramp(.04, .3, 440, 520) : ramp(.3, 1, 520, 1480), "scale");
    case "cold":
      if (p < .18) return show(2, 1480 + ramp(.01, .18, 0, 38), "scale");
      return show(3, ramp(.18, 1, 0, 330), p < .36 ? "scatter" : "scale");

    case "open": return show(0, ramp(.36, .98, 0, 100));
    case "pair": return show(0, 200);
    case "births":
      if (p < (en ? .33 : .25)) return show(0, ramp(en ? .12 : .05, .24, 200, 300));
      if (p < .45) return show(0, ramp(en ? .33 : .25, .43, 300, 400));
      if (p < .63) return show(0, ramp(.45, .57, 400, 500));
      return show(0, ramp(.63, .97, 500, 800));
    case "shares": return show(0, 800);
    case "weight": return show(0, ramp(.015, .12, 800, 900), p < .12 ? "next" : "");
    case "split": return show(0, p < .6 ? ramp(.05, .46, 900, 1100) : ramp(.63, .79, 1100, 1200));
    case "replace": return show(0, p < .36 ? ramp(.04, .24, 1200, 1300) : ramp(.38, .77, 1300, 1500));
    case "trials": return p < .13 ? show(0, 1500, "next") : show(1, ramp(.22, .98, 0, 7200), "switch");
    case "local": return show(2, 7200, "switch");
    case "shared": return show(p < .12 ? 2 : 3, 7200, "switch");

    case "rotor": return show(0, 0);
    case "catch": return show(0, p < .48 ? ramp(0, .34, 0, 100) : ramp(.49, .97, 100, 300));
    case "release": return show(0, ramp(.31, .52, 300, 400));
    case "turn": return show(0, p < .47 ? ramp(.04, .47, 400, 500) : ramp(.47, .58, 500, 600));
    case "reverse": return show(0, p < .33 ? ramp(0, .16, 600, 700) : ramp(.33, .93, 700, 1200));
    case "equal":
      if (p < .06) return show(0, 1200, "experiment");
      return show(p < .63 ? 1 : 2, ramp(.08, .48, 0, 120), p > .45 && p < .7 ? "many" : "");
    case "outside": return show(p < .05 ? 2 : p < (en ? .30 : .43) ? 3 : 4, 120, "switch");
  }
};

const episode = bilingual("soup", rows, zh, en, {
  opening: [[[43, 48], "如果把汤分成小屋", "What if the soup had rooms?", "rooms"]],
  speck: [[45, "它下一步往哪边拐？", "Which way will it turn?"]],
  count: [[41, "看蛋白质表面", "Watch the protein’s surface", "arrival"]],
  brown: [[[61, 58], "干标本里的颗粒也动", "Even dried specimens jitter", "specimen", "stones"], [[88, 81], "再试一试碎石", "Try powdered rock", "dust", "stones"]],
  perrin: [[45, "从颗粒推算分子的大小", "From specks to molecules", "size", "hydration"]],
  delivery: [[[45, 47], "从脊髓到脚趾，约一米", "About a metre to a toe", "toe", "axon"]],
  race: [[39, "四百个分子，和一个直走的橙点", "Four hundred walkers and one straight path"]],
  cancel: [[45, "时间 × 4", "Four times the time", "four"], [74, "典型距离只到两倍", "Twice as far on a random walk", "twice"]],
  square: [[[35, 33], "走十倍远，需要多久？", "What about ten times as far?", "ten"], [[45, 42], "时间要乘一百", "A hundred times as long", "hundred"]],
  spread: [[45, "哪边出发的分子多？", "Which side has more starting points?", "cross"]],
  protein: [[52, "把尺子拉回一个细胞的宽度", "Back to the width of a cell"]],
  sand: [[[46, 64], "先让细胞停止耗氧", "First, switch off oxygen use", "", "@oxygen:1"]],
  breath: [[41, "灰格 · 氧气不到表面的 10%", "Grey · below 10% of the surface level"]],
  tumor: [[40, "直径约半毫米", "About half a millimetre across", "core"]],
  routes: [[0, "沿着外缘画", "Hug the edge"], [27, "拐进中间", "Cut through the middle"]],
  surface: [[23, "让油聚在一起", "Gather the oil into one drop", "join"], [81, "疏水效应", "The hydrophobic effect", "join"]],
  chains: [[0, "尾巴朝里，头朝外", "Tails in, heads out", "tails"], [[35, 39], "换成一头亲水的分子", "Switch to molecules with a water-loving head", "", "@assembly:1"],
    [61, "小团和短片，尾巴都藏在里面", "Look for hidden tails in the clusters and strips", "", "@assembly:1"]],
  layers: [[47, "泡里泡外都是水", "Water inside and out"], [79, "两排尾巴面对面", "Two rows of tails face each other"]],
  edge: [[34, "看薄片的边缘", "Find the exposed edge", "rim"], [72, "合拢之后，边缘消失", "Closed up, with no exposed edge", "round"]],
  meteor: [[52, "从陨石到小泡", "From rock to bubbles", "extract"]],
  stretch: [[56, "多出来的皮怎么办？", "Where does the extra skin go?", "tube"]],
  divide: [[26, "每一段都自己封口", "Each fragment seals itself", "closed"]],
  pair: [[59, "起点 · 14 个里面有 7 个帮手", "At the start · 7 helpers out of 14"]],
  shares: [[[68, 61], "两个泡里，比例都降了", "The fraction fell in both bubbles"]],
  weight: [[[11, 7], "合起来，11 / 20", "Together, 11 out of 20"]],
  split: [[37, "装满 14 个就分裂", "A split at 14 molecules"]],
  droplets: [[[34, 28], "挑出仍有活性的水滴", "Select the active droplets", "select"]],
  tension: [[43, "水往哪边渗？", "Which way does water move?", "taut"]],
  individual: [[79, "身体里的搭便车者", "A free rider in a body", "defect"]],
  door: [[30, "负的一头朝向正电荷", "The negative end faces the charge", "shell"]],
  dam: [[[54, 52], "像水坝一样蓄能", "Store energy like a dam", "dam", "dam"], [[72, 75], "让水流过涡轮", "Let the water run through a turbine", "flow", "dam"]],
  turn: [[60, "这一圈 · 8 个质子，3 个 ATP", "One turn · 8 protons, 3 ATP"]],
  reverse: [[24, "两边一样多", "Equal on both sides"], [65, "也可能原路返回", "A proton can go straight back out"]],
  equal: [[60, "再看 64 台的平均", "Now average all 64"]],
  ending: [[[29, 30], "一天的用量 ≈ 你的体重", "A day’s turnover ≈ your body weight", "day"]],
}, soupDrawing, demonstrate, turns);

// These headings are fine on the board after the answer, but a future
// chapter must not give away the size or shape while browsing the timeline.
episode.topics.layers = ["从侧面看分子的排列", "A closer look at the arrangement"];
episode.topics.edge = ["边缘有什么不同？", "What’s different at an edge?"];
episode.topics.heal = ["戳一下，接着会怎样？", "What happens after a poke?"];
episode.topics.stretch = ["材料增加以后", "Adding more material"];
episode.topics.capillary = ["氧气的最后一段路", "Oxygen’s last short trip"];
export default episode;
