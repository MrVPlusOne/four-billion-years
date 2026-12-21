import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, story, paper } = markup("en");


export const ep5En: Episode = {
  number: 5,
  title: "Protein Origami",
  subtitle: "How does a floppy chain become a machine?",
  minutes: 45,

  opening: {
    title: "Take the scissors apart",
    html: `
<p>A ribosome has just finished stringing amino acids together. Who tells the chain where to bend?</p>
<p>Researchers used chemicals to undo a tiny pair of molecular scissors that cut RNA. Unfolded, the chain still had all 124 amino acids in their original order. It couldn’t make a single cut.</p>
${bet(
  "rnase-return",
  "The chemicals are gone. The chains are back in a mild, watery solution. No cells, no helpers, no folded pair of scissors to copy. What happens?",
  [
    { label: "Scrap for good", reply: "A boiled egg really never does unboil. These little scissors have a different ending." },
    { label: "A heap of folds, with only a lucky few that cut", reply: "A very sensible guess: the eight loose sulphur ends alone can pair up in 105 ways, so blind luck would get all four right less than one time in a hundred." },
    { label: "The batch recovers almost all its cutting power", reply: "You called it. The tube could cut RNA again." },
  ],
  `<p>Almost all the cutting power came back. The chains refolded on their own and went back to snipping RNA.</p>
<p>The American biochemist Christian Anfinsen and his colleagues did this work in the late 1950s and early 1960s. Their scissors were a protein called ribonuclease. The chain loops back on itself. Eight sulphur-containing side chains link up in pairs, fastening the fold in four places like press studs. All four had come undone.</p>
<p>What if they fastened at random? The first loose end has 7 possible partners. Once that pair is closed, the next loose end has 5 choices, then 3, then 1. That’s 7 × 5 × 3 × 1 = 105 ways to pair up, with less than one chance in a hundred of getting all four right.</p>
<p>To cut RNA, the scissors also need a pocket that fits it snugly, the active site. Count along the chain and see how far apart positions 12, 41 and 119 are. Their side chains all have to meet around that one pocket.</p>
${sim("ribonuclease", `Drag to rotate, or pick a number to follow it. After the ${paper("crystal structure", "10.2210/pdb7RSA/pdb", "Wlodawer & Gilliland, PDB 7RSA")} of bovine RNase A, a backbone ${paper("model", "10.1006/jmbi.2000.3693", "Clementi et al., J Mol Biol 2000")} shows one route back. It favours contacts in the known fold and cannot predict the structure from the sequence or tell us how long folding takes.`)}
<p>A bend in the right place brings two distant ends of a fastening together. Nobody sat in that test tube sorting good scissors from bad. There was no blueprint to follow. For these scissors in the right surroundings, <strong>all the information needed for the three-dimensional shape is already written into the one-dimensional sequence.</strong></p>`,
)}
<p>Even one joint in a floppy chain can bend several ways. How does a protein find a working shape among all the possibilities?</p>`,
  },

  acts: [
    {
      title: "A stopwatch for a protein",
      html: `
<p>Meet a tiny protein called Trp-cage, just 20 amino acids long. In 2002 researchers clocked how long it took to fold at room temperature.</p>
${bet(
  "trp-cage-time",
  "How long did this chain take to go from unfolded to folded?",
  [
    { label: "Less than a thousandth of a second", reply: "You called it. There’s time enough in a blink for it to fold many times over." },
    { label: "A few minutes", reply: "With so many bends to get right, a few minutes sounds brisk. This one didn’t even need a second." },
    { label: "A few hours", reply: "If it had to try out every bend from scratch, even a few hours might be too short. It has another way." },
  ],
  `<p>Less than a thousandth of a second. The ${paper("measured time", "10.1021/ja0279141", "Qiu et al., JACS 2002")} was about 4 microseconds, four millionths of a second. Other proteins can take seconds or longer.</p>
<p>Here’s the puzzle. Take a somewhat longer chain with 100 joints and allow just 3 angles at each joint. Three joints give 27 shapes, ten give nearly 60,000, and a hundred give 3<sup>100</sup>, or roughly 5 × 10<sup>47</sup>.</p>
<p>Even at a trillion shapes a second, a chain that started at the Big Bang would barely have dented the list by today. In 1969 the physicist Cyrus Levinthal pointed out the paradox that now bears his name. Proteins fold far too fast to be trying every shape in turn.</p>`,
)}
<p>What makes one bend more likely to stick than another? Think back to the drop of oil in episode 2. Water molecules link hands by forming hydrogen bonds, constantly changing partners. They have to reach round any oily molecule in the way. When oil gathers into a drop, fewer water molecules have to reach round it. That’s the hydrophobic effect.</p>
<p>Amino acids share the same backbone. Where they differ is in the little branch sticking out to one side, the side chain. Some side chains are happy in water. Others are oily and water-shy.</p>
<p>Inside a cell, restless water molecules batter the chain nonstop, bending it every which way. Whenever two oily side chains happen to bump together, they hide a patch of oily surface from the water. The surrounding water molecules can link hands more freely, so that bend is steadier and lasts a little longer. By contrast, a bend that forces two atoms into the same spot doesn't survive for an instant.</p>
${sim("folding-chain", "A simplified 2D toy chain. Solid lines are the backbone; dashed lines appear when oily beads far apart along the chain meet. Press Play and watch how long a dash lasts, then switch to “No preference”: the bead order and jostling stay the same.")}
<p>Even after two dashed lines appear, a bump can break those contacts. A moment later the same partners can meet again. Stretch the chain out and start over and it takes a different route each time. As long as the oily beads prefer one another’s company, many routes bring the chain together.</p>
<p>A real protein also has positive and negative charges, hydrogen bonds linking one part of the chain to another, and side chains of very different sizes. Together they’re far pickier about what fits. Many proteins settle into a very precise shape.</p>
<p>Remember the fitness landscape of episode 1? There, whole populations climbed uphill over many generations. Here, a single chain slides downhill. Draw each possible shape as a point, with steadier shapes lower down. The landscape often looks like a wide, bumpy funnel. Many paths from different starting points lead to the same bottom.</p>
<p><strong>Heat supplies the random bends; the chemistry of water and side chains decides which bends stick.</strong></p>
<p>What can a protein do with a shape that precise?</p>`,
    },
    {
      title: "Without an enzyme",
      html: `
<p>The peanut in episode 3 sat in a bowl touching oxygen all night and never caught fire. Once you eat it, how do your cells get those molecules to react without a flame?</p>
<p>The catch is the hurdle in the middle. Before new chemical bonds can form, old bonds have to stretch and loosen into an awkward, half-broken arrangement that takes extra energy to reach. Random heat collisions do occasionally knock molecules into that strained pose, but the more energy it costs, the rarer that lucky hit becomes.</p>
<p>Many of the proteins at work in a cell are enzymes. They’re catalysts, helping reactions over the hurdle without being used up themselves. To make one of the building blocks of RNA, for instance, a cell has to clip carbon dioxide off a small molecule called orotidine monophosphate. Its enzyme takes just tens of milliseconds per round.</p>
<p>In 1995 the biochemists Anna Radzicka and Richard Wolfenden worked out what a similar reaction would take on its own. They used a small stand-in for orotidine monophosphate that also sheds carbon dioxide.</p>
${bet(
  "enzyme-clock",
  "By their estimate that year, how long would it take half the stand-in molecules to lose carbon dioxide in neutral water at room temperature, without an enzyme?",
  [
    { label: "The time it takes to brew tea", reply: "Many reactions in water really are quick. This one faces an extraordinarily high hurdle." },
    { label: "A century or so", reply: "You've already bet a human lifetime. You still need nearly six more zeros." },
    { label: "Tens of millions of years", reply: "You called it. A test tube left on a bench in the late age of dinosaurs would be roughly halfway done today." },
  ],
  `<p>About 78 million years. Nobody waited that long, of course. They worked back from rates measured at higher temperatures and put the speed-up by the corresponding enzyme at roughly 10<sup>17</sup>-fold. In 2009 Wolfenden and a colleague ${paper("measured the spontaneous reaction again", "10.1021/bi901085m", "Lewis & Wolfenden, Biochemistry 2009")}. Their new figure gives a shorter wait for half the molecules to react, still about 6.5 million years.</p>
<p>Picture the reaction as crossing a mountain pass. The ingredients start in the left valley, the products end up in the right, and the awkward, half-broken state sits at the top of the pass. The higher the pass, the less likely a collision is to supply enough energy to get over it.</p>
<p>When an enzyme folds, distant side chains can meet around a pocket where the starting molecule fits, called the active site. Which side chain helps it over the pass?</p>
${sim("enzyme-pass", "Watch the bond on the right of the ring and the dot on the mountain below. The waiting time shown here uses the 1995 estimate.")}
<p>At room temperature gentle bumps far outnumber hard knocks. Lower the pass a little and ten times as many molecules can get over. Lower it by the same amount again and you’re up to a hundred times as many. With an enzyme’s help, a reaction almost too rare to catch can happen dozens of times a second.</p>
<p>Look at the two valleys. Neither has moved. The enzyme can’t change which side is steadier. Coming back the other way, molecules cross the very same lower pass. Both journeys speed up, leaving the final balance between the valleys unchanged.</p>
<p><strong>An enzyme folds a few chemical helpers into exact position, turning a once-in-millions-of-years collision into an everyday event.</strong></p>`,
)}
<p>What if you swap one amino acid in a protein, changing a single letter in the chain?</p>`,
    },
    {
      title: "From a single letter to a blood vessel",
      html: `
<p>As a red blood cell travels through your body, it has to squeeze through capillaries narrower than itself. Normally it is a soft, dimpled disc that bends easily to slip through and springs straight back.</p>
<p>The disc is packed with oxygen-carrying proteins called haemoglobin. Each haemoglobin molecule is a bundle of four protein chains (two of one kind, two of another) that picks up oxygen in the lungs and drops it off in the tissues. Now swap just one amino acid in one kind of chain (the beta chain), changing a single letter in the protein's sequence.</p>
${bet(
  "sickle-size",
  "Sickle-cell disease comes from that single-letter swap in haemoglobin. What is its most damaging effect?",
  [
    { label: "It can't pick up oxygen at all", reply: "A natural guess for an oxygen carrier. Yet this altered haemoglobin still binds oxygen." },
    { label: "The four chains fall apart", reply: "Look at one molecule on its own and the four chains still hold together fine. The trouble starts in a crowd." },
    { label: "After it unloads oxygen, neighbours stick to it", reply: "You called it. The change sits on the outside, where it drags a whole crowd of neighbours into trouble." },
  ],
  `<p>Once they release oxygen, neighbours stick together. Look at the sixth amino acid on the mature beta chain. In sickle haemoglobin, valine has taken the place of glutamate, a water-loving amino acid with a negative charge.</p>
${sim("haemoglobin-fibre", "Each cell stops when its centre reaches the dashed line or a fibre appears, whichever comes first. In this model the wait varies by chance and usually falls sharply as concentration rises. A fibre needn’t block the vessel.")}
<p>Soft discs slip through tight vessels; stiff sickles jam. Together with other blood cells, they can block small vessels, starving tissue downstream of oxygen and causing severe pain and damage. Trace the pain a patient feels in a hospital bed all the way down, and you land on two tiny oily patches sticking together on the outside of a protein.</p>
<p>When oxygen is plentiful again, the fibres come apart. In real blood, there is a constant race: a red cell that unloads its oxygen can sometimes escape the narrow vessel and get back to the lungs before a fibre has time to start growing. Still, repeated cycles of stiffening and relaxing wear down the cell membrane, until some cells can no longer bounce back even in the lungs.</p>
<p>When there’s plenty of ordinary haemoglobin in the cell too, it dilutes the sickle kind. The cell can usually slip through before a fibre has time to form.</p>
<p><strong>One letter changes a molecule’s outer surface. Put enough matching neighbours in the same room, and that tiny patch reshapes the flow of blood.</strong></p>`,
)}
<p>If that one letter does so much harm, why hasn’t natural selection wiped it out? We’ll come back to it in episode 8.</p>`,
    },
    {
      title: "When two chains meet",
      html: `
<p>Picture another group of proteins in a cell. They were made from the same stretch of DNA and have exactly the same sequence of amino acids. One chain has settled into a different shape that holds up well.</p>
${bet(
  "copy-crease",
  "What might happen when the other chains bump into this one?",
  [
    { label: "Only a brief dent that springs right back", reply: "For most proteins that would be true. For a rare few, the abnormal fold is just as sturdy as the normal one." },
    { label: "The misfolded protein writes new letters back into DNA", reply: "DNA is never touched here. The normal and abnormal forms can have the exact same order of amino acids." },
    { label: "The abnormal shape itself gets copied onto other chains", reply: "You called it. Without changing a single letter, a shape can still get copied down the line." },
  ],
  `<p>In a few kinds of protein, the shape itself can get copied. Imagine a short stack of misfolded chains. At either end, the exposed fold acts as a template.</p>
${sim("prion-stack", "Each strand is one copy of the same protein. Follow a normal copy to the end of a stack, then count the growing ends after the break.")}
<p>A normal chain that bumps into one end can refold to match it and join the stack. Now the newcomer is the template at that end. Our funnel described a chain on its own. In a stack, the pull between neighbours can steady a fold that would otherwise come loose.</p>
<p>If the stack breaks in two, there are four ends where there used to be two. All the while, the cell keeps reading the same DNA and making the same chain. Only the fold changes.</p>
<p>That is the strange mechanism behind a prion, the cause of diseases such as bovine spongiform encephalopathy (mad cow disease). The host's own brain cells normally make this protein. Once an abnormal fold gets in, it copies its shape over and over, piling up and destroying brain tissue.</p>
<p>Keep two jobs separate and the paradox disappears: the host's own gene supplies the chain and its sequence of letters; which fold that chain settles into can also be dictated by the neighbours it meets.</p>
${story(
  "A germ without genes",
  `<p>In 1982, the American neurologist Stanley Prusiner made a claim that sounded like heresy: the infectious agent behind fatal brain diseases like scrapie in sheep might be nothing but a protein, carrying no DNA and no RNA of its own. He called it a prion.</p>
<p>Many biologists thought this broke the basic rules of life: without nucleic acids, what was there to copy? The debate lasted more than a decade, and the answer is the one in this act: what gets copied is not a gene sequence, but a way of folding. Prusiner won the Nobel Prize in Physiology or Medicine in 1997.</p>`,
)}
<p>Episode 1 gave us three ingredients. Things copy themselves, copies have mistakes, and space is limited. None of that requires the replicator to be DNA or RNA. <strong>The information that gets copied down a line doesn’t have to be letters. Sometimes it’s a shape.</strong></p>
<p>Trace sickle-cell disease back through a family and you find a mutated gene. Trace a prion back and you follow a crease passed from one encounter to the next.</p>`,
)}
<p>Turn the question around. If you’ve never seen the folded protein, can you guess its shape from a string of amino acid letters?</p>`,
    },
    {
      title: "Just the letters",
      html: `
<p>A biologist has the sequence of a new protein. On her desk are two piles of data. One holds 10,000 identical readings from the same kind of bacterium. The other holds a few thousand slightly different sequences from distant relatives, all descended from the same ancestral protein.</p>
${bet(
  "fold-cousins",
  "Which pile is more likely to give away the shape of the folded chain?",
  [
    { label: "The 10,000 identical copies, for stronger evidence", reply: "Reading the same sequence ten thousand times is great for catching typos. But every copy says the exact same thing, so you never see which positions depend on each other." },
    { label: "The few thousand slightly different cousins", reply: "You called it. Every working cousin is a spelling change that evolution has already tested for us." },
    { label: "Neither: letters are a straight line, with no 3D clues", reply: "One line by itself gives little away. Stack the matching positions of thousands of cousins underneath each other, though, and a new direction opens up." },
  ],
  `<p>Take the cousins. Write the same sequence out 10,000 times and every column just repeats one letter. The cousins differ here and there. When two positions tend to change together, that’s a clue they might touch once the chain folds.</p>
<p>Picture one chain bent back on itself so that positions 2 and 7 meet. In one cousin a bulky side chain at 2 sticks out like a bump. At 7 a smaller side chain leaves a hollow for it. In another cousin the bump and the hollow trade places. Two big bumps could clash and stop the protein working. Two small ones would leave a gap, and a loose fit can weaken the fold too. Both combinations are less likely to survive generations of natural selection.</p>
<p>But the biologist can’t see the fold. How could she pick out 2 and 7 in the first place? <strong>Read the clue backwards. If two positions keep making room for each other across many relatives, they may sit side by side in the folded protein.</strong></p>
<p>Line up the sequences, one relative per row. Each column is the same position along the chain. Each letter tells you which amino acid sits there, so you know how bulky its side chain is. Here we’ve replaced the letters with big and small dots. In rows A and B, which side has the bump?</p>
${sim("fold-relatives", "The numbers on the chain match the columns in this table of eight invented relatives. A dashed line joins two positions that might touch.")}
<p>Knowing the size at 2 is no help in guessing the size at 5. What about 7? Whenever 2 is big, 7 is small, and vice versa, in all eight rows. That’s a clue, though the pattern alone can’t prove they touch.</p>
<p>Bring 2 and 7 together and the ends of the chain can still swing apart. But positions 1 and 8, and 3 and 6, show the same pattern of one big and one small. Keep those pairs close too, and the chain has far fewer ways to bend. Collect enough clues and you can start to see the whole shape.</p>
<p>${paper("AlphaFold", "10.1038/s41586-021-03819-2", "Jumper et al., Nature 2021")} uses patterns like these in related sequences along with what it has learned from protein structures measured in the lab. Together they help it predict the three-dimensional shape of a new protein. Half of the 2024 Nobel Prize in Chemistry went to protein structure prediction.</p>`,
)}
<p>One chain can fold into a tool. How does a cell in your body know which tools to make?</p>`,
    },
  ],

  ending: {
    title: "A shelf full of scissors",
    html: `
<p>Think back to those molecular scissors. The genetic code from episode 4 sets out the amino acids in a row. Where the chain bends and which far-flung parts can meet depend on how those amino acids push and pull on one another in water.</p>
<p>A liver cell keeps turning to the page for albumin, a protein it releases into your blood to help maintain fluid balance. A nerve cell stretching down to your fingertip carries electrical pulses. It has little use for that page.</p>
<p>Has the nerve cell simply skipped that page, or torn it out altogether? Next episode: <strong>Gene Switches</strong>.</p>`,
  },

  keep: "The order of an amino-acid chain decides which parts settle comfortably together; once folded, distant parts meet and work as a machine.",

  caveats: [
    { kind: "mainstream", text: "Anfinsen's conclusion depends on the environment. Many large or complex proteins need chaperones, membranes or partner subunits to fold properly inside a crowded cell; many proteins (or regions of them) also work without a fixed shape." },
    { kind: "estimate", text: "The 3¹⁰⁰ example deliberately simplifies the number of joints and possible bends. Both waiting times are half-lives in neutral water at room temperature inferred from high-temperature rates for the spontaneous loss of carbon dioxide from a stand-in, 1-methylorotic acid. The later measurement distinguished starting material and product more precisely. Tens of milliseconds refers to one turnover of the enzyme on its natural substrate, orotidine 5′-monophosphate." },
    { kind: "simplified", text: "The 2D toy chain simplifies water's hydrophobic effect into a contact preference between oily beads and cannot predict real protein structures. The energy-pass sketch shows only part of the molecule, with the ring drawn schematically. At first the negative charge is on the carbon dioxide group, farther from the positive side chain. As the bond breaks, it shifts to the spot on the ring right beside that side chain. The sketch omits proton transfer and holds temperature, the rate prefactor and endpoint energies fixed. The red blood cell figure enlarges one molecular contact and simplifies nucleation, fibre geometry and cumulative membrane damage." },
    { kind: "simplified", text: "The prion figure shows growth at the ends of a stack. Its shapes, counts and timing are illustrative. It leaves out the rare event of a normal protein misfolding on its own." },
    { kind: "simplified", text: "The eight-relative table is an invented teaching example. In real sequence families, two columns can vary together simply because both follow a third site or share a common ancestor; separating direct contacts requires large sequence alignments and statistical methods. Predicting a folded shape also does not tell you the route the chain took to fold." },
  ],

  sources: [
    "Anfinsen CB, Haber E, Sela M, White FH Jr (1961). The kinetics of formation of native ribonuclease during oxidation of the reduced polypeptide chain. <i>PNAS</i> 47:1309–1314. (Recovery of enzyme activity.)",
    "Protein Data Bank, entry 7RSA. (Bovine ribonuclease A, the folded structure shown in the opening.)",
    "Qiu L, Pabit SA, Roitberg AE, Hagen SJ (2002). <i>Journal of the American Chemical Society</i> 124:12952–12953. <a href=\"https://doi.org/10.1021/ja0279141\">doi:10.1021/ja0279141</a> (Measured folding time of Trp-cage.)",
    "Dill KA, MacCallum JL (2012). The protein-folding problem, 50 years on. <i>Science</i> 338:1042–1046. (Folding times, the hydrophobic effect and energy funnels.)",
    "Radzicka A, Wolfenden R (1995). A proficient enzyme. <i>Science</i> 267:90–93. (The original estimates of half-life and rate enhancement.)",
    "Lewis CA, Wolfenden R (2009). Orotic acid decarboxylation in water and nonpolar solvents: a potential role for desolvation in the action of OMP decarboxylase. <i>Biochemistry</i> 48:8738–8745, Table 2. <a href=\"https://doi.org/10.1021/bi901085m\">doi:10.1021/bi901085m</a> (Revised rate for the stand-in, used to calculate its half-life.)",
    "Rishavy MA, Cleland WW (2000). Determination of the mechanism of orotidine 5'-monophosphate decarboxylase by isotope effects. <i>Biochemistry</i> 39:4569–4574. (Evidence for a positively charged side chain stabilizing negative charge on the ring.)",
    "Harrington DJ, Adachi K, Royer WE Jr (1997). The high resolution crystal structure of deoxyhemoglobin S. <i>Journal of Molecular Biology</i> 272:398–407. (Intermolecular contacts in sickle haemoglobin; PDB 2HBS.)",
    "Allison AC (1954). Protection afforded by sickle-cell trait against subtertian malarial infection. <i>BMJ</i> 1:290–294. (Sickle-cell trait and malaria.)",
    "Prusiner SB (1997). Prions. Nobel Lecture. (Prion diseases and the two forms of a host protein.)",
    "Morcos F et al. (2011). Direct-coupling analysis of residue coevolution captures native contacts across many protein families. <i>PNAS</i> 108:E1293–E1301. (Inferring 3D contacts from co-variation.)",
    "Jumper J et al. (2021). Highly accurate protein structure prediction with AlphaFold. <i>Nature</i> 596:583–589. Nobel Prize in Chemistry 2024, Royal Swedish Academy of Sciences. <a href=\"https://doi.org/10.1038/s41586-021-03819-2\">doi:10.1038/s41586-021-03819-2</a> (Protein structure prediction.)",
  ],
};
