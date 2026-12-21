# Episodes 12–14, course map and finale

Each row scores the original figure from 1 to 5 on the [figure rubric](../VISUAL-STYLE.md). All 14 episode figures met the baseline Chromium frame budget, though some kept redrawing while paused. The home map was assessed during navigation. All 15 figures changed.

| Figure | Clarity | Process | Accuracy | Craft | Phone | Motion | Performance | Consistency | What needed work | What changed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
| Course map | 3 | 4 | 5 | 3 | 2 | 4 | 5 | 4 | On phones the note covers the next episode. Arcs have no visible key. Desktop numbers are missing. | The twists of the helix fit between the numbered beads. On desktop, hover or focus shows a key to the arcs. On a phone, the first tap shows linked episodes inside that row. The second tap opens the episode. |
| 12 · Tissue | 3 | 4 | 4 | 2 | 3 | 3 | 5 | 3 | A pale grid when idle. Hits depend on colour and the clock keeps playing at age 90. | Each cell has a shaded profile and countable marks. The age and affected share stay in view. Fixed steps stop at 90 and a small tile atlas saves redraw work. |
| 12 · Peto | 3 | 3 | 3 | 2 | 3 | 3 | 5 | 3 | The first frame shows near-zero risks at odds with the readout. Mortality and incidence sit on the same plot. | Animal portraits, locks and calibrated bars share one scale from the first frame. A separate strip reports measured deaths. |
| 12 · Provirus | 3 | 4 | 4 | 2 | 3 | 2 | 5 | 3 | Small, scattered drawings and endlessly looping steps. Fusion loses its visual link to the first scene. | Five scenes pause and replay independently. The same enzyme moves from the membrane to the letters. The orange fragment follows only the family branches that inherit it. The envelope motif returns at cell fusion. |
| 12 · Ageing | 3 | 4 | 4 | 3 | 3 | 3 | 5 | 3 | The tubes are plain bars. No pause, few axis labels, and the selected age is hard to read. | The glass rack marks replacements with a rim. A cursor ties onset age to the theoretical survival bars. Readers can pause the rack. |
| 13 · mRNA | 3 | 4 | 4 | 2 | 1 | 2 | 5 | 3 | Bubble and immune cell clip on phones. Message and protein are both red. No stop on day ten. | Follow the bubble into a pocket, the strands past the nucleus and the proteins to the rim. A day slider retraces the same path and stops at day ten. |
| 13 · CRISPR | 2 | 4 | 4 | 2 | 2 | 2 | 5 | 2 | Tiny multicoloured letters, a box covering the DNA, no clear phase or endpoint. | A sculpted protein frames the enlarged letters. A small strip locates the close-up. A question mark identifies the tag check, and the final split stays on screen. |
| 13 · Plate | 2 | 4 | 4 | 2 | 2 | 3 | 5 | 3 | The seed disappears against the background. The phone scale labels only half the plate. | A glass rim and colony grain separate growth from the background. Both halves have a scale. The readout distinguishes what the colony tolerates from where it has reached. |
| 13 · Place it | 3 | 4 | 5 | 3 | 2 | 3 | 5 | 3 | Thirteen identical rows on a phone. The reader's choice gets lost among the suggested answers. | A two-column phone layout keeps all the choices close. The reply names the reader’s choice. Twelve progress marks lead to a personal map with the same numbered beads. |
| Bonus · Lab clock | 4 | 3 | 5 | 3 | 4 | 2 | 5 | 4 | A short project is a sliver. The enlarged round lacks a visual link to the calendar. | A pointer marks the project’s end on a 100-day ruler. A frame traces one round into a magnified view where hatching marks the wait, even when the time spent thinking shrinks to a sliver. |
| Bonus · Cell forecast | 4 | 3 | 5 | 3 | 4 | 2 | 5 | 2 | Glowing number tokens change abruptly. An unrevealed observation looks like zero. | Two meters read exactly halfway. Zooming in reveals twelve half-lit lamps versus six fully lit lamps and six dark ones. A question mark covers the observation until the reader reveals it. |
| Bonus · Root bridge | 4 | 4 | 5 | 3 | 4 | 3 | 5 | 3 | Mirrored trees, flat rocks and a rectangular flood layer. Little sense of who guides the roots. | Growing tips meet above a layered valley. A caretaker gives scale. The flood and rising deck are marked as fiction and the banks and canopy are cached. |
| Bonus · Alert city | 4 | 3 | 5 | 3 | 3 | 2 | 5 | 3 | Hard to count a hundred. Large empty field when the queue falls to 110. | Each building has 100 windows. The dome and round windows identify the true calls. Square windows go dark as false alarms fall. The bar below shows the share of people called who are ill. |
| Bonus · Long lives | 4 | 3 | 4 | 3 | 4 | 3 | 5 | 2 | The same diagonal gaps repeat across the grid. It is hard to see how the rate compounds. | A thousand lights stay in fixed positions. Moving the time cursor fills the area under the survival curve up to that year. A dotted line shows the years ahead. A fraction below one person is labelled explicitly. |
| Bonus · Strand | 3 | 4 | 5 | 3 | 2 | 2 | 5 | 4 | The tall map exceeds a phone screen. Timers run out of view, the ending is tangled and replay is the only control. | A glow moves along the helix. At the present, links return in reading order, then the bonus lights up. The whole sequence fits on one phone screen and pauses offscreen. Reduced motion opens on the full strand. |

