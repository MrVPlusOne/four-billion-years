import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, t } = markup("en");

export const ep6En: Episode = {
  number: 6, title: "How Cells Compute", subtitle: "One genome, many switch settings", minutes: 45,
  opening: {
    title: "Can a gut-cell nucleus swim?",
    html: `
<p>Episode 5 left us in front of a shelf full of instructions for making proteins. A nerve and a gut use such different pages. Perhaps a young gut cell tears out the pages it will never need? Looking at a gut cell won't settle it. One that has lost the pages for a tail and one that has merely put them away are equally unlikely to grow a tail before your eyes.</p>
<p>In 1962 John Gurdon reported a way to tell the two possibilities apart. He started with tadpoles old enough to feed themselves. Cells lining the gut already had a finely bristled border facing the food, a visible sign that they had taken up their trade. Gurdon took ${t("nuclei", "Compartments enclosed in a membrane that hold most of a cell's DNA.")} from these cells and put each in a frog's egg whose own nucleus no longer worked. Each egg had an egg's stock of materials and a gut cell's library.</p>
${bet("gut-nucleus", "In 726 first transfers of gut-cell nuclei, how many eggs made it to normal feeding tadpoles?", [
  { label: "None; a gut is already a gut", reply: "The donor cells really had settled into a job. Their libraries still held a few surprises." },
  { label: "Ten", reply: "You called it. An awfully small number, and ample evidence against all the other pages having been torn out." },
  { label: "Nearly all; it's the same DNA", reply: "You've given the nuclei credit for keeping the instructions, but the egg too much credit for putting them back to work." },
], `<p>Ten. Those few tadpoles made swimming tails, working muscles and nerves, and a new gut of their own. Each of the donor nuclei had been living in a cell specialised for absorbing food. Even one successful tadpole would have shown that such a nucleus could retain the information for the other tissues too.</p>`)}
<p>Most attempts failed. Keeping a page on the shelf and being able to read it on demand are different accomplishments. Dolly the sheep later brought the point home in mammals: her nucleus came from a culture of mammary cells from an adult ewe. Now the question runs the other way. If the cells carry the whole library, how does each read just the pages it needs? Start with a much smaller choice than making a tadpole: two sugars are on offer for lunch. Which to eat?</p>`,
  },
  acts: [
    {
      title: "Two sugars for lunch",
      html: `
<p>Suppose you're an E. coli bacterium making a living in a gut. Glucose is ready to use. Lactose has to be brought in and taken apart first. Building the carriers and cutters costs amino acids and ties up the ribosomes that read the letters in episode 4. A lineage that spends a little less on idle equipment has a little more to put into the next bacterium.</p>
${bet("two-sugars", "Lunch offers glucose and lactose together. How hard will the cell read its instructions for using lactose?", [
  { label: "Flat out; eat both at once", reply: "Lactose does release a catch. But the helper that welcomes the copying enzyme hasn't clocked in." },
  { label: "At a low level", reply: "You called it. In this simplified choice the roadblock has lifted, but the helper isn't on duty." },
  { label: "Shut tight; no copies at all", reply: "A preference for glucose doesn't put two locks on the door. A copying enzyme can occasionally start unaided." },
], `<p>At a low level. The instructions for handling lactose are neighbours along the DNA. Several jobs, including carrying lactose in and breaking it down, share one entrance for copying. François Jacob and Jacques Monod studied this stretch of DNA, the ${t("lac operon", "A cluster of genes that share a control region and can be copied into a single RNA.")}. Which sugar is on the table changes who stands at the entrance.</p>`)}
<p>Watch the blocker first. A protein can sit on the DNA and stand in the way of the enzyme that copies DNA into RNA. A trickle of transport and processing machinery is already around. When lactose gets in, a little is rearranged into a related sugar called allolactose. It binds the blocker, changing its shape and loosening its grip on the DNA. Here's one of the folded machines from episode 5 using a change of shape as a switch.</p>
${sim("lactose-switch", "Start with both sugars absent. Add just lactose and follow a gold copying enzyme to the end. Add glucose too and wait for the next enzyme to start. Finally leave just glucose. Who's at the entrance now? The timing is illustrative.")}
<p>Now look at the blue helper. When glucose is scarce, a small signal molecule usually becomes more abundant inside the bacterium. With that signal attached, the helper binds near the entrance and helps the copying enzyme settle into place. Help alone doesn't get you past a blocker. An unblocked entrance alone allows the odd start. With both conditions met, RNA after RNA starts growing.</p>
<p>You can put any of four lunches on the table. The output is a frequency of starts on this one stretch of DNA, and nobody at the entrance has to know the whole menu. <strong>“Lactose here AND glucose scarce” is a judgement made by two proteins separately taking or leaving their seats.</strong> But it's a very obedient switch. Take away the meal and the switch follows. How can a nerve cell remember it's a nerve cell long after its first cue is gone?</p>`,
    },
  ],
  ending: {
    title: "The power stations moved indoors",
    html: `
<p>Think back to the ten tadpoles. The proteins that cut RNA or carry oxygen are themselves made under the watch of other proteins. Materials in the frog egg could rearrange the watch. Descendants of a gut-cell nucleus could once again read the pages for muscles, eyes and a tail.</p>
<p>A bacterium can make a choice over lunch. A small collection of molecules can remember a signal after it's gone. Even so, put a bacterium beside one of the tadpole's cells and the difference is startling. Many animal cells are thousands of times larger by volume. Their DNA has a room with a membrane of its own. Inside the cell are little power stations housing the proton turbines of episode 3. Stranger still, those stations have DNA of their own, separate from the library in the nucleus.</p>
<p>Where did cells this big and complicated come from? Next episode: <strong>The Great Merger</strong>.</p>`,
  },
  keep: "Molecules meet to read a signal and regulate one another to remember it, giving cells with one genome many possible ways to live.",
  caveats: [
    { kind: "mainstream", text: "Gurdon's 1962 donors were differentiated gut cells of feeding tadpoles. The 10 of 726 were normal feeding tadpoles after first transfers. Dolly was born in 1996 and reported in 1997. Most body cells have much the same nuclear genome; immune-cell rearrangements, somatic mutations and the loss of the nucleus in mature mammalian red cells are exceptions." },
    { kind: "simplified", text: "The sugar switch reduces concentrations to two settings and omits tiny basal transcription when repressed. Allolactose is the natural inducer. Glucose also affects lactose uptake; the drawing shows the two transcriptional controls." },
    { kind: "simplified", text: "The toggle and Waddington's landscape are small models. Regulatory networks, chromatin and external signals all help maintain cell fate. Reprogramming changes those conditions and need not retrace development step by step." },
    { kind: "mainstream", text: "Pluripotent cells can give rise to cell types of all three germ layers. Making a whole individual including its supporting tissues requires a different potential. The first 2006 induced cells resembled embryonic stem cells in many, but not all, respects." },
    { kind: "simplified", text: "The dots in the two-colour drawing are individual model molecules. Capacity differences are held fixed here; shared factors fluctuate over time in real cells. The microscope experiment measured fluorescence intensities." },
  ],
  sources: [
    "Gurdon JB. The developmental capacity of nuclei taken from intestinal epithelium cells of feeding tadpoles. J Embryol Exp Morphol 10, 622–640 (1962). (Nuclear transfer, brush borders and first-transfer results.)",
    "Wilmut I et al. Viable offspring derived from fetal and adult mammalian cells. Nature 385, 810–813 (1997). (Dolly and an adult mammary-cell nucleus.)",
    "Jacob F, Monod J. Genetic regulatory mechanisms in the synthesis of proteins. J Mol Biol 3, 318–356 (1961). Alberts B et al. Molecular Biology of the Cell, 7th ed., ch. 7 (2022). (The lac operon, positive and negative regulation, cell differentiation.)",
    "Gardner TS, Cantor CR, Collins JJ. Construction of a genetic toggle switch in Escherichia coli. Nature 403, 339–342 (2000). (Bistability and memory after a transient signal.)",
    "Waddington CH. The Strategy of the Genes (1957). (The developmental landscape.)",
    "Takahashi K, Yamanaka S. Induction of pluripotent stem cells from mouse embryonic and adult fibroblast cultures by defined factors. Cell 126, 663–676 (2006). (Four factors, the cells' capabilities and limits.)",
    "Elowitz MB, Levine AJ, Siggia ED, Swain PS. Stochastic gene expression in a single cell. Science 297, 1183–1186 (2002). (Two colours distinguish two sources of noise.)",
  ],
};
