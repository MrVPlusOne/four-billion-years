// The closing game: hang terms on the course map, some met before and some
// new. Pick the episode a term belongs to; the reply says where we would put
// it and why. Nothing is scored; several answers can be reasonable. After
// the last term the deck ends with every term where the reader put it.

import "./placeit.css";
import { button, reducedMotion } from "./lib";
import { lang, tr } from "../i18n";
import { PLAN } from "../content/types";

interface Term {
  zh: [string, string];
  en: [string, string];
  /** The episode we would hang it on, and others that also make sense. */
  home: number;
  also: number[];
  why: [string, string];
}

const TERMS: Term[] = [
  {
    zh: ["洗洁精", "为什么一挤就能把盘子上的油洗掉？"],
    en: ["Washing-up liquid", "Why does a squirt of it lift grease off a plate?"],
    home: 2,
    also: [],
    why: ["洗洁精分子一头亲水、一头亲油，就是第二集那种会自己排队的分子：它们把油滴包在中间，让水把它冲走。", "Its molecules have a water-loving head and an oily tail, the self-arranging molecules of episode 2: they wrap the grease up inside so water can carry it off."],
  },
  {
    zh: ["发面和酿酒", "酵母为什么能让面团鼓起来，还能酿出酒？"],
    en: ["Bread and beer", "How does yeast make dough rise and brew alcohol?"],
    home: 3,
    also: [],
    why: ["没有氧气接收电子时，酵母只走能量账的头几步，把剩下的电子塞回小分子，变成酒精和二氧化碳。这是第三集那台电池旁边的一条小路。", "With no oxygen to take the electrons, yeast only runs the first few steps of the energy ledger and dumps the electrons back onto small molecules, making alcohol and CO₂: a side road next to episode 3's battery."],
  },
  {
    zh: ["同义突变", "DNA 上改了一个字母，蛋白质却一点没变"],
    en: ["Silent mutations", "A letter changes in the DNA, yet the protein stays exactly the same"],
    home: 4,
    also: [],
    why: ["查表的时候，好几个三字词对应同一个氨基酸。这是第四集那张表的冗余。", "In the lookup table several three-letter words mean the same amino acid: the redundancy in episode 4's table."],
  },
  {
    zh: ["疯牛病", "吃了病牛的肉，为什么几年后脑子会出问题？"],
    en: ["Mad cow disease", "How can eating beef from a sick cow damage the brain years later?"],
    home: 5,
    also: [1],
    why: ["病原是折错的蛋白质（朊病毒），它把正常的同类也掰成错的形状：一个用形状来复制自己的东西。第五集的折叠，加上第一集的复制者。", "The agent is a misfolded protein (a prion) that bends normal copies into its own wrong shape: a replicator made of shape. Episode 5's folding, with episode 1's replicators."],
  },
  {
    zh: ["表观遗传", "同卵双胞胎的基因一样，为什么老了以后差别越来越大？"],
    en: ["Epigenetics", "Identical twins share their genes; why do they grow more different with age?"],
    home: 6,
    also: [8],
    why: ["基因一样，开关的状态不一样，而且开关能被记住、也会慢慢走样。这是第六集的“细胞怎么计算”。", "Same genes, different switch settings, and the settings are remembered and slowly drift: episode 6's computing cell."],
  },
  {
    zh: ["抗生素为什么不伤你", "很多抗生素专打细菌的核糖体，可你的细胞也有核糖体"],
    en: ["Why antibiotics spare you", "Many antibiotics attack bacterial ribosomes, but your cells have ribosomes too"],
    home: 7,
    also: [4],
    why: ["细菌的核糖体和你的不一样，所以能被单独打击。可你的线粒体是二十亿年前住进来的细菌，它的核糖体更像细菌的，这正是某些抗生素副作用的来源。第七集的大合并。", "Bacterial ribosomes differ from yours, so they can be hit on their own. But your mitochondria are bacteria that moved in two billion years ago, with bacteria-like ribosomes, which is where some antibiotic side effects come from: episode 7's merger."],
  },
  {
    zh: ["身高的遗传", "高个子父母的孩子，为什么常常比父母矮一点？"],
    en: ["Height in families", "Why are the children of very tall parents often a little shorter than them?"],
    home: 8,
    also: [],
    why: ["身高由成千上万个小效应加起来，再加上运气。每一代重新洗牌，极端的组合很难原样传下去。第八集的洗牌。", "Height is thousands of small effects added up, plus luck. The deck is reshuffled each generation, and an extreme hand rarely comes round twice: episode 8's shuffle."],
  },
  {
    zh: ["多指", "有的人天生六根手指"],
    en: ["Extra fingers", "Some people are born with six fingers"],
    home: 9,
    also: [],
    why: ["手指的数目不是画在图纸上的：手掌里一个图灵式的花纹把手指排开，一道前后的梯度调节它的间距。梯度或花纹一变，就可能多排出一根。第九集的发育。", "The number of fingers isn't drawn on a plan. A Turing-style pattern in the hand bud spaces the fingers out, and a front-to-back gradient tunes the spacing. Change either and an extra finger can fit in: episode 9's development."],
  },
  {
    zh: ["高原反应", "到了西藏，为什么会头疼、喘不上气？"],
    en: ["Altitude sickness", "Why do people get headaches and breathlessness high in the mountains?"],
    home: 10,
    also: [3],
    why: ["空气稀薄，送到每个细胞的氧气少了；身体要花几天调节呼吸和血液，这是第十集的控制回路在找新的平衡。", "Thin air means less oxygen delivered to every cell; it takes the body days to readjust its breathing and blood: episode 10's control loops finding a new balance."],
  },
  {
    zh: ["过敏", "花粉明明无害，为什么有人会一直打喷嚏？"],
    en: ["Allergies", "Pollen is harmless, so why do some people sneeze nonstop?"],
    home: 11,
    also: [],
    why: ["学习机学错了：免疫系统把无害的东西当成了敌人，还牢牢记住了。第十一集。", "A learning machine that learned the wrong lesson: the immune system took something harmless for an enemy and remembered it well. Episode 11."],
  },
  {
    zh: ["端粒", "染色体末端的一段重复序列，每分裂一次就短一点"],
    en: ["Telomeres", "Repeats at the ends of chromosomes that get a bit shorter with each division"],
    home: 12,
    also: [4],
    why: ["它限制了一个细胞能分裂多少次，像给叛变加了一道闸；很多癌细胞会把补端粒的酶重新打开。第十二集的层级冲突。", "They cap how many times a cell can divide, a brake on cells going rogue, and many cancers switch the repair enzyme back on: episode 12's conflict between levels."],
  },
  {
    zh: ["新冠的新变种", "为什么隔几个月就冒出一个更会传染的版本？"],
    en: ["New COVID variants", "Why does a more contagious version turn up every few months?"],
    home: 1,
    also: [12],
    why: ["几十亿次感染就是几十亿次抄写，偶尔抄错的版本传得更快，就占了上风。第一集的三样东西，一样不缺。", "Billions of infections are billions of copies; now and then a miscopied version spreads faster and takes over. Episode 1's three ingredients, all present."],
  },
];

