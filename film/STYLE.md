# Painting a film shot

The films are the course's lectures remade for a television or a phone held
sideways. Same ink and watercolour as the site, but every scene fills the frame
and moves. Read `docs/VISUAL-STYLE.md` for the materials and colour meanings.
This page adds what a film needs. `src/film/replicators/pond.ts` is the model to match.

## What a shot is

A shot is one file exporting `paint(c, t, m)`. It paints the whole 960 × 540
frame as it is at film second `t`, and nothing else decides the picture: many
browsers photograph different seconds at once, and any of them may start in the
middle.

- **Time comes from the words.** `m("cue")` is the second a line starts,
  `m("cue", "中文短语", "English phrase")` the second it reaches that phrase
  (copy both exactly from `script.json`), `m.end("cue")` when the voice stops.
  Never write a number of seconds from the start of the film. The recording is
  timed again later, in two languages, and phrases may come in a different order.
- **What the voice says happens as it says it.** A thing appears, moves or lights
  up with its phrase, never a second before. When the voice asks, the picture
  must not already show the answer.
- **Movement.** `ease`, `through`, `during` and `camera` from `kit.ts`. Things that
  change ease over 0.4–1 s. Camera moves take 1.5–4 s and settle before a detail
  has to be read. Physical motion (diffusion, jiggling) runs steadily, computed
  from `t` or with `simulation()`, which any browser can join halfway. Never use
  `Math.random`, `Date` or a variable that remembers the last frame.
- **Something is always gently alive,** even while the voice explains: water drifts,
  a molecule trembles, a signal runs along a nerve. One thing at a time asks for
  attention. Nothing decorative that a viewer could mistake for information.

## One world, not slides

- Prefer one continuous scene per shot. Go from the animal to its nerve by moving
  the camera, from one cell to eight by letting it divide, from one state to the
  next by changing the thing on screen. The viewer should never have to work out
  what became of what they were just looking at.
- Fill the frame. The subject is large, usually 60–85% of the height. A small
  drawing in the middle of empty paper is what we are replacing.
- Depth: something near, something far, an edge that runs out of the frame. Use
  scale and overlap, not glows, bevels or drop shadows.
- Show the mechanism. If a sentence says “it gets hooked under the vessel and is
  stretched”, the viewer sees that happen. Cause first, then result.
- Accuracy first. Counts, directions and proportions match what is said. When a
  figure in `src/sims/` already models it, reuse its model, numbers and drawing
  functions. A simulation must really do what the narrator claims: check the
  frames. Choose the seed, never fake the outcome.
- Striking is welcome where it makes the idea clearer or bigger. Never fancy for
  its own sake.

## Words on screen

- Few. The voice explains. The frame carries names of things at the moment they are
  named, numbers that matter, and the short key term once.
- Use `say()`. Sizes: labels 19–24, key terms and numbers 28–64. Never below 17 as it
  appears on the frame, also after a camera zoom.
  Label right next to its thing, with a thin leader if it can't touch.
- Both languages through `tr("中文", "English")`. English runs longer: check both.
- Keep words and anything that must be read inside x 48–912 and y 30–474. Subtitles
  can cover the strip below 480: let the picture run through it.
- During a question (from the phrase that opens the choices until the next cue) the
  stage slides your picture left and covers x > 560 of the frame with the choices.
  Keep the subject of a question in the left 60%, already in place when it opens.
  Draw no question text and no options yourself.
- No heading unless the brief asks for one.

## Colour and texture

- `C` colours with their course meanings, on `ground("paper")` or `ground("water")`.
  Large forms are washed: `bloom` pools inside a clipped silhouette, then `grain`.
  Crisp ink edges on whatever the viewer must follow.
- Paint rich things once with `cached(key, () => plate(w, h, …))` and draw them
  with `drawImage` every frame. Plates are made four times denser than their size.
- A frame should take well under half a second to paint. Tens of thousands of marks are fine.

## Working on one

    npx vite build -c film/vite.config.ts
    python film/build.py <film> zh <recordings> <builds>
    node film/render.mjs <builds>/<film>-zh <stills> --stills 12.5,40,61

builds the film page and its timeline, then photographs it at those film seconds
(`timeline.json` says when each line starts). Put the stills on one contact sheet,
look at anything fine at full size, and keep going until you would be proud to see
it on a television. Check:

1. Follow the script line by line with the stills. Is each thing on screen when it
   is named, and can you tell what to look at within a second?
2. Cover the words. Does the picture alone still show the idea?
3. The first and last frame: shots before and after dissolve into yours over half a second.
4. English: the same with `en`. Labels fit, nothing collides.
5. A dense run of stills across every fast move: no jumps, no overlaps, no
   label left behind.

## Thumbnails

One file per film in `src/film/thumbs/`, with the words and the dark from `thumbnail-kit.ts`.

- Ask something that a person who knows the basics would still want answered. A fact
  they already know, such as the blind spot, is no reason to tap.
- The picture carries the question. Try several ideas, not several drawings of one, and
  look at each 168 pixels wide with the running time over its corner.
- What it shows has to come up within the first two minutes, or be what the whole
  film is about.
- It never gives the film's answer away.
- Bilibili also shows a 4:3 cover: `thumbnails.mjs --tall` paints 960 × 720, with 90 more
  above and below (`view` in the kit). Let the picture go on to those edges.
