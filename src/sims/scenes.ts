import { storageKey } from "../storage";
// Episode 13's closing exercise: five scenes the course never covered. For
// each, the reader first predicts what happens, then picks the reason; only
// when both are chosen does the card say how each choice went, why a wrong
// pick was tempting, how the mechanism works, and where in the course the rule
// was taught. Two steps catch a right answer reached for the wrong reason.
// Picks are saved, so a returning reader finds their choices. The end lists
// the five scenes with a way back to each missed rule. No shuffle, no grading.

import "./scenes.css";
import { betAnswered, button, markRestart, reducedMotion } from "./lib";
import { lang, tr } from "../i18n";

type Text = [zh: string, en: string];

interface Option {
  text: Text;
  /** Why this option tempted, said to a reader who picked it; null marks the right option. */
  lure: Text | null;
}

interface Tier {
  /** A question under the tier's heading (会怎样？ / 为什么？), when the heading alone is too vague. */
  ask?: Text;
  /** In display order; vary where the right one sits from scene to scene. */
  options: Option[];
}

interface Scene {
  title: Text;
  scene: Text;
  /** In the lecture the invitation has already explained the two choices. */
  brief?: Text;
  what: Tier;
  why: Tier;
  /** Three or four sentences on the mechanism, shown once both tiers are picked. */
  explain: Text;
  /** A comparison that would give away the earlier treatment bet. */
  afterCasgevy?: Text;
  /** Where the course taught the rule: episode number and act title. */
  taught: { ep: number; act: Text }[];
}

