import { lang } from "../../i18n";
import { reducedMotion } from "../../sims/lib";
import { END, PUSH, SPACING } from "../../sims/fate-valleys-model";
import { setDemo } from "./demos";
import type { Lesson } from "./lesson";
import type { Beat } from "./boards";

export const demonstrate: Lesson["demonstrate"] = (el, id, _, p) => {
  const en = lang() === "en";
  const run = (a: number, b: number, start = 0, end = 1) => {
    const f = Math.max(0, Math.min(1, (p - start) / (end - start)));
    return a + (b - a) * (reducedMotion() ? Math.round(4 * f) / 4 : f);
  };
  const show = (part: number, tick: number, action = "") => setDemo(el, part, Math.round(tick), action);
  const press = (at: number, name = "advance") => p >= at - .07 && p < at ? name : "";
  const step = (from: number, to: number, start: number, end: number) =>
    show(0, run(from, to, start, end), press(start));
  const colour = (phase: number, start: number, end: number, action?: string) =>
    p < start ? show(phase - 1, 100, press(start, action)) : show(phase, run(0, 100, start, end));

  switch (id) {
    // Both sugar selectors are already visible before the first change.
    // The gold mark arrives before the blocker lifts. Leave time for the
    // long wait at an open entrance, then show two quick starts with help.
    case "blocker": case "rate": return show(0, 0);
    case "unblock":
      if (p < (en ? .07 : .105)) return show(0, 0);
      return show(1, run(0, 31, en ? .69 : .74, .95), p < .22 ? "lactose" : "");
    case "rare": {
      const arrive = en ? .26 : .115;
      return show(1, p < arrive ? run(31, 284, 0, arrive) : run(284, 417, arrive, en ? .56 : .445));
    }
    case "helper": {
      const down = en ? .32 : .24, ready = en ? .43 : .37;
      if (p < (en ? .105 : .15)) return show(1, 417);
      return show(2, p < ready ? run(0, 31, down, ready) : run(31, 294, ready, en ? .86 : .8),
        p < down + .05 ? "glucose" : "");
    }
    case "neither":
      if (p < (en ? .21 : .155)) return show(2, 294);
      return show(3, run(0, 31, en ? .29 : .215, en ? .46 : .38), p < .36 ? "lactose" : "");
    case "menu": return show(3, 31);
    case "return": {
      const swap = en ? .47 : .455;
      if (p < .045) return show(3, 31);
      if (p < swap) return show(4, run(0, 162, .045, swap - .01), p < .17 ? "lactose" : "");
      return show(5, run(0, 165, swap, .93), p < swap + .15 ? "glucose" : "");
    }
    case "leak": {
      const off = en ? .24 : .19, slip = en ? .685 : .727;
      if (p < off) return show(5, 165);
      if (p < slip) return show(6, run(0, 31, off, off + .105), p < off + .14 ? "lactose" : "");
      return show(7, run(0, 100, slip, .96));
    }

    // One uninterrupted pair of traces, including the spontaneous reversal.
    case "dials": return show(0, run(0, 120, 0, .75));
    case "pushb": {
      const release = en ? .62 : .68;
      return show(0, p < .22 ? run(120, 186, .045, .22) : run(186, 210, .22, release), p < .16 ? "B" : "");
    }
    case "old": return show(0, run(210, 540, 0, en ? .5 : .51));
    case "feedback": case "loop": case "back": return show(0, 540);
    case "pusha": {
      const release = en ? .185 : .225;
      return show(0, p < release ? run(540, 690, 0, release) : run(690, 1020, release, en ? .53 : .58),
        p < release ? "A" : "");
    }
    case "noise": {
      const push = en ? .175 : .125, end = en ? .395 : .32;
      if (p < push) return show(0, run(1020, 1110, .035, push), p > .035 ? "switch" : "");
      return show(0, p < end ? run(1110, 1200, push, end) : run(1200, 1380, end, .81), p < push + .13 ? "B" : "");
    }
    case "flip": {
      const meet = en ? .117 : .098;
      return show(0, p < meet ? run(1380, 1500, 0, meet) : run(1500, 1800, meet, en ? .43 : .39));
    }

    case "valleys": return show(0, 0);
    case "early": {
      // Keep the arrow on the moving ring until the voice lets go.
      const arrow = en ? .12 : .185;
      if (p < arrow) return step(0, 25, en ? .075 : .055, arrow);
      return show(0, p < .485 ? run(25, 75, arrow, .485) : run(75, 110, .485, .635));
    }
    case "lower":
      if (p < .2) return show(0, 110, press(en ? .07 : .085));
      return show(0, run(110, 510, en ? .2 : .225, en ? .51 : .55));
    case "late": return step(510, 598, .07, en ? .34 : .425);
    case "ridge": {
      const roll = en ? .58 : .545;
      if (p < roll - .08) return step(598, 770, en ? .06 : .075, en ? .325 : .385);
      return step(770, END, roll, en ? .87 : .86);
    }
    case "when": return p < (en ? .11 : .095) ? show(0, END, "advance") : show(23, END);
    case "delay": {
      const release = en ? .185 : .245, arrow = en ? .415 : .402, rest = en ? .58 : .595;
      if (p < .025) return show(23, END);
      if (p < release) {
        const setting = Math.round(run(23, 35, .025, release - .045));
        return show(setting, (setting - 1) * SPACING + PUSH / 2, "scale");
      }
      return show(35, p < arrow ? run(0, 850, release, arrow) : p < rest ? run(850, 900, arrow, rest)
        : run(900, END, rest, en ? .8 : .825));
    }
    case "edge": {
      const pressAt = en ? .075 : .06, centre = en ? .395 : .285, cross = en ? .55 : .425;
      if (p < pressAt) return show(35, END, "earlier");
      return show(34, p < centre ? run(0, 850, pressAt, centre) : p < cross ? run(850, 970, centre, cross)
        : run(970, END, cross, en ? .68 : .57));
    }
    case "chance": return show(34, END);

    case "pair": return show(0, 100);
    case "ticks":
      if (p < (en ? .19 : .3)) return colour(1, en ? .055 : .07, en ? .175 : .255);
      if (p < (en ? .54 : .65)) return colour(2, en ? .26 : .37, en ? .44 : .52);
      return colour(3, en ? .61 : .72, .965);
    case "group": return colour(4, en ? .35 : .38, en ? .47 : .51);
    case "bars": return show(4, 100);
    case "sizes": return colour(5, en ? .06 : .075, en ? .37 : .42);
    case "shuffle": {
      // Identify the new partner first. Then move the dot straight down.
      const pressAt = en ? .085 : .07;
      return p < pressAt ? show(5, 100, press(pressAt)) : show(6, run(0, 100, en ? .48 : .45, en ? .72 : .7));
    }
    case "restore": return show(6, 100);
    case "equal":
      if (p < (en ? .21 : .24)) return colour(7, en ? .055 : .07, en ? .155 : .185, "pair");
      if (p < (en ? .49 : .6)) return colour(8, en ? .265 : .31, en ? .39 : .445, "sizes");
      return colour(9, en ? .56 : .67, en ? .72 : .8, "pair");
    case "average":
      if (p < .105) return colour(10, .05, .105, "pair");
      return colour(11, .175, .255, "sizes");

    // Both families can be inspected at the same instant on the final plot.
    case "sleep": return show(0, 0);
    case "wake": return step(0, 100, en ? .225 : .19, en ? .84 : .78);
    case "first": return step(100, 200, .065, en ? .38 : .345);
    case "family":
      if (p < (en ? .51 : .455)) return step(200, 300, en ? .195 : .18, en ? .49 : .446);
      return step(300, 400, en ? .565 : .515, en ? .714 : .755);
    case "again": return step(400, 500, .075, en ? .43 : .4);
    case "compare": case "insurance": return show(0, 500);
    case "inherited": {
      const back = en ? .604 : .47;
      return show(p < .06 || p >= back ? 0 : 1, 500, p >= .06 && p < .2 || p >= back && p < back + .155 ? "switch" : "");
    }
  }
};