## What the checks covered

- In Chromium, reviewed all 15 figures in Chinese and English at 390 and 1280 px. The 47 states per language and width included playback, alternate settings, all five inheritance scenes, the completed placement game and the finale. Measured canvas labels and controls for clipping, overlap and overflow, and checked that phone controls were at least 40 px tall.
- Verified the map’s first and second taps, mouse hover and keyboard navigation. With reduced motion, no figure autoplayed and the finale opened fully lit. With motion enabled, the finale held its place offscreen, in a hidden tab and on manual pause, then reached all 14 beads and 28 links. Replay restarted the sequence.
- At 390 px and 4× CPU throttling in Chromium, the 95th percentile frame interval was 16.7–16.8 ms for every episode figure. No frame exceeded 50 ms. The standard check leaves some comparisons idle, so a second run exercised map selection, the Peto controls, placements, the lab clock, cell forecast, city, long lives and a full finale replay. Those measurements were also 16.7–16.8 ms at the 95th percentile. These are emulated phone results.
- Repeated the 188 layout checks with the natural-history page design in a separate preview. An accelerated full-page capture stopped short of the final bead on the English phone page. A viewport capture and a real-time replay both reached the bonus with all 28 links visible.

## Ink and watercolour pass

These scores describe the figures just before this pass, with the shared cell and strand drawings already in place. The two scenes of Provirus appear separately. The switch diagram was added after the earlier audit, and the lab clock and survival plot are now static comparisons.