const SCENES: Scene[] = [
  {
    title: ["洗手液和诺如病毒", "Hand gel and norovirus"],
    brief: ["幼儿园的酒精洗手液对新冠病毒很管用。", "The nursery’s hand gel works well against COVID."],
    scene: [
      "冬天，幼儿园里诺如病毒闹起来了，上吐下泻，一传一大片。门口摆着酒精免洗洗手液，它对付新冠病毒很管用。",
      "Winter, and norovirus is going round a nursery: vomiting, diarrhoea, half the class down. By the door stands an alcohol hand gel that works well against the COVID virus.",
    ],
    what: {
      ask: ["拿它对付诺如病毒呢？", "And against norovirus?"],
      options: [
        {
          text: ["跟对付新冠一样管用", "Just as well as against COVID"],
          lure: [
            "两种都是病毒，一瓶洗手液通吃，听着顺理成章。可酒精对付的不是“病毒”这个名字，而是有些病毒身上穿着的某样东西。",
            "Both are viruses, so one gel for both sounds reasonable. But alcohol doesn't go after viruses as such; it goes after something some viruses wear.",
          ],
        },
        { text: ["差得多，得用肥皂和流水洗", "Far worse: wash with soap and water"], lure: null },
        {
          text: ["比对付新冠还要管用", "Even better than against COVID"],
          lure: [
            "诺如病毒更小，构造更简单，看着更好对付。可简单恰恰护住了它：它少掉的那一层，正是酒精最容易下手的地方。",
            "Norovirus is smaller and simpler, so it looks easier to kill. But its simplicity is what protects it: the layer it lacks is where alcohol gets its easiest grip.",
          ],
        },
      ],
    },
    why: {
      options: [
        {
          text: ["诺如病毒早就对酒精耐药了", "Norovirus has become resistant to alcohol"],
          lure: [
            "刚看完大培养皿，很容易往耐药上想。可洗手液从没一代代地筛过诺如病毒：它天生就没有酒精能拆的那个部件。",
            "Right after the giant dish, resistance comes to mind. But hand gel never sieved norovirus generation by generation: it never had the part alcohol breaks.",
          ],
        },
        {
          text: ["诺如病毒的基因是 DNA，比 RNA 结实", "Norovirus genes are DNA, sturdier than RNA"],
          lure: [
            "它和新冠一样，也是 RNA 病毒。差别不在里面写着什么，而在外面穿着什么。",
            "Like the COVID virus, it's an RNA virus. The difference isn't what's written inside; it's what it wears outside.",
          ],
        },
        { text: ["诺如病毒外面没有油膜，酒精没东西可拆", "Norovirus has no oily coat for alcohol to break"], lure: null },
      ],
    },
    explain: [
      "新冠病毒的蛋白质外壳外面，还裹着一层油膜，是它离开上一个细胞时从那个细胞身上带走的，由第二集那种一头亲水、一头怕水的分子排成。酒精和肥皂都能把这层膜拆散，膜一破，病毒就进不了细胞。诺如病毒只有一层蛋白质外壳，酒精几乎伤不到它。所以得靠肥皂和流水，把它从手上搓下来、冲走。",
      "The COVID virus wraps its protein shell in an oily membrane taken from the cell it left, built from episode 2's two-faced molecules, one end drawn to water and the other shunning it. Alcohol and soap both pull that membrane apart, and without it the virus can't get into a cell. Norovirus has only the protein shell, which alcohol barely touches. Soap and running water work by rubbing it loose and rinsing it off your hands.",
    ],
    taught: [
      { ep: 2, act: ["油和水", "Oil and water"] },
      { ep: 12, act: ["纯粹的信息", "Pure information"] },
    ],
  },
  {
    title: ["感冒和剩下的抗生素", "A cold and leftover antibiotics"],
    scene: [
      "你感冒了，鼻塞、嗓子疼。家里正好剩着半盒上次治扁桃体炎的抗生素。",
      "You have a cold: blocked nose, sore throat. There's half a pack of antibiotics left over from a bout of tonsillitis.",
    ],
    what: {
      ask: ["吃了它，这场感冒呢？", "If you take them, what about the cold?"],
      options: [
        {
          text: ["好得快一些，少难受几天", "It clears up a few days sooner"],
          lure: [
            "上回它治好了你的扁桃体炎，看着就像“治感染的药”。可那一回，对手是细菌。",
            "Last time it cured your tonsillitis, so it looks like medicine for infections. But that time the enemy was a bacterium.",
          ],
        },
        {
          text: ["得吃满一盒，才会好得快", "Sooner, but only if you finish a pack"],
          lure: [
            "“吃满一个疗程”是对付细菌时的讲究。这回药找不到可以卡住的东西，吃几天都一样。",
            "Finishing the course is advice about fighting bacteria. This time the drug finds nothing to jam, however many days you take it.",
          ],
        },
        { text: ["照样拖那么久，一天不少", "It lasts just as long as ever"], lure: null },
      ],
    },
    why: {
      options: [
        {
          text: ["感冒病毒早就对抗生素耐药了", "Cold viruses grew resistant to antibiotics long ago"],
          lure: [
            "耐药是说本来打得中，后来躲开了。感冒病毒从来就不是靶子，谈不上耐药。",
            "Resistance means something that used to be hit has learned to dodge. The cold virus was never a target, so there's nothing to resist.",
          ],
        },
        { text: ["抗生素卡的那几样机器，病毒一样也没有", "The virus has none of the machinery antibiotics jam"], lure: null },
        {
          text: ["只剩半盒，量不够把病毒杀光", "Half a pack isn't enough to wipe the virus out"],
          lure: [
            "剂量要紧，是在药有东西可抓的时候。药在病毒身上连下手的地方都没有，量再足也一样。",
            "Dose matters when the drug has something to grab. On a virus it has nowhere to take hold, so no amount is enough.",
          ],
        },
      ],
    },
    explain: [
      "大多数感冒是病毒引起的：一段裹着外壳的信息，借你细胞的核糖体替它造零件（第十二集）。很多抗生素卡的是细菌的核糖体，它和你的不一样（第七集）；还有一些专拆细菌的细胞壁。病毒这两样都没有，所以感冒照样拖那么久。不过吃下去也不是什么都没发生：你肠子里几十万亿个细菌被筛了一遍，扛得住这种药的占了上风，像一只小小的大培养皿。",
      "Most colds are viruses: information in a coat that has your ribosomes build its parts (episode 12). Many antibiotics jam the bacterial ribosome, which differs from yours (episode 7), and others break the bacterial wall; a virus has neither, so the cold runs its course. One thing does happen, though: the tens of trillions of bacteria in your gut get sieved, and the ones that can take the drug gain ground, the giant dish in miniature.",
    ],
    taught: [
      { ep: 7, act: ["不肯被消化的客人", "The guest that wasn't digested"] },
      { ep: 12, act: ["纯粹的信息", "Pure information"] },
    ],
  },
  {
    title: ["一杯牛奶", "A glass of milk"],
    brief: ["婴儿都能分解乳糖。长大后，有人能，有人不能。", "Babies digest milk sugar. Some adults can, others can’t."],
    scene: [
      "所有婴儿都能消化奶里的乳糖：肠子里造一种专拆乳糖的酶。断奶以后，世界上大多数人身上这个酶慢慢不造了。在东亚，很多成年人一大杯牛奶下肚就胀气；在丹麦，大多数成年人照喝不误。",
      "Every baby can digest milk sugar: the gut makes an enzyme that splits it. After weaning, most people in the world gradually stop making it. In East Asia many adults get bloated after a big glass of milk; in Denmark most adults drink it without a thought.",
    ],
    what: {
      ask: ["比一比两边成年人的 DNA，最可能差在哪儿？", "Compare the adults' DNA. Where does it most likely differ?"],
      options: [
        { text: ["配方一样，差在旁边的开关：断奶后还开着", "Same recipe; a switch nearby stays on after weaning"], lure: null },
        {
          text: ["喝奶胀气的人，造这个酶的配方坏了", "In those who get bloated, the enzyme's recipe is broken"],
          lure: [
            "少了这种酶，很容易想到配方出了错。可要是配方从一开始就坏了，小时候怎么消化奶里的乳糖呢？",
            "A faulty recipe would explain the missing enzyme. But then how did the same person digest milk as a baby?",
          ],
        },
        {
          text: ["DNA 没什么差别，差在肠子里的细菌", "No real DNA difference; it's their gut bacteria"],
          lure: [
            "肠道细菌确实会影响胀得有多厉害。可这个酶断奶后还造不造，写在人自己的 DNA 里。",
            "Gut bacteria do change how bad the bloating gets. But whether the enzyme is still made after weaning is written in the person's own DNA.",
          ],
        },
      ],
    },
    why: {
      options: [
        {
          text: ["从小喝奶的人，基因被一口口练得一直开着", "Drinking milk from childhood trains the gene to stay on"],
          lure: [
            "一辈子喝奶，也改写不了你的 DNA。不过，能消化奶的祖先也许更常熬过荒年，一代代下来，“一直开着”的版本确实会多起来：变的是人群，不是哪一个人。",
            "A lifetime of milk can't rewrite your DNA. But ancestors who could digest it may have come through lean years more often, and over generations that really can make the stays-on version commoner: the population changes, not the person.",
          ],
        },
        { text: ["婴儿都造得出：配方没坏，差在什么时候读", "Every baby makes it: the recipe works, the timing differs"], lure: null },
        {
          text: ["选择只改得了开关，改不了酶的配方", "Selection can change switches but not the recipe"],
          lure: [
            "选择两样都改得了。只是这里配方本来就好好的，用不着改。",
            "Selection can change either. Here the recipe was already fine, so there was nothing to fix.",
          ],
        },
      ],
    },
    explain: [
      "断奶以后，制造这种酶的基因通常会慢慢关掉。在北欧，常见的差别是这个基因附近的开关里有一个字母不同，让基因到成年还开着。东非一些放牧的人群，在同一片开关区域里带着别的字母：选择不止一次找到了同一类办法。",
      "The gene that makes this enzyme usually shuts down gradually after weaning. In northern Europe, a single letter in a nearby switch often keeps the gene on into adulthood. Some herding peoples in East Africa carry different letters in the same switch region: selection found the same kind of fix more than once.",
    ],
    afterCasgevy: [
      "还记得前面那种镰状细胞病疗法吗？它也改了一个开关，让出生后关掉的胎儿型血红蛋白基因重新打开。",
      "Remember the sickle cell treatment? It too changes a switch, turning the genes for fetal haemoglobin back on after they normally shut down.",
    ],
    taught: [{ ep: 6, act: ["午饭有两种糖", "Two sugars for lunch"] }],
  },
  {
    title: ["改过的血，会传给孩子吗", "Will the edit reach his children?"],
    scene: [
      "一位镰状细胞病人做了上面那种治疗，很成功。几年后，他想要孩子。",
      "A man with sickle cell disease had the treatment above, and it worked. Years later he wants children.",
    ],
    what: {
      options: [
        {
          text: ["孩子会继承这次改动", "The children inherit the edit"],
          lure: ["改的确实是 DNA。可要问一句：改的是哪些细胞里的 DNA？", "It really was DNA that got changed. But in which cells?"],
        },
        { text: ["孩子不会继承这次改动", "The children won't inherit it"], lure: null },
        {
          text: ["每个孩子一半机会继承", "Each child has a half chance"],
          lure: [
            "要是改动在他的精子里，这就对了，就像第八集的洗牌。可它不在那儿。",
            "If the edit were in his sperm, that would be right, as in episode 8's shuffle. But it isn't there.",
          ],
        },
      ],
    },
    why: {
      options: [
        {
          text: ["改动过上几年就会退掉，变回原样", "The edit wears off within a few years"],
          lure: [
            "不会退。改过的干细胞住回骨髓，一直造血下去。",
            "It doesn't wear off: the edited stem cells settle back in the bone marrow and keep making blood.",
          ],
        },
        {
          text: ["孩子的身体会自己把这处改动改回来", "The child's body would change it back"],
          lure: ["身体里没有什么会去把它改回来。", "Nothing in the body does that."],
        },
        { text: ["改的只是取出的造血干细胞，没碰造精子的细胞", "Only blood stem cells were edited, not sperm-making cells"], lure: null },
      ],
    },
    explain: [
      "造精子和卵子的那一支细胞，在胚胎很早的时候就分出去了：第十二集说过，每一代的身体都是载具，只有生殖细胞这一支传下去。这次治疗只改了取出来的造血干细胞，所以他照样可能把镰状细胞的那个版本传给孩子；这次改动只留在造血干细胞和它们的后代里。改动胚胎里的细胞就不同了。那时的改动有可能进入生殖细胞，传给后代。（治疗前的化疗可能伤到生育能力，所以医生会先帮他冻存精子；那些精子带的，也还是原来的版本。）",
      "The cells that make sperm and eggs split off early in the embryo: as episode 12 put it, each body is a vehicle, and only the germ line goes on. The treatment edited only the blood stem cells taken out, so he can still pass the sickle version to his children; the edit stays in his blood stem cells and their descendants. An edit made in an embryo could reach the cells that give rise to sperm or eggs. It could then pass to the next generation. (The chemotherapy beforehand can harm fertility, so doctors offer to freeze sperm first; that sperm carries the original version too.)",
    ],
    taught: [{ ep: 12, act: ["为什么会老", "Why we age"] }],
  },
  {
    title: ["两个宝宝", "Two babies"],
    brief: ["甲从接种过疫苗的妈妈那里得到抗体，乙打了现成的抗体。", "Mia got antibodies from her vaccinated mother. Leo got them by injection."],
    scene: [
      "两个刚出生的宝宝，血里都有能认出呼吸道合胞病毒的抗体（就是上面那种疫苗失败了五十多年的病毒）。甲的妈妈怀孕时打了疫苗，一些抗体穿过胎盘到了宝宝身上；乙出生后打了一针现成的长效抗体。两个宝宝都还没感染过。",
      "Two newborns both have antibodies against RSV (the virus whose vaccine took more than fifty years, above). Mia's mother was vaccinated in pregnancy, and some of her antibodies crossed the placenta; Leo was injected with ready-made long-lasting antibodies. Neither has been infected.",
    ],
    what: {
      ask: ["光靠这两种办法，哪个宝宝自己的免疫系统练过这一回？", "From this protection alone, whose own immune system has had a rehearsal?"],
      options: [
        {
          text: ["只有甲", "Only Mia"],
          lure: [
            "疫苗确实打了，可打在妈妈身上。穿过胎盘的，是妈妈的 B 细胞造好的抗体。",
            "There was a vaccine, but it went into Mum. What crossed the placenta were antibodies her B cells had already made.",
          ],
        },
        {
          text: ["只有乙", "Only Leo"],
          lure: [
            "针确实扎在宝宝身上，可里面的抗体是在别处造好的，宝宝的 B 细胞什么也没做。",
            "The needle did go into the baby, but the antibodies in it were made elsewhere; the baby's B cells did nothing.",
          ],
        },
        {
          text: ["两个都练过", "Both"],
          lure: [
            "两个宝宝验血都查得到抗体，看着都有了免疫力。可要问一句：这些抗体是谁造的？",
            "Both babies' blood tests show antibodies, so both look immune. But who made those antibodies?",
          ],
        },
        { text: ["两个都没练过", "Neither"], lure: null },
      ],
    },
    why: {
      ask: ["只能再查一样东西，查什么才知道宝宝自己学会了？", "You can check one more thing. Which would show the baby has learned?"],
      options: [
        { text: ["宝宝自己有没有认得它的记忆 B 细胞", "Whether the baby has its own memory B cells for it"], lure: null },
        {
          text: ["今天血里这种抗体有多少", "How much of the antibody is in the blood today"],
          lure: ["量说明不了是谁造的：借来的抗体，量也可以很足。", "A count doesn't say who made them: borrowed antibodies can be plentiful too."],
        },
        {
          text: ["几个月后血里还有没有抗体", "Whether antibody is still there months later"],
          lure: ["借来的抗体也能撑好几个月，长效抗体要的就是这一点。", "Borrowed antibodies can last for months; that's the whole point of a long-acting one."],
        },
      ],
    },
    explain: [
      "两个宝宝的保护都是借来的；真正练过一回的，是甲的妈妈。练一回，是宝宝自己的 B 细胞钻进淋巴结比一场赛，留下记忆 B 细胞（第十一集）。借来的抗体在的时候能挡住病毒，然后一天天少下去，走了什么也不留下，下回没有谁能再造。",
      "Both babies are protected on loan; the one who rehearsed was Mia's mother. A rehearsal means the baby's own B cells competing in a lymph node and leaving memory cells behind (episode 11). Borrowed antibodies protect while they last, then fade, and leave nothing behind that could make more next time.",
    ],
    taught: [
      { ep: 11, act: ["第 2 周和第 8 周", "Week 2 and week 8"] },
      { ep: 11, act: ["认出自己", "Recognising yourself"] },
    ],
  },
];