export function mount(el: HTMLElement): void {
  const l = lang();
  const box = document.createElement("div");
  box.className = "placeit";
  el.prepend(box);
  const behavior = reducedMotion() ? "instant" : "smooth";
  const episodes = PLAN.filter((p) => p.act !== 5);
  let order: number[] = [];
  let k = 0;
  /** Where the reader hung each term, by term index. */
  let placed: Record<number, number> = {};

  const start = () => {
    order = TERMS.map((_, i) => i).sort(() => Math.random() - 0.5);
    k = 0;
    placed = {};
    show();
  };

  const show = () => {
    if (k === order.length) return finish();
    const t = order[k];
    const term = TERMS[t];
    const [name, line] = term[l];
    box.innerHTML = `
      <div class="pi-count">${tr(`第 ${k + 1} 个，共 ${order.length} 个`, `${k + 1} of ${order.length}`)}
        <span class="pi-progress" aria-hidden="true">${order.map((t, j) => `<i class="${j === k ? "here" : ""}" style="${j < k ? `background:var(--act${episodes[placed[t] - 1].act})` : ""}"></i>`).join("")}</span>
      </div>
      <div class="pi-term" tabindex="-1">${name}</div>
      <div class="pi-line">${line}</div>
      <div class="pi-eps">${episodes.map((p) => `<button type="button" class="pi-ep" style="--part:var(--act${p.act})" data-n="${p.number}" aria-pressed="false"><b>${p.number}</b> ${p.title[l]}</button>`).join("")}</div>`;
    const reply = document.createElement("div");
    reply.className = "pi-reply";
    reply.setAttribute("aria-live", "polite");
    const buttons = [...box.querySelectorAll<HTMLButtonElement>(".pi-ep")];
    buttons.forEach((b) =>
      b.addEventListener("click", () => {
        const n = Number(b.dataset.n);
        placed[t] = n;
        for (const o of buttons) {
          const m = Number(o.dataset.n);
          o.classList.toggle("picked", m === n);
          o.setAttribute("aria-pressed", String(m === n));
          o.classList.toggle("pi-home", m === term.home);
          o.classList.toggle("pi-also", term.also.includes(m));
        }
        const verdict =
          n === term.home
            ? tr("我们也挂在这里。", "That's where we'd hang it too.")
            : term.also.includes(n)
              ? tr(`也说得通。我们会挂在第 ${term.home} 集：`, `That works too. We'd hang it on episode ${term.home}:`)
              : tr(`我们会挂在第 ${term.home} 集：`, `We'd hang it on episode ${term.home}:`);
        const last = k === order.length - 1;
        const choice = tr(`你选了第 ${n} 集。`, `You chose episode ${n}.`);
        reply.innerHTML = `<p><b>${choice} ${verdict}</b> ${term.why[l === "zh" ? 0 : 1]}</p>`;
        const next = button(reply, last ? tr("看看你挂成了什么样 →", "See your map →") : tr("下一个 →", "Next →"), () => {
          k++;
          show();
          box.querySelector<HTMLElement>(".pi-term")!.focus({ preventScroll: true });
          if (box.getBoundingClientRect().top < 60) box.scrollIntoView({ block: "start", behavior });
        }, "pi-next");
        // Put the answer directly below the chosen row without reshuffling the grid.
        const rowEnd = buttons.filter((o) => o.offsetTop === b.offsetTop).pop()!;
        rowEnd.after(reply);
        if (b.matches(":focus-visible")) next.focus({ preventScroll: true });
        reply.scrollIntoView({ block: "nearest", behavior });
      }),
    );
  };

  // The end of the deck: every term where the reader put it.
  const finish = () => {
    const rows = episodes
      .map((p) => {
        const here = order.filter((t) => placed[t] === p.number).map((t) => `<span class="pi-chip">${TERMS[t][l][0]}</span>`);
        return `<li style="--part:var(--act${p.act})" class="${here.length ? "" : "empty"}"><b>${p.number}</b> ${p.title[l]}<span class="pi-chips">${here.join("")}</span></li>`;
      })
      .join("");
    box.innerHTML = `
      <div class="pi-term" tabindex="-1">${tr("十二个都挂好了", "All twelve are on the map")}</div>
      <div class="pi-line">${tr("这是你挂出来的地图。挂在哪儿没有标准答案：能说出为什么挂在那儿，就够了。", "Here is the map you made. There's no answer key: being able to say why each one belongs where you put it is the point.")}</div>
      <ol class="pi-map">${rows}</ol>`;
    button(box, tr("↺ 换个顺序再玩一遍", "↺ Shuffle and play again"), () => {
      start();
      box.querySelector<HTMLElement>(".pi-term")!.focus({ preventScroll: true });
      box.scrollIntoView({ block: "start", behavior });
    }, "pi-again");
  };

  start();
}
