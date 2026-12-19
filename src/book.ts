// Decoration and typesetting shared by the cover and episode pages.
import { lang, tr } from "./i18n";
import type { Episode } from "./content/types";

const art = import.meta.glob<string>(["./plates/*.webp", "!./plates/paper.webp", "!./plates/jellyfish-streamers.webp"], {
  eager: true,
  import: "default",
  query: "?url",
});
export const plate = (name: string) => art[`./plates/${name}.webp`];

const specimens = [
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

// Keep short Chinese phrases together without maintaining a second set of titles.
export function displayTitle(ep: Episode): string {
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
