// Tiny authoring helpers for episode text. Episodes are written as HTML
// template strings; these helpers keep the special pieces short to write.
// Each episode file is in one language, so it asks for helpers in that
// language: `const { t, bet, sim, story, bridge } = markup("en")`.

import type { Lang } from "../i18n";

export interface BetOption {
  label: string;
  /** What the course says back when this option is picked. */
  reply: string;
}

const LABELS = {
  zh: { bet: "押一个", skip: "不猜了，直接看", bridge: "它像什么，又不像什么", paper: "原论文：", fiction: "虚构", found: "这一幕找到的" },
  en: { bet: "Place a bet", skip: "Skip the guess, just show me", bridge: "What it is like, and where the comparison breaks", paper: "Original paper: ", fiction: "Fiction", found: "What this act found" },
};

export function markup(lang: Lang) {
  const L = LABELS[lang];
  return {
    /**
     * A word with a hover note that only this episode needs. Terms used across the
     * course belong in glossary.ts, which marks them by itself.
     */
    t(word: string, note: string): string {
      return `<span class="term" tabindex="0" data-note="${attr(note)}">${word}</span>`;
    },

    /**
     * A playful bet before a reveal: pick an option, get a reply to that pick,
     * then the reveal opens. Nothing is scored. Ids are shared by both
     * languages, so a bet made in one is remembered in the other.
     */
    bet(id: string, question: string, options: BetOption[], reveal: string): string {
      const opts = options.map((o, i) => `<button type="button" class="bet-opt" data-i="${i}">${o.label}</button>`).join("");
      const replies = options.map((o, i) => `<div class="bet-reply" data-i="${i}" hidden>${o.reply}</div>`).join("");
      return `<div class="bet" data-bet="${id}">
    <div class="bet-q"><span class="bet-tag">${L.bet}</span>${question}</div>
    <div class="bet-opts">${opts}</div>
    ${replies}
    <button type="button" class="bet-skip">${L.skip}</button>
    <div class="bet-reveal" hidden>${reveal}</div>
  </div>`;
    },

    /**
     * Links the words that mention a famous recent experiment to its original paper,
     * by DOI; `cite` ("Briney et al., Nature 2019") shows on hover. Not inside a bet's
     * question or options.
     */
    paper(text: string, doi: string, cite: string): string {
      return `<a class="paper" href="https://doi.org/${doi}" target="_blank" rel="noopener" title="${attr(L.paper + cite)}">${text}</a>`;
    },

    /** An interactive figure, mounted when the page is shown. */
    sim(name: string, caption: string, data: Record<string, string> = {}): string {
      const extra = Object.entries(data)
        .map(([k, v]) => ` data-${k}="${attr(v)}"`)
        .join("");
      return `<figure class="sim" data-sim="${name}"${extra}><figcaption>${caption}</figcaption></figure>`;
    },

    /** A side story, set apart from the main line (a discovery, a real experiment). */
    story(title: string, body: string): string {
      return `<aside class="story"><div class="story-title">${title}</div>${body}</aside>`;
    },

    /**
     * An invented scene, in a box of its own so that nobody takes it for part of
     * the course: `when` it is set, its title and the story.
     */
    fiction(when: string, title: string, body: string): string {
      return `<aside class="fiction"><div class="fiction-title"><span>${L.fiction} · ${when}</span>${title}</div>${body}</aside>`;
    },

    /** What an act of the long bonus episode found, as the one line to carry on to the next. */
    found(line: string): string {
      return `<div class="found"><span>${L.found}</span><p>${line}</p></div>`;
    },

    /** An analogy from engineering or everyday life, with where it holds and where it breaks. */
    bridge(body: string): string {
      return `<aside class="bridge"><div class="bridge-title">${L.bridge}</div>${body}</aside>`;
    },
  };
}

function attr(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
