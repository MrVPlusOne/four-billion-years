import { easeInOut, reducedMotion } from "../../sims/lib";
import { setDemo } from "./demos";
import { bilingual, type Lesson } from "./lesson";
import { soupDrawing } from "./soup-art";
import rows from "./soup.json";
import zh from "./soup-timing.json";
import en from "./soup-en-timing.json";

// Each coordinate belongs to the model: seconds at 30 Hz for a moving
// particle, hundredths of a millimetre for tissue, hundredths of a teaching
// step for the two worked examples. Seeking and playing use the same path.
const demonstrate: Lesson["demonstrate"] = (el, id, _, p) => {
  const show = (part: number, t: number, gesture = "") => setDemo(el, part, Math.round(t), gesture);
  const run = (a: number, b: number) => a + p * (b - a);
  const ramp = (lo: number, hi: number, a: number, b: number) => {
    const f = easeInOut((p - lo) / (hi - lo));
    return a + (b - a) * (reducedMotion() ? Math.round(f * 4) / 4 : f);
  };
  switch (id) {
    case "speck": return show(0, run(0, 330));
    case "water": return show(0, run(330, 670), p < .28 ? "switch" : "");
    case "balance": return show(0, run(670, 995));
    case "einstein": return show(0, run(110, 325));

    case "race": return show(0, ramp(.36, 1, 0, 60));
    case "circle": return show(0, run(60, 1200));
    case "ruler": return show(0, ramp(.45, .76, 40, 66), "scale");
    case "millimeter": return show(0, p < .45 ? ramp(.02, .18, 66, 100) : ramp(.46, .8, 100, 160), "scale");
    case "protein": return show(p < .23 ? 0 : 1, ramp(.63, .82, 160, 66), p < .6 ? "switch" : "scale");

    case "track": return show(0, run(0, 340));
    case "fuel": return show(0, run(340, 675));
    case "scarce": return show(0, run(675, 1090), p < .32 ? "switch" : "");
    case "restore": return show(0, run(1090, 1440), p < .32 ? "switch" : "");

    case "sand": return show(1, ramp(.47, .94, 0, 1960));
    case "breath": return p < .1 ? show(1, 1960, "next") : show(2, ramp(.1, .43, 0, 370));
    case "radius": return show(3, p < .31 ? ramp(.02, .19, 42, 11) : ramp(.32, .53, 11, 32), "scale");
    case "consume": return show(p < .15 ? 3 : 4, 32, p < .35 ? "rate" : "");
    case "sheet": return p < .15 ? show(3, 32, "next") : show(5, 14);
    case "thick": return show(5, ramp(.38, .72, 14, 32), "scale");
    case "vessel": return p < .13 ? show(5, 32, "next") : show(6, 0);
    case "routes":
      if (p < .08) return show(6, 0, "rim");
      if (p < .49) return show(7, ramp(.08, .31, 0, 1800), "rim");
      return show(8, ramp(.49, .79, 0, 1800), "middle");

    case "drops": return show(0, run(0, 1950));
    case "chains": return p < .09 ? show(0, 1950, "switch") : show(1, run(0, 1360), p < .28 ? "switch" : "");
    case "layers": return p < .12 ? show(1, 1360, "vesicle") : show(2, ramp(.12, .7, 0, 95));
    case "heal": return show(2, p < .35 ? ramp(0, .35, 95, 130) : 130 + (p - .35) * 310 / .65);
    case "hot": return show(2, p < .3 ? ramp(.04, .3, 440, 520) : ramp(.3, 1, 520, 1480), "scale");
    case "cold":
      if (p < .18) return show(2, 1480 + ramp(.01, .18, 0, 38), "scale");
      return show(3, ramp(.18, 1, 0, 330), p < .36 ? "scatter" : "scale");

    case "open": return show(0, ramp(.36, .98, 0, 100));
    case "pair": return show(0, 200);
    case "births": return show(0, p < .38 ? ramp(.1, .3, 200, 300) : ramp(.38, .73, 300, 600));
    case "shares": return show(0, ramp(0, .18, 600, 800));
    case "weight": return show(0, ramp(.03, .22, 800, 900), p < .2 ? "next" : "");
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
    case "outside": return show(p < .1 ? 2 : p < .56 ? 3 : 4, 120, "switch");
  }
};

