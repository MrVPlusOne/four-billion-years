# 四十亿年: biology from first principles

A short, story-driven, semi-interactive biology course in Chinese and English,
built as one offline HTML file. Episodes live in `src/content/`, one file per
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

- `deploy/package.sh` builds and packs the site, its nginx snippet (from
  `deploy/nginx-site.conf.template`) and the installers, and prints the tarball and its
  sha256.
- `deploy/install-vm.sh <tarball> <sha256>`, as root on the server, detached
  (`systemd-run --unit=course-deploy --collect /bin/bash ...`): backs up, installs the
  files and the snippet next to the existing apps' snippets, validates and reloads nginx,
  checks the live pages, compares other paths' headers before and after, and rolls
  everything back if any step fails. `deploy/rollback-vm.sh <backup dir>` undoes a
  successful deploy.
- `node tools/og-check.mjs https://ottercopus.com/fourbillion/ [127.0.0.1:8443]` checks the
  pages as link-preview crawlers and browsers see them; the second argument points it at a
  local rehearsal nginx (the installer takes `NGINX_ETC`, `WEBROOT`, `BACKUPS`, `PORT`,
  `NGINX_CMD` and `RELOAD` for that).
