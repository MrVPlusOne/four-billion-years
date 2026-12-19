import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, story, t } = markup("en");

// Hover notes.
const MITO = (w = "mitochondria") => t(w, "Small bodies inside many cells. Their number varies; a liver cell can house over a thousand. The battery of episode 3 sits in their membranes. One is a mitochondrion.");
const MTDNA = (w = "mitochondrial DNA") => t(w, "The small piece of DNA that mitochondria carry, joined end to end into a ring, separate from the DNA in the nucleus.");
const GENE = (w = "genes") => t(w, "Stretches of DNA that each carry one piece of information, usually the recipe for one protein or RNA.");
const NUCLEUS = (w = "nucleus") => t(w, "A room inside the cell wrapped in membrane, where almost all of its DNA is kept. Bacteria don't have one.");
const RIBOSOME = (w = "ribosomes") => t(w, "The machines that build proteins by reading genes, made mostly of RNA. Bacterial ones differ from ours, and many antibiotics work by jamming bacterial ribosomes.");
const ARCHAEA = (w = "archaeon") => t(w, "A single-celled microbe, as small as a bacterium and also without a nucleus, but from a separate great branch of the tree of life, with many parts quite unlike a bacterium's. Plural: archaea.");
const EUKARYOTE = (w = "eukaryotic cells") => t(w, "Cells with a nucleus. Animals, plants and fungi are made of them, and so are single-celled creatures like amoebas.");
const CYANO = (w = "cyanobacteria") => t(w, "Bacteria that photosynthesize and give off oxygen. In episode 3 they are the ones that filled the air with oxygen.");
const CHLOROPLAST = (w = "chloroplast") => t(w, "The green bodies in plant and algal cells where photosynthesis happens.");
const PROTEIN = (w = "proteins") => t(w, "The large molecules that do the work in a cell, each a chain of amino acids folded up.");

