import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, story, t } = markup("en");

const RNASE = (w = "ribonuclease") => t(w, "An enzyme that cuts long strands of RNA into shorter pieces.");
const AMINO = (w = "amino acids") => t(w, "The 20 building blocks of proteins. They share the same backbone, while each has a different side chain.");
const SIDECHAIN = (w = "side chain") => t(w, "The small chemical branch sticking off an amino acid's backbone. It decides whether that link is water-loving, oily, charged or bulky.");
const HYDROPHOBIC = (w = "hydrophobic") => t(w, "Water-fearing, like oil. In water, hydrophobic parts get pushed together, just like the oil droplets in episode 2.");
const ENZYME = (w = "enzyme") => t(w, "A catalyst that speeds up a chemical reaction in a cell. Almost all enzymes are folded proteins.");
const PRION = (w = "prion") => t(w, "An infectious agent made only of misfolded protein. It carries no DNA or RNA; it spreads by templating its shape onto normal copies.");

export const ep5En: Episode = {
  number: 5,
  title: "Protein Origami",
  subtitle: "How does a floppy chain become a machine?",
  minutes: 45,

  opening: {
    title: "Take the scissors apart",
    html: `
<p>At the end of episode 4, the ribosome had just let go of a long chain of ${AMINO()}. It is only a one-dimensional string of beads. Yet the proton turbine in episode 3 has a spinning shaft and precision notches, and every working part in a cell has a specific three-dimensional shape. How does a floppy string know where to bend so it becomes a working machine?</p>
<p>There is a direct way to test it: take a working little machine, unfold it back into a limp string, and then let go to see whether it can put itself back together.</p>
<p>In the late 1950s and early 1960s, the American biochemist Christian Anfinsen and his colleagues ran that experiment. They picked a tiny pair of molecular scissors called ${RNASE()}, a protein that cuts RNA. Its chain is 124 ${AMINO()} long: every amino acid shares the same backbone, with a different chemical branch sticking off the side called a ${SIDECHAIN()}. The chain loops back on itself and is pinned in shape by four little cross-links between sulphur-containing ${SIDECHAIN("side chains")}.</p>
<p>In a test tube, Anfinsen added chemicals that undid all four sulphur fastenings and broke every weaker attraction holding the fold together. The scissors uncoiled into a tangled string and could no longer cut RNA. Only one thing was left untouched: the order of those 124 ${AMINO()} along the chain.</p>
${bet(
  "rnase-return",
  "Wash those chemicals away and leave the chains in a gentle watery solution. There is no cell, no helper, and no folded copy to imitate. What happens?",
  [
    { label: "Scrap for good", reply: "A boiled egg really never does unboil. These little scissors have a different ending." },
    { label: "A heap of folds, with only a lucky few that cut", reply: "A very sensible guess: the eight loose sulphur ends alone can pair up in 105 ways, so blind luck would get all four right less than one time in a hundred." },
    { label: "The batch recovers almost all its cutting power", reply: "You called it. The tube could cut RNA again." },
  ],
  `<p>Almost all of its cutting power came back. In the right watery solution, the unfolded chains refolded on their own and went straight back to cutting RNA.</p>
<p>That is a demanding test. A random crumpled ball will not cut RNA. When folded properly, the scissors form a small cleft on their surface sized to grip a stretch of RNA, called the active site. The ${SIDECHAIN("side chains")} that do the actual cutting sit far apart along the chain and have to land right beside one another around that single pocket.</p>
${sim("ribonuclease", "Trace positions 12, 41 and 119 from the unfolded chain to the active site. Each stretch keeps its colour from the sketch above to the measured structure below.")}`,
)}
<p>A quick bit of arithmetic shows how striking this is. The chain has eight sulphur ends that must pair up into four cross-links. The first end has 7 possible partners; once that pair is closed, the next loose end has 5 choices, then 3, then 1. That is 7 × 5 × 3 × 1 = 105 ways to fasten them. Paired at random, fewer than one molecule in a hundred would get all four links right.</p>
<p>Nobody sat in that test tube sorting good scissors from bad, and there was no blueprint to follow. The only thing that survived the dismantling was the order of the ${AMINO()}. That means <strong>all the information needed for the three-dimensional shape is already written into the one-dimensional sequence.</strong></p>
<p>Which immediately raises a harder puzzle. A chain has no eyes and no plan. Out of a staggering number of possible ways to bend, how does it find the right one so fast?</p>`,
  },

  acts: [
    {
      title: "Water gets a vote",
      html: `
<p>First, see how hopeless blind trial and error would be. Imagine a chain with just 100 joints, where each joint has only 3 possible angles. Three joints give 27 shapes, ten give nearly 60,000, and a hundred give 3<sup>100</sup>, or roughly 5 × 10<sup>47</sup> shapes.</p>
<p>Even if the chain could try a trillion shapes every second and had started at the Big Bang, it would barely have dented the list by today.</p>
${bet(
  "fold-clock",
  "In real water, how long does a quick-folding small protein actually take to find its working shape?",
  [
    { label: "Microseconds to milliseconds", reply: "You called it. It can finish folding many times over before you finish a single blink." },
    { label: "About overnight", reply: "Some large proteins really do take their time, but a quick little chain finishes before you finish clicking this option." },
    { label: "It has to wait for the cell to bend every joint", reply: "Some complex proteins do need helpers inside a cell, but there wasn't even a cell in Anfinsen's test tube." },
  ],
  `<p>Microseconds to milliseconds. Slower ones take seconds or longer. In 1969, the physicist Cyrus Levinthal pointed out the paradox: proteins fold far too fast to be trying out every possible shape one by one.</p>`,
)}
<p>A chain doesn't search every shape because it doesn't have to guess blindly. The secret comes straight out of episode 2: <strong>oil and water.</strong></p>
<p>In episode 2 we saw that water molecules jostle oil droplets together, a pull called the ${HYDROPHOBIC()} effect: water molecules like to link hands with one another (via hydrogen bonds), and an oily molecule gets in their way, so pushing oil together leaves the water freer. And the ${SIDECHAIN("side chains")} from the opening have very different chemical tastes: some get along happily with water, while others are oily and water-shy.</p>
<p>Inside a cell, restless water molecules batter the chain nonstop, bending it every which way. Whenever two oily ${SIDECHAIN("side chains")} happen to bump together, they hide a patch of oily surface from the water. The surrounding water molecules can link hands more freely, so that bend is steadier and lasts a little longer. By contrast, a bend that forces two atoms into the same spot doesn't survive for an instant.</p>
${sim("folding-chain", "A simplified 2D toy chain. Solid lines are the backbone; dashed lines appear when oily beads far apart along the chain meet. Press Play and watch how long a dash lasts, then switch to “No preference”: the bead order and jostling stay the same.")}
<p>Play with it for a moment and two things stand out. First, folding isn't a neat march straight to the answer: two hard-won dashed contacts can still get knocked apart by water and form again. Second, stretch the chain and run it twice and it takes a different route each time, yet with the oily preference turned on it collapses into a compact ball without ever trying all its options.</p>
<p>A real protein chain also has positive and negative charges, hydrogen bonds linking one part of the chain to another, and ${SIDECHAIN("side chains")} of very different sizes. Those extra rules are far stricter than our toy chain's, so instead of any old compact lump, they pin down one precise shape. Think back to those eight sulphur ends. The bends bring particular partners within reach of each other, so the chain needn’t pick blindly among 105 pairings.</p>
<p>Remember the fitness landscape from episode 1? There, whole populations climbed uphill over many generations. Here, one single chain slides downhill: picture every possible fold as a point on a terrain, with steadier shapes drawn lower down. If the terrain were a flat golf course with one tiny hole, the chain could only stumble in by luck. In reality, each hidden oily patch and matched attraction makes the fold a little steadier and lowers its height, turning the terrain into a wide, bumpy funnel: from almost anywhere around the rim, many sloping paths lead down to the same bottom.</p>
<p><strong>Heat supplies the random bends; the chemistry of water and side chains decides which bends stick.</strong></p>
<p>Why go to all this trouble to lock in one exact three-dimensional shape? Next, see what a folded shape does to an impossibly slow chemical reaction.</p>`,
    },
    {
      title: "Without an enzyme",
      html: `
<p>A sheet of paper on your desk will burn to ash, turning into carbon dioxide and water while releasing heat. That means ash is a much steadier state than paper. Yet the paper sat there all night touching oxygen in the air, and nothing happened.</p>
<p>The catch is the hurdle in the middle. Before new chemical bonds can form, old bonds have to stretch and loosen into an awkward, half-broken arrangement that takes extra energy to reach. Random heat collisions do occasionally knock molecules into that strained pose, but the more energy it costs, the rarer that lucky hit becomes.</p>
<p>A large share of the working proteins in a cell are ${ENZYME("enzymes")}: catalysts that speed up chemical reactions without being used up themselves, precisely by helping reactions over that hurdle. How much difference can one folded protein make? In 1995, the biochemists Anna Radzicka and Richard Wolfenden measured a dramatic example.</p>
<p>To make one of the building blocks of RNA, cells have to clip a carbon dioxide group off a small molecule (orotidine monophosphate). With its ${ENZYME()}, the cell does one round in tens of milliseconds. Radzicka and Wolfenden asked: if you take the ${ENZYME()} away and leave the chemistry to random jostling in room-temperature water, how long do you have to wait?</p>
${bet(
  "enzyme-clock",
  "In neutral water at room temperature, without an enzyme, how long does it take for half the molecules to react on their own?",
  [
    { label: "The time it takes to brew tea", reply: "Many reactions in water really are quick. This one faces an extraordinarily high hurdle." },
    { label: "A century or so", reply: "You've already bet a human lifetime. You still need nearly six more zeros." },
    { label: "About 78 million years", reply: "You called it. A test tube left on a bench in the late age of dinosaurs would be roughly halfway done today." },
  ],
  `<p>About 78 million years. Nobody waited that long, of course: they measured how fast 1-methylorotic acid (a small stand-in for that RNA ingredient, losing carbon dioxide the same way) reacts in much hotter water, then extrapolated back to room temperature. Inside the cell, the enzyme processes that ingredient in tens of milliseconds. Their paper estimated a speed-up of roughly 10<sup>17</sup>-fold.</p>`,
)}
<p>Picture the reaction as crossing a mountain pass, where height represents energy. The starting ingredients sit in the left valley, the products in the right valley, and the awkward, half-broken state sits at the top of the pass between them. Without an ${ENZYME()}, molecules have to wait for a freak heat collision to heave them over the summit, which is why the wait runs to tens of millions of years.</p>
<p>Now bring in a folded protein. As in the molecular scissors, folding brings distant ${SIDECHAIN("side chains")} together around the active site. The ingredient has a ring. The enzyme grips it so that one spot on the ring sits right beside a positively charged ${SIDECHAIN()}.</p>
<p>Why that spot? As the bond to the carbon dioxide group starts to break, negative charge builds up there. Opposite charges attract, so the enzyme steadies the half-broken pose more than the starting one. That lowers the pass.</p>
${sim("enzyme-pass", "Watch the bond on the right of the ring and the dot on the mountain below. This close-up shows one way the active site helps.")}
<p>Lowering the pass speeds things up exponentially: most thermal collisions at room temperature are modest, so the odds of a hit hard enough to clear a barrier drop off exponentially with height. Every drop of about 2.3 ${t("RT", "A measure of thermal energy at the temperature of the reaction, used here as a unit of height.")} multiplies the rate by 10; drop it by the same amount again and you get 100×. Notice that neither valley moves: an ${ENZYME()} cannot change where a reaction starts or ends (which side is steadier). It simply lowers an impossible pass until a reaction that almost never happens runs dozens of times a second. Coming back from the other side, you get the very same lower pass. Both journeys speed up, leaving the final balance between the valleys unchanged.</p>
<p><strong>An enzyme folds a few chemical helpers into exact position, turning a once-in-millions-of-years collision into an everyday event.</strong></p>
<p>If a protein's job depends so tightly on its fold, what happens if you misspell a single letter in its chain? You might expect to ruin one tiny pocket. Next, look at a single-letter change that bends an entire cell out of shape.</p>`,
    },
    {
      title: "From a single letter to a blood vessel",
      html: `
<p>As a red blood cell travels through your body, it has to squeeze through capillaries narrower than itself. Normally it is a soft, dimpled disc that bends easily to slip through and springs straight back.</p>
<p>The disc is packed with oxygen-carrying proteins called haemoglobin. Each haemoglobin molecule is a bundle of four protein chains (two of one kind, two of another) that picks up oxygen in the lungs and drops it off in the tissues. Now swap just one ${AMINO("amino acid")} in one kind of chain (the beta chain), changing a single letter in the protein's sequence.</p>
${bet(
  "sickle-size",
  "Sickle-cell disease comes from that single-letter swap in haemoglobin. What is its most damaging effect?",
  [
    { label: "It can't pick up oxygen at all", reply: "A natural guess for an oxygen carrier. Yet this altered haemoglobin still binds oxygen." },
    { label: "The four chains fall apart", reply: "Look at one molecule on its own and the four chains still hold together fine. The trouble starts in a crowd." },
    { label: "After it unloads oxygen, neighbours stick to it", reply: "You called it. The change sits on the outside, where it drags a whole crowd of neighbours into trouble." },
  ],
  `<p>After it unloads oxygen, neighbours stick to it. The swap changes a tiny patch on the outside of the molecule.</p>`,
)}
<p>Count along the mature beta chain. The sixth ${AMINO("amino acid")} is usually glutamate, negatively charged and water-loving. In sickle haemoglobin it’s valine, whose oily ${SIDECHAIN()} sticks out from the surface. That bump is there even when the molecule is carrying oxygen. Oxygen binds to iron atoms tucked inside the molecule, well away from that bump.</p>
<p>Now watch the neighbour. When it unloads oxygen, its shape shifts slightly, exposing a ${HYDROPHOBIC()} pocket on its own surface. The first molecule’s valine can now tuck into that pocket. In water, the two oily surfaces are steadier pressed together than apart. A single molecule can still carry oxygen, but once they have unloaded their oxygen, pack hundreds of millions of them inside one red blood cell and they can stick together in long, rigid fibres.</p>
${sim("haemoglobin-fibre", "Two haemoglobin molecules up close, with a wider view inside the red blood cell below. Switch oxygen to “Low” and watch the pocket, then try “Usual” haemoglobin at the same oxygen level.")}
<p>If those fibres grow before the red blood cell makes it out of a narrow capillary, the soft disc fills with stiff rods and twists into a rigid crescent, or sickle.</p>
<p>Soft discs slip through tight vessels; stiff sickles jam. Together with other blood cells, they can block small vessels, starving tissue downstream of oxygen and causing severe pain and damage. Trace the pain a patient feels in a hospital bed all the way down, and you land on two tiny oily patches sticking together on the outside of a protein.</p>
<p>Select “Sickle” again, then switch oxygen back to “High” and watch the fibre come apart. In real blood, there is a constant race: a red cell that unloads its oxygen can sometimes escape the narrow vessel and get back to the lungs before a fibre has time to start growing. Still, repeated cycles of stiffening and relaxing wear down the cell membrane, until some cells can no longer bounce back even in the lungs.</p>
<p><strong>One letter changes a molecule's outer surface; put enough matching neighbours in the same room, and that tiny patch reshapes the flow of blood.</strong></p>
<p>An evolutionary question immediately pops up: if this letter is so harmful, why hasn't natural selection wiped it out? Keep one clue for later. Everyone inherits two copies of the haemoglobin gene, one from each parent. Inheriting two sickle copies causes sickle-cell disease, whereas carrying one sickle copy and one normal copy usually leaves you healthy and makes you less likely to get severe malaria where malaria is common. The ordinary haemoglobin in each red cell dilutes the sickle kind. Usually the cell slips through before a fibre has time to form. In episode 8, once we have two copies of every gene on the table, we'll do that arithmetic.</p>`,
    },
    {
      title: "One chain, two ways to fold",
      html: `
<p>In sickle-cell disease, it took a change in DNA to put that oily bump on haemoglobin. Now push the idea one step further: what if the DNA doesn't change by a single letter, and every chain has the exact same sequence? Can trouble still spread?</p>
<p>After Anfinsen's scissors, it is easy to assume that one sequence always means one fold, and that if a single chain happens to fold badly, it is only that one molecule's bad luck. Remember, though, that a cell is crowded with identical neighbours.</p>
${bet(
  "copy-crease",
  "Suppose one chain in a crowd of identical proteins happens to fall into a different, long-lived abnormal shape. None of its neighbours change a single letter. When they bump into it, what can pass down the line?",
  [
    { label: "Only a brief dent that springs right back", reply: "For most proteins that would be true. For a rare few, the abnormal fold is just as sturdy as the normal one." },
    { label: "The misfolded protein writes new letters back into DNA", reply: "DNA is never touched here. The normal and abnormal forms can have the exact same order of amino acids." },
    { label: "The abnormal shape itself gets copied onto other chains", reply: "You called it. Without changing a single letter, a shape can still get copied down the line." },
  ],
  `<p>The shape itself gets copied. For a few proteins, both the normal fold and a misfolded one can be stable.</p>`,
)}
<p>Imagine a short stack of misfolded copies. At either end, the exposed fold acts as a template. A normal copy that bumps into that end can refold to match it and join the stack. Now the newcomer is the template at that end. Our funnel described a chain on its own. In a stack, the pull between neighbours can steady a fold that would otherwise come loose.</p>
<p>What if the stack breaks in two? Where there were two ends, there are now four, so more copies can refold at once. All the while, the cell keeps reading the same DNA and making the same chain. Only the fold changes.</p>
${sim("prion-stack", "Each strand is one copy of the same protein. Follow a normal copy to the end of a stack, then count the growing ends after the break.")}
<p>That is the strange mechanism behind a ${PRION()}, the cause of diseases such as bovine spongiform encephalopathy (mad cow disease). The host's own brain cells normally make this protein. Once an abnormal fold gets in, it copies its shape over and over, piling up and destroying brain tissue.</p>
<p>Keep two jobs separate and the paradox disappears: the host's own gene supplies the chain and its sequence of letters; which fold that chain settles into can also be dictated by the neighbours it meets.</p>
${story(
  "A germ without genes",
  `<p>In 1982, the American neurologist Stanley Prusiner made a claim that sounded like heresy: the infectious agent behind fatal brain diseases like scrapie in sheep might be nothing but a protein, carrying no DNA and no RNA of its own. He called it a prion.</p>
<p>Many biologists thought this broke the basic rules of life: without nucleic acids, what was there to copy? The debate lasted more than a decade, and the answer is the one in this act: what gets copied is not a gene sequence, but a way of folding. Prusiner won the Nobel Prize in Physiology or Medicine in 1997.</p>`,
)}
<p>Look back to episode 1. Our bar for a replicator was deliberately low: any difference that causes more copies of itself to appear has crossed it. <strong>The information that gets copied down a line doesn't have to be letters; sometimes it is a shape.</strong></p>
<p>Trace sickle-cell disease back through a family and you find a mutated gene. Trace a prion back and you follow a crease passed from one encounter to the next.</p>
<p>Sequence and shape are tied together that tightly. Now flip the question around: if all we have is a string of ${AMINO("amino acid")} letters, and we have never seen the protein in a lab, can we read its three-dimensional shape straight off the letters?</p>`,
    },
    {
      title: "Finding a bend in a family history",
      html: `
<p>Imagine a biologist has the ${AMINO("amino acid")} sequence of a new protein and wants to know how it folds. You can hand her one extra pile of data, and she has to choose: either 10,000 identical copies of that sequence from the same bacterium, or a few thousand slightly different versions from distant evolutionary relatives, all descended from the same ancient protein.</p>
${bet(
  "fold-cousins",
  "With nothing to read except letters, which pile is more likely to give away the three-dimensional shape?",
  [
    { label: "The 10,000 identical copies, for stronger evidence", reply: "Reading the same sequence ten thousand times is great for catching typos. But every copy says the exact same thing, so you never see which positions depend on each other." },
    { label: "The few thousand slightly different cousins", reply: "You called it. Every working cousin is a spelling change that evolution has already tested for us." },
    { label: "Neither: letters are a straight line, with no 3D clues", reply: "One line by itself gives little away. Stack the matching positions of thousands of cousins underneath each other, though, and a new direction opens up." },
  ],
  `<p>Take the cousins. Write the same sequence out 10,000 times and every column just repeats one letter. The cousins differ here and there. When two positions tend to change together, that’s a clue they might touch once the chain folds.</p>`,
)}
<p>Picture one chain bent back on itself so that positions 2 and 7 meet. In one cousin a bulky ${SIDECHAIN()} at 2 sticks out like a bump. At 7 a smaller side chain leaves a hollow for it. In another cousin the bump and the hollow trade places. Two big bumps could clash and stop the protein working. Two small ones would leave a gap, and a loose fit can weaken the fold too. Both combinations are less likely to survive generations of natural selection.</p>
<p>But the biologist can’t see the fold. How could she pick out 2 and 7 in the first place? <strong>Read the clue backwards. If two positions keep making room for each other across many relatives, they may sit side by side in the folded protein.</strong></p>
<p>Line up the sequences, one relative per row. Each column is the same position along the chain. Each letter tells you which amino acid sits there, so you know how bulky its side chain is. Here we’ve replaced the letters with big and small dots. In rows A and B, which side has the bump?</p>
${sim("fold-relatives", "The numbers on the chain match the columns in this table of eight invented relatives. A dashed line joins two positions that might touch.")}
<p>Tap “Next”, then “Hide 5”. Knowing the size at 2 is no help in guessing the size at 5, because all four combinations turn up. Tap “Next” again, then “Hide 7”. Now whenever 2 is big, 7 is small, and vice versa, in all eight rows. That makes 2 and 7 worth trying together, though the pattern alone can’t prove they touch.</p>
<p>Bring 2 and 7 together and the ends of the chain can still swing apart. Look back at the table. Columns 1 and 8, and columns 3 and 6, show the same pattern of one big and one small in every row. Keep those pairs close as well, and the chain has far fewer ways to bend. Collect enough of these clues and you can start to see the shape of the whole protein.</p>
<p>AlphaFold uses patterns like these in related sequences along with what it has learned from protein structures measured in the lab. Together they help it predict the three-dimensional shape of a new protein. Half of the 2024 Nobel Prize in Chemistry went to protein structure prediction.</p>`,
    },
  ],

  ending: {
    title: "A shelf full of scissors",
    html: `
<p>Return to Anfinsen's test tube of ${RNASE()}. The genetic code from episode 4 only determines the one-dimensional order of ${AMINO()}. Water, thermal jostling and the push and pull of ${SIDECHAIN("side chains")} fold that order into a working pair of RNA-cutting scissors. By the end of this episode we have even walked the trail backwards, reading the letters of distant cousins to spot which parts of an ancient fold touched.</p>
<p>Now look at your own body. A liver cell pours albumin into your bloodstream to help keep blood fluid balanced; a nerve cell stretches down to your fingertip carrying electrical pulses. The two cells do completely different jobs and are packed with completely different protein machines.</p>
<p>Yet pull the nuclear DNA out of a liver cell and a nerve cell, and you will find essentially the same set of instructions, down to the order the pages sit on the shelf. Both shelves hold the page for albumin and the pages for electrical channels. The liver cell opens one; the nerve cell opens the other. Who is turning the pages?</p>
<p>One genome, more than two hundred different kinds of cell. Next episode: <strong>Gene Switches</strong>.</p>`,
  },

  keep: "The order of an amino-acid chain decides which parts settle comfortably together; once folded, distant parts meet and work as a machine.",

  caveats: [
    { kind: "mainstream", text: "Anfinsen's conclusion depends on the environment. Many large or complex proteins need chaperones, membranes or partner subunits to fold properly inside a crowded cell; many proteins (or regions of them) also work without a fixed shape." },
    { kind: "estimate", text: "The 3¹⁰⁰ figure is a deliberately simplified exhaustive-search calculation to show that blind guessing cannot work. The 78 million years is the uncatalysed half-life in neutral water at room temperature, extrapolated from high-temperature rates of 1-methylorotic acid, a small stand-in for the natural substrate; tens of milliseconds is one turnover of the enzyme on its natural substrate, orotidine 5′-monophosphate." },
    { kind: "simplified", text: "The 2D toy chain simplifies water's hydrophobic effect into a contact preference between oily beads and cannot predict real protein structures. The energy-pass sketch shows only part of the molecule, with the ring drawn schematically. At first the negative charge is on the carbon dioxide group, farther from the positive side chain. As the bond breaks, it shifts to the spot on the ring right beside that side chain. The sketch omits proton transfer and holds temperature, the rate prefactor and endpoint energies fixed. The red blood cell figure enlarges one molecular contact and simplifies nucleation, fibre geometry and cumulative membrane damage." },
    { kind: "simplified", text: "The prion figure shows growth at the ends of a stack. Its shapes, counts and timing are illustrative. It leaves out the rare event of a normal protein misfolding on its own." },
    { kind: "simplified", text: "The eight-relative table is an invented teaching example. In real sequence families, two columns can vary together simply because both follow a third site or share a common ancestor; separating direct contacts requires large sequence alignments and statistical methods. Predicting a folded shape also does not tell you the route the chain took to fold." },
  ],

  sources: [
    "Anfinsen CB, Haber E, Sela M, White FH Jr (1961). The kinetics of formation of native ribonuclease during oxidation of the reduced polypeptide chain. <i>PNAS</i> 47:1309–1314. (Recovery of enzyme activity.)",
    "Protein Data Bank, entry 7RSA. (Bovine ribonuclease A, the folded structure shown in the opening.)",
    "Dill KA, MacCallum JL (2012). The protein-folding problem, 50 years on. <i>Science</i> 338:1042–1046. (Folding times, the hydrophobic effect and energy funnels.)",
    "Radzicka A, Wolfenden R (1995). A proficient enzyme. <i>Science</i> 267:90–93. (Uncatalysed half-life and roughly 10¹⁷-fold rate enhancement.)",
    "Rishavy MA, Cleland WW (2000). Determination of the mechanism of orotidine 5'-monophosphate decarboxylase by isotope effects. <i>Biochemistry</i> 39:4569–4574. (Evidence for a positively charged side chain stabilizing negative charge on the ring.)",
    "Harrington DJ, Adachi K, Royer WE Jr (1997). The high resolution crystal structure of deoxyhemoglobin S. <i>Journal of Molecular Biology</i> 272:398–407. (Intermolecular contacts in sickle haemoglobin; PDB 2HBS.)",
    "Allison AC (1954). Protection afforded by sickle-cell trait against subtertian malarial infection. <i>BMJ</i> 1:290–294. (Sickle-cell trait and malaria.)",
    "Prusiner SB (1997). Prions. Nobel Lecture. (Prion diseases and the two forms of a host protein.)",
    "Morcos F et al. (2011). Direct-coupling analysis of residue coevolution captures native contacts across many protein families. <i>PNAS</i> 108:E1293–E1301. (Inferring 3D contacts from co-variation.)",
    "Jumper J et al. (2021). Highly accurate protein structure prediction with AlphaFold. <i>Nature</i> 596:583–589. Nobel Prize in Chemistry 2024, Royal Swedish Academy of Sciences. (Protein structure prediction.)",
  ],
};