| Figure | Clarity | Process | Accuracy | Craft | Phone | Motion | Performance | Consistency | Drawing change |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Home map | 5 | 5 | 5 | 4 | 5 | 5 | 5 | 4 | Ink cuts around the episode symbols and fine, bowed rungs on the double helix. The gold halo still marks selection. |
| 12 · Tissue | 4 | 5 | 5 | 3 | 4 | 5 | 5 | 3 | Removed the repeated highlights. Seven printed cell shapes keep the hit counts on a quiet field. |
| 12 · Peto | 5 | 5 | 5 | 3 | 4 | 5 | 5 | 3 | Painted the four portraits with individual ink contours and hatched flanks. Kept risk on the same linear bars. |
| 12 · Provirus | 4 | 5 | 5 | 4 | 4 | 5 | 5 | 4 | The enzyme carries its engraved folds between views. The pale blue wash follows the membrane. |
| 12 · Fusion | 4 | 5 | 5 | 3 | 4 | 5 | 5 | 4 | Replaced dot highlights with inked nuclei. The green coat protein has the same outline as in the earlier scene. |
| 12 · Ageing | 5 | 5 | 5 | 3 | 4 | 5 | 5 | 3 | A lip and a curved stroke describe the glass, leaving darkness for age. Fine edges mark the exact bar heights. |
| 13 · mRNA | 5 | 5 | 5 | 4 | 4 | 5 | 5 | 4 | Small cut lines on the ribosome and matte lobes on the spikes match their keys. |
| 13 · CRISPR | 5 | 5 | 5 | 3 | 4 | 5 | 5 | 3 | Slate washes and curved hatching travel with the protein behind the white letter discs. |
| 13 · Fetal haemoglobin | 5 | 5 | 5 | 4 | 4 | 5 | 5 | 4 | Fine contours hold the switch and gene against the DNA. Kept the shared blocker drawing. |
| 13 · Plate | 4 | 5 | 5 | 3 | 4 | 5 | 5 | 3 | Replaced glass reflections with an ink rim, a light wash across the bands and small flecks within colonies. |
| 13 · Place it | 5 | 5 | 5 | 3 | 5 | 5 | 5 | 3 | Matte numbered discs with a fine inner rule repeat on the completed map. |
| Bonus · Lab clock | 5 | 5 | 5 | 4 | 5 | 5 | 5 | 4 | Fine ticks align both strips. The key repeats the hatching on the ten days of waiting. |
| Bonus · Cell forecast | 5 | 5 | 5 | 3 | 4 | 5 | 5 | 3 | Half and full gold discs replace highlights and glow. The third row stays covered until requested. |
| Bonus · Root bridge | 4 | 5 | 5 | 2 | 4 | 5 | 5 | 2 | Painted separate layers for the valley, river and banks. Ink traces the growing fibres, also visible through floodwater. |
| Bonus · Alert city | 5 | 5 | 5 | 4 | 4 | 5 | 5 | 4 | Fine ribs distinguish the dome. Flat facades leave all ten rows of windows clear above a painted proportion bar. |
| Bonus · Long lives | 5 | 5 | 5 | 3 | 5 | 5 | 5 | 3 | Pooled green wash stays below the exact curve. The three measured points keep paper rims. |
| Bonus · Strand | 4 | 5 | 5 | 4 | 4 | 5 | 5 | 4 | Uses the same engraved symbols and helix as the map, with finer strokes at phone scale. |

The redraw was checked in the Chromium development preview in Chinese and English at 390 and 1280 px. Each layout covered 34 figure states and the home map, including both taps on a phone, desktop keyboard navigation, all twelve placements, and all fourteen lit stops and twenty-eight links with reduced motion. At 390 px with 4× CPU slowdown, the final samples for the map and the sixteen figure placements measured 16.7–16.8 ms at the 95th percentile. Clipping the landscape paintings once at display resolution kept all four phases of the bridge within that range. These checks used emulation.

## The Next Four Billion Years

The time ruler replaces the linear past/future view. Scores are for the
previous view. The remaining experiments are new. The blind spot and the
closing strand reuse their existing figures.

| Figure | Clarity | Process | Accuracy | Craft | Phone | Motion | Performance | Consistency | What changed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Time ruler | 4 | 4 | 4 | 5 | 4 | 4 | 4 | 5 | Fourteen powers of ten. Compare the one-way path with the reach of a return signal. Each illustration separates physical estimates from imagined projects. |
| Ribbon and machine | | | | | | | | | Track the same mark through construction and copying. Switch between a dent and a changed instruction at the same generation. |
| Byte soup | | | | | | | | | Follow one randomly matched pair. One altered symbol leads to two different histories in a labelled illustration. |
| The demon | | | | | | | | | Follow a fast or slow molecule, then watch two possible records converge on the same blank. |
| Two copies | | | | | | | | | Two clockwork birds start on the notes they remember. The optional sound follows the score. Replacing one from the other loses a note. |
| The first night | | | | | | | | | Trace two lengths of program separately, then look at the local shortage of hosts. |
| The song pond | | | | | | | | | Compare a pair of singers, the offspring of one family, the draw for twelve places and twenty independent populations. |
| The fifth line | | | | | | | | | A ruled line for the reader’s own ending, with a storage notice and a temporary fallback. |
