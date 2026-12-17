# Visual style and figure audit

One look for all 75 figures, the home map and the finale, so the course feels like one
book and not 75 demos. Read it with `docs/WRITING.md`. The shared kit is
`src/sims/lib.ts` (stage, animate, controls, colours) and `src/styles.css` (figure
chrome); use it instead of writing your own.

## What a good figure is

1. **One idea, visible in three seconds.** Someone glancing at it should see what is
   being compared or what is moving before reading any label. Cut everything that
   doesn't serve that idea.
2. **It shows the process, not only the result** (the user's explicit ask): things
   move, split, bind or flow the way the text says they do, at a pace the eye can follow.
3. **Accurate.** Beauty never bends the biology. If a stylization could mislead, label
   it ("示意" / "schematic") in the caption and keep the caveat in the episode.
4. **Ambitious and crafted.** Aim for figures that make the reader stop and look, not
   for a clean but incremental tidy-up. Shading, gradients, subtle glow, depth and soft
   shadows are welcome when they make an object more real (a cell's volume, a membrane's
   thickness, light on a leaf) or an idea clearer (what is active, what is in front). Three
   things stay fixed: labels readable, the colour meanings below kept, and the performance
   budget passing. Precision still matters as much as richness: alignment, spacing, easing,
   consistent sizes. What doesn't belong is effect without meaning, or a busy background
   behind the thing the reader should watch.

## Palette and colour meanings

Use the `C` colours in `lib.ts` (or `css("--name")`), never hex values. `C` follows the
page's CSS variables (`--proton`, `--selfish`, `--green`, `--membrane`, `--blue`, `--gold`,
`--machine`, `--water`, `--dead`, the inks, `--paper`), so when the page palette is tuned
for the natural-history look, every figure follows. The hex values below are the
defaults. The same thing has the same colour in every episode; a figure that needs
another colour adds it to `lib.ts` with a meaning, not as a one-off hex.

| Meaning | Colour | Variable |
|---|---|---|
| Protons (H⁺) in every membrane and energy figure | burnt orange `#d16026` | `--proton` (`C.proton`) |
| The selfish or rogue type in selection figures (free riders, selfish mitochondria, cancer clones, transposons) | brick red `#ad392c` | `--selfish` (`C.selfish`) |
| Two reporters read side by side (fluorescent proteins) | cyan `#2496ad` and yellow `#c9b51e` | `--reporter-a`, `--reporter-b` |
| Cooperators, healthy or normal cells, the "good" variant | green `#3d8b5a` | `--green` (`C.ok`) |
| Membranes, electrons, water-loving heads, oxygen flow | blue `#2f6db5` | `--blue`, `--membrane` |
| ATP and energy currency, sugar, light energy | gold `#d9a520` | `--gold` (`C.energy`) |
| Proteins and molecular machines (ribosomes, motors, enzymes) | slate `#6b7f95` | `C.machine` |
| DNA and RNA strands; letters | ink on pale; highlight the letters being read with a blue fill | `--ink`, `--blue` |
| Water and the cell's inside as a background | very pale blue `#eef5f8` | `--water` |
| Dead, inactive, switched-off | warm grey `#b9b4ad` | `--dead` |
| Text, outlines | `--ink`, `--ink-soft`; secondary text `--muted` | |
| Course parts (map, list only) | `--act1` … `--act5` | |

Rules:
- Protons (burnt orange) and the selfish type (brick red) are distinct colours, but close:
  avoid showing both in one figure, and if both must appear, label each.
- The page's `--accent` is a UI colour (links, selected buttons, highlights), not a meaning:
  don't use it for protons or the selfish type.
- At most four colours with meaning in one figure, plus ink and greys. Every meaning
  colour is named once in the figure (a small legend or a label next to the thing).
- Colour is never the only carrier: pair it with shape, position or a label, so the
  figure works for colour-blind readers (red-orange versus green also differ in
  lightness; keep that difference).
- Backgrounds: paper (`--paper`) or water (`--water`) only.

## Typography

