import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, t } = markup("en");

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
], `<p>Under the right conditions, nearly all the original enzyme activity returned. Cutting RNA is a demanding test of a fold. The parts that do the cutting have to come together in just the right place.</p>`)}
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
      title: "A wait to outlast the dinosaurs",
      html: `
<p>A sheet of paper will burn in air. Yet there it sat on your desk all night, in intimate contact with oxygen. A reaction can have a perfectly good destination and still struggle to get started. Old bonds must loosen before new ones can take hold. Heat occasionally throws molecules into just the right strained arrangement, but the more energy it takes, the rarer that throw.</p>
<p>On the way to making one of the building blocks of RNA, cells take carbon dioxide off a small molecule. Anna Radzicka and Richard Wolfenden asked what seems an admirably patient question: how long would chemistry take to do that job in water without an enzyme?</p>
${bet("enzyme-clock", "In neutral water at room temperature, how long for half the molecules in their uncatalysed comparison to react?", [
  { label: "The time it takes to brew tea", reply: "Many reactions in water do zip along. This one has an exceptionally awkward first move." },
  { label: "A century or so", reply: "You've given it a lifetime. Nearly six more zeros to go." },
  { label: "About 78 million years", reply: "You called it. A tube set aside late in the age of dinosaurs would be roughly halfway there today." },
], `<p>About 78 million years. The researchers timed hotter, faster reactions and used the dependence on temperature to estimate the half-life at room temperature. The enzyme in a cell does a round of the corresponding chemistry in tens of milliseconds. Their estimate for the rate enhancement was about 10<sup>17</sup>-fold.</p>`)}
<p>Picture reactants in one valley and products in another. The pass between them is that strained arrangement, when a bond is partway to breaking. In a folded protein, side chains dozens of letters apart can line one small pocket. Here one can hold a molecule at just the right angle while a charge on the other side steadies it for the instant its bond is coming apart. The height of the pass goes down.</p>
${sim("enzyme-pass", "Lower the solid pass until the reaction goes ten times as fast. Drop it by the same amount again. What does the speed do? RT measures energy in units set by the temperature.")}
<p>Did you find tenfold? A drop of about 2.3 RT will do it. Another equal drop gives a hundredfold. The fleeting shape at the top is now much easier to reach. Both valleys stayed put. If molecules can go either way, that same pass speeds up the return trip. With an enzyme the mixture reaches its equilibrium sooner, in proportions that it would otherwise take ages to reach.</p>
<p><strong>A fold brings chemical helpers to exactly the spots where they turn a fantastically rare event into an everyday one.</strong> If you change one letter in a protein, how big a dent can it make? You might expect to spoil one little pocket. There's a change you can see in the shape of an entire cell.</p>`,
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
    { kind: "mainstream", text: "Anfinsen's result depends on the environment. Many proteins need chaperones, membranes or other subunits to fold properly; some regions remain disordered even at work." },
    { kind: "estimate", text: "The exhaustive search is a deliberately unrealistic calculation. The 78 million years is an uncatalysed half-life extrapolated to room temperature from hotter reactions. Milliseconds refers to an enzyme turnover, a different measure of time." },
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
