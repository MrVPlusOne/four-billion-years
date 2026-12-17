import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, story, t } = markup("en");

export const ep5En: Episode = {
  number: 5, title: "Proteins", subtitle: "A string that folds into a machine", minutes: 45,
  opening: {
    title: "Take the scissors apart",
    html: `
<p>At the end of Information a ribosome had just let go of a chain. Somehow a string like that has to become a piece of the turbine from episode 3. Where does it get the bends? There's a lovely way to ask. Take a working machine to pieces, leave the string intact, and take your hands away.</p>
<p>Christian Anfinsen's group chose a tiny pair of scissors called ${t("ribonuclease", "An enzyme that cuts long molecules of RNA into shorter pieces.")}. Its 124 amino acids wind around one another, held together in part by four little cross-links between sulphur atoms. The researchers undid those links and disrupted the weaker attractions that held the folded chain in shape. The amino acids were still in order. The scissors couldn't cut RNA any more.</p>
${bet("rnase-return", "Back in a suitable watery solution, with no spare parts or pattern to copy, what becomes of the scissors?", [
  { label: "Scrap for good", reply: "A boiled egg never does go raw again. These little scissors have a different ending." },
  { label: "A heap of folds, a lucky few that cut", reply: "There's a good case for that. The eight loose ends of the cross-links alone have 105 ways to pair up." },
  { label: "The batch recovers almost all its cutting power", reply: "You called it. It cut real RNA again." },
], `<p>Under the right conditions, nearly all the original enzyme activity returned. Cutting RNA is a demanding test of a fold. The parts that do the cutting have to come together in just the right place.</p>
${sim("ribonuclease", "Find positions 12, 41 and 119. Far apart along the chain, their side chains meet around the pocket where RNA is cut. Each stretch keeps its colour from the unfolded sketch to the measured fold (PDB 7RSA).")}`)}
<p>Try pairing up the eight sulphur atoms on paper. The first has seven possible partners. Once you've chosen its partner, the next loose end has five choices, the next three, the last just one. That's 105 possible sets of fastenings. A blind draw would get the complete set right about one time in a hundred. Nobody sat in that tube picking out the good scissors. What survived the dismantling that could bring so much cutting power back?</p>`,
  },
  acts: [
    {
      title: "Water gets a vote",
      html: `
<p>Give a chain a hundred joints and allow each joint just three angles. Three joints give 27 shapes, ten give nearly sixty thousand, a hundred give about 5 × 10<sup>47</sup>. If you could try a trillion shapes every second and had started when the universe began, you'd scarcely have scratched the list.</p>
${bet("fold-clock", "In actual water, how long might a quick-folding small protein take?", [
  { label: "Microseconds to milliseconds", reply: "You called it. It could fold many times before you finished a blink." },
  { label: "About overnight", reply: "Some steps really are slow. A quick little chain could finish before you finished choosing this answer." },
  { label: "It has to wait for the cell to set every joint", reply: "Some chains need helpers. But there wasn't even a cell in that tube of scissors." },
], `<p>Some small proteins fold in microseconds or milliseconds. Others take seconds or longer. The physicist Cyrus Levinthal pointed out the puzzle: even the slow ones haven't got anything like the time they'd need to try every shape in turn.</p>`)}
<p>Remember shaking drops of oil into water in A Boiling Soup? They gathered together again. Amino acids share a backbone, but the little branches sticking out sideways have different chemistries. Some get on well with water; others are oily. Suppose two oily patches collide. That buries a bit of surface that had been exposed to water, and the chain tends to spend a little longer bent that way. A bend that puts two atoms in exactly the same place doesn't get a moment's grace.</p>
${sim("folding-chain", "Solid lines link successive beads. A dash appears when two oily beads come together across the fold. Press Play and follow one dash, then try “No preference”. The sequence and the jostling stay the same.")}
<p>Keep your eye on a dash. Sometimes it holds while a second contact forms beside it. Sometimes two hard-won contacts fall apart. Stretch out the chain a few times: can you catch it taking exactly the same route twice? A real chain also has electric charges, hydrogen bonds and pieces of very different sizes. Our little chain has no single right answer, yet it can make a compact shape without exhausting its options.</p>
<p>In episode 1, whole populations climbed a landscape over generations. Here we have one chain. Draw the forms it occupies most readily lower down, and you get a landscape with a wide, bumpy rim and many routes downhill, rather like the inside of a battered funnel. <strong>Heat supplies the bends to try; the chemistry of the chain and the water makes some bends last.</strong> What can a bend save you in the way of time?</p>`,
    },
    {
      title: "Without an enzyme",
      html: `
<p>A sheet of paper will burn in air. Yet there it sat on your desk all night, in intimate contact with oxygen. A reaction can have a perfectly good destination and still struggle to get started. Old bonds must loosen before new ones can take hold. Heat occasionally throws molecules into just the right strained arrangement, but the more energy it takes, the rarer that throw.</p>
<p>On the way to making one of the building blocks of RNA, cells take carbon dioxide off a small molecule. Anna Radzicka and Richard Wolfenden asked what seems an admirably patient question: how long would chemistry take to do that job in water without an enzyme?</p>
${bet("enzyme-clock", "In neutral water at room temperature, how long for half the molecules in their uncatalysed comparison to react?", [
  { label: "The time it takes to brew tea", reply: "Many reactions in water do zip along. This one has an exceptionally awkward first move." },
  { label: "A century or so", reply: "You've given it a lifetime. Nearly six more zeros to go." },
  { label: "About 78 million years", reply: "You called it. A tube set aside late in the age of dinosaurs would be roughly halfway there today." },
], `<p>About 78 million years. The researchers timed the loss of carbon dioxide from orotic acid in hotter water, then extrapolated to room temperature. The cell's enzyme removes carbon dioxide from a related molecule and does one round of that chemistry in tens of milliseconds. Their estimate for the rate enhancement was about 10<sup>17</sup>-fold.</p>`)}
<p>Picture reactants in one valley and products in another. The pass between them is that strained arrangement, when a bond is partway to breaking. In a folded protein, side chains dozens of letters apart can line one small pocket. Here one can hold a molecule at just the right angle while a charge on the other side steadies it for the instant its bond is coming apart. The height of the pass goes down.</p>
${sim("enzyme-pass", "Lower the solid pass until the reaction goes ten times as fast. Drop it by the same amount again. What does the speed do? RT measures energy in units set by the temperature.")}
<p>Lower the pass by about 2.3 RT and the rate goes up tenfold; lower it as much again and it's a hundredfold. Notice that neither valley moved: an enzyme doesn't change where the reaction ends up, only how soon it gets there, soon enough to wait for.</p>
<p><strong>A fold brings chemical helpers to exactly the spots where they turn a fantastically rare event into an everyday one.</strong> If you change one letter in a protein, how big a dent can it make? You might expect to spoil one little pocket. There's a change you can see in the shape of an entire cell.</p>`,
    },
    {
      title: "From a single letter to a blood vessel",
      html: `
<p>Watch a red blood cell squeeze through a fine capillary. A soft disc gives at the sides, then springs back. It's packed with little bundles of haemoglobin. Four protein chains nestle together in each bundle, picking up oxygen in the lungs and letting it go in the tissues. Now change one letter in one kind of chain. Where would you look for trouble?</p>
${bet("sickle-size", "What's the damaging trick of the single-letter change in sickle-cell disease?", [
  { label: "It can't pick up oxygen at all", reply: "That would seem an obvious weak point for an oxygen carrier. This version can still carry oxygen." },
  { label: "The four chains come apart", reply: "The chains still fit together rather well. You need a crowd of molecules to see what's changed." },
  { label: "After it unloads oxygen, neighbours stick to it", reply: "You called it. The troublesome spot is on the outside, where it meets other molecules." },
], `<p>At position six in the mature beta chain, glutamate, which is comfortable in water, gives way to oily valine. That spot lies on the surface. After oxygen comes off, the little bump can tuck into a water-shy pocket on another haemoglobin molecule. An individual molecule still carries oxygen. The behaviour of a crowd of them has changed.</p>`)}
${sim("haemoglobin-fibre", "Select low oxygen with sickle haemoglobin. Watch a short section of fibre grow in the magnified view, then look back at the red cell. Give usual haemoglobin the same trip.")}
<p>Follow a loose bundle as it joins its neighbours. If long fibres form before the cell gets through a narrow vessel, the soft disc acquires stiff rods inside it. It distorts and becomes harder to squeeze. These cells, along with other blood cells, can hold up traffic in small vessels. Tissue downstream runs short of oxygen and hurts. You can trace the pain someone feels in a hospital bed all the way back to those two patches meeting on a pair of molecules.</p>
<p>Turn the oxygen back up and watch the fibre come apart. There's a race in real blood: a cell can sometimes slip through the narrow passage before a fibre even gets started. Repeated sickling can also leave lasting damage. A still picture of a red crescent misses both the race and the wear and tear.</p>
<p><strong>One letter changes a molecular surface, and enough neighbours with matching surfaces can change the flow of blood.</strong> Why should a change like this persist? Save a clue for episode 8. Someone who inherits the variant from just one parent is less likely to get severe malaria where the disease is common. We'll do that arithmetic when we have two copies to play with.</p>`,
    },
    {
      title: "One chain, two ways to fold",
      html: `
<p>It took a change in DNA to put that oily bump on haemoglobin. This time leave the letters alone. Imagine that one chain in a crowd happens to settle into a different, long-lived shape. Anfinsen's scissors might lead you to expect a bad fold to be the private misfortune of that one molecule. But it has neighbours.</p>
${bet("copy-crease", "All the neighbours still have their original letters. What could pass down a line of encounters?", [
  { label: "Only a momentary dent", reply: "That would usually be a fair guess. Some proteins, though, can hold a different fold for a long time." },
  { label: "A new spelling written back into DNA", reply: "There's no new spelling to write back. The two forms can have exactly the same order of amino acids." },
  { label: "A shape that another chain takes on", reply: "You called it. Something can be copied without copying a single letter." },
], `<p>A shape can serve as a template. For certain proteins, an abnormal fold makes it easier for another molecule of the same protein to take on a similar form when the two meet. Those newly changed molecules can pass on the form as well. The cell goes on making the original chain from the original DNA.</p>`)}
<p>That's the unsettling idea behind a ${t("prion", "An infectious agent whose information is carried in the form of a protein.")}. Bovine spongiform encephalopathy, or mad cow disease, belongs to this family of illnesses. The host already makes the protein. An abnormal form can have its shape copied repeatedly, with devastating consequences for brain tissue. Keep two jobs apart in your head: supplying the chain, which the host does, and handing on a particular fold, which a neighbour can do.</p>
${story("A germ without genes", `<p>In 1982 the American neurologist Stanley Prusiner proposed that the agent behind brain diseases such as scrapie in sheep might be nothing but a protein, carrying no DNA and no RNA of its own. He named it a prion. Many colleagues thought this broke the rules: with no nucleic acid, what was there to copy? The argument ran for more than a decade, and the answer turned out to be the one in this act: what gets copied is a way of folding. Prusiner received the Nobel Prize in Physiology or Medicine in 1997.</p>`)}
<p>Episode 1 set a very low bar for a replicator. A difference that can bring more copies of itself into the world has crossed it. <strong>Sometimes the piece of information that gets copied is a shape.</strong> Follow the sickle-cell story back through a family and you find an inherited version of a gene. Follow this story back and you're tracing a crease through a series of encounters. Could we recover a crease from history even after the original protein is long gone?</p>`,
    },
    {
      title: "Finding a bend in a family history",
      html: `
<p>A biologist wants the shape of a protein she's never seen, and all she has is its string of letters. You can give her one more thing. In one hand you've got ten thousand identical copies of the string from the same bacterium. In the other, a few thousand slightly different strings from distant relatives.</p>
${bet("fold-cousins", "With nothing to read but letters, which handful is likelier to give the shape away?", [
  { label: "Ten thousand identical copies", reply: "They'd be marvellous for catching a misprint. But each gives her exactly the same line to read." },
  { label: "The slightly different cousins", reply: "You called it. Their working differences amount to a stack of natural experiments already done." },
  { label: "Neither; every string is just a straight line", reply: "One line is hard to read for depth. Line the corresponding sites up underneath each other and there's a new direction to read." },
], `<p>Choose the cousins. Imagine a narrow gap inside the folded protein. If a bulky side chain sticks into it from the left, there's room for only a small one on the right. Small on the left and large on the right could work too. The two letters are far apart along the backbone. The combinations that survived are a clue that the letters' owners once shared a very small space.</p>`)}
${sim("fold-relatives", "In the table, each circle shows the space a side chain takes up. The numbers on the fold mark its positions along the chain. Cover site 7. Can you call its size just from site 2? Try placing the same bet on site 5. These relatives are invented.")}
<p>Nothing odd about one row with a big circle next to a small one. The giveaway is what happens when you read down the page. Wherever site 2 is large in this family, site 7 is small. Site 5 follows no such rule. Selection kept whole pairs of working scissors. On paper you can read out something as local as the space between the blades.</p>
<p>Today's structure predictors, such as AlphaFold, read exactly these clues in related sequences, along with patterns in structures already measured. Half of the 2024 Nobel Prize in Chemistry went to protein structure prediction.</p>
<p><strong>Every working relative is a change of spelling that evolution has already tried; laid side by side, the spellings can give away a seam in three dimensions.</strong> Now consider a body in which the letters hardly vary from cell to cell. How do its cells end up with such different working machinery?</p>`,
    },
  ],
  ending: {
    title: "A shelf full of scissors",
    html: `
<p>Back in Anfinsen's tube, what survived was the order of the chain. Water, thermal jostling and the chemistry of the parts could make a working pair of scissors out of that order. We've even followed the trail backwards, reading the letters in descendants for clues to which bits once met in an ancestor's fold.</p>
<p>Now consider a cell in your liver that releases albumin into your blood, and a nerve cell that carries electrical pulses down to your fingertip. Take the nuclear DNA out of either and you'd find much the same shelves of instructions, down to the order the books stand in. The page for albumin and the pages for electrical channels are on both sets of shelves. Who turns the pages?</p>
<p>How does one genome make more than two hundred different kinds of cell? Next episode: <strong>How Cells Compute</strong>.</p>`,
  },
  keep: "The order of a chain favours some contacts over others, bringing distant parts together where they can do a job together.",
  caveats: [
    { kind: "simplified", text: "Two columns that change together may simply both follow a third, or may have inherited the same letters from one ancestor; researchers use statistics to tease these apart. Predicting the folded shape also doesn't tell you the route the chain took to get there." },
    { kind: "mainstream", text: "Anfinsen's result depends on the environment. Many proteins need chaperones, membranes or other subunits to fold properly; some regions remain disordered even at work." },
    { kind: "estimate", text: "The exhaustive search is a deliberately unrealistic calculation. The 78 million years is the estimated uncatalysed half-life of orotic acid at room temperature. Tens of milliseconds is one turnover of the enzyme on its substrate, orotidine 5′-monophosphate." },
    { kind: "simplified", text: "The lattice chain replaces water with a contact preference and cannot predict a real structure. The pass holds temperature, the rate prefactor and endpoint energies fixed. The red cell enlarges one contact and abbreviates nucleation, the structure of the fibre and changes in cell shape." },
    { kind: "simplified", text: "The eight relatives are invented. Correlations can come from shared ancestry or a third site; real inferences need many sequences and independent checks. A predicted structure is a candidate shape, not a film of the folding process." },
  ],
  sources: [
    "Anfinsen CB, Haber E, Sela M, White FH Jr. The kinetics of formation of native ribonuclease during oxidation of the reduced polypeptide chain. PNAS 47, 1309–1314 (1961). (Recovery of enzyme activity.)",
    "Dill KA, MacCallum JL. The protein-folding problem, 50 years on. Science 338, 1042–1046 (2012). (Folding times, water and energy landscapes.)",
    "Radzicka A, Wolfenden R. A proficient enzyme. Science 267, 90–93 (1995). (Uncatalysed half-life and roughly 10¹⁷-fold rate enhancement.)",
    "Harrington DJ, Adachi K, Royer WE Jr. The high resolution crystal structure of deoxyhemoglobin S. J Mol Biol 272, 398–407 (1997). (Intermolecular contacts; structure 2HBS.)",
    "Allison AC. Protection afforded by sickle-cell trait against subtertian malarial infection. BMJ 1, 290–294 (1954). (The sickle-cell trait and malaria.)",
    "Prusiner SB. Prions. Nobel Lecture (1997). (Prion diseases and the two forms of a host protein.)",
    "Morcos F et al. Direct-coupling analysis of residue coevolution captures native contacts across many protein families. PNAS 108, E1293–E1301 (2011). (Inferring contacts from co-variation.)",
    "Jumper J et al. Highly accurate protein structure prediction with AlphaFold. Nature 596, 583–589 (2021). Nobel Prize in Chemistry 2024, Royal Swedish Academy of Sciences. (Structure prediction.)",
  ],
};
