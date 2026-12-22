# Building a bilingual lecture

A listener should be able to follow the explanation with the article closed.
Use the same figures, bets and discoveries as the reader. Let the voice tell
the story while the screen shows the evidence.

## Plan the lesson before recording

1. Walk through both articles with the bets closed. List each question, the
   sentence that answers it, and the picture that makes the answer believable.
   Preserve the reasoning that leads to the next question. Give each bet its
   own clip. Start the following clip by answering it.
2. Try every control. For each figure, write down the starting state, the
   action, the expected result and what the listener can discover by taking
   over. Include the contrasts the figure was built for. In episode 3, stopping
   the pump and opening a bypass both reduce ATP production, but oxygen use
   changes in opposite directions. Showing only one loses the point.
3. Run the model with the actual settings before quoting a number. Keep the
   result on screen long enough to find it. If part of the fun is solving the
   problem, show how to read the controls, invite a try and leave a little room
   before demonstrating the answer. A blind spot needs the viewer's own eyes.
4. Write each language for listening. Name an object the listener can find
   before explaining what it does. Keep the board to a picture and a short
   heading. While one figure stays on the board, the heading keeps the height
   of the longest heading shown with it, so the figure holds still. One English
   heading over about 30 characters wraps on a phone and costs that figure a
   line throughout. The opening frame must fit the opening sentence, even if
   that means holding the previous picture. Use the course's ink and watercolour materials
   for new drawings. Check moving geometry partway through a motion, as when
   light strikes a sheet that is bending into a cup.
5. End each act on a line that can be followed by silence, and open the next
   with a full sentence. The player rests for two and a half seconds on the
   next act's name. A bare “No.” answering the previous act's last question
   would hang in the air. A lesson can also set `gap`, a short silence in
   seconds between one clip and the next, when its recordings run together.
6. Before recording, compare each script's length with its article and count
   how often each points back to earlier episodes. A shorter script has
   probably lost some of the sentences that connect one idea to the next.
   Check what the listener needs to recall and why it matters here.

## Connect the recording to the figure

