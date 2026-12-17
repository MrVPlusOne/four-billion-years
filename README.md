# 四十亿年: biology from first principles

A short, story-driven, semi-interactive biology course in Chinese and English,
built as one offline HTML file. Episodes live in `src/content/`, one file per
language (`ep1.ts`, `ep1-en.ts`): the English is written for English readers,
not translated line by line, but keeps the same bets (same ids), figures and
facts. Figures in `src/sims/` pick their labels with `tr(zh, en)` from
`src/i18n.ts`; the switch button re-renders the page in the other language.

- `npm run dev`: dev server.
- `npm run build`: type-check and build `dist/index.html`, a single self-contained file
  that opens by double-click.
- `node tools/shot.mjs '#/ep/1' shots/ep1 --reveal --full`: headless screenshot of the
  built file with page errors printed; `tools/interact.mjs` plays chosen figures.
- `node tools/lang-check.mjs shots`: checks the language switch and reports any Chinese
  left on the English pages; `node tools/figure-shots.mjs en 390 shots` screenshots
  every figure in one language at one width.
- `npx tsx tools/assembly-test.ts` and `tools/freerider-test.ts`: quick checks of the two
  simulation models without a browser.

Install with `NODE_ENV=development npm ci --include=dev` (agent shells set
`NODE_ENV=production`, which skips the build tools).
