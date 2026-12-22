import { lang } from "../../i18n";
import { reducedMotion } from "../../sims/lib";
import { setDemo } from "./demos";
import { bilingual, type Lesson } from "./lesson";
import { batteryDrawing } from "./battery-art";
import rows from "./battery.json";
import zh from "./battery-timing.json";
import en from "./battery-en-timing.json";
import turns from "./battery-turns.json";

// Use the simulation clock while the lecturer changes a setting, then
// leave enough time to read the result. Each flash or step spans 100 ticks.
const demonstrate: Lesson["demonstrate"] = (el, id, _, p) => {
  const english = lang() === "en";
  const show = (part: number, t: number, gesture = "") => setDemo(el, part, Math.round(t), gesture);
  const run = (a: number, b: number, start = 0, end = 1) => {
    const fraction = Math.max(0, Math.min(1, (p - start) / (end - start)));
    return a + (b - a) * (reducedMotion() ? Math.round(fraction * 4) / 4 : fraction);
  };
  const advance = (a: number, start: number, end: number) =>
    show(0, run(a, a + 100, start, end), p >= start - .06 && p < start + .08 ? "advance" : "");
  switch (id) {
    case "carbon":
      if (p < .74) return show(0, run(0, 54, english ? .4 : .45, .74));
      return show(0, run(54, 100, .74, .99));
    case "weigh": case "weightry": return show(0, 100);
    case "oxygenmass": return show(p < .06 ? 0 : 1, 100, p < .23 ? "switch" : "");
    case "net": return show(p < (english ? .57 : .53) ? 1 : 0, 100, p > .5 && p < .7 ? "switch" : "");
    case "cell": return show(0, 0);
    case "fold": return show(p < .05 ? 0 : 1, 0, p < .28 ? "switch" : "");
    case "equipment": return show(1, 0);

    case "pickup": return show(0, 0);
    case "bind": return advance(0, .07, .47);
    case "gates":
      // Hold both doors shut briefly before opening the outer one.
      return show(0, p < .47 ? run(100, 129, .34, .46) : run(129, 200, english ? .56 : .5, english ? .76 : .67),
        p > .21 && p < .38 ? "advance" : "");
    case "handoff": return advance(200, .05, .5);
    case "shaft": return show(0, 0);
    case "take": return advance(0, english ? .24 : .29, .6);
    case "clamp": return advance(100, .04, .31);
    case "pry": return advance(200, .04, .26);

    // One continuous pair of traces. Keep the first few ticks after a
    // blocked chain in view so oxygen hits zero while the rotor still runs.
    case "baseline": return show(0, run(0, 125));
    case "traces": return show(0, run(125, 300));
    case "bypass": return show(0, run(300, 500, .055), p < .25 ? "select" : "");
    case "uncoupled": return show(0, run(500, 660));
    case "close": return show(0, run(660, 970, .055, .73), p < .25 ? "select" : "");
    case "block": return show(0, p < .65 ? run(970, 1090, .15, .65) : run(1090, 2000, .65, .93),
      p > .09 && p < .34 ? "select" : "");
    case "poison": return show(0, 2000);
    case "lock": {
      if (p < .1) return show(0, 2000, "challenge");
      const lock = english ? .4 : .46;
      return show(1, p < lock ? run(0, 120, .1, lock) : run(120, 420, lock, .89),
        p > lock - .05 && p < lock + .18 ? "lock" : "");
    }
    case "challenge": return show(1, p < .21 ? run(420, 490, english ? .04 : .08, english ? .165 : .21) : run(490, 720, .21, .54),
      p < .36 ? "scale" : "");
    case "match": {
      const stop = english ? .62 : .58;
      if (p < .11) return show(1, run(720, 800, 0, .11), "scale");
      return show(1, p < stop ? run(800, 1120, .11, .235) : run(1120, 1400, stop, .9),
        p > stop - .04 && p < stop + .16 ? "pump" : "");
    }
    case "heater": return show(2, p < .63 ? run(0, 300, 0, .63) : run(300, 550, .63, .97),
      p > .59 && p < .8 ? "select" : "");

    case "isotope":
      if (p < (english ? .55 : .57)) return show(2, 0);
      return show(0, run(0, 100, english ? .65 : .69, .86), p < .78 ? "switch" : "");
    case "labeltry": return show(0, 100);
    case "contrast": {
      const swap = english ? .5 : .47;
      if (p < .05) return show(0, 100);
      return p < swap ? show(1, run(0, 100, .05, .26), p < .22 ? "switch" : "")
        : show(0, run(0, 100, swap, swap + .14), p < swap + .15 ? "switch" : "");
    }
    case "two": return show(0, 0);
    case "firstlight": {
      // Separate the launch from the replacement. Leave the vacancy
      // visible while the lecturer directs attention to the lower left.
      const replace = english ? .36 : .46;
      return show(0, p < replace ? run(0, 50, .05, .27) : run(50, 100, replace, english ? .68 : .72),
        p < .13 ? "advance" : "");
    }
    case "downhill": return advance(100, .07, .64);
    case "secondlight": return show(0, p < .59 ? run(200, 245, .11, .42) : run(245, 300, .59, .9),
      p > .05 && p < .17 ? "advance" : "");
    case "compare": return advance(300, .04, .14);
    case "onebeam":
      if (p < (english ? .21 : .31)) return show(0, 400);
      return show(1, run(1, 200, english ? .45 : .55, .79), "select");
    case "otherbeam":
      if (p < .04) return show(1, 200);
      if (p < .67) return show(1, run(201, 600, .04, english ? .53 : .47), "select");
      return show(1, run(601, 1000, .67, 1), "select");
    case "zoom":
      if (p < .15) return show(1, 1000, "zoom");
      return show(2, run(0, 100, english ? .52 : .48, .84), p > .43 && p < .57 ? "advance" : "");
    case "flashtry": return show(2, 100);
    case "four":
      if (p < .35) return show(2, p < .1 ? run(100, 200, .01, .09) : run(200, 300, .11, .21), p < .2 ? "advance" : "");
      return show(2, run(300, 400, .43, .55), p > .36 && p < .44 ? "advance" : "");
    case "crowd":
      if (p < .085) return show(2, 400, "group");
      return show(3, run(0, 1600, english ? .31 : .25, english ? .6 : .54), p > .24 && p < .55 ? "advance" : "");
    case "dark":
      if (p < .06) return show(3, 1600, "dark");
      return show(4, run(0, 1600, english ? .51 : .48, .92), p < .21 ? "dark" : p > .46 && p < .77 ? "advance" : "");
    case "miss":
      if (p < .05) return show(4, 1600, "misses");
      return show(5, run(0, 1600, .1, .49), p < .2 ? "misses" : p < .42 ? "advance" : "");
  }
};

