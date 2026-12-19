import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, story, t } = markup("en");

// Words with hover notes, reused at every occurrence.
const NUCLEUS = (w = "nucleus") => t(w, "A membrane-wrapped room inside the cell that holds most of its DNA. Bacteria do not have one.");
const GENE = (w = "gene") => t(w, "A stretch of DNA that usually codes for one protein or RNA.");
const OPERON = (w = "lac operon") => t(w, "A cluster of neighbouring genes in bacterial DNA that share one control entrance and are often copied together into a single RNA.");
const FEEDBACK = (w = "positive feedback") => t(w, "A change that travels round a loop and comes back to reinforce the original change.");
const IPS = (w = "induced pluripotent stem cells") => t(w, "Specialised cells returned to a state where they can keep dividing and give rise to many different types of tissue.");

export const ep6En: Episode = {
  number: 6,
  title: "Gene Switches",
  subtitle: "What tells a cell which pages of DNA to read?",
  minutes: 45,

  opening: {
    title: "Can a gut-cell nucleus swim?",
    html: `
<p>The last episode ended by saying that if you took the DNA out of the ${NUCLEUS()} of one of your liver cells and one of your nerve cells, you would find much the same shelves of instructions in both. Yet the two look nothing alike: one releases albumin into your blood, the other carries electrical pulses down a long fibre, and they make completely different proteins. How do we know they share the same shelves?</p>
<p>There is an obvious, tidy alternative: as a cell specialises, it simply throws away the ${GENE("genes")} it will never use. A gut cell keeps the pages for digestion; a nerve cell keeps the pages for electrical signals. That guess is surprisingly hard to test. A cell that tore out the nerve pages won't make nerve proteins, and neither will a cell that kept those pages closed on the shelf.</p>
<p>In 1962 John Gurdon found a way to tell the two ideas apart. He started with tadpoles old enough to feed themselves, and took cells from the gut lining that were already specialised for absorbing food. On the side facing the gut cavity, each cell wore a dense row of fine bristles, a visible sign that it had settled into its trade. Gurdon removed the DNA-holding ${NUCLEUS()} from such a cell and placed it inside a frog egg whose own nucleus had been destroyed. Now the egg held an egg's stock of materials and machinery, paired with a gut cell's DNA.</p>
${bet(
  "gut-nucleus",
  "Out of 726 frog eggs that received a gut-cell nucleus on the first transfer, how many grew into normal feeding tadpoles?",
  [
    { label: "None; a gut is already a gut", reply: "The donor cells really had settled into a job. Their libraries still held a few surprises." },
    { label: "Ten", reply: "You called it. A tiny number, yet plenty to overturn the idea that the other pages had been torn out." },
    { label: "Nearly all; it's the same DNA", reply: "You're right that the manual is still there, but you're giving the frog egg too much credit for taking it over." },
  ],
  `<p>Ten. Those ten eggs grew into normal feeding tadpoles, complete with swimming tails, working muscles and nerves, and a brand-new gut of their own.</p>
<p>Each donor nucleus had been living inside a cell already specialised for absorbing food. Even one success would rule out the page-tearing theory: a gut cell's ${NUCLEUS()} still holds the genetic information needed to build other tissues.</p>`,
)}
<p>Yet most transfers failed. Keeping the manual on the shelf is one thing; being able to open it on demand is another. The egg has to reopen pages the gut cell had shut. If a page stays closed past the moment the embryo needs it, development can stall. More than thirty years later, Dolly the sheep, born in 1996, brought the same lesson to mammals: using the same trick, scientists placed a nucleus from a culture of adult ewe mammary cells into another egg stripped of its own nucleus, and grew a whole lamb.</p>
<p>So the question flips around. If every cell carries the same thick manual, <strong>how does it decide which pages to read right now and which to leave shut?</strong></p>
<p>Building a tadpole is a big job. Start with a much smaller choice: a bacterium sits down to lunch with two sugars on the table. Which one does it eat first?</p>`,
  },

  acts: [
    {
      title: "Two sugars for lunch",
      html: `