export const beats: Record<string, Beat[]> = {
  opening: [[[15, 13], "尾巴一摆", "A flick of the tail", "flick"],
    [[43, 45], "肚子里盘着什么？", "What’s coiled in the belly?", "gut"],
    [[68, 72], "收缩和吸收", "Contraction and absorption", "tailgut"]],
  pages: [[0, "神经细胞和白蛋白", "A nerve cell and albumin", "packing", "packing"],
    [[42, 40], "肠细胞用不上的那几页", "Pages a gut cell can do without", "plain"]],
  egg: [[[86, 81], "如果让这颗核接班？", "What if this nucleus took over?", "transfer"]],
  ten: [[0, "10 只会自己进食的蝌蚪", "10 tadpoles that could feed themselves", "ten"],
    [[73, 81], "捐出细胞核的是谁？", "Which cells donated the nuclei?", "plain", "lining"]],
  brush: [[0, "肠壁朝着食物的这一面", "The edge facing the food", "plain"],
    [[30, 16], "找一排细密的刷毛", "Look for the bristles", "brush"],
    [[48, 40], "表面积更大", "More surface for absorption", "brush"]],
  one: [[0, "10 / 726", "10 out of 726", "ten"], [[31, 24], "只要有一只", "Even one would do", "one"],
    [[62, 65], "尾巴怎么会摆起来？", "How can this tail flick?", "single"],
    [[80, 79], "造肌肉的说明还在", "The instructions for muscle survived", "single"]],
  deadline: [[[35, 39], "看细胞核外的细胞质", "The cytoplasm outside the nucleus", "cytoplasm"],
    [[74, 78], "能及时打开吗？", "Will the page open in time?", "stall"]],
  dolly: [[[77, 73], "谁在选今天读哪一页？", "Who chooses which pages to read?"]],
  lunch: [[[61, 56], "乳糖，两个小糖连在一起", "Lactose is a pair of sugars", "sugars"]],
  tools: [[[11, 11], "乳糖进了细胞", "Lactose crosses the membrane", "inside"],
    [[34, 36], "把乳糖拆开", "Split the lactose", "split"],
    [[66, 62], "先抄一份信使 RNA", "First, a copy in messenger RNA", "copy", "printing"]],
  cost: [[[51, 49], "占用核糖体，也花掉氨基酸", "Ribosomes and amino acids tied up", "cost"]],
  entrance: [[0, "只抄一点", "Just a little", "entrance"], [16, "乳糖进来了，为什么还慢？", "Lactose is in. Why so slow?", "clear"],
    [[75, 72], "共用一个抄写入口", "A shared start", "entrance"], [86, "乳糖操纵子", "The lac operon", "genes"]],
  blocker: [[[34, 29], "抄写酶，也叫 RNA 聚合酶", "The copying enzyme, RNA polymerase"], [[79, 75], "红色路障堵着入口", "The red blocker sits in the way"]],
  rate: [[39, "几乎不抄", "Hardly any copying"], [58, "再找左边的帮手", "Find the helper on the left"]],
  unblock: [[[48, 45], "异乳糖扣上路障", "Allolactose binds the blocker"], [[86, 83], "两只脚松开", "The blocker lets go"]],
  rare: [[[44, 55], "两种糖都有，偶尔启动", "Both sugars, rare starts"]],
  helper: [[[39, 44], "帮手让抄写酶站稳", "The helper steadies the enzyme"], [[83, 90], "五道深色波纹", "Five dark waves"]],
  neither: [[[44, 50], "路障回来，几乎不抄", "The blocker is back. Hardly any copying."]],
  menu: [[[55, 44], "能让五道波纹全变深吗？", "Can you turn all five waves dark?"]],
  return: [[5, "加回乳糖", "Put lactose back"], [[21.9, 26.3], "只加乳糖，五道深色波纹", "Lactose alone · five dark waves"],
    [[42.1, 44.7], "再加葡萄糖", "Add glucose too"], [[67.5, 64.8], "两个蛋白质，各听一个信号", "Two proteins, one signal each"]],
  leak: [[[72, 65], "路障偶尔也会松手", "Sometimes the blocker lets go"]],
  messenger: [[[56, 61], "搬运工还兼着报信", "The carrier doubles as a messenger", "signal"],
    [[84, 84], "接到信号，帮手贴上 DNA", "The signal helps the helper bind", "land"]],
  flash: [[0, "1961 · 雅各布和莫诺", "1961 · Jacob and Monod", "land"],
    [[49, 45], "午饭过后", "After lunch", "land"], [[72, 67], "信号只来了一下呢？", "What if a signal lasts only an instant?", "land"]],
  click: [[[8, 5], "按住门铃", "Press the bell", "bell"], [[19, 14], "松开手指", "Let go", "silent"],
    [[34, 32], "再按圆珠笔", "Click the pen", "pen"], [[66, 68], "笔尖还在外面", "The tip stays out", "extended"]],
  spring: [[[22, 15], "细胞里的蛋白质", "Proteins inside a cell", "stock", "turnover"],
    [[38, 20], "旧蛋白质被拆开", "Old proteins break down", "breakdown", "turnover"],
    [[51, 38], "分给两个新细胞", "Shared between two daughters", "divide", "turnover"]],
  rivals: [[0, "2000 · 大肠杆菌里的开关", "2000 · A switch in E. coli", "rivals"],
    [[54, 48], "A 挡住造 B 的入口", "A holds B down", "blockB"], [[81, 82], "B 也能挡住 A", "B can hold A down too", "opposite"]],
  pulse: [[0, "起初 A 多，B 少", "At first, high A and low B", "pulse"],
    [[43, 40], "信号让 B 占上风", "A signal gives B the lead", "signalB"],
    [[59, 54], "撤掉信号，二十多个小时过去", "Over twenty hours without the signal", "turnover", "drop"]],
  glow: [[0, "B 多的局面维持住了", "B stayed high", "glow"], [[83, 73], "留下来的是原来那批 B 吗？", "Is it still the original B?", "glow"]],
  dials: [[[56, 60], "实线记总量", "Solid lines show totals"]],
  pushb: [[[22, 27], "淡红底色是外力持续的时间", "Shading marks the pulse"], [[81, 68], "给这批 B 做个记号", "Mark this batch of B"]],
  old: [[[53, 52], "虚线已经贴底", "The dashed line is almost at zero"], [[70, 67], "老一批几乎没了，B 还有 99%", "Old B nearly gone, total B at 99%"]],
  feedback: [[[30, 20], "B 压住 A", "B keeps A low"], [[66, 65], "A 少了，新的 B 接上来", "Less A lets fresh B take over"]],
  loop: [[[56, 46], "正反馈", "Positive feedback"]],
  pusha: [[[32, 25], "撤力后，A 仍占上风", "A stays high after release"], [[65, 64], "两个稳定状态", "Two stable states"]],
  noise: [[[59, 56], "这次别再碰按钮", "Leave the buttons alone"]],
  flip: [[[13, 15], "这次是 A 翻了身", "A has taken the lead"]],
  packing: [[[76, 81], "DNA 包得有多紧？", "How tightly is the DNA packed?", "loose"]],
  marks: [[0, "包得紧，抄写酶难进去", "Tightly packed DNA is hard to reach", "marks"],
    [[46, 46], "复制后，新旧蛋白相邻", "Old and new neighbours after copying", "copied"], [[79, 77], "给新蛋白补上记号", "Pass on the marks", "renew"],
    [91, "又能包紧了", "Tightly packed again", "trade"]],
  trade: [[[61, 60], "皮肤里的细胞能改行吗？", "Could a skin cell change jobs?", "tissue", "skin"]],
  lean: [[[44, 40], "像 A 多或 B 多", "Like high A or high B", "bothsides"]],
  skin: [[0, "皮肤里织纤维的细胞", "A cell that makes fibres", "tissue"],
    [[29, 26], "成纤维细胞", "Fibroblasts", "skin"], [[53, 57], "小鼠的成纤维细胞", "Mouse fibroblasts", "skin"]],
  factors: [[[49, 55], "人有约两万个编码蛋白质的基因", "About 20,000 human protein-coding genes", "factors"]],
  four: [[0, "4 种调控因子", "Four factors", "four"], [[20, 21], "最初有 24 个候选", "24 candidates to begin with", "candidates"],
    [[81, 83], "从 24 个减到 4 个", "From 24 down to 4", "shortlist"]],
  keys: [[[23, 20], "开关还管着别的开关", "Switches control other switches", "active"],
    [[57, 50], "改动一层层传下去", "A change spreads through the network", "spread"],
    [[77, 69], "包得太紧的开关，够不着", "Some switches are out of reach", "packed"]],
  colony: [[[31, 28], "可以形成多种组织的细胞", "Cells of many different tissues", "paths"],
    [[46, 43], "诱导多能干细胞", "Induced pluripotent stem cells", "paths"]],
  prize: [[0, "和早期胚胎干细胞有多像？", "How close to embryonic stem cells?", "paths"],
    [[35, 39], "格登和山中", "Gurdon and Yamanaka", "nobel"]],
  valleys: [[[86, 85], "虚圈和实心球都从左边出发", "Both start in the left valley"]],
  early: [[53, "手一松，又滑了回去", "Let go and it slides back"]],
  lower: [[[32, 33], "两条沟合成一条", "The valleys merge"]],
  late: [[[46, 43], "实线过了中线，虚线还差一点", "The ball crosses the middle, the ring falls short"]],
  ridge: [[[62, 68], "虚圈往左，实心球往右", "Ring to the left, ball to the right"]],
  when: [[0, "刚才推实心球的时刻", "When did we push the ball?"], [[64, 67], "最晚推到第几格还来得及？", "How late can you push?"]],
  delay: [[[20, 15], "第 35 格", "Setting 35"], [[79, 76], "实心球也退回了左沟", "The ball falls back to the left"]],
  edge: [[[10, 9], "第 34 格", "Setting 34"], [[58, 68], "早一格，赶上了", "One tick earlier makes it across"]],
  chance: [[[85, 75], "最初的偏差从哪里来？", "Where does that tiny head start come from?"]],
  snapshot: [[0, "有明有暗", "Some bright, some dim", "snapshot"], [[37, 32], "抄写酶什么时候撞上来？", "When will the enzyme arrive?", "snapshot"]],
  few: [[[27, 25], "原来只有两个", "Starting with two", "extra"], [[49, 44], "原来有两千个", "Starting with two thousand", "thousands"]],
  both: [[[62, 68], "一个开关管一种光", "One switch for each colour", "colours"]],
  pair: [[64, "青光向右，黄光向上", "Cyan goes right, yellow goes up"]],
  ticks: [[[55, 47], "青光 4，黄光 3", "4 cyan, 3 yellow"], [[77, 69], "一格一级台阶", "A staircase of arrivals"]],
  group: [[0, "青光 13，黄光 15", "13 cyan, 15 yellow"], [[44, 41], "96 只一样大的细菌", "96 equal-sized cells"]],
  bars: [[[52, 57], "谁和谁是一对？", "Which readings went together?"]],
  sizes: [[[41, 35], "从左下到右上的斜带", "A diagonal band"], [[74, 68], "一号的两种光", "Cell one’s two colours"]],
  shuffle: [[[44, 49], "青光来自一号，黄光来自 28 号", "Cyan from cell 1, yellow from cell 28"], [[83, 79], "边上的短柱呢？", "What about the bars?"]],
  restore: [[0, "两排短柱都没变", "Every bar stayed put"], [[42, 46], "把记录还给原主", "Restore the pairs"]],
  equal: [[0, "恢复原来的配对", "Restore the pairs"], [[25, 22], "让细菌一样大", "Give every cell the same size"], [[61, 51], "再打乱黄光", "Shuffle yellow again"]],
  average: [[0, "再把两种光配回去", "Put the pairs back"], [12, "我把个头的差别加回来", "I’ll vary cell sizes again"], [59, "一滴水的平均数漏掉了什么？", "What does the average miss?"]],
  survivors: [[[82, 85], "药到以后", "After the drug arrives", "remnant"]],
  sleep: [[0, "有些细菌事先就睡着了", "Some were already asleep"], [[49, 57], "看圈里的细菌", "Find the ringed cells"]],
  wake: [[[73, 78], "药还没来，圈换了位置", "The rings move before the drug arrives"]],
  first: [[[38, 45], "示意图里，32 只剩下 2 只", "In this drawing, 2 out of 32 remain"]],
  wall: [[[61, 62], "修墙的工作被打断", "Interrupting wall repair", "break"]],
  family: [[[36, 38], "撤药后，细菌又分裂了", "Division resumes without the drug"], [[75, 73], "下一代里的圈在哪里？", "Where are the rings now?"]],
  again: [[33, "第二次，绿线又落下去", "The line drops again"]],
  compare: [[0, "持留菌", "Persisters"], [56, "换一家，对照同一刻", "Compare families at the same instant"]],
  inherited: [[[27, 29], "药还在，后代能继续长", "The family grows with the drug present"], [[47, 61], "换回持留菌", "Back to persisters"]],
  tail: [[[15, 16], "肠壁吸收养分，肌肉收缩", "Absorb food and flex a muscle", "tailgut"]],
  room: [[[46, 47], "大部分 DNA 在细胞核里", "Most DNA is in the nucleus", "nucleus"]],
  outside: [[34, "内膜上的质子涡轮", "Turbines on the inner membrane", "turbine"],
    [61, "再靠近一点", "Look a little closer", "inspect"],
    [[75, 73], "线粒体自己的 DNA", "Mitochondrial DNA", "loopDNA"]],
};

// Titles that can be read before their corresponding bets have opened.
export const topics: Lesson["topics"] = {
  one: ["这次计数能说明什么？", "What can the count tell us?"],
  deadline: ["细胞核外面有什么？", "What surrounds the nucleus?"],
  trade: ["皮肤细胞能改行吗？", "Could a skin cell change jobs?"],
  loop: ["两条线绕成的圈", "Following the two links"],
  old: ["给一批蛋白质做记号", "Marking a batch of proteins"],
  keys: ["调控网络里的联系", "Links in the network"],
  family: ["再看这群细菌", "The family tree"],
  insurance: ["整群细菌的得失", "The cost to the group"],
};
