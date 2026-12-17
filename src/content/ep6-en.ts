import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, story, t } = markup("en");

export const ep6En: Episode = {
  number: 6, title: "How Cells Compute", subtitle: "One genome, many switch settings", minutes: 45,
  opening: {
    title: "Can a gut-cell nucleus swim?",
    html: `
<p>Do the cells lining your gut and your nerve cells carry the same DNA? They make such different proteins. Perhaps a young gut cell throws away the genes it will never need? That's hard to test. A cell that has thrown away the genes for nerve proteins won't make them, and neither will a cell that keeps them but never uses them.</p>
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
    {
      title: "After you take your finger off",
      html: `
<p>Let go of a doorbell and it falls silent. Let go of the button on a retractable pen and the nib stays out. The bell follows your finger; the pen keeps a trace of that last push in the positions of its parts. Cells can keep a trace too, even though all the parts involved will eventually be replaced.</p>
<p>Imagine two proteins, A and B. Lots of A makes it hard for the cell to make more B. Lots of B makes it hard to make more A. Here's the curious case. Give B one brief helping hand, enough to get the better of A, then walk away. Eventually every B molecule you helped into existence will be gone.</p>
${bet("after-pulse", "After several rounds of molecular turnover, what can remain?", [
  { label: "Equal amounts of A and B", reply: "The rules are symmetric. A push in the past can still break the symmetry of the outcome." },
  { label: "A state with plenty of B", reply: "You called it. By holding A down, today's B makes life easier for the next crop of B." },
  { label: "Once the original B goes, so must the memory", reply: "You've correctly predicted the fate of each molecule. A relationship can outlive every molecule that was there to begin with." },
], `<p>If the mutual suppression is strong enough, high B and low A can sustain one another. Plenty of B keeps production of A slow. Little A leaves the gate open for fresh B. Follow the effect of an increase all the way round the loop and it comes back to reinforce itself: ${t("positive feedback", "A change that comes back round a loop and reinforces the original change.")}. Two acts of suppression can add up to encouragement.</p>`)}
${sim("cell-toggle", "Start with low noise. Give the losing side a pulse, then take your finger off and watch the traces. Try the opposite push. The last few seconds with neither button pressed can give away which one you touched last. Turn up the noise near a crossing.")}
<p>Look only at the end of the curves: your push is long over, yet the end alone tells you which way you last pushed. Exchange the letters A and B and the reasoning works just as well, so this little loop has two states it can hold. In 2000 Timothy Gardner, Charles Cantor and James Collins demonstrated a switch in bacteria that kept one of two states after a brief signal had passed.</p>
<p>Think about what that means for one cell in your body. Yesterday's proteins wear out. DNA gets copied when the cell divides. A single gatekeeper can't stay on duty for years. But regulatory loops, the packaging of DNA and continuing signals from neighbours can keep the same pages in use. <strong>A cell can store a memory in a relationship that keeps itself going as the molecules change shifts.</strong> If a fully specialised cell were to take up a different trade, which shift would you try to change?</p>`,
    },
    {
      title: "Back to the fork",
      html: `
<p>In episode 5 a protein chain roamed a funnel. The developmental biologist Conrad Waddington drew a different hillside. Here a ball rolls into branching grooves, and the farther it goes the harder it is to change lanes. This ball is a whole cell. A change of position represents a change in the settings of many genes. A nudge up the valley wall is followed by a slide back as feedback restores the old state. Cells in your skin keep replacing their parts without waking up from an afternoon's molecular jostling with a new career as a nerve.</p>
<p>Gurdon used an entire frog egg to take a gut-cell nucleus back to the beginning. Decades later Kazutoshi Takahashi and Shinya Yamanaka asked whether specialised mouse cells could recover a state with many possible futures. If that meant resetting thousands of switches by hand, it was going to be a long afternoon.</p>
${bet("fate-dials", "In the 2006 result, how many regulatory factors could start some mouse fibroblasts on the way back to a choice of many fates?", [
  { label: "Four", reply: "You called it. These were switches with other switches under their control." },
  { label: "At least two hundred, one for each cell type", reply: "The number of roads you might eventually take is different from the number of hands moving the switches now." },
  { label: "It took everything an egg contains", reply: "A frog egg can certainly do a remarkable job. This time the researchers managed without the egg." },
], `<p>Four. Some cells formed colonies that kept growing and could give rise to cells of many tissues. They became known as ${t("induced pluripotent stem cells", "Cells returned from a specialised state to one in which they can keep dividing and give rise to many different types of tissue.")}. That first crop resembled embryonic stem cells in many respects, though there were still differences.</p>`)}
${sim("fate-valleys", "The ball is a cell, and the two valleys are the last act's \"lots of A\" and \"lots of B\". Nudge it inside a valley and it rolls back; take it back to the fork and the same nudge can send it into the other valley. Position stands for a state; the cell hasn't physically moved.")}
${story("From 24 down to 4", `<p>Shinya Yamanaka's team started with 24 regulatory genes that are especially busy in embryonic stem cells and put all of them into mouse skin cells at once. Sure enough, a few cells changed. Then came the plodding part: take out one at a time and see whether the rest still worked. The ones the recipe failed without stayed in, ten of them; whittling those ten down one by one left four. In 2012 Yamanaka shared the Nobel Prize in Physiology or Medicine with Gurdon, for two experiments more than forty years apart.</p>`)}
<p>How can four keys open so many rooms? Because what they open is the key cupboard. All four factors are proteins that decide whether other genes are read, and many of the genes they control control still more genes, so turning four can reach the whole network. But reaching the network isn't the same as resetting it every time: most cells don't make it.</p>
<p><strong>A specialised cell can be a resting place held steady by many switches together; sometimes a change in the proteins that control them opens up a choice of fates again.</strong> Back at the fork, the ball hasn't turned into a whole mouse. It can take paths towards several tissues once more. A tiny difference at a fork might carry two cells to different places. Does somebody outside always have to supply that tiny push?</p>`,
    },
    {
      title: "Two identical bacteria",
      html: `
<p>Put two newly divided bacteria in the same drop, give them identical DNA, and feed them the same sugar at the same time. Make the product of one gene fluorescent and wait a little. At the microscope, can you predict exactly how bright the second bacterium will be by looking at the first?</p>
${bet("twin-lights", "With exactly the same rules for copying, what brightnesses do you expect at one instant?", [
  { label: "Identical, provided the surroundings match", reply: "What matches is the chance of a meeting. Two equally fair coins needn't land the same way up." },
  { label: "Some bright, some dim", reply: "You called it. When molecules are few, you can see the difference one extra encounter makes." },
  { label: "All on or all off, nothing in between", reply: "A switch with a memory can split a population in two. Even an ordinary stretch of copying, though, will have more modest ups and downs." },
], `<p>Some bright, some dim. Episode 2's jostling water doesn't book a copying enzyme an appointment at the entrance for ten o'clock sharp. One cell may just have finished a round while its neighbour is still waiting for a first encounter. Add one molecule to two and the count goes up by half. Add one to two thousand and you'd scarcely notice.</p>`)}
<p>These differences have two sources. Sometimes the whole cell is busier, perhaps because it is a little bigger, and makes more of everything. Sometimes one copy of a gene just happens to get there first. In 2002 Michael Elowitz and colleagues put two identical genes in each bacterium, one glowing blue and one yellow, and pulled the two sources apart. When both colours brighten and dim together, the whole cell is changing. When they go their own ways, each gene is getting its own luck.</p>
${sim("two-colour-cells", "Blue and yellow dots are the two readings, drawn on separate sides of the same cell. Tap “One event” to add or lose a single dot. Find a cell that leans blue. Switch to “Capacity varies” and look for a cell rich in both colours.")}
<p>Pick one cell and watch only its yellow dots. Take a few steps and you might see nothing happen there at all: the action fell elsewhere. Pull back to see a whole drop of cells and many chance differences cancel, leaving a surprisingly steady average brightness. If what you care about is whether one cell tips into the other valley, an average for the whole drop won't tell you.</p>
<p>A bit of chance like this can be a matter of life and death.</p>
${bet("persisters", "Pour an antibiotic strong enough to kill them into a tube of genetically identical <i>E. coli</i>. A few hours later almost all of them are dead, but a very few are still alive. What saved the survivors?", [
  { label: "A lucky mutation for resistance in their DNA", reply: "That is often how episode 1's selection works, and it's what happens on episode 13's giant plate. But grow these survivors up and give them the same drug, and their offspring die in droves just like before." },
  { label: "They were hiding in a corner the drug didn't reach", reply: "The drug is spread evenly through the tube. Even when the cells are lined up in narrow channels and watched one by one, the result is the same." },
  { label: "They happened to be asleep", reply: "You called it. Same DNA; those few had simply stopped working for a while." },
], `<p>They happened to be asleep. Many antibiotics only hit bacteria that are growing and dividing, for instance by wrecking how they build their walls. In 2004 Nathalie Balaban and colleagues in Israel lined bacteria up in narrow channels and followed them one by one under the microscope. The ones that survived the drug had already stopped growing <em>before</em> it arrived. Once it was washed away they woke up, and their offspring were just as sensitive as everyone else.</p>
<p>Bacteria like these are called persisters. They carry no gene for resistance. They rely on what this episode is about: the same DNA, with a switch that happened to flip the other way. For a population, letting a few cells fall asleep at random is like buying insurance. In good times the sleepers grow a little less; in a disaster, they are the ones that carry on. Some infections that keep coming back after treatment are partly the work of these sleepers.</p>`)}
<p><strong>Two cells with the same DNA and the same lunch can differ in how much they make, and even genes sharing one cell get different rolls of the dice.</strong> Thermal collisions bring parts to the door and also put a little uncertainty into their arrival times. With feedback, a small head start can sometimes become a lasting difference.</p>`,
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
    { kind: "simplified", text: "Not every persister is strictly asleep: some grow extremely slowly, some are in other low-activity states, and the mechanisms differ between antibiotics and bacteria. Persistence is not the same as inherited resistance, but persisters that survive give resistance mutations more chances to turn up." },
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
    "Balaban NQ, Merrin J, Chait R, Kowalik L, Leibler S. Bacterial persistence as a phenotypic switch. Science 305, 1622–1625 (2004). (Persisters followed one by one in narrow channels.)",
  ],
};