<p>Imagine you are an <i>E. coli</i> bacterium making a living in a gut. Glucose is your favourite meal: you can break it down straight away. If only lactose is around, you can live on that too, but it takes extra gear. You have to build proteins to haul lactose into the cell and enzymes to snip it apart. Building any protein means first copying its DNA page into a temporary slip of messenger RNA, then handing that slip to the ribosomes from episode 4 to string amino acids together. Making that gear costs amino acids and ties up ribosomes. By the arithmetic of episode 1, any lineage that wastes less effort on idle equipment can turn the savings into the next bacterium a little faster.</p>
<p>So <i>E. coli</i> doesn't keep its lactose machinery running when there is no lactose.</p>
${bet(
  "two-sugars",
  "Both glucose and lactose are on the table. How hard will the bacterium copy the DNA pages for handling lactose into RNA?",
  [
    { label: "Flat out; eat both at once", reply: "Lactose really has lifted one lock. But the other protein, a helper that beckons the copying enzyme, hasn't shown up." },
    { label: "At a low level", reply: "You called it. The roadblock has moved aside, but the helper isn't on duty." },
    { label: "Shut tight; no copies at all", reply: "Preferring glucose doesn't double-lock the door. Even without the helper, the enzyme that copies DNA into RNA occasionally starts on its own." },
  ],
  `<p>At a low level. Only when lactose is present and glucose is absent does the bacterium copy those ${GENE("genes")} at full speed.</p>
<p>In 1961 François Jacob and Jacques Monod published the classic model of this switch (the helper's half was worked out later). The bacterium lines up the ${GENE("genes")} for importing and splitting lactose right next to each other on its DNA, behind a single copying entrance, like binding all the instructions for one toolkit behind a single master gate. That stretch of DNA is the ${OPERON()}. The bacterium has no brain and never tastes its lunch to make a decision; everything comes down to which two proteins are standing by the entrance to block or invite the copying enzyme (RNA polymerase) that turns DNA into RNA.</p>`,
)}
<p>The first protein is a blocker. When there is no lactose, it grips the DNA right at the entrance and gets in the way of the copying enzyme, so almost no RNA is made. You might wonder: if the entrance is blocked, how does the first lactose ever get inside? The blocker occasionally gets bumped off for a moment and the copying enzyme slips through, so a trickle of lactose-handling gear is always around. Once lactose enters the cell, those stray parts rearrange a small fraction of it into a close relative called allolactose. When allolactose bumps into the blocker, it changes the blocker's shape, just like the folded machines of episode 5. Reshaped, the blocker loses its grip on the DNA and drifts away.</p>
${sim("lactose-switch", "Try all four combinations: turn lactose on alone to watch the blocker leave and copying speed up; add glucose too and the helper leaves, making starts rare. Timescale is compressed.")}
<p>The second protein is the blue helper. When glucose is plentiful, it stays away; when glucose runs low, a small signal molecule usually builds up inside the cell. One of the proteins that help bring glucose in doubles as a messenger. When little glucose comes through, it helps switch on the enzyme that makes the signal. Bound to that signal, the helper changes shape too, settles beside the entrance and lends the copying enzyme a hand, making it much easier to latch on and start.</p>
<p>Put the two proteins together, and all four lunches fall straight out:</p>
<ul>
<li>No lactose (whether glucose is there or not): blocker stays clamped on the entrance, so the copying enzyme cannot pass.</li>
<li>Both lactose and glucose: blocker leaves, but the helper stays away, so the copying enzyme only stumbles into a start now and then.</li>
<li>Lactose present and glucose absent: blocker leaves, helper arrives, and one RNA after another streams off the DNA.</li>
</ul>
<p>No molecule here knows the full menu. The blocker only responds to lactose; the helper only responds to a shortage of glucose. <strong>The judgement “lactose here AND glucose scarce” is simply what happens when two proteins independently sit down on, or leave, one stretch of DNA.</strong></p>
<p>That is the cell's first kind of computation: live response. Yet this switch is too obedient. Take lunch away and it flips right back. A nerve cell in your body does not behave like that: the signal that told it to become a nerve cell vanished in the embryo, yet decades later it still remembers what it is. How?</p>`,
    },
    {
      title: "After you take your finger off",
      html: `
<p>Take your finger off a doorbell and it falls silent. Take your finger off the button of a retractable pen and the nib stays out. The difference is simple: the bell only reflects where your finger is now, while the pen stores that brief push in the new position of its parts.</p>
<p>A cell can pull off the pen trick too, with an extra twist. A pen's spring and plastic barrel stay put for years, whereas a cell's proteins are broken down and remade day after day. When every part is eventually replaced, how can a memory survive?</p>
<p>Picture a tiny circuit made of just two proteins, A and B, both blockers like the one above, only holding each other down: lots of A sits on B's entrance and blocks the cell from making B, and lots of B sits on A's entrance and blocks the cell from making A.</p>
<p>Suppose the cell starts full of A and nearly empty of B. Now we give B one brief helping hand from outside, strong enough to overwhelm A, and then walk away. Before long, every single B molecule we helped create will be broken down and gone.</p>
${bet(
  "after-pulse",
  "After several rounds of molecular turnover, once all of that original B is gone, what remains?",
  [
    { label: "Equal amounts of A and B", reply: "The rules are symmetric, yes, but a push in the past can break the symmetry of the outcome." },
    { label: "A state with plenty of B", reply: "You called it. By holding A down, today's B clears the way for the next crop of B." },
    { label: "Once the original B goes, so must the memory", reply: "You got the fate of each individual molecule right. What keeps the memory isn't a long-lived molecule, but the relationship maintained as molecules turn over." },
  ],
  `<p>A state with plenty of B keeps itself going. Follow the loop once round: as long as the mutual suppression is strong enough, today's B keeps A very low; because A is low, nobody is blocking the gate for making fresh B, so a new crop of B streams out. Today's B molecules die, but before they go they leave the room ready for tomorrow's B.</p>
<p>A change that goes round a loop and comes back to reinforce itself is ${FEEDBACK()}. Here B holds down A, which would otherwise hold down B: two acts of suppression chained together cancel out into encouragement, making a ${FEEDBACK()} loop too.</p>`,
)}
${sim("cell-toggle", "Give the scarcer protein a pulse at low noise; the shaded band marks how long the push lasts. After it ends, see whether the curves remember which side you pushed, then try high noise.")}
<p>Even if you missed the button press, the end of the curves alone tells you which side was pushed last. Swap the names A and B and the same logic holds, so as long as the suppression is strong enough, this tiny loop has two stable resting states. If B dips a little, there’s still enough to hold A down while fresh B takes its place. Let B fall far enough for A to get the upper hand and the very same loop keeps A ahead. In 2000 Timothy Gardner, Charles Cantor and James Collins built just such a toggle switch in <i>E. coli</i>: give the bacteria one brief signal, take it away, and the cells stay locked in the new state.</p>
<p>Now think of a cell in your own body. Yesterday's proteins wear out, and DNA has to be copied every time a cell divides. No single gatekeeper could stand guard for decades. Instead, cells pass the same reading pattern along like a relay baton, using interlocking regulatory loops like this one, the way proteins package DNA, and steady signals from neighbouring cells.</p>
<p>Packing works like this. Wrap a stretch of DNA tightly, such as a transposon from episode 1, and the enzyme that makes RNA can't reach it. When the DNA is copied, the cell can copy chemical marks from the old wrapping proteins onto new ones nearby, keeping the same page tightly packed.</p>
<p><strong>A cell can store a memory in a self-sustaining relationship, even as the molecules on duty keep changing shifts.</strong></p>
<p>That raises the next question. If a specialised cell is sitting inside such a stable resting state, can you ever flip it back to the start? And if so, which switches would you have to touch?</p>`,
    },
    {
      title: "Back to the fork",
      html: `
<p>In episode 5, a protein chain rolled down a funnel to find its three-dimensional shape. In 1957 the developmental biologist Conrad Waddington drew another famous hillside, as a metaphor for how cells in an embryo settle into specialised jobs: a slope carved into branching valleys. A ball rolls from the top into one valley, and the deeper it goes, the steeper the walls grow and the harder it is to cross into a neighbouring lane.</p>
<p>Here the ball is not a single protein but a whole cell, and its sideways position stands for the combined settings of many ${GENE("genes")}. The valley walls are the ${FEEDBACK()} from the last act: nudge the ball a little way up the wall, and feedback slides it right back to the floor. That is why a cell in your skin can replace its parts every day without waking up from an afternoon's molecular jostling as a nerve cell.</p>
<p>In the opening, Gurdon used an entire frog egg to push a gut-cell nucleus back to the top of the slope. More than forty years later, Kazutoshi Takahashi and Shinya Yamanaka asked a bolder question: could you skip the egg altogether, drop switch-throwing proteins (called regulatory factors) into specialised mouse fibroblasts (an ordinary cell type common in skin and connective tissue), and send them back to the fork where many tissues are possible again?</p>
<p>A human body has over two hundred cell types, and roughly twenty thousand protein-coding ${GENE("genes")}. If resetting a cell meant flipping thousands of switches one by one, there would be nowhere to start.</p>
${bet(
  "fate-dials",
  "In their 2006 result, how many regulatory factors did it take to start some mouse fibroblasts on the way back to many possible fates?",
  [
    { label: "Four", reply: "You called it. They flipped switches that control other switches." },
    { label: "At least two hundred, one for each cell type", reply: "How many roads a cell might eventually take is a different number from how many hands it takes to throw the master switches." },
    { label: "It took everything an egg contains", reply: "A frog egg certainly does the job. What made this experiment remarkable was doing without the egg." },
  ],
  `<p>Just four. Delivering those four regulatory factors coaxed a small fraction of fibroblasts into colonies that could keep dividing and turn into many different tissues. They became known as ${IPS()}. That first 2006 crop resembled embryonic stem cells (the unspecialised cells in an early embryo that can still branch into many tissues) in many ways, though not in every detail.</p>`,
)}
${sim("fate-valleys", "The ball’s position represents the cell’s state, with the two valleys like high A and high B in the last act. Try the same cue deep in a valley and back at the fork, and compare.")}
${story(
  "From 24 down to 4",
  `<p>Yamanaka's team did not know at the outset that four would be enough. They started with 24 regulatory genes that are especially active in embryonic stem cells and put all 24 into mouse fibroblasts at once. Sure enough, a few cells transformed. Then came the patient, methodical part: remove one gene at a time and test whether the remaining 23 still worked. Any gene the recipe failed without stayed in, leaving ten; whittling those ten down one by one left four. In 2012 Yamanaka shared the Nobel Prize in Physiology or Medicine with Gurdon, for two experiments more than forty years apart.</p>`,
)}
<p>How can four keys open so many rooms? Because they don't open individual rooms; they open the key cupboard. All four factors are proteins that decide whether other ${GENE("genes")} get read, and many of the ${GENE("genes")} they switch on control still more ${GENE("genes")}. Throw four switches at the top, and the change ripples through the whole network. Reaching the network still doesn't mean resetting it every time: most cells never make it back. Remember the tightly wrapped pages? Some switches the cell needs to flip can be tucked away inside, out of reach of the factors.</p>
<p><strong>A specialised cell is often a resting place held steady by many switches together; add a few master switches at the top, and the cell can sometimes return to the fork.</strong></p>
<p>Notice that back at the fork, the ball has not turned into a whole mouse. It has simply regained the ability to head down paths toward several tissues. Now look closely at that fork: balanced right on the ridge, even the tiniest tilt one way or the other sends the ball into a completely different valley. Does that tiny nudge always have to come from outside?</p>`,
    },
    {
      title: "Two identical bacteria",
      html: `
