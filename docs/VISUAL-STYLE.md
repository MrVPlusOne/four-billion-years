# Visual style and figure audit

The figures, home map and finale belong to one natural-history book. Read this
with `docs/WRITING.md`. The page and figure controls keep their existing style.
Use `src/sims/lib.ts` for the stage, motion, controls, labels and palette,
`src/sims/illustration.ts` for ink and watercolour and `src/styles.css` for the page.

## 铜版淡彩 × 没骨水彩 · Ink and watercolour

**Give a crisp edge to whatever the reader must track. Let colour carry the
larger form.** On an angelfish the flank can dissolve into a soft wash of blue.
The edges of the white bands must stay distinct enough to count. Apply that
same test to a membrane gate, a hillside or a plot with hundreds of dots.

This is a change to the drawings only. Keep both languages' labels, readouts,
captions, step text, controls, bet placement and answers exactly as written.
Preserve the model, timing and hit areas. The one colour reassignment is the
oily bead in the folding chain, now gold like the oil in episode 2. Avoid visual
spoilers too. For example, the ribosome wall stays neutral before the RNA bet.

| Subject | Draw in ink | Paint with a wash | Live example in `src/sims/` |
|---|---|---|---|
| Molecules and chains | Disc rims, charges, open centres, solid links and dashed contacts | A very light water field, clear behind the key | `folding-chain.ts` |
| Moving machinery | The two lips of a gate, each membrane face and a precise leader to the moving part | Slate on the solid parts, pale blue in the water. Keep the passage empty | `electronsteps.ts` |
| Animals and cells | The eye, fin rays, boundaries that change and details that must be counted | Overlap translucent patches inside the silhouette. Leave some edges soft | `angelfish.ts`, `symbiosis-art.ts` |
| Landscapes and charts | The exact data curve, ticks, points and current selection | Pool pigment on the slopes and leave a misty foot. Clip the entire wash below the curve. Keep ordinary plots quiet | `landscape.ts`, `population-history.ts` |

**Line and value.** Use round joins. Start with a 1.5 px contour and a 2.5 px
line for the one active path. For depth, turn a few 0.65 px cuts with a fold,
roughly 3.2 px apart. Gather strokes on one side and leave the other side open.
At small sizes lose the strokes first. Avoid jitter on moving outlines,
specular glints, cast shadows under tokens and fields of shiny spheres.
A gradient belongs only where it encodes something, such as concentration.

**Wash and texture.** Start on paper or water. In a large silhouette, pool
two or three unequal washes of the object's colour. Tint the darker passage
with ink. Let paper show through the light side. Grain belongs inside the
pigment, with a quiet strip for labels. Keep patterns fixed to the object
during motion. A change in texture must never suggest a change in state.

**Type and colour.** Use the same horizontal sans labels in both media.
Make emphasis with weight and space. Keep the assigned hue recognisable
in a small mark, with an independent cue such as shape, position or sign.
Do not simulate handwriting, age the whole page or add ornamental frames.

## What a good figure is

1. **One idea, visible in three seconds.** Someone glancing at it should see what is
   being compared or what is moving before reading any label. Cut everything that
   doesn't serve that idea.
