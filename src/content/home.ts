// The home page's opening copy, in both languages.

import type { Lang } from "../i18n";

export const COURSE: Record<Lang, string> = { zh: "四十亿年", en: "Four Billion Years" };

/** `meta` takes how many episodes are ready, out of `PLAN.length`. */
export const HOME: Record<Lang, { kicker: string; intro: string; meta: (ready: number, planned: number) => string }> = {
  zh: {
    kicker: "一门从第一性原理讲起的生物课",
    intro: `
    <p class="lede">你的眼睛里有一个洞，你却从没发现过。你每天造出的能量分子，加起来和你的体重一样重。你的 DNA 里还住着一些只会复制自己的“寄生者”，它们占了多大一块地方？生物学里满是这样的怪事。中学课本让我们一条条背下来；这门课想讲清楚，它们为什么会是这样。</p>
    <p class="lede">答案藏在一条线上。大约四十亿年前，地球上出现了第一个会复制自己的东西。之后的一切，细胞、呼吸、DNA、性、身体、免疫、癌症，都是沿着这条线一步步长出来的：每一步都受物理和化学的约束，也都留着历史的痕迹。顺着这条线走一遍，零散的知识点会自己归位。</p>
    <ul class="home-points">
      <li><b>像追剧一样连着看。</b>13 集，每集 40 到 60 分钟，每一集都接着上一集留下的问题往下走。看完还有一集番外，往未来看一眼。</li>
      <li><b>自己动手。</b>每一集都有能亲手试的小实验和可以拖动的模拟。先猜一猜，再看结果。</li>
      <li><b>不用背。</b>讲的是“为什么”。名词只在需要时出现，指上去就有解释。</li>
    </ul>`,
    meta: (ready, planned) => `写给学过中学理科、生物却早已忘光的人。${ready < planned ? `现在可以看前 ${ready} 集。` : ""}`,
  },
  en: {
    kicker: "A biology course from first principles",
    intro: `
    <p class="lede">There is a hole in your eye, and you have never noticed it. Every day you make your own body weight in energy molecules. Your DNA is also home to parasites that do nothing but copy themselves. How much of it do they take up? Biology is full of strange facts like these. At school we memorized them one at a time. This course is about why they are the way they are.</p>
    <p class="lede">The answer runs along a single thread. About four billion years ago, something on Earth began to copy itself. Everything since then (cells, breathing, DNA, sex, bodies, immunity, cancer) grew out of that thread one step at a time. Every step was bound by physics and chemistry, and every step still carries the marks of the history before it. Follow the thread from the start, and the scattered facts fall into place on their own.</p>
    <ul class="home-points">
      <li><b>Watch it like a series.</b> Thirteen episodes of 40 to 60 minutes, each picking up the question the last one left open, and a bonus episode at the end that looks ahead.</li>
      <li><b>Try things yourself.</b> Every episode has small experiments you can do and simulations you can play with. Guess first, then see what happens.</li>
      <li><b>Nothing to memorize.</b> It is about the why. Terms only show up when they are needed, and pointing at one explains it.</li>
    </ul>`,
    meta: (ready, planned) => `For anyone who did science at school and has long since forgotten the biology.${ready < planned ? ` The first ${ready} episodes are ready.` : ""}`,
  },
};