<p>Take two freshly divided bacteria and place them in the same drop of water. They carry identical DNA, eat the same sugar and sit at the same temperature. Tag the protein made by one ${GENE()} so that it glows as soon as it is built: the more protein a cell makes, the brighter it shines. Wait a little while, and look down the microscope.</p>
${bet(
  "twin-lights",
  "Same DNA, same surroundings, same rules for copying. What brightnesses will the bacteria show at any one instant?",
  [
    { label: "Identical, provided the surroundings match", reply: "What matches is the chance of a collision. Two equally fair coins don't have to land the same way up." },
    { label: "Some bright, some dim", reply: "You called it. When molecules are few, one extra encounter makes a visible difference." },
    { label: "All on or all off, nothing in between", reply: "A switch with memory can split a population in two. Even an ordinary stretch of copying, though, rises and falls at random." },
  ],
  `<p>Some bright, some dim. Remember the boiling soup of episode 2: molecules meet only by random thermal collisions. Nobody books a copying enzyme an appointment at the DNA entrance for ten o'clock sharp. One bacterium may just have finished a round of copying while its neighbour is still waiting for the first bump. When only a few molecules are present, that luck shows up immediately: add one molecule to two and the count jumps by half; add one to two thousand and you would scarcely notice.</p>`,
)}
<p>Those differences actually have two distinct sources. One belongs to the whole cell: one bacterium may be slightly bigger, with more ribosomes, so it makes more of everything at once. The other belongs to each individual ${GENE()}: even inside the same cell, which copy of a ${GENE()} gets bumped first is still a roll of the dice.</p>
<p>In 2002 Michael Elowitz and colleagues found a clean way to separate the two. They put two identical ${GENE("genes")} into each bacterium, governed by the same switch, except that one glowed cyan and the other yellow. The readout split the two causes right apart: if both colours brighten and dim together, the whole cell is fluctuating; if one colour shines bright while the other stays dim inside the same cell, each ${GENE()} is getting its own luck.</p>
${sim("two-colour-cells", "Each dot stands for one bacterium. The drawing shows its cyan glow on the left and its yellow glow on the right, with two examples circled (schematic).")}
<p>Zoom out to the whole drop and the random swings cancel out, leaving a steady average brightness. If what you care about is whether one particular cell tips into another valley at a fork, the average for the drop won't tell you.</p>
<p>That tiny dose of chance can decide who lives and who dies.</p>
${bet(
  "persisters",
  "Pour an antibiotic strong enough to kill them into a tube of genetically identical <i>E. coli</i>. A few hours later almost all are dead, leaving just a tiny handful alive. What saved the survivors?",
  [
    { label: "A lucky mutation for resistance in their DNA", reply: "That is often how episode 1's selection works, and it's what happens on episode 13's giant plate. Yet grow these survivors up and hit them with the same drug, and their offspring die in droves just like before." },
    { label: "They were hiding in a corner the drug didn't reach", reply: "The drug is mixed evenly through the tube. Line the bacteria up in narrow channels and watch them one by one, and the result is the same." },
    { label: "They happened to be asleep", reply: "You called it. Identical DNA; those few had simply stopped working for a while." },
  ],
  `<p>They happened to be asleep. Many antibiotics only attack bacteria that are actively growing and dividing, for instance by wrecking how they build new cell walls; a bacterium that has stopped growing gives such a drug little to hit. In 2004 Nathalie Balaban and colleagues at Rockefeller University in New York lined bacteria up in narrow channels and tracked them one by one under a microscope. The cells that survived the antibiotic had already stopped growing <em>before</em> the drug arrived. Once the drug was washed away they woke up, and their offspring were just as sensitive as everyone else.</p>
<p>Bacteria like these are called persisters. They carry no resistance ${GENE()}. They rely on the very theme of this episode: the same DNA, with a switch that happened to flip into an idle state. For a population, letting a tiny fraction fall asleep at random works like insurance: in good times the sleepers grow a bit less, which barely hurts; in a disaster, they are the ones that carry the lineage through. Some infections that keep coming back after treatment are partly the work of these sleepers.</p>
<p>What would inherited resistance look like? The bacteria could keep growing even with the drug there, and so could their offspring.</p>
${sim("persisters", "The rings mark sleeping cells. Watch what happens to the survivors’ offspring when the same drug returns, then compare a family with inherited resistance (schematic).")}`,
)}
<p><strong>Two cells with the same DNA and the same lunch can still make different amounts of protein, and even two identical genes inside one cell get different rolls of the dice.</strong> The thermal collisions of episode 2 deliver the parts, and they also add randomness to when those parts arrive. Hook that randomness up to ${FEEDBACK()}, and a tiny head start can be amplified and locked into two lasting ways of life.</p>`,
    },
  ],

  ending: {
    title: "The power stations moved indoors",
    html: `