2. **It shows the process, not only the result** (the user's explicit ask): things
   move, split, bind or flow the way the text says they do, at a pace the eye can follow.
3. **Accurate.** Keep the existing schematic qualifications and caveats.
   If a drawing needs a new caveat to make sense, change the drawing.
4. **Craft.** A few purposeful marks give the object its character. A crisp contact
   in a chain, the rays of a fin or a wash that ends exactly under a curve
   should make the mechanism easier to see.

## Palette and colour meanings

Use the `C` colours in `lib.ts` (or `css("--name")`), never hex values. `C` follows the
page's CSS variables, so when the page palette is tuned, every figure follows.
Use the same token for the same meaning in every episode. Name any new
meaning in `lib.ts` so the next figure can use it too.

| Meaning | Colour | Variable |
|---|---|---|
| Protons (H⁺) in every membrane and energy figure | burnt orange | `--proton` (`C.proton`) |
| The selfish or rogue type in selection figures (free riders, selfish mitochondria, cancer clones, transposons) | brick red | `--selfish` (`C.selfish`) |
| Two reporters read side by side (fluorescent proteins) | cyan and yellow | `--reporter-a`, `--reporter-b` |
| Cooperators, healthy or normal cells, the "good" variant | green | `--green` (`C.ok`) |
| Membranes, electrons, water-loving heads, oxygen flow | blue | `--blue`, `--membrane` |
| ATP and energy currency, sugar, light energy | gold | `--gold` (`C.energy`) |
| Oil, water-shy beads and oily tails | the same gold, hatched on large beads | `--gold` (`C.oil`) |
| Proteins and molecular machines (ribosomes, motors, enzymes) | slate | `C.machine` |
| DNA and RNA strands; letters | ink on pale; highlight the letters being read with a blue fill | `--ink`, `--blue` |
| Water and the cell's inside as a background | very pale blue | `--water` |
| Dead, inactive, switched-off | warm grey | `--dead` |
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
  At 390 px, stagger labels or give the drawing more height to preserve the wording.

## Drawing with the shared kit

Use these primitives in both kinds of scene. There is no per-episode style switch.

- `PEN` in `lib.ts` gives `hairline`, `hatchGap`, `contour`, `emphasis`, `membrane` and
  two starting opacities, `ground` (0.10) and `tint` (0.27). `wash(colour, opacity)`
  gives transparent pigment. `mix(a, b, t)` gives an opaque tint. Prepare both once.
- In `illustration.ts`, `plate(w, h, paint)` makes a 2× canvas. Paint in logical
  coordinates, then draw it at its intended size with `ctx.drawImage(tile, x, y, w, h)`.
  Cache separate parts that move independently. Repaint a background only on resize.
- `line`, `fill` and `dot` take a canvas context first. Give `hatch(ctx, shape, strokes, ink)`
  one path containing the cuts. It clips those cuts to the shape. Use `brushRandom(seed)`
  with a fixed positive seed for irregular spacing, independent of the simulation.
- Clip to a silhouette before `bloom(ctx, x, y, rx, ry, colour, opacity, seed)`.
  Layer the pools, then apply `grain(ctx, shape, strength)` once, about 0.15 on water,
  0.4 on a small form and up to 1 on a broad painted flank. Do this on a cached layer.
- Replace a shaded ball with `disc(colour)`. Draw the sign or letter over its plain
  centre. Use `disc(C.oil, "hatched")` and `disc(C.membrane, "open")` for the two
  bead faces. Give the same canvas to `legend` as the item's `stamp`. The centred
  `bead` in `molecular-art.ts` uses the same artwork. At particle scale use a plain
  solid mark when the detail would fill in.
- Reuse `proteinSurface` in `protein-surface.ts`, `bilayer` in `crista.ts`,
  `cellStamp` for tissues, `volume` and `vesicle` in `cell-illustration.ts` for
  larger cells and `hostSurface`, `nucleus` and `mito` in `symbiosis-art.ts` for
  their moving interiors. The unit-circle `volume` paint is a CanvasPattern.
- For SVG, follow the same line weights. In `src/content/map.ts` the episode
  discs have one ink rim and a fine inner rule. Only a selected or lit stop
  has a halo. The home map and finale use the same artwork.

### Labels and controls in `lib.ts`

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
- Nothing that happens once plays before the reader is looking. `playButton(ctl, true)`
  and a figure's own `play.set(true)` wait until the figure is mostly on screen
  (`whenSeen`), showing the first frame and "▶ 播放" until then. A figure that runs a
  one-time animation without `playButton` starts it with `whenSeen(el, start)` or on a
  press. Loops (a heartbeat, the Galton board) may autoplay the same way.
- Teach a complex mechanism inside the figure: one press per step, one sentence of
  narration at that step (`docs/WRITING.md`, Pictures and animations). Text before the figure
  only sets it up.

## Interactive figures in a lecture

- Plan each demonstration around the comparisons the figure was built to show.
  Start from a visible baseline. Show the lecturer moving the actual slider or
  selecting the option, with its label and value in view, before the consequence.
  Keep the chart and the control visible together on phones. For example, keep
  message length fixed while changing copying accuracy, then compare lengths at
  the same error rate. Mark a fresh trial when the history resets.
- Make every narrated run reproducible. Give it a fixed seed and advance the
  model to the position in the recording. Frame rate, playback speed, jumping
  in halfway, and an earlier attempt at the controls must all produce the same
  demonstration. Check the actual outcomes against the spoken words.
- Offer a choice at each hands-on example. Let readers try the controls on
  their own, watch the lecturer work through the example, and return to the
  explanation. Use the introduction to orient them. Leave discoveries that
  depend on their own touch in their hands. Free exploration can use fresh
  randomness. A short guided illustration may just need a replay.
- A lecturer who invites a try waits for it. The lecture stops, says “Your
  turn” with the task in a sentence, and hands over the figure as it stands.
  One button lets the lecturer demonstrate. “Skip the demo” goes straight to
  what that demonstration shows, and stays available while it runs.
  The timeline stays in view and jumps anywhere. Listeners who would rather
  not stop can clear one checkbox, on the opening screen or at any stop. See
  the [authoring rules](LECTURES.md#hand-the-figure-to-the-viewer).

## Controls and step-throughs

**Show the destination before a jump.** Every progress bar or scrubber should
give readers enough information to decide where to go. For a lecture, show the
section and a short description of the moment, such as “Comparing human and
octopus eyes”. Name each bet by its question. Keep unanswered results out of
previews, including thumbnails and captions. Show how many unanswered bets
a jump would skip. A click, a released drag or a keyboard confirmation takes
the listener straight to the previewed position. Only then mark earlier
unanswered bets as skipped. Listeners can return and answer them. Normal
playback still pauses for each bet.

**Let a listener move by act.** Beside Back and Next, a lecture has a button
at each end of the timeline for the previous and the next act. On a wide
screen the acts are also listed beside the board, like the article's list,
with the place reached. A jump to an act shows its label and name before the
voice starts. Navigation never waits for a bet or a hand-over. Request a
recording only when the listener has stopped pressing.

Check that someone can find a specific explanation by hovering on a desktop,
dragging on a phone or using the keyboard, before committing to the jump. Keep
the preview on screen at both ends. In an interactive figure, a labelled picture
that updates as the reader drags can itself supply the preview.

- Use the kit: `playButton`, `button`, `slider`, `segmented`, `readout`. Don't style
  your own buttons.
- Narrated animations use `stepPlayer` in `src/sims/step-player.ts`. Run the model
  in `play.animate` and use `play.read(dt)` while holding a frame for its sentence.
  The countdown follows the selected speed and freezes when the reader pauses.
  Pass the single-step motion predicate to `play.animate` if Next can move the picture
  with continuous play off. For figures with only manual steps, use `animateStep`.
- The paper palette stays light in both system themes. A solid accent and pause
  bars mean the figure is playing. Ordinary actions have an outline, the primary
  action uses ink, and disabled buttons have grey hatching. A choice has an
  empty ring or a tick, with a tinted fill and a heavy bottom edge when selected.
  `segmented` sets `aria-pressed` for you. Set it on a standalone toggle with a
  stable name. A button whose label changes to name the next action is an
  ordinary action, even when it switches between two views.
- Order: play/pause first, then step or reset, then choices. At most two rows on a phone.
- Labels are verbs or states the reader understands (「读一组」, "Add sugar"), not
  internal names. Both languages through `tr()`.
- An animation whose steps each need explaining always has a button that advances one
  step, with that step's sentence, besides any autoplay or fast stage
  (`docs/WRITING.md`, Pictures and animations). The CRISPR search's 「落一脚」 and the
  myelin race's 「走一跳」 are examples.
- When the forward button turns into "start over" on the last step, call
  `markRestart(next, true)`: it swaps the dark primary look for a quiet dashed one, so a
  reader pressing quickly doesn't restart by mistake. `cellSequence` and the worked
  example helper already do.
- A step-through shows where you are (step 3 of 5) and what just happened in the
  `readout` line, in one short sentence. On phones the readout moves above the picture
  (styles.css), so the sentence and the drawing it describes are on screen together.
- "▶ 播放" from a resting stop moves on at once (`cellSequence` waits to let the reader
  read after each step, not before the first).
- A figure placed before a bet holds back the answering part with
  `betAnswered(id, redraw)`; pass `redraw` so a paused figure shows the part once the
  bet is answered.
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
- No libraries, no web fonts, no images over 50 KB. Use inline SVG or canvas drawing only.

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