- Canvas text uses `FONT` from `lib.ts` (the page's `--figure-font`, or the sans stack);
  never a second family.
- Sizes: labels 12 px, key labels and numbers that are the point 14–16 px semibold, small
  notes 11 px. Never below 11 px at 390 px width.
- Text colour: `--ink` or `--ink-soft` for anything the reader needs; `--muted` only for
  secondary notes at 12 px or larger.
- Numbers that change: use tabular figures (`ctx.font = "... tabular-nums"` is not
  available on canvas, so right-align or reserve width to keep them from jittering).
- Labels sit next to what they name, horizontally, never rotated except axis titles.
  Avoid overlaps at 390 px: stagger, shorten, or move labels into the caption.

## Shared drawing pieces in `lib.ts`

- `label(ctx, text, x, y, {size, weight, color, align, halo})`: course type, with a paper
  halo so labels stay readable over lines and dots.
- `arrow(ctx, x1, y1, x2, y2, color, width)`: the one arrow style.
- `legend(ctx, items, x, y, maxW)`: a legend line that wraps on phones; returns its height.
- `stepText(i, n)` and `stepDots(ctx, i, n, x, y)`: where a step-through is.
- `C`, `easeInOut`, `reducedMotion`, `circle`, `mix`, `lineChart`, plus the controls.
- `stage()` gives every canvas `role="img"` and the figure's caption as its description.

## Lines, shapes, space

- Outlines 1.5 px; emphasis 2.5–3 px; membranes 4 px; arrows 1.5 px with small open heads.
- Rounded joins and caps. Corner radius 6 px on boxes, pills for tokens.
- Leave a 10–12 px margin inside the canvas edge; nothing touches the edge.
- Use the same drawing for the same object across episodes (a ribosome, a membrane, a
  cell, a protein blob). If your block introduces a better drawing of a shared object,
  tell the owner so the other blocks can match it.

## Motion

- Ease everything that changes state (`easeInOut` from `lib.ts`): 200–400 ms for UI
  responses, 400–800 ms for a step in a step-through. Constant speed only for
  physical drift and diffusion.
- Random motion looks random but calm: small steps, no flicker. A thing the reader
  should follow can be marked (a ring, a slightly larger size) and moves a little slower.
- One motion focus at a time; everything else holds still or moves gently.
- Under `prefers-reduced-motion`, figures don't autoplay (`playButton` already
  handles this) and step-throughs jump without tweening (`reducedMotion()`).

## Controls and step-throughs

- Use the kit: `playButton`, `button`, `slider`, `segmented`, `readout`. Don't style
  your own buttons.
- Order: play/pause first, then step or reset, then choices. At most two rows on a phone.
- Labels are verbs or states the reader understands (「读一组」, "Add sugar"), not
  internal names. Both languages through `tr()`.
- A step-through shows where you are (step 3 of 5) and what just happened in the
  `readout` line under the figure, in one short sentence.
- The readout says what to notice now; the `figcaption` says what the figure is, in one
  or two sentences. Long instructions don't belong in either: if the reader needs them,
  the figure isn't clear enough yet.
- Every control works by touch and keyboard; touch targets are at least 40 px tall.

## Phone layout (390 px) and desktop (1280 px)

- Check both widths in both languages (`tools/figure-shots.mjs`, `tools/anim-shots.mjs`).
- Use `stage(..., aspect, maxH, onResize, narrowAspect)` so narrow screens get a taller
  shape instead of tiny text. No horizontal scrolling, no text below 11 px.
- English labels run longer than Chinese: test English on the phone first.

## Accessibility

- Text contrast at least 4.5:1 against its background (ink and ink-soft pass on paper,
  water and card; muted passes only at 12 px and up for secondary text).
- The canvas has `role="img"` and an `aria-label` saying what it shows (the kit's
  `molecularFigure` does this; `stage` callers add it).
- The `readout` line carries the current state in words, so the figure can be followed
  without seeing the colours.

## Performance budget

Smooth (no visible stutter) on an ordinary phone: the check is Chromium with 4× CPU
throttling at 390 px (`tools/perf-check.mjs`).
- Animate only through `animate()`, which sleeps while the figure is off screen.
- Per frame: no DOM reads or writes except the readout (and only when its text
  changes); build gradients, paths and arrays once and reuse them. `shadowBlur` and
  `filter` are expensive on canvas: use them on a static layer drawn once into a cached
  canvas, or on a handful of objects, never on every particle; check with `perf-check`.
- Particles: at most about 400 moving dots on a phone, 1000 on desktop (use
  `s.w < NARROW` to pick); simulations step at a fixed rate, independent of frame rate.
- `stage` caps the device pixel ratio at 2; don't create extra full-size canvases
  unless you cache static layers in them.
- No libraries, no web fonts, no images over 50 KB; inline SVG or canvas drawing only.

## Audit rubric

Before changing a figure, score it 1–5 on each line, and record the scores and what you
changed (or why you kept it) in `docs/figure-audit/<block>.md`, one table row per figure.

| | 1 | 5 |
|---|---|---|
| **Clarity** | the reader has to read the caption to know where to look | the idea is visible in three seconds |
| **Process** | shows only an end state | the mechanism visibly happens |
| **Accuracy** | a stylization could mislead | faithful, with schematic parts labelled |
| **Craft** | uneven sizes, overlaps, raw colours | aligned, consistent, palette and type as above |
| **Phone** | cramped, clipped or tiny at 390 px | as clear on a phone as on a desktop |
| **Motion** | jerky, too fast, or too much at once | eased, one focus, calm |
| **Performance** | stutters under 4× throttling | smooth |
| **Consistency** | its own look | looks like the rest of the course |

Improve the lowest scores first. Keep a figure as it is only when it already scores
4–5 everywhere, and say so in the table.