/** The reader's picks per scene: [what, why], each an option index or null. */
type Picks = [number | null, number | null][];

const KEY = storageKey("scenes.13");
const ZH_NUM = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二", "十三"];

export function mount(el: HTMLElement): void {
  const l = lang() === "zh" ? 0 : 1;
  const box = document.createElement("div");
  box.className = "scenes";
  el.prepend(box);
  const behavior = reducedMotion() ? "instant" : "smooth";
  const picks = load();
  const answered = betAnswered("casgevy", () => box.querySelector(".sc-treatment")?.removeAttribute("hidden"));

  const show = (k: number) => {
    const s = SCENES[k];
    box.innerHTML = `
      <div class="sc-count">${tr(`第 ${k + 1} 个场面，共 ${SCENES.length} 个`, `Scene ${k + 1} of ${SCENES.length}`)}
        <span class="sc-progress" aria-hidden="true">${SCENES.map((_, j) => `<i class="${j === k ? "here" : done(picks[j]) ? "done" : ""}"></i>`).join("")}</span>
      </div>
      ${k === 0 ? `<p class="sc-intro">${tr("每个场面先猜会怎样，再挑一个理由，然后对答案。", "For each scene, guess what happens, pick a reason, then check.")}</p>` : ""}
      <div class="sc-title" tabindex="-1">${s.title[l]}</div>
      <p class="sc-scene">${s.brief
        ? `<span class="sc-full">${s.scene[l]}</span><span class="sc-brief">${s.brief[l]}</span>`
        : s.scene[l]}</p>
      ${tierHtml(s.what, tr("会怎样？", "What happens?"), 0)}
      ${tierHtml(s.why, tr("为什么？", "Why?"), 1)}
      <div class="sc-reply" aria-live="polite"></div>`;
    const tiers = [...box.querySelectorAll<HTMLElement>(".sc-tier")];
    const reply = box.querySelector<HTMLElement>(".sc-reply")!;

    const update = (clicked?: HTMLButtonElement) => {
      const [w, y] = picks[k];
      tiers.forEach((t, ti) =>
        t.querySelectorAll<HTMLButtonElement>(".bet-opt").forEach((b, i) => {
          b.classList.toggle("picked", picks[k][ti] === i);
          b.setAttribute("aria-pressed", String(picks[k][ti] === i));
        }),
      );
      tiers[1].hidden = w === null;
      if (w === null || y === null) {
        if (clicked?.matches(":focus-visible")) tiers[1].querySelector<HTMLElement>(".bet-opt")!.focus({ preventScroll: true });
        if (clicked) tiers[1].scrollIntoView({ block: "nearest", behavior });
        return;
      }
      tiers.forEach((t, ti) =>
        t.querySelectorAll<HTMLButtonElement>(".bet-opt").forEach((b, i) => {
          b.disabled = true;
          b.classList.toggle("sc-right", i === right(ti === 0 ? s.what : s.why));
        }),
      );
      reply.innerHTML = feedback(s, w, y, l);
      if (s.afterCasgevy) {
        const comparison = document.createElement("p");
        comparison.className = "sc-treatment";
        comparison.textContent = s.afterCasgevy[l];
        comparison.hidden = !answered();
        reply.querySelector(".sc-where")!.before(comparison);
      }
      const last = k === SCENES.length - 1;
      const next = button(reply, last ? tr("看看五个场面 →", "See all five →") : tr("下一个场面 →", "Next scene →"), () => {
        if (last) finish();
        else show(k + 1);
        box.querySelector<HTMLElement>(".sc-title")!.focus({ preventScroll: true });
        if (box.getBoundingClientRect().top < 60) box.scrollIntoView({ block: "start", behavior });
      }, "btn-primary sc-next");
      if (clicked?.matches(":focus-visible")) next.focus({ preventScroll: true });
      if (clicked) reply.scrollIntoView({ block: "nearest", behavior });
    };

    tiers.forEach((t, ti) =>
      t.querySelectorAll<HTMLButtonElement>(".bet-opt").forEach((b, i) =>
        b.addEventListener("click", () => {
          picks[k][ti] = i;
          save(picks);
          update(b);
        }),
      ),
    );
    update();
  };

  // The end: a tally without a grade, and each scene with a way back.
  const finish = () => {
    const outcome = picks.filter(([w], k) => w === right(SCENES[k].what)).length;
    const both = picks.filter((p, k) => p[0] === right(SCENES[k].what) && p[1] === right(SCENES[k].why)).length;
    const mark = (ok: boolean, name: string) =>
      `<span class="sc-mark ${ok ? "ok" : "miss"}">${name} ${ok ? "✓" : "✗"}</span>`;
    const rows = SCENES.map((s, k) => {
      const okWhat = picks[k][0] === right(s.what);
      const okWhy = picks[k][1] === right(s.why);
      const back = okWhat && okWhy ? "" : `<span class="sc-where">${s.taught.map((t) => link(t, l)).join("")}</span>`;
      return `<li><button type="button" class="sc-again">${s.title[l]}</button>
        <span class="sc-marks">${mark(okWhat, tr("会怎样", "What"))}${mark(okWhy, tr("为什么", "Why"))}</span>${back}</li>`;
    }).join("");
    box.innerHTML = `
      <div class="sc-title" tabindex="-1">${tr("五个场面", "Five scenes")}</div>
      <p class="sc-scene">${tr(`五个场面里，你推对了 ${outcome} 个，理由也对的有 ${both} 个。`, `Of the five scenes, you predicted ${outcome} right, and ${both} of those for the right reason too.`)}${tr("点场面的名字，可以回去再看一遍；没对上的，后面是讲这条规矩的那一集。", " Tap a scene to see it again; after any you missed is the episode that taught the rule.")}</p>
      <ol class="sc-list">${rows}</ol>`;
    box.querySelectorAll<HTMLButtonElement>(".sc-again").forEach((b, k) =>
      b.addEventListener("click", () => {
        show(k);
        box.querySelector<HTMLElement>(".sc-title")!.focus({ preventScroll: true });
        if (box.getBoundingClientRect().top < 60) box.scrollIntoView({ block: "start", behavior });
      }),
    );
    const again = button(box, tr("↺ 清空，从头再来", "↺ Clear and start over"), () => {
      picks.forEach((p) => p.fill(null));
      save(picks);
      show(0);
      box.querySelector<HTMLElement>(".sc-title")!.focus({ preventScroll: true });
      box.scrollIntoView({ block: "start", behavior });
    }, "sc-restart");
    markRestart(again, true);
  };

  // A returning reader lands where they left off, or on the end if they finished.
  const resume = picks.findIndex((p) => !done(p));
  if (resume === -1) finish();
  else show(resume);
}