<p>Think back to those ten tadpoles from the opening. The proteins that snip RNA or carry oxygen are themselves built under the watch of other proteins. The proteins and signals packed into the frog egg outside its nucleus (its cytoplasm) rearranged those gatekeepers, and the descendants of a gut-cell nucleus opened the pages for muscles, eyes and a swimming tail once again.</p>
<p>A bacterium can read its lunch, and a handful of molecules can hold a memory after a signal fades. Yet put a bacterium next to one of the tadpole's cells and the contrast jumps off the screen: many animal cells are thousands of times larger by volume, and their DNA no longer floats loose in the soup but sits inside a membrane-wrapped ${NUCLEUS()}. Stranger still, the cell is packed with tiny power stations housing the proton turbines of episode 3, and beyond the nucleus, those power stations carry DNA of their own.</p>
<p>Where did cells this big and complicated come from? Next episode: <strong>The Great Merger</strong>.</p>`,
  },

  keep: "Molecules meet to read a signal and regulate one another to remember it, giving one genome many ways to live.",
  caveats: [
    { kind: "simplified", text: "Not every persister is strictly asleep: some grow extremely slowly, some are in other low-activity states, and the mechanisms differ between antibiotics and bacteria. Persistence is not the same as inherited resistance, but persisters that survive give resistance mutations more chances to turn up." },
    { kind: "mainstream", text: "Gurdon's 1962 donors were differentiated gut cells of feeding tadpoles. The 10 of 726 were normal feeding tadpoles after first transfers. Dolly was born in 1996 and reported in 1997. Most body cells have much the same nuclear genome; immune-cell rearrangements, somatic mutations and the loss of the nucleus in mature mammalian red cells are exceptions." },
    { kind: "simplified", text: "The sugar switch reduces concentrations to two settings and omits tiny basal transcription when repressed. Allolactose is the natural inducer. Glucose also affects lactose uptake; the drawing shows the two transcriptional controls." },
    { kind: "simplified", text: "The toggle and Waddington's landscape are small models. Regulatory networks, chromatin and external signals all help maintain cell fate. Reprogramming changes those conditions and need not retrace development step by step." },
    { kind: "mainstream", text: "Pluripotent cells can give rise to cell types of all three germ layers. Making a whole individual including its supporting tissues requires a different potential. The first 2006 induced cells resembled embryonic stem cells in many, but not all, respects." },
    { kind: "simplified", text: "The two-colour plot illustrates the pattern, using the same scale for both colours. In the cell the two proteins are mixed together. The drawing splits them into two halves only to compare their brightness. The persister drawing exaggerates how many cells are asleep. Neither figure shows measured data." },
  ],
  sources: [
    "Gurdon JB. The developmental capacity of nuclei taken from intestinal epithelium cells of feeding tadpoles. <i>J Embryol Exp Morphol</i> 10, 622–640 (1962). (Nuclear transfer, brush borders and first-transfer results.)",
    "Wilmut I et al. Viable offspring derived from fetal and adult mammalian cells. <i>Nature</i> 385, 810–813 (1997). (Dolly and an adult mammary-cell nucleus.)",
    "Jacob F, Monod J. Genetic regulatory mechanisms in the synthesis of proteins. <i>J Mol Biol</i> 3, 318–356 (1961). Alberts B et al. <i>Molecular Biology of the Cell</i>, 7th ed., ch. 7 (2022). (The lac operon, positive and negative regulation, cell differentiation.)",
    "Gardner TS, Cantor CR, Collins JJ. Construction of a genetic toggle switch in <i>Escherichia coli</i>. <i>Nature</i> 403, 339–342 (2000). (Bistability and memory after a transient signal.)",
    "Waddington CH. <i>The Strategy of the Genes</i> (1957). (The developmental landscape.)",
    "Takahashi K, Yamanaka S. Induction of pluripotent stem cells from mouse embryonic and adult fibroblast cultures by defined factors. <i>Cell</i> 126, 663–676 (2006). (Four factors, the cells' capabilities and limits.)",
    "Elowitz MB, Levine AJ, Siggia ED, Swain PS. Stochastic gene expression in a single cell. <i>Science</i> 297, 1183–1186 (2002). (Two colours distinguish two sources of noise.)",
    "Balaban NQ, Merrin J, Chait R, Kowalik L, Leibler S. Bacterial persistence as a phenotypic switch. <i>Science</i> 305, 1622–1625 (2004). (Persisters followed one by one in narrow channels.)",
  ],
};
