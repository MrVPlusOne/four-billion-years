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
  that would show as text) and `tools/compat-check.mjs` (fails on functions and
  regular-expression features too new for the oldest browsers the course supports:
  Chrome 78, as in older Android WeChat, and Safari 14), and build `dist/index.html`, a
  single self-contained file that opens by double-click.
- `node tools/shot.mjs '#/ep/1' shots/ep1 --reveal --full`: headless screenshot of the
  built file with page errors printed; `tools/interact.mjs` plays chosen figures.
- `node tools/lang-check.mjs shots`: checks the language switch, reports any Chinese
  left on the English pages, and fails if template code or markup shows as text on any
  page in either language; `node tools/figure-shots.mjs en 390 shots` screenshots
  every figure in one language at one width.
- `node tools/playback-check.mjs` checks that play, pause, speed and single steps work
  during motion and while a picture holds for reading, including with reduced motion.
- `node tools/perf-check.mjs zh 390 [episodes]`: frame times of every figure at phone width
  with 4× CPU throttling (the performance budget in `docs/VISUAL-STYLE.md`).
- `npx tsx tools/assembly-test.ts` and `tools/freerider-test.ts`: quick checks of the two
  simulation models without a browser.

Install with `NODE_ENV=development npm ci --include=dev` (agent shells set
`NODE_ENV=production`, which skips the build tools).

### Narration preview

All fourteen episodes offer a guided lecture and a shorter read in both languages. The lecture
uses the article’s figures, controls and guesses.

The recordings are not included in this repository. You need nothing more to
propose a change to the text, the figures or the code: without the recordings,
every build shows the reading version. If you would like the audio, open a
GitHub issue to ask the author.

With the recordings, pair each script row in `src/content/lecture/` with its file.

| Script | Recording |
| --- | --- |
| `replicators.json` | `audio/<id>.mp3` |
| `replicators-en.json` | `audio/en/<id>.mp3` |
| `soup.json` | `audio/soup/<id>.mp3` and `audio/soup/en/<id>.mp3` |
| `battery.json` | `audio/battery/<id>.mp3` and `audio/battery/en/<id>.mp3` |
| `letters.json` | `audio/letters/<id>.mp3` and `audio/letters/en/<id>.mp3` |
| `origami.json` | `audio/origami/<id>.mp3` and `audio/origami/en/<id>.mp3` |
| `switches.json` | `audio/switches/<id>.mp3` and `audio/switches/en/<id>.mp3` |
| `symbiosis.json` | `audio/symbiosis/<id>.mp3` and `audio/symbiosis/en/<id>.mp3` |
| `shuffle.json` | `audio/shuffle/<id>.mp3` and `audio/shuffle/en/<id>.mp3` |
| `development.json` | `audio/development/<id>.mp3` and `audio/development/en/<id>.mp3` |
| `dimensions.json` | `audio/dimensions/<id>.mp3` and `audio/dimensions/en/<id>.mp3` |
| `learning.json` | `audio/learning/<id>.mp3` and `audio/learning/en/<id>.mp3` |
| `traitors.json` | `audio/traitors/<id>.mp3` and `audio/traitors/en/<id>.mp3` |
| `tools.json` | `audio/tools/<id>.mp3` and `audio/tools/en/<id>.mp3` |
| `duet.json` | `audio/duet/<id>.mp3` and `audio/duet/en/<id>.mp3` |

Episode 1 has separate scripts with the clip ID, article anchor and spoken
words. The other lessons share a row across languages. Each row gives the ID,
anchor, picture, two titles and two scripts, with Mandarin first in each pair.

The `-timing.json` and `-en-timing.json` files give clip lengths in seconds,
then pairs of seconds and character offsets for caption breaks. Check these
against the recording after any retake. Picture changes and demonstrations
live in `episode-<number>.ts` (also `boards.ts` and `demos.ts` for episode 1).
`<name>-turns.json` lists where the lecture stops for the listener to try a figure.
An `@name:step` cue borrows the article’s own interactive figure. See the
[lecture guide](docs/LECTURES.md) for planning, timing and playback checks.