function tierHtml(t: Tier, heading: string, ti: number): string {
  const l = lang() === "zh" ? 0 : 1;
  const ask = t.ask ? ` <span>${t.ask[l]}</span>` : "";
  const opts = t.options.map((o) => `<button type="button" class="bet-opt" aria-pressed="false">${o.text[l]}</button>`).join("");
  return `<div class="sc-tier"${ti === 1 ? " hidden" : ""}><div class="sc-ask"><b>${heading}</b>${ask}</div><div class="bet-opts">${opts}</div></div>`;
}

/** The verdict for both tiers, why each wrong pick tempted, the mechanism and where it was taught. */
function feedback(s: Scene, w: number, y: number, l: 0 | 1): string {
  const rw = right(s.what);
  const ry = right(s.why);
  const whatText = s.what.options[rw].text[l];
  const whyText = s.why.options[ry].text[l];
  const verdict =
    w === rw && y === ry
      ? tr("推对了，理由也对。", "Right outcome, right reason.")
      : w === rw
        ? tr(`结果对了，理由换一个：「${whyText}」。`, `Right outcome. Swap the reason: “${whyText}”.`)
        : y === ry
          ? tr(`理由抓对了，再往下推一步：「${whatText}」。`, `Right reason. Now push it one step further: “${whatText}”.`)
          : tr(`两步都偏了一点。会怎样：「${whatText}」；为什么：「${whyText}」。`, `Both steps went astray this time. What happens: “${whatText}”. Why: “${whyText}”.`);
  const lures = [s.what.options[w], s.why.options[y]]
    .filter((o) => o.lure)
    .map((o) => `<p class="sc-lure">${l === 0 ? `<b>「${o.text[0]}」</b>` : `<b>“${o.text[1]}”</b> `}${o.lure![l]}</p>`)
    .join("");
  const where = `<p class="sc-where">${tr("这条规矩在", "Where the rule was taught:")} ${s.taught.map((t) => link(t, l)).join("")}</p>`;
  return `<p class="sc-verdict"><b>${verdict}</b></p>${lures}<p>${s.explain[l]}</p>${where}`;
}

function link(t: Scene["taught"][number], l: 0 | 1): string {
  return `<a href="#/ep/${t.ep}">${tr(`第${ZH_NUM[t.ep]}集`, `Episode ${t.ep}`)} · ${t.act[l]} →</a>`;
}

function right(t: Tier): number {
  return t.options.findIndex((o) => o.lure === null);
}

function done(p: Picks[number]): boolean {
  return p[0] !== null && p[1] !== null;
}

function load(): Picks {
  const fresh = (): Picks => SCENES.map(() => [null, null]);
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return Array.isArray(v) && v.length === SCENES.length ? (v as Picks) : fresh();
  } catch {
    // Unreadable or blocked storage (private browsing, file://): start fresh.
    return fresh();
  }
}

function save(picks: Picks): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(picks));
  } catch {
    // Private browsing or file:// restrictions: picks just aren't kept.
  }
}