const episode = bilingual("soup", rows, zh, en, {
  opening: [[47, "如果把汤分成小屋", "What if the soup had rooms?", "rooms"]],
  speck: [[45, "它下一步往哪边拐？", "Which way will it turn?"]],
  count: [[41, "看蛋白质表面", "Watch the protein’s surface", "arrival"]],
  brown: [[47, "干标本里的颗粒也动", "Even dried specimens jitter", "specimen"]],
  perrin: [[45, "从颗粒推算分子的大小", "From specks to molecules", "size"]],
  delivery: [[47, "从脊髓到脚趾，约一米", "About a meter to a toe", "toe"]],
  race: [[39, "四百个分子，和一个直走的橙点", "Four hundred walkers and one straight path"]],
  cancel: [[45, "时间 × 4", "Four times the time", "four"], [74, "典型距离只到两倍", "Twice as far on a random walk", "twice"]],
  square: [[37, "走十倍远，需要多久？", "What about ten times as far?", "ten"], [64, "时间要乘一百", "A hundred times as long", "hundred"]],
  spread: [[45, "哪边出发的分子多？", "Which side has more starting points?", "cross"]],
  protein: [[52, "把尺子拉回一个细胞的宽度", "Back to the width of a cell"]],
  sand: [[43, "先让细胞停止耗氧", "First, switch off oxygen use"]],
  breath: [[41, "灰格 · 氧气不到表面的 10%", "Gray · below 10% of the surface level"]],
  tumor: [[40, "直径约半毫米", "About half a millimeter across", "core"]],
  routes: [[10, "沿着外缘画", "Hug the edge"], [48, "拐进中间", "Cut through the middle"]],
  surface: [[23, "让油聚在一起", "Gather the oil into one drop", "join"], [81, "疏水效应", "The hydrophobic effect", "join"]],
  layers: [[47, "泡里泡外都是水", "Water inside and out"], [79, "两排尾巴面对面", "Two rows of tails face each other"]],
  edge: [[34, "看薄片的边缘", "Find the exposed edge", "rim"], [72, "合拢之后，边缘消失", "Closed up, with no exposed edge", "round"]],
  meteor: [[52, "从陨石到小泡", "From rock to bubbles", "extract"]],
  stretch: [[56, "多出来的皮怎么办？", "Where does the extra skin go?", "tube"]],
  divide: [[26, "每一段都自己封口", "Each fragment seals itself", "closed"]],
  pair: [[59, "起点 · 14 个里面有 7 个帮手", "At the start · 7 helpers out of 14"]],
  shares: [[45, "两个泡里，比例都降了", "The fraction fell in both bubbles"]],
  weight: [[20, "合起来，11 / 20", "Together, 11 out of 20"]],
  split: [[37, "装满 14 个就分裂", "A split at 14 molecules"]],
  droplets: [[47, "挑出仍有活性的水滴", "Select the active droplets", "select"]],
  tension: [[43, "水往哪边渗？", "Which way does water move?", "taut"]],
  door: [[30, "负的一头朝向正电荷", "The negative end faces the charge", "shell"]],
  dam: [[48, "让水流过涡轮", "Let the water run through a turbine", "flow"]],
  turn: [[60, "这一圈 · 8 个质子，3 个 ATP", "One turn · 8 protons, 3 ATP"]],
  reverse: [[24, "两边一样多", "Equal on both sides"], [65, "也可能原路返回", "A proton can go straight back out"]],
  equal: [[60, "再看 64 台的平均", "Now average all 64"]],
  ending: [[46, "一天的用量 ≈ 你的体重", "A day’s turnover ≈ your body weight", "day"]],
}, soupDrawing, demonstrate);

// These headings are fine on the board after the answer, but a future
// chapter must not give away the size or shape while browsing the timeline.
episode.topics.layers = ["看看泡的壁", "A closer look at the bubble wall"];
episode.topics.edge = ["从薄片到小泡", "From a sheet to a bubble"];
episode.topics.capillary = ["氧气的最后一段路", "Oxygen’s last short trip"];
export default episode;
