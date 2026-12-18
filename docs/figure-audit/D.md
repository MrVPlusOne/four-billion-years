# Episodes 9–11

## First review of 14 figures

The eight scores in each row rate the original figure from 1 to 5 using the [visual guide](../VISUAL-STYLE.md). The review covered both languages at 390 and 1280 px, from the initial drawing through playback and the final state. All 14 figures changed.

| Episode and figure | Clarity | Process | Accuracy | Craft | Phone | Motion | Performance | Consistency | What got in the way | What changed |
|---|---|---|---|---|---|---|---|---|---|---|
| 9 · Organizer | 3 | 4 | 4 | 2 | 3 | 3 | 5 | 3 | The belly arrow points away and the graft gets lost in transit. | Follow the pale graft across textured embryos and into the rod along the second body. Switch grafts at any of four stages to compare what the host builds. |
| 9 · French flag | 3 | 4 | 4 | 3 | 3 | 2 | 4 | 3 | The dots hide the blue region, the white bars vanish and high doses obscure the labels. | Align a row of cells with their concentration bars above and sampled molecules below. Label the three bands, outline white bars and draw at most 400 dots on a phone while counting every molecule. |
| 9 · Turing field | 4 | 4 | 4 | 3 | 3 | 3 | 4 | 3 | The field is blurred and the key disappears on phones. | Interpolate the field before colouring it. Use the same ink scale for the contours and permanent key. Add pause, keyboard seeding and fixed update timing. |
| 9 · Angelfish | 4 | 4 | 4 | 2 | 3 | 3 | 4 | 3 | Small oval fish have seams in the stripes and counts far from the comparison. | Give the fish translucent fins, scales and curved stripe boundaries. Count stripes beside each fish, keep them clear of the eye and reuse the simulation buffers. |
| 9 · Hox | 3 | 3 | 4 | 2 | 2 | 3 | 4 | 2 | Wing pairs overlap and the gene names are tiny. | Fan the veined wing pairs apart, separate the jointed legs and keep the gene bands visible between the faceted eyes. Mark the altered switch and the new ribs. Stop drawing when the change settles. |
| 9 · Digits | 3 | 4 | 3 | 3 | 3 | 3 | 4 | 3 | Dots at the wrist also disappear. The same drawing could imply five duck toes. | Cache the palm and wrist. Magnify one web cell as it shrinks and fragments. Compare the two outcomes at the same stage and explain why both diagrams use five rays. |
| 10 · Beetle | 3 | 3 | 2 | 2 | 2 | 3 | 5 | 3 | Overlapping tubes leave a pink ring at 100%. The cut is detached from the leg. | Follow oxygen through a cutaway beetle to a marked joint. In the enlarged section a single blue disc represents all the tubes. Its radius scales with the square root of their area fraction. |
| 10 · Scaling | 3 | 3 | 3 | 2 | 3 | 3 | 5 | 3 | One silhouette stands for every mass. Lifespan text overlaps the number. | Show six reference masses, a contracting heart and rising heat in the mouse-rate experiment. Mark the mouse value on each log scale, reserve space for values and explain the animation rate cap. |
| 10 · Vessels | 3 | 4 | 4 | 3 | 3 | 3 | 4 | 3 | The label covers the root, dots dominate the branches and a timer erases the result. | Draw hollow cells ahead of the growing tips, filled cells behind them and continuous vessel walls through forks. Move the key clear and hold the final network and coverage estimates. |
| 10 · Blood sugar | 3 | 3 | 3 | 2 | 2 | 3 | 5 | 3 | Insulin seems to use glucose units. A future meal appears early. English controls overflow by 17 px. | Align separately scaled glucose and insulin curves to each reader-triggered meal. Shade excursions from baseline, bound the history and fit both sliders side by side. |
| 11 · V(D)J | 2 | 3 | 3 | 2 | 2 | 2 | 5 | 3 | Blank start, floating loops and a collision between descending pieces and text. | Follow the selected pieces as two DNA loops lift away. Step through the edits and locate the net change on a ruler marked in threes. Collect paired-chain antibodies only on successful joins. |
| 11 · Germinal centre | 3 | 3 | 3 | 3 | 3 | 3 | 5 | 3 | Selection is hard to follow. Round 60 freezes before the winners settle. | Separate the daughters, ring mutations and mark exact fits on the lock and key. Settle the 50 winners before updating the curves. Allow single rounds and hold the final result. |
| 11 · Nerve impulse | 3 | 3 | 2 | 2 | 2 | 3 | 4 | 3 | The probe falls under a sheath. Arrival depends on screen width. | Fix six internodes at every width and put the probe at the fifth gap. Show current under layered myelin, ion movement at gates and labelled peaks on the voltage traces. |
| 11 · Bell and food | 3 | 3 | 4 | 2 | 3 | 3 | 4 | 3 | Labels break the connections and the threshold is only a number. | Send pulses from branching neurons to the salivation neuron. Move labels off the paths and compare the received sum with the threshold, keeping it distinct from the newly learned weight. |

