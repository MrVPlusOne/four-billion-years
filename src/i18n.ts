import { storageKey } from "./storage";
// The reading language. The course is written twice, in Chinese and in
// English; switching re-renders the page, so figures read the language once
// when they are drawn.

export type Lang = "zh" | "en";

const KEY = storageKey("lang");

// On the web each language has its own entry page, which says which language
// it is; the page a reader arrived at wins over a choice saved earlier. The
// offline file has one page and uses the saved choice. When the hosted site
// is built, the home page is written without a page or browser
// (home-page.ts), and the build sets the language.
const page = typeof document === "undefined" ? undefined : document.documentElement;
let current: Lang = pageLang() ?? saved() ?? "zh";
if (page) page.lang = htmlLang(current);

export function lang(): Lang {
  return current;
}

export function setLang(l: Lang): void {
  current = l;
  if (page) page.lang = htmlLang(l);
  try {
    localStorage.setItem(KEY, l);
  } catch {
    // Private browsing or file:// restrictions: the choice just isn't kept.
  }
}

/** Picks the Chinese or English text for the current language. */
export function tr(zh: string, en: string): string {
  return current === "zh" ? zh : en;
}

function pageLang(): Lang | null {
  const v = page?.dataset.lang;
  return v === "zh" || v === "en" ? v : null;
}

function saved(): Lang | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "zh" || v === "en" ? v : null;
  } catch {
    return null;
  }
}

function htmlLang(l: Lang): string {
  return l === "zh" ? "zh-CN" : "en";
}
