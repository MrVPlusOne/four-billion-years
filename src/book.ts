// Decoration and typesetting shared by the cover and episode pages.
import { lang, tr } from "./i18n";
import { BONUS } from "./content/types";

const art = import.meta.glob<string>(["./plates/*.webp", "!./plates/paper.webp", "!./plates/jellyfish-streamers.webp"], {
  eager: true,
  import: "default",
  query: "?url",
});
export const plate = (name: string) => art[`./plates/${name}.webp`];

export const specimens = [
  ["iris", "虹膜", "Iris"],
  ["pollen", "花粉粒", "Pollen grains"],
  ["blood", "红细胞", "Red blood cells"],
  ["dna", "DNA 双螺旋", "DNA double helix"],
  ["fold", "折叠的蛋白质", "Folded protein"],
  ["spawn", "蛙卵", "Frogspawn"],
  ["mitochondrion", "线粒体", "Mitochondrion"],
  ["peas", "豌豆荚", "Pea pod"],
  ["embryo", "早期胚胎", "Early embryo"],
  ["dragonfly", "蜻蜓", "Dragonfly"],
  ["neuron", "神经元", "Neuron"],
  ["mitosis", "有丝分裂", "Mitosis"],
  ["rna", "RNA 发夹", "RNA hairpin"],
  ["fern", "蕨叶", "Fern frond"],
];

export function specimen(n: number, preview = false): string {
  const [name, zh, en] = specimens[n - 1];
  const alt = preview ? "" : tr(`${zh}（示意图）`, `${en} (schematic)`);
  return `<img class="specimen specimen-${name}" width="500" height="280" src="${plate(name)}" alt="${alt}" ${preview ? 'loading="lazy"' : ""}>`;
}

export const ZH_NUM = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二", "十三"];
export const epName = (n: number) => (n === BONUS ? tr("番外篇", "Bonus episode") : tr(`第${ZH_NUM[n]}集`, `Episode ${n}`));

/** A button that switches to the other language. */
export function langSwitch(cls: string): string {
  const action = tr("Read in English", "切换到中文");
  return `<button type="button" class="lang-switch ${cls}" lang="${tr("en", "zh-CN")}" aria-label="${action}" title="${action}">
    <span lang="zh-CN">中</span><span lang="en">EN</span>
  </button>`;
}

// Keep short Chinese phrases together without maintaining a second set of titles.
export function displayTitle(ep: { number: number; title: string }): string {
  const split: Record<number, number> = { 2: 2, 3: 3, 5: 4, 9: 5, 10: 3, 12: 4, 13: 4, 14: 4 };
  const i = split[ep.number];
  if (lang() === "en" || !i) return ep.title;
  return `<span>${ep.title.slice(0, i)}</span><span>${ep.title.slice(i)}</span>`;
}

export const rosette = `<svg class="rosette" aria-hidden="true" viewBox="-21 -21 42 42" width="37" height="37" fill="none" stroke="currentColor" stroke-width="1.25">
  ${Array.from({ length: 18 }, (_, i) => `<path transform="rotate(${i * 20})" d="M0 -6Q-5 -12 0 -19Q5 -12 0 -6"/>`).join("")}
  <circle r="4.2" fill="currentColor" stroke="none"/></svg>`;
export const arrow = `<svg aria-hidden="true" width="23" height="16" viewBox="0 0 23 16" fill="none" stroke="currentColor" stroke-width="1.55"><path d="M1 8H21M14 1L21 8L14 15"/></svg>`;
export const clock = `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25"><circle cx="8" cy="8" r="6.2"/><path d="M8 4v4l3 1.8"/></svg>`;
export const contents = `<svg aria-hidden="true" width="19" height="17" viewBox="0 0 19 17" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M0 3H3M0 8.5H3M0 14H3M6 3H19M6 8.5H19M6 14H19"/></svg>`;
export const github = `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 16 16" fill="currentColor"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>`;
