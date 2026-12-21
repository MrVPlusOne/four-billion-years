import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, story, paper } = markup("en");

export const ep6En: Episode = {
  number: 6,
  title: "Gene Switches",
  subtitle: "What tells a cell which pages of DNA to read?",
  minutes: 45,

  opening: {
    title: "Can a gut-cell nucleus swim?",
    html: `
<p>Watch a tadpole swim. Muscles flick its tail from side to side while cells lining its gut absorb food. Have the gut cells simply skipped the pages for making muscle, or torn them out altogether? As with the nerve cell in episode 5, you can’t tell by watching them at work.</p>
<p>In 1962 John Gurdon gave a nucleus from one of those gut cells a new job, taking the place of a frog egg’s own nucleus, which no longer worked.</p>
${bet(
  "gut-nucleus",
  "Out of 726 frog eggs that received a gut-cell nucleus on the first transfer, how many grew into normal feeding tadpoles?",
  [
    { label: "None; a gut is already a gut", reply: "The donor cells really had settled into a job. Their libraries still held a few surprises." },
    { label: "Around ten", reply: "You called it. A tiny number, yet plenty to overturn the idea that the other pages had been torn out." },
    { label: "Nearly all; it's the same DNA", reply: "You're right that the manual is still there, but you're giving the frog egg too much credit for taking it over." },
  ],
  `<p>Ten. Those ten eggs grew into normal feeding tadpoles, complete with swimming tails, working muscles and nerves, and a brand-new gut of their own.</p>
<p>The donor tadpoles were old enough to feed themselves. Each gut cell wore a dense row of fine bristles on the side facing into the gut, a visible sign that it had settled into its trade. Even one success would rule out the idea that all the unused pages had been torn out. At least some gut-cell nuclei still held the instructions for making other tissues.</p>
<p>Transfers could fail in several ways. Some eggs never even began to divide normally. And even if they did, keeping the manual is one thing. Opening it at the right page on cue is quite another. The part of the egg outside the nucleus, its cytoplasm, contains proteins and signals that can rearrange which pages lie open. If a page stays shut past the moment the embryo needs it, development can stall.</p>
<p>More than thirty years later, Dolly the sheep, born in 1996, brought the story to mammals. Her nucleus came from a culture of mammary cells from an adult ewe. There, too, was enough information to make a whole animal.</p>`,
)}
<p><strong>How does a cell decide which pages to read right now and which to leave shut?</strong> Start with the pages a bacterium needs for lunch.</p>`,
  },

  acts: [
    {
      title: "Two sugars for lunch",
      html: `
<p>Imagine you’re an <i>E. coli</i> bacterium making a living in a gut. Today’s lunch includes glucose, which you can break down straight away. There’s lactose too. For that you need two tools, one to haul it inside and one to snip it apart.</p>
<p>Both tools are proteins. Work starts with reading the right pages of DNA, copying them onto a slip of messenger RNA for the ribosomes from episode 4. Making tools costs amino acids and ties up ribosomes. By the arithmetic of episode 1, a lineage that wastes less on idle equipment can turn the savings into another bacterium a little sooner.</p>
${bet(
  "two-sugars",
  "There’s still plenty of glucose, and lactose has made it inside the cell too. Will the bacterium start copying those pages to make the tools for lactose?",
  [
    { label: "Flat out; eat both at once", reply: "With both sugars at hand, eating both sounds quickest. Making all that equipment costs something too." },
    { label: "At a low level", reply: "You called it. A little now, and plenty once glucose runs low." },
    { label: "Shut tight; no copies at all", reply: "With glucose to spare there’s certainly no hurry. Still, those pages do get copied occasionally." },
  ],
  `<p>At a low level. The genes for bringing in lactose and splitting it sit together on the DNA, sharing a single starting point. This stretch is called the lac operon. The enzyme that copies DNA into RNA is RNA polymerase.</p>
<p>Two proteins can land near the starting point, a blocker and a helper. When lunch changes, which signal does each one listen to?</p>
${sim("lactose-switch", "More dark waves mean faster copying. After step four, choose your own menu.")}
<p>With the blocker in place, how does the first bit of lactose ever get in? Every so often the blocker lets go just long enough for a copy or two. That leaves a little equipment on hand to import and split lactose. Some of the first lactose to get in is converted to allolactose, the little molecule you saw attach to the blocker.</p>
<p>How does the helper know glucose is scarce? One of the proteins involved in importing glucose doubles as a messenger. When little glucose comes through, it helps switch on the enzyme that makes a signal molecule. Binding that signal makes it easier for the helper to latch onto DNA.</p>
<p>François Jacob and Jacques Monod published the classic model of this switch in 1961. The helper’s part came to light later.</p>
<p>No molecule knows the whole menu. <strong>Two proteins, each responding to one signal, let copying run flat out only when lactose is present and glucose is scarce.</strong></p>`,
)}
<p>Lunch changes, and so do the signals reaching a cell. If a signal comes and goes, can you tell afterwards that it was ever there?</p>`,
    },
    {
      title: "After you take your finger off",
      html: `
<p>Take your finger off a doorbell and it falls silent. Take your finger off the button of a retractable pen and the tip stays out. One follows your finger. The other keeps a record of that push in the position of its parts.</p>
<p>Inside a cell, there’s a complication. A spring can last for years inside a pen, but proteins break down. Whenever a bacterium divides, the proteins it already has are shared between two daughters.</p>
<p>In 2000 Timothy Gardner, Charles Cantor and James Collins built a switch in <i>E. coli</i>. Call the two proteins in charge A and B. Plenty of A blocks the entrance to the gene for B. Plenty of B does the same to A.</p>
<p>At first there was plenty of A and very little B. A brief signal from outside gave B the upper hand. More than twenty hours passed after the signal ended. The bacteria divided again and again.</p>
${bet(
  "after-pulse",
  "When the researchers looked again, what did they find?",
  [
    { label: "Equal amounts of A and B", reply: "The rules are symmetric, yes, but a push in the past can break the symmetry of the outcome." },
    { label: "A state with plenty of B", reply: "You called it. By holding A down, today's B clears the way for the next crop of B." },
    { label: "Once the original B goes, so must the memory", reply: "You got the fate of each individual molecule right. What keeps the memory isn't a long-lived molecule, but the relationship maintained as molecules turn over." },
  ],
  `<p>It behaved like the pen. B stayed high. The researchers could tell which way the switch was set by how brightly the cells glowed. Even after all that time they could still tell the group that had received the signal from the group that hadn’t.</p>
<p>Was it still the original B, or had fresh molecules taken over? Give B a push in this model and you can tell the two apart.</p>
${sim("cell-toggle", "Shading marks the pulse. Solid lines show totals. The dashed line tracks just the molecules of the pulsed protein present when the pulse ended. Start at low noise, then try high.")}
<p>Before the old B disappears, it has already driven A down. With little A left to block the entrance, the cell makes fresh B. B holds down A, and A normally holds down B, so a rise in B makes it easier to replenish B. That’s positive feedback.</p>
<p>At low noise, even if you missed the button press, the end of the curves tells you which side was pushed last. Swap the names A and B and the same logic holds. With strong enough suppression there are two stable resting places. If B dips a little, there’s still enough to hold A down while fresh B takes its place. Let B fall far enough for A to get the upper hand and the very same loop keeps A ahead.</p>
<p>How does a nerve cell in your body remember what it is for decades? Interlocking switches help keep the same pages open, along with signals from neighbouring cells and the way proteins pack the DNA.</p>
<p>Take one of the transposons from episode 1. Pack that stretch of DNA tightly and the enzyme that copies it into RNA can hardly squeeze in. When a cell divides and the DNA is copied, chemical marks on the old packaging proteins can guide the marking of new ones nearby, keeping the same page tightly packed.</p>
<p><strong>A cell can store a memory in a self-sustaining relationship, even as the molecules on duty keep changing shifts.</strong></p>`,
)}
<p>Take a cell in your skin that’s already settled into a trade. Can it ever change jobs?</p>`,
    },
    {
      title: "A ball in a valley",
      html: `
<p>A ball rolls down a hillside until the valley ahead of it forks. In 1957 the developmental biologist Conrad Waddington drew a scene like this to picture how the cells in an embryo take on different jobs.</p>
<p>In the funnel from episode 5, a single protein chain slid downhill. Here the ball is a whole cell. Its position from left to right stands for the combined settings of many gene switches. The deeper the valley, the harder it is for the ball to cross the ridge into the next one. What if the landscape itself could change?</p>
<p>In 2006 Kazutoshi Takahashi and Shinya Yamanaka studied mouse fibroblasts, cells common in skin. Could proteins that control gene switches, called regulatory factors, give a fibroblast the chance to become many kinds of tissue again?</p>
<p>That’s quite a network to reckon with. Consider our own bodies, with over two hundred cell types and some twenty thousand protein-coding genes.</p>
${bet(
  "fate-dials",
  "How many regulatory factors did they eventually find were enough to reopen those paths for some mouse fibroblasts?",
  [
    { label: "Four", reply: "You called it. They flipped switches that control other switches." },
    { label: "At least two hundred, one for each cell type", reply: "How many roads a cell might eventually take is a different number from how many hands it takes to throw the master switches." },
    { label: "It took everything an egg contains", reply: "An egg certainly comes stocked for embryonic development. Here they managed to do without the egg altogether." },
  ],
  `<p>Just four. ${paper("Takahashi and Yamanaka", "10.1016/j.cell.2006.07.024", "Takahashi & Yamanaka, Cell 2006")} found that with those four factors a small fraction of fibroblasts formed colonies that could keep dividing and develop into many different tissues. They became known as induced pluripotent stem cells. The first crop resembled embryonic stem cells, the unspecialised cells in an early embryo, in many ways, though not in every detail.</p>
<p>Having a choice of paths again is still a long way from making a whole mouse. Back on the hillside, how much difference can the timing of a gentle push make?</p>
${sim("fate-valleys", "The bold edge shows the slope now, and circles on the graph mark two identical pushes to the right at different times. We chose a symmetric model, and a single valley doesn’t imply pluripotency.")}
${story(
  "From 24 down to 4",
  `<p>In his Nobel lecture, Yamanaka recalled starting with 24 candidates and little confidence that the answer was even on the list. No single candidate did the job, yet together they produced a change. They narrowed the list from 24 to just four. In 2012 Yamanaka shared the Nobel Prize in Physiology or Medicine with Gurdon for two discoveries more than forty years apart.</p>`,
)}
<p>How can four keys open so many rooms? They open the key cupboard. The four factors control whether other genes get read, and many of those genes control still more genes. A change can ripple through the whole network. Most cells still never make the switch. Some of the switches the factors need to reach lie buried in tightly packed DNA.</p>
<p><strong>A specialised cell’s identity is often held steady by many switches working together. Changing a few that control others can sometimes bring the cell back to the fork.</strong></p>`,
)}
<p>Picture that hillside again. As the ridge between two valleys rises, a slight lean to either side can send a ball into a different valley. Where might that tiny difference come from in the first place?</p>`,
    },
    {
      title: "Two identical bacteria",
      html: `
<p>Under the microscope, a whole crowd of <i>E. coli</i> share one drop of water. They’re close kin, fresh from division, with the same sugar and the same temperature. One of their genes makes a protein that glows. The more of it a cell holds, the brighter it looks.</p>
${bet(
  "twin-lights",
  "Same DNA, same surroundings, same rules for copying. What brightnesses will the bacteria show at any one instant?",
  [
    { label: "Identical, provided the surroundings match", reply: "What matches is the chance of a collision. Two equally fair coins don't have to land the same way up." },
    { label: "Some bright, some dim", reply: "You called it. When molecules are few, one extra encounter makes a visible difference." },
    { label: "All on or all off, nothing in between", reply: "The word ‘switch’ does suggest just on or off. But even ordinary copying rises and falls at random." },
  ],
  `<p>Some bright, some dim. Remember the boiling soup of episode 2: molecules meet only by random thermal collisions. The enzyme that copies DNA into RNA has no appointment to arrive at a gene at ten o’clock sharp. One bacterium may just have finished a round of copying while its neighbour is still waiting for the first bump. When only a few molecules are present, that luck shows up immediately: add one molecule to two and the count jumps by half; add one to two thousand and you would scarcely notice.</p>
<p>Those differences actually have two distinct sources. One belongs to the whole cell: one bacterium may be slightly bigger, with more ribosomes, so it makes more of everything at once. The other belongs to each individual gene: even inside the same cell, which copy of a gene gets bumped first is still a roll of the dice.</p>
<p>In 2002 Michael Elowitz and colleagues found a neat way to tell the two apart. In each bacterium, two switches followed the same rules. One governed a protein that glowed cyan, the other one that glowed yellow. When both colours brighten or dim together, you’re seeing a difference in the whole cell. A mismatch between the two colours in a single cell reveals the luck of the individual genes.</p>
${sim("two-colour-cells", "Each dot pairs two readings, with one unit of light per unit of protein in this model. A diagonal band suggests a shared influence, but size is only one possibility.")}
<p>Zoom out to the whole drop and the random swings cancel out, leaving a steady average brightness. If what you care about is whether one particular cell tips into another valley at a fork, the average for the drop won't tell you.</p>
<p><strong>Two cells with the same DNA and the same lunch can still make different amounts of protein, and even two switches following the same rules inside a cell get different rolls of the dice.</strong> The collisions of episode 2 deliver the parts, but the timing varies. In a network of interacting switches, a tiny head start can grow big enough to influence which path the cell takes.</p>`,
)}
<p>Now look at a different crowd of bacteria. This time the question under the microscope is which ones are still alive.</p>
${bet(
  "persisters",
  "A group of <i>E. coli</i> share a common ancestor. An antibiotic kills almost all of them. In a 2004 study by Balaban and colleagues, what saved the few survivors they tracked?",
  [
    { label: "A lucky mutation for resistance in their DNA", reply: "That’s often how natural selection works, as we saw in episode 1. But these survivors’ offspring were still sensitive to the drug." },
    { label: "They were hiding in a corner the drug didn't reach", reply: "A tight clump could indeed provide shelter. Under the microscope, though, these cells were as exposed as their neighbours." },
    { label: "They happened to be asleep", reply: "You called it. Asleep here means they’d stopped work for a while." },
  ],
  `<p>They happened to be “asleep”. Nathalie Balaban and colleagues followed individual bacteria under a microscope. Some survivors had stopped growing <em>before</em> the drug arrived. Once it was gone they grew again, and their offspring were as sensitive to it as ever.</p>
<p>Some antibiotics disrupt the work of building a cell wall. That can be devastating to a bacterium busy growing and dividing. If construction has temporarily stopped, the drug may have little to disrupt.</p>
<p>These bacteria are called persisters. What got them through was a temporary state. Some persisters keep growing, just very slowly. For the whole population, having a few members doze off now and then is like an insurance policy. It costs a few offspring in good times. In a disaster, the sleepers may be all that’s left to carry on the line. They may help explain why some infections keep coming back after treatment.</p>
<p>What would inherited resistance look like? The bacteria could keep growing even with the drug there, and so could their offspring.</p>
${sim("persisters", "The rings mark sleeping cells. Watch what happens to the survivors’ offspring when the same drug returns, then compare a family with inherited resistance (schematic).")}`,
)}
<p>One bacterium can read signals from its surroundings. What else would you see if you looked inside one of the cells lining a tadpole’s gut?</p>`,
    },
  ],

  ending: {
    title: "The power stations moved indoors",
    html: `
<p>Think back to the swimming tadpole. It takes different proteins to flick a tail and to absorb nutrients through the gut. The pages for making those proteins are themselves under the watch of other proteins.</p>
<p>Put a tadpole’s gut cell and a bacterium side by side. Many animal cells are thousands of times larger than a bacterium by volume. Most of the tadpole cell’s DNA lives in a room wrapped in a membrane, the nucleus from our opening story. Bacteria have no such room.</p>
<p>Look outside the nucleus. The tadpole cell is also full of little power stations, each with the proton turbines from episode 3 spinning inside. Stranger still, those power stations carry DNA of their own.</p>
<p>Where did cells this big and complicated come from? Next episode: <strong>The Great Merger</strong>.</p>`,
  },

  keep: "Proteins pick up signals from outside a cell and hold one another in check, helping decide which genes the cell reads and how often.",
  caveats: [
    { kind: "simplified", text: "Persisters can be in a variety of states, and the mechanisms differ between antibiotics and bacteria. Persistence is not the same as inherited resistance, but persisters that survive give resistance mutations more chances to turn up." },
    { kind: "mainstream", text: "Gurdon's 1962 donors were differentiated gut cells of feeding tadpoles. The count covers only normal feeding tadpoles from first transfers. Dolly was born in 1996 and reported in 1997. Most body cells have much the same nuclear genome; immune-cell rearrangements, somatic mutations and the loss of the nucleus in mature mammalian red cells are exceptions." },
    { kind: "simplified", text: "The sugar switch reduces concentrations to two settings and omits tiny basal transcription when repressed. Allolactose is the natural inducer. Glucose also affects lactose uptake; the drawing shows the two transcriptional controls." },
    { kind: "simplified", text: "The two-protein switch and Waddington’s landscape are simplified models. Regulatory networks, chromatin and external signals all help maintain cell fate. Reprogramming changes those conditions and need not retrace development step by step." },
    { kind: "mainstream", text: "Pluripotent cells can give rise to cell types of all three germ layers. Making a whole individual including its supporting tissues requires a different potential. The first 2006 induced cells resembled embryonic stem cells in many, but not all, respects." },
    { kind: "simplified", text: "The two-colour plot illustrates the pattern, using the same scale for both colours. In the cell the two proteins are mixed together. The drawing splits them into two halves only to compare their brightness. The persister drawing exaggerates the fraction of survivors. Neither figure shows measured data." },
  ],
  sources: [
    "Gurdon JB. The developmental capacity of nuclei taken from intestinal epithelium cells of feeding tadpoles. <i>J Embryol Exp Morphol</i> 10, 622–640 (1962). (Nuclear transfer, brush borders and first-transfer results.)",
    "Wilmut I et al. Viable offspring derived from fetal and adult mammalian cells. <i>Nature</i> 385, 810–813 (1997). (Dolly and an adult mammary-cell nucleus.)",
    "Jacob F, Monod J. Genetic regulatory mechanisms in the synthesis of proteins. <i>J Mol Biol</i> 3, 318–356 (1961). Alberts B et al. <i>Molecular Biology of the Cell</i>, 7th ed., ch. 7 (2022). (The lac operon, positive and negative regulation, cell differentiation.)",
    "Gardner TS, Cantor CR, Collins JJ. Construction of a genetic toggle switch in <i>Escherichia coli</i>. <i>Nature</i> 403, 339–342 (2000). (Fig. 4c, the two groups’ fluorescence after the signal ended.)",
    "Waddington CH. <i>The Strategy of the Genes</i> (1957). (The developmental landscape.)",
    "Takahashi K, Yamanaka S. Induction of pluripotent stem cells from mouse embryonic and adult fibroblast cultures by defined factors. <i>Cell</i> 126, 663–676 (2006). <a href=\"https://doi.org/10.1016/j.cell.2006.07.024\">doi:10.1016/j.cell.2006.07.024</a> (Regulatory factors, the cells’ capabilities and limits.)",
    "Yamanaka S (2012). The winding road to pluripotency. Nobel Lecture. (Candidate factors and the team’s early doubts.)",
    "Elowitz MB, Levine AJ, Siggia ED, Swain PS. Stochastic gene expression in a single cell. <i>Science</i> 297, 1183–1186 (2002). (Two colours distinguish two sources of noise.)",
    "Balaban NQ, Merrin J, Chait R, Kowalik L, Leibler S. Bacterial persistence as a phenotypic switch. <i>Science</i> 305, 1622–1625 (2004). (Persisters followed one by one in narrow channels.)",
  ],
};
