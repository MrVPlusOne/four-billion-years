import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, story, paper } = markup("en");

// Hover notes.

export const ep7En: Episode = {
  number: 7,
  title: "The Great Merger",
  subtitle: "Why do a cell's power stations have their own DNA?",
  minutes: 45,

  opening: {
    title: "The Tsar's bones",
    html: `
<p>One night in July 1918, Nicholas II, the last Tsar of Russia, was shot with his wife and five children in the basement of a house in Yekaterinburg. The bodies were driven into the woods outside town, disfigured and buried. More than seventy years later, in 1991, nine broken skeletons were dug up from those woods.</p>
<p>British and Russian researchers wanted to compare DNA from the bones with DNA from living relatives. One was Prince Philip, husband of Queen Elizabeth II. His maternal grandmother was the elder sister of Alexandra, the Tsarina.</p>
<p>The stretch of DNA they wanted to compare came from tiny structures outside the cell nucleus.</p>
${bet(
  "charles",
  "If the team couldn’t reach Philip, could they use his son Charles for the same DNA comparison?",
  [
    { label: "Yes, a son inherits that stretch from his father too", reply: "Half your nuclear DNA does come from your father. This stretch is outside the nucleus." },
    { label: "No, Charles got his copy from his mother, Elizabeth II", reply: "You called it." },
    { label: "Neither would do, too many generations have gone by", reply: "More distant relatives usually share less DNA. This stretch can pass unchanged through several generations." },
  ],
  `<p>No. The tiny structures are mitochondria, and people generally inherit mitochondrial DNA from their mothers alone. Trace Philip’s line back through his mother, her mother and so on, and you meet the Tsarina’s line. Trace back from Charles and you follow a different branch.</p>
${sim("motherline", "Follow the gold line from Queen Victoria to Philip and Alexei. Both carried her mitochondria, but Charles inherited his from his mother, Elizabeth II.")}
<p>In 1994 the team reported an exact match between Philip and the stretch they could read from the bones of the Tsarina and three daughters. Many cells carry hundreds or thousands of copies, giving some a chance of surviving seventy years underground. The Tsar’s own maternal relatives helped identify him. Four attendants lay in the same grave. The other two children were found later, nearby.</p>
<p>What happens to the father’s contribution? A human egg holds hundreds of thousands of copies of mitochondrial DNA. A sperm carries just a few dozen mitochondria, and they usually lose most of their DNA as the sperm matures. In cattle there’s a further check. Soon after fertilisation the egg picks out the sperm’s mitochondria by a molecular tag and breaks them down.</p>`,
)}
<p>A liver cell can hold over a thousand mitochondria, the little power stations of episode 6. One set of nuclear DNA runs to about three billion letter pairs and some twenty thousand genes for proteins alone. A copy of human mitochondrial DNA has just 16,569 letter pairs and 37 genes.</p>
<p>Of those, 24 make RNA that helps build proteins. The other 13 make parts of the battery from episode 3, including pieces of the pumps in the electron transport chain and two parts of the little turbine from episode 2.</p>
<p>Why would a cell keep a separate store of DNA outside its nucleus? Look at the shape of that DNA. Its ends meet to form a little ring.</p>`,
  },

  acts: [
    {
      title: "The guest that wasn't digested",
      html: `
<p>Streptomycin and gentamicin jam the machines bacteria use to make proteins, their ribosomes. Some people lose their hearing for good after just one course. And it can happen to several people in the same family.</p>
<p>In 1991 researchers reported finding 36 such families among nearly half a million residents of Shanghai’s Zhabei district.</p>
${bet(
  "deaf",
  "What makes some people especially vulnerable to these drugs?",
  [
    { label: "They are allergic to the drug", reply: "An allergy can make people react violently to a drug. But why always the mother's side…" },
    { label: "Their mitochondria are more like bacteria", reply: "You called it." },
    { label: "They were given too high a dose", reply: "Too high a dose can certainly harm the ears. But these people had ordinary doses…" },
  ],
  `<p>Mitochondria have ribosomes of their own. In some families these ribosomes are especially like bacterial ones right where the drug binds. In 1993 researchers found a change in one letter of mitochondrial DNA, at position 1555, in several families. That letter is part of the instructions for making the binding site. With the change, the drug jams the ribosome more easily.</p>
<p>In all 36 Shanghai families, susceptibility followed the very same route down the family tree as the DNA in the bones. In a British survey about one child in five hundred carried the change at position 1555. Carriers can have perfectly normal hearing.</p>
<p>Why doesn’t hearing come back once the drug is gone? Damage to the mitochondria can kill the cells in the inner ear that pick up sound, and in humans those cells don’t normally grow back.</p>`,
)}
<p>Two clues stand out. Mitochondria carry DNA of their own, and their protein-making machinery differs from the machinery elsewhere in the cell. Where did they come from?</p>
<p>The idea that mitochondria were once bacteria had been floated as early as the start of the twentieth century, and was treated as a crank theory for decades. In 1967 the American biologist Lynn Margulis set it out afresh in a long paper. By her own account, it was turned down by about fifteen journals before it was finally published.</p>
<p>The evidence she laid out reads today like a detective's list:</p>
<ul>
<li><strong>They have their own DNA,</strong> a little ring, just like bacteria.</li>
<li><strong>They have their own ribosomes,</strong> the machines that build proteins, and these look more like a bacterium's than like the ones elsewhere in the cell.</li>
<li><strong>They multiply by splitting in two,</strong> the way bacteria do. A cell can't make a mitochondrion from scratch; new ones only come from old ones dividing.</li>
<li><strong>They have two membranes,</strong> like many bacteria.</li>
</ul>
<p><strong>In a single liver cell lives a crowd of bacteria's descendants.</strong></p>
<p>The clues were all circumstantial. Where did mitochondria sit on the family tree of life? In the 1980s researchers began comparing the RNA of ribosomes from different living things letter by letter and using it to draw family trees. A change of one letter in an ancestor can turn up in all its descendants. A whole pattern of shared changes can tell you which branches are close relatives. The mitochondrial sequences didn't sit with animals or plants. They landed inside one group of bacteria, the alphaproteobacteria. Today that group includes the bacteria that live in the root nodules of peas and beans, fixing nitrogen for them, and the rickettsias that cause typhus and can only live inside other cells.</p>
<p>How could one cell have ended up living inside another two billion years ago? A clue turned up in mud from the sea floor.</p>
${story(
  "A microbe that took twelve years to grow",
  `<p>In 2006 a Japanese research team took samples of mud from the deep-sea floor, hoping to grow a kind of microbe in it called an archaeon. These grow extremely slowly and refuse to live alone in a lab. The researchers adjusted the conditions bit by bit, and it took them twelve years in all to get it growing steadily alongside one partner. They ${paper("published in 2020", "10.1038/s41586-019-1916-6", "Imachi et al., Nature 2020")}. It divides only once every two to three and a half weeks.</p>
<p>Under the microscope this archaeon puts out many long, branching arms. And it doesn't live alone: as it breaks down its food it gives off hydrogen, and if the hydrogen builds up it can't carry on; the partner next to it happens to live by eating hydrogen. Hydrogen is one of the products of the reaction, and the more it builds up, the less energy the microbe gets from the same amount of food. Its partner clears the hydrogen away, making the reaction pay again. Its genome contains a set of genes that were once thought to exist only in eukaryotic cells.</p>
<p>The researchers proposed a guess: perhaps the merger two billion years ago began like this. An archaeon and the bacteria beside it came to depend on each other, its arms wound round them ever more tightly, and in the end it wrapped a partner inside its body.</p>`,
)}
${sim("merger", "Modern partners may also exchange formate, but this closed pool tracks only hydrogen. The ancient merger sequence is hypothetical, and distances, times and rates are illustrative.")}
<p>This is only one account of how the merger happened, and the details are still argued over. But two things are clear by now: the host was an archaeon, and the guest was an alphaproteobacterium. And it probably happened only once. Plot mitochondria from different hosts on the bacterial family tree and they cluster on a single branch. The mitochondria of every animal, plant, fungus and amoeba alive today come from one and the same ancestor. Even the few single-celled creatures that have no mitochondria carry traces of once having had them.</p>
<p>Bacteria and archaea had been around for well over a billion years. How might their partnership have made a cell as big and intricate as a liver cell possible?</p>`,
    },
    {
      title: "How much power each gene gets",
      html: `
<p>Picture a bacterium with the pumps and turbines of episode 3 set into the membrane around it. Double its size in every direction. It now has four times as much surface but eight times the volume. Each bit of volume gets only half as much battery.</p>
${bet(
  "giant",
  "In 2022, researchers described the biggest bacterium known, from the water of a Caribbean mangrove swamp. A single cell can be two centimetres long, like an eyelash, visible to the naked eye. How many complete copies of its genome does one of these giant bacteria hold?",
  [
    { label: "One, bacteria only have one", reply: "Most ordinary small bacteria do have just one. But this one…" },
    { label: "About a hundred", reply: "A hundred is already a hundred times an ordinary bacterium. But this cell is ten thousand times longer than an ordinary one…" },
    { label: "Over half a million", reply: "You called it." },
  ],
  `<p>Over half a million. At ${paper("the measured density of genome copies", "10.1126/science.abb3634", "Volland et al., Science 2022")}, a two-centimetre cell could hold over seven hundred thousand, packed into a great many little membrane pouches around the edge of the cell. Another big bacterium, which lives in the guts of fish, holds tens of thousands to over a hundred thousand.</p>
<p>They are both doing the same thing: copying the whole instruction manual over and over and laying the copies out all along the skin.</p>
<p>Why? One popular idea is that each patch of battery needs a few genes close by to adjust the supply of parts. From further away the message might arrive too late. Remember episode 2, where a protein took seconds to wander a few tens of micrometres. Those few genes share a long stretch of DNA with thousands of others, and the whole stretch usually gets copied at once. Each extra patch of battery could cost a whole extra genome.</p>
<p>Eukaryotic cells moved the battery inside, spreading it over hundreds or thousands of mitochondria. The full instruction manual stays in the nucleus. Each mitochondrion carries just a crib sheet of a few dozen genes.</p>
${sim("powergene", "Each patch of bacterial battery gets a whole genome. Mitochondria keep small rings of 37 genes and share a big nuclear genome. Only some copies are drawn, and the rough numbers show a trend, not a scale drawing.")}
<p>Slide it to about 20 micrometres and the right-hand cell is an ordinary cell from your body, a liver cell say, which holds well over a thousand mitochondria. In a heart muscle cell, mitochondria take up about a third of the volume.</p>
<p><strong>The battery moved inside, but the genes didn't have to be copied along with it.</strong> In 2010, Nick Lane and William Martin used this to do a rough sum: their model suggested that spreading respiration across internal membranes might increase the number of genes a cell could afford to express by as much as 200,000-fold. This was an estimate of potential capacity, not a count of the genes in real genomes. Spare energy can pay for a much bigger genome, many more kinds of proteins, a skeleton that can change shape, a mouth that can swallow other cells: what we call complexity.</p>
<p>Not everyone accepts the arithmetic. Other ways of doing the sums give a much smaller gap. How much energy the merger freed up is still in dispute.</p>`,
)}
<p>Bacteria have evolved an enormous variety of shapes and ways of life. Yet all known eukaryotes trace back to a single ancestor that already had mitochondria. Did that cell acquire mitochondria first, or was it already complex? We still don’t know.</p>
<p>The bacterium that moved in probably had thousands of genes. The little ring in your mitochondria has just 37. Where did the rest go?</p>`,
    },
    {
      title: "Taming a lodger",
      html: `
<p>A mitochondrion breaks open, spilling bits of DNA. If a chromosome in the nucleus happens to break too, a stray piece can get stitched in during the repair.</p>
<p>Some of the lodger’s genes disappeared as old skills fell out of use. Others turned up in the landlord’s nucleus.</p>
${bet(
  "transfer",
  `Chloroplasts in plants have DNA of their own too. In 2003 researchers looked for traces of a move in tobacco. How often did chloroplast DNA get into the nucleus and pass to the next generation in pollen?`,
  [
    { label: "It has never been seen", reply: "A very reasonable guess: it sounds like a once-in-an-aeon event. But…" },
    { label: "About once per million pollen grains", reply: "That's already far more often than once in an aeon. It's actually more often still…" },
    { label: "About once in ten to twenty thousand pollen grains", reply: "You called it." },
  ],
  `<p>About once in every sixteen thousand pollen grains. The researchers counted offspring in which a gene for drug resistance had moved from a chloroplast into the nucleus and worked there. That counts only the moves they could detect.</p>
<p>It is the same in you. Your nucleus is littered with several hundred old fragments of mitochondrial DNA, and a 2022 study found that roughly one newborn in ten thousand has a new fragment in the nucleus that neither parent has. The house move that began two billion years ago is still going on today.</p>`,
)}
<p>How does a scrap of DNA stitched into a chromosome become a source of spare parts for a mitochondrion?</p>
${sim("genetransfer", "Follow one move, then fast-forward through many. Dots are DNA fragments, squares are proteins. The fast version starts with just 60 protein-coding genes. Counts and timing are illustrative.")}
<p>Of the roughly 1,100 kinds of protein at work in your mitochondria today, just 13 are made inside. The rest have to come in from outside. What about the other 24 of those 37 mitochondrial genes? Their products are RNA.</p>
<p>The lodger can no longer live without the landlord. But it’s still a replicator. In some baker’s yeast, a large chunk of mitochondrial DNA is missing and the mitochondria do a poor job of supplying power. When one of these yeast cells mates with an ordinary one, both kinds of mitochondrial DNA end up in the same cell.</p>
${bet(
  "yeast",
  "In a study published in 1980, researchers followed the offspring of such matings. Which kind of mitochondrial DNA was more common among them?",
  [
    { label: "The intact kind, better at supplying power", reply: "The yeast benefits from a good power supply. In a shared cell both kinds of DNA benefit too." },
    { label: "The damaged kind, despite the poor power supply", reply: "You called it." },
    { label: "Roughly equal shares", reply: "Both parents contributed mitochondria, but the two kinds of DNA may not get copied equally often." },
  ],
  `<p>The damaged kind. It was an extreme case. With this particular kind of damaged DNA, almost all the offspring inherited it. All that survives of the original DNA is a short stretch repeated over and over, each repeat with its own starting point for copying. Those closely spaced starts may give it many more chances to be copied than the intact DNA gets.</p>
<p>What’s good for the cell and what gets copied most inside it can be two different things. Suppose a free rider copies faster but weakens its host. What difference would the rules of inheritance make?</p>
${sim("mitoline", "The ten-cell example uses mothers only, with no new mutations. In the comparison with 36 cells, each copy of a green rod has an illustrative 0.4% chance of turning red under either rule.")}
<p>Look at the half-and-half case. All five copies from the mother might be green, but one red dot among the father’s five is enough to get into this family. With that much mixing, red dots often make up more than half the copies within a few dozen generations in this model.</p>
<p>With inheritance from the mother alone, a family that accumulates red dots has fewer offspring. The family can die out, taking its red dots with it. <strong>When mitochondria are passed on by one parent only, the mitochondria in a cell are one family, and their fate is tied to the cell's.</strong> It is the lesson of episode 2's bubbles: keep the helpers shut in with their relatives, and don't let free riders go visiting.</p>`,
)}
<details class="story">
<summary style="cursor:pointer;margin-bottom:10px">Why grow maize that makes no pollen?</summary>
<p>Maize mitochondria travel in the egg. Pollen is usually a dead end for them. Some carry a gene that stops pollen developing, while the plant can still set seed. The wind brings in pollen from other plants. But genes in the nucleus can also travel out in pollen, and now they’ve lost that way of reaching the next generation. Genes in the nucleus have evolved that restore pollen fertility. Two sets of genes, playing tug of war in one plant.</p>
<p>To grow hybrid seed, breeders need the mother plants to receive pollen only from the chosen fathers. Workers used to walk the rows pulling off the mothers’ tassels by hand. A mother plant that made no pollen saved them the job.</p>
<p>By 1970 more than 85% of US hybrid maize carried the same strain of these mitochondria. The very protein that disrupted pollen development also made the plants vulnerable to a fungal toxin. That summer, southern corn leaf blight swept across the country, cutting the US maize harvest by about 15%.</p>
</details>
<p>Look inside a maize leaf. Alongside the mitochondria sit little green chloroplasts, each with DNA of its own. Where did they come from?</p>`,
    },
    {
      title: "A second merger",
      html: `
<p>Remember the cyanobacteria from episode 3, the ones that filled the air with oxygen? Over a billion years ago, a eukaryotic cell that already had mitochondria swallowed one of them, and again didn't digest it. Its descendants are chloroplasts: they have their own ring of DNA, their own bacterial-style ribosomes, two membranes, and they multiply by splitting in two. The green of every leaf you see is the colour of that cyanobacterium's descendants.</p>
<p>And this road was travelled more than once. In a single-celled creature called Paulinella, another cyanobacterium moved in only about a hundred million years ago; its genes are still moving into the nucleus, more than a billion years behind the chloroplast.</p>
<p>More often, mergers happened inside mergers: a cell swallowed an entire alga, kept its chloroplast and threw away the rest. Many of the algae floating in the sea came about this way. Their chloroplasts are wrapped in three or four membranes, and counting them off is like counting the growth rings left by one merger after another.</p>
${sim("nesting", "Count the membranes around the chloroplast from the inside out. Which layers come from the second merger?", { mode: "alga" })}
${bet(
  "apicoplast",
  `The malaria parasite is a single-celled creature that lives inside human red blood cells and causes malaria. It never sees the light of day. Does it have a chloroplast?`,
  [
    { label: "No, what would it want one for?", reply: "Very sensible: a parasite living in blood has no use for photosynthesis. But…" },
    { label: "Yes, and it still photosynthesises", reply: "If it did, there would be no light for it in a blood vessel. In fact…" },
    { label: "Yes, but it isn't green any more", reply: "You called it." },
  ],
  `<p>Yes, but it isn't green any more. The malaria parasite carries a small compartment with its own ring of DNA, wrapped in four membranes. This remnant of a chloroplast is called the apicoplast. The parasite's ancestors were relatives of photosynthetic algae that later took up a parasitic life. The chloroplast stopped photosynthesising, but it still makes several raw materials the parasite needs, and the parasite can't live without it.</p>
${sim("nesting", "Compare the apicoplast with the chloroplast in the second merger. The green is gone, but all four membranes remain.", { mode: "parasite" })}
<p>That history became a weak spot. The apicoplast also has bacterial-style ribosomes, which is why an antibiotic meant for bacteria, doxycycline, is used to prevent malaria: what it jams is the machinery of the bacterial descendant inside the parasite.</p>`,
)}
<p>One merger has even been caught in the act. In 2005, Japanese researchers found a single-celled creature in beach sand and named it Hatena, Japanese for "how strange". Inside it lives a green alga. When it divides, only one daughter gets the alga; the other is colourless, grows a mouth, and has to go out and catch one of its own. It hasn't yet learnt to pass its guest on, as if it had stopped halfway through a merger.</p>
<p>Turn that story round. When two cells join, what happens to their two sets of guests?</p>`,
    },
  ],

  ending: {
    title: "Two families",
    html: `
<p>An archaeon and a power-producing bacterium joined forces, leaving two sets of genetic instructions with different histories in one cell. Every animal, plant and fungus descends from that pair.</p>
<p>Two replicators under one roof don’t automatically share interests. Moving genes into the landlord’s nucleus makes the lodger more dependent on it. Passing down just one family of mitochondria could tie their fortunes more closely to the cell’s.</p>
<p>Some researchers think this may even help explain how two sexes arose. Suppose two kinds of sex cell can pair only with each other, and only one kind passes on mitochondria. Every pairing would leave exactly one family of mitochondria. Sex turns up in almost every major group of eukaryotes. Their common ancestor probably already had the molecular machinery for it.</p>
<p>You carry a mix of DNA from both parents. But does it have to take two to have a child? Next episode: <strong>The Genetic Shuffle</strong>.</p>`,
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
    { kind: "debated", text: "When the two kinds of mitochondrial DNA meet in yeast, how much difference does faster copying make? That’s still debated. The intact DNA may also suffer damage when the two meet." },
    { kind: "simplified", text: "Some mature human sperm still carry mitochondrial DNA. How much each step contributes to maternal inheritance varies across species. The evidence for tagging and disposal described here comes from cattle." },
    { kind: "estimate", text: "Hundreds to thousands of mitochondria in cells of some tissues, over a thousand in a liver cell (measured in rats), about a third of the volume of a heart muscle cell, hundreds of thousands of copies of mitochondrial DNA in an egg, about one in 500 people carrying the change at position 1555 (in one British birth cohort), and a new insertion of mitochondrial DNA into the nucleus roughly once in ten thousand births: orders of magnitude or measurements in particular groups." },
    { kind: "estimate", text: "The time when Paulinella's \"chloroplast\" moved in has an estimated upper bound of about 90 to 140 million years ago." },
    { kind: "simplified", text: "The figures on this page are illustrations: the merger animation, the comparison of two kinds of cell, the gene move (60 genes standing in for thousands) and the selfish-mitochondria model all use settings chosen to make the effect visible within a minute." },
    { kind: "simplified", text: "In the model, red dots copy more readily than green rods, but cells with more red dots are less likely to leave offspring. Each of 36 cells carries ten copies. For each inheritance rule, all runs share the first generation and then draw independently. The numbers illustrate inheritance rules and are separate from the yeast measurements." },
  ],
  sources: [
    "Coble MD et al. (2009). Mystery solved: the identification of the two missing Romanov children using DNA analysis. <i>PLoS ONE</i> 4:e4838. doi:10.1371/journal.pone.0004838. (Philip’s kinship with Alexandra and the two children in the second grave)",
    "Gill P et al. (1994). Identification of the remains of the Romanov family by DNA analysis. <i>Nature Genetics</i> 6:130–135. (The Romanov bones and Prince Philip)",
    "Anderson S et al. (1981). Sequence and organization of the human mitochondrial genome. <i>Nature</i> 290:457–465. (Human mitochondrial DNA in full: 37 genes)",
    "Sagan L (1967). On the origin of mitosing cells. <i>Journal of Theoretical Biology</i> 14:225–274. (Margulis's paper, published under her married name)",
    "Hu DN et al. (1991). Genetic aspects of antibiotic induced deafness: mitochondrial inheritance. <i>Journal of Medical Genetics</i> 28:79–83. doi:10.1136/jmg.28.2.79. (The 36 families in Shanghai’s Zhabei district)",
    "Gray MW (2017). Lynn Margulis and the endosymbiont hypothesis: 50 years later. <i>Molecular Biology of the Cell</i> 28:1285–1287. (The story behind the paper)",
    "Prezant TR et al. (1993). Mitochondrial ribosomal RNA mutation associated with both antibiotic-induced and non-syndromic deafness. <i>Nature Genetics</i> 4:289–294. (Antibiotic deafness)",
    "Bitner-Glindzicz M et al. (2009). Prevalence of mitochondrial 1555A→G mutation in European children. <i>New England Journal of Medicine</i> 360:640–642. (About one child in 500)",
    "Yang D, Oyaizu Y, Oyaizu H, Olsen GJ, Woese CR (1985). Mitochondrial origins. <i>PNAS</i> 82:4443–4447. (Mitochondria among the alphaproteobacteria)",
    "Imachi H et al. (2020). Isolation of an archaeon at the prokaryote–eukaryote interface. <i>Nature</i> 577:519–525. <a href=\"https://doi.org/10.1038/s41586-019-1916-6\">doi:10.1038/s41586-019-1916-6</a> (The archaeon that took twelve years to grow, and the wrapping guess)",
    "Eme L et al. (2023). Inference and reconstruction of the heimdallarchaeial ancestry of eukaryotes. <i>Nature</i> 618:992–999. (Where eukaryotes sit among the Asgard archaea)",
    "Volland JM et al. (2022). A centimeter-long bacterium with DNA contained in metabolically active, membrane-bound organelles. <i>Science</i> 376:1453–1458. <a href=\"https://doi.org/10.1126/science.abb3634\">doi:10.1126/science.abb3634</a> (Genome copies in the two-centimetre bacterium)",
    "Mendell JE, Clements KD, Choat JH, Angert ER (2008). Extreme polyploidy in a large bacterium. <i>PNAS</i> 105:6730–6734. (The big bacterium in fish guts)",
    "Lane N, Martin W (2010). The energetics of genome complexity. <i>Nature</i> 467:929–934. (Energy per gene)",
    "Lynch M, Marinov GK (2017). Membranes, energetics, and evolution across the prokaryote-eukaryote divide. <i>eLife</i> 6:e20437. (A challenge to that argument)",
    "Allen JF (2003). The function of genomes in bioenergetic organelles. <i>Philosophical Transactions of the Royal Society B</i> 358:19–38. (Why mitochondria keep a few genes)",
    "Rath S et al. (2021). MitoCarta3.0: an updated mitochondrial proteome. <i>Nucleic Acids Research</i> 49:D1541–D1547. (About 1,100 proteins in mitochondria)",
    "Huang CY, Ayliffe MA, Timmis JN (2003). Direct measurement of the transfer rate of chloroplast DNA into the nucleus. <i>Nature</i> 422:72–76. (How often chloroplast DNA moves into the nucleus in tobacco pollen)",
    "Blanc H, Dujon B (1980). Replicator regions of the yeast mitochondrial DNA responsible for suppressiveness. <i>PNAS</i> 77:3942–3946. doi:10.1073/pnas.77.7.3942. (Mitochondrial DNA in the offspring of yeast)",
    "MacAlpine DM et al. (2001). Replication and preferential inheritance of hypersuppressive petite mitochondrial DNA. <i>EMBO Journal</i> 20:1807–1817. doi:10.1093/emboj/20.7.1807. (Repeated sequences and the proposed copying advantage)",
    "Wei W et al. (2022). Nuclear-embedded mitochondrial DNA sequences in 66,083 human genomes. <i>Nature</i> 611:105–114. (New insertions of mitochondrial DNA into the nucleus)",
    "Lee W et al. (2023). Molecular basis for maternal inheritance of human mitochondrial DNA. <i>Nature Genetics</i> 55:1632–1639. Mann JM et al. (2026). Human sperm mitochondrial DNA retention is associated with reduced fecundability. <i>PNAS</i> 123:e2628905123. (Loss of mitochondrial DNA as human sperm mature, with some sperm retaining it)",
    "Sutovsky P et al. (1999). Ubiquitin tag for sperm mitochondria. <i>Nature</i> 402:371–372. (Sperm mitochondria tagged and taken apart)",
    "Hurst LD, Hamilton WD (1992). Cytoplasmic fusion and the nature of sexes. <i>Proceedings of the Royal Society B</i> 247:189–194. (One-parent inheritance and two sexes)",
    "Levings CS (1990). The Texas cytoplasm of maize: cytoplasmic male sterility and disease susceptibility. <i>Science</i> 250:942–947. (Mitochondria that make males sterile, and the 1970 blight)",
    "Marin B, Nowack ECM, Melkonian M (2005). A plastid in the making: evidence for a second primary endosymbiosis. <i>Protist</i> 156:425–432. (Paulinella)",
    "Wilson RJ et al. (1996). Complete gene map of the plastid-like DNA of the malaria parasite Plasmodium falciparum. <i>Journal of Molecular Biology</i> 261:155–172. Lemgruber L et al. (2013). Cryo-electron tomography reveals four-membrane architecture of the Plasmodium apicoplast. <i>Malaria Journal</i> 12:25. <a href=\"https://doi.org/10.1186/1475-2875-12-25\">doi:10.1186/1475-2875-12-25</a> (The ring of DNA and the four membranes of the apicoplast.)",
    "McFadden GI, Reith ME, Munholland J, Lang-Unnasch N (1996). Plastid in human parasites. <i>Nature</i> 381:482. (A structure inside the malaria parasite)",
    "Dahl EL et al. (2006). Tetracyclines specifically target the apicoplast of the malaria parasite <i>Plasmodium falciparum</i>. <i>Antimicrobial Agents and Chemotherapy</i> 50:3124–3131. (Where doxycycline acts in the parasite)",
    "Okamoto N, Inouye I (2005). A secondary symbiosis in progress? <i>Science</i> 310:287. (Hatena)",
    "Ramesh MA, Malik SB, Logsdon JM (2005). A phylogenomic inventory of meiotic genes: evidence for sex in <i>Giardia</i> and an early eukaryotic origin of meiosis. <i>Current Biology</i> 15:185–191. (The machinery of sex was in the common ancestor of eukaryotic cells)",
  ],
};