See the [file layout](../README.md#narration-preview) and
[episode 3](../src/content/lecture/episode-3.ts). Both editions share cue IDs.
Use the article anchor to return to the right passage. A picture such as
`@diffusion.scale:1` selects a figure, its mode and a step. Check the actual
`data-mode` when a figure appears twice.

- Listen for numbers, names, technical terms, units, spoken letters, missing
  syllables and extra interjections. Check uncertain pronunciations against
  a second transcription without the script. Rephrase a line that keeps
  sounding ambiguous. Check the final recording again after a retake.
- For **each language**, put the time of the spoken instruction beside the
  time of the corresponding action. A beat can take two percentages, Mandarin
  first. Check the moment *inside* an animation when the event happens.
  In episode 3 the first electron leaves, the lecturer directs attention to
  the empty site, and only then does the replacement rise from water.
- Start with an untreated control. Show the label, value and movement of the
  actual control together with the effect. An unlabelled water molecule should
  gain its star when the lecturer marks it. Check the button immediately before
  and after a press. It may already say “Restart” or name the next action.
- Use `setDemo` and `guide` to advance to a position in the recording. Use a
  fixed seed for narrated simulations. Replay every intervening change to the
  model, including the middle of a slider movement. A slow frame, a seek, or
  returning from exploration should give the same result. Free exploration
  can use fresh randomness.
- If a clip takes its title from its closing question, give it a separate
  heading at time zero for the opening sentence. Otherwise the player shows
  the question while the lecturer is still finishing the previous point.
  Bring up the question when the lecturer asks it.
- When the voice asks a question, keep the result out of the heading and
  picture until the answer. When the voice answers, retire the question.
  Let a calculation build term by term. Introduce a switch when its experiment
  starts, and match the spoken button name to the label in each language.
  If the lecturer asks “What if…?”, draw that alternative. In episode 4,
  showing intact strands while describing a mixture of old and new fragments
  made the two competing explanations look identical.
  Check **all** timeline previews with bets closed. Override a future title in
  `episode.topics` if it would hint at an answer. See the
  [preview and experiment rules](VISUAL-STYLE.md#interactive-figures-in-a-lecture).

## Hand the figure to the viewer

When the lecturer invites a try, the lecture stops and waits. List each
hand-over in the lesson's `<key>-turns.json` (see
[episode 5](../src/content/lecture/origami-turns.json)), keyed by the clip
that ends with the invitation. Stop only where the viewer can act on what has been
explained so far: once or twice per figure, never at every demonstration clip.
Someone who has cleared “Pause when it’s my turn” hears the same recording
straight through, so every line must also make sense without a stop.

- **Before the stop**, orient: what the picture shows, which control to use
  and what to watch. The invitation should be the last words of its clip. The
  figure is handed over exactly as the lecturer left it.
- **`task`** repeats the invitation on screen for someone who was not
  listening. Quote each control by its label in that language and end with
  what to compare or look for.
- **After the stop** the next spoken line must be true whether the viewer
  tried, watched or neither. “I’ll turn it too” works. “As you just saw” does not.
- **`result`** names where the lecturer’s own run of that experiment gives way
  to what it shows. “Skip the demo” lands there, so the sentence must
  stand without the run: it should name what was changed and what happened.
  Give the clip and, when the sentence starts partway through, the seconds
  into each recording. Put that instant in the silence before the sentence,
  about a tenth of a second ahead of the first word, and check the picture and
  caption there. Leave `result` out when the lecture simply moves on. Recheck
  the seconds after a retake of that clip in either language.
- **`at`** is for a recording in which more speech follows the invitation,
  such as the lecturer's own attempt. Give the seconds, in each language, of
  the silence after the invitation. The lecture stops there and carries on
  with the same clip. A new script should end the clip with the invitation
  instead.
- [The playback checks](../tools/lecture-check.mjs) read the same file. They
  take every stop, both ways out of it, a change of language at the stop and
  a run with stops switched off.

## Check what the viewer sees

For each invitation, tap **Try it yourself** just as the lecturer says it.
Before scrolling, focusing or clicking anything else, check the entire named
control against the board edges and bottom bar. Test a hit at its centre.
Automation can scroll a hidden control into view and make the test pass.
Now operate it with a tap at that screen position. Check the **result**
the listener was asked to watch, with no intervening scroll. An accessible
button alone missed three failures in episode 6, including a switch that
changed a survival curve below the player. Check the whole plot, its axes
and any separate counts against both the controls and the bottom bar.

Use the shared `.controls` rows and mark the primary group
`.experiment-controls`. During exploration the player fits the drawing
below the full-size controls. Mark a separate, essential result next to
the canvas with `.experiment-result` to reserve space below it. If the
picture has a separate layer of tap targets, put that layer and the canvas
in one `.experiment-plate` beside the controls so they scale together.
Map taps and drags to drawing coordinates with `stagePoint(stage, event)`
or, on a molecular figure, `figure.point(event)`. Test near the edges too.

| Moment to inspect | Evidence on screen |
| --- | --- |
| Before, during and after a change | The baseline, the control in motion and the claimed result. Episode 2's membrane must visibly open **and** close. A repeatable picture alone missed a gap that always stayed open. |
| At a hand-off | The lecture has stopped by itself and says what to try. The named control is already reachable, with the timeline still in view. Use it, see the result, then return to the lecturer's original run. Also try the skip, a stray tap beside the figure and replaying the demo. |
| After a backward seek or a speed change | Same picture, readings and selected controls at the same recording position. Compare within one browser and viewport. |
| With questions still closed | Hover, drag and use the keyboard to preview both ends and every question. A confirmed jump lands at the previewed time, even across unanswered bets. Check that earlier bets remain answerable, saved choices survive, and normal playback still pauses for questions. |
| Moving about | Back and Next work on every clip but the first and last, including while a question is asked or waiting. The act buttons and, on a wide screen, the act list show the act's name before it starts. Several quick presses end on the right clip and request one recording. |
| Between acts | The next act's label and name, alone on the board, in silence. Pause still shows, a line fills during the wait and no caption appears. Pausing, Next, Back, a seek and a change of language during the rest all leave the lecture at the first word of the act. |
| When changing languages | Preserve the cue and relative position from the start screen, during playback, while paused, at an unanswered question and at the end. Try a reload and a return from the article. |

Check both languages with captions at 390 × 844, 390 × 664 (browser bars
visible), 375 × 667, 320 × 568 and 1280 × 800. Inspect the actual drawing size and
the controls during the lecture, exploration and article reading. A
page without horizontal overflow can still hide a control behind the player.

Run [the playback checks](../tools/lecture-check.mjs) with staged recordings.
They decode the clips and jump near their ends. Also play through narration
and transitions at normal speed. Have a second reader review both editions
end to end, including the science and any important steps the lecture skipped.

Before release, ask someone new to the subject to go through the finished
lecture in order, following the words and the screen together. Leave the
article closed. Ask them to mark the moments they lose the thread and say
what they needed to hear or see to follow the next step.
