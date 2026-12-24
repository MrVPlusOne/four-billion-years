# Writing an episode of 四十亿年 / Four Billion Years

Read this before writing or changing an episode. Episodes 1 and 2 (`src/content/ep1.ts`,
`ep2.ts` and their `-en` twins) are the worked examples: copy their shape, tone and
markup. `docs/COURSE-PLAN.md` says what each episode covers and how it hands over to
the next.

## Who it is for and what matters most

- The reader did science at school and has forgotten the biology. Smart, curious, no
  patience for school. Don't assume any profession (not AI, not medicine) and don't
  write for one.
- **Fun and wanting to read on come first.** If a passage feels like a lecture,
  a textbook or a test, rewrite it. Open with something strange and concrete; keep a
  question hanging; end each act and each episode with a pull into the next.
- **Why, never what to memorize.** Every fact should fall out of a rule (physics,
  chemistry, the replicator arithmetic of episode 1) or out of history (a path taken
  that could not be undone). Names and terms only when they earn their place.
- **One storyline.** Replicators, their alliances and betrayals, and the physical
  limits they live within. Call back to earlier episodes by name ("the free riders of
  episode 1", "the turbine of episode 2") and set up later ones. Each episode opens
  by picking up the question the previous one ended on, and ends on the question the
  next one opens with (the exact hand-over lines are in `COURSE-PLAN.md`).

## Shape of an episode

Episode object (`src/content/types.ts`): `opening`, 4 or 5 `acts`, `ending`, `keep`
(one sentence), `caveats`, `sources`. Aim for 40 to 55 minutes of reading and playing.

- **Opening:** a phenomenon the reader can see or try, a bet on it, and only then the
  question of the episode. No "in this episode we will learn".
- **Acts:** each act has one idea. Prose paragraphs of 2 to 5 sentences. Bold the one
  sentence per act the reader should carry away (`<strong>`), not more.
- **Ending:** resolves the episode's thread and opens the next episode's question. The
  last line names the next episode in bold, like episode 2's
  `下一集：<strong>你为什么要呼吸</strong>`.
- **keep:** one sentence, the whole episode in one breath.

## Bets (`bet()`)

The user singled these out as the best part: "high entropy", things they learned from.
A good bet:

- asks for a number, a direction or an outcome the reader can't look up in their
  head, where the plausible answers differ wildly (bacteria outweigh the Earth in 2
  days; 45% of DNA is transposons; a protein is hit a trillion times a second);
- has 2 to 4 options that are each tempting, with a short, kind, specific reply to
  each (never "wrong!"; the correct one says "押中了。" / "You called it.");
- reveals with the answer first, then why, then usually a figure to play with.

About 5 to 8 bets per episode. Never quiz the reader on something the episode just
told them; bets come *before* the explanation.

Don't let anything else give the answer away: the heading above a bet names the
scene, not the result ("塔斯马尼亚的恶魔", not "会传染的癌"), and the home page and
earlier episodes don't state it. Every wrong reply says why that option was tempting.
Vary where the winning option sits, and sometimes make the most extreme option wrong.
Options are written once in a fixed order, because saved picks store their index; to
show them in another order, add the bet to `src/content/bet-order.ts`, which reorders
both languages the same way. Never reorder or delete options in the episode files
once readers may have picked one; append new ones at the end.

## Pictures and animations

The user asks for pictures wherever text alone is not intuitive, and for animations of
processes: "show the process, not just the result" (feedback on the bubble figure).
Plan 4 to 6 figures per episode, a mix of:

- **mechanism animations** (a motor walking, a turbine turning, a neck stretching):
  they loop by themselves or with a play button; label the parts on the canvas;
- **playable models** with one or two sliders where the surprise lives (error rate,
  population size, distance);
- **static diagrams** as inline SVG for anatomy-like things (see `retina.ts`).

When a model shows an outcome built from many small events, make the events visible
(slow motion, highlight one individual, count what happens), as the bubble figure in
episode 2 now does.

**Teach a complex mechanism in the figure, not before it.** Prose can't show a spatial
or step-by-step process well, and a reader who first gets it as a paragraph, then a demo
that only shows the result, ends up understanding neither. So the first explanation
happens inside the figure: one press per step, one sentence of narration at that step,
in the episode's own words. The text before the figure only says what to look for, and
doesn't repeat what the steps will say. When one figure can't hold it all, split it into
stages with the text between them. Good examples: episode 9's organizer, episode 11's
V(D)J, nerve impulse and Hebb figures. Nothing that plays once should run before the
reader is looking at it (`docs/VISUAL-STYLE.md`, Motion).

**Every animation that needs explaining has a step button.** Wherever each step of an
animation needs its own explanation and a careful look, the reader can always advance it
one step at a time, with that step's sentence, whatever else it offers (autoplay, a fast
"run many" stage, a speed toggle). A fast random search, a race or a replay counts too:
give it a "one at a time" button (one landing, one jump) beside "run on". Continuous
simulations whose point is the overall pattern (a drifting population, diffusing
particles, a Galton board) don't need one.

Figures are `src/sims/<name>.ts` exporting `mount(el, data)`; they register by file
name and are placed with `sim("<name>", caption, {data})`. Use `src/sims/lib.ts`
(`stage`, `animate`, `playButton`, `slider`, `segmented`, `readout`, `lineChart`,
`randn`, `fmtLength`, `fmtDuration`). Rules:

- every on-canvas or control string goes through `tr(zh, en)` from `src/i18n.ts`;
- give `stage()` a `narrowAspect` and check at 390 px width: labels must not collide or
  clip (shorten the English, wrap, or move labels on narrow screens: `w < NARROW`);
- colours from CSS variables via `css("--accent")` etc. where one fits;
- `animate()` only runs while the figure is on screen; keep frames cheap;
- a figure name must be new: check `ls src/sims` first.

## Language

Each episode is written twice, as two files sharing bet ids, figures and facts:

- **Chinese (`epN.ts`):** plain 白话, short sentences, warm and a little playful.
  Standard Chinese terms without English glosses; add the English in brackets only
  for technical terms whose English is what people actually use (转座子（transposon）,
  适应度（fitness）, 脂双层（lipid bilayer）). People's names in Chinese in the text
  (施皮格尔曼), original names in the references.
- **English (`epN-en.ts`):** written for English readers, not translated line by line.
  English names and terms (Sol Spiegelman, error threshold). Same bets, same numbers,
  same figures; the figure labels come from `tr()`.
- Both: no "—" with spaces around it; use a colon or a comma. Avoid teleology ("the
  cell wants to", "in order to") unless you then unpack it; selection explains,
  intention doesn't. Don't write hypotheses as facts: say "可能" / "probably", and put
  the caveat in `caveats`.

Markup helpers come from `markup("zh")` / `markup("en")`: `bet`, `sim`, `story` (one
discovery story per act at most), `bridge` (an everyday analogy and where it breaks;
rarely), `fiction` (an invented scene, boxed so it can't be taken for
part of the course; never mark invention with a sentence alone), `found` (what an act
found, for the long bonus episode), `paper` and `t` (below).

## Hover notes and paper links

Hover notes (the dotted-underline words) follow one rule across the course:

- **Which terms.** A term gets a note if a reader who has forgotten school biology
  couldn't explain it in a sentence: organs and hormones (甲状腺, 胰岛素), molecules (ATP,
  氨基酸), cell parts (线粒体), processes (扩散) and the course's own names (复制者, 涡轮).
  Everyday words don't (细胞, DNA, 基因, 蛋白质, 病毒, 细菌, 血液), except where the course
  first defines one.
- **Where.** At the first use of the term in every act, opening and ending included, so a
  reader who jumps to an act, or starts at a later episode, can still follow. A concept
  from an earlier episode gets its note again, and the note says which episode explains it.
- **How.** Course-wide terms live in `src/content/glossary.ts` (both languages, the forms
  as they appear in the text, and the episode that explains each). The page marks them by
  itself, so episode files just write the word. Add a new term there, not in the episode.
  `t(word, note)` is only for a note one episode needs (a word used in a special sense);
  repeats of it within an act are dropped too.
- **Notes never answer a bet.** Notes appear before bets, sometimes episodes earlier, so a
  note says what a thing is, never a number, result or mechanism a bet asks about (the
  membrane note doesn't say "two layers" because episode 2 bets on it). Notes are left out
  of bet questions, options and replies; a bet's hidden reveal is its own stretch.

`paper(text, doi, cite)` links the words that mention a famous recent experiment (roughly
the last twenty years) to its original paper, for example
`${paper("2019 年的一项研究", "10.1038/s41586-019-0879-y", "Briney et al., Nature 2019")}`.
Only a handful, one or two an episode; historical classics (Mendel, Spemann, Anfinsen)
don't need one. Put the same DOI link in the reference entry, and keep links out of bet
questions and options.

## Facts, caveats and sources

- Check every number and story against a primary source or a standard reference
  (BioNumbers for cell numbers). Round honestly ("about", "大约").
- `caveats`: everything a careful biologist would put a question mark on, tagged
  `hypothesis`, `debated`, `mainstream`, `estimate` or `simplified` (the figures are
  always `simplified`). No labels in the running text.
- `sources`: full citations, with a short note in brackets on what each supports
  (Chinese notes in `epN.ts`, English in `epN-en.ts`).

## Checks before you hand over

```
npx tsc --noEmit && npm run build        # the build fails on `${...}` in a plain "..." string or markup in a hover note
node tools/lang-check.mjs shots          # no Chinese left on English pages, figures mount, no page errors, no template code or markup shown as text (both languages)
node tools/figure-shots.mjs en 390 shots 3,4 # every figure of episodes 3 and 4 at phone width; look at them
node tools/figure-shots.mjs zh 1280 shots 3,4
node tools/anim-shots.mjs zh 1280 shots 5:<sim>:6   # one figure after it has run 6 s
```

`lang-check` covers every episode; `figure-shots` takes a list. Look at the screenshots yourself;
a figure that mounts can still be unreadable.

## Shared files

Don't edit `src/main.ts`, `src/sims/lib.ts`, `src/styles.css`, `src/content/types.ts`,
`markup.ts`, `map.ts` or `home.ts`: ask the owner instead (it is usually a small
change). Put helpers you need in your own file (`src/sims/<name>-kit.ts`) and
episode-specific CSS in `src/content/epN.css`, imported from your episode file.