## What the checks covered

- Reviewed the opening, playback and outcome of each figure in Chinese and English at 390 and 1280 px. Also compared the two grafts and both webbing conditions at the same stage, the four Hox settings and a gallery of completed antibody joins.
- At 390 px with reduced motion, all 14 figures started still. Each canvas had an accessible name, all measured control heights were at least 40 px and no figure scrolled horizontally. Manual stepping reached the fourth stage of both developmental sequences and antibody joining, and the final selection round.
- On the final 4× CPU check in Chromium at 390 px, the 95th percentile frame interval was 33.4 ms for the organizer and 16.7–16.8 ms for the other 13 figures. No frame exceeded 50 ms. The standard check leaves figures without a play button idle. Separate checks exercised the Hox switches, bell and food, touch seeding and high slider settings.
- A repeat run exposed slow frames during vessel growth. Caching the tissue and changing each cell only once brought both halves of the growth sequence to 16.7 ms at the 95th percentile in a separate 4× trace. These figures come from browser emulation. Physical phone performance remains unmeasured.

## Ink and watercolour pass

These scores describe the kit before the episode redraw. The column order follows
the [visual guide](../VISUAL-STYLE.md). The angelfish is the finished reference
plate. The newer capillary and thymus figures are included here.

| Figure | Clarity | Process | Accuracy | Craft | Phone | Motion | Performance | Consistency | Drawing decision |
|---|---|---|---|---|---|---|---|---|---|
| Organizer | 4 | 5 | 4 | 3 | 4 | 4 | 4 | 3 | Pool colour among the embryo cells and leave the pale graft and rod distinct. |
| French flag | 4 | 5 | 4 | 3 | 4 | 4 | 5 | 3 | Replace shiny columns with inked cells aligned to the concentration bars. |
| Turing | 5 | 5 | 5 | 3 | 4 | 4 | 4 | 3 | Use one continuous scale of diluted ink for field and key, with no false patches. |
| Angelfish | 5 | 5 | 4 | 5 | 5 | 5 | 5 | 5 | Keep the approved plate and moving bands intact. |
| Hox | 4 | 5 | 4 | 2 | 4 | 4 | 5 | 2 | Draw a tapered, segmented abdomen, veined wings and articulated vertebrae. Keep each colour paired with its gene. |
| Digits | 4 | 5 | 4 | 3 | 4 | 4 | 5 | 4 | Show a painted cell in the magnifier. Keep the three fragments small and plain. |
| Beetle | 4 | 5 | 4 | 2 | 4 | 4 | 5 | 2 | Ink the wing cases, joints and cut edge. Keep airways clear above the painted shell. |
| Scaling | 4 | 4 | 4 | 2 | 4 | 4 | 5 | 3 | Give the six reference figures individual profiles and leave the beat and scale ticks unobstructed. |
| Capillaries | 5 | 4 | 4 | 2 | 4 | 5 | 5 | 2 | Distinguish the layered artery wall from the many small open cross-sections. |
| Vessels | 4 | 5 | 4 | 3 | 4 | 4 | 5 | 4 | Separate the inked branches from the soft tissue, keeping their measured widths. |
| Blood sugar | 4 | 5 | 5 | 3 | 4 | 4 | 5 | 4 | Use a green wash for the normal range and precise marks for meals and current values. |
| V(D)J | 4 | 5 | 4 | 3 | 4 | 4 | 5 | 4 | Distinguish the picked pieces and ink both sides of the loops. Leave the reading-frame ruler unchanged. |
| Germinal centre | 4 | 5 | 4 | 3 | 4 | 4 | 5 | 3 | Set families on a pale wash and sharpen the contact edges without obscuring the black marks. |
| Thymus | 4 | 5 | 4 | 3 | 4 | 4 | 5 | 4 | Paint the sample-bearing tissue and T cells, retaining the precise cavities and keys. |
| Nerve impulse | 4 | 5 | 4 | 3 | 4 | 4 | 5 | 3 | Draw fine nested layers around the fibre with the channel gaps and probe exposed. |
| Bell and food | 4 | 5 | 4 | 3 | 4 | 4 | 5 | 3 | Branch the dendrites, paint the cell bodies and keep the pulse distinct from the line weight. |

The redraw covers 15 of the 16 figures. In Chromium, all 15 fit at 390 and
1280 px in both languages with reduced motion enabled. At 390 px with 4× CPU
slowdown, the highest measured 95th-percentile frame interval was 33.4 ms.
The samples included the Hox switch, a meal and the paired bell and food.
No sampled frame exceeded 50 ms. These measurements use browser emulation.