export const ep7En: Episode = {
  number: 7,
  title: "The Great Merger",
  subtitle: "Why do a cell's power stations have their own DNA?",
  minutes: 45,

  opening: {
    title: "The Tsar's bones",
    html: `
<p>One night in July 1918, Nicholas II, the last Tsar of Russia, was shot with his wife and five children in the basement of a house in Yekaterinburg. The bodies were driven into the woods outside town, disfigured and buried. More than seventy years later, in 1991, nine broken skeletons were dug up from those woods.</p>
<p>How do you prove they are the Tsar's family? British and Russian scientists decided to extract DNA from the bones and compare it with living relatives. One of the relatives they asked was Prince Philip, the husband of Queen Elizabeth II.</p>
<p>Why him? He was the Tsarina Alexandra's great-nephew, not a particularly close relation. The reason is that they were not comparing ordinary DNA, but a kind of DNA that is passed down only by mothers.</p>
${sim("motherline", "Follow the gold line from Queen Victoria to Philip and Alexei. Both carried her mitochondria, but Charles inherited his from his mother, Elizabeth II.")}
<p>Take a liver cell. Besides the big set of DNA in its ${NUCLEUS()}, it holds hundreds to thousands of little bodies called ${MITO()}. When the last episode ended by mentioning tiny power stations inside your cells, these are what it meant: the proton battery of episode 3 sits in their membranes. These mitochondria have DNA of their own.</p>
<p>This DNA has two features that make it ideal for identifying bones. First, children generally inherit it from their mothers, so relatives several generations apart along the same maternal line can still match. Second, many cells hold hundreds or thousands of copies. That gives it a chance of being readable after seventy years in the ground. In the 1994 paper, the stretch of ${MTDNA()} read from the Tsarina and three children matched Philip's exactly. Identifying the Tsar himself took relatives from his own maternal line. Four attendants lay in the same grave. The other two children were found later, buried nearby.</p>
${bet(
  "mtgenes",
  `The DNA in the ${NUCLEUS()} has about twenty thousand protein-coding ${GENE()} alone. How many ${GENE("genes")} are on this small piece of DNA that belongs to the mitochondria?`,
  [
    { label: "Three or four", reply: "Very few, yes. But a few more than that…" },
    { label: "A few dozen", reply: "You called it." },
    { label: "Thousands", reply: "That would make it about as big as a bacterium's. Oddly enough, that guess isn't as far off as it sounds…" },
    { label: "Also about twenty thousand", reply: "That's what it would be if it were a full backup. But it isn't…" },
  ],
  `<p>37. The whole of your ${MTDNA()} is just 16,569 letters long, joined end to end into a little ring; the DNA in the ${NUCLEUS()} runs to about 3 billion letter pairs. Of those 37 ${GENE()}, only 13 make ${PROTEIN()}; the other 24 make RNA that helps build ${PROTEIN()}.</p>
<p>And those 13 ${PROTEIN()} are every one of them parts of the battery from episode 3: several of the pumps in the electron transport chain, and two parts of the little turbine from the end of episode 2.</p>`,
)}
<p>That is strange. Why would a cell keep a small separate store of DNA outside its ${NUCLEUS()}? Stranger still is its shape: a little ring. Bacterial DNA happens to be a ring too.</p>
<p>The last episode ended on a question: your cells are thousands of times bigger than a bacterium, with a ${NUCLEUS()} and power stations inside, so where did cells like that come from? The answer is hidden in this little ring. <strong>In a single liver cell lives a crowd of bacteria's descendants.</strong></p>`,
  },

  acts: [
    {
      title: "The guest that wasn't digested",
      html: `
<p>The idea that ${MITO()} were once bacteria had been floated as early as the start of the twentieth century, and was treated as a crank theory for decades. In 1967 the American biologist Lynn Margulis set it out afresh in a long paper. By her own account, it was turned down by about fifteen journals before it was finally published.</p>
<p>The evidence she laid out reads today like a detective's list:</p>
<ul>
<li><strong>They have their own DNA,</strong> a little ring, just like bacteria.</li>
<li><strong>They have their own ${RIBOSOME()},</strong> the machines that build ${PROTEIN()}, and these look more like a bacterium's than like the ones elsewhere in the cell.</li>
<li><strong>They multiply by splitting in two,</strong> the way bacteria do. A cell can't make a mitochondrion from scratch; new ones only come from old ones dividing.</li>
<li><strong>They have two membranes,</strong> like many bacteria.</li>
</ul>
${bet(
  "deaf",
  "One family of antibiotics (streptomycin and gentamicin belong to it) works by jamming bacterial ribosomes. Some people lose their hearing for good after a single course. And such people tend to cluster among relatives on their mother's side. Why?",
  [
    { label: "They are allergic to the drug", reply: "An allergy can make people react violently to a drug. But why always the mother's side…" },
    { label: "Their mitochondria are more like bacteria", reply: "You called it." },
    { label: "They were given too high a dose", reply: "Too high a dose can certainly harm the ears. But these people had ordinary doses…" },
  ],
  `<p>Their mitochondria are more like bacteria. These people have one letter changed in their ${MTDNA()} (at position 1555), which makes their mitochondrial ${RIBOSOME()} look more like a bacterium's at exactly the spot where the drug binds. So a drug aimed at bacteria also wrecks the mitochondria in the cells of the inner ear that detect sound. And because ${MTDNA()} comes only from the mother, the change travels down the mother's line.</p>
<p>In one survey of British children, about one in five hundred carried it, with perfectly normal hearing and no idea they had it.</p>`,
)}
<p>Why doesn’t hearing come back once the drug is gone? Damage to the mitochondria can kill the cells that pick up sound, and in humans those cells don’t normally grow back.</p>
<p>Margulis's evidence was all circumstantial. The decisive step came in the 1980s, when researchers began comparing the RNA of ${RIBOSOME()} from different living things letter by letter and using it to draw family trees. A change of one letter in an ancestor can turn up in all its descendants. A whole pattern of shared changes can tell you which branches are close relatives. The mitochondrial sequences didn't sit with animals or plants. They landed inside one group of bacteria, the alphaproteobacteria. Today that group includes the bacteria that live in the root nodules of peas and beans, fixing nitrogen for them, and the rickettsias that cause typhus and can only live inside other cells.</p>
<p>So who took this bacterium in?</p>
${story(
  "A microbe that took twelve years to grow",
  `<p>In 2006 a Japanese research team took samples of mud from the deep-sea floor, hoping to grow a kind of microbe in it called an ${ARCHAEA()}. These grow extremely slowly and refuse to live alone in a lab. The researchers adjusted the conditions bit by bit, and it took them twelve years in all to get it growing steadily alongside one partner. They published in 2020. It divides only once every two to three and a half weeks.</p>
<p>Under the microscope this ${ARCHAEA()} puts out many long, branching arms. And it doesn't live alone: as it breaks down its food it gives off hydrogen, and if the hydrogen builds up it can't carry on; the partner next to it happens to live by eating hydrogen. Hydrogen is one of the products of the reaction, and the more it builds up, the less energy the microbe gets from the same amount of food. Its partner clears the hydrogen away, making the reaction pay again. Its genome contains a set of ${GENE()} that were once thought to exist only in ${EUKARYOTE()}.</p>
<p>The researchers proposed a guess: perhaps the merger two billion years ago began like this. An ${ARCHAEA()} and the bacteria beside it came to depend on each other, its arms wound round them ever more tightly, and in the end it wrapped a partner inside its body.</p>`,
)}
${sim("merger", "Follow the bacterium in the dashed circle through one proposed sequence of events, with sizes and time compressed. Choose a number to see how that scene ends.")}
<p>This is only one account of how the merger happened, and the details are still argued over. But two things are clear by now: the host was an ${ARCHAEA()}, and the guest was an alphaproteobacterium. And it probably happened only once. Plot mitochondria from different hosts on the bacterial family tree and they cluster on a single branch. The mitochondria of every animal, plant, fungus and amoeba alive today come from one and the same ancestor. Even the few single-celled creatures that have no mitochondria carry traces of once having had them.</p>`,
    },
    {
      title: "How much power each gene gets",
      html: `
<p>Before complex cells appeared, bacteria and archaea had been living on Earth for well over a billion years, in unimaginable numbers. Yet they stayed small and stayed simple. Why did everything change when one bacterium moved into another cell?</p>
<p>Go back to the battery from episode 3. Where does a bacterium keep its battery? In its skin: the pumps and the turbine sit in the membrane that wraps the cell. As a cell grows, its surface goes up with the square of its length, but its volume goes up with the cube. The bigger it gets, the less battery each bit of its volume has to share.</p>
<p>So are there any big bacteria? There are.</p>
${bet(
  "giant",
  "In 2022, researchers described the biggest bacterium known, from the water of a Caribbean mangrove swamp. A single cell can be two centimetres long, like an eyelash, visible to the naked eye. How many complete copies of its genome does one of these giant bacteria hold?",
  [
    { label: "One, bacteria only have one", reply: "Most ordinary small bacteria do have just one. But this one…" },
    { label: "About a hundred", reply: "A hundred is already a hundred times an ordinary bacterium. But this cell is ten thousand times longer than an ordinary one…" },
    { label: "Over half a million", reply: "You called it." },
  ],
  `<p>Over half a million. At the measured density of genome copies, a two-centimetre cell could hold over seven hundred thousand, packed into a great many little membrane pouches around the edge of the cell. Another big bacterium, which lives in the guts of fish, holds tens of thousands to over a hundred thousand.</p>
<p>They are both doing the same thing: copying the whole instruction manual over and over and laying the copies out all along the skin.</p>`,
)}
<p>Why do that? A popular explanation is that each small patch of battery membrane needs a few ${GENE()} close by, keeping watch and adjusting the number of parts to suit the moment. Too far away and the messages don't get through (remember episode 2: inside a cell, a ${PROTEIN("protein")} takes a few seconds to wander a few tens of micrometres, and much longer to go further). Those few genes sit on a long stretch of DNA alongside thousands of others, and the whole stretch usually gets copied in one go. So a big bacterium that wants power everywhere has to keep a whole set of ${GENE()} everywhere, and every extra patch of battery means maintaining another full set of thousands of ${GENE()}.</p>
<p>${EUKARYOTE("Eukaryotic cells")} took a different route. They moved the battery from the skin into the body of the cell, spread over hundreds or thousands of ${MITO()}, and each mitochondrion carries only a crib sheet of a few dozen ${GENE()}, just enough to manage its own battery on the spot. The full instruction manual is kept centrally, in the ${NUCLEUS()}. Drag the slider below and grow both kinds of cell together:</p>
${sim("powergene", "Each patch of bacterial battery gets a whole genome. Mitochondria keep small rings of 37 genes and share a big nuclear genome. Only some copies are drawn, and the rough numbers show a trend, not a scale drawing.")}
<p>Slide it to about 20 micrometres and the right-hand cell is an ordinary cell from your body, a liver cell say, which holds well over a thousand mitochondria. In a heart muscle cell, mitochondria take up about a third of the volume.</p>
<p><strong>The battery moved inside, but the genes didn't have to be copied along with it.</strong> In 2010, Nick Lane and William Martin used this to do a rough sum: their model suggested that spreading respiration across internal membranes might increase the number of genes a cell could afford to express by as much as 200,000-fold. This was an estimate of potential capacity, not a count of the genes in real genomes. Spare energy can pay for a much bigger genome, many more kinds of ${PROTEIN()}, a skeleton that can change shape, a mouth that can swallow other cells: what we call complexity.</p>
<p>Not everyone accepts the sum. Other researchers have done it differently and concluded that the gap is nowhere near that large. So this is a powerful hypothesis that is still being argued over. But it explains something that is otherwise hard to explain: in all that time, and in those numbers, all known eukaryotes share a common ancestor with mitochondria, despite the huge range of cell sizes and ways of life that bacteria have explored. Which features came first in that ancestor is still open.</p>`,
    },
    {
      title: "Taming a lodger",
      html: `
<p>The bacterium that moved in probably had thousands of ${GENE()}. Your ${MTDNA()} has just 37. Where did the rest go? Some were lost as old skills fell out of use. Others turned up in the host's ${NUCLEUS()}.</p>
<p>Now and then one of the ${MITO()} breaks open, spilling bits of DNA. If a chromosome in the nucleus happens to break too, a stray piece can get stitched in during the repair. Would you have to wait a few hundred million years to catch that happening?</p>
${bet(
  "transfer",
  `A plant's ${CHLOROPLAST()} also carries its own small piece of DNA. In 2003 someone measured, in tobacco, how often ${CHLOROPLAST()} DNA moves into the ${NUCLEUS()} and gets passed on to the next generation. How often?`,
  [
    { label: "It has never been seen", reply: "A very reasonable guess: it sounds like a once-in-an-aeon event. But…" },
    { label: "About once per million pollen grains", reply: "That's already far more often than once in an aeon. It's actually more often still…" },
    { label: "About once per sixteen thousand pollen grains", reply: "You called it." },
  ],
  `<p>About once in every sixteen thousand pollen grains. The researchers put a drug-resistance gene into the ${CHLOROPLAST()} DNA that could only work once it was in the ${NUCLEUS()}, then counted how many offspring could resist the drug. And that only counts the moves they could detect.</p>
<p>It is the same in you. Your ${NUCLEUS()} is littered with several hundred old fragments of ${MTDNA()}, and a 2022 study found that roughly one newborn in ten thousand has a new fragment in the ${NUCLEUS()} that neither parent has. The house move that began two billion years ago is still going on today.</p>`,
)}
<p>Getting stitched in is one thing. Being useful is quite another. Most of those scraps lie silent. Pick a rare one that carries a whole gene, the instructions for a part a mitochondrion needs.</p>
<p>Suppose the gene acquires a switch that works in the nucleus. An RNA copy goes out into the cell, where a ${RIBOSOME("ribosome")} reads it and builds the part. There’s a snag. The ${PROTEIN("protein")} is now <em>outside</em> the mitochondrion. How does it get back in?</p>
<p>It needs an address. A short stretch of the protein itself can serve as a label that a gate in the mitochondrial membrane recognises. Through it goes. The gene stays in the nucleus, and the part goes back to work where it used to.</p>
${sim("genetransfer", "Watch for a gene that stays coloured in the nucleus, then a protein of the same colour travelling back as a square. Here 60 genes stand for thousands, and ages pass in seconds.")}
<p>Now the mitochondria can lose their own copy of that gene and still get the part. Of the roughly 1,100 kinds of protein at work in your mitochondria today, just 13 are made inside. All the rest have to come in from outside.</p>
<p>The lodger can no longer live without the landlord. But it’s still a ${t("replicator", "Anything that gets itself copied. The protagonist of episode 1.")}. When the cell has offspring, which mitochondria get to move in with them?</p>
<p>Baker’s yeast has a particularly troublesome lodger. A large chunk of its DNA is missing and it’s hopeless at supplying power. Yet put it in a cell with ordinary mitochondria and its cut-down DNA can take over. What if every birth gave this free rider a lift into another family?</p>
${bet(
  "mitoline",
  "Below is a population of cells, each with ten mitochondria; at the start, a few cells have one selfish mitochondrion (red) mixed in. If, when cells have offspring, each child gets half its mitochondria from its father and half from its mother, what happens after a few dozen generations?",
  [
    { label: "The selfish ones die out, since they make cells sick", reply: "Sick cells do have fewer offspring. But… press Play and see." },
    { label: "The selfish ones take over and everyone gets sick", reply: "You know this soup well. Press Play and see." },
    { label: "They stay rare", reply: "They do start rare. Press Play and see." },
  ],
  `${sim("mitoline", "The selfish mitochondria (red dots) copy faster than the ordinary ones (green rods) but weaken the cell, and healthier cells are more likely to have offspring. Switch inheritance rules and follow the father’s red dot.")}
<p>Start with "Half from each parent": after a few dozen generations the selfish mitochondria are the majority, and the cells' average health keeps sliding. Every cell hands half of its mitochondria to someone else's offspring, so the selfish ones keep jumping into clean families, and no family can shake them off.</p>
<p>Now switch to "All from the mother": selfish ones appear and pile up within one family, that family gets sick, has fewer offspring, and soon disappears, taking the selfish ones with it. <strong>When mitochondria are passed on by one parent only, the mitochondria in a cell are one family, and their fate is tied to the cell's.</strong> It is the lesson of episode 2's bubbles: keep the helpers shut in with their relatives, and don't let free riders go visiting.</p>`,
)}
<p>Back to that troublesome lodger in baker’s yeast: in some of these broken mitochondria, all that’s left of the DNA is one short stretch repeated over and over, each repeat with its own starting point for copying. All those starting points may help it get copied more often than the intact DNA.</p>
<p>Look back at the family tree we started with. A human egg is packed with mitochondria and holds hundreds of thousands of copies of their DNA. A sperm brings only a few dozen mitochondria, and these usually lose most of their DNA as the sperm matures. In cattle, researchers have seen a further safeguard at work. Soon after fertilisation the egg picks out the sperm’s mitochondria by a molecular tag and breaks them down.</p>
<p>So the mitochondrial DNA a child inherits normally comes from the egg. Prince Philip could help identify the Tsarina’s bones. His son Charles got his mitochondria from Elizabeth.</p>
<details class="story">
<summary style="cursor:pointer;margin-bottom:10px">Why grow maize that makes no pollen?</summary>
<p>Maize mitochondria travel in the egg. Pollen is usually a dead end for them. Some carry a gene that stops pollen developing, while the plant can still set seed. The wind brings in pollen from other plants. But genes in the nucleus can also travel out in pollen, and now they’ve lost that way of reaching the next generation. Genes in the nucleus have evolved that restore pollen fertility. Two sets of genes, playing tug of war in one plant.</p>
<p>To grow hybrid seed, breeders need the mother plants to receive pollen only from the chosen fathers. Workers used to walk the rows pulling off the mothers’ tassels by hand. A mother plant that made no pollen saved them the job.</p>
<p>By 1970 more than 85% of US hybrid maize carried the same strain of these mitochondria. The very protein that disrupted pollen development also made the plants vulnerable to a fungal toxin. That summer, southern corn leaf blight swept across the country, cutting the US maize harvest by about 15%.</p>
</details>`,
    },
    {
      title: "A second merger",
      html: `
<p>The same thing happened again later.</p>
<p>Remember the ${CYANO()} from episode 3, the ones that filled the air with oxygen? Over a billion years ago, a ${EUKARYOTE("eukaryotic cell")} that already had ${MITO()} swallowed one of them, and again didn't digest it. Its descendants are ${CHLOROPLAST("chloroplasts")}: they have their own ring of DNA, their own bacterial-style ${RIBOSOME()}, two membranes, and they multiply by splitting in two. The green of every leaf you see is the colour of that cyanobacterium's descendants.</p>
<p>And this road was travelled more than once. In a single-celled creature called Paulinella, another cyanobacterium moved in only about a hundred million years ago; its ${GENE()} are still moving into the ${NUCLEUS()}, more than a billion years behind the ${CHLOROPLAST()}.</p>
<p>More often, mergers happened inside mergers: a cell swallowed an entire alga, kept its ${CHLOROPLAST()} and threw away the rest. Many of the algae floating in the sea came about this way. Their ${CHLOROPLAST("chloroplasts")} are wrapped in three or four membranes, and counting them off is like counting the growth rings left by one merger after another.</p>
${sim("nesting", "Count the membranes around the chloroplast from the inside out. Which layers come from the second merger?")}
${bet(
  "apicoplast",
  `The malaria parasite is a single-celled creature that lives inside human red blood cells and causes malaria. It never sees the light of day. Does it have a ${CHLOROPLAST()}?`,
  [
    { label: "No, what would it want one for?", reply: "Very sensible: a parasite living in blood has no use for photosynthesis. But…" },
    { label: "Yes, and it still photosynthesizes", reply: "If it did, there would be no light for it in a blood vessel. In fact…" },
    { label: "Yes, but it isn't green any more", reply: "You called it." },
  ],
  `<p>Yes, but it isn't green any more. In 1996, researchers found in malaria parasites a small body wrapped in four membranes, carrying its own ring of DNA: the remains of a ${CHLOROPLAST()}, now called the apicoplast. The parasite's ancestors were relatives of photosynthetic algae that later took up a parasitic life. The ${CHLOROPLAST()} stopped photosynthesizing, but it still makes several raw materials the parasite needs, and the parasite can't live without it.</p>
${sim("nesting", "Compare the apicoplast with the chloroplast in the second merger. The green is gone, but all four membranes remain.", { compare: "parasite" })}
<p>That history became a weak spot. The apicoplast also has bacterial-style ${RIBOSOME()}, which is why an antibiotic meant for bacteria, doxycycline, is used to prevent malaria: what it jams is the machinery of the bacterial descendant inside the parasite.</p>`,
)}
<p>One merger has even been caught in the act. In 2005, Japanese researchers found a single-celled creature in beach sand and named it Hatena, Japanese for "how strange". Inside it lives a green alga. When it divides, only one daughter gets the alga; the other is colourless, grows a mouth, and has to go out and catch one of its own. It hasn't yet learnt to pass its guest on, as if it had stopped halfway through a merger.</p>`,
    },
  ],

  ending: {
    title: "Passed down one line",
    html: `
<p>Now we can answer the question the last episode ended on. Complex cells didn't come from bacteria slowly growing bigger and more elaborate; they came from a partnership between two utterly different microbes. An ${ARCHAEA()} and a power-producing bacterium joined forces, leaving two sets of genetic instructions with different histories inside one cell. Every animal, plant and fungus descends from that pair of partners.</p>
<p>But two replicators living together don't automatically share interests. We have seen two ways the host tamed its guest: move the guest's ${GENE()} into its own ${NUCLEUS()}, so the guest can't live without it; and pass the guest down one line only, so that the ${MITO()} in a cell are one family.</p>
<p>Human eggs and sperm both contain mitochondria, yet children generally inherit their mitochondrial DNA from the egg. Some have suggested that the split into two sexes has to do with exactly this. Suppose the two kinds of sex cell can pair only with each other, and only one kind passes on its mitochondria. Then every pairing leaves the offspring with exactly one family of mitochondria.</p>
<p>But needing two parents at all is a great puzzle in itself. Imagine a female animal that suddenly no longer needs a male: she produces daughters by herself, and they produce daughters by themselves. Every other female has two offspring, of which only one is a daughter who can have offspring; all of hers are. Within a few generations her descendants would be alarmingly numerous.</p>
<p>And yet the opposite is true: almost every living thing made of ${EUKARYOTE()} has sex, at least now and then; and the molecular machinery for sex was very likely already present in the common ancestor of all eukaryotic cells, appearing at around the same time as the merger.</p>
<p>It's a bad deal, and yet almost every complex living thing makes it. Next episode: <strong>The Genetic Shuffle</strong>.</p>`,
  },

  keep: "The mitochondria powering a liver cell descend from bacteria and depend on genes in the nucleus for most of their working parts.",
  caveats: [
    { kind: "mainstream", text: "That mitochondria come from an alphaproteobacterium and chloroplasts from a cyanobacterium is backed by a wealth of sequence evidence and accepted. Some of Margulis's other claims (for instance, that cilia and flagella came from symbiotic bacteria) have not been supported." },
    { kind: "debated", text: "That the host was an Asgard archaeon (the one grown in 2020 belongs to this group) is supported by more and more evidence; exactly where eukaryotes sit within the group, whether the merger came before or after cells grew complex, and whether the guest was wrapped up or swallowed, are all still debated. The animation follows the guess put forward in the 2020 paper." },
    { kind: "estimate", text: "\"About two billion years ago\" for the merger is a round figure: definite fossils of eukaryotic cells are about 1.6 to over 1.7 billion years old, and molecular-clock estimates are older, with wide ranges. \"Over a billion years ago\" for the chloroplast is likewise only an order of magnitude." },
    { kind: "mainstream", text: "All living mitochondria come from a single merger. A few single-celled creatures (such as a flagellate called Monocercomonoides) have no mitochondria at all and are thought to have lost them later." },
    { kind: "hypothesis", text: "That every patch of battery needs a few genes close by to adjust it (John Allen's co-location for redox regulation hypothesis) explains why mitochondria keep a handful of genes, and is part of Lane and Martin's energy-per-gene argument. Another explanation is that some proteins are too hydrophobic to import from outside. The two don't exclude each other." },
    { kind: "debated", text: "Lane and Martin's proposed 200,000-fold expansion in the capacity to express genes has been challenged by Michael Lynch and others, who, scaling by cell volume, find no such break between bacteria and eukaryotic cells. The question is open." },
    { kind: "hypothesis", text: "That mitochondrial genes moved to the nucleus to escape the build-up of harmful mutations under asexual copying (the next episode's ratchet), that inheriting mitochondria from one parent keeps selfish mitochondria in check, and that the two sexes are linked to this: all hypotheses with theory and some evidence behind them. There are other explanations (for instance, avoiding a clash between two mixed sets of mitochondria)." },
    { kind: "debated", text: "How much of the advantage of defective mitochondrial DNA in yeast comes from faster copying is debated. The intact DNA may also suffer damage when the two meet." },
    { kind: "simplified", text: "Some mature human sperm still carry mitochondrial DNA. How much each step contributes to maternal inheritance varies across species. The evidence for tagging and disposal described here comes from cattle." },
    { kind: "estimate", text: "Hundreds to thousands of mitochondria in cells of some tissues, over a thousand in a liver cell (measured in rats), about a third of the volume of a heart muscle cell, hundreds of thousands of copies of mitochondrial DNA in an egg, about one in 500 people carrying the change at position 1555 (in one British birth cohort), and a new insertion of mitochondrial DNA into the nucleus roughly once in ten thousand births: orders of magnitude or measurements in particular groups." },
    { kind: "estimate", text: "The time when Paulinella's \"chloroplast\" moved in has an estimated upper bound of about 90 to 140 million years ago." },
    { kind: "simplified", text: "The figures on this page are illustrations: the merger animation, the comparison of two kinds of cell, the gene move (60 genes standing in for thousands) and the selfish-mitochondria model all use settings chosen to make the effect visible within a minute." },
  ],
  sources: [
    "Gill P et al. (1994). Identification of the remains of the Romanov family by DNA analysis. <i>Nature Genetics</i> 6:130–135. (The Romanov bones and Prince Philip)",
    "Anderson S et al. (1981). Sequence and organization of the human mitochondrial genome. <i>Nature</i> 290:457–465. (Human mitochondrial DNA in full: 37 genes)",
    "Sagan L (1967). On the origin of mitosing cells. <i>Journal of Theoretical Biology</i> 14:225–274. (Margulis's paper, published under her married name)",
    "Gray MW (2017). Lynn Margulis and the endosymbiont hypothesis: 50 years later. <i>Molecular Biology of the Cell</i> 28:1285–1287. (The story behind the paper)",
    "Prezant TR et al. (1993). Mitochondrial ribosomal RNA mutation associated with both antibiotic-induced and non-syndromic deafness. <i>Nature Genetics</i> 4:289–294. (Antibiotic deafness)",
    "Bitner-Glindzicz M et al. (2009). Prevalence of mitochondrial 1555A→G mutation in European children. <i>New England Journal of Medicine</i> 360:640–642. (About one child in 500)",
    "Yang D, Oyaizu Y, Oyaizu H, Olsen GJ, Woese CR (1985). Mitochondrial origins. <i>PNAS</i> 82:4443–4447. (Mitochondria among the alphaproteobacteria)",
    "Imachi H et al. (2020). Isolation of an archaeon at the prokaryote–eukaryote interface. <i>Nature</i> 577:519–525. (The archaeon that took twelve years to grow, and the wrapping guess)",
    "Eme L et al. (2023). Inference and reconstruction of the heimdallarchaeial ancestry of eukaryotes. <i>Nature</i> 618:992–999. (Where eukaryotes sit among the Asgard archaea)",
    "Volland JM et al. (2022). A centimeter-long bacterium with DNA contained in metabolically active, membrane-bound organelles. <i>Science</i> 376:1453–1458. (The two-centimetre bacterium and its 700,000 genomes)",
    "Mendell JE, Clements KD, Choat JH, Angert ER (2008). Extreme polyploidy in a large bacterium. <i>PNAS</i> 105:6730–6734. (The big bacterium in fish guts)",
    "Lane N, Martin W (2010). The energetics of genome complexity. <i>Nature</i> 467:929–934. (Energy per gene)",
    "Lynch M, Marinov GK (2017). Membranes, energetics, and evolution across the prokaryote-eukaryote divide. <i>eLife</i> 6:e20437. (A challenge to that argument)",
    "Allen JF (2003). The function of genomes in bioenergetic organelles. <i>Philosophical Transactions of the Royal Society B</i> 358:19–38. (Why mitochondria keep a few genes)",
    "Rath S et al. (2021). MitoCarta3.0: an updated mitochondrial proteome. <i>Nucleic Acids Research</i> 49:D1541–D1547. (About 1,100 proteins in mitochondria)",
    "Huang CY, Ayliffe MA, Timmis JN (2003). Direct measurement of the transfer rate of chloroplast DNA into the nucleus. <i>Nature</i> 422:72–76. (Once per 16,000 pollen grains)",
    "Wei W et al. (2022). Nuclear-embedded mitochondrial DNA sequences in 66,083 human genomes. <i>Nature</i> 611:105–114. (New insertions of mitochondrial DNA into the nucleus)",
    "Lee W et al. (2023). Molecular basis for maternal inheritance of human mitochondrial DNA. <i>Nature Genetics</i> 55:1632–1639. Mann JM et al. (2026). Human sperm mitochondrial DNA retention is associated with reduced fecundability. <i>PNAS</i> 123:e2628905123. (Loss of mitochondrial DNA as human sperm mature, with some sperm retaining it)",
    "Sutovsky P et al. (1999). Ubiquitin tag for sperm mitochondria. <i>Nature</i> 402:371–372. (Sperm mitochondria tagged and taken apart)",
    "Hurst LD, Hamilton WD (1992). Cytoplasmic fusion and the nature of sexes. <i>Proceedings of the Royal Society B</i> 247:189–194. (One-parent inheritance and two sexes)",
    "Levings CS (1990). The Texas cytoplasm of maize: cytoplasmic male sterility and disease susceptibility. <i>Science</i> 250:942–947. (Mitochondria that make males sterile, and the 1970 blight)",
    "Marin B, Nowack ECM, Melkonian M (2005). A plastid in the making: evidence for a second primary endosymbiosis. <i>Protist</i> 156:425–432. (Paulinella)",
    "McFadden GI, Reith ME, Munholland J, Lang-Unnasch N (1996). Plastid in human parasites. <i>Nature</i> 381:482. (The malaria parasite's apicoplast)",
    "Dahl EL et al. (2006). Tetracyclines specifically target the apicoplast of the malaria parasite <i>Plasmodium falciparum</i>. <i>Antimicrobial Agents and Chemotherapy</i> 50:3124–3131. (Doxycycline hits the apicoplast)",
    "Okamoto N, Inouye I (2005). A secondary symbiosis in progress? <i>Science</i> 310:287. (Hatena)",
    "Ramesh MA, Malik SB, Logsdon JM (2005). A phylogenomic inventory of meiotic genes: evidence for sex in <i>Giardia</i> and an early eukaryotic origin of meiosis. <i>Current Biology</i> 15:185–191. (The machinery of sex was in the common ancestor of eukaryotic cells)",
  ],
};
