// The home page: cover, prologue and course map. The hosted site also writes
// it into its entry pages when it is built (vite.config.ts), so a reader sees
// the cover and can start reading before any script has arrived.

import { arrow, contents, epName, github, langSwitch, plate, rosette } from "./book";
import { COURSE, HOME, REPO } from "./content/home";
import { courseMap, episodeList } from "./content/map";
import { BONUS, PLAN } from "./content/types";
import { filmLink, mobileFilms } from "./films";
import { lang, tr } from "./i18n";
import { available } from "./load";

/** The home page's markup for a reader who has finished the episodes in `done`. */
export function homePage(done: Set<number>): string {
  const l = lang();
  const home = HOME[l];
  const open = available();
  const next = PLAN.find((p) => open.has(p.number) && !done.has(p.number)) ?? PLAN[0];
  const start = done.size ? tr(`接着看${epName(next.number)}`, next.number === BONUS ? "Continue · Bonus" : `Continue · Ep. ${next.number}`) : tr("开始第一集", "Start episode 1");
  return `
<main class="home">
  <div class="masthead">
    <div class="brand">${rosette}${home.kicker}</div>
    <button class="contents" type="button">${contents}<span>${tr("课程目录", "Episodes")}</span></button>
    ${langSwitch("home-lang")}
    <a class="source" href="${REPO}" target="_blank" rel="noopener" aria-label="GitHub" title="${tr("源代码在 GitHub 上", "Source on GitHub")}">${github}</a>
  </div>
  <header class="cover">
    <div class="cover-page">
      <picture>
        <source media="(max-width: 820px)" srcset="${plate("jellyfish-narrow")}">
        <img src="${plate("jellyfish")}" width="1280" height="660" fetchpriority="high" alt="${tr("橙红色的钵水母，细长的触手随水飘动", "A vermilion jellyfish trailing long, fine tentacles")}">
      </picture>
      <div class="intro">
        <div class="eyebrow" lang="en">${tr("Four Billion Years", "An interactive course")}</div>
        <h1>${tr(COURSE.zh, "Four Billion <br>Years")}</h1>
        <p>${home.pitch}</p>
        <div class="actions">
          <div class="cover-links">
            <a class="start" href="#/ep/${next.number}" title="${next.title[l]}">${start}${arrow}</a>
            ${filmLink()}
          </div>
          <span>${home.meta}</span>
          ${mobileFilms()}
        </div>
      </div>
      <div class="plate-label">${tr("钵水母", "Jellyfish")}<i lang="la">Scyphozoa</i></div>
    </div>
  </header>
  <section class="prologue">
    <div class="foreword">${tr("引子", "Prologue")}</div>
    ${home.intro}
  </section>
  <section class="home-map" id="index" tabindex="-1">
    <h2>${tr("课程地图", "Course map")}</h2>
    <p class="map-note">${tr("全程约 10 小时，每集 40 到 55 分钟。", "About 10 hours in all, 40 to 55 minutes an episode.")}</p>
    ${courseMap(open, done)}
  </section>
  <nav class="home-list" aria-label="${tr("课程目录", "Episodes")}">${episodeList(open, done)}</nav>
</main>`;
}
