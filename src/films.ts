import { lang, tr } from "./i18n";

const hosted = import.meta.env.MODE === "web" || import.meta.env.SSR || import.meta.env.DEV;
const bilibili = "https://space.bilibili.com/3707003755039387/lists/5208620?type=series";
const youtube = "PLYr6O74gVIeg";
const bilibiliVideo = (id: string) => `https://www.bilibili.com/video/${id}/`;

// Add each film here when it goes public. The two editions can launch separately.
const films: Record<number, { zh?: string; en?: string }> = {
  1: { zh: "BV1D5UQzeEuq", en: "Uh01CI0fPK4" },
  2: { zh: "BV1SVUQzNEeF", en: "_B1Q2i7wPkk" },
  3: { zh: "BV1LoSnzbExT", en: "160545f4wSA" },
};

/** The series on the cover, or the matching film on an episode's opening page. */
export function filmLink(episode?: number): string {
  if (!hosted) return "";
  const id = episode && films[episode]?.[lang()];
  if (episode && !id) return "";
  const href = id
    ? tr(bilibiliVideo(id), `https://www.youtube.com/watch?v=${id}&amp;list=${youtube}`)
    : tr(bilibili, `https://www.youtube.com/playlist?list=${youtube}`);
  const label = id ? tr("在 B 站看本集", "Watch on YouTube") : tr("B 站看影片", "YouTube playlist");
  return `<a class="film-link" href="${href}" target="_blank" rel="noopener noreferrer">
    <svg aria-hidden="true" width="20" height="16" viewBox="0 0 20 16" fill="none">
      <rect x="1" y="1" width="18" height="14" rx="3" stroke="currentColor" stroke-width="1.5"/>
      <path d="M8 4.5 14 8l-6 3.5Z" fill="currentColor"/>
    </svg>${label}<svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M2 10 10 2M3 2h7v7" stroke="currentColor" stroke-width="1.5"/>
    </svg></a>`;
}

/** Bilibili redirects the series to the channel on phones. Individual links still open the films. */
export function mobileFilms(): string {
  if (!hosted || lang() !== "zh") return "";
  const links = Object.entries(films).map(([n, { zh }]) => zh
    ? `<a href="${bilibiliVideo(zh)}" target="_blank" rel="noopener noreferrer">第 ${n} 集</a>` : "");
  return `<nav class="film-episodes" aria-label="B 站单集直达">B 站直达${links.join("")}</nav>`;
}
