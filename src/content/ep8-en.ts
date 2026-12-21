import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, bridge, sim, story, t, paper } = markup("en");

// Words with hover notes, reused at every occurrence.
const COPY = (w = "copies") => t(w, "Here the sperm brings one copy of the gene and the egg brings another. The two can be identical or different versions.");
const PARASITE = (w = "parasites") => t(w, "Here, anything that lives off a host and harms it: viruses, bacteria, fungi, worms and the rest.");

export const ep8En: Episode = {
  number: 8,
  title: "The Genetic Shuffle",
  subtitle: "If you can clone yourself, why bother with sex?",
  minutes: 50,

  opening: {
    title: "Lizards with only daughters",
    html: `
<p>In the deserts of New Mexico lives a kind of whiptail lizard of which no male has ever been found: the whole species is female. They lay eggs, every egg hatches a daughter, and each daughter is a near-copy of her mother; when she grows up she lays eggs of her own and produces more copies.</p>
<p>They aren't some freak exception. In zoos, a Komodo dragon that had never been kept with a male has laid eggs that hatched; aphids, water fleas and some fish and snails can also have young without males.</p>
<p>Lend that whiptail trick to one animal in an ordinary population.</p>
${bet(
  "twofold",
  "Of a thousand animals, half male and half female, one female starts having daughters all on her own. Her daughters can do it too. All mothers have the same number of young, with equal chances of survival. Ten generations later, what fraction of the population are her descendants?",
  [
    { label: "Under 1%", reply: "One in a thousand does look like a small start. Count the daughters in each generation." },
    { label: "About 5%", reply: "That would already be fifty times more than at the start. Look how fast the daughters add up." },
    { label: "About half", reply: "You called it. The family tree shows why." },
    { label: "Nearly all", reply: "Exactly the right direction, just a bit too fast. Follow the daughters down the tree." },
  ],
  `<p>About half. Five more generations and her family makes up almost the entire population. How did they spread so fast? Count the daughters.</p>
${sim("twofold", "Follow one mother on each side for three generations, allowing two young per mother. The bar below is for the whole group in the question, ten generations on.")}
<p>On average a mother who mates has one daughter and one son for every two young. Her son can father young, but only her daughter can give birth. The cloning mother has two daughters, and each of them has two more.</p>
<p>The 499 mothers who mate leave 499 daughters each generation, with as many sons. That’s 998 offspring in generation ten. The other line goes from one to two to four, doubling ten times to reach 1,024. Biologists call this the twofold cost of sex.</p>
<p>There’s a cost from the point of view of the replicators in episode 1, too. A mother who mates passes on half her nuclear DNA to each child. A clone inherits the whole set.</p>`,
)}
<p>Yet mating is everywhere you look, in animals and plants alike. Species that rely entirely on cloning tend to be young twigs on the tree of life. Few are ancient branches.</p>
<p>What do the offspring get out of the deal that could make it worth the cost? Crack open a pea pod.</p>`,
  },

  acts: [
    {
      title: "Two peas in a pod",
      html: `
<p>Imagine standing beside Gregor Mendel in his monastery garden. You snap open a dry pea pod. One pea is perfectly round. Its neighbour is as wrinkled as a raisin.</p>
<p>The pea that grew into this plant was round. The flower that made the pod used its own pollen. Where did those wrinkles come from?</p>
<p>The secret was inside that first round pea. It carried two ${COPY()} of a gene that helps make starch. One copy worked and one was broken. You couldn’t tell by looking.</p>
<p>Mendel couldn’t see DNA, but he worked out a rule by following his peas from one generation to the next. Here’s how we’d put it today. <strong>Each egg gets one of the plant’s two copies at random. So does each grain of pollen.</strong> Even in the same flower, it’s a separate toss of a fair coin for each. In animals like us, the egg and the sperm come from two different parents. This pea plant plays both parts.</p>
<p>The pollen delivers a sperm to the egg, and the new pea has two copies again. This happens separately for every pea in the pod. The round one in your hand got at least one working copy. Its wrinkled neighbour happened to get the broken one from both sides.</p>
<p>But why is one working copy enough? And how does breaking both copies put a crease in the skin of a pea?</p>
<p>Remember the transposon that jumped into a pea’s DNA in episode 1? In 1990 researchers found just such a stretch of DNA, about 800 letters long, interrupting the broken copy. The gene makes an enzyme that helps pack sugar into compact, branching starch. With both copies broken, the pea can’t make that enzyme.</p>
${bet(
  "pea-water",
  "Wind the clock back to when the two peas were still growing in the pod, before they dried out. Which one took up more water?",
  [
    { label: "The one that ended up round", reply: "It does look plump enough to have had a good drink. But you’re looking at it after the water has gone." },
    { label: "The one that ended up wrinkled", reply: "You called it. It swelled up so much it stretched its skin." },
    { label: "Much the same, growing side by side in one pod", reply: "Both drew water from the same plant. How much went in also depended on what was inside each pea." },
  ],
  `<p>The wrinkled pea took up more water as it grew. Dry both peas, then change just how much their coats shrink.</p>
${sim("peachain", "Blue dashes trace each fresh pea, green its coat from the mother plant. Sizes and sugar amounts are illustrative, and uneven shrinkage is one possible explanation for the folds.")}
<p>Back to the round pea Mendel planted. An enzyme can do the same job over and over. <strong>One working copy of the gene makes enough enzyme</strong> to pack the sugar away as starch in time. With one copy of each kind, the pea still comes out round. We call roundness the dominant trait and the hidden one, wrinkling, recessive.</p>
<p>You’ve probably eaten these wrinkled peas. The extra sugar makes them sweeter, so many frozen garden peas are wrinkled varieties. Why are the ones on your plate so plump? They were picked before they dried.</p>`,
)}
<p>Two draws went into each pea, one for the sperm and one for the egg. What can two draws do for the next generation?</p>`,
    },
    {
      title: "What shuffling buys",
      html: `
<p>What sex does, in the end, is shuffle. Your genes lie along lengths of DNA. Each length, packed with proteins, forms a chromosome. Take a pair of chromosomes in one man. One copy came from his mother, the other from his father. When he makes sperm, the two can line up and swap matching stretches.</p>
${sim("shuffle", "Follow two pairs into a single sperm. Shuffle again to change where the copies swap stretches and which copy the sperm gets. The grey chromosomes come from the egg.")}
<p>An egg gets its own shuffled hand in much the same way. Put the two hands together and the child has a pair again, one copy from each parent.</p>
<p>In the whiptails we met at the start, the chromosomes get an extra round of copying as the egg forms. Each pairs with its own identical copy, so when the pairs split, the egg still has the mother’s full set, with no need for a sperm to supply the other half.</p>
<p>To see what shuffling might do, look at a deck that hardly gets shuffled. Our X and Y chromosomes started out as an ordinary pair. Most of the Y eventually stopped swapping pieces with the X. Of more than six hundred ancestral genes, ${paper("just seventeen", "10.1038/nature13206", "Bellott et al., Nature 2014")} survive in that part of the human Y.</p>
<p>Why might a chromosome lose genes when it stops shuffling? For one possible explanation, let’s visit a small pond.</p>
<p>All the animals in this pond reproduce by cloning. Each generation can pick up fresh mutations. Follow just the slightly harmful ones that almost never reverse. Animals with the fewest of these marks usually leave more young.</p>
${bet(
  "ratchet",
  "One generation, by sheer bad luck, none of the animals with the fewest marks leave any young. Can natural selection get the count back down to where it was?",
  [
    { label: "Yes, selection will find them again", reply: "Selection can only choose from the individuals that exist. And every one of those carries one more piece of damage…" },
    { label: "Almost never: things can only get worse", reply: "You called it." },
    { label: "Yes, sooner or later a mutation will repair the damage", reply: "In principle, yes, but changing a wrong letter back at exactly the same spot is very unlikely." },
  ],
  `<p>Almost never. Drift, the stroke of luck we met in episode 1, has wiped out the cleanest class. Selection can favour the best of what’s left, but each clone inherits every mark on its mother’s strip. Lose the cleanest class again and the minimum goes up another notch. That one-way click gives the process its name, Muller’s ratchet.</p>
<p>What if two copies each carry one mark? Could shuffling make a clean copy?</p>
${sim("ratchet", "Follow just the two strands that take part in the swap. A red cross marks damage.", { mode: "sperm" })}
<p>Now switch from one person to two ponds. We’ll use just one strip per individual. Its number counts the marks.</p>
${sim("ratchet", "See how a child inherits a strip, then run both ponds. In each generation the box picks out one of the cleanest strips.", { mode: "ponds" })}
<p>The picture pauses when the asexual pond loses its last “0”. Press Play again. Each click takes the red line up a step it can never come back down. The blue line can come back down.</p>
<p>In episode 7, the many mitochondria in a cell could compete by copying faster, and passing them down one line helped keep the contest in the family. When chromosomes separate to make sperm or eggs, each copy of a nuclear gene normally has a fifty-fifty chance of getting through, so the two sets can mix and shuffle without that race.</p>
<p>The DNA inside mitochondria behaves much like the DNA in the asexual pond, and this may be one reason their genes moved one after another into the nucleus. In the mitochondrion, a perfectly good gene can be stuck travelling with the mistakes elsewhere on the same DNA. In the nucleus, shuffling can part them.</p>`,
)}
<p>What if the trouble comes from outside? A tiny worm can either fertilise itself or mate with another worm. Like a pea fertilising itself, it still draws twice, once for sperm and once for egg. Even on its own it isn’t making a clone.</p>
${bet(
  "redqueen",
  "In 2011 researchers followed two kinds of worm population. One could only self-fertilise, the other could mate. How did they fare against the same harmful bacterium as it evolved alongside them?",
  [
    { label: "The two kinds of worm did about the same", reply: "If shuffling were no use, that's what you would expect. But…" },
    { label: "The self-fertilizers did a little worse", reply: "Right direction. In fact it was a lot more than a little…" },
    { label: "The self-fertilizers all died out", reply: "You called it." },
  ],
  `<p>Every population restricted to self-fertilisation died out. ${paper("In this experiment", "10.1126/science.1206360", "Morran et al., Science 2011")} it took just twenty generations or less. Every population that could mate survived. When the bacterium was not allowed to evolve, not one self-fertilising population died out. What killed them wasn't the bacterium itself, but an enemy that kept changing to follow them.</p>
<p>When a worm fertilises itself, egg and sperm can draw the same version of a gene, leaving just that one version to draw next time. After many generations the cards still get shuffled, but there are far fewer possible hands than if another worm brought in fresh cards.</p>
<p>Your enemies are evolving too, often much faster than you. A bacterium can manage a generation in twenty minutes. You take twenty or thirty years. Think of a host as a lock and a ${PARASITE("parasite")} as a key.</p>
<p>One idea is that as parasites keep changing their keys, hosts have to shuffle their locks just to keep up. It’s called the Red Queen hypothesis, after the Red Queen in <i>Through the Looking-Glass</i>: "it takes all the running you can do, to keep in the same place."</p>
${story(
  "Snails in the lakes",
  `<p>The lakes and streams of New Zealand are home to a small snail whose populations, within the same species, reproduce in different ways: some by mating, some made up entirely of cloning females. In the 1980s, the American biologist Curtis Lively surveyed dozens of lakes and streams, counting in each how many snails were male (where there are males, there is sex) and how many were infected by a parasitic worm. The result: the more parasites, the more males.</p>`,
)}
<p>Which round’s locks would be easiest to open with today’s keys?</p>
${sim("redqueen", "Selfing worms still shuffle genes, while clones copy a whole lock. In this example a match needn’t kill the host, and we leave out population size and the twofold cost of sex.")}`,
)}
<p>Shuffling may help offspring shed harmful changes or keep pace with evolving parasites. There’s evidence for both ideas. How much each contributes is still debated. One thing is clear. <strong>Shuffling doesn't guarantee better children, but it makes children differ from each other,</strong> even when the parents are the same.</p>
<p>What about the two copies of a gene that already share a body? How do they get along?</p>`,
    },
    {
      title: "Two copies",
      html: `
<p>Having two ${COPY()} of a gene has another benefit: if one breaks, the other can often cope, as it did in the round pea Mendel planted. So everyone carries some broken ${COPY("copies")} without knowing it. One study estimated that on average each person carries about 0.6 recessive mutations of a kind that, in two copies, would cause death before reproductive age or sterility. This is why marrying a close relative is risky: two relatives are more likely to carry the same broken copy, so their child is more likely to get it twice.</p>
<p>The haemoglobin from episode 5 with just one letter changed clumps into long fibres when oxygen is low, twisting red blood cells into sickles: this is sickle-cell disease. Children with two sickle copies, where there is no modern medicine, mostly don't live to adulthood.</p>
${bet(
  "sickle",
  "In parts of Africa, how large a share of all copies of the haemoglobin gene is the sickle version?",
  [
    { label: "Less than one in a thousand", reply: "That's exactly what \"harmful things get weeded out\" would predict. But…" },
    { label: "About one in a hundred", reply: "For a deadly version, one in a hundred is already high. But where malaria is common, carrying one copy pays…" },
    { label: "As much as a sixth or so", reply: "You called it." },
  ],
  `<p>In northern Angola, an estimated 18% or so. And the places where it is common are the places where malaria is rife.</p>
<p>The reason lies with people who carry one copy. Their red blood cells usually keep their disc shape. One proposed contributor to protection is that infected red cells are more readily cleared. In one study in Kenya, children with one copy had about a 90% lower risk of severe malaria.</p>
<p>Where malaria is common, which children will live to pass on their copies, those with zero, one or two sickle copies?</p>
${sim("sickle", "Start with three children. Then press Play and vary the malaria death rate among children with two ordinary copies. A slash marks a death.")}
<p>More malaria raises the balance point for sickle ${COPY("copies")}. At zero malaria the trend is down, but a small group draws afresh each generation. The share can rise for a while or the variant can disappear altogether. Whenever two carriers have a child, the chance of two sickle copies is one in four.</p>
<p>Where malaria is widespread, a rare sickle copy usually meets an ordinary one, giving the child an advantage. As sickle copies grow more common, two of them meet more often, until the losses from sickle cell disease offset that advantage.</p>
<p>In someone with one sickle copy, an infected red cell may bend into a sickle more readily when oxygen runs low. If the body clears that cell from the blood, the parasite goes with it. The last episode already planted this trade: the malaria parasite is the one that carries a faded chloroplast inside it.</p>`,
)}
<p>You can trace the wrinkles on a pea to a single gene. Can you do the same with a person’s height?</p>`,
    },
    {
      title: "A thousand small dice",
      html: `
<p>Search every chromosome and you won’t find a single gene that settles how tall you’ll be.</p>
<p>In 2022, a study pooling over five million people found more than twelve thousand places in the DNA linked to height. Each has a tiny effect: swapping one version for another mostly makes a person about a millimetre taller or shorter. Height is the sum of thousands of small dice like these.</p>
${sim("galton", "Each ball is a person, and each gene copy adds a little height or none. Compare the heights that pile up with more genes, then include environmental variation.")}
<p>With more genes the steps get too close together to tell apart and turn into a smooth bell. There are plenty of ways to get a middling total, since it hardly matters which dice roll high. To reach either extreme, every die has to go the same way. <strong>Mendel's rules haven't changed at all; there are just more dice.</strong> In 1918 the British statistician Ronald Fisher used exactly this argument to unite Mendel's peas with the smoothly varying heights of real people.</p>
<p>Studies of twins and families often put the heritability of height as high as 80%.</p>
${bet(
  "height",
  "Compare women born in South Korea in 1896 with those born a century later, in 1996. How far apart were their average adult heights?",
  [
    { label: "Hardly at all, genes decide it", reply: "That's the commonest misreading of heritability. In fact…" },
    { label: "A centimetre or two at most", reply: "If average height were down to genes alone, a century barely changes them, so this would be right. But how well people eat shows up in height too…" },
    { label: "Twenty centimetres", reply: "You called it." },
  ],
  `<p>About 20 centimetres. That’s how much taller the later group grew, according to estimates from a study covering two hundred countries. It’s a puzzle if you read 80% as “my genes determine four fifths of my height”. Picture two pots of seedlings.</p>
${bridge(
  `<p>Randomly divide a bag of mixed seeds between a pot of rich soil and a pot of poor soil. Imagine the light and water within each pot are perfectly uniform, and set aside chance differences in growth. If the remaining differences between seedlings in a pot all come from their genes, heritability within that pot is 100%. The soil can still pull the two pots' average heights far apart.</p>
<p>Heritability tells you how much of the differences within one pot of soil go along with genes. It doesn't tell you what will happen in a different pot, nor how much of any one seedling is "thanks to its genes".</p>`,
)}
<p>Nutrition and childhood illness can change a great deal in a century. Even if genes account for much of the variation within each generation, living conditions can shift the average of a whole generation.</p>`,
)}
<p>Thousands of sites play a part in height. Could a single letter give a cat an extra toe?</p>`,
    },
  ],

  ending: {
    title: "From DNA to fingertips",
    html: `
<p>A whiptail can pass her whole hand down to her daughters. Mating is costly, but it deals the next generation a fresh hand. How good a hand depends on where the young grow up and what they encounter.</p>
<p>For a wrinkled pea we could trace a path from a gene through an enzyme, starch and water to the seed coat. What would that path look like for a paw?</p>
<p>Some cats at Ernest Hemingway’s old house in Florida have six toes on a front paw instead of five. In 2008 researchers traced the extra toe to one letter of DNA.</p>
<p>When the paw is still a tiny paddle, only a patch of cells on the little finger side normally turns on a gene called <i>Shh</i>. They make a signal protein that reaches many neighbours, helping to set the number and position of the toes.</p>
<p>The changed letter lies in the switch for <i>Shh</i>, a stretch of DNA about a million letters from the gene’s entrance. How can it reach that far? Bring the ends of a string together. They touch, with every inch of string still there. DNA can loop like that, letting a protein on the switch reach the copying machine at the entrance and help it start.</p>
<p>Different parts of the paw have different proteins on hand. One letter can change which ones fit the switch. In these cats a patch on the thumb side turns on <i>Shh</i> too, and a sixth toe grows on that side.</p>
${sim("paw-switch", "The same DNA is drawn twice. Straighten the loop and bend it back, then change one letter in the switch. Blue marks where Shh turns on in the growing paw.")}
<p>One small patch of cells sends a signal, and a new toe grows nearby. A whole body starts with a single cell. Where should the head go, and where should the fingers and toes grow?</p>
<p>Next episode: <strong>Body Without a Blueprint</strong>.</p>`,
  },

  keep: "Mating is costly, but the fresh hand of genes it deals each child may help the next generation shed harmful mutations and keep pace with evolving parasites.",
  caveats: [
    { kind: "simplified", text: "The \"twofold cost\" assumes the two kinds of female have the same number of young, and that males don't help raise them. In hermaphrodites, and in species where males help with the young, the cost is smaller, though usually still large." },
    { kind: "mainstream", text: "That asexual species are mostly young twigs on the tree of life is an observation most researchers accept. Bdelloid rotifers are the famous exception: no males have been documented in this ancient lineage, but they take up DNA from other organisms in their surroundings, and whether they exchange none at all among themselves is still debated." },
    { kind: "simplified", text: "The shuffle shows two pairs and one possible exchange per pair. Each chromosome is copied first, making four copies in all per pair. Only two take part in any one exchange, one from each side of the pair. We follow one sperm and leave out the other products of cell division. The ratchet ponds simplify inheritance further by tracking just one strip per individual." },
    { kind: "estimate", text: "Of 639 ancestral genes reconstructed by comparing species, 17 survive in the part of the human Y that does not recombine with the X. This counts ancestral genes, excluding later arrivals and extra copies. Several processes can contribute to such losses. The count alone cannot establish a role for the ratchet." },
    { kind: "simplified", text: "The locks and keys show one possible chase. Each key meets a lock at random and must fit both slots to open it. Even then, the host may survive. The model tracks proportions, so it cannot tell us whether a population will die out. It also leaves out the twofold cost of sex." },
    { kind: "hypothesis", text: "Muller's ratchet and the Red Queen are the two main hypotheses for why sex pays; others include beneficial mutations coming together faster, and harmful mutations being purged in batches. Which matters most is unsettled; probably more than one is at work." },
    { kind: "simplified", text: "The pea story follows one gene. Its two copies separate when the plant makes pollen and eggs, even when both come from one plant. For two genes, location matters too. Genes on different chromosomes are usually passed on independently, while close neighbours on one chromosome often travel together." },
    { kind: "mainstream", text: "The cause of the wrinkled pea (an insertion of about 800 letters, like a transposon, in the gene for a starch-branching enzyme, leading to more sugar, more water taken up, and wrinkling on drying) comes from studies in 1990 and 1993 and is the accepted explanation. The quantities in the animation are illustrative." },
    { kind: "estimate", text: "About 0.6 recessive lethal mutations per person is an estimate for one Hutterite community in the United States (0.58); other populations may be slightly higher. The roughly 90% lower risk of severe malaria for children with one sickle copy comes from a study in Kenya; about 18% in northern Angola is an estimate from a map model." },
    { kind: "debated", text: "Carrying one sickle copy lowers the risk of severe malaria. Studies disagree on whether infected red cells are more likely to sickle and be cleared. Several mechanisms may contribute to the protection." },
    { kind: "mainstream", text: "The roughly 80% heritability of height comes mainly from twin and family studies; the twelve thousand or so places found in 2022 together account for about 40% of the differences in height among people of European ancestry, and the rest is still being looked for." },
    { kind: "estimate", text: "The roughly 20 cm rise in South Korean women's average height compares women born in 1896 with women born in 1996, with an uncertainty range (about 17.5 to 22.7 cm)." },
    { kind: "simplified", text: "The models on this page are illustrations: the twofold cost, the peas, the ratchet, the sickle cells and the heights use illustrative settings. The sickle-cell model assigns an 80% survival penalty to two sickle copies and uses carriers as the reference group. Real risks depend on exposure and access to care." },
    { kind: "simplified", text: "The drawing leaves out the detail of the intervening DNA. The switch sits inside another gene and does not encode a protein. The extra patch of activity on the thumb side was seen when the cats’ switch was tested in mouse embryos. The evidence for looping also comes from mice. Extra toes vary in number and shape." },
  ],
  sources: [
    "Cole CJ, Dessauer HC, Barrowclough GF (1988). Hybrid origin of a unisexual species of whiptail lizard, <i>Cnemidophorus neomexicanus</i>, in western North America: new evidence and a review. <i>American Museum Novitates</i> 2905. (The all-female whiptail)",
    "Watts PC et al. (2006). Parthenogenesis in Komodo dragons. <i>Nature</i> 444:1021–1022. (Komodo dragons in zoos)",
    "Maynard Smith J (1978). <i>The Evolution of Sex</i>. Cambridge University Press. (The twofold cost of sex)",
    "Mendel G (1866). Versuche über Pflanzen-Hybriden. <i>Verhandlungen des naturforschenden Vereines in Brünn</i> 4:3–47. (Round and wrinkled seeds on the same plant)",
    "Bellott DW et al. (2014). Mammalian Y chromosomes retain widely expressed dosage-sensitive regulators. <i>Nature</i> 508:494–499. <a href=\"https://doi.org/10.1038/nature13206\">doi:10.1038/nature13206</a> (Ancestral genes retained on the Y chromosome.)",
    "Bhattacharyya MK, Smith AM, Ellis THN, Hedley C, Martin C (1990). The wrinkled-seed character of pea described by Mendel is caused by a transposon-like insertion in a gene encoding starch-branching enzyme. <i>Cell</i> 60:115–122. (The transposon in the wrinkled pea)",
    "Bhattacharyya MK, Martin C, Smith AM (1993). The importance of starch biosynthesis in the wrinkled seed shape character of peas studied by Mendel. <i>Plant Molecular Biology</i> 22:525–531. (Sugar, water and wrinkles)",
    "Muller HJ (1964). The relation of recombination to mutational advance. <i>Mutation Research</i> 1:2–9. (Muller's ratchet)",
    "Van Valen L (1973). A new evolutionary law. <i>Evolutionary Theory</i> 1:1–30. (The Red Queen)",
    "Lively CM (1987). Evidence from a New Zealand snail for the maintenance of sex by parasitism. <i>Nature</i> 328:519–521. (Snails in the lakes)",
    "Morran LT, Schmidt OG, Gelarden IA, Parrish RC, Lively CM (2011). Running with the Red Queen: host-parasite coevolution selects for biparental sex. <i>Science</i> 333:216–218. <a href=\"https://doi.org/10.1126/science.1206360\">doi:10.1126/science.1206360</a> (Worms and a bacterium that evolved along with them)",
    "Gao Z, Waggoner D, Stephens M, Ober C, Przeworski M (2015). An estimate of the average number of recessive lethal mutations carried by humans. <i>Genetics</i> 199:1243–1254. (About 0.58 recessive lethal mutations per person)",
    "Allison AC (1954). Protection afforded by sickle-cell trait against subtertian malarial infection. <i>British Medical Journal</i> 1:290–294. (Sickle cells and malaria)",
    "Williams TN et al. (2005). Sickle cell trait and the risk of <i>Plasmodium falciparum</i> malaria and other childhood diseases. <i>Journal of Infectious Diseases</i> 192:178–186. (About 90% protection)",
    "Roth EF et al. (1978). Sickling rates of human AS red cells infected in vitro with Plasmodium falciparum malaria. <i>Science</i> 202:650–652. Diakité SA et al. (2016). Stage-dependent fate of Plasmodium falciparum-infected red blood cells in the spleen and sickle-cell trait-related protection against malaria. <i>Malaria Journal</i> 15:482. (Evidence for and against enhanced sickling and clearance)",
    "Piel FB et al. (2010). Global distribution of the sickle cell gene and geographical confirmation of the malaria hypothesis. <i>Nature Communications</i> 1:104. (A map of sickle copies)",
    "Fisher RA (1918). The correlation between relatives on the supposition of Mendelian inheritance. <i>Transactions of the Royal Society of Edinburgh</i> 52:399–433. (Many small dice add up to a bell)",
    "Yengo L et al. (2022). A saturated map of common genetic variants associated with human height. <i>Nature</i> 610:704–712. (Over twelve thousand places)",
    "NCD Risk Factor Collaboration (2016). A century of trends in adult human height. <i>eLife</i> 5:e13410. (South Korean women about 20 cm taller)",
    "Lettice LA, Hill AE, Devenney PS, Hill RE (2008). Point mutations in a distant sonic hedgehog cis-regulator generate a variable regulatory output responsible for preaxial polydactyly. <i>Human Molecular Genetics</i> 17:978–985. (Hemingway's six-toed cats)",
    "Williamson I et al. (2016). Shh and ZRS enhancer colocalisation is specific to the zone of polarising activity. <i>Development</i> 143:2994–3001. (The distant switch and the gene coming close together in developing mouse limbs)",
  ],
};
