# 四十亿年: biology from first principles

A short, story-driven, semi-interactive biology course in Chinese, built as one
offline HTML file. Episodes live in `src/content/`, interactive figures in
`src/sims/`.

- `npm run dev`: dev server.
- `npm run build`: type-check and build `dist/index.html`, a single self-contained file
  that opens by double-click.
- `node tools/shot.mjs '#/ep/1' shots/ep1 --reveal --full`: headless screenshot of the
  built file with page errors printed; `tools/interact.mjs` plays chosen figures.
- `npx tsx tools/assembly-test.ts` and `tools/freerider-test.ts`: quick checks of the two
  simulation models without a browser.

Install with `NODE_ENV=development npm ci --include=dev` (agent shells set
`NODE_ENV=production`, which skips the build tools).