With the recordings in place, use `VITE_LECTURES=1 npm run build:web` for
the hosted course with lectures. This keeps the site's existing reader
progress, answers and search indexing. With neither flag set, or
when the audio directory is absent, the course opens for reading only.

For an isolated preview, use `VITE_BETA=1 npm run dev` or
`VITE_BETA=1 npm run build` followed by `node tools/lecture-check.mjs`.
A hosted preview also needs its own `COURSE_BASE`. The preview flag enables
lectures, separates browser storage and asks search engines to skip the site.
Use `VITE_BETA=0 node tools/lecture-check.mjs <site-url>` to exercise a
hosted lecture build with the public site's storage keys.

## Films

The first three episodes also exist as films for YouTube, in both languages: 4K, 60
frames a second, painted frame by frame from `src/film/`. Each film is a folder with a
`script.json` (the spoken lines) and one file per shot. The site does not include them.

    npx vite build -c film/vite.config.ts                    the page that paints the shots
    python film/build.py <film> zh <recordings> <builds>     clock and voice track
    python film/music.py <builds>/<film>-zh                  music
    node film/render.mjs <builds>/<film>-zh <out>            the picture
    python film/captions.py <builds>/<film>-zh <srt> <chapters>
    node film/thumbnails.mjs <out>                           thumbnails, from `src/film/thumbs/`

`film/STYLE.md` says how a shot is painted. The encoder keeps to four reference frames:
with six, Apple's decoder garbled the 4K pictures while others played them well, so
check a finished film with the decoder its viewers will use.

`src/film/shorts/` holds one-minute upright films for YouTube Shorts, each leading to
an episode. They are built the same way, as the film `shorts/<name>`:

    python film/build.py shorts/edges en <recordings> <builds>
    python film/shorts_music.py <builds>/shorts/edges-en     music and sounds
    node film/render.mjs <builds>/shorts/edges-en <out> --tall
    node film/short-covers.mjs <builds>/shorts/edges-zh <out>      covers in three shapes (Mandarin)
    node film/painted-covers.mjs <out> family                      a cover painted on its own (src/film/shorts/covers/)

With `zh` for `en` they speak Mandarin. Its script is written for the ear, so its lines run
differently, and the pictures follow the phrases of the language spoken.

## Hosting

`npm run build:web` builds the hosted site into `dist-web/`: a Chinese entry at the base
path and an English one under `en/`, sharing hashed script and style files (no inline
script, so the server can send a strict CSP). Each entry page already contains the cover,
prologue and course map, so they show before any script arrives; each episode and each
figure is its own file, downloaded when it is needed. Each entry carries its own link-preview
tags; `COURSE_SITE` and `COURSE_BASE` (default `https://ottercopus.com` and
`/fourbillion/`) set where it lives. The preview images in `web-public/` come from
`node tools/og-images.mjs` (run after `npm run build`).

- `node tools/og-check.mjs https://ottercopus.com/fourbillion/` checks the hosted pages as
  link-preview crawlers and browsers see them.

The hosted site counts readers without cookies: each time a page or episode is shown it
requests an empty `hit?e=<episode>&l=<language>` from its own server (the first one also
says how many milliseconds the reader waited: `p` until the page first showed, `w` until the
course was ready). The first time a reader reaches a section, a bet or one of the opening's
figures it requests `hit?e=<episode>&m=<which>&i=<its order on the page>` (it never says what
they bet), and when the page is left or put away,
`hit?e=<episode>&t=<seconds on screen>&a=<seconds active>&r=<furthest section>&n=<last section>`
(active: the reader scrolled, tapped, clicked or typed in the last 45 seconds), so the access log
shows which episodes are read, for how long and how far. In episodes with both modes,
`hit?e=<episode>&mode=listen` is sent when audio starts playing and `mode=read` when the
article opens, including a saved reading preference. Each is sent once per episode per
page load. Opening the choice screen alone counts toward neither mode. The offline file
sends nothing.

## License

Course text and figures (`src/content/`, `src/sims/`, `src/plates/`, `web-public/`) are
licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/);
the rest of the code under the MIT License. See `LICENSE`.