const episode = bilingual("battery", rows, zh, en, {
  opening: [[[36, 45], "几个月后，轻了十公斤", "Ten kilos lighter", "lighter"]],
  carbon: [[0, "大部分随呼气离开", "Most of it leaves in your breath"], [22, "跟住橙色的碳原子", "Follow the orange carbon atom"]],
  weigh: [[33, "随二氧化碳离开，约 8.4 公斤", "About 8.4 kg leave in CO₂"], [[48, 55], "另有约 1.6 公斤进了水", "About 1.6 kg go into water"]],
  oxygenmass: [[43, "10 + 29 ≈ 39 公斤", "10 + 29 ≈ 39 kg"], [[91, 94], "28 + 11 ≈ 39 公斤", "28 + 11 ≈ 39 kg"]],
  net: [[[50, 55], "切回只称脂肪，仍是十公斤", "Back to fat alone, still ten kilos"]],
  stairs: [[30, "肌肉每迈一步都要用 ATP", "Each step costs ATP", "step"], [[45, 42], "涡轮靠什么转？", "What drives the turbine?", "savings", "gradient"]],
  tag: [[[63, 50], "给一颗氧原子标上星号", "Put a star on one oxygen atom", "star"]],
  water: [[0, "第一站是水", "The first stop is water", "product"], [[23, 21], "从一个氧分子开始", "Start with one O₂", "star"],
    [[56, 52], "先接过四个电子", "Accept four electrons", "water"], [[75, 70], "再加四个质子", "Add four protons", "protons"],
    [[89, 85], "合起来，两个水分子", "Two molecules of water", "product"]],
  later: [[23, "水与二氧化碳相遇", "When water meets carbon dioxide", "meet"], [51, "星号可能交换位置", "The label can change places", "exchange"]],
  peanut: [[13, "火焰里", "In a flame", "flame"], [[27, 30], "嚼碎咽下去", "Chew and swallow", "chew"], [77, "在身体里，约 37 °C", "In your body, about 37 °C", "warm"]],
  bond: [[[56, 61], "碳和氢共享电子", "Carbon and hydrogen share electrons", "shared"]],
  ridge: [[51, "先得越过一道矮坡", "First, get over the barrier", "ridge"]],
  fire: [[[19, 20], "能量很快变成热", "Energy escapes as heat", "fall"]],
  staircase: [[47, "高度代表电子的能量", "Height represents electron energy", "levels"]],
  equipment: [[[75, 70], "电子传递的楼梯，呼吸链", "An electron staircase, the respiratory chain"]],
  carrier: [[[18, 25], "碳进了二氧化碳", "Carbon goes into CO₂", "separate"], [[62, 64], "电子先交给搬运工 NADH", "NADH carries the electrons", "carriername"]],
  bind: [[31, "泵从内侧接住质子", "The pump takes in a proton"], [53, "蓝色是电子，橙色是质子", "Blue for electrons, orange for protons"]],
  gates: [[43, "先关内侧，再开外侧", "Close inside before opening outside"]],
  traffic: [[12, "电子交不出去", "Nowhere to pass the electron", "jam"]],
  mitchell: [[0, "1961 · 彼得·米切尔", "1961 · Peter Mitchell", "missing"], [[39, 35], "能量能不能留在膜上？", "Could the membrane store energy?", "mitchell"]],
  spinach: [[[66, 47], "光推动电子传递", "Light drives electron transfer", "light"], [[88, 83], "质子越多，水越酸", "More protons mean more acidity", "light"]],
  burst: [[0, "黑暗里冒出一阵 ATP", "A burst of ATP in the dark", "burst"], [78, "落差用完，产出停下", "The gradient runs down, output stops", "spent"]],
  receipt: [[[81, 79], "米切尔获诺贝尔化学奖", "Mitchell wins the Nobel Prize in Chemistry", "prize"]],
  savings: [[0, "两股推力合在一起", "Both forces work together", "savings"], [23, "三座泵一起往外送质子", "Three pumps move protons out", "three", "chain"], [84, "涡轮照自己的节奏来取", "The turbine draws on the reserve", "savings"]],
  take: [[45, "接住 ADP 和磷酸", "Take in ADP and phosphate"]],
  clamp: [[[28, 35], "ATP 做好了", "ATP has formed"], [[71, 72], "口袋还紧紧抓着 ATP", "The pocket still holds ATP tightly"]],
  pry: [[75, "一圈，三个口袋各放出一颗 ATP", "One turn releases three ATP"]],
  muscle: [[51, "ATP 让马达松手", "ATP releases the grip", "free"], [[79, 80], "准备再抓一次", "Ready to grip again", "ready"]],
  pull: [[0, "在前方抓住细丝", "Get a fresh grip", "grip"], [22, "拉动细丝", "Pull the filament", "pull"], [57, "迈上一级楼梯", "Climb one stair", "step", "stairs"]],
  baseline: [[0, "耗氧加快了，为什么？", "Oxygen use speeds up. Why?"], [20, "先看旁路关着的时候", "Start with a closed bypass"]],
  traces: [[33, "各自的起点都是 100%", "Each rate starts at 100%"]],
  uncoupled: [[[89, 91], "解偶联", "Uncoupling"]],
  block: [[[30, 35], "耗氧已经停了，涡轮仍在转", "Oxygen use stops. The turbine keeps turning."], [91, "现在 ATP 产出也停了", "Now ATP output stops too"]],
  lock: [[[43, 37], "锁住涡轮，看耗氧怎么变", "Lock the turbine and watch oxygen use"]],
  challenge: [[[38, 35], "试试把耗氧调回虚线", "Try to bring oxygen use back to the dashed line"]],
  match: [[20, "耗氧 100%，ATP 产量呢？", "Oxygen use is 100%. And ATP?"], [47, "涡轮锁着，ATP 产量仍是零", "Locked turbine, zero ATP"], [[55, 60], "再把泵停掉", "Now stop the pump"]],
  heater: [[0, "打开质子旁路", "Open the proton bypass"], [23, "换回能转的涡轮", "Back to a working turbine"], [60, "看右上方的旁路散热", "Watch the heat at the top right"]],
  signal: [[61, "细胞表面的受体", "A receptor at the cell surface", "receptor"], [79, "释放脂肪酸", "Release fatty acids", "fatty"]],
  heat: [[[31, 42], "内膜上的质子通道", "A proton channel in the inner membrane", "channel"]],
  control: [[0, "暖和了就能关掉", "Switch it off when warm", "shut", "heater"], [[30, 37], "工人却关不掉这条旁路", "The workers couldn’t close this bypass", "control"]],
  ancient: [[0, "从一口气到身体保暖", "From one breath to keeping warm", "channel", "heater"], [[29, 21], "回到几乎没有氧的时代", "Back to a world with little oxygen", "ancient"]],
  isotope: [[0, "两颗氧原子都来自水", "Both oxygen atoms came from water"], [17, "用稍重的同位素做记号", "Use a heavier isotope as a label"]],
  contrast: [[[47, 50], "再换回水", "Switch back to water"]],
  pay: [[0, "电子在低处", "The electron starts low", "low"], [[45, 41], "把电子送回高处", "Lift it back up", "lift"], [[85, 90], "阳光提供能量", "Sunlight supplies energy", "pay"]],
  sugar: [[[52, 49], "把电子补回去，才能造糖", "Building sugar takes electrons", "sugar"]],
  firstlight: [[[46, 48], "拆水机器补上一颗电子", "An electron from the water splitter"]],
  secondlight: [[[73, 76], "从中间下来的电子补位", "The electron from the middle takes its place"]],
  onebeam: [[[29, 19], "只照第一处，看中间四个位置", "First site only. Watch the four spaces."], [78, "四个位置全满了", "All four spaces are full"]],
  otherbeam: [[[46, 51], "中间已经空了", "No electrons left in the middle"], [[65, 67], "两处都照，接力继续", "Light both sites to keep the relay going"]],
  four: [[20, "第三闪，还没放氧", "Third flash, still no oxygen"], [54, "第四闪，放出一分子氧", "Fourth flash, one O₂"]],
  crowd: [[[55, 61], "第 4、8、12、16 闪", "Flashes 4, 8, 12 and 16"]],
  dark: [[[60, 62], "第一座峰提前到第三闪", "The first peak moves to flash three"]],
  burial: [[0, "呼吸又用掉了氧", "Respiration uses up oxygen", "iron"], [41, "埋进泥里的那一份", "The share buried in mud", "burial"]],
  sky: [[[19, 25], "氧气开始在大气中积累", "Oxygen starts to build up in the air", "sky"]],
  gain: [[[42, 39], "硝酸盐也能接走电子", "Nitrate can also accept electrons", "nitrate", "hill"], [[73, 75], "氧对电子的拉力很强", "A strong pull on electrons", "gain"]],
  relay: [[0, "再站回秤上", "Back on the scale", "lighter", "scale"], [10, "抬起一只脚", "Lift one foot", "stairs"],
    [20, "食物送来电子，氧接走电子", "From food to oxygen", "three", "chain"], [[60, 65], "质子回流，涡轮转动", "Protons return through the turbine", "savings", "gradient"],
    [[85, 90], "肌肉用上了 ATP", "ATP powers a step", "step"]],
  ending: [[0, "一口气的终点", "At the end of a breath", "three", "chain"], [28, "再看一眼涡轮", "Look back at the turbine", "blueprint"],
    [[61, 55], "造零件的说明藏在哪里？", "Where are the instructions?", "letters"]],
}, batteryDrawing, demonstrate, turns);

// A title that works after the reveal may spoil a bet from the scrubber.
episode.topics.burst = ["关灯之后", "After the lights go out"];
episode.topics.receipt = ["菠菜实验的意义", "What the spinach experiment showed"];
episode.topics.uncoupled = ["比较两条曲线", "Compare the two curves"];
episode.topics.heat = ["从信号到体温", "From a signal to body temperature"];
episode.topics.sugar = ["叶子怎样造糖？", "How does a leaf make sugar?"];
episode.topics.pay = ["电子上坡的代价", "The cost of lifting an electron"];
episode.topics.zoom = ["放大看第一处", "A close look at the first site"];
export default episode;
