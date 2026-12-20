# 四十亿年 · Four Billion Years

A short, story-driven, semi-interactive biology course from first principles, in
Chinese and English. Read it at https://ottercopus.com/fourbillion/ (中文) or
https://ottercopus.com/fourbillion/en/ (English).

Found a mistake? Open an issue, or send a pull request: each episode's text is one
file per language in `src/content/`.

## How it is built

The course builds into one offline HTML file. Episodes live in `src/content/`, one file per
language (`ep1.ts`, `ep1-en.ts`): the English is written for English readers,
not translated line by line, but keeps the same bets (same ids), figures and
facts. Figures in `src/sims/` pick their labels with `tr(zh, en)` from
`src/i18n.ts`; the switch button re-renders the page in the other language.

- `npm run dev`: dev server.
- `npm run build`: type-check, run `tools/content-check.mjs` (fails on template code
  that would show as text), and build `dist/index.html`, a single self-contained file
  that opens by double-click.
- `node tools/shot.mjs '#/ep/1' shots/ep1 --reveal --full`: headless screenshot of the
  built file with page errors printed; `tools/interact.mjs` plays chosen figures.
- `node tools/lang-check.mjs shots`: checks the language switch, reports any Chinese
  left on the English pages, and fails if template code or markup shows as text on any
  page in either language; `node tools/figure-shots.mjs en 390 shots` screenshots
  every figure in one language at one width.
- `node tools/perf-check.mjs zh 390 [episodes]`: frame times of every figure at phone width
  with 4× CPU throttling (the performance budget in `docs/VISUAL-STYLE.md`).
- `npx tsx tools/assembly-test.ts` and `tools/freerider-test.ts`: quick checks of the two
  simulation models without a browser.

Install with `NODE_ENV=development npm ci --include=dev` (agent shells set
`NODE_ENV=production`, which skips the build tools).

## Hosting

`npm run build:web` builds the hosted site into `dist-web/`: a Chinese entry at the base
path and an English one under `en/`, sharing hashed script and style files (no inline
script, so the server can send a strict CSP). Each entry carries its own link-preview
tags; `COURSE_SITE` and `COURSE_BASE` (default `https://ottercopus.com` and
`/fourbillion/`) set where it lives. The preview images in `web-public/` come from
`node tools/og-images.mjs` (run after `npm run build`).

- `node tools/og-check.mjs https://ottercopus.com/fourbillion/` checks the hosted pages as
  link-preview crawlers and browsers see them.

The hosted site counts readers without cookies: each time a page or episode is shown it
requests an empty `hit?e=<episode>&l=<language>` from its own server, and when the page is
left or put away, `hit?e=<episode>&t=<seconds on screen>&a=<seconds active>&r=<furthest section>&n=<last section>`
(active: the reader scrolled, tapped, clicked or typed in the last 45 seconds), so the access log
shows which episodes are read, for how long and how far. The offline file sends nothing.

## License

Course text and figures (`src/content/`, `src/sims/`, `src/plates/`, `web-public/`) are
licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/);
the rest of the code under the MIT License. See `LICENSE`.
